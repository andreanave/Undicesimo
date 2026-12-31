import {test} from 'node:test'
import assert from 'node:assert/strict'
import {download} from './supabase/functions/libreria-stadio/index.ts'
import {volumes,packKey} from './pacchetti.mjs'
import {slots} from './repertorio.mjs'
import {baseVoices,extraVoices,voiceId} from './telecronaca.mjs'

test('Edizione 1, 188 tracce senza duplicati. I duetti restano nello stesso volume',()=>{
 const parts=volumes(slots)
 assert.deepEqual(parts.map(p=>p.length),[14,14,20,18,18,16,16,16,16,16,16,8])
 const ids=parts.flat().map(x=>x.id)
 assert.equal(new Set(ids).size,188)
 assert.deepEqual(ids.slice(0,48),[...baseVoices,...extraVoices].map(voiceId))
 assert.equal(packKey(1,parts[0][0]),'v1/1/goal.mp3')
 assert.ok(parts.slice(3).flat().every(item=>packKey(1,item).startsWith('bundle/1/v1/')))
 for(const part of parts.slice(3,5)){
  assert.equal(part.filter(x=>x.kind==='apertura').length,9)
  for(const item of part.filter(x=>x.kind==='apertura'))assert.ok(part.some(y=>y.id===item.id.replace('apertura','risposta')))
 }
})
const env={SUPABASE_URL:'https://demo.invalid',SUPABASE_ANON_KEY:'public',SUPABASE_SERVICE_ROLE_KEY:'server'}
async function call(body={},user={admin:true,club:1},token='Bearer user',ok=true){
 const calls=[]
 const request=new Request('https://demo.invalid',{method:'POST',headers:{authorization:token},body:JSON.stringify({gid:1,part:0,...body})})
 const result=await download(request,k=>env[k],async(url,opt)=>{
  calls.push({url,opt})
  if(url.endsWith('/calcetto'))return Response.json(user)
  return ok?Response.json({part:0}):new Response('dettagli privati',{status:404})
 })
 return {calls,result}
}
test('Solo il master del gruppo abilitato apre i volumi, percorsi arbitrari esclusi',async()=>{
 for(const [body,user,token,status] of [
  [{},null,'',401],[{gid:2},null,undefined,403],[{},{admin:true,club:2},undefined,403],
  [{},{admin:true,gate:'blocked',club:1},undefined,403],[{},{admin:false,club:1},undefined,403],
  ...[-1,12,1.5,'1','../file',null].map(part=>[{part},null,undefined,400])
 ]){
  const {result,calls}=await call(body,user,token)
  assert.equal(result.status,status)
  assert.ok(calls.every(c=>c.url.endsWith('/calcetto')))
 }
})
test('Identità del richiedente per la verifica, accesso al solo oggetto privato dopo il controllo',async()=>{
 const {result,calls}=await call({path:'altro'})
 assert.equal(result.status,200)
 assert.equal(result.headers.get('cache-control'),'private, no-store')
 assert.deepEqual(await result.json(),{part:0})
 assert.equal(calls.length,2)
 const [read,file]=calls
 assert.equal(read.opt.headers.authorization,'Bearer user')
 assert.equal(read.opt.headers.apikey,'public')
 assert.deepEqual(JSON.parse(read.opt.body),{action:'read',payload:{_club:1}})
 assert.equal(file.url,env.SUPABASE_URL+'/storage/v1/object/authenticated/undicesimo-voci/1/v1/0.json')
 assert.equal(file.opt.headers.apikey,'server')
 assert.equal(file.opt.redirect,'error')
 const failed=await call({},undefined,undefined,false)
 assert.equal(failed.result.status,503)
 assert.deepEqual(await failed.result.json(),{status:503})
})
