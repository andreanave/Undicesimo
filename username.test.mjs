import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loginId} from './username.mjs'

test('Nome utente normalizzato senza modificare i separatori',()=>{
  assert.equal(loginId('  Marco_7-FC '),'marco_7-fc@undicesimo.invalid')
  assert.equal(loginId('A12'),'a12@undicesimo.invalid')
  assert.equal(loginId('a'.repeat(24)), 'a'.repeat(24)+'@undicesimo.invalid')
})
test('Il modulo non accetta indirizzi completi, spazi interni o alias ambigui',()=>{
  for(const name of ['','ab','a'.repeat(25),'a b','marco@undicesimo.invalid','con.accentò','_abc','-abc','abc+tag']){
    assert.throws(()=>loginId(name))
  }
})
