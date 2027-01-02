import {duelResult,archive,progress,recap,periods,highlights} from './carriera.mjs?v=38.2'
import {shortcuts,presentMenu,dismiss} from './menu.mjs?v=37.1'
import {firstLegend,rememberLegend,duels,checkJammable,listenStadium,stadiumClip,stadiumPack} from './store.js?v=38.3'
import {newerVersion,releaseNotes} from './versione.mjs?v=38.2'
import {storyFile,gazelle} from './storia.mjs?v=38.0'
import {legendFields,updateLegends,legendOverall,legendInitials} from './leggende.mjs?v=37.17'
import {quotation,marketTrend,valuation,fantasySquad,initialBudget,squadLimit,transfer} from './mercato.mjs?v=37.18'
import {decorations,growth,latestResult,monthlyWinners} from './riconoscimenti.mjs?v=37.18'
import {preMatch,inviteState} from './prepartita.mjs?v=29'
import {callUp,swapReserve,pairStats,balanceReport} from './stagione.mjs?v=37.18'
import {days,weeklyGame,shirtNumber,takenNumbers,speciality,shirtName,preferredRole,effectiveRole,roleThreshold} from './gruppi.mjs?v=37.18'
import {lineupModel,automaticDraft,provisionalTeams,parseAttendance,balancedOptions,checkPairRules} from './formazioni.mjs?v=37.2'
import {loginId,passwordChecks,passwordHint,passwordMinLength} from './access.mjs?v=38.1'
import {receipt,remember} from './ricevute.mjs?v=30'
import {teamCode,rosterLink,readCounts,checkLog,minuteLabel} from './polso-core.mjs?v=36.7'
import {surveyCategories,surveyPoints,awardBonus,totalBonus,recipients,sharedPoints,publishOutcome,reportScoring,outcomeOnly,resultLabel,publishReport,reportDraft,directReport,contribution,startingRating,keeperShifts,shiftMinutes,readNotes,recordedScore,categories,funCategories,legacyCategories,usesBallot,teamWinner,categoryCounts,awardPoints,discrepancies} from './match.mjs?v=31'
import {matchSummary,showSummary} from './riepilogo.mjs?v=37.18'
import {campoMaps} from './rosa.mjs?v=37.3'
import {sampleBallots,simulateAwards} from './fine-gara.mjs?v=31'
import {reviewAwards,passwordLink,resetFromLink,finishGame,registerInvite,invitations,alerts,saveClub,assignClub,username,renameLogin,survey,state as s,local,connect,write,updateData,login,logout,reset,changePassword,saveProfile,closeVote,castBallot,substitute,manageWatch,saveTeamRules,saveConfirmedLineup,saveDraft,predict,legendHearts} from './store.js?v=38.3'
import {careerRecord,exchange,checkTeams,attendanceLabel,nextFixture,stats,playerHistory,skillProfile,experience,ids,roles,fields} from './engine.mjs?v=37.18'
import {matchBall,avatar,fitting,hasAvatar,icon,jersey,faceOptions,faceFor,markKeys,cutGroups} from './art.js?v=37.19'
const $=sel=>document.querySelector(sel), main=$('main'), dialog=$('dialog')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const btn=(a,t,c='')=>`<button type="button" class="${c}" data-act="${esc(a)}">${t}</button>`
const title=(name,t)=>`<h2>${icon(name,23)}${t}</h2>`
const status={yes:'Presente',wait:'In attesa',no:'Assente',bench:'Riserva'}
const brand=()=>`<img src="logo.svg?v=22" alt=""><span>Undicesimo<small>${esc(s.settings?.name||'L’assistente delle tue partite')}</small></span>`
const clubName=()=>s.settings?.name||'Il tuo gruppo'
const back=(action,label='Indietro')=>btn(action,icon('right',16)+label,'go-back')
const step=n=>`<div class="steps"><span>${icon('check',15)} ${esc(clubName())}</span>Passaggio ${n} di 3</div><div class="step-meter" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=n?'lit':''}"></i>`).join('')}</div>`
const tabs=['Home','Giocatori','Partite','Classifica','Sfide']
const routePage=()=>['#sfide','#duelli','#pronostici'].includes(location.hash)?4:location.hash==='#mercato'?3:['#giocatori','#leggende'].includes(location.hash)?1:0
let marketSort='value',marketRole='all',predictionTimer
let view,page=routePage(),filter='all',P,M,m,mid,timer
const appVersion=new URL(import.meta.url).searchParams.get('v')
// In modalità installata iOS può sottrarre la barra di stato dalle unità
// CSS anche quando innerHeight copre già lo schermo. Usa sempre una misura in px.
if(navigator.standalone||matchMedia('(display-mode:standalone)').matches){
 const sizeShell=()=>{
  const top=parseFloat(getComputedStyle(document.body).paddingTop)
  const gap=screen.height-innerHeight
  const portrait=innerWidth<innerHeight&&Math.abs(screen.width-innerWidth)<2
  const full=portrait&&top>0&&gap>0&&gap<=top+3
  document.documentElement.style.setProperty('--app-height',(full?screen.height:innerHeight)+'px')
 }
 window.addEventListener('resize',sizeShell)
 window.addEventListener('pageshow',sizeShell)
 window.visualViewport?.addEventListener('resize',sizeShell)
 sizeShell()
}
const newsVersion=appVersion==='38.3'?'38.2':appVersion==='37.18'?'37.17':appVersion
const updateButton=()=>btn('update-app',icon('refresh')+'Aggiorna app <small>v'+esc(appVersion)+'</small>','wide update-app')

// Il parametro temporaneo richiede un nuovo documento anche nella PWA di iOS.
// Ripristina solo la navigazione, lasciando la sessione al client Supabase.
function resumeUpdate(){
 const url=new URL(location.href)
 const value=url.searchParams.get('aggiorna')
 if(!value)return false
 url.searchParams.delete('aggiorna')
 history.replaceState(history.state,'',url.href)
 const match=/^\d{13}-([0-4])-(squadre|presenze|auto)-(all|yes|wait|no|bench)$/.exec(value)
 if(!match)return false
 page=Number(match[1])
 view=match[2]==='auto'?undefined:match[2]
 filter=match[3]
 return true
}
const updated=resumeUpdate()
function reloadTarget(){
 const target=new URL(location.href)
 target.searchParams.set('aggiorna',[Date.now(),page,view||'auto',filter].join('-'))
 return target
}
let checking=false,waitingUpdate=false,reloading=false
function installWhenIdle(){
 if(!waitingUpdate||reloading||document.hidden||s.gate||mandatory()||
  document.querySelector('dialog[open],form :focus,form button:disabled[type=submit]'))return false
 reloading=true
 location.replace(reloadTarget().href)
 return true
}
async function checkRelease(){
 if(local||checking||reloading||document.hidden||!appVersion)return
 if(installWhenIdle())return
 checking=true
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),6000)
 try{
  const path=new URL(location.pathname,location.origin)
  path.searchParams.set('verifica',Date.now())
  const response=await fetch(path,{cache:'no-store',signal:controller.signal,redirect:'error',referrerPolicy:'no-referrer'})
  if(response.ok&&newerVersion(await response.text(),appVersion))waitingUpdate=true
 }catch{
  // Connessione assente o instabile. Riprova alla prossima apertura.
 }finally{
  checking=false
  clearTimeout(timeout)
  showNews()
 }
}
const legendIntros=new Map()
function releasePopup(manual=false){
 const key='undicesimo:novita:'+s.uid+':'+newsVersion
 const notes=releaseNotes[newsVersion]
 if(s.gate||local)return
 const uid=s.uid
 if(!manual&&Object.keys(legendBook()).length&&!legendIntros.has(uid)){
  const previous='undicesimo:leggende:'+JSON.stringify([uid,s.club])
  let seen=false
  try{seen=!!localStorage.getItem(previous)}catch{}
  legendIntros.set(uid,'pending')
  firstLegend(uid,seen).catch(()=>false).then(first=>{
   legendIntros.set(uid,first)
   if(s.uid===uid)showNews()
  })
 }
 if(!notes?.length)return manual?undefined:guida()
 if(!manual){
  if(viewed.has(key))return guida()
  try{if(localStorage.getItem(key))return guida()}catch{}
  if(legendIntros.get(uid)==='pending')return
 }
 const id=s.resultPlayer,match=latestResult(s.data,id)
 const delta=match?growth(s.data,id,match)?.delta:0
 open('Novità di Undicesimo',`<div class="release-notes">
  <span class="kicker">Versione ${esc(newsVersion)}</span>
  ${delta>0?btn('growth',icon('cup')+'Ultima gara · +'+delta.toLocaleString('it-IT')+' punti overall','wide progress-link'):''}
  ${manual?'':legendSpotlight()}
  ${notes.map(([title,text],i)=>`<div>${icon(['cup','medal','people'][i]||'check',23)}<p><b>${esc(title)}</b>${esc(text)}</p></div>`).join('')}
  <p class="hint">L’app controlla gli aggiornamenti a ogni apertura.</p>
  ${btn('close','Continua','primary wide')}</div>`)
 syncHearts()
 viewed.add(key)
 try{localStorage.setItem(key,'1')}catch{}
}
async function updateApp(){
 const button=dialog.querySelector('[data-act="update-app"]')
 if(!button||button.disabled||!dialog.open)return
 const label=button.innerHTML
 button.disabled=true
 button.textContent='Verifico la connessione…'
 dialog.querySelector('.error')?.remove()
 const target=reloadTarget()
 const controller=new AbortController()
 const cancel=()=>controller.abort()
 const timeout=setTimeout(cancel,10000)
 dialog.addEventListener('close',cancel,{once:true})
 try{
  const response=await fetch(target,{cache:'no-store',signal:controller.signal,redirect:'error'})
  if(!response.ok||!(await response.text()).includes('src="app.js?v='))throw Error()
  if(controller.signal.aborted||!dialog.open||!button.isConnected)return
  button.textContent='Aggiornamento…'
  location.replace(target.href)
 }catch{
  if(!dialog.open||!button.isConnected)return
  button.disabled=false
  button.innerHTML=label
  fail(Error('Aggiornamento non riuscito. Controlla la connessione e riprova.'))
 }finally{
  clearTimeout(timeout)
  dialog.removeEventListener('close',cancel)
 }
}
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
 const returning=document.activeElement?.matches('.go-back')
 dialog.style.transform=''
 dialog.oncancel=null
 delete dialog.dataset.ballot
 delete dialog.dataset.receipt
 dialog.innerHTML=`<div class="line"><h2>${t}</h2><button type="button" data-act="close" class="plain" aria-label="Chiudi">${icon('x')}</button></div><form>${html}${save?`<button class="primary wide">${label}</button>`:''}</form>`
 dialog.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  if(!save)return
  dialog.querySelector(".error")?.remove()
  const buttons=[...e.target.querySelectorAll('button:not([type=button])')]
  if(buttons.some(b=>b.disabled))return
  buttons.forEach(b=>b.disabled=true)
  try{await save(Object.fromEntries(new FormData(e.target)),e.submitter);if(e.target.isConnected)dialog.close()}catch(err){fail(err)}finally{buttons.forEach(b=>b.disabled=false)}
 }
 presentMenu(dialog,dialog.open,returning)
 dialog.querySelector('h2').tabIndex=-1
 dialog.querySelector('h2').focus({preventScroll:true})
 dialog.scrollTop=0
}
const gameDate=new Intl.DateTimeFormat('it-IT',{weekday:'long',day:'numeric',month:'long'})
function date(g){
 const d=gameDate.format(new Date(g.date+'T12:00:00'))
 return d[0].toUpperCase()+d.slice(1)
}
const reserves=()=>m?.bench?.filter(id=>P[id]&&!s.responses?.[mid]?.[id])??[]
const answer=id=>s.responses?.[mid]?.[id]||(m?.bench?.includes(id)?'bench':'wait')
const present=()=>Object.keys(P).filter(id=>answer(id)==='yes')
// Ogni nuova lettura condivisa sostituisce data. La demo locale può modificarla sul posto.
const statistics=new WeakMap()
function playerMetric(id,metric,calculate){
 if(local)return calculate()
 if(!statistics.has(s.data))statistics.set(s.data,new Map())
 const current=statistics.get(s.data)
 if(!current.has(id))current.set(id,{})
 return current.get(id)[metric]??=calculate()
}
const playerStats=id=>playerMetric(id,'stats',()=>stats(s.data,id))
const lastPrice=id=>playerMetric(id,'price',()=>marketTrend(s.data,id,1))
const score=id=>playerStats(id).rating
const chip=id=>`<span class="rating">${Math.round(score(id))}</span>`
const name=id=>esc(P[id]?.name)
function person(id,end='',sub='',a='profile'){
 return btn(a+' '+id,`${avatar(P[id])}<span class="who">${name(id)}${id===s.me?' <small>Tu</small>':''}<em>${sub||preferredRole(P[id])}</em></span>${end}`,'person')
}
function newPasswordFields(){
 return `<label>Nuova password<input name="password" type="password" autocomplete="new-password" minlength="${passwordMinLength}" aria-describedby="password-rules" required></label>
 <ul id="password-rules" class="password-rules">${passwordChecks('').map(([label])=>`<li><span>○</span> ${label}</li>`).join('')}</ul>
 <label>Ripeti la password<input name="confirm" type="password" autocomplete="new-password" minlength="${passwordMinLength}" required></label>`
}
function observePassword(form){
 const rows=form.querySelectorAll('.password-rules li')
 function update(){
  passwordChecks(form.elements.password.value).forEach(([,valid],i)=>{
   rows[i].classList.toggle('met',valid)
   rows[i].firstChild.textContent=valid?'✓':'○'
  })
  const error=form.querySelector('[role=alert]')||dialog.querySelector('.error')
  if(error)error.textContent=''
 }
 form.addEventListener('input',update)
 update()
}
function passwordDialog(){
 if(local||s.gate)return
 open('Cambia password',`<label>Password attuale<input type="password" name="current" autocomplete="current-password" required></label>${newPasswordFields()}`,
  f=>changePassword(f.password,f.confirm,f.current),'Salva password')
 const form=dialog.querySelector('form')
 observePassword(form)
 dialog.addEventListener('close',()=>form.reset(),{once:true})
}
function privateAccess(reset){
 const token=location.hash.slice(reset?'#recupero/'.length:'#invito/'.length)
 const loginPath=esc(location.pathname+location.search)
 if(!/^[a-f0-9]{64}$/.test(token)){
  main.innerHTML='<section class="gate"><h2>Link incompleto</h2><p>Apri il link intero dal messaggio privato.</p><a class="button wide" href="'+loginPath+'">Torna all’accesso</a></section>'
  return
 }
 const intro=reset?
  '<div class="kicker">Account esistente</div><h1>Reimposta la password</h1><p>Usa il nome utente del messaggio e scegli una nuova password. La tua figurina e i voti restano invariati.</p>':
  '<div class="kicker">Primo accesso · 1 di 3</div><h1>Crea il tuo account</h1><p>Scegli un nome utente e una password per la figurina che ti ha assegnato il master.</p>'
 main.innerHTML=`<section class="signin invite-signup"><form>
 ${intro}
 <label>${reset?'Il tuo nome utente':'Scegli il nome utente'}<input name="username" autocomplete="username" minlength="3" maxlength="${reset?33:32}" autocapitalize="none" spellcheck="false" autocorrect="off" placeholder="${reset?'Come nel messaggio':'nome.cognome'}" required></label>
 ${reset?'<div class="password-hint" role="status"></div>':''}
 ${newPasswordFields()}
 <p class="warn" role="alert"></p>
 <button class="primary wide">${reset?'Salva nuova password':'Crea account e continua'}</button>
 </form></section>`
 const form=$('.signin form')
 observePassword(form)
 const field=form.elements.username
 // Nei vecchi messaggi il punto di fine frase era attaccato al nome.
 function removeFinalPeriod(){
  const value=field.value.trim()
  if(!value.endsWith('.'))return
  const corrected=value.slice(0,-1)
  try{loginId(corrected)}catch{return}
  field.value=corrected
  form.querySelector('[role=status]').textContent='Ho tolto il punto finale del messaggio.'
 }
 if(reset){
  field.addEventListener('blur',removeFinalPeriod)
  field.addEventListener('input',()=>{form.querySelector('[role=status]').textContent=''})
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const submit=form.querySelector('button.primary')
  if(submit.disabled)return
  submit.disabled=true
  if(reset)removeFinalPeriod()
  const {username,password,confirm}=Object.fromEntries(new FormData(form))
  try{
   await (reset?resetFromLink:registerInvite)(token,username,password,confirm)
   if(reset){
    const loginForm=main.querySelector('.signin form')
    if(!loginForm?.querySelector('#login-password'))return
    loginForm.elements.username.value=username
    loginForm.querySelector('h1').insertAdjacentHTML('afterend','<p role="status">Password aggiornata. Accedi con la nuova password.</p>')
    loginForm.elements.password.focus()
   }
  }
  catch(err){
   const warning=main.querySelector('[role=alert]')
   if(warning){
    warning.textContent=err.message
    if(err.offerLogin&&form.isConnected)warning.insertAdjacentHTML('beforeend',' <a href="'+loginPath+'">Torna all’accesso</a>')
   }
   submit.disabled=false
  }
 }
}
function accessScreen(){
 dialog.close()
 if(s.gate==='loading')return
 if(s.gate==='login'&&location.hash.startsWith('#recupero/'))return privateAccess(true)
 if(s.gate==='login'&&location.hash.startsWith('#invito/'))return privateAccess(false)
 const first=s.gate==='password'
 const token=location.hash.startsWith('#attiva/')?location.hash.slice(8):''
 if(s.gate==='session'){
  const next=location.hash.startsWith('#recupero/')?'reimpostare la password':location.hash.startsWith('#invito/')?'creare il nuovo account':'attivare il tuo account'
  main.innerHTML=`<section class="gate"><h2>Hai già una sessione aperta</h2><p>Esci da questa sessione per ${next}.</p>${btn('logout','Esci e continua','wide primary')}</section>`
  return
 }
 if(s.gate==='setup'){
  main.innerHTML=`<section class="gate"><h2>Gruppo da configurare</h2><p>Chiedi al master di aggiornare il database prima di continuare.</p>${btn('logout','Esci','wide')}</section>`
  return
 }
 if(s.gate==='blocked'){
  if(new URLSearchParams(location.search).has('gruppo')){
   main.innerHTML=`<section class="gate"><h2>Gruppo non disponibile</h2><p>${location.hash.startsWith('#vota/')?'Se hai cambiato account, esci e accedi con le nuove credenziali per tornare al voto.':'Verifica il link o chiedi al master di collegarti a questo gruppo.'}</p><a class="button wide primary" href="${esc(location.pathname)}">Apri il mio gruppo</a>${btn('logout','Esci','wide')}</section>`
   return
  }
  main.innerHTML=`<section class="gate"><h2>Account da collegare</h2><p>Chiedi al master di controllare il tuo account.</p>${btn('logout','Esci','wide')}</section>`
  return
 }
 main.innerHTML=`<section class="signin"><form>
 ${first||token?'<div class="kicker">Primo accesso</div>':''}
 <h1>${first?'Scegli la tua password':token?'Attiva il tuo account':'Entra in campo'}</h1>
 ${first?newPasswordFields():
 `<label>Nome utente<span class="login-field">${icon('user',20)}<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" autocorrect="off" placeholder="nome.cognome" required></span></label>
 <label for="login-password">${token?'Password provvisoria':'Password'}</label><span class="login-field">${icon('lock',20)}<input id="login-password" name="password" placeholder="Inserisci la password" type="password" autocomplete="${token?'off':'current-password'}" aria-describedby="password-hint" required><button type="button" class="reveal" aria-label="Mostra password">${icon('eye',20)}</button></span>
 <div class="password-hint" id="password-hint">${token?'Al prossimo passaggio scegli la password personale. '+passwordHint:'Usa la tua password attuale.'}</div>`}
 <p class="warn" role="alert"></p>
 <button class="primary wide">${first?'Salva e accedi':token?'Continua':'Accedi'}${icon('arrow',20)}</button>
 ${first?btn('logout','Esci','wide'):`<p class="hint">${token?'Qui inserisci la password provvisoria ricevuta dal master.':'Al primo accesso apri il link privato ricevuto dal master. Se hai perso la password chiedigli un link di recupero.'}</p>`}
 </form></section>`
 const form=$('.signin form')
 if(first)observePassword(form)
 else{
  const reveal=form.querySelector('.reveal')
  reveal.onclick=()=>{
   const show=form.elements.password.type==='password'
   form.elements.password.type=show?'text':'password'
   reveal.setAttribute('aria-label',show?'Nascondi password':'Mostra password')
   reveal.innerHTML=icon(show?'hidden':'eye',20)
  }
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const submit=form.querySelector('button.primary')
  if(submit.disabled)return
  submit.disabled=true
  const {username,password,confirm}=Object.fromEntries(new FormData(form))
  try{
   if(first)await changePassword(password,confirm)
   else await login(username,password,token)
  }catch(err){
   form.querySelector('[role=alert]').textContent=err.message
   submit.disabled=false
  }
 }
}
const actionTotal=(r,j)=>r.games&&!r.reports[j]?'–':r.totals[j]
function performanceStats(r){
 if(!r.games)return ''
 const average=j=>r.reports[j]?(r.totals[j]/r.reports[j]).toLocaleString('it-IT',{maximumFractionDigits:2}):'–'
 const coverage=j=>r.reports[j]?fields[j]+' su '+r.reports[j]+' '+(r.reports[j]===1?'gara':'gare'):''
 return `<h3>Rendimento</h3>
 <div class="numbers compact-stats performance">
 <span><b>${Math.round(100*r.wins/r.games)}%</b>Vittorie</span>
 <span><b>${average(0)}</b>Gol a gara</span>
 <span><b>${average(1)}</b>Assist a gara</span></div>
 <p class="hint">${[coverage(0),coverage(1)].filter(Boolean).join(' · ')||'Nessun tabellino disponibile per le medie.'}</p>`
}
const statusFor=(key=mid)=>s.finals?.[key]
const awaiting=key=>!M[key]?.done&&(M[key]?.awaitingVotes||statusFor(key)?.ended)
const canSchedule=()=>!M[s.data.active]||M[s.data.active].done||awaiting(s.data.active)
const endLabel=key=>statusFor(key)?.phase==='open'?'Votazioni aperte':'In attesa di conferma'
function watchTarget(tag){
 const keys=Object.keys(M).filter(k=>!M[k].done&&M[k].a?.length&&teamCode(k,M[k])===tag)
 return keys.length===1?keys[0]:null
}
let lastHeader
function render(){
 cardBook=null
 P=s.data.players||{};M=s.data.matches||{}
 const hash=location.hash.startsWith('#polso/')?watchTarget(location.hash.split('/')[1]):/^#(referto|esito)\//.test(location.hash)?location.hash.split('/')[1]:location.hash.slice(1).replace(/^vota\//,'')
 mid=Object.hasOwn(M,hash)?hash:s.data.active;m=M[mid]
 document.body.classList.toggle('access',!!s.gate)
 const header=`<div class="wrap"><a class="brand" href="${esc(location.pathname+location.search)}">${brand()}</a>${s.gate?'':`<nav aria-label="Navigazione principale">${tabs.map((t,i)=>btn('page '+i,icon(['home','people','calendar','cup','medal'][i])+t,page===i?'on':'')).join('')}</nav>${btn('account',avatar(P[s.me])+`<b>${esc(P[s.me]?shirtName(P[s.me]):!local&&s.admin?'Master':'Profilo')}</b>`+icon('down',16),'account')}`}</div>`
 if(header!==lastHeader){
  $('header').innerHTML=header
  $('header nav .on')?.setAttribute('aria-current','page')
  lastHeader=header
  $('header .account')?.setAttribute('aria-label','Gestisci account')
 }
 ribbons=decorations(M)
 checkVote()
 if(s.gate)return accessScreen()
 if(local&&location.hash.startsWith('#attiva/'))return location.replace('gruppo.html'+location.search+location.hash)
 const list=Object.keys(P)
 main.innerHTML=(page===0&&location.hash==='#'+mid?back('page 2','Torna alle partite'):'')+[
  ()=>m?dashboard():(s.admin&&!list.length&&s.clubs?.length>1?'<section><h2>Prepara la rosa</h2><p>Apri il gruppo di origine e scegli Assegna a un altro gruppo. Puoi anche creare nuove schede in Giocatori.</p>'+btn('groups','I tuoi gruppi','wide')+'</section>':'')+`<section class="gate"><h2>Pronti a giocare?</h2>${s.admin?btn('new','Organizza la prima partita','primary'):'Nessuna partita in programma.'}</section>`,
  ()=>album(list),
  ()=>`<div class="fixtures"><div class="line"><h1>Partite</h1>${s.admin&&canSchedule()?btn('new',icon('plus')+'Nuova partita','primary'):''}</div>${s.resultPlayer&&latestResult(s.data,s.resultPlayer)?btn('growth',icon('cup')+'Punti della mia ultima gara','wide'):''}${s.admin?balanceCard():''}<section>${Object.keys(M).sort((a,b)=>M[b].date.localeCompare(M[a].date)).map(k=>matchRow(k,M[k])).join('')||'Nessuna partita'}</section></div>`,
  ()=>ranking(list),
  ()=>challengeHub(list)
 ][page]()+`<footer>${local?btn('account','Demo locale · Cambia profilo','plain'):''}${page>=3||location.hash==='#leggende'?'':btn('rules','Come funziona il rating?','plain')}</footer>`
 const challenges=main.querySelector('.challenges')
 if(challenges)mountChallenges(challenges)
 syncHearts()
 clearTimeout(predictionTimer)
 const ticket=main.querySelector('[data-predictions]')
 if(ticket)loadPredictions(ticket)
 if(page===0&&!location.hash&&!mandatory())homePrompts()
 const arena=main.querySelector('[data-arena]')
 if(arena)loadDuels(arena)
 showNews()
}
const duelTypes={gol:'Gol',assist:'Assist',...surveyCategories}
async function loadDuels(root,request){
 const key=s.data.active??null
 if(local||!s.club){root.textContent='Accedi al gruppo per lanciare una sfida.';return}
 const run=async(action,other,type)=>{
  root.querySelectorAll('button').forEach(button=>button.disabled=true)
  await loadDuels(root,[key,action,other,type])
 }
 try{
  const {player,items,open:active,present}=await duels(...(request||[key]))
  if(!root.isConnected||key!==(s.data.active??null))return
  const allowed=active&&present.includes(player)
  const options=present.filter(id=>P[id]&&id!==player&&!items.some(x=>x.key===key&&x.peer===id))
  const nick=id=>P[id]?esc(shirtName(P[id])):'Ex giocatore'
  const face=id=>`<span>${avatar(P[id])}<b>${nick(id)}</b></span>`
  const current=M[key]
  const hint=!player?'Collega la tua figurina per sfidare un giocatore.':!current?'Nessuna gara in programma.':!active?'Sfide chiuse per questa gara.':!allowed?'Conferma la presenza per sfidare chi gioca.':!options.length?'Nessun altro presente disponibile.':''
  function item(x,i){
   const live=x.key===key&&active
   const pending=x.status==='invito'&&live
   const label=x.status==='accettato'?duelResult(M[x.key],player,x.peer,x.type):
    x.status==='rifiutato'?'Rifiutato':x.status==='ritirato'?'Ritirato':!live?'Scaduto':x.sent?'Inviato':'Ti ha sfidato'
   const button=(op,title)=>`<button type="button" data-reply="${op}" data-index="${i}">${title}</button>`
   return `<div class="duel-item"><div>${avatar(P[x.peer])}<span><b>${nick(x.peer)} · ${duelTypes[x.type]}</b><small>${esc(M[x.key]?.date?.split('-').reverse().join('/')||'')} · ${label}</small></span></div>
    ${pending?(x.sent?button('ritira','Ritira invito'):button('rifiuta','Rifiuta')+(allowed&&present.includes(x.peer)?button('accetta','Accetta'):'<small>Presenze da verificare</small>')):''}</div>`
  }
  const invites=items.filter(x=>x.key===key&&active&&x.status==='invito'&&!x.sent)
  const rest=items.filter(x=>!invites.includes(x))
  const previous=root.querySelector('[name=rival]')?.value
  const metric=root.querySelector('[name=metric]')?.value
  root.innerHTML=`${invites.map(x=>item(x,items.indexOf(x))).join('')}
   <section class="arena">
    <small>${current?date(current)+' · '+esc(current.time):'Duello'}</small>
    ${hint?'<p>'+hint+'</p>':`<div class="duel-head">${face(player)}<em>VS</em><div data-peer></div></div>
    ${select('Chi sfidi?','rival',Object.fromEntries(options.map(id=>[id,shirtName(P[id])])),options.includes(previous)?previous:options[0])}
    ${select('Su cosa?','metric',duelTypes,metric||'gol')}
    <button class="primary wide" type="button" data-send>Invia sfida</button>`}
    <p class="hint">Un duello per coppia a partita. Si accetta entro il calcio d’inizio. Decide il referto, senza punti extra.</p>
   </section>
   ${rest.length?'<h3>I tuoi duelli</h3>'+rest.slice(0,4).map(x=>item(x,items.indexOf(x))).join(''):''}
   ${rest.length>4?'<details><summary>Altri duelli</summary>'+rest.slice(4).map(x=>item(x,items.indexOf(x))).join('')+'</details>':''}`
  const peer=root.querySelector('[name=rival]')
  if(peer){
   peer.onchange=()=>root.querySelector('[data-peer]').innerHTML=face(peer.value)
   peer.onchange()
   root.querySelector('[data-send]').onclick=()=>run('invita',peer.value,root.querySelector('[name=metric]').value)
  }
  root.querySelectorAll('[data-reply]').forEach(b=>b.onclick=()=>{
   const x=items[b.dataset.index]
   run(b.dataset.reply,x.peer,x.type)
  })
 }catch{
  root.innerHTML='<p role="alert">Duelli non aggiornati. Controlla la rete e le presenze.</p><button type="button">Ricarica duelli</button>'
  root.querySelector('button').onclick=()=>loadDuels(root)
 }
}
function homePrompts(){
 const game=M[s.data.active],key=s.data.active,me=s.resultPlayer||s.me
 if(!me||local||!s.club||!game||game.done||game.awaitingVotes||!beforeKickoff(game))return
 const target=main.querySelector('.hero')
 if(!target)return
 const box=document.createElement('div')
 target.after(box)
 const saved='undicesimo:1x2:'+JSON.stringify([s.uid,s.club,key,game.date,game.time,game.a,game.b])
 let hidden=viewed.has(saved)
 try{hidden=hidden||localStorage.getItem(saved)==='1'}catch{}
 if(!hidden&&game.official){
  const ticket=document.createElement('div')
  ticket.className='home-pick'
  ticket.hidden=true
  box.append(ticket)
  ticket.dismiss=()=>{
   viewed.add(saved)
   try{localStorage.setItem(saved,'1')}catch{}
   ticket.remove()
  }
  loadPredictions(ticket)
 }
 if(s.responses?.[key]?.[me]==='yes')duels(key).then(d=>{
  if(!box.isConnected||!d.open)return
  const n=d.items.filter(x=>x.key===key&&!x.sent&&x.status==='invito').length
  if(n)box.insertAdjacentHTML('afterbegin',btn('duels',icon('medal')+(n===1?'Hai una sfida':n+' sfide ricevute')+icon('right',16),'wide'))
 }).catch(()=>{})
}
let selectedDuel={}
function challengeHub(list){
 const current=location.hash
 const sections=[['page 4','Traguardi','#sfide'],['duels','Duelli','#duelli'],['predictions','Pronostici','#pronostici']]
 const header='<h1>Sfide</h1><div class="ranking-tabs" role="group" aria-label="Sfide">'+sections.map(([key,label,hash])=>`<button type="button" data-act="${key}" aria-pressed="${current===hash}">${label}</button>`).join('')+'</div>'
 if(current==='#pronostici')return header+'<div data-predictions aria-live="polite">Caricamento…</div>'
 if(!list.length)return header+'<section>Aggiungi giocatori alla rosa per iniziare.</section>'
 const mine=s.resultPlayer||s.me
 const id=selectedDuel.uid===s.uid&&selectedDuel.club===s.club&&list.includes(selectedDuel.id)?selectedDuel.id:list.includes(mine)?mine:list[0]
 const options=ids=>Object.fromEntries(ids.map(k=>[k,shirtName(P[k])]))
 const compare='<section class="journey challenges">'+select('Giocatore','challenger',options(list),id)+'<div data-challenge aria-live="polite"></div></section>'
 return header+(current==='#duelli'?'<div data-arena aria-live="polite">Caricamento…</div><details class="past-duels"><summary>Storico testa a testa</summary>'+compare+'</details>':compare)
}
function mountChallenges(root){
 const book=archive(s.data),field=root.querySelector('[name=challenger]'),box=root.querySelector('[data-challenge]')
 function draw(){
  const id=field.value
  if(selectedDuel.id!==id||selectedDuel.uid!==s.uid||selectedDuel.club!==s.club)selectedDuel={uid:s.uid,club:s.club,id}
  if(location.hash!=='#duelli'){
   const {trophies}=progress(book,id,s.responses)
   const earned=trophies.filter(t=>t.earned)
   const next=trophies.filter(t=>!t.earned).sort((a,b)=>b.count/b.target-a.count/a.target)
   box.innerHTML=`<button class="progress-hub" data-act="journey ${esc(id)}" type="button"><span class="ring" style="--percent:${100*earned.length/trophies.length}%"><b>${earned.length}/7</b></span><span>Carriera e trofei<small>${next.length?'Prossimo · '+next[0].name:'Tutti conquistati'}</small></span>${icon('right',18)}</button>
    ${next.length?'<h3>Da completare</h3><div class="quest-grid">'+questRows(next)+'</div>':''}
    ${earned.length?'<h3>Conquistati</h3><div class="quest-grid">'+questRows(earned)+'</div>':''}
    <p class="hint">Per le serie vedi il miglior risultato raggiunto nei referti pubblicati.</p>`
   return
  }
  const peers=Object.keys(P).filter(k=>k!==id).map(k=>({k,...pairStats(book.matches,id,k)}))
   .sort((a,b)=>b.against.games-a.against.games||shirtName(P[a.k]).localeCompare(shirtName(P[b.k]),'it'))
  if(!peers.length){box.textContent='Serve un altro giocatore per confrontare i risultati.';return}
  box.innerHTML=select('Avversario','opponent',Object.fromEntries(peers.map(({k})=>[k,shirtName(P[k])])),peers.some(x=>x.k===selectedDuel.peer)?selectedDuel.peer:peers[0].k)+'<div data-duel></div>'
  const second=box.querySelector('select')
  function compare(){
   const {k,against:a,together:t}=peers.find(x=>x.k===second.value)
   selectedDuel.peer=k
   const rows=book.players.get(id).filter(r=>book.matches[r.key][r.white?'b':'a'].includes(k))
   const label=r=>r.result>0?'Vittoria':r.result<0?'Sconfitta':'Pareggio'
   box.querySelector('[data-duel]').innerHTML=`
    <div class="duel-head">${[id,k].map(x=>'<span>'+avatar(P[x])+'<b>'+esc(shirtName(P[x]))+'</b></span>').join('<small>VS</small>')}</div>
    ${a.games?`<div class="season-stats"><span><b>${a.wins}</b>Vittorie</span><span><b>${a.draws}</b>Pareggi</span><span><b>${a.losses}</b>Sconfitte</span></div>
    <p class="hint">Risultati di ${esc(shirtName(P[id]))} · Dalla gara più recente</p>
    <div class="duel-log">${rows.slice(0,8).map(r=>btn('match '+r.key,'<time>'+r.date.split('-').reverse().join('/')+'</time><strong>'+label(r)+'</strong>'+icon('right',16),r.result>0?'won':'')).join('')}</div>`:'<p>Ancora nessuna gara da avversari.</p>'}
    <p class="hint">Nella stessa squadra · ${t.wins} vittorie su ${t.games} gare</p>`
  }
  second.onchange=compare
  compare()
 }
 field.onchange=draw
 draw()
}
function ranking(list){
 const current=location.hash
 const tabs=[['performance','Rendimento',''],['market','Mercato','#mercato']]
 const header=`<div class="line"><h1>Classifica</h1>${!current?btn('rules','Come funziona?'):''}</div>
 <div class="ranking-tabs duo-tabs" role="group" aria-label="Classifica">${tabs.map(([action,label,hash])=>`<button type="button" data-act="${action}" aria-pressed="${current===hash}">${label}</button>`).join('')}</div>`
 if(current==='#mercato')return header+market()
 const field=preferredOrder()
 let place=0,previousPrice
 return header+`${orderControl()}<section class="standings">${ordered(list).map(({id,r},i)=>{
   const price=field==='value'?quotation(r):null
   if(!i||price===null||price!==previousPrice)place=i+1
   previousPrice=price
   const value=field==='name'?i+1:field in statIndex?actionTotal(r,statIndex[field]):r[field]
   const label=field==='value'?euro(price):field==='rating'?String(Math.round(value)):typeof value==='number'?value.toLocaleString('it-IT'):value
   if(!i&&field!=='name')return btn('profile '+id,avatar(P[id],true)+'<span>'+esc(shirtName(P[id]))+'</span><strong>'+esc(label)+'</strong>','club-leading')
   return person(id,'<span class="rating">'+esc(label)+'</span>','#'+place+' · '+r.games+(r.games===1?' partita · ':' partite · ')+r.wins+(r.wins===1?' vittoria':' vittorie')+(r.reports[0]?' · '+r.totals[0]+' gol':'')+(local?' · '+r.mvp+' MVP':r.reports[1]?' · '+r.totals[1]+' assist':''))
  }).join('')||'Aggiungi giocatori alla rosa.'}</section>`
}
function balanceCard(){
 const r=balanceReport(M)
 const total=r.known+r.missing
 if(!total)return ''
 const part=stat=>stat.known?stat.close+' su '+stat.known:'–'
 return `<details class="balance"><summary>Equilibrio delle partite <b>${part(r)}</b></summary>
 <p>Gare in pareggio o con un gol di scarto. ${total===1?"Una gara conclusa.":"Ultime "+total+" gare concluse."} Solo il master vede questo riepilogo.</p>
 <div class="split-data"><span>Scarto medio <b>${r.mean==null?'–':r.mean.toLocaleString('it-IT',{maximumFractionDigits:1})}</b></span><span>Senza punteggio <b>${r.missing}</b></span></div>
 <p>Formazioni suggerite · ${part(r.suggested)}<br>Con cambi · ${part(r.changed)}</p>
 <small>Il confronto include solo gare con risultato numerico e origine della formazione registrata.</small></details>`
}
const pendingAwards=g=>!local&&s.admin&&g?.done&&g.surveyEnabled&&g.scoring===6&&g.poll?.phase==='closed'
function matchRow(key,g){
 const result=g.done?(outcomeOnly(g)?resultLabel(g):g.score.join(' – ')):awaiting(key)?'Conclusa · '+endLabel(key):'In programma'
 const [year,month,day]=g.date.split('-')
 return btn('match '+key,`<span class="date-tile"><b>${day}</b>${['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'][+month-1]}</span><span class="game-date">${date(g).split(' ')[0]} · ${year}</span>
 <span class="game-status ${g.done||awaiting(key)?'finished':''}">${esc(result)}${pendingAwards(g)?' · Premi e bonus':''}</span>
 <span class="game-place"><time>${esc(g.time)}</time>${esc(g.place)}</span>${icon('right')}`,'game-row')
}
function venue(g){
 const place=esc(g.place),link=campoMaps(g.place)
 return link
  ? `<a target="_blank" rel="noopener noreferrer" href="${esc(link)}" title="Apri il campo in Google Maps">${place}</a>`
  : place
}
function afterMatch(){
 if(directReport(m))return ''
 if(!local&&s.admin&&!m.tally)return ''
 const label=m.tally?'Risultati voto':!usesBallot(m)?'Vota MVP':
  s.votes[mid]?.claims[s.me]!==undefined?'Scheda inviata':'Vota e segna gol'
 return btn('vote',icon('cup')+label,'primary')
}
function masterShortcut(count){
 if(local)return btn('account','Scegli profilo','primary')
 if(m.a?.length&&!changedAttendance())return btn('result',icon('plus',17)+'Referto','primary')
 if(count===m.size&&count%2===0&&lineupReady())return btn('prepare',icon('shuffle',17)+'Rivedi bozza','primary')
 if(count>=4&&count%2===0&&count<=m.size)return btn('prepare',icon('shuffle',17)+'Prepara squadre','primary')
 return btn('answers',icon('people',17)+'Presenze','primary')
}
function otherGames(){
 if(mid!==s.data.active)return btn('page 0',icon('calendar')+'Torna alla panoramica','wide')
 return Object.keys(M).filter(k=>k!==mid&&(awaiting(k)||pendingAwards(M[k]))).map(k=>{
  const f=statusFor(k)
  const label=pendingAwards(M[k])?'Premi e bonus da confermare':
   s.admin&&f?.phase==='open'?f.submitted+' schede · Referto e chiusura':'Conclusa · '+endLabel(k)
  return btn('match '+k,'<span>'+date(M[k])+'<small>'+label+'</small></span>'+icon('right',16),'wide past-vote')
 }).join('')
}
function matchHeader(){
 const score=m.done&&Array.isArray(m.score)
 const middle=score?m.score.join(' – '):m.done?resultLabel(m):m.time
 const ended=m.done||awaiting(mid)
 return `<div class="match-heading">
 <div class="kicker">${ended?'Partita conclusa':'Prossima partita'}${!ended&&s.admin?btn('modify',icon('edit',17),'plain edit'):''}</div>
 <h1>${date(m)}</h1>
 <div class="kick${m.done?' complete':''}${m.done&&!score?' outcome':''}"><strong>${esc(middle)}</strong>
 ${score?'<span>Bianchi · Neri</span>':''}</div>
 <img class="match-ball" src="${matchBall(m.date)}" alt="">
 </div>
 <div class="meta">${m.done?'<span>'+icon('clock',16)+esc(m.time)+'</span>':''}<span>${icon('pin',16)}${venue(m)}</span></div>`
}
function endedDashboard(){
 return `<div class="hero">${matchHeader()}
 <p class="end-state">${icon('cup',18)}${endLabel(mid)}</p>
 ${s.admin?'':'<p>Risultato e punti in attesa di conferma del master.</p>'}</div>
 ${finalCard()}
 ${mid===s.data.active&&s.admin?btn('new',icon('plus',18)+'Organizza la prossima partita','primary wide'):''}
 ${otherGames()}
 <section class="closed-pitch">${title('pitch','Squadre in campo')}${pitch()}</section>`
}
let replying=false
const responseLabel={yes:'Presenza confermata',no:'Assenza confermata',bench:'In lista d’attesa'}
function playerActions(me,count){
 if(replying)return '<span class="my-answer" role="status">Salvataggio…</span>'
 if(me==='wait')return btn('yes',icon('check')+(count>=m.size||reserves().length?'Fai da riserva':'Ci sono'),'primary')+btn('no',icon('x')+'Non ci sono')
 return btn('change-answer',`<span role="status" class="my-answer ${me}">${icon(me==='bench'?'clock':me==='yes'?'check':'x',18)}${responseLabel[me]}</span><span class="sr-only">Modifica disponibilità</span>`+icon('down',16))
}
function changeAnswer(){
 const me=answer(s.me)
 if(!s.me||!responseLabel[me]||m.done||awaiting(mid))return
 const join=me==='no',full=present().length>=m.size||reserves().length
 const label=join?(full?'Entra in lista d’attesa':'Conferma presenza'):me==='bench'?'Esci dalla lista':'Conferma assenza'
 const key=mid,pid=s.me
 open('Modifica disponibilità',`<p>${date(m)} · ${esc(m.time)}</p><p>${responseLabel[me]}</p>`,async()=>{
  if(key!==mid||s.me!==pid||answer(pid)!==me||m.done||awaiting(key))throw Error('Disponibilità cambiata. Riapri la partita.')
  await reply(join?'yes':'no',pid)
 },label)
}
async function reply(value,pid){
 if(replying||!pid||m.done||awaiting(mid))return
 const key=mid
 replying=true
 try{
  if(!dialog.open)render()
  await write('responses/'+key+'/'+pid,value)
 }finally{
  replying=false
  if(mid===key&&!s.gate)render()
 }
}
function dashboard(){
 if(awaiting(mid))return endedDashboard()
 view??=directReport(m)||!m.a?.length?'presenze':'squadre'
 const confirmed=m.official&&!m.done&&m.a?.length&&!changedAttendance()
 const count=present().length, me=answer(s.me)
 const players=Object.keys(P).filter(id=>filter==='all'||answer(id)===filter).sort((a,b)=>Object.keys(status).indexOf(answer(a))-Object.keys(status).indexOf(answer(b)))
 return `<div class="hero">${matchHeader()}
 <div class="actions ${m.done&&directReport(m)?'report-actions':s.me&&!m.done?(me==='wait'&&!replying?'player-actions':'answered'):''}">${m.done?afterMatch():s.me?playerActions(me,count):masterShortcut(count)}
 ${btn('share',icon(directReport(m)?'picture':'whatsapp',20)+'<span>Condividi</span>','share')}</div></div>
 ${pendingAwards(m)?surveyButton():''}
 ${mid===s.data.active?otherGames():''}
 ${confirmed?'':preGameTools()}
 ${finalCard()}
 ${m.done&&s.admin&&mid===s.data.active?btn('new',icon('plus',18)+'Organizza la prossima partita','primary wide'):''}
 <div class="mobileTabs">${btn('view presenze',m.done?'Risultato':'Presenze · '+count+'/'+m.size,view==='presenze'?'primary':'')}${btn('view squadre','Squadre',view==='squadre'?'primary':'')}</div>
 <div class="grid ${view}"><section>
 ${m.done&&s.admin?watchDraft()?.html??'':''}
 ${m.done?results():`<div class="line">${title('people','Presenze')}<strong class="count">${count}<span> / ${m.size}</span></strong></div>
 <div class="meter">${Array.from({length:m.size},(_,i)=>`<i class="${i<count?'filled':''}"></i>`).join('')}</div>
 <div class="line callup"><span>${attendanceLabel(count,m.size)}</span>
 ${s.admin&&count<m.size&&Object.keys(P).some(id=>answer(id)==='wait')?btn('reminder',icon('whatsapp',17)+'Promemoria'):''}</div>
 ${s.admin&&count>m.size?btn('pick-reserves','Scegli titolari e riserve','wide'):''}
 ${reserves().length?`<div class="bench"><strong>Riserve · ${reserves().length}</strong><ol>${reserves().map(id=>'<li>'+name(id)+'</li>').join('')}</ol>
 ${s.admin&&m.a?.length&&ids(m).length===m.size?btn('promotion','Conferma un cambio','wide'):''}
 ${s.admin&&count<m.size&&count+reserves().length>=m.size?btn('pick-reserves','Completa la lista','wide'):''}
 <small>Il master conferma ogni ingresso.</small></div>`:''}
 <div class="filters">${['all','yes','wait','no'].map((f,i)=>btn('filter '+f,['Tutti','Presenti','In attesa','Assenti'][i],filter===f?'chosen':'')).join('')}</div>
 ${players.map(id=>person(id,chip(id)+`<span class="pill ${answer(id)}"><i></i>${status[answer(id)]}</span>`,'','attendance')).join('')||'<p>Nessun giocatore</p>'}
 ${s.admin&&mid===s.data.active&&lineupReady()?btn('paste-attendance','Incolla i presenti','wide')+btn('private-rules','Incompatibilità private','wide'):''}
 ${s.admin?btn('edit',icon('plus')+'Aggiungi giocatore','wide'):''}`}
 </section><section class="teams">
 <div class="line">${title('pitch',m.official&&!m.done&&!changedAttendance()?'Squadre ufficiali':'Squadre')}
 ${!m.done&&s.admin&&count>=4&&count%2===0&&count<=m.size&&mid===s.data.active&&lineupReady()?btn('generate',m.a?.length&&!changedAttendance()?'Modifica':'Prepara','primary compact'):''}</div>
 ${pitch()}
 ${s.club&&s.admin&&m.official&&!m.done&&mid===s.data.active&&!awaiting(mid)&&!m.poll&&beforeKickoff(m)?btn('withdraw',icon('edit')+'Riporta in bozza…','wide'):''}
 ${!m.done&&m.a?.length&&!changedAttendance()?`<div class="match-tools">${btn('rotation',icon('clock',18)+'Turni · '+shiftMinutes+' min')}${s.admin&&(local||s.me)?btn('result',icon('plus',18)+'Referto','primary'):''}</div>`:''}
 ${s.club&&s.admin&&m.official&&!m.done&&m.a?.length&&!changedAttendance()?btn('alert teams',icon('people')+'Avvisa i convocati','wide'):''}
 ${!local&&s.admin&&!m.done&&m.a?.length&&!changedAttendance()?`<div class="match-tools">${confirmed&&mid===s.data.active?btn('match-ref',icon('pitch',18)+'Arbitro'):''}${btn('watch',icon('clock',18)+'Apple Watch')}</div>`:''}
 ${local&&s.admin&&!m.done&&m.a?.length&&Object.keys(P).length>ids(m).length?btn('substitute',icon('shuffle',17)+'Sostituisci giocatore','wide'):''}
 </section></div>
 ${confirmed?preGameTools()+(view==='squadre'?starters():''):''}`
}
const lineupReady=()=>local||Array.isArray(s.teamRules)
function selectReserves(all){
 if(!s.admin||m.done||mid!==s.data.active)throw Error('Partita non disponibile.')
 const key=mid,revision=s.revision,size=m.size
 const order=[...new Set(all)]
 const selected=new Set(order.slice(0,size))
 open('Titolari e riserve',`<p>Seleziona ${size} titolari. Gli altri restano in lista d’attesa in ordine di disponibilità.</p>
 <strong class="selected-count" aria-live="polite"></strong>
 <div class="pick-bench">${order.map(id=>`<label><input type="checkbox" value="${esc(id)}" ${selected.has(id)?'checked':''}>${name(id)}</label>`).join('')}</div>
 <p class="hint">Salverai la lista solo alla conferma delle squadre.</p>`,()=>{
  if(key!==mid||revision!==s.revision)throw Error('Presenze cambiate. Riapri la lista.')
  const group=order.filter(id=>selected.has(id))
  if(group.length!==size)throw Error('Seleziona esattamente '+size+' titolari.')
  balancedOptions(s.data,group,{rules:s.teamRules??[],rating:score,roles:roles.slice(0,3)})
  const bench=order.filter(id=>!selected.has(id))
  setTimeout(()=>{if(key===mid&&revision===s.revision)teamPreview(group,bench)},0)
 },'Vedi le squadre')
 const update=()=>dialog.querySelector('.selected-count').textContent=selected.size+' / '+size+' titolari · '+(order.length-selected.size)+' riserve'
 dialog.querySelector('.pick-bench').onchange=({target})=>{
  if(target.checked)selected.add(target.value)
  else selected.delete(target.value)
  update()
 }
 update()
}
function promote(){
 if(!s.admin||!reserves().length||m.done||ids(m).length!==m.size)return
 const key=mid,revision=s.revision
 const missing=ids(m).filter(id=>answer(id)!=='yes')
 open('Cambio dalla panchina',select('Chi esce','out',{'':'Seleziona',...Object.fromEntries(ids(m).map(id=>[id,P[id].name+' · '+(m.a.includes(id)?'Bianchi':'Neri')]))},missing.length===1?missing[0]:'')+
 select('Chi entra','in',Object.fromEntries(reserves().map((id,i)=>[id,(i+1)+' · '+P[id].name])),reserves()[0])+
 '<p class="hint">Il sostituto prende squadra e turno di chi esce. Riapri il segnapunti dopo il cambio.</p>',async f=>{
  if(key!==mid||revision!==s.revision||missing.some(id=>id!==f.out)||present().some(id=>!ids(m).includes(id)))throw Error('Controlla tutti i presenti prima di confermare.')
  const next=swapReserve(m,f.out,f.in,teams=>checkPairRules(teams,s.teamRules??[]))
  await saveConfirmedLineup(key,next,revision,true)
  toast('Cambio confermato')
 },'Conferma cambio')
}
function pasteAttendance(){
 if(!s.admin||!m||m.done||mid!==s.data.active||!lineupReady())throw Error('Partita non disponibile.')
 const key=mid,revision=s.revision
 open('Incolla i presenti',`<p class="hint">Incolla ${m.size} nomi, uno per riga. Aggiungi le eventuali riserve in fondo. Puoi usare il nome completo o #numero di maglia. I presenti vengono salvati solo quando confermi le squadre.</p>
 <label>Presenti<textarea name="players" rows="8" maxlength="1600" required></textarea></label>`,f=>{
  if(key!==mid||revision!==s.revision)throw Error('Dati cambiati. Riapri la lista.')
  const {field:group,bench}=callUp(f.players,P,m.size)
  for(const id of reserves())if(!group.includes(id)&&!bench.includes(id))bench.push(id)
  if(bench.length)return setTimeout(()=>{if(key===mid&&revision===s.revision)selectReserves([...group,...bench])},0)
  // Controlla prima di chiudere la lista: se le regole sono incompatibili, il testo resta disponibile.
  balancedOptions(s.data,group,{rules:s.teamRules??[],rating:score,roles:roles.slice(0,3)})
  setTimeout(()=>{try{if(key!==mid||revision!==s.revision)throw Error('Dati cambiati. Riapri la lista.');teamPreview(group)}catch(e){fail(e)}},0)
 },'Vedi le squadre')
}
function teamRulesDialog(){
 if(!s.admin||!lineupReady())throw Error('Operazione riservata al master.')
 const revision=s.revision
 const current=(s.teamRules??[]).map(pair=>pair.map(id=>P[id]?.number?'#'+P[id].number:P[id]?.name??'').join(' / ')).join('\n')
 open('Incompatibilità private',`<p class="hint">Visibili solo al master. Scrivi una coppia per riga, separando i giocatori con / (esempio: #4 / #12). Questi due giocatori non finiranno nella stessa squadra.</p>
 <label>Coppie<textarea name="rules" rows="6" maxlength="4000">${esc(current)}</textarea></label>`,async f=>{
  const pairs=f.rules.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>parseAttendance(line.replaceAll('/','\n'),P,2).sort())
  if(pairs.length>200||new Set(pairs.map(p=>JSON.stringify(p))).size!==pairs.length)throw Error('Controlla le coppie ripetute o troppo numerose.')
  await saveTeamRules(pairs,revision)
  toast('Regole private salvate.')
 },'Salva regole')
}
function beforeKickoff(game){
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date())
 return now<game.date+' '+game.time
}
function savedFormation(group){
 if(!s.admin||mid!==s.data.active||m.official||!s.privateDraft)return null
 try{
  checkTeams(s.privateDraft,group,m.size)
  checkPairRules(s.privateDraft,s.teamRules??[])
  return s.privateDraft
 }catch{return null}
}
function teamPreview(importedGroup=null,bench=reserves().filter(id=>!importedGroup?.includes(id)),resume=null){
 if(!s.admin||m.done||mid!==s.data.active)throw Error('Partita non disponibile.')
 const group=[...(importedGroup??present())].sort(),key=mid,revision=s.revision,rules=s.teamRules??[]
 if(group.length>m.size)throw Error('Troppi presenti. Aggiorna i posti o le presenze.')
 if(!lineupReady())throw Error('Attendi il caricamento delle regole del gruppo.')
 const choices=balancedOptions(s.data,group,{rating:score,rules,roles:roles.slice(0,3)})
 let currentAllowed=true
 try{checkPairRules(m,rules)}catch{currentAllowed=false}
 const ready=!importedGroup&&m.official&&currentAllowed&&m.a?.length&&!changedAttendance()
 const canSave=!local&&s.club&&!m.official&&!importedGroup
 const initial=resume??(ready?m:!importedGroup&&savedFormation(group))
 if(initial){
  const same=t=>t.a.every(id=>initial.a.includes(id))||t.a.every(id=>initial.b.includes(id))
  const previous=choices.findIndex(same)
  if(previous>=0)choices.splice(previous,1)
  choices.unshift({a:initial.a,b:initial.b})
 }
 const ratings=Object.fromEntries(group.map(id=>[id,score(id)]))
 const assess=lineupModel(s.data,group,{rating:score,roles:roles.slice(0,3)})
 const variants=choices.slice(0,2).map(draft=>({draft,history:[]}))
 const titles=initial?[resume?'La tua bozza':ready?'In campo':'Bozza salvata',choices[1]&&assess(choices[1]).cost<assess(choices[0]).cost?'Consigliata':'Alternativa']:['Consigliata','Alternativa']
 let option=0,draft=variants[0].draft,picked=null,history=variants[0].history
 open('Prepara le squadre',`<div class="draft-tabs" role="group" aria-label="Formazioni">
  ${variants.map((_,i)=>`<button type="button" data-variant="${i}">${titles[i]}</button>`).join('')}
 </div>
 <div class="line swap-note"><p class="hint" role="status"></p><button type="button" class="undo-swap">Annulla</button></div>
 <div class="draft-teams"></div><div class="draft-analysis"></div>
 <details class="quick"><summary>Ordine portieri · ogni 6 minuti</summary>
 <p class="hint">Scegli un nome per scambiare due turni. Dopo l’ultimo riparte il primo.</p><div class="keeper-order"></div></details>
 ${bench.length?'<p class="hint">Riserve · '+bench.map(name).join(', ')+'</p>':''}
 <p class="hint">${canSave?'La bozza è visibile solo al master.':'Le modifiche restano private fino alla conferma.'}</p>
 <button type="button" class="publish-review wide">Rivedi pubblicazione…</button>`,canSave?async()=>{
   await saveDraft(key,revision,validated())
   view='squadre'
   render()
   toast('Bozza salvata. Solo tu puoi vederla.')
 }:null,'Salva bozza privata')
 function validated(){
   if(picked)throw Error('Completa lo scambio o deseleziona il giocatore.')
   if(!s.admin||key!==mid||s.data.active!==key||m.done||revision!==s.revision||!lineupReady())throw Error('Dati cambiati. Riapri la proposta.')
   checkTeams(draft,importedGroup??present(),m.size)
   checkPairRules(draft,rules)
   const origin=draft.a.some(id=>!choices[option].a.includes(id))?'changed':initial&&option===0?initial.origin??'unknown':'suggested'
   return {a:draft.a,b:draft.b,origin}
 }
 function review(){
  const next=validated()
  open('Pubblicare le squadre?',`<p>${date(m)} · ${esc(m.time)} · ${group.length}/${m.size} presenti</p>
   ${group.length<m.size?`<p class="warn">Mancano ${m.size-group.length} giocatori per completare la partita.</p>`:''}
   ${['a','b'].map((side,i)=>`<h3><i class="c${i}"></i> ${teamLabels[side]}</h3><p>${next[side].map(name).join(' · ')}</p>`).join('')}
   <p>Il gruppo vedrà queste squadre come ufficiali.${importedGroup?' Verranno aggiornate anche le presenze.':''}</p>
   ${m.official?'<p class="warn">Se cambi formazione, riapri il segnapunti. Le azioni già registrate restano legate alle vecchie squadre.</p>':''}
   <button type="button" class="wide edit-draft">Torna alla bozza</button>`,async()=>{
    await saveConfirmedLineup(key,{...validated(),bench},revision,!!importedGroup)
    view='squadre'
    render()
    toast('Squadre ufficiali. Puoi condividerle con il gruppo.')
   },'Pubblica squadre')
  dialog.querySelector('.edit-draft').onclick=()=>{try{validated();teamPreview(importedGroup,bench,next)}catch(e){fail(e)}}
 }
 const form=dialog.querySelector('form'),panel=form.querySelector('.draft-teams')
 const hint=form.querySelector('.swap-note [role=status]'),undo=form.querySelector('.undo-swap')
 const save=form.querySelector('.primary'),publish=form.querySelector('.publish-review')
 publish.onclick=()=>{try{review()}catch(e){fail(e)}}
 function paint(){
  form.querySelectorAll('[data-variant]').forEach((button,i)=>{
   button.setAttribute('aria-pressed',String(i===option))
   button.textContent=titles[i]+(variants[i].history.length?' •':'')
  })
  panel.innerHTML=['a','b'].map((side,i)=>{
   const team=draft[side]
   const avg=Math.round(team.reduce((total,id)=>total+ratings[id],0)/team.length)
   return `<div><div class="line lineup-title"><span><i class="c${i}"></i> ${teamLabels[side]}</span><b>${avg}</b></div>
    ${team.map(id=>`<button type="button" data-side="${side}" data-id="${esc(id)}" aria-pressed="${picked?.id===id}"><span>${name(id)}</span><b>${Math.round(ratings[id])}</b></button>`).join('')}</div>`
  }).join('')
  const analysis=form.querySelector('.draft-analysis')
  const expanded=analysis.querySelector('details')?.open
  analysis.innerHTML=draftSummary(draft,assess,history.length?choices[option]:null)
  if(expanded)analysis.querySelector('details').open=true
  const order=form.querySelector('.keeper-order')
  order.innerHTML=['a','b'].map(side=>`<div><b>${teamLabels[side]}</b>${draft[side].map((id,i)=>`<label>${i*6}′<select data-team="${side}" data-turn="${i}" ${picked?'disabled':''}>${draft[side].map((x,j)=>`<option value="${j}" ${x===id?'selected':''}>${name(x)}</option>`).join('')}</select></label>`).join('')}</div>`).join('')
  order.onchange=({target})=>{
   const {team,turn}=target.dataset,arr=draft[team].slice()
   ;[arr[turn],arr[target.value]]=[arr[target.value],arr[turn]]
   if(+turn===+target.value)return
   history.push(draft)
   draft={...draft,[team]:arr}
   paint()
  }
  hint.textContent=picked?'Scegli chi scambiare tra i '+(picked.side==='a'?'Neri':'Bianchi')+'.':'Tocca due avversari per scambiarli.'
  undo.hidden=!history.length
  if(save)save.disabled=!!picked
  publish.disabled=!!picked
 }
 panel.onclick=e=>{
  const player=e.target.closest('button')
  if(!player)return
  const {side,id}=player.dataset
  if(picked?.id===id)picked=null
  else if(!picked||picked.side===side)picked={side,id}
  else{
   const candidate=side==='a'?exchange(draft,id,picked.id):exchange(draft,picked.id,id)
   try{checkPairRules(candidate,rules)}catch(err){hint.textContent=err.message;return}
   history.push(draft)
   draft=candidate
   picked=null
  }
  paint()
 }
 undo.onclick=()=>{draft=history.pop();picked=null;paint()}
 form.querySelector('.draft-tabs').onclick=e=>{
  const button=e.target.closest('[data-variant]')
  if(!button||+button.dataset.variant===option)return
  variants[option].draft=draft
  option=+button.dataset.variant
  draft=variants[option].draft
  history=variants[option].history
  picked=null
  paint()
 }
 paint()
}
function replacement(){
 const key=mid,field=ids(m),bench=Object.keys(P).filter(id=>!field.includes(id))
 const absent=field.filter(id=>answer(id)!=='yes'),ready=bench.filter(id=>answer(id)==='yes')
 const options=(list,label)=>({'':'Seleziona',...Object.fromEntries(list.map(id=>[id,P[id].name+' · '+label(id)]))})
 open('Cambio giocatore',`<p>Il sostituto entra nella stessa squadra e prende il turno in porta di chi esce.</p>
 ${select('Chi esce?','out',options(field,id=>m.a.includes(id)?'Bianchi':'Neri'),absent.length===1?absent[0]:'')}
 ${select('Chi entra?','in',options(bench,id=>status[answer(id)]),ready.length===1?ready[0]:'')}
 <p class="hint">Chi esce risulterà assente e chi entra presente. L’eventuale bozza del referto rimane legata alla formazione originale.</p>`,f=>{
  if(!f.out||!f.in)throw Error('Indica entrambi i giocatori.')
  substitute(key,f.out,f.in)
  toast('Cambio confermato')
 },'Conferma cambio')
}
function changedAttendance(){
 return present().length!==ids(m).length||ids(m).some(id=>answer(id)!=='yes')
}
function draftSummary({a,b},assess=lineupModel(s.data,[...a,...b],{rating:score,roles:roles.slice(0,3)}),baseline=null){
 const {left,right,coverage,games,reports,cost}=assess({a,b})
 const change=baseline?cost-assess(baseline).cost:0
 const feedback=baseline?`<p class="hint" role="status">Equilibrio stimato ${Math.abs(change)<.01?'invariato':change>0?'peggiore':'migliore'} rispetto alla bozza iniziale.</p>`:''
 const diff=Math.abs(left.rating-right.rating)/a.length
 const gap=diff>0&&diff<1?'meno di 1':Math.round(diff)
 const total=(t,key)=>t.list.reduce((sum,p)=>sum+p[key],0)
 const row=(title,l,r)=>`<div><b>${l}</b><span>${title}</span><b>${r}</b></div>`
 const player=p=>`<div><b><span>${esc(shirtName(P[p.id]))}</span><em>${Math.round(p.rating)}</em></b><small>${p.games?p.won+' vitt. su '+p.games:'Esordio'}</small><small>${p.records?p.goals+' gol · '+p.assists+' assist':'Senza referti'}</small></div>`
 return `${feedback}<details class="scouting"><summary>Confronta le squadre<small>Scarto OVR medio · ${gap}</small></summary>
 <p class="hint">${left.rookies+right.rookies?'Esordienti per squadra: '+left.rookies+' e '+right.rookies+'. ':''}Il calcolo pesa OVR esatti, ruoli, forma, intese e disponibilità di referti.</p>
 <p class="hint">${coverage<a.length+b.length?'Storico parziale · ':''}${games===1?'1 gara':games+' gare'} · ${reports} con referto completo</p>
 <div class="compare">${row('Squadre','Bianchi','Neri')}${row('Media OVR',Math.round(left.rating/a.length),Math.round(right.rating/a.length))}
 ${row('Esordienti',left.rookies,right.rookies)}
 ${row('Con referto',left.known,right.known)}
 ${row('Referti totali',total(left,'records'),total(right,'records'))}
 ${['goals','assists'].map((k,i)=>row(i?'Assist':'Gol',total(left,'records')?total(left,k):'—',total(right,'records')?total(right,k):'—')).join('')}</div>
 <div class="duels"><b>Bianchi</b><b>Neri</b>${left.list.map((p,i)=>player(p)+player(right.list[i])).join('')}</div>
 <p class="hint">Giocatori in ordine di OVR. Gol e assist provengono dai referti completi. Chi è al debutto viene distribuito tra le squadre quando possibile.</p></details>`
}
const pitchKey='undicesimo:campo'
let pitchMode='cards'
try{if(localStorage.getItem(pitchKey)==='shirts')pitchMode='shirts'}catch{}
function fieldPosition(count,k,cards){
 if(cards&&count===4)return [[14,28],[14,78],[36,22],[36,72]][k]
 if(count===5){
  const shape=cards?[[12,50],[21,20],[21,80],[38,35],[38,65]]:[[10,50],[24,21],[24,79],[39,34],[39,66]]
  return shape[k]
 }
 if(!cards)return [10+14*(k%3),100*(Math.floor(k/3)+1)/(Math.ceil((count-k%3)/3)+1)]
 const columns=count<=2?1:2
 const column=k%columns,rows=Math.ceil((count-column)/columns)
 return [columns===1?25:14+22*column,100*(Math.floor(k/columns)+.5)/rows]
}
function fieldCard(id,label){
 const p=P[id]
 // Separa la divisa di giornata da quella personalizzata nella figurina.
 const player=hasAvatar(p)?{...p,face:{...p.face,shirt:0,pattern:1,scene:0}}:p
 return `<b class="foil pitch-card ${foilStyle(id)}">
  <b class="pitch-art"><strong>${Math.round(score(id))}</strong>${avatar(player,true)}</b>
  <b class="pitch-name">${label}</b></b>`
}
function pitch(){
 const stale=!m.done&&(!m.official||changedAttendance()||!m.a?.length)
 let teams=[m.a,m.b],note=''
 if(stale){
  const group=present()
  const full=group.length===m.size&&group.length%2===0
  const saved=savedFormation(group)
  let draft=saved
  if(!saved&&s.admin&&lineupReady()&&group.length<=m.size){
   try{
    draft=full?automaticDraft(s.data,group,{rating:score,rules:s.teamRules??[],roles:roles.slice(0,3)}):provisionalTeams(m,group,s.teamRules??[],score)
   }catch(e){return `<p class="warn">${esc(e.message)}</p>`}
  }
  if(!draft){
   const reason=group.length>m.size?'Controlla il numero di presenti.':
    group.length<2||!s.admin?'In attesa delle squadre ufficiali.':'Nessuna proposta disponibile. Controlla le regole e le presenze.'
   return `<p class="hint">${reason}</p><div class="pending-roster">${group.map(id=>person(id,chip(id),'Presente')).join('')}</div>`
  }
  teams=[draft.a,draft.b]
  note=saved?'<strong>Bozza salvata · Solo master</strong>':full?`<strong>Bozza automatica · Solo master</strong>${draftSummary(draft)}`:`<p class="hint" role="status"><strong>Anteprima privata · ${teams[0].length} contro ${teams[1].length}</strong><br>${group.length%2||group.length<4?'Per confermare servono almeno 4 presenti in numero pari.':'Premi Prepara per modificare o salvare la bozza.'}</p>`
 }
 const avg=t=>Math.round(t.reduce((n,id)=>n+score(id),0)/t.length)
 if(stale&&s.admin&&!m.official&&mid===s.data.active){
  if(s.draftFailed)note+='<p class="warn">Bozza privata non disponibile. Ricarica prima di modificare.</p>'
  else if(s.privateDraft&&!savedFormation(present()))note+='<p class="hint">Presenze o regole cambiate. Questa anteprima è ricalcolata.</p>'
 }
 const cards=pitchMode==='cards'
 const rows=Math.max(2,...teams.map(t=>Math.ceil(t.length/2)))
 return note+`<div class="pitch-mode" role="group" aria-label="Vista del campo">
  <button type="button" data-act="pitch-mode cards" aria-pressed="${cards}">${icon('people',16)}Figurine</button>
  <button type="button" data-act="pitch-mode shirts" aria-pressed="${!cards}">${icon('shirt',16)}Maglie</button>
 </div>
 <div class="legend">${teams.map((t,i)=>`<span><i class="c${i}"></i>${i?'Neri':'Bianchi'} <b>${avg(t)}</b></span>`).join('')}</div>
 <div class="field${cards?' with-cards':''}" style="--rows:${rows}"><div class="lines"><i></i><i></i></div>
 ${teams.map((t,i)=>{
  const sorted=m.official?t:[...t].sort((a,b)=>roles.indexOf(P[a].role)-roles.indexOf(P[b].role))
  return sorted.map((id,k)=>{
   const [x,y]=fieldPosition(t.length,k,cards)
   const label=esc(shirtName(P[id]))
   return `<button class="player" data-kit="${i}" title="${label}" aria-label="${label} · ${i?'Neri':'Bianchi'} · ${esc(P[id].number||'–')}" data-act="profile ${id}" style="left:${i?100-x:x}%;top:${y}%">${cards?fieldCard(id,label):jersey(Number(P[id].number)||'–',!i)+'<span>'+label+'</span>'}</button>`
  }).join('')
 }).join('')}</div>`
}
function pointsLabel(points){
 return (points>0?'+':'')+(points||0).toLocaleString('it-IT')
}
function results(){
 if(directReport(m)){
  return title('cup','Punti della partita')+`
   <p class="hint">${m.scoring===6?'Vittoria +1 · Pareggio 0 · Sconfitta −1.':m.scoring===5?'Solo chi vince riceve +1. Pareggio e sconfitta valgono 0.':'Gara storica con la formula precedente.'}</p>
   ${pendingAwards(m)?'':surveyButton()}
   ${s.admin?btn('result','Correggi referto','wide'):''}`+
   ids(m).map(id=>{
    const game=playerHistory(s.data,id).find(g=>g.key===mid)
    return person(id,`<span class="rating">${pointsLabel(contribution(game))} pt</span>`,
     (game.white?'Bianchi':'Neri')+(game.row?.[0]!=null?' · '+game.row[0]+' gol':'')+(game.row?.[1]!=null?' · '+game.row[1]+' assist':''))
   }).join('')
 }
 return title('cup','Tabellino')+(s.admin&&!m.tally?btn('finish',usesBallot(m)?'Verifica gol e chiudi il voto':'Chiudi voto MVP','wide'):'')+ids(m).map(id=>person(id,chip(id),(m.a.includes(id)?'Bianchi':'Neri')+' · '+m.stats[id].map((v,i)=>i===0||v?v+' '+fields[i].toLowerCase():'').filter(Boolean).join(' · '))).join('')
}
const input=(label,key,v='',type='text',extra='required maxlength="45"')=>`<label>${label}<input name="${key}" type="${type}" ${type==='number'?'inputmode="numeric"':''} value="${esc(v??'')}" ${extra}></label>`
function select(label,key,options,current){
 return `<label>${label}<select name="${key}">${Object.entries(options).map(([v,t])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`
}
const roleNames=['Difensori','Centrocampisti','Attaccanti','Da definire']
const roleCodes=['DIF','CEN','ATT','OVR']
let roleFilter='all'
const orders={rating:'Rating',value:'Valore di mercato',name:'Nome',...(local?{mvp:'MVP'}:{wins:'Vittorie'}),goals:'Gol',assists:'Assist'}
const orderKey=()=> 'undicesimo:ordine:'+JSON.stringify([s.club,s.uid||s.me||'master'])
const orderMemory=new Map()
function preferredOrder(){
 const key=orderKey()
 let value=orderMemory.get(key)
 try{value??=localStorage.getItem(key)}catch{}
 return Object.hasOwn(orders,value)?value:'rating'
}
function orderControl(){
 return select('Ordina per','order',orders,preferredOrder())
}
function ordered(list,order=preferredOrder()){
 const value=r=>order==='value'?quotation(r):r.totals[statIndex[order]]??r[order]??0
 return list.map(id=>({id,r:playerStats(id)}))
  .sort((a,b)=>value(b.r)-value(a.r)||shirtName(P[a.id]).localeCompare(shirtName(P[b.id]),'it'))
}
const statIndex={goals:0,assists:1}
const shorts={mvp:'MVP',attack:'ATT',defence:'DIF',keeper:'POR',playmaker:'REG'}
let ribbons=new Map(),readyForNews=false
const viewed=new Set()
const monthLabel=(month,short=false)=>new Date(month+'-01T12:00:00').toLocaleDateString('it-IT',{month:short?'short':'long',year:short?'2-digit':'numeric'})
function seals(id){
 const all=ribbons.get(id)||[]
 if(!all.length)return ''
 const medals=[...all].sort((a,b)=>Number(b.role==='mvp')-Number(a.role==='mvp'))
 return `<span class="medal-strip">${medals.map(b=>{
  const label=b.month?'Giocatore del mese · '+monthLabel(b.month):surveyCategories[b.role]+' · '+teamLabels[b.side]+(b.featured?' · In evidenza':'')
  return `<span class="seal ${b.month?'monthly':b.featured?'weekly':'earned'}" role="img" aria-label="${label}" title="${label}">${b.month?'POTM · '+monthLabel(b.month,true):shorts[b.role]}</span>`
 }).join('')}</span>`
}
function distinctions(id){
 const all=(ribbons.get(id)||[]).filter(b=>!b.month)
 const months=monthlyWinners(M).filter(b=>b.id===id)
 if(!all.length&&!months.length)return ''
 return '<div class="distinctions">'+(months.length?`<div class="monthly">${icon('cup',24)}
  <span>Giocatore del mese × ${months.length}<small>${months.map(b=>monthLabel(b.month)).join(' · ')}</small></span></div>`:'')+
  all.map(b=>`<div class="${b.featured?'weekly':'earned'}">${icon('medal',24)}
   <span>${surveyCategories[b.role]}<small>${teamLabels[b.side]} · ${date(b)}</small></span></div>`).join('')+'</div>'
}
function progression(data,id,key,again){
 const info=growth(data,id,key)
 if(!info)return
 const {old,rating,delta,record}=info
 const axes=visibleAxes(info.axes)
 const g=data.matches[key]
 const tone=n=>n>0?'up':n<0?'down':'level'
 const deltaText=n=>n?(n>0?'↑ ':'↓ ')+Math.abs(n).toLocaleString('it-IT'):'='
 const scoreline=Array.isArray(g.score)?g.score.join(' – '):''
 const team=record.white?'Bianchi':'Neri'
 const verdict=record.result>0?'Vittoria':record.result<0?'Sconfitta':'Pareggio'
 const awards=record.awards.map(role=>`<span>${icon('medal',16)}${surveyCategories[role]}</span>`).join('')
 const prizes=awardBonus(g,id)
 const actions=Math.round((record.bonus-prizes)*100)/100
 open(again?'Prova · Crescita':'La tua partita',`
  <div class="progression">
   <div class="growth-head"><span>${date(g)}</span></div>
   <div class="growth-art ${tone(delta)}">
    <div class="growth-card">${sticker(id,{...stats(data,id),rating})}</div>
    <div class="growth-total"><small>OVR PRIMA</small><span>${Math.round(old)}</span>
     <small>OVR ORA</small><strong>${Math.round(rating)}</strong>
     <b>${delta?deltaText(delta)+' pt':'Invariato'}</b></div>
   </div>
   <div class="growth-score"><b>${verdict} · ${team}</b><span>${scoreline?'Bianchi '+scoreline+' Neri':''}</span></div>
   ${awards?'<div class="growth-awards">'+awards+'</div>':''}
   <div class="growth-axes">${axes.map(a=>`<div class="${tone(a.delta)}">
    <span>${a.label}</span><b>${a.delta?`<em>${a.before} → </em>`:""}${a.value}</b><strong aria-label="Variazione ${pointsLabel(a.delta)}">${deltaText(a.delta)}</strong>
    <i style="--before:${a.before}%;--after:${a.value}%"></i>
   </div>`).join('')}</div>
   <div class="growth-points">
    <span>Risultato<b>${pointsLabel(record.result)} pt</b></span>
    ${record.complete?`<span>${record.row[0]} gol · ${record.row[1]} assist<b>${pointsLabel(actions)} pt</b></span>`:''}
    ${record.awards.length?`<span>Premi<b>${pointsLabel(prizes)} pt</b></span>`:''}
   </div>
   ${again?'<button class="primary wide prev" type="button">Torna alla prova</button>':''}
  </div>`)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const numbers=[...dialog.querySelectorAll('.growth-axes b')]
  const overall=dialog.querySelector('.growth-card .overall b')
  const start=performance.now()
  function evolve(now){
   if(!overall.isConnected||!dialog.open)return
   const t=Math.min(1,Math.max(0,(now-start-180)/720))
   const step=(a,b)=>Math.round(a+(b-a)*(1-(1-t)**3))
   overall.textContent=step(old,rating)
   axes.forEach((a,i)=>{if(a.delta)numbers[i].lastChild.textContent=step(a.before,a.value)})
   if(t<1)requestAnimationFrame(evolve)
  }
  evolve(start)
 }
 if(again)dialog.querySelector('.prev').onclick=again
}
function showNews(){
 if(!readyForNews||local||s.gate||!s.uid||dialog.open||document.hidden||mandatory())return
 if(installWhenIdle()||reloading||checking)return
 const id=s.resultPlayer,key=latestResult(s.data,id)
 if(!key)return releasePopup()
 const account='undicesimo:esito:'+JSON.stringify([s.club,s.uid,id])
 const stamp=JSON.stringify([key,M[key].resultsAt])
 let seen=viewed.has(account+stamp)
 try{seen=seen||localStorage.getItem(account)===stamp}catch{}
 if(seen)return releasePopup()
 progression(s.data,id,key)
 viewed.add(account+stamp)
 try{localStorage.setItem(account,stamp)}catch{}
}
function foilStyle(id){
 const p=P[id],i=roles.indexOf(preferredRole(p)),awards=ribbons.get(id)||[]
 const edition=awards.some(x=>x.month)?'lunar':awards.some(x=>x.featured)?'gold':awards.length?'ice':''
 return 'position-'+(i===3?(p.look??2)%4:i+1)+' '+edition
}
function sticker(id,r,metric='name'){
 const p=P[id],role=preferredRole(p),i=roles.indexOf(role)
 const stat=statIndex[metric]??0
 return `<span class="foil ${foilStyle(id)}">
  <span class="artwork">
   <span class="overall"><b>${Math.round(r.rating)}</b><span>${roleCodes[i]}</span></span>
   ${avatar(p,true)}
   ${trophyStamp(id)}<span class="emblem">${icon('shirt',20)}<b>${esc(p.number||'–')}</b></span>
  </span>
  <span class="player-name">${esc(shirtName(p))}</span>
  <span class="role-line"><span class="player-role">${role==='Da definire'?'Ruolo da definire':role}</span>${id===s.me?'<span class="you">Tu</span>':''}</span>
  ${seals(id)}
  <span class="mini-stats">${[r.games,actionTotal(r,stat),local?r.mvp:r.wins].map((n,j)=>`<span><b>${n}</b>${['Partite',fields[stat],local?'MVP':'Vittorie'][j]}</span>`).join('')}</span>
  <span class="card-value"><span>Valore</span> ${euro(quotation(r))}</span>
 </span>`
}
function starters(){
 const lineup=ids(m)
 return `<div class="line club-heading"><h2>In campo</h2><span>${lineup.length} convocati</span></div>
 <div class="club-row">${lineup.map(id=>btn('profile '+id,sticker(id,playerStats(id)),'sticker')).join('')}</div>`
}
shortcuts(main,dialog,id=>{
 if(!Object.hasOwn(P,id))return
 const player=P[id]
 open('Azioni rapide',`<section class="quick-actions">
 <div>${avatar(player)}<strong>${esc(shirtName(player))}</strong><b>OVR ${Math.round(score(id))}</b></div>
 ${btn('profile '+id,icon('right')+'Apri scheda','wide')}
 ${Object.keys(P).length>1?btn('pairs '+id,icon('people')+'Insieme e contro','wide'):''}
 ${myProfile(id)?btn('customize '+id,icon('edit')+(hasAvatar(player)?'Modifica avatar':'Crea avatar'),'wide'):''}
 </section>`)
})
const euro=n=>n.toLocaleString('it-IT')+' €'
const changeLabel=delta=>delta>0?'+'+euro(delta):delta<0?'−'+euro(-delta):'Stabile'
const movement=delta=>delta>0?'rise':delta<0?'drop':'flat'
const quoteFormat=new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'short',year:'2-digit'})
const quoteDate=day=>quoteFormat.format(new Date(day+'T12:00:00'))
function marketGraph(row){
 const values=[row.initial,...row.events.map(e=>e.value).reverse()]
 if(values.length<2)return ''
 const min=Math.min(...values),range=Math.max(...values)-min
 const coords=values.map((v,i)=>[6+i*168/(values.length-1),range?46-40*(v-min)/range:26])
 const line=coords.map(p=>p.join(',')).join(' ')
 return `<svg class="market-chart ${movement(row.delta)}" viewBox="0 0 180 52" aria-hidden="true">
  <path d="M${line} L174,52 H6 Z" fill="currentColor" opacity=".09"/>
  <polyline points="${line}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
  ${coords.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.8" fill="currentColor"/>`).join('')}</svg>`
}
function market(){
 const rows=Object.keys(P).filter(id=>marketRole==='all'||preferredRole(P[id])===marketRole)
  .map(lastPrice).filter(row=>marketSort==='value'||movement(row.delta)===marketSort)
 const rank=row=>marketSort==='value'?row.value:marketSort==='rise'?row.delta:-row.delta
 rows.sort((a,b)=>rank(b)-rank(a)||shirtName(P[a.id]).localeCompare(shirtName(P[b.id]),'it'))
 const squad=readFantasy()
 let place=0
 return `${squad?`<button type="button" class="fantasy-link" data-act="fantasy">
  ${icon('shirt',24)}<span>Rosa fantasy · ${squad.cards.length}/${squadLimit}<small>${euro(squad.cash)} · Sul dispositivo</small></span>${icon('right')}</button>`:'<p class="hint">Memoria locale non disponibile per la rosa fantasy.</p>'}
 <section class="market">
 <div class="line"><h2>Quotazioni</h2>${Object.keys(P).length>1?btn('compare-market','Confronta','compact'):''}</div>
 <p class="hint">Euro di fantasia · Variazione dopo l’ultima partita di ciascun giocatore.</p>
 ${select('Ruolo','marketRole',{all:'Tutti i ruoli',...Object.fromEntries(roles.map((role,i)=>[role,roleNames[i]]))},marketRole)}
 <div class="market-order" role="group" aria-label="Ordina quotazioni">
 ${Object.entries({value:'Valore',rise:'Rialzi',drop:'Ribassi'}).map(([key,title])=>
  `<button type="button" data-sort="${key}" data-act="sort-market ${key}" aria-pressed="${marketSort===key}">${title}</button>`).join('')}</div>
 <div class="market-rows" aria-live="polite">${rows.map((entry,i)=>{
   const {id,value,delta,events}=entry,last=events[0]
   if(!i||rank(entry)!==rank(rows[i-1]))place=i+1
   const owned=squad?.cards.some(([pid])=>pid===id)
   return btn('quote '+id,`<span class="price-rank">${place}</span>${avatar(P[id])}
    <span>${esc(shirtName(P[id]))}<small>${owned?'In rosa · ':''}${last?quoteDate(last.date)+(last.pending?' · provv.':''):'Quotazione iniziale'}</small></span>
    <strong>${euro(value)}<small class="${movement(delta)}">${last?changeLabel(delta):'—'}</small></strong>`,'quote-row')
  }).join('')||'<p class="hint">Nessun giocatore con questi filtri.</p>'}</div></section>`
}
const fantasyKey=()=> 'undicesimo:fantasy:'+JSON.stringify([s.club??'demo',s.uid??s.me])
function readFantasy(){
 try{
  const saved=JSON.parse(localStorage.getItem(fantasyKey()))
  return fantasySquad(saved,new Map(Object.keys(P).map(id=>[id,quotation(playerStats(id))])))
 }catch{return null}
}
function fantasy(){
 const squad=readFantasy()
 if(!squad)return toast('Rosa non disponibile in questo browser.')
 const {cards,cash,value,delta}=squad
 open('Rosa fantasy',`<div class="market">
 <p class="hint">Scegli fino a ${squadLimit} figurine con ${euro(initialBudget)} virtuali. Questa simulazione resta su questo dispositivo, nel browser o nell’app in uso.</p>
 <div class="wallet"><span>Disponibili<b>${euro(cash)}</b></span><span>Valore rosa<b>${euro(value)}</b></span></div>
 <p class="line">Patrimonio <b>${euro(cash+value)}</b></p>
 <div class="fantasy-field" aria-hidden="true">${Array.from({length:squadLimit},(_,i)=>{
  const p=P[cards[i]?.[0]]
  return p?`<span>${avatar(p)}<b>${esc(shirtName(p))}</b></span>`:'<span><i>'+ (i+1)+'</i></span>'
 }).join('')}</div>
 <p class="line">Guadagno o perdita <b class="${movement(delta)}">${changeLabel(delta)}</b></p>
 <h3>Le mie carte · ${cards.length}/${squadLimit}</h3>
 ${cards.map(([id,cost])=>{
  const price=quotation(playerStats(id))
  return btn('owned '+id,`${avatar(P[id])}<span>${esc(shirtName(P[id]))}<small>Pagata ${euro(cost)}</small></span><strong>${euro(price)}<small class="${movement(price-cost)}">${changeLabel(price-cost)}</small></strong>`,'quote-row')
 }).join('')||'<p class="hint">Apri una quotazione nel mercato e scegli Acquista.</p>'}
 <p class="hint">Puoi rivendere alla quotazione corrente. Se un giocatore lascia il gruppo recuperi il prezzo pagato. Le convocazioni reali restano invariate.</p>
 ${btn('market','Vai al mercato','primary wide')}</div>`)
}
function trade(id,action){
 const squad=readFantasy(),key=fantasyKey()
 if(!squad||!Object.hasOwn(P,id))return
 const price=quotation(playerStats(id))
 const updated=transfer(squad,action,id,price)
 const buy=action==='buy'
 open(buy?'Conferma acquisto':'Conferma vendita',`<div class="market">
 <div class="market-head">${avatar(P[id])}<h3>${esc(shirtName(P[id]))}</h3></div>
 <p class="line">Quotazione <b>${euro(price)}</b></p>
 <p class="line">Saldo dopo ${buy?'l’acquisto':'la vendita'} <b>${euro(updated.cash)}</b></p>
 <p class="hint">Solo euro virtuali. La rosa fantasy resta su questo dispositivo.</p>${btn('quote '+id,'Annulla','wide')}</div>`,()=>{
  if(key!==fantasyKey()||!Object.hasOwn(P,id)||JSON.stringify(readFantasy())!==JSON.stringify(squad)||quotation(playerStats(id))!==price)throw Error('Rosa o prezzo cambiati. Riapri il mercato.')
  try{localStorage.setItem(key,JSON.stringify(updated))}catch{throw Error('Salvataggio non riuscito. Controlla lo spazio disponibile.')}
  render()
  fantasy()
 },buy?'Conferma acquisto':'Conferma vendita')
}
function compareMarket(){
 const players=Object.keys(P).sort((a,b)=>quotation(playerStats(b))-quotation(playerStats(a)))
 const options=Object.fromEntries(players.map(id=>[id,P[id].name]))
 const first=players.find(id=>marketRole===preferredRole(P[id]))??players[0]
 const second=players.find(id=>id!==first)
 if(!second)return
 open('Confronta figurine',`<div class="market-pair">${select('Prima figurina','left',options,first)}${select('Seconda figurina','right',options,second)}</div>
 <div class="market comparison"></div><p class="hint">Valori in euro di fantasia. Variazioni rispetto all’ultima partita giocata.</p>`)
 const form=dialog.querySelector('form')
 function paint(){
  const {left,right}=form.elements
  for(const field of [left,right])for(const option of field.options)option.disabled=option.value===(field===left?right:left).value
  const pair=[left.value,right.value].map(id=>({id,r:playerStats(id),...lastPrice(id)}))
  const row=(label,format)=>`<div><b>${format(pair[0])}</b><span>${label}</span><b>${format(pair[1])}</b></div>`
  form.querySelector('.comparison').innerHTML=`<div class="market-pair">${pair.map(({id,value,delta,events})=>`<div>${avatar(P[id])}<small>${preferredRole(P[id])}</small><b>${euro(value)}</b><small class="${movement(delta)}">${events.length?changeLabel(delta):'—'}</small></div>`).join('')}</div>
   ${row('Rating',p=>Math.round(p.r.rating))}${row('Partite',p=>p.r.games)}${row('Gol',p=>p.r.totals[0])}${row('Assist',p=>p.r.totals[1])}`
 }
 form.onchange=paint
 paint()
}
function predictionTeams(game){
 const sides=['a','b'].map((side,i)=>{
  const team=game[side].filter(id=>Object.hasOwn(P,id))
  if(!team.length)return ''
  const players=team.map(id=>playerStats(id))
  const average=players.reduce((sum,r)=>sum+r.rating,0)/players.length
  const value=players.reduce((sum,r)=>sum+quotation(r),0)
  return `<div><strong><i class="c${i}"></i>${teamLabels[side]}</strong>
   <b>${average.toLocaleString('it-IT',{maximumFractionDigits:1})} <small>OVR</small></b><small>${euro(value)}</small>
   <ul>${team.map(id=>`<li>${esc(shirtName(P[id]))}</li>`).join('')}</ul></div>`
 })
 return `<details class="quick"><summary>Squadre in campo${icon('down',16)}</summary>
  <div class="matchup">${sides.join('')}</div>
  <small>Overall medio e valore totale delle figurine. Le quotazioni sono di fantasia.</small></details>`
}
async function loadPredictions(root,sign=null){
 const key=s.data.active??null,game=M[key]
 const fixture=game&&{a:game.a,b:game.b,date:game.date,time:game.time}
 const start=performance.now()
 if(local||!s.club){root.innerHTML='<section>Accedi al gruppo per giocare ai pronostici.</section>';return}
 clearTimeout(predictionTimer)
 root.querySelectorAll('button').forEach(button=>button.disabled=true)
 try{
  const result=await predict(key,sign,sign?fixture:null)
  if(!root.isConnected)return
  const {phase,pick,player,standings,remaining}=result
  const canPlay=phase==='open'&&!!player
  const compact=!!root.dismiss
  if(compact){
   if(!canPlay||pick){
    if(sign&&pick===sign)toast('Pronostico salvato · '+pick)
    root.remove()
    return
   }
   root.hidden=false
  }
  const labels={'1':'Bianchi','X':'Pareggio','2':'Neri'}
  const message={empty:'Nessuna partita in programma.',waiting:'Si gioca appena le squadre sono ufficiali e le presenze corrispondono.',closed:'Pronostici chiusi.',final:'Partita conclusa.',
   open:player?'Scegli un segno e salva prima del calcio d’inizio.':'Collega la tua figurina per giocare.'}
  let place=0
  root.innerHTML=`<section class="ticket">
   <div class="ticket-head"><h2>${compact?'Chi vince?':'Pronostico 1X2'}</h2>${compact?'<button type="button" class="skip-pick">Più tardi</button>':''}</div>
   ${game?`<p>${date(game)} · ${esc(game.time)} (Roma)</p>`:''}
   ${game&&game.official&&phase!=='waiting'?predictionTeams(game):''}
   <p class="hint">${compact?'Gioca anche se non sei in campo.':message[phase]}</p>
   <div class="signs" role="group" aria-label="Esito">${['1','X','2'].map(k=>`<button type="button" data-sign="${k}" aria-pressed="${pick===k}" ${canPlay?'':'disabled'}><b>${k}</b>${labels[k]}</button>`).join('')}</div>
   ${pick?`<p class="my-pick">Pronostico salvato · ${pick} · ${labels[pick]}</p>`:''}
   ${canPlay?`<button type="button" class="primary wide" data-submit-pick disabled>${pick?'Modifica':'Salva'} pronostico</button>`:''}
   <p class="hint">Un punto per ogni esito indovinato. Nessuna puntata e nessun effetto sul rating.</p></section>
   <section><h2>Classifica pronostici</h2>
   ${standings.length?`<div class="pick-row hint"><span>Giocatore</span><span>Giocate</span><span>Punti</span></div>${standings.map(({giocatore:id,giocate,punti},i)=>{
    if(!i||punti!==standings[i-1].punti)place=i+1
    return `<div class="pick-row"><span>${place} · ${name(id)}${id===player?' (tu)':''}<small>${giocate?Math.round(punti*100/giocate)+'% di pronostici esatti':'—'}</small></span><span>${giocate}</span><b>${punti}</b></div>`
   }).join('')}`:'<p class="hint">I punti appariranno alla chiusura del primo referto con pronostici.</p>'}</section>`
  if(compact){
   root.querySelector('.ticket').nextElementSibling.remove()
   root.querySelector('.ticket').lastElementChild.remove()
   root.querySelector('.skip-pick').onclick=root.dismiss
  }
  if(!canPlay)return
  let chosen=pick
  const submit=root.querySelector('[data-submit-pick]')
  const buttons=root.querySelectorAll('[data-sign]')
  for(const button of buttons)button.onclick=()=>{
   chosen=button.dataset.sign
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
   submit.disabled=chosen===pick
  }
  submit.onclick=()=>loadPredictions(root,chosen)
  const delay=remaining*1000-(performance.now()-start)
  if(delay<2147483000)predictionTimer=setTimeout(()=>{
   if(!root.isConnected)return
   root.querySelectorAll('button').forEach(button=>button.disabled=true)
   loadPredictions(root)
  },Math.max(500,delay))
 }catch{
  if(root.dismiss&&!sign)return root.remove()
  if(root.isConnected)root.innerHTML='<section><p role="alert">Pronostico non verificato. Controlla la connessione, le squadre e l’orario della partita.</p>'+btn('predictions','Riprova','wide')+'</section>'
 }
}
function quote(id,fromSquad=false){
 if(!Object.hasOwn(P,id))return
 const row=marketTrend(s.data,id)
 const {value,delta,events}=row
 const percent=(delta/(value-delta)).toLocaleString('it-IT',{style:'percent',maximumFractionDigits:1,signDisplay:'exceptZero'})
 const {base,weights}=valuation(playerStats(id))
 const squad=readFantasy()
 const owned=squad?.cards.some(([pid])=>pid===id)
 const blocked=squad&&!owned&&(squad.cards.length>=squadLimit?'Rosa completa':squad.cash<value?'Budget insufficiente':'')
 open('Quotazione',(fromSquad?back('fantasy','Rosa fantasy'):location.hash==='#mercato'?back('close','Mercato'):back('profile '+id,'Scheda giocatore'))+`<div class="market">
 <div class="market-head">${avatar(P[id])}<h3>${esc(shirtName(P[id]))}</h3></div>
 <b class="market-value">${euro(value)}</b>
 ${squad?`<div class="trade-action">${blocked?btn('fantasy',blocked+' · Apri rosa','wide'):btn((owned?'sell ':'buy ')+id,(owned?'Vendi':'Acquista')+' · '+euro(value),'primary wide')}<small>Rosa fantasy · ${euro(squad.cash)} virtuali disponibili</small></div>`:''}
 ${events.length?`<p class="${movement(delta)}">${changeLabel(delta)}${delta?' ('+percent+')':''} · ultima partita</p>${marketGraph(row)}
 <div class="trend-axis"><span>Da ${euro(row.initial)}</span><span>Oggi</span></div>
 <h3>${events.length===1?'Ultima partita':'Ultime '+events.length+' partite'}</h3>
 ${events.map(e=>`<div class="price-event"><span>${quoteDate(e.date)}${e.pending?' *':''}</span><b>${euro(e.value)}</b><span class="${movement(e.delta)}">${changeLabel(e.delta)}</span></div>`).join('')}
 ${events.some(e=>e.pending)?'<p class="hint">* Valore provvisorio in attesa dei bonus.</p>':''}`:'<p>Quotazione iniziale. Il grafico comparirà dopo la prima partita.</p>'}
 <details class="quick"><summary>Come si calcola?</summary>
 <div class="price-factors"><div>Base da overall <b>${euro(base)}</b></div>
 ${Object.entries(weights).map(([k,v])=>`<div>${k[0].toUpperCase()+k.slice(1)} <b>${v.toLocaleString('it-IT',{style:'percent',maximumFractionDigits:1,signDisplay:'exceptZero'})}</b></div>`).join('')}</div>
 <p>Si parte da 1 milione a 50 di overall. Ogni 6 punti il valore di base raddoppia. Sommiamo le percentuali sulla base e arrotondiamo al migliaio.</p>
 <p>Ogni presenza vale il 2% fino a 10 partite. Contano anche il saldo tra vittorie e sconfitte, i premi sportivi e le medie di gol e assist. Le prime gare pesano meno e ogni voce ha un limite.</p>
 <p>I valori sono fittizi. La classifica e le squadre restano indipendenti dal mercato. Lo storico si ricalcola con i referti e il rating di base attuali.</p></details>
 ${btn('profile '+id,'Apri figurina','wide')}</div>`)
}
const legendBook=()=>s.data.legends??{}
const legendById=id=>Object.hasOwn(legendBook(),id)?legendBook()[id]:null
function commemorativeCard(p){
 const shirt=`<svg class="legacy-shirt" viewBox="0 0 160 132" aria-hidden="true">
 <path fill="#21302d" stroke="#a98a4a" stroke-width="2" d="M56 5Q80 13 104 5L137 18L158 55L131 70L121 57L124 131H36L39 57L29 70L2 55L23 18Z"/>
 <path fill="#0f1b1b" d="M39 57L28 21L46 14L52 130H36ZM121 57L132 21L114 14L108 130H124Z"/>
 <path fill="none" stroke="#f4d18e" stroke-width="3" d="M56 5Q80 34 104 5M52 11L27 22L10 51M108 11L133 22L150 51M6 48L32 62M154 48L128 62"/>
 <path fill="none" stroke="#fff" opacity=".16" d="M56 27V130M68 27V130M80 27V130M92 27V130M104 27V130"/>
 <text x="80" y="84" font-size="44" font-weight="850" fill="#ffe6aa" text-anchor="middle">${esc(legendInitials(p))}</text></svg>`
 return `<span class="legacy-foil">
  <span class="legacy-paper">
   <span class="legacy-seal">✦ &nbsp; LEGGENDA &nbsp; ✦</span>
   <span class="legacy-art"><span class="legacy-ovr">${legendOverall(p)}<small>OVR</small></span>
    ${p.motif==='gazelle'?`<svg class="legacy-gazelle" viewBox="0 0 160 95" aria-hidden="true"><path d="${gazelle}"/></svg>`:''}
    ${hasAvatar(p)?avatar(p,true):shirt}
   </span>
   <span class="legacy-name" title="${esc(p.nickname)}">${esc(p.nickname)}</span>
   <span class="legacy-scores"><span><b>${p.speed}</b>Velocità</span><span><b>${p.attack}</b>Attacco</span></span>
   <span class="legacy-star">✦</span>
  </span></span>`
}
// Il server restituisce soltanto i totali e la scelta dell'account corrente.
let heartState
const heartIcon=`<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z"/></svg>`
function heartButton(id){
 if(local||!s.club)return ''
 return `<button type="button" class="legacy-heart" data-heart="${esc(id)}" data-act="heart ${esc(id)}" aria-label="Caricamento cuori" disabled>${heartIcon}<span aria-live="polite">…</span></button>`
}
function legendSpotlight(){
 const seen='undicesimo:leggende:'+JSON.stringify([s.uid,s.club])
 if(legendIntros.get(s.uid)!==true)return ''
 const keys=Object.keys(legendBook()).sort()
 if(!keys.length)return ''
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date())
 const id=keys[Math.floor(Date.parse(day)/86400000)%keys.length]
 const p=legendById(id)
 if(!p)return ''
 legendIntros.set(s.uid,false)
 try{localStorage.setItem(seen,'1')}catch{}
 rememberLegend(s.uid).catch(()=>{})
 return `<article class="legacy-spot">
  <button type="button" class="spot-open" data-act="legend ${esc(id)}">
   ${commemorativeCard(p)}
   <span class="spot-copy"><span>✦ Leggende</span><strong>${esc(p.nickname)}</strong><span>${esc(p.name)}</span></span>
   ${icon('right',18)}
  </button>
  ${heartButton(id)}
 </article>`
}
function heartControls(){
 return document.querySelectorAll('main [data-heart],dialog[open] [data-heart]')
}
function paintHearts(state){
 for(const button of heartControls()){
  const id=button.dataset.heart,card=state.data?.cards[id]
  const failed=state.failed&&!state.busy
  const label=failed?'Riprova':!card?'…':String(card.total)
  const name=legendById(id)?.nickname??''
  button.disabled=state.busy||(!failed&&(!card||!state.data.enabled))
  button.setAttribute('aria-pressed',String(!!card?.mine&&!failed))
  const action=failed?'Ricarica cuori':!card?'Caricamento cuori':!state.data.enabled?'Cuori':card.mine?'Togli il cuore':'Metti un cuore'
  button.setAttribute('aria-label',action+' · '+name+(card&&!failed?' · '+label:''))
  if(button.lastElementChild.textContent!==label)button.lastElementChild.textContent=label
 }
}
async function syncHearts(id=null,force=false){
 if(local||!s.club||s.gate||!heartControls().length)return
 const key=JSON.stringify([s.club,s.uid])
 if(heartState?.key!==key)heartState={key,stamp:0,busy:false}
 const state=heartState
 if(state.busy){paintHearts(state);return}
 const card=state.data?.cards[id]
 const writing=!!(id&&card&&state.data.enabled&&!state.failed)
 const current=state.data&&[...heartControls()].every(b=>Object.hasOwn(state.data.cards,b.dataset.heart))
 if(!writing&&!force&&!id&&current&&!state.failed&&Date.now()-state.stamp<30000){
  paintHearts(state)
  return
 }
 state.busy=true
 paintHearts(state)
 try{
  state.data=await legendHearts(s.club,writing?id:null,writing?!card.mine:null)
  state.stamp=Date.now()
  state.failed=false
 }catch{
  state.failed=true
  if(writing&&state===heartState)toast('Cuore non verificato. Tocca Riprova per controllare.')
 }finally{
  state.busy=false
  if(state===heartState&&!s.gate)paintHearts(state)
 }
}
setInterval(()=>{if(!document.hidden)syncHearts(null,true)},45000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncHearts(null,true)})
function legends(){
 const entries=Object.entries(legendBook()).sort(([,a],[,b])=>a.nickname.localeCompare(b.nickname,'it'))
 return `<div class="line">${back('page 1','Giocatori')}${s.admin?btn('legend-edit',icon('plus')+'Aggiungi','compact primary'):''}</div>
 <div class="legacy-title"><span>${esc(clubName())} · Album storico</span><h1>Leggende</h1></div>
 ${entries.length?`<div class="legacy-grid">${entries.map(([key,p])=>'<div class="legacy-item">'+btn('legend '+key,commemorativeCard(p)+`<span class="legacy-caption">${esc(p.name)}</span>${entries.length===1?`<span class="legacy-open">Scopri la leggenda ${icon('right',14)}</span>`:''}`,'legacy-entry')+heartButton(key)+'</div>').join('')}</div>`:'<section><p>Qui raccogliamo le figurine di chi ha fatto la storia della squadra.</p>'+ (s.admin?btn('legend-edit','Crea la prima leggenda','wide'):'Il master può aggiungere la prima leggenda.')+'</section>'}
 <p class="hint legacy-note">Valori di fantasia. Le leggende restano fuori da convocazioni, classifiche e mercato.</p>`
}
const storyButton=(id,legend=false)=>btn((legend?'story-legend ':'story ')+id,icon('picture')+'Condividi storia','wide')
function shareCard(id,legend){
 const p=legend?legendById(id):P[id]
 if(!p)return toast('Figurina non disponibile.')
 const r=legend?null:playerStats(id)
 const style=legend?null:getComputedStyle(dialog.querySelector('.featured .foil'))
 const colors=legend?{kit:'#d2a553',mid:'#82541d',dark:'#392d20',trim:'#fff0c3'}:
  Object.fromEntries(['kit','mid','dark','trim'].map(key=>[key,style.getPropertyValue('--'+key).trim()]))
 const portrait=legend&&!hasAvatar(p)?dialog.querySelector('.legacy-shirt').outerHTML:avatar(p,true)
 return showSummary({},null,()=>storyFile({
  portrait,legend,colors,motif:legend?p.motif:null,
  name:legend?p.nickname:shirtName(p),overall:legend?legendOverall(p):Math.round(r.rating),
  badge:legend?'Leggenda':preferredRole(p)==='Da definire'?'Giocatore':preferredRole(p),
  stats:legend?[['Velocità',p.speed],['Attacco',p.attack]]:[['Partite',r.games],['Gol',actionTotal(r,0)],['Assist',actionTotal(r,1)]],
  lines:legend?[p.skill1,p.skill2]:['Valore virtuale · '+euro(quotation(r)),r.wins+(r.wins===1?' vittoria':' vittorie')],
  quote:legend?p.memory:null
 }))
}
function showLegend(id){
 const p=legendById(id)
 if(!p)return toast('Figurina non disponibile.')
 open('Leggenda',`<div class="legacy-detail">
  ${commemorativeCard(p)}<h3>${esc(p.name)}</h3>
  ${p.nickname.length>12?`<b>${esc(p.nickname)}</b>`:''}
  ${p.memory?`<p>«${esc(p.memory)}»</p>`:''}
  <div class="legacy-skills">${[p.skill1,p.skill2].map(skill=>`<span>✦ <b>${esc(skill)}</b></span>`).join('')}</div>
  ${heartButton(id)}
  </div>${storyButton(id,true)}${s.admin?btn('legend-avatar '+id,icon('user')+(hasAvatar(p)?'Modifica avatar':'Crea avatar'),'primary wide')+btn('legend-edit '+id,icon('edit')+'Modifica leggenda','wide'):''}`)
 syncHearts()
}
function legendWriter(id){
 const original=legendById(id),club=s.club,uid=s.uid
 return async next=>{
  if(!s.admin||s.gate||s.club!==club||s.uid!==uid)throw Error('Riapri il gruppo come master.')
  await updateData(data=>updateLegends(data,id,original,next))
  if(next&&s.club===club&&location.hash==='#leggende')showLegend(id)
 }
}
function editLegend(id){
 if(!s.admin)return
 const p=id?legendById(id):null
 if(id&&!p)return toast('Riapri l’album.')
 const save=legendWriter(id??crypto.randomUUID())
 const number=(label,k)=>input(label,k,p?.[k]??99,'number','required min="1" max="120" step="1"')
 open(p?'Modifica leggenda':'Nuova leggenda',`<p class="hint">Solo nell’album del gruppo. Puoi creare l’avatar dopo il salvataggio.</p>
 ${input('Nome e cognome','name',p?.name)}
 ${input('Soprannome','nickname',p?.nickname,'text','required maxlength="22"')}
 <div class="market-pair">${number('Velocità','speed')}${number('Attacco','attack')}</div>
 <p class="hint">Da 1 a 120. L’overall è la media dei due valori.</p>
 ${input('Prima abilità','skill1',p?.skill1,'text','required maxlength="32"')}
 ${input('Seconda abilità','skill2',p?.skill2,'text','required maxlength="32"')}
 ${select('Sfondo','motif',{field:'Campo',gazelle:'Gazzella'},p?.motif||'field')}
 <label>Ricordo della squadra (facoltativo)<textarea name="memory" maxlength="140" rows="3">${esc(p?.memory)}</textarea></label>
 ${p?btn('legend-remove '+id,'Rimuovi dall’album','plain'):''}`,fields=>save({...p,...legendFields(fields)}),'Salva leggenda')
}
function legendAvatar(id){
 const p=legendById(id)
 if(!p||!s.admin)return
 const save=legendWriter(id)
 customize(id,false,{p,save:face=>save({...p,face})})
}
function album(list){
 if(location.hash==='#leggende')return legends()

 const order=preferredOrder()
 const entries=ordered(list.filter(id=>roleFilter==='all'||preferredRole(P[id])===roleFilter),order)
 return `<div class="line"><h1>Giocatori <span class="total">${list.length}</span></h1>${s.admin?btn('edit',icon('plus')+'Aggiungi','primary compact'):''}</div>
 <div class="album-links">
 ${btn('market',icon('cup',18)+'<span>Mercato</span><small>Quotazioni e variazioni</small>'+icon('right',16),'open-market wide')}
 ${btn('legends',icon('medal',18)+'<span>Leggende</span><small>Album storico</small>'+icon('right',16),'open-market legacy-link wide')}
 </div>
 <div class="album-tools">
 ${select('Ruolo preferito','filterRole',{all:'Tutti i ruoli',...Object.fromEntries(roles.map((role,i)=>[role,roleNames[i]]))},roleFilter)}
 ${orderControl()}
 </div>
 ${entries.length?'<p class="hint">Tieni premuta una scheda per le azioni rapide.</p>':''}
 <div class="roster">${entries.map(({id,r})=>btn('profile '+id,sticker(id,r,order),'sticker')).join('')}</div>
 ${!entries.length?`<p>${list.length?'Nessun giocatore in questo ruolo.':'Aggiungi il primo giocatore per iniziare la raccolta.'}</p>`:''}`
}
main.addEventListener('change',e=>{
 const field=e.target.name
 if(field==='marketRole')marketRole=e.target.value
 else if(field==='filterRole')roleFilter=e.target.value
 else if(field==='order'&&Object.hasOwn(orders,e.target.value)){
  const key=orderKey()
  orderMemory.set(key,e.target.value)
  try{localStorage.setItem(key,e.target.value)}catch{}
 }
 else return
 render()
 main.querySelector(`[name="${field}"]`).focus({preventScroll:true})
})
const visibleAxes=axes=>local?axes:axes.filter(a=>!['sprint','running'].includes(a.key))
function radar({axes,games}){
 axes=visibleAxes(axes)
 const point=(i,value)=>{
  const angle=i*2*Math.PI/axes.length
  const radius=88*value/99
  return [160+radius*Math.sin(angle),134-radius*Math.cos(angle)].map(x=>x.toFixed(2))
 }
 const polygon=level=>axes.map(({value},i)=>point(i,level??value).join(',')).join(' ')
 const positions=axes.length===4?[[50,8],[86,50],[50,92],[14,50]]:[[50,8],[86,30],[86,70],[50,92],[14,70],[14,30]]
 return `<div class="radar">
 <div class="radar-title"><strong>Caratteristiche</strong><span>${!games?'Base 50':games===1?'1 gara valutata':games+' gare valutate'}</span></div>
 <div class="web">
 <svg viewBox="0 0 320 268" aria-hidden="true">
 <g stroke="#c2f4db" stroke-opacity=".22" fill="none">
 ${[99,75,25].map(n=>`<polygon points="${polygon(n)}"/>`).join('')}
 ${axes.map((_,i)=>`<polyline points="160,134 ${point(i,99).join(',')}"/>`).join('')}
 </g>
 <polygon points="${polygon(50)}" fill="none" stroke="#fcdf8b" stroke-dasharray="3 3"/>
 <polygon points="${polygon()}" stroke="#77ffbb" fill="#40df9e" fill-opacity=".4" stroke-width="2.5" stroke-linejoin="round"/>
 ${axes.map(({value},i)=>{
  const [x,y]=point(i,value)
  return `<circle cx="${x}" cy="${y}" r="4" fill="#f3ffcf" stroke="#087550" stroke-width="1.5"/>`
 }).join('')}
 </svg>
 ${axes.map(({key,label,value},i)=>`<button type="button" class="axis" data-axis="${key}" aria-pressed="false" style="left:${positions[i][0]}%;top:${positions[i][1]}%">${label}<b>${value}</b></button>`).join('')}
 </div>
 <div class="axis-info" aria-live="polite">${games?'Tocca una voce per vedere come cresce.':!local?'Si parte da 50. Contano i tabellini completi e i premi pubblicati.':'Tutte le voci partono da 50. Il grafico si aggiorna alla chiusura del voto.'}</div>
 </div>`
}
function explainAxes({axes}){
 const panel=dialog.querySelector('.radar')
 panel.onclick=e=>{
  const button=e.target.closest('button[data-axis]')
  if(!button)return
  const {key,count,label,actions,prizes}=axes.find(axis=>axis.key===button.dataset.axis)
  const tip=!local?((['attack','playmaker'].includes(key)?actions+(key==='attack'?' gol':' assist')+' · ':'')+prizes+' premi di reparto. Solo grafico, nessun punto extra.'):key==='attack'?`${count} gol conteggiati · +4 per gol, fino a 3 gol per gara.`:
   `${categories[key]} · ${count} ${count===1?'premio':'premi'} da 12 punti.${key==='sprint'?' Velocità percepita dai giocatori.':''}`
  panel.querySelector('.axis-info').textContent=label+' · '+tip+(count?' Ogni gara precedente pesa il 18% in meno.':' 50 è il valore iniziale.')
  for(const b of panel.querySelectorAll('.axis'))b.setAttribute('aria-pressed',String(b===button))
 }
}
function numberField(p,required=false){
 return input('Numero di maglia','number',p.number,'text','inputmode="numeric" pattern="[1-9][0-9]?" maxlength="2" placeholder="1–99" autocomplete="off" '+(required?'required':''))
}
function availableShirts(form,id){
 const field=form.elements.number, message=form.querySelector('[data-number-status]')
 const update=()=>{
  const used=takenNumbers(P,id)
  const taken=used.has(+field.value)
  field.setCustomValidity(taken?'Numero già assegnato nel gruppo.':'')
  message.textContent=taken?'Già assegnato. Prova con '+Array.from({length:99},(_,i)=>i+1).filter(n=>!used.has(n)).slice(0,4).join(', ')+'.':
   field.value&&field.validity.valid?(+field.value===P[id]?.number?'Numero attuale':'Disponibile in '+clubName()):'Scegli da 1 a 99.'
  message.classList.toggle('warn',taken)
 }
 field.addEventListener('input',update)
 update()
}
const myProfile=id=>!!id&&Object.hasOwn(P,id)&&(s.me===id||(!local&&s.admin&&s.resultPlayer===id))
function roleChoice(player){
 return select('Ruolo preferito','role',Object.fromEntries(roles.map(v=>[v,v])),preferredRole(player))
}
function setupStep(value){
 if(local||s.gate||s.admin||!s.uid||!s.me)return
 const key=JSON.stringify(['undicesimo:figurina',s.uid,s.club,s.me])
 try{
  if(value===0)localStorage.removeItem(key)
  else if(value)localStorage.setItem(key,String(value))
  return Number(localStorage.getItem(key))
 }catch{}
}
function personal(id,first=false){
 if(!myProfile(id))return
 const p=P[id]
 if(first)setupStep(2)
 open(first?'La tua figurina':'Maglia, ruolo e bio',`
 ${first?step(2)+back('setup') :back('profile '+id,'Scheda')}
 <div class="shirt-preview" aria-hidden="true">
 <svg viewBox="0 0 200 156" width="176" height="138">
  <path fill="#fff" d="M75 5Q100 19 125 5L159 17L195 58L163 83L146 67V146Q100 155 54 146V67L37 83L5 58L41 17Z"/>
  <path stroke="#166444" fill="none" stroke-width="6" d="M75 8Q100 33 125 8M12 52L42 76M188 52L158 76"/>
  <text x="100" y="46" font-size="16" data-print></text>
  <text data-print-number x="100" y="119" font-size="64">${esc(p.number||'–')}</text>
 </svg></div>
 ${input('Nome sulla maglia','nickname',p.nickname,'text','maxlength="18" autocomplete="off" placeholder="'+name(id)+'"')}
 <p class="hint">Il gruppo lo vedrà sulla figurina e in campo. Lascia vuoto per usare ${name(id)}. Il nome utente per accedere resta privato.</p>
 <div class="profile-inputs">
 ${numberField(p,true)}
 ${input('Età (facoltativa)','age',p.age,'number','min="1" max="120" placeholder="Anni"')}
 </div>
 <div data-number-status role="status" class="number-note"></div>
 ${roleChoice(p)}
 <p class="hint">Il ruolo preferito compare sulla figurina. Il ruolo effettivo si calcola dalle prestazioni. In porta si va a turno.</p>
 <p class="hint">Il numero vale per ${esc(clubName())}. Se indichi l’età, i compagni di questo gruppo la vedranno.</p>
 ${first?'':`<label>Come ti descriveresti?<textarea name="bio" rows="3" maxlength="160" placeholder="Regista di periferia, specialista del terzo tempo.">${esc(p.bio)}</textarea></label>`}`,async (f,button)=>{
  const nickname=f.nickname.trim()
  const patch={}
  const number=shirtNumber(f.number,P,id)
  if(number!==p.number)patch.number=number
  if((+f.age||null)!==(p.age??null))patch.age=+f.age||null
  if(f.role!==preferredRole(p))patch.role=f.role
  if(nickname!==(p.nickname||''))patch.nickname=nickname
  if(!first&&f.bio.trim()!==(p.bio||''))patch.bio=f.bio.trim()
  if(Object.keys(patch).length)await saveProfile(id,patch)
  if(!first)return setTimeout(()=>profile(id),0)
  if(button?.hasAttribute('data-finish')){setupStep(0);return}
  setupStep(3)
  setTimeout(()=>customize(id,true),0)
 },first?'Salva e personalizza avatar':'Salva scheda')
 const form=dialog.querySelector('form')
 if(first)form.insertAdjacentHTML('beforeend','<button type="submit" class="wide" data-finish>Personalizza più tardi</button>')
 availableShirts(form,id)
 const print=form.querySelector('[data-print]')
 const update=()=>{
  form.querySelector('[data-print-number]').textContent=form.elements.number.value||'–'
  print.textContent=form.elements.nickname.value.trim()||p.name
  print.removeAttribute('textLength')
  if(print.getComputedTextLength()>86){
   print.setAttribute('lengthAdjust','spacingAndGlyphs')
   print.setAttribute('textLength','86')
  }
 }
 form.elements.number.oninput=update
 form.elements.nickname.oninput=update
 update()
}
function career(games){
 const {xp,title,next,remaining,percent}=experience(games)
 return `<div class="career"><div><strong>${icon('shirt',19)}${title}</strong><b>${xp} XP</b></div>
 <div class="xp-track"><div style="width:${percent}%"></div></div>
 <small>${next?remaining+(remaining===1?' partita':' partite')+' per diventare '+next:'Titolo massimo raggiunto'} · 10 XP a presenza</small></div>`
}
function profileRoles(player,skills){
 const actual=effectiveRole(skills)
 const note=actual?actual.label+' · '+actual.value:skills.games<roleThreshold?
  skills.games+'/'+roleThreshold+' gare valutate':'Nessun reparto prevale'
 return `<dl class="profile-roles">
  <dt>Ruolo preferito</dt><dd>${preferredRole(player)}</dd>
  <dt>Ruolo effettivo</dt><dd>${actual?.role||'Da definire'}</dd>
 </dl><span class="role-source">${note}</span>`
}
const finishes=[
 ['Bosco',0,'#52e9bf','#13715f','#062c29','#d6fff1'],
 ['Glaciale',30,'#69caff','#175bb3','#10194a','#e3ffff'],
 ['Aurora',75,'#df8aff','#9143aa','#291237','#ffe2fc'],
 ['Oro',150,'#ebb341','#a56023','#331d10','#fff4ba']
]
const emblems=[
 ['#ff9369','M8 16l-3-3 3-4 3 1Q15 4 21 3q-1 7-7 10l1 3-4 3z M9 15l-5 5m0-4-2 2m6 2-2 2 M15 9l1-1'],
 ['#84cfff','M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5M22 9v8'],
 ['#94edcb','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6z M4 10h16M6 15h12M12 10v5M9 5v5M15 5v5'],
 ['#ffd880','M3 7l5 4 4-7 4 7 5-4-2 10H5z M6 20h12M12 12v2'],
 ['#f3db65','M4 3l3 1q-2 13 14 12Q8 29 3 11l2-5z M5 9q0 11 13 9'],
 ['#b8afff','M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3z M9 9v2M15 9v2'],
 ['#ff93b9','M4 3h5v10a3 3 0 0 0 6 0V3h5v10a8 8 0 0 1-16 0zM4 8h5M15 8h5']
]
function prizeIcon(t){
 const [color,path]=emblems[t.index]
 return `<span class="prize-icon" style="--metal:${color}" title="${esc(t.name)}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg></span>`
}
let cardBook
function trophiesFor(id){
 cardBook??=archive(s.data)
 return progress(cardBook,id,s.responses).trophies
}
function trophyStamp(id){
 const earned=trophiesFor(id).filter(t=>t.earned)
 return earned.length?`<span class="earned-stamp" aria-label="${earned.length} trofei">${prizeIcon(earned[0])}${earned.length}</span>`:''
}
function questRows(trophies){return trophies.map(t=>`<div class="quest ${t.earned?'earned':''}">${prizeIcon(t)}<div><b>${t.name}</b><small>${t.label}</small><progress max="${t.target}" value="${Math.min(t.count,t.target)}" aria-label="${t.name}"></progress></div><strong>${t.earned?'✓ ':''}${t.count}/${t.target}</strong></div>`).join('')}
function careerRoom(id){
 if(!Object.hasOwn(P,id))return
 const data=s.data,club=s.club,p=P[id],book=archive(data),rows=book.players.get(id)
 const options=periods(rows)
 const label=k=>k.startsWith('s')?'Stagione '+k.slice(1)+'/'+String(+k.slice(1)+1).slice(2):monthLabel(k)
 const nick=k=>esc(shirtName(P[k]))
 open('Carriera',back('profile '+id,'Scheda')+`<div class="journey">
 <div class="journey-head"><div class="featured">${sticker(id,playerStats(id))}</div>
 <div><small>UNDICESIMO · CLUB</small><h3>${nick(id)}</h3><div data-credit></div></div></div>
 <div data-finishes></div>
 <div data-awards></div>
 ${options.length?`<section class="wrapped"><h3>Wrapped</h3>${select('Periodo','period',Object.fromEntries(options.map(k=>[k,label(k)])),options[0])}<div data-recap></div></section>`:'<p class="hint">Il riepilogo arriverà al primo referto pubblicato.</p>'}
 <div data-gallery></div>
 <details><summary>Classifica crediti</summary><div data-board></div></details>
 <p class="hint">10 crediti per presenza, 5 per vittoria, 15 per premio sportivo e 5 per pronostico esatto. Sbloccano finiture per le storie. Nessun effetto su rating, squadre o saldo fantasy.</p>
 </div>`)
 const root=dialog.querySelector('.journey'),find=sel=>root.querySelector(sel)
 const card=find('.foil')
 card.onpointermove=e=>{
  const box=card.getBoundingClientRect()
  card.style.setProperty('--beam',Math.round(100*(e.clientX-box.left)/box.width)+'%')
 }
 if(window.DeviceOrientationEvent&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const tilt=document.createElement('button')
  tilt.type='button'
  tilt.textContent='Riflesso con inclinazione'
  tilt.setAttribute('aria-pressed','false')
  find('[data-credit]').after(tilt)
  const move=e=>{
   if(Number.isFinite(e.gamma))card.style.setProperty('--beam',Math.max(0,Math.min(100,50+e.gamma*2))+'%')
  }
  const stop=()=>{
   window.removeEventListener('deviceorientation',move)
   observer.disconnect()
   tilt.setAttribute('aria-pressed','false')
   card.style.removeProperty('--beam')
  }
  const observer=new MutationObserver(()=>{if(!dialog.open||!root.isConnected)stop()})
  tilt.onclick=async()=>{
   if(tilt.getAttribute('aria-pressed')==='true')return stop()
   try{
    if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return toast('Puoi muovere il riflesso col dito.')
    if(!root.isConnected||!dialog.open)return
    observer.observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
    window.addEventListener('deviceorientation',move)
    tilt.setAttribute('aria-pressed','true')
   }catch{toast('Puoi muovere il riflesso col dito.')}
  }
 }
 const photo=avatar(p,true),overall=Math.round(playerStats(id).rating)
 const board=find('[data-board]')
 let finish=0
 function exportCard(badge,stats,lines,rating=overall){
  const [,,kit,mid,dark,trim]=finishes[finish]
  return showSummary({},null,()=>storyFile({portrait:photo,name:shirtName(p),overall:rating,badge,stats,lines,colors:{kit,mid,dark,trim}}))
 }
 function draw(standings,status){
  const hits=new Map(standings.map(r=>[r.giocatore,r.punti]))
  const ranking=[...book.players.keys()].map(k=>({k,...progress(book,k,s.responses,hits.get(k))})).sort((a,b)=>b.credits-a.credits)
  const {credits,trophies,months,teams}=ranking.find(x=>x.k===id)
  const unlocked=trophies.filter(x=>x.earned)
  find('[data-credit]').innerHTML=`<b>${credits} CR</b><span>${unlocked.length} / 7 trofei</span><small>${status}</small>`
  let rank=0
  board.innerHTML=ranking.map(({k,credits},i)=>{
   if(!i||credits!==ranking[i-1].credits)rank=i+1
   return `<div class="line"><span>${rank} · ${nick(k)}</span><b>${credits} CR</b></div>`
  }).join('')
  const paint=find('[data-finishes]')
  paint.innerHTML='<h3>Finitura della storia</h3><div class="finishes">'+finishes.map(([title,cost,kit],i)=>
   `<button type="button" style="--swatch:${kit}" ${credits<cost?'disabled':''} aria-pressed="${finish===i}">${title}<small>${credits<cost?cost+' CR':'Disponibile'}</small></button>`).join('')+'</div>'
  const buttons=paint.querySelectorAll('button')
  function choose(i){
   finish=i
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   const [,,kit,mid,dark,trim]=finishes[i]
   Object.entries({kit,mid,dark,trim}).forEach(([key,value])=>find('.foil').style.setProperty('--'+key,value))
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(i))
  choose(finish)
  const awards=find('[data-awards]')
  const list=questRows(trophies)
  awards.innerHTML=`<details><summary>Trofei · ${unlocked.length}/7</summary>${list}<p class="hint">Servono referti pubblicati. Dati mancanti interrompono le serie. Contano solo assenze segnate come assente.</p></details>`
  const {flash,record}=highlights(rows)
  const gallery=find('[data-gallery]')
  const cards=unlocked.map(t=>[t.name,t.label+' · '+t.count])
  if(record)cards.unshift(['Record Breaker',record.goals+' gol · '+date(book.matches[record.key])+' '+record.date.slice(0,4)])
  if(flash)cards.push(['Flashback',date(book.matches[flash.key])+' '+flash.date.slice(0,4)+' · '+pointsLabel(contribution(flash))+' pt'])
  for(const x of months)cards.push(['POTM',monthLabel(x.month)])
  for(const x of teams)cards.push(['TOTW','Settimana del '+x.week.split('-').reverse().join('/')])
  gallery.innerHTML=`<h3>Edizioni speciali · ${cards.length}</h3>
   <p class="hint">Apri una storia con i numeri di carriera e il ricordo scelto.</p>
   ${cards.map(([title,sub])=>`<button type="button" class="edition">${icon('picture')}<span>${esc(title)}<small>${esc(sub)}</small></span>${icon('right')}</button>`).join('')||'<p>La prima edizione si sblocca con un trofeo, un record o una selezione.</p>'}
   ${teams.length?`<details><summary>Ultima selezione TOTW</summary><p>${teams[0].team.map(nick).join(' · ')}</p></details>`:''}
   <p class="hint">TOTW · Primi cinque per punti partita da lunedì a domenica, inclusi i pari merito. Selezione a settimana chiusa. Flashback riprende la migliore gara precedente all’ultima.</p>`
  gallery.querySelectorAll('.edition').forEach((b,i)=>b.onclick=()=>exportCard(cards[i][0],[['Gare',rows.length],['Vittorie',ranking.find(x=>x.k===id).wins],['Trofei',unlocked.length]],[cards[i][1],'Carriera · '+credits+' CR']))
 }
 function summary(){
  const period=find('select').value,{stats:r,leaders,delta,value}=recap(book,data.players,id,period)
  const stats=[['Gare',r.games],['Gol',actionTotal(r,0)],['Assist',actionTotal(r,1)]]
  const results=r.wins+(r.wins===1?' vittoria':' vittorie')+' · '+r.badges+(r.badges===1?' premio':' premi')
  const box=find('[data-recap]')
  box.innerHTML=`<div class="season-stats">${stats.map(([k,v])=>`<span><b>${v}</b>${k}</span>`).join('')}</div>
  <div class="line">Valore a fine periodo <b>${euro(value)}</b></div>
  <div class="line">Variazione <b>${changeLabel(delta)}</b></div>
  <p class="hint">${results} · Gare con dati su gol e assist · ${r.reports[0]} e ${r.reports[1]}.</p>
  <h3>Derby del mercoledì</h3>
  ${leaders.map(({count,ids},i)=>`<p>${i?'Più sconfitte contro':'Più vittorie con'}<br><b>${count?ids.map(nick).join(', ')+' · '+count:'—'}</b></p>`).join('')}
  <button type="button" class="primary wide">Condividi Wrapped</button>`
  box.querySelector('button').onclick=()=>exportCard('Wrapped · '+label(period),stats,[results,'Mercato · '+changeLabel(delta)],null)
 }
 if(options.length){find('select').onchange=summary;summary()}
 draw([],local?'':'Pronostici in verifica')
 if(!local&&club)predict(data.active??null).then(({standings})=>{
  if(root.isConnected&&dialog.open&&club===s.club)draw(standings,'')
 }).catch(()=>{if(root.isConnected)find('[data-credit] small').textContent='Pronostici esclusi · Riapri per riprovare'})
}

function profile(id){
 ribbons=decorations(M)
 const p=P[id],r=playerStats(id),history=playerHistory(s.data,id)
 const skills=skillProfile(history)
 const delta=r.rating-p.base
 const strength=speciality(history)
 const detail=[p.age&&(p.age===1?'1 anno':p.age+' anni'),strength&&'Specialità · '+strength].filter(Boolean).map(esc).join(' · ')
 const numbers=[r.games,r.wins,r.draws,r.losses,actionTotal(r,0),actionTotal(r,1),...(local?[r.mvp,r.badges]:[])]
 const cabinetFor=(group,field)=>Object.entries(group).map(([key,label])=>{
  const count=history.filter(g=>g[field].includes(key)).length
  return count?`<span class="award">${icon('medal',17)} ${label} × ${count}</span>`:''
 }).join('')
 const record=careerRecord(history)
 const cabinet=cabinetFor(local?categories:{...categories,...surveyCategories},'awards')
 const jokes=cabinetFor(funCategories,'fun')
 const recent=history.slice(0,5).map(({key,result,white,row,mvp,awards,fun,bonus})=>{
  const g=M[key]
  const label=result===0?'Pareggio':result>0?'Vittoria':'Sconfitta'
  const counts=(row||[]).map((n,i)=>n?n+' '+fields[i].toLowerCase():'').filter(Boolean)
  if(directReport(g))counts.push(pointsLabel(contribution({result,row,bonus,scoring:g.scoring}))+' pt')
  else if(g.scoring===3)counts.push(...awards.map(key=>categories[key]+' '+bonusLabel(key)))
  else for(const [field,group] of Object.entries(g.judgments??{}))if(group[id])counts.push(legacyCategories[field]+' × '+group[id])
  if(g.scoring===6)counts.push(...awards.map(key=>surveyCategories[key]))
  counts.push(...fun.map(key=>funCategories[key]))
  const scoreline=outcomeOnly(g)?'':(white?g.score:[...g.score].reverse()).join('–')
  return btn('report '+key,`<span class="outcome ${result===0?'draw':result>0?'win':'loss'}">${label[0]}</span><span class="who">${label} ${scoreline} · ${white?'Bianchi':'Neri'}<em>${date(g)} ${g.date.slice(0,4)}</em>${counts.length?`<em>${counts.join(' · ')}</em>`:''}</span>${mvp?'<span class="award">MVP</span>':''}${icon('right')}`,'person')
 }).join('')
 const sequence=[...main.querySelectorAll('.roster .sticker')].map(b=>b.dataset.act.slice(8))
 const index=sequence.indexOf(id)
 const slides=index>=0&&sequence.length>1?`<div class="slides">${btn('profile '+sequence.at(index-1),icon('right',16)+'Precedente','prev')}<span>${index+1} / ${sequence.length}</span>${btn('profile '+sequence[(index+1)%sequence.length],'Successiva'+icon('right',16))}</div>`:''
 const medals=distinctions(id),badges=trophiesFor(id)
 const title=experience(r.games).title
 open(myProfile(id)?'Il mio profilo':'Scheda giocatore',`<div class="player-intro">
 <div class="club-sign">${icon('shirt',16)}${esc(clubName())} · #${esc(p.number||'–')}</div>
 <div class="featured">${sticker(id,r)}</div>
 <div class="identity"><h3>${esc(shirtName(p))}</h3>
 <span class="rank">${icon('medal',16)}${esc(title)}</span>
 ${profileRoles(p,skills)}
 </div></div>
 <div class="card-tools">${btn('journey '+id,icon('medal',17)+badges.filter(t=>t.earned).length+'/7 trofei','journey-link')}${btn('story '+id,icon('picture',17)+'Storia')}
 <button type="button" aria-expanded="false" class="more-card">Altro ${icon('down',14)}</button></div>
 <div class="profile-actions extra-card" hidden>
 ${myProfile(id)?btn('customize '+id,icon('edit',17)+(hasAvatar(p)?'Modifica avatar':'Crea avatar'),'primary')+btn('personal '+id,icon('shirt',17)+'Maglia e ruolo'):
   local?`${hasAvatar(p)?'':'<span>Avatar da creare</span>'}${btn('useProfile '+id,'Usa questo profilo')}`:''}

 ${btn('quote '+id,icon('medal')+'Valore · '+euro(quotation(r)),'wide')}
 ${Object.keys(P).length>1?btn('pairs '+id,icon('people')+'Insieme e contro','wide'):''}
 ${s.admin?btn('edit '+id,icon('edit')+'Modifica profilo','wide'):''}</div>
 ${slides}
 <div class="profile-switch" role="group" aria-label="Sezioni della scheda">
 ${['Numeri','Premi','Partite','Analisi'].map((t,i)=>'<button type="button" data-panel="'+i+'" aria-pressed="'+(i===0)+'">'+t+'</button>').join('')}
 </div>
 <div data-section="0">
 <div class="stat-board"><h3>${icon('pitch',18)} Statistiche</h3>
 <div class="numbers${local?'':' compact-stats'}">${numbers.map((n,i)=>`<span><b>${n}</b>${['Partite','Vittorie','Pareggi','Sconfitte','Gol','Assist','MVP','Coccarde'][i]}</span>`).join('')}</div>
 </div>
 <div class="ovr-detail"><div class="line"><strong>Overall</strong><b>${r.rating.toLocaleString('it-IT',{minimumFractionDigits:2})} / 99</b></div>
 <meter min="0" max="99" value="${r.rating}" aria-label="Overall preciso"></meter></div>
 ${history.length?`<details class="rating-history"><summary>Andamento del rating</summary>
 <table><thead><tr><th>Partita</th><th>Variazione</th><th>OVR</th></tr></thead><tbody></tbody></table></details>`:''}

 ${id===s.resultPlayer&&latestResult(s.data,id)?btn('growth',icon('cup')+'Rivedi la tua partita','wide'):''}
 ${p.bio?`<p class="personal-bio">${esc(p.bio)}</p>`:''}
 </div><div data-section="3" hidden>
 ${radar(skills)}
 <div class="bio">${detail?`<p>${detail}</p>`:''}Rating di base ${p.base} · Variazione ${pointsLabel(delta)}</div>
 ${performanceStats(r)}
 ${!local&&history.length?`<h3>Carriera</h3>
 <div class="numbers compact-stats record">
 <span><b>${record.best}</b>Vittorie di fila</span>
 <span><b>${record.awards}</b>Premi sportivi</span>
 <span><b>${pointsLabel(record.bonus)}</b>Bonus gara</span></div>
 <p class="hint">Migliore serie di vittorie e bonus confermati dal master.</p>`:''}
 ${career(r.games)}
 </div>
 <div data-section="1" hidden>
 <details class="journey"><summary>Traguardi · ${badges.filter(t=>t.earned).length}/7</summary>${questRows(badges)}</details>
 ${medals||cabinet||jokes?'':'<p class="hint">Ancora nessun premio per questo giocatore.</p>'}
 ${medals}
 ${cabinet?`<h3>Coccarde vinte</h3><div class="cabinet">${cabinet}</div>`:''}
 ${jokes?`<h3>Premi da spogliatoio</h3><div class="cabinet jokes">${jokes}</div>`:''}
 </div>
 <div data-section="2" hidden>
 <h3>Ultime partite</h3>${recent||'<p>La prima partita deve ancora arrivare.</p>'}
 </div>
 `)
 const more=dialog.querySelector('.more-card'),extra=dialog.querySelector('.extra-card')
 more.onclick=()=>{extra.hidden=!extra.hidden;more.setAttribute('aria-expanded',String(!extra.hidden))}
 const sections=dialog.querySelectorAll('[data-section]')
 const tabs=dialog.querySelectorAll('[data-panel]')
 for(const tab of tabs)tab.onclick=()=>{
  for(const other of tabs)other.setAttribute('aria-pressed',String(other===tab))
  for(const panel of sections)panel.hidden=panel.dataset.section!==tab.dataset.panel
 }
 const trend=dialog.querySelector('.rating-history')
 if(trend){
  const data=s.data
  trend.ontoggle=()=>{
   if(!trend.open)return
   trend.querySelector('tbody').innerHTML=history.map(({key})=>{
    const {rating,delta}=growth(data,id,key)
    const day=new Date(data.matches[key].date+'T12:00:00').toLocaleDateString('it-IT',{dateStyle:'short'})
    return `<tr><td>${day}</td><td>${pointsLabel(delta)}</td><td>${rating.toLocaleString('it-IT',{minimumFractionDigits:2})}</td></tr>`
   }).join('')
   trend.ontoggle=null
  }
 }
 explainAxes(skills)
 dialog.scrollTop=0
}
function pairs(id){
 const peers=Object.keys(P).filter(pid=>pid!==id).sort((a,b)=>shirtName(P[a]).localeCompare(shirtName(P[b]),'it'))
 const options=Object.fromEntries(peers.map(pid=>[pid,shirtName(P[pid])]))
 open('Insieme e contro',back('profile '+id,'Scheda')+select('Confronta '+esc(shirtName(P[id]))+' con','peer',options,peers.includes(s.me)?s.me:peers[0])+'<div class="peer-stats" aria-live="polite"></div><div class="duo" aria-live="polite"></div><p class="hint">Risultati dal punto di vista di '+esc(shirtName(P[id]))+'. Sono incluse anche le gare con solo esito.</p>')
 const field=dialog.querySelector('[name=peer]')
 const paint=()=>{
  const peer=field.value
  if(!Object.hasOwn(P,peer))return
  const {together,against}=pairStats(M,id,peer)
  const both=[id,peer].map(x=>playerStats(x))
  const line=(label,fn)=>`<div><b>${fn(both[0])}</b><span>${label}</span><b>${fn(both[1])}</b></div>`
  const perMatch=k=>r=>r.reports[k]?(r.totals[k]/r.reports[k]).toLocaleString('it-IT',{maximumFractionDigits:2}):'—'
  dialog.querySelector('.peer-stats').innerHTML=`
   <div class="peer-head">${[id,peer].map(pid=>`<b>${avatar(P[pid])}${esc(shirtName(P[pid]))}</b>`).join('')}</div>
   <div class="compare">${line('Rating',r=>Math.round(r.rating))}${line('Partite',r=>r.games)}
   ${line('Vittorie',r=>r.games?Math.round(100*r.wins/r.games)+'%':'—')}
   ${line('Gol per gara',perMatch(0))}${line('Assist per gara',perMatch(1))}
   ${line('MVP',r=>r.mvp)}</div><p class="hint">Medie sulle gare con il dato registrato. Il trattino indica un dato assente.</p>`
  dialog.querySelector('.duo').innerHTML=[together,against].map((r,i)=>`<div><strong>${i?'Da avversari':'Da compagni'}</strong>
   <span>${r.games===1?'1 gara':r.games+' gare'}</span>
   ${r.games?`<div class="split-data"><span>Vinte<b>${r.wins}</b></span><span>Pari<b>${r.draws}</b></span><span>Perse<b>${r.losses}</b></span></div>`:'<p>Ancora nessuna gara.</p>'}</div>`).join('')
 }
 field.onchange=paint
 paint()
}
function customize(id,first=false,legend=null){
 if(legend ? !s.admin : !myProfile(id))return
 const p=legend?.p??P[id],saved=faceFor(p)
 let face={...saved}
 const panels=[
  ['Capelli',['cut','hair','beard']],
  ['Accessori',['hat','glasses','neck','captain','scene']],
  ['Segni',[]],
  ['Viso',['shape','skin','nose','brow','eyes','iris','mood']],
  ['Maglia',['shirt','pattern']]
 ]
 const expressions=[
  ['Esultanza',13,1,17],['Gelo',9,6,7],['Innamorato',2,9,11],
  ['Diffidante',8,13,18],['Risata',2,10,6],['Delusione',9,19,14],
  ['Sotto shock',13,1,15],['Agonismo',10,4,4],['Arbitro',6,11,20]
 ]
 function control(field){
  const [label,values,colors]=faceOptions[field]
  if(colors){
   const order=field==='skin'?[1,3,0,4,2,5,6]:values.map((_,i)=>i)
   return `<div class="palette"><div>${label} <small data-label="${field}"></small></div>
   <div role="group" aria-label="${label}">${order.map(index=>`<button type="button" aria-label="${values[index]}" title="${values[index]}" data-field="${field}" data-index="${index}" style="--swatch:${colors[index]}"></button>`).join('')}</div></div>`
  }
  const arrow=(step,action)=>`<button type="button" aria-label="${label}, ${action}" data-field="${field}" data-step="${step}">${icon('right',19)}</button>`
  const row=`<div class="face-row"><span>${label}</span>${arrow(-1,'precedente')}<b aria-live="polite" data-label="${field}"></b>${arrow(1,'successivo')}</div>`
  if(field==='pattern'||panels[1][1].includes(field))return `<h3>${label}</h3><div class="fittings" role="group" aria-label="${label}" data-fit="${field}"></div>`
  if(field!=='cut')return row+`<details class="traits" name="tratti"><summary>Sfoglia · ${values.length} varianti</summary><div class="fittings" role="group" aria-label="${label}" data-fit="${field}"></div></details>`
  return row+`<details class="hair-catalog"><summary>Sfoglia i ${values.length} tagli</summary>
   <div class="lengths" role="group" aria-label="Lunghezza dei capelli">${Object.keys(cutGroups).map(k=>`<button type="button" data-length="${k}">${k}</button>`).join('')}</div>
   <div class="hair-grid"></div></details>`
 }
 open('Personalizza avatar',`${legend?back('legend '+id,'Leggenda'):first?step(3)+back('shirt-step','Maglia'):back('profile '+id,'Scheda')}<div class="studio"><div class="mirror"></div><strong>${esc(shirtName(p))}</strong></div>
 <div class="studio-nav" role="group" aria-label="Personalizzazione">
 ${[0,3,1,2,4].map(i=>`<button type="button" aria-pressed="${i===0}" data-panel="${i}">${panels[i][0]}</button>`).join('')}</div>
 <div class="studio-scroll"><div class="face-options">
  ${panels.map(([,fields],i)=>fields.length?`<div data-pane="${i}" ${i?'hidden':''}>${i===3?'<details class="traits" name="tratti"><summary>Espressioni rapide</summary><p class="hint">Cambia insieme sopracciglia, occhi e bocca.</p><div class="fittings" data-expressions></div></details>':''}${fields.map(control).join('')}${i===4?'<p class="hint">La maglia della figurina è personale. Per le partite restano i colori Bianchi e Neri.</p>':''}</div>`:'').join('')}
  <div data-pane="2" hidden>
   <h3>Segni particolari</h3>
   <p class="hint">Puoi sceglierne più di uno. Tocca di nuovo per toglierlo.</p>
   <div class="marks">${markKeys.map(field=>`<button type="button" data-field="${field}" data-toggle><span></span>${faceOptions[field][0]}</button>`).join('')}</div>
  </div>
 </div>
 <div class="studio-tools">
 <button type="button" data-random>${icon('shuffle',16)}Sorprendimi</button>
 <button type="button" data-undo>Ripristina</button></div>
 ${hasAvatar(p)?btn((legend?'legend-reset ':'hideAvatar ')+id,legend?'Usa la maglia con iniziali':'Torna in incognito','wide'):''}</div>`,async()=>{
  if(legend)return legend.save({...face})
  await saveProfile(id,{face:{...face}})
  setupStep(0)
  toast('Avatar aggiornato')
  if(first)setTimeout(()=>profile(id),0)
 },'Salva avatar')
 const editor=dialog.querySelector('form')
 const catalog=editor.querySelector('.hair-catalog')
 const groupForCut=()=>Object.keys(cutGroups).find(k=>cutGroups[k].includes(face.cut))
 let length=groupForCut()
 function showCuts(){
  for(const b of catalog.querySelectorAll('[data-length]'))b.setAttribute('aria-pressed',String(b.dataset.length===length))
  const grid=catalog.querySelector('.hair-grid')
  const ids=cutGroups[length]
  if(grid.dataset.length!==length){
   grid.dataset.length=length
   grid.innerHTML=ids.map(i=>`<button type="button" data-field="cut" data-index="${i}"><span></span>${faceOptions.cut[1][i]}</button>`).join('')
  }
  for(const b of grid.querySelectorAll('button')){
   const cut=Number(b.dataset.index)
   b.setAttribute('aria-pressed',String(face.cut===cut))
   b.querySelector('span').innerHTML=avatar({...p,face:{...face,cut,hat:0}})
  }
 }
 catalog.ontoggle=()=>{if(catalog.open){length=groupForCut();showCuts()}}
 for(const group of editor.querySelectorAll('.traits'))group.ontoggle=()=>{if(group.open)paint()}
 function paint(){
  const presets=editor.querySelector('[data-expressions]')
  if(presets.closest('details').open&&!presets.closest('[hidden]')){
   presets.innerHTML=expressions.map(([label,brow,eyes,mood],i)=>
    `<button type="button" data-expression="${i}" aria-pressed="${face.eyes===eyes&&face.mood===mood&&face.brow===brow}">${avatar({...p,face:{...face,brow,eyes,mood,glasses:0}})}<span>${label}</span></button>`).join('')
  }
  if(catalog.open&&!catalog.closest("[hidden]"))showCuts()
  for(const strip of editor.querySelectorAll('[data-fit]')){
   if(strip.closest('[hidden],details:not([open])'))continue
   const field=strip.dataset.fit
   const sample=strip.closest('.traits')?{...face,glasses:0,hat:0,...(field==='eyes'?{mood:0}:{})}:face
   const signature=JSON.stringify({...sample,[field]:null})
   if(strip.dataset.sample===signature)continue
   strip.dataset.sample=signature
   const focused=strip.contains(document.activeElement)
   strip.innerHTML=fitting(p,sample,field)
   const active=strip.querySelector('[aria-pressed=true]')
   if(focused)active.focus({preventScroll:true})
   strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
  }
  editor.querySelector('.mirror').innerHTML=avatar({...p,face},true)
  for(const node of editor.querySelectorAll('[data-label]')){
   const key=node.dataset.label
   node.textContent=faceOptions[key][1][face[key]]
  }
  for(const b of editor.querySelectorAll('[data-index]')){
   b.setAttribute('aria-pressed',String(face[b.dataset.field]===Number(b.dataset.index)))
  }
  const marks=editor.querySelector('.marks')
  const signature=[face.cut,face.hair,face.skin].join('-')
  if(marks.closest('[hidden]'))return
  for(const b of marks.querySelectorAll('[data-toggle]')){
   const key=b.dataset.field
   const example={cut:face.cut,hair:face.hair,skin:face.skin,beard:0,[key]:1}
   if(marks.dataset.sample!==signature)b.querySelector('span').innerHTML=avatar({...p,face:example})
   b.setAttribute('aria-pressed',String(!!face[key]))
  }
  marks.dataset.sample=signature
 }
 editor.onclick=e=>{
  const b=e.target.closest('button[type=button]')
  if(!b)return
  const {field,index,step,panel}=b.dataset
  if(b.dataset.length){length=b.dataset.length;showCuts();return}
  if(panel!==undefined){
   for(const node of editor.querySelectorAll('[data-pane]'))node.hidden=node.dataset.pane!==panel
   for(const node of editor.querySelectorAll('[data-panel]'))node.setAttribute('aria-pressed',String(node===b))
   editor.querySelector('.studio-scroll').scrollTop=0
   paint()
   return
  }
  if(b.dataset.expression!==undefined){
   const [,brow,eyes,mood]=expressions[Number(b.dataset.expression)]
   Object.assign(face,{brow,eyes,mood})
  }else if(b.hasAttribute('data-undo'))face={...saved}
  else if(b.hasAttribute('data-random')){
   for(const key of panels.flatMap(([,fields])=>fields).filter(key=>key!=='skin')){
    face[key]=Math.floor(Math.random()*faceOptions[key][1].length)
   }
  }else if(field){
   const n=faceOptions[field][1].length
   face[field]=markKeys.includes(field)?1-face[field]:step?(face[field]+Number(step)+n)%n:Number(index)
  }
  if(field==='cut'||!field)length=groupForCut()
  paint()
 }
 paint()
}
function edit(id){
 const p=P[id]||{base:startingRating,role:'Da definire'}
 open(id?'Modifica giocatore':'Nuovo giocatore',input('Nome nella rosa','name',p.name)+
 numberField(p)+'<div class="number-note" data-number-status role="status"></div>'+
 (local?roleChoice(p):'')+
 input('Rating iniziale','base',p.base,'number','min="1" max="99" required')+
 '<p class="hint">Il giocatore sceglie il proprio ruolo preferito nella sua scheda. Le specialità derivano dai premi di reparto.</p>',
 async f=>{
 if(!f.name.trim())throw Error('Inserisci il nome.')
 const number=shirtNumber(f.number,P,id)
 const key=id||crypto.randomUUID()
 if(page===1&&roleFilter!==(f.role??preferredRole(p)))roleFilter='all'
 await updateData(d=>d.players[key]={role:'Da definire',...d.players[key],...f,name:f.name.trim(),number,base:+f.base,look:p.look??Object.keys(P).length})
 if(local&&!s.me)await write('me',key)
 })
 availableShirts(dialog.querySelector('form'),id)
}
function schedule(modify){
 const g=modify?m:s.settings?weeklyGame(s.settings,M[s.data.active]):nextFixture(M[s.data.active]),k=modify?mid:crypto.randomUUID()
 const revision=s.revision,previous=s.data.active
 const stillVoting=!modify&&awaiting(previous)
 if(!modify&&!canSchedule())throw Error('Partita già in corso.')
 open(modify?'Modifica partita':'Nuova partita',(stillVoting?'<p class="hint">Il voto della gara precedente resta aperto. Le presenze ripartono da zero.</p>':!modify&&M[s.data.active]?'<p class="hint">Controlla il giorno, l’ora e il campo proposti. Le presenze ripartono da zero.</p>':'')+input('Data','date',g.date,'date','required')+input('Ora','time',g.time,'time','required')+input('Campo','place',g.place,'text','required maxlength="80"')+input('Posti','size',g.size,'number','min="4" max="16" step="2" required'),
 async f=>{
  await updateData(d=>{
   if(modify&&(d.active!==k||d.matches[k]?.done||revision!==s.revision))throw Error('Partita cambiata. Riapri la modifica.')
   if(!f.place.trim())throw Error('Inserisci il campo.')
   if(!modify&&(previous!==d.active||revision!==s.revision||!canSchedule()))throw Error('Partita cambiata. Riapri la convocazione.')
   if(stillVoting&&f.date<=d.matches[previous].date)throw Error('Scegli una data successiva alla gara conclusa.')
   d.matches[k]={...(modify?d.matches[k]:g),...f,size:+f.size};d.active=k
  })
  history.replaceState(null,'','#'+k)
  scrollStart();page=0;filter='all';view='presenze';render()
  if(!modify)toast('Partita creata. Usa Condividi per invitare il gruppo.')
 },modify?'Salva modifiche':'Crea partita')
}
function rotation(){
 const shifts=keeperShifts(m)
 open('Turni in porta',`<p>Un cambio ogni ${shiftMinutes} minuti. Dopo ${shifts.at(-1).to} minuti si riparte dalla prima coppia.</p>
 <div class="turns"><strong>Minuti</strong><strong>Bianchi</strong><strong>Neri</strong>
 ${shifts.map(t=>`<span>${t.from}–${t.to}′</span><b>${name(t.white)}</b><b>${name(t.black)}</b>`).join('')}</div>
 <p>Ordine suggerito dalla formazione. Usa il timer dell’orologio per il cambio.</p>`)
}
async function watchManager(){
 if(local||!s.admin)return
 open('Link fisso Apple Watch',`<p>Usa lo stesso comando rapido ogni settimana. All’apertura il Watch legge le squadre della gara in corso.</p>
 <p class="hint">Il link è privato. Chi lo possiede può leggere le formazioni anche delle prossime gare, fino alla revoca. Non inviarlo al gruppo.</p>
 <div class="watch-link"><p role="status">Verifica in corso…</p></div>
 <details class="quick"><summary>Come configurarlo</summary>
 <p>Su iPhone apri Comandi Rapidi, modifica Undicesimo e sostituisci l’URL della prova con il link copiato. Lascia invariata l’azione che apre la pagina web.</p>
 <p>Prima della partita apri il comando dal quadrante e controlla i nomi. Al termine trasferisci il QR al master.</p>
 <a href="./guida-polso.html#link-fisso" target="_blank" rel="noopener noreferrer">Guida e configurazione Supabase</a></details>`)
 const panel=dialog.querySelector('.watch-link')
 const active=()=>dialog.open&&panel.isConnected&&s.admin
 function controls(enabled){
  panel.innerHTML=`<p role="status">${enabled?'Link attivo. Se lo hai perso puoi sostituirlo.':'Nessun link attivo.'}</p>
   <button type="button" class="primary wide create-link">${enabled?'Sostituisci link':'Crea link privato'}</button>
   ${enabled?'<button type="button" class="wide revoke-link">Revoca link</button>':''}`
  panel.querySelector('.create-link').onclick=()=>{
   if(!enabled||confirm('Il link attuale smetterà di funzionare. Crearne uno nuovo?'))request('crea')
  }
  const revoke=panel.querySelector('.revoke-link')
  if(revoke)revoke.onclick=()=>{if(confirm('Bloccare le prossime letture dal Watch?'))request('revoca')}
 }
 async function request(op){
  panel.innerHTML='<p role="status">Attendi…</p>'
  try{
   const result=await manageWatch(op)
   if(!active())return
   if(op!=='crea')return controls(result.attivo)
   if(!/^[a-f0-9]{64}$/.test(result.chiave))throw Error('Link non disponibile.')
   const url=new URL('polso.html?v=23',location.href)
   if(s.club>1)url.searchParams.set('gruppo',s.club)
   url.hash='gara/'+result.chiave
   panel.innerHTML=`<p role="status">Copia il link adesso. Quando chiudi non sarà più visibile.</p>
    <button type="button" class="primary wide copy-live">Copia link fisso</button>`
   panel.querySelector('button').onclick=async()=>{
    const status=panel.querySelector('[role=status]')
    try{await navigator.clipboard.writeText(url.href);status.textContent='Copiato. Incollalo nel comando rapido Undicesimo.'}
    catch{
     const field=document.createElement('textarea')
     field.readOnly=true;field.value=url.href
     status.replaceChildren('Seleziona e copia il link privato.',field)
     field.select()
    }
   }
   dialog.addEventListener('close',()=>panel.replaceChildren(),{once:true})
  }catch(e){if(active())panel.textContent=e.message}
 }
 await request('stato')
}
function watchSetup(){
 if(local||!s.admin||!m?.a?.length||m.done||changedAttendance())return
 const url=new URL('polso.html',location.href)
 if(s.club>1)url.searchParams.set('gruppo',s.club)
 url.hash=rosterLink(mid,m,P)
 const roster=ids(m).map(id=>P[id].name).join('\n')
 open('Segnapunti da polso',`${btn('watch-link',icon('link')+'Link fisso Apple Watch','wide')+btn('stadio',icon('pitch')+'Modalità Stadio','wide')}
 <p>Per una sola partita invia il link solo a te stesso in Messaggi. Contiene i nomi delle due squadre. Aprilo sull’orologio e fai una prova prima di giocare.</p>
 <a class="button primary wide" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">Prova sul telefono</a>
 <button type="button" class="wide send-watch">Condividi link privato</button>
 <button type="button" class="wide copy-watch">Copia link</button>
 <p class="hint">Tocca un nome e poi Gol o Assist. A fine partita scegli Riepilogo e QR e inquadra il codice con iPhone. Controlla i conteggi prima di salvare.</p>
 <details class="quick"><summary>Durante l’allenamento</summary>
 <p>Usa Indietro nel segnapunti. La X in alto chiude la pagina. Per rientrare dal quadrante tocca il comando Undicesimo oppure Messaggi se hai aperto il link da lì. Prova prima di giocare con la pagina di esempio.</p>
 <a class="button wide" href="polso.html" target="_blank" rel="noopener">Apri la prova</a></details>
 <details class="quick"><summary>Alternativa con Comandi Rapidi</summary>
 <p>Copia i nomi per la lista del comando e segui la guida.</p><button class="wide names-watch" type="button">Copia i nomi</button>
 <a class="button wide" href="./guida-polso.html" target="_blank" rel="noopener">Apri guida</a></details>
 <p role="status"></p>`)
 const status=dialog.querySelector('[role=status]')
 const copy=async text=>{
  try{await navigator.clipboard.writeText(text);status.textContent='Copiato.'}
  catch{
   const field=document.createElement('textarea')
   field.value=text;field.readOnly=true
   status.replaceChildren('Seleziona e copia il testo.',field)
   field.select()
  }
 }
 dialog.querySelector('.copy-watch').onclick=()=>copy(url.href)
 dialog.querySelector('.names-watch').onclick=()=>copy(roster)
 const send=dialog.querySelector('.send-watch')
 send.hidden=!navigator.share
 send.onclick=()=>navigator.share({url:url.href}).catch(e=>{if(e.name!=='AbortError')fail(e)})
}
function reportHint(match){
 if(match.poll?.phase==='applied')return 'Punti esito +1 / 0 / −1. I premi già assegnati restano validi.'
 const version=reportScoring(match)
 if(version===4)return 'Referto storico. Restano i punti per esito, gol e assist.'
 return version===5?'Vittoria +1 · Pareggio 0 · Sconfitta 0.':'Vittoria +1 · Pareggio 0 · Sconfitta −1.'
}
function outcomeForm(side){
 if(!s.admin||local||!m?.a?.length||(m.done&&!directReport(m)))throw Error('Referto non disponibile.')
 if(!m.done&&changedAttendance())throw Error('Controlla le presenze prima di registrare il risultato.')
 const key=mid,match=m
 if(match.scoring===4)return result()
 const selected=side||(outcomeOnly(match)?match.outcome===1?'a':match.outcome===-1?'b':'draw':'')
 const options={a:'Bianchi',b:'Neri',draw:'Pareggio'}
 open('Solo esito',`<p class="hint">${date(match)} · ${esc(match.time)}</p>
 ${finalReview(match)?'<p>Con Solo esito non registri gol e assist. Se hai usato il segnapunti, apri il referto sullo stesso dispositivo.</p>':''}
 ${btn('detailed','Inserisci anche gol e assist','wide')}
 <p>Chi ha vinto? ${reportHint(match)}</p>
 <div class="outcomes">${Object.entries(options).map(([v,label])=>
  `<label><input type="radio" name="side" value="${v}" required ${selected===v?'checked':''}><span>${label}</span></label>`).join('')}</div>
 <div class="award-list"></div>
 <p class="hint">${outcomeOnly(match)&&match.stats?'Gli assist già registrati resteranno in scheda.':match.done&&match.stats?'Salvando sostituirai i conteggi precedenti con il solo esito.':'Il referto conterrà solo l’esito e le formazioni.'}</p>
 <button type="button" class="wide draft-image">Condividi bozza</button>`,async f=>{
  if(mid!==key||!s.admin||(!match.done&&changedAttendance()))throw Error('Controlla di nuovo le squadre.')
  if(finalReview(match))return reviewFinal(key,match,publishOutcome(match,f.side))
  await updateData(d=>{
   const g=d.matches[key]
   if(JSON.stringify(g)!==JSON.stringify(match))throw Error('Partita cambiata. Riapri il referto.')
   if(!g.done&&g.a.length===5&&g.b.length===5)g.surveyEnabled=true
   Object.assign(g,publishOutcome(g,f.side))
  })
  view='presenze'
  render()
  toast('Esito salvato')
 },finalReview(match)?'Rivedi e chiudi…':'Salva solo esito')
 const form=dialog.querySelector('form')
 function update(){
  const winner=form.elements.side.value
  const report=winner?publishOutcome(match,winner):null
  form.querySelector('.award-list').innerHTML=['a','b'].map(t=>{
   const points=report?contribution({scoring:report.scoring,result:report.outcome*(t==='a'?1:-1)}):null
   return `<p><b>${options[t]}${report?' · '+pointsLabel(points)+(match.poll?.phase==='applied'?' di base':' a testa'):''}</b><br>${match[t].map(name).join(' · ')}</p>`
  }).join('')
 }
 update()
 form.onchange=update
 form.querySelector('.draft-image').onclick=()=>{
  if(!form.reportValidity())return
  const preview={...match,...publishOutcome(match,form.elements.side.value)}
  showSummary(matchSummary(preview,P,true)).catch(fail)
 }
}
// Bozza privata su questo dispositivo. Il salvataggio ufficiale resta nel referto.
function watchBook(){
 if(!s.admin||!s.uid||!s.club||!m?.a?.length||!m.b?.length)return null
 const tag=teamCode(mid,m),size=m.a.length+m.b.length
 const key='undicesimo:cronaca:'+JSON.stringify([s.uid,s.club,mid,tag])
 const read=()=>{
  const log=JSON.parse(localStorage.getItem(key)||'null')
  if(log)checkLog(log,tag,size)
  return log
 }
 return {key,read,save(log){
  checkLog(log,tag,size)
  const previous=read()
  if(previous?.rev>log.rev||previous?.rev===log.rev&&JSON.stringify(log)!==JSON.stringify(previous))throw Error('Registro precedente')
  if(previous?.rev!==log.rev)localStorage.setItem(key,JSON.stringify(log))
 }}
}
function watchDraft(){
 try{
  const book=watchBook(),log=book?.read()
  if(!log?.events.length)return null
  const players=[...m.a,...m.b]
  const totals=checkLog(log,log.tag,players.length)
  const rows=Object.fromEntries(players.map((pid,i)=>[pid,[...totals[i],0,0]]))
  // Solo il registro esatto della formazione e del referto già confermato.
  if(!local&&m.done&&players.every((id,i)=>totals[i].every((n,j)=>m.stats?.[id]?.[j]===n))){
   try{localStorage.setItem('undicesimo:confermato:'+book.key,JSON.stringify(log))}catch{}
  }
  const list=log.events.map((n,i)=>{
   const j=Math.floor(n/2)
   return `<li>${minuteLabel(log.times[i])} · ${n%2?'Assist':'Gol'} · ${name(players[j])} · ${j<m.a.length?'Bianchi':'Neri'}</li>`
  }).join('')
  return {rows,html:`<details class="quick"><summary>Registro segnapunti · ${log.events.length} azioni</summary><p class="hint">Su questo telefono. Il trattino indica un tempo sconosciuto. Le correzioni del referto non cambiano il registro.</p><ol>${list}</ol></details>`}
 }catch{return null}
}
function result(draft){
 if(!s.admin||!m?.a?.length||(m.done&&(local||!directReport(m))))throw Error('Referto non disponibile.')
 if(!m.done&&changedAttendance())throw Error('Controlla le presenze prima di registrare il risultato.')
 const key=mid,match=m,participants=ids(match)
 const teams=[match.a,match.b]
 const draftKey='undicesimo-referto:'+key+':'+JSON.stringify(teams)
 const previous=local?JSON.parse(localStorage.getItem(draftKey)):null
 const book=watchDraft()
 const rows=draft??(!match.done?book?.rows:null)??(match.done&&match.stats?structuredClone(match.stats):previous?.rows)??Object.fromEntries(participants.map(id=>[id,[0,0,0,0]]))
 const counter=(id,j)=>`<div class="counter">
  <button type="button" aria-label="Togli ${fields[j]} a ${name(id)}" data-step="-1">−</button>
  <input type="number" inputmode="numeric" name="${id}-${j}" aria-label="${fields[j]} di ${name(id)}" min="0" max="99" required value="${rows[id][j]??''}">
  <button type="button" aria-label="Aggiungi ${fields[j]} a ${name(id)}" data-step="1">+</button></div>`
 const group=(team,i,j)=>`<h3 class="side"><i class="c${i}"></i>${i?'Neri':'Bianchi'}</h3>`+team.map(id=>
  `<div class="score-row">${avatar(P[id])}<strong>${name(id)}</strong>${counter(id,j)}</div>`).join('')
 const sample=match.a.slice(0,2).map(name).join(' assist ')
 const assistOn=participants.some(id=>rows[id][1])
 open(match.done?'Correggi referto':'Referto',`<p class="hint">${date(match)} · ${esc(match.time)}</p>
 <div class="live" aria-live="polite"></div>
 ${book?(!draft&&!match.done?'<p class="hint">Bozza dal segnapunti · Verifica i conteggi prima di confermare.</p>':'')+book.html:''}
 ${local?'':`<p class="hint">${reportHint(match)} ${match.scoring===4?'':'Se non conosci il risultato esatto, usa Solo esito.'}</p>`}
 ${local?'':'<button type="button" class="wide draft-image">'+icon('picture')+'Condividi bozza</button>'}
 <details class="quick notes"><summary>Importa appunti o Comandi Rapidi</summary>
 <p>Incolla una riga per azione. Usa Gol o Assist seguito dal nome della rosa. Per gli omonimi usa il numero.</p>
 <textarea rows="3" placeholder="Gol ${sample}&#10;Gol ${name(match.b[1])}" aria-label="Appunti della partita"></textarea>
 <div class="check-notes" role="status"></div>
 ${btn('preview-events','Verifica appunti','wide')}
 <button type="button" data-act="apply-events" class="primary wide" hidden>Applica al posto dei conteggi</button>
 </details>
 <div class="goals">${teams.map((team,i)=>group(team,i,0)).join('')}</div>
 <details class="quick assists" ${assistOn?'open':''}><summary>Assist facoltativi</summary>${teams.map((team,i)=>group(team,i,1)).join('')}</details>
 ${local?'':'<div class="point-preview"></div>'}
 <p class="hint">${local?'Bozza salvata in questo browser. Dopo la conferma si aprirà il voto.':finalReview(match)?'Nel prossimo passaggio controlli il numero di schede. Il voto resta aperto fino alla conferma. Poi vedrai i premi e potrai confermare i bonus.':'Controlla i conteggi. Il salvataggio aggiorna subito la classifica del gruppo.'}</p>`,async()=>{
  sync()
  if(mid!==key||!s.admin||(!match.done&&changedAttendance()))throw Error('Presenze cambiate. Ricontrolla le squadre.')
  if(finalReview(match))return reviewFinal(key,match,publishReport(match,rows))
  await updateData(d=>{
   const g=d.matches[key]
   if(JSON.stringify(g)!==JSON.stringify(match))throw Error('Partita modificata. Riapri il referto.')
   const report=local?{stats:rows,score:recordedScore(match,rows),done:true,scoring:3,
    eligible:Object.fromEntries(participants.map(id=>[id,true]))}:publishReport(match,rows)
   if(!local&&!g.done&&g.a.length===5&&g.b.length===5)g.surveyEnabled=true
   Object.assign(g,report)
  })
  if(local)localStorage.removeItem(draftKey)
  view='presenze'
  render()
  if(!local)toast('Referto salvato e classifica aggiornata')
 },local?'Conferma e apri il voto':match.done?'Salva correzioni':finalReview(match)?'Rivedi e chiudi…':'Salva referto')
 const form=dialog.querySelector('form')
 if(!local)form.querySelector('.draft-image').onclick=()=>{
  if(!form.reportValidity())return
  try{
   sync()
   const preview={...match,...publishReport(match,rows)}
   showSummary(matchSummary(preview,P,true)).catch(fail)
  }catch(e){fail(e)}
 }
 const notes=form.querySelector('textarea')
 const feedback=form.querySelector('.check-notes')
 const apply=form.querySelector('[data-act=apply-events]')
 const preview=form.querySelector('[data-act=preview-events]')
 const field=(id,j)=>form.elements[id+'-'+j]
 let events=null
 function sync(){
  for(const id of participants)for(const j of [0,1])rows[id][j]=Number(field(id,j).value)
  if(participants.some(id=>field(id,0).value==='')){
   form.querySelector('.live').textContent='Completa i gol di tutti i giocatori'
   form.querySelector('.point-preview')?.replaceChildren()
   return
  }
  const score=recordedScoreForDisplay(match,rows)
  form.querySelector('.live').textContent='Bianchi   '+score.join(' – ')+'   Neri'
  if(!local){
   const outcome=Math.sign(score[0]-score[1])
   form.querySelector('.point-preview').innerHTML=(finalReview(match)?'<h3>Punti del risultato · senza bonus</h3>':'<h3>Punti della partita</h3>')+participants.map(id=>{
    const result=match.a.includes(id)?outcome:-outcome
    const points=contribution({result,bonus:totalBonus({...match,stats:rows,score},id),row:rows[id],scoring:reportScoring(match)})
    return `<div><span>${name(id)}</span><b>${pointsLabel(points)}</b></div>`
   }).join('')
  }
  if(local&&form.checkValidity())localStorage.setItem(draftKey,JSON.stringify({rows}))
 }
 form.addEventListener('invalid',e=>{
  const details=e.target.closest('details')
  if(details)details.open=true
 },true)
 form.oninput=e=>{
  if(e.target===notes){
   feedback.textContent=''
   apply.hidden=true
   preview.hidden=false
   events=null
  }else sync()
 }
 form.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.dataset.step){
   const el=button.parentElement.querySelector('input')
   el.value=Math.min(99,Math.max(0,+el.value+Number(button.dataset.step)))
   sync()
  }
  if(button===preview){
   try{
    events=readNotes(notes.value,match,P)
    feedback.textContent=events.map(({scorer,assist})=>!scorer?'Assist '+P[assist].name:'Gol '+P[scorer].name+(assist?' · assist '+P[assist].name:'')).join('\n')
    apply.hidden=false
    preview.hidden=true
   }catch(err){feedback.textContent=err.message}
  }
  if(button===apply&&events){
   for(const id of participants)for(const j of [0,1])field(id,j).value=0
   for(const {scorer,assist} of events){
    if(scorer)field(scorer,0).value++
    if(assist)field(assist,1).value++
   }
   if(events.some(e=>e.assist))form.querySelector('.assists').open=true
   sync()
   notes.value=''
   apply.hidden=true
   preview.hidden=false
   feedback.textContent='Conteggi aggiornati. Controlla il risultato.'
   form.querySelector('.notes').open=false
  }
 }
 sync()
 dialog.scrollTop=0
}
function openMatchLink(){
 if(mandatory())return
 if(/^#(referto|esito|polso)\//.test(location.hash)){
  if(s.gate)return
  const [route,part,...teams]=location.hash.split('/')
  const key=route==='#polso'?watchTarget(part):part
  if(!m||key!==mid||local)return toast('Partita non trovata.')
  if(m.done){
   history.replaceState(null,'','#'+key)
   view='presenze'
   render()
   return toast('Referto già registrato.')
  }
  if(!s.admin)return open('Referto del master','<p>Accedi con il profilo master per aprire questa bozza.</p>'+btn('logout','Esci e cambia account','wide'))
  try{
   if(route==='#esito'){
    if(teams.length!==1||!['a','b','draw'].includes(teams[0]))throw Error('Esito non valido.')
    outcomeForm(teams[0])
   }else if(route==='#polso')result(readCounts(key,m,[part,...teams].join('/')))
   else result(reportDraft(m,teams))
   history.replaceState(null,'','#'+key)
  }catch(e){fail(e)}
  return
 }
 if(!location.hash.startsWith('#vota/')||s.gate)return
 if(mid===statusFor()?.key&&!m?.done)return needsVote(statusFor())?liveVote():toast(statusFor().voted?'Scheda già inviata':'Il voto non è ancora aperto.')
 if(mid!==location.hash.slice(6)||!m?.done){
  return open('Voto non disponibile',local?'<p>Il referto manca su questo dispositivo. Nella demo puoi votare solo nel browser in cui è stato registrato il risultato.</p>':'<p>Controlla il link o aspetta che il master registri il risultato.</p>')
 }
 view='presenze'
 render()
 if(directReport(m)){
  if(surveyButton())surveyDialog().catch(fail)
  return
 }
 run('vote').catch(fail)
}
const teamLabels={a:'Bianchi',b:'Neri'}
const questions={
 mvp:'Chi ha fatto la differenza?',
 defence:'Chi ha fermato più azioni pericolose?',
 running:'Chi ha corso di più fino alla fine?',
 teamwork:'Chi ha aiutato di più i compagni?',
 keeper:'Chi ha fatto la parata migliore?',
 playmaker:'Chi ha creato più occasioni da gol?',
 sprint:'Chi ha avuto lo scatto più rapido?',
 orbit:'Chi ha spedito il pallone più vicino alla Luna?',
 oscar:'Chi ha regalato la scena più teatrale?',
 pizza:'Chi ha pensato alla pizza già al primo cambio?'
}
const surveyQuestions={
 mvp:'Chi ha fatto la differenza?',
 defence:'Chi ha fermato più azioni pericolose?',
 attack:'Chi ha creato più pericoli in attacco?',
 playmaker:'Chi ha fatto girare meglio la palla?',
 keeper:'Chi si è distinto nei turni in porta?'
}
const bonusLabel=key=>awardPoints(key)?'+'+String(awardPoints(key)).replace('.',','):'Per ridere'
const pointsMessage=`⚽ Undicesimo · Punti della partita
Vittoria +1 · Pareggio 0 · Sconfitta −1
Gol e assist +0,25 ciascuno, fino a +1,50 complessivi a testa.
MVP +0,50 · Difensore, attaccante, regista e portiere +0,25 ciascuno.
Con almeno 5 schede servono 2 preferenze a testa per il premio. I “Passo” sono esclusi. Un premio può essere condiviso da due primi (+0,25 a testa per MVP, +0,15 per reparto).
I bonus sono cumulabili e diventano definitivi con la conferma del master.`
const surveyLabel=key=>pointsLabel(surveyPoints(key))
// Nessun richiamo al salvataggio, neppure durante il passaggio dal voto al referto.
function simulateFinal(){
 if(!s.admin)return
 const original=structuredClone(s.data),active=original.matches?.[original.active]
 const team=active?.a?.length===5&&active.b?.length===5?ids(active):Object.keys(original.players).slice(0,10)
 if(team.length!==10||team.some(id=>!P[id]))throw Error('Servono almeno 10 giocatori nella rosa.')
 const game={a:team.slice(0,5),b:team.slice(5),date:active?.date||new Date().toISOString().slice(0,10),
  time:active?.time||'20:00',place:active?.place||'Campo di prova'}
 const tag='<span class="test-tag">Simulazione · Nessun dato salvato</span>'
 let player=team.includes(statusFor()?.player)?statusFor().player:team[0],choices={},bonus=false
 const rows=Object.fromEntries(team.map((id,i)=>[id,[Number([0,2,6].includes(i)),Number(i===1||i===5)]]))
 function vote(){
  open('Vota i premi',tag+ballotFields(game,player)+
   '<button type="button" class="wide change-player">Cambia giocatore di prova</button>',f=>{
   if(!Object.values(f).some(Boolean))throw Error('Scegli almeno un giocatore.')
   choices=f
   testReport()
  },'Simula invio')
  for(const [field,value] of Object.entries(choices))dialog.querySelector('form').elements[field].value=value
  dialog.querySelector('.change-player').onclick=()=>open('Giocatore di prova',tag+
   select('Prova la scheda di','id',Object.fromEntries(team.map(id=>[id,P[id].name])),player),f=>{
    player=f.id
    choices={}
    vote()
   },'Apri la scheda')
 }
 function testReport(){
  const side=(list,label)=>`<h3>${label}</h3>`+list.map(id=>`<div class="sim-row"><b>${name(id)}</b>${['Gol','Assist'].map((field,j)=>
   `<input type="number" inputmode="numeric" min="0" max="99" required name="${id}-${j}" aria-label="${field} di ${name(id)}" value="${rows[id][j]}">`).join('')}</div>`).join('')
  open('Referto del master',tag+`<div class="live" aria-live="polite"></div>
  <p>5/10 schede · La tua e quattro di esempio che favoriscono le tue scelte.</p>
  <p class="hint">Solo il master inserisce gol e assist. Puoi cambiare i valori di esempio.</p>
  <div class="sim-row"><b>Giocatore</b><b>Gol</b><b>Assist</b></div>
  ${side(game.a,'Bianchi')}${side(game.b,'Neri')}
  <button type="button" class="wide prev">Rivedi la scheda</button>`,()=>summary(), 'Simula chiusura')
  const form=dialog.querySelector('form')
  form.querySelector('.prev').onclick=vote
  form.oninput=()=>{
   for(const id of team)rows[id]=[0,1].map(j=>Number(form.elements[id+'-'+j].value))
   form.querySelector('.live').textContent='Bianchi '+recordedScoreForDisplay(game,rows).join(' – ')+' Neri'
  }
  form.oninput()
 }
 function summary(){
  const awards=simulateAwards(game,sampleBallots(game,player,choices))
  const final={...game,...publishReport(game,rows),pointsRule:'shared-31',awardRule:'majority-sum',poll:{phase:bonus?'applied':'skipped',awards}}
  const example={...original,matches:{prova:final,...original.matches}}
  const scores=team.map(id=>{
   const axes=data=>skillProfile(playerHistory(data,id)).axes
   const old=axes(original)
   const diff=axes(example).filter((axis,i)=>axis.value!==old[i].value)
    .map(axis=>axis.label+' '+axis.value).join(' · ')
   const rating=data=>Math.round(stats(data,id).rating)
   return `<div class="person"><span class="who">${name(id)}<em>${diff||'Abilità invariate'}</em></span><b>${rating(original)} → ${rating(example)}</b></div>`
  }).join('')
  open('Premi e punti',tag+`<div class="live">${resultLabel(final)}</div>
   <div class="sides"><button class="without ${!bonus?'primary':''}" type="button">Solo premi</button>
    <button class="with ${bonus?'primary':''}" type="button">Con bonus</button></div>
   <button class="wide image" type="button">${icon('picture')}Vedi immagine finale</button>
   <button class="wide growth-demo" type="button">Prova il riepilogo personale</button>
   ${awardCards(final.poll,awards)}
   <h3>Rating prima e dopo</h3><p class="hint">Sotto ogni nome trovi i nuovi valori delle abilità cambiate.</p>${scores}
   <button type="button" class="wide prev">Rivedi il referto</button>
   <button type="button" class="wide primary again">Riprova il voto</button>`)
  dialog.querySelector('.prev').onclick=testReport
  dialog.querySelector('.growth-demo').onclick=()=>progression(example,player,'prova',summary)
  dialog.querySelector('.again').onclick=vote
  dialog.querySelector('.with').onclick=()=>{bonus=true;summary()}
  dialog.querySelector('.without').onclick=()=>{bonus=false;summary()}
  dialog.querySelector('.image').onclick=()=>showSummary({...matchSummary(final,original.players),simulation:true}).catch(fail)
 }
 vote()
}
function recordedScoreForDisplay(game,rows){
 return [game.a,game.b].map(t=>t.reduce((sum,id)=>sum+rows[id][0],0))
}
function ballotFields(game,player){
 return `<div class="final-lead"><span class="kicker">${date(game)} · ${esc(game.time)}</span>
 <b>${name(player)} · ${game.a.includes(player)?'Bianchi':game.b.includes(player)?'Neri':'Arbitro fuori campo'}</b></div>
 <p class="ballot-tip">Scegli almeno un nome. Puoi passare le altre voci e ripetere un nome, escluso il tuo. Il master vede chi deve ancora votare. Le preferenze restano anonime.</p>
 ${pairedQuestions(player,surveyCategories,surveyQuestions,surveyLabel,game)}
 <p class="hint">Servono almeno 5 schede e 2 preferenze per vincere. Due primi possono condividere il premio. I «Passo» sono esclusi. I bonus confermati dal master si sommano. Dopo l’invio non puoi modificare la scheda.</p>`
}
const needsVote=(f)=>!s.gate&&f?.phase==='open'&&f.player&&!f.voted
const nextVote=()=>needsVote(statusFor())?statusFor():Object.values(s.finals??{}).find(f=>needsVote(f))
const mandatory=()=>!s.admin&&!!nextVote()

function choiceTable(game,choices){
 const picked=(field,side)=>{
  const id=choices[field+'-'+side]
  return id&&game[side].includes(id)&&P[id]?esc(shirtName(P[id])):'<span>Passo</span>'
 }
 return `<div class="final-lead"><span class="kicker">${date(game)} · ${esc(game.time)}</span></div>
 <table class="choices"><thead><tr><th>Premio</th><th>Bianchi</th><th>Neri</th></tr></thead>
 <tbody>${Object.entries(surveyCategories).map(([field,label])=>
  '<tr><th scope="row">'+label.replace('Miglior ','')+'</th><td>'+picked(field,'a')+'</td><td>'+picked(field,'b')+'</td></tr>').join('')}</tbody></table>`
}
function myReceipt(f){
 return receipt(s,f)?btn('receipt',icon('check')+'Le mie votazioni','wide'):
  '<p class="hint">Il riepilogo personale non è disponibile su questo dispositivo.</p>'
}
function showReceipt(){
 const c=receipt(s,statusFor())
 if(!c)return
 open('Le mie votazioni',choiceTable(m,c)+'<p class="hint">Scheda inviata. Non puoi più modificarla.</p>'+btn('close','Chiudi','wide'))
 dialog.dataset.receipt=mid
}
function liveVote(f=statusFor(),previous={}){
 if(!needsVote(f))return
 const {key,player}=f,game=M[key]
 const exit=s.admin?'':btn('logout','Esci dall’account','plain wide')
 function bind(){
  dialog.dataset.ballot=key
  if(!s.admin){
   dialog.querySelector('[data-act=close]').remove()
   dialog.oncancel=e=>e.preventDefault()
  }
 }
 open('Vota i premi',ballotFields(game,player)+'<p class="choice-count" role="status"></p>'+exit,choices=>{
  if(!Object.values(choices).some(Boolean))throw Error('Scegli almeno un giocatore.')
  const rememberBox='<label class="verify-access"><input type="checkbox" name="remember" checked>Conserva una copia su questo dispositivo fino alla chiusura del voto.</label>'
  open('Controlla i voti',choiceTable(game,choices)+
   '<p class="hint">Dopo la conferma non potrai più modificare la scheda.</p>'+rememberBox+
   '<button type="button" class="wide revise">Modifica voti</button>'+exit,async options=>{
    const current=statusFor(key)
    if(!needsVote(current)||current.player!==player)throw Error('Verifica lo stato del voto.')
    const owner={uid:s.uid,club:s.club}
    dialog.querySelector('.revise').disabled=true
    try{
     await finishGame(key,game,'vota',{choices})
     const saved=options.remember&&!M[key]?.done&&remember(owner,f,choices)
     render()
     toast(options.remember&&!saved?'Scheda inviata. Copia locale non disponibile.':'Scheda inviata')
    }finally{
     const revise=dialog.querySelector('.revise')
     if(revise)revise.disabled=false
    }
   },'Conferma e invia')
  bind()
  dialog.querySelector('.revise').onclick=()=>liveVote(statusFor(key),choices)
 },'Rivedi i voti')
 bind()
 const form=dialog.querySelector('form')
 for(const field of form.querySelectorAll('select'))field.value=previous[field.name]||''
 const update=()=>{form.querySelector('.choice-count').textContent=Array.from(form.querySelectorAll('select')).filter(el=>el.value).length+' di 10 preferenze · Le altre restano vuote'}
 form.onchange=update
 update()
}
function checkVote(){
 const key=dialog.dataset.ballot
 if(key&&!needsVote(statusFor(key))){
  dialog.close()
  delete dialog.dataset.ballot
 }
 if(dialog.dataset.receipt&&!receipt(s,statusFor(dialog.dataset.receipt)))dialog.close()
 if(mandatory()&&!dialog.open)liveVote(nextVote())
}
dialog.addEventListener('close',()=>{
 if(!dialog.open){
  dialog.oncancel=null
  delete dialog.dataset.ballot
  delete dialog.dataset.receipt
  if(mandatory())liveVote(nextVote())
  else showNews()
 }
})
// I due elenchi arrivano solo al master. In assenza del modulo SQL resta il conteggio.
const voters=f=>f.referee?11:10
function refereeButton(f){
 if(!s.admin||!Array.isArray(f?.refereeOptions))return ''
 const label=f.referee?'Arbitro · '+name(f.referee):'Designa arbitro per il voto'
 if(f.refereeVoted)return '<p class="hint">'+label+' · Scheda inviata</p>'
 return btn('ref-voter',label,'wide')
}
function assignReferee(){
 const f=statusFor(),game=m,key=mid,revision=s.revision
 if(!s.admin||!Array.isArray(f?.refereeOptions)||f.refereeVoted)return
 const options={'':'Nessun arbitro esterno'}
 for(const id of f.refereeOptions.filter(id=>P[id]).sort((a,b)=>P[a].name.localeCompare(P[b].name,'it'))){
  options[id]=P[id].name+(s.resultPlayer===id?' · Tu':'')
 }
 open('Arbitro fuori campo','<h3>'+esc(date(game))+'</h3>'+
  select('Chi ha arbitrato?', 'referee',options,f.referee)+
  '<p>La sua scheda vale come le altre e conta per la soglia di 5. Non riceve punti né premi. Dopo il voto la scelta è definitiva.</p>'+
  '<p class="hint">Solo profili attivi fuori dalle due squadre. Per votare serve il proprio account. Il link del segnapunti consente solo di arbitrare.</p>',
  async form=>{
   if(key!==mid||s.revision!==revision)throw Error('Riapri la scelta dell’arbitro.')
   if(form.referee===(f.referee??''))return
   await finishGame(key,game,'arbitro',{revision,previous:f.referee,referee:form.referee})
   render()
   toast(form.referee?'Arbitro abilitato al voto':'Designazione rimossa')
  },'Salva per questa gara')
}
function impact(f){
 if(!s.admin||f?.phase!=='open')return ''
 const count=f.submitted
 const label=count<5?'Schede insufficienti per i premi':count===f.active?'Tutti gli attivi hanno votato':'Soglia di 5 raggiunta · Puoi chiudere il voto'
 const risk=Number.isInteger(f.stable)&&Number.isInteger(f.ties)&&count<f.active?
  `<p>Primi irraggiungibili: ${f.stable} · Pari merito: ${f.ties} · Altre voci aperte: ${10-f.stable-f.ties}</p>`:''
 const url=new URL(location.pathname,location.origin)
 url.searchParams.set('gruppo',s.club)
 url.hash='vota/'+mid
 const message='⚽ Manca qualche voto per la partita del '+date(m)+'. Se non hai ancora votato, puoi farlo qui '+url
 return `<div class="vote-impact" data-level="${count<5?'low':count<f.active?'wait':'full'}"><strong>${label}</strong>${risk}
 ${count<f.active?`<a class="button wide" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(message)}">${icon('whatsapp',18)} Promemoria WhatsApp</a>`:''}</div>`
}
function pendingVotes(f,actions=false){
 if(!s.admin||f?.phase!=='open'||!Array.isArray(f.pending)||!Array.isArray(f.inactive))return ''
 const missing=[...f.pending,...f.inactive]
 if(missing.length+f.submitted!==voters(f)||new Set(missing).size!==missing.length||
   missing.some(id=>!P[id]||(!ids(m).includes(id)&&id!==f.referee)))return ''
 if(!missing.length)return '<p class="votes-complete">'+icon('check')+'Tutti hanno votato</p>'
 const row=(list,label,action,button)=>list.length?`<div class="vote-group">
  <b>${label} · ${list.length}</b>
  <ul>${list.map(id=>'<li>'+accessLabel(id)+'</li>').join('')}</ul>
  ${actions?btn(action,button,'plain'):''}</div>`:''
 return '<div class="missing-votes">'+
  row(f.pending,'In attesa del voto','copy-vote',icon('link',16)+'Copia link del voto')+
  row(f.inactive,'Accesso da verificare','invites',icon('people',16)+'Gestisci inviti e accessi')+'</div>'
}
function finalCard(){
 const f=statusFor()
 if(!f||mid!==f.key||m.done||f.phase==='inactive')return ''
 if(f.phase==='waiting'&&!awaiting(mid))return ''
 if(f.phase==='error')return '<section>Votazioni non raggiungibili. Riprova tra poco.</section>'
 const mine=f.voted?myReceipt(f):''
 if(!s.admin)return f.voted?'<section class="receipt">✓ Scheda inviata · In attesa del master'+mine+'</section>':''
 const start=new Date(f.opens).toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'})
 return `<section class="final-progress">
 <div class="line">${title('cup','Fine partita')}<strong>${f.submitted}/${voters(f)} schede</strong></div>
 <progress max="${voters(f)}" value="${f.submitted}"></progress>
 <p class="hint">${f.active} account attivi · ${f.phase==='open'?'Voto aperto':f.active<5?'Servono almeno 5 attivi':'Voto dalle '+start+' (ora italiana)'}</p>
 ${btn('result','Referto e chiusura','primary wide')}
 <p class="hint">Controlla il referto e conferma la chiusura del voto. Con almeno 5 schede vedrai i premi per Bianchi e Neri.</p>
 ${refereeButton(f)}
 ${impact(f)}${pendingVotes(f,true)}
 ${needsVote(statusFor())?btn('live-vote',f.referee===f.player?'Vota come arbitro · '+name(f.player):'Vota come '+name(f.player),'wide'):f.voted?'<p>✓ Hai già votato come '+name(f.player)+'</p>':''}
 ${mine}</section>`
}
const finalReview=game=>!local&&s.club&&!game.done&&game.official&&game.a?.length===5&&game.b?.length===5
function reviewFinal(key,game,report){
 const f=statusFor(),revision=s.revision
 if(key!==f?.key||!['waiting','open'].includes(f.phase)||JSON.stringify(game)!==JSON.stringify(M[key]))
  throw Error('Riapri il referto per verificare la partita e le schede.')
 const info=f.submitted?currentVotes(f):'Nessuna scheda. Se chiudi ora non sarà più possibile votare e non ci saranno premi.'
 open('Chiudi la partita?',`<div class="final-lead"><span class="kicker">${date(game)}</span><b>${resultLabel({...game,...report})}</b></div>
 <h3>${f.submitted}/${voters(f)} schede · ${f.active} attivi</h3>
 ${f.submitted===f.active&&f.submitted>=5?'<p class="votes-complete">'+icon('check')+'Tutti gli attivi hanno votato</p>':''}
 <p><b>La chiusura è definitiva.</b> Nessuno potrà più votare.</p>
 ${f.submitted>=5?'<h3>Dopo la chiusura</h3><p>Per ciascuna squadra vedrai MVP, difensore, attaccante, regista e portiere. Potrai decidere i premi in sospeso.</p>':''}
 <p>${info}</p>
 ${needsVote(statusFor())?'<p class="hint">Non hai ancora votato come '+name(f.player)+'. Torna alla partita se vuoi farlo.</p>':''}
 <p>La classifica si aggiorna con il risultato. Vittoria +1, pareggio 0, sconfitta −1.${f.submitted?' I bonus si confermano a parte.':''}</p>
 ${f.submitted<voters(f)&&f.phase==='open'?'<details class="quick"><summary>'+(f.submitted===f.active?'Accessi da verificare':'Chi manca e promemoria')+'</summary>'+impact(f)+pendingVotes(f)+'</details>':''}
 <button type="button" class="wide revise">Torna al referto</button>`,async()=>{
  if(mid!==key)throw Error('Riapri la partita.')
  await finishGame(key,game,'chiudi',{report,revision,submitted:f.submitted})
  view='presenze'
  render()
  if(mid===key&&pendingAwards(m))await surveyAwards()
  else toast('Partita chiusa · Classifica aggiornata')
 },f.submitted>=5?'Chiudi il voto e vai ai premi':'Chiudi senza premi')
 dialog.querySelector('.revise').onclick=()=>report.stats?result(report.stats):outcomeForm(report.outcome===1?'a':report.outcome===-1?'b':'draw')
}
function currentVotes(f){
 if(f.submitted<5)return 'Con meno di 5 schede chiudi senza premi. Potrai confermare i bonus di gol e assist.'
 return 'Il premio è automatico con almeno due preferenze e più della metà dei voti validi. Chi passa non conta.'
}
function pairedQuestions(player,group=categories,prompts=questions,points=bonusLabel,game=m){
 return Object.entries(group).map(([field,label])=>`<fieldset class="question">
 <legend>${label} <small>${points(field)}</small></legend><p>${prompts[field]}</p>
 <div class="sides">${Object.entries(teamLabels).map(([side,team],i)=>{
  const choices={'':'Passo',...Object.fromEntries(game[side].filter(id=>id!==player).map(id=>[id,P[id].name]))}
  return select(`<i class="c${i}"></i>${team}`,field+'-'+side,choices,'')
 }).join('')}</div></fieldset>`).join('')
}
function surveyButton(){
 if(local||!m.surveyEnabled||m.scoring!==6||(!s.admin&&!ids(m).includes(s.me)))return ''
 const phase=m.poll?.phase
 if(!s.admin&&!phase)return ''
 const label=!phase?'Sondaggio di fine partita':phase==='open'?(s.admin?'Gestisci sondaggio':'Vota i premi'):
  phase==='closed'&&s.admin?'Premi e bonus da confermare':'Premi della partita'
 const note={closed:s.admin?'Controlla i premi prima di decidere i bonus.':'Bonus in attesa di conferma',skipped:'Solo premi · Nessun bonus',applied:'Bonus inclusi nei punti della gara'}
 return btn('survey',icon('cup')+label,'primary wide')+(note[phase]?`<p class="hint">${note[phase]}</p>`:'')
}
async function surveyDialog(){
 if(!surveyButton())throw Error('Sondaggio non disponibile.')
 const key=mid
 const phase=m.poll?.phase
 if(phase&&phase!=='open')return surveyAwards()
 const info=await survey(key)
 if(mid!==key||!m?.surveyEnabled||s.gate)return
 if(info.phase==='ready'){
  const ready=info.active>=5
  return open('Sondaggio di fine partita',`<p><b>${info.active} su 10</b> giocatori hanno completato il primo accesso.</p>
   <p>${ready?'Puoi aprire il voto. I premi saranno visibili dopo la chiusura. Deciderai separatamente se assegnare i bonus.':'Servono almeno 5 account attivi tra i dieci in campo. Riapri qui dopo le attivazioni.'}</p>`,
   ready?async()=>{await survey(key,'apri');toast('Voto aperto. Da Gestisci sondaggio puoi copiare il link.')} : null,'Apri il voto')
 }
 if(info.phase!=='open')return surveyAwards()
 if(s.admin){
  const url=location.href.split('#')[0]+'#vota/'+key
  open('Gestisci sondaggio',`<p><b>${info.submitted} schede ricevute</b> · ${info.active} account attivi</p>
   <p class="hint">Condividi il link con chi ha giocato. Riapri questa finestra per aggiornare il conteggio.</p>
   <input readonly aria-label="Link del sondaggio" value="${esc(url)}">
   <button type="button" class="wide copy-survey">Copia link del voto</button>
   <a class="button wide" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent('⚽ Vota i premi di '+date(m)+' · '+url)}">Condividi su WhatsApp</a>
   ${s.club?btn('alert vote','Avvisa i convocati','wide'):''}
   ${info.submitted?btn('survey-confirm chiudi','Chiudi il voto…','wide'):''}`)
  dialog.querySelector('.copy-survey').onclick=async()=>{
   try{await navigator.clipboard.writeText(url);toast('Link copiato')}
   catch{dialog.querySelector('input').select();fail(Error('Copia il link selezionato.'))}
  }
  return
 }
 if(info.voted)return open('Scheda inviata','<p>Al termine del voto troverai qui i premi.</p>')
 open('Vota i premi',`<p class="ballot-tip">Scegli un nome per colore oppure lascia “Passo”. Puoi ripetere un nome. Una sola scheda, senza autovoto. Se il master conferma, per ciascuno conta solo il bonus più alto.</p>
 ${pairedQuestions(s.me,surveyCategories,surveyQuestions,surveyLabel)}`,
 async choices=>{
  if(!Object.values(choices).some(Boolean))throw Error('Scegli almeno un giocatore.')
  await survey(key,'vota',choices)
  toast('Scheda inviata')
 },'Invia la scheda')
}
function awardCards(poll,spotlight={}){
 return Object.entries(surveyCategories).map(([field,label])=>{
  const sides=['a','b'].map(side=>poll.awards[field+'-'+side])
  if(!sides.some(Boolean))return ''
  return `<div class="award-card"><h3>${label}</h3><div class="sides">${sides.map((id,i)=>
    `<span class="winner">${i?'Neri':'Bianchi'}<strong>${recipients(id).map(name).join(' / ')||'–'}</strong>
     ${Array.isArray(id)?'Condiviso · '+pointsLabel(sharedPoints(field))+' a testa':''}
     ${id&&spotlight[field+'-'+(i?'b':'a')]?'<span class="award">'+icon('medal',15)+'Coccarda</span>':''}</span>`)
   .join('')}</div></div>`
 }).join('')
}
function awardBoard(game,list={},totals={}){
 const cell=field=>{
  const winners=recipients(game.poll.awards?.[field])
  if(winners.length){
   const shared=winners.length>1?'<small>'+pointsLabel(sharedPoints(field.split('-')[0]))+' a testa</small>':''
   const seal=game.spotlight?.[field]?'<small>Coccarda</small>':''
   return winners.map(name).join(' / ')+shared+seal
  }
  if(!list[field]?.length)return '<span>Nessun premio</span>'
  const eligible=game.pointsRule!=='shared-31'||totals[field]?.votes>=2
  return eligible?'<button type="button" class="plain" data-award="'+field+'">Da decidere</button>':'<span>Sotto soglia</span>'
 }
 return `<table class="choices award-board" aria-label="Premi per squadra">
  <thead><tr><th>Premio</th><th>Bianchi</th><th>Neri</th></tr></thead>
  <tbody>${Object.entries(surveyCategories).map(([field,label])=>
   '<tr><th scope="row">'+label.replace('Miglior ','')+'</th><td>'+cell(field+'-a')+'</td><td>'+cell(field+'-b')+'</td></tr>').join('')}</tbody></table>`
}
function unresolvedAwards(key,revision,list,totals={}){
 const shared=m.pointsRule==='shared-31'
 const rows=Object.entries(list).map(([field,players])=>{
  const [category,side]=field.split('-')
  const label=surveyCategories[category]+' · '+teamLabels[side]
  const tie=players.length>1
  const {votes,valid}=totals[field]||{}
  const known=Number.isInteger(votes)&&Number.isInteger(valid)&&votes>0&&votes*players.length<=valid
  const tally=known?votes+' su '+valid:''
  const excluded=shared&&(!known||votes<2)
  const split=shared&&tie&&!excluded
  const threshold=excluded?'Servono almeno due voti a testa':split?'In coppia · '+pointsLabel(sharedPoints(category))+' a testa':known?'Per il premio automatico '+(Math.floor(valid/2)+1)+' su '+valid:'Conteggio non disponibile'
  const reason=tie?'Pari merito in '+players.length:'Primo unico'
  const prompt=split?'Scegli uno o due nomi':tie?'Scegli tra i primi':'Assegna il premio?'
  return `<div class="award-decision">
   <label for="award-${esc(field)}">${esc(label)}</label>
   <div class="award-status ${tie?'tied':''}" id="status-${esc(field)}">
    <strong>${reason}</strong><span>${threshold}</span>
    <ul>${players.map(id=>`<li><span>${accessLabel(id)}</span>${known?`<b>${tally}</b>`:''}</li>`).join('')}</ul>
   </div>
   <select required id="award-${esc(field)}" aria-describedby="status-${esc(field)}" name="${esc(field)}">${excluded?'':`<option value="">${prompt}</option>`}
   ${excluded?'':players.map(id=>`<option value="${esc(id)}">${accessLabel(id)}${known?' · '+tally:''}</option>`).join('')}
   ${split?players.flatMap((id,i)=>players.slice(i+1).map((other,j)=>`<option value="${players.length===2?':pair':':pair-'+i+'-'+(i+j+1)}">${name(id)} + ${name(other)} · ${tally}</option>`)).join(''):''}
   <option value=":skip">Nessun premio</option></select></div>`
 }).join('')
 const pairs=Object.keys(surveyCategories).filter(k=>list[k+'-a']&&list[k+'-b'])
 open('Premi in sospeso',`<p>${date(m)} · ${esc(m.time)}</p>
  <p class="hint">I nomi in tabella hanno già vinto. Tocca «Da decidere» per vedere i candidati.</p>
  ${awardBoard(m,list,totals)}
  <div class="award-guide">${shared?'Minimo due voti per persona. Tra i primi puoi scegliere un nome, una coppia o nessuno.':'Il premio è automatico solo con più del 50% dei voti validi.'} Chi passa non conta.
   <p>Solo tu vedi i candidati. «Primo unico» significa che un giocatore ha ricevuto più voti di ciascun altro.</p>
  </div>
  ${rows}
  ${pairs.map(k=>`<label class="choose-seal" hidden>Coccarda · ${surveyCategories[k]}
   <select name="seal-${k}" disabled required><option value="">Scegli chi evidenziare</option><option value="a">Bianchi</option><option value="b">Neri</option></select>
   <small>Scegli quale squadra evidenziare con la coccarda.</small></label>`).join('')}
  <p class="hint">Salvando pubblichi i vincitori. Poi puoi condividere i punti proposti e decidere se applicarli.</p>
  ${btn('close','Decidi più tardi','wide')}`,async values=>{
   if(key!==mid||revision!==s.revision)throw Error('Riapri i premi per aggiornare i dati.')
   const decisions=Object.fromEntries(Object.keys(list).map(field=>{
    const value=values[field],pair=/^:pair-(\d+)-(\d+)$/.exec(value)
    return [field,pair?[list[field][pair[1]],list[field][pair[2]]]:value===':skip'?'':value]
   }))
   const featured=Object.fromEntries(pairs.filter(k=>values['seal-'+k]).map(k=>[k,values['seal-'+k]]))
   await reviewAwards(key,decisions,revision,featured)
   if(mid===key)await surveyAwards()
  },'Salva e pubblica i premi')
 const form=dialog.querySelector('form')
 for(const button of form.querySelectorAll('[data-award]')){
  button.onclick=()=>{
   const select=form.elements[button.dataset.award]
   select.focus({preventScroll:true})
   select.closest('.award-decision').scrollIntoView({block:'center'})
  }
 }
 form.onchange=()=>{
  for(const k of pairs){
   const menu=form.elements['seal-'+k]
   const sides=['a','b'].map(side=>form.elements[k+'-'+side])
   const show=sides.every(el=>el.value&&el.value!==':skip')
   menu.disabled=menu.parentElement.hidden=!show
   sides.forEach((el,i)=>menu.options[i+1].textContent=teamLabels[i?'b':'a']+' · '+(el.value.startsWith(':pair')?'Coppia':P[el.value]?.name??''))
  }
 }
}
async function surveyAwards(){
 const poll=m.poll
 if(!poll||poll.phase==='open')throw Error('Riapri il sondaggio per aggiornare.')
 const pending=poll.phase==='closed'
 const title=poll.phase==='applied'?'Punti definitivi':pending?'Premi salvati':'Punti definitivi · senza bonus'
 const decide=pending&&s.admin
 const cards=s.admin?awardBoard(m):awardCards(poll,m.spotlight)
 if(decide&&m.awardRule==='majority-sum'){
  const key=mid,revision=s.revision
  open('Premi della partita','<p role="status">Verifica dei premi in corso…</p>')
  const panel=dialog.querySelector('form')
  const current=()=>mid===key&&s.admin&&panel.isConnected&&dialog.open
  let data
  try{
   data=await reviewAwards(key)
   if(!current())return
   if(revision!==s.revision)throw Error('La partita è cambiata. Aggiorna i premi.')
  }catch(error){
   if(current())open('Premi della partita','<p>Il voto è chiuso. Non è stato possibile aggiornare i premi.</p><p class="hint">'+esc(error.message)+'</p>'+btn('survey','Riprova','primary wide'))
   return
  }
  const list=data.leaders??data
  if(Object.keys(list).length)return unresolvedAwards(key,revision,list,data.totals)
 }
 const result=matchSummary(m,P,false,decide)
 const bonuses=result.teams.flat().some(row=>row.bonus)
 const table=result.teams.map((rows,i)=>`<div class="points-team"><div><strong>${i?'Neri':'Bianchi'}</strong><span>Bonus</span><span>Totale</span></div>
  ${rows.map(row=>`<div><span>${esc(row.name)}</span><span>${row.bonus?pointsLabel(row.bonus):'–'}</span><b>${pointsLabel(row.points)}</b></div>`).join('')}</div>`).join('')
 open('Premi della partita',`<div class="award-review">
  <strong>${title}</strong>
  <p class="hint">${decide?'Totali provvisori con i bonus proposti. La classifica non è ancora cambiata.':pending?'Il master deve ancora confermare i bonus. Qui vedi solo i punti del risultato.':'Questi totali sono già in classifica.'}</p>
  ${btn('share',decide?'Anteprima e condivisione':'Condividi il riepilogo','wide')}
  ${m.pointsRule==='shared-31'&&result.breakdown?'<p class="hint">Bonus = gol e assist (fino a +1,50) più premi. Totale = risultato più bonus.</p>':''}
  ${s.admin&&m.pointsRule==='shared-31'?btn('points-copy',icon('whatsapp',16)+' Copia regole per WhatsApp','wide'):''}
  ${s.admin?cards:''}
  ${table}
  ${s.admin?'':cards||'<p>Nessun vincitore.</p>'}
  ${decide?`<div class="award-actions">
   ${bonuses?btn('survey-confirm assegna','Assegna tutti i bonus…','primary wide'):''}
   ${btn('survey-confirm salta','Mantieni solo i premi…','wide')}
   ${btn('close','Decidi più tardi','wide')}

  </div>`:''}</div>`)

}
function confirmSurvey(action){
 const key=mid
 const choices={
  chiudi:['Pubblicare i premi?','Si chiuderà il voto. Con poche schede può essere facile intuire le scelte. Deciderai i bonus dopo la pubblicazione.','Chiudi e pubblica'],
  assegna:['Confermare tutti i bonus?','La classifica includerà tutti i bonus mostrati. Questa scelta è definitiva.','Conferma i bonus'],
  salta:['Lasciare solo i premi?','I premi resteranno visibili. Niente bonus, nemmeno per gol e assist. Questa scelta è definitiva.','Conferma senza bonus']
 }
 if(!s.admin||!Object.hasOwn(choices,action))return
 const [title,message,label]=choices[action]
 const revision=s.revision
 open(title,`<p class="award-confirm">${message}</p>${action==='chiudi'?'':btn('survey','Torna al riepilogo','wide')}`,async()=>{
  if(key!==mid||revision!==s.revision)throw Error('Riapri la partita per aggiornare i dati.')
  await survey(key,action)
  if(mid===key&&action!=='chiudi'&&['applied','skipped'].includes(m.poll?.phase))await surveyAwards()
  toast(action==='chiudi'?'Premi pubblicati':action==='assegna'?'Bonus assegnati':'Premi confermati senza bonus')
 },label)
}
function awardResults(){
 const renderGroup=group=>Object.entries(group).filter(([field])=>categoryCounts(m,field)).map(([field,label])=>{
  const counts=categoryCounts(m,field)
  const columns=Object.entries(teamLabels).map(([side,team],i)=>{
   const winner=teamWinner(m[side],counts)
   const ranked=m[side].filter(id=>counts[id]).sort((a,b)=>counts[b]-counts[a])
   const list=ranked.map(id=>name(id)+' · '+counts[id]).join('<br>')
   const top=winner?btn('profile '+winner,`${avatar(P[winner])}<strong>${name(winner)}</strong>
   <span class="award">${icon('medal',17)} ${bonusLabel(field)}</span>`,'winner'):
    `<span class="unassigned">${ranked.length?'Parità':'Nessun voto'}</span>`
   return `<div><div class="team-name"><i class="c${i}"></i>${team}</div>${top}<div class="ranked">${list}</div></div>`
  }).join('')
  return `<div class="award-card"><h3>${label}</h3><div class="sides">${columns}</div></div>`
 }).join('')
 const cards=renderGroup(categories)
 const fun=renderGroup(funCategories)
 open('Coccarde della gara',`<p class="hint">Vince il più votato di ogni squadra. In parità la coccarda resta libera.</p>${cards}${fun?`<div class="jokes"><h3>Premi da spogliatoio</h3><p class="hint">Solo per ridere · Nessun punto in classifica</p>${fun}</div>`:''}`)
}
function ballot(){
 const key=mid,player=s.me,box=s.votes[key]
 if(m.tally){
  if(m.scoring===3)return awardResults()
  return open('Risultati del voto',Object.entries(legacyCategories).map(([field,label])=>{
   const counts=field==='mvp'?m.tally:m.judgments[field]
   const voted=Object.entries(counts).filter(([,n])=>n).sort((a,b)=>b[1]-a[1])
   return '<h3>'+label+'</h3>'+(voted.map(([id,n])=>person(id,n===1?'1 voto':n+' voti')).join('')||'<p>Nessun voto.</p>')
  }).join(''))
 }
 if(!ids(m).includes(player)){
  const players={'':'Scegli un partecipante',...Object.fromEntries(ids(m).map(id=>[id,P[id].name]))}
  return open('Chi sei?',`<p>Demo locale. Puoi provare la scheda di un partecipante in questo browser.</p>${select('Giocatore','me',players,'')}`,async f=>{
   if(!ids(m).includes(f.me))throw Error('Scegli un partecipante.')
   await write('me',f.me)
   setTimeout(()=>run('vote').catch(fail),0)
  },'Apri scheda')
 }
 if(box?.claims[player]!==undefined)return open('Scheda inviata','<p>Hai già risposto. I risultati saranno visibili alla chiusura del voto.</p>')
 const options={'':'Passo',...Object.fromEntries(ids(m).filter(id=>id!==player).map(id=>
  [id,P[id].name+' · '+(m.a.includes(id)?'Bianchi':'Neri')]))}
 const oldQuestions={mvp:'Chi ha fatto la differenza?',defence:'Chi ha salvato più gol, anche in porta?',teamwork:'Chi ha fatto giocare meglio gli altri?'}
 open('Dopo la partita',`<div class="voter">${avatar(P[player])}<strong>${name(player)}</strong><span>${m.a.includes(player)?'Bianchi':'Neri'}</span></div>
 ${select('Quanti gol hai segnato?','goals',Array.from({length:100},(_,i)=>i),String(m.stats[player][0]))}
 <p class="hint">Il referto indica ${m.stats[player][0]} gol. L’organizzatore controllerà eventuali differenze.</p>
 ${m.scoring===3?'<p class="ballot-tip">Scegli un nome per squadra. Puoi saltare ogni voce. Solo il primo di ciascuna squadra prende punti. In parità nessun premio.</p>'+pairedQuestions(player)+`<details class="quick jokes">
 <summary>Premi da spogliatoio · Facoltativi</summary><p>Tre premi per ridere insieme, senza effetti sul rating o sulle squadre.</p>${pairedQuestions(player,funCategories)}</details>`:
 Object.entries(legacyCategories).map(([field,label])=>select(label+' · '+oldQuestions[field],field,options,'')).join('')}
 <p class="hint">Una sola scheda per persona. Le scelte sono definitive. Nella demo i dati restano su questo dispositivo.</p>`,async f=>{
  await castBallot(key,player,{...f,goals:Number(f.goals)})
  toast('Scheda inviata')
 },'Invia scheda')
}
function review(){
 const key=mid,box=s.votes[key],diff=discrepancies(m,box)
 const count=Object.keys(box?.claims??{}).length
 open('Chiudi il voto',`<p>${count} schede su ${ids(m).length}. Dopo la pubblicazione non si può più votare.</p>
 ${diff.length?'<h3>Gol da verificare</h3>':'<p>Nessuna differenza da verificare.</p>'}
 ${diff.map(id=>select(P[id].name+' · '+(m.a.includes(id)?'Bianchi':'Neri'),id,{
  '':'Scegli il conteggio',report:'Referto · '+m.stats[id][0],claim:'Dichiarati · '+box.claims[id]
 },'')).join('')}
 ${diff.length&&ids(m).some(id=>m.stats[id][1])?'<label class="clear"><input type="checkbox" name="clearAssists"> Azzera tutti gli assist della gara (se i gol corretti li rendono incompatibili)</label>':''}
 <p class="live">Bianchi ${m.score.join(' – ')} Neri</p>`,async f=>{
  await closeVote(key,f)
  toast('Risultati pubblicati')
 },'Pubblica risultati')
 const form=dialog.querySelector('form')
 form.onchange=()=>{
  const score=[m.a,m.b].map(team=>team.reduce((total,id)=>total+(form.elements[id]?.value==='claim'?box.claims[id]:m.stats[id][0]),0))
  form.querySelector('.live').textContent='Bianchi '+score.join(' – ')+' Neri'
 }
}
function mvp(){
 if(m.tally)return open('Voti MVP',Object.entries(m.tally).sort((a,b)=>b[1]-a[1]).map(([id,n])=>person(id,n+' voti')).join(''))
 if(local&&!s.me)return account()
 if(!ids(m).includes(s.me))throw Error('Votano solo i partecipanti.')
 open('Chi è stato il migliore?',`<p>Un solo voto, anche per un avversario. Il gruppo vedrà solo i totali. In modalità Supabase il conteggio è separato dall’elenco dei votanti.</p>${ids(m).filter(id=>id!==s.me).map(id=>person(id,icon('cup'),m.a.includes(id)?'Bianchi':'Neri','cast')).join('')}`)
}
async function usernameDialog(first=false){
 if(local||s.gate||s.admin||!s.me)return
 const id=s.me
 if(first)setupStep(1)
 const current=await username()
 if(id!==s.me||s.gate)return
 open(first?'Benvenuto in squadra':'Cambia nome utente',`
 ${first?step(1):back('account','Account')}
 <p>Nella rosa sei <b>${name(id)}</b>. Il nome utente serve per accedere. La figurina, i punti e la password rimangono gli stessi.</p>
 <label>Nome utente per accedere<input name="username" value="${esc(current)}" required minlength="3" maxlength="32" autocapitalize="none" spellcheck="false" autocorrect="off" autocomplete="username"></label>
 <p class="hint">Da 3 a 32 caratteri, almeno una lettera. Usa lettere senza accenti e numeri. Puoi inserire punti, trattini e trattini bassi all’interno. Maiuscole e minuscole sono equivalenti.</p>
 <p class="hint">Se lo cambi, dal prossimo accesso usa il nuovo nome.</p>
 ${first?btn('shirt-step','Tieni '+esc(current),'wide'):'<label>Password attuale<input type="password" name="current" autocomplete="current-password" required></label>'}`, async f=>{
  await renameLogin(f.username,f.current)
  toast('Nome utente salvato')
  if(first&&s.me===id)setTimeout(()=>personal(id,true),0)
 },first?'Salva e continua':'Salva nome utente')
 const form=dialog.querySelector('form')
 dialog.addEventListener('close',()=>form.reset(),{once:true})
}
function start(){
 if(mandatory())return
 if(updated&&!s.gate)toast('App ricaricata · v'+appVersion)
 if(!local&&!s.gate){
  let pending
  try{
   pending=sessionStorage.getItem('undicesimo-benvenuto')
   sessionStorage.removeItem('undicesimo-benvenuto')
  }catch{}
  if(!pending&&!location.hash&&!s.admin&&s.me){
   const stage=setupStep()
   if(stage===3)return customize(s.me,true)
   if(stage===2)return personal(s.me,true)
   if(stage===1)return usernameDialog(true).catch(fail)
  }
  if(pending==='profilo:'+s.uid&&s.me&&!s.admin)return personal(s.me,true)
  if(pending&&pending===s.uid&&s.me&&!s.admin){
   if(location.hash){
    const resume=()=>setTimeout(()=>{
     if(dialog.open)dialog.addEventListener('close',resume,{once:true})
     else openMatchLink()
    },50)
    dialog.addEventListener('close',resume,{once:true})
   }
   return usernameDialog(true).catch(fail)
  }
 }
 openMatchLink()
}
function groups(){
 if(!s.club||!s.settings)return
 const g=s.settings
 open('I tuoi gruppi',back('account','Account')+`
 <div class="club-card"><span class="kicker">Gruppo attivo</span><strong>${esc(g.name)}</strong>
 <span>${days[g.day]} · ${esc(g.time)}</span><span>${esc(g.place)}</span></div>
 ${s.clubs.filter(c=>c.id!==s.club).map(c=>btn('switch '+c.id,'Apri '+esc(c.name)+icon('right'),'wide')).join('')}
 ${s.admin?btn('clubEdit','Modifica gruppo','wide')+
 (s.clubs.length>1?btn('clubAdd','Assegna a un altro gruppo','wide'):'')+btn('clubNew',icon('plus')+'Crea gruppo','primary wide'):''}`)
}
function switchGroup(id){
 if(!s.clubs?.some(c=>c.id===id))return
 const url=new URL(location.pathname,location.origin)
 url.searchParams.set('gruppo',id)
 location.assign(url.href)
}
function groupForm(create){
 if(!s.admin||!s.club)return
 const revision=s.revision
 const g=create?{name:'',day:3,time:'20:00',place:''}:s.settings
 open(create?'Crea gruppo':'Modifica gruppo',back('groups','Gruppi')+
 input('Nome del gruppo','name',g.name,'text','required maxlength="36"')+
 input('Campo abituale','place',g.place,'text','required maxlength="80"')+
 select('Giorno','day',Object.fromEntries(days.entries()),String(g.day))+
 input('Ora','time',g.time,'time','required')+
 '<p class="hint">Questi valori sono proposti per le nuove partite. Puoi cambiarli per una singola gara.</p>',async f=>{
  const settings={...f,name:f.name.trim(),place:f.place.trim(),day:+f.day}
  if(!settings.name||!settings.place)throw Error('Inserisci il nome del gruppo e il campo.')
  if(s.clubs.some(c=>(create||c.id!==s.club)&&c.name.toLowerCase()===settings.name.toLowerCase()))throw Error('Nome del gruppo già utilizzato.')
  const created=await saveClub(settings,create,revision)
  if(create)location.assign(location.pathname+'?gruppo='+created)
  else setTimeout(groups,0)
 },create?'Crea e apri':'Salva gruppo')
}
function addMember(){
 if(!s.admin||!s.club||s.clubs.length<2)return
 const targets=Object.fromEntries(s.clubs.filter(c=>c.id!==s.club).map(c=>[c.id,c.name]))
 const available=(s.linked??[]).filter(id=>P[id]).sort((a,b)=>P[a].name.localeCompare(P[b].name,'it'))
 if(!available.length)return open('Assegna giocatore',back('groups','Gruppi')+'<p>Apri il gruppo di origine di un giocatore con account collegato.</p>')
 open('Assegna giocatore',back('groups','Gruppi')+
 select('Giocatore di '+esc(clubName()),'pid',{'':'Seleziona',...Object.fromEntries(available.map(id=>[id,P[id].name]))},'')+
 select('Aggiungi anche a','target',targets,Object.keys(targets)[0])+
 '<p class="hint">L’utente avrà accesso alla rosa e alle partite del gruppo scelto. Riparte da 50, senza numero. Della sua scheda viene copiato solo il nome.</p>',async f=>{
  if(!available.includes(f.pid))throw Error('Seleziona il giocatore.')
  await assignClub(f.pid,+f.target)
  toast('Giocatore aggiunto a '+targets[f.target])
 },'Conferma assegnazione')
}

const noticeKey=()=>['avvisi-v29',s.club,s.me].join('-')
function noticeHidden(){
 try{return localStorage.getItem(noticeKey())==='hidden'}catch{return false}
}
function hideNotice(){
 try{localStorage.setItem(noticeKey(),'hidden')}catch{}
 main.querySelector('.notice-tip')?.remove()
}
function preGameTools(){
 if(local||!s.club||m.done||mid!==s.data.active)return ''
 if(s.admin)return btn('preflight',icon('check',20)+'Controllo prepartita'+icon('right',16),'wide preflight')
 if(!s.me||answer(s.me)!=='yes'||noticeHidden()||statusFor()?.phase==='open'||window.Notification?.permission==='denied')return ''
 return '<div class="notice-tip">'+btn('devices',icon('clock',20)+'<span>Notifiche della partita<em>Squadre e apertura del voto</em></span>'+icon('right',16),'notice-open')+
  '<button type="button" class="plain" data-act="hide-notice" aria-label="Nascondi suggerimento">'+icon('x')+'</button></div>'
}
async function preflight(){
 if(!s.admin||!s.club||!m||m.done||mid!==s.data.active)return
 const key=mid
 open('Controllo prepartita','<p role="status">Verifica delle presenze…</p>')
 const form=dialog.querySelector('form')
 const list=await invitations()
 if(!form.isConnected||!dialog.open)return
 if(!list.active)return open('Controllo prepartita','<p>Controllo degli accessi non disponibile.</p>'+btn('invites','Invita giocatori','wide'))
 if(key!==mid||m.done||list.revision!==s.revision)throw Error('Partita cambiata. Riapri il controllo.')
 const r=preMatch(m,P,s.responses[mid],list,statusFor(key))
 const line=(ok,key,value)=>'<div class="check-line"><span class="'+(ok?'good':'wait')+'">'+icon(ok?'check':'clock',17)+'</span><span>'+key+'</span><strong>'+esc(value)+'</strong></div>'
 const total=r.present.length
 const missing=r.missing.map(id=>'<div class="person">'+avatar(P[id])+'<span class="who">'+accessLabel(id)+'<em>'+inviteState(id,list)+'</em></span></div>').join('')
 open('Controllo prepartita','<div class="club-card"><span class="kicker">'+esc(clubName())+'</span><strong>'+date(m)+'</strong>'+esc(m.time)+' · '+esc(m.place)+'</div>'+
  '<div class="checks">'+line(total===m.size,'Presenze',total+' / '+m.size)+line(r.lineup==='Ufficiali','Squadre',r.lineup)+
  line(total>0&&r.eligible.length===total,'Account attivi',r.eligible.length+' / '+total)+line(r.ready,'Voto',r.vote)+'</div>'+
  (m.size===10?'<p class="hint">Per aprire il voto basta che 5 dei 10 in campo abbiano completato l’accesso.</p>':'')+
  (missing?'<h3>Accessi da completare</h3>'+missing+btn('invites','Gestisci inviti e accessi','primary wide'):total?'<p class="hint">Tutti i presenti hanno un account attivo.</p>':'')+
  (r.lineup!=='Ufficiali'?btn('check-lineup',total===m.size?'Prepara le squadre':'Controlla le presenze','wide'):'')+
  (r.official?btn('watch',icon('clock')+'Apple Watch · Segnapunti','wide'):''))
}
function accessLabel(id){
 const shirt=shirtName(P[id])
 return name(id)+(shirt!==P[id].name?' · '+esc(shirt):'')
}
function managePlayer(id,list){
 if(!s.admin||!P[id]||!list.linked.includes(id))return
 const label=accessLabel(id)
 const summary='<div class="club-card"><span class="kicker">'+esc(clubName())+'</span><strong>'+label+'</strong>'+inviteState(id,list)+'</div>'
 const actions=list.protected.includes(id)?'<p>Accesso protetto. Per gli account collegati al master, sospesi o presenti in più gruppi serve una verifica separata.</p>':
  (list.active.includes(id)?'<p>Per una password dimenticata mantieni lo stesso account, le presenze e i voti.</p>'+
   btn('password-link',icon('lock')+'Recupera password','primary wide')+btn('password-revoke','Revoca link di recupero','wide'):'')+
  '<details class="linked-list"><summary>Sostituisci o scollega account</summary><p>Queste azioni tolgono l’accesso al vecchio account.</p>'+
  btn('recover-link',icon('link')+'Rigenera invito','wide')+btn('remove-link','Scollega soltanto','wide danger')+'</details>'
 open('Gestisci accesso',back('invites','Inviti e accessi')+summary+actions)
 const ask=recover=>{
  const action=recover?'recupera':'scollega'
  open(recover?'Rigenerare l’invito?':'Scollegare il giocatore?',summary+
   '<p>Il vecchio account di '+label+' perderà subito l’accesso a questo gruppo e i relativi avvisi. Figurina, presenze, voti e punti restano.</p>'+
   (recover?'<p>Condividi il link solo con il giocatore. Dovrà scegliere un nome utente diverso e una nuova password.</p>':'<p>Per rientrare servirà un nuovo invito.</p>')+
   '<label class="verify-access"><input type="checkbox" required>Ho verificato la scheda di '+label+'</label>'+
   btn('invites','Annulla','wide'),async()=>{
    const form=dialog.querySelector('form')
    if(!s.admin||s.revision!==list.revision)throw Error('Rosa cambiata. Riapri la lista.')
    const result=await invitations(action,id,list.revision)
    if(!form.isConnected||!dialog.open)return
    if(recover)showInvitation(id,result,true)
    else{toast('Accesso scollegato');await inviteList()}
   },recover?'Scollega e crea invito':'Conferma scollegamento')
 }
 const handler=(key,recover)=>{const b=dialog.querySelector('[data-act="'+key+'"]');if(b)b.onclick=()=>ask(recover)}
 const reset=dialog.querySelector('[data-act=password-link]')
 if(reset){
  reset.onclick=()=>open('Recupera password',back('invites','Inviti e accessi')+summary+
   '<p>Verifica il destinatario. Il nuovo link vale 6 ore e sostituisce il precedente. Chi lo riceve può cambiare la password.</p>'+
   '<label>La tua password di master<input type="password" name="current" autocomplete="current-password" required></label>',async f=>{
    const form=dialog.querySelector('form')
    form.elements.current.value=''
    const result=await passwordLink(id,list.revision,f.current)
    if(form.isConnected&&dialog.open)showInvitation(id,result,false,result.username)
   },'Crea link di recupero')
  dialog.querySelector('[data-act=password-revoke]').onclick=()=>open('Revoca il link?',back('invites','Inviti e accessi')+summary+
   '<p>Il giocatore conserva l’accesso con la sua password.</p>',async()=>{
    await passwordLink(id,list.revision)
    toast('Nessun link di recupero attivo')
   },'Revoca link')
 }
 handler('recover-link',true)
 handler('remove-link',false)
}

let installPrompt
window.addEventListener('beforeinstallprompt',event=>{
 installPrompt=event
 const button=dialog.querySelector('[data-install]')
 if(button)button.hidden=false
})
window.addEventListener('appinstalled',()=>{
 installPrompt=null
 if(dialog.open&&dialog.querySelector('[data-guida]'))guida(true,true)
})
function guida(manual=false,installed=false){
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const android=/Android/i.test(navigator.userAgent)
 const standalone=installed||navigator.standalone||matchMedia('(display-mode: standalone)').matches
 const key='undicesimo:guida:'+s.uid+':'+(standalone?'app':'web')
 if(!manual){
  if((!s.me&&!s.admin)||!s.club||(!ios&&!android)||location.hash||viewed.has(key)||(standalone&&noticeHidden())||
     (standalone&&(!s.me||window.Notification?.permission!=='default')))return
  try{if(localStorage.getItem(key))return}catch{}
  viewed.add(key)
  try{localStorage.setItem(key,'1')}catch{}
 }
 const install=ios?'Tocca <b>Condividi</b> in Safari o Chrome. Scorri fino a <b>Aggiungi alla schermata Home</b>. Se compare, attiva <b>Apri come app web</b>, poi tocca <b>Aggiungi</b>.':
 android?'In Chrome apri il menu <b>⋮</b>, scegli <b>Aggiungi a schermata Home</b> o <b>Installa app</b> e conferma.':
 'Cerca il comando per installare il sito nel menu del browser o nella barra degli indirizzi.'
 const blocked=window.Notification?.permission==='denied'
 const homeFirst=ios&&!standalone
 open('Undicesimo sul telefono',(manual?back('account','Account'):'')+
  '<div data-guida>'+(standalone?'<p>Stai già usando l’app installata.</p>':
  '<h3>1 · Aggiungi alla Home</h3><p>'+install+'</p><button type="button" class="wide" data-install '+(installPrompt?'':'hidden')+'>Installa Undicesimo</button>')+
  (s.me&&s.club?'<h3>'+(standalone?'':'2 · ')+'Squadre e voto</h3><p>'+
  (homeFirst?'Apri Undicesimo dalla nuova icona. In Account → Notifiche della partita attiva gli avvisi e scegli Consenti. Serve iOS o iPadOS 16.4 o successivo.':
   blocked?'Gli avvisi sono bloccati. Consenti le notifiche nelle impostazioni del dispositivo o del sito, poi torna in Account → Notifiche della partita.':
   'Puoi ricevere un avviso quando escono le squadre o si apre il voto. Scegli tu se attivarlo per questo gruppo.')+'</p>'+
   (homeFirst||blocked?'':btn('devices','Gestisci notifiche','primary wide')):'')+
  '<p class="hint">Puoi ritrovare questa guida in Account.</p>'+btn('close',manual?'Chiudi':'Continua','wide')+'</div>')
 const button=dialog.querySelector('[data-install]')
 if(button)button.onclick=async()=>{
  const prompt=installPrompt
  if(!prompt)return
  installPrompt=null
  button.hidden=true
  try{await prompt.prompt()}catch{toast('Usa il menu del browser per installare l’app.')}
 }
}
async function devices(){
 if(!s.me||local)return
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone
 const header=back('account','Account')
 if(ios&&!standalone)return open('Notifiche della partita',header+'<p>Su iPhone apri Undicesimo in Safari, scegli Condividi → Aggiungi alla schermata Home, poi apri l’app dalla Home e torna qui.</p>')
 if(!('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window))
  return open('Notifiche della partita',header+'<p>Questo browser non supporta gli avvisi. Puoi usare il link condiviso dal master.</p>')
 open('Notifiche della partita',header+'<p role="status">Controllo il dispositivo…</p>')
 const status=dialog.querySelector('[role=status]')
 try{
  await navigator.serviceWorker.register('./avvisi-sw.js',{scope:'./'})
  const registration=await navigator.serviceWorker.ready
  let subscription=await registration.pushManager.getSubscription()
  const {enabled,key}=await alerts('state',{device:subscription})
  if(!status.isConnected||!dialog.open)return
  const on=!!(enabled&&subscription)
  if(on)hideNotice()
  open('Notifiche della partita',header+
   '<h3>'+esc(clubName())+'</h3><p>Ricevi su questo dispositivo gli avvisi del master per le squadre ufficiali e il voto delle gare in cui giochi.</p>'+
   '<p class="hint">Il servizio push del dispositivo recapita gli avvisi. Undicesimo conserva l’iscrizione in Supabase. Disattivala prima di uscire se condividi il dispositivo. Gli avvisi sulla schermata di blocco non includono i nomi.</p>'+
   '<strong>'+(on?'Avvisi attivi':'Avvisi disattivati')+'</strong>',async()=>{
    if(!on){
     if(await Notification.requestPermission()!=='granted')throw Error('Consenti le notifiche nelle impostazioni del dispositivo.')
     const bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
     subscription??=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes})
    }
    const result=await alerts(on?'off':'on',{device:subscription})
    if(result.enabled===on)throw Error('Riapri le notifiche e riprova.')
    hideNotice()
    toast(on?'Avvisi disattivati per il gruppo':'Avvisi attivi per il gruppo')
   },on?'Disattiva su questo dispositivo':'Attiva su questo dispositivo')
 }catch{status.textContent='Impossibile controllare le notifiche. Riprova dall’app installata.'}
}
function sendAlert(op){
 if(!s.admin||!s.club)return
 const key=mid
 const message=op==='teams'?'Le squadre sono pronte.':'È aperto il voto di fine partita.'
 open('Avvisa i convocati',back(op==='vote'?'survey':'close')+
  '<p>'+esc(clubName())+' · '+date(m)+'</p><div class="club-card"><strong>Undicesimo</strong>'+message+'</div>'+
  '<p>Solo i giocatori in campo che hanno attivato le notifiche riceveranno l’avviso. Puoi ripeterlo dopo 10 minuti.</p>',async()=>{
   if(mid!==key)throw Error('Riapri la partita.')
   const info=await alerts(op,{mid:key})
   if(info.limited)throw Error('Avviso già inviato. Attendi 10 minuti fra due invii.')
   toast(info.total?'Invii accettati dal servizio push · '+info.accepted+' su '+info.total:'Nessun dispositivo iscritto tra i convocati.')
  },'Invia notifica')
}
const expiry=value=>new Date(value).toLocaleDateString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
async function inviteList(){
 if(!s.admin||!s.club||local)return
 open('Invita giocatori',back('account')+'<p role="status">Controllo le schede…</p>')
 const form=dialog.querySelector('form')
 const list=await invitations()
 const {linked,pending}=list
 if(!form.isConnected||!dialog.open)return
 const current=s.data.active
 const playing=new Set(M[current]&&!M[current].done?Object.keys(P).filter(id=>s.responses?.[current]?.[id]==='yes'):[])
 const free=Object.keys(P).filter(id=>!linked.includes(id)).sort((a,b)=>
  Number(playing.has(b))-Number(playing.has(a))||Number(!!pending[a])-Number(!!pending[b])||P[a].name.localeCompare(P[b].name,'it'))
 const rows=free.map((id,i)=>{
  const date=pending[id]
  const label=inviteState(id,list)==='Invito valido'?'Scade il '+expiry(date):inviteState(id,list)
  return '<button class="person" type="button" data-choice="'+i+'">'+avatar(P[id])+
   '<span class="who">'+name(id)+'<em>'+label+'</em></span>'+icon('right',18)+'</button>'
 })
 const count=free.filter(id=>playing.has(id)).length
 const connected=linked.filter(id=>P[id]).sort((a,b)=>P[a].name.localeCompare(P[b].name,'it'))
 const accounts=connected.map((id,i)=>'<button type="button" class="person" data-linked="'+i+'">'+avatar(P[id])+'<span class="who">'+accessLabel(id)+'<em>'+inviteState(id,list)+'</em></span>'+icon(list.protected?.includes(id)?'lock':'right',18)+'</button>').join('')
 open('Inviti e accessi',back('account')+'<div class="club-card"><strong>'+esc(clubName())+'</strong>'+
  'Schede collegate · '+linked.length+' su '+(free.length+linked.length)+'</div>'+
  (connected.length&&list.active?'<details class="linked-list"><summary>Gestisci accessi · '+connected.length+'</summary><p class="hint">Scegli un giocatore per recuperare la password o gestire il suo accesso.</p>'+accounts+'</details>':'')+
  (free.length?'<p>Scegli una scheda. Se la persona gioca già in un tuo altro gruppo, assegnala da Gruppi con il suo account.</p>':'<p>Tutta la rosa è collegata.</p>')+
  (count?'<h3>Presenti · '+count+'</h3>'+rows.slice(0,count).join(''):'')+
  (free.length>count?'<h3>'+(count?'Altri giocatori':'Giocatori')+'</h3>'+rows.slice(count).join(''):'')+
  (linked.length&&!list.active?'<details><summary>Schede collegate · '+linked.length+'</summary><p>'+linked.filter(id=>P[id]).map(name).join(' · ')+'</p></details>':''))
 for(const button of dialog.querySelectorAll('[data-linked]')){
  button.onclick=()=>managePlayer(connected[button.dataset.linked],list)
 }
 for(const button of dialog.querySelectorAll('[data-choice]')){
  const id=free[button.dataset.choice]
  button.onclick=()=>confirmInvite(id,pending[id]??null)
 }
}
function confirmInvite(id,previous){
 if(!s.admin||!P[id])return
 const active=previous&&new Date(previous)>new Date()
 open('Primo accesso',back('invites')+'<div class="club-card"><strong>'+name(id)+'</strong>'+esc(clubName())+'</div>'+
  (active?'<p>Il link precedente scade il '+expiry(previous)+'. Creandone uno nuovo lo disattivi subito.</p>':'')+
  '<p>Il link vale 7 giorni. Chi lo usa per primo sceglie nome utente e password per questa scheda. Mandalo solo a '+name(id)+'.</p>'+
  btn('make-invite',active?'Sostituisci link':'Crea link di registrazione','primary wide')+
  (active?btn('revoke-invite','Revoca invito','wide'):''))
 const form=dialog.querySelector('form')
 form.onclick=async e=>{
  const action=e.target.closest('button')?.dataset.act
  if(!['make-invite','revoke-invite'].includes(action))return
  const revoke=action==='revoke-invite'
  if(revoke&&!confirm('Revocare il link per '+P[id].name+'?'))return
  const buttons=form.querySelectorAll('button')
  buttons.forEach(b=>b.disabled=true)
  try{
   const result=await invitations(revoke?'revoca':'crea',id,previous)
   if(!form.isConnected||!dialog.open)return
   if(revoke){toast('Invito revocato');return await inviteList()}
   showInvitation(id,result)
  }catch(err){if(form.isConnected)fail(err)}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
}
function showInvitation(id,{url,until},recovery=false,alias=null){
 const instructions=alias
  ?'\n\nNome utente\n'+alias+'\n\nApri il link e scegli una nuova password. Tocca «Salva nuova password». Nella schermata di accesso inserisci la nuova password e tocca «Accedi». Se hai una sessione aperta, tocca «Esci e continua».'
  :recovery?' Se hai già una sessione aperta, tocca «Esci e continua». Scegli un nome utente diverso dal precedente e una nuova password per ritrovare la tua figurina.'
  :' Per il primo accesso, apri il link e crea il tuo account scegliendo nome utente e password.'
 const text='⚽ Undicesimo · '+clubName()+'\nCiao '+P[id].name+'!'+instructions+'\n\n'+url+'\n\nÈ personale e scade il '+expiry(until)+'. Non inoltrarlo.'
 open((alias?'Recupero per ':'Invito per ')+name(id),back('invites','Lista inviti')+
  '<p>Condividi solo nella chat privata. Dopo la chiusura potrai sostituire il link.</p>'+
  '<textarea aria-label="Messaggio privato" rows="6" readonly>'+esc(text)+'</textarea>'+
  (navigator.share?'<button type="button" class="primary wide" data-send>'+icon('whatsapp')+'Condividi in privato</button>':'')+
  '<button type="button" class="wide" data-copy>Copia messaggio</button><p role="status"></p>'+btn('invites','Torna alla lista','wide'))
 const field=dialog.querySelector('textarea'),status=dialog.querySelector('[role=status]')
 if(navigator.share)dialog.querySelector('[data-send]').onclick=async()=>{
  try{await navigator.share({text})}catch(err){if(err.name!=='AbortError')status.textContent='Usa Copia messaggio.'}
 }
 dialog.querySelector('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(text);status.textContent='Copiato. Incollalo nella chat privata di '+P[id].name+'.'}
  catch{field.focus();field.select();status.textContent='Copia il testo selezionato.'}
 }
 dialog.addEventListener('close',()=>{if(field.isConnected)dialog.replaceChildren()},{once:true})
}
function account(){
 const self=s.resultPlayer
 const options={'':'Scegli un giocatore',...Object.fromEntries(Object.keys(P).map(id=>[id,P[id].name]))}
 if(local)return open('Demo locale',`<p>I dati restano in questo browser. Puoi provare l’app nei panni di ogni giocatore, con i permessi di organizzatore.</p>${Object.keys(P).length?select('Profilo attivo','me',options,s.me):''}${s.me?btn('profile '+s.me,icon('edit')+'Scheda di '+name(s.me),'wide'):''}${updateButton()}${btn('blank','Svuota e inizia un nuovo gruppo','wide')}${btn('restore','Ripristina rosa e partita','wide')}`,f=>write('me',f.me||null))
 const block=(title,body)=>body&&['Prove','Telecronaca','Accesso e applicazione'].includes(title)?`<details class="account-block"><summary>${title}</summary>${body}</details>`:body?`<div class="account-block"><h3>${title}</h3>${body}</div>`:''
 const mine=s.admin?self:s.me
 const profileActions=myProfile(mine)?btn('profile '+mine,icon('shirt')+'La mia scheda'+(s.admin?' · '+esc(shirtName(P[mine])):'')+icon('right',16),'wide master-self')+
  btn('customize '+mine,icon('edit')+(hasAvatar(P[mine])?'Modifica avatar':'Crea il tuo avatar'),'wide'):''
 open('Account',`<div class="account-summary">${avatar(P[mine])}<div><b>${P[mine]?esc(shirtName(P[mine])):esc(clubName())}</b><small>${s.admin?'Master':'Giocatore'} · ${esc(clubName())}</small></div></div>
 ${block('Il mio profilo',profileActions+btn('guida',icon('plus',18)+'Installazione e avvisi','wide')+(s.me&&s.club?btn('devices',icon('clock',18)+'Notifiche della partita','wide'):''))}
 ${block('Gruppo',(s.club?btn('groups',icon('people')+esc(clubName())+' · Gruppi','wide'):'')+
  (s.admin&&s.club?btn('invites',icon('people')+'Invita giocatori e gestisci accessi','wide'):''))}
 ${s.admin?block('Arbitro e Apple Watch',btn('referee',icon('clock')+'Arbitro di giornata','wide')+btn('stadio',icon('pitch')+'Modalità Stadio','wide')+btn('watch-link',icon('link')+'Link fisso Apple Watch','wide'))+
  block('Telecronaca',s.club?btn('library',icon('people')+'Libreria telecronaca','wide')+btn('transfer-voices',icon('arrow')+'Trasferisci telecronaca','wide'):'')+
  block('Prove',btn('stadio-demo',icon('clock')+'Prova Watch con nomi fittizi','wide')+
  (s.club?btn('simulate',icon('cup')+'Prova fine partita','wide'):'')):''}

 ${block('Accesso e applicazione',(s.me?btn('username',icon('user')+'Cambia nome utente','wide'):'')+btn('password',icon('lock')+'Cambia password','wide')+
  (releaseNotes[newsVersion]?.length?btn('release-notes',icon('medal')+'Novità della versione','wide'):'')+updateButton())}
 ${btn('logout','Esci','wide')}`)
}
function matchLink(){
 return location.href.split('#')[0]+(m.done&&usesBallot(m)?'#vota/':'#')+mid
}
function share(reminder=false){
 const url=matchLink()
 const lines=[`⚽ Undicesimo · ${date(m)} alle ${m.time}`,m.place]
 const campo=campoMaps(m.place)
 if(campo)lines.push(campo)
 const count=present().length
 const official=!reminder&&m.official&&!m.done&&!changedAttendance()
 if(official){
  lines.push('','SQUADRE UFFICIALI',...['BIANCHI','NERI'].map((team,i)=>
   (i?'⚫ ':'⚪ ')+team+' · '+[m.a,m.b][i].map(id=>P[id].name).join(', ')))
 }else if(!m.done){
  lines.push('',`${count}/${m.size} presenti · ${attendanceLabel(count,m.size)}`)
  if(count<m.size)lines.push(reminder?'Se non hai ancora risposto, ci sei?':'Ci sei? Segna la presenza qui')
  else lines.push('Se cambiano i tuoi programmi, aggiorna la presenza.')
 }else{
  lines.push(resultLabel(m))
  if(!local&&!directReport(m))lines.push('Vota il tuo MVP!')
 }
 lines.push(url)
 const text=lines.join('\n')
 open(reminder?'Promemoria presenze':'Condividi su WhatsApp',`<p class="share-text">${esc(text)}</p>${local?'<p class="warn">Demo locale. Il link apre i dati salvati nel browser di chi lo riceve.</p>':''}<a class="button primary wide" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(text)}">${icon('whatsapp')} Apri WhatsApp</a>
 <button type="button" class="wide copy-message">Copia messaggio</button>${btn('copy',icon('link')+'Copia link','wide')}`)
 dialog.querySelector('.copy-message').onclick=async()=>{
  try{await navigator.clipboard.writeText(text);dialog.close();toast('Messaggio copiato')}
  catch{
   const range=document.createRange()
   range.selectNodeContents(dialog.querySelector('.share-text'))
   const selection=window.getSelection()
   selection.removeAllRanges();selection.addRange(range)
   fail(Error('Copia il testo selezionato.'))
  }
 }
}
function scrollStart(){
 main.scrollTop=0
 window.scrollTo(0,0)
}
async function run(action,id){
 switch(action){
 case 'close':return dismiss(dialog)
 case 'release-notes':return releasePopup(true)
 case 'performance':return run('page','3')
 case 'page':scrollStart();page=+id;filter='all';history.replaceState(null,'',location.href.split('#')[0]+(page===1?'#giocatori':page===4?'#sfide':''));return render()
 case 'report':dialog.close();return run('match',id)
 case 'match':scrollStart();view='presenze';page=0;filter='all';location.hash=id;return render()
 case 'legends':
  page=1
  history.replaceState(null,'',location.href.split('#')[0]+'#leggende')
  scrollStart()
  return render()
 case 'heart':return syncHearts(id)
 case 'legend':return showLegend(id)
 case 'journey':return careerRoom(id)
 case 'story':return shareCard(id,false)
 case 'story-legend':return shareCard(id,true)
 case 'legend-edit':return editLegend(id)
 case 'legend-avatar':return legendAvatar(id)
 case 'legend-reset':
 case 'legend-remove':{
  const p=legendById(id)
  if(!p||!s.admin)return
  const save=legendWriter(id),remove=action==='legend-remove'
  return open(remove?'Rimuovere la leggenda?':'Rimuovere l’avatar?',`<p>${esc(p.name)} · ${remove?'La figurina e il ricordo saranno eliminati dall’album del gruppo.':'Al posto del volto apparirà la maglia con le iniziali.'}</p>`,()=>save(remove?null:{...p,face:null}),'Conferma rimozione')
 }
 case 'market':
 case 'duels':
 case 'predictions':
  if(dialog.open)dialog.close()
  scrollStart()
  page=action==='market'?3:4
  history.replaceState(null,'',location.href.split('#')[0]+(action==='market'?'#mercato':action==='duels'?'#duelli':'#pronostici'))
  return render()
 case 'sort-market':marketSort=id;return render()
 case 'compare-market':return compareMarket()
 case 'withdraw':{
  const key=mid,version=s.revision
  return open('Riportare in bozza?',`<p>${date(m)} · ${esc(m.time)}</p><p>Le squadre diventano private e i pronostici si fermano. Le presenze e i turni restano salvati. Gli avvisi già inviati restano sui telefoni.</p><p class="hint">Puoi farlo solo prima del calcio d’inizio.</p>`,async()=>{
   await saveDraft(key,version)
   view='squadre'
   render()
   toast('Squadre ritirate e salvate in bozza.')
  },'Riporta in bozza')
 }
 case 'fantasy':return fantasy()
 case 'owned':return quote(id,true)
 case 'buy':case 'sell':return trade(id,action)
 case 'quote':return quote(id)
 case 'pitch-mode':{
  if(!['cards','shirts'].includes(id))return
  pitchMode=id
  try{localStorage.setItem(pitchKey,id)}catch{}
  render()
  main.querySelector('[data-act="pitch-mode '+id+'"]')?.focus({preventScroll:true})
  return
 }
 case 'view':view=id;render();return
 case 'filter':filter=id;return render()
 case 'growth':return progression(s.data,s.resultPlayer,latestResult(s.data,s.resultPlayer))
 case 'profile':return profile(id)
 case 'pairs':return pairs(id)
 case 'useProfile':
  if(!local||!Object.hasOwn(P,id))return
  await write('me',id)
  return profile(id)
 case 'hideAvatar':
  if(!myProfile(id))return
  return open('Tornare in incognito?',`<p>Rimuovi l’avatar di ${name(id)} dalla scheda${local?' in questo browser':' per tutto il gruppo'}. Puoi crearne un altro quando vuoi. Tutti gli altri dati rimangono invariati.</p>`,async()=>{
   await saveProfile(id,{face:null})
   toast('Avatar rimosso')
  },'Rimuovi avatar')
 case 'preflight':return preflight()
 case 'check-lineup':
  dialog.close()
  if(present().length===m.size)return teamPreview()
  return run('answers')
 case 'hide-notice':return hideNotice()
 case 'invites':return inviteList()
 case 'account':return account()
 case 'library':{
  if(!s.admin||!s.club)return
  const club=s.club,owner=s.uid
  open('Libreria telecronaca','<section data-library role="status">Apertura libreria…</section>')
  const root=dialog.querySelector('[data-library]')
  const [{library},{voiceStore}]=await Promise.all([import('./repertorio.mjs?v=37.11'),import('./stadio.mjs?v=38.1')])
  if(!dialog.open||!root.isConnected||!s.admin||s.club!==club||s.uid!==owner)return
  root.removeAttribute('role')
  return library(root,club,()=>s.admin&&s.club===club&&s.uid===owner,voiceStore,checkJammable,club===1?stadiumPack:null)
 }
 case 'transfer-voices':{
  if(!s.admin||!s.club)return
  const club=s.club,owner=s.uid
  const valid=()=>s.admin&&s.club===club&&s.uid===owner
  open('Trasferisci telecronaca',`<section data-voices>
   <p>Il file privato include le 28 frasi base e fino a 20 extra. Restano esclusi battute, duetti, esultanze, file personali e dati delle partite.</p>
   <button type="button" class="wide" data-export>Esporta telecronaca</button>
   <p>Seleziona solo il tuo file. Le frasi presenti saranno conservate.</p><label>Importa telecronaca<input class="wide" type="file" accept=".json,application/json"></label>
   <p role="status"></p></section>`)
  const root=dialog.querySelector('[data-voices]')
  const api=await import('./telecronaca.mjs?v=37.6')
  if(root.isConnected&&valid())api.transfer(root,club,valid,api.importVoices)
  return
 }
 case 'update-app':return updateApp()
 case 'guida':return guida(true)
 case 'devices':return devices()
 case 'alert':return sendAlert(id)
 case 'groups':return groups()
 case 'switch':return switchGroup(+id)
 case 'clubNew':return groupForm(true)
 case 'clubEdit':return groupForm(false)
 case 'clubAdd':return addMember()
 case 'setup':return usernameDialog(true)
 case 'username':return usernameDialog()
 case 'shirt-step':if(!local&&s.me&&!s.admin)return personal(s.me,true)
  return
 case 'password':return passwordDialog()
 case 'logout':return logout()
 case 'blank':case 'restore':return open('Sostituire tutti i dati locali?','<p>Le modifiche attuali andranno perse.</p>',()=>reset(action==='blank'),'Conferma')
 case 'rules':
  if(!local)return open('Come funziona il rating?',`<p>Si parte da 50. Ogni vittoria aggiunge un punto a ciascun vincitore, fino a 99.</p>
  <p>Nelle nuove gare la sconfitta sottrae un punto, fino a un minimo di 1. Il pareggio vale zero. Gol e assist valgono +0,25 ciascuno, fino a +1,50 complessivi a testa. Le gare storiche conservano la formula precedente.</p>
  <p>Ogni premiato riceve un distintivo. L’oro segnala chi è in evidenza per categoria fino al prossimo calcio d’inizio, per un massimo di sette giorni. Se entrambi superano metà delle preferenze hanno la coccarda entrambi. Se decide il master per entrambe le squadre, ne evidenzia uno.</p>
  <p>Il POTM premia chi ha raccolto più coccarde in evidenza nel mese concluso. A parità contano prima gli MVP in evidenza, poi il numero di gare con coccarda. Se la parità rimane, il titolo resta libero. La figurina viola compare dal 1° al 7 del mese successivo. Lo storico resta in Premi. Nessun punto aggiuntivo.</p>
  <p>Servono 5 schede e almeno 2 preferenze per premiato. Oltre metà delle preferenze valide il premio è automatico. Il master può confermare un primo unico o due primi a pari merito (+0,25 MVP, +0,15 per reparto a testa). Puoi vincere più premi e i bonus confermati si sommano. MVP vale ${surveyLabel("mvp")}, ciascun reparto ${surveyLabel("attack")}. La classifica e le squadre usano il rating preciso. Vedi il numero arrotondato e trovi i decimali nel profilo.</p>
  <p>Nel grafico contano le ultime otto gare valutate. Fino a tre gol e tre assist per gara valgono 4 ciascuno in attacco e regia. Ogni premio di reparto vale 12 sulla sua voce. Il grafico non cambia la classifica.</p>
  <p>La figurina mostra il ruolo preferito. Dopo ${roleThreshold} gare valutate, il ruolo effettivo segue la voce più alta sopra 50 fra Attacco, Regia, Difesa e Porta. Se due voci sono prime a pari merito resta da definire. In porta si continua a fare a turno.</p>
  <p>Gli XP registrano le presenze e non cambiano la classifica.</p>`)
  return open('Come funziona il rating?',`<p>Si parte da 50. Contano le ultime 8 partite giocate. Ogni gara precedente pesa il 18% in meno.</p><h3>Pesi in prova</h3>
 <p>Vittoria +1 · Pareggio 0 · Sconfitta −1</p><p>Ogni gol confermato vale +0,5 fino a +1,5. Gli assist sono facoltativi e restano nelle statistiche.</p>
 <p>Ogni squadra ha le sue coccarde. Vince chi riceve più voti nella propria squadra per quella voce. In parità o senza voti il premio resta libero. L’MVP vale +1 e ogni altra coccarda +0,5. Si possono vincere più premi.</p>
 <p>Il grafico della scheda usa le ultime 8 gare con coccarde pubblicate. Parte da 50 e arriva a 99. Attacco cresce con i gol, le altre voci con i rispettivi premi. Il grafico non aggiunge altri punti al rating.</p>
 <p>Gli XP premiano la partecipazione. Ogni gara giocata vale 10 XP. Gli XP e i premi da spogliatoio non modificano il rating o le squadre.</p>
 <p>Il rating si arrotonda alla fine, tra 1 e 99. I vecchi referti conservano i pesi originali. Il generatore bilancia rating, ruoli e coppie. Tutti si alternano in porta.</p>`)
 case 'change-answer':return changeAnswer()
 case 'attendance':return s.admin?open(name(id),Object.keys(status).slice(0,3).filter(k=>k!=='wait').map(k=>btn(k+' '+id,status[k],answer(id)===k?'primary wide':'wide')).join('')+btn('profile '+id,'Scheda giocatore','wide')):profile(id)
 case 'yes':case 'no':
  if(!id)return reply(action,s.me)
  await reply(action,id)
  dialog.close()
  return toast(responseLabel[answer(id)]||'Disponibilità aggiornata')
 case 'personal':return personal(id)
 case 'customize':return customize(id)
 case 'edit':return edit(id)
 case 'modify':case 'new':return schedule(action==='modify')
 case 'share':{
  if(!directReport(m))return share()
  const key=mid,revision=s.revision
  let propose=false
  if(s.admin&&m.awardRule==='majority-sum'&&m.poll?.phase==='closed'){
   const data=await reviewAwards(key)
   if(key!==mid||s.gate||!s.admin||revision!==s.revision)throw Error('Riapri la partita per aggiornare i dati.')
   propose=!Object.keys(data.leaders??data).length
  }
  return showSummary(matchSummary(m,P,false,propose),()=>{
   if(!s.gate&&mid===key)share()
  })
 }
 case 'points-copy':{
  if(!s.admin)return
  try{await navigator.clipboard.writeText(pointsMessage);toast('Regole copiate')}
  catch{open('Regole da copiare','<textarea readonly rows="12">'+esc(pointsMessage)+'</textarea>'+btn('survey','Torna ai premi','wide'));dialog.querySelector('textarea').select()}
  return
 }
 case 'copy-vote':{
  if(!s.admin||statusFor()?.key!==mid||statusFor().phase!=='open')return
  const url=new URL(location.pathname,location.origin)
  url.searchParams.set('gruppo',s.club)
  url.hash='vota/'+mid
  try{await navigator.clipboard.writeText(url.href);toast('Link del voto copiato')}
  catch{open('Link del voto','<input readonly aria-label="Link del voto" value="'+esc(url.href)+'">')
   dialog.querySelector('input').select()}
  return
 }
 case 'copy':await navigator.clipboard.writeText(matchLink());dialog.close();return toast('Link copiato')
 case 'reminder':if(s.admin&&!m.done)return share(true)
  return
 case 'answers':
  filter='all';view='presenze';render()
  return main.querySelector('.grid section').scrollIntoView({block:'start'})
 case 'pick-reserves':return selectReserves([...present(),...reserves()])
 case 'promotion':return promote()
 case 'paste-attendance':return pasteAttendance()
 case 'private-rules':return teamRulesDialog()
 case 'prepare':case 'generate':return teamPreview()
 case 'substitute':return replacement()
 case 'rotation':return rotation()
 case 'watch':return watchSetup()
 case 'ref-voter':return assignReferee()
 case 'match-ref':
 case 'referee':
  if(!s.admin)return
  return open('Arbitro di giornata',`<p>Segna gol e assist, gestisci il tempo e i cambi. Il referto resta da confermare.</p>
   ${refereeButton(statusFor())}
   ${m?.official&&!m.done&&mid===s.data.active&&!changedAttendance()?
    '<h3>'+esc(date(m))+'</h3>'+btn('ref-local','Segno io su questo telefono','primary wide')+
    btn('ref-link','Affida con link privato','wide')+
    '<p class="hint">Il link vale per i comandi di questa sessione il giorno della gara. Tieni aperto il tuo telefono. Chiunque abbia il link può leggere i nomi anche dopo la fine.</p>':
    '<p>Per la gara servono le squadre confermate della partita attiva.</p>'}
   ${btn('ref-demo','Prova con nomi fittizi','wide')}`)
 case 'ref-demo':
 case 'ref-local':
 case 'ref-link':
 case 'stadio-demo':
 case 'stadio':{
  if(!s.admin)return
  const club=s.club,owner=s.uid,prova=action==='stadio-demo'||action==='ref-demo'
  const mode=action==='ref-link'?'guest':action.startsWith('ref-')?'local':'watch'
  const roma=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'})
  const allowed=()=>mode!=='guest'||m?.date===roma.format(new Date())
  const live=()=>!prova&&s.admin&&s.club===club&&m?.a?.length&&m.official&&!m.done&&mid===s.data.active&&!changedAttendance()?rosterLink(mid,m,P):null
  const roster=live()
  const book=roster?watchBook():null
  if(mode!=='watch'&&!prova&&(!roster||!book))throw Error('Conferma prima le squadre della gara attiva.')
  if(!allowed())throw Error('Puoi affidare il segnapunti solo il giorno della gara.')
  if(mode==='guest'&&book.read()?.events.length)throw Error('Cronaca già iniziata. Continua sul telefono originale.')
  open(mode==='watch'?(prova?'Prova Watch':'Modalità Stadio'):prova?'Prova arbitro':'Arbitro · '+date(m),'<section class="stadium"><p role="status">Apertura segnapunti…</p></section>')
  const root=dialog.querySelector('.stadium')
  const {stadium}=await import('./stadio.mjs?v=38.1')
  if(!dialog.open||!root.isConnected||!s.admin||s.club!==club||s.uid!==owner)return
  if(!allowed()||live()!==roster)throw Error('Partita cambiata. Riapri il segnapunti.')
  return stadium(dialog,roster,club,listenStadium,()=>s.admin&&s.uid===owner&&s.club===club&&allowed()&&live()===roster,stadiumClip,book,mode,club===1?stadiumPack:null)
 }
 case 'watch-link':return watchManager()
 case 'result':return local||(!m.done&&watchDraft())?result():outcomeForm()
 case 'detailed':return result()
 case 'live-vote':return liveVote()
 case 'receipt':return showReceipt()
 case 'simulate':return simulateFinal()
 case 'survey':return surveyDialog()
 case 'survey-confirm':return confirmSurvey(id)
 case 'vote':if(!directReport(m))return usesBallot(m)?ballot():mvp()
  return
 case 'cast':return open('Confermi il voto?',`<p>Voti per ${name(id)}. Non potrai cambiare scelta.</p>`,async()=>{
  if(local&&s.votes[mid]?.[s.me])throw Error('Hai già votato.')
  try{await write('votes/'+mid+'/'+s.me,id)}catch(e){throw Error('Voto non registrato. Verifica accesso, voto precedente o chiusura del sondaggio.')}
  toast('Voto registrato')
 },'Conferma voto')
 case 'finish':{
  if(directReport(m))return
  if(usesBallot(m))return review()
  const key=mid
  return open('Chiudi il voto?', '<p>La classifica sarà aggiornata con i voti ricevuti.</p>',()=>closeVote(key),'Pubblica risultati')
 }
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(button)run(...button.dataset.act.split(' ')).catch(fail)
})
window.onhashchange=()=>{dialog.close();scrollStart();page=routePage();render();openMatchLink()}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)checkRelease()
 if(!document.hidden&&!s.gate&&!dialog.open){
  if(page===4&&location.hash==='#duelli'){
   const arena=main.querySelector('[data-arena]')
   if(arena&&!arena.querySelector('button:disabled'))loadDuels(arena)
  }else if(page===1||page===4&&location.hash==='#pronostici')render()
  else showNews()
 }
})
window.addEventListener('pageshow',e=>{if(e.persisted)checkRelease()})
let startupFailed=false
window.addEventListener('online',()=>{
 if(startupFailed&&!dialog.open&&!local)return location.reload()
 checkRelease()
})
window.addEventListener('focus',checkRelease)
document.addEventListener('focusout',()=>{if(waitingUpdate)setTimeout(installWhenIdle,0)})
if(!updated)checkRelease()
connect(render,fail).then(start).then(()=>{readyForNews=true;showNews()}).catch(e=>{startupFailed=true;main.textContent='Connessione non riuscita. '+e.message})
