import {readRoster,counts,returnCode,rosterLink,matchTime,duration,checkLog,minuteLabel} from './polso-core.mjs?v=36.5'
import qrcode from './vendor/qrcode.mjs'

const board=document.querySelector('#board')
const example={tag:'prova',names:['Leo','Max','Ale','Sam','Dani','Eli','Gio','Vale','Nico','Tom']}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const button=(key,text,style='row')=>`<button data-key="${key}" class="${style}">${text}</button>`
let roster,events=[],storageKey,canStore=true,timer
const session=/^#stadio\/([a-f0-9]{48})\/(.+)$/.exec(location.hash)
const demo=!location.hash||session?.[2]==='prova'
let times=[],rev=0,ackRev=0
let sequence=0,queue=Promise.resolve()
let socket,joined=false,retry,remote,waiting,note='',noticeUntil=0,ref=0
const topic=session?'stadio-'+session[1]:''
function notice(text){
 note=text
 noticeUntil=Date.now()+3200
 paint()
}
// La stima è solo visiva. Referto e minuti usano esclusivamente il timer ricevuto.
let estimate
const httpOnly=typeof WebSocket!=='function'
let listening,poll,failed=false
const listenUntil=Date.now()+92*60000
// Una sola lettura in corso. Il corpo contiene la chiave temporanea, mai la rosa.
async function listenTimer(interactive=false){
 if(!session||!httpOnly||remote?.ended||listening||poll||document.hidden&&!interactive||Date.now()>listenUntil)return
 const ctrl=listening=new AbortController()
 const timeout=setTimeout(()=>ctrl.abort(),14500)
 try{
  const response=await fetch('/tempo',{method:'POST',body:session[1],signal:ctrl.signal,
   cache:'no-store',credentials:'omit',referrerPolicy:'origin',redirect:'error'})
  if(response.status!==200)throw Error()
  const t=await response.json()
  if(ctrl!==listening)return
  onTimer(t)
  failed=remote!==t
 }catch{if(ctrl===listening)failed=true}
 finally{
  clearTimeout(timeout)
  if(ctrl===listening){
   listening=null
   paint()
   if(!remote?.ended&&!document.hidden)poll=setTimeout(()=>{poll=null;listenTimer()},failed?3500:350)
  }
 }
}
function played(now,t=remote){
 return Math.min(duration,t.ms+(t.running?Math.max(0,now-t.at):0))
}
function estimateCommand({action,at}){
 const prev=estimate??remote
 if(prev?.ended||prev&&prev.at>=at)return
 if(action==='start'&&!prev?.running&&!prev?.ms)estimate={at,ms:0,running:true}
 if(!prev)return
 if(action==='pause'||action==='stop')estimate={at,ms:played(at,prev),running:false,ended:action==='stop'}
 if(action==='resume'&&!prev.running&&prev.ms)estimate={at,ms:prev.ms,running:true}
}
function paint(){
 const el=board.querySelector('.timer')
 if(!el)return
 const now=Date.now()
 const source=estimate??remote
 const fresh=remote&&!estimate&&(remote.ended||now-remote.at<18000)
 const clock=source?matchTime(played(now,source)):null
 const set=(selector,text)=>{
  const field=el.querySelector(selector)
  if(field.textContent!==text)field.textContent=text
 }
 set('.elapsed',clock?.elapsed??'--:--')
 set('.phase',!source?'Attesa':source.ended?'Fine':source.running?'Tempo':source.ms?'Pausa':'Pronto')
 set('.turn-label',!source?'iPhone':source.ended?'':clock.last?'Fine tra':'Cambio tra')
 set('.remaining',!source||source.ended?'':clock.remaining)
 if(waiting&&now-waiting.at>6000){waiting=null;note='Verifica su iPhone';noticeUntil=now+4500}
 const state=!source?'In attesa di iPhone':!fresh?'Stima · verifica iPhone':''
 const status=[httpOnly&&failed&&!source?'Verifica timer su iPhone':state,rev&&ackRev!==rev?'Da sincronizzare':'',waiting?'Invio…':noticeUntil>now?note:'']
 set('.connection',status.filter(Boolean).join(' · '))
 el.classList.toggle('offline',!source)
}
function onTimer(t){
 if(!t||!Number.isSafeInteger(t.at)||!Number.isFinite(t.ms)||t.ms<0||t.ms>duration||
    typeof t.running!=='boolean'||typeof t.ended!=='boolean'||Math.abs(Date.now()-t.at)>15000)return
 if(remote?.ended||remote&&t.at<remote.at)return
 remote=t
 if(t.ended||estimate&&t.at>=estimate.at)estimate=null
 if(t.ended){
  waiting=null
  closeSocket()
  if(!board.querySelector('#qr,.stats'))list('Partita terminata')
 }
 if(t.saved===rev)ackRev=rev
 if(waiting&&(t.ack===waiting.id||rev&&t.saved===rev&&['goal','assist'].includes(waiting.action))){waiting=null;notice('Ricevuto')}
 paint()
}
// Protocollo Phoenix v1 di Realtime. Solo messaggi della sessione corrente.
function frame(event,payload,channel='realtime:'+topic){
 socket.send(JSON.stringify({topic:channel,event,payload,ref:String(++ref)}))
}
function closeSocket(){
 clearTimeout(retry)
 clearTimeout(poll)
 poll=null
 listening?.abort()
 listening=null
 const old=socket
 socket=null
 joined=false
 old?.close()
}
async function connect(interactive=false){
 if(httpOnly)return listenTimer(interactive)
 if(!session||(!interactive&&document.hidden)||socket||remote?.ended)return
 try{
  const {supabaseConfig:c}=await import('./config.js?v=10')
  if(socket||(!interactive&&document.hidden)||remote?.ended)return
  const ws=socket=new WebSocket(c.url.replace(/^https:/,'wss:')+'/realtime/v1/websocket?apikey='+encodeURIComponent(c.key)+'&vsn=1.0.0')
  let join
  ws.onopen=()=>{
   if(ws!==socket)return
   join=String(ref+1)
   frame('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},postgres_changes:[],private:false}})
  }
  ws.onmessage=async e=>{
   if(ws!==socket)return
   let msg
   try{
    const raw=typeof e.data==='string'?e.data:await new Response(e.data).text()
    if(ws!==socket)return
    msg=JSON.parse(raw)
   }catch{return}
   if(msg.topic!=='realtime:'+topic)return
   if(msg.event==='phx_reply'&&String(msg.ref)===join){
    if(msg.payload?.status!=='ok')return ws.close()
    joined=true
    send('sync')
    // Un primo invio può perdersi mentre il telefono riapre il canale.
    setTimeout(()=>{
     if(ws===socket&&joined&&(!remote||Date.now()-remote.at>8000))send('sync')
    },2000)
   }
   if(msg.event==='broadcast'&&msg.payload?.event==='timer')onTimer(msg.payload.payload??msg.payload)
   if(['phx_error','phx_close'].includes(msg.event))ws.close()
  }
  ws.onclose=()=>{
   if(ws!==socket)return
   closeSocket()
   retry=setTimeout(connect,3000)
  }
 }catch{retry=setTimeout(connect,5000)}
}
function send(action,index){
 if(!session||remote?.ended)return
 const payload={action,index,score:currentScore(),at:Date.now(),seq:++sequence}
 if(rev)payload.log={tag:roster.tag,events,times,rev}
 const id=payload.at+'-'+payload.seq
 if(action!=='sync'){
  if(waiting?.action===action&&index===undefined&&Date.now()-waiting.at<2000)return
  waiting={id,action,at:payload.at}
  if(typeof WebSocket==='function')estimateCommand(payload)
 }
 const message={topic,event:'campo',payload}
 if(joined&&socket?.readyState===1){
  try{
   frame('broadcast',{type:'broadcast',event:'campo',payload})
   // La connessione può sembrare aperta al risveglio. Ritenta una sola
   // volta con lo stesso identificativo, senza ripetere suoni o conteggi.
   const scoreAction=action==='goal'||action==='assist'
   if(scoreAction||['start','pause','resume','stop'].includes(action))setTimeout(()=>{
    if(scoreAction&&(payload.log?.rev!==rev||ackRev===rev))return
    if(!remote?.ended&&waiting?.id===id&&Date.now()-payload.at<5000)post(message,id)
   },1800)
   return
  }catch{closeSocket();connect()}
 }
 post(message,id)
}
function post(message,id){
 // Il segnapunti continua a funzionare anche durante la riconnessione.
 queue=queue.then(async()=>{
  if(Date.now()-message.payload.at>12000)throw Error()
  const {supabaseConfig:c}=await import('./config.js?v=10')
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),4500)
  try{
   const r=await fetch(c.url+'/realtime/v1/api/broadcast',{method:'POST',signal:ctrl.signal,
    headers:{apikey:c.key,'Content-Type':'application/json'},
    body:JSON.stringify({messages:[message]})})
   if(!r.ok)throw Error()
  }finally{clearTimeout(timeout)}
 }).catch(()=>{
  if(waiting?.id===id)waiting=null
  if(estimate?.at===message.payload.at)estimate=null
  notice('Audio offline')
 })
}
if(session){
 const wake=()=>{paint();closeSocket();connect()}
 // Il browser può riprendere senza visibilitychange, con un socket aperto
 // solo in apparenza. Richiedi lo stato senza ripetere l'ultimo comando.
 function recover(){
  if(document.hidden||remote?.ended)return
  paint()
  if(!joined||!remote||Date.now()-remote.at>8000)wake()
  else send('sync')
 }
 window.addEventListener('focus',recover)
 document.addEventListener('visibilitychange',wake)
 window.addEventListener('pagehide',closeSocket)
 window.addEventListener('pageshow',e=>{if(e.persisted)recover();else{paint();connect()}})
 window.addEventListener('online',wake)
 setInterval(paint,500)
 setInterval(()=>{if(rev!==ackRev&&!document.hidden&&!remote?.ended)send('sync')},5000)
 setInterval(()=>{
  if(document.hidden||remote?.ended)return
  if(httpOnly)return listenTimer()
  if(!joined||!remote||Date.now()-remote.at>18000)wake()
  else frame('heartbeat',{},'phoenix')
 },12000)
}
const labels=['Gol','Assist']
const side=i=>i<roster.names.length/2?'Bianchi':'Neri'
const name=i=>escape(roster.names[i])
const describe=n=>labels[n%2]+' · '+name(Math.floor(n/2))
const totals=()=>counts(roster.names.length,events)
const back=(key='back')=>button(key,'← Indietro<span class="return-note">La X chiude la pagina</span>','back')

function show(html){
 clearTimeout(timer)
 board.innerHTML=html
 if(session&&!board.querySelector('#qr')){
  const header=board.querySelector('.header')
  const clock=document.createElement('div')
  clock.className='timer'
  clock.innerHTML='<div><span class="phase"></span><b class="elapsed"></b></div><div><span class="turn-label"></span><b class="remaining"></b></div><small class="connection"></small>'
  if(header)header.append(clock)
  else board.prepend(clock)
  paint()
 }
 window.scrollTo(0,0)
}
function persist(next){
 counts(roster.names.length,next)
 const now=Date.now()
 const stamp=session&&remote?.running&&Math.abs(now-remote.at)<18000?Math.floor(played(now)/1000):null
 times=next.length>events.length?[...times,stamp]:times.slice(0,next.length)
 events=next
 rev=Math.max(now,rev+1)
 try{
  localStorage.setItem(storageKey,JSON.stringify(events))
  localStorage.setItem(storageKey+'-tempi',JSON.stringify({tag:roster.tag,events,times,rev}))
  canStore=true
 }
 catch{canStore=false}
}
function currentScore(){
 const result=[0,0]
 totals().forEach(([g],i)=>result[side(i)==='Bianchi'?0:1]+=g)
 return result
}
function score(){
 const result=currentScore()
 return `<div class="score">Bianchi <strong>${result.join(' – ')}</strong> Neri</div>`
}
function list(message=''){
 const half=roster.names.length/2
 const player=i=>button('p'+i,name(i),'player '+(i<half?'white':'black'))
 const last=events[events.length-1]
 show(`<div class="header">${score()}${message?`<div class="toast" role="status">${message}</div>`:''}</div>
 <div class="grid">${roster.names.slice(0,half).map((_,i)=>player(i)+player(i+half)).join('')}</div>
 ${session?button('stadium','Stadio · Timer') : ''}
 ${button('summary','Riepilogo'+(demo?'':' e QR'))}
 ${events.length?button('undo','Annulla · '+describe(last)+' ›','undo'):''}
 ${demo?'<p class="badge">Prova · Nessun referto</p>':''}
 ${!canStore?'<p class="note">Memoria non disponibile. Tieni aperta la pagina.</p>':''}`)
 if(message)timer=setTimeout(()=>board.querySelector('.toast')?.remove(),900)
}
function select(i){
 const row=totals()[i]
 show(`<p class="badge">${side(i)} · ${row[0]} G · ${row[1]} A</p><h1>${name(i)}</h1>
 <div class="grid">${labels.map((label,j)=>button('e'+(i*2+j),`<span>${label}</span><b>+1</b>`,'action')).join('')}</div>
 ${back()}`)
}
function summary(){
 show(score()+back()+(demo?'':button('qr','Mostra QR'))+
 ['Bianchi','Neri'].map(team=>`<h2>${team}</h2><div class="stats"><span>Nome</span><b>G</b><b>A</b>`+
 totals().map(([g,a],i)=>side(i)===team?`<span>${name(i)}</span><b>${g}</b><b>${a}</b>`:'').join('')+'</div>').join('')+
 (events.length?'<h2>Azioni</h2>'+events.map((e,i)=>'<p class="note">'+minuteLabel(times[i])+' '+describe(e)+'</p>').reverse().join(''):'')+
 button('back','← Indietro','back')+
 (location.hash.startsWith('#gara/')&&canStore?button('reload','Aggiorna squadre'):'')+(events.length?button('reset','Azzera dati','cancel'):''))
}
const requested=new URLSearchParams(location.search).get('gruppo')
const group=/^[1-9][0-9]{0,8}$/.test(requested)?Number(requested):1
function qr(){
 const target=new URL('./',location.href)
 if(group>1)target.searchParams.set('gruppo',group)
 target.hash='polso/'+returnCode(roster.tag,totals())
 const code=qrcode(0,'M')
 code.addData(target.href)
 code.make()
 show('<canvas id="qr" aria-label="Inquadra il QR con iPhone"></canvas>'+back('summary')+'<p class="note">Inquadra con iPhone e apri la bozza da master.</p>')
 const canvas=board.querySelector('canvas'),size=code.getModuleCount()
 const cell=6
 canvas.width=canvas.height=(size+8)*cell
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
 c.fillStyle='black'
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(code.isDark(i,j))c.fillRect((j+4)*cell,(i+4)*cell,cell,cell)
}
// Il secondo tocco di un doppio tap non deve confermare una rimozione.
function askRemoval(all){
 if(!events.length)return list()
 const title=all?'Azzerare la gara?':'Annullare l’azione?'
 const detail=all?'Tutte le azioni':describe(events.at(-1))
 show(`<h2>${title}</h2><p class="badge">${detail}</p>`+
  back(all?'summary':'back')+button(all?'clear':'remove',all?'Sì, azzera tutto':'Sì, annulla','cancel'))
 const confirm=board.querySelector('.cancel')
 confirm.disabled=true
 timer=setTimeout(()=>{confirm.disabled=false},650)
}
function dismissRemoval(){
 if(board.querySelector('[data-key="clear"],[data-key="remove"]'))list()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)dismissRemoval()})
window.addEventListener('pagehide',dismissRemoval)
board.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const k=b.dataset.key
 if(session&&!remote?.ended&&!socket)connect(true)
 if(session&&k==='reconnect'){
  closeSocket()
  notice('Riconnessione…')
  connect(true)
  return
 }
 if(remote?.ended&&/^(stadium|audio-|p[0-9]|e[0-9]|undo|remove|reconnect)/.test(k))return notice('Partita terminata')
 if(session&&k==='stadium')return show(button('reconnect','Ricollega timer')+['test','start','pause','resume','end'].map((a,i)=>button('audio-'+a,['Prova audio','Inizia','Pausa','Riprendi','Termina…'][i])).join('')+back())
 if(session&&k==='audio-end')return show(button('audio-stop','Ferma lo stadio','cancel')+back())
 if(session&&k.startsWith('audio-')){send(k.slice(6));return list()}
 if(k==='reload')return location.reload()
 if(/^p\d+$/.test(k))return select(Number(k.slice(1)))
 if(/^e\d+$/.test(k)){
  const n=Number(k.slice(1))
  try{persist([...events,n]);send(n%2?'assist':'goal',Math.floor(n/2));list('✓ '+describe(n))}catch{list('Massimo 99')}
 }else if(k==='undo')askRemoval(false)
 else if(k==='remove'){persist(events.slice(0,-1));send('sync');list('Azione annullata')}
 else if(k==='summary')summary()
 else if(k==='qr')qr()
 else if(k==='reset')askRemoval(true)
 else if(k==='clear'){persist([]);send('sync');list()}
 else list()
}
window.onhashchange=()=>location.reload()
function start(current){
 roster=current
 storageKey=demo&&session?'undicesimo:prova:'+session[1].slice(0,12):'undicesimo-polso-'+(group>1?'g'+group+':':'')+roster.tag
 if(session&&!demo&&new URLSearchParams(location.search).get('arbitro')==='1')storageKey+='-arbitro-'+session[1].slice(0,12)
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'[]')
  if(!Array.isArray(saved))throw Error()
  counts(roster.names.length,saved)
  events=saved
  times=saved.map(()=>null)
  rev=saved.length?1:0
  const log=JSON.parse(localStorage.getItem(storageKey+'-tempi')||'null')
  if(log&&JSON.stringify(log.events)===JSON.stringify(saved)){
   checkLog(log,roster.tag,roster.names.length)
   times=log.times
   rev=log.rev
  }
 }catch{canStore=false}
 list()
 if(session)connect()
 // La chiave della partita è disponibile solo dopo il caricamento delle squadre.
 if(canStore&&!events.length)import('./passaggio.mjs?v=37.3')
  .then(({avvia})=>avvia({partita:storageKey,inCorso:()=>!canStore||events.length>0}))
  .catch(()=>{}) // L’avviso è facoltativo, il segnapunti deve restare disponibile.
}
function unavailable(message){
 show('<h2>'+message+'</h2>'+button('reload','Riprova'))
}
async function loadCurrent(key){
 if(!/^[a-f0-9]{64}$/.test(key))return unavailable('Link incompleto')
 show('<h2>Carico le squadre…</h2>')
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),9000)
 try{
  const {supabaseConfig}=await import('./config.js?v=10')
  const response=await fetch(supabaseConfig.url+'/rest/v1/rpc/leggi_polso',{
   method:'POST',headers:{apikey:supabaseConfig.key,'Content-Type':'application/json'},
   body:JSON.stringify({chiave:key}),signal:controller.signal,cache:'no-store',credentials:'omit',redirect:'error'
  })
  if(!response.ok)throw Error()
  const data=await response.json()
  if(!data||data.stato==='revocato')return unavailable('Link non valido o revocato')
  if(data.stato==='pausa')return unavailable('Nessuna gara aperta')
  if(data.stato==='attesa')return unavailable('Squadre da preparare')
  if(!data.mid||!data.date||!Array.isArray(data.a)||!Array.isArray(data.b)||
     data.a.length!==data.b.length||data.names.length!==data.a.length*2)throw Error()
  const players=Object.fromEntries([...data.a,...data.b].map((id,i)=>[id,{name:data.names[i]}]))
  start(readRoster(rosterLink(data.mid,data,players)))
 }catch{unavailable('Squadre non disponibili. Verifica la rete.')}
 finally{clearTimeout(timeout)}
}
if(location.hash.startsWith('#gara/'))loadCurrent(location.hash.slice(6))
else{
 try{start(demo?example:readRoster(session?.[2]??location.hash.slice(1)))}
 catch{board.textContent='Link incompleto. Richiedi il link delle squadre.'}
}
