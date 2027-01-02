import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loginId,firstPassword,inviteToken,invitePassword,checkPassword} from './access.mjs'

test('Due identità separate e nomi con punto, senza email personale',()=>{
 assert.equal(loginId('  Sam.Rossi '),'sam.rossi@undicesimo.invalid')
 assert.notEqual(loginId('staff.rossi'),loginId('sam.rossi'))
 for(const id of ['','a','a..b','user@host.it','123','.nome','con spazio','nome.'])assert.throws(()=>loginId(id))
})
test('Si raddoppia il numero delle sole lettere',()=>{
 assert.equal(firstPassword('Alex.Campanile','Test'),'Test26')
 assert.equal(firstPassword('Staff.Prova','Test'),'Test20')
 assert.equal(firstPassword('Jo-E_9.4','Test'),'Test6')
})
test('Ogni link produce una credenziale distinta anche a parità di lunghezza',async()=>{
 const token=inviteToken()
 const a=await invitePassword(token,'Sam.Verdi','Test16')
 assert.match(a,/^[a-f0-9]{64}$/)
 assert.equal(a,await invitePassword(token,'sam.verdi','Test16'))
 assert.notEqual(a,await invitePassword(token,'Sam.Rossi','Test16'))
 assert.notEqual(a,await invitePassword(inviteToken(),'Sam.Verdi','Test16'))
 assert.notEqual(a,await invitePassword(token,'Sam.Verdi','test16'))
 await assert.rejects(invitePassword('','Sam.Verdi','Test16'))
})
test('Una password di sei caratteri con maiuscola, cifra e simbolo è valida',()=>{
 for(const a of ['Gira2!','ABcd9#','12_45A','Città1?','Sale8€','Palla4.','Èbcde1😀','A1'+'1!'.repeat(35)])checkPassword(a,a)
})
test('Il cambio indica i requisiti mancanti senza confondere spazi e lettere accentate con simboli',()=>{
 for(const [a,reason] of [['ab1!c',/6 caratteri/],['abc1😀',/6 caratteri/],['abcdef!',/numero/],['abcde2!',/maiuscola/],['Abcde2',/simbolo/],['Àbcd1 ',/simbolo/],['ü'.repeat(36)+'1!',/72 byte/]]){
  assert.throws(()=>checkPassword(a,a),reason)
 }
 assert.throws(()=>checkPassword('Abcdef2!','Abcdef2?'),/coincidono/)
})

test('Sul sito il gruppo richiede sempre accesso. La demo è esplicita e solo locale',async()=>{
 const {isDemo}=await import('./config.js')
 for(const path of ['/','/index.html','/gruppo.html']){
  for(const query of ['','?demo=1'])assert.equal(isDemo(new URL('https://example.org'+path+query)),false)
 }
 for(const host of ['localhost','127.0.0.1','[::1]']){
  assert.equal(isDemo(new URL('http://'+host+':3000/')),false)
  assert.equal(isDemo(new URL('http://'+host+':3000/?demo=1')),true)
 }
})
