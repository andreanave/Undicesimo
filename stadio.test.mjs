import test from 'node:test'
import assert from 'node:assert/strict'
import {clock,turn,duration,keepers} from './stadio.mjs'

test('Due rotazioni da sei minuti, senza conteggiare le pause',()=>{
 const tick=clock(),players='abcdefghij'.split('')
 assert.equal(tick('start',100).round,0)
 assert.equal(tick('start',200).ms,100)
 assert.equal(tick('pause',100+turn-1).round,0)
 assert.equal(tick('',600000).ms,turn-1)
 tick('resume',600000)
 for(let i=1;i<10;i++){
  const state=tick('',600001+(i-1)*turn)
  assert.equal(state.round,i)
  assert.equal(keepers(players,i),'Bianchi, '+players[i%5]+'. Neri, '+players[i%5+5]+'.')
 }
 assert.equal(tick('',600001+9*turn).ended,true)
 assert.equal(tick('start',5000000).ms,duration)
})
test('Fine anticipata irreversibile anche con un comando in ritardo',()=>{
 const tick=clock()
 tick('start',500)
 tick('stop',750)
 assert.deepEqual(tick('resume',850),{ms:250,round:0,running:false,ended:true})
})

import {rotation} from './stadio.mjs'
test('La telecronaca esaurisce le varianti e cambia frase fra due giri',()=>{
 const next=rotation()
 const list=Array.from({length:10},(_,i)=>'goal'+i)
 let last
 for(let i=0;i<20;i++){
  const round=list.map(()=>next(list))
  assert.equal(new Set(round).size,10)
  assert.notEqual(round[0],last)
  last=round.at(-1)
 }
 assert.equal(next([]),undefined)
 assert.equal(next(['goal']),'goal')
})

import {matchTime} from './polso-core.mjs'
test('Stesso minuto di gioco e conto alla rovescia sul telefono e sul polso',()=>{
 for(let round=0;round<10;round++){
  const t=matchTime(round*turn)
  assert.equal(t.round,round)
  assert.equal(t.remaining,'06:00')
  assert.equal(t.last,round===9)
  assert.equal(matchTime((round+1)*turn-1).remaining,'00:01')
 }
 assert.equal(matchTime(duration).remaining,'00:00')
})
