// Prova indipendente da Supabase. Il database vive solo per questo processo.
import {PGlite} from '@electric-sql/pglite'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {stats} from '../engine.mjs'
import {prepare} from './rettifica.mjs'

const before=execFileSync('git',['show','7386c15678a73a46d14f2820bed76fd33ab58e03:supabase.sql'],{encoding:'utf8'})
const after=readFileSync('supabase.sql','utf8')
const watch=readFileSync('polso.sql','utf8')
const backup=readFileSync('tools/pr17-backup.sql','utf8')
const restoreSchema=readFileSync('tools/pr17-ripristino.sql','utf8')
const migrate=readFileSync('tools/pr17-migrazione.sql','utf8')
const calcetto=after.slice(after.indexOf('create or replace function public.calcetto('),after.indexOf('revoke all on function public.calcetto')).trim()
assert.ok(calcetto.length>0&&migrate.includes(calcetto))
const db=new PGlite()
const run=s=>db.exec(s)
const get=async(s,params=[])=>Object.values((await db.query(s,params)).rows[0])[0]
const call=(action='read',payload={})=>get('select public.calcetto($1,$2)',[action,JSON.stringify(payload)])
const user=async n=>run(`reset role;set test.uid='00000000-0000-0000-0000-00000000000${n}';set role authenticated`)
const snapshot=async()=>{
 await run('reset role')
 const saved={}
 for(const t of ['auth.users','spogliatoio.club','spogliatoio.activation','spogliatoio.voted','spogliatoio.counts','spogliatoio.polso']){
  saved[t]=await get(`select jsonb_agg(to_jsonb(r)-'team_rules' order by to_jsonb(r)) from ${t} r`)
 }
 return saved
}
const fn="select pg_get_functiondef('public.calcetto(text,jsonb)'::regprocedure)"
try{
 await run(`create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,encrypted_password text,deleted_at timestamptz,banned_until timestamptz);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
 insert into auth.users values ('00000000-0000-0000-0000-000000000001','staff@undicesimo.invalid',now(),'first',null,null),
 ('00000000-0000-0000-0000-000000000002','test@undicesimo.invalid',now(),'first',null,null);`)
 await run(before)
 await run(watch)
 const match={date:'2030-01-02',a:['a','b'],b:['c','d'],size:4,official:true}
 const players=Object.fromEntries(['a','b','c','d'].map(name=>[name,{name,base:50}]))
 const old={...match,done:true,scoring:5,score:null,stats:null,outcome:1}
 const classic={...match,date:'2029-12-26',done:true,scoring:4,score:[1,0],
  stats:{a:[1,0,0,0],b:[0,1,0,0],c:[0,0,0,0],d:[0,0,0,0]}}
 const data={active:'next',players,matches:{old,classic,next:{...match,date:'2030-01-09'}}}
 await db.query("update spogliatoio.club set data=$1,responses=$2",[JSON.stringify(data),JSON.stringify({next:{a:'yes',b:'yes',c:'yes',d:'yes'}})])
 await run(`select spogliatoio.enroll('staff',null);select spogliatoio.enroll('test','a');
 update auth.users set encrypted_password='changed';`)
 await user(1)
 const token=(await get("select public.gestisci_polso('crea')")).chiave
 const original=await snapshot()
 const definition=await get(fn)
 const readWatch=()=>get('select public.leggi_polso($1)',[token])
 const originalWatch=await readWatch()
 assert.equal(originalWatch.mid,'next')
 assert.equal(await get("select count(*)::int from information_schema.columns where table_schema='spogliatoio' and table_name='club' and column_name='team_rules'"),0)
 await assert.rejects(run(migrate),/pr17_backup/)
 const result=await run(backup)
 assert.equal(result.at(-1).rows[0].esito,'Copia verificata')
 assert.deepEqual(await snapshot(),original)
 const readBackup=()=>get('select to_jsonb(b) from spogliatoio.pr17_backup b where id=1')
 const savedBackup=await readBackup()
 assert.equal((await run(backup)).at(-1).rows[0].esito,'Copia verificata')
 assert.deepEqual(await readBackup(),savedBackup)
 await run('begin;update spogliatoio.club set revision=revision+1 where id=1')
 await assert.rejects(run(backup),/Copia diversa/)
 await run('rollback')
 await run('begin;grant select on spogliatoio.pr17_backup to authenticated')
 await assert.rejects(run(backup),/permessi della copia/)
 await run('rollback')
 assert.deepEqual(await readBackup(),savedBackup)
 assert.deepEqual(await snapshot(),original)
 await run('begin;update spogliatoio.club set revision=revision+1 where id=1')
 await assert.rejects(run(migrate),/Dati cambiati/)
 await run('rollback')
 // Errore rilevato dopo il DDL. Nessuna modifica deve sopravvivere.
 await assert.rejects(run(migrate.replace('and prosecdef)','and not prosecdef)')),/Migrazione annullata/)
 assert.equal(await get(fn),definition)
 assert.equal(await get("select to_jsonb(c) ? 'team_rules' from spogliatoio.club c"),false)
 for(let n=0;n<2;n++){
  const check=(await run(migrate)).at(-1).rows[0]
  assert.equal(check.esito,'Migrazione verificata')
  assert.equal(check.dati_invariati,true)
  assert.equal(check.regole_vuote,true)
  assert.equal(check.revisione,original['spogliatoio.club'][0].revision)
 }
 assert.deepEqual(await readBackup(),savedBackup)
 assert.deepEqual(await snapshot(),original)
 assert.deepEqual(await readWatch(),originalWatch)
 await user(1)
 const state=await call()
 assert.deepEqual(state.teamRules,[])
 assert.deepEqual(state.data,data)
 assert.deepEqual(Object.keys(players).map(id=>stats(state.data,id).rating),[53,52,49,49])
 // Ripristino prima di nuove scritture. La definizione proviene dallo stesso database.
 await run('reset role')
 await run(restoreSchema)
 assert.equal(await get(fn),definition)
 assert.deepEqual(await snapshot(),original)
 assert.deepEqual(await readWatch(),originalWatch)
 await user(1)
 assert.equal(Object.hasOwn(await call(),'teamRules'),false)
 await run('reset role')
 await run(after)
 await run(after)
 assert.deepEqual(await snapshot(),original)
 await user(1)
 await call('team-rules',{revision:state.revision,pairs:[['a','c']]})
 await run('reset role')
 await assert.rejects(run(restoreSchema),/Dati cambiati/)
 await run('rollback')
 await user(1)
 const current=await call()
 const invalid={...match,a:['a','c'],b:['b','d']}
 await assert.rejects(call('save',{revision:current.revision,data:{...data,matches:{...data.matches,next:invalid}}}),/incompatibilità/)
 await assert.rejects(call('lineup',{revision:current.revision,mid:'next',a:invalid.a,b:invalid.b,imported:true}),/incompatibilità/)
 assert.deepEqual((await call()).data,data)
 await user(2)
 const member=await call()
 assert.equal(member.me,'a')
 assert.deepEqual(member.data,data)
 assert.equal('teamRules' in member,false)
 await assert.rejects(get('select gruppo from spogliatoio.pr17_backup'))
 await assert.rejects(get('select team_rules from spogliatoio.club'))
 await assert.rejects(call('team-rules',{revision:current.revision,pairs:[]}))
 await run('reset role;set role anon')
 await assert.rejects(call())
 assert.deepEqual(await readWatch(),originalWatch)
 // Operazione separata dalla migrazione. Prova di andata e ritorno su un referto con conteggi.
 await run('reset role')
 const saved=await snapshot()
 const {next,apply,restore}=prepare(classic,{id:'classic',date:classic.date,whites:classic.a,blacks:classic.b})
 const readClub=()=>get('select to_jsonb(c) from spogliatoio.club c where id=1')
 const initial=await readClub()
 await run(apply)
 const corrected=await readClub()
 assert.deepEqual(corrected,{...initial,revision:initial.revision+1,data:{...data,matches:{...data.matches,classic:next}}})
 assert.deepEqual(Object.keys(players).map(id=>stats(corrected.data,id).rating),[52,52,49,49])
 assert.deepEqual(stats(corrected.data,'b').totals,[0,0,0,0])
 await assert.rejects(run(apply),/Gara cambiata/)
 await run('rollback')
 assert.deepEqual(await readClub(),corrected)
 await run(restore)
 assert.deepEqual(await readClub(),{...initial,revision:initial.revision+2})
 saved['spogliatoio.club'][0].revision+=2
 assert.deepEqual(await snapshot(),saved)
 assert.deepEqual(await readWatch(),originalWatch)
 console.log('OK rettifica separata, nessun duplicato, ripristino della singola gara')
 console.log('OK aggiornamento da main, dati invariati, ripristino, seconda installazione, permessi, Watch e vincoli')
}finally{await db.close()}
