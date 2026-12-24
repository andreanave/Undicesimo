// Copia privata sul dispositivo. Nessun recupero dal server o allegato ai link.
const base=(s)=>'undicesimo:scheda:'+JSON.stringify([s.club,s.uid])+':'
const keyFor=(s,f)=>base(s)+JSON.stringify([f.key,f.player])
const available=(s,f)=>!!(s.club&&s.uid&&f?.player&&f.key&&!s.gate)
export function remember(s,f,choices){
 if(!available(s,f))return false
 try{localStorage.setItem(keyFor(s,f),JSON.stringify(choices));return true}
 catch{return false}
}
export function receipt(s,f){
 if(!available(s,f)||!f.voted||f.phase!=='open')return null
 try{
  const c=JSON.parse(localStorage.getItem(keyFor(s,f)))
  return c&&typeof c==='object'&&!Array.isArray(c)?c:null
 }catch{return null}
}
export function forgetClosed(s){
 if(!s.club||!s.uid||s.gate)return
 try{
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(base(s)))continue
   const [id]=JSON.parse(key.slice(base(s).length))
   const game=s.data.matches?.[id]
   if(!game||game.done)localStorage.removeItem(key)
  }
 }catch{}
}
