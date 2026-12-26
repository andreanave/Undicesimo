// Il codice identifica una formazione. Non fornisce diritti di scrittura.
export function teamCode(key,match){
 let code=2166136261
 const value=JSON.stringify([key,match.date,match.a,match.b])
 for(let i=0;i<value.length;i++)code=Math.imul(code^value.charCodeAt(i),16777619)
 return (code>>>0).toString(36)
}
function encode(bytes){
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decode(value){
 if(!/^[a-zA-Z0-9_-]+$/.test(value)||value.length>5000)throw Error('Link non valido.')
 return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
}
export function rosterLink(key,match,players){
 const names=[...match.a,...match.b].map(id=>players[id].name)
 return teamCode(key,match)+'.'+encode(new TextEncoder().encode(JSON.stringify(names)))
}
export function readRoster(hash){
 const parts=hash.split('.')
 if(parts.length!==2||!/^[a-z0-9]{1,7}$/.test(parts[0]))throw Error('Link incompleto.')
 const names=JSON.parse(new TextDecoder().decode(decode(parts[1])))
 if(!Array.isArray(names)||names.length<4||names.length>16||names.length%2||
    names.some(n=>typeof n!=='string'||!n.trim()||n.length>45))throw Error('Nomi non validi.')
 return {tag:parts[0],names}
}
export function counts(size,events){
 const rows=Array.from({length:size},()=>[0,0])
 for(const event of events){
  if(!Number.isInteger(event)||event<0||event>=size*2)throw Error('Azione non valida.')
  if(++rows[Math.floor(event/2)][event%2]>99)throw Error('Massimo 99.')
 }
 return rows
}
export function returnCode(tag,rows){
 return tag+'/'+encode(rows.flat())
}
export function readCounts(key,match,code){
 const parts=code.split('/')
 if(parts.length!==2||parts[0]!==teamCode(key,match))throw Error('Il codice appartiene a un’altra partita o formazione.')
 const ids=[...match.a,...match.b],values=decode(parts[1])
 if(values.length!==2*ids.length||values.some(n=>n>99))throw Error('Conteggi non validi.')
 return Object.fromEntries(ids.map((id,i)=>[id,[values[i*2],values[i*2+1],0,0]]))
}

// Un solo turno per entrambe le squadre. Il telefono pubblica il tempo giocato.
export const duration=3600000,turn=360000
export function matchTime(ms){
 const seconds=Math.floor(ms/1000)
 const fmt=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
 return {elapsed:fmt(seconds),round:Math.floor(ms/turn),last:ms>=duration-turn,
  remaining:fmt(ms>=duration?0:turn/1000-seconds%(turn/1000))}
}

// Il registro contiene solo indici della rosa e secondi di gioco, senza nomi.
export function checkLog(log,tag,size){
 if(!log||log.tag!==tag||!Number.isSafeInteger(log.rev)||log.rev<1||
    !Array.isArray(log.events)||log.events.length>size*198||
    !Array.isArray(log.times)||log.times.length!==log.events.length||
    log.times.some(t=>t!==null&&(!Number.isInteger(t)||t<0||t>3600)))throw Error('Registro non valido.')
 return counts(size,log.events)
}
export const minuteLabel=t=>t==null?'—':Math.min(60,1+Math.floor(t/60))+'′'

export function goalContext(events,names){return goalCue(events,names).line}
export function goalCue(events,names){
 const n=events.at(-1)
 if(n==null||n%2)return {key:'',line:''}
 const i=n/2,half=names.length/2,white=i<half
 const team=white?'Bianchi':'Neri',player=names[i]
 let margin=0,behind=false,personal=0
 for(const event of events){
  if(event%2)continue
  if(event===n)personal++
  margin+=(event/2<half)===white?1:-1
  if(margin<0)behind=true
 }
 const feat=personal===2?'Doppietta di '+player+'!':personal===3?'Tripletta di '+player+'!':''
 const score=margin===0?'Pareggio dei '+team+'!':margin===1&&behind?'Rimonta completata! '+team+' in vantaggio!':
  margin===1&&events.filter(e=>e%2===0).length>1?'Sorpasso dei '+team+'!':''
 const key=score?(margin===0?'equalizer':behind?'comeback':'lead'):personal===3?'hat':personal===2?'brace':''
 const line=[score,feat|| (score?'Gol di '+player+'!':'')].filter(Boolean).join(' ')
 return {key,line}
}
