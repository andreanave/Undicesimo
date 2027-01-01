// Euro di fantasia. Nessuna scrittura nella scheda o nei conteggi sportivi.
import {stats,playerHistory} from './engine.mjs?v=31'

export function quotation({rating,games}){
 return Math.max(1000,Math.round(rating**2*.4)*1000)+Math.min(games,20)*10000
}

// Ricostruzione dalla rosa attuale e dai referti ordinati per data di gioco.
// Il punto prima dell'intervallo consente di calcolare anche la prima variazione.
export function marketTrend(data,id,limit=6){
 const history=playerHistory(data,id).sort((a,b)=>{
  const kickoff=g=>g.date+' '+(g.time||'00:00')
  return kickoff(data.matches[b.key]).localeCompare(kickoff(data.matches[a.key]))||b.key.localeCompare(a.key)
 })
 const matches=Object.fromEntries(history.map(({key})=>[key,data.matches[key]]))
 const price=()=>quotation(stats({players:data.players,matches},id))
 let value=price()
 const events=history.slice(0,limit).map(({key})=>{
  const game=matches[key],after=value
  delete matches[key]
  value=price()
  return {key,date:game.date,value:after,delta:after-value,pending:game.poll?.phase==='closed'}
 })
 return {id,value:events[0]?.value??value,delta:events[0]?.delta??0,initial:value,events}
}
