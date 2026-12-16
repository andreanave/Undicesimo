import {readRoster,counts,returnCode} from './polso-core.mjs'
import qrcode from './vendor/qrcode.mjs'

const board=document.querySelector('#board')
const example={tag:'prova',names:['Leo','Max','Ale','Sam','Dani','Eli','Gio','Vale','Nico','Tom']}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const button=(key,text,style='row')=>`<button data-key="${key}" class="${style}">${text}</button>`
let roster,events=[],storageKey,canStore=true,timer
const demo=!location.hash
const labels=['Gol','Assist']
const side=i=>i<roster.names.length/2?'Bianchi':'Neri'
const name=i=>escape(roster.names[i])
const describe=n=>labels[n%2]+' · '+name(Math.floor(n/2))
const totals=()=>counts(roster.names.length,events)
const back=(key='back')=>button(key,'← Indietro<span class="return-note">La X chiude la pagina</span>','back')

function show(html){
 clearTimeout(timer)
 board.innerHTML=html
 window.scrollTo(0,0)
}
function persist(next){
 counts(roster.names.length,next)
 events=next
 try{localStorage.setItem(storageKey,JSON.stringify(events));canStore=true}
 catch{canStore=false}
}
function score(){
 const result=[0,0]
 totals().forEach(([g],i)=>result[side(i)==='Bianchi'?0:1]+=g)
 return `<div class="score">Bianchi <strong>${result.join(' – ')}</strong> Neri</div>`
}
function list(message=''){
 const half=roster.names.length/2
 const player=i=>button('p'+i,name(i),'player '+(i<half?'white':'black'))
 const last=events[events.length-1]
 show(`<div class="header">${score()}${message?`<div class="toast" role="status">${message}</div>`:''}</div>
 <div class="grid">${roster.names.slice(0,half).map((_,i)=>player(i)+player(i+half)).join('')}</div>
 ${button('summary','Riepilogo'+(demo?'':' e QR'))}
 ${events.length?button('undo','Annulla · '+describe(last)+' ›','undo'):''}
 ${demo?'<p class="badge">Prova · Nessun invio</p>':''}
 ${!canStore?'<p class="note">Memoria non disponibile. Tieni aperta la pagina.</p>':''}`)
 if(message)timer=setTimeout(()=>board.querySelector('.toast')?.remove(),900)
}
function select(i){
 const row=totals()[i]
 show(`<p class="badge">${side(i)} · ${row[0]} G · ${row[1]} A</p><h1>${name(i)}</h1>
 <div class="grid">${labels.map((label,j)=>button('e'+(i*2+j),`<span>${label}</span><b>+1</b>`,'action')).join('')}</div>
 ${back()}`)
}
function summary(){
 show(score()+back()+(demo?'':button('qr','Mostra QR'))+
 ['Bianchi','Neri'].map(team=>`<h2>${team}</h2><div class="stats"><span>Nome</span><b>G</b><b>A</b>`+
 totals().map(([g,a],i)=>side(i)===team?`<span>${name(i)}</span><b>${g}</b><b>${a}</b>`:'').join('')+'</div>').join('')+
 button('back','← Indietro','back')+(events.length?button('reset','Azzera dati','cancel'):''))
}
function qr(){
 const target=new URL('./',location.href)
 target.hash='polso/'+returnCode(roster.tag,totals())
 const code=qrcode(0,'M')
 code.addData(target.href)
 code.make()
 show('<canvas id="qr" aria-label="Inquadra il QR con iPhone"></canvas>'+back('summary')+'<p class="note">Inquadra con iPhone e apri la bozza da master.</p>')
 const canvas=board.querySelector('canvas'),size=code.getModuleCount()
 const cell=6
 canvas.width=canvas.height=(size+8)*cell
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
 c.fillStyle='black'
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(code.isDark(i,j))c.fillRect((j+4)*cell,(i+4)*cell,cell,cell)
}
// Il secondo tocco di un doppio tap non deve confermare una rimozione.
function askRemoval(all){
 if(!events.length)return list()
 const title=all?'Azzerare la gara?':'Annullare l’azione?'
 const detail=all?'Tutte le azioni':describe(events.at(-1))
 show(`<h2>${title}</h2><p class="badge">${detail}</p>`+
  back(all?'summary':'back')+button(all?'clear':'remove',all?'Sì, azzera tutto':'Sì, annulla','cancel'))
 const confirm=board.querySelector('.cancel')
 confirm.disabled=true
 timer=setTimeout(()=>{confirm.disabled=false},650)
}
function dismissRemoval(){
 if(board.querySelector('[data-key="clear"],[data-key="remove"]'))list()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)dismissRemoval()})
window.addEventListener('pagehide',dismissRemoval)
board.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const k=b.dataset.key
 if(/^p\d+$/.test(k))return select(Number(k.slice(1)))
 if(/^e\d+$/.test(k)){
  const n=Number(k.slice(1))
  try{persist([...events,n]);list('✓ '+describe(n))}catch{list('Massimo 99')}
 }else if(k==='undo')askRemoval(false)
 else if(k==='remove'){persist(events.slice(0,-1));list('Azione annullata')}
 else if(k==='summary')summary()
 else if(k==='qr')qr()
 else if(k==='reset')askRemoval(true)
 else if(k==='clear'){persist([]);list()}
 else list()
}
window.onhashchange=()=>location.reload()
try{
 roster=demo?example:readRoster(location.hash.slice(1))
 storageKey='undicesimo-polso-'+roster.tag
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'[]')
  if(!Array.isArray(saved))throw Error()
  counts(roster.names.length,saved)
  events=saved
 }catch{canStore=false}
 list()
}catch{board.textContent='Link incompleto. Richiedi il link delle squadre.'}
