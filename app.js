import {state as s,local,connect,write,updateData,login,changePassword,logout,reset,authorize,closeVote} from './store.js'
import {generate,stats,ids,roles,fields,game,nextDate} from './engine.mjs'
import {avatar,icon,jersey} from './art.js'
const $=sel=>document.querySelector(sel), main=$('main'), dialog=$('dialog')
dialog.addEventListener('close',()=>dialog.querySelectorAll('input[type=password]').forEach(field=>field.value=''))
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const btn=(a,t,c='')=>`<button type="button" class="${c}" data-act="${esc(a)}">${t}</button>`
const title=(name,t)=>`<h2>${icon(name,23)}${t}</h2>`
const status={yes:'Presente',wait:'In attesa',no:'Assente'}
const tabs=['Panoramica','Giocatori','Partite','Classifica']
let view='presenze',page=0,filter='all',variant=0,P,M,m,mid,timer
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
 dialog.innerHTML=`<div class="line"><h2>${t}</h2>${btn('close',icon('x'),'plain')}</div><form>${html}${save?`<button class="primary wide">${label}</button>`:''}</form>`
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
function signIn(){
 main.innerHTML=`<section class="signin">
 <div class="cover"></div>
 <form id="login">
  <h1>Entra in campo</h1>
  <label>Nome utente o email<input name="username" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" autocorrect="off" placeholder="Es. marco_7 o marco@example.org" required></label>
  <label>Password<span class="secret"><input name="password" type="password" autocomplete="current-password" required>${btn('reveal','Mostra','plain')}</span></label>
  <p class="warn" role="alert"></p>
  <button class="primary wide">Accedi ${icon('right')}</button>
  <p class="help">Ti servono le credenziali o hai dimenticato la password? Chiedi all’organizzatore del gruppo.</p>
 </form></section>`
 const form=$('#login')
 form.onsubmit=async e=>{
  e.preventDefault()
  const submit=form.querySelector('button.primary')
  if(submit.disabled)return
  submit.disabled=true
  const warning=form.querySelector('[role=alert]')
  warning.textContent=''
  try{await login(form.elements.username.value,form.elements.password.value)}
  catch(err){warning.textContent=err.message;submit.disabled=false}
 }
}
function render(){
 P=s.data.players||{};M=s.data.matches||{}
 const hash=location.hash.slice(1)
 mid=Object.hasOwn(M,hash)?hash:s.data.active;m=M[mid]
 $('header').innerHTML=`<div class="wrap"><a class="brand" href="${esc(location.pathname)}"><img src="logo.svg" alt=""><span>Undicesimo<small>L’assistente delle tue partite</small></span></a>${s.gate?'':`<nav>${tabs.map((t,i)=>btn('page '+i,icon(['home','people','calendar','cup'][i])+t,page===i?'on':'')).join('')}</nav>${btn('account',avatar(P[s.me])+`<b>${esc(P[s.me]?.name.split(' ')[0]||'Account')}</b>`+icon('down',16),'account')}`}</div>`
 if(s.gate==='login')return signIn()
 if(s.gate==='request'){
  main.innerHTML=`<section class="gate"><h2>Collega la tua scheda</h2><p>Invia il tuo nome all’organizzatore per entrare nel gruppo.</p><p>Il tuo codice è <strong>${s.uid}</strong></p>${btn('request','Richiedi accesso','primary wide')}${btn('password','Cambia password','wide')}${btn('logout','Esci','wide')}</section>`
  return
 }
 const list=Object.keys(P)
 main.innerHTML=[
  ()=>m?dashboard():`<section class="gate"><h2>Pronti a giocare?</h2>${s.admin?btn('new','Organizza la prima partita','primary'):'Nessuna partita in programma.'}</section>`,
  ()=>`<div class="line"><h1>Giocatori</h1>${s.admin?btn('edit',icon('plus')+'Aggiungi','primary'):''}</div><div class="roster">${list.map(id=>person(id,chip(id)+icon('right'))).join('')}</div>`,
  ()=>`<div class="line"><h1>Partite</h1>${s.admin&&(!M[s.data.active]||M[s.data.active].done)?btn('new',icon('plus')+'Nuova partita','primary'):''}</div><section>${Object.keys(M).sort((a,b)=>M[b].date.localeCompare(M[a].date)).map(k=>btn('match '+k,`<span class="who">${date(M[k])} ${M[k].date.slice(0,4)}<em>${esc(M[k].place)} · ${M[k].time}</em></span>${M[k].done?M[k].score.join(' – '):'In programma'}${icon('right')}`,'person')).join('')||'Nessuna partita'}</section>`,
  ()=>`<div class="line"><h1>Classifica</h1>${btn('rules','Come funziona?')}</div><section>${list.sort((a,b)=>score(b)-score(a)).map((id,i)=>{
   const r=stats(s.data,id)
   return person(id,chip(id),'#'+(i+1)+' · '+r.games+' partite · '+r.wins+' vittorie · '+r.totals[0]+' gol · '+r.mvp+' MVP')
  }).join('')||'Aggiungi giocatori alla rosa.'}</section>`
 ][page]()+`<footer>${local?btn('account','Demo locale · Cambia profilo','plain'):btn('account','Gestisci account','plain')}${btn('rules','Come funziona il rating?','plain')}</footer>`
}
function dashboard(){
 const count=present().length, me=answer(s.me)
 const players=Object.keys(P).filter(id=>filter==='all'||answer(id)===filter).sort((a,b)=>Object.keys(status).indexOf(answer(a))-Object.keys(status).indexOf(answer(b)))
 return `<div class="hero">
 <div class="kicker"><i></i>${m.done?'Partita conclusa':'Prossima partita'}${s.admin&&!m.done?btn('modify',icon('edit',15),'plain edit'):''}</div>
 <h1>${date(m)}</h1>
 <div class="meta"><span>${icon('clock',20)}${esc(m.time)}</span><span>${icon('pin',20)}${esc(m.place)}</span></div>
 <div class="actions">${m.done?btn('vote',icon('cup')+(m.tally?'Risultati MVP':'Vota MVP'),'primary'):s.me?btn('yes',icon('check')+'Ci sono',me==='yes'?'primary':'')+btn('no',icon('x')+'Non ci sono',me==='no'?'danger':''):btn('account','Collega profilo','primary')}
 ${btn('share',icon('whatsapp',20)+'Condividi','share')}</div></div>
 <div class="mobileTabs">${btn('view presenze',m.done?'Risultato':'Presenze · '+count+'/'+m.size,view==='presenze'?'primary':'')}${btn('view squadre','Squadre',view==='squadre'?'primary':'')}</div>
 <div class="grid ${view}"><section>
 ${m.done?results():`<div class="line">${title('people','Presenze')}<strong class="count">${count}<span> / ${m.size}</span></strong></div>
 <div class="meter">${Array.from({length:m.size},(_,i)=>`<i class="${i<count?'filled':''}"></i>`).join('')}</div>
 <div class="filters">${['all','yes','wait','no'].map((f,i)=>btn('filter '+f,['Tutti','Presenti','In attesa','Assenti'][i],filter===f?'chosen':'')).join('')}</div>
 ${players.map(id=>person(id,chip(id)+`<span class="pill ${answer(id)}"><i></i>${status[answer(id)]}</span>`,'','attendance')).join('')||'<p>Nessun giocatore</p>'}
 ${s.admin?btn('edit',icon('plus')+'Aggiungi giocatore','wide'):''}`}
 </section><section class="teams">
 <div class="line">${title('pitch','Squadre')}${!m.done&&s.admin?btn('generate',icon('shuffle',17)+(m.a?.length?'Rigenera':'Genera squadre'),'primary compact'):''}</div>
 ${pitch()}
 ${!m.done&&s.admin&&m.a?.length?btn('result',icon('plus')+'Registra risultato','wide'):''}
 </section></div>`
}
function pitch(){
 let teams=[m.a||[],m.b||[]],ready=teams[0].length
 if(!ready)return '<div class="field empty">Le squadre appariranno qui</div><p>Per generarle servono almeno 4 presenze, in numero pari.</p>'
 const avg=t=>(t.reduce((n,id)=>n+score(id),0)/t.length).toFixed(1).replace('.',',')
 const stale=!m.done&&(present().length!==ids(m).length||ids(m).some(id=>answer(id)!=='yes'))
 return `<div class="legend">${teams.map((t,i)=>`<span><i class="c${i}"></i>${i?'Rossi':'Blu'} <b>${avg(t)}</b></span>`).join('')}</div>
 <div class="field"><div class="lines"><i></i><i></i></div>
 ${teams.map((t,i)=>{
  const sorted=[...t].sort((a,b)=>roles.indexOf(P[a].role)-roles.indexOf(P[b].role))
  const coords=t.length===5?[[10,50],[24,21],[24,79],[39,34],[39,66]]:sorted.map((_,k)=>[10+14*(k%3),100*(Math.floor(k/3)+1)/(Math.ceil((t.length-k%3)/3)+1)])
  return sorted.map((id,k)=>{
   const [x,y]=coords[k]
   return `<button class="player" data-act="profile ${id}" style="left:${i?100-x:x}%;top:${y}%">${jersey(k+1,!i)}<span>${name(id).split(' ')[0]}</span></button>`
  }).join('')
 }).join('')}</div>
 ${stale?'<p class="warn">Presenze cambiate. Rigenera le squadre prima di registrare il risultato.</p>':''}`
}
function results(){
 return title('cup','Risultato')+`<h1>Blu ${m.score.join(' – ')} Rossi</h1>`+(s.admin&&!m.tally?btn('finish','Chiudi voto MVP','wide'):'')+ids(m).map(id=>person(id,chip(id),(m.a.includes(id)?'Blu':'Rossi')+' · '+m.stats[id].map((v,i)=>v+' '+fields[i].toLowerCase()).join(' · '))).join('')
}
const input=(label,key,v='',type='text',extra='required maxlength="45"')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(v)}" ${extra}></label>`
function select(label,key,options,current){
 return `<label>${label}<select name="${key}">${Object.entries(options).map(([v,t])=>`<option value="${v}" ${v===current?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`
}
function profile(id){
 const p=P[id],r=stats(s.data,id)
 open('Scheda giocatore',`<div class="card">${avatar(p)}<h2>${name(id)}</h2>${p.role} · ${r.rating} OVR<p>${esc(p.quality)}</p>${p.height?p.height+' cm ':''}${p.weight?p.weight+' kg':''}</div>
 <div class="numbers">${[r.games,r.wins,...r.totals,r.mvp,p.base].map((n,i)=>`<span><b>${n}</b>${['Partite','Vittorie',...fields,'MVP','Base'][i]}</span>`).join('')}</div>
 ${s.admin?btn('edit '+id,'Modifica profilo','wide'):''}`)
}
function edit(id){
 const p=P[id]||{base:75}
 open(id?'Modifica giocatore':'Nuovo giocatore',input('Nome e cognome','name',p.name)+input('Specialità','quality',p.quality,'text','maxlength="60"')+
 select('Ruolo','role',Object.fromEntries(roles.map(v=>[v,v])),p.role)+
 input('Rating iniziale','base',p.base,'number','min="1" max="99" required')+
 input('Altezza (cm)','height',p.height,'number','min="50" max="260"')+input('Peso (kg)','weight',p.weight,'number','min="20" max="300"'),
 async f=>{
 if(!f.name.trim())throw Error('Inserisci il nome.')
 const key=id||crypto.randomUUID()
 await updateData(d=>d.players[key]={...f,name:f.name.trim(),base:+f.base,look:p.look??Object.keys(P).length})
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
 if(ids(m).some(id=>answer(id)!=='yes')||present().length!==ids(m).length)throw Error('Rigenera le squadre.')
 const key=mid,match=m
 open('Registra risultato','<p>Il punteggio si calcola dai gol. Dopo il salvataggio si apre il voto MVP.</p>'+[m.a,m.b].map((team,i)=>`<h3>${i?'Rossi':'Blu'}</h3>`+team.map(id=>`<div class="stat"><strong>${name(id)}</strong>${fields.map((v,j)=>input(v,id+j,0,'number','min="0" max="99" required')).join('')}</div>`).join('')).join(''),async f=>{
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
 if(!ids(m).includes(s.me))throw Error('Votano solo i partecipanti.')
 open('Chi è stato il migliore?',`<p>Un solo voto, anche per un avversario. Il gruppo vedrà solo i totali. In modalità Supabase il conteggio è separato dall’elenco dei votanti.</p>${ids(m).filter(id=>id!==s.me).map(id=>person(id,icon('cup'),m.a.includes(id)?'Blu':'Rossi','cast')).join('')}`)
}
function account(){
 const options=Object.fromEntries(Object.keys(P).map(id=>[id,P[id].name]))
 if(local)return open('Demo locale',`<p>I dati restano in questo browser. Puoi provare l’app nei panni di ogni giocatore, con i permessi di organizzatore.</p>${Object.keys(P).length?select('Profilo attivo','me',options,s.me):''}${btn('blank','Svuota e inizia un nuovo gruppo','wide')}${btn('restore','Ripristina esempio','wide')}`,f=>f.me&&write('me',f.me))
 open('Account',`<p>${name(s.me)} · ${s.admin?'Organizzatore':'Giocatore'}</p>${btn('password','Cambia password','wide')}${btn('logout','Esci','wide')}${s.admin?`<h3>Collega account e giocatori</h3><p>Verifica il codice con il tuo amico prima di accettare.</p>${Object.entries({...s.requests,[s.uid]:'Il mio account',...Object.fromEntries(Object.entries(s.members).filter(([u])=>u!==s.uid).map(([u,id])=>[u,P[id]?.name]))}).map(([uid,t])=>btn('allow '+uid,esc(t)+' · '+esc(uid),'wide')).join('')}`:''}`)
}
function share(){
 const url=location.href.split('#')[0]+'#'+mid
 const text=`⚽ Undicesimo · ${date(m)} alle ${m.time} · ${m.place}\n${m.done?'Vota il tuo MVP!':'Ci sei? Segna la presenza qui'}\n${url}`
 open('Condividi su WhatsApp',`<p>${esc(text)}</p>${local?'<p class="warn">Demo locale. Il link non sincronizza le risposte degli amici. Attiva Supabase per giocare insieme.</p>':''}<a class="button primary wide" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${icon('whatsapp')} Apri WhatsApp</a>${btn('copy',icon('link')+'Copia link','wide')}`)
}
async function run(action,id){
 switch(action){
 case 'close':return dialog.close()
 case 'page':page=+id;filter='all';if(!page)history.replaceState(null,'',location.href.split('#')[0]);return render()
 case 'match':view='presenze';page=0;filter='all';location.hash=id;return render()
 case 'view':view=id;render();return
 case 'filter':filter=id;return render()
 case 'profile':return profile(id)
 case 'account':return account()
 case 'reveal':{
  const field=$('#login').elements.password
  field.type=field.type==='password'?'text':'password'
  $('[data-act="reveal"]').textContent=field.type==='password'?'Mostra':'Nascondi'
  return
 }
 case 'password':{
  const attrs='required minlength="12" autocomplete="new-password"'
  return open('Cambia password',input('Nuova password (almeno 12 caratteri)','password','','password',attrs)+input('Ripeti la password','confirm','','password',attrs),async f=>{
   await changePassword(f.password,f.confirm)
   toast('Password aggiornata')
  })
 }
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
  variant=m.a?.length?variant+1:0
  await updateData(d=>Object.assign(d.matches[key],generate(d,group,variant)))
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
window.onhashchange=()=>{dialog.close();render()}
connect(render,fail).catch(e=>{main.textContent='Connessione non riuscita. '+e.message})
