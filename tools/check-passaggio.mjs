// Simulazione sul vecchio indirizzo. Tutte le richieste sono intercettate.
import {chromium,webkit} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=process.env.WEBKIT?await webkit.launch({executablePath:webkit.executablePath()}):await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']})
const base='https://andreanave.github.io/Undicesimo/'
try{
 const page=await browser.newPage({viewport:{width:320,height:480},isMobile:true})
 page.setDefaultTimeout(5000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('**/*',async route=>{
  const url=route.request().url()
  if(!url.startsWith(base))return route.abort()
  const file=new URL(url).pathname.slice('/Undicesimo/'.length)
  if(!/^[a-z0-9./-]+$/.test(file)||file.includes('..'))return route.abort()
  if(file==='app.js')return route.fulfill({contentType:'text/javascript',body:''})
  if(file==='passaggio.mjs'){
   const src=await readFile(new URL('../passaggio.mjs',import.meta.url),'utf8')
   return route.fulfill({contentType:'text/javascript',body:src.replace("const fase='spento'","const fase='passaggio'")})
  }
  return route.fulfill({path:new URL('../'+file,import.meta.url).pathname})
 })
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:!location.search}))
 const dialog=page.locator('dialog.passaggio[open]')
 await page.goto(base+'index.html')
 await dialog.waitFor()
 assert.equal(await dialog.locator('li').count(),4)
 assert.equal(await dialog.locator('a').count(),0)
 assert.ok(await dialog.evaluate(el=>el.clientWidth>=el.scrollWidth))
 await dialog.locator('button').click()
 await page.goto(base+'gruppo.html')
 async function nessunAvviso(){
  await page.evaluate(async()=>{if(navigator.locks)await navigator.locks.request('undicesimo:passaggio:ultimo',()=>{})})
  assert.equal(await dialog.count(),0)
 }
 await nessunAvviso()
 await page.evaluate(()=>{localStorage.clear();localStorage.setItem('undicesimo-referto:esempio','{}')})
 await page.goto(base+'index.html?browser')
 await dialog.waitFor()
 assert.match(await dialog.innerText(),/referto/)
 assert.equal(await dialog.locator('a').count(),0)
 await dialog.locator('input').check()
 assert.equal(await dialog.locator('a').getAttribute('target'),'_blank')
 assert.equal(await dialog.locator('a').getAttribute('href'),'https://undicesimo.navelab.it/?browser')
 await dialog.locator('input').uncheck()
 assert.equal(await dialog.locator('a').count(),0)
 assert.equal(await page.evaluate(()=>localStorage.getItem('undicesimo-referto:esempio')),'{}')
 await page.evaluate(()=>{localStorage.clear();localStorage.setItem('undicesimo-polso-prova','[0]')})
 await page.goto(base+'polso.html')
 await page.locator('#board button').first().waitFor()
 await nessunAvviso()
 await page.evaluate(()=>localStorage.clear())
 await page.reload()
 await dialog.waitFor()
 assert.deepEqual(errors,[])
 console.log('OK Home, frequenza, bozza e segnapunti')
}finally{await browser.close()}
