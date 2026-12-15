export const roles=['Portiere','Difensore','Centrocampista','Attaccante']
export const fields=['Gol','Assist','Parate','Recuperi']
export const ids=m=>[...m.a,...m.b]
export function playerHistory(data,id){
 return Object.entries(data.matches||{})
  .filter(([,game])=>game.done&&ids(game).includes(id))
  .sort(([,a],[,b])=>b.date.localeCompare(a.date))
  .map(([key,game])=>{
   const blue=game.a.includes(id)
   const result=Math.sign(game.score[0]-game.score[1])*(blue?1:-1)
   const votes=game.tally?.[id]||0
   const mvp=votes>0&&votes===Math.max(...Object.values(game.tally))
   return {key,blue,result,votes,mvp,row:game.stats[id]}
  })
}
export function stats(data,id){
 const p=data.players[id],games=playerHistory(data,id)
 let totals=[0,0,0,0],wins=0,draws=0,mvp=0,form=0
 games.forEach(({result,row,votes,mvp:award},i)=>{
  totals=totals.map((v,j)=>v+row[j])
  wins+=+(result>0)
  draws+=+(result===0)
  mvp+=+award
  const contribution=Math.min(3,row[0]*.85+row[1]*.75+row[2]*.23+row[3]*.43)
  if(i<8)form+=(result*1.6+contribution-1+Math.min(2,votes*.65))*.82**i
 })
 return {totals,games:games.length,wins,draws,losses:games.length-wins-draws,mvp,rating:Math.min(99,Math.max(1,Math.round(p.base+form)))}
}
export function generate(data,players,variant=0){
 if(players.length<4||players.length>16||players.length%2)throw Error('Servono da 4 a 16 presenti, in numero pari.')
 const past=Object.values(data.matches||{}).filter(m=>m.done).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8)
 const ratings=Object.fromEntries(players.map(id=>[id,stats(data,id).rating]))
 const pairs={}
 for(const i of players)for(const j of players)pairs[i+'-'+j]=past.reduce((n,m,k)=>{
  const s=[m.a,m.b].findIndex(t=>t.includes(i)&&t.includes(j))
  return n+(s<0?0:(m.score[s]>m.score[1-s]?1.5:1)*.8**k)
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
  roles.forEach((role,j)=>cost+=diff(i=>+(data.players[i].role===role))*(j?2:1000))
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
 return {date,time:'21:00',place:'Centro Sportivo Aurora',size:10,a:[],b:[]}
}
export function demo(){
 const players={}, responses={next:{}},matches={}
 ;['Marco Rossi','Luca Bianchi','Davide Conti','Andrea Ferrari','Matteo Romano','Simone Costa','Fabio Greco','Alessandro Villa','Paolo Gallo','Nico Ricci','Giorgio Riva','Stefano Sala','Leo Russo','Diego Bruno'].forEach((name,i)=>{
  players['p'+i]={name,role:roles[[3,0,2,1,3,1,0,2,1,3,0,1,2,3][i]],base:[83,81,84,78,80,83,82,79,79,85,77,80,82,78][i],look:i,height:170+i%7*3,weight:68+i,quality:['Tiro al volo','Mani di colla','Piede educato','Muro di quartiere','Fiuto del gol'][i%5]}
  if(i<10||i>=12)responses.next['p'+i]=i<10?'yes':'no'
 })
 const offset=(4-new Date().getDay()+7)%7||7
 for(let k=1;k<=5;k++){
  const m=game(nextDate(offset-7*k)), all=Object.keys(players).slice(0,10).sort((x,y)=>Math.sin(+x.slice(1)*k)-Math.sin(+y.slice(1)*k))
  m.a=all.slice(0,5);m.b=all.slice(5);m.stats={};m.done=true;m.tally={[all[1]]:4,[all[6]]:2}
  all.forEach((id,i)=>m.stats[id]=players[id].role===roles[0]?[0,0,5+k,0]:[(k+i)%3,(i*k)%2,0,(k+i)%4])
  m.score=[m.a,m.b].map(t=>t.reduce((n,id)=>n+m.stats[id][0],0))
  matches['old'+k]=m
 }
 const next=game(nextDate(offset))
 Object.assign(next,generate({players,matches},Object.keys(players).slice(0,10)))
 matches.next=next
 return {data:{players,matches,active:'next'},responses,members:{},requests:{},votes:{},uid:'demo',me:'p0',admin:true}
}
