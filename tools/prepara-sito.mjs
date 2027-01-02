import {copyFile,writeFile,mkdir,readFile,rm,lstat} from 'node:fs/promises'
import {dirname,join,normalize} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const output=join(root,'dist')
const files=new Set(`
index.html gruppo.html polso.html guida-polso.html 404.html manifest.webmanifest _headers _routes.json
passaggio.mjs app.js art.js store.js config.js avvisi-sw.js access.mjs engine.mjs fine-gara.mjs
formazioni.mjs gruppi.mjs match.mjs carriera.mjs leggende.mjs mercato.mjs menu.mjs polso-core.mjs polso.mjs prepartita.mjs
ricevute.mjs riconoscimenti.mjs riepilogo.mjs storia.mjs rosa.mjs stadio.mjs voci-testi.mjs repertorio.mjs pacchetti.mjs telecronisti.mjs telecronaca.mjs stagione.mjs versione.mjs
style.css polso.css dm.ttf dm.woff2 OFL.txt campo-linee.svg pallone-notte.svg pallone-onda.svg pallone-lampo.svg campo.svg logo.svg coppa.png
avvio.mp3 calcio-cambio.mp3 calcio-inizio.mp3 cambio.mp3 fischio.mp3 gol.mp3 palestra-cambio.mp3 palestra-inizio.mp3
icons/apple-touch-icon.png icons/favicon.png icons/icon-192.png icons/icon-512.png icons/maskable-512.png
vendor/LICENZA-QR.txt vendor/qrcode.mjs vendor/supabase-2.49.4/LICENSE
vendor/supabase-2.49.4/client.mjs vendor/supabase-2.49.4/supabase.js vendor/supabase-2.49.4/591.supabase.js
`.trim().split(/\s+/))
for(const file of files){
 const src=join(root,file)
 if(!(await lstat(src)).isFile())throw Error('Risorsa non valida '+file)
 if(!/\.m?js$/.test(file)||file.startsWith('vendor/'))continue
 const code=await readFile(src,'utf8')
 for(const [,path] of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+\.m?js)(?:\?[^'"]*)?['"]/g)){
  if(!files.has(normalize(join(dirname(file),path)).replaceAll('\\','/')))throw Error(file+' richiede '+path)
 }
}
await rm(output,{recursive:true,force:true})
for(const file of files){
 const dest=join(output,file)
 await mkdir(dirname(dest),{recursive:true})
 if(file==="index.html"||file==="gruppo.html"){
  const html=await readFile(join(root,file),"utf8")
  await writeFile(dest,html.replace("https://andreanave.github.io/Undicesimo/icons/","https://undicesimo.navelab.it/icons/"))
 }else await copyFile(join(root,file),dest)
}
console.log(files.size+' risorse web in dist')
