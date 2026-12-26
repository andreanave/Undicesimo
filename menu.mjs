const mobile=()=>matchMedia('(max-width:600px)').matches
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
function move(node,from,to,duration){
 if(motion()&&node.animate)return node.animate([from,to],{duration,easing:'cubic-bezier(.2,.8,.25,1)'})
}
let closing
export function dismiss(panel,from={}){
 if(!panel.open||closing)return
 const animation=panel.hasAttribute('data-sheet')&&move(panel,from,{
  transform:mobile()?'translateY(100%)':'translateY(10px)',opacity:0
 },150)
 if(!animation)return panel.close()
 const header=panel.firstElementChild
 closing=animation
 animation.onfinish=()=>{
  closing=null
  if(panel.open&&panel.firstElementChild===header)panel.close()
 }
}
export function presentMenu(panel,nested,back){
 closing=null
 panel.getAnimations?.().forEach(a=>a.cancel())
 const sheet=!!panel.querySelector('.quick-actions,.account-block')
 panel.toggleAttribute('data-sheet',sheet)
 if(!nested)panel.showModal()
 if(nested)move(panel.querySelector('form'),{clipPath:back?'inset(0 10% 0 0)':'inset(0 0 0 10%)',opacity:.5},{clipPath:'inset(0)',opacity:1},160)
 else move(panel,{transform:sheet&&mobile()?'translateY(55%)':'translateY(14px)',opacity:0},{transform:'none',opacity:1},200)
 if(!sheet)return
 const header=panel.firstElementChild
 let drag
 header.onpointerdown=e=>{
  if(!mobile()||!e.isPrimary||e.button||e.target.closest('button')||closing)return
  header.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,y:e.clientY}
 }
 header.onpointermove=e=>{
  if(drag?.id===e.pointerId&&motion())panel.style.transform='translateY('+Math.max(0,e.clientY-drag.y)+'px)'
 }
 header.onpointerup=header.onlostpointercapture=header.onpointercancel=e=>{
  if(drag?.id!==e.pointerId)return
  const down=e.type==='pointerup'&&e.clientY-drag.y>72
  drag=null
  const transform=panel.style.transform
  panel.style.transform=''
  if(down)dismiss(panel,{transform})
  else if(transform)move(panel,{transform},{transform:'none'},140)
 }
}
export function shortcuts(main,panel,show){
 const selector='button[data-act^="profile "]'
 let press,blocked=false
 function cancel(){clearTimeout(press?.timer);press=null}
 function launch(button){
  cancel()
  if(!button.isConnected||panel.open||button.disabled)return
  show(button.dataset.act.slice(8))
 }
 document.addEventListener('pointerdown',e=>{
  cancel()
  blocked=false
  const button=e.target.closest(selector)
  if(!button||!main.contains(button)||panel.open||!e.isPrimary||e.button)return
  press={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{blocked=true;launch(button)},520)}
 },true)
 document.addEventListener('pointermove',e=>{
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)cancel()
 },true)
 for(const event of ['pointerup','pointercancel','scroll','blur'])window.addEventListener(event,cancel,true)
 document.addEventListener('click',e=>{
  if(blocked&&e.detail){e.preventDefault();e.stopImmediatePropagation();blocked=false}
 },true)
 main.addEventListener('contextmenu',e=>{
  const button=e.target.closest(selector)
  if(button){e.preventDefault();launch(button)}
 })
 main.addEventListener('keydown',e=>{
  const button=e.target.closest(selector)
  if(button&&(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10')){e.preventDefault();launch(button)}
 })
}
