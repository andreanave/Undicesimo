import {test} from 'node:test'
import assert from 'node:assert/strict'
import {voice} from './supabase/functions/voci-stadio/index.ts'

const team={admin:true,club:1,data:{active:'one',players:{x:{name:'Milo'},y:{name:'Dado'},z:{name:'Altro'}},
 matches:{one:{official:true,a:['x'],b:['y']}}}}
const settings={SUPABASE_URL:'https://demo.invalid',SUPABASE_ANON_KEY:'test',FISH_API_KEY:'prova'}
async function call(body,{state=team,config=settings,token='Bearer prova',status=200}={}){
 const calls=[]
 const request=new Request('https://esempio.invalid',{method:'POST',headers:{authorization:token},body:JSON.stringify({gid:1,...body})})
 const result=await voice(request,k=>config[k],async(url,opt)=>{
  calls.push({url,headers:opt.headers,body:JSON.parse(opt.body)})
  return url.endsWith('/calcetto')?Response.json(state):new Response('audio',{status,headers:{'Content-Type':'audio/mpeg'}})
 })
 return {calls,result}
}
test('Stadio rifiuta accesso senza sessione, giocatori, gruppo errato e testo arbitrario',async()=>{
 for(const [body,opt,code] of [[{event:'goal'},{token:''},401],[{event:'goal'},{state:{...team,admin:false}},403],
  [{event:'goal',gid:2},{},403],[{event:'altro'},{},400],[{event:'assist'},{config:{...settings,FISH_API_KEY:''}},503]]){
  const {calls,result}=await call(body,opt)
  assert.equal(result.status,code)
  assert.ok(calls.length<=1)
 }
})
test('Il modello dipende dall’evento. Nessun nome per gol e assist, solo la coppia ufficiale per i cambi',async()=>{
 const ids=[]
 for(const event of ['goal','assist','turn0']){
  const {calls,result}=await call({event,pair:['Milo','Dado'],text:'testo estraneo',reference_id:'altro'})
  assert.equal(result.status,200)
  assert.equal(result.headers.get('content-type'),'application/octet-stream')
  assert.equal(calls.length,2)
  assert.equal(calls[0].headers.authorization,'Bearer prova')
  assert.equal(calls[1].url,'https://api.fish.audio/v1/tts')
  assert.equal(calls[1].headers.model,'s3-pro-free')
  assert.deepEqual(Object.keys(calls[1].body).sort(),['format','reference_id','text'])
  assert.doesNotMatch(calls[1].body.text,/Altro|estraneo/)
  if(event==='turn0')assert.match(calls[1].body.text,/Bianchi, Milo.*Neri, Dado/)
  else assert.doesNotMatch(calls[1].body.text,/Milo|Dado/)
  ids.push(calls[1].body.reference_id)
 }
 assert.notEqual(ids[0],ids[1])
 assert.equal(ids[1],ids[2])
})
test('Cambi bloccati per rosa non aggiornata o partita conclusa',async()=>{
 for(const pair of [['Dado','Milo'],['Milo','Altro'],null]){
  const {result,calls}=await call({event:'turn0',pair})
  assert.equal(result.status,409)
  assert.equal(calls.length,1)
 }
 const state=structuredClone(team)
 state.data.matches.one.done=true
 assert.equal((await call({event:'turn0',pair:['Milo','Dado']},{state})).result.status,409)
})
test('Nessuna ripetizione a pagamento o con un altro modello in caso di limite',async()=>{
 for(const status of [402,429]){
  const {result,calls}=await call({event:'goal'},{status})
  assert.equal(result.status,status)
  assert.equal(calls.length,2)
 }
})

test('Venti frasi diverse per evento e due annunci di chiusura',async()=>{
 for(const event of ['goal','assist','last','end']){
  const n=event==='goal'||event==='assist'?20:1
  const lines=new Set()
  for(let variant=0;variant<n;variant++){
   const {calls,result}=await call({event,variant})
   assert.equal(result.status,200)
   const line=calls[1].body
   if(variant>0)assert.equal(line.reference_id,(await call({event})).calls[1].body.reference_id)
   assert.doesNotMatch(line.text,/Milo|Dado/)
   lines.add(line.text)
  }
  assert.equal(lines.size,n)
  assert.equal((await call({event,variant:n})).result.status,400)
 }
})
test('Gol speciali e finale usano la voce del gol con testi fissi',async()=>{
 const model=async event=>(await call({event})).calls[1].body.reference_id
 const goal=await model('goal')
 assert.notEqual(goal,await model('assist'))
 for(const event of ['equalizer','lead','comeback','brace','hat','last','end'])assert.equal(await model(event),goal)
 for(const event of ['constructor','__proto__','hat2'])assert.equal((await call({event})).result.status,400)
})
test('Cambio breve con voce degli assist, senza nomi o formazione',async()=>{
 const {calls}=await call({event:'keepers',pair:['A','B']},{state:{admin:true,club:1}})
 assert.equal(calls[1].body.text,'Cambio portieri!')
 assert.equal(calls[1].body.reference_id,(await call({event:'assist'})).calls[1].body.reference_id)
})

test('Una sola richiesta gratuita e timeout distinguibile da un errore del fornitore',async()=>{
 const req=new Request('https://esempio.invalid',{method:'POST',headers:{authorization:'Bearer prova'},body:JSON.stringify({gid:1,event:'goal'})})
 let attempts=0
 const result=await voice(req,k=>settings[k],async(url,opt)=>{
  if(url.endsWith('/calcetto'))return Response.json(team)
  assert.equal(opt.headers.model,'s3-pro-free')
  attempts++
  throw new DOMException('Scadenza','TimeoutError')
 })
 assert.equal(attempts,1)
 assert.equal(result.status,504)
 assert.equal((await call({event:'goal'},{status:500})).result.status,502)
})

test('Errori del fornitore distinti senza inviare dettagli privati o riprovare',async()=>{
 for(const [status,reason] of [[401,'auth'],[403,'auth'],[422,'request'],[404,'missing'],[503,'provider']]){
  const {result,calls}=await call({event:'assist',variant:19},{status})
  assert.equal(calls.length,2)
  assert.equal(result.status,502)
  assert.deepEqual(await result.json(),{status:502,reason})
 }
})
test('Jammable verifica soltanto il collegamento per il master',async()=>{
 const event='check-jammable'
 assert.equal((await call({event},{state:{...team,admin:false}})).result.status,403)
 assert.equal((await call({event})).result.status,503)
 const calls=[]
 const request=new Request('https://esempio.invalid',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({event,gid:1})})
 const res=await voice(request,k=>k==='JAMMABLE_API_KEY'?'demo':settings[k],async(url,opt)=>{
  calls.push([url,opt.method])
  return Response.json(url.endsWith('/calcetto')?team:{data:{balance:10}})
 })
 assert.deepEqual(calls[1],['https://www.jammable.com/api/v1/credits','GET'])
 assert.equal(calls.length,2)
 assert.deepEqual(await res.json(),{connected:true})
})

test('Le 48 frasi visibili corrispondono alla sintesi fissa del server',async()=>{
 const {fishTexts}=await import('./voci-testi.mjs')
 const {baseVoices,extraVoices}=await import('./telecronaca.mjs')
 assert.equal(Object.values(fishTexts).flat().length,48)
 for(const [event,variant=0] of [...baseVoices,...extraVoices]){
  const {calls,result}=await call({event,variant})
  assert.equal(result.status,200)
  assert.equal(calls.at(-1).body.text,fishTexts[event][variant])
 }
})
