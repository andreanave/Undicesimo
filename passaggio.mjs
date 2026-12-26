// Cambiare solo dopo la prova su dispositivi e il via libera del master.
const fase='spento'
export function destinazione(url,stato=fase){
 if(!['avviso','passaggio'].includes(stato)||url.origin!=='https://andreanave.github.io')return null
 const percorsi=new Map([['/Undicesimo/','/'],['/Undicesimo/index.html','/'],['/Undicesimo/gruppo.html','/gruppo'],['/Undicesimo/polso.html','/polso']])
 const path=percorsi.get(url.pathname)
 if(!path)return null
 return {href:'https://undicesimo.navelab.it'+path+url.search+url.hash,automatico:stato==='passaggio'&&path!=='/polso',polso:path==='/polso'}
}
function ingresso(target){
 if(!target)return
 if(target.automatico){location.replace(target.href);return}
 const box=document.createElement('dialog')
 const title=document.createElement('h2')
 title.textContent='Undicesimo cambia indirizzo'
 const text=document.createElement('p')
 text.textContent=target.polso?'Prima di cambiare link, controlla Riepilogo e QR e trasferisci le azioni al telefono.':'Accedi di nuovo con le stesse credenziali. Conserva questa installazione finché hai referti da trasferire.'
 const close=document.createElement('button')
 close.textContent=target.polso?'Controlla il segnapunti':'Continua qui'
 close.onclick=()=>box.close()
 box.append(title,text,close)
 if(!target.polso){
  const link=document.createElement('a')
  link.className='button wide'
  link.href=target.href
  link.rel='noreferrer'
  link.textContent='Apri il nuovo sito'
  box.append(link)
 }
 box.onclose=()=>box.remove()
 document.body.append(box)
 box.showModal()
}
if(typeof document!=='undefined')ingresso(destinazione(new URL(location.href)))
