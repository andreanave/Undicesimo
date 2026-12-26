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

import {lineupModel} from './formazioni.mjs'
test('La prima opzione minimizza il costo tra tutte le 126 divisioni e ignora l’ordine di arrivo',()=>{
 const ids=Array.from('abcdefghij')
 const team={players:Object.fromEntries(ids.map((id,i)=>[id,{role:i%3?'A':'B'}]))}
 const rules={rating:id=>50+ids.indexOf(id)*.25,roles:['A','B']}
 const evaluate=lineupModel(team,ids,rules)
 const costs=[]
 for(let mask=1;mask<1024;mask+=2){
  const a=ids.filter((_,i)=>mask&(1<<i))
  if(a.length!==5)continue
  const b=ids.filter(id=>!a.includes(id))
  costs.push(evaluate({a,b}).cost)
 }
 assert.equal(costs.length,126)
 const best=automaticDraft(team,ids,rules)
 assert.equal(evaluate(best).cost,Math.min(...costs))
 assert.deepEqual(balancedOptions(team,ids.slice().reverse(),rules)[0],best)
})
test('Il solo esito alimenta la forma, un referto errato non produce gol o assist',()=>{
 const g={done:true,scoring:6,score:null,outcome:1,a:['a','b'],b:['c','d'],stats:{a:[3,2],b:[0,0],c:[0,0],d:[0,0]}}
 const check=game=>lineupModel({players,matches:{game}},Object.keys(players),{rating:()=>50})(g)
 const result=check(g)
 assert.equal(result.games,1)
 assert.equal(result.reports,0)
 assert.ok(result.left.form>0)
 for(const score of [[4,0],[3,0]]){
  const report=check({...g,score,stats:{...g.stats,a:[3,score[0]===4?0:4]}})
  assert.equal(report.reports,0)
 }
 assert.equal(check({...g,score:[3,0]}).reports,1)
 assert.equal(check({...g,done:false}).games,0)
})
test('A rating identici si separano i portieri premiati, premi in sospeso esclusi',()=>{
 const g={a:['a','b'],b:['c','d'],done:true,score:[0,0],scoring:6}
 const team=phase=>({players,matches:{g:{...g,poll:{phase,awards:{'keeper-a':'a'}}}}})
 // I due premi appartengono a due gare diverse.
 const data=team('applied')
 data.matches.h={...g,poll:{phase:'applied',awards:{'keeper-a':'b'}}}
 const ids=Object.keys(players),opts={rating:()=>50}
 const best=automaticDraft(data,ids,opts)
 assert.ok(!best.a.includes('b'))
 assert.equal(lineupModel(team('closed'),ids,opts)(g).left.axes[3],0)
 assert.equal(lineupModel(data,ids,opts)(g).left.axes[0],0)
})
test('Limite temporale, ordine cronologico, assenti neutri e nessuna mutazione',()=>{
 const g={a:['a','b'],b:['c','d'],done:true,score:[2,1]}
 const matches=Array.from({length:25},(_,i)=>({...g,date:'2030-01-'+String(i+1).padStart(2,'0')}))
 const settings={rating:()=>50}
 const check=list=>lineupModel({players,matches:list},Object.keys(players),settings)(g)
 assert.deepEqual(check(matches),check(matches.slice(1).reverse()))
 assert.equal(check(matches).games,24)
 assert.equal(check(matches).coverage,4)
 assert.equal(check([{...g,a:['q','r'],b:['z','y']}]).games,0)
})
test('Due sole scelte con storico parziale, esordienti e referti distribuiti',()=>{
 const ids=Array.from('abcdefghij')
 const team={players:Object.fromEntries(ids.map(id=>[id,{}])),matches:{
  last:{done:true,date:'2025-01-01',a:[...'abcd'],b:[...'efgx'],score:[6,6],
   stats:Object.fromEntries([...'abcdefgx'].map((id,i)=>[id,[i%4,0]]))}
 }}
 const settings={rating:()=>50}
 const choices=balancedOptions(team,ids,settings)
 assert.equal(choices.length,2)
 const evaluate=lineupModel(team,ids,settings)
 const best=evaluate(choices[0])
 assert.equal(Math.abs(best.left.known-best.right.known),1)
 assert.equal(Math.abs(best.left.rookies-best.right.rookies),1)
 assert.ok(evaluate(choices[1]).cost<=best.cost+1)
 assert.notDeepEqual(choices[0].a,choices[1].a)
 assert.equal(balancedOptions(team,ids,{...settings,rules:ids.slice(5).map(id=>['a',id])}).length,1)
})
