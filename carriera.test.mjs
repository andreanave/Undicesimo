import test from 'node:test'
import assert from 'node:assert/strict'
import {archive,progress,recap,periods,highlights} from './carriera.mjs'

const now=Date.parse('2026-01-12T12:00Z')
const players=Object.fromEntries([... 'abcdef'].map(k=>[k,{base:50}]))
const game=(date,goals=0)=>({date,a:['a','b','c'],b:['d','e','f'],scoring:6,done:true,
 surveyEnabled:false,resultsAt:date+'T22:00Z',score:[goals,0],stats:{a:[goals,4]}})
test('Selezione settimanale con parità al quinto posto, confine di Roma e risultati sospesi',()=>{
 const matches={g:game('2026-01-07',5)}
 assert.equal(archive({players,matches},Date.parse('2026-01-11T22:59Z')).teams.length,0)
 const book=archive({players,matches},Date.parse('2026-01-11T23:00Z'))
 assert.equal(book.teams[0].team.length,6)
 matches.p={...game('2026-01-08'),surveyEnabled:true,poll:{phase:'closed'}}
 const partial=archive({players,matches},now)
 assert.equal(partial.teams.length,0)
 assert.equal(partial.players.get('a').length,1)
})
test('Riepiloghi, record, intese e crediti lasciano intatti i dati',()=>{
 const data={players,matches:{one:game('2025-08-20',1),two:game('2025-09-10',5),three:game('2025-09-17',2)}}
 const copy=structuredClone(data)
 const book=archive(data,now),rows=book.players.get('a')
 assert.deepEqual(periods(rows),['s2025','s2024','2025-09','2025-08'])
 assert.equal(highlights(rows).record.key,'two')
 assert.equal(highlights(rows).flash.key,'two')
 const r=recap(book,players,'a','s2025')
 assert.equal(r.stats.games,2)
 assert.deepEqual(r.leaders[0],{count:2,ids:['b','c']})
 assert.equal(recap(book,players,'d','2025-09').leaders[1].count,2)
 assert.equal(r.value-r.delta,recap(book,players,'a','2025-08').value)
 assert.equal(progress(book,'a',{},2).credits,55)
 assert.equal(progress(book,'a').trophies.filter(t=>t.earned).length,3)
 assert.deepEqual(data,copy)
})
test('Una presenza senza conteggio gol interrompe la serie, un assente deve aver detto no',()=>{
 const matches={},responses={}
 for(let i=1;i<=10;i++){
  matches[i]=game('2025-12-'+String(i).padStart(2,'0'))
  matches[i].b.pop()
  responses[i]={f:'no'}
 }
 const has=(id,index)=>progress(archive({players,matches},now),id,responses).trophies[index].earned
 assert.ok(has('a',4)&&has('f',5))
 matches[6].stats=null
 delete responses[4]
 delete responses[8]
 assert.ok(!has('a',4)&&!has('f',5))
 assert.equal(highlights(archive({players,matches},now).players.get('f')).record,undefined)
})

import {duelResult} from './carriera.mjs'
test('Duelli dal referto, assenze, parità, premi simultanei e rettifiche',()=>{
 const g={...game('2025-11-05',2),stats:{a:[2,0],d:[1,0]}}
 const result=type=>duelResult(g,'a','d',type)
 assert.equal(result('gol'),'Vittoria · 2 – 1')
 assert.equal(result('assist'),'Pareggio · 0 – 0')
 g.stats.d=[3,null]
 assert.equal(result('gol'),'Sconfitta · 2 – 3')
 assert.equal(result('assist'),'Dati mancanti')
 assert.equal(result('mvp'),'Premio non assegnato')
 g.surveyEnabled=true
 g.poll={phase:'closed',awards:{'mvp-a':['a','b'],'mvp-b':'d','attack-b':'d'}}
 assert.equal(result('mvp'),'Premi da confermare')
 g.poll.phase='applied'
 assert.equal(result('mvp'),'Pareggio')
 assert.equal(result('attack'),'Sconfitta')
 assert.equal(result('defence'),'Nessuno dei due')
 g.b=[]
 assert.equal(result('gol'),'Annullato · assenza')
})
