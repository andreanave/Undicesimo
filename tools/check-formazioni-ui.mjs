import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'
const port=18764,base='http://127.0.0.1:'+port
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'})
let browser
try{
 for(let i=0;i<60;i++){
  if(await fetch(base).then(r=>r.ok,()=>false))break
  await delay(50)
 }
 browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']})
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const failures=[]
 page.on('pageerror',err=>failures.push(err.message))
 await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort())
 const players=Object.fromEntries(Array.from({length:12},(_,i)=>['x'+i,{name:'Giocatore finto '+(i+1),number:i+1,base:50,role:'Da definire'}]))
 await page.addInitScript(data=>localStorage.setItem('undicesimo-rosa-v1',JSON.stringify(data)),{
  admin:true,me:null,ratingVersion:2,avatarVersion:1,
  data:{players,matches:{demo:{date:'2030-01-01',time:'20:00',place:'Campo finto',size:10,a:[],b:[]}},active:'demo'},
  responses:{demo:{x11:'no'}},votes:{}
 })
 await page.goto(base+'/?demo=1')
 await page.getByRole('button',{name:'Incompatibilità private'}).click()
 await page.getByLabel('Coppie').fill('#1 / #2')
 await page.getByRole('button',{name:'Salva regole'}).click()
 await page.getByRole('button',{name:'Incolla i presenti'}).click()
 await page.getByLabel('Presenti',{exact:true}).fill(Array.from({length:10},(_,i)=>'#'+(i+1)).join('\n'))
 await page.getByRole('button',{name:'Vedi le squadre'}).click()
 await page.getByRole('heading',{name:'Prepara le squadre'}).waitFor()
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('undicesimo-rosa-v1')))
 assert.deepEqual((await read()).responses.demo,{x11:'no'})
 const a=await page.locator('.draft-teams [data-side="a"]').evaluateAll(bs=>bs.map(b=>b.dataset.id))
 const b=await page.locator('.draft-teams [data-side="b"]').evaluateAll(bs=>bs.map(b=>b.dataset.id))
 assert.equal(a.length,5);assert.equal(b.length,5)
 assert.notEqual(a.includes('x0'),a.includes('x1'))
 await page.getByRole('button',{name:'Conferma squadre'}).click()
 await page.getByRole('heading',{name:'Squadre ufficiali'}).waitFor()
 const saved=await read()
 assert.deepEqual(saved.data.matches.demo.a,a)
 assert.deepEqual(saved.data.matches.demo.b,b)
 assert.equal(saved.responses.demo.x11,'no')
 assert.equal(Object.values(saved.responses.demo).filter(x=>x==='yes').length,10)
 assert.deepEqual(failures,[])
 console.log('OK interfaccia a 390 px: lista fittizia, regola privata, nessuna scrittura in anteprima, due squadre da cinque e conferma')
}finally{
 await browser?.close()
 server.kill()
}
