import {fixture} from './rosa.mjs'
import {state as s,local,connect,write,updateData,login,logout,reset,authorize,closeVote} from './store.js'
import {generate,stats,playerHistory,ids,roles,fields,game,nextDate} from './engine.mjs'
import {avatar,icon,jersey} from './art.js'
const $=sel=>document.querySelector(sel), main=$('main'), dialog=$('dialog')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const btn=(a,t,c='')=>`<button type="button" class="${c}" data-act="${esc(a)}">${t}</button>`
const title=(name,t)=>`<h2>${icon(name,23)}${t}</h2>`
const status={yes:'Presente',wait:'In attesa',no:'Assente'}
const tabs=['Panoramica','Giocatori','Partite','Classifica']
let view='squadre',page=location.hash==='#giocatori'?1:0,filter='all',variant=0,P,M,m,mid,timer
function toast(t){
 $('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',4200)
}
function fail(e){
 const message=e.message||String(e)
 if(!dialog.open)return toast(message)
 let error=dialog.querySelector(".error")||document.createElement("p")
 error.className="error";error.textContent=message;dialog.append(error);error.scrollIntoView()
}
function open(t,html,save,label='Salva'){
 dialog.innerHTML=`<div class="line"><h2>${t}</h2><button type="button" data-act="close" class="plain" aria-label="Chiudi">${icon('x')}</button></div><form>${html}${save?`<button class="primary wide">${label}</button>`:''}</form>`
 dialog.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  if(!save)return
  const b=e.submitter;b.disabled=true
  try{await save(Object.fromEntries(new FormData(e.target)));dialog.close()}catch(err){fail(err)}finally{b.disabled=false}
 }
 if(!dialog.open)dialog.showModal()
}
function date(g){
 const d=new Date(g.date+'T12:00:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})
 return d[0].toUpperCase()+d.slice(1)
}
const answer=id=>s.responses?.[mid]?.[id]||'wait'
const present=()=>Object.keys(P).filter(id=>answer(id)==='yes')
const score=id=>stats(s.data,id).rating
const chip=id=>`<span class="rating">${score(id)}</span>`
const name=id=>esc(P[id]?.name)
function person(id,end='',sub='',a='profile'){
 return btn(a+' '+id,`${avatar(P[id])}<span class="who">${name(id)}${id===s.me?' <small>Tu</small>':''}<em>${sub||P[id].role}</em></span>${end}`,'person')
}
function render(){
 P=s.data.players||{};M=s.data.matches||{}
 const hash=location.hash.slice(1)
 mid=Object.hasOwn(M,hash)?hash:s.data.active;m=M[mid]
 $('header').innerHTML=`<div class="wrap"><a class="brand" href="${esc(location.pathname)}"><img src="logo.svg" alt=""><span>Undicesimo<small>L’assistente delle tue partite</small></span></a>${s.gate?'':`<nav>${tabs.map((t,i)=>btn('page '+i,icon(['home','people','calendar','cup'][i])+t,page===i?'on':'')).join('')}</nav>${btn('account',avatar(P[s.me])+`<b>${esc(P[s.me]?.name||'Profilo')}</b>`+icon('down',16),'account')}`}</div>`
 if(s.gate){
  main.innerHTML=`<section class="gate"><h2>Accedi a Undicesimo</h2>${s.gate==='login'?btn('login','Accedi con Google','primary'):`<p>Invia il tuo nome all’organizzatore per collegare la scheda giocatore.</p><p>Il tuo codice è <strong>${s.uid}</strong></p>${btn('request','Richiedi accesso','primary')} ${btn('logout','Esci')}`}</section>`
  return
 }
 const list=Object.keys(P)
 main.innerHTML=[
  ()=>m?dashboard():`<section class="gate"><h2>Pronti a giocare?</h2>${s.admin?btn('new','Organizza la prima partita','primary'):'Nessuna partita in programma.'}</section>`,
  ()=>album(list),
  ()=>`<div class="line"><h1>Partite</h1>${s.admin&&(!M[s.data.active]||M[s.data.active].done)?btn('new',icon('plus')+'Nuova partita','primary'):''}</div><section>${Object.keys(M).sort((a,b)=>M[b].date.localeCompare(M[a].date)).map(k=>btn('match '+k,`<span class="who">${date(M[k])} ${M[k].date.slice(0,4)}<em>${esc(M[k].place)} · ${M[k].time}</em></span>${M[k].done?M[k].score.join(' – '):'In programma'}${icon('right')}`,'person')).join('')||'Nessuna partita'}</section>`,
  ()=>`<div class="line"><h1>Classifica</h1>${btn('rules','Come funziona?')}</div><section>${list.sort((a,b)=>score(b)-score(a)).map((id,i)=>{
   const r=stats(s.data,id)
   return person(id,chip(id),'#'+(i+1)+' · '+r.games+' partite · '+r.wins+' vittorie · '+r.totals[0]+' gol · '+r.mvp+' MVP')
  }).join('')||'Aggiungi giocatori alla rosa.'}</section>`
 ][page]()+`<footer>${local?btn('account','Demo locale · Cambia profilo','plain'):btn('account','Gestisci account','plain')}${btn('rules','Come funziona il rating?','plain')}</footer>`
}
function venue(g){
 const place=esc(g.place)
 return g.place===fixture.place
  ? `<a target="_blank" rel="noopener noreferrer" href="${esc(fixture.map)}" title="Apri il campo in Google Maps">${place}</a>`
  : place
}
function dashboard(){
 const count=present().length, me=answer(s.me)
 const players=Object.keys(P).filter(id=>filter==='all'||answer(id)===filter).sort((a,b)=>Object.keys(status).indexOf(answer(a))-Object.keys(status).indexOf(answer(b)))
 return `<div class="hero">
 <div class="kicker"><i></i>${m.done?'Partita conclusa':'Prossima partita'}${s.admin&&!m.done?btn('modify',icon('edit',15),'plain edit'):''}</div>
 <h1>${date(m)}</h1>
 <div class="meta"><span>${icon('clock',20)}${esc(m.time)}</span><span>${icon('pin',20)}${venue(m)}</span></div>
 <div class="actions">${m.done?btn('vote',icon('cup')+(m.tally?'Risultati MVP':'Vota MVP'),'primary'):s.me?btn('yes',icon('check')+'Ci sono',me==='yes'?'primary':'')+btn('no',icon('x')+'Non ci sono',me==='no'?'danger':''):btn('account',local?'Scegli profilo':'Collega profilo','primary')}
 ${btn('share',icon('whatsapp',20)+'Condividi','share')}</div></div>
 <div class="mobileTabs">${btn('view presenze',m.done?'Risultato':'Presenze · '+count+'/'+m.size,view==='presenze'?'primary':'')}${btn('view squadre','Squadre',view==='squadre'?'primary':'')}</div>
 <div class="grid ${view}"><section>
 ${m.done?results():`<div class="line">${title('people','Presenze')}<strong class="count">${count}<span> / ${m.size}</span></strong></div>
 <div class="meter">${Array.from({length:m.size},(_,i)=>`<i class="${i<count?'filled':''}"></i>`).join('')}</div>
 <div class="filters">${['all','yes','wait','no'].map((f,i)=>btn('filter '+f,['Tutti','Presenti','In attesa','Assenti'][i],filter===f?'chosen':'')).join('')}</div>
 ${players.map(id=>person(id,chip(id)+`<span class="pill ${answer(id)}"><i></i>${status[answer(id)]}</span>`,'','attendance')).join('')||'<p>Nessun giocatore</p>'}
 ${s.admin?btn('edit',icon('plus')+'Aggiungi giocatore','wide'):''}`}
 </section><section class="teams">
 <div class="line">${title('pitch',m.official?'Squadre ufficiali':'Squadre')}${!m.done&&s.admin&&!m.official?btn('generate',icon('shuffle',17)+(m.a?.length?'Rigenera':'Genera squadre'),'primary compact'):''}</div>
 ${pitch()}
 ${!m.done&&s.admin&&m.official&&changedAttendance()?btn('generate',icon('shuffle')+'Rigenera squadre','wide'):!m.done&&s.admin&&m.a?.length?btn('result',icon('plus')+'Registra risultato','wide'):''}
 </section></div>`
}
function changedAttendance(){
 return present().length!==ids(m).length||ids(m).some(id=>answer(id)!=='yes')
}
function pitch(){
 let teams=[m.a||[],m.b||[]],ready=teams[0].length
 if(!ready)return '<div class="field empty">Le squadre appariranno qui</div><p>Per generarle servono almeno 4 presenze, in numero pari.</p>'
 const avg=t=>(t.reduce((n,id)=>n+score(id),0)/t.length).toFixed(1).replace('.',',')
 const stale=!m.done&&changedAttendance()
 return `<div class="legend">${teams.map((t,i)=>`<span><i class="c${i}"></i>${i?'Neri':'Bianchi'} <b>${avg(t)}</b></span>`).join('')}</div>
 <div class="field"><div class="lines"><i></i><i></i></div>
 ${teams.map((t,i)=>{
  const sorted=m.official?t:[...t].sort((a,b)=>roles.indexOf(P[a].role)-roles.indexOf(P[b].role))
  const coords=t.length===5?[[10,50],[24,21],[24,79],[39,34],[39,66]]:sorted.map((_,k)=>[10+14*(k%3),100*(Math.floor(k/3)+1)/(Math.ceil((t.length-k%3)/3)+1)])
  return sorted.map((id,k)=>{
   const [x,y]=coords[k]
   return `<button class="player" data-act="profile ${id}" style="left:${i?100-x:x}%;top:${y}%">${jersey(Number(P[id].number)||k+1,!i)}<span>${name(id)}</span></button>`
  }).join('')
 }).join('')}</div>
 ${stale?'<p class="warn">Presenze cambiate. Rigenera le squadre prima di registrare il risultato.</p>':''}`
}
function results(){
 return title('cup','Risultato')+`<h1 class="final-score">Bianchi ${m.score.join(' – ')} Neri</h1>`+(s.admin&&!m.tally?btn('finish','Chiudi voto MVP','wide'):'')+ids(m).map(id=>person(id,chip(id),(m.a.includes(id)?'Bianchi':'Neri')+' · '+m.stats[id].map((v,i)=>v+' '+fields[i].toLowerCase()).join(' · '))).join('')
}
const input=(label,key,v='',type='text',extra='required maxlength="45"')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(v)}" ${extra}></label>`
function select(label,key,options,current){
 return `<label>${label}<select name="${key}">${Object.entries(options).map(([v,t])=>`<option value="${v}" ${v===current?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`
}
const roleNames=['Portieri','Difensori','Centrocampisti','Attaccanti','Da definire']
const roleCodes=['POR','DIF','CEN','ATT','OVR']
let roleFilter='all',order='name'
const statIndex={goals:0,assists:1,saves:2,tackles:3}
function sticker(id,r,metric='name'){
 const p=P[id],i=roles.indexOf(p.role)
 const stat=statIndex[metric]??(i===0?2:0)
 return `<span class="foil position-${i===4?p.look%4:i}">
  <span class="artwork">
   <span class="overall"><b>${r.rating}</b><span>${roleCodes[i]}</span></span>
   ${avatar(p,true)}
   <span class="emblem">${icon('shirt',20)}<b>${esc(p.number||'–')}</b></span>
  </span>
  <span class="player-name">${name(id)}</span>
  <span class="player-role">${i===4?'Ruolo da definire':esc(p.role)}${id===s.me?' · Tu':''}</span>
  <span class="mini-stats">${[r.games,r.totals[stat],r.mvp].map((n,j)=>`<span><b>${n}</b>${['Partite',fields[stat],'MVP'][j]}</span>`).join('')}</span>
 </span>`
}
function album(list){
 const entries=list.filter(id=>roleFilter==='all'||P[id].role===roleFilter)
  .map(id=>({id,r:stats(s.data,id)}))
 const value=r=>r.totals[statIndex[order]]??r[order]??0
 entries.sort((a,b)=>value(b.r)-value(a.r)||P[a.id].name.localeCompare(P[b.id].name,'it'))
 return `<div class="line"><h1>Giocatori <span class="total">${list.length}</span></h1>${s.admin?btn('edit',icon('plus')+'Aggiungi','primary compact'):''}</div>
 <div class="album-tools">
 ${select('Ruolo','filterRole',{all:'Tutti i ruoli',...Object.fromEntries(roles.map((role,i)=>[role,roleNames[i]]))},roleFilter)}
 ${select('Ordina per','order',{name:'Nome',rating:'Rating',mvp:'MVP',goals:'Gol',assists:'Assist',saves:'Parate',tackles:'Recuperi'},order)}
 </div>
 <div class="roster">${entries.map(({id,r})=>btn('profile '+id,sticker(id,r,order),'sticker')).join('')}</div>
 ${!entries.length?`<p>${list.length?'Nessun giocatore in questo ruolo.':'Aggiungi il primo giocatore per iniziare la raccolta.'}</p>`:''}`
}
main.addEventListener('change',e=>{
 const field=e.target.name
 if(field==='filterRole')roleFilter=e.target.value
 else if(field==='order')order=e.target.value
 else return
 render()
 main.querySelector(`[name="${field}"]`).focus({preventScroll:true})
})
function profile(id){
 const p=P[id],r=stats(s.data,id),history=playerHistory(s.data,id)
 const delta=r.rating-p.base
 const detail=[p.quality,p.height&&p.height+' cm',p.weight&&p.weight+' kg'].filter(Boolean).map(esc).join(' · ')
 const numbers=[r.games,r.wins,r.draws,r.losses,...r.totals]
 const recent=history.slice(0,5).map(({key,result,white,row,mvp})=>{
  const g=M[key]
  const label=result===0?'Pareggio':result>0?'Vittoria':'Sconfitta'
  const counts=row.map((n,i)=>n?n+' '+fields[i].toLowerCase():'').filter(Boolean)
  const scoreline=(white?g.score:[...g.score].reverse()).join('–')
  return btn('report '+key,`<span class="outcome ${result===0?'draw':result>0?'win':'loss'}">${label[0]}</span><span class="who">${label} ${scoreline} · ${white?'Bianchi':'Neri'}<em>${date(g)} ${g.date.slice(0,4)}</em>${counts.length?`<em>${counts.join(' · ')}</em>`:''}</span>${mvp?'<span class="award">MVP</span>':''}${icon('right')}`,'person')
 }).join('')
 open('Scheda giocatore',`<div class="featured">${sticker(id,r)}</div>
 <div class="bio">${detail?`<p>${detail}</p>`:''}Rating di base ${p.base} · Variazione ${delta>0?'+':''}${delta}</div>
 <h3>Statistiche</h3>
 <div class="numbers">${numbers.map((n,i)=>`<span><b>${n}</b>${['Partite','Vittorie','Pareggi','Sconfitte',...fields][i]}</span>`).join('')}</div>
 <h3>Ultime partite</h3>${recent||'<p>La prima partita deve ancora arrivare.</p>'}
 ${s.admin?btn('edit '+id,icon('edit')+'Modifica profilo','wide'):''}`)
 dialog.scrollTop=0
}
function edit(id){
 const p=P[id]||{base:75,role:'Da definire'}
 open(id?'Modifica giocatore':'Nuovo giocatore',input('Nome o soprannome','name',p.name)+
 input('Numero di maglia','number',p.number,'number','min="1" max="99"')+input('Specialità','quality',p.quality,'text','maxlength="60"')+
 select('Ruolo','role',Object.fromEntries(roles.map(v=>[v,v])),p.role)+
 input('Rating iniziale','base',p.base,'number','min="1" max="99" required')+
 input('Altezza (cm)','height',p.height,'number','min="50" max="260"')+input('Peso (kg)','weight',p.weight,'number','min="20" max="300"'),
 async f=>{
 if(!f.name.trim())throw Error('Inserisci il nome.')
 if(f.number&&Object.entries(P).some(([k,p])=>k!==id&&+p.number===+f.number))throw Error('Numero di maglia già assegnato.')
 const key=id||crypto.randomUUID()
 if(page===1&&roleFilter!==f.role)roleFilter='all'
 await updateData(d=>d.players[key]={...f,name:f.name.trim(),number:+f.number||null,base:+f.base,look:p.look??Object.keys(P).length})
 if(local&&!s.me)await write('me',key)
 })
}
function schedule(modify){
 const g=modify?m:game(nextDate(7)),k=modify?mid:crypto.randomUUID()
 open(modify?'Modifica partita':'Nuova partita',input('Data','date',g.date,'date')+input('Ora','time',g.time,'time')+input('Campo','place',g.place)+input('Posti','size',g.size,'number','min="4" max="16" step="2" required'),
 async f=>{
  await updateData(d=>{
   if(!modify&&d.matches[d.active]&&!d.matches[d.active].done)throw Error('Partita già in corso.')
   d.matches[k]={...(d.matches[k]||{}),...f,size:+f.size};d.active=k
  })
  location.hash=k;page=0;filter='all';render()
 })
}
function result(){
 if(changedAttendance())throw Error('Rigenera le squadre.')
 const key=mid,match=m
 open('Registra risultato','<p>Il punteggio si calcola dai gol. Dopo il salvataggio si apre il voto MVP.</p>'+[m.a,m.b].map((team,i)=>`<h3>${i?'Neri':'Bianchi'}</h3>`+team.map(id=>`<div class="stat"><strong>${name(id)}</strong>${fields.map((v,j)=>input(v,id+j,0,'number','min="0" max="99" required')).join('')}</div>`).join('')).join(''),async f=>{
  const stats={},eligible={}
  ids(match).forEach(id=>{stats[id]=fields.map((_,j)=>+f[id+j]);eligible[id]=true})
  const score=[match.a,match.b].map(t=>t.reduce((n,id)=>n+stats[id][0],0))
  view='presenze'
  await updateData(d=>{
   const g=d.matches[key]
   if(g.done||ids(g).join()!==ids(match).join())throw Error('Partita modificata. Riapri il risultato.')
   Object.assign(g,{stats,eligible,score,done:true})
  })
 },'Conferma e apri il voto')
}
function mvp(){
 if(m.tally)return open('Voti MVP',Object.entries(m.tally).sort((a,b)=>b[1]-a[1]).map(([id,n])=>person(id,n+' voti')).join(''))
 if(local&&!s.me)return account()
 if(!ids(m).includes(s.me))throw Error('Votano solo i partecipanti.')
 open('Chi è stato il migliore?',`<p>Un solo voto, anche per un avversario. Il gruppo vedrà solo i totali. In modalità Supabase il conteggio è separato dall’elenco dei votanti.</p>${ids(m).filter(id=>id!==s.me).map(id=>person(id,icon('cup'),m.a.includes(id)?'Bianchi':'Neri','cast')).join('')}`)
}
function account(){
 const options={'':'Scegli un giocatore',...Object.fromEntries(Object.keys(P).map(id=>[id,P[id].name]))}
 if(local)return open('Demo locale',`<p>I dati restano in questo browser. Puoi provare l’app nei panni di ogni giocatore, con i permessi di organizzatore.</p>${Object.keys(P).length?select('Profilo attivo','me',options,s.me):''}${btn('blank','Svuota e inizia un nuovo gruppo','wide')}${btn('restore','Ripristina rosa e partita','wide')}`,f=>write('me',f.me||null))
 open('Account',`<p>${name(s.me)} · ${s.admin?'Organizzatore':'Giocatore'}</p>${btn('logout','Esci')}${s.admin?`<h3>Collega account e giocatori</h3><p>Verifica il codice con il tuo amico prima di accettare.</p>${Object.entries({...s.requests,[s.uid]:'Il mio account',...Object.fromEntries(Object.entries(s.members).filter(([u])=>u!==s.uid).map(([u,id])=>[u,P[id]?.name]))}).map(([uid,t])=>btn('allow '+uid,esc(t)+' · '+esc(uid),'wide')).join('')}`:''}`)
}
function share(){
 const url=location.href.split('#')[0]+'#'+mid
 const lines=[`⚽ Undicesimo · ${date(m)} alle ${m.time}`,m.place]
 if(m.place===fixture.place)lines.push(fixture.map)
 if(m.official&&!m.done&&!changedAttendance()){
  lines.push('','SQUADRE UFFICIALI',...['BIANCHI','NERI'].map((team,i)=>
   (i?'⚫ ':'⚪ ')+team+' · '+[m.a,m.b][i].map(id=>P[id].name).join(', ')))
 }
 if(m.done)lines.push(`Bianchi ${m.score.join(' – ')} Neri`)
 if(!local)lines.push(m.done?'Vota il tuo MVP!':'Ci sei? Segna la presenza qui')
 lines.push(url)
 const text=lines.join('\n')
 open('Condividi su WhatsApp',`<p>${esc(text)}</p>${local?'<p class="warn">Demo locale. Il link non sincronizza le risposte degli amici. Attiva Supabase per giocare insieme.</p>':''}<a class="button primary wide" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${icon('whatsapp')} Apri WhatsApp</a>${btn('copy',icon('link')+'Copia link','wide')}`)
}
async function run(action,id){
 switch(action){
 case 'close':return dialog.close()
 case 'page':page=+id;filter='all';history.replaceState(null,'',location.href.split('#')[0]+(page===1?'#giocatori':''));return render()
 case 'report':dialog.close();window.scrollTo(0,0);return run('match',id)
 case 'match':view='presenze';page=0;filter='all';location.hash=id;return render()
 case 'view':view=id;render();return
 case 'filter':filter=id;return render()
 case 'profile':return profile(id)
 case 'account':return account()
 case 'login':return login()
 case 'logout':return logout()
 case 'request':return open('Richiedi accesso',input('Nome e cognome','name'),async f=>{await write('requests/'+s.uid,f.name);toast('Richiesta inviata')},'Invia')
 case 'allow':{
  const available=Object.keys(P).filter(k=>!Object.values(s.members).includes(k)||s.members[id]===k)
  return open('Collega profilo',select('Giocatore','pid',{'':'Nessun accesso',...Object.fromEntries(available.map(k=>[k,P[k].name]))},s.members[id]),f=>authorize(id,f.pid||null))
 }
 case 'blank':case 'restore':return open('Sostituire tutti i dati locali?','<p>Le modifiche attuali andranno perse.</p>',()=>reset(action==='blank'),'Conferma')
 case 'rules':return open('Come funziona il rating?',`<p>Al valore iniziale si aggiunge la forma delle ultime 8 partite. Ogni gara precedente pesa il 18% in meno.</p><p>Vittoria +1,6 · Sconfitta −1,6. Gol +0,85 · Assist +0,75 · Parata +0,23 · Recupero +0,43. Massimo 3 punti per le azioni, meno 1 di riferimento per gara. Voto MVP +0,65 fino a 2 punti.</p><p>La media dei rating è indicata accanto a ogni squadra. Il generatore cerca di dividere i portieri, bilanciare ruoli e rating e variare le coppie, soprattutto quelle che hanno vinto spesso insieme.</p>`)
 case 'attendance':return s.admin?open(name(id),Object.keys(status).slice(0,3).filter(k=>k!=='wait').map(k=>btn(k+' '+id,status[k],answer(id)===k?'primary wide':'wide')).join('')+btn('profile '+id,'Scheda giocatore','wide')):profile(id)
 case 'yes':case 'no':
  await write('responses/'+mid+'/'+(id||s.me),action);dialog.close();return toast('Presenza aggiornata')
 case 'edit':return edit(id)
 case 'modify':case 'new':return schedule(action==='modify')
 case 'share':return share()
 case 'copy':await navigator.clipboard.writeText(location.href.split('#')[0]+'#'+mid);dialog.close();return toast('Link copiato')
 case 'generate':{
  const group=present(),key=mid
  if(group.length>m.size)throw Error('Troppi presenti. Aggiorna i posti o le presenze.')
  if(m.official&&!confirm('Sostituire le squadre ufficiali con una nuova proposta in questo browser?'))return
  variant=m.a?.length&&!m.official?variant+1:0
  await updateData(d=>Object.assign(d.matches[key],generate(d,group,variant),{official:false}))
  return toast('Squadre aggiornate')
 }
 case 'result':return result()
 case 'vote':return mvp()
 case 'cast':return open('Confermi il voto?',`<p>Voti per ${name(id)}. Non potrai cambiare scelta.</p>`,async()=>{
  if(local&&s.votes[mid]?.[s.me])throw Error('Hai già votato.')
  try{await write('votes/'+mid+'/'+s.me,id)}catch(e){throw Error('Voto non registrato. Verifica accesso, voto precedente o chiusura del sondaggio.')}
  toast('Voto registrato')
 },'Conferma voto')
 case 'finish':{
  const key=mid
  return open('Chiudi il voto?', '<p>La classifica sarà aggiornata con i voti ricevuti.</p>',()=>closeVote(key),'Pubblica risultati')
 }
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(button)run(...button.dataset.act.split(' ')).catch(fail)
})
window.onhashchange=()=>{dialog.close();page=location.hash==='#giocatori'?1:0;render()}
connect(render,fail).catch(e=>{main.textContent='Connessione non riuscita. '+e.message})
