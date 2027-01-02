import assert from 'node:assert/strict'
import {recover} from '../supabase/functions/recupera-password/index.ts'
import {inviteToken} from '../access.mjs'
import {createHash} from 'node:crypto'

export async function testRecovery({run,get,actor,file,rpc}){
 const setup=file('supabase/migrations/20261223205824_recupero_password.sql')
 const back=file('tools/ritorno-recupero-password.sql')
 const digest=t=>createHash('sha256').update(t).digest('hex')
 const full=()=>get("select jsonb_agg(to_jsonb(c) order by id) from spogliatoio.club c")
 const before=await full()
 const revision=before[0].revision
 await run(`create function auth.jwt() returns jsonb language sql as $$
 select jsonb_build_object('amr',jsonb_build_array(jsonb_build_object('method','password',
 'timestamp',floor(extract(epoch from now()))-current_setting('test.age')::int)))$$; set test.age='0'`)
 await run(setup)
 await run(back)
 await run(setup)
 const longer=file('supabase/migrations/20270102102000_recupero_sei_ore.sql')
 await run(longer)
 await run(file('tools/ritorno-recupero-sei-ore.sql'))
 await run(longer)
 const manage=(t,pid='g',v=revision,gid=1)=>get("select public.recupero_master($1,$2,$3,$4,$5)",[gid,pid,t?'crea':'revoca',t?digest(t):null,v])
 const a=inviteToken(),b=inviteToken(),uid='00000000-0000-0000-0000-000000000008'
 const consume=t=>get("select public.consuma_recupero($1,'calcio.8')",[digest(t)])
 await run('set role anon')
 await assert.rejects(manage(a),/permission denied/)
 await assert.rejects(consume(a),/permission denied/)
 await actor(8)
 await assert.rejects(manage(a),/Solo il master/)
 await actor(0)
 await assert.rejects(consume(a),/permission denied/)
 await assert.rejects(get('select * from spogliatoio.recuperi'),/permission denied/)
 await assert.rejects(manage(a,'a'),/protetto/)
 await assert.rejects(manage(a,'g',revision-1),/Rosa cambiata/)
 await run("set test.age='301'")
 await assert.rejects(manage(a),/password del master/)
 await run("set test.age='0'")
 const link=await manage(a)
 assert.equal(link.username,'calcio.8')
 assert.deepEqual(Object.keys(link).sort(),['until','username'])
 assert.ok(Math.abs(Date.parse(link.until)-Date.now()-21600000)<10000)
 await manage(b)
 await run('reset role;set role service_role')
 assert.equal(await consume(a),null)
 await actor(0)
 await manage(null)
 await run('reset role;set role service_role')
 assert.equal(await consume(b),null)
 const issue=async t=>{await actor(0);await manage(t);await run('reset role')}
 for(const [change,restore] of [
  ["update spogliatoio.recuperi set scadenza=now()-interval '1 second'",''],
  ["update auth.users set banned_until=now()+interval '1 hour'","update auth.users set banned_until=null"],
  ["update auth.users set email='altro@undicesimo.invalid' where id='"+uid+"'","update auth.users set email='calcio.8@undicesimo.invalid' where id='"+uid+"'"],
  [`insert into spogliatoio.master_in_campo select id,owner_uid,'${uid}' from spogliatoio.club where id=1`,'delete from spogliatoio.master_in_campo']
 ]){
  await issue(a)
  await run(change+';set role service_role')
  assert.equal(await consume(a),null)
  await run('reset role;'+restore)
 }
 const env=k=>({SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'server'}[k])
 let writes=0,fail=false
 const send=async(url,opt)=>{
  const data=JSON.parse(opt.body)
  assert.equal(opt.headers.apikey,'server')
  if(url.endsWith('/rpc/consuma_recupero')){
   assert.deepEqual(Object.keys(data).sort(),['alias_utente','digest'])
   await run('reset role;set role service_role')
   return Response.json(await get('select public.consuma_recupero($1,$2)',[data.digest,data.alias_utente]))
  }
  assert.equal(url,'https://test.invalid/auth/v1/admin/users/'+uid)
  assert.equal(opt.method,'PUT')
  assert.deepEqual(data,{password:'Test!8'})
  writes++
  if(fail)return Response.json({},{status:500})
  return Response.json({id:uid})
 }
 const reset=async(token,extra={})=>{
  const result=await recover(new Request('https://test.invalid',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({token,username:'Calcio.8',password:'Test!8',...extra})}),env,send)
  return (await result.json()).code
 }
 await issue(a)
 assert.equal(await reset(a,{uid}),'invalid')
 assert.equal(await reset(a,{password:'debole1!'}),'weak')
 assert.equal(await reset(a,{username:'utente1'}),'invalid')
 assert.equal(writes,0)
 await issue(b)
 assert.equal(await reset(b),'ok')
 assert.equal(await reset(b),'invalid')
 assert.equal(writes,1)
 fail=true
 await issue(a)
 assert.equal(await reset(a),'unavailable')
 assert.equal(await reset(a),'invalid')
 assert.equal(writes,2)
 await run('reset role')
 assert.deepEqual(await full(),before)
 await actor(8)
 assert.equal((await rpc()).me,'g')
 await run('reset role')
 await run(back)
 assert.deepEqual(await full(),before)
 console.log('OK recupero password, ruoli, scadenza, revoca, sostituzione, secondo uso, Auth simulato e ritorno')
}
