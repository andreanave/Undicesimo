import {stats,playerHistory,skillProfile} from './engine.mjs?v=37.18'
import {recipients,surveyCategories} from './match.mjs?v=31'

const week=7*86400000
const rome=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const kickoff=g=>g.date+' '+(g.time||'00:00')
export function released(g){
 return !!g?.done&&g.scoring===6&&Number.isFinite(Date.parse(g.resultsAt))&&
  (g.surveyEnabled===false&&!g.poll||['applied','skipped'].includes(g.poll?.phase))
}
function medals(game){
 return Object.entries(game.spotlight??{}).flatMap(([field,id])=>{
  const [role,side]=field.split('-')
  if(!Object.hasOwn(surveyCategories,role)||!['a','b'].includes(side))return []
  const winners=recipients(game.poll?.awards?.[field])
  return recipients(id).filter(pid=>game[side].includes(pid)&&winners.includes(pid)).map(id=>({id,role,side}))
 })
}
// Nessuna modifica a premi, abilità o classifica. Le date del calendario sono italiane.
export function decorations(matches,now=Date.now()){
 const result=new Map()
 const add=(id,item)=>{
  if(!result.has(id))result.set(id,[])
  result.get(id).push(item)
 }
 const today=rome.format(now)
 const games=Object.values(matches)
 const current=games.filter(g=>(g.done||g.official)&&kickoff(g)<=today)
  .sort((a,b)=>kickoff(b).localeCompare(kickoff(a)))[0]
 if(released(current)&&now>=Date.parse(current.resultsAt)&&now<Date.parse(current.resultsAt)+week){
  // L'oro resta riservato alla selezione della gara. Ogni altro premio ha il proprio distintivo.
  const highlights=medals(current)
  for(const [field,value] of Object.entries(current.poll?.awards??{})){
   const [role,side]=field.split('-')
   if(!Object.hasOwn(surveyCategories,role)||!['a','b'].includes(side))continue
   for(const id of new Set(recipients(value))){
    if(!current[side].includes(id))continue
    const featured=highlights.some(x=>x.id===id&&x.role===role&&x.side===side)
    add(id,{role,side,date:current.date,featured})
   }
  }
 }
 // La coccarda del mese è visibile nei primi sette giorni del mese successivo.
 if(+today.slice(8,10)>7)return result
 const priorMonth=new Date(Date.parse(today.slice(0,7)+'-01T00:00:00Z')-1).toISOString().slice(0,7)
 const winner=monthlyWinners(matches,now).find(entry=>entry.month===priorMonth)
 if(winner)add(winner.id,winner)
 return result
}
// Un solo vincitore per mese solare chiuso. I pari merito perfetti restano senza titolo.
export function monthlyWinners(matches,now=Date.now()){
 const current=rome.format(now).slice(0,7)
 const months=new Map(),pending=new Set()
 for(const g of Object.values(matches)){
  const month=g.date?.slice(0,7)
  if(!month||month>=current)continue
  if(g.awaitingVotes&&!g.done||['closed','open'].includes(g.poll?.phase)||Date.parse(g.resultsAt)>now){
   pending.add(month)
   continue
  }
  if(!released(g))continue
  if(!months.has(month))months.set(month,new Map())
  const table=months.get(month)
  const participants=new Set()
  for(const {id,role} of medals(g)){
   if(!table.has(id))table.set(id,{id,month,count:0,mvp:0,games:0})
   const entry=table.get(id)
   entry.count++
   if(role==='mvp')entry.mvp++
   if(!participants.has(id))entry.games++
   participants.add(id)
  }
 }
 const compare=(a,b)=>b.count-a.count||b.mvp-a.mvp||b.games-a.games
 const winners=[]
 for(const [month,table] of months){
  if(pending.has(month))continue
  const [first,second]=[...table.values()].sort(compare)
  if(first&&(!second||compare(first,second)))winners.push(first)
 }
 return winners.sort((a,b)=>b.month.localeCompare(a.month))
}
export function latestResult(data,id){
 if(!id||!data.players[id])return null
 return Object.entries(data.matches).filter(([,g])=>released(g)&&(g.a.includes(id)||g.b.includes(id)))
  .sort(([,a],[,b])=>Date.parse(b.resultsAt)-Date.parse(a.resultsAt))[0]?.[0]??null
}
export function growth(data,id,key){
 const game=data.matches[key]
 if(!game?.done||!data.players[id]||!(game.a.includes(id)||game.b.includes(id)))return null
 const before={...data,matches:Object.fromEntries(Object.entries(data.matches)
  .filter(([k,g])=>k!==key&&kickoff(g)<=kickoff(game)))}
 const after={...before,matches:{[key]:game,...before.matches}}
 function values(snapshot){
  const history=playerHistory(snapshot,id)
  return {rating:stats(snapshot,id).rating,axes:skillProfile(history).axes,history}
 }
 const a=values(before),b=values(after)
 return {old:a.rating,rating:b.rating,delta:b.rating-a.rating,record:b.history.find(g=>g.key===key),
  axes:b.axes.map((axis,i)=>({...axis,before:a.axes[i].value,delta:axis.value-a.axes[i].value}))}
}
