// Sagoma originale, riutilizzata come stemma nell'album e nella storia.
export const gazelle='M115 33Q101 26 98 18Q108 18 115 24Q101 7 110 0Q106 9 121 23Q113 5 122 1Q118 10 126 24L133 25L144 34L140 38L126 35L114 48L103 55L133 55L158 65L160 70L130 61L102 62L124 74L138 93L131 90L117 77L91 65Q75 65 58 57L36 68L8 65L0 61L35 63L47 55L18 52L10 47L0 41L20 46L41 43L32 35Q42 35 49 40Q64 37 78 43Q97 48 115 33Z'
const ink='#101815'
const paper='#fff8e6'
async function load(src){
 const img=new Image()
 img.src=src
 await img.decode()
 return img
}
export async function storyFile({portrait,legend,motif,name,overall,badge,stats,lines,quote,colors}){
 const {kit,mid,dark,trim}=colors
 const svg=portrait.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
  .replace(/width="74" height="66"/,'width="888" height="792"')
  .replace(/var\(--(kit|trim|dark)[^)]*\)/g,(_,key)=>colors[key])
 const [face,logo]=await Promise.all([load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)),load('./logo.svg'),document.fonts.load('700 48px DM')])
 const canvas=document.createElement('canvas')
 canvas.width=1080
 canvas.height=1920
 const c=canvas.getContext('2d')
 c.textAlign='center'
 c.textBaseline='middle'
 function text(value,x,y,size,color,width=920,weight=750){
  c.font=weight+' '+size+'px DM, sans-serif'
  c.fillStyle=color
  c.fillText(String(value),x,y,width)
 }
 function gradient(x,y,x2,y2,...colors){
  const g=c.createLinearGradient(x,y,x2,y2)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function line(x,y,x2,y2,color,width=2){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
 }
 // Campo e fasce in prospettiva dietro alla figurina.
 c.fillStyle=gradient(0,0,350,1920,'#081210',legend?'#263328':dark,'#081110')
 c.fillRect(0,0,1080,1920)
 c.save()
 c.translate(540,895);c.rotate(-.27)
 for(let i=-6;i<=6;i++)if(i%2===0){c.fillStyle='#ffffff05';c.fillRect(-1200,175*i,2400,175)}
 c.strokeStyle=trim+'35';c.lineWidth=4
 c.strokeRect(-650,-880,1300,1760);c.strokeRect(-360,-880,720,250);c.strokeRect(-360,630,720,250)
 c.beginPath();c.arc(0,0,605,0,Math.PI*2);c.stroke()
 line(-700,0,700,0,trim+'35',4)
 c.restore()
 c.fillStyle=gradient(0,1325,0,1800,'#07130f00','#07130f9c','#07130fc9','#07130f00')
 c.fillRect(0,1325,1080,475)
 const metal=gradient(170,360,920,1280,mid,trim,kit,trim,mid,kit,trim)
 const shield=new Path2D('M540 335L654 377L836 391Q851 430 903 443V1165Q903 1260 540 1328Q177 1260 177 1165V443Q229 430 244 391L426 377Z')
 c.save()
 c.shadowColor='#000b';c.shadowBlur=80;c.shadowOffsetY=38;c.fillStyle=mid;c.fill(shield)
 c.restore()
 c.save()
 c.clip(shield)
 c.fillStyle=legend?gradient(170,340,902,1170,'#ebce8a','#fffdf4','#f3d9a1','#fffdf5'):gradient(0,330,750,1230,dark,mid,dark)
 c.fillRect(155,318,770,1050)
 for(let i=0;i<80;i++){
  const a=i*Math.PI/40
  line(540,914,540+900*Math.cos(a),914+900*Math.sin(a),legend?'#99651a30':'#ffffff21',2)
 }
 c.strokeStyle=metal;c.lineWidth=26;c.stroke(shield)
 const type=legend?'#543813':trim
 text(badge.toUpperCase(),540,458,36,type,510)
 if(overall!=null){text(overall,300,570,92,type,168,900);text('OVR',300,636,32,type)}
 if(motif==='gazelle'){
  c.save();c.translate(707,505);c.fillStyle=type;c.fill(new Path2D(gazelle));c.restore()
 }
 if(portrait.includes('legacy-shirt'))c.drawImage(face,317,585,446,368)
 else c.drawImage(face,280,505,520,464)
 c.fillStyle=legend?gradient(175,0,905,0,'#402806','#876328','#402806'):dark
 c.fillRect(182,950,716,128)
 line(185,950,895,950,metal,6);line(185,1078,895,1078,metal,6)
 text(name.toLocaleUpperCase('it'),540,1019,77,paper,642,850)
 const cell=624/stats.length
 stats.forEach(([label,value],i)=>{
  const x=228+(i+.5)*cell
  if(i)line(x-cell/2,1107,x-cell/2,1200,type+'50')
  text(value,x,1141,68,type,cell-18,850)
  text(label.toUpperCase(),x,1194,27,type,cell-15)
 })
 text('✦',540,1266,45,type)
 c.restore()
 // Margine per i comandi sovrapposti delle app social.
 c.drawImage(logo,327,197,72,81)
 text('Undicesimo',591,240,54,'#ffffff',335,720)
 lines.forEach((label,i)=>text(label,540,1416+i*70,48,trim,890))
 if(quote){
  // Mantieni unite le ultime due parole anche quando la battuta va a capo.
  const words=('«'+quote+'»').replace(/ (\S+)$/,'\u00a0$1').split(' ')
  const rows=['']
  c.font='500 37px DM'
  for(const word of words){
   const next=(rows.at(-1)+' '+word).trim()
   if(c.measureText(next).width>866&&rows.at(-1))rows.push(word)
   else rows[rows.length-1]=next
  }
  rows.forEach((row,i)=>text(row,540,1577+i*Math.min(50,150/rows.length),Math.min(37,148/rows.length),paper,885,500))
 }
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw Error('Immagine non disponibile.')
 return new File([blob],'Undicesimo-figurina.png',{type:'image/png'})
}
