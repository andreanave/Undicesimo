import test from 'node:test'
import assert from 'node:assert/strict'
import {demo,stats,generate,ids} from './engine.mjs'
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
