// Il browser seleziona un evento. Voce, testo e nomi sono verificati sul server.
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const fail=(status:number,reason?:string)=>Response.json({status,reason},{status,headers})
const voices={cronaca:'37ec8b97f9e345a9a7d08898ba426f82',commento:'ed35e50ac2724603b7e8b8286dc606bb'}
const scripts:Record<string,string[]>={
 goal:[
  'Goooool! Ma che cosa ha fatto!',
  'È dentro! Questa la racconta fino a mercoledì prossimo!',
  'Goooool! E adesso chi lo ferma più?',
  'Rete! Le porte sono piccole, il gol è enorme!',
  'Goooool! E meno male che era venuto per fare due passi!',
  'La mette dentro! Tutti in piedi, anche chi sta cambiando le scarpe!',
  'Goooool! Questo è da rivedere al rallentatore!',
  'Eccolo! Il pallone è in rete, il campo viene giù!',
  'Goooool! Segnatelo, che domani dice di averne fatti due!',
  'Che gol! Questa sera il biglietto lo paghiamo volentieri!',
  'Goooool! E questo chi lo spiega al portiere?',
  'È gol! Ha fatto saltare anche la panchina!',
  'Rete! La pizza dopo la partita se l’è guadagnata!',
  'Goooool! Il mercoledì sera si gioca la Champions!',
  'Ma che gol! Qualcuno stava riprendendo, vero?',
  'Dentro! E pensare che nel gruppo aveva scritto forse!',
  'Goooool! Chi ha detto che era solo un’amichevole?',
  'La mette dentro! E adesso tutti a rifare il gesto!',
  'Rete! Questo se lo segna pure sul curriculum!',
  'Goooool! Fermi tutti, questa me la voglio riguardare!'
 ],
 assist:[
  'Qui il gol è per metà di chi ha fatto l’assist.',
  'Guarda il tempo del passaggio. È tutto lì.',
  'Io qui faccio i complimenti a chi gliela dà.',
  'Gli ha messo la palla sul piede. Mancava solo il fiocco.',
  'Questo è il bello del calcetto. La dai e ti fidi.',
  'Un attimo prima è presto, un attimo dopo è tardi. Perfetto.',
  'Per me quel passaggio vale quanto il gol.',
  'Vedi? A volte la giocata migliore è far segnare un altro.',
  'Io dopo un pallone così gli offrirei la cena.',
  'Bravo anche chi ha visto il compagno. Da lì non era facile.',
  'Che assist! Gli ha mandato un invito a nozze.',
  'Il gol è suo, ma il caffè lo paga a chi gliel’ha passata.',
  'Quella palla aveva già scritto sopra il nome del compagno.',
  'L’ha visto prima di tutti. Che bella lettura!',
  'Assist al bacio. E senza neanche chiedergli il numero!',
  'Io qui rivedrei il passaggio. Guardate che tempi!',
  'Consegna a domicilio. E pure puntuale!',
  'Ecco perché lo vogliono tutti in squadra. Che assist!',
  'Questo è un regalo. Adesso almeno digli grazie!',
  'Il compagno ci ha creduto. E il pallone è arrivato lì.'
 ],
 equalizer:['Goooool! È pari! E adesso si ricomincia da capo!'],
 lead:['Gol! E tornano avanti! Ma che partita stiamo vedendo!'],
 comeback:['Goooool! L’hanno ribaltata! Da sotto a sopra, che rimonta!'],
 brace:['E sono due! Doppietta! Stasera gli entra tutto!'],
 hat:['Tre! Tripletta! A fine partita il pallone se lo porta a casa!'],
 keepers:['Cambio portieri!'],
 last:['Ultimi cinque minuti! Adesso ogni pallone pesa il doppio!'],
 end:['È finita! Tutti a riprendere fiato. E adesso, chi si è portato via il pallone?']
}
const validName=(n:unknown)=>typeof n==='string'&&n.trim()&&n.length<=45&&/^[\p{L}\p{M}\p{N} .’'_-]+$/u.test(n)

export async function voice(req:Request,env:(key:string)=>string|undefined,send:typeof fetch){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(req.method!=='POST')return fail(405)
 const authorization=req.headers.get('authorization')||''
 if(!/^Bearer [\w.-]+$/i.test(authorization))return fail(401)
 try{
  const body=await req.json().catch(()=>null)
  const {gid,event,pair,variant=0}=body||{}
  if(!Number.isSafeInteger(gid)||gid<1||typeof event!=='string'||!(event==='check-jammable'||Object.hasOwn(scripts,event)||/^turn[0-7]$/.test(event)))return fail(400)
  if(!Number.isInteger(variant)||variant<0||variant>=(scripts[event]?.length??1))return fail(400)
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
  if(event==='check-jammable'){
   const apiKey=env('JAMMABLE_API_KEY')
   if(!apiKey)return fail(503)
   const check=await send('https://www.jammable.com/api/v1/credits',{method:'GET',redirect:'error',
    headers:{Authorization:'Bearer '+apiKey},signal:AbortSignal.timeout(8000)})
   if(!check.ok)return fail(check.status===429?429:502,[401,403].includes(check.status)?'auth':'provider')
   if(!Number.isFinite((await check.json())?.data?.balance))return fail(502)
   return Response.json({connected:true},{headers})
  }
  let text:string
  if(scripts[event])text=scripts[event][variant]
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
   body:JSON.stringify({text,format:'mp3',reference_id:event==='assist'||event==='keepers'||event.startsWith('turn')?voices.commento:voices.cronaca}),
   signal:AbortSignal.timeout(90000)})
  if(!audio.ok){
   if([402,429].includes(audio.status))return fail(audio.status)
   // Non inoltrare testo, credenziali o risposta del fornitore.
   return fail(502,[401,403].includes(audio.status)?'auth':audio.status===404?'missing':
    [400,422].includes(audio.status)?'request':'provider')
  }
  if(!/^(audio\/(mpeg|mp3)|application\/octet-stream)\b/i.test(audio.headers.get('content-type')||''))return fail(502,'format')
  const bytes=await audio.arrayBuffer()
  if(!bytes.byteLength||bytes.byteLength>5000000)return fail(502,'format')
  return new Response(bytes,{headers:{...headers,'Content-Type':'application/octet-stream'}})
 }catch(error){
  return fail(error instanceof Error&&error.name==='TimeoutError'?504:502)
 }
}
if(import.meta.main&&typeof Deno!=='undefined')Deno.serve(req=>voice(req,k=>Deno.env.get(k),fetch))
