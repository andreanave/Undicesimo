import {totalBonus,outcome,startingRating,contribution,awardsFor,funCategories,modernScoring} from './match.mjs?v=31'
import {roster,fixture} from './rosa.mjs?v=37.3'
export const roles=['Difensore','Centrocampista','Attaccante','Da definire']
export const fields=['Gol','Assist','Parate','Recuperi']
export const ids=m=>[...m.a,...m.b]
export function playerHistory(data,id){
 return Object.entries(data.matches||{})
  .filter(([,game])=>game.done&&ids(game).includes(id))
  .sort(([,a],[,b])=>b.date.localeCompare(a.date))
  .map(([key,game])=>{
   const white=game.a.includes(id)
   const result=outcome(game)*(white?1:-1)
   const votes=game.tally?.[id]||0
   const awards=awardsFor(game,id)
   const fun=awardsFor(game,id,funCategories)
   const mvp=game.scoring===3||game.scoring===6?awards.includes('mvp'):votes>0&&votes===Math.max(...Object.values(game.tally))
   const marks=Object.entries(game.judgments??{}).reduce((sum,[key,group])=>sum+(Object.hasOwn(funCategories,key)?0:group[id]??0),0)
   const evaluated=game.scoring===6&&['closed','applied','skipped'].includes(game.poll?.phase)
   const complete=game.scoring===6&&Array.isArray(game.score)&&ids(game).every(pid=>
    [0,1].every(i=>Number.isInteger(game.stats?.[pid]?.[i])&&game.stats[pid][i]>=0))
   return {evaluated,complete,key,white,result,votes,mvp,awards,fun,bonus:totalBonus(game,id),row:game.stats?.[id]??null,marks,scoring:game.scoring,published:!!game.tally}
  })
}
export function careerRecord(history){
 let streak=0,best=0,awards=0,bonus=0
 for(const game of history){
  streak=game.result>0?streak+1:0
  best=Math.max(best,streak)
  awards+=game.awards.length
  bonus+=game.bonus??0
 }
 return {best,awards,bonus}
}
export function stats(data,id){
 return statsFromHistory(data.players[id],playerHistory(data,id))
}
export function statsFromHistory(p,games){
 const reports=[0,0]
 let totals=[0,0,0,0],wins=0,draws=0,mvp=0,marks=0,badges=0,approved=0,form=0,legacy=0,detailed=0
 games.forEach(game=>{
  const {result,row,mvp:award}=game
  marks+=game.marks
  badges+=game.awards.length
  if(row){
   totals=totals.map((v,j)=>v+(row[j]??0))
   for(const j of [0,1])if(Number.isInteger(row[j]))reports[j]++
   if(Number.isInteger(row[0])&&Number.isInteger(row[1]))detailed++
  }
  wins+=+(result>0)
  draws+=+(result===0)
  mvp+=+award
  if(modernScoring(game.scoring)){
   // Conserva l’arrotondamento storico e aggiungi i bonus una volta sola.
   form+=contribution(game)-game.bonus
   approved+=game.bonus
  }
  else if(legacy<8)form+=contribution(game)*.82**legacy++
 })
 return {totals,reports,detailed,marks,badges,games:games.length,wins,draws,losses:games.length-wins-draws,mvp,rating:Math.min(99,Math.max(1,Math.round((Math.round(p.base+form)+approved)*100)/100))}
}
export function teamOptions(data,players){
 if(players.length<4||players.length>16||players.length%2)throw Error('Servono da 4 a 16 presenti, in numero pari.')
 const past=Object.values(data.matches||{}).filter(m=>m.done).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8)
 const ratings=Object.fromEntries(players.map(id=>[id,stats(data,id).rating]))
 const pairs={}
 for(const i of players)for(const j of players)pairs[i+'-'+j]=past.reduce((n,m,k)=>{
  const s=[m.a,m.b].findIndex(t=>t.includes(i)&&t.includes(j))
  return n+(s<0?0:(outcome(m)*(s===0?1:-1)>0?1.5:1)*.8**k)
 },0)
 const options=[]
 function split(a,b,index){
  if(Math.max(a.length,b.length)>players.length/2)return
  if(index<players.length){
   split([...a,players[index]],b,index+1)
   split(a,[...b,players[index]],index+1)
   return
  }
  let cost=0
  const diff=fn=>Math.abs(a.reduce((n,i)=>n+fn(i),0)-b.reduce((n,i)=>n+fn(i),0))
  cost+=diff(i=>ratings[i])
  roles.slice(0,3).forEach(role=>cost+=diff(i=>+(data.players[i].role===role))*2)
  for(const t of [a,b])t.forEach((id,k)=>t.slice(k+1).forEach(j=>cost+=pairs[id+'-'+j]*.6))
  options.push({a,b,cost})
 }
 split([players[0]],[],1)
 options.sort((a,b)=>a.cost-b.cost)
 const best=options.filter(o=>o.cost<=options[0].cost+6).slice(0,10)
 return best.map(({a,b})=>({a,b}))
}
export function generate(data,players,variant=0){
 const options=teamOptions(data,players)
 return options[variant%options.length]
}

// Scambia due avversari senza modificare la formazione salvata e gli altri turni.
export function exchange(teams,white,black){
 if(!teams.a.includes(white)||!teams.b.includes(black))throw Error('Scegli un giocatore per squadra.')
 return {a:teams.a.map(id=>id===white?black:id),b:teams.b.map(id=>id===black?white:id)}
}

export function checkTeams(teams,present,capacity){
 const field=ids(teams)
 if(field.length<4||field.length>16||field.length>capacity||teams.a.length!==teams.b.length||
   new Set(field).size!==field.length||field.length!==present.length||!field.every(id=>present.includes(id)))
  throw Error('Presenze cambiate. Riapri la proposta.')
}

export function nextFixture(previous,today=nextDate()){
 if(!previous)return game(nextDate(7))
 // Le date della gara sono giorni di calendario. Evitiamo lo slittamento all’ora legale.
 const day=86400000
 const weeks=Math.max(1,Math.floor((Date.parse(today)-Date.parse(previous.date))/(7*day))+1)
 const date=new Date(Date.parse(previous.date)+weeks*7*day).toISOString().slice(0,10)
 const {time,place,size}=previous
 return {...game(date),time,place,size}
}

export function attendanceLabel(count,size){
 const free=size-count
 if(free===0)return 'Al completo'
 if(free<0)return -free===1?'1 presente oltre il limite':-free+' presenti oltre il limite'
 return free===1?'Manca 1 giocatore':'Mancano '+free+' giocatori'
}

export function nextDate(days=0){
 const d=new Date()
 d.setDate(d.getDate()+days)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function game(date){
 return {date,time:fixture.time,place:fixture.place,size:10,a:[],b:[]}
}
export function demo(){
 const players={}
 roster.forEach(([id,name,number],look)=>{
  players[id]={name,number,role:'Da definire',base:startingRating,look}
 })
 const match={
  ...game(fixture.date),official:true,
  a:[...fixture.whites],b:[...fixture.blacks]
 }
 const active=fixture.id
 const responses={[active]:Object.fromEntries(ids(match).map(id=>[id,'yes']))}
 return {
  ratingVersion:2,avatarVersion:1,data:{players,matches:{[active]:match},active},
  responses,members:{},requests:{},votes:{},uid:'demo',me:null,admin:true
 }
}

// Indicatori descrittivi. Non entrano nel rating né nel costo delle formazioni.
export const skillNames={
 attack:'Attacco',sprint:'Velocità',running:'Resistenza',
 keeper:'Porta',defence:'Difesa',playmaker:'Regia'
}
export function skillProfile(history){
 const recent=history.filter(g=>g.scoring===3&&g.published||g.scoring===6&&(g.complete||g.evaluated)).slice(0,8)
 const axes=Object.entries(skillNames).map(([key,label])=>{
  let count=0,gain=0,actions=0,prizes=0
  for(const [i,g] of recent.entries()){
   const legacy=g.scoring===3
   const index=key==='attack'?0:key==='playmaker'&&!legacy?1:-1
   const n=index>=0&&(legacy||g.complete)?Math.min(3,g.row[index]):0
   const prize=Number((legacy||g.evaluated)&&g.awards.includes(key))
   actions+=n
   prizes+=prize
   count+=n+prize
   gain+=(4*n+12*prize)*.82**i
  }
  return {key,label,count,actions,prizes,value:Math.min(99,Math.round(startingRating+gain))}
 })
 return {axes,games:recent.length}
}


const ranks=[[0,'Esordiente'],[5,'Titolare'],[15,'Veterano'],[30,'Bandiera'],[50,'Leggenda del campo']]
export function experience(games){
 const index=ranks.findLastIndex(([min])=>games>=min)
 const [start,title]=ranks[index]
 const next=ranks[index+1]
 return {xp:games*10,title,next:next?.[1],remaining:next?next[0]-games:0,
  percent:next?Math.round((games-start)*100/(next[0]-start)):100}
}
