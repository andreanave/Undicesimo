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

import {goalCue,goalContext,checkLog,minuteLabel} from './polso-core.mjs'
test('Registro del Watch e telecronaca su dati fittizi',()=>{
 const names=['A','B','C','D']
 const log={tag:'x',events:[0,3,4],times:[0,null,65],rev:1}
 assert.deepEqual(checkLog(log,'x',4),[[1,0],[0,1],[1,0],[0,0]])
 for(const bad of [{tag:'y'},{events:[1,-1,3]},{times:[]},{times:[0,null,3601]},{rev:0}])
  assert.throws(()=>checkLog({...log,...bad},'x',4))
 assert.deepEqual([0,59,60,3600,null].map(minuteLabel),['1′','1′','2′','60′','—'])
 assert.match(goalContext(log.events,names),/Pareggio dei Neri/)
 assert.match(goalContext([0,4,0],names),/Sorpasso.*Doppietta/)
 assert.match(goalContext([0,4,6],names),/Rimonta/)
 assert.match(goalContext([0,2,0,0],names),/Tripletta/)
 assert.equal(goalContext([0,3],names),'')
})
test('Una sola battuta per gol, prima il punteggio poi le reti personali',()=>{
 const names=['A','B','C','D']
 for(const [events,key] of [[[0],''],[[4,1,0],'equalizer'],[[0,4,0],'lead'],[[4,0,0],'comeback'],
  [[0,0],'brace'],[[0,0,0],'hat'],[[0,1],'']])assert.equal(goalCue(events,names).key,key)
})

import {baseVoices,extraVoices,voiceId} from './telecronaca.mjs'
test('La raccolta estesa conserva le 28 chiavi e aggiunge dieci varianti per ruolo',()=>{
 const ids=baseVoices.map(voiceId)
 assert.deepEqual(ids.slice(0,10),['goal','assist','keepers','equalizer','lead','comeback','brace','hat','last','end'])
 assert.equal(ids.length,28)
 assert.equal(new Set([...ids,...extraVoices.map(voiceId)]).size,48)
 for(const kind of ['goal','assist']){
  const original=ids.filter(id=>id.startsWith(kind))
  const expanded=original.concat(extraVoices.map(voiceId).filter(id=>id.startsWith(kind)))
  assert.equal(expanded.length,20)
  const next=rotation()
  const first=next(original)
  const round=[first,...expanded.slice(1).map(()=>next(expanded))]
  assert.equal(new Set(round).size,20)
  assert.notEqual(next(expanded),round.at(-1))
 }
})

import {commentary} from './stadio.mjs'
import {slots} from './repertorio.mjs'
test('Rotazione di 22 gol, 15 assist e nove cambi con archivio completo',()=>{
 assert.equal(new Set(slots.map(x=>x.text)).size,140)
 const choose=commentary()
 for(const [kind,count] of [['goal',22],['assist',15],['keepers',9],['crowd',8]]){
  const clips=slots.filter(x=>x.kind===kind).map((x,i)=>({...x,clip:x.id,speaker:i%4}))
  const used=Array.from({length:count},()=>choose(kind,clips))
  assert.equal(new Set(used).size,count)
 }
 const voices=[0,1].map(n=>({clip:n,speaker:n,id:'v'+n}))
 const first=choose('equalizer',voices)
 assert.notEqual(choose('brace',voices),first)
})

import {dialoghi} from './stadio.mjs'
test('Duetto completo solo tra gol e assist consecutivi della stessa squadra',()=>{
 const pair=dialoghi(),files=[{kind:'apertura',id:'apertura-01',clip:'A'},{kind:'risposta',id:'risposta-01',clip:'B'}]
 assert.deepEqual(pair('goal',files.slice(0,1),[0]),[])
 const begin=()=>pair('goal',files,[2,0],10,100)[0].arm()
 begin()
 assert.equal(pair('assist',files,[2,0,3],10,200),'B')
 assert.equal(pair('assist',files,[2,0,3],10,300),undefined)
 for(const seq of [[2,0,11],[2,0,1],[0,3],[2,0,4,3],[4,0,3]]){
  begin()
  assert.equal(pair('assist',files,seq,10,200),undefined)
 }
 begin()
 assert.equal(pair('assist',files,[2,0,3],10,15101),undefined)
 begin()
 pair('reset')
 assert.equal(pair('assist',files,[2,0,3],10,200),undefined)
})
