# Undicesimo - L’assistente delle tue partite

Web app statica in italiano per un gruppo di calcetto. Nessuna compilazione richiesta. I giocatori di esempio sono inventati.

## Come orientarsi

| Se vuoi | Leggi |
| --- | --- |
| Capire per chi è nata l’app e dove può evolvere | [Visione del prodotto](docs/VISIONE.md) |
| Riprendere il lavoro da un’altra chat, fare verifiche o migrare | [Guida di continuità](docs/CONTINUITA.md) |
| Riprodurre calcoli, struttura dati e permessi | [Specifiche](docs/SPECIFICHE.md) |
| Ricostruire decisioni, limiti e cambiamenti | [Registro](CHANGELOG.md) |
| Contribuire in un nuovo ramo | [Istruzioni di progetto](AGENTS.md) e [modello della PR](.github/pull_request_template.md) |

Questo ramo usa Supabase per impostazione predefinita. Il deploy di questo ramo sostituisce la demo con la pagina di accesso. Prima del merge preparare il database e il primo account seguendo le istruzioni sotto. La pubblicazione su GitHub Pages non esegue SQL né abilita i provider di accesso.

## Prova locale

Per provare i giocatori fittizi, in una copia locale sostituisci tutto il contenuto di config.js con `export const supabaseConfig = null`. Mantieni questa modifica fuori dai commit. Con la configurazione originale si utilizza il progetto condiviso e le modifiche da autenticati possono interessare i dati reali.

Esegui `python3 -m http.server 3000 --bind 127.0.0.1` nella radice del progetto e visita http://localhost:3000. I moduli di index.html richiedono un server. Il menu in alto a destra cambia il profilo attivo, azzera i dati o ripristina l’esempio. In demo ogni profilo ha comandi da organizzatore. I dati restano nel browser, anche se il sito è su Pages. Cambiando browser o cancellando i dati del sito puoi perderli. I dati della demo non migrano in Supabase.

## Pubblicazione su GitHub Pages

1. Verifica che il ramo main contenga index.html nella radice dopo il merge della prima pull request.
2. In Settings → Pages scegli Deploy from a branch, main, / (root) e salva.
3. Visita https://andreanave.github.io/Undicesimo/ dopo il deploy. Per raccogliere risposte su telefoni diversi completa la configurazione sotto. Il sito statico e il codice sono pubblici. Non caricare dati reali, password o chiavi di servizio su GitHub.

## Attivazione del gruppo condiviso

1. Apri il [progetto Supabase di Undicesimo](https://supabase.com/dashboard/project/egbpvonalftduboqujfa). Per una nuova installazione crea un progetto dedicato e adatta i riferimenti qui sotto. Conserva la password del database in un gestore password.
2. Nel [SQL Editor](https://supabase.com/dashboard/project/egbpvonalftduboqujfa/sql/new) incolla l’intero [script di installazione](supabase.sql) e premi **Run**. Il comando finale per nominare l’organizzatore è commentato. Va usato separatamente al punto 5. Per verificare l’installazione esegui in una nuova query `select to_regprocedure('public.calcetto(text,jsonb)') as funzione;`. Il risultato deve contenere il nome della funzione.
3. In [Authentication → Sign In / Providers](https://supabase.com/dashboard/project/egbpvonalftduboqujfa/auth/providers) lascia attivo **Email** per le password, disattiva **Allow new users to sign up** e salva. Lascia disattivati gli accessi anonimi e social. È la dashboard a bloccare la registrazione pubblica anche via API. L’app non presenta un modulo di registrazione.
4. In [Authentication → Users](https://supabase.com/dashboard/project/egbpvonalftduboqujfa/auth/users) seleziona **Add user → Create new user**. Per esempio, per entrare come `andrea` inserisci `andrea@undicesimo.invalid` nel campo Email, genera una password lunga e unica e attiva **Auto Confirm User**. In alternativa, per accedere con un indirizzo completo usa una casella controllata dal titolare e verifica l’identità prima della conferma manuale. Usa la creazione diretta, perché gli inviti via posta non arrivano agli indirizzi tecnici. Conserva la password in un gestore password.
5. Copia l’UID del tuo account dalla scheda Users. Nel [SQL Editor](https://supabase.com/dashboard/project/egbpvonalftduboqujfa/sql/new) sostituisci il segnaposto tra apici con il tuo UID ed esegui una sola volta questa query per il primo organizzatore.

```sql
update spogliatoio.club
set owner_uid = 'INSERISCI-UID'
where id = 1 and owner_uid is null
returning owner_uid;
```

La query deve restituire il tuo UID. Se non restituisce righe, verifica l’organizzatore già impostato prima di intervenire. Per gli altri giocatori non eseguire questa query.

6. Dopo il merge e la pubblicazione, entra sul sito con la password e l’identificativo scelto. Per `andrea@undicesimo.invalid` basta `andrea`. Per `andrea@example.org` va inserito l’indirizzo completo. Le due identità sono distinte e non si collegano automaticamente. In Giocatori crea le schede, poi in Account collega anche il tuo profilo. La prima verifica va fatta con un secondo account di prova prima di distribuire le credenziali al gruppo.

### Come gestire i giocatori

- Per ogni amico ripeti solo il punto 4. Per un nome utente breve usa da 3 a 24 caratteri tra lettere latine senza accenti, cifre, trattino e underscore. Il primo deve essere una lettera o una cifra. Scrivi l’identificativo tecnico in minuscolo. Il nome pubblico sulla scheda è indipendente dal nome utente.
- Consegna a ciascuno le proprie credenziali in privato. Chiedi di usare **Cambia password** al primo accesso. È disponibile sia prima dell’approvazione sia in Account. La modifica non è forzata. Non inserire password nel repository, nella chat di gruppo o nelle tabelle del calcetto.
- Il giocatore seleziona **Richiedi accesso** e inserisce il nome della propria scheda. Verifica che il codice mostrato nella richiesta coincida con l’UID di quell’utente in Supabase. Da Account associa la richiesta alla scheda corretta. Fino a quel momento il giocatore non vede il gruppo.
- Per revocare l’accesso seleziona **Nessun accesso** per l’account. I dati già consultati non si possono ritirare. L’app aggiorna i dati ogni 15 secondi in primo piano e al ritorno alla pagina.
- **Password dimenticata.** Gli indirizzi tecnici non ricevono email. Verifica l’identità dell’amico, scollega l’account e disabilitalo dalla dashboard. Crea un nuovo account con un altro nome utente e collegalo alla stessa scheda. Le partite restano associate alla scheda. Se perdi l’accesso come organizzatore, dal pannello Supabase crea un nuovo utente e sostituisci il vecchio owner_uid nella riga 1 solo dopo aver verificato entrambi gli UID. Scollega la vecchia associazione e riutilizza la tua scheda.

[config.js](config.js) contiene solo URL e chiave pubblicabile. Se cambi progetto, aggiorna entrambi. La configurazione Site URL già salvata può restare invariata. Le password passano direttamente a Supabase Auth. Non servono provider social né un indirizzo personale. Per ripristinare la demo ridistribuisci la configurazione con valore null. Il database resta intatto.

## Il giovedì sera

- Modifica campo, data e capienza con la matita. I presenti possono rispondere fino alla registrazione. L’organizzatore può aggiornare anche chi risponde a voce toccandone il nome. Se ci sono troppi presenti occorre concordare le riserve. La capienza è un massimo per la generazione.
- Genera con 4–16 presenti pari. La prima proposta minimizza un costo che somma distacco dei rating, squilibrio dei ruoli (priorità ai portieri) e frequenza delle coppie nelle ultime otto partite, con penalità maggiore per le coppie vincenti. Rigenera scorre fino a dieci varianti vicine alla migliore. Può esserci un’unica soluzione. Le posizioni sul campo sono indicative.
- Registra le azioni individuali. Il punteggio è la somma dei gol. Ricontrolla prima di confermare, non è prevista la correzione dall’interfaccia. Dopo la conferma ogni partecipante vota una volta, anche per un avversario. Condividi riutilizza il link della gara. Nessun messaggio WhatsApp viene letto o inviato in automatico.
- Chiudi il voto per pubblicare i conteggi e aggiornare i rating. Se la connessione cade durante la chiusura, ripeti il comando. In caso di parità positiva sono MVP tutti i primi. Supabase registra separatamente i partecipanti che hanno già votato e i conteggi per candidato, senza memorizzare una coppia votante-candidato. Con pochi votanti, osservando il database in tempo reale o tramite log, si possono dedurre preferenze. La demo conserva le scelte nel browser.
- Da Partite crea la prossima gara. Il voto di una gara precedente resta raggiungibile dallo storico. Il rating usa le ultime otto gare del giocatore con peso decrescente. La formula completa è consultabile in Classifica. Altezza e peso sono facoltativi, visibili al gruppo e non usati nella valutazione. Chiedi il consenso prima di inserirli.

## Verifiche

`node --test engine.test.mjs username.test.mjs` controlla le squadre, il punteggio e le regole del nome utente. Il font DM Sans è distribuito con la licenza OFL inclusa. In modalità condivisa il browser scarica supabase-js da esm.sh.
