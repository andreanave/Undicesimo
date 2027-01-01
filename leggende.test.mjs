import test from 'node:test'
import assert from 'node:assert/strict'
import {legendFields,updateLegends,legendOverall,legendInitials} from './leggende.mjs'

const memo={name:'Roberto Gialli',nickname:'Robo',speed:110,attack:105,skill1:'Gancio',skill2:'Rovesciata',memory:''}
test('Le statistiche delle leggende possono superare 99 e non toccano la rosa',()=>{
 const data={players:{a:{name:'Milo'}},matches:{},active:null}
 const before=structuredClone(data)
 updateLegends(data,'a',null,memo)
 assert.equal(legendOverall(data.legends.a),108)
 assert.equal(legendInitials(memo),'RG')
 assert.deepEqual(data,{...before,legends:{a:memo}})
 assert.throws(()=>updateLegends(data,'a',null,memo))
 assert.throws(()=>updateLegends(data,'b',null,{...memo,name:'  roberto   gialli '}))
 updateLegends(data,'a',memo,{...memo,face:{cut:1}})
 assert.throws(()=>updateLegends(data,'a',memo,null))
 updateLegends(data,'a',data.legends.a,null)
 assert.deepEqual(data,{...before,legends:{}})
})
test('Campi della leggenda obbligatori, valori interi da 1 a 120, ricordo facoltativo',()=>{
 assert.equal(legendFields({...memo,speed:'120'}).speed,120)
 for(const attack of [0,-5,121,12.5,'x'])assert.throws(()=>legendFields({...memo,attack}))
 for(const key of ['name','nickname','skill1','skill2'])assert.throws(()=>legendFields({...memo,[key]:' '}))
 assert.throws(()=>legendFields({...memo,memory:'a'.repeat(141)}))
})

test('La modifica dell’avatar conserva lo sfondo scelto per la leggenda',()=>{
 const data={}
 updateLegends(data,'a',null,{...memo,motif:'gazelle'})
 const p=data.legends.a
 updateLegends(data,'a',p,{...p,face:{cut:1}})
 assert.equal(data.legends.a.motif,'gazelle')
 assert.equal(legendFields({...memo,motif:'altro'}).motif,undefined)
})
