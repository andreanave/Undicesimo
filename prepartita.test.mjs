import test from 'node:test'
import assert from 'node:assert/strict'
import {preMatch,inviteState} from './prepartita.mjs'
const ids=[...'abcdefghij']
const game={size:10,official:true,a:ids.slice(0,5),b:ids.slice(5)}
const players=Object.fromEntries([...ids,'k'].map(id=>[id,{}]))
const replies=Object.fromEntries(ids.map(id=>[id,'yes']))
const roster={active:[...'abcdk'],linked:[...'abcdefk'],pending:{g:'2028-01-01',h:'2025-01-01',i:'2028-01-01'},exhausted:['i']}
const final={phase:'waiting',active:4,opens:'2027-01-02T20:00:00Z'}
test('Gli attivi fuori campo e i soli inviti non raggiungono la soglia',()=>{
 const r=preMatch(game,players,replies,roster,final)
 assert.equal(r.ready,false)
 assert.deepEqual(r.missing,[...'efghij'])
 assert.equal(r.vote,'Manca 1 accesso attivo')
})
test('Il voto richiede squadre allineate e conferma del server',()=>{
 const ready={...roster,active:[...'abcde']}
 const calc=(g=game,info={...final,active:5})=>preMatch(g,players,replies,ready,info)
 assert.equal(calc().vote,'Voto dalle 21:00')
 assert.equal(calc().ready,true)
 assert.equal(calc({...game,official:false}).ready,false)
 assert.equal(calc({...game,b:[...'fghia']}).ready,false)
 assert.equal(calc(game,{phase:'error'}).ready,false)
 assert.equal(calc(game,final).ready,false)
 assert.equal(preMatch(game,players,replies,roster,{phase:'open'}).vote,'Voto aperto')
})
test('Stato degli accessi e link scaduti o esauriti',()=>{
 const status=id=>inviteState(id,roster,Date.parse('2027-01-01'))
 assert.deepEqual([...'aefghij'].map(status),['Attivo','Accesso da completare','Accesso da completare','Invito valido','Link scaduto','Tentativi esauriti','Da invitare'])
})
