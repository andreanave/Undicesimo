import test from 'node:test'
import assert from 'node:assert/strict'
import {demo,stats,generate,ids,playerHistory} from './engine.mjs'
test('Stessi presenti, squadre pari e portieri separati',()=>{
 const {data}=demo()
 const players=Object.keys(data.players).slice(0,10)
 for(let i=0;i<10;i++){
  const t=generate(data,players,i)
  assert.deepEqual(ids(t).sort(),players)
  assert.equal(t.a.length,5)
  assert.notEqual(t.a.includes('p1'),t.a.includes('p6'))
 }
 assert.throws(()=>generate(data,players.slice(1)),/pari/)
})
test('Rating iniziale, risultato, azioni, voti e limite',()=>{
 const {data}=demo()
 data.matches={}
 const base=data.players.p0.base
 assert.equal(stats(data,'p0').rating,base)
 data.matches.m={done:true,a:['p0'],b:['p1'],score:[1,0],stats:{p0:[1,1,1,1],p1:[0,0,0,0]}}
 assert.equal(stats(data,'p0').rating,base+3)
 data.matches.m.tally={p0:5}
 assert.equal(stats(data,'p0').rating,base+5)
 assert.equal(stats(data,'p1').rating,data.players.p1.base-3)
 data.players.p0.base=99
 assert.equal(stats(data,'p0').rating,99)
})

import {readFileSync} from 'node:fs'
test('Esempio documentato per il passaggio a un altro linguaggio',()=>{
 const fixture=JSON.parse(readFileSync(new URL('./docs/esempio.json',import.meta.url),'utf8'))
 const {data,responses,expected}=fixture
 const players=Object.keys(data.players).filter(id=>responses[data.active][id]==='yes')
 for(const id of players){
  const r=stats(data,id)
  assert.equal(r.rating,expected.rating[id])
  assert.equal(r.mvp,expected.mvp[id])
 }
 assert.deepEqual(generate(data,players),expected.teams)
})

test('La scheda conta soltanto le gare giocate e legge il risultato dal lato del giocatore',()=>{
 const data={players:{a:{base:80}},matches:{}}
 assert.deepEqual(playerHistory(data,'a'),[])
 const game={done:true,a:['b'],b:['a'],stats:{a:[1,0,0,1]}}
 data.matches={
  first:{...game,date:'2026-01-03',score:[2,1]},
  next:{date:'2026-01-08',a:['a'],b:['c']},
  other:{done:true,a:['b'],b:['c'],date:'2026-01-07'},
  win:{...game,date:'2026-01-06',score:[0,1],tally:{a:1,b:1}},
  draw:{...game,date:'2026-01-04',score:[1,1],tally:{a:0,b:0}}
 }
 const recent=playerHistory(data,'a')
 assert.deepEqual(recent.map(g=>g.key),['win','draw','first'])
 assert.deepEqual(recent.map(g=>g.mvp),[true,false,false])
 assert.equal(recent[0].blue,false)
 assert.equal(recent[0].result,1)
 const r=stats(data,'a')
 assert.deepEqual([r.games,r.wins,r.draws,r.losses,r.mvp],[3,1,1,1,1])
 assert.deepEqual(r.totals,[3,0,0,3])
})
