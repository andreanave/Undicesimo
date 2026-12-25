import {readRoster,turn,duration,matchTime} from './polso-core.mjs?v=36.4'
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
export function stadium(dialog,roster,club,listen,valid,generate){
 const root=dialog.querySelector('.stadium'),get=k=>root.querySelector('[data-s="'+k+'"]')
 const names=roster?readRoster(roster).names:['Leo','Max','Ale','Sam','Dani','Eli','Gio','Vale','Nico','Tom']
 const key=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
 const url=new URL('polso.html?v=36.4',location.href)
 if(club>1)url.searchParams.set('gruppo',club)
 url.hash='stadio/'+key+'/'+(roster||'prova')
 const actions=(pairs)=>pairs.map(([key,label])=>`<button type="button" data-s="${key}">${label}</button>`).join('')
 root.innerHTML=`<p>${roster?'Squadre confermate':'Prova · Nomi di esempio'} · 60 minuti</p>
 <div class="stadium-board"><strong data-s="time">00:00</strong><b data-s="shift"></b><span data-s="line" role="status"></span></div>
 <div class="stadium-controls">${actions([['start','Inizia'],['pause','Pausa'],['resume','Riprendi'],['end','Termina…'],['stop','Conferma fine'],['cancel','Indietro']])}</div>
 <p class="hint">Collega la cassa nelle impostazioni Bluetooth. Tieni questa finestra in primo piano e riduci la luminosità. Chiudendo fermi la sessione. Nessuna modifica al referto.</p>
 <p data-s="screen"></p><button type="button" class="primary wide" data-s="unlock">Attiva audio e prova avvio</button>
 <div class="stadium-controls">${actions([['goal','Prova gol'],['change','Prova cambio'],['assist','Prova assist'],['test','Prova avvio']])}</div>
 <label><input type="checkbox" data-s="voiceOnly"> Solo voce ai cambi con nomi pronti</label>
 <p class="hint">Un cambio per entrambe le squadre ogni 6 minuti di gioco. Senza voce pronta sentirai un solo fischio breve.</p>
 <details class="quick" data-s="studio"><summary>Telecronaca · Fish Audio</summary>
 <p class="hint">Voci sintetiche della community. Usa solo voci e nomi per cui disponi dei diritti. Ascolta i modelli su Fish Audio.</p>
 <div class="stadium-controls">
 <a class="button" rel="noopener noreferrer" target="_blank" href="https://fish.audio/m/37ec8b97f9e345a9a7d08898ba426f82/">Caressa · Gol</a>
 <a class="button" rel="noopener noreferrer" target="_blank" href="https://fish.audio/m/ed35e50ac2724603b7e8b8286dc606bb/">Bergomi · Assist e turni</a>
 </div>
 <p class="hint">Prepara due frasi senza nomi per gol e assist, poi ascoltale con i pulsanti di prova.</p>
 <button type="button" class="wide" data-s="comment">Prepara gol e assist</button>
 <p class="hint">Per la partita puoi preparare 10 esultanze, 10 commenti agli assist e 2 annunci finali. Fino a 22 richieste. Se interrompi, riparti dalle frasi mancanti.</p>
 <button type="button" class="wide" data-s="full">Prepara telecronaca completa</button>
 <button type="button" class="wide" data-s="interrupt" hidden>Interrompi preparazione</button>
 ${roster?`<p class="hint">Per i cambi invierai a Fish Audio solo le frasi con i due nomi di maglia di ciascun turno. Controlla l’ordine prima di procedere.</p>
 <ol data-s="schedule"></ol><button type="button" class="wide" data-s="turns">Prepara i cambi con i nomi</button>`:'<p class="hint">Conferma le squadre per preparare i cambi con i nomi.</p>'}
 <p data-s="progress" role="status">Solo per questa sessione. Le registrazioni caricate hanno la precedenza.</p>
 <button type="button" class="wide" data-s="effects">Torna agli effetti standard</button></details>
 <details class="quick"><summary>Voci personalizzate</summary>
 <p class="hint">Puoi caricare una breve registrazione per ogni turno, gol o assist. Rimane solo su questo telefono fino alla chiusura. Dopo aver scelto i file, attiva l’audio.</p>
 <div data-s="clips"></div></details>
 <p data-s="audio" role="status"></p><p data-s="network">Collegamento…</p>
 <button type="button" data-s="copy" disabled class="wide">Copia link Watch privato</button>
 <p class="hint">Invialo solo a te in Messaggi. Chi lo riceve può leggere i nomi e comandare l’audio durante la sessione. Dal Watch prova Stadio → Prova audio prima di iniziare. Per il referto usa sempre il QR.</p>`
 const tick=clock(),deadline=Date.now()+5400000
 let lock,requesting=false,disposed=false,round=-1,warning=-1,confirm=false,ready=false,disconnect
 const sounds={goal:new Audio('gol.mp3'),test:new Audio('avvio.mp3'),change:new Audio('cambio.mp3')}
 const voices=new Map(),generated=new Map()
 const turns=names.slice(0,names.length/2).map((white,i)=>{
  const pair=[white,names[i+names.length/2]]
  if(roster){
   const item=document.createElement('li')
   item.textContent=keepers(names,i)
   get('schedule').append(item)
  }
  return ['turn'+i,pair]
 })
 let preparing=false,interrupted=false,score='',lastAt=0,finalMinutes=false
 const picks={goal:rotation(),assist:rotation()}
 const pack=[['last'],['end'],...Array.from({length:10},(_,i)=>[['goal',null,i],['assist',null,i]]).flat()]
 const clipKey=([id,,n=0])=>n?id+n:id
 function removeGenerated(){
  silence()
  for(const clip of generated.values()){clip.pause();URL.revokeObjectURL(clip.src)}
  generated.clear()
 }
 async function prepare(list){
  if(preparing||disposed||!valid())return
  const progress=get('progress')
  preparing=true
  interrupted=false
  get('interrupt').hidden=false
  const controls=root.querySelectorAll('[data-s="studio"] button:not([data-s="interrupt"])')
  controls.forEach(b=>b.disabled=true)
  try{
   for(const [i,item] of list.entries()){
    if(interrupted)break
    const [event,pair,variant]=item,id=clipKey(item)
    if(voices.has(event)||generated.has(id))continue
    if(!valid()||disposed)return
    progress.textContent='Preparazione audio · '+(i+1)+' di '+list.length
    const blob=await generate(event,pair,variant)
    if(disposed||!valid())return
    generated.set(id,new Audio(URL.createObjectURL(blob)))
   }
   progress.textContent=interrupted?'Preparazione interrotta. Puoi riprendere.':'Annunci pronti. Premi Attiva audio e prova i pulsanti.'
  }catch(e){if(!disposed)progress.textContent=e.message+' Gli altri suoni restano disponibili.'}
  finally{
   preparing=false
   if(!disposed)get('interrupt').hidden=true
   controls.forEach(b=>b.disabled=false)
  }
 }
 for(const [id,title] of [['goal','Esultanza'],['assist','Assist'],...names.slice(0,names.length/2).map((_,i)=>['turn'+i,keepers(names,i)])]){
  const label=document.createElement('label'),field=document.createElement('input')
  label.textContent=title
  field.type='file'
  field.accept='audio/*'
  field.onchange=()=>{
   const before=voices.get(id)
   if(before){before.pause();URL.revokeObjectURL(before.src);voices.delete(id)}
   const file=field.files[0]
   if(!file)return
   if(file.size>5000000){field.value='';get('audio').textContent='Usa un file entro 5 MB.';return}
   const clip=new Audio(URL.createObjectURL(file))
   voices.set(id,clip)
   clip.play().catch(()=>{if(!disposed)get('audio').textContent='Registrazione non disponibile. Prova un MP3.'})
  }
  label.append(field)
  get('clips').append(label)
 }
 let active=null,pending=[],nextTimer,watchdog
 function silence(){
  clearTimeout(nextTimer)
  clearTimeout(watchdog)
  if(active){active.onended=active.onerror=null;active.pause();active=null}
  pending=[]
  sounds.goal.pause()
 }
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
  if(kind==='goal'&&clip!==sounds.goal){
   sounds.goal.volume=0.16
   sounds.goal.currentTime=0
   sounds.goal.play().catch(()=>{})
  }
  if(clip===sounds.goal)clip.volume=1
  clip.currentTime=0
  clip.play().catch(e=>{
   if(disposed||active!==clip)return
   if(e.name!=='AbortError')get('audio').textContent='Audio bloccato. Riattivalo dal telefono.'
   done()
  })
 }
 function play(kind){
  if(!ready){get('audio').textContent='Attiva prima l’audio su iPhone.';return}
  const choice=picks[kind]?.([...generated.keys()].filter(k=>k.startsWith(kind)))
  const clip=voices.get(kind)||generated.get(choice||kind)||sounds[kind]
  if(kind==='test')silence()
  if(!clip)return
  if(pending.length>=3)pending.shift()
  pending.push({kind,clip})
  pump()
 }
 function signal(index,start=false){
  const kind='turn'+index%(names.length/2)
  const voice=voices.has(kind)||generated.has(kind)
  get('line').textContent=(start?'Si parte! ':'Cambio portieri! ')+keepers(names,index)
  silence()
  if(start||!voice||!get('voiceOnly').checked)play(start?'test':'change')
  if(voice)play(kind)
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
 function finish(){
  if(disposed)return
  disposed=true
  clearInterval(interval)
  document.removeEventListener('visibilitychange',visibility)
  window.removeEventListener('pagehide',finish)
  dialog.removeEventListener('close',finish)
  lock?.release()
  disconnect?.()
  for(const clip of Object.values(sounds))clip.pause()
  for(const clip of voices.values()){clip.pause();URL.revokeObjectURL(clip.src)}
  voices.clear()
  removeGenerated()
  root.textContent='Sessione terminata. '+(score?'Ultimo punteggio dal Watch · '+score+'. ':'')+'Per ripartire riapri Modalità Stadio.'
 }
 let lastUpdate=0
 function publish(t,ack){
  lastUpdate=Date.now()
  disconnect?.publish?.({at:lastUpdate,ms:t.ms,running:t.running,ended:t.ended,ack})
 }
 function update(action='',index=0,ack){
  if(disposed)return
  if(!root.isConnected||!dialog.open||!valid()||Date.now()>=deadline)return finish()
  const t=tick(action)
  if(action||t.ended||Date.now()-lastUpdate>=8000)publish(t,ack)
  if(t.ended){
   const outro=ready&&generated.get('end')
   if(outro)generated.delete('end')
   finish()
   if(outro){
    const release=()=>{
     outro.pause()
     outro.onended=outro.onerror=null
     URL.revokeObjectURL(outro.src)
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
  get('shift').textContent=(t.running?(last?'Fine tra ':'Cambio tra ')+remaining:t.ms?'Pausa':'Primo turno')+' · '+keepers(names,t.round)
  for(const [k,visible] of Object.entries({start:!t.running&&!t.ms,pause:t.running,resume:!t.running&&t.ms,end:true})){
   get(k).hidden=confirm||!visible
  }
  for(const k of ['goal','assist','test','change'])get(k).disabled=t.running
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
  if(action==='goal')announce('Gol di '+names[index]+'! Che spettacolo!','goal')
  if(action==='assist')announce('Assist di '+names[index]+'. Un passaggio al bacio!','assist')
  if(action==='change'&&!t.running)signal(t.round+1)
  if(action==='test'&&!t.running)announce('Prova audio','test')
 }
 root.onclick=async e=>{
  const k=e.target.closest('button')?.dataset.s
  if(!k)return
  if(k==='full')return prepare(pack)
  if(k==='interrupt'){interrupted=true;return}
  if(k==='comment')return prepare([['goal'],['assist']])
  if(k==='turns'&&roster)return prepare(turns)
  if(k==='effects'){
   removeGenerated()
   get('progress').textContent='Telecronaca disattivata. Restano le tue registrazioni e gli effetti.'
   return
  }
  if(k==='copy'){
   try{await navigator.clipboard.writeText(url.href);if(!disposed)get(k).textContent='Link copiato'}
   catch{if(disposed)return;get('network').textContent='Copia manualmente il link privato';const field=document.createElement('textarea');field.readOnly=true;field.value=url.href;root.append(field);field.select()}
   return
  }
  if(k==='unlock'){
   silence()
   ready=true
   get('audio').textContent='Verifica il volume della cassa.'
   screen()
   for(const sound of [...Object.values(sounds),...voices.values(),...generated.values()]){
    if(sound===sounds.test)continue
    sound.play().catch(()=>{})
    sound.pause()
   }
   return update('test')
  }
  confirm=k==='end'
  update(k)
 }
 const seen=new Set()
 let lastControl=0
 disconnect=listen('stadio-'+key,p=>{
  if(disposed||!p||!Number.isSafeInteger(p.at)||Math.abs(Date.now()-p.at)>15000||!Number.isSafeInteger(p.seq))return
  const id=p.at+'-'+p.seq
  if(seen.has(id)){publish(tick(''),id);return}
  if(!['test','pause','resume','start','stop','goal','assist','sync'].includes(p.action))return
  if(['goal','assist'].includes(p.action)&&(!Number.isInteger(p.index)||!names[p.index]))return
  if(['start','pause','resume','stop'].includes(p.action)){
   if(p.at<lastControl)return
   lastControl=p.at
  }
  if(p.at>=lastAt&&Array.isArray(p.score)&&p.score.length===2&&p.score.every(n=>Number.isInteger(n)&&n>=0&&n<=792)){
   lastAt=p.at
   score='Bianchi '+p.score.join(' – ')+' Neri'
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
}
