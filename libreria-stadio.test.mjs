import {test} from 'node:test'
import assert from 'node:assert/strict'
import {download} from './supabase/functions/libreria-stadio/index.ts'
import {volumes,allVolumes,packKey} from './pacchetti.mjs'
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
  ...[-1,17,1.5,'1','../file',null].map(part=>[{part},null,undefined,400])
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
import {newCalls,narrator,speakers} from './telecronisti.mjs'
import {audioCount,fullCatalog} from './repertorio.mjs'
import {commentary} from './stadio.mjs'

test('Espansione con cinque nuovi volumi senza alterare la prima raccolta',async()=>{
 const parts=allVolumes(slots)
 assert.deepEqual(parts.slice(0,12),volumes(slots))
 assert.deepEqual(parts.slice(12).map(p=>p.length),[18,18,18,18,18])
 assert.equal(audioCount,278)
 assert.equal(new Set(fullCatalog.map(item=>item.id)).size,audioCount)
 assert.equal(new Set(fullCatalog.map(item=>item.text)).size,audioCount)
 for(const x of newCalls)assert.equal(packKey(1,x),'bundle/1/v2/'+x.id)
 for(const name of speakers)assert.equal(newCalls.filter(x=>x.speaker===name).length,30)
 for(const x of newCalls.filter(x=>x.kind==='apertura')){
  const other=parts.at(-1).find(y=>y.id===x.id.replace('apertura','risposta'))
  assert.ok(other&&other.speaker!==x.speaker)
 }
 for(const part of [12,16]){
  const {result,calls}=await call({part})
  assert.equal(result.status,200)
  assert.ok(calls[1].url.endsWith('/1/v2/'+part+'.json'))
 }
})
test('Le nuove voci entrano nella rotazione senza attendere la fine delle 188 tracce',()=>{
 const choose=commentary()
 for(const kind of ['goal','assist','keepers']){
  const pool=fullCatalog.filter(item=>item.kind===kind).map(x=>({...x,clip:x,speaker:narrator(x)}))
  const first=Array.from({length:4},()=>choose(kind,pool))
  assert.equal(new Set(first.map(narrator)).size,4)
  const rest=Array.from({length:pool.length-4},()=>choose(kind,pool))
  assert.equal(new Set([...first,...rest]).size,pool.length)
 }
})
