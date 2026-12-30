import {test} from 'node:test'
import assert from 'node:assert/strict'
import {onRequest} from './functions/tempo.js'

const origin='https://esempio.test',key='c'.repeat(48)
function read(body=key,site=origin,signal){
 const request=new Request(origin+'/tempo',{method:'POST',body,signal,
  headers:{origin:site,'content-length':String(body.length)}})
 return onRequest({request})
}
test('Il canale di ritorno rifiuta origine, metodo o chiave errati',async t=>{
 const calls=t.mock.method(globalThis,'fetch',async()=>{throw Error()})
 assert.equal((await read(key,'https://altro.test')).status,403)
 assert.equal((await read('X'.repeat(48))).status,400)
 assert.equal((await read('a')).status,400)
 assert.equal((await onRequest({request:new Request(origin+'/tempo')})).status,405)
 assert.equal(calls.mock.callCount(),0)
})
test('Il canale HTTPS inoltra solo il timer della prova e chiude la connessione',async t=>{
 const socket=new EventTarget(),calls=[]
 let closed=false
 socket.accept=()=>{}
 socket.close=()=>{closed=true}
 socket.send=raw=>{
  const {topic,event}=JSON.parse(raw)
  calls.push(event)
  assert.equal(topic,'realtime:stadio-'+key)
  const emit=(channel,name,payload)=>socket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({
   topic:channel,event:'broadcast',payload:{event:name,payload}
  })}))
  const timer={running:true,ended:false,at:1,ms:410000,saved:9,ack:'123-4'}
  emit(topic+'x','timer',{...timer,ms:1})
  emit(topic,'campo',{...timer,ms:2})
  emit(topic,'timer',{...timer,ms:-3})
  emit(topic,'timer',{...timer,extra:'da escludere'})
 }
 t.mock.method(globalThis,'fetch',async()=>({webSocket:socket}))
 const response=await read()
 assert.deepEqual(await response.json(),{running:true,ended:false,at:1,ms:410000,saved:9,ack:'123-4'})
 assert.match(response.headers.get('cache-control'),/no-store/)
 assert.deepEqual(calls,['phx_join'])
 assert.ok(closed)
})
test('La richiesta interrotta chiude la lettura e un errore non invia conferme',async t=>{
 const ctrl=new AbortController()
 t.mock.method(globalThis,'fetch',async()=>{throw Error()})
 assert.equal((await read()).status,502)
 ctrl.abort()
 assert.equal((await read(key,origin,ctrl.signal)).status,204)
})
