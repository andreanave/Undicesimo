// Il browser seleziona un evento. Voce, testo e nomi sono verificati sul server.
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const fail=(status:number)=>Response.json({status},{status,headers})
const voices={cronaca:'37ec8b97f9e345a9a7d08898ba426f82',commento:'ed35e50ac2724603b7e8b8286dc606bb'}
const scripts={
 goal:'Goooool! Ma che cosa ha fatto! Ha lasciato il portiere a guardare!',
 assist:'Qui il gol è per metà di chi ha fatto l’assist. Gli ha messo la palla sul piede!'
}
const validName=(n:unknown)=>typeof n==='string'&&n.trim()&&n.length<=45&&/^[\p{L}\p{M}\p{N} .’'_-]+$/u.test(n)

export async function voice(req:Request,env:(key:string)=>string|undefined,send:typeof fetch){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return fail(405)
 const authorization=req.headers.get('authorization')||''
 if(!/^Bearer [\w.-]+$/i.test(authorization))return fail(401)
 try{
  const body=await req.json().catch(()=>null)
  const {gid,event,pair}=body||{}
  if(!Number.isSafeInteger(gid)||gid<1||typeof event!=='string'||!/^(goal|assist|turn[0-7])$/.test(event))return fail(400)
  if(gid!==Number(env('FISH_CLUB_ID')||1))return fail(403)
  const url=env('SUPABASE_URL'),apikey=env('SUPABASE_ANON_KEY')||JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')||'{}').default
  if(!url||!apikey)return fail(503)
  // La RPC usa la sessione del richiedente, mai una chiave amministrativa.
  const read=await send(url+'/rest/v1/rpc/calcetto',{method:'POST',redirect:'error',
   headers:{authorization,apikey,'Content-Type':'application/json'},
   body:JSON.stringify({action:'read',payload:{_club:gid}}),signal:AbortSignal.timeout(8000)})
  if(!read.ok)return fail(403)
  const state=await read.json()
  if(state?.admin!==true||state.gate||state.club!==gid)return fail(403)
  let text:string
  if(event==='goal'||event==='assist')text=scripts[event]
  else{
   const data=state.data,match=data?.matches?.[data.active],i=Number(event.slice(4))
   if(!match?.official||match.done||match.awaitingVotes||!match.a?.[i]||!match.b?.[i])return fail(409)
   const names=[match.a[i],match.b[i]].map(id=>data.players[id]?.name)
   if(!names.every(validName)||JSON.stringify(names)!==JSON.stringify(pair))return fail(409)
   text=`In porta per i Bianchi, ${names[0]}! Per i Neri, ${names[1]}!${i===0?'':' Forza, si cambia!'}`
  }
  const key=env('FISH_API_KEY')
  if(!key)return fail(503)
  const audio=await send('https://api.fish.audio/v1/tts',{method:'POST',redirect:'error',
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',model:'s3-pro-free'},
   body:JSON.stringify({text,format:'mp3',reference_id:event==='goal'?voices.cronaca:voices.commento}),
   signal:AbortSignal.timeout(30000)})
  if(!audio.ok)return fail([402,429].includes(audio.status)?audio.status:502)
  if(!/^(audio\/(mpeg|mp3)|application\/octet-stream)\b/i.test(audio.headers.get('content-type')||''))return fail(502)
  const bytes=await audio.arrayBuffer()
  if(!bytes.byteLength||bytes.byteLength>5000000)return fail(502)
  return new Response(bytes,{headers:{...headers,'Content-Type':'application/octet-stream'}})
 }catch{return fail(502)}
}
if(import.meta.main&&typeof Deno!=='undefined')Deno.serve(req=>voice(req,k=>Deno.env.get(k),fetch))
