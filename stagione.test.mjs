import test from 'node:test'
import assert from 'node:assert/strict'
import {pairStats,balanceReport} from './stagione.mjs'
import {playerHistory,skillProfile,stats} from './engine.mjs'
import {matchSummary} from './riepilogo.mjs'
const players=Object.fromEntries([...'abcdef'].map(name=>[name,{name,base:50}]))
const g={scoring:6,a:['a','b'],b:['c','d'],date:'2030-01-01',score:[2,1],done:true,origin:'suggested',
 stats:{a:[2,0],b:[0,2],c:[1,0],d:[0,0]}}
const games=[g,{...g,score:null,outcome:-1},{...g,a:g.b,b:g.a,score:[2,2],origin:'changed'},
 {...g,a:['b','c'],b:['d','a'],score:[0,3],origin:null},{...g,done:false}]
test('Insieme e contro dal punto di vista della scheda, anche senza punteggio',()=>{
 assert.deepEqual(pairStats(games,'a','b'),{together:{games:3,wins:1,draws:1,losses:1},against:{games:1,wins:1,draws:0,losses:0}})
 assert.equal(pairStats(games,'b','a').against.losses,1)
 assert.equal(pairStats(games,'e','a').together.games,0)
})
test('Equilibrio sulle ultime otto, senza dedurre il punteggio o l’origine dei dati mancanti',()=>{
 const r=balanceReport(games)
 assert.deepEqual([r.known,r.missing,r.close,r.mean,r.changed.known,r.suggested.known],[3,1,2,4/3,1,1])
 assert.equal(balanceReport([]).mean,null)
 assert.equal(balanceReport(Array(10).fill(g)).known,8)
})
const poll={phase:'closed',awards:{'attack-a':'a','mvp-a':'a','defence-b':'d','playmaker-a':'b'}}
test('Radar aggiornato da tabellini completi e premi pubblicati, a classifica invariata',()=>{
 const data={matches:[{...g,poll}],players}
 const skills=id=>skillProfile(playerHistory(data,id)).axes.map(v=>v.value)
 assert.deepEqual(skills('a'),[70,50,50,50,50,50])
 assert.equal(skills('b')[5],70)
 assert.equal(stats(data,'a').rating,51)
 data.matches[0].stats={a:[2,0]}
 assert.equal(skills('a')[0],62)
 data.matches[0].poll={phase:'open'}
 assert.equal(skills('a')[0],50)
})
test('Il PNG protegge voti e bonus, mostrando solo i vincitori pubblicati per squadra',()=>{
 for(const phase of ['open','closed','applied','skipped']){
  const summary=matchSummary({...g,poll:{...poll,phase}},players)
  assert.equal(summary.teams[0][0].points,phase==='applied'?1.5:1)
  if(phase==='open')assert.deepEqual(summary.prizes,[])
  else assert.deepEqual(summary.prizes[0].recipients,['a','–'])
 }
 assert.equal(matchSummary({...g,poll},players,true).phase,null)
})
