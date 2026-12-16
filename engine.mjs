import {outcome,startingRating,contribution,awardsFor,funCategories} from './match.mjs?v=13'
import {roster,fixture} from './rosa.mjs'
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
   const mvp=game.scoring===3?awards.includes('mvp'):votes>0&&votes===Math.max(...Object.values(game.tally))
   const marks=Object.entries(game.judgments??{}).reduce((sum,[key,group])=>sum+(Object.hasOwn(funCategories,key)?0:group[id]??0),0)
   return {key,white,result,votes,mvp,awards,fun,row:game.stats?.[id]??null,marks,scoring:game.scoring,published:!!game.tally}
  })
}
export function stats(data,id){
 const p=data.players[id],games=playerHistory(data,id)
 let totals=[0,0,0,0],wins=0,draws=0,mvp=0,marks=0,badges=0,form=0,legacy=0,detailed=0
 games.forEach(game=>{
  const {result,row,mvp:award}=game
  marks+=game.marks
  badges+=game.awards.length
  if(row){totals=totals.map((v,j)=>v+row[j]);detailed++}
  wins+=+(result>0)
  draws+=+(result===0)
  mvp+=+award
  if(game.scoring===5)form+=contribution(game)
  else if(legacy<8)form+=contribution(game)*.82**legacy++
 })
 return {totals,detailed,marks,badges,games:games.length,wins,draws,losses:games.length-wins-draws,mvp,rating:Math.min(99,Math.max(1,Math.round(p.base+form)))}
}
export function generate(data,players,variant=0){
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
 const {a,b}=best[variant%best.length]
 return {a,b}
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
 const recent=history.filter(g=>g.scoring===3&&g.published).slice(0,8)
 const axes=Object.entries(skillNames).map(([key,label])=>{
  let count=0,gain=0
  for(const [i,g] of recent.entries()){
   const goals=key==='attack'
   const n=goals?Math.min(3,g.row[0]):Number(g.awards.includes(key))
   count+=n
   gain+=n*(goals?4:12)*.82**i
  }
  return {key,label,count,value:Math.min(99,Math.round(startingRating+gain))}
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
