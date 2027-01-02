import {castOptions,narrator,newCalls} from './telecronisti.mjs?v=37.11'
import {fishTexts} from './voci-testi.mjs?v=37.9'
import {audioCount,catalog,slots,fullCatalog,savedClips} from './repertorio.mjs?v=37.11'
import {fishItems,syncPacks} from './pacchetti.mjs?v=37.11'
import {baseVoices,extraVoices,voiceId} from './telecronaca.mjs?v=37.6'
import {readRoster,turn,duration,matchTime,checkLog,goalCue,minuteLabel} from './polso-core.mjs?v=36.7'
export {turn,duration}
export function clock(initial=0){
 let start=null,played=initial,ended=false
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
 let bag=[],previous,known=new Set()
 return items=>{
  bag=bag.filter(item=>items.includes(item))
  bag.push(...items.filter(item=>!known.has(item)))
  known=new Set(items)
  if(!items.length)return
  if(!bag.length)bag=items.slice()
  const options=bag.length>1?bag.filter(x=>x!==previous):bag
  previous=options[Math.floor(Math.random()*options.length)]
  bag.splice(bag.indexOf(previous),1)
  return previous
 }
}
// Solo un assist immediatamente successivo e della stessa squadra può completare il dialogo.
export function dialoghi(){
 let attesa
 return (kind,items,events=[],size=10,now=Date.now())=>{
  const prev=attesa
  attesa=null
  const last=events.at(-1)
  if(kind==='goal'&&last!=null&&last%2===0){
   const replies=new Map(items.filter(x=>x.kind==='risposta').map(x=>[x.id,x.clip]))
   return items.filter(x=>x.kind==='apertura'&&replies.has(x.id.replace('apertura','risposta'))).map(x=>({
    ...x,arm(){
     attesa={now,events:events.slice(),reply:replies.get(x.id.replace('apertura','risposta'))}
    }
   }))
  }
  if(kind==='assist'&&prev&&now>=prev.now&&now-prev.now<=15000&&last%2===1&&
     events.length===prev.events.length+1&&prev.events.every((e,i)=>events[i]===e)&&
     (last<size)===(prev.events.at(-1)<size)&&last-1!==prev.events.at(-1))return prev.reply
 }
}
// Una sola rotazione per evento, con preferenza per una voce diversa.
export function commentary(){
 const bags=new Map(),last=new Map(),heard=new Set()
 let speaker
 function remember(voice){
  heard.add(voice)
  speaker=voice
 }
 function pick(kind,items){
  if(!items.length)return
  const state=bags.get(kind)||{left:[],known:[]}
  const keys=items.map(x=>x.id)
  state.left=state.left.filter(id=>keys.includes(id)).concat(keys.filter(id=>!state.known.includes(id)))
  if(!state.left.length)state.left=keys.slice()
  state.known=keys
  bags.set(kind,state)
  const options=items.filter(x=>state.left.includes(x.id)&&(state.left.length===1||last.get(kind)!==x.id))
  const different=options.filter(x=>x.speaker!==speaker)
  const eligible=different.length?different:options
  // Dai un turno a ogni voce disponibile anche se ha meno battute delle altre.
  if(kind!=='crowd'&&eligible.every(x=>heard.has(x.speaker)))heard.clear()
  const fresh=eligible.filter(x=>!heard.has(x.speaker))
  const pool=kind!=='crowd'&&fresh.length?fresh:eligible
  const item=pool[Math.floor(Math.random()*pool.length)]
  last.set(kind,item.id)
  state.left.splice(state.left.indexOf(item.id),1)
  if(kind!=='crowd')remember(item.speaker)
  return item.clip
 }
 pick.remember=remember
 return pick
}
// ArrayBuffer anche su WebKit, dove i Blob possono non sopravvivere alla riapertura.
export function voiceStore(){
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
export function stadium(dialog,roster,club,listen,valid,generate,book,mode='watch',download){
 const local=mode==='local',guest=mode==='guest'
 const source=local?'Telefono':guest?'Arbitro':'Watch'
 const root=dialog.querySelector('.stadium'),get=k=>root.querySelector('[data-s="'+k+'"]')
 const names=roster?readRoster(roster).names:['Leo','Max','Ale','Sam','Dani','Eli','Gio','Vale','Nico','Tom']
 const tag=roster?readRoster(roster).tag:'prova'
 let saved=0,latest=0,context=null
 const prefs='undicesimo:audio:1'
 let settings={}
 try{settings=JSON.parse(localStorage.getItem(prefs))||{}}catch{}
 const levels={whistle:'Fischi',crowd:'Esultanza',voice:'Voci'}
 const key=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
 const url=new URL('polso.html?v=37.4.1',location.href)
 if(guest)url.searchParams.set('arbitro','1')
 if(club>1)url.searchParams.set('gruppo',club)
 url.hash='stadio/'+key+'/'+(roster||'prova')
 const actions=(pairs)=>pairs.map(([key,label])=>`<button type="button" data-s="${key}">${label}</button>`).join('')
 root.innerHTML=`<p>${roster?'Squadre confermate':'Prova · Nomi di esempio'} · 60 minuti</p>
 <div class="stadium-board">
 <div class="stadium-score"><div><b data-s="white">0</b>Bianchi</div><strong data-s="time">00:00</strong><div><b data-s="black">0</b>Neri</div></div>
 <b data-s="shift"></b><div class="next-keepers" data-s="next"><b data-s="nextNames"></b><strong data-s="countdown"></strong></div>
 <span data-s="line" role="status"></span></div>
 <div class="stadium-controls">${actions([['start','Inizia'],['pause','Pausa'],['resume','Riprendi'],['end','Termina…'],['stop','Conferma fine'],['cancel','Indietro']])}</div>
 ${local?`<section data-s="field" hidden>
 <div class="field-tabs"><button type="button" data-s="scoreTab">Segnapunti</button><button type="button" data-s="eventsTab">Cronaca</button></div>
 <div data-s="players" class="stadium-controls"><strong>Bianchi</strong><strong>Neri</strong></div>
 <dialog data-s="choice" aria-labelledby="field-title"><h3 id="field-title" data-s="who"></h3><div class="stadium-controls">${actions([['mark','Gol'],['pass','Assist'],['remove','Conferma annullamento'],['back','Indietro']])}</div></dialog>
 <button type="button" data-s="undo" class="wide" hidden></button></section>`:''}
 ${local?'<label><input type="checkbox" data-s="mute"> Solo segnapunti, senza audio</label>':''}
 <button type="button" class="primary wide" data-s="unlock">Attiva audio e prova il fischio</button>
 <p data-s="audio" role="status">${local?'Premi Inizia per aprire il segnapunti. Puoi usare il telefono anche senza cassa.':'Attiva l’audio sull’iPhone prima di partire a distanza.'}</p>
 <p class="hint" data-s="custom" hidden></p>
 <p data-s="progress" role="status">Recupero telecronaca…</p>
 <button type="button" data-s="retry" hidden>Riprova voci mancanti</button>
 <div data-s="waiting" hidden>
 <p data-s="step"></p><span data-s="seconds" class="hint"></span>
 <button type="button" class="wide" data-s="halt">Interrompi preparazione</button>
 </div>
 <details class="quick" data-s="extras">
 <summary>${download?'Prova le voci':'Fish Audio · Gol e assist'}</summary>
 <p class="hint">${download?'Voci sintetiche. La scelta vale per la prova. In partita si alternano automaticamente.':'28 frasi base e 20 extra (10 gol e 10 assist). Le nuove voci entrano in rotazione appena pronte.'}</p>
 ${download?`<label>Telecronista<select data-s="narrator"><option value="">A rotazione</option>${castOptions}</select></label>`:''}
 <p role="status" data-s="extraStatus">Controllo le frasi salvate…</p>
 <button type="button" class="wide" data-s="prepareExtra" disabled>Prepara le nuove frasi</button>
 <div class="stadium-controls">${actions([['extraGoal','Ascolta gol'],['extraAssist','Ascolta assist']])}</div>
 </details>
 <details class="quick voice-catalog" data-s="catalog">
 <summary>Sfoglia la telecronaca</summary>
 <p class="hint">${download?'82 gol, 65 assist, 24 duetti e altre azioni.':'Fish Audio · 48 frasi. Libreria · 96 battute, 18 duetti e 8 esultanze.'} Aggiungi i tuoi audio da Account → Libreria telecronaca.</p>
 <label ${download?'hidden':''}>Raccolta<select data-s="collection"><option value="fish">Fish Audio</option><option value="personal">Libreria personale</option></select></label>
 <label>Evento<select data-s="category"></select></label>
 <ol data-s="scripts"></ol>
 </details>
 <button type="button" class="wide" data-s="device">Prova e usa la voce del dispositivo</button>
 <p class="hint" data-s="deviceInfo" role="status">Alternativa alle voci Fish Audio per questa sessione. Usa una voce italiana locale, senza nomi.</p>
 <p data-s="log" role="status">${book?'Cronaca · '+source:'Prova · Nessun salvataggio'}</p>
 <details class="quick" data-s="history" hidden><summary>Cronaca · ${source}</summary><ol data-s="events"></ol></details>
 <div class="stadium-controls" data-s="tests">${actions([['goal','Prova gol'],['assist','Prova assist'],['change','Prova cambio'],['equalizer','Prova pareggio']])}</div>
 <details class="quick mixer"><summary>Fischietto e volumi</summary>
 <label>Fischietto<select data-s="style"><option value="calcio">Metallico · Campo</option><option value="palestra">Arbitro · Palestra</option></select></label>
 ${Object.entries(levels).map(([k,label])=>`<label>${label} <output data-s="${k}Value"></output><input type="range" min="0" max="100" step="5" data-s="${k}"></label>`).join('')}
 <p class="hint">Voci sintetiche Fish Audio. Le frasi senza nomi rimangono su questo dispositivo finché conservi i dati del sito. Al cambio sentirai un fischio e “Cambio portieri”.</p>
 </details>
 <p data-s="screen"></p><p class="hint">Collega la cassa Bluetooth e tieni questa finestra in primo piano. Chiudendo fermi la sessione.</p>
 ${local?'':`<p data-s="network">Collegamento…</p>
 <button type="button" data-s="copy" disabled class="wide">Copia link ${guest?'arbitro':'Watch'} privato</button>
 <p class="hint">${guest?'Invialo solo alla persona scelta. Chiudi la sessione per revocare i comandi. I nomi restano nel link.':'Invialo solo a te in Messaggi.'} Chi lo riceve può leggere i nomi e comandare l’audio durante la sessione. Dal segnapunti prova Stadio → Prova audio prima di iniziare. ${roster?'Con il link di questa sessione il segnapunti invia la bozza. Conserva il QR di riserva.':'Prova con nomi fittizi. Nessun referto o QR.'}</p>`}`
 // Il tempo locale è legato alla scheda e alla stessa formazione.
 const timerKey=local&&book?.key?'tempo:'+book.key:null
 const deadline=Date.now()+5400000
 let initial=0,wasRunning=false
 if(timerKey)try{
  const state=JSON.parse(sessionStorage.getItem(timerKey))
  const age=Date.now()-state.at
  if(age>=0&&age<5400000&&Number.isInteger(state.ms)&&state.ms>=0&&state.ms<duration){
   wasRunning=state.running===true
   initial=Math.min(duration,state.ms+(wasRunning?age:0))
  }
 }catch{}
 const tick=clock(initial)
 if(wasRunning&&initial<duration)tick(initial?'resume':'start')
 let lock,requesting=false,disposed=false,round=-1,warning=-1,confirm=false,ready=false,disconnect
 if(initial){
  round=matchTime(initial).round
  get('audio').textContent='Tempo recuperato. Riattiva l’audio se vuoi sentire i fischi.'
 }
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
 // Una voce locale opzionale per tutta la sessione. Mai leggere i nomi o il testo del tabellone.
 const lines={sample:'Prova telecronaca. Si parte!',goal:'Gol! Che spettacolo!',assist:'Che assist!',
  equalizer:'Gol! Pareggio!',lead:'Gol! Di nuovo in vantaggio!',comeback:'Gol! Rimonta completata!',
  brace:'Doppietta!',hat:'Tripletta!',keepers:'Cambio portieri!',last:'Ultimi cinque minuti!',end:'Partita terminata!'}
 let deviceVoice=null
 function italian(){
  try{return window.speechSynthesis?.getVoices().find(v=>v.localService===true&&/^it([-_]|$)/i.test(v.lang))}catch{return null}
 }
 italian() // Alcuni browser popolano la lista solo dopo la prima lettura.
 function spoken(kind,text=lines[kind]){
  let current
  return {
   async play(){
    const msg=current=new SpeechSynthesisUtterance(text)
    msg.lang=deviceVoice.lang
    msg.voice=deviceVoice
    msg.volume=settings.voice/100
    msg.onend=()=>{if(current===msg){current=null;this.onended?.()}}
    msg.onerror=()=>{if(current===msg){current=null;this.onerror?.()}}
    window.speechSynthesis.speak(msg)
   },
   pause(){
    if(current){current=null;window.speechSynthesis.cancel()}
   },
   release(){this.pause()}
  }
 }
 function toggleVoice(){
  silence()
  if(deviceVoice){
   deviceVoice=null
   get('device').textContent='Prova e usa la voce del dispositivo'
   get('deviceInfo').textContent='Voce locale spenta. Restano le frasi già pronte e gli effetti.'
   return
  }
  deviceVoice=italian()
  if(!deviceVoice||!window.SpeechSynthesisUtterance){
   deviceVoice=null
   get('deviceInfo').textContent='Voce italiana locale non disponibile. Puoi usare fischi ed esultanze.'
   return
  }
  activateMixer()
  ready=true
  get('device').textContent='Disattiva voce del dispositivo'
  get('deviceInfo').textContent='Voce del dispositivo selezionata. Verifica di sentire «Prova telecronaca».'
  get('audio').textContent='Audio attivo · Verifica il volume.'
  play('sample')
 }
 const generated=new Map()
 let preparing=false,score='',lastAt=0,finalMinutes=false
 const personal=[],pick=commentary(),duetto=dialoghi()
 let currentEvents,openings=[],lastCount=0
 function poolFor(kind,duets=false){
  const pool=personal.filter(x=>x.kind===kind)
  if(duets&&kind==='goal')pool.push(...openings)
  for(const [id,clip] of generated){
   if(id===kind||(['goal','assist'].includes(kind)&&id.startsWith(kind)))
    pool.push({id,clip,speaker:download?narrator({kind,fish:true}):kind==='assist'||kind==='keepers'?'commento':'cronaca'})
  }
  if(kind==='crowd')pool.push({id:'crowd',clip:sounds.goal})
  return pool
 }
 function choose(kind){
  const selected=pick(kind,poolFor(kind,true))
  if(kind==='goal')openings.find(x=>x.clip===selected)?.arm()
  return selected
 }
 let loaded=false
 const previews={goal:rotation(),assist:rotation()}
 const previewPick=commentary(),selector=get('narrator')
 if(selector)selector.onchange=()=>{silence();extraStatus()}
 const extrasFor=kind=>extraVoices.filter(([event])=>!kind||event===kind).map(voiceId).filter(id=>generated.has(id))
 const samples=kind=>{
  if(download)return poolFor(kind).filter(x=>!selector.value||selector.value===x.speaker)
  const extras=extrasFor(kind)
  return extras.length?extras:baseVoices.filter(([event])=>event===kind).map(voiceId).filter(id=>generated.has(id))
 }
 const collection=get('collection'),category=get('category'),scripts=get('scripts')
 function browse(reset=false){
  if(disposed||!get('catalog').open)return
  if(!category.value)reset=true
  const items=download?fullCatalog:collection.value==='fish'?fishItems:slots
  if(reset){
   const keys=Object.keys(catalog).filter(k=>items.some(item=>item.kind===k))
   category.replaceChildren(...keys.map(k=>new Option(catalog[k].title+' · '+items.filter(item=>item.kind===k).length,k)))
  }
  const entries=items.filter(item=>item.kind===category.value)
  scripts.replaceChildren(...entries.map(item=>{
   const {text,id,fish}=item
   const li=document.createElement('li'),b=document.createElement('button')
   const clip=fish?generated.get(id):personal.find(item=>item.id===id)?.clip
   li.textContent=text
   if(download&&item.kind!=='crowd'){
    const label=document.createElement('small')
    label.textContent=personal.find(x=>x.id===id)?.speaker||narrator(item)
    li.prepend(label)
   }
   if(clip){
    b.type='button'
    b.textContent='Ascolta'
    b.onclick=()=>{
     if(disposed||tick('').running||!valid())return
     if(local&&get('mute').checked){get('audio').textContent='Disattiva «Solo segnapunti» per ascoltare.';return}
     activateMixer()
     ready=true
     silence()
     pending.push({kind:'preview',clip})
     pump()
    }
    li.append(b)
   }else{
    const label=document.createElement('small')
    label.textContent=download?'Da scaricare':fish?'Da preparare':'Solo testo'
    li.append(label)
   }
   return li
  }))
 }
 get('catalog').ontoggle=()=>browse(true)
 collection.onchange=()=>browse(true)
 category.onchange=()=>{scripts.scrollTop=0;browse()}
 const totalBase=()=>baseVoices.filter(entry=>generated.has(voiceId(entry))).length
 let expanding=false,cancelVoice
 // Limita le attese del browser anche se rete o archivio non rispondono.
 // Una risposta tardiva non può scrivere nella sessione successiva.
 const stopped=new Error('Preparazione interrotta. Puoi riprendere dalle frasi mancanti.')
 async function guarded(task,ms=8000){
  let timer
  const stop=new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error(ms===8000?'Archivio non disponibile.':'Tempo scaduto. Riprova le frasi mancanti.')),ms)
   cancelVoice=()=>reject(stopped)
  })
  try{return await Promise.race([task,stop])}
  finally{clearTimeout(timer);cancelVoice=null}
 }
 function extraStatus(problem=''){
  const n=extrasFor().length,full=n===extraVoices.length
  const button=get('prepareExtra')
  button.disabled=preparing||expanding||!generate
  button.hidden=full||!!download
  const left=extraVoices.length-n
  button.textContent=left===1?'Prepara la frase mancante':n?'Prepara le '+left+' mancanti':'Prepara le nuove frasi'
  get('extraGoal').disabled=!samples('goal').length
  get('extraAssist').disabled=!samples('assist').length
  browse()
  if(download){
   const count=personal.filter(x=>newCalls.some(c=>c.id===x.id)).length
   get('extraStatus').textContent=problem||(selector.value?
    samples('goal').length+' gol · '+samples('assist').length+' assist disponibili':
    count+'/'+newCalls.length+' nuove tracce pronte')
   return
  }
  get('extraStatus').textContent=n+'/'+extraVoices.length+' nuove frasi pronte. '+
   (problem||(expanding?'Preparazione in corso…':full?'Pacchetto completo.':n?'Le frasi già pronte restano disponibili.':'Puoi ascoltare le frasi base già pronte.'))
 }
 async function receivePacks(){
  preparing=true
  let cache,problem='',available=0,active=true
  const live=()=>active&&!disposed&&valid()&&Date.now()<deadline
  const progress=get('progress'),retry=get('retry'),waiting=get('waiting')
  retry.hidden=true
  retry.textContent='Riprendi download'
  waiting.hidden=false
  get('halt').textContent='Interrompi download'
  get('step').textContent='Controllo gli audio sul dispositivo…'
  extraStatus()
  try{
   const opening=voiceStore()
   try{cache=await guarded(opening)}catch(e){opening.then(db=>db.close(),()=>{});throw e}
   if(!live())return
   await guarded(syncPacks(cache,club,slots,download,live,async(count,items)=>{
    const clips=await savedClips(cache,club,items||fullCatalog)
    if(!live())return
    for(const item of clips){
     const {kind,id,speaker,bytes,type,fish}=item
     if(fish){
      if(!generated.has(id))generated.set(id,audioClip(new Blob([bytes],{type}),'voice'))
     }else if(!personal.some(x=>x.id===id)){
      personal.push({kind,id,speaker:item.bundled?narrator(item):speaker,clip:audioClip(new Blob([bytes],{type}),kind==='crowd'?'crowd':'voice')})
     }
    }
    available=count
    progress.textContent='Telecronaca · '+count+'/'+audioCount+' audio sul dispositivo'
    get('step').textContent='Scarico gli audio mancanti. Puoi già iniziare.'
    extraStatus()
   }),180000)
  }catch(e){problem=e===stopped?'Download interrotto.':e.message||'Riprova il download.'}
  finally{
   active=false
   cache?.close()
   preparing=false
   if(!disposed){
    waiting.hidden=true
    retry.hidden=!problem
    progress.textContent=available===audioCount?'Telecronaca pronta · '+audioCount+' audio':
     'Telecronaca · '+available+'/'+audioCount+' audio. '+problem
    extraStatus()
   }
  }
 }
 async function prepare(extra=false){
  if(!generate||preparing||expanding||disposed||!valid())return
  if(download)return receivePacks()
  if(extra)expanding=true
  else preparing=true
  get('retry').disabled=true
  if(!extra)get('retry').hidden=true
  const progress=get('progress')
  let cache,problem='',ticker
  const waiting=get('waiting'),seconds=get('seconds')
  function idle(){
   clearInterval(ticker)
   waiting.hidden=true
  }
  get('step').textContent='Controllo le frasi già salvate…'
  seconds.textContent=''
  if(extra)get('prepareExtra').before(waiting)
  else get('extras').before(waiting)
  waiting.hidden=false

  extraStatus()
  try{
   const opening=voiceStore()
   try{cache=await guarded(opening)}catch(e){
    opening.then(db=>db.close(),()=>{})
    if(e===stopped)throw e
   }
   if(cache&&!loaded){
    let clips=[]
    try{clips=await guarded(savedClips(cache,club));loaded=true}
    catch(e){if(e===stopped)throw e}
    if(disposed||!valid())return
    const ids=new Set(clips.map(x=>x.id))
    for(const {kind,id,speaker,bytes,type} of clips){
     if(kind==='apertura'&&!ids.has(id.replace(kind,'risposta')))continue
     if(kind==='risposta'&&!ids.has(id.replace(kind,'apertura')))continue
     personal.push({kind,id,speaker,clip:audioClip(new Blob([bytes],{type}),kind==='crowd'?'crowd':'voice')})
    }
    if(personal.length){
     get('custom').hidden=false
     get('custom').textContent='Libreria · '+personal.length+' audio personali attivi'
    }
   }
   const missing=[]
   // Leggi entrambe le raccolte anche se il servizio è offline.
   for(const entry of extra?[...extraVoices]:[...baseVoices,...extraVoices]){
    if(disposed||Date.now()>=deadline||!valid())return
    const id=voiceId(entry)
    if(generated.has(id))continue
    const key='v1/'+club+'/'+id+'.mp3'
    let bytes
    try{if(cache)bytes=await guarded(voiceFile(cache,key))}
    catch(e){if(e===stopped)throw e;cache.close();cache=null}
    if(disposed)return
    if(bytes?.byteLength)generated.set(id,audioClip(new Blob([bytes],{type:'audio/mpeg'}),'voice'))
    else if(extra||baseVoices.includes(entry))missing.push({id,key,entry})
   }
   for(const {id,key,entry:[event,n=0]} of missing){
    if(deviceVoice){problem='Preparazione sospesa durante la voce locale.';break}
    if(disposed||Date.now()>=deadline||!valid())return
    if(extra){
     if(tick('').running){problem='Riprendi la preparazione a gioco fermo.';break}
    }else progress.textContent='Telecronaca · '+totalBase()+'/'+baseVoices.length+' pronte. Puoi già iniziare.'
    extraStatus()
    const started=Date.now()
    const variants=(extra?extraVoices:baseVoices).filter(([kind])=>kind===event)
    const position=variants.findIndex(entry=>voiceId(entry)===id)+1
    get('step').textContent=(extra?'Extra':'Base')+' · '+catalog[event].title+' '+position+'/'+variants.length+' · «'+fishTexts[event][n]+'»'
    const elapsed=()=>{seconds.textContent='In attesa di Fish Audio · '+Math.floor((Date.now()-started)/1000)+' s · massimo 105 s per frase'}
    elapsed()
    ticker=setInterval(elapsed,1000)
    const blob=await guarded(generate(event,null,n),105000)
    clearInterval(ticker)
    seconds.textContent='Salvataggio sul dispositivo…'
    if(!blob?.size)throw Error('File vuoto.')
    if(disposed||Date.now()>=deadline||!valid())return
    try{if(cache)await guarded(blob.arrayBuffer().then(bytes=>voiceFile(cache,key,bytes)))}catch(e){
     if(e===stopped)throw e
     cache?.close()
     cache=null
    }
    if(disposed||Date.now()>=deadline||!valid())return
    generated.set(id,audioClip(blob,'voice'))
   }
  }catch(e){problem=e.message||'Servizio non disponibile.'}
  finally{
   idle()
   cancelVoice=null
   cache?.close()
   preparing=expanding=false
   if(!disposed){
    get('retry').disabled=false
    if(!extra)get('retry').hidden=!problem
    const total=totalBase()
    if(total===baseVoices.length)progress.textContent='Telecronaca pronta · '+generated.size+' frasi'+(cache?'':' · solo questa sessione')
    else if(!extra)progress.textContent='Voci pronte · '+total+'/'+baseVoices.length+'. '+problem
    extraStatus(extra?problem||(!cache?'Solo per questa sessione.':''):'')
   }
  }
 }
 let crowd,active=null,pending=[],nextTimer,watchdog
 function silence(){
  duetto('stop')
  clearTimeout(nextTimer)
  clearTimeout(watchdog)
  if(active){active.onended=active.onerror=null;active.pause();active=null}
  pending=[]
  crowd?.pause()
 }
 function cheer(){
  crowd?.pause()
  crowd=choose('crowd')
  crowd.play(.16).catch(()=>{})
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
  clip.onended=done
  clip.onerror=()=>{
   if(deviceVoice&&!disposed)get('deviceInfo').textContent='Annuncio non riprodotto. Verifica audio e voce del dispositivo.'
   done()
  }
  watchdog=setTimeout(()=>clip.onerror?.(),15000)
  if(kind==='goal'&&clip!==sounds.goal&&!personal.some(x=>x.kind==='crowd'&&x.clip===clip))cheer()
  clip.play().catch(e=>{
   if(disposed||active!==clip)return
   if(e.name!=='AbortError'){ready=false;get('audio').textContent='Audio bloccato. Riattivalo dal telefono.'}
   done()
  })
 }
 function play(kind,preview=false,text){
  if(local&&get('mute').checked)return
  if(!ready){get('audio').textContent='Attiva prima l’audio su iPhone.';return}
  const phrase=kind==='goal'&&context?.key||kind
  if(!preview&&kind==='goal')openings=duetto(kind,personal,currentEvents,names.length)||[]
  let clip=!preview&&kind==='assist'?duetto(kind,personal,currentEvents,names.length):null
  if(deviceVoice&&lines[phrase])clip=spoken(phrase,text)
  else if(preview)clip=download?previewPick(kind,samples(kind)):generated.get(previews[kind](samples(kind)))
  else if(clip)pick.remember(personal.find(x=>x.clip===clip)?.speaker)
  else clip=choose(phrase)||(phrase!==kind&&choose(kind))||(kind==='goal'?choose('crowd'):sounds[kind])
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
  if(!start)play('keepers')
 }
 function announce(line,kind,spokenLine){
  get('line').textContent=line
  if(kind)play(kind,false,spokenLine)
 }
 async function screen(){
  if(disposed||document.hidden||requesting||lock||(!ready&&!local))return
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
  cancelVoice?.()
  if(local)get('choice')?.close()
  clearInterval(interval)
  document.removeEventListener('visibilitychange',visibility)
  window.removeEventListener('pagehide',finish)
  dialog.removeEventListener('close',finish)
  lock?.release()
  // Per due minuti rispondi solo con il tempo finale, anche dopo un risveglio.
  if(disconnect&&finalTime){
   const closed=disconnect
   const pulse=setInterval(()=>publish(finalTime),8000)
   setTimeout(()=>{clearInterval(pulse);disconnect=null;closed()},120000)
  }else disconnect?.()
  if(keepMixer!==true)mixer?.close().catch(()=>{})
  for(const clip of Object.values(sounds))clip.pause()
  silence()
  for(const item of personal)item.clip.release()
  for(const clip of generated.values())clip.release()
  generated.clear()
  const report=book&&(saved||local&&finalTime)&&saved===latest&&valid()
  root.textContent='Sessione terminata.'+(score?' Punteggio · '+score+'.':'')
  if(!local&&book&&!report)root.textContent+=' Verifica il QR del segnapunti prima di chiudere il referto.'
  if(report)root.insertAdjacentHTML('beforeend','<button type="button" class="primary wide" data-act="detailed">Controlla referto</button>')
 }
 let interval,finalTime,lastUpdate=0
 function publish(t,ack){
  lastUpdate=Date.now()
  disconnect?.publish?.({at:lastUpdate,ms:t.ms,running:t.running,ended:t.ended,ack,saved})
 }
 function update(action='',index=0,ack){
  if(disposed)return
  if(!root.isConnected||!dialog.open||!valid()||Date.now()>=deadline)return finish()
  const t=tick(action)
  if(timerKey&&(t.ended||['start','pause','resume'].includes(action)))try{
   if(t.ended)sessionStorage.removeItem(timerKey)
   else sessionStorage.setItem(timerKey,JSON.stringify({ms:t.ms,running:t.running,at:Date.now()}))
  }catch{get('screen').textContent='Tempo non recuperabile alla ricarica. Mantieni aperta la schermata.'}
  if(t.ended)finalTime=t
  if(action||t.ended||Date.now()-lastUpdate>=8000)publish(t,ack)
  if(t.ended){
   const outro=ready&&(deviceVoice?spoken('end'):choose('end'))
   if(outro&&!deviceVoice){
    if(outro===generated.get('end'))generated.delete('end')
    else personal.splice(personal.findIndex(x=>x.clip===outro),1)
   }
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
  if(t.running&&expanding)cancelVoice?.()
  get('catalog').hidden=get('extras').hidden=t.running||!generate
  get('tests').hidden=t.running||local
  if(local)get('field').hidden=confirm||(!t.running&&!t.ms)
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
  if(action==='goal'){
   const events=currentEvents||[]
   const count=events.filter(n=>n===2*index).length
   const gap=events.reduce((d,n)=>d+(n%2?0:n<names.length?1:-1),0)
   const extra=count===3?' Qualcuno controlli se ha pagato anche lui il campo!':
    count===5?' Cinquina! Si porta a casa anche la rete!':Math.abs(gap)===9?' Nove di scarto, qui serve la protezione civile!':''
   announce((context?.line||'Gol di '+names[index]+'! Che spettacolo!')+extra,'goal',extra?'Gol!'+extra:undefined)
  }
  context=null
  if(action==='assist'){
   const count=currentEvents?.filter(n=>n===2*index+1).length
   announce(count===4?'Quarto assist di '+names[index]+'! Distribuisce più di Amazon!':'Assist di '+names[index]+'. Un passaggio al bacio!','assist',count===4?'Quarto assist! Distribuisce più di Amazon!':undefined)
  }
  if(action==='change'&&!t.running)signal(t.round+1)
  if(action==='test'&&!t.running)announce('Prova audio','test')
 }
 root.onclick=async e=>{
  const k=e.target.closest('button')?.dataset.s
  if(!k||disposed)return
  if(local&&handleField(k))return
  if(k==='device')return toggleVoice()
  if(k==='halt'){cancelVoice?.();return}
  if(k==='prepareExtra') {
   if(deviceVoice)toggleVoice()
   return prepare(true)
  }
  if(k==='extraGoal'||k==='extraAssist'){
   const kind=k==='extraGoal'?'goal':'assist'
   if(!samples(kind).length||tick('').running)return
   if(local&&get('mute').checked){extraStatus('Disattiva «Solo segnapunti» per ascoltare.');return}
   if(deviceVoice)toggleVoice()
   activateMixer()
   ready=true
   get('audio').textContent='Audio attivo · Verifica il volume.'
   play(kind,true)
   return
  }
  if(k==='equalizer'){
   if(!deviceVoice&&!generated.has('equalizer')){
    get('audio').textContent='Pareggio in preparazione. Puoi provare il fischio.'
    return
   }
   context=goalCue([names.length,0],names)
   announce(context.line,'goal')
   context=null
   return
  }
  if(k==='retry'){
   if(deviceVoice)toggleVoice()
   return prepare()
  }
  if(k==='copy'){
   try{await navigator.clipboard.writeText(url.href);if(!disposed)get(k).textContent='Link copiato'}
   catch{if(disposed)return;get('network').textContent='Copia manualmente il link privato';const field=document.createElement('textarea');field.readOnly=true;field.value=url.href;root.append(field);field.select()}
   return
  }
  if(local&&get('mute').checked&&(k==='start'||k==='resume')){
   screen()
   return update(k)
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
 function receive(p){
  if(disposed&&finalTime&&disconnect&&p?.action==='sync'&&Date.now()-lastUpdate>=500)return publish(finalTime)
  if(disposed||Date.now()>=deadline||!valid()||!root.isConnected||!dialog.open||!p||!Number.isSafeInteger(p.at)||Math.abs(Date.now()-p.at)>15000||!Number.isSafeInteger(p.seq))return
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
    if(guest&&(book.read()?.rev||0)!==saved)throw Error('Cronaca cambiata')
    if(book&&log.rev!==saved){
     book.save(log)
     saved=log.rev
    }else if(!book)saved=log.rev
    latest=Math.max(latest,log.rev)
    if(local)record=log
    const last=log.events.at(-1)
    const totals=[0,0]
    rows.forEach(([g],i)=>totals[Number(i>=names.length/2)]+=g)
    scoreboard(totals)
    if(fresh){
     get('history').hidden=local||!events.length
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
    get('log').textContent=local?'Azione non registrata. Controlla la cronaca e lo spazio sul telefono.':'Bozza non aggiornata. Conserva il QR del segnapunti.'
    return
   }
  }
  if(!p.log&&!latest&&p.at>=lastAt&&Array.isArray(p.score)&&p.score.length===2&&p.score.every(n=>Number.isInteger(n)&&n>=0&&n<=792)){
   lastAt=p.at
   scoreboard(p.score)
  }
  seen.add(id)
  if(!local)get('network').textContent=source+' · Comando ricevuto'
  if(p.action==='sync'&&p.log?.rev===latest&&p.log.events.length<lastCount)duetto('reset')
  currentEvents=p.log?.events
  if(currentEvents)lastCount=currentEvents.length
  try{update(p.action,p.index,id)}finally{currentEvents=null;openings=[]}
 }
 let record={tag,events:[],times:[],rev:0},selected=-1,seq=0
 function fieldTab(history){
  get('players').hidden=history
  get('journal').hidden=!history
  get('scoreTab').setAttribute('aria-pressed',String(!history))
  get('eventsTab').setAttribute('aria-pressed',String(history))
 }
 function fieldMenu(){
  selected=-1
  get('choice').close()
  const n=record.events.at(-1)
  get('undo').hidden=n==null
  if(n!=null)get('undo').textContent='Annulla · '+(n%2?'Assist':'Gol')+' · '+names[Math.floor(n/2)]
 }
 function handleField(k){
  if(k==='scoreTab'||k==='eventsTab'){fieldTab(k==='eventsTab');return true}
  if(k==='back'){fieldMenu();return true}
  if(k.startsWith('player')||k==='undo'){
   selected=k==='undo'?-1:Number(k.slice(6))
   get('who').textContent=selected<0?get('undo').textContent+'?':names[selected]+' · '+(selected<names.length/2?'Bianchi':'Neri')
   get('mark').hidden=get('pass').hidden=selected<0
   get('remove').hidden=selected>=0
   get('choice').showModal()
   return true
  }
  if(!['mark','pass','remove'].includes(k))return false
  const at=Date.now(),t=tick(''),remove=k==='remove'
  if(t.ended||(!t.running&&!t.ms)||(!remove&&selected<0)||!valid())return true
  const events=record.events.slice(),times=record.times.slice()
  if(remove){events.pop();times.pop()}
  else{events.push(2*selected+Number(k==='pass'));times.push(Math.floor(t.ms/1000))}
  try{
   if(book&&(book.read()?.rev||0)!==record.rev)throw Error()
   receive({action:remove?'sync':k==='mark'?'goal':'assist',index:selected,at,seq:++seq,
    log:{tag,rev:Math.max(at,record.rev+1),events,times}})
  }catch{get('log').textContent='Cronaca cambiata. Azione non registrata. Riapri e verifica il registro.'}
  fieldMenu()
  return true
 }
 if(local){
  const journal=document.createElement('div')
  journal.dataset.s='journal'
  const empty=document.createElement('p')
  empty.textContent='Nessuna azione registrata'
  journal.append(get('events'),empty)
  get('undo').before(journal)
  fieldTab(false)
  const choice=get('choice')
  choice.oncancel=e=>{e.preventDefault();fieldMenu()}
  choice.onclick=e=>{
   if(e.target!==choice)return
   const r=choice.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fieldMenu()
  }
  get('mute').onchange=()=>{
   const mute=get('mute').checked
   get('device').hidden=get('deviceInfo').hidden=get('unlock').hidden=mute
   if(mute){silence();ready=false}
   get('audio').textContent=mute?'Audio spento':'Premi Attiva audio per sentire i fischi.'
  }
  for(let i=0;i<names.length;i++){
   const j=Math.floor(i/2)+(i%2)*names.length/2
   const b=document.createElement('button')
   b.type='button'
   b.dataset.s='player'+j
   b.textContent=names[j]
   get('players').append(b)
  }
 }else disconnect=listen('stadio-'+key,receive,ok=>{
  if(disposed)return
  lastUpdate=0
  get('network').textContent=ok?'Canale pronto · Prova il collegamento':'Canale offline · Usa i comandi locali'
  get('copy').disabled=!ok
 })
 if(!local&&!disconnect)get('network').textContent='Solo prova locale'
 interval=setInterval(()=>update(),500)
 dialog.addEventListener('close',finish)
 window.addEventListener('pagehide',finish)
 document.addEventListener('visibilitychange',visibility)
 if(local){
  let previous
  try{previous=book?.read()}catch{
   finish()
   root.textContent='Registro non leggibile. Nessuna modifica. Controlla la memoria del telefono.'
   return
  }
  if(previous)receive({action:'sync',at:Date.now(),seq:++seq,log:previous})
  if(!disposed)fieldMenu()
 }
 update()
 if(!disposed&&generate)prepare()
}
