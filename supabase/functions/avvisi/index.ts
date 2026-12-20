import webpush from 'npm:web-push@3.6.7'
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const reply=(status:number,obj:object)=>Response.json(obj,{status,headers})
const bad=(status:number)=>reply(status,{error:true})
export function validDevice(s:any){
 if(typeof s?.endpoint!=='string'||s.endpoint.length>1800||
  !/^https:\/\/(?:web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\/[a-zA-Z0-9_:/=-]+$/.test(s.endpoint))return false
 return /^[\w-]{87}$/.test(s.keys?.p256dh)&&/^[\w-]{22}$/.test(s.keys?.auth)
}

export async function notify(req:Request,env:(name:string)=>string|undefined,send:typeof fetch){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return bad(405)
 const authorization=req.headers.get('authorization')||''
 if(!/^Bearer [\w.-]+$/i.test(authorization))return bad(401)
 try{
  const body=await req.json().catch(()=>null)
  if(!Number.isSafeInteger(body?.gid)||body.gid<1||!['state','on','off','teams','vote'].includes(body.op))return bad(400)
  const {gid,op,mid,device}=body
  const master=op==='teams'||op==='vote'
  if(master&&(typeof mid!=='string'||!/^[\w-]{1,100}$/.test(mid)))return bad(400)
  if(!master&&!(op==='state'&&device==null)&&!validDevice(device))return bad(400)
  const url=env('SUPABASE_URL')
  const apikey=env('SUPABASE_ANON_KEY')||JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')||'{}').default
  const legacy=env('SUPABASE_SERVICE_ROLE_KEY')
  const secret=legacy||JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default
  if(!url||!apikey||!secret)return bad(503)
  const auth=await send(url+'/auth/v1/user',{headers:{authorization,apikey},redirect:'error'})
  if(!auth.ok)return bad(401)
  const {id}=await auth.json()
  if(!id)return bad(403)
  const call=async(op:string,arg:object)=>{
   const res=await send(url+'/rest/v1/rpc/avvisi_privati',{method:'POST',redirect:'error',
    headers:{apikey:secret,...(legacy?{Authorization:'Bearer '+legacy}:{}),'Content-Type':'application/json'},
    body:JSON.stringify({utente:id,gruppo:gid,op,arg})})
   if(!res.ok)throw Error('denied')
   return res.json()
  }
  if(!master){
   const arg=op==='state'?{keys:webpush.generateVAPIDKeys(),endpoint:device?.endpoint}:
    {endpoint:device.endpoint,keys:{auth:device.keys.auth,p256dh:device.keys.p256dh}}
   const result=await call(op,arg)
   return reply(200,{enabled:result.enabled,key:result.key})
  }
  const result=await call(op,{mid})
  if(result.limited)return reply(200,{limited:true})
  const devices=result.devices
  let accepted=0
  for(let i=0;i<devices.length;i+=8){
   await Promise.allSettled(devices.slice(i,i+8).map(async (d:any)=>{
    if(!validDevice(d))return
    const details=webpush.generateRequestDetails(d,JSON.stringify({op,gid,mid}),{
     TTL:3600,vapidDetails:{subject:'https://andreanave.github.io/Undicesimo/',...result.keys}})
    const res=await send(d.endpoint,{method:'POST',headers:details.headers,body:details.body,redirect:'error',signal:AbortSignal.timeout(6000)})
    await res.body?.cancel()
    if(res.ok)accepted++
    if(res.status===410||res.status===404)await call('expired',{endpoint:d.endpoint})
   }))
  }
  return reply(200,{accepted,total:devices.length})
 }catch{return bad(403)}
}
if(import.meta.main)Deno.serve(req=>notify(req,name=>Deno.env.get(name),fetch))
