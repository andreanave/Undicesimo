// Trasporto locale, nessun accesso a servizi esterni.
import {chromium,webkit} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const browser=process.env.WEBKIT?await webkit.launch({executablePath:webkit.executablePath()}):await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:198,height:240}})
 page.setDefaultTimeout(5000)
 await page.route('**/*',async r=>{
  const file=new URL(r.request().url()).pathname.slice(1)
  if(file==='config.js')return r.fulfill({contentType:'text/javascript',body:'export const supabaseConfig={url:location.origin,key:"prova"}'})
  if(!/^(polso[.](html|css|mjs)|polso-core.mjs|stadio.mjs|vendor\/qrcode.mjs)$/.test(file))return r.abort()
  const type=file.endsWith('html')?'html':file.endsWith('css')?'css':'javascript'
  return r.fulfill({contentType:'text/'+type,body:await readFile(file)})
 })
 await page.addInitScript(()=>{
  window.sounds=[]
  window.Audio=class{
   constructor(file){this.file=file;this.src=file}
   play(){
    window.sounds.push(this.file.startsWith('blob:')?'voce':this.file)
    this.timer=setTimeout(()=>this.onended?.(),30)
    return Promise.resolve()
   }
   pause(){clearTimeout(this.timer)}
  }
  window.WebSocket=class{
   constructor(){window.ws=this;this.readyState=1;setTimeout(()=>this.onopen(),0)}
   close(){this.readyState=3}
   message(msg){this.onmessage({data:JSON.stringify(msg)})}
   send(raw){
    const {topic,event,payload,ref}=JSON.parse(raw)
    if(event==='phx_join')this.message({topic,event:'phx_reply',payload:{status:'ok'},ref})
    if(event==='broadcast'&&window.receive){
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
   close.publish=payload=>ws.message({topic:'realtime:stadio-'+'a'.repeat(48),event:'broadcast',payload:{event:'timer',payload}})
   return close
  },()=>true)
  dialog.querySelector('[data-s=unlock]').click()
 })
 const tap=k=>page.locator('[data-key="'+k+'"]').click()
 const cmd=async k=>{await tap('stadium');await tap('audio-'+k)}
 const text=async t=>page.locator('.timer').filter({hasText:t}).waitFor()
 await text('Pronto')
 const testTurn=async voiceOnly=>page.evaluate(only=>{
  window.sounds=[]
  document.querySelector('[data-s=voiceOnly]').checked=only
  document.querySelector('[data-s=change]').click()
 },voiceOnly)
 const fields=page.locator('[data-s=clips] input')
 await fields.nth(3).setInputFiles({name:'prova.mp3',mimeType:'audio/mpeg',buffer:Buffer.from('simulazione')})
 await testTurn(false)
 await page.waitForFunction(()=>sounds.includes('voce'))
 assert.deepEqual(await page.evaluate(()=>sounds),['calcio-cambio.mp3','voce'])
 await testTurn(true)
 assert.deepEqual(await page.evaluate(()=>sounds),['voce'])
 await fields.nth(3).setInputFiles([])
 await page.evaluate(()=>window.sounds=[])
 await cmd('start')
 await text('Cambio')
 assert.deepEqual(await page.evaluate(()=>sounds),['calcio-inizio.mp3'])
 await cmd('pause')
 await text('Pausa')
 await cmd('resume')
 await text('Cambio')
 assert.deepEqual(await page.evaluate(()=>sounds),['calcio-inizio.mp3'])
 await tap('p0')
 await tap('e0')
 await page.waitForFunction(()=>window.latest.action==='goal')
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
 await page.waitForFunction(()=>document.querySelector('[data-s=shift]').textContent.includes('Fine tra'))
 await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+61000})
 await page.waitForFunction(()=>document.querySelector('[data-s=time]').textContent.startsWith('55:'))
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 await cmd('end')
 await tap('audio-stop')
 await text('Fine')
 assert.match(await page.locator('.stadium').textContent(),/Sessione terminata/)
 assert.deepEqual(await page.evaluate(()=>sounds),Array(9).fill('calcio-cambio.mp3'))
 console.log('OK collegamento simulato, pausa, ripresa, cambio singolo, riconnessione e fine')
}finally{await browser.close()}
