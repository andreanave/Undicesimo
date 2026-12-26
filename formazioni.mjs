import {outcome,modernScoring,recipients} from './match.mjs?v=31'
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim()
export function parseAttendance(text,players,count){
 const rows=text.split(/[\r\n;,]+/).map(s=>s.trim()).filter(Boolean)
 if(rows.length!==count)throw Error('Inserisci '+count+' presenti, un nome per riga.')
 const used=new Set()
 return rows.map((row,index)=>{
  const raw=row.replace(/^(?:[-–•]\s*|\d+[.)]\s+)/,'')
  const key=normalize(raw)
  const number=/^(?:#|maglia\s+)(\d+)$/.exec(key)
  const matches=Object.entries(players).filter(([,p])=>number?p.number!=null&&Number(number[1])>0&&Number(number[1])===Number(p.number):key&&[p.name,p.nickname].some(n=>normalize(n)===key))
  if(matches.length!==1)throw Error('Riga '+(index+1)+': '+(matches.length?'nome ambiguo. Usa il nome completo o #numero di maglia.':'nessun giocatore trovato. Usa il nome completo o #numero di maglia.'))
  const id=matches[0][0]
  if(used.has(id))throw Error('Giocatore ripetuto alla riga '+(index+1)+'.')
  used.add(id)
  return id
 })
}
const violates=(a,b,rules)=>rules.some(([x,y])=>(a.includes(x)&&a.includes(y))||(b.includes(x)&&b.includes(y)))
export function checkPairRules({a,b},rules){
 if(violates(a,b,rules))throw Error('La formazione viola una regola di incompatibilità.')
}
export function pairEvidence(past,id,other){
 let weight=0,net=0
 past.forEach((g,i)=>{
  const side=[g.a,g.b].findIndex(t=>t.includes(id)&&t.includes(other))
  if(side<0)return
  const w=.92**i
  weight+=w
  net+=w*outcome(g)*(side? -1:1)
 })
 return net/(weight+4)
}
export function playerSignals(past,id){
 let count=0,sum=0
 for(const g of past){
  const group=[...g.a,...g.b]
  if(!group.includes(id)||!group.every(p=>Array.isArray(g.stats?.[p])&&g.stats[p].slice(0,2).length===2&&g.stats[p].slice(0,2).every(v=>Number.isFinite(v)&&v>=0)))continue
  const [goals,assists]=g.stats[id]
  sum+=Math.min(3,goals)*.8+Math.min(3,assists)*.45
  count++
 }
 return sum/(count+3)
}
// Regressione logistica regolarizzata. Una riga per gara, un coefficiente per giocatore.
// Il contributo alla proposta è limitato per non sovrastimare pochi risultati.
export function learnedForm(past){
 const rows=past.slice(0,24).map((g,i)=>({
  ids:[...g.a,...g.b],split:g.a.length,target:(outcome(g)+1)/2,weight:.92**i
 }))
 const weights=new Map()
 for(let step=0;step<40;step++){
  const gradient=new Map()
  for(const row of rows){
   const sign=i=>i<row.split?1:-1
   const margin=row.ids.reduce((sum,id,i)=>sum+sign(i)*(weights.get(id)||0),0)
   const error=row.weight*(row.target-1/(1+Math.exp(-margin)))
   row.ids.forEach((id,i)=>gradient.set(id,(gradient.get(id)||0)+sign(i)*error))
  }
  for(const [id,g] of gradient)weights.set(id,.91*(weights.get(id)||0)+.03*g)
 }
 return id=>Math.tanh(weights.get(id)||0)
}
export function automaticDraft(data,players,settings){
 const options=balancedOptions(data,[...players].sort(),settings)
 return options[0]
}
// I totali di carriera restano nel rating. Qui si confrontano i profili, senza
// aggiungere una seconda volta i punti per gol, assist o premi.
const sum=(team,fn)=>team.reduce((n,id)=>n+fn(id),0)
function complete(g){
 return Array.isArray(g.score)&&[g.a,g.b].every((side,i)=>
  side.every(id=>[0,1].every(k=>Number.isSafeInteger(g.stats?.[id]?.[k])&&g.stats[id][k]>=0))&&
  sum(side,id=>g.stats[id][0])===g.score[i]&&sum(side,id=>g.stats[id][1])<=g.score[i])
}
export function lineupModel(data,players,{rating,roles=[]}){
 const past=Object.values(data.matches??{}).filter(g=>g.done&&g.a?.length&&g.a.length===g.b?.length&&
  new Set([...g.a,...g.b]).size===g.a.length*2&&
  (Array.isArray(g.score)?g.score.length===2&&g.score.every(v=>Number.isSafeInteger(v)&&v>=0):
   g.score===null&&modernScoring(g.scoring)&&[-1,0,1].includes(g.outcome))&&
  players.some(id=>g.a.includes(id)||g.b.includes(id)))
  .sort((a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||''))).slice(0,24)
 const form=learnedForm(past),reports=new Set(past.filter(complete))
 const profile=new Map(players.map(id=>{
  let games=0,records=0,goals=0,assists=0,won=0
  const axes=[0,0,0,0],keys=['attack','playmaker','defence','keeper']
  let observed=0,judged=0
  past.forEach((g,i)=>{
   const side=g.a.includes(id)?'a':g.b.includes(id)?'b':null
   if(!side)return
   games++
   if(outcome(g)*(side==='a'?1:-1)>0)won++
   const weight=.92**i
   if(reports.has(g)){
    const [gf,as]=g.stats[id]
    records++;goals+=gf;assists+=as;observed+=weight
    // Scarto dalla media dei compagni, neutro con schede mancanti.
    for(const k of [0,1]){
     const value=p=>Math.min(3,g.stats[p][k])
     axes[k]+=weight*(value(id)-sum(g[side],value)/g[side].length)/2
    }
   }
   if(g.scoring===6&&g.poll?.phase==='applied'){
    judged+=weight
    keys.forEach((key,k)=>{
     const winners=recipients(g.poll.awards?.[key+'-'+side])
     if(winners.includes(id))axes[k]+=weight/winners.length
    })
   }
  })
  return [id,{id,games,records,won,goals,assists,rating:rating(id),form:form(id),
   axes:axes.map((v,k)=>v/(3+judged+(k<2?observed:0)))}]
 }))
 const pairs=new Map(players.map(id=>[id,new Map(players.map(other=>[other,pairEvidence(past,id,other)]))]))
 function metrics(team){
  const list=team.map(id=>profile.get(id)).sort((a,b)=>b.rating-a.rating||a.id.localeCompare(b.id))
  const chemistry=sum(team,id=>sum(team,other=>other===id?0:pairs.get(id).get(other)))/(team.length-1)
  return {list,rating:sum(list,p=>p.rating),form:sum(list,p=>p.form),chemistry,
   rookies:sum(list,p=>+(p.games===0)),known:sum(list,p=>+(p.records>0)),
   // La profondità dello storico si satura a tre referti per giocatore.
   depth:sum(list,p=>Math.min(p.records,3)),
   roles:roles.map(role=>sum(team,id=>+(data.players[id].role===role))),
   axes:[0,1,2,3].map(i=>sum(list,p=>p.axes[i]))}
 }
 return ({a,b})=>{
  const left=metrics(a),right=metrics(b)
  const gap=k=>Math.abs(left[k]-right[k])
  const distance=(x,y)=>x.reduce((n,v,i)=>n+Math.abs(v-y[i]),0)
  const duels=distance(left.list.map(p=>p.rating),right.list.map(p=>p.rating))/a.length
  // A parità di rosa lo scarto minimo per un conteggio dispari è uno.
  const evidence=.65*gap('rookies')+.55*gap('known')+.15*gap('depth')
  const cost=evidence+gap('rating')+.6*duels+.9*gap('form')+.7*gap('chemistry')+
   .45*distance(left.roles,right.roles)+1.5*distance(left.axes,right.axes)
  return {left,right,cost,evidence,duels,games:past.length,reports:reports.size,
   coverage:players.filter(id=>profile.get(id).games>=3).length}
 }
}
export function balancedOptions(data,players,settings){
 const {rules=[]}=settings
 if(players.length<4||players.length>16||players.length%2)throw Error('Servono da 4 a 16 presenti, in numero pari.')
 if(new Set(players).size!==players.length||players.some(id=>!Object.hasOwn(data.players,id)))throw Error('Controlla i presenti.')
 players=[...players].sort()
 const evaluate=lineupModel(data,players,settings)
 const options=[]
 const hi=players.length/2
 function split(a,b,index){
  if(a.length>hi||b.length>hi||violates(a,b,rules))return
  if(index<players.length){
   split([...a,players[index]],b,index+1)
   split(a,[...b,players[index]],index+1)
   return
  }
  options.push({a,b,cost:evaluate({a,b}).cost})
 }
 split([players[0]],[],1)
 options.sort((a,b)=>a.cost-b.cost)
 if(!options.length)throw Error('Nessuna formazione rispetta tutte le incompatibilità con questi presenti.')
 const best=options[0]
 // Preferire una seconda idea che cambi almeno due coppie, se altrettanto valida.
 const close=options.slice(1).filter(o=>o.cost<=best.cost+1)
 const alternative=close.find(o=>{
  const n=o.a.filter(id=>best.a.includes(id)).length
  return Math.min(n,hi-n)>=2&&o.cost<=best.cost+.5
 })??close[0]
 return [best,alternative].filter(Boolean).map(({a,b})=>({a,b}))
}

// Anteprima privata del campo. Mantiene i colori già assegnati quando possibile.
export function provisionalTeams(match,group,rules,rating){
 if(group.length<2||group.length>Math.min(match.size,16)||new Set(group).size!==group.length)return null
 const limit=Math.ceil(group.length/2)
 const keep=side=>match[side].filter(id=>group.includes(id))
 const a=keep('a'),b=keep('b')
 const players=[...new Set([...a,...b,...group])]
 const scores=new Map(players.map(id=>[id,rating(id)]))
 let best=null,changes=Infinity,gap=Infinity
 function split(left,right,moved){
  if(moved>changes||left.length>limit||right.length>limit||violates(left,right,rules))return
  const i=left.length+right.length
  if(i<players.length){
   const id=players[i]
   split([...left,id],right,moved+Number(b.includes(id)))
   split(left,[...right,id],moved+Number(a.includes(id)))
   return
  }
  const avg=team=>team.reduce((total,id)=>total+scores.get(id),0)/team.length
  const diff=Math.abs(avg(left)-avg(right))
  if(moved<changes||diff<gap){
   best={a:left,b:right}
   changes=moved
   gap=diff
  }
 }
 split([],[],0)
 return best
}
