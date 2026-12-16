# Accessi privati senza email personale per i giocatori

**Piano per la prossima fase.** La demo pubblica usa il browser e permette di cambiare profilo. Nessuna credenziale è richiesta o creata adesso. Seguire questa guida solo dopo l’attivazione della versione con password e delle regole server. I nomi qui sotto sono inventati.

## Un solo account per chi organizza e gioca

1. Il master sceglie un solo identificativo. Può usare una sua email verificata oppure un nome utente come gli altri. I due identificativi creano normalmente due utenti diversi in Supabase. Se ha già un account verificare quello prima di crearne un altro.
2. Una volta caricata la rosa condivisa, verificare che la sua scheda esistente abbia ID `p0`. L’ID è stabile anche se cambiano nome, maglia o soprannome. Conservare tutti gli ID durante l’importazione e partire senza volti di prova.
3. Controllare l’UID dell’account in **Supabase → Authentication → Users**. Assegnare a quell’UID il campo `owner_uid` del gruppo e collegare lo stesso UID alla scheda `p0` in `members`. Verificare che nessun altro account occupi quella scheda. Se il gruppo ha già un proprietario diverso interrompere la procedura e verificare la configurazione.
4. Controllare che la lettura restituisca sia `admin = true` sia `me = p0`. L’organizzatore deve poter creare una partita, figurare una sola volta nella formazione, dare la propria presenza e votare una volta se convocato. Restano vietati gli autovoti. Il ruolo non dà bonus.

## Come il master registrerà un amico

Il giocatore userà solo un nome utente e una password. Supabase Auth richiede un identificativo in formato email per questo flusso. Il client tradurrà il nome in un indirizzo tecnico sul dominio riservato `.invalid`, senza inviare messaggi.

1. Trova la scheda nella rosa. Scegli un nome univoco in minuscolo, ad esempio `luca.rossi`. Per gli omonimi aggiungi un numero al nome utente. Il nome sulla figurina può rimanere diverso.
2. In **Authentication → Users → Add user → Create new user** usa `luca.rossi@undicesimo.invalid` e una password temporanea casuale e unica. Puoi generarla con il gestore password del telefono, ad esempio con 16 caratteri. Usa **Auto Confirm User** per l’indirizzo tecnico. Gli inviti e i link di recupero non sono recapitabili su questo dominio.
3. Invia in privato a quella persona il link, il nome breve e la sua password temporanea. Evita numeri progressivi nelle password. Tieni soltanto l’elenco degli abbinamenti tra nomi utente e schede. Nessuna password nel gruppo, nei file del progetto o nelle tabelle delle partite.
4. L’amico entra, cambia la password iniziale e richiede il collegamento. Il master verifica che il codice della richiesta coincida con l’UID dell’account creato e associa la scheda corretta. Fino all’approvazione il giocatore non deve vedere i dati privati.
5. Il giocatore apre **Giocatori → la propria scheda → Crea avatar**. Una volta salvato, tutti dovranno vedere lo stesso ritratto anche su telefoni diversi.

Per una password dimenticata, verifica l’identità di persona o tramite un canale privato già noto. Avvia il recupero amministrativo da Supabase. Se occorre sostituire l’account, disabilita e scollega quello vecchio prima di ricollegare la stessa scheda al nuovo UID. Le statistiche appartengono alla scheda.

## Cosa manca prima di attivare gli accessi

- Riprendere il lavoro della [PR #2](https://github.com/andreanave/Undicesimo/pull/2) sul codice aggiornato. Il prototipo originale con Google è superato. Il validatore della PR separata ancora non accetta il punto. Aggiungere e provare nomi come `luca.rossi` con un punto interno, senza punti doppi o estremi. Provare gli alias tecnici e il cambio della password iniziale su un progetto di prova.
- Lasciare chiuse le registrazioni pubbliche. Verificare che un utente in attesa o revocato non legga i dati privati. Il client pubblico deve avere solo la chiave pubblicabile. Non esporre strumenti amministrativi o credenziali privilegiate nel browser.
- Adeguare il backend ai voti per colore, ai cambi e alla personalizzazione. Ricavare i permessi dall’UID sul server. L’operazione personale deve poter scrivere solo avatar, soprannome e bio della propria scheda. Provare con due identità diverse, compreso il master giocatore.
- Prima della condivisione spostare la rosa privata dal codice pubblico alla base dati protetta. Le informazioni già pubblicate possono restare nella cronologia Git. Evitare di importare prove o dati dal browser di un visitatore.
