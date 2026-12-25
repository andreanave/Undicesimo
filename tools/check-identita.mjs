// Prova il percorso di Pages, senza richiedere un account o una rete esterna.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {extname} from 'node:path'

const base='https://esempio.test/Undicesimo/'
const mime={'.html':'text/html','.svg':'image/svg+xml','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.ttf':'font/ttf','.png':'image/png'}
const names=['Leo','Max','Ale','Sam','Dani','Eli','Gio','Vale','Nico','Roby']
const players=Object.fromEntries(names.map((name,i)=>['x'+i,{name,look:i,number:i+1,role:'Da definire',base:50}]))
const ids=Object.keys(players)
const game={date:'2030-01-02',time:'20:00',place:'Campo Aurora',size:10,a:ids.slice(0,5),b:ids.slice(5),official:true}
const group={gate:null,admin:false,uid:'user',me:'x0',data:{players,matches:{game},active:'game'},responses:{game:Object.fromEntries(ids.map(id=>[id,'yes']))}}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage({isMobile:true,hasTouch:true})
 page.setDefaultTimeout(15000)
 await page.addInitScript(()=>localStorage.setItem('undicesimo:novita:user:36','1'))
 let logged=false
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('**/*',async route=>{
  const url=route.request().url()
  if(url.startsWith('https://esm.sh/@supabase/supabase-js@'))return route.fulfill({
   contentType:'text/javascript',body:`export const createClient=()=>({
    auth:{getSession:async()=>({data:{session:${logged?'{}':'null'}}}),onAuthStateChange:()=>{}},
    rpc:async()=>({data:${JSON.stringify(group)}})})`
  })
  if(url.startsWith(base)){
   const path=new URL(url).pathname.slice(new URL(base).pathname.length)||'index.html'
   if(mime[extname(path)])return route.fulfill({body:await readFile(new URL('../'+path,import.meta.url)),contentType:mime[extname(path)]})
  }
  errors.push(url)
  return route.abort()
 })
 async function checkLayout(name,width){
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,name+' '+width)
  if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+name+'-'+width+'.png'})
 }
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:width===320?640:844})
  logged=false
  await page.goto(base+(width===320?'gruppo.html':''))
  await page.locator('.signin').waitFor()
  await page.locator('.brand img').evaluate(img=>img.decode())
  await checkLayout('accesso',width)
  const manifest=await page.evaluate(async()=>{
   const url=document.querySelector('[rel=manifest]').href
   const data=await (await fetch(url)).json()
   const sizes=[]
   let safe=true
   for(const path of [...data.icons.map(icon=>icon.src),...['apple-touch-icon','icon'].map(rel=>document.querySelector('[rel="'+rel+'"]').href)]){
    const img=new Image()
    img.src=new URL(path,url)
    await img.decode()
    sizes.push(img.naturalWidth+'x'+img.naturalHeight)
    if(data.icons.find(i=>i.src===path)?.purpose==='maskable'){
     const canvas=document.createElement('canvas')
     const n=canvas.width=canvas.height=img.naturalWidth
     const c=canvas.getContext('2d')
     c.drawImage(img,0,0)
     const pixels=new Uint32Array(c.getImageData(0,0,n,n).data.buffer)
     safe=pixels.some(v=>v!==pixels[0])&&pixels.every((v,i)=>v===pixels[0]||
      Math.hypot(i%n+.5-n/2,Math.floor(i/n)+.5-n/2)<=.4*n)
    }
   }
   return {sizes,safe,start:new URL(data.start_url,url).href,scope:new URL(data.scope,url).href,display:data.display,mask:data.icons.at(-1).purpose}
  })
  assert.deepEqual(manifest,{safe:true,sizes:['192x192','512x512','512x512','180x180','48x48'],start:base,scope:base,display:'standalone',mask:'maskable'})
  await page.getByRole('button',{name:'Mostra password'}).click()
  assert.equal(await page.locator('[name=password]').getAttribute('type'),'text')
  await page.getByRole('button',{name:'Nascondi password'}).click()
  logged=true
  await page.goto(base)
  await page.locator('nav').waitFor()
  assert.equal(await page.locator('nav button').count(),4)
  for(const [i,name] of ['panoramica','giocatori','partite','classifica'].entries()){
   const tab=page.locator('nav button').nth(i)
   await tab.click()
   assert.equal(await page.locator('nav button.on').getAttribute('data-act'),'page '+i)
   await checkLayout(name,width)
   if(name==='giocatori'){
    await page.locator('[data-act="album rosa"]').click()
    await page.locator('.roster .club-tile').first().click()
    await checkLayout('ritratto',width)
    await page.keyboard.press('Escape')
    await page.locator('[data-act="album carte"]').click()
    await page.locator('.sticker').first().click()
    await page.locator('dialog .featured').waitFor()
    await checkLayout('scheda',width)
    await page.keyboard.press('Escape')
   }
  }
 }
 const png=await page.evaluate(async({game,players})=>{
  const {summaryFile,matchSummary}=await import('./riepilogo.mjs?v=22')
  const s=matchSummary({...game,done:true,scoring:6,score:[1,0]},players)
  const file=await summaryFile(s)
  const bitmap=await createImageBitmap(file)
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.drawImage(bitmap,-54,-30)
  const pixels=ctx.getImageData(0,0,54,61).data
  const crest=pixels.some((v,i)=>i%4===1&&v>150&&v-pixels[i-1]>40)
  return [file.type,bitmap.width,bitmap.height,crest]
 },{game,players})
 assert.deepEqual(png,['image/png',1080,1800,true])
 const demoFiles=await page.evaluate(async({game,players})=>{
  const {summaryFile,matchSummary}=await import('./riepilogo.mjs?v=29')
  const complete={...game,done:true,scoring:6,score:[4,3],
   stats:{x0:[2,0],x1:[1,1],x2:[1,0],x3:[0,1],x4:[0,0],x5:[3,0],x6:[0,0],x7:[0,1],x8:[0,0],x9:[0,1]},
   poll:{phase:'applied',awards:{'mvp-a':'x0','mvp-b':'x5','attack-a':'x0','attack-b':'x5','keeper-a':'x2','defence-b':'x6','playmaker-a':'x3'}}}
  const out=[]
  for(const sample of [complete,{...game,done:true,scoring:6,score:null,stats:null,outcome:1}]){
   const file=await summaryFile({...matchSummary(sample,players),simulation:true})
   const bitmap=await createImageBitmap(file)
   const png=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(file)})
   out.push({width:bitmap.width,height:bitmap.height,name:file.name,png})
   bitmap.close()
  }
  return out
 },{game,players})
 for(const [i,file] of demoFiles.entries()){
  assert.match(file.name,/-prova.png$/)
  assert.deepEqual([file.width,file.height],[1080,i?1800:1980])
  if(process.env.CAPTURES)await writeFile(process.env.CAPTURES+(i?'/esito':'/tabellino')+'.png',Buffer.from(file.png.split(',')[1],'base64'))
 }

 assert.deepEqual(errors,[])
 console.log('Identità, icone, manifest, navigazione a 320/390/1280 px e PNG del referto verificati.')
}finally{await browser.close()}
