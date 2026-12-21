import test from 'node:test'
import assert from 'node:assert/strict'
import {skillProfile} from './engine.mjs'
import {weeklyGame,shirtNumber,speciality,shirtName,preferredRole,effectiveRole} from './gruppi.mjs'
const settings={day:3,time:'20:00',place:'Aurora'}
test('Il turno fisso sopravvive a cambi di campo, rinvii e cambio d’ora',()=>{
 const previous={date:'2030-03-26',size:10,time:'19:30',place:'Temporaneo'}
 const next=weeklyGame(settings,previous,'2030-03-31')
 assert.equal(next.date,'2030-04-03')
 assert.equal(next.place,settings.place)
 assert.equal(next.time,'20:00')
 assert.equal(weeklyGame(settings,next,next.date).date,'2030-04-10')
 assert.equal(weeklyGame(settings,null,next.date).date,next.date)
})
test('Il numero è libero nel gruppo giusto e riutilizzabile dallo stesso giocatore',()=>{
 const players={a:{number:4},b:{number:null},c:{number:7}}
 assert.equal(shirtNumber('4',players,'a'),4)
 assert.throws(()=>shirtNumber('7',players,'a'),/già assegnato/)
 for(const value of ['0','04','4.5','2e1','100','+7'])assert.throws(()=>shirtNumber(value,players,'a'))
 assert.equal(shirtNumber('7',{a:players.a},'a'),7)
})
test('Specialità dai soli premi di reparto, anche a pari merito',()=>{
 const history=[{scoring:6,awards:['mvp']}]
 assert.equal(speciality(history),'')
 history.push({scoring:6,awards:['keeper','playmaker']})
 assert.equal(speciality(history),'Regia · Porta')
 history.push({scoring:6,awards:['keeper']})
 assert.equal(speciality(history),'Porta')
})

test('La maglia usa solo dati pubblici e la preferenza non dipende dal nome',()=>{
 const player={username:'Account.privato',name:'Ala',nickname:' Drago ',role:'Centrocampista'}
 assert.equal(shirtName(player),'Drago')
 assert.equal(preferredRole(player),'Centrocampista')
 assert.equal(shirtName({...player,nickname:'   '}),'Ala')
 assert.equal(preferredRole({...player,role:'Ala'}),'Da definire')
 assert.equal(preferredRole({}),'Da definire')
})

test('Un risultato o due gare valutate non bastano a definire il ruolo',()=>{
 const scored={scoring:6,evaluated:false,complete:true,row:[3,0],awards:[]}
 const result={scoring:6,complete:false,result:1,awards:[]}
 assert.equal(effectiveRole(skillProfile([result,scored,scored])),null)
 assert.equal(effectiveRole(skillProfile([scored,scored,scored])).role,'Attaccante')
})

test('Il ruolo effettivo segue le abilità senza premiare un pareggio o la sola velocità',()=>{
 const game={scoring:6,evaluated:true,awards:[]}
 for(const [key,role] of Object.entries({attack:'Attaccante',playmaker:'Centrocampista',defence:'Difensore',keeper:'Portiere'})){
  const skills=skillProfile([{...game,awards:[key]},game,game])
  assert.equal(effectiveRole(skills).role,role)
  assert.equal(effectiveRole(skills).value,62)
 }
 for(const awards of [[],['attack','playmaker'],['sprint'],['mvp']]){
  assert.equal(effectiveRole(skillProfile([{...game,awards},game,game])),null)
 }
})

test('La regia può prevalere anche se il ruolo preferito è un altro',()=>{
 const player={role:'Difensore'}
 const game={scoring:6,evaluated:false,complete:true,row:[0,1],awards:[]}
 const skills=skillProfile([...Array(8).fill(game),{...game,row:[3,0],awards:['attack']}])
 assert.equal(effectiveRole(skills).role,'Centrocampista')
 assert.equal(preferredRole(player),'Difensore')
})
