import {forgetClosed} from './ricevute.mjs?v=30'
import {inviteToken,loginId,invitePassword,checkPassword} from './access.mjs?v=38.1'
import {migrateLocal,submitBallot,finalize,usesBallot,withSubstitute} from './match.mjs?v=31'
import {supabaseConfig} from './config.js?v=10'
import {demo} from './engine.mjs?v=37.18'
export const local=!supabaseConfig
// Mantieni separati i vecchi esperimenti con profili fittizi.
const key='undicesimo-rosa-v1'
function readLocal(){
 const saved=JSON.parse(localStorage.getItem(key))
 if(!saved)return demo()
 if(saved.ratingVersion!==2||saved.avatarVersion===undefined){
  if(saved.ratingVersion!==2&&!localStorage.getItem(key+'-pre50'))localStorage.setItem(key+'-pre50',JSON.stringify(saved))
  if(saved.avatarVersion===undefined&&!localStorage.getItem(key+'-old-faces')){
   const faces=Object.entries(saved.data.players??{}).filter(([,p])=>p.face).map(([id,p])=>[id,p.face])
   if(faces.length)localStorage.setItem(key+'-old-faces',JSON.stringify(Object.fromEntries(faces)))
  }
  migrateLocal(saved)
  localStorage.setItem(key,JSON.stringify(saved))
 }
 return saved
}
export const state=local?readLocal():{gate:'loading',data:{},responses:{},members:{},requests:{},votes:{}}
let db,refresh,lastRead=0,previous=''
const requested=new URLSearchParams(location.search).get('gruppo')
const selected=/^[1-9][0-9]{0,8}$/.test(requested)?Number(requested):null
async function rpc(action,payload={}){
 const group=state.club??selected
 if(group)payload={...payload,_club:group}
 const {data,error}=await db.rpc('calcetto',{action,payload})
 if(error?.code==='23505')throw Error('Nome del gruppo già utilizzato.')
 if(error)throw Error(error.message)
 return data
}
// Le scritture richiedono sempre una lettura nuova. Timer e ripresa condividono quella in corso.
let pendingRead
const waitingSince=new Map()
function load(background=false){
 if(background&&pendingRead&&performance.now()-pendingRead.started<30000)return pendingRead.task
 const seq=++lastRead
 const task=readGroup(seq,background==='timer').finally(()=>{if(seq===lastRead)pendingRead=null})
 pendingRead={task,started:performance.now()}
 return task
}
async function readGroup(seq,periodic){
 const data=await rpc('read')
 if(seq!==lastRead)return
 if(!data.gate&&selected&&data.club!==selected){
  state.gate='blocked'
  return refresh()
 }
 // Se la prima iscrizione è in un gruppo successivo, anche i link condivisi devono indicarlo.
 if(!data.gate&&data.club>1&&!selected){
  const url=new URL(location.href)
  url.searchParams.set('gruppo',data.club)
  history.replaceState(null,'',url.href)
 }
 if(data.gate==='request'||Object.hasOwn(data,'requests')){
  state.gate='setup'
  return refresh()
 }
 // Una sola convocazione per le presenze, più eventuali referti ancora aperti.
 const matches=data.data?.matches??{}
 const keys=Object.keys(matches).filter(key=>{
  const game=matches[key]
  return !data.gate&&data.club&&(key===data.data.active||game.awaitingVotes)&&
   game.official&&!game.done&&game.a?.length===5&&game.b?.length===5
 })
 const sameGroup=!data.gate&&!state.gate&&state.club===data.club&&state.uid===data.uid&&
  state.admin===data.admin&&state.me===data.me&&data.revision!=null&&state.revision===data.revision
 const active=data.data?.active,game=matches[active]
 const profileGame=active||Object.keys(matches)[0]
 const master=data.admin&&!data.gate&&data.club
 const needDraft=master&&game&&!game.official&&!game.done&&!game.poll&&!game.awaitingVotes
 const reuseDraft=needDraft&&sameGroup&&!state.draftFailed
 const reuseProfile=master&&sameGroup&&state.resultPlayer
 const now=performance.now()
 if(!sameGroup)waitingSince.clear()
 const statuses=keys.map(async key=>{
  // Solo durante l'attesa, lontano dall'apertura. I voti aperti vengono sempre riletti.
  const current=state.finals?.[key]
  if(periodic&&sameGroup&&current?.phase==='waiting'&&current.ended===false&&
     Date.parse(current.opens)>Date.now()+60000&&now-waitingSince.get(key)<60000)return [key,current]
  const result=await db.rpc('fine_gara',{gid:data.club,gara:key,operazione:'stato'})
  if(seq===lastRead)waitingSince.set(key,now)
  return [key,result.error?{key,phase:'error'}:{...result.data,key}]
 })
 const [finals,draft,profile]=await Promise.all([
  Promise.all(statuses),
  needDraft&&!reuseDraft?db.rpc('bozza_squadre',{gid:data.club,gara:active}):null,
  master&&profileGame&&!reuseProfile?db.rpc('fine_gara',{gid:data.club,gara:profileGame,operazione:'stato',payload:{profile:true}}):null
 ])
 if(seq!==lastRead)return
 data.finals=Object.fromEntries(finals)
 data.privateDraft=reuseDraft?state.privateDraft:draft?.data??null
 data.draftFailed=!!draft?.error
 data.resultPlayer=data.me
 if(master&&profileGame){
  const player=reuseProfile||profile?.data?.player
  data.resultPlayer=player&&Object.hasOwn(data.data.players,player)?player:null
 }
 forgetClosed(data)
 const json=JSON.stringify(data)
 if(json===previous)return
 previous=json
 if(data.gate)Object.assign(state,{data:{},me:null,admin:false,responses:{},votes:{}})
 if(!data.admin){delete state.teamRules;delete state.linked}
 if(data.gate){delete state.clubs;delete state.settings}
 Object.assign(state,data)
 refresh()
}
async function change(action,payload){
 try{await rpc(action,payload)}finally{await load()}
}
export async function connect(render,fail){
 refresh=render
 if(local){
  if(/^#(attiva|invito|recupero)\//.test(location.hash))return location.replace('gruppo.html'+location.search+location.hash)
  return render()
 }
 const {createClient}=await import('./vendor/supabase-2.49.4/client.mjs')
 db=createClient(supabaseConfig.url,supabaseConfig.key,{auth:{detectSessionInUrl:false}})
 const {data,error}=await db.auth.getSession()
 if(error)throw error
 if(!data.session){state.gate='login';return render()}
 if(/^#(attiva|invito|recupero)\//.test(location.hash)){state.gate='session';return render()}
 await load()
 const sync=()=>{if(!document.hidden)return load('resume').catch(fail)}
 setInterval(()=>{if(!document.hidden)return load('timer').catch(fail)},15000)
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',event=>{if(event.persisted)sync()})
 db.auth.onAuthStateChange((event,session)=>{
  if(event==='SIGNED_OUT'||(event==='SIGNED_IN'&&session?.user.id!==data.session.user.id))location.reload()
 })
}
export async function login(username,password,token){
 const email=loginId(username)
 const secret=token?await invitePassword(token,username,password):password
 const {error}=await db.auth.signInWithPassword({email,password:secret})
 if(error)throw Error(error.status===429?'Troppi tentativi. Riprova tra qualche minuto.':'Controlla nome utente, password e link di attivazione.')
 if(token)history.replaceState(null,'',location.pathname+location.search)
 location.reload()
}
async function verifyCurrent(user,password){
 const {data,error}=await db.auth.signInWithPassword({email:user.email,password})
 if(error||data?.user?.id!==user.id)throw Error('Verifica la password attuale e riprova.')
}
export async function changePassword(password,confirm,current){
 checkPassword(password,confirm)
 if(current!==undefined){
  if(current===password)throw Error('Scegli una password diversa da quella attuale.')
  const {data,error}=await db.auth.getUser()
  if(error||!data.user?.email||data.user.id!==state.uid)throw Error('Sessione scaduta. Accedi di nuovo.')
  await verifyCurrent(data.user,current)
 }
 const {data:updated,error}=await db.auth.updateUser({password})
 if(error?.code==='weak_password')throw Error('Supabase richiede una password più sicura. Prova con una più lunga o avvisa il master.')
 if(error?.code==='same_password')throw Error('Scegli una password diversa da quella attuale.')
 if(error)throw Error('Modifica non riuscita. Scegli una password diversa o accedi di nuovo.')
 if(current===undefined&&updated?.user?.id){
  try{sessionStorage.setItem('undicesimo-benvenuto',updated.user.id)}catch{}
 }
 location.reload()
}
export async function username(){
 const {data,error}=await db.auth.getUser()
 if(error||!data.user?.email?.endsWith('@undicesimo.invalid')||data.user.id!==state.uid||!state.me)
  throw Error('Sessione non disponibile. Esci e accedi di nuovo.')
 return data.user.email.split('@')[0]
}
export async function renameLogin(value,current){
 const next=loginId(value).split('@')[0]
 const previous=await username()
 if(next===previous)return next
 if(current!==undefined)await verifyCurrent({email:loginId(previous),id:state.uid},current)
 const {data,error}=await db.functions.invoke('nome-utente',{body:{username:next}})
 if(error||data?.code!=='ok'){
  const info=await error?.context?.json?.().catch(()=>null)
  if(info?.code==='taken')throw Error('Nome già utilizzato. Prova con un altro.')
  if(['session','recent'].includes(info?.code))throw Error('Per sicurezza esci e accedi di nuovo, poi vai in Account → Cambia nome utente.')
  throw Error('Cambio non confermato. Controlla il nome in Account prima di riprovare.')
 }
 // Il cambio può essere riuscito anche se la risposta di rinnovo della sessione si perde.
 try{await db.auth.refreshSession()}catch{}
 return next
}
export async function logout(){
 if(selected&&!/^#(attiva|invito|recupero|vota)\//.test(location.hash))history.replaceState(null,'',location.pathname)
 const {error}=await db.auth.signOut({scope:'local'})
 if(error)throw Error('Uscita non riuscita.')
 location.reload()
}
async function callUp(mid,richiesta){
 const {data,error}=await db.rpc('convocazione',{gid:state.club,mid,richiesta})
 await load()
 if(error)throw Error(error.message)
 return data
}
export async function write(path,value){
 const bits=path.split('/')
 if(!local){
  const [type,mid,pid]=bits
  if(type==='responses'&&state.club)return callUp(mid,{action:'reply',pid,value})
  return change({responses:'reply',votes:'vote'}[type],{mid,pid,value})
 }
 const last=bits.pop()
 let parent=state
 for(const x of bits)parent=parent[x]??={}
 parent[last]=value
 localStorage.setItem(key,JSON.stringify(state))
 refresh()
}
export async function updateData(fn){
 const copy=structuredClone(state.data)
 copy.players??={};copy.matches??={}
 fn(copy)
 if(local)return write('data',copy)
 await change('save',{data:copy,revision:state.revision})
}
export async function saveTeamRules(pairs,revision){
 if(!state.admin)throw Error('Operazione riservata al master.')
 if(local)return write('teamRules',pairs)
 return change('team-rules',{pairs,revision})
}
export async function saveDraft(gara,versione,proposta=null){
 if(local||!state.club||!state.admin||state.gate)throw Error('Operazione riservata al master.')
 const {error}=await db.rpc('bozza_squadre',{gid:state.club,gara,versione,azione:proposta?'salva':'ritira',proposta})
 await load()
 if(error)throw Error(error.message)
}
export async function legendHearts(gid,carta=null,attivo=null){
 if(local||state.gate||!gid||gid!==state.club)throw Error('Gruppo non disponibile.')
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),10000)
 try{
  const {data,error}=await db.rpc('cuori_leggende',{gid,carta,attivo}).abortSignal(controller.signal)
  if(error||!data?.cards)throw Error('Cuori non disponibili.')
  return data
 }finally{clearTimeout(timeout)}
}
export async function predict(gara,segno=null,formazione=null){
 if(local||!state.club||state.gate)throw Error('Accedi al gruppo per giocare.')
 const {data,error}=await db.rpc('pronostico',{gid:state.club,gara,segno,formazione})
 if(error)throw Error(error.message)
 return data
}
export async function saveConfirmedLineup(mid,teams,revision,imported){
 if(!state.admin)throw Error('Operazione riservata al master.')
 if(!local&&state.club)return callUp(mid,{action:'lineup',...teams,revision,imported})
 if(!local)return change('lineup',{mid,...teams,revision,imported})
 const copy=structuredClone(state)
 if(imported){
  const replies=Object.fromEntries(Object.entries(copy.responses[mid]??{}).filter(([,v])=>v!=='yes'))
  for(const id of [...teams.a,...teams.b])replies[id]='yes'
  for(const id of teams.bench??[])delete replies[id]
  if(teams.outgoing)replies[teams.outgoing]='no'
  copy.responses[mid]=replies
 }
 const {outgoing,...lineup}=teams
 Object.assign(copy.data.matches[mid],lineup,{official:true})
 saveLocalState(copy)
}
export async function saveProfile(id,patch){
 const master=!local&&state.admin&&state.resultPlayer===id
 if(!id||state.gate||(!master&&state.me!==id))throw Error('Cambia prima il profilo attivo.')
 if(!local&&!master)return change('profile',patch)
 if(master&&Object.keys(patch).some(k=>!['face','nickname','role','bio','age','number'].includes(k)))
  throw Error('Modifica del profilo non consentita.')
 return updateData(data=>{
  const player=data.players[id]
  Object.assign(player,patch)
  if(player.face===null)delete player.face
 })
}
function saveLocalState(copy){
 localStorage.setItem(key,JSON.stringify(copy))
 Object.assign(state,copy)
 refresh()
}
export function substitute(mid,outgoing,incoming){
 if(!local||!state.admin)throw Error('Cambio disponibile solo per la demo locale.')
 saveLocalState(withSubstitute(state,mid,outgoing,incoming))
}
export function castBallot(mid,player,ballot){
 if(!local)throw Error('Scheda disponibile solo nella demo.')
 const box=submitBallot(state.data.matches[mid],state.votes[mid],player,ballot)
 return write('votes/'+mid,box)
}
export async function closeVote(mid,decisions={}){
 if(!local)return change('close',{mid})
 const game=state.data.matches[mid]
 if(usesBallot(game)){
  const final=finalize(game,state.votes[mid],decisions)
  const copy=structuredClone(state)
  Object.assign(copy.data.matches[mid],final)
  delete copy.votes[mid]
  return saveLocalState(copy)
 }
 await updateData(d=>{
  const g=d.matches[mid]
  g.tally=Object.fromEntries(Object.keys(g.eligible).map(id=>[id,0]))
  Object.values(state.votes[mid]||{}).forEach(id=>g.tally[id]++)
 })
}
export function reset(blank){
 for(const k of Object.keys(localStorage))if(k.startsWith('undicesimo-referto:'))localStorage.removeItem(k)
 localStorage.removeItem(key+'-pre50')
 localStorage.removeItem(key+'-old-faces')
 const fresh=demo()
 if(blank)Object.assign(fresh,{data:{},responses:{},me:null})
 localStorage.setItem(key,JSON.stringify(fresh))
 location.reload()
}

// RPC facoltativa, separata dai dati condivisi del gruppo.
export async function manageWatch(operazione){
 if(local||!state.admin)throw Error('Riservato al master.')
 if(state.club>1)return rpc('watch',{operation:operazione})
 const {data,error}=await db.rpc('gestisci_polso',{operazione})
 if(error?.code==='PGRST202')throw Error('Installa polso.sql in Supabase e riapri questa schermata.')
 if(error)throw Error('Controlla la connessione e l’accesso master, poi riprova.')
 return data
}

export async function survey(gara_id,azione='leggi',scheda={}){
 if(local)throw Error('Sondaggio riservato al gruppo.')
 if(state.club>1){
  const result=await rpc('poll',{mid:gara_id,operation:azione,ballot:scheda})
  await load()
  return result
 }
 const {data,error}=await db.rpc('sondaggio',{gara_id,azione,scheda})
 if(error)throw Error(error.code==='PGRST202'?'Il sondaggio non è ancora attivo nel gruppo.':error.message)
 await load()
 return data
}

export async function saveClub(settings,create,revision){
 if(local||!state.admin||!state.club)throw Error('Riservato al master del gruppo.')
 if(create)return rpc('club-new',{settings})
 return change('club-edit',{settings,revision})
}
export async function assignClub(pid,target){
 if(local||!state.admin||!state.club)throw Error('Riservato al master del gruppo.')
 return change('club-add',{pid,target})
}

export async function alerts(op,fields={}){
 if(local||state.gate||!state.club)throw Error('Accedi al gruppo per usare gli avvisi.')
 const {data,error}=await db.functions.invoke('avvisi',{body:{op,gid:state.club,...fields}})
 if(error||!data)throw Error('Avvisi non disponibili. Verifica la connessione e riapri la partita.')
 return data
}

async function tokenDigest(token){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),
  n=>n.toString(16).padStart(2,'0')).join('')
}
export async function invitations(azione='lista',pid=null,precedente=null){
 if(local||!state.admin||!state.club)throw Error('Solo il master può gestire gli inviti.')
 const gid=state.club
 const recovery=['recupera','scollega'].includes(azione)
 const token=azione==='crea'||azione==='recupera'?inviteToken():null
 const digest=token?await tokenDigest(token):null
 const params={gid,azione,pid,impronta_link:digest,versione:recovery?precedente:null}
 let result=azione==='lista'||recovery?await db.rpc('gestione_rosa',params):null
 // Prima del rilascio SQL o dopo il ritorno alla v28 resta disponibile la lista classica.
 if(!result||azione==='lista'&&result.error?.code==='PGRST202')
  result=await db.rpc('inviti_master',{gid,azione,pid,digest,precedente})
 const {data,error}=result
 if(error||gid!==state.club||!state.admin){
  if(error?.code==='P0001')throw Error(error.message)
  throw Error('Inviti non disponibili. Riapri la lista prima di riprovare.')
 }
 if(recovery)load().catch(()=>{})
 if(!token)return data
 const url=new URL('./gruppo.html',location.href)
 url.searchParams.set('gruppo',gid)
 url.hash='invito/'+token
 return {url:url.href,until:recovery?data.until:data}
}
export async function passwordLink(pid,versione,current){
 if(local||state.gate||!state.admin||!state.club||versione!==state.revision)
  throw Error('Riapri la lista del gruppo.')
 const gid=state.club
 const create=current!==undefined
 if(create){
  const {data,error}=await db.auth.getUser()
  if(error||!data?.user?.email||data.user.id!==state.uid)throw Error('Accedi di nuovo come master.')
  await verifyCurrent(data.user,current)
 }
 const token=create?inviteToken():null
 const digest=token?await tokenDigest(token):null
 if(state.club!==gid||versione!==state.revision)throw Error('Riapri la lista del gruppo.')
 const {data,error}=await db.rpc('recupero_master',{gid,pid,azione:create?'crea':'revoca',impronta_link:digest,versione})
 if(error||gid!==state.club)throw Error(error?.code==='P0001'?error.message:'Recupero non disponibile. Riapri la lista e riprova.')
 if(!create)return
 const url=new URL('./gruppo.html',location.href)
 url.searchParams.set('gruppo',gid)
 url.hash='recupero/'+token
 return {...data,url:url.href}
}

export async function resetFromLink(token,username,password,confirm){
 if(local||state.gate!=='login'||!/^[a-f0-9]{64}$/.test(token))throw Error('Riapri il link privato.')
 loginId(username)
 checkPassword(password,confirm)
 const {data,error}=await db.functions.invoke('recupera-password',{body:{token,username,password}})
 if(error||data?.code!=='ok'){
  const info=await error?.context?.json?.().catch(()=>null)
  if(info?.code==='weak')throw Error('Controlla i requisiti della password e riprova.')
  const problem=Error(info?.code==='invalid'?'Nome o link non valido. Chiedi un nuovo link al master.':
   'Cambio non confermato. Prova ad accedere con la nuova password. Se necessario chiedi un nuovo link.')
  problem.offerLogin=info?.code!=='invalid'
  throw problem
 }
 history.replaceState(null,'',location.pathname+location.search)
 refresh()
}
export async function registerInvite(token,username,password,confirm){
 if(local||state.gate!=='login'||!/^[a-f0-9]{64}$/.test(token))throw Error('Link incompleto. Riapri il messaggio privato.')
 const email=loginId(username)
 checkPassword(password,confirm)
 const {data,error}=await db.functions.invoke('attiva-invito',{body:{token,username,password}})
 if(error||!['ok','recovered'].includes(data?.code)){
  const info=await error?.context?.json?.().catch(()=>null)
  const problem=Error(({
   invalid:'Invito già usato, scaduto o revocato. Se hai già creato il tuo account, accedi. Altrimenti chiedi un nuovo invito.',
   taken:'Nome utente già utilizzato. Scegline un altro.',
   weak:'Scegli una password più sicura e riprova.',
   busy:'Attivazione in corso. Riprova tra due minuti con gli stessi dati.'
  })[info?.code]||'Attivazione non confermata. Riprova con gli stessi dati.')
  problem.offerLogin=info?.code==='invalid'
  throw problem
 }
 history.replaceState(null,'',location.pathname+location.search)
 try{
  const {data:session,error:failed}=await db.auth.signInWithPassword({email,password})
  if(failed||!session?.user?.id)throw Error()
  try{sessionStorage.setItem('undicesimo-benvenuto','profilo:'+session.user.id)}catch{}
  location.reload()
 }catch{
  refresh()
  throw Error('Account creato. Accedi con il nome e la password che hai scelto.')
 }
}

// La scheda non indica mai il votante. Il server lo ricava dalla sessione.
export async function finishGame(key,game,operazione,fields){
 const current=state.data.matches?.[key]
 if(local||state.gate||!state.club||!current||current.done||
   (key!==state.data.active&&!current.awaitingVotes))throw Error('Partita cambiata.')
 const {date,time,a,b}=game
 const {error}=await db.rpc('fine_gara',{gid:state.club,gara:key,operazione,
  payload:{date,time,teams:{a,b},...fields}})
 await load()
 if(error)throw Error(error.message)
}

// Solo il master può leggere i candidati rimasti e confermare la decisione.
export async function reviewAwards(gara,decisions,revision,featured={}){
 if(local||state.gate||!state.admin||!state.club||state.data.matches[gara]?.poll?.phase!=='closed')
  throw Error('Riapri i premi dal profilo master.')
 const {data,error}=await db.rpc('fine_gara',{gid:state.club,gara,
  operazione:decisions?'decidi':'dubbi',payload:decisions?{revision,decisions,featured}:{totals:true}})
 if(error)throw Error(error.message)
 if(decisions)await load()
 return data
}

// Canale effimero. Nessun aggiornamento dello stato condiviso.
export function listenStadium(topic,receive,status){
 if(!state.admin||!db?.channel)return
 const channel=db.channel(topic).on('broadcast',{event:'campo'},({payload})=>receive(payload))
 channel.subscribe(value=>status(value==='SUBSCRIBED'))
 let last
 const close=()=>{Promise.resolve(last).finally(()=>db.removeChannel(channel))}
 close.publish=payload=>{
  last=channel.send({type:'broadcast',event:'timer',payload}).catch(()=>{})
 }
 return close
}

export async function stadiumPack(part){
 if(!state.admin||state.gate||state.club!==1||!db)throw Error('Accedi come master.')
 const {data,error}=await db.functions.invoke('libreria-stadio',{body:{gid:state.club,part}})
 if(error||!data)throw Error([401,403].includes(error?.context?.status)?'Accedi di nuovo come master.':'Download non riuscito. Controlla la rete e riprova.')
 return data
}

export async function stadiumClip(event,pair,variant=0){
 if(!state.admin||state.gate||!state.club||!db)throw Error('Accedi come master.')
 const {data,error}=await db.functions.invoke('voci-stadio',{body:{gid:state.club,event,pair,variant}})
 const messages={401:'Accesso scaduto. Accedi di nuovo dopo la partita.',502:'Il servizio vocale non ha restituito audio (502).',
  504:'Tempo scaduto per la voce (504).',403:'Funzione riservata al master del gruppo abilitato.',409:'Controlla nomi e ordine dei portieri e riapri Stadio.',
  503:'Fish Audio non configurato. Manca la chiave privata sul server.',
  429:'Limite Fish Audio raggiunto. Riprova più tardi.',402:'Modalità gratuita non disponibile. Nessun passaggio al piano a pagamento.'}
 if(error){
  const status=error.context?.status
  if(status===502){
   const info=await error.context?.json?.().catch(()=>null)
   const issue={auth:'Fish Audio ha rifiutato l’accesso.',missing:'Risorsa Fish Audio non trovata.',
    request:'Fish Audio ha rifiutato la richiesta vocale.',format:'Formato audio non valido.',
    provider:'Fish Audio temporaneamente non disponibile.'}
   if(Object.hasOwn(issue,info?.reason))throw Error(issue[info.reason]+' (502)')
  }
  throw Error(messages[status]||(Number.isInteger(status)?'Servizio vocale non disponibile ('+status+').':'Collegamento al servizio vocale non riuscito.'))
 }
 if(!(data instanceof Blob)||!data.size)throw Error('File vocale mancante o non leggibile.')
 return new Blob([data],{type:'audio/mpeg'})
}

export async function checkJammable(){
 if(!state.admin||state.gate||!state.club||!db)throw Error('Accedi come master.')
 const {data,error}=await db.functions.invoke('voci-stadio',{body:{gid:state.club,event:'check-jammable'}})
 if(data?.connected===true)return 'Chiave accettata da Jammable. Nessun audio generato.'
 const info=await error?.context?.json?.().catch(()=>null)
 if(info?.reason==='auth')return 'Jammable ha rifiutato la chiave. Controllala in Supabase.'
 if(error?.context?.status===503)return 'Chiave assente sul server. Controlla JAMMABLE_API_KEY in Supabase.'
 return 'Verifica non riuscita. Controlla la sessione e riprova.'
}

export async function duels(partita,azione='leggi',altro=null,tipo=null){
 if(local||!state.club||state.gate)throw Error('Accedi al gruppo.')
 const {data,error}=await db.rpc('duelli',{gid:state.club,partita,azione,altro,tipo})
 if(error)throw Error('Duelli non aggiornati. Riprova.')
 return data
}

// Preferenza di interfaccia dell'account. Non determina permessi o identità.
export async function firstLegend(uid,seen){
 const {data}=await db.auth.getSession()
 if(data.session?.user?.user_metadata?.legends_intro_seen===true)return false
 // Un altro dispositivo può avere aggiornato il profilo dopo l'accesso.
 const {data:{user},error}=await db.auth.getUser()
 if(error||user?.id!==uid||user.user_metadata?.legends_intro_seen===true)return false
 if(seen)await rememberLegend(uid)
 return !seen
}
export async function rememberLegend(uid){
 const {data}=await db.auth.getSession()
 if(data.session?.user?.id!==uid)return
 await db.auth.updateUser({data:{legends_intro_seen:true}})
}
