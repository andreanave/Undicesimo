// Solo gruppo.html usa Supabase. Questa è una chiave pubblicabile per browser.
// I permessi vengono verificati nel database. Nessuna chiave di servizio nel client.
export const supabaseConfig=globalThis.location?.pathname.endsWith('/gruppo.html')?{
 url:'https://egbpvonalftduboqujfa.supabase.co',
 key:'sb_publishable_jUYkZTNKvKw2J4xxvCu4gA_TDkeYAwj'
}:null
