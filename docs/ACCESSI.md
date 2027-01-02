# Due accessi distinti e cambio password obbligatorio

La [pagina principale](https://andreanave.github.io/Undicesimo/) e [gruppo.html](https://andreanave.github.io/Undicesimo/gruppo.html) usano lo stesso progetto Supabase. Aprire il modulo di login dimostra che il client è configurato. La verifica del gruppo e la creazione degli utenti richiedono il pannello amministrativo. Il vecchio ramo di configurazione Google è superato.

## Identità

| Account | Collegamento verificato dal server | Permessi |
| --- | --- | --- |
| Master | UID in `owner_uid`, nessun giocatore | Organizza, gestisce la rosa e il referto. Nessuna presenza o preferenza personale |
| Giocatore dell’organizzatore | Altro UID in `members`, scheda esistente `p0` | Gioca, conferma la presenza, personalizza la propria figurina e consulta il referto |
| Altri giocatori | Un UID per scheda | Stessi diritti del giocatore dell’organizzatore |

La funzione di registrazione rifiuta schede occupate, un secondo master e il riutilizzo dello stesso account. La lettura restituisce sempre `me = null` per il master. Il nome utente non assegna privilegi.

## Gruppo già configurato

1. In Supabase apri **Authentication → Sign In / Providers → Email**. Controlla **Minimum password length** e imposta **6** se necessario. Salva. Se il progetto impone altre regole, come lettere maiuscole obbligatorie, potrebbero essere respinte password accettate dal modulo. Mantieni chiuse le iscrizioni. Non ripetere l’installazione SQL o gli inviti.
2. L’app mostra i requisiti all’ingresso e li controlla mentre scegli la password personale. Servono almeno 6 caratteri, una cifra, una maiuscola e un simbolo. Per il master è consigliata una password unica e più lunga. Chi ha già attivato il profilo può mantenere la password o aprire **Account → Accesso e applicazione → Cambia password**, inserire quella attuale e confermare la nuova.
3. Sul secondo dispositivo apri la pagina principale e usa le stesse credenziali personali. Ogni browser mantiene la propria sessione. **Esci** termina la sessione corrente. I dati salvati nel gruppo restano su Supabase. La demo precedente non viene caricata sul server.

## Invitare un giocatore a gruppo attivo

### Dalla versione 26 con il modulo inviti installato

1. Come master apri **Account → Invita giocatori**. Controlla il gruppo e seleziona una scheda da invitare. I presenti vengono prima. Se il giocatore è già collegato in un altro tuo gruppo, usa **Gruppi → Assegna a un altro gruppo** dal gruppo di origine.
2. Tocca **Crea link privato**. Scegli **Condividi in privato** e la chat WhatsApp del destinatario, oppure **Copia messaggio**. Verifica il destinatario prima di inviare. Chi possiede il link può attivare quella scheda. Evita la chat del gruppo.
3. Il link dura sette giorni ed è utilizzabile una volta. Dopo aver chiuso il messaggio puoi sostituirlo o revocarlo dalla stessa scheda. Sostituirlo invalida subito quello vecchio. Se un invito finisce alla persona sbagliata, revocalo immediatamente. Se risulta già usato, chiedi assistenza per quella scheda.
4. Il giocatore apre il link, sceglie nome utente e password e prosegue con maglia, ruolo e avatar. Se il nome è occupato può sceglierne un altro. Non serve la password provvisoria. Per ritrovare la squadra su altri dispositivi usa la pagina principale e le credenziali personali. Installa la PWA dalla pagina principale.
5. Riapri la lista per controllare i collegamenti. Un link creato non dimostra l'invio né la lettura del messaggio. Se i tentativi sono esauriti, emetti un nuovo invito. Evita di procedere contemporaneamente con la procedura manuale sulla stessa scheda.

### Recuperare un accesso

#### Password dimenticata · versione 30

La procedura richiede la versione 30 del server e dell’app. Se la persona riesce ad accedere e cerca solo la votazione, inviale il link della gara. Se ha ancora aperto un altro account, può usare un pannello privato e le credenziali attuali.

1. Verifica l’identità del destinatario su un canale conosciuto. Apri **Account → Invita giocatori e gestisci accessi → Gestisci accessi**. Controlla gruppo, nome in rosa e maglia.
2. Scegli **Recupera password**, conferma la tua password di master nell’app e tocca **Crea link privato**. Solo i giocatori attivi di un singolo gruppo, senza protezioni, sono idonei.
3. Il messaggio contiene nome utente, link e scadenza. Condividilo solo con la persona interessata. Chi riceve il messaggio può cambiare la password. In caso di errore usa subito **Revoca link di recupero**. La revoca vale per un link ancora inutilizzato.
4. Entro 6 ore il giocatore apre il link, tocca **Esci e continua** se richiesto, inserisce il nome utente indicato e sceglie e conferma la password. Dopo **Salva nuova password** il sito torna al login. Il giocatore controlla il nome, digita la nuova password e tocca **Accedi** per ritrovare la propria figurina. Se è in campo e la votazione è aperta, può inviare la scheda ancora mancante.
5. Il link è monouso. Generarne un altro invalida quello precedente. Anche un nome utente errato al momento del riscatto può consumarlo. Se manca la conferma, prova prima il normale accesso con la nuova password e chiedi un altro link se necessario. Non inviare password in chat.

#### Sostituire l’account · procedura disponibile dalla versione 29

In v30 le azioni seguenti sono raccolte sotto **Sostituisci o scollega account**. Usale solo se intendi effettivamente revocare il vecchio collegamento.

1. Verifica in privato l’identità della persona e il gruppo. Come master apri **Account → Invita giocatori e gestisci accessi**. Su una scheda libera usa **Crea link privato** o **Sostituisci link**.
2. Se la persona ha già un account collegato, espandi **Gestisci accessi**, scegli il nome nella rosa e tocca **Rigenera invito**. Se è presente il lucchetto, serve una verifica separata. Il master in campo, gli account di altri gruppi e gli account sospesi sono protetti.
3. Controlla di nuovo nome e gruppo, spunta la conferma e tocca **Scollega e crea invito**. L’opzione **Scollega soltanto** interrompe il collegamento senza creare un link. In entrambi i casi il vecchio account perde l’accesso al gruppo e i relativi avvisi. La sessione Auth può restare aperta. Al successivo controllo il server rifiuta l’accesso al gruppo.
4. Invia il messaggio in privato. Se il telefono mostra la sessione precedente, il giocatore tocca **Esci e continua**. Sceglie un nuovo nome utente e una password. Il vecchio nome rimane occupato. La figurina, i punti e lo storico restano associati alla scheda. Sul nuovo account vanno riattivati gli eventuali avvisi.
5. Se la risposta si interrompe, riapri la lista prima di riprovare. Su una scheda libera con invito in corso puoi creare un link sostitutivo. Il link originale non si può rileggere. In caso di scollegamento per errore revoca subito il link e verifica il destinatario prima di procedere.

### Procedura manuale precedente

1. Apri **Undicesimo-Inviti-giocatori.html** in un browser sul computer del master. Puoi generarlo dalla radice con Node 24 e `node tools/inviti.mjs --giocatori` impostando solo la variabile privata `PREFIX`. Viene creato un file nella cartella superiore. Conservalo in privato. Questa variante esclude i comandi di prima installazione e l’opzione master.
2. In **Verifica schede** copia la [query in sola lettura](../tools/schede-inviti.sql) e avviala in Supabase → SQL Editor → New query. Usa soltanto schede libere e verifica che ID e nome corrispondano alla rosa sul server. Controlla in Authentication → Users che il nome tecnico sia disponibile. La verifica della scheda riguarda i collegamenti, quindi un utente creato e ancora da collegare può già esistere.
3. Segui i [passaggi per ogni persona](#per-ogni-persona). Dopo il collegamento ripeti la verifica e cerca **Già collegata** sulla scheda scelta. Evita di rigenerare un link per un account esistente. Una nuova chiave produce una password tecnica diversa.

## Nome utente personale

Funzione del ramo `feat/primo-accesso-giocatore`, da pubblicare dopo la prova della [funzione server](CONTINUITA.md#nome-utente-del-giocatore). Le versioni precedenti del sito accettano il nome assegnato dal master e permettono di modificare la figurina da Account → La mia scheda.

Dopo il primo cambio password il giocatore può tenere il nome assegnato oppure cambiarlo. Il nome di accesso non distingue maiuscole e minuscole. La schermata successiva mostra un’anteprima della maglia. Scegli un soprannome visibile al gruppo sulla figurina e sotto la maglia in campo, oppure lascia vuoto per usare il nome della rosa. Con **Salva e personalizza avatar** apri l’editor, con **Salva e termina** puoi rimandare. Presenze e rating restano collegati alla scheda originale. Nel ramo gruppi, se l’app deve aprire un collegamento a una gara, lo riprende dopo la configurazione.

Anche chi è già entrato può usare **Account → Cambia nome utente**. Per modificare il nome di accesso da Account si conferma la password attuale, come per **Cambia password**. Per modificare il soprannome o il ruolo preferito si usa **Account → Maglia, ruolo e bio**. La scelta fatta al primo accesso rimane preselezionata. Si può lasciare «Da definire». Il modulo di gestione della rosa lascia la scelta al giocatore. Per gli accessi successivi usare il nome nuovo e la password personale. Aggiornare le credenziali salvate sul dispositivo. Se la conferma si interrompe, riaprire **Account → Cambia nome utente** e controllare il valore effettivo prima di uscire. In caso di smarrimento il master può verificare il collegamento tramite UID nel pannello privato. Il master resta escluso dalla rinomina.

## Prima installazione

1. Usa un progetto Supabase dedicato. Prima di applicare SQL leggi [migrazione e recupero](CONTINUITA.md#attivazione-e-recupero-degli-accessi). La chiave pubblicabile non permette di creare utenti o installare la funzione SQL.
2. In Authentication abilita il provider Email con password. Disattiva nuove iscrizioni, accessi anonimi e social. Imposta la lunghezza minima a 6 e controlla i limiti di richiesta. Verifica le regole del progetto con utenti di prova. Per gli indirizzi tecnici non servono email di conferma o inviti via SMTP.
3. Apri il file privato degli inviti sul computer. Copia il primo blocco di verifica in **SQL Editor → New query** e premi **Run**. È la [verifica in sola lettura](../tools/verifica.sql). In caso di esito **Configurare** esegui il blocco **Prima configurazione del database** dello strumento. Installa le funzioni di [supabase.sql](../supabase.sql) e la rosa in uno spazio vuoto. Se compare **Pronto** salta l’installazione. Se compare **Controllare**, un errore o un risultato inatteso, verifica la configurazione precedente prima di scrivere. La verifica controlla la presenza delle strutture, senza certificare il contenuto delle funzioni o la validità dei singoli account.
4. Controlla in Authentication → Users quali nomi tecnici esistono già. Non sovrascrivere account o associazioni. Se mancano, prepara separatamente il master, la sua scheda giocatore e la scheda del primo amico con la procedura sotto. Verifica prima il cambio password del master e del giocatore. La modalità condivisa supporta avatar e profili, presenze e referti con il solo esito oppure con gol e assist. Il voto per colore usa le urne private. Per le gare ufficiali della versione 27 consultare la [procedura di collegamento del master alla propria scheda](CONTINUITA.md#fine-partita-automatica--versione-27). Il giocatore non eredita permessi amministrativi e i due accessi valgono una sola scheda. La riconciliazione dei gol dichiarati resta nella demo.
5. Il codice e la rosa di esempio corrente sono pubblici su Pages. Proteggere le scritture in Supabase non nasconde il codice pubblicato. Prima di caricare informazioni riservate separare i dati privati dagli asset e verificare la visibilità anche nello storico Git.

## Per ogni persona

1. Seleziona il ruolo master o la scheda del giocatore. Inserisci un nome univoco. Premi **Genera invito privato** una sola volta per account. Conserva temporaneamente l’invito in un gestore password. La pagina non salva le chiavi e genera un nuovo link a ogni esecuzione.
2. In **Authentication → Users → Add user → Create new user** incolla email e **password tecnica** dello strumento. Attiva Auto Confirm User per questo indirizzo tecnico. Non usare la password breve in dashboard. Non comunicare la password tecnica. Se hai già un utente di prova, verifica l’identità e non sovrascriverlo.
3. Esegui nel SQL Editor la riga di collegamento generata. La funzione privata `spogliatoio.enroll` richiede un account confermato. Il secondo argomento nullo riserva il ruolo master, altrimenti indica la scheda esistente. Completa il collegamento prima di consegnare l’invito.
4. Condividi individualmente il link privato di attivazione, il nome utente e la password temporanea. Usa canali separati per link e password. Chi possiede il link potrebbe indovinare la password breve. Tratta il link come una credenziale, non inviarlo nel gruppo o a servizi di anteprima.
5. Il destinatario apre il link, inserisce nome e password iniziale e sceglie una nuova password personale di almeno 6 caratteri con una cifra, una maiuscola e un simbolo, al massimo 72 byte. La ripete e preme **Salva e accedi**. Se interrompe la procedura, la sessione mostra ancora la richiesta di cambio. Il link rimane valido fino alla sostituzione della credenziale, senza scadenza automatica. Dopo il cambio si entra da [gruppo.html](https://andreanave.github.io/Undicesimo/gruppo.html) senza il frammento di attivazione. Anche la pagina principale accetta i vecchi link di attivazione. Per cambiare account usa **Esci**.
6. In caso di smarrimento o link esposto disabilita subito l’account dalla dashboard e revoca il collegamento. Verifica la persona prima di emettere un invito sostitutivo. Il dominio tecnico non riceve posta.

## Contratto tecnico

- La nuova password deve avere almeno 6 punti di codice Unicode, almeno una cifra ASCII da 0 a 9, almeno un carattere di punteggiatura o simbolo Unicode (categorie P o S, per esempio ! ? #), massimo 72 byte UTF-8. Spazi e lettere accentate non valgono come simboli. La conferma è identica, senza trasformazioni. La regola si applica al primo cambio e ai successivi. La schermata di login accetta le credenziali già esistenti e quelle provvisorie.
- Cifra e simbolo sono verificati dal client. Solo le regole del provider vincolano le chiamate dirette ad Auth. Il cambio volontario verifica l’identità della sessione e la password attuale prima di aggiornare la credenziale. Il server continua a impedire l’accesso ai dati con la password iniziale.

- `loginId` rimuove spazi esterni e converte in minuscolo. Si ammettono 3–32 caratteri, almeno una lettera ASCII, numeri e separatori interni punto, trattino e underscore. Vietati punti doppi. All’identificativo viene aggiunto `@undicesimo.invalid`. Verificare che il provider del progetto accetti il dominio riservato.
- La password provvisoria usa un prefisso privato e il doppio del numero di lettere ASCII del nome utente. Punteggiatura e cifre non contano. Il risultato è sempre intero. Il prefisso e gli abbinamenti effettivi restano fuori da Git.
- Il link contiene nel frammento `#attiva/` un valore casuale di 32 byte in esadecimale. Il client e lo strumento ricavano la password tecnica calcolando SHA-256 sui byte UTF-8 dei tre campi token, identificativo tecnico e password iniziale, separati dal carattere U+003A. Risultato in esadecimale minuscolo. Il client rimuove il frammento dopo il login. La sicurezza iniziale dipende dalla segretezza del link.
- La procedura privata registra l’impronta SHA-256 del verificatore iniziale già cifrato di Auth. A ogni chiamata la funzione SQL controlla UID e stato del collegamento. A impronta invariata consente solo la risposta `gate=password` priva di dati. Account revocati, sospesi o privi di abilitazione vedono `gate=blocked`. Il cambio passa da Supabase Auth. Verificare su Supabase che il primo login non rigeneri da solo il verificatore e che il cambio lo modifichi. La dipendenza da `auth.users` va ricontrollata agli aggiornamenti del servizio.
- Per rigenerare lo strumento esegui `node tools/inviti.mjs` dalla radice con Node 24, impostando privatamente le variabili d’ambiente MASTER, PLAYER e PREFIX. Il prefisso usa da una a undici lettere. Il file `Undicesimo-Inviti-gruppo.html` viene creato nella directory superiore senza sovrascrivere quello esistente. Controlla l’URL del sito nello script se cambi dominio. Il file contiene informazioni private. Non pubblicarlo, neppure temporaneamente.

## Gruppi e profili

Solo dopo la [migrazione](CONTINUITA.md#gruppi-e-profili) e la pubblicazione del ramo.

1. Per il gruppo iniziale usa la procedura di invito già descritta. Dopo il cambio obbligatorio della password il giocatore vede il gruppo assegnato e tre passaggi. Può confermare o cambiare il nome utente, scegliere nome sulla maglia, numero libero, ruolo ed eventuale età, quindi personalizzare l'avatar oppure rimandarlo. Può riprendere da **Account → Configura il profilo**. Cambiare il nome di accesso vale in tutti i gruppi.
2. Il master usa **Account → Gruppi → Crea gruppo** per creare una rosa vuota. Inserisce nome, campo, giorno e ora abituali. **Modifica gruppo** cambia i valori proposti per le prossime partite. Per uno spostamento occasionale usa la matita della partita.
3. Per aggiungere una persona già collegata, torna al gruppo di origine in **Account → Gruppi**. Scegli **Assegna a un altro gruppo**, giocatore e destinazione. L'account può aprire il nuovo gruppo dal suo menu. Non serve cambiare password. La nuova scheda parte dal nome in rosa e da 50 punti. Verifica prima la destinazione perché il giocatore vedrà rosa e gare.
4. Per un account completamente nuovo in un gruppo successivo crea prima la scheda in Giocatori. Lo strumento privato genera il collegamento SQL per il gruppo 1. Nella verifica delle schede sostituisci `c.id=1` con l'ID del gruppo di destinazione. Crea l'account Auth come per il primo gruppo. Al posto del comando di collegamento generato usa solo nel SQL Editor la funzione privata seguente, sostituendo i tre valori inventati. Verifica la stessa rosa prima di consegnare l'invito privato.

```sql
select spogliatoio.enroll_in(2, 'giocatore.demo', 'id-scheda-libera');
```

Per cambiare rosa tocca **Account → Gruppi → Apri** sul nome desiderato. Ogni gruppo conserva la propria scheda. Se il collegamento punta a un gruppo non disponibile, **Apri il mio gruppo** ritorna alla prima iscrizione.
