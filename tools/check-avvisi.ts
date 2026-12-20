// Prova offline con canale fittizio. Non invia nulla alla rete.
import assert from 'node:assert/strict'
import webpush from 'npm:web-push@3.6.7'
import {notify,validDevice} from '../supabase/functions/avvisi/index.ts'
const env=(k:string)=>({SUPABASE_URL:'https://esempio.test',SUPABASE_ANON_KEY:'test',SUPABASE_SERVICE_ROLE_KEY:'server'} as Record<string,string>)[k]
const keys=webpush.generateVAPIDKeys()
const device={endpoint:'https://web.push.apple.com/prova',keys:{auth:'a'.repeat(22),p256dh:webpush.generateVAPIDKeys().publicKey}}
assert.ok(validDevice(device))
assert.ok(!validDevice({...device,endpoint:'https://esempio.test/altro'}))
let pushes=0,expired=false
const send=async(url:any,opt:any)=>{
 if(url==='https://esempio.test/auth/v1/user')return Response.json({id:'simulato'})
 if(url==='https://esempio.test/rest/v1/rpc/avvisi_privati'){
  const {utente,op}=JSON.parse(opt.body)
  assert.equal(utente,'simulato')
  if(op==='expired')expired=true
  return Response.json({devices:[device],keys,key:keys.publicKey,enabled:true})
 }
 assert.equal(url,device.endpoint)
 assert.equal(opt.redirect,'error')
 assert.ok(opt.body.byteLength>50)
 pushes++
 return new Response(null,{status:pushes===1?201:410})
}
const run=(op:string,auth=true)=>notify(new Request('https://esempio.test',{method:'POST',
 headers:auth?{authorization:'Bearer test'}:{},body:JSON.stringify({gid:2,op,mid:'m',device})}),env,send as typeof fetch)
assert.equal((await run('teams',false)).status,401)
assert.equal((await run('expired')).status,400)
assert.deepEqual(await (await run('state')).json(),{key:keys.publicKey,enabled:true})
assert.deepEqual(await (await run('teams')).json(),{total:1,accepted:1})
assert.deepEqual(await (await run('vote')).json(),{total:1,accepted:0})
assert.ok(expired)
console.log('OK Edge, autorizzazione, Web Push simulato e rimozione dispositivo scaduto')
