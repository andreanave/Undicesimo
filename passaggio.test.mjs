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

import {daHome,ingresso,passiHome} from './passaggio.mjs'
import {campoMaps} from './rosa.mjs'
const pagina=(path='',fase='passaggio')=>destinazione(new URL('https://andreanave.github.io/Undicesimo/'+path),fase)
function memoria(values={}){
 return Object.assign(Object.create({
  getItem(key){return this[key]??null},
  setItem(key,value){this[key]=value}
 }),values)
}
function prova(target,storage,opzioni={}){
 const esiti=[]
 ingresso(target,{storage,...opzioni},x=>esiti.push(x),href=>esiti.push(href))
 return esiti
}
test('Campo di ciascuna gara codificato in Maps, nessun link senza luogo',()=>{
 const luogo='Palazzetto Città & Sport #2 + 3'
 const url=new URL(campoMaps(' '+luogo+' '))
 assert.equal(url.origin+url.pathname,'https://www.google.com/maps/search/')
 assert.deepEqual([...url.searchParams],[['api','1'],['query',luogo]])
 for(const x of [undefined,null,'  '])assert.equal(campoMaps(x),'')
})
test('Entrambe le modalità Home mostrano i quattro passi senza salto',()=>{
 for(const browser of [{navigator:{standalone:true}},{navigator:{},matchMedia:q=>({matches:q==='(display-mode: standalone)'})}]){
  const [avviso]=prova(pagina(),memoria(),{home:daHome(browser)})
  assert.equal(avviso.home,true)
 }
 assert.equal(passiHome.length,4)
 assert.match(passiHome.join(' '),/nome utente.*Safari.*Home.*vecchia icona/)
 assert.deepEqual(prova(pagina(),memoria()),[pagina().href])
})
test('Referto o azioni salvate impediscono il salto anche dopo il primo avviso',()=>{
 for(const dati of [{'undicesimo-referto:partita':'{}'},{'undicesimo:cronaca:registro':'{"events":[0]}'},{'undicesimo-polso-g2:partita':'[1]'}]){
  const storage=memoria(dati)
  assert.equal(prova(pagina(),storage)[0].bozza,true)
  assert.deepEqual(prova(pagina(),storage),[])
 }
})
test('Un solo avviso al giorno condiviso fra le pagine nello stesso archivio',()=>{
 const storage=memoria()
 const oggi=new Date(2026,11,31,23,59)
 assert.equal(prova(pagina('','avviso'),storage,{oggi}).length,1)
 assert.deepEqual(prova(pagina('gruppo.html','avviso'),storage,{oggi}),[])
 assert.equal(prova(pagina('','avviso'),storage,{oggi:new Date(2027,0,1)}).length,1)
})
test('Segnapunti attende la gara e tace con azioni anche solo in memoria o nel registro tempi',()=>{
 const partita='undicesimo-polso-g2:attuale',polso=pagina('polso.html')
 const storage=memoria({[partita]:'[0]'})
 assert.deepEqual(prova(polso,storage),[])
 assert.deepEqual(prova(polso,storage,{partita}),[])
 storage[partita]='[]'
 storage[partita+'-tempi']='{"events":[1]}'
 assert.deepEqual(prova(polso,storage,{partita}),[])
 delete storage[partita+'-tempi']
 assert.deepEqual(prova(polso,storage,{partita,inCorso:()=>true}),[])
 assert.equal(prova(polso,storage,{partita})[0].polso,true)
})
test('Il referto confermato libera solo la cronaca corrispondente e solo finché resta invariata',()=>{
 const key='undicesimo:cronaca:esempio',log='{"events":[0,3],"rev":12}'
 const storage=memoria({[key]:log,['undicesimo:confermato:'+key]:log})
 assert.deepEqual(prova(pagina(),storage),[pagina().href])
 storage[key]='{"events":[0,3,4],"rev":13}'
 assert.equal(prova(pagina(),storage)[0].bozza,true)
 storage[key]=log
 storage['undicesimo-referto:altra']='{}'
 assert.deepEqual(prova(pagina(),storage),[])
})
