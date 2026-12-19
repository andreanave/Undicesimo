// Service worker dedicato agli avvisi. Nessuna cache di sessioni o dati di gruppo.
self.addEventListener('push',event=>{
 let msg
 try{msg=event.data.json()}catch{return}
 const {op,gid,mid}=msg
 if(!['vote','teams'].includes(op)||!Number.isSafeInteger(gid)||gid<1||!/^[\w-]{1,100}$/.test(mid))return
 event.waitUntil(self.registration.showNotification('Undicesimo',{
  body:op==='vote'?'È aperto il voto di fine partita.':'Le squadre sono pronte.',
  icon:'icons/icon-192.png',tag:[op,gid,mid].join('-'),data:{op,gid,mid}
 }))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 const {op,gid,mid}=event.notification.data
 const url=new URL('./',self.registration.scope)
 url.searchParams.set('gruppo',gid)
 url.hash=(op==='vote'?'vota/':'')+encodeURIComponent(mid)
 event.waitUntil(self.clients.openWindow(url.href))
})
