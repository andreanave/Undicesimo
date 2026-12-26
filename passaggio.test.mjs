import test from 'node:test'
import assert from 'node:assert/strict'
import {destinazione} from './passaggio.mjs'
test('Passaggio spento e percorsi chiusi fuori dal vecchio sito',()=>{
 const old=new URL('https://andreanave.github.io/Undicesimo/gruppo.html?gruppo=2#attiva/esempio')
 assert.equal(destinazione(old),null)
 for(const path of ['/','/Undicesimo/altra','https://undicesimo.navelab.it/Undicesimo/','https://esempio.invalid/Undicesimo/']){
  assert.equal(destinazione(new URL(path,old),'passaggio'),null)
 }
 assert.equal(destinazione(old,'avviso').automatico,false)
 assert.equal(destinazione(old,'passaggio').href,'https://undicesimo.navelab.it/gruppo?gruppo=2#attiva/esempio')
 assert.equal(destinazione(old,'passaggio').automatico,true)
 assert.equal(destinazione(new URL('polso.html',old),'passaggio').automatico,false)
})
