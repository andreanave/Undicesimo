import test from 'node:test'
import assert from 'node:assert/strict'
import {sampleBallots,simulateAwards} from './fine-gara.mjs'
import {awardBonus} from './match.mjs'
const game={a:[...'abcde'],b:[...'fghij']}

test('la prova produce cinque schede senza autovoti né modifiche alla gara',()=>{
 const copy=structuredClone(game)
 const ballots=sampleBallots(game,'f',{'mvp-a':'a','mvp-b':'g'})
 assert.equal(Object.keys(ballots).length,5)
 for(const [id,choices] of Object.entries(ballots)){
  for(const [key,pid] of Object.entries(choices)){
   assert.notEqual(id,pid)
   assert.ok(game[key.at(-1)].includes(pid))
  }
 }
 const awards=simulateAwards(game,ballots)
 assert.equal(awards['mvp-a'],'a')
 assert.equal(awards['mvp-b'],'g')
 assert.deepEqual(copy,game)
})

test('in parità nessun vincitore e fra più premi vale solo il bonus più alto',()=>{
 const awards=simulateAwards(game,{
  a:{'mvp-b':'f','defence-b':'f','keeper-a':'b'},
  b:{'mvp-b':'f','defence-b':'f','keeper-a':'a'}
 })
 assert.deepEqual(awards,{'mvp-b':'f','defence-b':'f'})
 const match={...game,scoring:6,poll:{phase:'skipped',awards}}
 assert.equal(awardBonus(match,'f'),0)
 match.poll.phase='applied'
 assert.equal(awardBonus(match,'f'),.5)
})

test('per squadra e premio contano solo voti espressi, più del 50% e bonus cumulativi confermati',()=>{
 const ballots={
  a:{'mvp-b':'g','keeper-b':'h','attack-b':'h'},
  b:{'mvp-b':'g','keeper-b':'h','attack-b':'h'},
  c:{'mvp-b':'f','keeper-b':'f','attack-b':'f'},
  d:{'mvp-b':'','keeper-b':'g','attack-b':'h'}
 }
 assert.deepEqual(simulateAwards(game,ballots),{'mvp-b':'g','attack-b':'h'})
 const awards=Object.fromEntries(['mvp','attack','defence','keeper','playmaker'].map(k=>[k+'-a','a']))
 const match={...game,scoring:6,awardRule:'majority-sum',poll:{phase:'closed',awards}}
 assert.equal(awardBonus(match,'a'),0)
 assert.equal(awardBonus(match,'a',true),1.5)
 match.poll.phase='applied'
 assert.equal(awardBonus(match,'a'),1.5)
 assert.equal(awardBonus({...match,awardRule:undefined},'a'),.5)
 match.poll.phase='skipped'
 assert.equal(awardBonus(match,'a'),0)
})

import {remember,receipt,forgetClosed} from './ricevute.mjs'
test('ricevuta facoltativa limitata a dispositivo, account, gruppo, profilo e gara aperta',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const state={uid:'a',club:1,data:{matches:{prima:{},seconda:{}}}}
 const status={key:'prima',player:'p',phase:'open',voted:true}
 const choices={'mvp-a':'x'}
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
   getItem(k){return this[k]??null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}
  }})
  assert.equal(remember(state,status,choices),true)
  assert.deepEqual(receipt(state,status),choices)
  for(const patch of [{voted:false},{key:'seconda'},{phase:'closed'},{player:'q'}])
   assert.equal(receipt(state,{...status,...patch}),null)
  for(const patch of [{uid:'b'},{club:2},{gate:'blocked'}])
   assert.equal(receipt({...state,...patch},status),null)
  state.data.matches.prima.done=true
  forgetClosed(state)
  assert.equal(receipt(state,status),null)
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Storage disabilitato')}})
  assert.equal(remember(state,status,choices),false)
  assert.equal(receipt(state,status),null)
 }finally{
  if(old)Object.defineProperty(globalThis,'localStorage',old)
  else delete globalThis.localStorage
 }
})

import {stats} from './engine.mjs'
import {matchSummary} from './riepilogo.mjs'
test('classifica e riepilogo applicano lo stesso cumulo solo alle nuove partite approvate',()=>{
 const players=Object.fromEntries([...'abcdefghij'].map(name=>[name,{name,base:50}]))
 const final={...game,date:'2026-03-04',done:true,score:null,outcome:1,scoring:6,awardRule:'majority-sum',poll:{phase:'closed',awards:{'mvp-a':'a','attack-a':'a'}}}
 const rating=()=>stats({players,matches:{final}},'a').rating
 assert.equal(rating(),51)
 final.poll.phase='applied'
 assert.equal(rating(),51.75)
 assert.equal(matchSummary(final,players).teams[0][0].points,1.75)
 delete final.awardRule
 assert.equal(rating(),51.5)
})

test('Foto con bonus proposti, cumulati o esclusi, senza modificare il referto',()=>{
 const players=Object.fromEntries([...'abcdefghij'].map(name=>[name,{name,base:50}]))
 const final={...game,done:true,score:null,outcome:1,scoring:6,awardRule:'majority-sum',poll:{phase:'closed',awards:{'mvp-a':'a','attack-a':'a','keeper-b':'f'}}}
 const original=structuredClone(final)
 const proposal=matchSummary(final,players,false,true)
 assert.equal(proposal.proposed,true)
 assert.equal(proposal.teams[0][0].points,1.75)
 assert.equal(proposal.teams[1][0].points,-.75)
 assert.equal(proposal.teams[0][0].bonus,.75)
 assert.deepEqual(proposal.prizes[0].recipients,['a','–'])
 assert.deepEqual(final,original)
 assert.equal(matchSummary(final,players).teams[0][0].points,1)
 final.poll.phase='applied'
 assert.deepEqual(matchSummary(final,players).teams,proposal.teams)
 final.poll.phase='skipped'
 const skipped=matchSummary(final,players,false,true)
 assert.equal(skipped.proposed,false)
 assert.equal(skipped.teams[1][0].points,-1)
 assert.deepEqual(skipped.prizes,proposal.prizes)
})

test('v31 · due vincitori, tetto unico e stessi centesimi in classifica e foto',()=>{
 const players=Object.fromEntries([...'abcdefghij'].map(name=>[name,{name,base:50}]))
 const final={...game,done:true,scoring:6,pointsRule:'shared-31',awardRule:'majority-sum',score:[3,9],outcome:-1,
  stats:{a:[2,1],b:[1,0],f:[3,2],g:[5,3]},poll:{phase:'closed',awards:{'mvp-b':'f','defence-b':['f','h'],'attack-b':'g','mvp-a':['a','b']}}}
 const rating=id=>stats({players,matches:{final}},id).rating
 assert.equal(rating('f'),51)
 const proposed=matchSummary(final,players,false,true)
 assert.equal(proposed.prizes[0].recipients[0],'a / b')
 const totals=Object.fromEntries(proposed.teams.flat().map(p=>[p.name,p.points]))
 assert.equal(totals.f,2.9)
 assert.equal(totals.h,1.15)
 assert.equal(totals.g,2.75)
 assert.equal(totals.a,0)
 final.poll.phase='applied'
 for(const [id,value] of Object.entries(totals))assert.equal(rating(id),50+value)
 assert.equal(awardBonus(final,'f'),.65)
 assert.equal(awardBonus(final,'h'),.15)
 assert.equal(awardBonus(final,'a'),.25)
 assert.equal(awardBonus(final,'b'),.25)
 final.poll.phase='skipped'
 assert.equal(rating('f'),51)
 final.poll.phase='applied'
 delete final.pointsRule
 assert.equal(rating('g'),51.25)
})
