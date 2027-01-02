// Eseguire anche con WEBKIT=1. Il percorso simulato non contatta il progetto remoto.
import {teamCode} from '../polso-core.mjs'
import {chromium,webkit} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {extname} from 'node:path'
import assert from 'node:assert/strict'
const base='https://esempio.test/Undicesimo/'
const mime={'.webp':'image/webp','.mp3':'audio/mpeg','.html':'text/html','.svg':'image/svg+xml','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.ttf':'font/ttf','.png':'image/png','.webmanifest':'application/manifest+json'}
const players=Object.fromEntries(Array.from({length:10},(_,i)=>['x'+i,{name:'Ala '+i,number:i+1,role:'Da definire',base:50,look:i,face:{cut:7,beard:2,hat:2}}]))
players.x9.number=null
const ids=Object.keys(players)
const game={date:'2030-01-02',time:'20:30',place:'Centro sportivo Aurora · Campo coperto',size:10,a:ids.slice(0,5),b:ids.slice(5),official:true}
const old={...game,date:'2029-12-26',done:true,scoring:6,stats:null,score:null,outcome:1}
const state={gate:null,admin:false,uid:'user',me:'x0',club:2,clubs:[{id:1,name:'Luna'},{id:2,name:'Aurora'}],
 settings:{name:'Aurora',day:3,time:game.time,place:game.place},linked:['x0'],revision:4,
 data:{players,matches:{game,old},active:'game'},responses:{game:Object.fromEntries(ids.map(id=>[id,'yes']))}}
const browser=process.env.WEBKIT?await webkit.launch({executablePath:webkit.executablePath()}):await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:process.env.SOLO_GRAFICA?2:1})
 page.setDefaultTimeout(15000)
 if(!process.env.SOLO_VERSIONE&&!process.env.SOLO_CUORI)await page.addInitScript(()=>localStorage.setItem('undicesimo:novita:user:38.2','1'))
 const errors=[],writes=[],confirmations=[]
 let reads=0,checks=0
 const assets=new Set()
 if(process.env.SOLO_FLUIDITA){
  page.on('request',req=>assets.add(new URL(req.url()).pathname.split('/').pop()))
  await page.addInitScript(()=>{
   const interval=window.setInterval
   window.setInterval=(callback,ms,...rest)=>{
    if(ms===15000){window.poll=callback;return 0}
    return interval(callback,ms,...rest)
   }
  })
 }
 page.on('pageerror',err=>errors.push(err.message))
 await page.exposeFunction('clubRpc',({action,payload})=>{
  if(action==='read')reads++
  if(action==='read'&&payload._club===3)return {data:{gate:'blocked',data:{},admin:false,me:null}}
  if(action==='read'&&!payload._club)return {data:state}
  if(action==='read'&&payload._club===1)return {data:{...state,club:1,settings:{...state.settings,name:'Luna'}}}
  assert.equal(payload._club,2)
  if(action==='read')return {data:state}
  if(action==='save'&&process.env.SOLO_LEGGENDE){
   assert.equal(state.admin,true)
   assert.equal(payload.revision,state.revision)
   const {legends,...unchanged}=payload.data
   const {legends:previous,...current}=state.data
   assert.deepEqual(unchanged,current)
   state.data.legends=legends
   state.revision++
   return {data:true}
  }
  if(action==='save'&&state.data.active==='game'&&payload.data.active!=='game'){
   assert.equal(state.admin,true)
   const upcoming=payload.data.matches[payload.data.active]
   assert.equal(upcoming.date,'2030-01-09')
   assert.equal(upcoming.place,game.place)
   assert.deepEqual(upcoming.a,[])
   state.data={...payload.data,players}
   state.data.matches.game.awaitingVotes=true
   return {data:true}
  }
  if(action==='poll'&&payload.operation==='assegna'){
   assert.equal(state.admin,true)
   assert.equal(payload.mid,'game')
   assert.equal(decided,true)
   state.data.matches.game.poll.phase='applied'
   return {data:true}
  }
  writes.push({action,payload})
  if(action==='profile'){
   const {_club,...patch}=payload
   Object.assign(players.x0,patch)
  }
  return {data:true}
 })
 let privateDraft=null,pick=null
 await page.exposeFunction('draftRpc',({gid,gara,azione,proposta,versione})=>{
  assert.equal(gid,2)
  assert.ok(state.admin)
  if(azione){
   assert.equal(versione,state.revision)
   const match=state.data.matches[gara]
   privateDraft=proposta??{a:match.a,b:match.b,origin:match.origin}
   if(azione==='ritira')Object.assign(match,{a:[],b:[],official:false})
   state.revision++
  }
  return {data:privateDraft}
 })
 let duelStatus=null
 await page.exposeFunction('duelRpc',({azione,altro,tipo})=>{
  if(azione==='invita'){assert.equal(altro,'x1');assert.equal(tipo,'assist');duelStatus='invito'}
  if(azione==='accetta'){assert.equal(altro,'x0');duelStatus='accettato'}
  return {data:{open:true,player:state.me,present:ids,items:duelStatus?[{key:'game',peer:state.me==='x0'?'x1':'x0',sent:state.me==='x0',status:duelStatus,type:'assist'}]:[]}}
 })
 await page.exposeFunction('predictionRpc',({gid,gara,segno,formazione})=>{
  assert.equal(gid,2)
  assert.equal(gara,'game')
  if(segno){
   assert.deepEqual(formazione,{a:game.a,b:game.b,date:game.date,time:game.time})
   pick=segno
  }
  return {data:{phase:game.official?'open':'waiting',player:state.me,pick,remaining:3600,standings:[{giocatore:'x0',giocate:3,punti:2}]}}
 })
 await page.exposeFunction('lineup',({gid,mid,richiesta:r})=>{
  assert.equal(gid,2)
  assert.equal(mid,'game')
  if(r.action==='reply'&&process.env.SOLO_PRESENZE){
   assert.equal(r.pid,state.me)
   writes.push(r)
   const bench=r.value==='yes'&&Object.values(state.responses.game).filter(v=>v==='yes').length>=game.size
   if(bench)game.bench=[r.pid]
   else state.responses.game[r.pid]=r.value
   state.revision++
   return {data:bench?'bench':r.value}
  }
  assert.equal(r.action,'lineup')
  assert.equal(r.revision,state.revision)
  confirmations.push(r)
  Object.assign(state.data.matches.game,{a:r.a,b:r.b,origin:r.origin,bench:r.bench,official:true})
  state.responses.game=Object.fromEntries([...r.a,...r.b].map(id=>[id,'yes']))
  state.revision++
  return {data:true}
 })
 let inviteHash,expiration,anonymous=false
 const metadata={}
 let introWrites=0
 await page.exposeFunction('saveIntro',({data})=>{
  assert.deepEqual(data,{legends_intro_seen:true})
  introWrites++
  Object.assign(metadata,data)
  return {data:{user:{id:'user',user_metadata:metadata}}}
 })
 await page.exposeFunction('readIntro',()=>metadata)
 await page.exposeFunction('getSession',()=>({data:{session:anonymous?null:{user:{id:'user'}}}}))
 await page.exposeFunction('inviteRpc',({gid,azione,pid,digest,precedente})=>{
  assert.equal(gid,2)
  if(azione==='lista')return {data:{linked:['x0'],pending:expiration?{x1:expiration}:{}}}
  assert.equal(pid,'x1')
  assert.equal(precedente,expiration??null)
  if(azione==='revoca'){expiration=null;return {data:true}}
  assert.match(digest,/^[0-9a-f]{64}$/)
  inviteHash=digest
  expiration=new Date(Date.now()+604800000).toISOString()
  return {data:expiration}
 })
 await page.exposeFunction('redeem',async({username,token})=>{
  assert.equal(username,'Mare.2')
  assert.equal(Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex'),inviteHash)
  anonymous=false
  return {data:{code:'ok'}}
 })
 // Stato di prova separato dal percorso classico di registrazione.
 let manage=false
 let resetHash,resetCalls=0
 await page.exposeFunction('resetRpc',({gid,pid,azione,impronta_link,versione})=>{
  assert.equal(gid,2)
  assert.equal(pid,'x1')
  assert.equal(versione,4)
  if(azione==='revoca'){resetHash=null;return {data:true}}
  assert.equal(azione,'crea')
  assert.match(impronta_link,/^[0-9a-f]{64}$/)
  resetHash=impronta_link
  return {data:{username:'mare.2',until:'2040-01-02T03:04:00Z'}}
 })
 await page.exposeFunction('passwordReset',async({token,username,password})=>{
  assert.equal(username,'mare.2')
  assert.equal(password,'Rosa!10')
  assert.equal(Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex'),resetHash)
  resetCalls++
  resetHash=null
  return {data:{code:'ok'}}
 })
 await page.exposeFunction('signIn',()=>{anonymous=false;return {data:{user:{id:'user'}}}})
 await page.exposeFunction('exitSession',()=>{anonymous=true;return {error:null}})
 const recoveries=[]
 await page.exposeFunction('manageRpc',({gid,azione,pid,impronta_link,versione})=>{
  if(!manage)return {error:{code:'PGRST202'}}
  assert.equal(gid,2)
  if(azione==='lista')return {data:{active:ids.slice(0,7),linked:ids.slice(0,8),protected:['x0'],revision:4,
   pending:{x8:'2040-01-02T03:04:00Z'},exhausted:[]}}
  assert.equal(versione,4)
  assert.equal(pid,'x1')
  if(azione==='recupera')assert.match(impronta_link,/^[0-9a-f]{64}$/)
  else assert.equal(impronta_link,null)
  recoveries.push(azione)
  return {data:{until:'2040-01-02T03:04:00Z'}}
 })
 await page.route(/^https?:/,async route=>{
  const url=route.request().url()
  if(url.endsWith('/vendor/supabase-2.49.4/client.mjs'))return route.fulfill({
   headers:{'Access-Control-Allow-Origin':'*'},contentType:'text/javascript',body:`export const createClient=()=>({
    channel:()=>({on(_,opts,fn){window.command=p=>fn({payload:p});return this},subscribe(fn){fn('SUBSCRIBED')},async send({payload}){window.ack=payload}}),removeChannel(){},
    auth:{updateUser:args=>window.saveIntro(args),signOut:()=>window.exitSession(),getUser:async()=>({data:{user:{id:'user',user_metadata:await window.readIntro(),email:'master@undicesimo.invalid'}}}),getSession:()=>window.getSession(),signInWithPassword:()=>window.signIn(),onAuthStateChange:()=>{}},
    functions:{invoke:(name,options)=>name==='libreria-stadio'?window.pack(options.body):name==='voci-stadio'?window.mockVoice(options.body):name==='recupera-password'?window.passwordReset(options.body):name==='attiva-invito'?window.redeem(options.body):window.alerts(options.body)},
    rpc:(key,args)=>key==='duelli'?window.duelRpc(args):key==='cuori_leggende'?{abortSignal:()=>window.heartRpc(args)}:key==='bozza_squadre'?window.draftRpc(args):key==='pronostico'?window.predictionRpc(args):key==='recupero_master'?window.resetRpc(args):key==='fine_gara'?window.finalRpc(args):key==='gestione_rosa'?window.manageRpc(args):key==='inviti_master'?window.inviteRpc(args):key==='convocazione'?window.lineup(args):window.clubRpc(args)})`
  })
  if(url.startsWith(base)){
   const path=new URL(url).pathname.slice(new URL(base).pathname.length)||'index.html'
   if(mime[extname(path)])return route.fulfill({body:await readFile(new URL('../'+path,import.meta.url)),contentType:mime[extname(path)]})
  }
  return route.abort()
 })
 const act=async key=>{
  const button=page.locator('[data-act="'+key+'"]').first()
  const group=page.locator('details.account-block:not([open])').filter({has:page.locator('[data-act="'+key+'"]')})
  if(await group.count())await group.locator('summary').click()
  if(await button.evaluate(el=>!!el.closest('.extra-card[hidden]')))await page.locator('.more-card').click()
  await button.click()
 }
 const capture=async (key,width)=>{
  await page.evaluate(()=>document.fonts.ready)
  const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],.game-row,.actions button')].some(e=>e.clientWidth+1<e.scrollWidth))
  assert.equal(overflow,false,key+' '+width)
  if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+key+'-'+width+'.png'})
 }
 let referee=null,offlineAwards=false
 let phase='waiting',submitted=0,voted=false,closed=false,active=7,showPending=true,decided=false
 const path=base+'gruppo.html?gruppo=2'
 await page.exposeFunction('finalRpc',({gid,gara,operazione,payload})=>{
  if(operazione==='stato')checks++
  assert.equal(gid,process.env.SOLO_PACCHETTI?1:2)
  if(payload?.profile&&gara!=='game'){
   assert.equal(gara,state.data.active)
   assert.equal(operazione,'stato')
   return {data:{player:'x0'}}
  }
  assert.equal(gara,'game')
  if(process.env.SOLO_VOTO_ARBITRO){
   if(operazione==='arbitro'){
    assert.equal(state.admin,true)
    assert.equal(payload.referee,'ref')
    assert.equal(payload.previous,null)
    assert.equal(payload.revision,state.revision)
    referee=payload.referee
    state.revision++
    return {data:true}
   }
   if(operazione==='stato'){
    if(payload?.profile)return {data:{player:'ref'}}
    return {data:{phase,ended:true,player:referee,voted,opens:'2030-01-02T20:30:00Z',
     ...(state.admin?{submitted,active:referee&&submitted!==10?11:10,referee,refereeOptions:['ref'],refereeVoted:voted,
      pending:submitted===10?[]:[...ids.slice(4),...(referee&&!voted?['ref']:[])],inactive:submitted===10?['x9']:[]}:{})}}
   }
  }
  if(operazione==='stato'){
   if(payload?.profile&&process.env.SOLO_MASTER&&state.unlinked)return {data:{player:null}}
   const remaining=ids.slice(voted?submitted:submitted+1)
   if(!voted)remaining.unshift('x0')
   const missing=phase==='open'&&showPending?{pending:remaining.filter(id=>ids.indexOf(id)<active),inactive:remaining.filter(id=>ids.indexOf(id)>=active)}:{}
   return {data:{phase,ended:phase==='open',player:state.admin?'x0':state.me,voted,opens:'2030-01-02T20:30:00Z',...(state.admin?{submitted,active,stable:3,ties:2,...missing}:{})}}
  }
  if(operazione==='vota'){
   assert.equal(payload.player,undefined)
   assert.equal(payload.choices['mvp-a'],'x1')
   assert.equal(voted,false)
   voted=true;submitted++
   return {data:true}
  }
  if(operazione==='dubbi'){
   if(offlineAwards)return {error:{message:'Connessione interrotta'}}
   assert.equal(payload.totals,true)
   return {data:{leaders:decided?{}:{'keeper-a':['x0','x2','x4'],'keeper-b':['x5'],'attack-b':['x6','x7']},
    totals:decided?{}:{'keeper-a':{votes:2,valid:7},'keeper-b':{votes:4,valid:9},'attack-b':{votes:4,valid:9}}}}
  }
  if(operazione==='decidi'){
   assert.deepEqual(payload.decisions,{'keeper-a':'','keeper-b':'x5','attack-b':':pair'})
   assert.deepEqual(payload.featured,{})
   assert.equal(state.admin,true)
   Object.assign(state.data.matches.game.poll.awards,{'keeper-b':'x5','attack-b':['x6','x7']})
   decided=true
   return {data:true}
  }
  assert.equal(operazione,'chiudi')
  assert.equal(payload.submitted,submitted)
  assert.equal(payload.report.outcome,1)
  assert.equal(state.admin,true)
  closed=true
  state.data.matches.game={...game,...payload.report,pointsRule:'shared-31',awardRule:'majority-sum',surveyEnabled:true,poll:{phase:'closed',awards:{'mvp-a':'x1'}}}
  return {data:true}
 })
 let liked=false,failHeart=false
 await page.exposeFunction('heartRpc',({gid,carta,attivo})=>{
  assert.equal(gid,2)
  if(failHeart)return {error:{message:'Offline'}}
  if(attivo!==null){
   assert.equal(carta,'demo')
   liked=attivo
  }
  return {data:{enabled:true,cards:Object.fromEntries(Object.keys(state.data.legends??{}).map(id=>[id,{total:liked?3:2,mine:liked}]))}}
 })
 if(process.env.SOLO_FLUIDITA){
  for(let i=10;i<24;i++)players['x'+i]={...players.x1,number:i+1,name:'Ala '+i}
  for(let i=0;i<80;i++){
   const date=new Date(Date.UTC(2028,0,1+i*7)).toISOString().slice(0,10)
   const roster=Array.from({length:10},(_,k)=>'x'+((i+k)%24))
   state.data.matches['old'+i]={...old,date,a:roster.slice(0,5),b:roster.slice(5)}
  }
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await page.locator('.hero').waitFor()
  await page.evaluate(()=>document.fonts.ready)
  console.log('Caricamento',assets.size,[...assets].filter(a=>/stadio|telecron|repertorio|pacchetti|voci|dm[.]/.test(a)))
  const report=await page.evaluate(()=>{
   const samples={}
   for(let i=0;i<12;i++){
    for(const action of ['page 1','market','page 3','page 2','page 0']){
     const button=document.querySelector('[data-act="'+action+'"]')
     const t=performance.now()
     button.click()
     void document.body.offsetHeight
     if(i>=2)(samples[action]??=[]).push(performance.now()-t)
    }
   }
   return Object.fromEntries(Object.entries(samples).map(([k,a])=>[k,Math.round(a.sort((x,y)=>x-y)[5]*10)/10]))
  })
  console.log('Mediane ms',report)
  const tick=()=>page.evaluate(async()=>{
   await window.poll()
   await new Promise(resolve=>setTimeout(resolve,80))
  })
  await tick()
  await tick()
  await tick()
  console.log('Letture gruppo e stato gara',reads,checks)
  await page.evaluate(()=>{
   document.dispatchEvent(new Event('visibilitychange'))
   window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
  })
  await page.waitForTimeout(300)
  console.log('Rientro',reads,checks)
  assert.equal(assets.has('stadio.mjs'),false)
  assert.equal(reads,5)
  assert.equal(checks,2)
  phase='open'
  state.revision++
  voted=true
  await tick()
  await tick()
  assert.equal(checks,4,'Le votazioni aperte devono aggiornarsi a ogni lettura')
  await act('page 1')
  await capture('album',390)
  await act('market')
  await capture('mercato',390)
  await act('page 2')
  await capture('gare',390)
  assert.deepEqual(errors,[])
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_DUELLI){
  state.data.matches.old={...old,date:'2025-12-10',score:[7,1],stats:{x0:[5,4]},surveyEnabled:false,resultsAt:'2025-12-10T22:00:00Z'}
  await page.addInitScript(()=>localStorage.setItem('undicesimo:esito:'+JSON.stringify([2,'user','x0']),JSON.stringify(['old','2025-12-10T22:00:00Z'])))
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844})
   await page.goto(path)
   await page.locator('.home-pick [data-sign]').first().waitFor()
   await capture('home',width)
   await act('page 2')
   await capture('partite',width)
   await act('page 1')
   await act('profile x0')
   await page.waitForTimeout(600)
   await capture('profilo',width)
   await page.locator('.more-card').click()
   await page.locator('.extra-card [data-act="customize x0"]').waitFor()
   await act('close')
   await act('page 4')
   await act('duels')
   await page.locator('[name=metric]').selectOption('assist')
   await capture('invito',width)
  }
  await page.locator('[data-send]').click()
  await page.locator('[data-reply=ritira]').waitFor()
  state.me='x1'
  await page.evaluate(()=>localStorage.setItem('undicesimo:esito:'+JSON.stringify([2,'user','x1']),JSON.stringify(['old','2025-12-10T22:00:00Z'])))
  await page.goto(path+'&second=1#duelli')
  await page.locator('[data-reply=accetta]').click()
  await page.getByText(/In attesa del referto/).waitFor()
  state.responses.game.x1='no'
  await page.goto(path+'&second=2')
  await page.locator('.home-pick [data-sign=X]').click()
  await page.locator('.home-pick [data-submit-pick]').click()
  await page.locator('.home-pick').waitFor({state:'detached'})
  assert.equal(pick,'X')
  await page.reload()
  await page.locator('nav').waitFor()
  assert.equal(await page.locator('.home-pick:visible').count(),0)
  assert.deepEqual(errors,[])
  console.log('OK invito, accettazione, pronostico assente e scheda compatta')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_SFIDE){
  state.data.matches.old={...old,date:'2025-12-10',score:[7,1],stats:{x0:[5,4]},surveyEnabled:false,resultsAt:'2025-12-10T22:00:00Z'}
  await page.addInitScript(()=>localStorage.setItem('undicesimo:esito:'+JSON.stringify([2,'user','x0']),JSON.stringify(['old','2025-12-10T22:00:00Z'])))
  for(const width of [320,390,920]){
   await page.setViewportSize({width,height:844})
   await page.goto(path)
   await act('page 4')
   assert.equal(await page.locator('.quest').count(),7)
   await capture('sfide',width)
   await act('duels')
   await page.locator('[data-send]').waitFor()
   await capture('duelli',width)
   await page.reload()
   await page.locator('.past-duels>summary').click()
   await page.locator('.duel-log button').first().click()
   await page.locator('main [data-act="page 2"]').waitFor()
  }
  await act('page 2')
  await act('growth')
  await page.locator('.progression').waitFor()
  await act('close')
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.setViewportSize({width:320,height:780})
  await page.goto(path+'&staff=1')
  await act('view squadre')
  await act('match-ref')
  await page.locator('[data-act=ref-local]').waitFor()
  await act('close')
  await act('watch')
  await page.locator('dialog [data-act=stadio]').waitFor()
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK traguardi, duelli e ritorno al referto')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_CARRIERA){
  state.data.matches.first={...old,date:'2025-11-12',score:[3,1],stats:{x0:[3,1]},surveyEnabled:false,resultsAt:'2025-11-12T22:00:00Z'}
  state.data.matches.old={...old,date:'2025-12-10',score:[7,1],stats:{x0:[5,4]},surveyEnabled:false,resultsAt:'2025-12-10T22:00:00Z'}
  await page.addInitScript(()=>localStorage.setItem('undicesimo:esito:'+JSON.stringify([2,'user','x0']),JSON.stringify(['old','2025-12-10T22:00:00Z'])))
  await page.setViewportSize({width:390,height:844})
  await page.goto(path+'#giocatori')
  await act('profile x0')
  await act('journey x0')
  await page.locator('[data-credit] b',{hasText:'40 CR'}).waitFor()
  await page.locator('.finishes button').nth(1).click()
  await page.locator('[data-awards] summary').click()
  await capture('carriera',390)
  assert.equal(await page.locator('.quest.earned').count(),2)
  await page.locator('[data-awards] summary').click()
  await page.locator('.wrapped select').selectOption('2025-12')
  assert.match(await page.locator('[data-recap]').innerText(),/5\s*Gol/)
  await page.locator('.wrapped button').click()
  await page.locator('.summary-dialog img:not([hidden])').waitFor()
  assert.deepEqual(await page.locator('.summary-dialog img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]}),[1080,1920])
  await page.waitForTimeout(500)
  await capture('wrapped',390)
  await page.locator('.summary-dialog .line button').click()
  await page.setViewportSize({width:320,height:680})
  await page.locator('.edition',{hasText:'Record Breaker'}).click()
  await page.locator('.summary-dialog img:not([hidden])').waitFor()
  assert.deepEqual(await page.locator('.summary-dialog img').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]}),[1080,1920])
  await page.waitForTimeout(500)
  await capture('record',320)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('Carriera, crediti e storie OK')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_AVATAR){
  await page.setViewportSize({width:390,height:844})
  await page.goto(path+'#giocatori')
  await act('profile x0')
  await act('customize x0')
  const panel=n=>page.locator('.studio-nav [data-panel="'+n+'"]').click()
  const pick=(key,n)=>page.locator('[data-field="'+key+'"][data-index="'+n+'"]').click()
  const browse=key=>page.locator('details:has([data-fit="'+key+'"]) summary').click()
  await page.locator('.hair-catalog summary').click()
  await page.locator('[data-length="Lunghi"]').first().click()
  await pick('cut',59)
  await capture('tagli',390)
  await browse('beard')
  await pick('beard',24)
  await panel(3)
  await page.locator('details:has([data-expressions]) summary').click()
  await page.locator('[data-expression="8"]').click()
  await capture('espressioni',390)
  for(const [key,n] of [['eyes',20],['brow',15],['mood',23]]){
   await browse(key)
   await pick(key,n)
  }
  await panel(2)
  await page.locator('[data-field="ring"]').click()
  await page.locator('[data-field="eleven"]').click()
  await panel(1)
  await pick('hat',19)
  await pick('neck',9)
  await pick('glasses',15)
  await page.setViewportSize({width:320,height:680})
  await capture('accessori',320)
  await page.getByText('Salva avatar',{exact:true}).click()
  await page.locator('.studio-scroll').waitFor({state:'hidden'})
  for(const [key,n] of Object.entries({cut:59,beard:24,brow:15,mood:23,eyes:20,ring:1,eleven:1,hat:19,neck:9,glasses:15}))assert.equal(players.x0.face[key],n,key)
  await page.reload()
  await act('profile x0')
  await act('story x0')
  await page.locator('.summary-dialog img:not([hidden])').waitFor()
  await capture('storia',320)
  assert.deepEqual(errors,[])
  console.log('Nuovi tratti, espressioni, salvataggio e storia OK')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_CUORI){
  state.data.legends={demo:{name:'Milo Gialli',nickname:'Fulmine',speed:110,attack:105,skill1:'Lampo a sinistra',skill2:'Palla incollata',memory:'Sulla fascia lo fermava solo la bandierina. A volte.',motif:'gazelle',face:{shape:3,cut:6,hair:0,beard:0,skin:3,brow:2,eyes:0,iris:0,nose:2,mood:0,shirt:10,pattern:8}}}
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  const heart=page.locator('.release-notes .legacy-spot .legacy-heart:enabled')
  await heart.filter({hasText:'2'}).waitFor()
  await capture('home',390)
  await heart.click()
  await heart.filter({hasText:'3'}).waitFor()
  assert.equal(introWrites,1)
  // Secondo browser senza preferenze locali e con sessione precedente.
  await page.evaluate(()=>localStorage.clear())
  await page.reload()
  await page.locator('.release-notes').waitFor()
  assert.equal(await page.locator('.legacy-spot').count(),0)
  assert.equal(introWrites,1)
  await act('close')
  // Chi ha visto la carta prima dell'aggiornamento mantiene la preferenza.
  delete metadata.legends_intro_seen
  await page.evaluate(()=>localStorage.setItem('undicesimo:leggende:'+JSON.stringify(['user',2]),'1'))
  await page.reload()
  for(let i=0;i<150&&introWrites<2;i++)await page.waitForTimeout(100)
  assert.equal(introWrites,2)
  await page.locator('nav').waitFor()
  assert.equal(await page.locator('.legacy-spot').count(),0)
  await act('account')
  await act('release-notes')
  assert.equal(await page.locator('.legacy-spot').count(),0)
  await act('close')
  await act('page 1')
  await act('legends')
  await act('legend demo')
  await page.locator('.legacy-detail [aria-pressed=true]').waitFor()
  await page.waitForTimeout(360)
  await capture('dettaglio',390)
  const story=async(key,label)=>{
   await act(key)
   const image=page.locator('.summary-dialog img:not([hidden])')
   await image.waitFor()
   assert.deepEqual(await image.evaluate(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight]}),[1080,1920])
   assert.equal(await page.locator('.summary-dialog a').getAttribute('download'),'Undicesimo-figurina.png')
   await capture(label,390)
   if(key==='story x1'){
    assert.equal(await page.evaluate(()=>window.sent),undefined)
    await page.locator('.summary-dialog .primary').click()
    assert.equal(await page.evaluate(()=>window.sent),'Undicesimo-figurina.png')
   }
   await page.locator('.summary-dialog .line button').click()
   await page.locator('.summary-dialog').waitFor({state:'detached'})
  }
  await story('story-legend demo','storia')
  const detail=page.locator('.legacy-detail .legacy-heart:enabled')
  failHeart=true
  await detail.click()
  await detail.filter({hasText:'Riprova'}).waitFor()
  failHeart=false
  await detail.click()
  await detail.filter({hasText:'3'}).waitFor()
  await detail.click()
  await detail.filter({hasText:'2'}).waitFor()
  await act('close')
  await act('page 1')
  await act('profile x1')
  await page.evaluate(()=>{
   Object.defineProperty(navigator,'canShare',{value:({files})=>files.length===1&&files[0].type==='image/png'})
   Object.defineProperty(navigator,'share',{value:async({files})=>{window.sent=files[0].name}})
  })
  await story('story x1','giocatore')
  await act('close')
  delete state.data.legends.demo.face
  await page.goto(path+'#leggende')
  await page.reload()
  await act('legend demo')
  await story('story-legend demo','maglia')
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('Cuori e storie verificati.')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_LEGGENDE){
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.setViewportSize({width:390,height:844})
  await page.goto(path+'#giocatori')
  await act('legends')
  await act('legend-edit')
  const fill=async fields=>{for(const [key,value] of Object.entries(fields))await page.fill('dialog [name="'+key+'"]',value)}
  await fill({name:'Sergio Olivieri',nickname:'Ser Oli',speed:'110',attack:'105',skill1:'Lampo a sinistra',skill2:'Palla incollata',memory:'Lo aspettava al varco anche la bandierina.'})
  await page.getByText('Salva leggenda',{exact:true}).click()
  await page.locator('.legacy-detail').waitFor()
  await page.waitForTimeout(360)
  await capture('leggenda',390)
  const id=Object.keys(state.data.legends)[0]
  assert.equal(await page.locator('.legacy-detail .legacy-shirt text').textContent(),'SO')
  await act('close')
  await capture('singola',390)
  await act('legend '+id)
  await act('legend-avatar '+id)
  await page.locator('dialog [data-random]').click()
  await page.getByText('Salva avatar',{exact:true}).click()
  await page.locator('.legacy-detail .portrait').waitFor()
  await page.waitForTimeout(360)
  await capture('avatar',390)
  await act('legend-edit '+id)
  await page.fill('dialog [name="nickname"]','Sergio')
  await page.getByText('Salva leggenda',{exact:true}).click()
  await page.locator('.legacy-detail .portrait').waitFor()
  await act('close')
  await act('legend-edit')
  await fill({name:'Toni Marrone',nickname:'Il Muro',skill1:'Stop di petto',skill2:'Uscita a valanga'})
  await page.getByText('Salva leggenda',{exact:true}).click()
  await page.locator('.legacy-detail').waitFor()
  await act('close')
  for(const width of [320,390,1080]){
   await page.setViewportSize({width,height:844})
   await capture('album',width)
  }
  const other=Object.keys(state.data.legends).find(key=>key!==id)
  await act('legend '+other)
  await act('legend-edit '+other)
  await act('legend-remove '+other)
  await page.getByText('Conferma rimozione',{exact:true}).click()
  await page.locator('dialog').waitFor({state:'hidden'})
  Object.assign(state,{admin:false,me:'x0'})
  await page.reload()
  await page.locator('.legacy-entry').waitFor()
  assert.equal(await page.locator('.legacy-entry').count(),1)
  await act('legend '+id)
  assert.equal(await page.locator('.legacy-detail .portrait').count(),1)
  assert.equal(await page.locator('[data-act^="legend-edit"],[data-act^="legend-avatar"]').count(),0)
  await act('close')
  await act('page 1')
  assert.equal(await page.locator('.roster .sticker').count(),10)
  await act('market')
  assert.equal(await page.locator('.quote-row').count(),10)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK album, avatar, modifica, rimozione, accesso e mercato separato')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_PRONOSTICI){
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await act('page 4')
  await act('predictions')
  await page.locator('[data-sign="X"]').click()
  assert.equal(pick,null)
  await page.locator('[data-submit-pick]').click()
  await page.getByText('Pronostico salvato · X · Pareggio').waitFor()
  await capture('pronostici',390)
  await page.locator('.ticket summary').click()
  assert.equal(await page.locator('.matchup li').count(),10)
  assert.match(await page.locator('.pick-row small').innerText(),/67%/)
  await capture('pronostici-squadre',390)
  await page.reload()
  await page.locator('[data-sign="X"][aria-pressed=true]').waitFor()
  await page.locator('[data-sign="2"]').click()
  await page.locator('[data-submit-pick]').click()
  await page.getByText('Pronostico salvato · 2 · Neri').waitFor()
  game.official=false
  await page.reload()
  await page.locator('[data-sign="1"]:disabled').waitFor()
  assert.equal(await page.locator('[data-submit-pick]').count(),0)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK pronostico, modifica, ricarica e sospensione')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_FANTASY){
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844})
   await page.goto(path+'#mercato')
   await act('quote x0')
   await act('buy x0')
   await page.getByRole('button',{name:'Conferma acquisto'}).click()
   await page.locator('.wallet').waitFor()
   assert.match(await page.locator('.wallet').innerText(),/8.771.000/)
   await page.waitForTimeout(360)
   await page.waitForTimeout(550)
   assert.equal(await page.locator('.fantasy-field span').count(),5)
   assert.equal(await page.locator('.fantasy-field i').count(),4)
   await capture('rosa',width)
   await page.reload()
   await act('fantasy')
   await act('owned x0')
   await act('sell x0')
   await page.getByRole('button',{name:'Conferma vendita'}).click()
   await page.locator('.wallet').waitFor()
   assert.match(await page.locator('.wallet').innerText(),/10.000.000/)
   await act('close')
   await act('performance')
   await page.selectOption('[name=order]','value')
   await capture('valori',width)
   assert.match(await page.locator('.standings .person').first().innerText(),/#1 ·/)
   assert.match(await page.locator('.club-leading').innerText(),/1.229.000/)
   await act('page 1')
   await act('profile x1')
   await page.waitForTimeout(360)
   await page.locator('.slides').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await capture('scheda',width)
   await page.locator('[data-section="0"] [data-act^="pairs"]').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await capture('carriera',width)
   await act('close')
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK fantasy, acquisto, vendita, persistenza, classifica e scheda')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_MERCATO){
  ids.forEach((id,i)=>Object.assign(players[id],{name:['Milo','Nico','Teo','Bruno','Eli','Ricky','Dani','Leo','Jack','Vale'][i],role:['Difensore','Centrocampista','Attaccante'][i%3],face:{cut:3*i,beard:i%3,hair:i%4}}))
  const games=Object.fromEntries([1,1,-1,1,-1,1].map((outcome,i)=>['g'+i,{...old,date:'2029-12-'+(10+i),outcome}]))
  state.data.matches={...games,game}
  for(const width of [390,320,430,1080]){
   await page.setViewportSize({width,height:844})
   await page.goto(path)
   await page.locator('.hero').waitFor()
   if(width<900)await act('view squadre')
   const pitch=page.locator('.field')
   const checkPitch=async count=>{
    assert.equal(await pitch.locator('.pitch-card').count(),count)
    const clean=await pitch.evaluate(node=>{
     const box=node.getBoundingClientRect()
     const cards=[...node.querySelectorAll('.pitch-card')].map(e=>e.getBoundingClientRect())
     return cards.every((c,i)=>c.left>=box.left&&c.top>=box.top&&c.right<=box.right&&c.bottom<=box.bottom&&
      !cards.some((d,j)=>i!==j&&d.left<c.right&&d.right>c.left&&d.top<c.bottom&&d.bottom>c.top))
    })
    assert.ok(clean,'Figurine sovrapposte o fuori dal campo a '+width)
   }
   await checkPitch(10)
   await pitch.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await capture('formazione',width)
   const formation=()=>pitch.locator('.player').evaluateAll(bs=>bs.map(b=>[b.dataset.act,b.dataset.kit]))
   const before=await formation()
   await act('pitch-mode shirts')
   assert.equal(await pitch.locator('.pitch-card').count(),0)
   assert.deepEqual(await formation(),before)
   await page.reload()
   await page.locator('[data-act="pitch-mode shirts"][aria-pressed=true]').waitFor()
   await act('pitch-mode cards')
   assert.deepEqual(await formation(),before)
   await pitch.locator('.player').first().click()
   await page.locator('.featured .foil').waitFor()
   await act('close')
   await act('page 1')
   assert.equal(await page.locator('.roster .card-value').count(),10)
   assert.equal(await page.locator('[data-act^="album "]').count(),0)
   await capture('figurine',width)
   await act('market')
   await page.locator('main .quote-row').first().waitFor()
   await page.waitForTimeout(300)
   await capture('mercato',width)
   assert.equal(await page.locator('.quote-row').count(),10)
   await page.locator('[data-sort=drop]').click()
   assert.equal(await page.locator('.quote-row').count(),5)
   await page.locator('[data-sort=rise]').click()
   assert.equal(await page.locator('.quote-row').count(),5)
   await act('quote x0')
   await page.locator('.market-chart').waitFor()
   assert.equal(await page.locator('.price-event').count(),6)
   assert.match(await page.locator('dialog .market').innerText(),/17,1%/)
   assert.equal(await page.locator('.market-value').innerText(),'1.495.000 €')
   await page.waitForTimeout(300)
   await capture('valore',width)
   await act('close')
   assert.equal(await page.locator('[data-sort=rise]').getAttribute('aria-pressed'),'true')
   await page.selectOption('[name=marketRole]','Difensore')
   await page.locator('[data-sort=value]').click()
   assert.equal(await page.locator('.quote-row').count(),4)
   await act('compare-market')
   await page.locator('.comparison').waitFor()
   await page.waitForTimeout(360)
   await capture('confronto-mercato',width)
   assert.notEqual(await page.inputValue('[name=left]'),await page.inputValue('[name=right]'))
   await act('close')
   await act('page 0')
  }
  await page.setViewportSize({width:320,height:680})
  for(const size of [4,6,8,12,14,16]){
   const lineup=Array.from({length:size},(_,i)=>'x'+i)
   for(const id of lineup)players[id]??={...players.x1,name:'Ala '+id}
   state.data.matches.game={...game,size,a:lineup.slice(0,size/2),b:lineup.slice(size/2)}
   state.responses.game=Object.fromEntries(lineup.map(id=>[id,'yes']))
   await page.goto(path)
   await act('view squadre')
   assert.equal(await page.locator('.pitch-card').count(),size)
   assert.ok(await page.locator('.field').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK album unico, campo da 4 a 16, maglie persistenti, quotazioni e variazioni')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_CAMPO){
  await page.goto(base+'?gruppo=2')
  const link=page.locator('.meta a[href*="google.com/maps"]').first()
  await link.waitFor()
  const href=await link.getAttribute('href')
  assert.equal(new URL(href).searchParams.get('query'),game.place)
  await act('share')
  assert.ok((await page.locator('.share-text').innerText()).includes(href))
  assert.deepEqual(errors,[])
  console.log('OK campo e condivisione')
  await browser.close()
  process.exit(0)
 }
 async function checkRegistration(){
  for(const width of [320,390,430]){
   await page.setViewportSize({width,height:810})
   Object.assign(state,{admin:true,me:null})
   await page.goto(base+'?gruppo=2')
   await act('account')
   await act('invites')
   await page.locator('[data-choice="0"]').waitFor()
   assert.equal(await page.locator('[data-choice]').count(),9)
   await capture('inviti',width)
   await page.locator('[data-choice]').filter({hasText:'Ala 1'}).click()
   if(expiration){
    page.once('dialog',d=>d.accept())
    await act('revoke-invite')
    await page.locator('[data-choice]').filter({hasText:'Ala 1'}).click()
   }
   await act('make-invite')
   const text=await page.locator('dialog textarea').inputValue()
   assert.match(text,/primo accesso/i)
   await capture('invia',width)
   const link=text.match(/https:\/\/esempio\.test\/Undicesimo\/gruppo\.html\?gruppo=2#invito\/[0-9a-f]{64}/)[0]
   anonymous=true
   Object.assign(state,{admin:false,me:'x1'})
   await page.goto(link)
   await page.getByRole('heading',{name:'Crea il tuo account'}).waitFor()
   assert.deepEqual(await page.locator('.signin button,.signin a').allTextContents(),['Crea account e continua'])
   await page.locator('.signin [name=username]').fill('Mare.2')
   await capture('registra',width)
   await page.fill('[name=password]','Prova1!')
   await page.fill('[name=confirm]','Prova1!')
   await page.click('.signin .primary')
   await page.locator('dialog[open] [name=number]').waitFor()
   assert.equal(new URL(page.url()).hash,'')
   await act('close')
   await act('account')
   assert.equal(await page.locator('[data-act=invites]').count(),0)
  }
 }
 if(process.env.SOLO_GUIDA){
  await page.addInitScript(()=>{
   const mode=new URL(location.href).searchParams.get('test')
   Object.defineProperty(navigator,'userAgent',{value:mode==='android'?'Android':'iPhone'})
   Object.defineProperty(navigator,'standalone',{value:mode==='app'})
   Object.defineProperty(window,'Notification',{value:{permission:'default',requestPermission(){throw Error('Richiesta automatica')}}})
  })
  await page.addInitScript(()=>{
   if(new URL(location.href).searchParams.get('test')==='ios'&&!sessionStorage.firstRun){
    localStorage.removeItem('undicesimo:novita:user:38.2')
    sessionStorage.firstRun='1'
   }
  })
  for(const mode of ['ios','android','app']){
   await page.setViewportSize({width:320,height:680})
   await page.goto(path+'&test='+mode)
   if(mode==='ios')await page.locator('.release-notes [data-act=close]').click()
   const guide=page.locator('[data-guida]')
   await guide.waitFor()
   await page.waitForTimeout(360)
   await capture('guida-'+mode,320)
   assert.match(await guide.innerText(),mode==='ios'?/Condividi/:mode==='android'?/Chrome/:/già usando/)
   assert.equal(await guide.locator('[data-act=devices]').count(),mode==='ios'?0:1)
   assert.ok(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   if(mode==='android'){
    await page.evaluate(()=>{
     const e=new Event('beforeinstallprompt')
     e.prompt=()=>window.installTest=true
     dispatchEvent(e)
    })
    await guide.locator('[data-install]').click()
    assert.ok(await page.evaluate(()=>window.installTest))
   }
   await guide.locator('[data-act=close]').click()
   await page.reload()
   await page.locator('.hero').waitFor()
   await act('account')
   await act('guida')
   await guide.waitFor()
   await act('close')
   if(mode==='ios')await page.evaluate(()=>localStorage.removeItem('undicesimo:guida:user:web'))
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK guida iOS, Android e Home, ritorno da Account')
  await browser.close()
  process.exit(0)
 }
 if(process.env.SOLO_PRIMO_ACCESSO){
  Object.assign(state,{me:null,admin:true})
  await checkRegistration()
  assert.equal(resetCalls,0)
  assert.deepEqual(errors,[])
  console.log('OK invito, creazione account e accesso alla figurina a 320/390/430 px')
 }else if(process.env.SOLO_TRASFERIMENTO){
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'standalone',{value:true})
   Object.defineProperty(navigator,'canShare',{value:()=>true})
   Object.defineProperty(navigator,'share',{value:async({files})=>{window.shared=await files[0].text()}})
  })
  await page.setViewportSize({width:375,height:812})
  await page.goto(path)
  await act('account')
  await act('transfer-voices')
  const exportBtn=page.locator('[data-export]')
  await page.waitForFunction(()=>!!document.querySelector('[data-export]')?.onclick)
  await exportBtn.click()
  await page.getByText(/0.28 frasi salvate/).waitFor()
  await page.evaluate(async()=>{
   window.ids=['goal','assist','keepers','equalizer','lead','comeback','brace','hat','last','end',
    ...Array.from({length:9},(_,i)=>['goal'+(i+1),'assist'+(i+1)]).flat()]
   const bytes=await (await fetch('fischio.mp3')).arrayBuffer()
   const req=indexedDB.open('undicesimo-stadio',1)
   await new Promise(resolve=>req.onsuccess=resolve)
   window.archive=req.result
   const tx=archive.transaction('mp3','readwrite')
   for(const id of ids)tx.objectStore('mp3').put(bytes,'v1/2/'+id+'.mp3')
   tx.objectStore('mp3').put('estraneo','v1/2/turn0.mp3')
   await new Promise(resolve=>tx.oncomplete=resolve)
  })
  await exportBtn.click()
  await page.getByText(/28.28 pronte/).waitFor()
  await capture('trasferimento',375)
  await exportBtn.click()
  await page.waitForFunction(()=>!!window.shared)
  const json=await page.evaluate(()=>window.shared)
  const data=JSON.parse(json)
  assert.equal(data.clips.length,28)
  assert.doesNotMatch(json,/estraneo|turn0|v1\/2\//)
  await page.evaluate(async()=>{
   const tx=archive.transaction('mp3','readwrite')
   tx.objectStore('mp3').clear()
   tx.objectStore('mp3').put(new Uint8Array([5,6]).buffer,'v1/2/goal.mp3')
   await new Promise(resolve=>tx.oncomplete=resolve)
  })
  const load=buffer=>page.locator('[data-voices] input').setInputFiles({name:'prova.json',mimeType:'application/json',buffer:Buffer.from(buffer)})
  data.clips[27].hash='errata'
  await load(JSON.stringify(data))
  await page.getByText(/Archivio non valido/).waitFor()
  const count=()=>page.evaluate(()=>new Promise(resolve=>{
   const req=archive.transaction('mp3').objectStore('mp3').count()
   req.onsuccess=()=>resolve(req.result)
  }))
  assert.equal(await count(),1)
  await load(json)
  await page.getByText(/27 aggiunte/).waitFor()
  assert.equal(await count(),28)
  assert.equal(await page.evaluate(()=>new Promise(resolve=>{
   const req=archive.transaction('mp3').objectStore('mp3').get('v1/2/goal.mp3')
   req.onsuccess=()=>resolve(req.result.byteLength)
  })),2)
  // Un pacchetto completo conserva le nuove voci anche su un altro dispositivo.
  const full=await page.evaluate(async()=>{
   const bytes=await (await fetch('fischio.mp3')).arrayBuffer()
   const tx=archive.transaction('mp3','readwrite')
   for(const event of ['goal','assist'])for(let i=10;i<20;i++)tx.objectStore('mp3').put(bytes,'v1/2/'+event+i+'.mp3')
   tx.objectStore('mp3').put(bytes,'v1/2/goal.mp3')
   await new Promise(resolve=>tx.oncomplete=resolve)
   const {exportVoices}=await import('./telecronaca.mjs?v=37.6')
   const result=await exportVoices(2)
   return result.file.text()
  })
  const extended=JSON.parse(full)
  assert.equal(extended.clips.length,48)
  await page.evaluate(()=>new Promise(resolve=>{
   const tx=archive.transaction('mp3','readwrite')
   tx.objectStore('mp3').clear()
   tx.oncomplete=resolve
  }))
  extended.clips[47].id='turn0'
  await load(JSON.stringify(extended))
  await page.getByText(/Archivio non valido/).waitFor()
  assert.equal(await count(),0)
  await load(full)
  await page.getByText(/48 aggiunte/).waitFor()
  assert.equal(await count(),48)
  await load(json)
  await page.getByText(/0 aggiunte/).waitFor()
  assert.equal(await count(),48)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK telecronaca locale · 28 e 48 file fittizi')
 }else if(process.env.SOLO_CRONACA){
  Object.assign(state,{admin:true,me:null})
  const tag=teamCode('game',game)
  const key='undicesimo:cronaca:'+JSON.stringify([state.uid,2,'game',tag])
  const marker='undicesimo:confermato:'+key
  const log=JSON.stringify({tag,events:[0,3],times:[30,30],rev:1})
  await page.addInitScript(({key,log})=>localStorage.setItem(key,log),{key,log})
  const leggi=()=>page.evaluate(key=>localStorage.getItem(key),marker)
  await page.goto(path)
  await page.locator('.hero').waitFor()
  assert.equal(await leggi(),null)
  const stats=Object.fromEntries(ids.map((id,i)=>[id,[Number(i===0),0,0,0]]))
  Object.assign(game,{done:true,scoring:6,outcome:1,stats,score:[1,0]})
  await page.reload()
  await page.locator('.hero').waitFor()
  assert.equal(await leggi(),null)
  stats.x1[1]=1
  await page.reload()
  await page.locator('.hero').waitFor()
  assert.equal(await leggi(),log)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK conferma della cronaca solo a gara chiusa con gol e assist coincidenti')
 }else if(process.env.SOLO_PWA){
  // La viewport CSS può essere più corta della finestra anche con innerHeight pieno.
  await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
  const css=await readFile('style.css','utf8')
  await page.route(/style\.css/,route=>route.fulfill({contentType:'text/css',
   body:css.replaceAll(/100[dsl]vh/g,'calc(100vh - var(--top))')+
    ':root{--top:59px}@media (min-width:400px){:root{--top:62px}}@media(orientation:landscape){:root{--top:0px}} body{padding-top:var(--top)}body:not(.access){--inset-fondo:34px}'}))
  for(const admin of [true,false]){
   Object.assign(state,{admin,me:admin?null:'x0'})
   await page.setViewportSize({width:393,height:852})
   await page.goto(admin?path:base+'?gruppo=2')
   await page.locator('.hero').waitFor()
   for(const [width,height] of [[393,852],[402,874],[852,393],[393,852]]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    const [bottom,gap,padding,hit]=await page.evaluate(()=>{
     const bar=document.querySelector('nav').getBoundingClientRect()
     const last=document.querySelector('nav button:last-child')
     const rect=last.getBoundingClientRect()
     return [bar.bottom,bar.top-document.querySelector('main').getBoundingClientRect().bottom,
      bar.bottom-rect.bottom,last.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))]
    })
    assert.deepEqual([bottom,gap,padding,hit],[height,0,34,true])
    if(width===402){
     await capture(admin?'pwa-master':'pwa-giocatore',width)
     // Variante in cui anche innerHeight esclude la barra di stato.
     const edge=await page.evaluate(()=>{
      const previous=Object.getOwnPropertyDescriptor(window,'innerHeight')
      Object.defineProperty(window,'innerHeight',{value:812,configurable:true})
      dispatchEvent(new Event('resize'))
      const bottom=document.querySelector('nav').getBoundingClientRect().bottom
      if(previous)Object.defineProperty(window,'innerHeight',previous)
      else delete window.innerHeight
      dispatchEvent(new Event('resize'))
      return bottom
     })
     assert.equal(edge,height)
    }
   }
  }
  assert.deepEqual(errors,[])
  console.log('OK barra PWA con viewport CSS ridotta e rotazione',browser.version())
 }else if(process.env.SOLO_PRESENZE){
  await page.setViewportSize({width:393,height:852})
  await page.goto(path)
  await page.locator('.my-answer.yes').waitFor()
  await page.addStyleTag({content:'body:not(.access){padding-top:59px} nav[aria-label]{padding-bottom:34px}'})
  assert.equal(await page.locator('.hero [data-act=yes],.hero [data-act=no]').count(),0)
  assert.ok(await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   return Math.abs(rect('nav').bottom-innerHeight)<1&&rect('.field').bottom<=rect('main').bottom
  }))
  await capture('presente',393)
  await act('change-answer')
  await act('close')
  assert.equal(writes.length,0)
  await act('change-answer')
  await page.getByText('Conferma assenza',{exact:true}).click()
  await page.locator('.my-answer.no').waitFor()
  await page.reload()
  await page.locator('.my-answer.no').waitFor()
  await act('change-answer')
  await page.getByText('Conferma presenza',{exact:true}).click()
  await page.locator('.my-answer.yes').waitFor()
  assert.equal(writes.length,2)
  await act('account')
  await page.locator('.master-self').click()
  await act('customize x0')
  for(const width of [320,393,430]){
   await page.setViewportSize({width,height:width===320?640:852})
   for(const i of [0,3,1,2,4]){
    await page.locator('[data-panel="'+i+'"]').click()
    await page.locator('.studio-scroll').evaluate(el=>el.scrollTop=el.scrollHeight)
    const bounds=await page.evaluate(()=>{
     const rect=s=>document.querySelector(s).getBoundingClientRect()
     return rect('.studio').bottom<=rect('.studio-nav').top+1&&rect('.studio-nav').bottom<=rect('.studio-scroll').top+1&&rect('.studio-scroll').bottom<=rect('.studio-scroll+button').top+1&&rect('.studio-scroll').height>75
    })
    assert.ok(bounds,'editor '+width+' pannello '+i)
    if(i===1){
     await page.locator('[data-field=scene][data-index="3"]').click()
     await page.locator('.mirror .scenery').waitFor()
    }
    if(i===1)await capture('accessori',width)
   }
  }
  await act('close')
  delete state.responses.game.x0
  await page.reload()
  await page.locator('.hero .actions [data-act=yes]').waitFor()
  assert.deepEqual(await page.locator('.hero .actions button').evaluateAll(bs=>bs.map(b=>b.dataset.act)),['yes','no','share'])
  await act('yes')
  await page.locator('.my-answer.yes').waitFor()
  await page.reload()
  await page.locator('.my-answer.yes').waitFor()
  delete state.responses.game.x0
  state.data.matches.game.size=9
  await page.reload()
  await act('yes')
  await page.locator('.my-answer.bench').waitFor()
  assert.equal(writes.length,4)
  assert.deepEqual(errors,[])
  console.log('OK conferma e modifica, ricarica, riserva, barra ed editor')
 }else if(process.env.SOLO_GRAFICA){
  const nomi=['Milo','Nico','Teo','Bruno','Eli','Ricky','Dani','Leo','Jack','Vale']
  ids.forEach((id,i)=>Object.assign(players[id],{name:nomi[i],role:['Difensore','Centrocampista','Attaccante'][i%3],face:{cut:3*i,beard:i%3,hair:i%4}}))
  for(const width of [390,320,430]){
   await page.setViewportSize({width,height:844})
   await page.goto(path)
   await page.locator('.hero').waitFor()
   await page.evaluate(()=>Promise.all(['pallone-notte.svg','pallone-onda.svg','pallone-lampo.svg'].map(src=>{const img=new Image();img.src=src;return img.decode()})))
   assert.ok(await page.locator('.hero .match-ball').first().evaluate(el=>el.offsetHeight>=70))
   assert.equal(await page.locator('.match-ball').getAttribute('src'),'pallone-notte.svg')
   await capture('home',width)
   await act('change-answer')
   await page.locator('dialog[open]').evaluate(d=>Promise.all(d.getAnimations().map(a=>a.finished)))
   await capture('disponibilita',width)
   await act('close')
   await act('view presenze')
   await capture('presenze',width)
   await act('view squadre')
   await act('account')
   await page.locator('dialog[open]').evaluate(d=>Promise.all(d.getAnimations().map(a=>a.finished)))
   await page.locator('.account-summary').waitFor()
   await capture('account',width)
   await act('close')
   await act('page 1')
   await capture('rosa',width)
   await page.locator('.roster [data-act="profile x0"]').click()
   await page.locator('dialog[open]').evaluate(d=>Promise.all(d.getAnimations().map(a=>a.finished)))
   assert.ok(await page.locator('.featured .artwork .portrait').evaluate(el=>{
    const portrait=el.getBoundingClientRect(),frame=el.parentElement.getBoundingClientRect()
    return portrait.width>80&&portrait.top>=frame.top-4&&portrait.bottom<=frame.bottom+4
   }))
   await capture('profilo',width)
   for(const n of [1,2,0]){
    await page.locator('[data-panel="'+n+'"]').click()
    assert.equal(await page.locator('[data-section]:visible').count(),1)
    assert.equal(await page.locator('[data-section]:visible').getAttribute('data-section'),String(n))
   }
   await act('customize x0')
   await page.locator('.studio-scroll').waitFor()
   await capture('avatar',width)
   await page.locator('.studio-nav [data-panel="1"]').click()
   for(const [field,index] of [['hat',11],['scene',8]]){
    await page.locator('[data-field="'+field+'"][data-index="'+index+'"]').click()
   }
   await page.locator('.studio-nav [data-panel="4"]').click()
   await page.locator('[data-field="shirt"][data-index="10"]').click()
   await page.locator('[data-field="pattern"][data-index="6"]').click()
   await page.locator('.studio-scroll').evaluate(el=>el.scrollTop=0)
   await capture('maglia',width)
   await act('close')
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  await act('page 3')
  await capture('classifica',430)
  await act('page 2')
  await capture('partite',430)
  await act('match old')
  await page.locator('.kick.outcome').waitFor()
  assert.equal(await page.locator('.match-ball').getAttribute('src'),'pallone-onda.svg')
  await capture('esito',430)
  anonymous=true
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await page.locator('.signin').waitFor()
  await capture('login',390)
  assert.deepEqual(errors,[])
  console.log('OK panoramica, account e profilo')
 }else if(process.env.SOLO_MENU){
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await act('page 1')
  const card=page.locator('.roster [data-act="profile x0"]')
  await card.scrollIntoViewIfNeeded()
  const box=await card.boundingBox()
  await page.mouse.move(box.x+24,box.y+24)
  await page.mouse.down()
  await page.mouse.move(box.x+24,box.y+46)
  await page.waitForTimeout(600)
  assert.equal(await page.locator('dialog[open]').count(),0)
  await page.mouse.up()
  if(await page.locator('dialog[open]').count())await act('close')
  await card.hover()
  await page.mouse.down()
  await page.waitForSelector('dialog[open][data-sheet] .quick-actions',{timeout:3000})
  await page.mouse.up()
  await page.evaluate(()=>Promise.all(document.querySelector('dialog').getAnimations().map(a=>a.finished)))
  await capture('scorciatoie',390)
  await page.locator('.quick-actions [data-act="pairs x0"]').click()
  await page.locator('.peer-head').waitFor()
  assert.equal(await page.locator('dialog[data-sheet]').count(),0)
  await act('close')
  await card.click()
  await page.locator('.identity').waitFor()
  await act('close')
  await act('account')
  await page.evaluate(()=>Promise.all(document.querySelector('dialog').getAnimations().map(a=>a.finished)))
  await capture('menu',390)
  const h=await page.locator('dialog[open]>.line').boundingBox()
  for(const delta of [26,108]){
   await page.mouse.move(h.x+140,h.y+8)
   await page.mouse.down()
   await page.mouse.move(h.x+140,h.y+8+delta,{steps:5})
   await page.mouse.up()
   if(delta>72)await page.locator("dialog[open]").waitFor({state:"hidden",timeout:3000})
   else await page.evaluate(()=>Promise.all(document.querySelector("dialog").getAnimations().map(a=>a.finished)))
   assert.equal(await page.locator('dialog[open]').count(),delta<72?1:0)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:320,height:640})
  await page.locator('.roster [data-act="profile x1"]').press('Shift+F10')
  await page.locator('dialog[open] .quick-actions').waitFor()
  assert.equal(await page.locator('.quick-actions [data-act^="customize"]').count(),0)
  await capture('scorciatoie',320)
  await act('close')
  assert.deepEqual(errors,[])
  console.log('OK menu, gesti, tastiera e profili')
 }else if(process.env.SOLO_PROFILO){
  delete players.x0.face
  await page.setViewportSize({width:320,height:660})
  await page.addInitScript(()=>{
   if(!sessionStorage.started){
    sessionStorage.started='1'
    sessionStorage.setItem('undicesimo-benvenuto','profilo:user')
   }
  })
  await page.goto(path)
  await page.getByText('La tua figurina',{exact:true}).waitFor()
  await page.getByText('Salva e personalizza avatar').click()
  await page.locator('.studio-scroll').waitFor()
  await page.reload()
  await page.locator('.studio-scroll').waitFor()
  await capture('benvenuto',320)
  const kit={hat:11,glasses:8,scene:7,shirt:13,pattern:8}
  for(const [panel,fields] of [[1,['hat','glasses','scene']],[4,['shirt','pattern']]]){
   await page.locator('.studio-nav [data-panel="'+panel+'"]').click()
   for(const field of fields)await page.locator('[data-field="'+field+'"][data-index="'+kit[field]+'"]').click()
  }
  await page.getByText('Salva avatar',{exact:true}).click()
  await page.locator('.identity').waitFor()
  for(const [key,value] of Object.entries(kit))assert.equal(players.x0.face[key],value)
  await act('pairs x0')
  await page.selectOption('[name=peer]','x2')
  assert.match(await page.locator('.peer-head').innerText(),/Ala 2/)
  await capture('duello',320)
  await page.reload()
  await page.locator('.hero').waitFor()
  assert.equal(await page.locator('dialog[open]').count(),0)
  assert.deepEqual(errors,[])
  console.log('OK invito, maglia, ripresa avatar e salvataggio')
 }else if(process.env.SOLO_BOZZA){

  state.data.matches.game={...game,a:[],b:[],official:false}
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await act('view squadre')
  assert.equal(await page.locator('.field').count(),0)
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.reload()
  await act('view squadre')
  await page.getByText('Bozza automatica · Solo master').waitFor()
  assert.equal(await page.locator('.field .player').count(),10)
  await capture('bozza',390)
  await act('prepare')
  await page.getByText('Salva bozza privata').waitFor()
  const tabs=page.locator('[data-variant]')
  assert.equal(await tabs.count(),2)
  const first=page.locator('.draft-teams [data-side=a]').first()
  const other=page.locator('.draft-teams [data-side=b]').first()
  const before=await first.getAttribute('data-id'),after=await other.getAttribute('data-id')
  await first.click()
  await other.click()
  await tabs.nth(1).click()
  await tabs.first().click()
  assert.equal(await first.getAttribute('data-id'),after)
  await page.locator('.undo-swap').click()
  assert.equal(await first.getAttribute('data-id'),before)
  await capture('scelta',390)
  await page.locator('dialog .scouting summary').click()
  for(const width of [320,390,430]){
   await page.setViewportSize({width,height:844})
   const grid=page.locator('dialog .scouting .compare')
   await grid.evaluate(el=>el.scrollIntoView({block:'center'}))
   const col=await grid.locator('b:first-child').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().x))
   assert.equal(new Set(col).size,1)
   await capture('analisi',width)
  }
  assert.equal(await page.locator('dialog .duels div').count(),10)
  await capture('confronto',390)
  await first.click()
  await other.click()
  await page.getByText('Salva bozza privata').click()
  await page.getByText('Bozza salvata · Solo master').waitFor()
  assert.equal(privateDraft.a[0],after)
  assert.deepEqual(state.data.matches.game.a,[])
  await page.reload()
  await act('view squadre')
  await act('prepare')
  assert.equal(await first.getAttribute('data-id'),after)
  await page.locator('.publish-review').click()
  await page.getByText('Torna alla bozza').click()
  assert.equal(await first.getAttribute('data-id'),after)
  await act('close')
  assert.deepEqual(confirmations,[])
  assert.deepEqual(writes,[])
  assert.deepEqual(errors,[])
  await act('prepare')
  await page.locator('.publish-review').click()
  await page.getByText('Pubblica squadre',{exact:true}).click()
  await act('withdraw')
  await page.getByText('Riporta in bozza',{exact:true}).click()
  await page.getByText('Bozza salvata · Solo master').waitFor()
  assert.equal(privateDraft.a[0],after)
  assert.equal(confirmations.length,1)
  assert.deepEqual(errors,[])
  for(const id of ['x8','x9'])state.responses.game[id]='wait'
  state.revision++
  await page.setViewportSize({width:390,height:844})
  await page.reload()
  await act('view squadre')
  await page.getByText('Anteprima privata · 4 contro 4').waitFor()
  await page.locator('.field').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  assert.equal(await page.locator('.pitch-card').count(),8)
  assert.ok(await page.locator('.field').evaluate(el=>[...el.querySelectorAll('.pitch-card')].every(c=>c.offsetWidth<el.clientWidth*.16)))
  await capture('anteprima-4v4',390)
  await act('generate')
  await page.locator('.publish-review').click()
  await page.locator('dialog').getByText(/Mancano 2 giocatori/).waitFor()
  await page.waitForTimeout(360)
  assert.equal(confirmations.length,1)
  await capture('rivedi',390)
  await act('close')
  console.log('OK bozza privata, modifica, pubblicazione e ritiro')
 }else if(process.env.SOLO_MASTER){
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  const original=structuredClone(state.data)
  await page.setViewportSize({width:393,height:852})
  await page.goto(path)
  await page.locator('.field').waitFor()
  assert.equal(await page.locator('.final-progress').count(),0)
  assert.equal(await page.locator('[data-act=result]').count(),1)
  await capture('master-prima',393)
  await act('view squadre')
  await page.locator('[data-act=withdraw]').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await capture('pulsanti',393)
  const controls=await page.locator('.teams>button.wide,.teams .match-tools button').evaluateAll(nodes=>nodes.map(n=>{
   const style=getComputedStyle(n)
   return [style.height,style.borderRadius,style.fontSize,style.backgroundColor].join('/')
  }))
  assert.equal(controls.length,4)
  assert.equal(new Set(controls).size,1)
  await act('account')
  await capture('master-menu',393)
  const openSelf=()=>page.locator('dialog .master-self').click()
  await openSelf()
  await capture('master-profilo',393)
  await act('customize x0')
  await page.locator('[data-random]').click()
  await page.getByText('Salva avatar',{exact:true}).click()
  await page.locator('dialog[open]').waitFor({state:'hidden'})
  assert.equal(writes.length,1)
  assert.equal(writes[0].action,'save')
  assert.equal(writes[0].payload.revision,state.revision)
  const saved=writes[0].payload.data
  assert.notDeepEqual(saved.players.x0.face,original.players.x0.face)
  original.players.x0.face=saved.players.x0.face
  assert.deepEqual(saved,original)
  state.data=saved
  state.revision++
  await page.reload()
  await act('account')
  await openSelf()
  await act('personal x0')
  await page.fill('input[name=nickname]','Fulmine')
  await page.getByText('Salva scheda',{exact:true}).click()
  await page.locator('.player-intro').waitFor()
  original.players.x0.nickname='Fulmine'
  assert.deepEqual(writes[1].payload.data,original)
  await act('close')
  await act('profile x1')
  await page.locator('.player-intro').waitFor()
  assert.equal(await page.locator('[data-act="customize x1"],[data-act="personal x1"]').count(),0)
  await act('close')
  await act('account')
  assert.equal(await page.locator('[data-act=stadio]').count(),1)
  assert.deepEqual(errors,[])
  state.unlinked=true
  await page.reload()
  await act('account')
  assert.equal(await page.locator('.master-self').count(),0)
  assert.equal(writes.length,2)
  console.log('OK scheda collegata, avatar e maglia master senza variazioni alle altre schede o alle partite')
 }else if(process.env.SOLO_VOTO_ARBITRO){
  players.ref={...players.x0,number:22,name:'Teo'}
  Object.assign(state,{admin:true,me:null,linked:[...ids,'ref']})
  phase='open';submitted=4
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await act('ref-voter')
  assert.equal(await page.locator('[name=referee] option').count(),2)
  await page.selectOption('[name=referee]','ref')
  await capture('scelta-arbitro',390)
  const submit=()=>page.locator('dialog[open] form>button:not([type=button])').click()
  await submit()
  await page.getByText('4/11 schede').waitFor()
  await capture('arbitro-voto',390)
  await act('live-vote')
  await page.getByText('Teo · Arbitro fuori campo').waitFor()
  assert.equal(await page.locator('dialog option[value=ref]').count(),0)
  assert.equal(await page.locator('dialog select option').count(),60)
  await page.selectOption('dialog [name=mvp-a]','x1')
  await submit();await submit()
  await page.getByText('5/11 schede').waitFor()
  assert.equal(await page.locator('[data-act=ref-voter],[data-act=live-vote]').count(),0)
  submitted=10
  await page.reload()
  await page.getByText('10/11 schede').waitFor()
  assert.equal(await page.locator('.vote-impact a').count(),0)
  await act('result')
  await act('detailed')
  await submit()
  await page.locator('.revise').waitFor()
  assert.match(await page.locator('dialog').innerText(),/Tutti gli attivi hanno votato/)
  assert.equal(await page.locator('.award-board').count(),0)
  await page.locator('dialog form').evaluate(el=>Promise.all(el.getAnimations().map(anim=>anim.finished)))
  await capture('arbitro-chiusura',390)
  await act('close')
  submitted=5
  Object.assign(state,{admin:false,me:'ref'})
  await page.goto(path+'#vota/game')
  await page.locator('.receipt').waitFor()
  assert.equal(submitted,5)
  voted=false;submitted=4
  await page.reload()
  await page.locator('dialog[data-ballot][open]').waitFor()
  await page.getByText('Teo · Arbitro fuori campo').waitFor()
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK designazione, scheda arbitro esterno, quinto voto e accesso giocatore')
 }else if(process.env.SOLO_MENU_GARA){
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.addInitScript(()=>{window.mockVoice=async()=>({error:{context:{status:503}}})})
  const hit=key=>page.locator('[data-s="'+key+'"]').click()
  for(const width of [390,320,768]){
   await page.setViewportSize({width,height:width===320?568:844})
   await page.goto(path)
   await act('account')
   await capture('account',width)
   await act('referee');await act('ref-demo')
   await hit('mute');await hit('start')
   await hit('player0')
   await page.keyboard.press('Escape')
   await hit('player5')
   await page.mouse.click(5,5)
   assert.equal(await page.locator('[data-s=choice]').isVisible(),false)
   assert.equal(await page.locator('[data-s=events] li').count(),0)
   for(const k of ['player0','mark','player1','pass','player5','mark'])await hit(k)
   await capture('campo',width)
   await hit('player2')
   await capture('azione',width)
   await hit('back');await hit('eventsTab')
   assert.equal(await page.locator('[data-s=journal] li:visible').count(),3)
   await capture('cronaca',width)
   await hit('undo');await hit('remove')
   assert.equal(await page.locator('[data-s=black]').innerText(),'0')
   await hit('scoreTab');await hit('end');await hit('stop')
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK menu di gara, cronaca, annullamento e chiusura senza scritture')
 }else if(process.env.SOLO_ARBITRO){
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.addInitScript(()=>{window.mockVoice=async()=>({error:{context:{status:503}}})})
  await page.setViewportSize({width:375,height:812})
  await page.goto(path)
  const openRef=async k=>{await act('account');await act('referee');await act(k)}
  const hit=key=>page.locator('[data-s="'+key+'"]').click()
  await openRef('ref-local')
  assert.equal(await page.evaluate(()=>typeof window.command),'undefined')
  await hit('mute')
  for(const key of ['start','player0','mark','player1','pass','player5','mark'])await hit(key)
  await page.waitForFunction(()=>document.querySelector('[data-s=time]').textContent!=='00:00')
  await page.reload()
  await openRef('ref-local')
  await page.locator('[data-s=events] li').nth(2).waitFor({state:'attached'})
  assert.equal(await page.locator('[data-s=events] li').count(),3)
  assert.ok(await page.locator('[data-s=pause]').isVisible())
  assert.notEqual(await page.locator('[data-s=time]').innerText(),'00:00')
  for(const key of ['undo','remove','end','stop'])await hit(key)
  await act('detailed')
  assert.equal(await page.locator('[name=x0-0]').inputValue(),'1')
  assert.equal(await page.locator('[name=x1-1]').inputValue(),'1')
  assert.equal(await page.locator('[name=x5-0]').inputValue(),'0')
  game.date='2031-02-01'
  await page.reload()
  await openRef('ref-link')
  await page.getByText(/solo il giorno della gara/).waitFor()
  game.date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date())
  await page.reload()
  await openRef('ref-link')
  await page.getByText('Copia link arbitro privato').waitFor()
  await page.evaluate(tag=>{
   const at=Date.now()
   window.command({at,seq:1,action:'goal',index:0,log:{tag,rev:at,events:[0],times:[15]}})
  },teamCode('game',game))
  assert.equal(await page.locator('[data-s=white]').innerText(),'1')
  await hit('end');await hit('stop')
  await page.evaluate(()=>window.command({at:Date.now(),seq:2,action:'start'}))
  assert.match(await page.locator('.stadium').innerText(),/Sessione terminata/)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK arbitro locale, recupero, referto, limite di giornata e chiusura')
 }else if(process.env.SOLO_SYNC){
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.addInitScript(()=>{window.mockVoice=async()=>({error:{context:{status:503}}})})
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await act('account')
  await act('stadio')
  await page.waitForFunction(()=>typeof window.command==='function')
  const send=async(rev,events,action='sync',tag=teamCode('game',game))=>page.evaluate(p=>{
   window.command({...p,at:Date.now()})
   return window.ack?.saved
  },{seq:rev,action,index:Math.floor(events.at(-1)/2),log:{tag,rev,events,times:events.map((_,i)=>i*100)}})
  assert.equal(await send(1,[0],'goal'),1)
  assert.equal(await send(2,[0,3],'assist'),2)
  assert.equal(await send(2,[0,3],'assist'),2)
  assert.equal(await page.locator('[data-s=events] li').count(),2)
  assert.equal(await send(3,[0,3,10],'goal'),3)
  assert.match(await page.locator('[data-s=line]').textContent(),/Pareggio/)
  assert.equal(await page.locator('[data-s=black]').innerText(),'1')
  assert.equal(await send(4,[0,3]),4)
  assert.equal(await page.locator('[data-s=black]').innerText(),'0')
  assert.equal(await page.locator('[data-s=events] li').count(),2)
  assert.equal(await send(3,[0,3,10]),4)
  await send(5,[0,3,12],'sync','errata')
  await page.locator('.mixer summary').click()
  await page.selectOption('[data-s=style]','palestra')
  await page.locator('[data-s=voice]').fill('35')
  await page.locator('[data-s=unlock]').click()
  await page.locator('[data-s=equalizer]').click()
  assert.match(await page.locator('[data-s=audio]').innerText(),/Pareggio in preparazione/)
  await page.locator('[data-s=end]').click()
  await page.locator('[data-s=stop]').click()
  await act('detailed')
  const check=async()=>{
   await page.getByText('Registro segnapunti · 2 azioni').click()
   assert.match(await page.locator('dialog ol').first().innerText(),/2′ · Assist · Ala 1/)
   assert.equal(await page.locator('[name=x0-0]').inputValue(),'1')
   assert.equal(await page.locator('[name=x1-1]').inputValue(),'1')
   assert.equal(await page.locator('[name=x5-0]').inputValue(),'0')
  }
  await check()
  await page.reload()
  await act('result')
  await check()
  await act('close')
  await act('account')
  await act('stadio')
  assert.equal(await page.locator('[data-s=style]').inputValue(),'palestra')
  assert.equal(await page.locator('[data-s=voice]').inputValue(),'35')
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK registro privato, annullamento, pacchetto vecchio, altra gara, ricarica e volumi')
 }else if(process.env.SOLO_VOCE){
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.addInitScript(()=>{
   window.calls=0
   window.spoken=[]
   window.mockVoice=async()=>{calls++;return {error:{context:{status:502}}}}
   window.available=false
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}})
   Object.defineProperty(window,'speechSynthesis',{value:{
    getVoices:()=>[{lang:'it-IT',localService:false},{lang:'it-IT',localService:available}],
    speak(msg){spoken.push([msg.text,msg.voice.localService]);setTimeout(()=>msg.onend?.(),20)},
    cancel(){}
   }})
  })
  await page.setViewportSize({width:375,height:812})
  await page.goto(path)
  await act('account');await act('referee');await act('ref-demo')
  const hit=key=>page.locator('[data-s="'+key+'"]').click()
  await page.getByText(/0.28.*502/).waitFor()
  await hit('device')
  await page.getByText(/locale non disponibile/).waitFor()
  await page.evaluate(()=>window.available=true)
  await hit('device')
  for(const key of ['start','player0','mark','player1','pass','player5','mark'])await hit(key)
  await page.waitForFunction(()=>spoken.length===4)
  assert.deepEqual(await page.evaluate(()=>spoken),[['Prova telecronaca. Si parte!',true],['Gol! Che spettacolo!',true],['Che assist!',true],['Gol! Pareggio!',true]])
  await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+360000})
  await page.waitForFunction(()=>spoken.some(([line])=>line==='Cambio portieri!'))
  await hit('mute');await hit('player0');await hit('mark')
  assert.equal(await page.locator('[data-s=white]').innerText(),'2')
  assert.equal(await page.evaluate(()=>spoken.length),5)
  assert.equal(await page.evaluate(()=>calls),1)
  await hit('end');await hit('stop')
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK servizio 502, voce locale facoltativa, gol, assist, pareggio, cambio e silenzioso')
 }else if(process.env.SOLO_PACCHETTI){
  Object.assign(state,{admin:true,club:1,me:null,teamRules:[]})
  await page.setViewportSize({width:375,height:812})
  const {slots}=await import('../repertorio.mjs')
  const {allVolumes}=await import('../pacchetti.mjs')
  const audio=await readFile('fischio.mp3')
  const {createHash}=await import('node:crypto')
  const sample={speaker:'Cronaca',audio:audio.toString('base64'),hash:createHash('sha256').update(audio).digest('hex')}
  const requests=[]
  let interrupted=true
  await page.exposeFunction('pack',({part,gid})=>{
   assert.equal(gid,1)
   requests.push(part)
   if(part===3&&interrupted){interrupted=false;return {error:{context:{status:503}}}}
   return {data:{edition:part<12?1:2,part,clips:allVolumes(slots)[part].map(({id,speaker})=>({...sample,id,speaker:speaker||sample.speaker}))}}
  })
  await page.addInitScript(()=>{window.mockVoice=()=>{throw Error('Richiesta di sintesi inattesa')}})
  await page.goto(base+'gruppo.html?gruppo=1')
  await act('account');await act('referee');await act('ref-demo')
  const s=k=>page.locator('[data-s="'+k+'"]')
  await s('retry').waitFor()
  assert.match(await s('progress').innerText(),/48\/278/)
  await s('extras').locator('summary').click()
  assert.match(await s('extraStatus').innerText(),/0\/90/)
  assert.equal(await s('prepareExtra').isVisible(),false)
  await s('extraGoal').click()
  await s('retry').click()
  await page.getByText('Telecronaca pronta · 278 audio').waitFor()
  assert.deepEqual(requests,[0,1,2,3,3,4,5,6,7,8,9,10,11,12,13,14,15,16])
  for(const name of ['Adani','Piccinini','Pardo']){
   await s('narrator').selectOption(name)
   assert.match(await s('extraStatus').innerText(),/10 gol · 7 assist/)
   await s('extraGoal').click()
   await s('extraAssist').click()
  }
  await capture('telecronisti',375)
  await s('catalog').locator('summary').click()
  await s('scripts').locator('button').first().waitFor()
  assert.equal(await s('scripts').locator('button').count(),82)
  await s('category').selectOption('assist')
  assert.equal(await s('scripts').locator('button').count(),65)
  await s('category').selectOption('risposta')
  assert.equal(await s('scripts').locator('button').count(),24)
  await s('category').selectOption('crowd')
  assert.equal(await s('scripts').locator('button').count(),8)
  await capture('raccolta',375)
  await act('close')
  await page.reload()
  await act('account');await act('library')
  await page.getByText('Raccolta completa · 278/278 audio').waitFor()
  await page.getByText(/Voce sintetica · Caressa/).waitFor()
  const filter=page.locator('[data-narrator]')
  await filter.selectOption('Adani')
  assert.equal(await page.locator('[data-line] option').count(),10)
  await page.getByText(/Voce sintetica · Adani/).waitFor()
  await page.locator('[data-event]').selectOption('apertura')
  assert.equal(await page.locator('[data-line] option').count(),2)
  await page.getByText(/Duetto completo/).waitFor()
  await filter.selectOption('Pardo')
  await page.locator('[data-event]').selectOption('goal')
  await capture('audio',375)
  for(const name of ['','Adani','Piccinini','Pardo',''])await filter.selectOption(name)
  await page.locator('[data-line]').selectOption('goal19')
  assert.equal(await page.locator('[data-line] option').count(),82)
  assert.equal(await page.locator('[data-edit]').isVisible(),false)
  assert.equal(await page.locator('[data-library] audio').isVisible(),true)
  await page.locator('[data-line]').selectOption('goal-01')
  await page.locator('[data-edit] summary').click()
  await page.locator('[data-library] input').setInputFiles('fischio.mp3')
  await page.locator('[data-remove]').waitFor()
  page.once('dialog',d=>d.accept())
  await page.locator('[data-remove]').click()
  await page.getByText(/Voce sintetica · Caressa/).waitFor()
  await act('close');await act('account');await act('stadio-demo')
  await page.getByText('Telecronaca pronta · 278 audio').waitFor()
  // Una copia preesistente delle 28 voci salta i primi due volumi. Un errore
  // nell'ultima traccia del terzo volume non deve produrre scritture parziali.
  const resume=await page.evaluate(async sample=>{
   const {voiceStore}=await import('./stadio.mjs')
   const {syncPacks,volumes,packKey}=await import('./pacchetti.mjs')
   const {slots}=await import('./repertorio.mjs')
   const db=await voiceStore(),parts=volumes(slots)
   try{
    const tx=db.transaction('mp3','readwrite'),store=tx.objectStore('mp3')
    for(const entry of parts.slice(0,2).flat())store.put(new Uint8Array([5]).buffer,packKey(3,entry))
    await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
    let live=true,error='',total=0
    const calls=[]
    const run=()=>syncPacks(db,3,slots,async part=>{
     calls.push(part)
     const clips=parts[part].map(({id})=>({...sample,id}))
     if(calls.length===1)clips.at(-1).hash=''
     else live=false
     return {edition:1,part,clips}
    },()=>live,n=>{total=n})
    try{await run()}catch(e){error=e.message}
    await run()
    const req=db.transaction('mp3').objectStore('mp3').get(packKey(3,parts[2][0]))
    await new Promise((ok,no)=>{req.onsuccess=ok;req.onerror=no})
    return {calls,error,total,saved:!!req.result}
   }finally{db.close()}
  },sample)
  assert.deepEqual(resume.calls,[2,2])
  assert.match(resume.error,/incompleto/)
  assert.equal(resume.total,28)
  assert.equal(resume.saved,false)
  assert.equal(requests.length,18)
  await act('close')
  // Simula un dispositivo aggiornato dalla 37.10 con tutti i 188 MP3 già in cache.
  await page.evaluate(async()=>{
   const db=await (await import('./stadio.mjs')).voiceStore()
   const tx=db.transaction('mp3','readwrite')
   tx.objectStore('mp3').delete(IDBKeyRange.bound('bundle/1/v2/','bundle/1/v2/~'))
   await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
   db.close()
  })
  await act('account');await act('library')
  await page.getByText('Raccolta completa · 278/278 audio').waitFor()
  assert.deepEqual(requests.slice(18),[12,13,14,15,16])
  assert.deepEqual(writes,[])
  assert.deepEqual(errors,[])
  console.log('OK 278 audio, ripresa, sostituzione locale, riapertura senza rete audio')
 }else if(process.env.SOLO_LIBRERIA){
  await page.addInitScript(()=>{
   window.mockVoice=async body=>body.event==='check-jammable'?{data:{connected:true}}:{error:{context:{status:503}}}
  })
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.setViewportSize({width:320,height:780})
  await page.goto(path)
  await act('account');await act('library')
  const field=page.locator('[data-library] input')
  await page.locator('[data-line] option').first().waitFor({state:'attached'})
  assert.equal(await page.locator('[data-line] option').count(),32)
  await capture('libreria',320)
  await field.setInputFiles({name:'x.mp3',mimeType:'audio/mpeg',buffer:Buffer.from('x')})
  await page.getByText(/Audio illeggibile/).waitFor()
  await field.setInputFiles('fischio.mp3')
  await page.getByText(/1 audio salvati/).waitFor()
  await page.locator('[data-library] summary').filter({hasText:'Jammable'}).click()
  await page.locator('[data-check]').click()
  await page.getByText(/Chiave accettata/).waitFor()
  await act('close');await act('account');await act('stadio-demo')
  await page.getByText(/Libreria · 1 audio/).waitFor()
  await act('close');await act('account');await act('library')
  page.once('dialog',d=>d.accept())
  await page.locator('[data-remove]').click()
  await page.getByText(/0 audio salvati/).waitFor()
  await page.selectOption('[data-event]','apertura')
  assert.equal(await page.locator('[data-line] option').count(),18)
  await field.setInputFiles('fischio.mp3')
  await page.getByText(/1 audio salvati.*risposta-01/).waitFor()
  await page.selectOption('[data-event]','risposta')
  await page.selectOption('[data-speaker]','Commento')
  await field.setInputFiles('fischio.mp3')
  await page.getByText(/Duetto completo/).waitFor()
  await act('close');await act('account');await act('stadio-demo')
  await page.getByText(/Libreria · 2 audio/).waitFor()
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK file locale, rifiuto audio corrotto, prova, rimozione e verifica simulata')
 }else if(process.env.SOLO_ATTESA_VOCI){
  await page.addInitScript(()=>{
   const schedule=window.setTimeout.bind(window)
   window.setTimeout=(fn,ms,...a)=>schedule(fn,ms===105000&&window.shorten?120:ms,...a)
   window.requested=[]
   window.mockVoice=async body=>{
    if(body.variant>=10){
     requested.push(body.variant)
     return new Promise(resolve=>{window.late=()=>resolve({data:window.mockFile})})
    }
    window.mockFile??=await (await fetch('fischio.mp3')).blob()
    return {data:window.mockFile}
   }
  })
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  await act('account');await act('referee');await act('ref-demo')
  const s=k=>page.locator('[data-s="'+k+'"]')
  await page.getByText(/Telecronaca pronta · 28/).waitFor()
  await s('catalog').locator('summary').click()
  await s('scripts').locator('li').first().waitFor()
  assert.equal(await s('scripts').locator('li').count(),20)
  assert.equal(await s('scripts').locator('button').count(),10)
  await s('collection').selectOption('personal')
  assert.equal(await s('scripts').locator('li').count(),32)
  await s('scripts').scrollIntoViewIfNeeded()
  await capture('catalogo',390)
  await s('category').selectOption('risposta')
  assert.equal(await s('scripts').locator('li').count(),18)
  await s('catalog').locator('summary').click()
  await s('extras').locator('summary').click()
  assert.ok(await s('extraGoal').isEnabled())
  await s('prepareExtra').click()
  await page.getByText(/In attesa di Fish Audio · [1-9]/).waitFor()
  await s('halt').scrollIntoViewIfNeeded()
  await capture('preparazione',390)
  await s('halt').click()
  await page.getByText(/Preparazione interrotta/).waitFor()
  await page.evaluate(()=>{window.late();window.shorten=true})
  await s('prepareExtra').click()
  await page.getByText(/Tempo scaduto/).waitFor()
  assert.ok(await s('prepareExtra').isEnabled())
  assert.match(await s('extraStatus').innerText(),/0.20 nuove/)
  assert.deepEqual(await page.evaluate(()=>requested),[10,10])
  await act('close')
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK catalogo, attesa, interruzione, risposta tardiva e timeout')
 }else if(process.env.SOLO_NUOVE_VOCI){
  await page.addInitScript(()=>{
   window.prepared=[]
   window.started=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    started.push(performance.now())
    return start.apply(this,args)
   }
   window.mockVoice=async body=>{
    prepared.push(body)
    if(prepared.length===31)return {error:{context:{status:502,json:async()=>({reason:'auth'})}}}
    window.mockFile??=await (await fetch('fischio.mp3')).blob()
    return {data:window.mockFile}
   }
  })
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.setViewportSize({width:390,height:844})
  await page.goto(path)
  const openTest=async()=>{
   await act('account')
   await act('stadio-demo')
   await page.locator('[data-s=extras] summary').click()
  }
  const hit=key=>page.locator('[data-s="'+key+'"]').click()
  await openTest()
  await page.getByText(/Telecronaca pronta · 28/).waitFor()
  assert.equal(await page.evaluate(()=>prepared.length),28)
  await hit('prepareExtra')
  await page.getByText(/2.20 nuove frasi pronte.*rifiutato/).waitFor()
  assert.equal(await page.evaluate(()=>prepared.length),31)
  await page.reload()
  await openTest()
  await page.getByText(/Telecronaca pronta · 30/).waitFor()
  assert.equal(await page.evaluate(()=>prepared.length),0)
  await hit('prepareExtra')
  await page.getByText(/Telecronaca pronta · 48/).waitFor()
  const requested=await page.evaluate(()=>prepared)
  assert.equal(requested.length,18)
  assert.ok(requested.every(x=>x.variant>=11&&x.variant<=19&&!x.pair))
  await capture('nuove-voci',390)
  await page.reload()
  await openTest()
  await page.getByText(/Telecronaca pronta · 48/).waitFor()
  assert.equal(await page.evaluate(()=>prepared.length),0)
  await hit('extraGoal')
  await hit('extraAssist')
  await page.waitForFunction(()=>started.length===3)
  const starts=await page.evaluate(()=>started)
  assert.ok(starts[2]-starts[1]>1450)
  assert.equal(await page.locator('[data-s=white]').innerText(),'0')
  await hit('start')
  assert.equal(await page.locator('[data-s=extras]').isVisible(),false)
  await act('close')
  assert.deepEqual(writes,[])
  assert.deepEqual(errors,[])
  console.log('OK preparazione manuale, errore, ripresa, cache 48 e ascolto in sequenza')
 }else if(process.env.SOLO_STADIO){
  await page.addInitScript(()=>{
   window.prepared=[]
   window.started=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    window.started.push(this.buffer.duration)
    return start.apply(this,args)
   }
   window.mockVoice=async body=>{
    window.prepared.push(body)
    if(window.prepared.length===1)return {error:{context:{status:503}}}
    return {data:await (await fetch('fischio.mp3')).blob()}
   }
  })
  await page.setViewportSize({width:320,height:680})
  await page.goto(path)
  await act('account')
  assert.equal(await page.locator('[data-act=stadio]').count(),0)
  Object.assign(state,{admin:true,me:null,teamRules:[]})
  await page.reload()
  await act('account')
  await act('close')
  await act('view squadre')
  await act('generate')
  await page.locator('summary').filter({hasText:'Ordine portieri'}).click()
  const turns=page.locator('.keeper-order select[data-team=a]')
  const first=await turns.first().locator('option:checked').innerText()
  await turns.first().selectOption('4')
  assert.equal(await turns.last().locator('option:checked').innerText(),first)
  await act('close')
  await act('account')
  await act('stadio')
  const hit=key=>page.locator('[data-s="'+key+'"]').click()
  assert.match(await page.locator('[data-s=shift]').innerText(),/Bianchi/)
  await page.getByText(/Fish Audio non configurato/).waitFor()
  await hit('retry')
  await page.getByText(/Telecronaca pronta · 28/).waitFor()
  const sent=await page.evaluate(()=>window.prepared)
  assert.equal(sent.length,29)
  assert.deepEqual(sent.slice(1,4).map(x=>x.event),['goal','assist','keepers'])
  assert.ok(sent.every(x=>!x.pair))
  await capture('telecronaca',320)
  await page.reload()
  await act('account')
  await act('stadio')
  await page.getByText(/Telecronaca pronta · 28/).waitFor()
  assert.equal(await page.evaluate(()=>window.prepared.length),0)
  await hit('unlock')
  await page.waitForFunction(()=>window.started.length===1)
  await hit('equalizer')
  assert.match(await page.locator('[data-s=line]').innerText(),/Pareggio/)
  await hit('goal')
  assert.match(await page.locator('[data-s=line]').innerText(),/Gol di/)
  // Azzera il contatore nello stesso gesto che interrompe l'esultanza.
  await page.locator('[data-s=change]').evaluate(b=>b.addEventListener('click',()=>window.started=[],{once:true}))
  await hit('change')
  await page.waitForFunction(()=>window.started.length===2)
  await hit('start')
  await page.waitForFunction(()=>window.started.length===3)
  await hit('unlock')
  await page.waitForFunction(()=>window.started.length===4)
  assert.ok(await page.locator('[data-s=pause]').isVisible())
  await hit('pause')
  await hit('resume')
  await capture('stadio',320)
  await hit('end')
  await hit('stop')
  await page.getByText('Sessione terminata.',{exact:false}).waitFor()
  await act('close')
  await act('account')
  await act('stadio-demo')
  await page.getByText('Prova · Nessun salvataggio').waitFor()
  assert.match(await page.locator('.stadium').innerText(),/Nomi di esempio/)
  await act('close')
  await act('account')
  await act('referee')
  await act('ref-demo')
  assert.equal(await page.locator('[data-s=copy]').count(),0)
  await hit('start')
  for(const key of ['player0','mark','player1','pass','player5','mark','player6','mark','undo','remove'])await hit(key)
  assert.equal(await page.locator('[data-s=white]').innerText(),'1')
  assert.equal(await page.locator('[data-s=black]').innerText(),'1')
  assert.equal(await page.locator('[data-s=events] li').count(),3)
  assert.match(await page.locator('[data-s=events]').textContent(),/Eli.*Assist · Max.*Leo/)
  await hit('pause')
  await hit('resume')
  await hit('end')
  await hit('stop')
  assert.match(await page.locator('.stadium').innerText(),/Bianchi 1 – 1 Neri/)
  assert.equal(await page.locator('.stadium [data-act=detailed]').count(),0)
  await act('close')
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK menu riservato, prova, timer, pausa e fine senza scritture')
 }else if(process.env.SOLO_VERSIONE){
  let remote='38.3',reloads=0,checks=0
  await page.setViewportSize({width:390,height:844})
  await page.route(/verifica=|aggiorna=/,async route=>{
   if(route.request().isNavigationRequest())reloads++
   else checks++
   const html=await readFile('gruppo.html','utf8')
   return route.fulfill({contentType:'text/html',body:html.replace(/app\.js\?v=[\d.]+/,'app.js?v='+remote)})
  })
  await page.goto(path)
  await page.locator('dialog .release-notes').waitFor()
  assert.match(await page.locator('.release-notes').innerText(),/Duelli tra presenti/)
  assert.equal(await page.locator('.progress-link').count(),0)
  await capture('novita',390)
  await act('close')
  await page.reload()
  await page.locator('.hero').waitFor()
  await act('account')
  assert.equal(await page.locator('[data-act=update-app]').count(),1)
  await act('release-notes')
  await page.locator('.release-notes').waitFor()
  await act('close')
  await act('page 1')
  await act('profile x0')
  await act('personal x0')
  const shirt=page.locator('dialog [name=nickname]')
  await shirt.fill('Nuovo')
  remote='39'
  state.data.players.x1.base=55
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await page.locator('.roster [data-act="profile x1"] .overall b').filter({hasText:/^56$/}).waitFor()
  assert.equal(await shirt.inputValue(),'Nuovo')
  assert.equal(reloads,0)
  assert.ok(checks>=3)
  await act('close')
  await page.getByText('App ricaricata · v39').waitFor()
  assert.equal(page.url(),path+'#giocatori')
  assert.equal(reloads,1)
  await page.locator('.roster').waitFor()
  for(const [event,version] of [['focus','39.1'],['online','39.2']]){
   remote=version
   await page.evaluate(type=>window.dispatchEvent(new Event(type)),event)
   await page.getByText('App ricaricata · v'+version).waitFor()
   assert.equal(page.url(),path+'#giocatori')
  }
  assert.equal(reloads,3)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('OK aggiornamento automatico, dati sotto il modulo, note una volta sola e ritorno alla rosa')
 }else if(process.env.SOLO_COCCARDE){

 // Calendario simulato, comprese la prima settimana del mese e la gara seguente.
 const names=['Brio','Dado','Milo','Riga','Zeta','Otto','Lupo','Remo','Tino','Vito']
 ids.forEach((id,i)=>Object.assign(players[id],{name:names[i],face:i?{cut:i*3,hair:i%4,beard:i%3}:players[id].face}))
 const awards={'mvp-a':'x0','defence-a':'x1','attack-a':'x0','keeper-b':'x5','playmaker-b':'x6'}
 const after={...game,pointsRule:'shared-31',done:true,scoring:6,score:[3,1],outcome:1,awardRule:'majority-sum',surveyEnabled:true,
  poll:{phase:'applied',awards},spotlight:awards,resultsAt:'2030-01-02T21:15:00Z',
  stats:Object.fromEntries(ids.map((id,i)=>[id,[i===0?2:i===1||i===6?1:0,i===0?1:0,0,0]]))}
 const past={...after,date:'2029-12-26',resultsAt:'2029-12-26T21:15:00Z',spotlight:{'mvp-a':'x0'},poll:{phase:'skipped',awards:{'mvp-a':'x0'}}}
 state.data.matches={game:after,old:past}
 await page.clock.setFixedTime(new Date('2030-01-03T09:00:00Z'))
 for(const width of [390,320,430]){
  await page.setViewportSize({width,height:844})
  await page.goto(path)
  await page.locator('.progression').waitFor()
  await page.waitForTimeout(1050)
  assert.equal(await page.locator('.growth-art strong').textContent(),'54')
  assert.equal(await page.locator('.growth-axes>div').count(),4)
  assert.ok(await page.locator('.growth-axes i').first().evaluate(el=>el.clientWidth>90))
  assert.equal(await page.locator('.growth-card .overall b').textContent(),'54')
  assert.match(await page.locator('.growth-axes').innerText(),/→/)
  await capture('crescita',width)
  await act('close')
  if(width===390){
   await act('account')
   await act('release-notes')
   assert.match(await page.locator('.progress-link').innerText(),/Ultima gara · [+]\d/)
   await capture('progressi',width)
   await page.locator('.progress-link').click()
   await page.locator('.progression').waitFor()
   await act('close')
  }
  await act('page 1')
  await page.locator('.seal.weekly').first().waitFor()
  assert.equal(await page.locator('.roster [data-act="profile x0"] .overall b').textContent(),'54')
  assert.equal(await page.locator('.roster .seal.monthly').count(),1)
  assert.match(await page.locator('.roster .seal.monthly').innerText(),/POTM · dic 29/i)
  await capture('coccarde',width)
  assert.equal(await page.locator('[name=order]').inputValue(),'rating')
  await act('page 3')
  assert.doesNotMatch(await page.locator('.standings').innerText(),/\d,\d/)
  await page.selectOption('[name=order]','name')
  await act('page 3')
  assert.equal(await page.locator('[name=order]').inputValue(),'name')
  await page.selectOption('[name=order]','goals')
  await act('page 1')
  await act('profile x0')
  await page.locator('[data-panel="1"]').click()
  await page.locator('.distinctions').waitFor()
  assert.match(await page.locator('.distinctions .monthly').innerText(),/dicembre 2029/i)
  await page.locator('[data-panel="0"]').click()
  assert.equal(await page.locator('.axis').count(),4)
  await page.locator('.rating-history summary').click()
  await page.locator('.rating-history td').first().waitFor()
  assert.equal(await page.locator('.rating-history tbody tr').first().locator('td').last().innerText(),'53,50')
  assert.match(await page.locator('.ovr-detail').innerText(),/53,50/)
  assert.equal(await page.locator('.distinctions>div').count(),3)
  await capture('riconoscimenti',width)
  await act('growth')
  await page.locator('.progression').waitFor()
  await act('close')
  await page.reload()
  await page.locator('.roster').waitFor()
  assert.equal(await page.locator('[name=order]').inputValue(),'goals')
  assert.equal(await page.locator('dialog[open]').count(),0)
  await page.evaluate(()=>localStorage.clear())
 }
 state.me='x7'
 await page.goto(path)
 await page.locator('.growth-art.down').waitFor()
 await page.waitForTimeout(1050)
 await capture('calo',430)
 await act('close')
 Object.assign(state,{admin:true,me:null})
 await page.goto(path)
 await page.locator('.growth-art.up').waitFor()
 await act('close')
 assert.deepEqual(errors,[])
 assert.deepEqual(writes,[])
 await page.evaluate(()=>localStorage.clear())
 Object.assign(state,{admin:false,me:'x0'})
 state.data.matches.game=game
 phase='open'
 await page.goto(path)
 await page.locator('dialog[data-ballot]').waitFor()
 assert.equal(await page.locator('.progression').count(),0)
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('undicesimo:esito:'))),false)
 console.log('OK riepilogo personale, calo, master in campo, coccarde e POTM a 320/390/430 px')

 }else{
 if(!process.env.SOLO_POST_PARTITA){
 manage=true
 Object.assign(state,{admin:true,me:null})
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:844})
  await page.goto(path+'&controllo='+width)
  await act('preflight')
  await page.locator('.checks').waitFor()
  const check=await page.locator('.checks').innerText()
  assert.match(check,/7 \/ 10/)
  assert.match(check,/21:30/)
  assert.match(await page.locator('dialog').innerText(),/Da invitare/)
  await capture('prepartita',width)
  await act('invites')
  await page.locator('.linked-list summary').click()
  await page.locator('[data-linked="0"]').click()
  assert.equal(await page.locator('[data-act=recover-link]').count(),0)
  await act('invites')
  await page.locator('.linked-list summary').click()
  await capture('accessi',width)
  await page.locator('[data-linked="1"]').click()
  await capture('accesso-attivo',width)
  await act('password-link')
  await capture('password-master',width)
  await act('invites')
  await page.locator('.linked-list summary').click()
  await page.locator('[data-linked="1"]').click()
  await page.locator('.linked-list summary').click()
  await act('recover-link')
  await capture('recupero',width)
  await page.locator('dialog .primary').click()
  assert.deepEqual(recoveries,[])
  await act('close')
 }
 for(const op of ['remove-link','recover-link']){
  await act('account')
  await act('invites')
  await page.locator('.linked-list summary').click()
  await page.locator('[data-linked="1"]').click()
  await page.locator('.linked-list summary').click()
  await act(op)
  await page.locator('.verify-access input').check()
  await page.locator('dialog .primary').evaluate(button=>{button.click();button.click()})
  if(op==='recover-link'){
   const message=await page.locator('dialog textarea').inputValue()
   assert.match(message,/Esci e continua/)
   assert.match(message,/gruppo=2#invito\/[0-9a-f]{64}/)
  }else await page.locator('.linked-list').waitFor()
  await act('close')
 }
 assert.deepEqual(recoveries,['scollega','recupera'])
 const manageOne=async()=>{
  await act('account')
  await act('invites')
  await page.locator('.linked-list summary').click()
  await page.locator('[data-linked="1"]').click()
 }
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'share',{configurable:true,value:async({text})=>{window.sharedReset=text}})
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedReset=text}}})
 })
 const issueLink=async()=>{
  await manageOne()
  await act('password-link')
  await page.fill('dialog [name=current]','Master!8')
  await page.locator('dialog .primary').click()
  const message=await page.locator('dialog textarea').inputValue()
  assert.ok(message.includes('\nNome utente\nmare.2\n\n'))
  await page.locator('dialog [data-copy]').click()
  await page.locator('dialog [data-send]').click()
  assert.equal(await page.evaluate(()=>window.copiedReset),message)
  assert.equal(await page.evaluate(()=>window.sharedReset),message)
  assert.doesNotMatch(message,/Master!8/)
  const link=message.match(/https:[^ ]+?gruppo=2#recupero\/[a-f0-9]{64}/)[0]
  await act('close')
  return link
 }
 await issueLink()
 await manageOne()
 await act('password-revoke')
 await page.locator('dialog .primary').click()
 await page.locator('dialog').waitFor({state:'hidden'})
 assert.equal(resetHash,null)
 const resetLink=await issueLink()
 await page.evaluate(()=>{delete navigator.clipboard;delete navigator.share})
 phase='open'
 Object.assign(state,{admin:false,me:'x1'})
 await page.goto(resetLink)
 await act('logout')
 await page.getByRole('heading',{name:'Reimposta la password'}).waitFor()
 assert.deepEqual(await page.locator('.signin button,.signin a').allTextContents(),['Salva nuova password'])
 const previousName=page.locator('.signin [name=username]')
 await previousName.fill('mare.2.')
 await previousName.blur()
 assert.equal(await previousName.inputValue(),'mare.2')
 assert.match(await page.locator('.signin [role=status]').innerText(),/punto finale/)
 assert.equal(resetCalls,0)
 await page.fill('[name=password]','Rosa!10')
 await page.fill('[name=confirm]','Rosa!11')
 await page.click('.signin .primary')
 await page.locator('.signin [role=alert]:not(:empty)').waitFor()
 assert.equal(resetCalls,0)
 await page.fill('[name=confirm]','Rosa!10')
 await capture('password-giocatore',430)
 await page.click('.signin .primary')
 await page.locator('#login-password').waitFor()
 assert.equal(anonymous,true)
 assert.equal(new URL(page.url()).hash,'')
 assert.equal(await page.inputValue('[name=username]'),'mare.2')
 assert.equal(await page.inputValue('#login-password'),'')
 assert.match(await page.locator('.signin [role=status]').innerText(),/Password aggiornata/)
 await page.fill('#login-password','Rosa!10')
 await page.click('.signin .primary')
 await page.locator('dialog[data-ballot][open]').waitFor()
 assert.equal(new URL(page.url()).hash,'')
 assert.match(await page.locator('dialog .final-lead b').innerText(),/Ala 1 · Bianchi/)
 assert.equal(await page.locator('dialog option[value=x1]').count(),0)
 assert.equal(resetCalls,1)
 assert.equal(submitted,0)
 assert.deepEqual(recoveries,['scollega','recupera'])
 phase='waiting'
 console.log('OK link privato, revoca, nuova password, login esplicito e ritorno al voto')
 Object.assign(state,{admin:false,me:'x0'})
 await page.addInitScript(()=>{
  if(location.search.includes('avvisi='))
   Object.defineProperty(window,'Notification',{configurable:true,value:{permission:location.search.includes('avvisi=0')?'denied':'default'}})
 })
 await page.goto(path+'&avvisi=0')
 await page.locator('.hero').waitFor()
 assert.equal(await page.locator('.notice-tip').count(),0)
 await page.goto(path+'&avvisi=1')
 await page.locator('.notice-tip').waitFor()
 assert.equal(await page.locator('[data-act=preflight]').count(),0)
 await capture('suggerimento',430)
 await act('hide-notice')
 await page.reload()
 await page.locator('.hero').waitFor()
 assert.equal(await page.locator('.notice-tip').count(),0)
 await page.evaluate(()=>localStorage.clear())
 assert.deepEqual(writes,[])
 assert.deepEqual(errors,[])
 manage=false
 console.log('OK prepartita, accessi protetti, recupero, conferma e suggerimento notifiche')
 if(process.env.SOLO_GESTIONE){
  await browser.close()
  process.exit(0)
 }
 // Figurine con preferenza, senza preferenza e con soprannome identico al nome della rosa.
 const savePlayers=structuredClone(players)
 const saveMatches=structuredClone(state.data.matches)
 const labels=['Freccia','Blu','Alba','Corvo','Geco','Drago','Iris','Milo','Nilo','Zen']
 for(const [i,id] of ids.entries())Object.assign(players[id],{name:i===0?'Ambra':labels[i],
   nickname:i===0?'Freccia':i===1?'Blu':'',role:['Centrocampista','Da definire','Difensore','Attaccante'][i%4],
   username:'riservato.'+i,face:i===1?undefined:{cut:i+1,beard:i%3,hat:0}})
 for(let i=1;i<=3;i++)state.data.matches['valutata'+i]={...old,date:'2029-12-0'+i,poll:{phase:'skipped',awards:{'defence-a':'x0'}}}
 Object.assign(state,{admin:false,me:'x0'})
 for(const w of [320,390,430]){
  await page.setViewportSize({width:w,height:844})
  await page.goto(path+'&prova='+w+'#giocatori')
  const roster=page.locator('.roster')
  await roster.waitFor()
  assert.doesNotMatch(await roster.innerHTML(),/Ambra|riservato/)
  assert.equal(await page.locator('header .account b').textContent(),'Freccia')
  assert.equal(await roster.locator('[data-act="profile x0"] .player-name').textContent(),'Freccia')
  assert.equal(await roster.locator('[data-act="profile x0"] .player-role').textContent(),'Centrocampista')
  assert.equal(await roster.locator('[data-act="profile x1"] .player-role').textContent(),'Ruolo da definire')
  assert.equal(await roster.locator('[data-act="profile x2"] .player-role').textContent(),'Difensore')
  assert.equal(await roster.locator('.player-name').first().textContent(),'Alba')
  await capture('album-ruoli',w)
  await page.selectOption('[name=filterRole]','Centrocampista')
  await act('profile x0')
  await page.locator('.profile-roles').waitFor()
  assert.deepEqual(await page.locator('.profile-roles dd').allTextContents(),['Centrocampista','Difensore'])
  assert.doesNotMatch(await page.locator('dialog').innerHTML(),/Ambra|riservato/)
  await capture('scheda-ruoli',w)
  await act('close')
 }
 for(const id of ids)players[id]=savePlayers[id]
 state.data.matches=saveMatches
 assert.deepEqual(writes,[])
 assert.deepEqual(errors,[])
 console.log('OK identità pubblica, soprannome, preferenza e ruolo effettivo a 320/390/430 px')
 if(process.env.SOLO_RUOLI){
  await browser.close()
  process.exit(0)
 }
 }
 await page.setViewportSize({width:390,height:844})
 await page.goto(path)
 await page.locator('.hero').waitFor()
 assert.equal(await page.locator('dialog[open]').count(),0)
 phase='open'
 const refresh=()=>page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
 await refresh()
 const ballot=page.locator('dialog[data-ballot][open]')
 await ballot.waitFor()
 await page.keyboard.press('Escape')
 assert.equal(await ballot.isVisible(),true)
 assert.equal(await ballot.locator('select').count(),10)
 assert.equal(await ballot.locator('option[value=x0]').count(),0)
 assert.equal(await ballot.locator('input').count(),0)
 const submit=()=>page.locator('dialog[open] form>button:not([type=button])').click()
 const pick=()=>page.selectOption('dialog [name=mvp-a]','x1')
 await submit()
 await page.locator('dialog .error').waitFor()
 await pick()
 await page.selectOption('dialog [name=mvp-b]','x6')
 await page.locator('dialog').evaluate(el=>{el.scrollTop=0;el.querySelector('.error')?.remove()})
 await capture('voto',390)
 await submit()
 await page.locator('dialog .choices').waitFor()
 assert.equal(submitted,0)
 assert.equal(await ballot.locator('.choices tbody tr').count(),5)
 await capture('riepilogo-voti',390)
 await ballot.locator('.revise').click()
 assert.equal(await ballot.locator('[name=mvp-b]').inputValue(),'x6')
 await page.selectOption('dialog [name=mvp-b]','x7')
 await submit()
 assert.equal(submitted,0)
 await submit()
 await ballot.waitFor({state:'hidden'})
 await page.reload()
 await page.locator('.receipt').waitFor()
 assert.equal(submitted,1)
 await act('receipt')
 assert.match(await page.locator('dialog .choices').innerText(),/Ala 7/)
 assert.equal(await page.locator('dialog select, dialog input, dialog button:not([type=button])').count(),0)
 await act('close')
 assert.equal(await page.locator('.hero [data-act=yes]').count(),0)
 await capture('conclusa',390)
 assert.equal(await page.locator('.missing-votes').count(),0)
 assert.equal(await page.locator('[data-act=result]').count(),0)
 Object.assign(state,{admin:true,me:null})
 await page.reload()
 await page.getByText('Hai già votato',{exact:false}).waitFor()
 const remaining=page.locator('.final-progress .missing-votes')
 showPending=false
 await refresh()
 await remaining.waitFor({state:'hidden'})
 showPending=true;submitted=9;active=9
 await refresh()
 await remaining.getByText('Ala 9').waitFor()
 assert.match(await remaining.innerText(),/Accesso da verificare/)
 assert.equal(await remaining.locator('[data-act=copy-vote]').count(),0)
 assert.equal(await remaining.locator('[data-act=invites]').count(),1)
 assert.equal(await page.locator('.vote-impact a').count(),0)
 assert.match(await page.locator('.vote-impact').innerText(),/Tutti gli attivi hanno votato/)
 active=10
 await refresh()
 await remaining.getByText('In attesa del voto',{exact:false}).waitFor()
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.copiedVote=t}}}))
 await act('copy-vote')
 assert.equal(await page.evaluate(()=>window.copiedVote),path+'#vota/game')
 await page.evaluate(()=>{delete navigator.clipboard})
 submitted=10
 await refresh()
 await page.locator('.votes-complete').waitFor()
 assert.equal(await remaining.count(),0)
 assert.equal(await page.locator('.award-board').count(),0)
 assert.match(await page.locator('.final-progress').innerText(),/Referto e chiusura/)
 active=7;voted=false;submitted=4
 await refresh()
 await act('live-vote')
 await pick()
 await submit()
 await submit()
 await page.getByText('5/10 schede',{exact:false}).first().waitFor()
 assert.deepEqual(await remaining.locator('li').allTextContents(),['Ala 5','Ala 6','Ala 7','Ala 8','Ala 9'])
 for(const width of [320,430,390]){
  await page.setViewportSize({width,height:844})
  await page.locator('.final-progress').evaluate(el=>el.scrollIntoView({block:'center'}))
  await capture('mancanti',width)
 }
 console.log('OK elenco riservato, accessi da verificare, link, aggiornamento e dieci voti')
 await capture('master',390)
 await act('account')
 await act('simulate')
 await pick()
 await page.selectOption('dialog [name=mvp-b]','x6')
 await capture('simulazione',390)
 await submit()
 await page.locator('dialog .sim-row input').first().fill('2')
 await submit()
 await page.locator('dialog .with').click()
 await capture('premi',390)
 await page.locator('dialog .growth-demo').click()
 await page.locator('.progression').waitFor()
 await page.locator('.progression .prev').click()
 await page.locator('dialog .image').click()
 await page.locator('.summary-dialog img').waitFor({timeout:30000})
 const testImage=await page.locator('.summary-dialog img').evaluate(async img=>{
  await img.decode()
  const canvas=document.createElement('canvas')
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
  canvas.getContext('2d').drawImage(img,0,0)
  return canvas.toDataURL()
 })
 assert.match(testImage,/^data:image\/png;base64,/)
 if(process.env.CAPTURES)await writeFile(process.env.CAPTURES+'/finale.png',Buffer.from(testImage.split(',')[1],'base64'))
 await page.locator('.summary-dialog button').first().click()
 await act('close')
 assert.deepEqual(writes,[])
 assert.equal(closed,false)
 assert.equal(submitted,5)
 await act('new')
 await submit()
 await page.locator('.past-vote').waitFor()
 const nextId=state.data.active
 assert.notEqual(nextId,'game')
 assert.equal(state.responses[nextId],undefined)
 await page.evaluate(()=>window.scrollTo(0,0))
 await capture('prossima',390)
 Object.assign(state,{admin:false,me:'x0'})
 await page.goto(path+'#vota/game')
 await page.reload()
 await page.locator('.receipt').waitFor()
 assert.equal(await page.locator('[data-act=new]').count(),0)
 Object.assign(state,{admin:true,me:null})
 await page.goto(path)
 await page.reload()
 await act('match game')
 await page.locator('.final-progress').waitFor()
 await act('result')
 await act('detailed')
 await page.locator('dialog input[name=x0-0]').fill('1')
 await submit()
 await page.locator('.revise').waitFor()
 assert.equal(closed,false)
 assert.equal(await page.locator('dialog .missing-votes li').count(),5)
 assert.equal(await page.locator('.award-board').count(),0)
 assert.match(await page.locator('dialog').innerText(),/Chiudi il voto e vai ai premi/)
 await capture('conferma',390)
 await submit()
 await page.locator('dialog [name=keeper-a]').waitFor()
 assert.equal(await page.locator('.award-status.tied').count(),2)
 const board=page.locator('dialog .award-board')
 assert.equal(await board.locator('tbody tr').count(),5)
 assert.equal(await board.locator('tbody td').count(),10)
 assert.equal(await board.locator('[data-award]').count(),3)
 assert.match(await board.innerText(),/Ala 1/)
 assert.match(await board.innerText(),/Nessun premio/)
 assert.match(await page.locator('#status-keeper-b').innerText(),/Ala 5/)
 assert.equal(await page.locator('#status-keeper-a li b').filter({hasText:'2 su 7'}).count(),3)
 assert.match(await page.locator('#status-keeper-b').innerText(),/5 su 9/)
 assert.match(await page.locator('#award-keeper-b option[value=x5]').innerText(),/4 su 9/)
 assert.match(await page.locator('#status-attack-b').innerText(),/0,15/)
 for(const width of [320,430,390]){
  await page.setViewportSize({width,height:844})
  assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await capture('dubbi',width)
 }
 assert.equal(await page.locator('[data-act="survey-confirm assegna"]').count(),0)
 await page.getByText('Decidi più tardi',{exact:true}).click()
 assert.equal(decided,false)
 await act('page 0')
 await page.locator('.past-vote').filter({hasText:'Premi e bonus da confermare'}).waitFor()
 await act('match game')
 assert.equal(await page.locator('[data-act=survey]').count(),1)
 offlineAwards=true
 await act('survey')
 await page.getByText('Connessione interrotta').waitFor()
 offlineAwards=false
 await page.getByRole('button',{name:'Riprova',exact:true}).click()
 await board.locator('[data-award=keeper-a]').click()
 assert.equal(await page.evaluate(()=>document.activeElement.id),'award-keeper-a')
 assert.equal(await page.locator('#award-keeper-a option[value^=\":pair\"]').count(),3)
 await page.selectOption('#award-keeper-a',':skip')
 assert.equal(await page.locator('dialog [name=seal-keeper]').isVisible(),false)
 await page.selectOption('dialog [name=keeper-b]','x5')
 assert.equal(await page.locator('dialog [name=seal-keeper]').isVisible(),false)
 await page.selectOption('dialog [name=attack-b]',':pair')
 await submit()
 await page.locator('[data-act="survey-confirm assegna"]').waitFor()
 assert.equal(decided,true)
 assert.equal(closed,true)
 await page.evaluate(()=>{
  Object.defineProperties(navigator,{canShare:{value:()=>true,configurable:true},share:{value:async()=>{},configurable:true}})
 })
 const review=page.locator('dialog .award-review')
 assert.equal(await review.locator('.points-team b').count(),10)
 assert.equal(await board.locator('tbody td').count(),10)
 assert.equal(await board.locator('button').count(),0)
 assert.match(await review.innerText(),/Ala 6 \/ Ala 7/)
 for(const proposed of [true,false]){
  if(!proposed){
   await act('survey-confirm assegna')
   await submit()
   await review.getByText('Punti definitivi').waitFor()
   assert.equal(await board.locator('tbody td').count(),10)
  }
  await review.locator('[data-act=share]').click()
  const panel=page.locator('.summary-dialog')
  await panel.locator('img').waitFor()
  await panel.locator('img').evaluate(img=>img.decode())
  const sizes=await panel.locator('.summary-buttons>*').evaluateAll(els=>els.map(el=>[el.offsetWidth,el.offsetHeight]))
  assert.deepEqual(sizes[0],sizes[1])
  assert.equal((await panel.locator('a').getAttribute('download')).includes('provvisorio'),proposed)
  assert.equal(state.data.matches.game.poll.phase,proposed?'closed':'applied')
  await capture(proposed?'proposta':'definitiva',390)
  await panel.locator('.line button').click()
 }
 await page.evaluate(()=>{delete navigator.canShare;delete navigator.share})
 await review.locator('[data-act=share]').waitFor()
 await page.locator('dialog[open]>.line button').click()
 assert.deepEqual(errors,[])
 assert.equal(state.data.active,nextId)
 await act('page 0')
 assert.equal(await page.locator('.past-vote').count(),0)
 await act('page 2')
 await act('match game')
 await act('survey')
 await review.getByText('Punti definitivi').waitFor()
 assert.equal(await board.locator('tbody tr').count(),5)
 assert.equal(await board.locator('button').count(),0)
 await act('close')
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('undicesimo:scheda:'))),false)
 state.data.active='game'
 delete state.data.matches[nextId]
 state.data.matches.game=game
 phase='waiting';voted=false;submitted=0
 console.log('OK voto automatico, scheda unica, simulazione isolata, PNG e chiusura del master')
 if(process.env.SOLO_POST_PARTITA){
  await browser.close()
  process.exit(0)
 }
 // Il documento successivo simula una versione appena pubblicata.
 for(const admin of [false,true]){
  Object.assign(state,{admin,me:admin?null:'x0'})
  const width=admin?390:320
  const path=base+(admin?'gruppo.html':'')+'?gruppo=2'
  await page.setViewportSize({width,height:844})
  await page.goto(path)
  await act('page 2')
  if(admin)await act('match old')
  await page.evaluate(()=>{
   localStorage.setItem('test-sessione','presente')
   sessionStorage.setItem('test-dati','presenti')
  })
  await act('account')
  await page.locator('details.account-block').filter({hasText:'Accesso e applicazione'}).locator('summary').click()
  const update=page.locator('[data-act=update-app]')
  await update.scrollIntoViewIfNeeded()
  await capture(admin?'aggiorna-master':'aggiorna-giocatore',width)
  let offline=true,documents=0
  const handle=async route=>{
   if(offline)return route.abort()
   if(route.request().isNavigationRequest())documents++
   const html=await readFile(admin?'gruppo.html':'index.html','utf8')
   return route.fulfill({contentType:'text/html',body:html.replace(/app\.js\?v=[\d.]+/,'app.js?v=99.9')})
  }
  await page.route(/aggiorna=/,handle)
  await update.click()
  await page.locator('dialog .error').waitFor()
  assert.equal(await update.isEnabled(),true)
  assert.equal(documents,0)
  offline=false
  await update.click()
  await page.getByText('App ricaricata · v99.9').waitFor()
  assert.equal(documents,1)
  assert.equal(page.url(),path+(admin?'#old':''))
  assert.equal(await page.locator('nav .on').getAttribute('data-act'),admin?'page 0':'page 2')
  if(admin)await page.locator('.grid.presenze').waitFor()
  assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('test-sessione'),sessionStorage.getItem('test-dati')]),['presente','presenti'])
  await page.unroute(/aggiorna=/,handle)
 }
 assert.equal(writes.length,0)
 assert.deepEqual(errors,[])
 console.log('OK aggiornamento con sessione simulata, errore di rete, nuova versione, gruppo, scheda e gara')
 if(process.env.SOLO_AGGIORNAMENTO){
  await browser.close()
  process.exit(0)
 }
 // Rientro da una lista lunga a Partite, con area dei gesti e rotazione simulate.
 const verifyBar=async()=>{
  const geometry=await page.evaluate(()=>{
   const bar=document.querySelector('nav').getBoundingClientRect()
   const main=document.querySelector('main')
   const last=document.querySelector('footer').getBoundingClientRect()
   const tabs=[...document.querySelectorAll('nav button')]
   return {gap:innerHeight-bar.bottom,overlap:main.getBoundingClientRect().bottom-bar.top,
    safe:bar.bottom-tabs[0].getBoundingClientRect().bottom,
    root:document.scrollingElement.scrollHeight-innerHeight,scrollY,top:main.scrollTop,
    end:last.bottom-bar.top,all:tabs.every(b=>{
     const r=b.getBoundingClientRect()
     return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })}
  })
  for(const key of ['gap','overlap','root','scrollY'])assert.ok(Math.abs(geometry[key])<=1,key+' '+JSON.stringify(geometry))
  assert.ok(Math.abs(geometry.safe-34)<=1)
  assert.ok(geometry.all)
  return geometry
 }
 for(const admin of [false,true]){
  Object.assign(state,{admin,me:admin?null:'x0'})
  await page.setViewportSize({width:390,height:844})
  await page.goto(base+'?gruppo=2')
  await page.locator('.hero').waitFor()
  await page.addStyleTag({content:'body{--inset-fondo:34px!important}'})
  for(const [width,height] of [[390,844],[390,715],[844,390],[320,640],[430,932]]){
   await page.setViewportSize({width,height})
   await act('page 1')
   await page.locator('main').evaluate(el=>el.scrollTop=el.scrollHeight)
   const end=await verifyBar()
   assert.ok(end.top>0&&end.end<=0)
   await act('page 2')
   assert.equal((await verifyBar()).top,0)
   if(width===390&&height===844)await capture(admin?'barra-master':'barra-giocatore',width)
   await act('match old')
   assert.equal((await verifyBar()).top,0)
   await act('page 2')
   await verifyBar()
  }
 }
 if(process.env.SOLO_BARRA){
  assert.deepEqual(errors,[])
  console.log('OK barra mobile',browser.version())
  await browser.close()
  process.exit(0)
 }
 await checkRegistration()
 if(process.env.SOLO_INVITI){
  assert.deepEqual(errors,[])
  console.log('OK inviti',browser.version())
  await browser.close()
  process.exit(0)
 }
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:810})
  for(const admin of [true,false]){
   Object.assign(state,{admin,me:admin?null:'x0'})
   await page.goto(base+'?gruppo=2')
   await page.locator('.hero').waitFor()
   await capture(admin?'master':'giocatore',width)
   assert.match(await page.locator('.player[data-act="profile x9"]').getAttribute('aria-label'),/–$/)
   const sizes=await page.locator('.actions button').evaluateAll(bs=>bs.map(b=>[b.offsetWidth,b.offsetHeight,b.offsetTop]))
   const actions=page.locator('.hero .actions button')
   const keys=await actions.evaluateAll(bs=>bs.map(b=>b.dataset.act))
   if(admin)assert.deepEqual(keys,['result','share'])
   else{
    assert.deepEqual(keys,['change-answer','share'])
    assert.ok(await page.locator('.hero .actions .my-answer.yes').isVisible())
   }
   assert.equal(sizes.length,2)
   assert.ok(sizes.every(a=>a.every((n,i)=>Math.abs(n-sizes[0][i])<=1)),JSON.stringify(sizes))
   if(admin){
    await act('modify')
    await capture('data',width)
    for(const type of ['date','time'])assert.equal(await page.locator('[name='+type+']').getAttribute('type'),type)
    await act('close')
    await act('account')
    await act('groups')
    await capture('gruppi',width)
    await act('clubEdit')
    await capture('preferenze',width)
    await act('groups')
    await act('clubAdd')
    await capture('assegna',width)
    await act('close')
    await act('page 1')
    await act('edit')
    assert.equal(await page.locator('[name=weight],[name=height],[name=quality],[name=role]').count(),0)
    await act('close')
    continue
   }
   await act('page 2')
   await capture('storico',width)
   await act('match old')
   await act('page 2')
   await act('page 1')
   await act('profile x0')
   await capture('profilo',width)
   const portrait=page.locator('.featured .portrait')
   const before=await portrait.screenshot()
   assert.ok(before.length>800)
   await page.locator('dialog').evaluate(async d=>{
    for(let i=0;i<20;i++){
     d.scrollTop=i%2?0:d.scrollHeight
     await new Promise(resolve=>requestAnimationFrame(resolve))
    }
   })
   const after=await portrait.screenshot()
   assert.ok(after.equals(before),'Avatar cambiato durante lo scorrimento')
   await act('close')
   await act('profile x0')
   await page.locator('.slides button:last-child').click()
   await page.locator('.slides .prev').click()
   await act('personal x0')
   await capture('maglia',width)
   const field=page.locator('[name=number]')
   assert.equal(await field.getAttribute('inputmode'),'numeric')
   await field.fill('2')
   assert.equal(await field.evaluate(e=>e.checkValidity()),false)
   await field.fill('27')
   await page.locator('[name=role]').selectOption('Difensore')
   await page.locator('[name=age]').fill('30')
   await page.getByRole('button',{name:'Salva scheda'}).click()
   await page.locator('.identity').waitFor()
   assert.equal(players.x0.number,27)
   assert.equal(players.x0.age,30)
   assert.equal(players.x0.role,'Difensore')
   await act('close')
  }
 }
 // Eccedenza, selezione del master, conferma e cambio nel gruppo simulato.
 Object.assign(state,{admin:true,me:null,teamRules:[]})
 Object.assign(players,{x10:{name:'Milo',base:50,role:'Da definire',number:40},x11:{name:'Lio',base:50,role:'Difensore',number:41}})
 await page.setViewportSize({width:390,height:850})
 await page.goto(base+'?gruppo=2')
 await act('alert teams')
 await page.getByText('Invia notifica',{exact:true}).waitFor()
 await act('close')
 await act('view presenze')
 await act('paste-attendance')
 await page.getByLabel('Presenti',{exact:true}).fill(Object.values(players).map(p=>p.name).join('\n'))
 await page.getByText('Vedi le squadre',{exact:true}).click()
 await page.getByText('Titolari e riserve',{exact:true}).waitFor()
 await capture('scelta',390)
 await page.locator('.pick-bench input').first().uncheck()
 await page.locator('.pick-bench input').last().check()
 await page.getByText('Vedi le squadre',{exact:true}).click()
 await page.getByText('Prepara le squadre',{exact:true}).waitFor()
 assert.equal(confirmations.length,0)
 await page.locator('.publish-review').click()
 await page.getByText('Pubblica squadre',{exact:true}).click()
 await page.locator('dialog').waitFor({state:'hidden'})
 assert.deepEqual(confirmations[0].bench,['x0','x10'])
 await act('view presenze')
 await page.evaluate(()=>{document.querySelector('#toast').textContent=''})
 await capture('riserve',390)
 await act('promotion')
 await page.locator('select[name=out]').selectOption('x1')
 await page.getByText('Conferma cambio',{exact:true}).click()
 await page.locator('dialog').waitFor({state:'hidden'})
 assert.deepEqual(confirmations[1].bench,['x10'])
 assert.equal(confirmations[1].outgoing,'x1')
 await act('page 2')
 await page.locator('summary').first().click()
 await page.evaluate(()=>{document.querySelector('#toast').textContent=''})
 await capture('equilibrio',390)
 await act('page 1')
 await act('profile x0')
 await act('pairs x0')
 await page.locator('[name=peer]').selectOption('x1')
 await capture('intesa',390)
 await act('close')
 const png=await page.evaluate(async({game,players})=>{
  const {matchSummary,summaryFile}=await import('./riepilogo.mjs?v=24')
  const s=matchSummary({...game,done:true,scoring:6,score:[4,3],
   stats:{x0:[2,0],x1:[1,1],x2:[1,0],x3:[0,1],x4:[0,0],x5:[3,0],x6:[0,0],x7:[0,1],x8:[0,0],x9:[0,1]},
   poll:{phase:'applied',awards:{'mvp-a':'x0','mvp-b':'x5','attack-a':'x0','attack-b':'x5','keeper-a':'x2','defence-b':'x6','playmaker-a':'x3'}}},players)
  const file=await summaryFile(s)
  return new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(file)})
 },{game:old,players})
 assert.ok(png.startsWith('data:image/png;base64,'))
 if(process.env.CAPTURES)await writeFile(process.env.CAPTURES+'/premi.png',Buffer.from(png.split(',')[1],'base64'))
 // Simula le API della PWA senza permessi reali e senza registrare dispositivi.
 Object.assign(state,{admin:false,me:'x0'})
 await page.addInitScript(()=>{
  let device=null
  const pushManager={getSubscription:async()=>device,subscribe:async()=>device={endpoint:'https://esempio.test/demo'}}
  Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve({pushManager}),register:async()=>{}}})
  Object.defineProperty(window,'PushManager',{value:{}})
  Object.defineProperty(window,'Notification',{value:{requestPermission:async()=>'granted'}})
  Object.defineProperty(window,'matchMedia',{value:()=>({matches:true})})
 })
 let enabled=false
 const calls=[]
 await page.exposeFunction('alerts',({gid,op})=>{
  calls.push([gid,op])
  if(op==='on'||op==='off')enabled=op==='on'
  return {data:{enabled,key:'YWJj'}}
 })
 // Torna dalla pagina #giocatori alla gara, dove compare il suggerimento.
 await page.goto(path+'&notifiche=1')
 await page.locator('.notice-tip').waitFor()
 assert.deepEqual(calls,[])
 for(const label of ['Attiva','Disattiva']){
  if(label==='Disattiva')await act('account')
  await act('devices')
  await page.getByText(label+' su questo dispositivo',{exact:true}).click()
  await page.locator('dialog').waitFor({state:'hidden'})
 }
 assert.equal(await page.locator('.notice-tip').count(),0)
 assert.deepEqual(calls,[[2,'state'],[2,'on'],[2,'state'],[2,'off']])
 await page.goto(base+'?gruppo=3')
 await page.getByText('Apri il mio gruppo').click()
 await page.locator('.hero').waitFor()
 assert.equal(new URL(page.url()).searchParams.get('gruppo'),'2')
 Object.assign(state,{admin:true,me:null,data:{players:{},matches:{}},linked:[]})
 await page.reload()
 await page.getByText('Prepara la rosa').waitFor()
 await act('groups')
 await act('switch 1')
 await page.waitForURL('**/?gruppo=1')
 assert.equal(writes.length,1)
 assert.deepEqual(errors,[])
 console.log('OK',browser.version(),'inviti, registrazione, scorrimento avatar, storico, allineamento giocatore e master, gruppi e profilo a 320/390/430 px, riserve, intesa, equilibrio, PNG e consenso push simulato')
 }
}finally{await browser.close()}
