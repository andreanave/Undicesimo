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
 ${events.length?button('undo','Annulla · '+describe(last),'undo'):''}
 ${button('summary','Riepilogo'+(demo?'':' e QR'))}
 ${demo?'<p class="badge">Prova · Nessun invio</p>':''}
 ${!canStore?'<p class="note">Memoria non disponibile. Tieni aperta la pagina.</p>':''}`)
 if(message)timer=setTimeout(()=>board.querySelector('.toast')?.remove(),900)
}
function select(i){
 const row=totals()[i]
 show(`<p class="badge">${side(i)}</p><h1>${name(i)}</h1>
 <div class="grid">${labels.map((label,j)=>button('e'+(i*2+j),`<span>${label}</span><b>+1</b>`,'action')).join('')}</div>
 <p class="note">${row[0]} gol · ${row[1]} assist</p>${button('back','Indietro','back')}`)
}
function summary(){
 show(score()+`<h2>Riepilogo</h2>`+(demo?'':button('qr','Mostra QR'))+
 ['Bianchi','Neri'].map(team=>`<h2>${team}</h2><div class="stats"><span>Nome</span><b>G</b><b>A</b>`+
 totals().map(([g,a],i)=>side(i)===team?`<span>${name(i)}</span><b>${g}</b><b>${a}</b>`:'').join('')+'</div>').join('')+
 button('back','Torna alla gara','back')+(events.length?button('reset','Azzera dati','cancel'):''))
}
function qr(){
 const target=new URL('./',location.href)
 target.hash='polso/'+returnCode(roster.tag,totals())
 const code=qrcode(0,'M')
 code.addData(target.href)
 code.make()
 show('<canvas id="qr"></canvas><p class="note">Inquadra con iPhone e apri la bozza da master.</p>'+button('summary','Indietro','back'))
 const canvas=board.querySelector('canvas'),size=code.getModuleCount()
 const cell=6
 canvas.width=canvas.height=(size+8)*cell
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
 c.fillStyle='black'
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(code.isDark(i,j))c.fillRect((j+4)*cell,(i+4)*cell,cell,cell)
}
board.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const k=b.dataset.key
 if(/^p\d+$/.test(k))return select(Number(k.slice(1)))
 if(/^e\d+$/.test(k)){
  const n=Number(k.slice(1))
  try{persist([...events,n]);list('✓ '+describe(n))}catch{list('Massimo 99')}
 }else if(k==='undo'){persist(events.slice(0,-1));list('Azione annullata')}
 else if(k==='summary')summary()
 else if(k==='qr')qr()
 else if(k==='reset')show('<h2>Azzerare la gara?</h2>'+button('back','No, torna in campo')+button('clear','Sì, elimina','cancel'))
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
