import test from 'node:test'
import assert from 'node:assert/strict'
import {careerRecord,teamOptions,attendanceLabel,exchange,checkTeams,nextFixture,demo,stats,generate,ids,playerHistory,skillProfile,experience} from './engine.mjs'
test('Stessi presenti, squadre pari e nessun portiere fisso',()=>{
 const {data}=demo()
 const players=Object.keys(data.players).slice(0,10)
 assert.ok(players.every(id=>stats(data,id).rating===50))
 for(let i=0;i<10;i++){
  const t=generate(data,players,i)
  assert.deepEqual(ids(t).sort(),players)
  assert.equal(t.a.length,5)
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
  assert.deepEqual(skillProfile(playerHistory(data,id)).axes.map(a=>a.value),expected.skills[id])
  assert.deepEqual(playerHistory(data,id)[0].fun,expected.fun[id])
 }
 assert.deepEqual(generate(data,players),expected.teams)
})

test('La scheda conta soltanto le gare giocate e legge il risultato dal lato del giocatore',()=>{
 const data={players:{a:{base:80}},matches:{}}
 assert.deepEqual(playerHistory(data,'a'),[])
 const game={done:true,a:['b'],b:['a'],stats:{a:[1,0,0,1]}}
 data.matches={
  first:{...game,date:'2026-01-03',score:[2,1]},
  next:{date:'2026-01-08',a:['a'],b:['c']},
  other:{done:true,a:['b'],b:['c'],date:'2026-01-07'},
  win:{...game,date:'2026-01-06',score:[0,1],tally:{a:1,b:1}},
  draw:{...game,date:'2026-01-04',score:[1,1],tally:{a:0,b:0}}
 }
 const recent=playerHistory(data,'a')
 assert.deepEqual(recent.map(g=>g.key),['win','draw','first'])
 assert.deepEqual(recent.map(g=>g.mvp),[true,false,false])
 assert.equal(recent[0].white,false)
 assert.equal(recent[0].result,1)
 const r=stats(data,'a')
 assert.deepEqual([r.games,r.wins,r.draws,r.losses,r.mvp],[3,1,1,1,1])
 assert.deepEqual(r.totals,[3,0,0,3])
})

test('Rosa senza storico inventato, numeri distinti e due cinquine ufficiali stabili',()=>{
 const {data,responses,me}=demo()
 const players=Object.values(data.players)
 assert.equal(players.length,19)
 assert.equal(new Set(players.map(p=>p.name)).size,19)
 assert.equal(new Set(players.map(p=>p.number)).size,19)
 assert.ok(players.every(p=>Number.isInteger(p.number)&&p.number>=1&&p.number<=99))
 assert.equal(me,null)
 assert.equal(Object.keys(data.matches).length,1)
 const match=data.matches[data.active]
 assert.ok(match.official)
 assert.deepEqual([match.date,match.time],['2026-12-16','20:00'])
 assert.deepEqual([match.a.length,match.b.length],[5,5])
 assert.equal(new Set(ids(match)).size,10)
 assert.deepEqual(Object.keys(responses[data.active]).sort(),ids(match).sort())
 assert.ok(ids(match).every(id=>responses[data.active][id]==='yes'&&stats(data,id).games===0))
 assert.deepEqual(demo().data,data)
})

import {migrateLocal,keeperShifts,readNotes,recordedScore,submitBallot,discrepancies,finalize,contribution} from './match.mjs'
test('La migrazione è unica e conserva presenze, profili e partite',()=>{
 const old=demo()
 delete old.ratingVersion
 const original=structuredClone(old)
 Object.assign(old.data.players.p0,{role:'Portiere',base:75})
 assert.deepEqual(migrateLocal(old),{...original,ratingVersion:2})
 old.data.players.p0.base=61
 assert.equal(migrateLocal(old).data.players.p0.base,61)
})
test('Tutti passano in porta una volta ogni ciclo',()=>{
 const {data}=demo(),match=data.matches[data.active],shifts=keeperShifts(match)
 assert.deepEqual(shifts.map(t=>t.white),match.a)
 assert.deepEqual(shifts.map(t=>t.black),match.b)
 assert.deepEqual(shifts.map(t=>[t.from,t.to]),[[0,6],[6,12],[12,18],[18,24],[24,30]])
})
const match={a:['a','b'],b:['c','d'],scoring:2,done:true,stats:{a:[1,0,0,0],b:[0,1,0,0],c:[0,0,0,0],d:[0,0,0,0]},score:[1,0]}
test('Dettatura per nome o maglia, assist facoltativo, rifiuto di ambiguità e azioni impossibili',()=>{
 const players={a:{name:'Léo',number:9},b:{name:'Toni',number:8},c:{name:'Sam A.',number:7},d:{name:'Sam B.',number:6},e:{name:'Lia'}}
 const parse=text=>readNotes(text,match,players)
 assert.deepEqual(parse('• Gol di Leo, su assist di Toni.\nGoal numero 7; Gol Sam B.'),[
  {scorer:'a',assist:'b'},{scorer:'c',assist:null},{scorer:'d',assist:null}
 ])
 for(const text of ['Gol Lia','Gol Sam','Gol 7 assist Leo','Gol Leo assist 9','Gol',''])assert.throws(()=>parse(text))
 players.d.name='Toni'
 assert.throws(()=>parse('Gol Leo\nGol Toni'),/Riga 2/)
 assert.deepEqual(recordedScore(match,match.stats),[1,0])
 for(const row of [[0,0],[1,1],[-1,0],[.5,0],[100,0]])assert.throws(()=>recordedScore(match,{...match.stats,a:row}))
})
test('Una scheda per partecipante, nessun autovoto, riconciliazione prima del risultato finale',()=>{
 const box=submitBallot(match,null,'a',{goals:1,mvp:'d',teamwork:'d',defence:'b'})
 const more=submitBallot(match,box,'c',{goals:2,defence:'b'})
 assert.deepEqual(discrepancies(match,more),['c'])
 assert.deepEqual(more.claims,{a:1,c:2})
 assert.deepEqual(more.counts,{defence:{b:2},teamwork:{d:1},mvp:{d:1}})
 for(const [id,f] of [['a',{}],['e',{}],['b',{mvp:'b'}],['b',{teamwork:'e'}],['b',{goals:-1}]]){
  assert.throws(()=>submitBallot(match,more,id,{goals:0,...f}))
 }
 assert.throws(()=>finalize(match,more,{}))
 assert.deepEqual(finalize(match,more,{c:'report'}).score,[1,0])
 const closed={...match,...finalize(match,more,{c:'claim'})}
 assert.deepEqual(closed.score,[1,2])
 assert.deepEqual(match.score,[1,0])
 assert.throws(()=>submitBallot(closed,more,'b',{goals:0}))
 assert.throws(()=>finalize(closed,more,{}))
 const data={matches:{closed},players:{d:{base:50}}}
 assert.equal(stats(data,'d').mvp,1)
 assert.equal(stats(data,'d').marks,1)
 assert.equal(stats(data,'d').rating,52)
})
test('Una correzione che lascia un assist senza gol richiede una decisione',()=>{
 const box=submitBallot(match,null,'a',{goals:0})
 assert.throws(()=>finalize(match,box,{a:'claim'}),/assist/)
 assert.deepEqual(finalize(match,box,{a:'claim',clearAssists:true}).score,[0,0])
})
test('Pesi moderati e indipendenti, niente malus per i dati mancanti',()=>{
 const game={result:0,scoring:2,marks:0,votes:0,row:[0,0,0,0]}
 assert.equal(contribution(game),0)
 assert.equal(contribution({...game,row:[1,4,0,0]}),.5)
 assert.equal(contribution({...game,row:[8,0,0,0]}),1.5)
 assert.equal(contribution({...game,votes:8,marks:7}),3)
 assert.equal(contribution({...game,result:-1}),-1)
 assert.deepEqual(finalize(match,null,{}).tally,{a:0,b:0,c:0,d:0})
})

import {awardsFor,teamWinner,categories,funCategories,withSubstitute,awardPoints} from './match.mjs'
import {avatar,hasAvatar,faceFor,faceOptions,markKeys,cutGroups} from './art.js'

const paired={...match,scoring:3}
test('Ogni partecipante può scegliere entrambi i colori per tutte le voci',()=>{
 const choices={goals:1}
 for(const key of Object.keys(categories)){
  choices[key+'-a']='b'
  choices[key+'-b']='d'
 }
 const box=submitBallot(paired,null,'a',choices)
 assert.equal(Object.keys(box.counts).length,7)
 const game={...paired,...finalize(paired,box,{})}
 assert.deepEqual(awardsFor(game,'b'),Object.keys(categories))
 assert.deepEqual(awardsFor(game,'d'),Object.keys(categories))
 assert.deepEqual(awardsFor(game,'a'),[])
 const data={matches:{game},players:{b:{base:50},d:{base:50}}}
 assert.equal(stats(data,'d').badges,7)
 assert.equal(contribution(playerHistory(data,'b')[0]),5)
 assert.equal(contribution(playerHistory(data,'d')[0]),3)
})
test('Il primo per colore riceve il bonus una sola volta e i voti minoritari non danno punti',()=>{
 const ids=['a','b','c','d','e','f']
 const game={...paired,a:ids.slice(0,3),b:ids.slice(3),stats:Object.fromEntries(ids.map(id=>[id,[0,0,0,0]]))}
 let box
 for(const [id,white,black] of [['a','b','d'],['b','a','d'],['c','a','e'],['d','a','e'],['e','b','']]){
  box=submitBallot(game,box,id,{goals:0,'mvp-a':white,'mvp-b':black})
 }
 const closed={...game,...finalize(game,box,{})}
 assert.deepEqual(closed.tally,{a:3,b:2,c:0,d:2,e:2,f:0})
 const data={matches:{closed},players:Object.fromEntries(ids.map(id=>[id,{base:50}]))}
 assert.deepEqual(ids.map(id=>stats(data,id).rating),[51,50,50,50,50,50])
 assert.deepEqual(ids.map(id=>stats(data,id).mvp),[1,0,0,0,0,0])
 assert.equal(teamWinner(game.a,{a:3,b:2,c:2}),'a')
 assert.equal(teamWinner(game.b,{}),null)
 assert.equal(teamWinner(game.b,{d:1,e:1}),null)
})
test('Voto per colore, autovoto e campi imprevisti vengono controllati prima del salvataggio',()=>{
 const box=submitBallot(paired,null,'a',{goals:1,'mvp-a':'','defence-b':'d'})
 for(const choice of [{'mvp-a':'d'},{'mvp-b':'c'},{'keeper-b':'z'},{'keeper-c':'b'},{mvp:'b'},{'extra-a':'b'},{'running-b-x':'d'}]){
  assert.throws(()=>submitBallot(paired,box,'c',{goals:0,...choice}))
 }
 assert.throws(()=>submitBallot(paired,box,'a',{goals:1}))
 assert.deepEqual(box,{claims:{a:1},counts:{defence:{d:1}}})
})
test('Nessuna coccarda prima della pubblicazione, esito uguale per tutti in squadra',()=>{
 const data={matches:{paired},players:Object.fromEntries(ids(paired).map(id=>[id,{base:50}]))}
 assert.deepEqual(ids(paired).map(id=>stats(data,id).badges),[0,0,0,0])
 assert.deepEqual(ids(paired).map(id=>contribution(playerHistory(data,id)[0])),[1.5,1,-1,-1])
 const closed={...paired,...finalize(paired,null,{})}
 assert.deepEqual(ids(closed).map(id=>awardsFor(closed,id)),[[],[],[],[]])
})
test('Avatar compatibili, valori sconosciuti ignorati, anteprima e figurina personalizzabili',()=>{
 const p={look:1}
 const original=faceFor(p)
 assert.deepEqual(faceFor({...p,face:{hair:999,skin:-1,cut:'abc',beard:1.5}}),original)
 for(const [key,[,opts]] of Object.entries(faceOptions)){
  const face={...original,[key]:(original[key]+1)%opts.length}
  for(const portrait of [true,false]){
   assert.notEqual(avatar({...p,face:original},portrait),avatar({...p,face},portrait))
  }
 }
})

test('Il radar parte neutro e distingue scatto, resistenza, premi generali e gol',()=>{
 const game={scoring:3,published:true,awards:['sprint','teamwork','mvp'],row:[5,0,0,0]}
 const values=history=>skillProfile(history).axes.map(a=>a.value)
 assert.deepEqual(values([]),[50,50,50,50,50,50])
 assert.deepEqual(values([game]),[62,62,50,50,50,50])
 assert.deepEqual(values([{...game,published:false},{...game,scoring:2}]),values([]))
 const previous={...game,awards:['running','keeper','playmaker'],row:[1,0,0,0]}
 assert.deepEqual(values([game,previous]),[65,62,60,60,50,60])
 const full=skillProfile([...Array(8).fill(game),previous])
 assert.equal(full.games,8)
 assert.deepEqual(full.axes.map(a=>a.value),[99,99,50,50,50,50])
})
test('Il voto di scatto cambia la velocità solo per chi vince la coccarda',()=>{
 const box=submitBallot(paired,null,'a',{goals:1,'sprint-b':'c','sprint-a':'b'})
 const more=submitBallot(paired,box,'c',{goals:0,'sprint-b':'d','sprint-a':'a'})
 const closed={...paired,...finalize(paired,more,{})}
 const data={matches:{closed}}
 for(const id of ids(paired))assert.equal(skillProfile(playerHistory(data,id)).axes[1].value,50)
})

test('Le lentiggini salvate restano attive e ogni opzione è disegnata in entrambe le taglie',()=>{
 const old={look:1,face:{freckles:1,glasses:2,cut:7}}
 assert.deepEqual(markKeys.filter(k=>faceFor(old)[k]),['freckles'])
 assert.equal(faceFor(old).cut,7)
 assert.equal(faceFor(old).glasses,2)
 const all=Object.fromEntries(markKeys.map(key=>[key,1]))
 for(const portrait of [false,true]){
  for(const [key,[,options]] of Object.entries(faceOptions)){
   const drawings=options.map((_,index)=>avatar({look:1,face:{[key]:index}},portrait))
   assert.equal(new Set(drawings).size,options.length,key)
  }
  for(const key of markKeys){
   assert.notEqual(avatar({face:all},portrait),avatar({face:{...all,[key]:0}},portrait))
  }
 }
})

test('Un subentro conserva squadra, ordine e turno in porta e aggiorna le due risposte',()=>{
 const state=demo(),before=structuredClone(state)
 const mid=state.data.active,game=state.data.matches[mid],out=game.b[2]
 const reserve=Object.keys(state.data.players).filter(id=>!ids(game).includes(id))
 const next=withSubstitute(state,mid,out,reserve[0])
 const expected=structuredClone(game)
 expected.b[2]=reserve[0]
 assert.deepEqual(next.data.matches[mid],expected)
 assert.equal(keeperShifts(next.data.matches[mid])[2].black,reserve[0])
 assert.deepEqual(next.responses[mid],{...state.responses[mid],[out]:'no',[reserve[0]]:'yes'})
 for(const [from,to] of [[out,out],[out,game.a[0]],[out,'unknown'],[reserve[0],reserve[1]]]){
  assert.throws(()=>withSubstitute(state,mid,from,to))
 }
 assert.deepEqual(state,before)
 state.data.active='altro'
 assert.throws(()=>withSubstitute(state,mid,out,reserve[0]))
 state.data.active=mid
 game.done=true
 assert.throws(()=>withSubstitute(state,mid,out,reserve[0]))
})

test('Gli XP dipendono solo dalle presenze concluse e i titoli cambiano alle soglie previste',()=>{
 for(const [games,title,remaining] of [[0,'Esordiente',5],[4,'Esordiente',1],[5,'Titolare',10],[15,'Veterano',15],[30,'Bandiera',20],[50,'Leggenda del campo',0],[90,'Leggenda del campo',0]]){
  const level=experience(games)
  assert.deepEqual([level.xp,level.title,level.remaining],[games*10,title,remaining])
  assert.equal(level.percent,games>=50?100:games===4?80:0)
 }
})

test('Premi facoltativi per colore, separati da coccarde, radar, rating e squadre',()=>{
 const choices={goals:1,'running-a':'b'}
 const regular=submitBallot(paired,null,'a',choices)
 const baseline=finalize(paired,regular,{})
 for(const key of Object.keys(funCategories)){
  assert.equal(awardPoints(key),0)
  assert.ok(!Object.hasOwn(baseline.judgments,key))
  assert.throws(()=>submitBallot(paired,null,'a',{goals:1,[key+'-a']:'a'}))
  choices[key+'-a']='b'
  choices[key+'-b']='d'
 }
 const first=submitBallot(paired,null,'a',choices)
 const box=submitBallot(paired,first,'b',{goals:0,'orbit-b':'c'})
 const dataFor=final=>({matches:{g:{...paired,...final}},players:Object.fromEntries(ids(paired).map(id=>[id,{base:50}]))})
 const before=dataFor(baseline),after=dataFor(finalize(paired,box,{}))
 assert.deepEqual(awardsFor(paired,'b',funCategories),[])
 assert.deepEqual(playerHistory(after,'b')[0].fun,Object.keys(funCategories))
 assert.deepEqual(playerHistory(after,'d')[0].fun,['oscar','pizza'])
 for(const id of ids(paired)){
  assert.deepEqual(stats(after,id),stats(before,id))
  assert.deepEqual(skillProfile(playerHistory(after,id)),skillProfile(playerHistory(before,id)))
 }
 assert.deepEqual(generate(after,ids(paired)),generate(before,ids(paired)))
})

test('Figurine e miniature mostrano il punto interrogativo fino al salvataggio',()=>{
 const players=Object.values(demo().data.players)
 for(const p of [...players,{look:7,face:{}},{face:{cut:99,other:1}},{face:null}]){
  assert.equal(hasAvatar(p),false)
  const preview={...p,face:faceFor(p)}
  assert.equal(hasAvatar(preview),true)
  for(const portrait of [true,false]){
   assert.match(avatar(p,portrait),/aria-label="Avatar da creare"/)
   assert.doesNotMatch(avatar(preview,portrait),/incognito/)
  }
  assert.equal(hasAvatar(p),false)
 }
})

test('Il primo avvio azzera solo i vecchi avatar e lascia intatte le nuove personalizzazioni',()=>{
 const saved=demo()
 delete saved.avatarVersion
 saved.me='p0'
 Object.assign(saved.data.players.p0,{nickname:'Leo',bio:'Bomber',base:57})
 saved.votes={esempio:{claims:{p0:1},counts:{}}}
 const expected=structuredClone(saved)
 expected.avatarVersion=1
 saved.data.players.p0.face={freckles:1}
 saved.data.players.p1.face={hat:3}
 assert.deepEqual(migrateLocal(saved),expected)
 saved.data.players.p1.face={hat:0}
 const personalized=structuredClone(saved)
 assert.deepEqual(migrateLocal(saved),personalized)
 assert.equal(hasAvatar(saved.data.players.p1),true)
 const blank={data:{},ratingVersion:2}
 assert.deepEqual(migrateLocal(blank),{data:{},ratingVersion:2,avatarVersion:1})
})

test('Le nuove parti del viso e della divisa mantengono gli indici precedenti',()=>{
 const p={look:0,face:{glasses:5,hat:6,mood:4,cut:9,hair:6,beard:5,freckles:1}}
 const f=faceFor(p)
 for(const [key,value] of Object.entries(p.face))assert.equal(f[key],value)
 for(const key of ['shape','nose','brow','eyes','iris','neck','pattern','shirt'])assert.equal(f[key],0)
 assert.equal(markKeys.length,24)
 assert.equal(faceOptions.cut[1].length,60)
 assert.equal(faceOptions.hair[1].length,22)
})

test('Galleria dei capelli completa e senza doppioni, vecchi indici invariati',()=>{
 const names=faceOptions.cut[1]
 assert.deepEqual(names.slice(0,16),['Ciuffo','Riga centrale','Ricci','Corto','A punta','Raccolti','Sfumato','Rasato','Cresta','Frangia','Afro','Lunghi','Ribelli','Doppio bun','Trecce','Pompadour'])
 assert.deepEqual(Object.keys(cutGroups),['Corti','Medi','Lunghi'])
 assert.deepEqual(Object.values(cutGroups).flat().sort((a,b)=>a-b),names.map((_,i)=>i))
 for(const cut of Object.values(cutGroups).flat()){
  const p={face:{cut,glasses:3,freckles:1,hat:2}}
  assert.equal(faceFor(p).cut,cut)
  assert.doesNotMatch(avatar(p,true),/undefined|NaN|incognito/)
 }
})

import {publishReport,publishOutcome,resultLabel,reportDraft,usesBallot} from './match.mjs'
const simple={date:'2026-03-04',a:['a','b'],b:['c','d']}
test('Storico versione 4. Solo esito, gol con tetto e assist da un quarto di punto',()=>{
 const rows=reportDraft(simple,['b:3:4,a:5:1','c:4:0,d:1:0'])
 const game={...simple,...publishReport(simple,rows),scoring:4}
 assert.deepEqual(game.score,[8,5])
 assert.equal(usesBallot(game),false)
 assert.ok(!('eligible' in game)&&!('tally' in game))
 assert.throws(()=>submitBallot(game,{},'a',{}))
 const data={players:Object.fromEntries(ids(game).map(id=>[id,{base:50}])),matches:{one:game}}
 assert.deepEqual(ids(game).map(id=>contribution(playerHistory(data,id)[0])),[2.75,3.5,.5,-.5])
 assert.deepEqual(ids(game).map(id=>stats(data,id).rating),[53,54,51,50])
 assert.equal(stats(data,'c').losses,1)
 assert.equal(stats(data,'a').wins,1)
 assert.equal(stats(data,'a').mvp,0)
 assert.equal(generate(data,ids(game)).a.length,2)
 assert.throws(()=>reportDraft(game,['a:1:0,b:0:0','c:0:0,d:0:0']))
 Object.assign(game,publishReport(game,{a:[1,0],b:[0,1],c:[0,0],d:[1,0]}),{scoring:4})
 assert.deepEqual(game.score,[1,1])
 assert.equal(stats(data,'a').games,1)
 assert.equal(stats(data,'a').totals[0],1)
 assert.equal(contribution(playerHistory(data,'b')[0]),.25)
})
test('Il referto diretto rifiuta gruppi scambiati, righe estranee, assist impossibili e gare con voti',()=>{
 for(const a of ['a:1:0,a:2:0','x:1:0,b:2:0','a:1:0','c:1:0,b:2:0','a:0:-1,b:0:0','a:1:1,b:0:0','a:100:0,b:0:0'])
  assert.throws(()=>reportDraft(simple,[a,'c:0:0,d:0:0']))
 assert.throws(()=>publishReport(paired,paired.stats))
 assert.throws(()=>publishReport(simple,{a:[1,0]}))
 assert.equal(contribution({result:-1,scoring:4,row:[0,0,9,9],votes:8,awards:['mvp']}),-1)
})

import {matchSummary} from './riepilogo.mjs'
test('La bozza usa i punti della gara senza salvare, riordinare la rosa o esportare il profilo',()=>{
 const players=Object.fromEntries(ids(simple).map(id=>[id,{name:id,bio:'Dettaglio riservato',base:77}]))
 const game={...simple,...publishReport(simple,{a:[0,1],b:[2,0],c:[1,0],d:[0,0]})}
 const before=structuredClone(game)
 const summary=matchSummary(game,players,true)
 assert.equal(summary.draft,true)
 assert.equal(summary.outcome,1)
 assert.equal(summary.assists,1)
 assert.deepEqual(summary.score,[2,1])
 assert.deepEqual(summary.teams[0],[{name:'b',goals:2,assists:0,points:1},{name:'a',goals:0,assists:1,points:1}])
 assert.deepEqual(game,before)
 assert.equal(matchSummary(game,players).draft,false)
 assert.throws(()=>matchSummary(simple,players))
 assert.throws(()=>matchSummary(paired,players))
})
test('Il riepilogo gestisce pareggi e vittorie dei Neri senza invertire le colonne',()=>{
 const players=Object.fromEntries(ids(simple).map(id=>[id,{name:id}]))
 for(const goals of [0,4]){
  const game={...simple,...publishReport(simple,{a:[0,0],b:[0,0],c:[goals,0],d:[0,0]})}
  const summary=matchSummary(game,players)
  assert.equal(summary.outcome,goals?-1:0)
  assert.deepEqual(summary.score,[0,goals])
  assert.equal(summary.teams[1][0].points,goals?1:0)
 }
})

import {readRoster,rosterLink,counts,teamCode,returnCode,readCounts} from './polso-core.mjs'
const rosterTest=Object.fromEntries(ids(simple).map((id,i)=>[id,{name:['Èli','Sam','Al','Jo'][i],base:50}]))
test('Solo chi vince riceve un punto. I referti senza conteggi non inventano gol o risultati',()=>{
 const game={...simple,...publishOutcome({...simple,scoring:5},'a')}
 const data={players:rosterTest,matches:{one:game}}
 assert.equal(resultLabel(game),'Vittoria Bianchi')
 assert.equal(game.score,null)
 assert.equal(game.stats,null)
 assert.equal(stats(data,'a').detailed,0)
 assert.deepEqual(ids(game).map(id=>stats(data,id).rating),[51,51,50,50])
 assert.equal(matchSummary(game,data.players).teams[0][0].goals,null)
 assert.equal(matchSummary(game,data.players).teams[1][0].points,0)
 assert.equal(generate(data,ids(game)).b.length,2)
 Object.assign(game,publishOutcome(game,'b'))
 assert.equal(resultLabel(game),'Vittoria Neri')
 assert.deepEqual(ids(game).map(id=>stats(data,id).rating),[50,50,51,51])
 Object.assign(game,publishOutcome(game,'draw'))
 assert.deepEqual(ids(game).map(id=>stats(data,id).rating),[50,50,50,50])
 assert.throws(()=>publishOutcome(game,''))
 assert.throws(()=>publishOutcome(paired,'a'))
})
test('Il punto vinto resta, senza bonus individuali, penalità o crescita oltre 99',()=>{
 const game={...simple,...publishReport({...simple,scoring:5},{a:[5,0],b:[0,4],c:[4,0],d:[0,1]})}
 const data={players:rosterTest,matches:{one:game}}
 assert.deepEqual(ids(game).map(id=>stats(data,id).rating),[51,51,50,50])
 for(let i=0;i<60;i++)data.matches[i]={...game,...publishOutcome(game,'b')}
 assert.deepEqual(ids(game).map(id=>stats(data,id).rating),[51,51,99,99])
 assert.equal(stats(data,'b').totals[1],4)
})
test('Segnapunti. Link dei nomi, azioni, annullamento, importazione associata alla gara',()=>{
 const {tag,names}=readRoster(rosterLink('gara',simple,rosterTest))
 assert.deepEqual(names,['Èli','Sam','Al','Jo'])
 assert.equal(tag,teamCode('gara',simple))
 const events=[0,3,4,0]
 events.pop()
 const code=returnCode(tag,counts(4,events))
 const rows=readCounts('gara',simple,code)
 assert.deepEqual(rows,{a:[1,0,0,0],b:[0,1,0,0],c:[1,0,0,0],d:[0,0,0,0]})
 assert.deepEqual(publishReport(simple,rows).score,[1,1])
 assert.throws(()=>readCounts('altra',simple,code))
 assert.throws(()=>readCounts('gara',{...simple,a:['b','a']},code))
 assert.throws(()=>readCounts('gara',simple,tag+'/AA'))
 assert.throws(()=>counts(4,[8]))
 assert.throws(()=>readRoster('prova.broken'))
 assert.throws(()=>counts(4,Array(100).fill(0)))
})
test('Comandi Rapidi registra assist su una riga indipendente dal gol',()=>{
 assert.deepEqual(readNotes('Gol Èli\nAssist Sam',simple,rosterTest),[{scorer:'a',assist:null},{scorer:null,assist:'b'}])
})

test('Settimana successiva a cavallo di anno, salta i giorni già passati e non copia il referto',()=>{
 const previous={date:'2026-12-30',place:'Campo',time:'19:30',size:8,a:['a'],b:['b'],official:true,done:true,score:[2,1]}
 assert.deepEqual(nextFixture(previous,'2026-12-30'),{
  date:'2027-01-06',time:'19:30',place:'Campo',size:8,a:[],b:[]
 })
 assert.equal(nextFixture(previous,'2027-01-17').date,'2027-01-20')
 assert.equal(nextFixture({...previous,date:'2027-03-26'},'2027-03-27').date,'2027-04-02')
})
test('Posti liberi, pieno e presenze in eccesso',()=>{
 assert.equal(attendanceLabel(8,10),'Mancano 2 giocatori')
 assert.equal(attendanceLabel(9,10),'Manca 1 giocatore')
 assert.equal(attendanceLabel(10,10),'Al completo')
 assert.equal(attendanceLabel(11,10),'1 presente oltre il limite')
})
test('La proposta migliore conserva il bilanciamento e nessuno scambio cambia la rosa di partenza',()=>{
 const {data}=demo(),group=Object.keys(data.players).slice(0,10)
 const options=teamOptions(data,group)
 assert.equal(options.length,10)
 assert.deepEqual(options[0],generate(data,group))
 const saved=structuredClone(options[0])
 const draft=exchange(options[0],saved.a[1],saved.b[2])
 assert.deepEqual(options[0],saved)
 assert.equal(draft.a[1],saved.b[2])
 assert.equal(draft.b[2],saved.a[1])
 assert.deepEqual(exchange(draft,draft.a[1],draft.b[2]),saved)
 assert.throws(()=>exchange(draft,draft.a[0],draft.a[1]))
 checkTeams(draft,group,10)
 assert.throws(()=>checkTeams(draft,group,8))
 assert.throws(()=>checkTeams(draft,[...group.slice(1),'altro'],10))
 assert.throws(()=>checkTeams({...draft,b:draft.a},group,10))
})

test('Nuove gare: vittoria +1, sconfitta -1, pareggio 0; nessun ricalcolo dello storico',()=>{
 const first={...simple,...publishOutcome(simple,'a')}
 const data={players:rosterTest,matches:{first}}
 assert.equal(first.scoring,6)
 assert.deepEqual(ids(first).map(id=>stats(data,id).rating),[51,51,49,49])
 assert.equal(matchSummary(first,rosterTest).teams[1][0].points,-1)
 const detailed={...simple,...publishReport(simple,{a:[0,0],b:[0,0],c:[1,0],d:[0,0]})}
 data.matches.reverse=detailed
 assert.deepEqual(ids(first).map(id=>stats(data,id).rating),[50,50,50,50])
 data.matches.draw={...simple,...publishOutcome(simple,'draw')}
 assert.deepEqual(ids(first).map(id=>stats(data,id).rating),[50,50,50,50])
 const old={...simple,...publishOutcome({...simple,scoring:5},'a')}
 assert.equal(publishOutcome(old,'b').scoring,5)
 assert.equal(matchSummary(old,rosterTest).teams[1][0].points,0)
})

test('Le correzioni mantengono versione e punti originali anche nei referti con gol',()=>{
 const rows={a:[2,0],b:[0,1],c:[0,0],d:[0,0]}
 for(const scoring of [4,5,6]){
  const game={...simple,done:true,scoring}
  const corrected={...game,...publishReport(game,rows)}
  assert.equal(corrected.scoring,scoring)
  const summary=matchSummary(corrected,rosterTest)
  assert.equal(summary.teams[0][0].points,scoring===4?2:1)
  assert.equal(summary.teams[1][0].points,scoring===5?0:-1)
  if(scoring===4)assert.throws(()=>publishOutcome(game,'a'),/conteggi/)
  else assert.equal(publishOutcome(game,'a').scoring,scoring)
 }
})
test('Con storico misto un nuovo referto aggiunge solo il suo esito',()=>{
 const rows={a:[2,0],b:[0,1],c:[0,0],d:[0,0]}
 const data={players:rosterTest,matches:{
  classic:{...simple,date:'2030-01-01',...publishReport({...simple,scoring:4},rows)},
  old:{...simple,date:'2030-01-08',...publishOutcome({...simple,scoring:5},'a')}
 }}
 const before=structuredClone(data)
 const ratings=()=>ids(simple).map(id=>stats(data,id).rating)
 const initial=ratings()
 data.matches.new={...simple,date:'2030-01-15',...publishOutcome(simple,'b')}
 assert.deepEqual(ratings(),initial.map((n,i)=>n+(i<2?-1:1)))
 delete data.matches.new
 assert.deepEqual(data,before)
 assert.deepEqual(ratings(),initial)
})

test('Carriera separa premi vinti e bonus confermati, il pareggio interrompe la serie',()=>{
 const history=[1,1,0,1,-1,1].map((result,i)=>({result,awards:i<2?['mvp']:[],bonus:i===0?1:0}))
 assert.deepEqual(careerRecord(history),{best:2,awards:2,bonus:1})
 assert.deepEqual(careerRecord([]),{best:0,awards:0,bonus:0})
})

test('Cinque premi, un solo bonus per giocatore e decimali esatti dopo la decisione',()=>{
 const poll={phase:'closed',awards:{'mvp-b':'z','attack-b':'z','defence-b':'z','playmaker-b':'z','keeper-b':'z','keeper-a':'y','running-a':'x'}}
 const game={done:true,date:'2030-01-02',a:['x','y'],b:['z','w'],scoring:6,score:null,stats:null,outcome:1,poll}
 const data={players:{x:{base:50},y:{base:50},z:{base:50}},matches:{game}}
 assert.equal(stats(data,'z').rating,49)
 assert.equal(stats(data,'z').badges,5)
 poll.phase='skipped'
 assert.equal(stats(data,'y').rating,51)
 poll.phase='applied'
 assert.equal(stats(data,'x').rating,51)
 assert.equal(stats(data,'x').badges,0)
 assert.equal(stats(data,'y').rating,51.25)
 assert.equal(stats(data,'z').rating,49.5)
 assert.deepEqual(careerRecord(playerHistory(data,'z')),{best:0,awards:5,bonus:.5})
 data.players.y.base=99
 data.players.z.base=1
 assert.equal(stats(data,'y').rating,99)
 assert.equal(stats(data,'z').rating,1)
})

test('Dettagli del ritratto facoltativi e compatibili con le miniature',()=>{
 for(const key of ['scene','beard','eyes','cut']){
  const drawings=faceOptions[key][1].map((_,i)=>avatar({face:{[key]:i}},true))
  assert.equal(new Set(drawings).size,drawings.length,key)
  assert.doesNotMatch(drawings.join(''),/NaN|undefined/)
 }
 assert.doesNotMatch(avatar({face:{cut:1}},true),/class="scenery"/)
 assert.doesNotMatch(avatar({face:{scene:1}}),/class="scenery"/)
})

test('Palloni della gara, rotazione settimanale e date di confine',async()=>{
 const {matchBall}=await import('./art.js')
 const cycle=['2029-12-26','2030-01-02','2030-01-09','2030-01-16'].map(matchBall)
 assert.equal(new Set(cycle).size,3)
 assert.equal(cycle[0],cycle[3])
 assert.equal(matchBall('2030-01-02'),cycle[1])
 assert.notEqual(matchBall('2028-02-29'),matchBall('2028-03-01'))
 for(const d of [undefined,'','1969-12-31'])assert.ok(cycle.includes(matchBall(d)))
})

test('Il nuovo completo è compatibile con le scelte salvate',()=>{
 const face={hat:11,scene:8,pattern:6,shirt:10,glasses:8}
 for(const [k,v] of Object.entries(face))assert.equal(faceFor({face})[k],v)
 for(const portrait of [true,false])assert.doesNotMatch(avatar({face},portrait),/undefined|NaN/)
 assert.equal(faceOptions.pattern[1][5],'Scacchi')
 assert.equal(faceOptions.shirt[1][6],'Lime')
 assert.equal(faceOptions.hat[1][10],'Festa')
})

test('Le scelte dello studio rispettano il formato del profilo condiviso',()=>{
 for(const [key,[,names,colors]] of Object.entries(faceOptions)){
  assert.match(key,/^[a-z]{2,16}$/)
  assert.ok(names.length<=100)
  assert.equal(new Set(names).size,names.length,key)
  if(colors)assert.equal(colors.length,names.length)
 }
 for(const [key,total] of Object.entries({beard:25,mood:24,eyes:21,brow:16,hat:20,glasses:16,nose:8,neck:10,iris:12})){
  assert.equal(faceOptions[key][1].length,total,key)
 }
})
