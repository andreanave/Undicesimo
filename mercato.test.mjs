import test from 'node:test'
import assert from 'node:assert/strict'
import {marketTrend,quotation} from './mercato.mjs'
import {stats} from './engine.mjs'

const players={a:{base:50},b:{base:50}}
const game={date:'2030-01-03',a:['a'],b:['b'],scoring:6,done:true,score:null,outcome:1}
test('Valori in euro arrotondati, presenza limitata e base senza gare',()=>{
 assert.equal(quotation({rating:50,games:0}),1000000)
 assert.equal(quotation({rating:1,games:0}),1000)
 assert.equal(quotation({rating:51.25,games:25}),1251000)
 assert.deepEqual(marketTrend({players,matches:{}},'a'),{id:'a',events:[],initial:1000000,value:1000000,delta:0})
})
test('Il grafico ricostruisce rialzi e ribassi senza cambiare partite o punti',()=>{
 const data={players,matches:{game,first:{...game,date:'2030-01-02',outcome:-1},future:{...game,date:'2030-01-04',done:false}}}
 const original=structuredClone(data)
 const row=marketTrend(data,'a')
 assert.equal(row.value,quotation(stats(data,'a')))
 assert.equal(row.delta,50000)
 assert.equal(row.events[1].delta,-30000)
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
