// Eseguire anche con WEBKIT=1. Il percorso simulato non contatta il progetto remoto.
import {chromium,webkit} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {extname} from 'node:path'
import assert from 'node:assert/strict'
const base='https://esempio.test/Undicesimo/'
const mime={'.html':'text/html','.svg':'image/svg+xml','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png','.webmanifest':'application/manifest+json'}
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
 const page=await browser.newPage({isMobile:true,hasTouch:true})
 page.setDefaultTimeout(5000)
 const errors=[],writes=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.exposeFunction('clubRpc',({action,payload})=>{
  if(action==='read'&&payload._club===3)return {data:{gate:'blocked',data:{},admin:false,me:null}}
  if(action==='read'&&!payload._club)return {data:state}
  if(action==='read'&&payload._club===1)return {data:{...state,club:1,settings:{...state.settings,name:'Luna'}}}
  assert.equal(payload._club,2)
  if(action==='read')return {data:state}
  writes.push({action,payload})
  if(action==='profile'){
   const {_club,...patch}=payload
   Object.assign(players.x0,patch)
  }
  return {data:true}
 })
 await page.route('**/*',async route=>{
  const url=route.request().url()
  if(url.startsWith('https://esm.sh/@supabase/supabase-js@'))return route.fulfill({
   headers:{'Access-Control-Allow-Origin':'*'},contentType:'text/javascript',body:`export const createClient=()=>({
    auth:{getSession:async()=>({data:{session:{}}}),onAuthStateChange:()=>{}},
    rpc:(_,args)=>window.clubRpc(args)})`
  })
  if(url.startsWith(base)){
   const path=new URL(url).pathname.slice(new URL(base).pathname.length)||'index.html'
   if(mime[extname(path)])return route.fulfill({body:await readFile(new URL('../'+path,import.meta.url)),contentType:mime[extname(path)]})
  }
  return route.abort()
 })
 const act=key=>page.locator('[data-act="'+key+'"]').first().click()
 const capture=async (key,width)=>{
  await page.evaluate(()=>document.fonts.ready)
  const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],.game-row,.actions button')].some(e=>e.clientWidth+1<e.scrollWidth))
  assert.equal(overflow,false,key+' '+width)
  if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+key+'-'+width+'.png'})
 }
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:810})
  for(const admin of [true,false]){
   Object.assign(state,{admin,me:admin?null:'x0'})
   await page.goto(base+'?gruppo=2')
   await page.locator('.hero').waitFor()
   await capture(admin?'master':'giocatore',width)
   assert.equal(await page.locator('.player[data-act="profile x9"] text').textContent(),'–')
   const sizes=await page.locator('.actions button').evaluateAll(bs=>bs.map(b=>[b.offsetWidth,b.offsetHeight,b.offsetTop]))
   assert.equal(sizes.length,admin?2:3)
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
    assert.equal(await page.locator('[name=weight],[name=height],[name=quality]').count(),0)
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
 Object.assign(state,{admin:true,me:null})
 await page.setViewportSize({width:390,height:850})
 await page.goto(base+'?gruppo=2')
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
 console.log('OK',browser.version(),'scorrimento avatar, storico, allineamento giocatore e master, gruppi e profilo a 320/390/430 px, intesa, equilibrio e PNG')
}finally{await browser.close()}
