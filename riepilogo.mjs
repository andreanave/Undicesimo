import {surveyCategories,totalBonus,recipients as idsFor,contribution,directReport,modernScoring,outcome as matchOutcome} from './match.mjs?v=31'

// Il riepilogo usa solo i nomi della rosa e le statistiche di questa gara.
export function matchSummary(game,players,draft=false,propose=false){
 if(!game?.done||!directReport(game))throw Error('Salva prima il referto della partita.')
 const proposed=propose&&!draft&&game.scoring===6&&game.poll?.phase==='closed'
 const breakdown=game.scoring===6&&!draft&&(proposed||game.poll?.phase==='applied'||(!game.poll&&game.pointsRule==='shared-31'))
 const outcome=matchOutcome(game)
 const teams=[game.a,game.b].map((team,i)=>team.map(id=>{
  const row=game.stats?.[id]
  const bonus=totalBonus(game,id,proposed)
  const points=contribution({bonus,scoring:game.scoring,result:i?-outcome:outcome,row})
  return {...(breakdown?{bonus}:{}),name:players[id].name,goals:row?.[0]??null,assists:row?.[1]??null,points}
 }).sort((a,b)=>b.points-a.points||b.goals-a.goals))
 const phase=game.scoring===6&&!draft&&['closed','applied','skipped'].includes(game.poll?.phase)?game.poll.phase:null
 const prizes=phase?Object.entries(surveyCategories).map(([key,label])=>{
  const recipients=['a','b'].map(side=>{
   return idsFor(game.poll.awards?.[key+'-'+side]).filter(id=>game[side].includes(id)).map(id=>players[id].name).join(' / ')||'–'
  })
  return {label:label.replace('Miglior ','').replace(/^./,s=>s.toUpperCase()),recipients}
 }):[]
 return {teams,proposed,breakdown,actions:game.pointsRule==='shared-31',phase,prizes,draft,score:game.score,whole:modernScoring(game.scoring),outcome,date:game.date,time:game.time,place:game.place,
  assists:teams.flat().reduce((sum,p)=>sum+p.assists,0)}
}

const white='#f5f8ff',muted='#afbdd0',mint='#b5ed65',coral='#ff968c'
const shirts=['Bianchi','Neri']
let font
async function resources(){
 font??=new FontFace('Partita','url(dm.woff2)',{weight:'100 1000'})
 const image=new Image(),crest=new Image()
 crest.src=new URL('./logo.svg?v=22',import.meta.url).href
 image.src=new URL('./coppa.png',import.meta.url).href
 await Promise.all([font.load().then(f=>document.fonts.add(f)),image.decode(),crest.decode()])
 return {cup:image,crest}
}

function kit(c,x,y,width,black){
 c.save()
 c.translate(x,y)
 c.scale(width/100,width/100)
 const fill=c.createLinearGradient(-30,-45,25,48)
 fill.addColorStop(0,black?'#43494b':'#ffffff')
 fill.addColorStop(1,black?'#111315':'#cbd4d1')
 c.fillStyle=fill
 c.strokeStyle=black?'#949b9c':'#ffffff'
 c.lineWidth=2
 c.lineJoin='round'
 const body=new Path2D('M-14 -43 Q0 -27 14 -43 L32 -37 L50 -15 L34 -1 L26 -10 L27 41 Q0 46 -27 41 L-26 -10 L-34 -1 L-50 -15 L-32 -37Z')
 c.fill(body)
 c.stroke(body)
 c.strokeStyle=black?'#b8c0bd':'#879692'
 c.lineWidth=3
 c.stroke(new Path2D('M-16 -42 Q0 -19 16 -42 M-46 -19 L-31 -6 M46 -19 L31 -6'))
 c.fillStyle=black?'#eee':'#35413f'
 c.fill(new Path2D('M9 -16 h10 v7 q0 3 -5 5 q-5 -2 -5 -5Z'))
 c.restore()
}

function drawCard(s,{cup,crest}){
 const canvas=document.createElement('canvas')
 const width=canvas.width=1080
 const height=canvas.height=s.phase?1980:1800
 const c=canvas.getContext('2d',{alpha:false})
 c.textBaseline='middle'
 c.lineCap='round'
 c.imageSmoothingQuality='high'
 function text(value,x,y,size,weight,color=white,align='center',limit=1000){
  c.font=weight+' '+size+'px Partita, sans-serif'
  c.fillStyle=color
  c.textAlign=align
  c.fillText(value,x,y,limit)
 }
 function line(x,y,end,color){
  c.strokeStyle=color
  c.lineWidth=2
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(end,y)
  c.stroke()
 }
 function box(x,y,w,h,r,fill,border){
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fillStyle=fill
  c.fill()
  if(border){c.lineWidth=2;c.strokeStyle=border;c.stroke()}
 }
 c.fillStyle='#0c1220'
 c.fillRect(0,0,width,height)
 const glow=c.createRadialGradient(540,115,10,540,125,640)
 glow.addColorStop(0,'#184436')
 glow.addColorStop(.55,'#132735')
 glow.addColorStop(1,'#0c1220')
 c.fillStyle=glow
 c.fillRect(0,0,width,800)
 // Linee di campo ai margini della testata.
 c.strokeStyle='#a8e8ce13'
 c.lineWidth=3
 for(const x of [-65,1145]){
  c.beginPath()
  c.arc(x,304,193,0,Math.PI*2)
  c.stroke()
 }
 // Il risultato resta leggibile anche nella miniatura verticale della chat.
 const day=new Date(s.date+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'})
 c.drawImage(crest,54,30,54,61)
 text('UNDICESIMO',124,63,36,860,white,'left')
 text(day+'  ·  '+s.time,1025,63,33,570,muted,'right',470)
 const [a,b]=s.score??[]
 const won=i=>i?s.outcome<0:s.outcome>0
 const hero=s.phase?428:510
 const badge=s.simulation?'PROVA':s.proposed?'PROVVISORIO':s.draft?'DA CONFERMARE':'FINE PARTITA'
 const warning=s.draft||s.simulation||s.proposed
 box(369,118,342,58,29,warning?'#4c391e':'#18443d')
 text(badge,540,149,28,820,warning?'#ffd27f':'#88f2c5')
 for(const i of [0,1]){
  const x=i?873:207
  const y=hero/2+42
  box(x-74,y-74,148,148,74,won(i)?'#b5ed651c':'#ffffff09',won(i)?'#87c955':'#455667')
  kit(c,x,y,100,i===1)
  text(shirts[i],x,y+115,41,790)
 }
 if(s.score){
  const y=hero/2+58
  text(a,490,y,148,900,won(0)?mint:white,'right',165)
  text(b,590,y,148,900,won(1)?mint:white,'left',165)
  box(511,y-11,58,15,7,'#92a7b6')
 }else{
  c.drawImage(cup,455,hero/2-35,170,170)
 }
 text(s.outcome===0?'Pareggio':'Vittoria '+shirts[s.outcome>0?0:1],540,hero+5,48,830,s.outcome?mint:white)
 text(s.place,540,hero+65,32,510,muted,'center',945)
 // Cinque righe per squadra nel formato standard. Il passo si adatta fino a otto.
 const block=s.phase?475:535
 for(const [i,rows] of s.teams.entries()){
  const top=hero+117+i*block
  box(44,top,992,block-22,37,won(i)?'#122c2e':'#141e30',won(i)?'#306254':'#2c3b50')
  kit(c,109,top+51,48,i===1)
  text(shirts[i],152,top+53,42,790,white,'left')
  const columns=s.breakdown?[427,558,914]:[550,707,910]
  if(s.breakdown)text('BONUS',719,top+53,28,760,muted)
  for(const [k,v] of ['GOL','ASSIST',s.breakdown?'TOTALE':'PUNTI'].entries()){
   if(s.score||k===2)text(v,columns[k],top+53,28,760,muted)
  }
  line(86,top+95,994,won(i)?'#295048':'#304158')
  const area=block-134
  const step=Math.min(100,area/rows.length)
  const size=Math.min(41,Math.floor(step*.76))
  const offset=top+95+(area-step*rows.length)/2
  for(const [j,row] of rows.entries()){
   const y=offset+step*(j+.5)
   if(j)line(86,offset+j*step,994,'#ffffff0e')
   const maxWidth=s.breakdown?(s.score?264:510):s.score?395:650
   const chars=Array.from(row.name)
   c.font='640 '+size+'px Partita, sans-serif'
   while(chars.length&&c.measureText(chars.join('')).width>maxWidth)chars.pop()
   text(chars.join('')+(chars.length<Array.from(row.name).length?'…':''),89,y+2,size,640,white,'left',maxWidth)
   if(s.score){
    text(row.goals??'–',columns[0],y+2,size,720,row.goals?white:muted)
    text(row.assists??'–',columns[1],y+2,size,640,row.assists?white:muted)
   }
   if(s.breakdown)text(row.bonus?'+'+row.bonus.toLocaleString('it-IT'):'–',719,y+2,size-4,690,row.bonus?mint:muted,'center',144)
   const points=(row.points>0?'+':'')+row.points.toLocaleString('it-IT',{minimumFractionDigits:s.whole?0:2})
   const h=Math.min(59,step-6)
   box(columns[2]-89,y-h/2,178,h,h/2,row.points>0?'#b5ed6515':row.points<0?'#ff968c12':'#ffffff0a')
   text(points,columns[2],y+2,size,780,row.points>0?mint:row.points<0?coral:muted,'center',159)
  }
 }
 if(s.phase){
  const top=hero+117+block*2
  box(44,top,992,390,37,'#14283a','#324659')
  text('PREMI',89,top+46,30,820,muted,'left')
  for(const [i,label] of shirts.entries())text(label,535+i*319,top+46,35,780)
  line(86,top+86,994,'#33485e')
  for(const [i,award] of s.prizes.entries()){
   const y=top+122+i*57
   text(award.label,89,y,34,740,i?muted:mint,'left',274)
   award.recipients.forEach((v,j)=>text(v,535+j*319,y,36,730,i||v==='–'?white:mint,'center',299))
  }
  const msg={applied:'Bonus inclusi nei punti',closed:'Bonus in attesa del master',skipped:'Premi senza bonus'}
  const note=s.proposed?'Punti proposti · Bonus da confermare':msg[s.phase]
  text(s.actions&&s.breakdown?note+' · Gol, assist e premi':note,540,1926,32,680,s.proposed?'#ffd27f':mint,'center',964)
 }else{
  const footer=!s.score?[s.teams.flat().length+' giocatori','Solo esito']:[a+b+' gol',s.teams.flat().every(p=>p.assists!=null)?s.assists+' assist':'Assist incompleti',s.teams.flat().length+' giocatori']
  text(footer.join('    ·    '),540,1735,36,610,muted)
 }
 return canvas
}

export async function summaryFile(summary){
 const canvas=drawCard(summary,await resources())
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw Error('Immagine non disponibile.')
 return new File([blob],'Undicesimo-'+summary.date+(summary.simulation?'-prova':summary.proposed?'-provvisorio':summary.draft?'-bozza':'')+'.png',{type:'image/png'})
}

// Dialogo separato per lasciare il referto aperto e intatto sotto l’anteprima.
export async function showSummary(summary,shareLink,story=null){
 const panel=document.createElement('dialog')
 panel.className='summary-dialog'
 panel.setAttribute('aria-label',story?'Storia della figurina':'Riepilogo della partita')
 panel.innerHTML=`<div class="line"><h2>${story?'Storia 9:16':summary.simulation?'Simulazione':summary.proposed?'Punti proposti':summary.draft?'Bozza da confermare':'Fine partita'}</h2>
  <button type="button" class="plain" aria-label="${story?'Chiudi storia':'Chiudi riepilogo'}">✕</button></div>
  <p role="status">Preparazione immagine…</p>
  <img hidden alt="${story?'Anteprima della figurina da condividere':'Riepilogo con risultato, gol, assist e punti dei giocatori'}">
  <div class="summary-buttons"><button type="button" class="primary" hidden>Condividi PNG</button>
  <a hidden download>Scarica PNG</a></div>
  ${shareLink?'<button type="button" class="plain wide">Condividi il link della partita</button>':''}`
 const status=panel.querySelector('[role=status]')
 const native=panel.querySelector('.primary')
 const link=panel.querySelector('a')
 const preview=panel.querySelector('img')
 const close=()=>panel.close()
 panel.querySelector('.line button').onclick=close
 if(shareLink)panel.querySelector('.wide').onclick=()=>{close();shareLink()}
 panel.onclose=()=>{
  if(link.href)URL.revokeObjectURL(link.href)
  panel.remove()
 }
 document.body.append(panel)
 panel.showModal()
 try{
  const file=await (story?story():summaryFile(summary))
  if(!panel.open)return
  link.href=preview.src=URL.createObjectURL(file)
  link.download=file.name
  link.hidden=preview.hidden=false
  const files=[file]
  if(navigator.share&&navigator.canShare?.({files})){
   native.hidden=false
   native.onclick=async()=>{
    try{await navigator.share({files})}
    catch(e){
     if(e.name!=='AbortError')status.textContent='Scarica il PNG e allegalo al messaggio.'
    }
   }
  }
  status.textContent=story?'1080 × 1920 · Salva l’immagine e selezionala nelle storie di Instagram.':summary.proposed?'I totali includono i bonus proposti. La classifica resta invariata.':summary.simulation?'Immagine di prova. Nessun punto registrato.':summary.draft?'La classifica resta invariata finché non salvi il referto.':
   native.hidden?'Scarica il PNG e allegalo al messaggio.':'Scegli WhatsApp e il gruppo dal menu di condivisione.'
 }catch{
  status.textContent='Immagine non disponibile. Controlla la connessione e riprova.'
 }
}
