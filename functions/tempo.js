// Una richiesta HTTPS ascolta un solo aggiornamento del timer. Niente scritture.
import {supabaseConfig} from '../config.js'

const reply=(status,data)=>new Response(data?JSON.stringify(data):null,{status,headers:{
 'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}})
export async function onRequest({request}){
 if(request.method!=='POST')return reply(405)
 if(request.headers.get('Origin')!==new URL(request.url).origin)return reply(403)
 if(request.headers.get('Content-Length')!=='48')return reply(400)
 const key=await request.text()
 if(!/^[a-f0-9]{48}$/.test(key))return reply(400)
 const topic='realtime:stadio-'+key
 const ctrl=new AbortController()
 let ws,timeout,finish
 const abort=()=>finish?.(204)
 try{
  return await new Promise(resolve=>{
   let done=false
   finish=(code,data)=>{
    if(done)return
    done=true
    resolve(reply(code,data))
   }
   timeout=setTimeout(abort,11000)
   request.signal.addEventListener('abort',abort,{once:true})
   if(request.signal.aborted)return abort()
   const endpoint=supabaseConfig.url+'/realtime/v1/websocket?apikey='+encodeURIComponent(supabaseConfig.key)+'&vsn=1.0.0'
   fetch(endpoint,{headers:{Upgrade:'websocket'},signal:ctrl.signal,redirect:'error'}).then(response=>{
    ws=response.webSocket
    if(!ws)return finish(502)
    ws.accept()
    if(done)return ws.close()
    ws.addEventListener('close',()=>finish(502))
    ws.addEventListener('error',()=>finish(502))
    ws.addEventListener('message',({data})=>{
     let msg
     try{msg=JSON.parse(typeof data==='string'?data:new TextDecoder().decode(data))}catch{return}
     if(msg?.topic!==topic)return
     if(msg.event==='phx_reply'&&msg.payload?.status!=='ok')return finish(502)
     if(msg.event!=='broadcast'||msg.payload?.event!=='timer')return
     const t=msg.payload.payload??msg.payload
     if(!Number.isSafeInteger(t.at)||!Number.isFinite(t.ms)||t.ms<0||t.ms>3600000||
        typeof t.running!=='boolean'||typeof t.ended!=='boolean')return
     finish(200,{at:t.at,ms:t.ms,running:t.running,ended:t.ended,
      saved:Number.isSafeInteger(t.saved)?t.saved:undefined,
      ack:typeof t.ack==='string'&&/^\d{1,16}-\d{1,12}$/.test(t.ack)?t.ack:undefined})
    })
    ws.send(JSON.stringify({topic,event:'phx_join',ref:'1',payload:{config:{
     broadcast:{self:false,ack:false},presence:{enabled:false},postgres_changes:[],private:false
    }}}))
   }).catch(()=>finish(502))
  })
 }catch{return reply(502)}
 finally{
  clearTimeout(timeout)
  request.signal.removeEventListener('abort',abort)
  if(ws){try{ws.close()}catch{}}else ctrl.abort()
 }
}
