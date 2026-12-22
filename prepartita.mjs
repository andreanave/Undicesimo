// Solo identificativi della rosa. L'abilitazione al voto è sempre verificata dal server.
export function preMatch(game,players,responses,roster,final){
 const present=Object.keys(players).filter(id=>responses?.[id]==='yes')
 const eligible=present.filter(id=>roster.active.includes(id))
 const missing=present.filter(id=>!roster.active.includes(id))
 const teams=[...game.a??[],...game.b??[]]
 const aligned=teams.length===present.length&&new Set(teams).size===teams.length&&teams.every(id=>present.includes(id))
 const official=!!game.official&&aligned&&game.a?.length===5&&game.b?.length===5
 const short=Math.max(0,5-eligible.length)
 const open=official&&final?.phase==='open'
 const waiting=official&&final?.phase==='waiting'&&final.active===eligible.length
 const time=waiting?new Date(final.opens).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'}):''
 const vote=open?'Voto aperto':game.size!==10?'Solo per il 5 contro 5':
  !official?'Servono due squadre ufficiali da 5':
  !waiting?'Riapri per verificare il voto':
  short?(short===1?'Manca 1 accesso attivo':'Mancano '+short+' accessi attivi'):'Voto dalle '+time
 const lineup=game.official&&aligned?'Ufficiali':!aligned&&game.a?.length?'Da aggiornare':'Da confermare'
 return {present,missing,eligible,official,lineup,vote,ready:open||waiting&&!short}
}
export function inviteState(id,roster,now=Date.now()){
 if(roster.active?.includes(id))return 'Attivo'
 if(roster.linked.includes(id))return roster.active?'Accesso da completare':'Collegato'
 if(roster.exhausted?.includes(id))return 'Tentativi esauriti'
 const until=roster.pending[id]
 return !until?'Da invitare':new Date(until).getTime()<=now?'Link scaduto':'Invito valido'
}
