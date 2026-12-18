import test from 'node:test'
import assert from 'node:assert/strict'
import {stats,playerHistory} from './engine.mjs'
import {publishOutcome,contribution} from './match.mjs'
import {matchSummary} from './riepilogo.mjs'
import {playerSignals} from './formazioni.mjs'
import {prepare} from './tools/rettifica.mjs'

const expected={id:'g1',date:'2030-01-02',whites:['a','b'],blacks:['c','d']}
const players=Object.fromEntries(['a','b','c','d'].map(name=>[name,{name,base:50}]))
const game={date:expected.date,a:['b','a'],b:['c','d'],scoring:5,done:true,outcome:1,
 score:[3,1],stats:{a:[2,1,0,0],b:[1,2,0,0],c:[1,0,0,0],d:[0,1,0,0]}}

test('La rettifica sostituisce i punti della singola gara ed esclude gol e assist anche dal bilanciamento',()=>{
 const before=structuredClone(game)
 const {next}=prepare(game,expected)
 assert.deepEqual(game,before)
 const data={players,matches:{g1:next}}
 assert.deepEqual(Object.keys(players).map(id=>stats(data,id).rating),[51,51,49,49])
 assert.deepEqual(Object.keys(players).map(id=>contribution(playerHistory(data,id)[0])),[1,1,-1,-1])
 assert.deepEqual(stats(data,'a').reports,[0,0])
 assert.deepEqual(stats(data,'a').totals,[0,0,0,0])
 assert.equal(stats(data,'a').detailed,0)
 assert.equal(playerSignals([next],'a'),0)
 assert.deepEqual(publishOutcome(next,'a').stats,next.stats)
 const summary=matchSummary(next,players)
 assert.equal(summary.score,null)
 assert.ok(summary.teams.flat().every(p=>p.goals===null&&p.assists===null))
 assert.deepEqual(summary.teams.flat().map(p=>p.points),[1,1,-1,-1])
 data.matches.other={...game,date:'2029-12-26'}
 assert.deepEqual(stats(data,'a').reports,[1,1])
 assert.deepEqual(stats(data,'a').totals,[2,1,0,0])
 assert.equal(stats(data,'a').rating,52)
 assert.equal(stats(data,'c').rating,49)
 assert.equal(playerSignals([next,game],'a'),playerSignals([game],'a'))
})

test('Un esito senza tabellino resta senza conteggi e non si applica due volte',()=>{
 const {next}=prepare({...game,score:null,stats:null},expected)
 assert.equal(next.stats,null)
 assert.equal(next.scoring,6)
 assert.throws(()=>prepare(next,expected),/già presente/)
 assert.deepEqual(stats({players,matches:{g1:next}},'a').reports,[0,0])
})

test('La rettifica si ferma su gara diversa, aperta, incoerente o con esito diverso',()=>{
 for(const change of [{date:'2030-01-01'},{done:false},{scoring:3},{a:['b','c']},{score:[3,2]},
  {score:null,stats:null,outcome:-1},{score:null,stats:null,outcome:0},{outcome:-1},{stats:{}}]){
  assert.throws(()=>prepare({...game,...change},expected))
 }
})
