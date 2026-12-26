import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import assert from 'node:assert/strict'
import {invitePassword} from '../access.mjs'
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^[a-z0-9.-]+$/.test(file)){res.writeHead(404).end();return}
 try{
  const bytes=await readFile(file)
  const type={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css'}[extname(file)]
  res.writeHead(200,{'Content-Type':type??'application/octet-stream'}).end(bytes)
 }catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']})
 const page=await browser.newPage({viewport:{width:320,height:780},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(15000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 let user={id:'demo',email:'esempio.demo@undicesimo.invalid'}
 let gate='password',admin=false
 const renames=[],edits=[]
 const players={p1:{name:'Finto',bio:'Ala',number:5,role:'Da definire',base:50,look:1}}
 await page.exposeFunction('mockUser',()=>user)
 await page.exposeFunction('activate',()=>{gate=null;return {data:{user}}})
 await page.exposeFunction('changeName',name=>{
  renames.push(name)
  if(name==='occupato')return false
  user.email=name+'@undicesimo.invalid'
  return true
 })
 await page.exposeFunction('editProfile',patch=>{
  edits.push(patch)
  Object.assign(players.p1,patch)
  return {data:true}
 })
 await page.exposeFunction('group',()=>({data:{gate,me:admin||gate?null:'p1',admin,uid:user.id,
  revision:1,data:gate?{}:{players,matches:{}},responses:{}}}))
 await page.route('**/*',route=>{
  const url=route.request().url()
  if(url.startsWith(base+'/')&&!url.endsWith('/vendor/supabase-2.49.4/client.mjs'))return route.continue()
  if(!url.endsWith('/vendor/supabase-2.49.4/client.mjs'))return route.abort()
  return route.fulfill({contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:`
   export const createClient=()=>({
    auth:{getSession:async()=>({data:{session:{user:await window.mockUser()}}}),
     getUser:async()=>({data:{user:await window.mockUser()}}),
     signInWithPassword:async({email,password})=>{
      const user=await window.mockUser()
      return email===user.email&&password==='Test12!'?{data:{user}}:{error:true}
     },
     onAuthStateChange:()=>{},updateUser:()=>window.activate(),refreshSession:async()=>({})},
    rpc:(_,args)=>args.action==='profile'?window.editProfile(args.payload):window.group(),
    functions:{invoke:async(key,{body})=>{
     if(key!=='nome-utente'||Object.keys(body).join()!=='username')throw Error('Richiesta inattesa')
     return await window.changeName(body.username)?{data:{code:'ok'}}:{error:{context:{json:async()=>({code:'taken'})}}}
    }}
   })`})
 })
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 const nameField=page.locator('dialog input[name=username]')
 async function activate(){
  gate='password'
  await page.goto(base+'/gruppo.html')
  for(const field of ['password','confirm'])await page.locator('[name='+field+']').fill('Test12!')
  await click('Salva e accedi')
 }
 await activate()
 await nameField.waitFor()
 assert.equal(await nameField.inputValue(),'esempio.demo')
 await nameField.fill('occupato')
 await click('Salva e continua')
 await page.getByText('Nome già utilizzato.',{exact:false}).waitFor()
 await nameField.fill('Altro.9')
 await click('Salva e continua')
 const shirt=page.locator('dialog input[name=nickname]')
 const preview=page.locator('dialog [data-print]')
 assert.equal(await preview.textContent(),'Finto')
 assert.equal(await shirt.inputValue(),'')
 const role=page.locator('dialog [name=role]')
 assert.equal(await role.inputValue(),'Da definire')
 await role.selectOption('Centrocampista')
 await shirt.fill('  Falco & Co  ')
 assert.equal(await preview.textContent(),'Falco & Co')
 assert.equal(await page.locator('dialog').evaluate(el=>el.clientWidth>=el.scrollWidth),true)
 await click('Salva e personalizza avatar')
 await page.getByText('Personalizza avatar',{exact:true}).waitFor()
 await click('Chiudi')
 await page.reload()
 await page.getByText('Personalizza avatar',{exact:true}).waitFor()
 await click('Chiudi')
 await click('Gestisci account')
 await click('Cambia nome utente')
 await nameField.waitFor()
 assert.equal(await nameField.inputValue(),'altro.9')
 await nameField.fill('nuovo.8')
 const password=page.locator('input[name=current]')
 await password.fill('Errata1!')
 await click('Salva nome utente')
 await page.getByText('Verifica la password attuale e riprova.').waitFor()
 assert.deepEqual(renames,['occupato','altro.9'])
 await password.fill('Test12!')
 await click('Salva nome utente')
 await click('Gestisci account')
 await click('La mia scheda')
 await click('Maglia e ruolo')
 assert.equal(await shirt.inputValue(),'Falco & Co')
 assert.equal(await page.locator('[name=bio]').inputValue(),'Ala')
 await shirt.fill('Freccia')
 await click('Salva scheda')
 assert.equal(await page.locator('dialog .player-name').textContent(),'Freccia')
 assert.equal(await page.locator('dialog .player-role').textContent(),'Centrocampista')
 assert.deepEqual(await page.locator('dialog .profile-roles dd').allTextContents(),['Centrocampista','Da definire'])
 assert.doesNotMatch(await page.locator('dialog').innerHTML(),/Finto|esempio\.demo|altro\.9|nuovo\.8/i)
 await click('Chiudi')
 await activate()
 await click('Tieni nuovo.8')
 assert.equal(await shirt.inputValue(),'Freccia')
 assert.equal(await role.inputValue(),'Centrocampista')
 await shirt.fill('')
 assert.equal(await preview.textContent(),'Finto')
 await click('Personalizza più tardi')
 await page.locator('dialog[open]').waitFor({state:'detached'})
 assert.deepEqual(renames,['occupato','altro.9','nuovo.8'])
 assert.deepEqual(edits,[{nickname:'Falco & Co',role:'Centrocampista'},{nickname:'Freccia'},{nickname:''}])
 assert.equal(players.p1.bio,'Ala')
 assert.equal(players.p1.name,'Finto')
 assert.equal(user.email,'nuovo.8@undicesimo.invalid')
 admin=true
 await activate()
 await click('Gestisci account')
 assert.equal(await nameField.count(),0)
 assert.equal(await page.getByRole('button',{name:'Cambia nome utente',exact:true}).count(),0)
 if(process.argv[2]){
  await page.route(base+'/inviti.html',route=>route.fulfill({path:resolve(process.argv[2]),contentType:'text/html'}))
  await page.goto(base+'/inviti.html')
  assert.equal(await page.locator('#init').count(),0)
  await page.selectOption('#who','p4')
  await page.fill('#user','Test.Scheda')
  await click('Genera invito privato')
  await page.locator('#out').waitFor()
  const value=id=>page.locator('#'+id).inputValue()
  assert.equal(await value('query'),"select spogliatoio.enroll('test.scheda', 'p4');")
  const token=(await value('link')).split('#attiva/')[1]
  assert.ok(await value('key')===await invitePassword(token,'Test.Scheda',await value('temp')))
  console.log('OK invito locale e collegamento del giocatore')
 }
 assert.deepEqual(errors,[])
 console.log('OK primo accesso a 320 px, nome occupato, password errata, cambio, conferma invariata, maglia, avatar e master separato')
}finally{
 await browser?.close()
 server.close()
}
