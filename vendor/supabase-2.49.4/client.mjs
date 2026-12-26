// La distribuzione ufficiale UMD richiede document.currentScript.
await new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src=new URL('./supabase.js',import.meta.url).href
 script.onload=resolve
 script.onerror=()=>reject(Error('Impossibile caricare il client Supabase.'))
 document.head.append(script)
})
export const {createClient}=globalThis.supabase
