import {outcome} from './match.mjs?v=19'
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
  const w=.85**i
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
 const rows=past.slice(0,8).map((g,i)=>({
  ids:[...g.a,...g.b],split:g.a.length,target:(outcome(g)+1)/2,weight:.85**i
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
export function balancedOptions(data,players,{rules=[],rating,roles=[]}){
 if(players.length<4||players.length>16||players.length%2)throw Error('Servono da 4 a 16 presenti, in numero pari.')
 if(new Set(players).size!==players.length||players.some(id=>!Object.hasOwn(data.players,id)))throw Error('Controlla i presenti.')
 const past=Object.values(data.matches??{}).filter(g=>g.done).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8)
 const learned=learnedForm(past)
 const strengths=new Map(players.map(id=>[id,rating(id)+playerSignals(past,id)+learned(id)]))
 const pairs=new Map(players.map(id=>[id,new Map(players.map(other=>[other,pairEvidence(past,id,other)]))]))
 const options=[]
 const hi=players.length/2
 function split(a,b,index){
  if(a.length>hi||b.length>hi||violates(a,b,rules))return
  if(index<players.length){
   split([...a,players[index]],b,index+1)
   split(a,[...b,players[index]],index+1)
   return
  }
  const total=(arr,fn)=>arr.reduce((n,id)=>n+fn(id),0)
  const diff=fn=>Math.abs(total(a,fn)-total(b,fn))
  const chemistry=t=>t.reduce((n,id,i)=>n+t.slice(i+1).reduce((s,other)=>s+pairs.get(id).get(other),0),0)
  const cost=diff(id=>strengths.get(id))+roles.reduce((n,role)=>n+2*diff(id=>+(data.players[id].role===role)),0)+1.2*Math.abs(chemistry(a)-chemistry(b))
  options.push({a,b,cost})
 }
 split([players[0]],[],1)
 options.sort((a,b)=>a.cost-b.cost)
 if(!options.length)throw Error('Nessuna formazione rispetta tutte le incompatibilità con questi presenti.')
 return options.filter(o=>o.cost<=options[0].cost+6).slice(0,10).map(({a,b})=>({a,b}))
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
