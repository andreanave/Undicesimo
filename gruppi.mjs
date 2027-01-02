import {game,nextDate,roles} from './engine.mjs?v=37.18'
import {startingRating} from './match.mjs?v=31'

// Solo dati pubblici della rosa. Le credenziali rimangono nel flusso di accesso.
export const shirtName=player=>player.nickname?.trim()||player.name
export const preferredRole=player=>roles.includes(player.role)?player.role:'Da definire'

const departments={attack:'Attaccante',playmaker:'Centrocampista',defence:'Difensore',keeper:'Portiere'}
export const roleThreshold=3
export function effectiveRole({games,axes}){
 if(games<roleThreshold)return null
 const ranked=axes.filter(a=>Object.hasOwn(departments,a.key)&&a.value>startingRating)
  .sort((a,b)=>b.value-a.value)
 if(!ranked.length||ranked[0].value===ranked[1]?.value)return null
 const {key,label,value}=ranked[0]
 return {role:departments[key],label,value}
}

export const days=['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato']

// Gli orari sono quelli locali del campo. Usare giorni di calendario anche al cambio d'ora.
export function weeklyGame(settings,previous,today=nextDate()){
 const start=previous?.date>=today?previous.date:today
 const date=new Date(start+'T12:00:00Z')
 const diff=(settings.day-date.getUTCDay()+7)%7
 date.setUTCDate(date.getUTCDate()+(diff||(start===previous?.date?7:0)))
 return {...game(date.toISOString().slice(0,10)),time:settings.time,place:settings.place,size:previous?.size||10}
}

export function takenNumbers(players,id){
 return new Set(Object.entries(players).filter(([pid,p])=>id!==pid&&p.number).map(([,p])=>Number(p.number)))
}

export function shirtNumber(raw,players,id){
 if(!raw)return null
 if(!/^[1-9][0-9]?$/.test(raw))throw Error('Scegli un numero da 1 a 99.')
 if(takenNumbers(players,id).has(+raw))throw Error('Numero di maglia già assegnato nel gruppo.')
 return +raw
}

export function speciality(history){
 const labels={attack:'Attacco',playmaker:'Regia',defence:'Difesa',keeper:'Porta'}
 const counts=Object.fromEntries(Object.keys(labels).map(key=>[key,history.filter(g=>g.scoring===6&&g.awards.includes(key)).length]))
 const top=Math.max(...Object.values(counts))
 if(!top)return ''
 return Object.keys(labels).filter(key=>counts[key]===top).map(key=>labels[key]).join(' · ')
}
