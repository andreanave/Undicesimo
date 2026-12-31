// Operazione locale da una cartella privata, separata dalla build web.
// I percorsi sono espliciti. Nessun caricamento, download o servizio di sintesi.
import {createHash} from 'node:crypto'
import {readFile,mkdir,writeFile,realpath} from 'node:fs/promises'
import {join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {slots} from '../repertorio.mjs'
import {allVolumes} from '../pacchetti.mjs'
const source=process.argv[2]
if(!source)throw Error('Indica la cartella privata degli MP3, esterna alla repository.')
const dir=await realpath(resolve(source))
const root=await realpath(fileURLToPath(new URL('../',import.meta.url)))
if(dir===root||dir.startsWith(root+sep))throw Error('Sposta gli audio fuori dalla repository.')
const edition=Number(process.argv[3]||1)
if(![1,2].includes(edition))throw Error('Edizione non valida.')
const folder=join(dir,'v'+edition)
const roles=edition===2?{}:JSON.parse(await readFile(join(dir,'voci.json'),'utf8'))
const files=[]
for(const [part,items] of allVolumes(slots).entries()){
 if((items[0].edition||1)!==edition)continue
 const clips=[]
 for(const {id,kind,speaker:voice} of items){
  const bytes=await readFile(join(dir,id+'.mp3'))
  if(!bytes.length||bytes.length>1500000||!(bytes.toString('ascii',0,3)==='ID3'||bytes[0]===255&&(bytes[1]&224)===224))
   throw Error('Verifica MP3 '+id)
  const speaker=voice||(kind==='crowd'?'Pubblico':roles[id])
  if(!speaker||(!voice&&!['Cronaca','Commento','Pubblico'].includes(speaker)))throw Error('Manca la voce per '+id)
  clips.push({id,speaker,hash:createHash('sha256').update(bytes).digest('hex'),audio:bytes.toString('base64')})
 }
 const body=JSON.stringify({edition,part,clips})
 if(Buffer.byteLength(body)>4000000)throw Error('Volume troppo grande '+part)
 files.push([part,body])
}
await mkdir(folder,{mode:0o700})
for(const [i,body] of files)await writeFile(join(folder,i+'.json'),body,{flag:'wx',mode:0o600})
console.log(files.length+' volumi privati. Verifica gli audio prima della pubblicazione.')
