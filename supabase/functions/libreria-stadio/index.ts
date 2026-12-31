// Download privato. Verifica la sessione prima di aprire un singolo volume.
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'private, no-store'}
const fail=(status:number)=>Response.json({status},{status,headers})
export async function download(req:Request,env:(name:string)=>string|undefined,send:typeof fetch){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return fail(405)
 const authorization=req.headers.get('authorization')||''
 if(!/^Bearer [\w.-]+$/i.test(authorization))return fail(401)
 try{
  const {gid,part}=await req.json().catch(()=>null)||{}
  if(!Number.isSafeInteger(gid)||gid<1||!Number.isInteger(part)||part<0||part>=17)return fail(400)
  if(gid!==Number(env('FISH_CLUB_ID')||1))return fail(403)
  const url=env('SUPABASE_URL'),apikey=env('SUPABASE_ANON_KEY')||JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')||'{}').default
  if(!url||!apikey)return fail(503)
  const read=await send(url+'/rest/v1/rpc/calcetto',{method:'POST',redirect:'error',
   headers:{authorization,apikey,'Content-Type':'application/json'},
   body:JSON.stringify({action:'read',payload:{_club:gid}}),signal:AbortSignal.timeout(8000)})
  if(!read.ok)return fail(403)
  const state=await read.json()
  if(state?.admin!==true||state.gate||state.club!==gid)return fail(403)

  // Il percorso è fisso. La chiave privata rimane confinata a Storage.
  const key=env('SUPABASE_SERVICE_ROLE_KEY')||JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default
  if(!key)return fail(503)
  const edition=part<12?'v1':'v2'
  const file=await send(url+'/storage/v1/object/authenticated/undicesimo-voci/'+gid+'/'+edition+'/'+part+'.json',{
   redirect:'error',headers:{apikey:key,Authorization:'Bearer '+key},signal:AbortSignal.timeout(12000)})
  if(!file.ok)return fail(503)
  return new Response(file.body,{headers:{...headers,'Content-Type':'application/json'}})
 }catch{return fail(502)}
}
if(import.meta.main&&typeof Deno!=='undefined')Deno.serve(req=>download(req,k=>Deno.env.get(k),fetch))
