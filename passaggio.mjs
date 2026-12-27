// Cambiare solo dopo la prova su dispositivi e il via libera del master.
const fase='spento'
export function destinazione(url,stato=fase){
 if(!['avviso','passaggio'].includes(stato)||url.origin!=='https://andreanave.github.io')return null
 const percorsi=new Map([['/Undicesimo/','/'],['/Undicesimo/index.html','/'],['/Undicesimo/gruppo.html','/gruppo'],['/Undicesimo/polso.html','/polso']])
 const path=percorsi.get(url.pathname)
 if(!path)return null
 return {href:'https://undicesimo.navelab.it'+path+url.search+url.hash,automatico:stato==='passaggio'&&path!=='/polso',polso:path==='/polso'}
}

const ultimo='undicesimo:passaggio:ultimo'
export const passiHome=[
 'Segna il tuo nome utente.',
 'Apri https://undicesimo.navelab.it in Safari e accedi.',
 'Tocca Condividi e scegli “Aggiungi alla schermata Home”.',
 'Apri la nuova icona e verifica l’accesso. Togli la vecchia icona solo dopo aver salvato tutti i referti.'
]
export function daHome(browser){
 return !!(browser.navigator.standalone||browser.matchMedia?.('(display-mode: standalone)').matches)
}
function azioni(storage,key){
 const value=JSON.parse(storage.getItem(key)??'[]')
 const events=Array.isArray(value)?value:value?.events
 return !Array.isArray(events)||events.length>0
}
function bozze(storage){
 return Object.keys(storage).some(key=>key.startsWith('undicesimo-referto:')||
   ((key.startsWith('undicesimo:cronaca:')||key.startsWith('undicesimo-polso-'))&&azioni(storage,key)))
}
// Se la memoria è illeggibile, mantieni aperta l'app precedente.
export function ingresso(target,{storage,home=false,partita,inCorso,oggi=new Date()},mostra,salta){
 if(!target)return
 if(target.polso&&(!partita||inCorso?.()||azioni(storage,partita)||azioni(storage,partita+'-tempi')))return
 const bozza=bozze(storage)
 if(target.automatico&&!home&&!bozza)return salta(target.href)
 const giorno=[oggi.getFullYear(),oggi.getMonth()+1,oggi.getDate()].join('-')
 if(storage.getItem(ultimo)===giorno)return
 storage.setItem(ultimo,giorno)
 mostra({...target,home,bozza})
}
function mostra({href,home,bozza,polso}){
 const box=document.createElement('dialog')
 box.className='passaggio'
 const title=document.createElement('h2')
 title.textContent='Undicesimo cambia indirizzo'
 box.append(title)
 const text=document.createElement('p')
 if(bozza)text.textContent='Hai referti o azioni su questo dispositivo. Prima di cambiare, completa il referto e trasferisci le azioni dal segnapunti.'
 else if(polso)text.textContent='Prima di cambiare link, controlla Riepilogo e QR e trasferisci le azioni al telefono.'
 else if(!home)text.textContent='Accedi al nuovo sito con le stesse credenziali.'
 if(text.textContent)box.append(text)
 if(home){
  const lista=document.createElement('ol')
  for(const passo of passiHome){
   const li=document.createElement('li')
   li.textContent=passo
   lista.append(li)
  }
  box.append(lista)
 }else if(!polso&&!bozza){
  const link=document.createElement('a')
  link.className='button wide'
  link.href=href
  link.rel='noreferrer'
  link.textContent='Apri il nuovo sito'
  box.append(link)
 }
 const close=document.createElement('button')
 close.textContent=polso?'Controlla il segnapunti':'Continua qui'
 close.onclick=()=>box.close()
 box.append(close)
 box.onclose=()=>box.remove()
 document.body.append(box)
 box.showModal()
}
export async function avvia(opzioni={}){
 const target=destinazione(new URL(location.href))
 if(!target)return
 const controlla=()=>ingresso(target,{...opzioni,home:daHome(window),storage:localStorage},mostra,href=>location.replace(href))
 try{
  if(navigator.locks)await navigator.locks.request(ultimo,controlla)
  else controlla()
 }catch{} // Accesso negato o dati locali danneggiati: nessun salto.
}
if(typeof document!=='undefined'&&!location.pathname.endsWith('/polso.html'))avvia()
