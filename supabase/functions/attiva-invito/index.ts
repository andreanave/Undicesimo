// L'invitato non ha ancora una sessione. La credenziale è il segreto monouso nel frammento.
const headers={
 'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
 'Cache-Control':'no-store'
}
const reply=(code:string,status=200)=>Response.json({code},{status,headers})
export async function activate(req:Request,env:(key:string)=>string|undefined,send:typeof fetch){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return reply('method',405)
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>2048)
  return reply('invalid',400)
 const body=await req.json().catch(()=>null)
 if(!body||Object.keys(body).length!==3||typeof body.token!=='string'||!/^[a-f0-9]{64}$/.test(body.token)||
    typeof body.username!=='string'||typeof body.password!=='string')return reply('invalid',400)
 const alias=body.username.trim().toLowerCase(),password=body.password
 if(!/^[a-z0-9][a-z0-9_.-]{1,30}[a-z0-9]$/.test(alias)||alias.includes('..')||!/[a-z]/.test(alias))
  return reply('username',400)
 const bytes=new TextEncoder()
 if(bytes.encode(password).length>72||[...password].length<6||!/[0-9]/.test(password)||!/\p{Lu}/u.test(password)||!/[\p{P}\p{S}]/u.test(password))
  return reply('weak',400)
 try{
  const url=env('SUPABASE_URL'),legacy=env('SUPABASE_SERVICE_ROLE_KEY')
  const secret=legacy||JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default
  if(!url||!secret)return reply('setup',503)
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.encode(body.token))),
   n=>n.toString(16).padStart(2,'0')).join('')
  const post=(path:string,data:object)=>send(url+path,{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
   headers:{apikey:secret,'Content-Type':'application/json',...(legacy?{Authorization:'Bearer '+legacy}:{})},
   body:JSON.stringify(data)})
  async function rpc(azione:string,ticket?:string){
   const response=await post('/rest/v1/rpc/riscatta_invito',{digest,azione,alias,ticket})
   if(!response.ok)throw Error('rpc')
   return response.json()
  }
  const pending=await rpc('prenota')
  if(pending.code==='recovered')return reply('recovered')
  if(pending.code==='busy')return reply('busy',409)
  if(pending.code!=='ready'||!pending.ticket)return reply('invalid',403)
  const email=alias+'@undicesimo.invalid'
  const created=await post('/auth/v1/admin/users',{email,password,email_confirm:true,
    app_metadata:{undicesimo_invito:pending.ticket}})
  if(!created.ok){
   const result=await created.json().catch(()=>null)
   const reason=String(result?.error_code??result?.code)
   if(created.status>=500&&reason!=='23505')return reply('busy',503)
   const state=await rpc('annulla',pending.ticket)
   if(state.code==='recovered')return reply('recovered')
   if(['email_exists','user_already_exists','23505'].includes(reason))return reply('taken',409)
   return reason==='weak_password'?reply('weak',400):reply('unavailable',503)
  }
  const result=await rpc('conferma',pending.ticket)
  return result.code==='ok'?reply('ok'):reply('busy',503)
 }catch{return reply('unavailable',503)}
}
if(typeof Deno!=='undefined')Deno.serve((req:Request)=>activate(req,key=>Deno.env.get(key),fetch))
