import {readRoster,turn,duration,matchTime,checkLog,goalCue,minuteLabel} from './polso-core.mjs?v=36.7'
export {turn,duration}
export function clock(){
 let start=null,played=0,ended=false
 const elapsed=now=>Math.min(duration,played+(start===null?0:Math.max(0,now-start)))
 return (action,now=Date.now())=>{
  if(!ended){
   if(action==='start'&&start===null&&!played)start=now
   if(action==='resume'&&start===null&&played)start=now
   if(action==='pause'||action==='stop'||elapsed(now)>=duration){
    played=elapsed(now)
    start=null
    ended=action==='stop'||played>=duration
   }
  }
  const ms=elapsed(now)
  return {ms,round:matchTime(ms).round,running:start!==null,ended}
 }
}
export function keepers(names,round){
 const half=names.length/2,i=round%half
 return 'Bianchi, '+names[i]+'. Neri, '+names[i+half]+'.'
}
// Esaurisce il mazzo prima di riutilizzare una frase.
export function rotation(){
 let bag=[],previous
 return items=>{
  if(!items.length)return
  bag=bag.filter(item=>items.includes(item))
  if(!bag.length)bag=items.slice()
  const options=bag.length>1?bag.filter(x=>x!==previous):bag
  previous=options[Math.floor(Math.random()*options.length)]
  bag.splice(bag.indexOf(previous),1)
  return previous
 }
}
// ArrayBuffer anche su WebKit, dove i Blob possono non sopravvivere alla riapertura.
function voiceStore(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('undicesimo-stadio',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('mp3')
  req.onerror=req.onblocked=()=>reject(Error('Archivio non disponibile'))
  req.onsuccess=()=>resolve(req.result)
 })
}
function voiceFile(db,key,bytes){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('mp3',bytes?'readwrite':'readonly')
  const store=tx.objectStore('mp3')
  const req=bytes?store.put(bytes,key):store.get(key)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
export function stadium(dialog,roster,club,listen,valid,generate,book){
 const root=dialog.querySelector('.stadium'),get=k=>root.querySelector('[data-s="'+k+'"]')
 const names=roster?readRoster(roster).names:['Leo','Max','Ale','Sam','Dani','Eli','Gio','Vale','Nico','Tom']
 const tag=roster?readRoster(roster).tag:'prova'
 let saved=0,latest=0,context=null
 const prefs='undicesimo:audio:1'
 let settings={}
 try{settings=JSON.parse(localStorage.getItem(prefs))||{}}catch{}
 const levels={whistle:'Fischi',crowd:'Esultanza',voice:'Voci'}
 const key=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
 const url=new URL('polso.html?v=37.3.2',location.href)
 if(club>1)url.searchParams.set('gruppo',club)
 url.hash='stadio/'+key+'/'+(roster||'prova')
 const actions=(pairs)=>pairs.map(([key,label])=>`<button type="button" data-s="${key}">${label}</button>`).join('')
 root.innerHTML=`<p>${roster?'Squadre confermate':'Prova · Nomi di esempio'} · 60 minuti</p>
 <div class="stadium-board">
 <div class="stadium-score"><div><b data-s="white">0</b>Bianchi</div><strong data-s="time">00:00</strong><div><b data-s="black">0</b>Neri</div></div>
 <b data-s="shift"></b><div class="next-keepers" data-s="next"><b data-s="nextNames"></b><strong data-s="countdown"></strong></div>
 <span data-s="line" role="status"></span></div>
 <div class="stadium-controls">${actions([['start','Inizia'],['pause','Pausa'],['resume','Riprendi'],['end','Termina…'],['stop','Conferma fine'],['cancel','Indietro']])}</div>
 <button type="button" class="primary wide" data-s="unlock">Attiva audio e prova il fischio</button>
 <p data-s="audio" role="status">Per partire dal Watch attiva prima l’audio sull’iPhone.</p>
 <p data-s="progress" role="status">Recupero telecronaca…</p>
 <button type="button" data-s="retry" hidden>Riprova voci mancanti</button>
 <p data-s="log" role="status">${book?'In attesa delle azioni dal Watch.':'Prova · Nessun salvataggio'}</p>
 <details class="quick" data-s="history" hidden><summary>Cronaca dal Watch</summary><ol data-s="events"></ol></details>
 <div class="stadium-controls" data-s="tests">${actions([['goal','Prova gol'],['assist','Prova assist'],['change','Prova cambio'],['equalizer','Prova pareggio']])}</div>
 <details class="quick mixer"><summary>Fischietto e volumi</summary>
 <label>Fischietto<select data-s="style"><option value="calcio">Metallico · Campo</option><option value="palestra">Arbitro · Palestra</option></select></label>
 ${Object.entries(levels).map(([k,label])=>`<label>${label} <output data-s="${k}Value"></output><input type="range" min="0" max="100" step="5" data-s="${k}"></label>`).join('')}
 <p class="hint">Voci sintetiche Fish Audio. Le frasi senza nomi rimangono su questo dispositivo finché conservi i dati del sito. Al cambio sentirai un fischio e “Cambio portieri”.</p>
 </details>
 <p data-s="screen"></p><p class="hint">Collega la cassa Bluetooth e tieni questa finestra in primo piano. Chiudendo fermi la sessione.</p>
 <p data-s="network">Collegamento…</p>
 <button type="button" data-s="copy" disabled class="wide">Copia link Watch privato</button>
 <p class="hint">Invialo solo a te in Messaggi. Chi lo riceve può leggere i nomi e comandare l’audio durante la sessione. Dal Watch prova Stadio → Prova audio prima di iniziare. ${roster?'Con il link di questa sessione il Watch invia la bozza. Conserva il QR di riserva.':'Prova con nomi fittizi. Nessun referto o QR.'}</p>`
 const tick=clock(),deadline=Date.now()+5400000
 let lock,requesting=false,disposed=false,round=-1,warning=-1,confirm=false,ready=false,disconnect
 const sounds={goal:audioClip('gol.mp3','crowd')}
 let mixer
 const gains={}
 const remember=()=>{try{localStorage.setItem(prefs,JSON.stringify(settings))}catch{}}
 function setWhistles(){
  const style=get('style').value
  sounds.test?.pause()
  sounds.change?.pause()
  sounds.test=audioClip(style+'-inizio.mp3','whistle')
  sounds.change=audioClip(style+'-cambio.mp3','whistle')
  settings.style=style
 }
 get('style').value=settings.style==='palestra'?'palestra':'calcio'
 setWhistles()
 get('style').onchange=()=>{silence();setWhistles();remember();get('audio').textContent='Riattiva l’audio per provare il nuovo fischietto.'}
 for(const channel of Object.keys(levels)){
  const input=get(channel)
  input.value=settings[channel]??100
  const adjust=()=>{
   settings[channel]=Number(input.value)
   get(channel+'Value').textContent=input.value+'%'
   if(gains[channel])gains[channel].gain.value=input.value/100
  }
  adjust()
  input.oninput=()=>{adjust();remember()}
 }
 function activateMixer(){
  try{
   if(!mixer){
    mixer=new AudioContext()
    for(const k of Object.keys(levels)){
     gains[k]=mixer.createGain()
     gains[k].gain.value=settings[k]/100
     gains[k].connect(mixer.destination)
    }
   }
   mixer.resume().catch(()=>{})
  }catch{}
 }
 // Un solo contesto sbloccato dal gesto sul telefono. Nessun play simultaneo delle voci.
 function audioClip(file,channel){
  let buffer,source,serial=0,element
  const bytes=typeof file==='string'&&window.AudioContext?fetch(file).then(r=>r.arrayBuffer()).catch(()=>null):null
  const clip={
   pause(){
    serial++
    if(source){source.onended=null;source.stop();source=null}
    if(element){element.onended=element.onerror=null;element.pause()}
   },
   async play(level=1){
    clip.pause()
    const token=serial
    if(mixer&&gains[channel]){
     if(mixer.state!=='running')await mixer.resume()
     if(!buffer){
      const data=await (bytes||file.arrayBuffer())
      if(!data)throw Error('Audio mancante')
      buffer=await mixer.decodeAudioData(data.slice(0))
     }
     if(token!==serial)return
     source=mixer.createBufferSource()
     source.buffer=buffer
     const volume=mixer.createGain()
     volume.gain.value=level
     source.connect(volume).connect(gains[channel])
     source.onended=()=>{if(token===serial){source=null;clip.onended?.()}}
     source.start()
    }else{
     if(!element)element=new Audio(typeof file==='string'?file:URL.createObjectURL(file))
     element.onended=()=>clip.onended?.()
     element.onerror=()=>clip.onerror?.()
     element.volume=settings[channel]/100*level
     element.currentTime=0
     await element.play()
    }
   },
   release(){
    clip.pause()
    if(element&&typeof file!=='string')URL.revokeObjectURL(element.src)
   }
  }
  return clip
 }
 const generated=new Map()
 let preparing=false,score='',lastAt=0,finalMinutes=false
 const picks={goal:rotation(),assist:rotation()}
 const pack=[['goal'],['assist'],['keepers'],['equalizer'],['lead'],['comeback'],['brace'],['hat'],['last'],['end'],
  ...Array.from({length:9},(_,i)=>[['goal',i+1],['assist',i+1]]).flat()]
 async function prepare(){
  if(!generate||preparing||disposed||!valid())return
  preparing=true
  get('retry').hidden=true
  const progress=get('progress')
  let cache,problem=''
  try{
   try{cache=await voiceStore()}catch{}
   const missing=[]
   // Leggi prima tutti i file salvati, anche se la generazione è offline.
   for(const [event,n=0] of pack){
    if(disposed||!valid())return
    const id=event+(n||'')
    if(generated.has(id))continue
    const key='v1/'+club+'/'+id+'.mp3'
    let blob
    try{
     const bytes=cache&&await voiceFile(cache,key)
     if(bytes?.byteLength)blob=new Blob([bytes],{type:'audio/mpeg'})
    }catch{}
    if(blob?.size)generated.set(id,audioClip(blob,'voice'))
    else missing.push({id,key,event,n})
   }
   for(const {id,key,event,n} of missing){
    if(disposed||!valid())return
    progress.textContent='Telecronaca · '+generated.size+'/'+pack.length+' pronte. Puoi già iniziare.'
    const blob=await generate(event,null,n)
    if(!blob?.size)throw Error('File vuoto.')
    try{if(cache)await voiceFile(cache,key,await blob.arrayBuffer())}catch{cache?.close();cache=null}
    if(disposed||!valid())return
    generated.set(id,audioClip(blob,'voice'))
   }
  }catch(e){problem=e.message||'Servizio non disponibile.'}
  finally{
   cache?.close()
   preparing=false
   if(!disposed){
    get('retry').hidden=!problem
    progress.textContent=problem?'Voci pronte · '+generated.size+'/'+pack.length+'. '+problem:
     'Telecronaca pronta · '+generated.size+' frasi'+(cache?'':' · solo questa sessione')
   }
  }
 }
 let active=null,pending=[],nextTimer,watchdog
 function silence(){
  clearTimeout(nextTimer)
  clearTimeout(watchdog)
  if(active){active.onended=active.onerror=null;active.pause();active=null}
  pending=[]
  sounds.goal.pause()
 }
 function cheer(){sounds.goal.play(.16).catch(()=>{})}
 function pump(){
  if(disposed||active||!pending.length)return
  const {kind,clip}=pending.shift()
  active=clip
  const done=()=>{
   if(active!==clip)return
   clearTimeout(watchdog)
   clip.onended=clip.onerror=null
   clip.pause()
   active=null
   nextTimer=setTimeout(pump,180)
  }
  clip.onended=clip.onerror=done
  watchdog=setTimeout(done,15000)
  if(kind==='goal'&&clip!==sounds.goal)cheer()
  clip.play().catch(e=>{
   if(disposed||active!==clip)return
   if(e.name!=='AbortError'){ready=false;get('audio').textContent='Audio bloccato. Riattivalo dal telefono.'}
   done()
  })
 }
 function play(kind){
  if(!ready){get('audio').textContent='Attiva prima l’audio su iPhone.';return}
  const special=kind==='goal'&&context?.key&&generated.get(context.key)
  const choice=!special&&picks[kind]?.([...generated.keys()].filter(k=>k.startsWith(kind)))
  const clip=special||generated.get(choice||kind)||sounds[kind]
  if(kind==='test')silence()
  if(!clip)return
  if(pending.length>=3)pending.shift()
  pending.push({kind,clip})
  pump()
 }
 function signal(index,start=false){
  get('line').textContent=(start?'Si parte! ':'Cambio portieri! ')+keepers(names,index)
  silence()
  play(start?'test':'change')
  if(!start&&generated.has('keepers'))play('keepers')
 }
 function announce(line,kind){
  get('line').textContent=line
  if(kind)play(kind)
 }
 async function screen(){
  if(disposed||document.hidden||requesting||lock||!ready)return
  requesting=true
  try{
   const handle=await navigator.wakeLock.request('screen')
   if(disposed||document.hidden){await handle.release();return}
   lock=handle
   get('screen').textContent='Schermo attivo · Fine automatica dopo 60′ di gioco o 90′ dall’apertura'
   handle.addEventListener('release',()=>{
    if(!disposed&&lock===handle){lock=null;get('screen').textContent='Schermo libero · Verifica il blocco automatico.'}
   })
  }catch{if(!disposed)get('screen').textContent='Schermo attivo non disponibile. Evita il blocco del telefono.'}
  finally{requesting=false}
 }
 function visibility(){
  if(document.hidden){lock?.release();lock=null}
  else {update();screen()}
 }
 function finish(keepMixer=false){
  if(disposed)return
  disposed=true
  clearInterval(interval)
  document.removeEventListener('visibilitychange',visibility)
  window.removeEventListener('pagehide',finish)
  dialog.removeEventListener('close',finish)
  lock?.release()
  disconnect?.()
  if(keepMixer!==true)mixer?.close().catch(()=>{})
  for(const clip of Object.values(sounds))clip.pause()
  silence()
  for(const clip of generated.values())clip.release()
  generated.clear()
  const report=book&&saved&&saved===latest&&valid()
  root.textContent='Sessione terminata. '+(score?'Ultimo punteggio dal Watch · '+score+'. ':'')+'Per ripartire riapri Modalità Stadio.'
  if(book&&!report)root.textContent+=' Verifica il QR sul Watch prima di chiudere il referto.'
  if(report)root.insertAdjacentHTML('beforeend','<button type="button" class="primary wide" data-act="detailed">Controlla referto Watch</button>')
 }
 let lastUpdate=0
 function publish(t,ack){
  lastUpdate=Date.now()
  disconnect?.publish?.({at:lastUpdate,ms:t.ms,running:t.running,ended:t.ended,ack,saved})
 }
 function update(action='',index=0,ack){
  if(disposed)return
  if(!root.isConnected||!dialog.open||!valid()||Date.now()>=deadline)return finish()
  const t=tick(action)
  if(action||t.ended||Date.now()-lastUpdate>=8000)publish(t,ack)
  if(t.ended){
   const outro=ready&&generated.get('end')
   if(outro)generated.delete('end')
   finish(!!outro)
   if(outro){
    const release=()=>{
     mixer?.close().catch(()=>{})
     outro.pause()
     outro.onended=outro.onerror=null
     outro.release()
     dialog.removeEventListener('close',release)
    }
    dialog.addEventListener('close',release)
    outro.onended=outro.onerror=release
    outro.play().catch(release)
   }
   return
  }
  const {elapsed,remaining,last}=matchTime(t.ms)
  get('time').textContent=elapsed
  get('shift').textContent=(t.running?'In porta':t.ms?'Pausa':'Primo turno')+' · '+keepers(names,t.round)
  get('next').hidden=!t.ms&&!t.running
  get('countdown').textContent=remaining
  get('nextNames').textContent=last?'Fine tra':'Cambio tra · '+keepers(names,t.round+1)
  get('next').classList.toggle('soon',t.running&&turn-t.ms%turn<=15000)
  for(const [k,visible] of Object.entries({start:!t.running&&!t.ms,pause:t.running,resume:!t.running&&t.ms,end:true})){
   get(k).hidden=confirm||!visible
  }
  get('tests').hidden=t.running
  get('unlock').textContent=ready?'Riprova il fischio':'Attiva audio e prova il fischio'
  get('stop').hidden=get('cancel').hidden=!confirm
  if(t.running&&round<t.round){
   round=t.round
   signal(round,round===0)
  }else if(t.running&&!last&&turn-t.ms%turn<=15000&&warning!==t.round){
   warning=t.round
   announce('Tra quindici secondi in porta. '+keepers(names,t.round+1))
  }
  if(t.running&&!finalMinutes&&t.ms>=duration-300000){
   finalMinutes=true
   if(t.ms<duration-290000)announce('Ultimi cinque minuti!','last')
  }
  if(action==='goal')announce(context?.line||'Gol di '+names[index]+'! Che spettacolo!','goal')
  context=null
  if(action==='assist')announce('Assist di '+names[index]+'. Un passaggio al bacio!','assist')
  if(action==='change'&&!t.running)signal(t.round+1)
  if(action==='test'&&!t.running)announce('Prova audio','test')
 }
 root.onclick=async e=>{
  const k=e.target.closest('button')?.dataset.s
  if(!k)return
  if(k==='equalizer'){
   if(!generated.has('equalizer')){
    get('audio').textContent='Pareggio in preparazione. Puoi provare il fischio.'
    return
   }
   context=goalCue([names.length,0],names)
   announce(context.line,'goal')
   context=null
   return
  }
  if(k==='retry')return prepare()
  if(k==='copy'){
   try{await navigator.clipboard.writeText(url.href);if(!disposed)get(k).textContent='Link copiato'}
   catch{if(disposed)return;get('network').textContent='Copia manualmente il link privato';const field=document.createElement('textarea');field.readOnly=true;field.value=url.href;root.append(field);field.select()}
   return
  }
  if(k==='unlock'||k==='start'||k==='resume'){
   activateMixer()
   ready=true
   get('audio').textContent='Audio attivo · Verifica il volume della cassa.'
   screen()
   if(k==='unlock'){
    play('test')
    return
   }
  }
  confirm=k==='end'
  update(k)
 }
 const seen=new Set()
 function scoreboard(totals){
  get('white').textContent=totals[0]
  get('black').textContent=totals[1]
  score='Bianchi '+totals.join(' – ')+' Neri'
 }
 let lastControl=0
 disconnect=listen('stadio-'+key,p=>{
  if(disposed||!valid()||!root.isConnected||!dialog.open||!p||!Number.isSafeInteger(p.at)||Math.abs(Date.now()-p.at)>15000||!Number.isSafeInteger(p.seq))return
  const id=p.at+'-'+p.seq
  if(seen.has(id)){publish(tick(''),id);return}
  if(!['test','pause','resume','start','stop','goal','assist','sync'].includes(p.action))return
  if(['goal','assist'].includes(p.action)&&(!Number.isInteger(p.index)||!names[p.index]))return
  if(['start','pause','resume','stop'].includes(p.action)){
   if(p.at<lastControl)return
   lastControl=p.at
  }
  if(p.log){
   try{
    const {events,times,rev,tag:incoming}=p.log
    const log={tag:incoming,events,times,rev}
    const rows=checkLog(log,tag,names.length)
    if(log.rev>p.at+15000)return
    if(log.rev<latest&&['goal','assist','sync'].includes(p.action)){publish(tick(''),id);return}
    const fresh=log.rev>latest
    latest=Math.max(latest,log.rev)
    if(book&&log.rev!==saved){
     book.save(log)
     saved=log.rev
    }else if(!book)saved=log.rev
    const last=log.events.at(-1)
    const totals=[0,0]
    rows.forEach(([g],i)=>totals[Number(i>=names.length/2)]+=g)
    scoreboard(totals)
    if(fresh){
     get('history').hidden=!events.length
     get('events').replaceChildren(...events.map((event,i)=>{
      const item=document.createElement('li'),player=Math.floor(event/2)
      item.textContent=minuteLabel(times[i])+' · '+(event%2?'Assist':'Gol')+' · '+names[player]+(player<names.length/2?' · Bianchi':' · Neri')
      return item
     }).reverse())
    }
    const label=last==null?'Registro vuoto':minuteLabel(log.times.at(-1))+' '+(last%2?'Assist':'Gol')+' · '+names[Math.floor(last/2)]
    get('log').textContent=(book?'Bozza salvata':'Prova')+' · '+totals.join(' – ')+' · '+label
    if(['goal','assist'].includes(p.action)){
     if(!fresh||last!==2*p.index+Number(p.action==='assist')){publish(tick(''),id);return}
     if(p.action==='goal')context=goalCue(log.events,names)
    }
   }catch{
    get('log').textContent='Bozza non aggiornata. Conserva il QR del Watch.'
   }
  }
  if(!p.log&&!latest&&p.at>=lastAt&&Array.isArray(p.score)&&p.score.length===2&&p.score.every(n=>Number.isInteger(n)&&n>=0&&n<=792)){
   lastAt=p.at
   scoreboard(p.score)
  }
  seen.add(id)
  get('network').textContent='Watch · Comando ricevuto'
  update(p.action,p.index,id)
 },ok=>{
  if(disposed)return
  lastUpdate=0
  get('network').textContent=ok?'Canale pronto · Prova il collegamento':'Canale offline · Usa i comandi locali'
  get('copy').disabled=!ok
 })
 if(!disconnect)get('network').textContent='Solo prova locale'
 const interval=setInterval(()=>update(),500)
 dialog.addEventListener('close',finish)
 window.addEventListener('pagehide',finish)
 document.addEventListener('visibilitychange',visibility)
 update()
 if(generate)prepare()
}
