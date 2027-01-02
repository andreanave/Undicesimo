# Recupero autonomo con Brevo

**Progetto per una fase successiva.** La versione 38.1 mantiene il recupero del master. L’obiettivo è consentire a un giocatore di rientrare senza coinvolgere il master e senza conservare la sua email in chiaro in Undicesimo.

## Cosa vede il giocatore

1. In **Account → Accesso → Email di recupero** conferma la password attuale, inserisce un indirizzo e riceve un codice. La schermata spiega che Brevo dovrà elaborare l’indirizzo per consegnare la mail e potrà conservarlo nei registri del servizio. L’attivazione è facoltativa.
2. Inserisce il codice nella stessa sessione. A verifica conclusa vede **Recupero email attivo** con la data e i comandi **Sostituisci** e **Disattiva**. Nessun indirizzo parziale nella pagina.
3. Dalla pagina di accesso tocca **Password dimenticata?**, inserisce nome utente ed email per intero. Riceve sempre la stessa risposta «Se i dati corrispondono, riceverai un codice. Se non hai configurato il recupero, chiedi un link al master».
4. Digita il codice e sceglie una nuova password. Dopo il salvataggio torna al login con il nome utente già compilato. Il master resta disponibile in caso di email persa o mai verificata.

## Flusso tecnico proposto

- Una funzione server dedicata riceve i dati con POST su HTTPS. Non inserire l’indirizzo in URL, analytics, messaggi di errore, log, Auth, rubrica Brevo, cache, storage del browser, code o database. Usare campi senza salvataggio automatico, risposta no-store, log senza corpo né destinatario e cancellazione dei campi al termine. Verificare anche la configurazione dei log del gateway. Il browser e il provider di posta possono conservare dati indipendentemente dall’app.
- Per attivare, sostituire o disattivare richiedere una sessione autenticata e una nuova verifica della password attuale. Usare l’identità della sessione lato server. Applicare le esclusioni del recupero esistente ad account privilegiati, condivisi, sospesi e collegamenti ambigui.
- Normalizzare in modo identico durante verifica e recupero. Eliminare spazi ai bordi e normalizzare il dominio in minuscolo. Preservare la parte locale, compresi punti e suffissi +. Accettare un solo indirizzo valido, senza nomi visualizzati o caratteri di controllo.
- Conservare in schema privato solo un identificativo account, la versione delle credenziali, una versione chiave, la data di verifica e HMAC-SHA-256 su scopo, UID e indirizzo normalizzato, codificati senza ambiguità. Usare una chiave dedicata nei segreti server. L’impronta è un dato pseudonimo. Confrontarla in tempo costante. Nessuna ricerca globale per indirizzo. Per la rotazione accettare temporaneamente la versione precedente e aggiornare dopo nuova verifica.
- Per la verifica inviare un codice casuale di otto cifre con validità di dieci minuti, vincolato a scopo e account. Conservare solo un’impronta protetta del codice con chiave separata, un identificativo casuale della richiesta, scadenza, tentativi e impronta candidata. Il codice di attivazione non può cambiare password. Lasciare la vecchia impronta attiva fino alla conferma della sostituzione.
- Per il recupero cercare l’account tramite username. Solo se idoneo e se l’impronta coincide, inviare il codice all’indirizzo appena ricevuto. Usare [email transazionali Brevo](https://developers.brevo.com/docs/send-a-transactional-email) con mittente verificato, tracciamento disattivato, senza collegamenti contenenti segreti. Nessuna chiave nel client. Evitare code persistenti con indirizzi. Uniformare tempi e risposte per richieste valide e sconosciute.
- Limitare frequenza per account e origine, con intervallo di un minuto, massimo cinque tentativi per codice e scadenza dei contatori. Usare transazioni con blocco per consumo singolo, verificare ancora l’abilitazione e la versione delle credenziali al momento dell’uso. Invalidare le altre richieste dopo il cambio, compresi eventuali link master. Se Auth fallisce richiedere un nuovo codice. Revocare le sessioni aggiornabili, tenendo conto della durata dei token già emessi.
- Disattivazione, trasferimento dell’account o revoca eliminano impronte e codici pendenti. Eliminare periodicamente le verifiche scadute. Prevedere un interruttore server per sospendere l’invio senza interrompere il recupero manuale.

## Prima dell’attivazione

Verificare il mittente e il dominio, i tempi di conservazione dei registri Brevo, le opzioni per escludere il contenuto delle email dai log, l’informativa e il limite gratuito. Interrompere gli invii a quota esaurita. Configurare i segreti direttamente nel servizio. Collaudare con indirizzi di prova autorizzati e invii simulati, includendo email diversa, codice riusato o scaduto, due richieste concorrenti, account disabilitato, cambio email, superamento quota e indisponibilità del provider. Verificare che registri e backup di Undicesimo non contengano indirizzi o codici in chiaro.
