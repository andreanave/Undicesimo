import {playerHistory,statsFromHistory} from './engine.mjs?v=37.18'
import {released,monthlyWinners} from './riconoscimenti.mjs?v=37.18'
import {quotation} from './mercato.mjs?v=37.18'
import {contribution,awardsFor} from './match.mjs?v=31'

const day=86400000
const rome=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'})
const season=date=>Number(date.slice(0,4))-(date.slice(5,7)<'09'?1:0)
function monday(date){
 const d=new Date(date+'T00:00:00Z')
 return new Date(+d-((d.getUTCDay()+6)%7)*day).toISOString().slice(0,10)
}
const known=n=>Number.isInteger(n)&&n>=0
const best=(rows,key)=>Math.max(0,...rows.map(row=>row[key]||0))
function streak(list,ok){
 let count=0,max=0
 for(const item of list){count=ok(item)?count+1:0;max=Math.max(max,count)}
 return max
}
export function archive(data,now=Date.now()){
 const today=rome.format(now),pending=new Set(),currentWeek=monday(today)
 const matches=Object.fromEntries(Object.entries(data.matches??{}).filter(([,g])=>{
  if(!g.date||g.date>today)return false
  const valid=g.done&&(g.scoring!==6||released(g)&&Date.parse(g.resultsAt)<=now)
  if(!valid&&(g.awaitingVotes||g.official||g.done))pending.add(monday(g.date))
  return valid
 }))
 const players=new Map(),weeks=new Map()
 for(const id of Object.keys(data.players)){
  const rows=playerHistory({...data,matches},id).map(row=>{
   const g=matches[row.key]
   return {...row,date:g.date,time:g.time||'',goals:row.row?.[0],assists:row.row?.[1]}
  }).sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time)||b.key.localeCompare(a.key))
  players.set(id,rows)
  for(const row of rows){
   const week=monday(row.date)
   if(week>=currentWeek||pending.has(week))continue
   if(!weeks.has(week))weeks.set(week,new Map())
   const scores=weeks.get(week)
   scores.set(id,(scores.get(id)??0)+contribution(row))
  }
 }
 const teams=[...weeks].sort(([a],[b])=>b.localeCompare(a)).map(([week,scores])=>{
  const table=[...scores].sort((a,b)=>b[1]-a[1])
  return {week,team:table.filter(([,score],i)=>i<5||score===table[4][1]).map(([id])=>id)}
 })
 const schedule=Object.entries(data.matches??{}).filter(([,g])=>g.date<=today&&(g.done||g.awaitingVotes||g.official))
  .sort(([,a],[,b])=>b.date.localeCompare(a.date)||(b.time||'').localeCompare(a.time||''))
 return {players,teams,matches,schedule,months:monthlyWinners(data.matches,now),today}
}
export function progress(book,id,responses={},hits=0){
 const rows=book.players.get(id)
 const absence=streak(book.schedule,([key,g])=>book.matches[key]&&!g.a.includes(id)&&!g.b.includes(id)&&responses[key]?.[id]==='no')
 const wins=rows.filter(g=>g.result===1).length
 const prizes=rows.reduce((n,g)=>n+g.awards.length,0)
 const trophies=[
  ['Il missile','Gol in una partita',best(rows,'goals'),5],
  ['Il professore','Assist in una partita',best(rows,'assists'),4],
  ['Il muro','Premi in difesa',rows.filter(g=>g.awards.includes('defence')).length,3],
  ['GOAT','Premi MVP',rows.filter(g=>g.mvp).length,10],
  ['Piedi a banana','Presenze di fila con zero gol registrati',streak(rows,g=>g.goals===0),10],
  ['Il desaparecido','Assenze esplicite consecutive',absence,5],
  ['La calamita','Assist complessivi',rows.reduce((n,g)=>n+(known(g.assists)?g.assists:0),0),10]
 ].map(([name,label,count,target],index)=>({index,name,label,count,target,earned:count>=target}))
 const credits=10*rows.length+5*wins+15*prizes+5*hits
 return {credits,wins,prizes,hits,trophies,teams:book.teams.filter(x=>x.team.includes(id)),months:book.months.filter(x=>x.id===id)}
}
export function periods(rows){
 return [...new Set(rows.map(g=>'s'+season(g.date))),...new Set(rows.map(g=>g.date.slice(0,7)))]
}
export function recap(book,players,id,period){
 const rows=book.players.get(id)
 const inPeriod=g=>period.startsWith('s')?'s'+season(g.date)===period:g.date.startsWith(period)
 const selected=rows.filter(inPeriod)
 if(!selected.length)return null
 const first=rows.indexOf(selected[0])
 const price=offset=>quotation(statsFromHistory(players[id],rows.slice(offset)))
 const stats=statsFromHistory(players[id],selected)
 const peers=[new Map(),new Map()]
 for(const row of selected){
  if(!row.result)continue
  const g=book.matches[row.key],loss=Number(row.result<0)
  for(const peer of g[row.white!==!!loss?'a':'b']){
   if(peer===id||!Object.hasOwn(players,peer))continue
   peers[loss].set(peer,(peers[loss].get(peer)||0)+1)
  }
 }
 const leaders=peers.map(map=>{
  const max=Math.max(0,...map.values())
  return {count:max,ids:[...map.keys()].filter(k=>map.get(k)===max)}
 })
 return {stats,leaders,delta:price(first)-price(first+selected.length),value:price(first)}
}
export function highlights(rows){
 const flash=rows.slice(1).sort((a,b)=>contribution(b)-contribution(a))[0]
 const record=rows.find((g,i)=>rows.slice(i+1).some(x=>known(x.goals))&&g.goals>best(rows.slice(i+1),'goals'))
 return {flash,record}
}

export function duelResult(game,me,peer,type){
 if(!game)return 'Gara non disponibile'
 if(!game.done)return 'In attesa del referto'
 if(![me,peer].every(id=>game.a.includes(id)||game.b.includes(id)))return 'Annullato · assenza'
 const stat=['gol','assist'].indexOf(type)
 if(stat<0&&!['applied','skipped'].includes(game.poll?.phase))
  return game.surveyEnabled===false?'Premio non assegnato':'Premi da confermare'
 if(game.scoring===6&&!released(game))return 'Referto da confermare'
 const [a,b]=[me,peer].map(id=>stat>=0?game.stats?.[id]?.[stat]:Number(awardsFor(game,id).includes(type)))
 if(!known(a)||!known(b))return 'Dati mancanti'
 if(stat<0&&!a&&!b)return 'Nessuno dei due'
 return (a>b?'Vittoria':a<b?'Sconfitta':'Pareggio')+(stat>=0?' · '+a+' – '+b:'')
}
