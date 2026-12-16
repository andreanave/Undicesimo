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
test('Cambio obbligatorio con conferma e limiti di lunghezza',()=>{
 for(const a of ['a'.repeat(13),'ü'.repeat(37)])assert.throws(()=>checkPassword(a,a))
 assert.throws(()=>checkPassword('a'.repeat(16),'b'.repeat(16)))
 checkPassword('a'.repeat(14),'a'.repeat(14))
})
