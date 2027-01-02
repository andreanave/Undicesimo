# Riprendere o migrare Undicesimo

## 38.3 · Leggenda al primo accesso

Patch silenziosa con le note 38.2. Nessuna migrazione SQL. La preferenza opzionale `legends_intro_seen` appartiene a user_metadata e non va usata per autorizzazioni. Verificare `SOLO_CUORI=1 node tools/check-gruppi-ui.mjs` e SOLO_VERSIONE anche con WEBKIT=1. Per il ripristino ridistribuire la 38.2 che ignora il campo.

## 38.2 · Duelli tra presenti

Prima del sito applicare una volta 20270103100000_duelli_privati.sql. Verificare RLS attiva, lettura diretta negata e RPC riservata agli autenticati. Per tornare indietro ripubblicare il sito 38.1 ed eseguire `revoke execute on function public.duelli(integer,text,text,text,text) from authenticated`. Conservare spogliatoio.duelli e ripristinare con `grant execute on function public.duelli(integer,text,text,text,text) to authenticated` senza ripetere la migrazione.

Eseguire `node tools/check-pronostici.mjs` e `SOLO_DUELLI=1 node tools/check-gruppi-ui.mjs` anche con WEBKIT=1. Ripetere per SOLO_SFIDE, SOLO_PRONOSTICI e SOLO_CARRIERA.

## 38.1 · Sfide, segnapunti e accesso

Applicare la migrazione recupero_sei_ore una sola volta dopo recupero_password, distribuire attiva-invito e recupera-password mantenendo la configurazione JWT esistente e aggiornare sito e polso. Per tornare indietro usare tools/ritorno-recupero-sei-ore.sql e ripubblicare le funzioni e il sito della 38.0. I link emessi mantengono la scadenza registrata alla creazione. Nessuna migrazione di email.

Ripetere node tools/check-gruppi.mjs, node tools/check-identita.mjs, node tools/check-formazioni-ui.mjs e CHROMIUM=/usr/bin/chromium python3 tools/check-polso.py. Per tools/check-gruppi-ui.mjs provare singolarmente SOLO_SFIDE, SOLO_CUORI, SOLO_PRONOSTICI, SOLO_VERSIONE, SOLO_SYNC, SOLO_ARBITRO, SOLO_STADIO, SOLO_BOZZA, SOLO_POST_PARTITA e SOLO_GESTIONE impostando ogni flag a 1, anche con WEBKIT=1.

## 38.0 · Carriera e trofei

Includere carriera.mjs nel sito. Nessuna migrazione, per ripristinare ripubblicare la 37.19. Verificare con node --test carriera.test.mjs e tools/check-gruppi-ui.mjs usando separatamente SOLO_CARRIERA, SOLO_FANTASY, SOLO_VOCE, SOLO_STADIO, SOLO_VERSIONE a 1 anche con WEBKIT=1. Su iPhone controllare inclinazione facoltativa, chiusura del pannello e condivisione PNG. Per una futura classifica dei patrimoni servono adesione e un registro condiviso delle operazioni. Oggi il portafoglio resta sul dispositivo.

## 37.19 · Studio avatar

Nessuna migrazione. Continuare ad aggiungere opzioni in coda, usando chiavi di 2–16 lettere minuscole e valori numerici interi da 0 a 99. In caso di ritorno alla 37.18 gli indici nuovi verranno visualizzati con valori di ripiego. Evitare di risalvare tali avatar dal vecchio editor per preservare le scelte. Verificare con SOLO_AVATAR=1 node tools/check-gruppi-ui.mjs anche con WEBKIT=1.

## 37.18 · Navigazione e sincronizzazione

Nessuna migrazione. Le ottimizzazioni di Supabase riguardano il numero di richieste dal client. Per tornare indietro ripubblicare la build 37.17. Le novità dell’album restano visibili a chi non le ha ancora lette. Conservare il TTF per i client precedenti. Il WOFF2 si ricava da dm.ttf con fontTools e Brotli impostando TTFont.flavor a woff2 senza rimuovere glifi.

Usare SOLO_FLUIDITA=1 node tools/check-gruppi-ui.mjs anche con WEBKIT=1. La prova simula 24 giocatori e 82 gare. Controlla le letture, il rientro, il cambio di revisione e le votazioni aperte. Le mediane dei tempi di navigazione dipendono dalla macchina e dal carico.

## 37.17 · Cuori e storie delle figurine

Prima del sito applicare `supabase/migrations/20270101235452_cuori_leggende.sql` dopo le migrazioni dei gruppi e del master collegato. La tabella privata ha RLS e nessun accesso diretto dal browser. Salvare separatamente `spogliatoio.cuori_leggende` nelle copie private. In ripristino ricreare prima i gruppi mantenendo gli ID. Per tornare indietro ripubblicare 37.16 e, se necessario, eseguire `revoke execute on function public.cuori_leggende(integer,text,boolean) from authenticated`. Conservare tabella e dati. Per riabilitare usare `grant execute on function public.cuori_leggende(integer,text,boolean) to authenticated`.

Includere `storia.mjs` nel sito. Ripetere le verifiche di 37.16 e `SOLO_CUORI=1 node tools/check-gruppi-ui.mjs` anche con `WEBKIT=1`. Su telefono controllare salvataggio, condivisione del file e passaggio a Instagram senza pubblicare.

## 37.16 · Leggende

Nessuna migrazione. Il master usa il salvataggio del gruppo con revisione. Mantenere la proprietà opzionale `data.legends` nelle copie private. In caso di errore di inserimento correggere la voce dal pannello del master. In caso di cancellazione recuperare dalla copia del gruppo solo la voce interessata, verificando la revisione e le altre modifiche prima del ripristino. Una versione web precedente nasconde l’album. Non inserire mai le leggende fra i giocatori attivi per farle apparire.

Aggiungere `leggende.mjs` alla build. Verificare con i test Node, `node tools/check-pronostici.mjs` (permessi su dati sintetici), `node tools/check-identita.mjs` e `SOLO_LEGGENDE=1 node tools/check-gruppi-ui.mjs` anche con WEBKIT=1. Provare la creazione dell’avatar e il passaggio a un secondo dispositivo.

## 37.15 · Quotazioni e rosa fantasy

Release solo web. Pubblicare HTML, JS, CSS e moduli tramite la build consueta. Nessuna migrazione. Eseguire i test Node, `node tools/check-identita.mjs` e `node tools/check-gruppi-ui.mjs` con una variabile a 1 per volta fra SOLO_FANTASY, SOLO_MASTER, SOLO_BOZZA, SOLO_MERCATO, SOLO_PRONOSTICI e SOLO_VERSIONE. Ripetere con WEBKIT=1. Provare anche il rientro dalla Home con una figurina acquistata.

La simulazione vive nella chiave locale `undicesimo:fantasy:` seguita dalla coppia JSON gruppo e account. Cancellare i dati dell’app azzera anche questa rosa, senza recupero dal server. Per tornare alla versione precedente ripubblicarla con numero superiore, preservando la chiave. Il rollback nasconde la simulazione e ripristina la formula di prezzo precedente.

## 37.14 · Bozze, mercato e pronostici

Applicare una volta la migrazione additiva `supabase/migrations/20270101224735_bozze_pronostici.sql` dopo convocazioni, gruppi e master in campo, prima della build web. Verificare che entrambe le tabelle abbiano RLS, che anon e authenticated non leggano direttamente e che solo authenticated fra i ruoli client possa eseguire le due funzioni. La nuova bozza resta separata dal documento condiviso. Conservare entrambe le tabelle nelle copie private del gruppo.

Verificare con `node tools/check-pronostici.mjs` (PGlite) e i controlli 37.13, aggiungendo `SOLO_PRONOSTICI=1` nei due motori. Per ripristinare il sito precedente pubblicarlo con un numero superiore. Se necessario sospendere le scritture revocando EXECUTE ad authenticated per `public.bozza_squadre(integer,text,text,bigint,jsonb)` e `public.pronostico(integer,text,text,jsonb)`. Conservare i dati e ripristinare i grant dopo il controllo. Un ripristino web non ripubblica squadre ritirate.

## 37.13 · Figurine e mercato

Nessuna migrazione o nuova dipendenza. Includere il modulo `mercato.mjs` tra le risorse della build. Verificare con Node 24, `node --test --test-isolation=none *.test.mjs`, `node tools/check-identita.mjs` e `node tools/check-gruppi-ui.mjs` con una variabile alla volta impostata a 1 tra SOLO_MERCATO, SOLO_COCCARDE, SOLO_BOZZA, SOLO_MENU, SOLO_GRAFICA, SOLO_PROFILO, SOLO_GUIDA e SOLO_VERSIONE. Ripetere le prove di gruppo con WEBKIT=1. Generare con `node tools/prepara-sito.mjs`. Verificare che HTML, moduli e CSS corrispondano alla versione pubblicata. Per tornare indietro ripubblicare i file precedenti con una versione superiore.

La guida è disponibile da Account e viene proposta ai giocatori su telefono anche dopo le note. Il permesso per le notifiche richiede sempre un gesto esplicito. Per verificare l’aggiornamento lasciare aperto un modulo durante un rilascio, tornare nell’app e chiudere il modulo. Controllare che il gruppo e la pagina siano conservati e le novità appaiano una sola volta per account e dispositivo.

## 37.12 · Dal referto ai premi

Aggiornamento web senza migrazione. Eseguire i test Node e `node tools/check-gruppi-ui.mjs` con una variabile alla volta impostata a 1 tra SOLO_VOTO_ARBITRO, SOLO_POST_PARTITA, SOLO_VERSIONE, SOLO_COCCARDE e SOLO_ARBITRO. Ripetere con WEBKIT=1. Usare il gruppo simulato per la chiusura e la decisione sui bonus, entrambe definitive. Pubblicare con `node tools/prepara-sito.mjs`. La versione dell’app è visibile in Account. Le ultime note restano quelle della 37.11. Per ripristinare il client precedente ripubblicare i suoi file con un numero di versione più alto.

## 37.11 · Cinque voci in campo

Per il gruppo abilitato servono il bucket privato esistente e la funzione libreria-stadio con JWT attivo. Nessuna modifica SQL. Prima di pubblicare il sito, verifica che i cinque volumi aggiuntivi siano presenti in `<gruppo>/v2/` con nomi da 12.json a 16.json e che la funzione legga le due edizioni. La funzione pubblicata non genera voci. I file dei video e le credenziali restano fuori dal repository.

Per il ripristino usa la revisione corrispondente e gli MP3 privati identificati da telecronisti.mjs. Esegui `node tools/prepara-libreria.mjs /percorso/privato 2` nella cartella del progetto. Carica i cinque JSON risultanti con la procedura di verifica della 37.10, senza sovrascrivere v1. Per la prima edizione resta valido il comando precedente senza il parametro 2. In caso di problemi ripubblica il sito 37.10 e conserva entrambi gli archivi. Il vecchio client chiede solo le prime dodici parti.

Ripeti i controlli della 37.10. SOLO_PACCHETTI verifica anche l’aggiornamento da 188 audio, i cambi rapidi di telecronista e i nuovi duetti. Verifica le risorse telecronisti.mjs, repertorio.mjs, pacchetti.mjs e stadio.mjs nella build. Sul telefono prova ciascuna nuova voce e poi una sequenza di gol e assist prima di una partita.

## 37.10 · Telecronaca pronta

Ramo di distribuzione `release/cloudflare`. Nessuna migrazione SQL. La raccolta usa il bucket privato `undicesimo-voci` e la funzione `libreria-stadio` con verifica JWT attiva. Le chiavi Supabase sono quelle dell’ambiente Edge. Il client abilita la raccolta per il gruppo 1, allineato alla configurazione FISH_CLUB_ID. Evitare policy di accesso generico agli oggetti. La funzione di lettura non accetta scritture, sintesi o percorsi liberi.

Per ripristinare l’edizione da backup usa una cartella privata esterna al progetto. Inserisci gli MP3 identificati da `<id>.mp3` e `voci.json`, un oggetto con gli ID vocali associati a Cronaca o Commento. Le otto esultanze ricevono automaticamente Pubblico. Da questa revisione esegui `node tools/prepara-libreria.mjs /percorso/privato` e verifica i file prima del caricamento. Copia tramite Storage i dodici JSON da v1/ in `<gruppo>/v1/` nel bucket privato. Verifica gli hash, le dimensioni, l’assenza di accesso anonimo e la riproduzione. Non includere audio, archivi o credenziali nella build. Per una raccolta diversa crea una nuova edizione con chiavi e percorsi nuovi. Sovrascrivere l’edizione esistente lascerebbe copie locali incoerenti.

Distribuisci la funzione con JWT prima del sito. Compila con `node tools/prepara-sito.mjs` e verifica i moduli in dist. Esegui `node --test --test-isolation=none *.test.mjs`, `deno check supabase/functions/libreria-stadio/index.ts` e `SOLO_PACCHETTI=1 node tools/check-gruppi-ui.mjs` anche con WEBKIT=1. Ripeti con SOLO_LIBRERIA, SOLO_TRASFERIMENTO, SOLO_NUOVE_VOCI, SOLO_ATTESA_VOCI, SOLO_VOCE, SOLO_STADIO e SOLO_VERSIONE. Sul telefono prova la riapertura dalla stessa icona Home e un gol con assist. In caso di problemi ripubblica il sito 37.9 mantenendo il bucket privato e le chiavi IndexedDB. La versione precedente ignora i nuovi file della raccolta e continua a riconoscere fino a 48 frasi.

## 37.9 · Opale, avatar e telecronaca

Ramo di distribuzione release/cloudflare. Verificare che index.html e gruppo.html carichino la 37.9. La build deve contenere i tre SVG pallone e voci-testi.mjs. Nessuna modifica a database, funzioni remote, segreti o dati locali. In caso di problemi ripubblicare il client 37.8 con un numero superiore e gli asset precedenti.

Usare Node 24, `node --test --test-isolation=none *.test.mjs`, `node tools/prepara-sito.mjs` e `node tools/check-gruppi-ui.mjs` con CAPTURES e una voce alla volta impostata a 1 tra SOLO_GRAFICA, SOLO_VERSIONE, SOLO_PROFILO, SOLO_PWA, SOLO_PRESENZE, SOLO_MENU, SOLO_COCCARDE, SOLO_MENU_GARA, SOLO_ATTESA_VOCI, SOLO_NUOVE_VOCI, SOLO_VOCE, SOLO_STADIO, SOLO_TRASFERIMENTO e SOLO_LIBRERIA. Ripetere con WEBKIT=1. Le richieste ai servizi vocali sono simulate. Sul telefono controllare consegna effettiva di Fish Audio e volume della cassa. Gli avvisi di versione e i progressi restano interni all’app.

## 37.8 · Verifiche sul telefono

Provare anche SOLO_VERSIONE. Verificare che un aggiornamento non interrompa la modifica della maglia. SOLO_COCCARDE controlla il collegamento ai punti positivi. L’avviso è interno, le iscrizioni push restano riservate a squadre e voto.

Node 24. Eseguire `node --test --test-isolation=none *.test.mjs` e `node tools/prepara-sito.mjs`. Su Chromium e WebKit usare `node tools/check-gruppi-ui.mjs` con una variabile alla volta tra SOLO_GUIDA, SOLO_GRAFICA, SOLO_GESTIONE, SOLO_PRIMO_ACCESSO, SOLO_LIBRERIA, SOLO_PWA, SOLO_COCCARDE e SOLO_VOTO_ARBITRO impostata a 1. WEBKIT=1 seleziona WebKit.

Verificare su dispositivo fisico installazione, autorizzazione e recapito di un avviso di prova. Da Prova arbitro con nomi fittizi ascoltare una coppia importata e controllare che il cambio portieri mantenga la precedenza. Per tornare indietro ripubblicare il client 37.7 senza cancellare la memoria del sito. Nessuna migrazione di dati, funzioni o segreti.

## 37.7 · Libreria

Pubblicare prima voci-stadio con JWT attivo poi il sito. Il controllo Jammable usa solo il segreto JAMMABLE_API_KEY nelle Edge Functions. Il suo mancato inserimento lascia utilizzabili Fish e la libreria. Testare con SOLO_LIBRERIA, SOLO_NUOVE_VOCI, SOLO_STADIO e SOLO_VOCE uno per volta in tools/check-gruppi-ui.mjs su entrambi i browser. Per il ritorno ripristinare il sito 37.6 e la funzione precedente. Le registrazioni personali restano nel browser. Nessuna migrazione.

## 37.6 · Estensione della telecronaca

Verificare con Node 24, `deno check supabase/functions/voci-stadio/index.ts` e `node tools/check-gruppi-ui.mjs` nelle modalità SOLO_NUOVE_VOCI, SOLO_TRASFERIMENTO, SOLO_VOCE e SOLO_STADIO impostate a 1 una alla volta, anche con WEBKIT=1. I test simulano la sintesi. Pubblicare prima voci-stadio con JWT attivo poi il client. Usare sul telefono la prova con nomi di esempio, verificare 20/20 e ascoltare gol e assist. Verificare che alla riapertura le 48 clip siano disponibili anche se il servizio non risponde. Gli errori del fornitore non autorizzano cambi di piano.

Per il ritorno ripristinare il client 37.5.2 e poi la funzione precedente. Le 28 chiavi di base restano leggibili. Conservare il file da 28 per i client più vecchi che non accettano archivi estesi. Nessuna migrazione.

## 37.5.2 · Invito e recupero

Il client mantiene i formati dei link e le funzioni di accesso esistenti. Ripetere `SOLO_PRIMO_ACCESSO=1 node tools/check-gruppi-ui.mjs` e `SOLO_GESTIONE=1 node tools/check-gruppi-ui.mjs`, anche con `WEBKIT=1`. I test simulano gli account e la condivisione senza inviare messaggi. Per tornare indietro ripubblicare il client precedente. Nessuna modifica lato database.

## 37.5 · Voto dell’arbitro

Prima del client applicare `supabase/migrations/20261230203500_voto_arbitro.sql`. Verifica la versione della funzione, crea la tabella privata con RLS e adegua `fine_gara`. Nessuna designazione automatica e nessuna modifica alle schede esistenti. Dopo la pubblicazione riaprire l’app. Usare il profilo attivo dell’arbitro fuori dalle due cinquine. La designazione compare al master anche se il voto è già aperto.

Verificare con `node tools/check-gruppi.mjs`, `node tools/check-sondaggio.mjs` e `SOLO_VOTO_ARBITRO=1 node tools/check-gruppi-ui.mjs`, ripetendo l’ultimo con `WEBKIT=1`. Per il ritorno attendere la chiusura delle gare con arbitro o revocare solo le designazioni ancora prive di voto. Usare `tools/ritorno-voto-arbitro.sql` e ripristinare il client precedente. Lo script si ferma se trova designazioni o una versione inattesa della funzione. Conservare le urne.

## 37.4.1 · ritorno del tempo via HTTPS

Cloudflare Pages ora pubblica functions/tempo.js insieme a dist. _routes.json limita la funzione a /tempo. Richiede solo la configurazione pubblica del sito. Consuma richieste Workers e connessioni Realtime quando usato. Non registrare corpo o chiave temporanea. Eseguire i test Node, tools/prepara-sito.mjs e tools/check-stadio-link.mjs anche con WEBKIT=1. Aprire una nuova prova fittizia, verificare timer, conferma gol, pausa e fine. In caso di problemi usare arbitro sul telefono. Ripristino tramite il rilascio 37.4 di Pages, senza migrazioni.

## 37.4 in preparazione · arbitro a bordo campo

Eseguire node --test --test-isolation=none *.test.mjs e node tools/prepara-sito.mjs. Su Chromium e WebKit eseguire node tools/check-stadio-link.mjs e node tools/check-gruppi-ui.mjs con un selettore alla volta tra SOLO_MENU_GARA=1, SOLO_ARBITRO=1, SOLO_STADIO=1 e SOLO_VERSIONE=1. Provare la versione su un dispositivo fisico prima di abilitare i rilasci automatici. Ramo proposto per Cloudflare Pages release/cloudflare. Aggiornare solo con commit verificati. Lasciare separate le bozze e GitHub Pages. Verificare sempre dominio, versione e accesso alle anteprime dopo il cambio del ramo di produzione. Se necessario sospendere gli automatismi e ripristinare il rilascio precedente da Pages. Nessuna migrazione.

## 37.3.6 in preparazione · risveglio del segnapunti

Eseguire node tools/check-stadio-link.mjs anche con WEBKIT=1. In Prova Watch con nomi fittizi aprire un nuovo link privato. Avviare solo sul telefono, controllare il tempo al polso, spegnere lo schermo del Watch, terminare su iPhone e risvegliare il Watch entro due minuti tenendo aperta la pagina del telefono. Verificare Fine. Se appare Timer solo su iPhone usare il telefono come riferimento. Per tornare indietro ripubblicare la 37.3.5 e aprire una nuova prova. Nessuna migrazione.

## 37.3.5 in preparazione · trasferimento telecronaca

Aprire dalla stessa icona Home con le 28 frasi. In Account → Trasferisci telecronaca premere Esporta, poi Salva le 28 voci. Nel pannello di condivisione scegliere Salva su File e Sul mio iPhone. Non trasferire in chat o nel repository. Sul nuovo dominio aprire lo stesso gruppo, Account → Trasferisci telecronaca → Importa telecronaca. Scegliere il proprio file e attendere 28/28. Verificare dalla prova con nomi fittizi dopo una riapertura. Un errore richiede di controllare il file e lo spazio disponibile. Non cancellare i dati dei siti. Simulare con SOLO_TRASFERIMENTO=1 node tools/check-gruppi-ui.mjs anche con WEBKIT=1. Nessuna migrazione del database. Il ripristino del codice precedente conserva gli MP3 locali.

## 37.3.4 in preparazione · telecronaca di riserva

Eseguire SOLO_VOCE=1 e SOLO_STADIO=1 con node tools/check-gruppi-ui.mjs su Chromium e WebKit. La simulazione non contatta il fornitore. Il sito è compatibile con la funzione precedente. La nuova soglia richiede la pubblicazione separata di voci-stadio mantenendo invariati JWT e segreti. Nessuna migrazione di dati. Per tornare indietro ripristinare separatamente il sito e la funzione della revisione precedente. Non cancellare i dati dei siti per trasferire la cache.

Sul dispositivo aprire la prova arbitro con nomi fittizi, premere «Prova e usa la voce del dispositivo» e ascoltare la frase di prova. Verificare gol, assist, pareggio e cambio portieri con la cassa. Se manca la voce italiana locale usare solo gli effetti o il segnapunti silenzioso.

## 37.3.3 in preparazione · collaudo da bordo campo

Eseguire `node tools/check-gruppi-ui.mjs` separatamente con SOLO_ARBITRO=1, SOLO_SYNC=1, SOLO_STADIO=1 e SOLO_VERSIONE=1, poi `node tools/check-stadio-link.mjs`. Ripetere con WEBKIT=1. I test usano dati inventati e trasporti simulati.

Sul telefono scegliere Account → Arbitro di giornata → Prova con nomi fittizi. Verificare gol, assist, pareggio, annullamento, pausa e cambio. Ripetere senza audio. La prova non salva referti. In gara usare un solo segnapunti. Tenere il telefono in primo piano e controllare la cronaca prima della conferma. Per riprendere dopo una ricarica usare lo stesso telefono e la stessa scheda, quindi riattivare l’audio. La chiusura della scheda può perdere il tempo. Conservare una traccia manuale per sicurezza.

Per il polso usare una prova Watch separata con un nuovo link. Terminare sul telefono mentre lo schermo del polso è spento, poi risvegliarlo entro due minuti e verificare Fine. Se resta la stima, fare riferimento al telefono. Non pubblicare link di sessione. Nessuna modifica a schema o DNS necessaria per questo aggiornamento.

## 37.3 in preparazione · sito statico

Per la prova isolata usare Account → Prova Watch con nomi fittizi. Ripetere in Chromium e WebKit i comandi indicati sotto e `node tools/check-gruppi-ui.mjs` con SOLO_CRONACA=1, SOLO_PRESENZE=1 e SOLO_STADIO=1 separatamente. Controllare che la modalità demo non carichi le squadre vere. Il test del QR esamina il contenuto generato con una formazione fittizia. Scansione fisica, audio Bluetooth e notifiche reali richiedono i dispositivi. Per il rilascio temporaneo seguire docs/DOMINIO.md.

Provare node tools/check-stadio-link.mjs anche con WEBKIT=1. Il test esclude servizi reali e simula perdita degli aggiornamenti del timer, riconnessione e verifica del singolo fischio. Sul dispositivo usare il link privato della sessione e verificare che Stima scompaia e che la pausa comandata dal telefono sia visibile sul polso.

Provare anche `SOLO_CAMPO=1 node tools/check-gruppi-ui.mjs` e `node tools/check-passaggio.mjs`, poi ripetere con WEBKIT=1. Il secondo test abilita il passaggio solo nella risposta simulata. Per la fase 2 seguire docs/DOMINIO.md dopo verifica della copia notturna.

Prova manuale R2 e recupero isolato riusciti. Calendario separato nella PR 51. Tenere la fase 1 in bozza senza pubblicare. Vedere docs/DOMINIO.md.

Controllo GitHub Test e sito statico sulle PR. Eseguire anche `node tools/check-primo-accesso.mjs`. Non unire senza il consenso del titolare. Ripristino del solo sito con la versione precedente incrementata.

## 37.2.1 su GitHub Pages · trasferimento telecronaca

Aprire dalla stessa icona Home con le 28 frasi. In Account → Trasferisci telecronaca premere Esporta, poi Salva le 28 voci. Nel pannello di condivisione scegliere Salva su File e Sul mio iPhone. Non trasferire in chat o nel repository. Simulare con SOLO_TRASFERIMENTO=1 node tools/check-gruppi-ui.mjs anche con WEBKIT=1. Nessuna migrazione del database. Il ripristino del codice precedente conserva gli MP3 locali.

## Versione 37.2 · scelta delle squadre

Eseguire i test Node e SOLO_BOZZA, SOLO_MASTER, SOLO_VERSIONE della guida sotto, anche con WebKit. Controllare scambi, cambio di scheda e annullamento senza pubblicare. Nessuna modifica allo schema. Ripristino con i file della 37.1 e versione incrementata.

## Versione 37.1 · menu e azioni rapide

Aggiungere alle verifiche della 37 il comando `SOLO_MENU=1 node tools/check-gruppi-ui.mjs`, anche con WEBKIT=1. Provare su iPhone il trascinamento del titolo e la pressione prolungata mentre si scorre la rosa. Pubblicare anche menu.mjs. Per il ripristino ripubblicare la 37 con versione incrementata. Nessun cambio a dati o dominio.

## Versione 37 · profili e confronto squadre

Controllare con Node 24 e `node --test --test-isolation=none *.test.mjs`, poi `node tools/check-primo-accesso.mjs`. Eseguire `node tools/check-gruppi-ui.mjs` con una variabile alla volta impostata a 1 tra SOLO_PROFILO, SOLO_BOZZA, SOLO_MASTER, SOLO_PRESENZE, SOLO_COCCARDE, SOLO_SYNC, SOLO_STADIO, SOLO_VERSIONE. Ripetere con WEBKIT=1. Verificare accesso e avatar a 320 px, scambio manuale, regole, voto e storico. Solo interfaccia e moduli locali. Per ripristinare pubblicare i file della 36.7 incrementando i parametri di versione. La chiave locale del primo accesso non contiene credenziali. Il [piano del dominio](DOMINIO.md) è una fase futura.

Per valutare il modello annotare per ogni gara la proposta effettivamente scelta, eventuali scambi e differenza reti assoluta in rapporto ai gol totali. Separare i soli esiti e gli 0–0. Confrontare periodi omogenei senza usare i risultati futuri per creare le proposte. Non attribuire al modello la prestazione delle alternative mai giocate.

## Versione 36.7 · audio automatico

Pubblicare prima voci-stadio con JWT invariato e poi la PWA. Nessuna modifica al database remoto. Per il ripristino ripubblicare la 36.6 con versioni incrementate e poi la funzione precedente. Le clip locali rimangono inutilizzate. Ripetere i test della 36.5 con servizio simulato. Verificare che alla seconda apertura non si richiedano nuove clip. Su iPhone ascoltare gol e assist, attivare il fischio anche a timer avviato e verificare un solo cambio dopo sei minuti.

## Versione 36.6 · voci della telecronaca

Distribuire prima voci-stadio con verifica JWT invariata e poi il sito. Nessuna migrazione. Ripetere le verifiche delle due versioni precedenti con servizio simulato. Su telefono preparare il pacchetto completo, provare pareggio, gol e assist, quindi i cambi con i nomi. Per ripristinare, pubblicare prima il sito precedente con versioni incrementate e poi la funzione precedente.

## Versione 36.5 · registro delle azioni e audio

Ripetere i test della 36.4 e `SOLO_SYNC=1 node tools/check-gruppi-ui.mjs` anche con WEBKIT=1. Usare profili fittizi e simulare un pacchetto vecchio, un altro tag, annullamento, riapertura, scelta della voce e del volume. Su dispositivi fisici provare due gol opposti e un assist, riattivare il polso, controllare il registro e confrontarlo con il QR. Nessuna migrazione remota. Per ripristinare ripubblicare la 36.4 incrementando le versioni. Il vecchio formato dei conteggi è conservato. Salvare i totali prima di cambiare versione e chiudere le sessioni sul campo.

## Versione 36.4 · un cambio per entrambe le squadre

Eseguire `node --test --test-isolation=none *.test.mjs`, `CHROMIUM=/usr/bin/chromium python tools/check-polso.py`, `node tools/check-stadio-link.mjs` e `SOLO_STADIO=1 node tools/check-gruppi-ui.mjs`. Ripetere gli ultimi due con WEBKIT=1. Usare solo dati di prova. Verificare su cassa reale le due intensità, le voci e il primo cambio dopo sei minuti effettivi. Nessuna migrazione o modifica alle funzioni remote. Per ripristinare ripubblicare le risorse della 36.3 con versioni superiori, inclusi i moduli del segnapunti.

## Versione 36.3 · altezza della pagina installata

Eseguire `SOLO_PWA=1 node tools/check-gruppi-ui.mjs` anche con WEBKIT=1. La prova simula unità CSS ridotte di 59 o 62 px, verifica anche innerHeight ridotto e controlla bordo inferiore, contatto con la pagina e pulsante Classifica dopo la rotazione. Ripetere dalla Home di iPhone dopo l’aggiornamento e al rientro dallo sfondo. Nessuna migrazione. Per ripristinare, ripubblicare le risorse della 36.2 con una versione superiore.

## Versione 36.2 · rating, presenze e ritratto

Eseguire `node --test --test-isolation=none *.test.mjs`, `node tools/check-identita.mjs` e `node tools/check-primo-accesso.mjs`. Per `node tools/check-gruppi-ui.mjs` provare separatamente SOLO_PRESENZE=1, SOLO_COCCARDE=1, SOLO_MASTER=1, SOLO_VERSIONE=1, SOLO_BOZZA=1 e SOLO_BARRA=1. Ripetere con WEBKIT=1. Su iPhone dalla schermata Home verificare spazio dei gesti, rotazione, angoli di Account, anteprima e salvataggio in Accessori, presenza dopo la riapertura e storico OVR. Nessuna migrazione. Per tornare indietro ripubblicare le risorse precedenti con una versione superiore. Prima del ritorno alla versione aggiornata evitare di risalvare i nuovi dettagli da un vecchio editor.

## Versione 36.1 · scheda personale del master

Provare SOLO_MASTER=1 node tools/check-gruppi-ui.mjs anche con WEBKIT=1. Verificare su telefono la barra in modalità installata, il campo prima della gara e la scheda personale dal menu Master. Nessuna migrazione. Per tornare alla 36 ripubblicare le risorse precedenti con versioni incrementate.

## Versione 36 · rilascio delle due bozze e timer

Eseguire i comandi della versione 35, anche con SOLO_STADIO=1, e node tools/check-stadio-link.mjs in Chromium e WebKit. Ripetere node tools/check-identita.mjs e CHROMIUM=/usr/bin/chromium python tools/check-polso.py. Il test di collegamento simula messaggi duplicati e salti di tempo con dati fittizi. Verificare su Pages entrambi gli ingressi, moduli e segnapunti. Ripetere le prove reali della guida Apple Watch. Nessuna migrazione. Per ripristinare, ripubblicare le risorse della 35 incrementando i riferimenti di versione anche sul Watch e riaprire la sessione.

## Bozza locale · accessori sul giocatore

Provare Accessori con un ciuffo alto, corona e occhiali, poi cambiare forma del viso e ripristinare. Controllare anche la fascia sulla manica. Nessuna migrazione. Prima del rilascio aggiornare i riferimenti di art.js. La dimostrazione privata resta fuori dalla repository.

## Bozza locale · evoluzione e preferenze

Con `SOLO_COCCARDE=1 node tools/check-gruppi-ui.mjs` controllare l’evoluzione, il calo, il ritorno alla scheda, l’ordinamento condiviso tra le viste e la persistenza dopo ricarica. Nessuna migrazione. Prima della futura pubblicazione aggiornare le versioni delle risorse e verificare la PWA.

## Versione 35 · album e bozza del master

Nessuna migrazione o novità pubblica. Verificare con squadre fittizie che il master a capienza raggiunta possa rivedere la bozza, che il giocatore non la veda e che la chiusura senza conferma non salvi. Provare anche un premiato fuori evidenza e un OVR frazionario. Eseguire `node --test --test-isolation=none *.test.mjs` e `node tools/check-gruppi-ui.mjs` con una variabile per volta tra `SOLO_BOZZA=1`, `SOLO_COCCARDE=1` e `SOLO_VERSIONE=1`. Ripetere con `WEBKIT=1` e controllare la PWA su dispositivo. Per tornare indietro ripubblicare il codice precedente con versione e riferimenti alle risorse incrementati.

## Versione 33 · prova telecronaca

Provare anche la preparazione completa, la sequenza gol e assist a distanza di un secondo, l’avviso al 55° e il finale. Aggiornare anche polso.html e polso.mjs. Il Watch trasmette i due totali a ogni comando, senza modificare il referto. Il QR resta necessario. Le due voci sono state provate con frasi generiche sul profilo gratuito, non tutte le varianti.

- Ripetere `node --test --test-isolation=none *.test.mjs` con Node 24, `deno check supabase/functions/voci-stadio/index.ts`, `SOLO_STADIO=1 node tools/check-gruppi-ui.mjs` in Chromium e WebKit, `SOLO_VERSIONE=1 node tools/check-gruppi-ui.mjs` e `node tools/check-identita.mjs`. I test simulano Fish Audio e la sessione Supabase. Non inviano dati del gruppo.
- Per la prova in un progetto di test creare una chiave Fish Audio con permesso `tts:write` e limite di spesa adeguato. Salvarla solo tra i segreti delle Edge Functions come `FISH_API_KEY`. Il gruppo abilitato è il primo, modificabile con `FISH_CLUB_ID`. Mantenere attiva la verifica JWT. Distribuire `supabase functions deploy voci-stadio --project-ref <progetto-di-prova>`. Nessuna migrazione o chiave amministrativa richiesta. Non registrare richieste, audio, nomi o credenziali.
- Verificare che un account giocatore non possa generare audio. Provare dal master prima le frasi generiche e poi le coppie con nomi inventati. Ascoltare le voci e verificare permessi d’uso e disponibilità del piano gratuito prima dell’uso in campo. Provare audio attivo, rotazione al sesto minuto, riutilizzo al trentesimo, perdita di rete e ritorno agli effetti su iPhone con cassa e Watch.
- Distribuire la funzione prima della PWA. Per disattivarla togliere il segreto dedicato. Per il ritorno completo ripristinare HTML, JS, CSS e versione 32 e rimuovere la funzione voci-stadio. La chiusura del pannello rilascia gli audio già preparati.

## Versione 32 · scelta premi e Stadio

Applicare 20261224000300_scelta_premi.sql dopo premi_condivisi. Controllare prima e dopo firma e permessi della funzione e impronta delle urne. La migrazione controlla il corpo iniziale, cambia solo la funzione e non assegna premi. Per tornare alla 31 ripristinare il frontend precedente e applicare tools/ritorno-scelta-premi.sql. Le assegnazioni eventualmente confermate restano leggibili. Non ripristinare i dati delle gare.

Verificare con `node --test --test-isolation=none *.test.mjs`, `node tools/check-gruppi.mjs`, `node tools/check-gruppi-ui.mjs`, `SOLO_STADIO=1 node tools/check-gruppi-ui.mjs` anche con WEBKIT=1, e `CHROMIUM=/usr/bin/chromium python tools/check-polso.py`. Pubblicare entrambi gli ingressi, moduli, pagina polso, CSS e MP3. Realtime richiede Broadcast pubblico, con argomento casuale diverso a ogni apertura e senza dati anagrafici nei messaggi. Se il canale è indisponibile rimangono i comandi locali.

Prova reale separata. In Master → Modalità Stadio collegare la cassa, attivare l’audio e verificare fischio e gol. Inviare solo a sé il link privato della sessione e verificare dal Watch la prova audio, avvio, cambio, pausa e ripresa. Usare squadre di esempio per simulare gol. Verificare che alla fine lo schermo riprenda il blocco normale e che il QR resti disponibile. Non ripetere una marcatura se manca l’audio.

## Versione 31 · rilascio

Applicare premi_condivisi dopo totali_premi. Le firme di fine_gara e proteggi_schede sono controllate e i ruoli non cambiano. Il trigger ammette il nuovo campo alla chiusura di un referto in attesa. Eseguire node tools/check-gruppi.mjs in isolamento, i test Node e la prova mobile tools/check-gruppi-ui.mjs. Verificare su Pages gli ingressi e tutte le dipendenze aggiornate. Provare manualmente WhatsApp su iPhone.

La migrazione non converte lo storico. Un recupero eccezionale su una gara chiusa con bonus ancora da confermare richiede verifica della revisione e una copia privata coerente. Ripristinare la sola coppia e i suoi totali nell’urna, togliere il precedente vincitore dalla sola categoria e marcare il referto con pointsRule. Verificare in transazione anche il ripristino inverso. Non riportare nomi, ID o copie in Git. Il ritorno tools/ritorno-premi-condivisi.sql si blocca in presenza di referti v31. Se sono già stati confermati, mantenere la compatibilità e procedere con una correzione in avanti.

## Rilascio 30.3 · foto del dopopartita

Dopo la 30.2 pubblicare insieme gli HTML, app.js, versione.mjs, riepilogo.mjs e style.css. Nessuna modifica lato server. Verificare che salvare i premi e riaprire la partita conservi le scelte. Provare due premi allo stesso giocatore, una categoria senza vincitore e i percorsi con e senza bonus. Il file provvisorio ha suffisso -provvisorio e dicitura interna. Il file finale viene rigenerato dai dati riletti. I file già scaricati restano copie statiche. Per il ritorno ripubblicare le risorse precedenti con versione superiore.

## Rilascio 30.2 · menu premi

1. Dopo partite_in_attesa applicare la migrazione totali_premi. Verificare che gli utenti ordinari restino esclusi da dubbi e che i vecchi client ottengano il dizionario storico. Usare node tools/check-gruppi.mjs in ambiente isolato e node tools/check-gruppi-ui.mjs con dati simulati.
2. Per una gara già chiusa il recupero è facoltativo e separato. Solo con una copia privata verificata immediatamente precedente alla chiusura, confrontare gruppo, partita, squadre, partecipazione ed esiti. Dentro una transazione impostare SET LOCAL premi.gruppo e SET LOCAL premi.gara ai valori verificati, eseguire tools/ripristina-totali-premi.sql e verificare i soli totali prima del commit. In caso di discordanza fare rollback. Non esporre la copia via API.
3. Pubblicare entrambi gli HTML e le risorse aggiornate insieme. Provare su iPhone i menu, il rinvio e l’eventuale coccarda. Per tornare alla RPC precedente usare tools/ritorno-totali-premi.sql prima di ogni rollback v30. La colonna privata resta per la riapplicazione. Se si decide con la vecchia RPC, la migrazione successiva pulisce i residui. Se il ritorno diventa definitivo, eliminare la colonna dopo aver verificato le decisioni pendenti.

## Rilascio v30 e versioni successive

La v30 richiede, nell’ordine, recupero password, partecipazione al voto e partite in attesa. Le tre migrazioni sono state applicate sul progetto collegato. Verificate le impronte delle due funzioni, gli accessi alla tabella di recupero, la conservazione dei dati e la distribuzione di `recupera-password`. La copia di sicurezza `spogliatoio.pr30_backup` è riservata al database. Contiene lo stato precedente di gruppi, urne, funzioni e permessi. Nessun recupero dei voti individuali. Conservarla solo per il ripristino del rilascio e pianificarne la rimozione alla fine del collaudo. In presenza di decisioni o cambi successivi non sovrascrivere il gruppo. Il ritorno SQL delle partite in attesa blocca la rimozione dei premi sospesi. Le versioni storiche dei documenti indicano quali parti erano locali prima del rilascio.

A ogni pubblicazione aumentare il numero di versione del modulo in entrambi gli HTML, adeguare i riferimenti alle risorse cambiate. Aggiungere note in `versione.mjs` solo per annunci esplicitamente scelti per il gruppo. Distribuire i file insieme. Anche un ritorno al comportamento precedente deve avere un numero superiore per propagarsi automaticamente. Verificare su Pages le due pagine e il contenuto dei moduli. Eseguire `SOLO_VERSIONE=1 node tools/check-gruppi-ui.mjs` anche con `WEBKIT=1`. Controllare sul telefono la riapertura con il modulo di modifica ancora aperto. Alla prima installazione dalla v29 può essere necessario il comando manuale.

## Verifica delle coccarde · versione 30

- La migrazione delle gare in attesa sotto è stata ampliata prima del rilascio. Se in un altro ambiente è già stata provata la bozza iniziale, verificare la versione esatta delle funzioni prima di applicare qualsiasi script. In un ambiente isolato ripartire dalla versione della partecipazione. Evitare di applicare due volte la migrazione. Nessun aggiornamento dello storico.
- Distribuire anche `riconoscimenti.mjs`. Ripetere i test Node e PGlite sotto, poi eseguire `SOLO_COCCARDE=1 node tools/check-gruppi-ui.mjs` anche con `WEBKIT=1`. I test simulano il calendario a cavallo dell’anno e verificano l’assenza di scritture sul gruppo. Le regole sono nelle [specifiche](SPECIFICHE.md#esito-personale-e-coccarde).
- Sul telefono controllare una sconfitta, più premi allo stesso giocatore, il ritorno in primo piano e il passaggio da master a giocatore. Il popup deve rispettare il voto obbligatorio ed essere rileggibile dalla scheda. Verificare che il numero di maglia e il volto restino leggibili in presenza di entrambe le coccarde. La prova in WebKit non copre la PWA installata.
- Dopo il ritorno SQL i campi dei referti già pubblicati restano nel JSON. Conservare il client compatibile per i calcoli cumulativi e la lettura delle gare già decise. Non rimuovere o ricostruire risultati di produzione.

## Partite in attesa · versione 30

Nella v30 il master decide i premi sospesi dopo la chiusura. La versione precedente cancella i conteggi alla chiusura. Per una gara ancora aperta concordare il trattamento dei casi dubbi prima di chiuderla. Mai forzare la chiusura o ricostruire preferenze personali.

1. Eseguire i test di partecipazione indicati sotto. Verificare su Supabase di prova la definizione di `fine_gara` dopo la migrazione della partecipazione e il trigger `proteggi_schede` della v27. Conservare una copia privata verificata di funzioni, permessi, dati e urne. Controllare che la colonna `sospesi` sia assente e che la tabella delle urne resti inaccessibile ai client.
2. Applicare per ultima [la migrazione delle gare in attesa](../supabase/migrations/20261223212543_partite_in_attesa.sql). Confrontare i dati salvo la nuova colonna inizialmente vuota. Nessuna reinstallazione della rosa. Ripetere le prove con due gare, voto tardivo, chiusura della precedente, candidato errato, rifiuto dei bonus prematuri e conferma valida. Verificare che un giocatore non possa ottenere le candidature sospese.
3. Provare [il ritorno](../tools/ritorno-partite-in-attesa.sql) prima del rilascio. Si ferma in presenza di gare in attesa o premi da decidere. In tal caso mantenere il client compatibile e concordare le decisioni reali col master. Mai eliminare le urne per sbloccare il ritorno. Il ritorno ripristina le funzioni dopo la migrazione di partecipazione e rimuove solo la colonna vuota. Per gare già approvate con bonus cumulativi mantenere il motore compatibile con `majority-sum`.
4. Dopo autorizzazione, ripetere sul progetto corretto i controlli e applicare le migrazioni v30 in ordine cronologico. Pubblicare insieme HTML, CSS, app, store, ricevute, motore, calcoli, simulazione e riepilogo. Verificare la versione servita da Pages. Provare su iPhone installato la rilettura nello stesso contesto e il passaggio a un secondo account. Sul Watch verificare separatamente il QR dopo la creazione della prossima convocazione. Il test di apertura già svolto non verifica il nuovo percorso.

## Partecipazione al voto · versione 30

Modulo indipendente dal recupero password.

1. Eseguire `node tools/check-gruppi.mjs` per simulare l’installazione, l’accesso anonimo, il master collegato a un partecipante, il normale giocatore, i cambi di fase e il ritorno con schede già inviate. Eseguire `node --test --test-isolation=none *.test.mjs` e `node tools/check-gruppi-ui.mjs`, ripetendo l’ultimo con `WEBKIT=1 SOLO_AGGIORNAMENTO=1`. I dati sono fittizi.
2. In un ambiente di prova già a v29, conservare copia privata verificata della definizione e dei permessi di `public.fine_gara(integer,text,text,jsonb)`. Applicare la [migrazione sulla partecipazione](../supabase/migrations/20261223211238_partecipazione_voto.sql). Modifica esclusivamente la risposta del ramo di lettura della funzione v27. Se la versione del corpo è diversa, fermarsi e confrontarla con [fine-gara.sql](../fine-gara.sql). Evitare la reinstallazione e la sostituzione forzata.
3. Controllare che i permessi siano invariati, che gli elenchi compaiano solo al master a sondaggio aperto e che i gruppi e le urne rimangano identici. Provare anche il [ritorno SQL](../tools/ritorno-partecipazione-voto.sql). Ripetere i controlli sulla destinazione autorizzata prima di distribuire i due HTML, il CSS e il JavaScript della v30. Su iPhone verificare la copia del link e la navigazione a Inviti dalla PWA.
4. Se è installata la migrazione delle gare in attesa, ritirarla prima di quella della partecipazione. Il client torna al contatore quando mancano gli elenchi. Il ritorno non modifica le schede o gli account. Per ritirare tutta la v30 seguire anche le istruzioni sul recupero password.

## Recupero password · versione 30

Procedura di installazione. Conservare il client v29 e una copia privata verificata dell’ambiente. La v30 aggiunge tabella privata, funzioni SQL ed Edge Function. Durante l’installazione non riscrive account, inviti, gruppi o urne.

1. Ripetere le prove del punto 2 della v29 con Node 24 e `deno check supabase/functions/recupera-password/index.ts`. Il controllo gruppi include migrazione e ritorno in PGlite, ruoli, protezioni, scadenza, revoca, riuso, errore di Auth e sondaggio aperto. Auth e browser usano dati simulati.
2. Provare prima su un progetto Supabase isolato già a v29. Controllare che la tabella e le funzioni v30 siano assenti. Annotare revisione, conteggi e impronte di gruppi e urne senza dati identificativi. Applicare solo la [migrazione v30](../supabase/migrations/20261223205824_recupero_password.sql). Verificare che i valori siano invariati, che la tabella sia vuota e inaccessibile ai client e che le RPC siano riservate rispettivamente ad authenticated e service_role.
3. Distribuire `supabase functions deploy recupera-password --project-ref <progetto-di-prova>` dalla radice con la configurazione inclusa. L’endpoint precede il login, quindi la verifica JWT della sola funzione è disattivata. Il link privato autorizza il riscatto. Tenere le chiavi amministrative esclusivamente sul server. Evitare log di corpo, frammento o credenziali.
4. Con due account di prova verificare la conferma recente del master in Auth, la condivisione privata su iPhone, la revoca, la sostituzione, la scelta della password, il rifiuto della precedente e il ritorno alla stessa scheda in una gara aperta. Provare un solo invio e l’impossibilità di ripeterlo. Verificare il ritorno alla v29. Nessuna prova con giocatori reali.
5. Dopo le verifiche e a sondaggio concluso, ripetere sul progetto corretto i controlli, la migrazione e la distribuzione della funzione. Pubblicare per ultimi `index.html`, `gruppo.html`, `app.js` e `store.js`. Controllare i riferimenti v30 su Pages e la PWA aggiornata. Apple Watch resta separato.
6. Per tornare alla v29 disattivare la funzione di recupero, ripubblicare il client precedente e applicare [il ritorno SQL](../tools/ritorno-recupero-password.sql). Verificare le impronte e i permessi della v29. Il ritorno revoca i link in sospeso. Le password già scelte restano valide.

## Gestione della rosa · versione 29

Migrazione aggiuntiva per PostgreSQL 15 o successivo. Non tocca le righe durante l’installazione. Presuppone gruppi, avvisi, inviti e fine gara già configurati.

1. Controllare il progetto e l’assenza delle due funzioni `gestione_rosa(integer,text,text,text,bigint)` negli schemi `public` e `spogliatoio`. Verificare che esistano `calcetto`, `inviti_master`, `push_devices`, `inviti` e `master_in_campo`. Annotare revisione e conteggi della rosa, partite, collegamenti e inviti senza esportare dati privati.
2. In locale eseguire `node --test --test-isolation=none *.test.mjs`, `node tools/check-gruppi.mjs` (PGlite), `node tools/check-identita.mjs` e `node tools/check-gruppi-ui.mjs`. Ripetere l’ultimo con `WEBKIT=1 SOLO_GESTIONE=1`. I test simulano anche un errore durante la creazione, l’annullamento della migrazione e il riscatto con un nuovo account.
3. Applicare solo [gestione-rosa.sql](../gestione-rosa.sql). Verificare i permessi di esecuzione per authenticated, il rifiuto per anon, l’assenza di accesso del client allo schema privato e i conteggi invariati. Provare la sola lettura della lista. Mai scollegare un giocatore reale come test.
4. Pubblicare il client dopo la verifica SQL. Controllare entrambi gli HTML, `app.js`, `store.js`, `prepartita.mjs`, `riepilogo.mjs` e `style.css` su Pages. Sulla PWA usare **Aggiorna app**. Verificare su iPhone la lettura del controllo prepartita, il permesso di notifica e la condivisione privata del file. La verifica del segnapunti fisico rimane separata.
5. Se necessario ripubblicare il client v28 e applicare [il ritorno](../tools/ritorno-gestione-rosa.sql) nell’ambiente corretto. La procedura rimuove solo le funzioni v29. La v26 continua a gestire gli inviti emessi. Le operazioni già confermate dal master restano valide, senza ripristino automatico degli accessi revocati.

## Figurine e ruoli · versione 28

Solo client. Nessuna migrazione e nessun ripristino di profili. Distribuire insieme i due HTML, il foglio di stile, `app.js` e `gruppi.mjs` con i riferimenti v28. Per tornare alla v27 ripubblicare i cinque file dal commit precedente e usare Aggiorna app. Non eseguire script SQL.

- Eseguire `node --test --test-isolation=none *.test.mjs` e `node tools/check-primo-accesso.mjs`. Controllare che la scelta del nome di accesso resti separata da soprannome e ruolo.
- Usare `SOLO_RUOLI=1 node tools/check-gruppi-ui.mjs` e ripetere con `WEBKIT=1`. I dati inventati coprono nome uguale o diverso dal soprannome, nome mancante sulla maglia, scelta assente, ruolo effettivo diverso dalla preferenza e assenza di scritture. Verificare anche `node tools/check-formazioni-ui.mjs` per il campo.
- Su iPhone controllare nell’album il filtro per preferenza e aprire una scheda con soprannome. Verificare che **Maglia e ruolo** riproponga il valore esistente. Per le prove di salvataggio usare un profilo di test.

## Fine partita automatica · versione 27

Per la PR 27 la copia privata è in `spogliatoio.pr27_backup` con RLS e accesso revocato ai client. La migrazione `fine_gara_v27` e il collegamento sono già stati eseguiti e verificati su Supabase. Non ripeterli durante un aggiornamento del solo client. La copia contiene i gruppi, le urne e le definizioni delle tre funzioni precedenti. Il ritorno ordinario non richiede la riscrittura di dati. La prova in app è accessibile da **Master → Prova fine partita**. Usa la rosa del gruppo e, se possibile, i dieci della gara attiva. Le quattro schede inventate favoriscono le scelte di prova. I dati restano in memoria e il PNG riporta «PROVA».

### Rilascio e recupero

1. Verificare che siano presenti la versione a gruppi, le urne private con chiave composta e gli inviti v26. Controllare i permessi su schema privato, funzioni e tabelle. Conservare una copia privata verificata del gruppo, delle urne e delle definizioni correnti. Registrare revisione e impronta dei dati prima e dopo. Nessun dato del gruppo va nel ramo.
2. Provare `node tools/check-gruppi.mjs` con PGlite. Copre anche installazione, ritorno immediato, rifiuto del ritorno a voto iniziato e conservazione dei risultati dopo la chiusura. Verificare il client con `node --test --test-isolation=none *.test.mjs`, `node tools/check-gruppi-ui.mjs` e `WEBKIT=1 node tools/check-gruppi-ui.mjs`. I test dei browser usano un servizio simulato. Il comando SQL usa PostgreSQL in memoria e dati inventati.
3. Prima della pubblicazione applicare solo [fine-gara.sql](../fine-gara.sql) nel progetto corretto. La migrazione aggiunge una tabella privata con RLS, un vincolo tramite trigger e una RPC autenticata. Nessun aggiornamento della rosa o delle gare. Verificare che anon non possa eseguire la RPC, che authenticated possa eseguirla e che entrambi non possano leggere la tabella.
4. Se il master partecipa, verificare separatamente i due account con il titolare. Aggiungere una sola riga privata in `spogliatoio.master_in_campo` per il gruppo. Usare l’UID proprietario corrente e quello della sua iscrizione giocatore. Controllare che la query restituisca una sola riga. L’app non accetta un identificativo del votante dal browser. Per una revoca rimuovere soltanto il collegamento. Non riassegnare il collegamento durante il voto.

Esempio parametrico per l’amministratore, con parametri associati dal client SQL in ordine gruppo, UID proprietario verificato, UID giocatore verificato. Non è un comando da eseguire con dati di esempio in produzione.

```sql
insert into spogliatoio.master_in_campo(club_id,owner_uid,player_uid)
select id,owner_uid,$3::uuid from spogliatoio.club
where id=$1 and owner_uid=$2::uuid and members ? ($3::uuid)::text
  and data->'players' ? (members->>(($3::uuid)::text))
returning club_id;
```

5. Verificare che revisioni, partite e urne siano invariate. Solo dopo pubblicare insieme i file v27, aggiornare le PWA e controllare il caricamento da Pages. I vecchi client non mostrano la nuova scheda. Usare un gruppo di prova per l’invio e la conferma, senza produrre voti finti nel gruppo reale.
6. Per tornare indietro verificare prima che non ci siano voti in corso su gare aperte. Se ce ne sono, mantenere il client e la funzione finché il master non ha concluso la partita. Salvare privatamente le associazioni, ripristinare il client v26, eseguire [ritorno-fine-gara.sql](../tools/ritorno-fine-gara.sql) e verificare di nuovo i dati. Il ritorno rimuove le associazioni e gli oggetti aggiunti. I premi pubblicati e le decisioni in sospeso sono compatibili con v26. Nessuna cancellazione dello storico.

Prove manuali ancora necessarie su iPhone con PWA in primo piano e in ripresa, doppio accesso dello stesso giocatore, arrivo di una scheda durante la conferma e condivisione dell’immagine. Il link Watch già collaudato resta identico. Verificare separatamente il passaggio dalla bozza Watch alla nuova conferma conclusiva.

## Avvio in una nuova chat

Collega la repository e indica il ramo da riprendere. Se il lavoro è ancora locale, usa l’archivio del ramo o il pacchetto Git. Una nuova chat potrebbe non avere la cronologia della conversazione. Questo testo può essere usato come prima richiesta.

> Riprendi Undicesimo dal ramo indicato. Leggi AGENTS.md, README.md, docs/VISIONE.md, docs/SPECIFICHE.md e CHANGELOG.md. Verifica prima lo stato Git e i test. Riassumi quale versione hai davanti, quali funzioni sono operative e quali servizi richiedono ancora configurazione. Per la modifica che ti chiederò, aggiorna codice, test e documentazione insieme. Mantieni compatibili i link alle partite e proteggi le informazioni degli amici.

La repository è https://github.com/andreanave/Undicesimo. Il ramo di destinazione è `main`. Il primo sviluppo è in `feat/prima-versione`. Se un ramo è già confluito in main, partire dalla versione aggiornata di main per la modifica successiva.

```sh
git status --short --branch
git remote -v
git log -5 --oneline --decorate
git branch --all
node --test engine.test.mjs access.test.mjs
python3 -m http.server 3000 --bind 127.0.0.1
```

Per le prove con dati locali aprire http://localhost:3000/?demo=1. Senza il parametro si contatta il progetto Supabase configurato. Per eseguire le prove sono stati usati Node 24 e Python 3.12. Nessun pacchetto da installare per i test del motore. Se si dispone soltanto dello ZIP, i comandi Git non sono applicabili. Per recuperare lo storico da un pacchetto completo usare, in una cartella nuova, i comandi seguenti.

```sh
git clone -b feat/prima-versione Undicesimo.bundle Undicesimo
cd Undicesimo
git remote rename origin archivio
git remote add origin https://github.com/andreanave/Undicesimo.git
```

Confrontare le revisioni remote prima di pubblicare. Se nel frattempo è stato creato un ramo main indipendente, integrare il lavoro su un ramo basato su quel main, senza sovrascrivere la cronologia altrui.

## Che cosa controllare nel ramo

- Leggere le differenze rispetto alla base della PR, compresi cambi già presenti e file non tracciati. Non dedurre lo stato dell’ambiente di produzione dal nome del ramo.
- Verificare che config.js descriva la modalità attesa. La demo locale usa la chiave localStorage `undicesimo-rosa-v1`. Il vecchio archivio `spogliatoio-v1` resta intatto e non viene importato. I dati appartengono all’origine del sito, quindi un cambio di dominio può renderli inaccessibili.
- Per una versione condivisa controllare deployment, autenticazione, funzione SQL e associazione dell’organizzatore. Vedere il [piano degli accessi](ACCESSI.md). La configurazione dei servizi esterni è separata dai file Git.
- Aggiornare le istruzioni sulle differenze rispetto alla versione precedente. Se cambiano le regole, modificare insieme esempio, test, specifiche e spiegazione in app. Annotare in CHANGELOG.md eventuali differenze intenzionali.

## Prove di accettazione

Usare un gruppo di prova e profili inventati. Non azzerare dati reali. I test manuali completano il controllo automatico del motore.

| Prova | Azione | Risultato previsto |
| --- | --- | --- |
| Telefono | Provare larghezze 320 e 390 px, poi desktop | Nome leggibile, azioni raggiungibili, nessuno scorrimento orizzontale, presenze e squadre su schede mobili |
| Figurine | Aprire ?demo=1#giocatori su localhost, filtrare per ruolo da definire e ordinare per gol | Accesso diretto senza login. Al primo avvio ogni giocatore parte senza ruolo |
| Scheda | Aprire un profilo senza partite, poi uno con storico e toccare una gara | Il primo mostra zeri e un messaggio. Il secondo apre il referto corretto |
| Radar | Aprire una scheda senza gare e una con premi pubblicati. Toccare Velocità | Sei 50 iniziali. Solo Scatto aumenta Velocità. Controllare numeri, origine e conteggi |
| Identità | Salvare soprannome e bio, aprire la rosa, ricaricare e poi cancellare i campi | Il nome per i voti e gli appunti rimane invariato. Il soprannome sparisce dopo il salvataggio dei campi vuoti |
| Convocazione | In demo selezionare un profilo presente, passare da 10 a 9 e provare a rigenerare | Rifiuto del numero dispari. Tornando a 10, le formazioni ufficiali restano intatte |
| Cambio tardivo | Cambiare una presenza dopo la generazione | Segnalazione di formazioni superate e blocco all’apertura del referto |
| Rotazione | Aprire i turni con due cinquine | Cinque coppie, sei minuti per coppia, ripartenza al minuto 30 |
| Subentro | Prima del referto scambiare un convocato con una riserva e poi invertire il cambio | Stessa posizione e turno, due risposte aggiornate, bozza originale recuperabile con le stesse formazioni |
| Premi e presenze | Aggiungere un voto scherzoso e confermare la prima gara | 10 XP al referto. Premio solo dopo la chiusura. Stesso rating e radar di una gara identica senza voto scherzoso |
| Appunti | Provare un omonimo, correggere con il numero, applicare due volte gli stessi testi | Errore sulla riga ambigua, poi sostituzione senza duplicare i gol |
| Referto diretto | Come master aprire una partita con formazioni confermate e registrare gol e assist | Anteprima, salvataggio e classifica coerenti. Nessun invito al voto. Correggendo resta una sola gara |
| Referto demo | Immettere tre gol per un solo giocatore dei Bianchi, confermare | Risultato 3 a 0 e voto aperto. Al ricaricamento lo storico resta disponibile |
| Voto | Tentare autovoto, doppio voto, voto dopo chiusura | Nessun autovoto selezionabile. Un solo voto accettato. Dopo chiusura vengono mostrati i totali |
| Voto per colore | Due preferenze per voce, astensione, 3–2 nei Bianchi e 2–2 nei Neri | Solo il primo Bianco riceve quel premio. I punti risultato spettano a tutti |
| Avatar | Combinare lentiggini e neo. Provare una bandana e la fascia al braccio. Provare Sorprendimi e Ripristina. Salvare, modificare il profilo e riaprire | Stesso volto nell’album, nel profilo e sulla scheda di voto. Le modifiche annullate non si applicano |
| Dichiarazioni | Inviare una scheda con gol diversi, riaprire il link, verificare prima della chiusura | Il totale cambia soltanto se si accetta la dichiarazione. I voti sono pubblicati alla fine |
| Nuova gara | Creare la gara seguente e riaprire il vecchio link | La nuova gara ha presenze vuote. Il vecchio link mostra la gara corretta |
| Accesso condiviso | Su due telefoni provare master e giocatore, blocco prima del cambio, salvataggio del profilo e revoca | Prima del cambio nessun dato del gruppo. Solo il giocatore modifica il proprio avatar. Dopo la revoca la lettura successiva non restituisce il gruppo |
| Concorrenza | In un progetto di prova inviare un salvataggio con una revisione ormai superata | La funzione rifiuta il salvataggio. Rileggere i dati prima di riprovare |
| WhatsApp | Aprire il link del messaggio tramite browser esterno e accedere | Si torna alla gara corretta. Nessuna risposta viene ricavata dalla chat |

## Riscrittura in un altro linguaggio

1. Conservare commit di riferimento, fixture e risultati dei test. Separare le modifiche di prodotto dalla riscrittura per poter attribuire le differenze.
2. Ricostruire prima le funzioni pure rating e composizione. Caricare [esempio.json](esempio.json), prendere i presenti di data.active in ordine di rosa e confrontare con expected. Non importare expected nel database. L’esempio verifica anche che la coppia della gara precedente sia sfavorita.
3. Coprire poi limiti e casi ambigui. Verificare 4 e 16 presenti, numero dispari, zero voti, pareggio, otto e nove partite, più gare nello stesso giorno, valori vicini all’arrotondamento e range 1–99. Usare le formule delle [specifiche](SPECIFICHE.md).
4. Portare il livello di persistenza mantenendo il contratto delle azioni. Se si cambia solo il client, mantenere il database esistente e provare il nuovo client su una copia isolata. Se si cambia il backend, riprodurre le verifiche di accesso lato server, il controllo di revisione e le transazioni del voto.
5. Ricostruire le schermate partendo da smartphone e provare i link già condivisi. Se cambia dominio, conservare un percorso di reindirizzamento che includa il frammento della gara. Il frammento è disponibile nel browser e non viene inviato al server. Aggiornare le origini e le URL OAuth.
6. Se il nuovo linguaggio richiede un server, pianificare un ambiente di esecuzione separato. GitHub Pages può distribuire solo asset statici.

## Migrazione locale alla base 50

Al primo avvio con dati della rosa privi di `ratingVersion: 2`, il browser copia `undicesimo-rosa-v1` in `undicesimo-rosa-v1-pre50`. Cambia tutte le basi, comprese quelle personalizzate, a 50. Il vecchio ruolo Portiere diventa Da definire. Le modifiche successive alla base sono rispettate. Profili, presenze, partite e voti precedenti rimangono disponibili. Il vecchio spazio con i giocatori inventati resta separato.

Le bozze in `undicesimo-referto:` dipendono da gara e ordine delle squadre. Il ripristino esplicito del gruppo elimina anche bozze e copia precedente. Per tornare alla PR #4 salvare prima privatamente una copia delle chiavi del browser. Dopo aver ripristinato il codice precedente, copiare il valore di `undicesimo-rosa-v1-pre50`, se presente, in `undicesimo-rosa-v1` sullo stesso dominio e ricaricare. La copia precedente non comprende le modifiche successive. Se manca, conservare i nuovi dati separatamente e usare un profilo del browser pulito. Le nuove votazioni aperte non sono compatibili con il client precedente.

## Figurine in incognito

La nuova demo imposta `avatarVersion: 1` nella radice di `undicesimo-rosa-v1`. Al primo caricamento di uno stato senza questa versione, copia i soli volti esistenti in `undicesimo-rosa-v1-old-faces` come mappa ID → face, rimuove i campi `face` dalle schede attive e salva la versione. Sullo stesso browser i nuovi salvataggi sopravvivono ai ricaricamenti. Nessun aggiornamento al database. Il ripristino completo del gruppo elimina anche la copia dei volti.

Per recuperare un vecchio volto, conservare privatamente una copia delle due chiavi. In una sola scheda del browser, con l’app chiusa durante la modifica, verificare l’ID e ricopiare il suo oggetto dalla mappa in `data.players[ID].face` nello stato principale. Conservare `avatarVersion: 1` e ricaricare. Per tornare a `9c8628b` usare una copia precedente dello stato insieme al vecchio codice in un ambiente separato. Il vecchio client genera volti anche senza `face`.

Provare una rosa nuova e una con avatar precedenti, chiudere una prima anteprima senza salvare, salvare un solo volto, cambiare profilo, ricaricare, annullare una rimozione e infine confermarla. Confrontare rosa, voti, presenze e storico prima e dopo.

## Compatibilità di coccarde e avatar

La versione del referto è distinta da `ratingVersion`, che rimane 2. Le nuove gare locali ricevono `scoring: 3` alla conferma del referto. Le votazioni di versione 2 già aperte si concludono con il modulo originale, perché una sola preferenza per voce non permette di ricostruire due scelte indipendenti. Nessuna riscrittura dello storico. Il campo `face` è facoltativo.

Per tornare al commit `8b64114` conservare separatamente una copia privata del browser aggiornato e ripristinare insieme al codice una copia dello stato precedente all’uso della versione 3. Il vecchio client non interpreta quelle votazioni e potrebbe perdere le personalizzazioni al salvataggio. Evitare scritture da schede con versioni diverse.

## Compatibilità del radar

L’aggiunta di `sprint` mantiene la versione 3. Gli archivi già chiusi senza il campo non mostrano alcun premio Scatto. Le schede già inviate prima dell’aggiornamento equivalgono a un’astensione per la nuova voce. Chi deve ancora inviare la scheda trova anche Scatto. Conviene aggiornare tra una gara e l’altra. Gli assi si ricostruiscono dallo storico senza migrazione. I profili senza `nickname` o `bio` continuano a funzionare.

Prima di tornare al commit `d321dfd` conservare privatamente una copia dello stato. Il vecchio client ignora il nuovo premio, con possibile variazione del rating e perdita di Scatto se chiude il voto. Usare una copia precedente dei dati abbinata al vecchio codice ed evitare scritture sulle gare aggiornate.

## Segni, premi facoltativi e cambi

Nessuna migrazione automatica per i dati di `88f659a`. Gli indici precedenti di `face`, incluso `freckles`, restano validi. I nuovi campi mancanti valgono zero. Le gare di versione 3 possono avere fino a tre gruppi di voti aggiuntivi. XP e titoli si ricostruiscono dalle gare concluse. Per recuperare una bozza dopo un cambio ripristinare gli stessi ID nello stesso ordine prima della chiusura del referto.

Per tornare a `88f659a` salvare privatamente lo stato attuale e le bozze. Ripristinare codice e copia precedente insieme oppure usare un profilo del browser separato. Il vecchio editor può perdere i segni nuovi e il vecchio modulo può scartare i premi alla chiusura. Evitare scritture simultanee con versioni diverse. Configurazione e permessi Supabase invariati.

## Migrazione dei dati e ritorno alla versione precedente

Questo è un piano operativo. La prima versione non offre un pulsante per importare o esportare l’intero gruppo.

1. **Inventario.** Identificare archivio di origine, versione, dimensioni, responsabile e servizi di autenticazione. Verificare se occorre trasferire dati dimostrativi. Non mescolare le scelte individuali conservate nella demo con i conteggi della modalità condivisa.
2. **Copia protetta.** Concordare una pausa delle scritture. Usare gli strumenti di backup del fornitore o PostgreSQL per copiare coerentemente schema, funzione, permessi e dati di club, voted e counts. Conservare una copia cifrata fuori da Git. Verificare il ripristino in un ambiente separato. Verificare a parte le identità Auth e le configurazioni OAuth.
3. **Trasformazione.** Mantenere ID di partite e giocatori. Se cambiano gli UID Auth, riassociare owner_uid, members e requests tramite identità verificate. Non usare il nome come unica prova. Evitare di rinominare lo schema tecnico senza una migrazione. Non salvare i rating come unica fonte perché vengono ricalcolati dallo storico.
4. **Riconciliazione.** Confrontare quantità di profili, gare, presenze e associazioni. Per ogni gara controllare squadre, azioni e punteggi. Per le schede facoltative controllare che ogni categoria di ciascun colore abbia al massimo tanti voti quanti i partecipanti che hanno risposto. Verificare che i voti aperti restino aperti e che chi ha già votato non possa farlo di nuovo. Confrontare rating e risultati delle proposte con l’ordine originale degli ID.
5. **Passaggio.** Prima di riaprire le scritture, ripetere le prove di accesso, voto e revoca. Annotare versione pubblicata e differenze verificate. Tenere un solo sistema abilitato alla scrittura.
6. **Ripristino.** Se falliscono accessi, conteggi o coerenza dello storico, sospendere le scritture. Conservare le eventuali modifiche arrivate nel nuovo sistema e riconciliarle prima di riattivare quello precedente. Ripristinare codice, configurazione, URL OAuth e dati compatibili. Ripetere le verifiche prima della riapertura. Un ripristino del solo codice Git non ripristina i dati Supabase.

## Attivazione e recupero degli accessi

Prima di installare [il nuovo SQL](../supabase.sql) esportare in privato funzione, dati, permessi, UID associati e configurazione. Il codice sostituisce la funzione precedente. Le vecchie associazioni senza riga in `activation` sono bloccate. Se esiste già un master o un gruppo reale, sospendere le scritture e pianificare una migrazione su una copia prima della sostituzione. Evitare di cambiare il proprietario o creare doppioni alla cieca. Non distribuire inviti prima del collegamento in SQL Editor. Vedi [Accessi](ACCESSI.md).

Per provare i permessi senza dati reali, in una copia di sviluppo installare `npm install --no-save --package-lock=false @electric-sql/pglite@0.6.3` ed eseguire `node tools/check-db.mjs`. PGlite è unicamente una dipendenza del test. La prova simula Auth su PostgreSQL in memoria e copre installazione ripetuta, ruoli separati, accesso negato prima del cambio, modifica della propria scheda, campi vietati, profilo duplicato e revoca. Verificare anche sul servizio reale il dominio tecnico, la conferma manuale, l’impronta al primo login, il cambio obbligatorio per entrambi i ruoli, il rifiuto del vecchio link e il successivo login normale.

Per revocare, disabilitare l’utente da Authentication e rimuovere da SQL Editor la riga di `spogliatoio.activation` del solo UID verificato. Revocare le sessioni. Prima di assegnare la scheda a un sostituto rimuovere anche la vecchia associazione da `members`, conservando l’ID sportivo. Per il master controllare separatamente `owner_uid`. La revoca non cancella copie di dati già viste.

Per sospendere il sito pubblicare una pagina di manutenzione su entrambi gli ingressi. Per bloccare anche l’API revocare l’esecuzione di `public.calcetto(text,jsonb)` al ruolo authenticated. Non riaprire la vecchia API con gli account ancora da attivare. Per tornare alla versione `77855a3` usare codice e copia dati precedenti insieme in un ambiente separato. Gli indici precedenti dei volti sono conservati. La versione precedente può perdere le nuove opzioni se salva un ritratto aggiornato. Nessun nuovo azzeramento.

## Primo accesso di prova e aggiornamento dei tagli

Entrambe le pagine usano il progetto Supabase indicato in config.js. In caso di trasferimento verificare URL, chiave pubblicabile e percorso degli inviti nel generatore. Una chiave di servizio non va mai nel client. Il collegamento della pagina non esegue SQL né crea utenti. La [verifica in sola lettura](../tools/verifica.sql) e la nuova protezione nello strumento degli inviti evitano di reinstallare su un gruppo popolato. Il file generato appartiene all’organizzatore e resta fuori da Git.

Provare la demo da 320, 390 e 1280 px. Controllare lo stemma e le sagome dei profili senza avatar, scorrere tutte le lunghezze, provare un taglio nuovo con copricapo, salvare e riaprire la figurina. Verificare che un cambio di filtro non cambi il taglio. Aprire `gruppo.html` in un browser senza sessione e verificare la richiesta delle credenziali. Dopo aver collegato gli account provare l’accesso da due dispositivi, inclusi salvataggio del ritratto, cambio password obbligatorio e assenza dei comandi del master nel profilo giocatore.

Per tornare a `7659b65` salvare lo stato locale e i dati remoti in privato. Il vecchio client non riconosce i tagli dal 16 al 31 e può perderli al salvataggio. Il ritorno alla sola demo rimuove l’ingresso al gruppo dal sito. Per disattivare l’API procedere anche alla revoca descritta sopra. Non cancellare le tabelle.

## Accesso condiviso dalla pagina principale

Nel passaggio da `1d5c81c` non servono installazioni SQL, nuovi inviti o importazioni. Conservare il progetto e le associazioni esistenti. I dati della vecchia demo su Pages restano nel browser di origine. Per recuperarli usare una copia privata dello stato di quella origine. Evitare di importare voti di prova nel gruppo. Impostare la lunghezza minima in Auth come indicato in [Accessi](ACCESSI.md). In caso di modifica del dominio, su quello nuovo occorre accedere di nuovo.

1. Aprire la radice e `gruppo.html` senza sessione. Anche con `?demo=1` su Pages devono comparire login e requisiti. In locale la demo esplicita funziona senza Supabase.
2. In un ambiente di prova aprire un invito e verificare che prima del cambio non compaiano le schede. Provare cinque caratteri, cifra mancante, simbolo mancante e conferma diversa. Controllare le spunte e provare sei caratteri con cifra e simbolo.
3. Dalla scheda giocatore salvare avatar e presenza. In un altro browser senza sessione accedere dalla radice con lo stesso account e verificare entrambi i dati. Provare **Account → Cambia password** con password attuale errata e poi corretta. Ripetere l’accesso. Su un dispositivo condiviso uscire prima di passare al master.
4. Per tornare a `1d5c81c` ripubblicare insieme HTML, moduli e CSS di quella versione e verificare la cache. La pagina principale torna ad aprire i dati locali e il gruppo resta su `gruppo.html`. Il vecchio modulo richiede 14 caratteri per le nuove attivazioni. Il ripristino del client non annulla i cambi password effettuati. Verificare separatamente i criteri del provider prima di modificarli.

## Referto senza votazione

La versione 4 usa la scrittura esistente del master. Non eseguire SQL di installazione, non modificare account o importare i dati della demo. Prima di pubblicare una bozza privata controllare data, squadre, marcatori e assist. Riaprire dal secondo dispositivo e controllare il referto. Riaprire lo stesso link dopo la conferma deve mostrare il risultato salvato. Una correzione successiva aggiorna lo storico e i calcoli derivati. Verificare anche la mancata autorizzazione al voto in `node tools/check-db.mjs`.

Prima del ritorno a `26b523e` conservare una copia privata dei dati e sospendere le scritture. Il vecchio client leggerebbe i referti diretti con pesi errati e mostrerebbe comandi di voto. Usare una copia isolata precedente alla prima gara di versione 4 oppure mantenere il supporto di lettura e calcolo della nuova versione. Evitare di aggiungere aventi diritto o voti fittizi.

## Verifica delle immagini di fine partita

Su un gruppo di prova, con ruolo master, aprire **Condividi bozza** prima del salvataggio. Verificare che il PNG sia contrassegnato, che nessuna chiamata di scrittura avvenga e che chiudendo l’anteprima si ritrovino i conteggi. Provare due formazioni da 2, 5 e 8 componenti, nomi lunghi, pareggio e vittorie di entrambi i colori. Controllare i segni e le cifre decimali contro i punti del referto.

Provare la condivisione file da telefono, l’annullamento e il download in un browser senza Web Share. A partita registrata verificare che la dicitura di bozza scompaia e che il pulsante del link continui a funzionare. Per tornare a `a72959c` ripubblicare i file statici di quella versione. Nessuna migrazione del database. Le immagini inviate rimangono presso i destinatari.

## Solo vittoria e prove da polso (storico del formato 5)

Il formato 5 usa la funzione di salvataggio del master già installata. Nessuna reinstallazione o migrazione SQL. Aggiornare le pagine già aperte prima di registrare il primo esito senza tabellino. I vecchi client si aspettano sempre un punteggio numerico. I referti precedenti restano invariati. Una loro correzione esplicita ricalcola quella gara nella nuova versione.

- Aprire come master `#esito/ID_GARA/a`. Controllare le formazioni, la selezione Bianchi e la bozza senza gol o assist. Verificare che non partano scritture prima di **Salva solo esito**. Dopo il salvataggio controllare risultato, album, classifica, nuova generazione delle squadre e storico da un secondo dispositivo.
- Provare due o più pareggi e sconfitte dopo una vittoria. Il punto già ottenuto rimane fino al limite 99. Registrare un referto con molte azioni e verificare che tutti i vincitori ricevano lo stesso punto. Una correzione deve sostituire la partita una sola volta.
- Eseguire `node engine.test.mjs`, `node access.test.mjs` e la prova PostgreSQL in memoria descritta sopra. Provare il collegamento come giocatore e master. Provare il QR dopo un cambio di formazione. La bozza vecchia deve essere rifiutata. Seguire la [guida al test sul Watch](APPLE-WATCH.md) per controllare polso abbassato, annullamento, ricaricamento e Comandi Rapidi. Le prove nel browser del computer non riproducono il comportamento della memoria del Watch.
- Se si cambia dominio, conservare il percorso relativo fra la pagina di gruppo e `polso.html`. Rigenerare i link dopo il trasferimento. Conservare file della libreria QR e licenza. Non trasferire i registri dei singoli dispositivi nel repository.
- Prima di tornare a `978ebd1` bloccare le scritture e salvare una copia privata del gruppo. Il client precedente non interpreta score e stats nulli né la nuova formula. Usare una copia precedente alla prima gara di versione 5 o portare anche nel vecchio client la lettura del formato 5. Non inventare tabellini o risultati per renderlo compatibile.

## Annullamento da polso

- Per la prova automatica da una copia locale eseguire `python -m pip install playwright`, `python -m playwright install chromium` e `python tools/check-polso.py`. Per usare un Chromium già installato impostare la variabile `CHROMIUM` al percorso del suo eseguibile. Il test intercetta le richieste e usa solo i file locali e la rosa di esempio. Playwright serve solo per questo test.
- Con la prova web controllare che **← Indietro** conservi il registro, il doppio tocco immediato non elimini dati e la conferma rimuova solo l’ultima azione anche dopo il ricaricamento. Verificare anche la conferma separata dell’azzeramento. Con una formazione di prova verificare il QR dopo una correzione.
- Ripetere sul dispositivo la [prova con Allenamento attivo](APPLE-WATCH.md#prova-con-allenamento-attivo). Sospensione e ripristino dipendono da watchOS. Chiudere eventuali pagine della vecchia versione solo dopo aver trasferito i conteggi utili.
- Per ripristinare il comportamento precedente ripubblicare i file statici di `4f59af5`. L’annullamento tornerà immediato. Nessun cambio a memoria locale, link, database o permessi.

## Collegamento fisso per il quadrante

1. Installazione opzionale e incrementale con [polso.sql](../polso.sql) dopo il normale schema del gruppo. Non rieseguire la configurazione della rosa. Il sito continua a offrire la demo e il link singolo anche senza questa estensione. Durante una migrazione cambia il collegamento salvato nel comando e crea una nuova chiave dal master. Non esportare il collegamento in chiaro.
2. Eseguire `node tools/check-db.mjs` con PGlite e `python tools/check-polso.py` con Playwright come indicato sopra. Verificare anche la creazione da Account senza gara attiva, il comando con la stessa formazione, una seconda gara senza azioni e la revoca. Controllare che il QR della prima gara sia respinto nella seconda. Usare dati fittizi.
3. Per tornare a `16af74d` revocare il link da Account e ripubblicare i file statici precedenti. Per togliere anche le due funzioni eseguire `drop function if exists public.leggi_polso(text)` e `drop function if exists public.gestisci_polso(text)` nel SQL Editor. La tabella privata può rimanere vuota. Nessuna modifica alle partite o alla funzione principale.

## Convocazione e conferma delle squadre

- Eseguire i test di motore e accessi. Verificare che un cambio d’anno o d’ora non cambi il giorno proposto. Controllare da master e giocatore a 320 e 390 px.
- Da una gara conclusa creare la successiva con dieci posti. Controllare zero presenze e testo dell’invito. Con nove presenti verificare il singolare nel promemoria e il blocco alle proposte. Con dieci presenti controllare che il promemoria scompaia.
- Confrontare due proposte, scambiare due avversari, annullare e chiudere. Il secondo dispositivo deve continuare a vedere la formazione precedente. Dopo la conferma verificare squadre, messaggio, turni e ricaricamento del link fisso. Non inoltrare i messaggi di prova.
- Se un giocatore ritira la presenza mentre il master sta scegliendo, bloccare la conferma obsoleta. Non includere le formazioni superate nel messaggio. Il QR precedente deve essere respinto dopo uno scambio.
- Ripristino statico a `ba6010b`. Il documento e le funzioni Supabase sono compatibili. La versione precedente torna a salvare ogni generazione immediatamente. Le squadre già confermate restano ufficiali.

## Aggiornamento della PR 17

### Prove automatiche prima della pubblicazione

La base del test è il commit `7386c15`. Occorre la cronologia Git che lo contiene. Con Node 24, PGlite 0.6.3, playwright-core, Python 3 e Chromium locale, dalla radice eseguire i comandi seguenti. Se necessario, indicare il percorso dell’eseguibile con la variabile CHROMIUM.

```sh
node --test --test-isolation=none *.test.mjs
node tools/check-db.mjs
node tools/check-upgrade17.mjs
node tools/check-formazioni-ui.mjs
```

Il test di aggiornamento usa PostgreSQL in memoria, utenti inventati e una gara aperta. Installa lo schema precedente e il supporto Watch, prepara referti 4 e 5, applica due volte lo schema candidato, verifica la parità dei dati e ripristina la funzione originale. Toglie la colonna nuova solo in questa copia isolata, prima di registrare regole. Reinstalla e verifica la separazione fra giocatore, master e Watch. Il test Chromium usa dati fittizi e una simulazione del servizio. Non dimostra lo stato del progetto remoto.

### Copia privata prima della PR 17

Dopo la verifica in lettura su un gruppo già configurato, sospendere le modifiche e aprire [pr17-backup.sql](../tools/pr17-backup.sql) nel SQL Editor del progetto corretto. Eseguire il file intero nella stessa query. Il controllo si ferma se la colonna esiste già, le funzioni non corrispondono alla base o i permessi dello schema sono aperti. Se una precedente esecuzione ha restituito l’errore 42P01 su `pr17_prova`, usare la versione aggiornata del file. La nuova procedura crea e controlla la copia in un unico blocco. Se esiste già una riga di backup la verifica senza sostituirla. In caso di differenze o permessi inattesi fermarsi e conservare la copia. Il blocco in lettura della tabella dura solo per la transazione.

La copia in `spogliatoio.pr17_backup` contiene la riga del gruppo, le definizioni delle due funzioni, proprietari, permessi e stato RLS delle tabelle interessate. Il test ricostruisce in memoria la riga originale con `jsonb_populate_record` e la confronta con il gruppo. Verifica anche le funzioni e i permessi salvati. Conservare la copia privata nel progetto fino alla verifica del rilascio. Condividere solo la riga finale con esito, revisione, numero di giocatori e numero di gare. Il backup è mirato alla migrazione. Per una perdita dell’intero progetto serve una copia indipendente che comprenda anche Auth e le altre tabelle.

In caso di annullamento dopo la migrazione e prima di nuove scritture, [pr17-ripristino.sql](../tools/pr17-ripristino.sql) richiede lo stesso ruolo proprietario della copia. Verifica che il gruppo sia identico e che la colonna nuova sia vuota. Controlla funzioni e permessi, ripristina la definizione precedente di `calcetto` e rimuove la colonna appena introdotta. Una differenza inattesa interrompe la transazione. Questo script non sovrascrive i dati del gruppo. Non eseguirlo durante il normale aggiornamento.

### Sequenza di rilascio

1. Verificare progetto, ruolo amministrativo, stato della PR e commit di base. Concordare una pausa delle scritture. Verificare la disponibilità di una copia privata ripristinabile del progetto. Salvare fuori dal repository le definizioni correnti di `public.calcetto(text,jsonb)` e `spogliatoio.enroll(text,text)` con `pg_get_functiondef`, proprietari, permessi, stato di RLS e presenza precedente di `team_rules`. Confrontare lo schema con la base provata. Se differisce, ripetere la prova su una copia compatibile prima di procedere.
2. Verificare in sola lettura che la riga del gruppo esista già. Conservare impronte dei dati, delle risposte, dei collegamenti e della rosa per il confronto. Non copiare dati reali in Git. Dopo “Copia verificata”, eseguire tutto [pr17-migrazione.sql](../tools/pr17-migrazione.sql) nel SQL Editor con lo stesso ruolo. Il blocco confronta il gruppo con la copia sotto blocco esclusivo, aggiunge solo `team_rules` e sostituisce la funzione `public.calcetto` con quella di `supabase.sql`. Se uno dei controlli fallisce, PostgreSQL annulla il blocco. Non eseguire il file di installazione, script della rosa, reset o `polso.sql`.
3. Attendere “Migrazione verificata” con revisione e conteggi della copia e con `dati_invariati` e `regole_vuote` entrambi veri. Prima di nuove scritture si può ripetere il file per ripetere le verifiche. Se lo stato differisce dalla copia, non forzare l’aggiornamento. Verificare anche la lettura delle gare con il client pubblicato. Il blocco verifica la definizione prevista, i permessi di esecuzione e la parità dei dati, mentre le prove distinte per ruolo si svolgono nel database isolato. Solo il master deve ricevere `teamRules`. Verificare l’assenza di modifiche alle gare prima di unire la PR. Se una verifica fallisce interrompere il rilascio.
4. Prima di nuove scritture, per tornare indietro usare in transazione le definizioni e i permessi salvati dal progetto, verificando che combacino con lo stato precedente. Rimuovere la colonna solo se appena introdotta e ancora vuota, altrimenti conservarla inaccessibile ai client. Non eseguire rollback distruttivi su dati nuovi. Confrontare nuovamente le impronte. Dopo il primo referto 6, il vecchio client non è compatibile con le nuove gare, specialmente con un esito senza tabellino. In questo caso mantenere il lettore del formato 6 e correggere in avanti.
5. Solo dopo l’esito positivo sul progetto reale, unire il ramo e verificare la distribuzione Pages del commit risultante. Aggiornare le pagine aperte prima di registrare un risultato.

### Rettifica autorizzata della gara iniziale

Operazione indipendente da installazione, migrazione e avvio. Eseguirla soltanto dopo la verifica della versione Pages che legge il formato 6 con gol mancanti. La modifica riguarda una gara già chiusa e confermata vinta dai Bianchi. Se il referto manca, la gara è aperta o l’esito differisce, fermarsi e chiarire lo stato con il master.

1. Sul progetto verificato identificare la gara tramite `fixture.id` in `rosa.mjs`. Esportare in privato solo il JSON della gara. Esempio con ID inventato, `select data->'matches'->'g1' from spogliatoio.club where id=1`. Controllare anche le formazioni, la data e i rating di partenza. Per un eventuale formato 4 verificare che togliere la gara dalla sequenza storica non cambi i pesi di altre gare precedenti.
2. Su una macchina fidata usare `node tools/rettifica.mjs < /percorso/privato/gara.json`. Il programma lavora offline, verifica il tabellino e le squadre contro la gara iniziale e genera una cartella temporanea privata. Trasferire i quattro file in una posizione privata durevole. Anche gli script SQL contengono dati riservati in forma esadecimale.
3. Confrontare `prima.json` e `dopo.json`. Devono cambiare solo formula, esito quando mancante, punteggio numerico e statistiche individuali. Il risultato atteso è +1 per ciascun Bianco e −1 per ciascun Nero. La rettifica azzera il tabellino intero con `stats=null`, inclusi gli assist. Per una gara già rettificata in parte usare la copia originale verificata. La procedura privata via SQL ammette solo l’originale o la sua versione con soli gol rimossi, senza toccare le presenze di altre gare. Provare `applica.sql` e `ripristina.sql` su copia isolata, verificando il ritorno al referto originale.
4. Con il ripristino verificato, applicare solo `applica.sql` sul progetto previsto. Verificare che il JSON corrisponda a `dopo.json`, le altre gare coincidano, la revisione aumenti di uno e le schede riportino i nuovi valori. Per annullare, usare soltanto `ripristina.sql` e confrontare con `prima.json`. Entrambi gli script bloccano la riga, richiedono la corrispondenza esatta della sola gara attesa e incrementano la revisione. Una modifica concorrente della gara o un secondo tentativo interrompe la transazione. Non forzare l’operazione.

### Prove manuali ancora separate

Su iPhone con dati di prova verificare incolla, uscita senza conferma, incompatibilità, salvataggio e anteprima punti. Il master ha già verificato sul Watch Series 11 l’apertura del link tramite il comando rapido dal quadrante. Riutilizzarlo per controllare le nuove formazioni confermate e il QR. Riconciliare la bozza sull’iPhone senza registrare una gara fittizia nel gruppo reale.


### Prova del nono presente

Con otto presenti già divisi in due squadre da quattro, confermare una nona persona e aprire Squadre come master. Verificare che appaiano nove maglie in anteprima e che il segnapunti rimanga in attesa. Come giocatore controllare i nove nomi in attesa di conferma. Con dieci presenti il master usa Prepara e conferma esplicitamente le squadre. Per tornare alla schermata precedente si possono ripristinare i file statici del commit `14bda05`. Lo schema non cambia.


### Sondaggio facoltativo del gruppo

1. Partire dal client `93f3c64` e dal database con la PR 17 verificata. Eseguire i test di continuità, aggiungendo `node tools/check-sondaggio.mjs`. La prova PostgreSQL in memoria installata su dati fittizi verifica la parità del gruppo, la soglia, i ruoli, gli autovoti, gli invii doppi, i vincitori, le decisioni e il recupero.
2. I cinque premi e i pesi sono confermati per la prova. Eseguire nel SQL Editor del progetto corretto il file [sondaggio.sql](../sondaggio.sql) intero di questa revisione (STEP 6). Aggiunge un’urna privata e una funzione protetta. Se è già installata la prima bozza di `0c064a4`, l’aggiornamento della funzione è ammesso solo con lo stesso proprietario, versione riconosciuta e urna vuota. È possibile ripetere lo script prima della prima apertura. Se c’è un sondaggio avviato o una versione sconosciuta, fermarsi e conservare i dati. Nessuna riscrittura di rosa, partite o collegamenti. Richiedere esito di installazione, `categorie = 5`, urna privata e accesso protetto entrambi veri. I due conteggi finali sono indicativi sulle risposte della gara attiva.
3. Solo dopo la conferma SQL pubblicare il client. Verificare su telefono il salvataggio del referto, il link WhatsApp e il voto da un account giocatore. La soglia effettiva si calcola alla richiesta del master sui dieci giocatori schierati. Il Watch mantiene il collegamento. Verificare a parte le nuove formazioni e il QR.
4. In caso di rinuncia prima della prima apertura ripristinare il client precedente e usare [annulla-sondaggio.sql](../tools/annulla-sondaggio.sql) con lo stesso ruolo. Lo script si blocca se esistono urne o stati di voto. Dopo l’utilizzo conservare il lettore dei bonus, non eliminare i dati e preparare una correzione in avanti.

### Nome utente del giocatore

1. Ramo derivato dalla bozza del sondaggio. Tenere separati i collaudi. Per pubblicare insieme gli accessi e il nuovo tema seguire anche le indicazioni di rilascio in fondo al documento. Gli inviti per giocatori funzionano già con il sito precedente. Nessuna nuova migrazione SQL.
2. Eseguire `node --test *.test.mjs` con Node 24 e i controlli database e browser sopra descritti. Aggiungere `node tools/check-primo-accesso.mjs`. Per verificare anche la pagina di invito, passare come argomento il percorso dell’HTML generato con prefisso fittizio. Il test intercetta le chiamate sul browser locale. Le risposte di Auth e della funzione sono simulate.
3. Su un progetto di prova con lo stesso schema e account inventati aprire **Supabase → Edge Functions → Deploy a new function → Via Editor**. Nome esatto `nome-utente`. Copiare l’intero [index.ts](../supabase/functions/nome-utente/index.ts) nell’editor TypeScript e pubblicare la funzione. Non eseguire il codice nel SQL Editor. Usa le variabili del runtime Supabase per URL, chiave pubblica e segreto amministrativo. Non inserire mai le chiavi nel file, nel client o nel repository. La funzione verifica la sessione presso Auth anche se la configurazione del gateway cambia.
4. Provare l’attivazione da invito, un nome occupato, il mantenimento del nome e un cambio valido. Verificare su un secondo browser che il nuovo nome acceda con la stessa password, che il vecchio abbia smesso di funzionare per quell’account e che UID, scheda, avatar e referti coincidano. Provare il blocco prima dell’attivazione, per master e con sessione senza autenticazione recente. Da Account verificare il rifiuto della password errata, poi il rinnovo della sessione con quella corretta. Provare anche modifica e rimozione del nome sulla maglia lasciando invariati nome di accesso, nome della rosa e bio. Verificare il comportamento delle sessioni e la mancata richiesta di conferma via posta sul progetto di prova. Ripetere su iPhone. Il Watch non ha modifiche in questo ramo.
5. Solo dopo esito positivo distribuire la funzione nel progetto corretto, verificare e pubblicare il client. Se il cambio va sospeso, disabilitare la funzione e ripubblicare il client precedente. I nomi già cambiati restano validi. Per un recupero individuale confermare l’identità, verificare UID e disponibilità del nome precedente, ripristinare l’indirizzo tecnico sullo stesso UID tramite Auth Admin e controllare l’accesso. Evitare di ricreare l’utente o rieseguire il collegamento.


#### Collaudo integrato della PR 20

In una rete Docker interna temporanea sono stati usati GoTrue v2.177.0, PostgreSQL 16, PostgREST v12.2.12 e Deno 2.2.12. Il gateway locale inoltrava le richieste Auth e REST ai rispettivi servizi. Per ripetere la prova usare un gruppo fittizio di dieci schede, un master e cinque account giocatore confermati, con una partita conclusa abilitata al sondaggio. Installare il sondaggio, annullarlo prima dell’uso e reinstallarlo, confrontando l’impronta dell’intera riga club dopo ogni passaggio. Attivare gli account e provare la funzione originale in Deno. Controllare il rifiuto della rinomina per account ancora da attivare e per il master, il conflitto su un nome occupato, la rinomina valida, il rifiuto del vecchio login e la parità della risposta di lettura tra vecchia e nuova sessione. Con la nuova sessione inviare la scheda su cinque categorie. Con il master chiudere e applicare i bonus. Tutti questi controlli sono passati. La configurazione del gateway gestito e le sessioni sui telefoni richiedono verifiche distinte.

### Identità e installazione

1. Il ramo `feat/identita-pwa` parte dalla PR 20 a `cf36680`. Per modificare lo stemma usare [logo.svg](../logo.svg) e rigenerare le icone con `bash tools/icone-pwa.sh` dalla radice con Inkscape. Lo script presuppone che l’SVG mantenga dimensioni 444 × 501. Per un altro dominio o percorso aggiornare anche gli URL assoluti di `og:image` in entrambe le pagine.
2. Con Playwright Core e Chromium installati come sopra eseguire `node tools/check-identita.mjs`. Usa un’origine simulata sotto `/Undicesimo/`, utenze inventate e file locali. Controlla entrambe le pagine di ingresso, destinazione di avvio, dimensioni e margine dell’icona ritagliabile, visibilità della password, navigazione e scheda alle larghezze 320, 390 e 1280, quindi genera il PNG e controlla la zona dello stemma. La variabile facoltativa `CAPTURES` indica una cartella esterna alla repository per le schermate di prova.
3. Il tema non richiede SQL. Prima di pubblicare il ramo completo verificare sul progetto ospitato il sondaggio della PR 19 e la funzione della PR 20 con le rispettive procedure di recupero. Per evitare versioni pubbliche intermedie integrare prima il tema nel ramo degli accessi e poi questo nel ramo del sondaggio. Ripetere i test sul risultato rispetto a `main` prima del merge finale. Non ricaricare la rosa. Per annullare solo il tema ripristinare i file statici della versione precedente al tema, mantenendo le modifiche successive a dati e accessi.
4. Su Pages controllare che manifest, logo, fogli di stile e PNG siano serviti dal percorso corretto. Su iPhone provare [l’installazione](../README.md#installare-undicesimo-sul-telefono), l’apertura dalla Home, l’accesso, il margine sopra la barra dei gesti, la rotazione e la condivisione del riepilogo. Verificare a parte su Apple Watch l’apertura con il comando esistente, il ritorno alle squadre e la conferma prima di annullare. Le simulazioni Chromium non certificano la resa nativa o l’aggiornamento delle icone conservate da iOS.

## Gruppi e profili

Ramo `feat/gruppi-e-profili`, base `b1d1b0e`. La migrazione è separata dalla pubblicazione. Prima di procedere controllare il ramo effettivo, i permessi e lo stato del progetto Supabase di destinazione. Il ramo non richiede una nuova funzione Edge o chiavi diverse.

### Prova isolata

Usare Node 24, PGlite e Playwright Core con Chromium e WebKit installati. I test usano identità, squadre e inviti fittizi.

```sh
node --test --test-isolation=none *.test.mjs
node tools/check-gruppi.mjs
CHROMIUM=/usr/bin/chromium node tools/check-gruppi-ui.mjs
WEBKIT=1 node tools/check-gruppi-ui.mjs
CHROMIUM=/usr/bin/chromium python3 tools/check-polso.py
node tools/ritorno-gruppi.mjs > ../ritorno-gruppi.sql
```

La prova database installa la base in memoria, confronta il gruppo prima e dopo migrazione, prova il ritorno, riapplica la modifica e verifica permessi, duplicati, iscrizioni, urne e chiavi del polso. Il controllo grafico alterna master e giocatore a 320, 390 e 430 pixel. Confronta il ritratto prima e dopo venti scorrimenti e verifica uniformità dei pulsanti, storico, cambio gruppo e rifiuto di un numero occupato. `CAPTURES` indica una cartella privata facoltativa per le schermate.

### Aggiornare un gruppo esistente

1. Prima di intervenire preparare un backup privato verificato di schema, funzioni, permessi, tabelle di `spogliatoio` e riferimenti agli account. Provare il ripristino in isolamento. Conservare separatamente il file di ritorno generato dal ramo testato. Non procedere senza recupero verificato. Fermare le scritture durante il passaggio.
2. Verificare che siano già installati accessi, squadre, Watch e sondaggio della base. Confrontare prima e dopo i seguenti controlli, in privato. Il primo deve riportare un unico gruppo di ID 1. Nel secondo confrontare le impronte delle righe escludendo solo le nuove colonne. Non salvare risultati nella repository.

```sql
select id,revision,(select count(*) from jsonb_object_keys(c.data->'players')) as rosa,
       (select count(*) from jsonb_object_keys(c.data->'matches')) as gare,
       md5((to_jsonb(c)-'settings')::text) as stato
from spogliatoio.club c order by id;

select (select count(*) from spogliatoio.polso) as polsi,
       (select md5(coalesce(jsonb_agg(to_jsonb(p) order by p.id)::text,'')) from spogliatoio.polso p) as chiavi,
       (select md5(coalesce(jsonb_agg(to_jsonb(u)-'club_id' order by u.gara)::text,'')) from spogliatoio.urne u) as urne;
```

3. Eseguire una volta [gruppi.sql](../gruppi.sql) come transazione unica. Il controllo iniziale confronta le quattro funzioni pubbliche attese e l'accesso allo schema privato. Una rosa con duplicati o formati non validi interrompe la transazione. Indagare l'errore prima di riprovare. Per scegliere il nome iniziale inserire dopo `begin;` nella copia privata ad esempio `set local undicesimo.nome_gruppo='Aurora';`. Altrimenti compare “Il mio gruppo”, modificabile dal master. Il mercoledì è il giorno proposto. Campo e ora iniziali provengono dalla gara attiva. **Non rieseguire l'installazione di base, il caricamento della rosa, le vecchie migrazioni o rettifiche.**
4. Ripetere i controlli, verificare che le urne esistenti siano tutte nel gruppo 1, che il primo account master veda le impostazioni e che un giocatore non riceva regole private o schede collegate. Verificare il vecchio collegamento del Watch in lettura senza rigenerarlo. Solo dopo esito positivo unire il ramo e verificare su Pages che HTML, moduli e CSS puntino alla versione 23. Le immagini statiche invariate restano alla 22.
5. Se la migrazione fallisce, annullare la transazione. Se è già confermata ma **prima di nuove scritture**, verificare che i controlli coincidano e le preferenze non siano state personalizzate. Ripristinare il sito precedente se necessario, eseguire il file di ritorno e ricontrollare. Il ritorno elimina le impostazioni del gruppo. Blocca la presenza di altri gruppi, chiavi o urne aggiuntive per altri gruppi e del campo età. Dopo l'uso dei nuovi profili correggere in avanti. Non forzare la rimozione di gruppi per far passare il controllo.

### Prove manuali ancora necessarie

Usare un gruppo di prova e account autorizzati. Su iPhone provare Safari e la PWA, tastiera numerica, selettori data e ora, invito e ritorno alla partita, avatar durante lo scorrimento, margini dello storico, pulsanti e cambio gruppo. Su due telefoni provare contemporaneamente lo stesso numero libero. Solo una scheda deve salvarlo. Sul Watch con allenamento attivo riprendere la scorciatoia già provata, verificare il vecchio gruppo e il QR verso iPhone. Provare un link distintamente generato per il secondo gruppo senza sostituire quello del primo. Le simulazioni browser non verificano il comportamento del dispositivo fisico.

## Statistiche e premi

La versione 24 segue la PR 22. L'aggiornamento gruppi è stato applicato e confrontato con la copia privata prima del merge. Gli accessi, le partite, la rosa e il collegamento al Watch sono rimasti invariati. Il sito della PR 22 è stato verificato su Pages. Per un ambiente già aggiornato evitare di ripetere la migrazione.

La versione 24 modifica solo i file del sito. Eseguire i test Node e le prove browser elencate nella sezione precedente. Aprire due figurine dal telefono e confrontare compagni e avversari. Controllare che il master veda le gare prive di punteggio separatamente in Partite. In una gara fittizia con voto chiuso verificare la foto con bonus in sospeso, confermati e saltati. Pubblicare con merge in main, controllare la build Pages del commit e confrontare HTML, moduli e CSS. Per tornare indietro ripubblicare i file della PR 22. Non modificare Supabase.

Per le riserve e gli avvisi vedi la versione 25 sotto. Le prove del primo accesso e dello scorrimento in WebKit e Chromium restano separate dalla verifica fisica in Safari e nella PWA. La scorciatoia del Watch già provata dall'organizzatore rimane valida.

## Riserve e avvisi

**Supabase aggiornato per la PR 24.** La migrazione `convocazioni_riserve_e_avvisi_v25` comprende i due file SQL indicati sotto. La funzione Edge `avvisi` è attiva con verifica JWT. Il controllo di origine HTTP ha restituito 204 e una richiesta senza sessione ha restituito 401. I controlli delle autorizzazioni e il confronto con la copia privata hanno confermato che i dati precedenti sono invariati. Nessun dispositivo è stato iscritto durante il rilascio. Restano da provare il recapito fisico e l'apertura dalla schermata di blocco.

Per replicare l'installazione in un altro ambiente già aggiornato alla versione 24, procedere come segue. Non ripetere questi passaggi sul progetto già migrato.

1. Confrontare lo stato di main e della PR con la base dopo gruppi e statistiche. Controllare che non esistano già moduli omonimi e verificare una copia privata con recupero provato. Non ripetere l'installazione di base o di gruppi. Le nuove funzioni vengono create in aggiunta alle precedenti.
2. In isolamento eseguire `node --test --test-isolation=none *.test.mjs`, `node tools/check-gruppi.mjs` e `deno run --allow-env tools/check-avvisi.ts` con Deno 2 e la dipendenza dichiarata. Eseguire i controlli grafici della versione gruppi. I test delle notifiche simulano sia il dispositivo sia il destinatario. Non contattano servizi push reali.
3. Al rilascio autorizzato installare [convocazione.sql](../convocazione.sql) e [avvisi.sql](../avvisi.sql). Verificare che gli utenti autenticati possano chiamare convocazione, che le operazioni push interne siano accessibili solo al ruolo di servizio e che tutte le nuove tabelle abbiano RLS attiva. Confrontare dati, revisioni, collegamenti e impronte con la copia precedente.
4. Distribuire [avvisi](../supabase/functions/avvisi/index.ts) come funzione Edge, con verifica JWT attiva e credenziali Supabase automatiche dell'ambiente. Le chiavi VAPID vengono create al primo accesso al pannello delle notifiche. Non pubblicare credenziali nel client. Provare gli errori senza sessione. Prima di effettuare un invio usare un gruppo e destinatari di prova autorizzati.
5. Solo dopo le verifiche unire il ramo e verificare Pages, script e CSS v25, percorso del service worker nella cartella della PWA. Provare l'attivazione, la revoca e l'apertura del gruppo corretto su iPhone dalla Home. Controllare l'aggiornamento delle formazioni sul Watch dopo una sostituzione. Evitare di modificare la scorciatoia già funzionante.
6. Per tornare indietro ripubblicare il sito precedente e disattivare la nuova funzione Edge. Prima del primo uso è disponibile [ritorno-stagione.sql](../tools/ritorno-stagione.sql), provato sul database isolato. Si ferma in presenza di chiavi, dispositivi, invii, riserve o origini salvate. Dopo l'avvio mantenere i dati e correggere in avanti. Non eseguire l'annullamento della PR 22.

## Barra inferiore su telefono · correzione 25.1

Il cambiamento è indipendente dagli inviti e non richiede Supabase. Con una rosa fittizia, eseguire `SOLO_BARRA=1 node tools/check-gruppi-ui.mjs` e `SOLO_BARRA=1 WEBKIT=1 node tools/check-gruppi-ui.mjs`. Serve Playwright Core con Chromium e WebKit. Il test modifica l'altezza visibile, passa dal fondo dell'album alla lista Partite e apre una gara. Simula 34 pixel CSS riservati ai gesti e confronta la geometria dei pulsanti e del contenuto con il bordo della finestra. Senza SOLO_BARRA si esegue anche la suite dei gruppi.

Dopo il merge controllare che le pagine di ingresso usino le nuove versioni del CSS e di app.js. Provare nella PWA installata su iPhone, prima e dopo l'apertura della tastiera e la rotazione dello schermo. Scorrere fino in fondo a Giocatori, entrare in Partite, aprire una partita, tornare allo storico e ripetere da Classifica. Le quattro voci devono rimanere raggiungibili. Con due sole gare resta sfondo libero sopra la barra. Sotto deve vedersi solo lo sfondo della barra fino al bordo. Se necessario ripubblicare le risorse della versione 25. Nei rami successivi conservare sia la correzione sia il numero di versione più recente delle risorse.

## Aggiorna app dal menu Account

La versione 25.2 comprende anche la correzione 25.1. La prima apertura di una versione che contiene il pulsante richiede il ricaricamento dell'app già installata. Per i rilasci successivi usare **Account → Aggiorna app**. Accertarsi che i due ingressi puntino alla stessa versione di app.js e del CSS. Incrementare i parametri di versione anche negli import dei singoli moduli modificati. La versione visualizzata accanto al comando proviene dal parametro v di app.js.

Eseguire `SOLO_AGGIORNAMENTO=1 node tools/check-gruppi-ui.mjs` e la variante con `WEBKIT=1`. I test simulano un primo tentativo senza connessione e poi un nuovo documento con un numero di versione diverso. Verificare che il numero cambi, che si torni allo stesso gruppo e alla stessa sezione, senza scritture, senza persistenza del parametro di aggiornamento e senza pulire le memorie del browser. Su iPhone ripetere dall'icona della Home con la propria sessione attiva.

Pubblicazione solo su Pages. Confrontare entrambi gli HTML e le risorse versionate con il commit di merge, anche usando un parametro di aggiornamento temporaneo. Per il ripristino ripubblicare i file statici della versione precedente. Nessuna migrazione o reinstallazione del database.

## Inviti personali dal telefono · versione 26

**Supabase aggiornato per la PR 25.** La migrazione `inviti_personali_giocatori_v26` è installata. Verificati i permessi, la protezione RLS e il confronto con le impronte dei gruppi prima del rilascio, senza modifiche ai dati esistenti. La funzione Edge `attiva-invito` ha risposto 204 a OPTIONS, 400 alla richiesta incompleta e 403 all’invito inesistente. Nessuna creazione di account reale durante le prove. Restano da confermare l’attivazione del primo destinatario e l’apertura sul dispositivo fisico.

Per replicare il rilascio in un altro ambiente partire dalla versione 25.2. Non ripetere la migrazione sul progetto già aggiornato. Nessuna reiscrizione degli utenti esistenti.

1. Con Node 24, PGlite e Playwright disponibili eseguire `node --test --test-isolation=none *.test.mjs`, `node tools/check-gruppi.mjs`, `node tools/check-gruppi-ui.mjs` e `WEBKIT=1 node tools/check-gruppi-ui.mjs`. Con `SOLO_INVITI=1` il browser esegue soltanto le nuove schermate. Controllare anche `deno check supabase/functions/attiva-invito/index.ts`. I test simulano Auth e il server HTTP. Il test DB installa, annulla, reinstalla e usa le funzioni vere su dati fittizi.
2. Per il rilascio autorizzato verificare progetto, schema gruppi, assenza di oggetti omonimi e disponibilità del recupero. Annotare in privato conteggi, revisioni e impronte di gruppi e collegamenti. Applicare una sola volta [inviti.sql](../inviti.sql). Il modulo aggiunge una tabella privata con RLS e due RPC. Nessun aggiornamento di gruppi, credenziali, partite o trigger su Auth. Verificare che anon non possa eseguire nessuna delle due funzioni, authenticated solo inviti_master, service_role possa chiamare riscatta_invito e che il confronto con lo stato precedente confermi dati invariati.
3. Distribuire [attiva-invito](../supabase/functions/attiva-invito/index.ts) come funzione Edge. Solo per questo endpoint impostare `verify_jwt=false` come in [config.toml](../supabase/config.toml). L'invitato non ha ancora una sessione. Prima della chiamata amministrativa il server autentica il segreto monouso. Le chiavi restano nel runtime di Supabase. Non abilitare la registrazione pubblica. Provare OPTIONS, richiesta incompleta e invito inesistente. Non usare dati veri per i test.
4. Dopo le verifiche unire il ramo e verificare su Pages le due pagine di ingresso e i moduli aggiornati. Su due dispositivi di prova autorizzati controllare copia, condivisione, apertura in Safari, scelta del nome, accesso alla sola scheda prevista e configurazione del profilo. Tenere separata questa verifica dai browser simulati.
5. Se l'account è stato creato ma la risposta si è persa, riprovare con il medesimo link e le stesse credenziali. Se risulta già usato, provare il login normale. Non eliminare account o forzare collegamenti in caso di incertezza. Se il collegamento è sospeso e il link è irrecuperabile, richiedere verifica amministrativa della singola operazione.
6. Per tornare alla v25 ripubblicare il client precedente e disabilitare la funzione Edge. Con tabella vuota usare [ritorno-inviti.sql](../tools/ritorno-inviti.sql). Lo script si ferma se trova inviti. Conservare il modulo e correggere in avanti se ci sono attivazioni pendenti. Gli account completati usano il normale login della v25.

## Procedura di copia separata

Per avvio manuale, segreti della repository, scadenze e prova di ripristino seguire [la procedura R2](COPIE.md). Calendario escluso fino a ripristino riuscito e consenso esplicito.

### Controllo isolato del dopopartita

Con i dati fittizi del progetto eseguire `node tools/check-gruppi.mjs` per confrontare i punti dei dieci giocatori con il referto restituito da PostgreSQL in memoria, anche dopo un secondo tentativo di assegnazione. Eseguire `SOLO_POST_PARTITA=1 node tools/check-gruppi-ui.mjs` e ripetere con `WEBKIT=1` per verificare scheda singola, conteggio dei votanti, correzione prima dell’invio, chiusura, premi in parità e riepiloghi. Il browser usa risposte simulate. Queste prove non verificano la configurazione remota né gli accessi reali.
