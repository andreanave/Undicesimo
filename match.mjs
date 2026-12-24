// Il referto usa sempre gli ID della formazione, anche quando si detta un soprannome.
export const startingRating=50
export const shiftMinutes=6

export function migrateLocal(saved){
 if(!saved)return saved
 const players=Object.values(saved.data.players??{})
 if(saved.ratingVersion!==2){
  for(const player of players){
   player.base=startingRating
   if(player.role==='Portiere')player.role='Da definire'
  }
  saved.ratingVersion=2
 }
 if(saved.avatarVersion===undefined){
  // Gli avatar di prova erano modificabili da qualsiasi profilo.
  for(const player of players)delete player.face
  saved.avatarVersion=1
 }
 return saved
}

export function keeperShifts({a,b}){
 return a.map((white,i)=>({
  white, black:b[i], from:i*shiftMinutes, to:(i+1)*shiftMinutes
 }))
}

const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/[,.!?:#]/g,' ').replace(/\s+/g,' ').trim()

export function readNotes(text,match,players){
 const participants=[...match.a,...match.b]
 function findPlayer(value){
  const key=value.trim().replace(/^(?:di |numero |maglia )+/,'')
  const candidates=participants.filter(id=>clean(players[id].name)===key||
   (players[id].number && String(players[id].number)===key))
  if(!key||candidates.length!==1)throw Error('Indica un nome completo o il numero di maglia.')
  return candidates[0]
 }
 const events=[]
 const lines=text.split(/[\n;]+/).map(line=>line.trim()).filter(Boolean)
 if(!lines.length)throw Error('Inserisci almeno un’azione.')
 for(const [index,line] of lines.entries()){
  try{
   const action=clean(line.replace(/^[\s•–*-]+/,'')).replace(/\bgoal\b/g,'gol')
   if(action.startsWith('assist ')){
    events.push({scorer:null,assist:findPlayer(action.slice(7))})
    continue
   }
   const parsed=/^gol (.+?)(?: (?:su |e )?assist (.+))?$/.exec(action)
   if(!parsed)throw Error('Inizia con “Gol” o “Assist”. Usa una riga per azione.')
   const scorer=findPlayer(parsed[1])
   const assist=parsed[2]?findPlayer(parsed[2]):null
   if(assist && (assist===scorer || match.a.includes(assist)!==match.a.includes(scorer))){
    throw Error('L’assist deve essere di un compagno del marcatore.')
   }
   events.push({scorer,assist})
  }catch(e){throw Error('Riga '+(index+1)+' · '+e.message)}
 }
 return events
}

export function recordedScore(match,rows){
 return [match.a,match.b].map(team=>{
  let goals=0,assists=0
  for(const id of team){
   const [g,a]=rows[id]
   if(![g,a].every(v=>Number.isInteger(v)&&v>=0&&v<=99))throw Error('Verifica i valori del referto.')
   goals+=g
   assists+=a
  }
  if(assists>goals||team.some(id=>rows[id][1]>goals-rows[id][0])){
   throw Error('Controlla gli assist. Ogni gol può avere un solo assist, di un compagno.')
  }
  return goals
 })
}

export const legacyCategories={
 mvp:'MVP',
 defence:'Difesa e parate',
 teamwork:'Gioco di squadra'
}
export const categories={
 mvp:'MVP', defence:'Difesa', running:'Polmoni d’acciaio',
 teamwork:'Gioco di squadra', keeper:'Parata decisiva', playmaker:'Regia', sprint:'Scatto'
}
// Le categorie del gruppo sono indipendenti dalla scheda storica della demo.
export const surveyCategories={
 mvp:'MVP', defence:'Miglior difensore', attack:'Miglior attaccante',
 playmaker:'Miglior regista', keeper:'Miglior portiere'
}
export const funCategories={orbit:'In orbita',oscar:'Premio Oscar',pizza:'Terzo tempo'}
const ballotCategories={...categories,...funCategories}
export const surveyPoints=key=>key==='mvp' ? .5 : Object.hasOwn(surveyCategories,key) ? .25 : 0
export const awardPoints=key=>key==='mvp'?1:Object.hasOwn(categories,key) ? .5 : 0
export const usesBallot=game=>game.scoring===3||game.scoring===2
export const categoryCounts=(game,key)=>key==='mvp'?game.tally:game.judgments?.[key]
export function teamWinner(team,counts={}){
 const high=Math.max(...team.map(id=>counts[id]??0))
 const leaders=team.filter(id=>counts[id]===high)
 return high>0&&leaders.length===1?leaders[0]:null
}
export const recipients=value=>Array.isArray(value)?value:typeof value==='string'?[value]:[]
export const sharedPoints=key=>key==='mvp'?.25:.15
export function actionPoints(game,id){
 if(game.pointsRule!=='shared-31'||game.scoring!==6||!Array.isArray(game.score))return 0
 const row=game.stats?.[id]
 return Math.min(1.5,.25*[0,1].reduce((n,k)=>n+(Number.isInteger(row?.[k])&&row[k]>0?row[k]:0),0))
}
export function awardsFor(game,id,group=game.scoring===6?surveyCategories:categories){
 if(game.scoring===6&&['closed','applied','skipped'].includes(game.poll?.phase)){
  const side=game.a.includes(id)?'a':'b'
  return Object.keys(group).filter(key=>Object.hasOwn(surveyCategories,key)&&recipients(game.poll.awards?.[key+'-'+side]).includes(id))
 }
 if(game.scoring!==3||!game.tally)return []
 const team=game.a.includes(id)?game.a:game.b
 return Object.keys(group).filter(key=>teamWinner(team,categoryCounts(game,key))===id)
}

const participantsOf=game=>[...game.a,...game.b]
export function submitBallot(game,box,player,{goals,...choices}){
 const participants=participantsOf(game)
 if(!game.done||!usesBallot(game)||game.tally)throw Error('Votazione non disponibile.')
 if(!participants.includes(player))throw Error('Votano solo i partecipanti.')
 if(box?.claims[player]!==undefined)throw Error('Hai già inviato la scheda.')
 if(!Number.isInteger(goals)||goals<0||goals>99)throw Error('Controlla i gol dichiarati.')
 const next=structuredClone(box??{claims:{},counts:{}})
 const paired=game.scoring===3
 for(const [field,candidate] of Object.entries(choices)){
  const [key,side]=field.split('-')
  const valid=paired
   ? Object.hasOwn(ballotCategories,key)&&['a','b'].includes(side)&&field===key+'-'+side
   : Object.hasOwn(legacyCategories,field)
  if(!valid)throw Error('Voce della scheda non valida.')
  if(candidate==='')continue
  const allowed=paired?game[side]:participants
  if(candidate===player||!allowed.includes(candidate))throw Error('Scegli un altro partecipante della squadra indicata.')
  const counts=next.counts[key]??={}
  counts[candidate]=(counts[candidate]??0)+1
 }
 next.claims[player]=goals
 return next
}

export function discrepancies(game,box){
 return participantsOf(game).filter(id=>box?.claims[id]!==undefined&&box.claims[id]!==game.stats[id][0])
}

export function finalize(game,box,decisions){
 if(!game.done||!usesBallot(game)||game.tally)throw Error('Votazione non disponibile.')
 const stats=structuredClone(game.stats)
 for(const id of discrepancies(game,box)){
  if(!['report','claim'].includes(decisions[id]))throw Error('Controlla tutte le differenze.')
  if(decisions[id]==='claim')stats[id][0]=box.claims[id]
 }
 if(decisions.clearAssists)for(const id of participantsOf(game))stats[id][1]=0
 const score=recordedScore(game,stats)
 const totals=key=>Object.fromEntries(participantsOf(game).map(id=>[id,box?.counts[key]?.[id]??0]))
 const keys=Object.keys(game.scoring===3?categories:legacyCategories)
 const judgments=Object.fromEntries(keys.filter(key=>key!=='mvp').map(key=>[key,totals(key)]))
 if(game.scoring===3){
  for(const key of Object.keys(funCategories))if(box?.counts[key])judgments[key]=totals(key)
 }
 return {stats,score,tally:totals('mvp'),judgments}
}

// Dal formato 5 il risultato può essere noto anche senza tabellino.
export const modernScoring=scoring=>scoring===5||scoring===6
export const reportScoring=game=>game.scoring===4||game.scoring===5?game.scoring:6
export const directReport=game=>game.scoring===4||modernScoring(game.scoring)
export const outcomeOnly=game=>modernScoring(game.scoring)&&game.score===null
export const outcome=game=>outcomeOnly(game)?game.outcome:Math.sign(game.score[0]-game.score[1])
export function resultLabel(game){
 if(!outcomeOnly(game))return 'Bianchi '+game.score.join(' – ')+' Neri'
 return game.outcome===1?'Vittoria Bianchi':game.outcome===-1?'Vittoria Neri':'Pareggio'
}
function checkTeams(match){
 if(match.done&&!directReport(match))throw Error('Il referto usa un altro formato.')
 const players=participantsOf(match)
 if(!match.a.length||match.a.length!==match.b.length||new Set(players).size!==players.length)throw Error('Controlla le formazioni.')
 return players
}
export function publishOutcome(match,side){
 checkTeams(match)
 if(reportScoring(match)===4)throw Error('Questo referto storico richiede i conteggi.')
 if(!['a','b','draw'].includes(side))throw Error('Scegli una squadra o il pareggio.')
 const stats=outcomeOnly(match)?match.stats??null:null
 return {done:true,scoring:reportScoring(match),outcome:side==='a'?1:side==='b'?-1:0,score:null,stats}
}
export function publishReport(match,rows){
 const players=checkTeams(match)
 if(Object.keys(rows).length!==players.length||players.some(id=>!Array.isArray(rows[id])))throw Error('Controlla le formazioni.')
 const score=recordedScore(match,rows)
 const stats=Object.fromEntries(players.map(id=>[id,[rows[id][0],rows[id][1],0,0]]))
 return {stats,score,done:true,scoring:reportScoring(match),outcome:Math.sign(score[0]-score[1])}
}

// Frammento privato di anteprima. I due gruppi devono corrispondere alle formazioni salvate.
export function reportDraft(match,parts){
 if(match.done||parts.length!==2)throw Error('Bozza non disponibile.')
 const rows={}
 for(const [index,team] of [match.a,match.b].entries()){
  const entries=parts[index].split(',')
  if(team.length!==entries.length)throw Error('Formazioni diverse dalla bozza.')
  for(const entry of entries){
   const fields=/^([a-zA-Z0-9_-]+):([0-9]{1,2}):([0-9]{1,2})$/.exec(entry)
   if(!fields||!team.includes(fields[1])||Object.hasOwn(rows,fields[1]))throw Error('Controlla giocatori e squadre della bozza.')
   rows[fields[1]]=[Number(fields[2]),Number(fields[3])]
  }
 }
 return publishReport(match,rows).stats
}

export function awardBonus(game,id,preview=false){
 if(game.scoring!==6||(!preview&&game.poll?.phase!=='applied'))return 0
 const side=game.a.includes(id)?'a':'b'
 const values=awardsFor(game,id).map(key=>Array.isArray(game.poll.awards[key+'-'+side])?sharedPoints(key):surveyPoints(key))
 return game.awardRule==='majority-sum'?Math.round(values.reduce((sum,v)=>sum+v*100,0))/100:Math.max(0,...values)
}
export function totalBonus(game,id,preview=false){
 const include=preview||game.poll?.phase==='applied'||(!game.poll&&game.done&&game.surveyEnabled===false)
 return Math.round(100*(awardBonus(game,id,preview)+(include?actionPoints(game,id):0)))/100
}
export function contribution({result,row,votes,marks,scoring,awards=[],bonus=0}){
 if(scoring===6)return Math.round(100*((result>0?1:result<0?-1:0)+bonus))/100
 if(scoring===5)return result>0?1:0
 if(scoring===4)return result+Math.min(1.5,row[0]*.5)+row[1]*.25
 if(scoring===3)return result+Math.min(1.5,row[0]*.5)+awards.reduce((sum,key)=>sum+awardPoints(key),0)
 if(scoring===2)return result+Math.min(1.5,row[0]*.5)+Math.min(1.5,votes*.5)+Math.min(1.5,marks*.5)
 // I referti precedenti conservano la formula con cui sono stati registrati.
 const actions=Math.min(3,row[0]*.85+row[1]*.75+row[2]*.23+row[3]*.43)
 return result*1.6+actions-1+Math.min(2,votes*.65)
}

// L'ingresso sostituisce un solo ID, mantenendo colore, ordine e turno in porta.
export function withSubstitute(state,mid,outgoing,incoming){
 const match=state.data.matches[mid]
 if(!match||match.done||state.data.active!==mid)throw Error('La partita non è aperta.')
 const side=['a','b'].find(key=>match[key].includes(outgoing))
 if(!side||!Object.hasOwn(state.data.players,incoming)||participantsOf(match).includes(incoming)){
  throw Error('Scegli un convocato e un sostituto fuori dalle due squadre.')
 }
 const copy=structuredClone(state)
 const team=copy.data.matches[mid][side]
 team[team.indexOf(outgoing)]=incoming
 const replies=copy.responses[mid]??={}
 replies[outgoing]='no'
 replies[incoming]='yes'
 return copy
}
