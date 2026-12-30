// Portabilità solo delle frasi fisse. Nessuna enumerazione del database.
const pairs=(start,n)=>Array.from({length:n},(_,i)=>[['goal',i+start],['assist',i+start]]).flat()
export const baseVoices=[['goal'],['assist'],['keepers'],['equalizer'],['lead'],['comeback'],['brace'],['hat'],['last'],['end'],...pairs(1,9)]
export const extraVoices=pairs(10,10)
export const voiceId=([event,n])=>event+(n||'')
const ids=[...baseVoices,...extraVoices].map(voiceId)
const base=baseVoices.length
const key=(club,id)=>'v1/'+club+'/'+id+'.mp3'
const format='undicesimo-voci-1'
const maxSize=32*1024*1024

function archive(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('undicesimo-stadio',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('mp3')
  req.onerror=req.onblocked=()=>reject(Error('Memoria del dispositivo non disponibile.'))
  req.onsuccess=()=>resolve(req.result)
 })
}
function read(db,club){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('mp3','readonly')
  const requests=ids.map(id=>tx.objectStore('mp3').get(key(club,id)))
  tx.oncomplete=()=>resolve(requests.map(r=>r.result))
  tx.onabort=()=>reject(Error('Lettura delle voci non riuscita.'))
 })
}
async function checksum(bytes){
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
function encode(bytes){
 const data=new Uint8Array(bytes)
 let text=''
 for(let i=0;i<data.length;i+=8192)text+=String.fromCharCode(...data.subarray(i,i+8192))
 return btoa(text)
}
export async function exportVoices(club){
 const db=await archive()
 let files
 try{files=await read(db,club)}finally{db.close()}
 const count=files.slice(0,base).filter(b=>b instanceof ArrayBuffer&&b.byteLength).length
 if(count!==base)throw Error(count+'/28 frasi salvate. Usa la stessa icona e lo stesso gruppo con le 28 frasi.')
 const clips=[]
 for(const [i,bytes] of files.entries()){
  if(i>=base&&!bytes?.byteLength)continue
  if(bytes.byteLength>5000000)throw Error('Frase troppo grande.')
  clips.push({id:ids[i],hash:await checksum(bytes),audio:encode(bytes)})
 }
 const file=new File([JSON.stringify({format,clips})],'Undicesimo-'+clips.length+'-voci.json',{type:'application/json'})
 if(file.size>maxSize)throw Error('Archivio troppo grande.')
 return {file,total:clips.length}
}
export function transfer(root,club,valid,importVoices){
 const button=root.querySelector('[data-export]'),status=root.querySelector('[role=status]')
 const active=()=>root.isConnected&&root.closest('dialog')?.open&&valid()
 const message=text=>{if(active())status.textContent=text}
 let file
 async function save(){
  if(!active()||!file)return
  if(navigator.canShare?.({files:[file]})){
   try{await navigator.share({files:[file]});return}
   catch(e){if(e.name==='AbortError')return}
  }
  const link=document.createElement('a')
  link.download=file.name
  link.href=URL.createObjectURL(file)
  root.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 }
 button.onclick=async()=>{
  if(!active())return
  if(file)return save()
  button.disabled=true
  message('Controllo le frasi salvate…')
  try{
   const result=await exportVoices(club)
   if(!active())return
   file=result.file
   const total=result.total
   message(total+'/'+total+' pronte. Su iPhone scegli Salva su File e poi Sul mio iPhone.')
   button.textContent='Salva le '+total+' voci'
  }catch(e){message(e.message)}
  finally{button.disabled=false}
 }
 if(!importVoices)return
 const input=root.querySelector('input')
 input.onchange=async()=>{
  const selected=input.files?.[0]
  if(!selected||!active())return
  input.disabled=button.disabled=true
  message('Verifico tutte le frasi prima di salvarle…')
  try{
   const {count,total}=await importVoices(selected,club,active)
   file=null
   button.textContent='Esporta telecronaca'
   message(total+'/'+total+' presenti dal file · '+count+' aggiunte. Apri una nuova prova per ascoltarle.')
  }catch(e){message(e.message)}
  finally{input.value='';input.disabled=button.disabled=false}
 }
}

// Verifica l'intero pacchetto prima di aggiungere in un'unica transazione
// le sole frasi mancanti. Una copia locale diversa ha sempre precedenza.
export async function importVoices(file,club,active){
 const invalid=Error('Archivio non valido o audio illeggibile. Nessuna voce importata.')
 if(!file.size||file.size>maxSize)throw invalid
 const files=[]
 try{
  const data=JSON.parse(await file.text())
  if(data?.format!==format||!Array.isArray(data.clips)||data.clips.length<base||data.clips.length>ids.length)throw invalid
  const decoder=new OfflineAudioContext(1,1,44100)
  let previous=-1
  for(const [i,clip] of data.clips.entries()){
   const position=ids.indexOf(clip.id)
   if(!active()||position<=previous||(i<base&&position!==i)||typeof clip.audio!=='string')throw invalid
   previous=position
   const bytes=Uint8Array.from(atob(clip.audio),c=>c.charCodeAt(0)).buffer
   if(!bytes.byteLength||bytes.byteLength>5000000||await checksum(bytes)!==clip.hash)throw invalid
   const sound=await decoder.decodeAudioData(bytes.slice(0))
   if(!(sound.duration>0&&sound.duration<=60))throw invalid
   files.push({id:clip.id,bytes})
  }
 }catch{throw invalid}
 const db=await archive()
 try{
  if(!active())throw invalid
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('mp3','readwrite'),store=tx.objectStore('mp3')
   let count=0
   tx.onabort=()=>reject(Error('Importazione annullata. Controlla lo spazio disponibile.'))
   tx.oncomplete=()=>resolve({count,total:files.length})
   files.forEach(({id,bytes})=>{
    const k=key(club,id),req=store.get(k)
    req.onsuccess=()=>{
     if(!active()){tx.abort();return}
     if(!req.result?.byteLength){store.put(bytes,k);count++}
    }
   })
  })
 }finally{db.close()}
}
