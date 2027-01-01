import test from 'node:test'
import assert from 'node:assert/strict'
import {marketTrend,quotation,valuation,transfer,fantasySquad,initialBudget} from './mercato.mjs'
import {stats} from './engine.mjs'

const players={a:{base:50},b:{base:50}}
const game={date:'2030-01-03',a:['a'],b:['b'],scoring:6,done:true,score:null,outcome:1}
test('Valori in euro arrotondati, presenza limitata e base senza gare',()=>{
 assert.equal(quotation({rating:50,games:0}),1000000)
 assert.equal(quotation({rating:56,games:0}),2000000)
 assert.equal(quotation({rating:50,games:25}),1200000)
 assert.deepEqual(marketTrend({players,matches:{}},'a'),{id:'a',events:[],initial:1000000,value:1000000,delta:0})
})
test('Il grafico ricostruisce rialzi e ribassi senza cambiare partite o punti',()=>{
 const data={players,matches:{game,first:{...game,date:'2030-01-02',outcome:-1},future:{...game,date:'2030-01-04',done:false}}}
 const original=structuredClone(data)
 const row=marketTrend(data,'a')
 assert.equal(row.value,quotation(stats(data,'a')))
 assert.equal(row.delta,198000)
 assert.equal(row.events[1].delta,-158000)
 assert.equal(row.initial,1000000)
 assert.deepEqual(marketTrend(data,'a',1).events,[row.events[0]])
 assert.deepEqual(data,original)
})
test('Due gare nella stessa data seguono l’orario, con indicazione dei bonus in attesa',()=>{
 const data={players,matches:{first:{...game,time:'18:00'},last:{...game,time:'21:00',poll:{phase:'closed',awards:{}}}}}
 const row=marketTrend(data,'b')
 assert.equal(row.events[0].key,'last')
 assert.equal(row.events[0].pending,true)
 assert.equal(row.events[1].pending,false)
 assert.ok(row.delta<0)
})

test('Risultati, premi e referti distinguono gli stessi overall senza premiare dati mancanti',()=>{
 const base={rating:50,games:3}
 const missing=quotation(base)
 assert.equal(quotation({...base,totals:[10,0],reports:[0,0]}),missing)
 for(const extra of [{wins:1},{badges:1},{totals:[1,0],reports:[1,1]},{totals:[0,1],reports:[1,1]}])
  assert.ok(quotation({...base,...extra})>missing)
 assert.ok(quotation({...base,losses:1})<missing)
 const {weights}=valuation({...base,totals:[100,100],reports:[1,1],badges:30})
 assert.equal(weights.gol,.2)
 assert.equal(weights.assist,.2)
 assert.equal(weights.premi,.45)
 assert.equal(quotation({...base,rating:57,wins:3,totals:[8,3],reports:[2,2],badges:3}),3715000)
})
test('Il prezzo di vendita segue il mercato e un giocatore uscito restituisce il costo',()=>{
 const prices=new Map([['a',1200000],['b',800000]])
 const initial=fantasySquad(null,prices)
 const first=transfer(initial,'buy','a',1200000)
 assert.equal(initial.cash,initialBudget)
 assert.throws(()=>transfer(first,'buy','a',1200000))
 assert.throws(()=>transfer(first,'buy','b',initialBudget))
 assert.throws(()=>transfer(first,'sell','b',800000))
 prices.set('a',1500000)
 const now=fantasySquad(first,prices)
 assert.equal(now.delta,300000)
 assert.equal(transfer(now,'sell','a',1500000).cash,10300000)
 prices.delete('a')
 assert.deepEqual(fantasySquad(first,prices),initial)
})
test('Massimo cinque figurine e nessun acquisto a prezzo non valido',()=>{
 let squad=fantasySquad(null,new Map())
 assert.throws(()=>transfer(squad,'buy','x',NaN))
 for(const id of 'abcde')squad=transfer(squad,'buy',id,1000000)
 assert.throws(()=>transfer(squad,'buy','f',1000000),/completa/)
})
