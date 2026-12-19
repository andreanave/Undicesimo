import {outcome} from './match.mjs?v=19'

export function pairStats(matches,id,peer){
 const empty=()=>({games:0,wins:0,draws:0,losses:0})
 const together=empty(),against=empty()
 for(const g of Object.values(matches)){
  if(!g.done||peer===id)continue
  const side=g.a.includes(id)?1:g.b.includes(id)?-1:0
  const other=g.a.includes(peer)?1:g.b.includes(peer)?-1:0
  if(!side||!other)continue
  const result=outcome(g)*side
  const stats=side===other?together:against
  stats.games++
  stats[result>0?'wins':result<0?'losses':'draws']++
 }
 return {together,against}
}

export function balanceReport(matches){
 const recent=Object.values(matches).filter(g=>g.done).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8)
 const stats=list=>{
  const known=list.filter(g=>Array.isArray(g.score)&&g.score.length===2&&g.score.every(Number.isInteger))
  const margins=known.map(g=>Math.abs(g.score[0]-g.score[1]))
  return {close:margins.filter(n=>n<2).length,known:known.length,missing:list.length-known.length,
   mean:known.length?margins.reduce((a,b)=>a+b)/known.length:null}
 }
 return {...stats(recent),suggested:stats(recent.filter(g=>g.origin==='suggested')),
  changed:stats(recent.filter(g=>g.origin==='changed'))}
}
