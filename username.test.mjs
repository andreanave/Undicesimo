import test from 'node:test'
import assert from 'node:assert/strict'
import {rename} from './supabase/functions/nome-utente/index.ts'
const env=k=>({SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'test-public',SUPABASE_SERVICE_ROLE_KEY:'test-private'})[k]
const active={gate:null,uid:'account',admin:false,me:'g1'}
const user={id:'account',email:'vecchio@undicesimo.invalid',email_confirmed_at:'confirmed'}
async function scenario({input={username:' Nuovo.7 '},actor=active,identity=user,age=10,duplicate=false,authorized=true}={}){
 const claims={sub:'account',amr:[{method:'password',timestamp:Math.floor(Date.now()/1000)-age}]}
 const authorization='Bearer mock.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.mock'
 const req=new Request('https://test.invalid',{method:'POST',headers:{authorization},body:JSON.stringify(input)})
 const calls=[]
 const response=await rename(req,env,async (url,options)=>{
  calls.push({url,...options})
  if(url.endsWith('/auth/v1/user'))return Response.json(identity,{status:authorized?200:401})
  if(url.endsWith('/rpc/calcetto'))return Response.json(actor)
  if(duplicate)return Response.json({...duplicate,msg:'private'},{status:duplicate.error_code?422:500})
  return Response.json({...identity,email:JSON.parse(options.body).email})
 })
 return {calls,response,body:await response.json(),authorization}
}
test('Cambio del solo indirizzo tecnico per UID verificato e profilo attivo',async()=>{
 const {calls,body,authorization}=await scenario()
 assert.deepEqual(body,{code:'ok'})
 assert.equal(calls.length,3)
 for(const call of calls.slice(0,2)){
  assert.equal(call.headers.authorization,authorization)
  assert.equal(call.headers.apikey,'test-public')
 }
 const update=calls[2]
 assert.equal(update.method,'PUT')
 assert.equal(update.url,'https://test.invalid/auth/v1/admin/users/account')
 assert.equal(update.headers.apikey,'test-private')
 assert.deepEqual(JSON.parse(update.body),{email:'nuovo.7@undicesimo.invalid',email_confirm:true})
})
test('Il master, gli utenti bloccati, altre identità e le sessioni vecchie non possono modificare Auth',async()=>{
 for(const args of [{authorized:false},{age:650},{identity:{...user,email:'demo@example.org'}},
  {actor:{...active,uid:'altro'}},{actor:{...active,gate:'password'}},{actor:{...active,gate:'blocked'}},
  {actor:{...active,admin:true}},{actor:{...active,me:null}},
  {input:{username:'utente',uid:'altro'}},{input:{username:'utente',password:'fake'}}]){
  const {calls,response}=await scenario(args)
  assert.equal(response.ok,false)
  assert.equal(calls.some(c=>c.method==='PUT'),false)
 }
})
test('Stessi vincoli sul nome, duplicati senza dati personali e nessuna scrittura se invariato',async()=>{
 for(const username of ['a','aa..bb','123','àbc','abc ','nome@esempio.it','a'.repeat(33),'-test','test_']){
  const {response}=await scenario({input:{username}})
  assert.equal(response.status,username==='abc '?200:400)
 }
 const duplicate=await scenario({duplicate:{error_code:'email_exists'}})
 assert.deepEqual(duplicate.body,{code:'taken'})
 assert.equal(duplicate.response.status,409)
 const same=await scenario({input:{username:'VECCHIO'}})
 assert.equal(same.calls.length,2)
 assert.equal(same.response.status,200)
})

test('Auth può segnalare un duplicato con il codice di unicità e stato 500',async()=>{
 for(const code of ['23505',23505]){
  const conflict=await scenario({duplicate:{code}})
  assert.equal(conflict.response.status,409)
  assert.deepEqual(conflict.body,{code:'taken'})
 }
 const unknown=await scenario({duplicate:{code:'unexpected_failure'}})
 assert.equal(unknown.response.status,502)
 assert.deepEqual(unknown.body,{code:'auth'})
})
