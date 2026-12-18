// Preparazione offline. Il referto originale e i due script restano fuori da Git.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual} from 'node:util'
import {fixture} from '../rosa.mjs'
import {outcome,recordedScore} from '../match.mjs'

const sameTeam=(actual,expected)=>Array.isArray(actual)&&isDeepStrictEqual([...actual].sort(),[...expected].sort())

export function correctReport(game,expected){
 if(!game||game.date!==expected.date||game.done!==true||![4,5,6].includes(game.scoring)||
    !sameTeam(game.a,expected.whites)||!sameTeam(game.b,expected.blacks)||
    game.eligible||game.judgments||game.tally)throw Error('Controlla data, squadre e formato del referto.')
 if(game.score===null){
  if(game.scoring===4||game.stats!==null)throw Error('Referto senza punteggio da controllare.')
 }else{
  const ids=[...game.a,...game.b]
  if(!sameTeam(Object.keys(game.stats??{}),ids)||ids.some(id=>!Array.isArray(game.stats[id])||game.stats[id].length!==4)||
    !isDeepStrictEqual(game.score,recordedScore(game,game.stats)))throw Error('Tabellino da controllare.')
 }
 if(outcome(game)!==1||(game.outcome!==undefined&&game.outcome!==1))throw Error('La vittoria dei Bianchi non risulta confermata.')
 const corrected={...structuredClone(game),scoring:6,outcome:1,score:null}
 for(const row of Object.values(corrected.stats??{}))row[0]=null
 return corrected
}

// Confronto esatto del singolo referto sotto lock. Il ripristino non sovrascrive le altre gare.
function sql(id,from,to){
 const json=value=>"convert_from(decode('"+Buffer.from(JSON.stringify(value)).toString('hex')+"','hex'),'UTF8')::jsonb"
 if(!/^[a-zA-Z0-9_-]+$/.test(id))throw Error('ID non valido.')
 return `begin;
do $rettifica$
declare
 percorso text[] := array['matches','${id}'];
 atteso jsonb := ${json(from)};
 nuovo jsonb := ${json(to)};
 attuale jsonb;
begin
 select data #> percorso into strict attuale from spogliatoio.club where id=1 and team_rules is not null for update;
 if attuale is distinct from atteso then raise exception 'Gara cambiata o operazione già eseguita'; end if;
 update spogliatoio.club set data=jsonb_set(data,percorso,nuovo,false),revision=revision+1 where id=1
 returning data #> percorso into strict attuale;
 if attuale is distinct from nuovo then raise exception 'Verifica della rettifica fallita'; end if;
end $rettifica$;
commit;
`
}

export function prepare(game,expected){
 const next=correctReport(game,expected)
 if(isDeepStrictEqual(game,next))throw Error('Rettifica già presente.')
 return {next,apply:sql(expected.id,game,next),restore:sql(expected.id,next,game)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const game=JSON.parse(readFileSync(0,'utf8'))
 const {next,apply,restore}=prepare(game,fixture)
 const dir=mkdtempSync(join(tmpdir(),'rettifica-'))
 for(const [name,text] of Object.entries({'prima.json':JSON.stringify(game),'dopo.json':JSON.stringify(next),'ripristina.sql':restore,'applica.sql':apply})){
  writeFileSync(join(dir,name),text,{mode:0o600,flag:'wx'})
 }
 console.log('File privati da verificare in',dir)
}
