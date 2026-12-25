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
   constructor(file){this.file=file}
   play(){window.sounds.push(this.file);return Promise.resolve()}
   pause(){}
  }
  window.WebSocket=class{
   constructor(){window.ws=this;this.readyState=1;setTimeout(()=>this.onopen(),0)}
   close(){this.readyState=3}
   message(msg){this.onmessage({data:JSON.stringify(msg)})}
   send(raw){
    const {topic,event,payload,ref}=JSON.parse(raw)
    if(event==='phx_join')this.message({topic,event:'phx_reply',payload:{status:'ok'},ref})
    if(event==='broadcast'&&window.receive){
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
 await cmd('start')
 await text('Cambio')
 await cmd('pause')
 await text('Pausa')
 await cmd('resume')
 await text('Cambio')
 await page.evaluate(()=>{window.sounds=[];const now=Date.now;Date.now=()=>now()+346000})
 await page.waitForFunction(()=>document.querySelector('[data-s=line]').textContent.includes('quindici'))
 assert.deepEqual(await page.evaluate(()=>sounds),[])
 await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+15000})
 await page.waitForFunction(()=>document.querySelector('[data-s=line]').textContent.includes('Cambio portieri'))
 assert.deepEqual(await page.evaluate(()=>sounds),['fischio.mp3'])
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 await cmd('end')
 await tap('audio-stop')
 await text('Fine')
 assert.match(await page.locator('.stadium').textContent(),/Sessione terminata/)
 console.log('OK collegamento simulato, pausa, ripresa, cambio singolo, riconnessione e fine')
}finally{await browser.close()}
