# Undicesimo - L’assistente delle tue partite

Web app statica in italiano per un gruppo di calcetto. Nessuna compilazione richiesta. La rosa iniziale e le squadre sono pubbliche. Le modifiche successive restano nel browser di chi le inserisce.

## Come orientarsi

| Se vuoi | Leggi |
| --- | --- |
| Capire per chi è nata l’app e dove può evolvere | [Visione del prodotto](docs/VISIONE.md) |
| Riprendere il lavoro da un’altra chat, fare verifiche o migrare | [Guida di continuità](docs/CONTINUITA.md) |
| Confrontare altri sistemi e capire il grafico | [Valutazioni e fonti](docs/VALUTAZIONI.md) |
| Riprodurre calcoli, struttura dati e permessi | [Specifiche](docs/SPECIFICHE.md) |
| Ricostruire decisioni, limiti e cambiamenti | [Registro](CHANGELOG.md) |
| Contribuire in un nuovo ramo | [Istruzioni di progetto](AGENTS.md) e [modello della PR](.github/pull_request_template.md) |

Il codice funziona in modalità demo finché `supabaseConfig` vale `null`. La presenza dei file SQL non implica che il database sia attivo.

## Prima partita e rosa

La pagina si apre sulle squadre ufficiali del 16 dicembre 2026 alle 20:00. Tocca il campo per aprire Google Maps. Il pulsante Condividi prepara il messaggio con le due formazioni e il link del campo. L’invio è manuale.

I dieci convocati sono presenti, gli altri nove restano in attesa. Il comando Scegli profilo seleziona chi stai impersonando sul dispositivo. Non autentica la persona. Per registrare il risultato del gruppo usa un unico dispositivo fino all’attivazione della modalità condivisa. Se qualcuno dà forfait, apri **Squadre → Sostituisci giocatore** prima di confermare il risultato. Scegli chi esce e chi entra. Il sostituto prende colore e turno in porta di chi esce. L’app aggiorna entrambe le presenze. Se avevi iniziato una bozza del referto, ritorna alla formazione originale per recuperarla.

La versione precedente con i giocatori inventati rimane separata in memoria. Nessuna partita di prova è attribuita alla nuova rosa. Da Profilo puoi ripristinare la formazione iniziale. Questa operazione elimina le nuove modifiche locali dopo conferma.

## Prova il dopo partita sul telefono

1. Scegli un profilo convocato. La base di tutti è 50. Da Squadre apri **Turni · 6 min** per la rotazione in porta. L’ordine è suggerito, il timer va impostato a parte.
2. In **Referto** registra i gol con + e − oppure [importa gli appunti dettati a Siri](docs/APPUNTI.md). Gli assist sono facoltativi. Solo i conteggi validi si salvano in bozza nello stesso browser per quella formazione.
3. Controlla il risultato e apri il voto. **Vota e segna gol** propone il numero del referto e sette domande. Per ognuna puoi scegliere un Bianco e un Nero. Puoi saltare qualsiasi preferenza lasciando **Passo**. Sono esclusi gli autovoti. Per simulare altri partecipanti cambia il profilo sullo stesso telefono. Il link di voto apre la scheda solo se il referto è disponibile in quel browser.
4. In **Risultato → Verifica gol e chiudi il voto**, risolvi le differenze tra dichiarazioni e referto. Chi non risponde mantiene i gol registrati. La pubblicazione blocca il voto, aggiorna il risultato e mostra i totali.
5. Le categorie e i pesi sono in prova. Ogni gol vale mezzo punto fino a 1,5. Ogni squadra ha un MVP da 1 punto e sei altre coccarde da mezzo punto ciascuna. I premi si sommano fino a 4 punti. Gli assist restano nelle statistiche. Consulta la [formula](docs/SPECIFICHE.md#calcolo-del-rating).

Le schede multiple e la verifica dei gol sono disponibili nella demo locale. Il progetto SQL storico gestisce solo l’MVP. Prima di coinvolgere il gruppo serviranno gli account con nome utente e password e la nuova gestione lato server. Le notifiche PWA restano da realizzare.

## Premi per squadra

Una scheda raccoglie i gol personali e fino a quattordici preferenze sportive. I menu separati includono solo i partecipanti del colore indicato. Conferma con **Invia scheda**. Dopo la chiusura **Risultati voto** mostra i conteggi e le coccarde dei due colori.

| Premio | Domanda |
| --- | --- |
| MVP | Chi ha fatto la differenza? |
| Difesa | Chi ha fermato più azioni pericolose? |
| Polmoni d’acciaio | Chi ha corso di più fino alla fine? |
| Gioco di squadra | Chi ha aiutato di più i compagni? |
| Parata decisiva | Chi ha fatto la parata migliore? |
| Regia | Chi ha creato più occasioni da gol? |
| Scatto | Chi ha avuto lo scatto più rapido? |

In fondo alla scheda puoi aprire **Premi da spogliatoio**. Le tre domande sono facoltative e valgono zero punti. Per ciascuna puoi indicare un Bianco e un Nero. I premi appaiono in una sezione separata della figurina.

- **In orbita** · Chi ha spedito il pallone più vicino alla Luna?
- **Premio Oscar** · Chi ha regalato la scena più teatrale?
- **Terzo tempo** · Chi ha pensato alla pizza già al primo cambio?

Per ogni voce vince chi ha più voti nella propria squadra. Se tre persone votano Alex e due Sam per l’MVP dei Bianchi, solo Alex prende il punto. L’MVP dei Neri viene deciso a parte. A parità in testa o senza voti la coccarda resta libera. Nella demo anche una sola preferenza può bastare quando è l’unica espressa.

## Album senza login

Apri **Giocatori** o visita [l’album su GitHub Pages](https://andreanave.github.io/Undicesimo/#giocatori) dopo la pubblicazione. La demo conserva le modifiche nel browser e non comunica con Supabase. Il link apre la stessa sezione su un altro telefono, senza trasferire i profili locali.

- Filtra per ruolo e ordina per nome, rating, gol, assist o titoli MVP.
- Tocca una figurina per leggere il bilancio completo e le ultime cinque partite. Tocca una partita per aprire il referto.
- I colori indicano il ruolo assegnato. Per chi è senza ruolo servono come decorazione. Il simbolo della maglia riporta il numero personale modificabile dalla scheda. Il numero grande è il rating. Scegliendo una statistica nell’ordinamento, tutte le figurine mostrano quel dato.

### Caratteristiche e profilo

Apri una figurina e tocca Attacco, Velocità, Resistenza, Porta, Difesa o Regia. Il grafico indica quante gare sono state considerate e mostra il dettaglio della voce selezionata. Le sei caratteristiche partono da 50 e si aggiornano alla chiusura del voto per squadra. [Qui trovi i criteri e i riferimenti consultati](docs/VALUTAZIONI.md).

Con **Nome e bio** puoi impostare un soprannome sulla figurina e una descrizione breve. Lascia i campi vuoti per rimuoverli. Il nome della rosa rimane visibile e continua a essere usato per riconoscere il giocatore nelle votazioni e negli appunti vocali. Il numero di maglia si gestisce da **Modifica profilo**. Nella demo le personalizzazioni restano nel browser.

Ogni gara giocata con risultato confermato vale **10 XP**. Il profilo mostra il prossimo traguardo. Si parte da Esordiente e si diventa Titolare dopo 5 gare, Veterano dopo 15, Bandiera dopo 30 e Leggenda del campo dopo 50. Gli XP misurano la partecipazione e restano separati dal rating.

### Personalizza avatar

Apri una figurina in **Giocatori** e tocca **Avatar**. L’anteprima si aggiorna mentre provi le opzioni.

- **Viso** per taglio, colore dei capelli, carnagione e barba.
- **Accessori** per provare quattro look o scegliere copricapo, occhiali, espressione e fascia da capitano. Puoi portare insieme bandana e fascia.
- **Segni** per combinare lentiggini, neo, cerotto, fulmine, orecchino e strisce. Tocca di nuovo un segno per toglierlo.

**Sorprendimi** genera un look mantenendo carnagione e segni. **Ripristina** torna all’ultimo avatar salvato. **Salva avatar** aggiorna tutti i ritratti del profilo nel browser. Chiudendo prima di salvare si annullano le modifiche. Nella scheda trovi anche le coccarde vinte per categoria.

## Prova locale

Esegui `python3 -m http.server 3000` nella radice del progetto e visita http://localhost:3000. I moduli di index.html richiedono un server. Il menu in alto a destra cambia il profilo attivo, azzera i dati o ripristina la rosa iniziale. In demo ogni profilo ha comandi da organizzatore. I dati restano nel browser, anche se il sito è su Pages. Cambiando browser o cancellando i dati del sito puoi perderli. I dati della demo non migrano in Supabase.

## Pubblicazione su GitHub Pages

1. Verifica che il ramo main contenga index.html nella radice dopo il merge della prima pull request.
2. In Settings → Pages scegli Deploy from a branch, main, / (root) e salva.
3. Visita https://andreanave.github.io/Undicesimo/ dopo il deploy. Per raccogliere risposte su telefoni diversi completa la configurazione sotto. Il sito statico e il codice sono pubblici. Non caricare dati reali, password o chiavi di servizio su GitHub.

## Attivazione del gruppo condiviso

La modalità condivisa è sospesa. Per provare l’album non servono le operazioni seguenti. La [PR #2](https://github.com/andreanave/Undicesimo/pull/2) contiene il percorso separato per gli account con password. Le istruzioni storiche di questo ramo riguardano il prototipo iniziale.

1. Crea un progetto Free dedicato su https://supabase.com/dashboard. Scegli una regione europea e conserva la password del database in un gestore password. Non serve inserirla nell’app.
2. In SQL Editor crea una query, incolla l’intero contenuto di supabase.sql ed esegui Run. Lo script crea tabelle private e una funzione pubblica per utenti autenticati. Il comando finale per nominare l’organizzatore è commentato, si usa al punto 6.
3. In Authentication → URL Configuration imposta Site URL e Redirect URLs sull’indirizzo esatto del sito, inclusa la barra finale, ad esempio https://andreanave.github.io/Undicesimo/. Per i test locali aggiungi anche http://localhost:3000/.
4. In Authentication → Providers → Google copia l’URL di callback. Nella Google Cloud Console crea un progetto, configura Google Auth Platform (nome, email di supporto e pubblico esterno) e crea un client OAuth di tipo Applicazione web. Inserisci l’origine del sito, per esempio https://andreanave.github.io, e tra gli URI di reindirizzamento autorizzati incolla la callback di Supabase. Se l’app Google è in test aggiungi gli indirizzi degli amici come utenti di prova. Copia Client ID e Client Secret esclusivamente nella configurazione Google di Supabase, abilita il provider e salva. Guida ufficiale https://supabase.com/docs/guides/auth/social-login/auth-google
5. Nella finestra Connect del progetto Supabase copia il Project URL e la chiave pubblicabile. In config.js sostituisci null con un oggetto come quello nel commento e aggiorna il sito tramite GitHub. La chiave pubblicabile può essere visibile nel browser. Mai inserire una secret key, service_role o il segreto Google nel codice.
6. Accedi con Google sul sito. In Supabase → Authentication → Users copia il tuo UID. In SQL Editor esegui separatamente il comando seguente, sostituendo il valore tra apici.

```sql
update spogliatoio.club set owner_uid='INSERISCI-UID' where id=1;
```

Ricarica il sito. Questa assegnazione manuale impedisce che un visitatore si nomini amministratore.
7. Crea le schede in Giocatori. Dal menu Account collega anche il tuo account alla tua scheda. Organizza una partita e usa Condividi per inviare il link. Se il browser interno di WhatsApp impedisce il login Google, apri il link in Safari o Chrome.
8. Gli amici accedono con Google e richiedono l’ingresso. Controlla con loro il codice UID attraverso un canale fidato, poi in Account associa ogni richiesta alla scheda corretta. Il nome dichiarato non prova l’identità. Per revocare l’accesso seleziona Nessun accesso. I dati già consultati non si possono ritirare.
9. Prima di fare uso reale prova con due account e dati fittizi. Verifica approvazione, sincronizzazione delle presenze, voto e revoca. L’app aggiorna i dati ogni 15 secondi mentre è visibile e al ritorno in primo piano. Limiti e disponibilità del piano gratuito dipendono dai fornitori. Il client carica lo storico completo, adatto a piccoli gruppi.

## Come gestire una partita

- Modifica campo, data e capienza con la matita. I presenti possono rispondere fino alla registrazione. L’organizzatore può aggiornare anche chi risponde a voce toccandone il nome. Se ci sono troppi presenti occorre concordare le riserve. La capienza è un massimo per la generazione.
- Genera con 4–16 presenti pari. La prima proposta minimizza un costo che somma distacco dei rating, squilibrio dei ruoli e frequenza delle coppie nelle ultime otto partite, con penalità maggiore per le coppie vincenti. Rigenera scorre fino a dieci varianti vicine alla migliore. Può esserci un’unica soluzione. Le posizioni sul campo sono indicative.
- Il punteggio è la somma dei gol. Per le nuove gare locali si può correggere una dichiarazione discordante prima della chiusura. Condividi prepara il link senza inviare messaggi o leggere WhatsApp.
- Il risultato vale +1 per ciascun vincitore, −1 per ciascun giocatore sconfitto e zero per tutti in caso di pareggio. La demo non garantisce anonimato o verifica dell’identità.
- Da Partite crea la prossima gara. Il voto di una gara precedente resta raggiungibile dallo storico. Il rating usa le ultime otto gare del giocatore con peso decrescente. La formula completa è consultabile in Classifica. Altezza e peso sono facoltativi, visibili al gruppo e non usati nella valutazione. Chiedi il consenso prima di inserirli.

## Verifiche

`node --test engine.test.mjs` controlla la composizione e il punteggio. Il font DM Sans è distribuito con la licenza OFL inclusa. In modalità condivisa il browser scarica supabase-js da esm.sh.
