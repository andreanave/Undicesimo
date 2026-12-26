import {readFileSync,writeFileSync} from 'node:fs'
import {demo} from '../engine.mjs'
import {loginId} from '../access.mjs'
const playersOnly=process.argv.includes('--giocatori')
const {MASTER,PLAYER,PREFIX}=process.env
if((!playersOnly&&(!MASTER||!PLAYER))||!PREFIX||!/^[a-zA-Z]{1,11}$/.test(PREFIX))throw Error('Impostare MASTER, PLAYER e PREFIX (da 1 a 11 lettere).')
if(!playersOnly&&loginId(MASTER)===loginId(PLAYER))throw Error('Servono due identità distinte.')
if(!playersOnly&&[MASTER,PLAYER].some(x=>!/^[A-Za-z0-9._-]+$/.test(x)))throw Error('Formato nome non valido.')
const {data,responses}=demo()
const rd=f=>readFileSync(f,'utf8')
const preflight=rd('tools/verifica.sql')
const sql=rd('supabase.sql').replace('begin;',`begin;
do $guard$
begin
 if to_regclass('spogliatoio.club') is not null then
  if exists(select from spogliatoio.club where owner_uid is not null or members<>'{}'::jsonb or data<>'{}'::jsonb or responses<>'{}'::jsonb or requests<>'{}'::jsonb) then
   raise exception 'Gruppo già configurato. Non sovrascrivere i dati. Esegui solo la verifica.';
  end if;
 end if;
end;
$guard$;`)+`
-- Popola la rosa solo se il gruppo è vuoto.
update spogliatoio.club set data='${JSON.stringify(data).replaceAll("'","''")}'::jsonb,
responses='${JSON.stringify(responses).replaceAll("'","''")}'::jsonb,revision=revision+1
where id=1 and data='{}'::jsonb and responses='{}'::jsonb and members='{}'::jsonb and owner_uid is null;
select owner_uid is not null as master_esistente, data->'players'->'p0'->>'name' as giocatore_p0 from spogliatoio.club where id=1;`
const initial=JSON.stringify(sql).replaceAll('<','\\u003c')
const code=rd('access.mjs').replaceAll('export ','')
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const players=Object.entries(data.players).map(([id,p])=>'<option value="'+id+'">'+escape(p.name)+' · '+id+'</option>').join('')
const ingresso=process.argv.includes('--navelab')?'https://undicesimo.navelab.it/gruppo':'https://andreanave.github.io/Undicesimo/gruppo.html'
const html=`<!doctype html><html lang="it"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline';style-src 'unsafe-inline';form-action 'none';base-uri 'none'"><title>Undicesimo · Inviti privati</title>
<style>*{box-sizing:border-box}body{max-width:620px;margin:20px auto;background:#edf5ee;color:#123629;padding:14px;font:16px/1.5 system-ui}h1,h2,p{margin:0 0 12px}section{border-radius:18px;padding:20px;margin:14px 0;background:white;box-shadow:0 4px 10px #07352508}b{color:#086348}label{display:block;font-weight:650}input,select,textarea,button{padding:10px;border:1px solid #c0d5c6;border-radius:10px;width:100%;margin:5px 0 12px;background:white;font:inherit;color:inherit}textarea{font:14px/1.4 monospace;resize:vertical}button{background:#08764a;color:white;font-weight:700;cursor:pointer}summary{cursor:pointer;font-weight:700}small{display:block}#msg{color:#943300}strong{color:#09503b}</style>
<h1>Undicesimo · Inviti</h1>
<p>Strumento privato per il master. Aprilo in un browser sul computer e tienilo fuori da GitHub. Non inviare il file al gruppo. Funziona sul dispositivo, senza connessioni di rete.</p>
${playersOnly?`<section><h2>Gruppo già attivo</h2>
<p>Usa questo strumento solo per chi non ha ancora un account. Prima controlla le schede in SQL Editor con la verifica qui sotto. Seleziona un giocatore libero. Se il nome della scheda non coincide, fermati.</p>
<details><summary>Verifica schede · sola lettura</summary>
<textarea id="check" readonly rows="6"></textarea></details></section>`:`
<section><details open><summary>Verifica del progetto · sola lettura</summary>
<p>In Supabase apri SQL Editor → New query, incolla questa verifica e premi Run. Non cambia dati. Leggi la colonna esito.</p>
<textarea id="check" readonly rows="4"></textarea>
<p><b>Configurare</b> indica uno spazio vuoto. Procedi con la configurazione sotto. <b>Pronto</b> indica che puoi saltarla. <b>Controllare</b> richiede di verificare le associazioni esistenti prima di procedere.</p>
<p>Se il master è già presente, evita di ricrearlo. Conserva sempre le credenziali esistenti finché non hai verificato il gruppo.</p></details></section>
<section><details><summary>Prima configurazione del database</summary>
<p>Usa un progetto Supabase dedicato. Conferma che Email sia abilitato, le registrazioni e gli accessi anonimi siano chiusi e la lunghezza minima sia 6. Salva un backup. Questo SQL sostituisce la funzione di accesso precedente e inizializza solo gruppi vuoti. Eventuali vecchi utenti dovranno essere abilitati prima di proseguire.</p>
<p>Esegui una volta nel SQL Editor. Verifica che il master sia assente e che p0 sia la tua scheda. Se i risultati sono diversi, fermati per evitare conflitti.</p>
<textarea id="init" readonly rows="6"></textarea></details></section>`}
<section><h2>1. Prepara un invito</h2>
<label>Scheda<select id="who"><option value="">${playersOnly?'Scegli un giocatore':'Master · nessuna scheda'}</option>${players}</select></label>
<label>Nome utente<input id="user" autocomplete="off" autocapitalize="off" value="${playersOnly?'':MASTER}"></label>
<p>La password temporanea segue la regola concordata. Ogni volta che generi un invito ottieni una chiave diversa. Conserva la terna corrispondente prima di chiudere.</p>
<button id="go">Genera invito privato</button><strong id="msg" role="alert"></strong></section>
<div id="out" hidden>
<section><h2>2. Crea l’account in Supabase</h2>
<p>Apri Authentication → Users → Add user → Create new user. Attiva Auto Confirm User. Usa i valori qui sotto solo nella dashboard. Conserva il link fino alla conferma del cambio password.</p>
<label>Email tecnica<input readonly id="email"></label><label>Password tecnica per Supabase<textarea id="key" readonly rows="2"></textarea></label>
<p>Non inviare la password tecnica. Usala solo nella dashboard. Prima di procedere controlla la scheda selezionata.</p>
<label>3. Esegui nel SQL Editor<textarea id="query" readonly rows="3"></textarea></label></section>
<section><h2>4. Consegna al destinatario</h2><p>Consegna solo dopo il completamento del collegamento in SQL Editor. Condividi in privato e usa canali separati per link e password. Se sei già entrato, esci o usa un altro browser.</p>
<label>Link di attivazione<textarea id="link" readonly rows="4"></textarea></label><label>Nome utente<input id="name" readonly></label><label>Password del primo accesso<input id="temp" readonly></label><p>Imposta subito una password personale di almeno 6 caratteri con un numero e un carattere speciale (es. ! ? #). Dopo il cambio accedi da ${ingresso} senza il frammento di attivazione. Il link iniziale non funzionerà più.</p></section>
</div>
<script>
${code}
const el=id=>document.getElementById(id)
el('check').value=${JSON.stringify(playersOnly?rd('tools/schede-inviti.sql'):preflight).replaceAll('<','\\u003c')}
${playersOnly?'':"el('init').value="+initial}
const invalidate=()=>{el('out').hidden=true;for(const id of ['email','key','query','link','name','temp'])el(id).value='';el('msg').textContent=''}
el('who').onchange=()=>{invalidate();el('user').value=${playersOnly?"''":`el('who').value===''?'${MASTER}':el('who').value==='p0'?'${PLAYER}':''`}}
el('user').oninput=invalidate
for(const x of document.querySelectorAll('[readonly]'))x.onclick=()=>x.select()
el('go').onclick=async()=>{
 if(!el('out').hidden&&!confirm('Generare una nuova chiave? Il nuovo link non è compatibile con le credenziali tecniche già create.'))return
 invalidate()
 try{
  const user=el('user').value.trim(),email=loginId(user),pid=el('who').value,token=inviteToken()
  ${playersOnly?"if(!pid)throw Error('Scegli prima un giocatore.')":''}
  const temp=firstPassword(user,'${PREFIX}')
  const password=await invitePassword(token,user,temp)
  if(user!==el('user').value.trim()||pid!==el('who').value)return
  el('email').value=email;el('key').value=password
  el('query').value="select spogliatoio.enroll('"+email.split('@')[0]+"', "+(pid?"'"+pid+"'":"null")+");"
  el('link').value='${ingresso}#attiva/'+token;el('name').value=user;el('temp').value=temp
  el('out').hidden=false
 }catch(e){el('msg').textContent=e.message}
}
</script></html>`
writeFileSync(playersOnly?'../Undicesimo-Inviti-giocatori.html':'../Undicesimo-Inviti-gruppo.html',html,{mode:0o600,flag:'wx'})
