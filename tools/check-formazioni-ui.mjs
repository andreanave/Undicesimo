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
 await page.locator('.publish-review').click()
 assert.deepEqual((await read()).responses.demo,{x11:'no'})
 await page.getByRole('button',{name:'Pubblica squadre'}).click()
 await page.locator('dialog[open]').waitFor({state:'detached'})
 const saved=await read()
 assert.deepEqual(saved.data.matches.demo.a,a)
 assert.deepEqual(saved.data.matches.demo.b,b)
 assert.equal(saved.responses.demo.x11,'no')
 assert.equal(Object.values(saved.responses.demo).filter(x=>x==='yes').length,10)
 assert.deepEqual(failures,[])
 console.log('OK interfaccia a 390 px: lista fittizia, regola privata, nessuna scrittura in anteprima, due squadre da cinque e conferma')
 // Secondo contesto con RPC simulate, senza scritture verso l'esterno.
 const mobile=await browser.newPage({viewport:{width:320,height:780},isMobile:true,hasTouch:true})
 mobile.setDefaultTimeout(15000)
 mobile.on('pageerror',err=>failures.push(err.message))
 const state={admin:true,uid:'staff',me:null,gate:null,revision:12,teamRules:[['x0','x1']],
  data:{players,matches:{game:{date:'2030-01-01',time:'20:00',place:'Campo finto',size:10,a:[],b:[]}},active:'game'},
  responses:{game:{x11:'no',x10:'yes'}}}
 const writes=[]
 await mobile.exposeFunction('rpcDemo',({action,payload})=>{
  if(action==='read')return {data:state}
  writes.push(action)
  if(action==='save'){
   Object.assign(state.data.matches.game,payload.data.matches.game)
   state.revision++
   return {data:true}
  }
  if(action==='reply'){
   state.responses.game[payload.pid]=payload.value
   state.revision++
   return {data:true}
  }
  if(action!=='lineup'||!payload.imported||payload.revision!==12)throw Error('Scrittura inattesa')
  const {a,b}=payload
  Object.assign(state.data.matches.game,{a,b,official:true})
  state.responses.game=Object.fromEntries([...a,...b].map(id=>[id,'yes']))
  state.revision++
  return {data:true}
 })
 await mobile.route('**/*',route=>{
  const url=route.request().url()
  if(url.endsWith('/vendor/supabase-2.49.4/client.mjs'))return route.fulfill({
   contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},
   body:`export const createClient=()=>({
    auth:{getSession:async()=>({data:{session:{user:{id:'staff'}}}}),onAuthStateChange:()=>{}},
    rpc:(method,args)=>method==='sondaggio'?window.surveyDemo(args):window.rpcDemo(args)})`
  })
  if(url.startsWith(base+'/'))return route.continue()
  return route.abort()
 })
 await mobile.addInitScript(()=>localStorage.setItem('undicesimo:novita:staff:38.2','1'))
 await mobile.goto(base+'/')
 const paste=async()=>{
  await mobile.locator('[data-act="paste-attendance"]').click()
  await mobile.locator('[name="players"]').fill(Array.from({length:10},(_,i)=>'#'+(i+1)).join('\n'))
  await mobile.getByText('Vedi le squadre',{exact:true}).click()
  await mobile.locator('.draft-teams').waitFor()
 }
 const close=()=>mobile.locator('dialog[open] [data-act="close"]').click()
 await paste()
 await close()
 assert.deepEqual(writes,[])
 await paste()
 assert.deepEqual(writes,[])
 await mobile.locator('.publish-review').click()
 assert.deepEqual(writes,[])
 await mobile.getByText('Pubblica squadre',{exact:true}).click()
 await mobile.locator('dialog[open]').waitFor({state:'detached'})
 assert.deepEqual(writes,['lineup'])
 await mobile.locator('[data-act="result"]').first().click()
 const preview=async(side,points)=>{
  await mobile.locator('[name=side][value='+side+']').check()
  const labels=await mobile.locator('.award-list b').allTextContents()
  assert.deepEqual(labels,points.map((n,i)=>(i?'Neri':'Bianchi')+' · '+n+' a testa'))
 }
 await preview('a',['+1','-1'])
 await preview('b',['-1','+1'])
 await preview('draw',['0','0'])
 await close()
 Object.assign(state.data.matches.game,{done:true,outcome:1,scoring:5,stats:null,score:null})
 await mobile.reload()
 await mobile.getByText('Correggi referto',{exact:true}).click()
 await preview('a',['+1','0'])
 await close()
 const game=state.data.matches.game
 const id=game.b[0]
 game.scoring=6
 game.stats=Object.fromEntries([...game.a,...game.b].map(x=>[x,[null,x===id?1:0,0,0]]))
 await mobile.reload()
 await mobile.getByText('Correggi referto',{exact:true}).click()
 await preview('a',['+1','-1'])
 await mobile.locator('[data-act="detailed"]').click()
 await mobile.locator('[name="'+id+'-0"]').waitFor()
 assert.equal(await mobile.locator('[name="'+id+'-0"]').inputValue(),'')
 assert.equal(await mobile.locator('[name="'+id+'-1"]').inputValue(),'1')
 await close()
 state.admin=false
 state.me='x0'
 delete state.teamRules
 await mobile.reload()
 const playerSelector='[data-act="profile '+id+'"]'
 await mobile.locator(playerSelector).first().waitFor()
 assert.doesNotMatch(await mobile.locator('main').innerText(),/null gol|[0-9]+ gol/i)
 await mobile.locator(playerSelector).first().click()
 const profile=mobile.locator('dialog[open]')
 await profile.locator('[data-panel="3"]').click()
 await profile.locator('.performance').waitFor()
 assert.deepEqual(await profile.locator('.numbers:not(.performance):not(.record) b').allTextContents(),['1','0','0','1','–','1'])
 assert.deepEqual(await profile.locator('.performance b').allTextContents(),['0%','–','1'])
 assert.match(await profile.locator('[data-act="report game"]').innerText(),/1 assist · -1 pt/)
 assert.equal(await profile.evaluate(el=>el.scrollWidth<=el.clientWidth),true)
 await close()
 await mobile.locator('[data-act="page 3"]').click()
 assert.doesNotMatch(await mobile.locator(playerSelector).innerText(),/gol/i)
 await mobile.locator('[data-act="page 1"]').click()
 assert.equal(await mobile.locator(playerSelector+' .mini-stats b').nth(1).innerText(),'–')
 console.log('OK scheda, classifica, album e correzione senza gol a 320 px')
 await mobile.locator('[data-act="page 0"]').click()
 delete state.data.matches.game.done
 await mobile.reload()
 await mobile.locator('.callup').waitFor()
 assert.equal(await mobile.locator('[data-act="private-rules"],[data-act="paste-attendance"]').count(),0)
 assert.deepEqual(writes,['lineup'])
 assert.deepEqual(failures,[])
 state.admin=true
 state.me=null
 state.teamRules=[['x0','x1']]
 state.data.matches.game={date:'2030-01-01',time:'20:00',place:'Campo finto',size:10,
  a:['x0','x2','x4','x6'],b:['x1','x3','x5','x7'],official:true}
 state.data.players.x8.nickname='Ala <8>'
 state.responses.game=Object.fromEntries(Array.from({length:8},(_,i)=>['x'+i,'yes']))
 const original=structuredClone(state.data)
 await mobile.reload()
 await mobile.locator('[data-act="view presenze"]').click()
 await mobile.locator('[data-act="attendance x8"]').click()
 await mobile.locator('[data-act="yes x8"]').click()
 await mobile.locator('[data-act="view squadre"]').click()
 await mobile.locator('.field [data-act="profile x8"]').waitFor()
 assert.equal(await mobile.locator('.field .player').count(),9)
 const shirt=mobile.locator('.field [data-act="profile x8"]')
 assert.equal(await shirt.locator('.pitch-name').textContent(),'Ala <8>')
 assert.equal(await shirt.getAttribute('title'),'Ala <8>')
 assert.match(await shirt.getAttribute('aria-label'),/^Ala <8> · (Bianchi|Neri) · 9$/)
 assert.match(await mobile.locator('.teams').innerText(),/5 contro 4/)
 assert.equal(await mobile.locator('.teams .match-tools,.teams [data-act="watch"],.teams [data-act="generate"]').count(),0)
 assert.deepEqual(state.data,original)
 assert.deepEqual(writes,['lineup','reply'])
 state.admin=false
 state.me='x0'
 delete state.teamRules
 await mobile.reload()
 await mobile.locator('.pending-roster [data-act="profile x8"]').waitFor()
 assert.equal(await mobile.locator('.pending-roster button').count(),9)
 assert.deepEqual(failures,[])
 console.log('OK nono presente, anteprima master e attesa giocatori senza scritture sulle squadre')
 console.log('OK gruppo simulato a 320 px, anteprima senza RPC di scrittura, conferma unica, esiti v5/v6 e vista giocatore')
 // Sondaggio separato dal referto e decisione esplicita solo dopo la chiusura.
 const sample=state.data.matches.game
 sample.a.push('x8')
 sample.b.push('x9')
 state.responses.game.x9='yes'
 state.admin=true
 state.me=null
 state.teamRules=[]
 let active=4,voted=false
 await mobile.exposeFunction('surveyDemo',({gara_id,azione,scheda})=>{
  assert.equal(gara_id,'game')
  if(azione==='apri')sample.poll={phase:'open',awards:{}}
  if(azione==='vota'){
   assert.equal(scheda['mvp-a'],'x2')
   assert.equal(scheda['attack-a'],'x2')
   voted=true
  }
  if(azione==='chiudi')sample.poll={phase:'closed',awards:{'mvp-a':'x2','attack-a':'x2'}}
  if(azione==='assegna')sample.poll.phase='applied'
  if(azione!=='leggi')writes.push(azione)
  return {data:{active,phase:sample.poll?.phase??'ready',voted,submitted:+voted}}
 })
 await mobile.reload()
 await mobile.locator('[data-act="result"]').first().click()
 await mobile.locator('[name=side][value=a]').check()
 const clickText=text=>mobile.getByRole('button',{name:text,exact:true}).click()
 const waitClose=()=>mobile.locator('dialog[open]').waitFor({state:'detached'})
 await clickText('Salva solo esito')
 await waitClose()
 assert.equal(sample.surveyEnabled,true)
 await clickText('Sondaggio di fine partita')
 await mobile.getByText('4 su 10',{exact:true}).waitFor()
 assert.equal(await mobile.getByText('Apri il voto',{exact:true}).count(),0)
 await close()
 active=5
 await clickText('Sondaggio di fine partita')
 await clickText('Apri il voto')
 await waitClose()
 await clickText('Gestisci sondaggio')
 const url=await mobile.getByLabel('Link del sondaggio').inputValue()
 assert.equal(url,base+'/#vota/game')
 await close()
 state.admin=false
 state.me='x0'
 delete state.teamRules
 await mobile.goto(base+'/')
 await mobile.reload()
 await mobile.locator('.kick.complete').waitFor()
 await mobile.goto(url)
 await mobile.locator('[name=mvp-a]').waitFor()
 assert.equal(await mobile.locator('[name=mvp-a] option[value=x0]').count(),0)
 assert.equal(await mobile.locator('dialog[open]').evaluate(el=>el.scrollWidth<=el.clientWidth),true)
 assert.equal(await mobile.locator('dialog .question').count(),5)
 assert.deepEqual(await mobile.locator('dialog select').evaluateAll(nodes=>nodes.map(el=>el.name)),
  ['mvp','defence','attack','playmaker','keeper'].flatMap(key=>[key+'-a',key+'-b']))
 await mobile.locator('[name=mvp-a]').selectOption('x2')
 await mobile.locator('[name=attack-a]').selectOption('x2')
 await clickText('Invia la scheda')
 await waitClose()
 assert.ok(voted)
 state.admin=true
 state.me=null
 state.teamRules=[]
 await mobile.goto(base+'/')
 await mobile.reload()
 await clickText('Gestisci sondaggio')
 await clickText('Chiudi il voto…')
 await clickText('Chiudi e pubblica')
 await waitClose()
 const playerPoints=()=>mobile.locator('main [data-act="profile x2"] .rating').first().innerText()
 assert.equal(await playerPoints(),'+1 pt')
 await clickText('Premi e bonus da confermare')
 await clickText('Assegna tutti i bonus…')
 await close()
 assert.equal(await playerPoints(),'+1 pt')
 await clickText('Premi e bonus da confermare')
 await clickText('Assegna tutti i bonus…')
 await clickText('Conferma i bonus')
 await mobile.getByText('Punti definitivi',{exact:true}).first().waitFor()
 await close()
 await waitClose()
 assert.equal(await playerPoints(),'+1,5 pt')
 await mobile.locator('main [data-act="profile x2"]').first().click()
 assert.deepEqual(await mobile.locator('dialog .record b').allTextContents(),['1','2','+0,5'])
 assert.equal(await mobile.locator('dialog .ovr-detail b').first().innerText(),'51,50 / 99')
 await close()
 assert.deepEqual(writes.slice(-5),['save','apri','vota','chiudi','assegna'])
 assert.deepEqual(failures,[])
 console.log('OK voto da link, soglia 4/5, premi, rinvio e assegnazione bonus a 320 px')
}finally{
 await browser?.close()
 server.kill()
}
