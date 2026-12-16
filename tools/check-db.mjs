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
 if(i===0){
  await assert.rejects(rpc('profile',{bio:'X'}))
  const game={a:['p0'],b:['p1']}
  r.data.matches={test:{...game,...publishReport(game,{p0:[1,0],p1:[0,0]})},solo:{...game,...publishOutcome(game,'a')}}
  await rpc('save',{data:r.data,revision:r.revision})
  await assert.rejects(rpc('save',{data:r.data,revision:r.revision}),/Dati cambiati/)
 }else{
  assert.deepEqual(r.data.matches.test.score,[1,0])
  assert.equal(r.data.matches.solo.stats,null)
  assert.equal(r.data.matches.solo.outcome,1)
  await assert.rejects(rpc('vote',{mid:'solo',value:'p1'}),/Operazione non consentita/)
  await assert.rejects(rpc('vote',{mid:'test',value:'p1'}),/Operazione non consentita/)
  await assert.rejects(rpc('save',{data:{},revision:r.revision}))
  await assert.rejects(rpc('profile',{base:99}))
  await assert.rejects(rpc('profile',{pid:'p1',bio:'Cambio'}))
  await rpc('profile',{face:{hat:4,cut:8},nickname:'Ciao'})
  assert.equal((await rpc()).data.players.p0.face.hat,4)
  await rpc('profile',{face:null})
  assert.equal((await rpc()).data.players.p0.face,undefined)
  await run('reset role;delete from spogliatoio.activation where uid=auth.uid();set role authenticated')
  assert.equal((await rpc()).gate,'blocked')
 }
 await run('reset role')
}
console.log('OK database')
await db.close()
