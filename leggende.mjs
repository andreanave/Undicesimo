// Le figurine commemorative appartengono all'album del gruppo, mai alla rosa.
export function legendFields(fields){
 const entry={}
 for(const [key,max] of Object.entries({name:45,nickname:22,skill1:32,skill2:32,memory:140})){
  const value=String(fields[key]??'').trim().replace(/\s+/g,' ')
  if(!value&&key!=='memory')throw Error('Completa nome, soprannome e abilità.')
  if(value.length>max)throw Error('Il testo supera il limite consentito.')
  entry[key]=value
 }
 for(const key of ['speed','attack']){
  const n=Number(fields[key])
  if(!Number.isInteger(n)||n<1||n>120)throw Error('Scegli un valore intero da 1 a 120.')
  entry[key]=n
 }
 if(fields.motif==='gazelle'||fields.motif==='field')entry.motif=fields.motif
 return entry
}
// Postgres può riordinare le chiavi JSON, anche dentro l'avatar.
function same(a,b){
 if(a===b)return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false
 const keys=Object.keys(a)
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]))
}
export function updateLegends(data,id,previous,next){
 const book=data.legends??{}
 const existing=Object.hasOwn(book,id)?book[id]:null
 if(!same(existing,previous))throw Error('Figurina cambiata. Riapri le Leggende.')
 if(next){
  const card=legendFields(next)
  if(Object.entries(book).some(([key,p])=>key!==id&&p.name.toLocaleLowerCase('it')===card.name.toLocaleLowerCase('it')))
   throw Error('Questa leggenda è già in album.')
  if(next.face)card.face=next.face
  data.legends={...book,[id]:card}
 }else if(existing)delete book[id]
}
export const legendOverall=p=>Math.round((p.speed+p.attack)/2)
export const legendInitials=p=>{
 const words=p.name.trim().split(/\s+/)
 return [words[0],...(words.length>1?[words.at(-1)]:[])].map(w=>Array.from(w)[0]).join('').toLocaleUpperCase('it')
}
