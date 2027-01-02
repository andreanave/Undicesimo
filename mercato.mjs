// Euro di fantasia. Nessuna scrittura nella scheda o nei conteggi sportivi.
import {statsFromHistory,playerHistory} from './engine.mjs?v=37.18'

// Tutti i correttivi sono calcolati sulla stessa base, senza capitalizzarli.
// Tre referti neutri attenuano il peso dei primi risultati e dei picchi isolati.
export function valuation({rating,games,wins=0,losses=0,badges=0,reports=[],totals=[]}){
 const base=1000000*2**((rating-50)/6)
 const production=i=>reports[i]?Math.min(.20,.10*totals[i]/(reports[i]+3)):0
 const weights={
  presenze:.02*Math.min(10,games),
  risultati:.30*(wins-losses)/(games+3),
  gol:production(0),assist:production(1),
  premi:Math.min(.45,.45*badges/(games+3))
 }
 const factor=Object.values(weights).reduce((sum,n)=>sum+n,1)
 return {base:Math.round(base),weights,value:Math.max(1000,Math.round(base*factor/1000)*1000)}
}
export const quotation=r=>valuation(r).value

export const initialBudget=10000000
export const squadLimit=5
export function fantasySquad(saved,prices){
 const cards=new Map(saved?.cards??[])
 let cash=saved?.cash??initialBudget
 if(!Number.isSafeInteger(cash)||cash<0||cards.size>squadLimit)throw Error('Rosa non valida.')
 let value=0
 for(const [id,cost] of cards){
  if(!Number.isSafeInteger(cost)||cost<1000)throw Error('Prezzo non valido.')
  // Se una figurina esce dal gruppo si recupera il prezzo pagato.
  if(!prices.has(id)){cash+=cost;cards.delete(id)}
  else value+=prices.get(id)
 }
 return {cash,cards:[...cards],value,delta:cash+value-initialBudget}
}
export function transfer(squad,action,id,price){
 if(!Number.isSafeInteger(price)||price<1000)throw Error('Quotazione non disponibile.')
 const cards=new Map(squad.cards)
 if(action==='buy'){
  if(cards.has(id))throw Error('Figurina già in rosa.')
  if(cards.size>=squadLimit)throw Error('Rosa completa. Vendi prima una figurina.')
  if(price>squad.cash)throw Error('Budget insufficiente.')
  cards.set(id,price)
 }else if(action==='sell'&&cards.has(id))cards.delete(id)
 else throw Error('Figurina non disponibile.')
 return {cash:squad.cash+(action==='buy'?-price:price),cards:[...cards]}
}

// Ricostruzione dalla rosa attuale e dai referti ordinati per data di gioco.
// Il punto prima dell'intervallo consente di calcolare anche la prima variazione.
export function marketTrend(data,id,limit=6){
 const history=playerHistory(data,id).sort((a,b)=>{
  const kickoff=g=>g.date+' '+(g.time||'00:00')
  return kickoff(data.matches[b.key]).localeCompare(kickoff(data.matches[a.key]))||b.key.localeCompare(a.key)
 })
 // Una sola elaborazione dei referti, anche per il grafico a sei punti.
 const price=offset=>quotation(statsFromHistory(data.players[id],history.slice(offset)))
 let value=price(0)
 const events=history.slice(0,limit).map(({key},index)=>{
  const game=data.matches[key],after=value
  value=price(index+1)
  return {key,date:game.date,value:after,delta:after-value,pending:game.poll?.phase==='closed'}
 })
 return {id,value:events[0]?.value??value,delta:events[0]?.delta??0,initial:value,events}
}
