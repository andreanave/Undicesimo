import {newCalls,narrator,castOptions} from './telecronisti.mjs?v=37.11'
import {fishItems,packKey,syncPacks} from './pacchetti.mjs?v=37.11'
const duetti=[
 [
  "È dentro! Chi se lo prende il merito?",
  "Un attimo. Qui ci sono due firme."
 ],
 [
  "Gol! E chi la paga la pizza?",
  "Chi ha segnato. A chi ha fatto l’assist."
 ],
 [
  "È sua! È tutta sua!",
  "Tutta? Riguardati il passaggio!"
 ],
 [
  "Rete! Questo se lo incornicia.",
  "Fate la cornice larga. Ci va anche l’assist."
 ],
 [
  "Gol! Fatelo capitano!",
  "E a chi gliel’ha data diamo le chiavi del campo."
 ],
 [
  "Dentro! Stasera si mette in prima pagina.",
  "Sotto il titolo, per favore, il nome di chi l’ha servita."
 ],
 [
  "La mette! E adesso tutti ad abbracciarlo!",
  "Uno lasciatelo libero per chi ha fatto l’assist."
 ],
 [
  "Gol! Chi è che tiene il conto?",
  "Io. E mi sono segnato anche il passaggio."
 ],
 [
  "Gol! Chiamate il fotografo!",
  "Aspetta, ne manca uno. Quello dell’assist!"
 ],
 [
  "Dentro! Aprite il gruppo, scrivete!",
  "E taggate pure chi gli ha dato la palla."
 ],
 [
  "Gol! Questo vale il biglietto!",
  "Per l’assist avrei pagato il supplemento."
 ],
 [
  "Rete! Che regalo per chi è venuto a vedere!",
  "Il regalo l’ha ricevuto anche chi ha segnato."
 ],
 [
  "Gol! Un posto nella storia del mercoledì!",
  "Stringetevi. C’è posto anche per l’assist."
 ],
 [
  "È dentro! E si prende gli applausi!",
  "Un secondo, ne ho tenuti due per il passaggio."
 ],
 [
  "Gol! Domani lo racconta a tutti!",
  "Vediamo se si ricorda di dire chi gliel’ha data."
 ],
 [
  "La mette! Che serata per lui!",
  "E che serata per chi lo manda in gol!"
 ],
 [
  "Gol! Qua ci vuole la moviola!",
  "Sì, ma parti un passaggio prima."
 ],
 [
  "Dentro! Ci vuole un premio!",
  "Due. Uno per il gol e uno per l’idea."
 ]
]
export const catalog={
 "goal": {
  "title": "Gol",
  "lines": [
   "Gol! Sul gruppo aveva scritto «vengo solo se manca uno».",
   "Rete! Ha trovato l’angolo prima ancora del parcheggio.",
   "È dentro! E la rete ha ancora il singhiozzo.",
   "Gol! C’è uno in tribuna. È in piedi.",
   "Gol! Il portiere ha sentito il vento.",
   "La mette! E la dedica a chi l’ha scelto per ultimo.",
   "Dentro! Un secondo di silenzio per la lavagnetta tattica.",
   "Gol! Dal campo accanto chiedono chi è.",
   "Rete! La porta è larga tre metri. Lui ne ha usati due centimetri.",
   "Gol! Stavolta può tenersi la maglia.",
   "Eccolo lì! La palla è a casa.",
   "Gol! Il custode ha smesso di spazzare.",
   "Dentro! Chi lo marca adesso alzi la mano.",
   "Rete! In chat è già partito il vocale.",
   "Gol! La lavatrice stasera lava una maglia storica.",
   "Ma che gol! A quest’ora di solito prende il divano.",
   "Dentro! E pensare che era in lista come riserva.",
   "Gol! Chiediamo il replay alla telecamera del parcheggio!",
   "La infila! Qui ci vuole la cornice.",
   "Gol! Ha segnato prima che finissi la frase.",
   "Rete! Al fantacalcio del quartiere è un terremoto.",
   "Gol! La difesa ha chiesto di rivedere il contratto.",
   "È dentro! E chi si stava allacciando le scarpe se l’è perso.",
   "Gol! Questo lo raccontano anche al turno delle dieci.",
   "Rete! Ha messo la firma. Bella grande.",
   "Gol! E adesso provate a farlo tornare in difesa.",
   "Dentro! Il pallone conosce la strada.",
   "Gol! Il barista ha alzato il volume.",
   "La mette! Domani in ufficio si parla solo di questo.",
   "Rete! È arrivato il momento di cambiargli la figurina.",
   "Gol! Per la foto di squadra si è preso il posto al centro.",
   "Ma che gol! Per un attimo ho dimenticato il risultato."
  ]
 },
 "assist": {
  "title": "Assist",
  "lines": [
   "Che assist! Il compagno ha dovuto solo dire sì.",
   "Gli ha dato la palla e pure il libretto di istruzioni.",
   "Quel passaggio ha il contagiri.",
   "Assist! Il merito va diviso. La pizza pure.",
   "Gli ha apparecchiato la tavola. Buon appetito!",
   "Ha visto uno spazio che dal campo sembrava chiuso.",
   "Che palla! Gli ha risparmiato almeno tre dribbling.",
   "Questo è un assist con ricevuta di ritorno.",
   "Il bello è quando decide di darla. Proprio lì.",
   "Passaggio da applausi. Il gol comincia da quel piede.",
   "Che intesa! E dire che in chat non si rispondono mai.",
   "Assist! L’ha servito prima del cameriere.",
   "Quella palla aveva il navigatore acceso.",
   "Che visione! Ha letto la giocata due righe prima.",
   "Gli ha lasciato il gol sullo zerbino.",
   "Assist! Qui il grazie si dice guardandosi negli occhi.",
   "Un passaggio così merita il posto davanti in macchina.",
   "Che assist! La difesa è rimasta a leggere il menù.",
   "Gli ha fatto trovare il pallone già scartato.",
   "Questo è un passaggio da fare vedere ai bambini.",
   "Che palla! Si sono capiti senza spendere una parola.",
   "L’assist è suo. Segnatelo prima che protesti.",
   "Che regalo! E oggi non è neanche Natale.",
   "La gioia di far segnare un altro. Guardatelo!"
  ]
 },
 "keepers": {
  "title": "Cambio portieri",
  "lines": [
   "Cambio portieri! Guanti al prossimo.",
   "Si cambia in porta! Forza, tocca a voi.",
   "Cambio portieri! Chi esce può tornare a fare danni.",
   "Nuovo turno in porta! Occhio al primo tiro.",
   "Cambio portieri! Il posto è libero.",
   "Tocca ai prossimi due. Cambio in porta!",
   "Portieri, si cambia! Niente straordinari.",
   "Cambio in porta! Il turno è finito.",
   "Cambio portieri! Lasciate le chiavi al collega.",
   "Si cambia in porta! Buon lavoro, ragazzi.",
   "Cambio portieri! La vacanza è finita.",
   "Portieri, cambio! E adesso mani calde."
  ]
 },
 "equalizer": {
  "title": "Pareggio",
  "lines": [
   "È pari! Tutta questa fatica per tornare alla pari!",
   "Pareggio! Di nuovo gomito a gomito.",
   "Aggancio riuscito! Stesso numero sul tabellone.",
   "Pari! Chi stava già facendo i conti ricominci."
  ]
 },
 "lead": {
  "title": "Vantaggio",
  "lines": [
   "Gol! Rimettono il naso avanti.",
   "Di nuovo in testa! Ma quanto dura?",
   "Sorpasso! E adesso inseguono gli altri.",
   "Gol! Una rete di vantaggio e un mondo di differenza."
  ]
 },
 "comeback": {
  "title": "Rimonta",
  "lines": [
   "L’hanno girata! E chi ci credeva più?",
   "Dal rincorrere al farsi rincorrere. Che rimonta!",
   "Adesso sono davanti! Si è capovolto il campo.",
   "Rimonta! Il pronostico è finito nel cestino."
  ]
 },
 "brace": {
  "title": "Doppietta",
  "lines": [
   "Doppietta! Il primo gli era piaciuto.",
   "Secondo gol personale! Adesso lo marcano in due.",
   "E due! La prima volta non era un caso.",
   "Doppietta! Ha timbrato anche il ritorno."
  ]
 },
 "hat": {
  "title": "Tripletta",
  "lines": [
   "Tripletta! Qualcuno nasconda gli altri palloni.",
   "Tre gol! La prossima volta lo scegliamo prima.",
   "E tre! Stasera paga lui. Lo abbiamo deciso adesso.",
   "Tripletta! Non gli bastava la foto, voleva l’album."
  ]
 },
 "last": {
  "title": "Ultimi cinque minuti",
  "lines": [
   "Cinque minuti alla fine! Tirate fuori il fiato di riserva.",
   "Ultimi cinque! Chi ha ancora le gambe le presti.",
   "Mancano cinque minuti. Qui vale ogni passo.",
   "Cinque minuti! Anche il custode guarda l’orologio."
  ]
 },
 "end": {
  "title": "Fine partita",
  "lines": [
   "Finita! Tutti al bar. Il primo giro è di chi ha perso il conto.",
   "Fischio finale! Ora comincia il processo in chat.",
   "Tempo scaduto! Prima l’acqua, poi le pagelle.",
   "È finita! Stessi amici, stessa ora, stessa scusa per il ritardo."
  ]
 },
 "crowd": {
  "title": "Esultanze senza parole",
  "lines": [
   "Applauso secco da bordo campo",
   "Boato breve di tribuna",
   "Urlo collettivo e battimani",
   "Applauso a più riprese",
   "Crescendo di pubblico e stacco",
   "Doppio battito di mani e urlo",
   "Applauso lungo da palazzetto",
   "Esplosione di gioia dalla panchina"
  ]
 }
}
catalog.apertura={title:'Duetto · Gol',lines:duetti.map(d=>d[0])}
catalog.risposta={title:'Duetto · Assist',lines:duetti.map(d=>d[1])}
export const slots=Object.entries(catalog).flatMap(([kind,{lines}])=>lines.map((text,i)=>({kind,text,id:kind+'-'+String(i+1).padStart(2,'0')})))
export const fullCatalog=[...slots,...fishItems,...newCalls]
export const audioCount=fullCatalog.length
const key=(club,id)=>'personal/'+club+'/'+id
// Solo le chiavi del catalogo, separate dalle voci Fish e dal trasferimento.
export async function savedClips(db,club,items=slots){
 const tx=db.transaction('mp3')
 const store=tx.objectStore('mp3')
 const reqs=items.map(item=>[item.fish?null:store.get(key(club,item.id)),store.get(packKey(club,item))])
 await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
 return reqs.flatMap(([local,pack],i)=>{
  const bundled=!local?.result?.bytes?.byteLength
  const record=items[i].fish?{bytes:pack.result,type:'audio/mpeg'}:bundled?pack.result:local.result
  return record?.bytes?.byteLength?[{...items[i],...record,bundled}]:[]
 })
}
export async function library(root,club,valid,connect,check,download){
 const items=download?fullCatalog:slots
 root.innerHTML=`${download?`<p class="hint">Cinque voci sintetiche, 24 duetti e 8 esultanze. Il filtro serve solo per l’ascolto.</p>
 <p data-sync role="status">Controllo la raccolta…</p>
 <button type="button" class="wide" data-resume hidden>Riprendi download</button>`:`<p>96 battute, 18 duetti e 8 idee per le esultanze. Per i duetti aggiungi le due tracce con lo stesso numero, preferibilmente con voci diverse. Le frasi con audio entrano nella rotazione dalla prossima sessione.</p>`}
 ${download?`<label>Telecronista<select data-narrator><option value="">Tutte le voci</option>${castOptions}</select></label>`:''}
 <label>Evento<select data-event></select></label>
 <label>Frase o effetto<select style="min-width:0;width:100%;max-width:100%" data-line></select></label>
 <p data-text></p>
 <audio controls preload="none" style="width:100%" hidden></audio>
 <p class="hint" data-clip-status role="status"></p>
 <button type="button" class="wide" data-copy-line>Copia frase</button>
 <details data-edit class="quick" ${download?'':'open'}><summary>Audio personale</summary>
 <label data-cast>Voce<select data-speaker><option>Cronaca</option><option>Commento</option><option>Ironia</option><option>Bordocampo</option></select></label>
 <p class="hint">Scegli sempre la stessa voce per lo stesso commentatore. Usa solo audio autorizzati. MP3 o WAV, massimo 8 secondi e 2 MB. Solo su questo dispositivo, esclusi dal trasferimento.</p>
 <label data-add>Aggiungi audio<input type="file" accept=".mp3,.wav,audio/mpeg,audio/wav"></label>
 <button type="button" class="wide" data-remove hidden>Rimuovi audio</button>
 </details>
 <details class="quick"><summary>Jammable</summary>
 <p>Controlla la chiave con una lettura del saldo. Non avvia la sintesi e non mostra il saldo.</p>
 <button type="button" class="wide" data-check>Verifica collegamento</button><p aria-live="polite" data-response></p></details>`
 const find=s=>root.querySelector(s),filter=find('[data-narrator]'),event=find('[data-event]'),line=find('[data-line]'),cast=find('[data-speaker]'),input=find('input'),status=find('[data-clip-status]'),player=find('audio')
 let closed=false
 const live=()=>!closed&&root.isConnected&&root.closest('dialog')?.open&&valid()
 find('[data-check]').onclick=async e=>{
  if(!live())return
  const button=e.currentTarget,output=find('[data-response]')
  button.disabled=true
  output.textContent='Verifica in corso…'
  try{const msg=await check();if(live())output.textContent=msg}
  catch{output.textContent='Verifica non disponibile.'}
  finally{button.disabled=false}
 }
 const db=await connect()
 let files,url
 try{files=await savedClips(db,club,items)}finally{db.close()}
 if(!live())return
 function stop(){
  player.pause()
  if(url){player.removeAttribute('src');player.load();URL.revokeObjectURL(url);url=null}
 }
 root.closest('dialog').addEventListener('close',()=>{closed=true;stop()},{once:true})
 const selected=()=>items.find(s=>s.id===line.value)
 function show(){
  stop()
  const item=selected(),file=files.find(f=>f.id===line.value),crowd=item.kind==='crowd'
  find('[data-text]').textContent=item.text
  find('[data-edit]').hidden=!!item.fish
  find('[data-cast]').style.display=crowd?'none':''
  find('[data-add]').style.display=file&&!file.bundled?'none':''
  find('[data-remove]').hidden=!file||file.bundled
  player.hidden=!file
  cast.disabled=!!file&&!file.bundled
  if(file){
   if(!crowd&&!item.fish)cast.value=file.bundled?'Cronaca':file.speaker
   url=URL.createObjectURL(new Blob([file.bytes],{type:file.type}))
   player.src=url
  }
  const partner=item.kind==='apertura'?'risposta':item.kind==='risposta'?'apertura':null
  const other=partner&&item.id.replace(item.kind,partner)
  status.textContent=(download?(file?.bundled?(crowd?'Esultanza inclusa.':'Voce sintetica · '+narrator(item)+'.'):file?'Audio personale.':'Da scaricare.'):files.length+' audio salvati sul dispositivo.')+(partner?
   (file&&files.some(f=>f.id===other)?' Duetto completo.':' Per attivarlo servono '+item.id+' e '+other+'.'):'')
 }
 const filtered=()=>filter?.value?items.filter(s=>narrator(s)===filter.value):items
 function categories(){
  const previous=event.value,choices=filtered()
  event.replaceChildren(...Object.entries(catalog).flatMap(([kind,{title}])=>{
   const n=choices.filter(s=>s.kind===kind).length
   return n?[new Option(title+' · '+n,kind)]:[]
  }))
  if(choices.some(s=>s.kind===previous))event.value=previous
  list()
 }
 function list(id){
  line.replaceChildren(...filtered().filter(s=>s.kind===event.value)
   .map((s,i)=>new Option((files.some(f=>f.id===s.id)?'✓ ':'')+(download?'Traccia '+(i+1):s.id)+' · '+s.text,s.id)))
  if(id)line.value=id
  show()
 }
 if(filter)filter.onchange=categories
 event.onchange=()=>list()
 line.onchange=show
 find('[data-copy-line]').onclick=async()=>{
  try{await navigator.clipboard.writeText(selected().text);status.textContent='Testo copiato.'}
  catch{status.textContent='Tieni premuto il testo per copiarlo.'}
 }
 async function save(file){
  if(!live()||input.disabled||selected()?.fish)return
  const {id,kind}=selected(),speaker=kind==='crowd'?'Pubblico':cast.value
  const controls=[filter,event,line,input,cast,find('[data-remove]')].filter(Boolean)
  controls.forEach(c=>c.disabled=true)
  try{
   let record
   if(file){
    if(!/\.(mp3|wav)$/i.test(file.name)||file.size>2000000)throw Error('Scegli un MP3 o WAV fino a 2 MB.')
    const bytes=await file.arrayBuffer()
    const ctx=new OfflineAudioContext(1,1,44100)
    const decoded=await ctx.decodeAudioData(bytes.slice(0)).catch(()=>null)
    if(!decoded?.duration||decoded.duration>8)throw Error('Audio illeggibile o superiore a 8 secondi.')
    record={speaker,bytes,type:/\.wav$/i.test(file.name)?'audio/wav':'audio/mpeg'}
   }
   const db=await connect()
   try{
    if(!live())return
    const tx=db.transaction('mp3','readwrite'),store=tx.objectStore('mp3')
    if(record)store.add(record,key(club,id))
    else store.delete(key(club,id))
    await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(Error('Salvataggio non riuscito. Riapri la libreria.'))})
    files=await savedClips(db,club,items)
   }finally{db.close()}
   list(id)
  }catch(e){status.textContent=e.message}
  finally{input.value='';controls.forEach(c=>c.disabled=false);cast.disabled=files.some(f=>f.id===id&&!f.bundled)}
 }
 input.onchange=()=>{if(input.files[0])save(input.files[0])}
 find('[data-remove]').onclick=()=>{if(confirm('Rimuovere questo audio dal dispositivo?'))save(null)}
 categories()
 if(download){
  const progress=find('[data-sync]'),retry=find('[data-resume]')
  async function sync(){
   retry.hidden=true
   let cache
   try{
    cache=await connect()
    await syncPacks(cache,club,slots,download,live,async(count,part)=>{
     progress.textContent=(count===audioCount?'Raccolta completa':'Download')+' · '+count+'/'+audioCount+' audio'
     if(part){
      const added=await savedClips(cache,club,part)
      files.push(...added.filter(item=>!files.some(f=>item.id===f.id)))
      if(live()&&!input.disabled&&player.paused)list(line.value)
     }
    })
   }catch(e){
    if(live()){progress.textContent=e.message;retry.hidden=false}
   }finally{cache?.close()}
  }
  retry.onclick=sync
  await sync()
 }
}
