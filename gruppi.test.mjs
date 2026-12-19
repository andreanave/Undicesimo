import test from 'node:test'
import assert from 'node:assert/strict'
import {weeklyGame,shirtNumber,speciality} from './gruppi.mjs'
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
