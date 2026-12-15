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

Questo ramo usa Supabase per impostazione predefinita. Il deploy di questo ramo sostituisce la demo con la pagina di accesso. Prima del merge completare i punti 1–5 della configurazione condivisa. La pubblicazione su GitHub Pages non esegue SQL né abilita i provider di accesso.

## Prova locale

Per provare i giocatori fittizi, in una copia locale sostituisci tutto il contenuto di config.js con `export const supabaseConfig = null`. Mantieni questa modifica fuori dai commit. Con la configurazione originale si utilizza il progetto condiviso e le modifiche da autenticati possono interessare i dati reali.

Esegui `python3 -m http.server 3000 --bind 127.0.0.1` nella radice del progetto e visita http://localhost:3000. I moduli di index.html richiedono un server. Il menu in alto a destra cambia il profilo attivo, azzera i dati o ripristina l’esempio. In demo ogni profilo ha comandi da organizzatore. I dati restano nel browser, anche se il sito è su Pages. Cambiando browser o cancellando i dati del sito puoi perderli. I dati della demo non migrano in Supabase.

## Pubblicazione su GitHub Pages

1. Verifica che il ramo main contenga index.html nella radice dopo il merge della prima pull request.
2. In Settings → Pages scegli Deploy from a branch, main, / (root) e salva.
3. Visita https://andreanave.github.io/Undicesimo/ dopo il deploy. Per raccogliere risposte su telefoni diversi completa la configurazione sotto. Il sito statico e il codice sono pubblici. Non caricare dati reali, password o chiavi di servizio su GitHub.

## Attivazione del gruppo condiviso

1. Apri il [progetto Supabase di Undicesimo](https://supabase.com/dashboard/project/egbpvonalftduboqujfa). Per una nuova installazione crea un progetto dedicato e adatta i riferimenti qui sotto. Conserva la password del database in un gestore password.
2. Nel [SQL Editor](https://supabase.com/dashboard/project/egbpvonalftduboqujfa/sql/new) incolla l’intero [script di installazione](supabase.sql) e premi **Run**. Il comando finale per nominare l’organizzatore è commentato. Va usato separatamente al punto 6. Per verificare l’installazione esegui in una nuova query `select to_regprocedure('public.calcetto(text,jsonb)') as funzione;`. Il risultato deve contenere il nome della funzione.
3. In [Authentication → URL Configuration](https://supabase.com/dashboard/project/egbpvonalftduboqujfa/auth/url-configuration) imposta **Site URL** e aggiungi alle **Redirect URLs** l’indirizzo esatto `https://andreanave.github.io/Undicesimo/`, inclusa la barra finale. Aggiungi `http://localhost:3000/` solo per test locali di accesso.
4. In [Authentication → Providers](https://supabase.com/dashboard/project/egbpvonalftduboqujfa/auth/providers) apri Google. In [Google Auth Platform](https://console.cloud.google.com/auth/clients) scegli un progetto, configura il consenso per utenti esterni e crea un client OAuth di tipo Applicazione web. Come origine JavaScript autorizzata usa `https://andreanave.github.io`. Come URI di reindirizzamento autorizzato usa la callback che compare in Supabase, per questo progetto `https://egbpvonalftduboqujfa.supabase.co/auth/v1/callback`. Se Google è in modalità test, aggiungi il tuo indirizzo e quelli degli amici agli utenti di prova. Inserisci Client ID e Client Secret solo nella configurazione Google di Supabase, abilita il provider e salva. Consulta la [guida ufficiale](https://supabase.com/docs/guides/auth/social-login/auth-google).
5. [config.js](config.js) contiene già URL e chiave pubblicabile per questo progetto. Per una migrazione aggiorna entrambi dai valori mostrati in Connect. Non inserire mai una chiave segreta, service_role o il segreto Google nel codice. Quando SQL e Google sono pronti, integra il ramo in main e attendi il deploy. Se occorre ripristinare la demo, distribuisci la configurazione con valore null. Il database resta intatto.
6. Accedi con Google sul sito. In Supabase → Authentication → Users copia il tuo UID. In SQL Editor esegui separatamente il comando seguente, sostituendo il valore tra apici.

```sql
update spogliatoio.club set owner_uid='INSERISCI-UID' where id=1;
```

Ricarica il sito. Questa assegnazione manuale impedisce che un visitatore si nomini amministratore.

7. Crea le schede in Giocatori. Dal menu Account collega anche il tuo account alla tua scheda. Organizza una partita e usa Condividi per inviare il link. Se il browser interno di WhatsApp impedisce il login Google, apri il link in Safari o Chrome.
8. Gli amici accedono con Google e richiedono l’ingresso. Controlla con loro il codice UID attraverso un canale fidato, poi in Account associa ogni richiesta alla scheda corretta. Il nome dichiarato non prova l’identità. Per revocare l’accesso seleziona Nessun accesso. I dati già consultati non si possono ritirare.
9. Prima di fare uso reale prova con due account e dati fittizi. Verifica approvazione, sincronizzazione delle presenze, voto e revoca. L’app aggiorna i dati ogni 15 secondi mentre è visibile e al ritorno in primo piano. Limiti e disponibilità del piano gratuito dipendono dai fornitori. Il client carica lo storico completo, adatto a piccoli gruppi.

## Il giovedì sera

- Modifica campo, data e capienza con la matita. I presenti possono rispondere fino alla registrazione. L’organizzatore può aggiornare anche chi risponde a voce toccandone il nome. Se ci sono troppi presenti occorre concordare le riserve. La capienza è un massimo per la generazione.
- Genera con 4–16 presenti pari. La prima proposta minimizza un costo che somma distacco dei rating, squilibrio dei ruoli (priorità ai portieri) e frequenza delle coppie nelle ultime otto partite, con penalità maggiore per le coppie vincenti. Rigenera scorre fino a dieci varianti vicine alla migliore. Può esserci un’unica soluzione. Le posizioni sul campo sono indicative.
- Registra le azioni individuali. Il punteggio è la somma dei gol. Ricontrolla prima di confermare, non è prevista la correzione dall’interfaccia. Dopo la conferma ogni partecipante vota una volta, anche per un avversario. Condividi riutilizza il link della gara. Nessun messaggio WhatsApp viene letto o inviato in automatico.
- Chiudi il voto per pubblicare i conteggi e aggiornare i rating. Se la connessione cade durante la chiusura, ripeti il comando. In caso di parità positiva sono MVP tutti i primi. Supabase registra separatamente i partecipanti che hanno già votato e i conteggi per candidato, senza memorizzare una coppia votante-candidato. Con pochi votanti, osservando il database in tempo reale o tramite log, si possono dedurre preferenze. La demo conserva le scelte nel browser.
- Da Partite crea la prossima gara. Il voto di una gara precedente resta raggiungibile dallo storico. Il rating usa le ultime otto gare del giocatore con peso decrescente. La formula completa è consultabile in Classifica. Altezza e peso sono facoltativi, visibili al gruppo e non usati nella valutazione. Chiedi il consenso prima di inserirli.

## Verifiche

`node --test engine.test.mjs` controlla la composizione e il punteggio. Il font DM Sans è distribuito con la licenza OFL inclusa. In modalità condivisa il browser scarica supabase-js da esm.sh.
