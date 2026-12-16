// La demo è disponibile solo in sviluppo locale con ?demo=1.
// I permessi vengono verificati nel database. Nessuna chiave di servizio nel client.
export function isDemo(location){
 return !!location&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  &&new URLSearchParams(location.search).get('demo')==='1'
}
export const supabaseConfig=isDemo(globalThis.location)?null:{
 url:'https://egbpvonalftduboqujfa.supabase.co',
 key:'sb_publishable_jUYkZTNKvKw2J4xxvCu4gA_TDkeYAwj'
}
