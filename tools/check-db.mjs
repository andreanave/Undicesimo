import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {publishReport,publishOutcome} from '../match.mjs'
const db=new PGlite()
const run=s=>db.exec(s)
const one=async(s,params=[])=>Object.values((await db.query(s,params)).rows[0])[0]
const ids=['1','2','3'].map(n=>'00000000-0000-0000-0000-00000000000'+n)
await run(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,encrypted_password text,deleted_at timestamptz,banned_until timestamptz);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
insert into auth.users values ('${ids[0]}','staff.test@undicesimo.invalid',now(),'first'),('${ids[1]}','alex.test@undicesimo.invalid',now(),'first'),('${ids[2]}','altro.test@undicesimo.invalid',now(),'first');`)
const sql=readFileSync('supabase.sql','utf8')
await run(sql)
await run(sql)
await run(`update spogliatoio.club set data='{"players":{"p0":{"name":"Alex"},"p1":{"name":"Sam"}}}';
select spogliatoio.enroll('staff.test',null);
select spogliatoio.enroll('alex.test','p0');`)
const list=readFileSync('tools/schede-inviti.sql','utf8')
assert.deepEqual((await run(list))[0].rows,[
 {scheda:'p0',giocatore:'Alex',stato:'Già collegata'},
 {scheda:'p1',giocatore:'Sam',stato:'Libera'}
])
await assert.rejects(run("select spogliatoio.enroll('altro.test','p0');"),/Scheda non disponibile/)
await assert.rejects(run("select spogliatoio.enroll('altro.test',null);"),/Master già assegnato/)
const rpc=(action='read',payload={})=>one('select public.calcetto($1,$2)',[action,JSON.stringify(payload)])
for(const [i,id] of ids.entries()){
 await run(`set test.uid='${id}';set role authenticated`)
 await assert.rejects(run("select spogliatoio.enroll('altro.test',null)"))
 assert.equal((await rpc()).gate,i===2?'blocked':'password')
 await assert.rejects(rpc('save'),/Accesso non attivo/)
 await assert.rejects(rpc('profile',{nickname:'Uno'}),/Accesso non attivo/)
 await run(`reset role;update auth.users set encrypted_password='changed' where id='${id}';set role authenticated`)
 const r=await rpc()
 if(i===2){assert.equal(r.gate,'blocked');break}
 assert.equal(r.me,i===0?null:'p0')
 assert.equal(r.admin,i===0)
 if(i===1){
  await assert.rejects(run(list))
  await run(`reset role;update auth.users set email='nuovo.test@undicesimo.invalid' where id='${id}';set role authenticated`)
  assert.deepEqual(await rpc(),r)
 }
 if(i===0){
  await assert.rejects(rpc('profile',{bio:'X'}))
  const game={a:['p0'],b:['p1']}
  r.data.matches={test:{...game,...publishReport(game,{p0:[1,0],p1:[0,0]})},solo:{...game,...publishOutcome(game,'a')}}
  await rpc('save',{data:r.data,revision:r.revision})
  await assert.rejects(rpc('save',{data:r.data,revision:r.revision}),/Dati cambiati/)
  const current=await rpc()
  await rpc('save',{revision:current.revision,data:{...current.data,active:'new',players:{...current.data.players,p2:{name:'Lia'},p3:{name:'Teo'}},matches:{...current.data.matches,new:{size:4,a:[],b:[]}}}})
  const ready=await rpc()
  await rpc('team-rules',{revision:ready.revision,pairs:[['p0','p1']]})
  const withRules=await rpc()
  assert.deepEqual(withRules.teamRules,[['p0','p1']])
  assert.equal(Object.hasOwn(withRules.data,'teamRules'),false)
  await assert.rejects(rpc('lineup',{revision:withRules.revision,mid:'new',a:['p0','p1'],b:['p2','p3'],imported:true}),/incompatibilit/)
  await assert.rejects(rpc('lineup',{revision:ready.revision,mid:'new',a:['p0','p2'],b:['p1','p3'],imported:true}),/Dati cambiati/)
  assert.equal((await rpc()).responses.new,undefined)
  await rpc('lineup',{revision:withRules.revision,mid:'new',a:['p0','p2'],b:['p1','p3'],imported:true})
  const saved=await rpc()
  assert.equal(saved.responses.new.p3,'yes')
  assert.equal(saved.data.matches.new.official,true)
  await rpc('save',{revision:saved.revision,data:{...saved.data,active:'solo'}})

 }else{
  assert.deepEqual(r.data.matches.test.score,[1,0])
  assert.equal(Object.hasOwn(r,'teamRules'),false)
  await assert.rejects(rpc('team-rules',{revision:r.revision,pairs:[]}),/Operazione non consentita/)
  await assert.rejects(rpc('lineup',{revision:r.revision,mid:'new',a:['p0','p2'],b:['p1','p3'],imported:true}),/Operazione non consentita/)

  assert.equal(r.data.matches.solo.stats,null)
  assert.equal(r.data.matches.solo.outcome,1)
  await assert.rejects(rpc('vote',{mid:'solo',value:'p1'}),/Operazione non consentita/)
  await assert.rejects(rpc('vote',{mid:'test',value:'p1'}),/Operazione non consentita/)
  await assert.rejects(rpc('save',{data:{},revision:r.revision}))
  await assert.rejects(rpc('profile',{base:99}))
  await assert.rejects(rpc('profile',{pid:'p1',bio:'Cambio'}))
  await rpc('profile',{face:{hat:4,cut:8},nickname:'Ciao'})
  assert.equal((await rpc()).data.players.p0.face.hat,4)
  await assert.rejects(rpc('profile',{name:'Nuovo'}))
  await assert.rejects(rpc('profile',{nickname:'x'.repeat(19)}))
  await rpc('profile',{nickname:'Falco'})
  const edited=await rpc()
  assert.equal(edited.data.players.p0.nickname,'Falco')
  assert.equal(edited.data.players.p0.name,'Alex')
  assert.equal(edited.data.players.p0.face.hat,4)
  assert.deepEqual(edited.data.matches,r.data.matches)
  await rpc('profile',{face:null})
  assert.equal((await rpc()).data.players.p0.face,undefined)
  await run('reset role;delete from spogliatoio.activation where uid=auth.uid();set role authenticated')
  assert.equal((await rpc()).gate,'blocked')
 }
 await run('reset role')
}
const setupWatch=readFileSync('polso.sql','utf8')
await run('reset role')
await run(setupWatch)
await run(setupWatch)
const manage=op=>one('select public.gestisci_polso($1)',[op])
const watch=key=>one('select public.leggi_polso($1)',[key])
await run(`set test.uid='${ids[1]}';set role authenticated`)
await assert.rejects(manage('crea'),/Riservato/)
await run(`reset role;set test.uid='${ids[0]}';set role authenticated`)
assert.deepEqual(await manage('stato'),{attivo:false})
const {chiave}=await manage('crea')
assert.match(chiave,/^[0-9a-f]{64}$/)
assert.deepEqual(await manage('stato'),{attivo:true})
await run('reset role;set role anon')
await assert.rejects(manage('crea'))
await assert.rejects(one('select * from spogliatoio.polso'))
assert.deepEqual(await watch(null),{stato:'revocato'})
assert.deepEqual(await watch('0'.repeat(64)),{stato:'revocato'})
assert.deepEqual(await watch(chiave),{stato:'pausa'})
const match={date:'2030-01-01',a:['u2','u1'],b:['u4','u3']}
const players=Object.fromEntries(['Leo','Max','Gio','Eli','Tom'].map((name,i)=>['u'+(i+1),{name,bio:'privato'}]))
const replies={u1:'yes',u2:'yes',u3:'yes',u4:'yes'}
async function fixture(game,answers=replies){
 await run('reset role')
 await db.query('update spogliatoio.club set data=$1,responses=$2',[JSON.stringify({active:'g',matches:{g:game},players}),JSON.stringify({g:answers})])
 await run('set role anon')
 return watch(chiave)
}
assert.deepEqual(await fixture(match),{...match,mid:'g',names:['Max','Leo','Eli','Gio']})
assert.deepEqual(await fixture({...match,done:true}),{stato:'pausa'})
assert.deepEqual(await fixture({}),{stato:'attesa'})
assert.deepEqual(await fixture({...match,b:match.a}),{stato:'attesa'})
assert.deepEqual(await fixture(match,{...replies,u5:'yes'}),{stato:'attesa'})
assert.deepEqual(await fixture(match,{...replies,u1:'no'}),{stato:'attesa'})
await fixture(match)
await run("reset role;update auth.users set encrypted_password='first' where id=auth.uid();set role anon")
assert.deepEqual(await watch(chiave),{stato:'revocato'})
await run('reset role;set role authenticated')
await assert.rejects(manage('crea'),/Riservato/)
await run("reset role;update auth.users set encrypted_password='changed' where id=auth.uid();set role authenticated")
const nuova=(await manage('crea')).chiave
await run('reset role;set role anon')
assert.deepEqual(await watch(chiave),{stato:'revocato'})
assert.equal((await watch(nuova)).mid,'g')
await run('reset role;set role authenticated')
await manage('revoca')
await run('reset role;set role anon')
assert.deepEqual(await watch(nuova),{stato:'revocato'})
console.log('OK database')
await db.close()
