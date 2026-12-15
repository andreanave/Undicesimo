import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loginId} from './username.mjs'

test('Nome utente normalizzato senza modificare i separatori',()=>{
  assert.equal(loginId('  Marco_7-FC '),'marco_7-fc@undicesimo.invalid')
  assert.equal(loginId('A12'),'a12@undicesimo.invalid')
  assert.equal(loginId('a'.repeat(24)), 'a'.repeat(24)+'@undicesimo.invalid')
})
test('L’indirizzo completo usa il proprio dominio e non crea una seconda identità',()=>{
  assert.equal(loginId('  Player+5@Example.ORG '),'player+5@example.org')
  assert.equal(loginId('marco@undicesimo.invalid'),loginId('marco'))
  assert.notEqual(loginId('marco@example.org'),loginId('marco'))
})
test('Il modulo rifiuta indirizzi incompleti o nomi non validi',()=>{
  for(const name of ['','ab','a'.repeat(25),'a b','ab@','a@@example.org','a@.example.org','a b@example.org','@example.org','a@b.','con.accentò','_abc','-abc','abc+tag']){
    assert.throws(()=>loginId(name))
  }
})
