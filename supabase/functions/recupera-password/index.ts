// Il browser non può indicare l'UID né modificare altri attributi di Auth.
const headers={
 'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
 'Cache-Control':'no-store'
}
const reply=(code:string,status=200)=>Response.json({code},{status,headers})
export async function recover(req:Request,env:(key:string)=>string|undefined,send:typeof fetch){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return reply('method',405)
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>2048)
  return reply('invalid',400)
 const body=await req.json().catch(()=>null)
 if(!body||Object.keys(body).length!==3||typeof body.token!=='string'||!/^[a-f0-9]{64}$/.test(body.token)
    ||typeof body.username!=='string'||typeof body.password!=='string')return reply('invalid',400)
 const alias=body.username.trim().toLowerCase(),password=body.password
 if(!/^[a-z0-9][a-z0-9_.-]{1,30}[a-z0-9]$/.test(alias)||alias.includes('..')||!/[a-z]/.test(alias))
  return reply('invalid',400)
 const bytes=new TextEncoder()
 if(bytes.encode(password).length>72||[...password].length<6||!/[0-9]/.test(password)||!/\p{Lu}/u.test(password)||!/[\p{P}\p{S}]/u.test(password))
  return reply('weak',400)
 try{
  const url=env('SUPABASE_URL'),legacy=env('SUPABASE_SERVICE_ROLE_KEY')
  const secret=legacy||JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default
  if(!url||!secret)return reply('unavailable',503)
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.encode(body.token))),
   n=>n.toString(16).padStart(2,'0')).join('')
  const call=(path:string,method:string,payload:object)=>send(url+path,{
   method,redirect:'error',signal:AbortSignal.timeout(15000),body:JSON.stringify(payload),
   headers:{apikey:secret,'Content-Type':'application/json',...(legacy?{Authorization:'Bearer '+legacy}:{})}
  })
  const check=await call('/rest/v1/rpc/consuma_recupero','POST',{digest,alias_utente:alias})
  if(!check.ok)return reply('unavailable',503)
  const uid=await check.json()
  if(typeof uid!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(uid))return reply('invalid',403)
  const changed=await call('/auth/v1/admin/users/'+uid,'PUT',{password})
  if(!changed.ok||(await changed.json())?.id!==uid)return reply('unavailable',502)
  return reply('ok')
 }catch{return reply('unavailable',503)}
}
if(typeof Deno!=='undefined')Deno.serve((req:Request)=>recover(req,key=>Deno.env.get(key),fetch))
