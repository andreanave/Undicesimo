import {newCalls,speakers} from './telecronisti.mjs?v=37.11'
// Edizione 1. Volumi separati per non riscaricare la base già importata.
import {baseVoices,extraVoices,voiceId} from './telecronaca.mjs?v=37.6'
import {fishTexts} from './voci-testi.mjs?v=37.9'
export const fishItems=[...baseVoices,...extraVoices].map(entry=>({
 id:voiceId(entry),fish:true,kind:entry[0],text:fishTexts[entry[0]][entry[1]||0]
}))
export function volumes(slots){
 const group=(list,n)=>Array.from({length:Math.ceil(list.length/n)},(_,i)=>list.slice(i*n,(i+1)*n))
 const pairs=slots.filter(x=>['apertura','risposta'].includes(x.kind)).sort((a,b)=>a.id.slice(-2).localeCompare(b.id.slice(-2)))
 const single=slots.filter(x=>x.kind!=='crowd'&&!pairs.includes(x))
 return [...group(fishItems.slice(0,baseVoices.length),14),fishItems.slice(baseVoices.length),...group(pairs,18),...group(single,16),slots.filter(x=>x.kind==='crowd')]
}
// Le 12 parti già pubblicate sono immutabili. I sei duetti nuovi sono tutti nell’ultima parte.
export function allVolumes(slots){
 return [...volumes(slots),...Array.from({length:5},(_,i)=>newCalls.slice(i*18,(i+1)*18))]
}
export const packKey=(club,item)=>item.fish?'v1/'+club+'/'+item.id+'.mp3':'bundle/'+club+'/v'+(item.edition||1)+'/'+item.id
const present=(value,item)=>!!(item.fish?value:value?.bytes)?.byteLength
function complete(tx){
 return new Promise((ok,no)=>{
  tx.oncomplete=ok
  tx.onabort=()=>no(Error('Spazio o archivio non disponibile.'))
 })
}
async function unpack(data,part,items){
 const invalid=Error('Audio incompleto. Riprova il download.')
 if(data?.edition!==(items[0].edition||1)||data.part!==part||data.clips?.length!==items.length)throw invalid
 return Promise.all(items.map(async(item,i)=>{
  const clip=data.clips[i]
  const validSpeaker=item.edition===2?clip?.speaker===item.speaker&&speakers.includes(clip?.speaker):['Cronaca','Commento','Pubblico'].includes(clip?.speaker)
  if(clip?.id!==item.id||!validSpeaker||!clip.audio||clip.audio.length>2000000)throw invalid
  const bytes=Uint8Array.from(atob(clip.audio),c=>c.charCodeAt(0)).buffer
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  if(!bytes.byteLength||Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==clip.hash)throw invalid
  return item.fish?bytes:{bytes,type:'audio/mpeg',speaker:clip.speaker}
 }))
}
// Ricontrollo dentro la transazione per rispettare import e download da altre schede.
async function save(db,club,items,values){
 const tx=db.transaction('mp3','readwrite'),store=tx.objectStore('mp3')
 items.forEach((item,i)=>{
  const k=packKey(club,item),req=store.get(k)
  req.onsuccess=()=>{if(!present(req.result,item))store.put(values[i],k)}
 })
 await complete(tx)
}
async function inventory(db,club,parts){
 const tx=db.transaction('mp3'),store=tx.objectStore('mp3')
 const reads=parts.map(items=>items.map(item=>store.get(packKey(club,item))))
 await complete(tx)
 let count=0
 const missing=[]
 parts.forEach((items,i)=>{
  const n=items.filter((item,j)=>present(reads[i][j].result,item)).length
  count+=n
  if(n<items.length)missing.push({part:i,add:items.length-n})
 })
 return {count,missing}
}
export async function syncPacks(db,club,slots,download,live,progress){
 const parts=allVolumes(slots)
 let {count,missing}=await inventory(db,club,parts)
 if(!live())return
 await progress(count)
 for(const {part,add} of missing){
  if(!live())return
  let timer
  const deadline=new Promise((_,no)=>{timer=setTimeout(()=>no(Error('Download scaduto. Riprova.')),25000)})
  const data=await Promise.race([download(part),deadline]).finally(()=>clearTimeout(timer))
  if(!live())return
  const values=await unpack(data,part,parts[part])
  if(!live())return
  await save(db,club,parts[part],values)
  count+=add
  if(!live())return
  await progress(count,parts[part])
 }
}
