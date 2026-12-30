// Trasporto locale, nessun accesso a servizi esterni.
import {chromium,webkit} from 'playwright-core'
import assert from 'node:assert/strict'
import {rosterLink,readCounts} from '../polso-core.mjs'
import {readFile} from 'node:fs/promises'
const browser=process.env.WEBKIT?await webkit.launch({executablePath:webkit.executablePath()}):await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:198,height:240}})
 page.setDefaultTimeout(5000)
 await page.route('**/*',async r=>{
  const file=new URL(r.request().url()).pathname.slice(1)
  if(file==='config.js')return r.fulfill({contentType:'text/javascript',body:'export const supabaseConfig={url:location.origin,key:"prova"}'})
  if(!/^(polso[.](html|css|mjs)|polso-core.mjs|stadio.mjs|vendor\/qrcode.mjs)$/.test(file))return r.abort()
  if(file==='vendor/qrcode.mjs'){
   const src=await readFile(file,'utf8')
   return r.fulfill({contentType:'text/javascript',body:src.replace('function(data, mode) {','function(data, mode) { window.qrData=data;')})
  }
  const type=file.endsWith('html')?'html':file.endsWith('css')?'css':'javascript'
  return r.fulfill({contentType:'text/'+type,body:await readFile(file)})
 })
 await page.addInitScript(()=>{
  window.sounds=[]
  window.AudioContext=undefined
  window.Audio=class{
   constructor(file){this.file=file;this.src=file}
   play(){
    window.sounds.push(this.file.startsWith('blob:')?'voce':this.file)
    this.timer=setTimeout(()=>this.onended?.(),30)
    return Promise.resolve()
   }
   pause(){clearTimeout(this.timer)}
  }
  if(location.search==='?soloInvio'){window.WebSocket=undefined;return}
  window.WebSocket=class{
   constructor(){window.ws=this;this.readyState=1;setTimeout(()=>this.onopen(),0)}
   close(){this.readyState=3}
   message(msg){this.onmessage({data:JSON.stringify(msg)})}
   send(raw){
    const {topic,event,payload,ref}=JSON.parse(raw)
    if(event==='phx_join')this.message({topic,event:'phx_reply',payload:{status:'ok'},ref})
    if(event==='broadcast'&&window.receive){
     if(window.offline)return
     window.latest=payload.payload
     window.receive(payload.payload)
     window.receive(payload.payload)
    }
   }
  }
 })
 await page.goto('https://esempio.test/polso.html#stadio/'+'a'.repeat(48)+'/prova')
 await page.evaluate(async()=>{
  const dialog=document.createElement('dialog')
  document.body.append(dialog)
  dialog.innerHTML='<section class="stadium"></section>'
  dialog.open=true
  dialog.style.display='none'
  const {stadium}=await import('./stadio.mjs')
  stadium(dialog,null,1,(_,receive,ready)=>{
   window.receive=receive
   ready(true)
   const close=()=>{}
   close.publish=payload=>!window.dropTimer&&ws.message({topic:'realtime:stadio-'+'a'.repeat(48),event:'broadcast',payload:{event:'timer',payload}})
   return close
  },()=>true)
  dialog.querySelector('[data-s=unlock]').click()
 })
 const tap=k=>page.locator('[data-key="'+k+'"]').click()
 const cmd=async k=>{await tap('stadium');await tap('audio-'+k)}
 const text=async t=>page.locator('.timer').filter({hasText:t}).waitFor()
 await text('Pronto')
 const clock=page.locator('.timer')
 const visible=async()=>{
  assert.equal(await clock.count(),1)
  const rect=await clock.boundingBox()
  assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=page.viewportSize().height)
  assert.ok(await clock.evaluate(el=>el.scrollWidth<=el.clientWidth))
 }
 await page.setViewportSize({width:162,height:197})
 await visible()
 assert.equal(await clock.locator('.elapsed').textContent(),'00:00')
 await tap('summary')
 await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
 await visible()
 await page.locator('[data-key="back"]').first().click()
 await page.setViewportSize({width:198,height:240})
 await page.evaluate(()=>{
  window.sounds=[]
  document.querySelector('[data-s=change]').click()
 })
 assert.deepEqual(await page.evaluate(()=>sounds),['calcio-cambio.mp3'])
 await page.evaluate(()=>window.sounds=[])
 await tap('stadium')
 await visible()
 await page.evaluate(()=>window.dropTimer=true)
 await tap('audio-start')
 await text('Stima')
 await page.waitForFunction(()=>document.querySelector('.elapsed').textContent!=='00:00')
 await visible()
 await page.evaluate(()=>window.dropTimer=false)
 await tap('stadium')
 await tap('reconnect')
 await page.waitForFunction(()=>!document.querySelector('.timer').textContent.includes('Stima'))
 await text('Cambio')
 await page.locator('[data-key="back"]').first().click()
 assert.deepEqual(await page.evaluate(()=>sounds),['calcio-inizio.mp3'])
 // Verifica anche il ritorno dal telefono senza stima locale.
 await page.evaluate(()=>document.querySelector('[data-s=pause]').click())
 await text('Pausa')
 await page.evaluate(()=>document.querySelector('[data-s=resume]').click())
 await text('Cambio')
 await cmd('pause')
 await text('Pausa')
 await visible()
 await cmd('resume')
 await text('Cambio')
 assert.deepEqual(await page.evaluate(()=>sounds),['calcio-inizio.mp3'])
 await page.evaluate(()=>window.sounds=[])
 await tap('p0')
 await visible()
 await tap('e0')
 await page.waitForFunction(()=>window.latest.action==='goal')
 assert.deepEqual(await page.evaluate(()=>sounds),['gol.mp3'])
 const log=await page.evaluate(()=>window.latest.log)
 assert.deepEqual(log.events,[0])
 assert.ok(Number.isInteger(log.times[0])&&log.times[0]<20)
 await tap('p1')
 await tap('e3')
 await page.waitForFunction(()=>window.latest.action==='assist')
 assert.deepEqual(await page.evaluate(()=>window.latest.log.events),[0,3])
 await tap('undo')
 await tap('remove')
 await page.waitForFunction(()=>window.latest.action==='sync')
 assert.deepEqual(await page.evaluate(()=>window.latest.log.events),[0])
 await page.evaluate(()=>{window.sounds=[];const now=Date.now;Date.now=()=>now()+346000})
 await page.waitForFunction(()=>document.querySelector('[data-s=line]').textContent.includes('quindici'))
 assert.deepEqual(await page.evaluate(()=>sounds),[])
 await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+15000})
 await page.waitForFunction(()=>document.querySelector('[data-s=line]').textContent.includes('Cambio portieri'))
 assert.deepEqual(await page.evaluate(()=>sounds),['calcio-cambio.mp3'])
 assert.match(await page.locator('[data-s=line]').textContent(),/Bianchi, Max.*Neri, Gio/)
 await page.evaluate(()=>{
  window.receive({action:'assist',index:0,at:Date.now(),seq:456})
  window.dispatchEvent(new Event('online'))
 })
 for(let i=2;i<=9;i++){
  await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+360000})
  await page.waitForFunction(n=>sounds.length>=n,i)
  assert.deepEqual(await page.evaluate(()=>sounds),Array(i).fill('calcio-cambio.mp3'))
 }
 await page.waitForFunction(()=>document.querySelector('[data-s=nextNames]').textContent.includes('Fine tra'))
 await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+61000})
 await page.waitForFunction(()=>document.querySelector('[data-s=time]').textContent.startsWith('55:'))
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 // Finisce sul telefono mentre il segnapunti non riceve messaggi.
 await page.evaluate(()=>{
  window.dropTimer=true
  document.querySelector('[data-s=end]').click()
  document.querySelector('[data-s=stop]').click()
 })
 await page.waitForTimeout(650)
 // Al risveglio il socket risulta ancora aperto ma non riceve più.
 await page.evaluate(()=>{
  window.dropTimer=false
  window.ws.message=()=>{}
  const now=Date.now
  Date.now=()=>now()+21000
  window.dispatchEvent(new Event('focus'))
 })
 await page.waitForFunction(()=>document.querySelector('.phase').textContent==='Fine',null,{timeout:1500})
 const finalScore=await page.locator('.score strong').textContent()
 await tap('p0')
 assert.equal(await page.locator('.score strong').textContent(),finalScore)
 assert.match(await page.locator('.stadium').textContent(),/Sessione terminata/)
 assert.deepEqual(await page.evaluate(()=>sounds),Array(9).fill('calcio-cambio.mp3'))
 // Seconda sessione sintetica. Nessun audio e nessuna scrittura remota.
 const match={date:'2030-01-02',a:['a','b'],b:['c','d']}
 const roster=rosterLink('gara',match,{a:{name:'Uno'},b:{name:'Due'},c:{name:'Tre'},d:{name:'Quattro'}})
 await page.goto('https://esempio.test/polso.html?gruppo=2#stadio/'+'a'.repeat(48)+'/'+roster)
 await page.evaluate(async roster=>{
  const dialog=document.createElement('dialog')
  document.body.append(dialog)
  dialog.innerHTML='<section class="stadium"></section>'
  dialog.open=true
  dialog.style.display='none'
  window.saved=[]
  const {stadium}=await import('./stadio.mjs')
  stadium(dialog,roster,2,(_,receive,ready)=>{
   window.receive=receive
   ready(true)
   const close=()=>{}
   close.publish=payload=>ws.message({topic:'realtime:stadio-'+'a'.repeat(48),event:'broadcast',payload:{event:'timer',payload}})
   return close
  },()=>true,null,{save:log=>saved.push(log.events)})
  window.dispatchEvent(new Event('online'))
 },roster)
 await text('Pronto')
 await tap('p0');await tap('e0')
 await page.waitForFunction(()=>saved.length===1)
 await page.evaluate(()=>window.offline=true)
 await tap('p1');await tap('e3')
 await tap('p2');await tap('e4')
 await text('Da sincronizzare')
 assert.deepEqual(await page.evaluate(()=>saved),[[0]])
 await page.evaluate(()=>{
  window.offline=false
  document.dispatchEvent(new Event('visibilitychange'))
 })
 await page.waitForFunction(()=>saved.length===2)
 assert.deepEqual(await page.evaluate(()=>saved),[[0],[0,3,4]])
 assert.deepEqual(await page.evaluate(()=>sounds),[])
 assert.match(await page.locator('[data-s=log]').textContent(),/Bozza salvata · 1 – 1.*Tre/)
 assert.equal(await page.locator('[data-s=events] li').count(),3)
 await tap('summary')
 assert.equal(await page.locator('.score strong').textContent(),'1 – 1')
 await tap('qr')
 await page.locator('#qr').waitFor()
 const qr=new URL(await page.evaluate(()=>qrData))
 assert.equal(qr.searchParams.get('gruppo'),'2')
 assert.deepEqual(readCounts('gara',match,qr.hash.slice('#polso/'.length)),{
  a:[1,0,0,0],b:[0,1,0,0],c:[1,0,0,0],d:[0,0,0,0]})
 console.log('OK recupero al risveglio, senza audio o doppioni, punteggio, assist e contenuto QR')
 const actions=[]
 let sample=null,reads=0
 await page.route('**/realtime/v1/api/broadcast',r=>{
  const cmd=r.request().postDataJSON().messages[0].payload
  actions.push(cmd.action)
  if(cmd.action==='goal')sample={ms:410000,running:true,ended:false,saved:cmd.log.rev}
  return r.fulfill({status:202,body:'{}'})
 })
 await page.route('**/tempo',async r=>{
  assert.equal(r.request().postData(),'b'.repeat(48))
  assert.equal((await r.request().allHeaders()).origin,'https://esempio.test')
  if(++reads===1)return r.fulfill({status:503})
  return sample?r.fulfill({json:{...sample,at:Date.now()}}):r.fulfill({status:204})
 })
 await page.goto('https://esempio.test/polso.html?soloInvio#stadio/'+'b'.repeat(48)+'/prova')
 await text('Verifica timer su iPhone')
 const sent=page.waitForRequest('**/realtime/v1/api/broadcast')
 await cmd('start')
 assert.equal((await sent).postDataJSON().messages[0].payload.action,'start')
 assert.equal(await clock.locator('.elapsed').textContent(),'--:--')
 await visible()
 sample={ms:410000,running:true,ended:false,saved:0}
 await tap('stadium');await tap('reconnect')
 await text('06:50')
 await tap('back')
 await tap('p0');await tap('e0')
 await page.waitForFunction(()=>!document.querySelector('.connection').textContent.includes('Da sincronizzare'))
 assert.deepEqual(actions,['start','goal'])
 sample={ms:411000,running:false,ended:false}
 await text('Pausa')
 sample={ms:411000,running:true,ended:false}
 await text('Tempo')
 sample={ms:412000,running:false,ended:true}
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 await text('Fine')
 assert.deepEqual(actions,['start','goal'])
 console.log('OK senza WebSocket, recupero HTTPS, conferma gol, pausa, ripresa e fine')
 console.log('OK collegamento simulato, pausa, ripresa, cambio singolo, riconnessione e fine')
}finally{await browser.close()}
