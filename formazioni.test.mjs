import test from 'node:test'
import assert from 'node:assert/strict'
import {parseAttendance,checkPairRules,balancedOptions,pairEvidence,playerSignals} from './formazioni.mjs'
const players={a:{name:'Àda Rossi',number:1},b:{name:'Bruno Blu',number:2},c:{name:'Carla Corsi',number:3},d:{name:'Dario Dini',number:4}}
test('Importa una lista numerata e le maglie senza duplicati',()=>{
 assert.deepEqual(parseAttendance('1. Ada Rossi\n2) Bruno Blu\n- #3\nDario Dini',players,4),['a','b','c','d'])
 assert.throws(()=>parseAttendance('Ada Rossi\n#1\n#3\n#4',players,4),/ripetuto/i)
 assert.throws(()=>parseAttendance('#1\n#2\nX\n#4',players,4),/riga 3/i)
 assert.throws(()=>parseAttendance('#1\n#2',players,4),/4/)
})
test('Non ignora mai le incompatibilità, neppure con rosa senza storico',()=>{
 const ids=Object.keys(players), def=()=>0
 const rules=[['a','b'],['a','c']]
 const options=balancedOptions({players},ids,{rules,rating:def})
 assert.ok(options.length)
 for(const t of options)assert.doesNotThrow(()=>checkPairRules(t,rules))
 assert.throws(()=>checkPairRules({a:['a','b'],b:['c','d']},rules),/incompatib/i)
 assert.throws(()=>balancedOptions({players},ids,{rules:[...rules,['b','c']],rating:def}),/Nessuna formazione/i)
})
test('La continuità corretta pesa meno con campioni piccoli',()=>{
 const game=(score,a=['a','b'],b=['c','d'])=>({done:true,a,b,score})
 assert.equal(pairEvidence([], 'a','b'),0)
 assert.ok(pairEvidence([game([1,0])], 'a','b')>0)
 assert.ok(pairEvidence(Array.from({length:5},()=>game([1,0])), 'a','b')>pairEvidence([game([1,0])], 'a','b'))
 assert.ok(pairEvidence([game([0,1])],'a','b')<0)
})
test('Gol e assist vengono solo dai referti completi',()=>{
 const complete={done:true,a:['a','b'],b:['c','d'],stats:{a:[2,1],b:[0,0],c:[1,0],d:[0,1]}}
 const incomplete={...complete,stats:{a:[9,9]}}
 assert.deepEqual(playerSignals([complete,incomplete],'a'),playerSignals([complete],'a'))
 assert.ok(playerSignals([complete],'a')>playerSignals([complete],'b'))
})
test('La maglia zero non deve selezionare un giocatore senza numero',()=>{
 assert.throws(()=>parseAttendance('#0;#2;#3;#4',{...players,a:{name:'Ada',number:null}},4),/nessun giocatore/)
})

import {provisionalTeams} from './formazioni.mjs'
test('Nove presenti, otto confermati. Il nuovo entra senza spostare gli altri né salvare',()=>{
 const group=Array.from({length:9},(_,i)=>'z'+i)
 const match={size:10,a:group.slice(0,4),b:group.slice(4,8)}
 const before=structuredClone(match)
 const result=provisionalTeams(match,group,[['z8','z0']],()=>50)
 assert.deepEqual(result,{a:match.a,b:[...match.b,'z8']})
 assert.deepEqual(match,before)
 const replaced=provisionalTeams(match,group.slice(1),[],()=>50)
 assert.deepEqual(replaced,{a:['z1','z2','z3','z8'],b:match.b})
 assert.equal(provisionalTeams(match,group,[['z0','z1'],['z1','z2'],['z2','z0']],()=>50),null)
 const empty=provisionalTeams({a:[],b:[],size:10},group,[],()=>50)
 assert.deepEqual([empty.a.length,empty.b.length],[5,4])
 assert.deepEqual([...empty.a,...empty.b].sort(),group)
})

import {learnedForm,automaticDraft} from './formazioni.mjs'
test('La bozza è privata, stabile anche cambiando ordine e non scrive nel calendario',()=>{
 const game={a:['a','b'],b:['c','d'],date:'2030-01-02',done:true,score:[3,2]}
 const data={players,matches:{game,next:{a:[],b:[]}}}
 const original=structuredClone(data)
 const estimate=learnedForm([game])
 assert.ok(estimate('a')>0&&estimate('c')<0)
 assert.equal(estimate('nuovo'),0)
 const opts={rating:()=>50,rules:[['a','b']]}
 const draft=automaticDraft(data,Object.keys(players),opts)
 assert.deepEqual(draft,automaticDraft(data,Object.keys(players).reverse(),opts))
 assert.doesNotThrow(()=>checkPairRules(draft,opts.rules))
 assert.deepEqual(data,original)
})
