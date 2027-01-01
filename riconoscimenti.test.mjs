import test from 'node:test'
import assert from 'node:assert/strict'
import {decorations,growth,latestResult,released,monthlyWinners} from './riconoscimenti.mjs'
import {stats} from './engine.mjs'

const awards={'mvp-a':'x','keeper-b':'y','attack-a':'x'}
const game={date:'2030-01-02',time:'20:00',a:['x'],b:['y'],done:true,scoring:6,awardRule:'majority-sum',score:[2,0],
 stats:{x:[2,0,0,0],y:[0,0,0,0]},outcome:1,poll:{phase:'applied',awards},
 resultsAt:'2030-01-02T21:15:00Z',spotlight:awards}
const players={x:{base:50},y:{base:50},z:{base:50}}
const data={players,matches:{game}}
const at=t=>Date.parse(t+'Z')
test('Esito personale solo dopo decisione, anche senza bonus o senza sondaggio',()=>{
 assert.equal(released({...game,poll:{phase:'closed',awards}}),false)
 assert.equal(released({...game,resultsAt:null}),false)
 assert.equal(released({...game,poll:{phase:'skipped',awards}}),true)
 assert.equal(released({...game,poll:undefined,surveyEnabled:false}),true)
 assert.equal(latestResult(data,'z'),null)
 assert.equal(latestResult(data,'x'),'game')
 const late={...game,date:'2029-12-01',resultsAt:'2030-01-03T08:01:00Z'}
 assert.equal(latestResult({players,matches:{game,late}},'x'),'late')
})
test('Rating con decimali, addendi della partita e abilità come in scheda',()=>{
 const x=growth(data,'x','game')
 assert.equal(x.rating,51.75)
 assert.equal(x.delta,1.75)
 assert.equal(x.axes.find(a=>a.key==='attack').delta,20)
 assert.equal(growth(data,'y','game').delta,-0.75)
 assert.equal(growth(data,'z','game'),null)
 assert.equal(growth({players:{x:{base:99}},matches:{game}},'x','game').delta,0)
 const future={...game,date:'2030-02-01'}
 assert.deepEqual(growth({players,matches:{game,future}},'x','game'),x)
 const before={...game,date:'2029-12-26'}
 const low={...game,stats:{x:[0,0,0,0],y:[0,0,0,0]},poll:{phase:'skipped',awards:{}},score:[0,0],outcome:0}
 const change=growth({players,matches:{before,low}},'x','low')
 assert.ok(change.axes.find(a=>a.key==='attack').delta<0)
 assert.equal(change.delta,0)
})
test('Le coccarde non assegnano punti e non seguono automaticamente ogni premio',()=>{
 const single={...game,spotlight:{'mvp-a':'x','keeper-b':'x'}}
 const all=decorations({single},at('2030-01-04T10:00'))
 assert.equal(all.get('x').length,2)
 assert.equal(all.get('x').filter(x=>x.featured).length,1)
 assert.equal(all.get('y')[0].featured,false)
 assert.deepEqual(stats({players,matches:{single}},'x'),stats(data,'x'))
 assert.equal(decorations({game:{...game,poll:{phase:'closed',awards}}},at('2030-01-04T10:00')).size,0)
})
test('Scadenza alla partita ufficiale successiva o dopo 168 ore, con orario italiano',()=>{
 assert.equal(decorations({game},at('2030-01-02T21:14')).size,0)
 assert.equal(decorations({game},at('2030-01-09T21:14')).size,2)
 assert.equal(decorations({game},at('2030-01-09T21:15')).size,0)
 const scheduled={official:true,date:'2030-01-07',time:'20:00'}
 assert.equal(decorations({game,scheduled},at('2030-01-07T18:59')).size,2)
 assert.equal(decorations({game,scheduled},at('2030-01-07T19:00')).size,0)
})
test('POTM solo a mese concluso in Italia, resta nello storico dopo il 7',()=>{
 const dec={...game,date:'2029-12-12',resultsAt:'2029-12-12T21:15:00Z'}
 const list={dec,game}
 assert.equal(decorations(list,at('2029-12-31T22:59')).size,0)
 const winners=decorations({dec},at('2029-12-31T23:00'))
 assert.equal(winners.size,1)
 assert.equal(winners.get('x')[0].month,'2029-12')
 assert.equal(decorations({dec},at('2030-01-07T22:59')).size,1)
 assert.equal(decorations({dec},at('2030-01-07T23:00')).size,0)
 assert.deepEqual(monthlyWinners(list,at('2030-02-10T12:00')).map(x=>x.month),['2030-01','2029-12'])
 assert.equal(monthlyWinners({dec,pending:{...dec,poll:{phase:'closed'}}},at('2030-01-02T12:00')).length,0)
 assert.equal(monthlyWinners({dec,open:{date:dec.date,awaitingVotes:true}},at('2030-01-02T12:00')).length,0)
})
test('POTM, spareggio per MVP e gare distinte, nessuna scelta arbitraria',()=>{
 const round=spotlight=>({...game,spotlight,poll:{phase:'applied',awards:spotlight}})
 const winner=(...games)=>monthlyWinners(games,at('2030-02-01T12:00'))[0]?.id
 const shared=round({'mvp-a':'x','mvp-b':'y'})
 assert.equal(winner(shared),undefined)
 assert.equal(winner(round({'mvp-a':'x','keeper-b':'y'})),'x')
 assert.equal(winner(round({'mvp-a':'x','attack-a':'x','mvp-b':'y'}),round({'defence-b':'y'})),'y')
 assert.equal(winner(round({})),undefined)
})
test('La coccarda condivisa appare su entrambi i profili',()=>{
 const shared={'keeper-b':['y','z']}
 const match={...game,b:['y','z'],pointsRule:'shared-31',spotlight:shared,poll:{phase:'applied',awards:shared}}
 const badges=decorations({match},at('2030-01-04T10:00'))
 for(const id of ['y','z'])assert.ok(badges.get(id).some(x=>x.role==='keeper'))
})

test('Ogni premio resta visibile anche quando solo uno è in evidenza',()=>{
 const match={...game,b:['y','z'],spotlight:{'mvp-a':'x'},poll:{phase:'applied',awards:{...awards,'keeper-b':['y','z']}}}
 const result=decorations({match},at('2030-01-03T08:00'))
 assert.deepEqual(result.get('x').map(b=>b.role),['mvp','attack'])
 for(const id of ['y','z'])assert.equal(result.get(id)[0].featured,false)
})
