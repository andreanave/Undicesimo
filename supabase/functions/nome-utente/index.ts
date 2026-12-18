// Funzione Supabase autonoma. Il browser invia solo il nuovo nome e la propria sessione.
const headers={
 'Access-Control-Allow-Origin':'*',
 'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
 'Cache-Control':'no-store'
}
function reply(status:number,code:string){
 return Response.json({code},{status,headers})
}
function valid(value:string){
 return /^[a-z0-9][a-z0-9_.-]{1,30}[a-z0-9]$/.test(value)&&!value.includes('..')&&/[a-z]/.test(value)
}
// Leggere i claim solo dopo la verifica della stessa sessione tramite Auth.
function recent(auth:string,uid:string){
 const part=auth.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')
 const claims=JSON.parse(atob(part.padEnd(Math.ceil(part.length/4)*4,'=')))
 const now=Date.now()/1000
 return claims.sub===uid&&Array.isArray(claims.amr)&&claims.amr.some(
  (a:{method:string,timestamp:number})=>a.method==='password'&&Number.isInteger(a.timestamp)&&
   a.timestamp<=now+30&&a.timestamp>=now-600)
}

export async function rename(req:Request,env:(key:string)=>string|undefined,send:typeof fetch){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return reply(405,'method')
 const authorization=req.headers.get('authorization')||''
 if(!/^Bearer [\w.-]+$/i.test(authorization))return reply(401,'session')
 const body=await req.json().catch(()=>null)
 if(typeof body?.username!=='string'||Object.keys(body).length!==1)return reply(400,'invalid')
 const name=body.username.trim().toLowerCase()
 if(!valid(name))return reply(400,'invalid')
 const email=name+'@undicesimo.invalid'
 try{
  const url=env('SUPABASE_URL')
  const apikey=env('SUPABASE_ANON_KEY')||JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')||'{}').default
  if(!url||!apikey)return reply(503,'setup')
  const userHeaders={apikey,authorization,'Content-Type':'application/json'}
  const identity=await send(url+'/auth/v1/user',{headers:userHeaders,redirect:'error'})
  if(!identity.ok)return reply(401,'session')
  const user=await identity.json()
  if(!user.id||!user.email_confirmed_at||!user.email?.endsWith('@undicesimo.invalid')||
     !valid(user.email.split('@')[0]))return reply(403,'denied')
  if(!recent(authorization,user.id))return reply(403,'recent')
  const read=await send(url+'/rest/v1/rpc/calcetto',{method:'POST',headers:userHeaders,
    body:JSON.stringify({action:'read'}),redirect:'error'})
  if(!read.ok)return reply(403,'denied')
  const actor=await read.json()
  if(actor?.gate!==null||actor.uid!==user.id||actor.admin!==false||!actor.me)return reply(403,'denied')
  if(user.email===email)return reply(200,'ok')

  // Non accettare UID, dominio, password o privilegi dal richiedente.
  const legacy=env('SUPABASE_SERVICE_ROLE_KEY')
  const secret=legacy||JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default
  if(!secret)return reply(503,'setup')
  const changed=await send(url+'/auth/v1/admin/users/'+encodeURIComponent(user.id),{
   method:'PUT',redirect:'error',headers:{apikey:secret,'Content-Type':'application/json',
    ...(legacy?{Authorization:'Bearer '+legacy}:{})},
   body:JSON.stringify({email,email_confirm:true})
  })
  const result=await changed.json().catch(()=>null)
  if(!changed.ok){
   // Alcune versioni di Auth propagano il codice PostgreSQL di violazione di unicità.
   const conflict=['email_exists','user_already_exists','23505']
   if([result?.error_code,result?.code].some(code=>conflict.includes(String(code))))return reply(409,'taken')
   return reply(502,'auth')
  }
  if(result?.id!==user.id||result.email!==email)return reply(502,'auth')
  return reply(200,'ok')
 }catch{return reply(503,'unavailable')}
}
if(typeof Deno!=='undefined')Deno.serve((req:Request)=>rename(req,key=>Deno.env.get(key),fetch))
