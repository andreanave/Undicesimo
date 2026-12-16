# Due accessi distinti e cambio password obbligatorio

La demo pubblica resta locale finché `supabaseConfig` è nullo. Il codice per la modalità condivisa richiede configurazione privata. I dati della demo non vengono caricati automaticamente. Il flusso sostituisce il prototipo Google e la richiesta di iscrizione della PR #2. Non unire il vecchio ramo di configurazione.

## Identità

| Account | Collegamento verificato dal server | Permessi |
| --- | --- | --- |
| Master | UID in `owner_uid`, nessun giocatore | Organizza, gestisce la rosa e il referto. Nessuna presenza o preferenza personale |
| Giocatore dell’organizzatore | Altro UID in `members`, scheda esistente `p0` | Gioca, conferma la presenza, personalizza la propria figurina e vota da convocato |
| Altri giocatori | Un UID per scheda | Stessi diritti del giocatore dell’organizzatore |

La funzione di registrazione rifiuta schede occupate, un secondo master e il riutilizzo dello stesso account. La lettura restituisce sempre `me = null` per il master. Il nome utente non assegna privilegi.

## Preparare la prova

1. Usa un progetto Supabase dedicato. Prima di applicare SQL leggi [migrazione e recupero](CONTINUITA.md#attivazione-e-recupero-degli-accessi). La chiave pubblicabile non permette di creare utenti o installare la funzione SQL.
2. In Authentication abilita il provider Email con password. Disattiva nuove iscrizioni, accessi anonimi e social. Imposta almeno 14 caratteri per le nuove password e controlla i limiti di richiesta. Verifica le regole del progetto con utenti di prova. Per gli indirizzi tecnici non servono email di conferma o inviti via SMTP.
3. Apri lo strumento privato degli inviti sul computer. Espandi **Prima configurazione del database**. Copia il blocco SQL in SQL Editor ed eseguilo una sola volta. Installa la stessa versione di [supabase.sql](../supabase.sql) e aggiunge la rosa iniziale solo a un gruppo completamente vuoto. Controlla che il master sia disponibile e che la scheda iniziale corrisponda al giocatore atteso. Fermati se trovi un gruppo già configurato.
4. Prepara prima i due account dell’organizzatore seguendo la procedura sotto. Verifica su una copia di prova il provider password e il dominio tecnico. Per la versione con accessi imposta in `config.js` solo i campi `url` e `key` del progetto, usando la chiave pubblicabile. Verifica entrambi i ruoli prima di distribuire i link. La modalità condivisa supporta avatar e profili, presenze e voto MVP storico. Il voto per colore, il referto con riconciliazione e i cambi rapidi sono ancora locali.
5. Il codice e la rosa di esempio corrente sono pubblici su Pages. Proteggere le scritture in Supabase non nasconde il codice pubblicato. Prima di caricare informazioni riservate separare i dati privati dagli asset e verificare la visibilità anche nello storico Git.

## Per ogni persona

1. Seleziona il ruolo master o la scheda del giocatore. Inserisci un nome univoco. Premi **Genera invito privato** una sola volta per account. Conserva temporaneamente l’invito in un gestore password. La pagina non salva le chiavi e genera un nuovo link a ogni esecuzione.
2. In **Authentication → Users → Add user → Create new user** incolla email e **password tecnica** dello strumento. Attiva Auto Confirm User per questo indirizzo tecnico. Non usare la password breve in dashboard. Non comunicare la password tecnica. Se hai già un utente di prova, verifica l’identità e non sovrascriverlo.
3. Esegui nel SQL Editor la riga di collegamento generata. La funzione privata `spogliatoio.enroll` richiede un account confermato. Il secondo argomento nullo riserva il ruolo master, altrimenti indica la scheda esistente. Completa il collegamento prima di consegnare l’invito.
4. Condividi individualmente il link privato di attivazione, il nome utente e la password temporanea. Usa canali separati per link e password. Chi possiede il link potrebbe indovinare la password breve. Tratta il link come una credenziale, non inviarlo nel gruppo o a servizi di anteprima.
5. Il destinatario apre il link, inserisce nome e password iniziale e sceglie una nuova password personale di almeno 14 caratteri, al massimo 72 byte. La ripete e preme **Salva e accedi**. Se interrompe la procedura, la sessione mostra ancora la richiesta di cambio. Il link rimane valido fino alla sostituzione della credenziale, senza scadenza automatica. Dopo il cambio si entra dalla pagina normale. Per cambiare account usa **Esci**.
6. In caso di smarrimento o link esposto disabilita subito l’account dalla dashboard e revoca il collegamento. Verifica la persona prima di emettere un invito sostitutivo. Il dominio tecnico non riceve posta.

## Contratto tecnico

- `loginId` rimuove spazi esterni e converte in minuscolo. Si ammettono 3–32 caratteri, almeno una lettera ASCII, numeri e separatori interni punto, trattino e underscore. Vietati punti doppi. All’identificativo viene aggiunto `@undicesimo.invalid`. Verificare che il provider del progetto accetti il dominio riservato.
- La password provvisoria usa un prefisso privato e il doppio del numero di lettere ASCII del nome utente. Punteggiatura e cifre non contano. Il risultato è sempre intero. Il prefisso e gli abbinamenti effettivi restano fuori da Git.
- Il link contiene nel frammento `#attiva/` un valore casuale di 32 byte in esadecimale. Il client e lo strumento ricavano la password tecnica calcolando SHA-256 sui byte UTF-8 dei tre campi token, identificativo tecnico e password iniziale, separati dal carattere U+003A. Risultato in esadecimale minuscolo. Il client rimuove il frammento dopo il login. La sicurezza iniziale dipende dalla segretezza del link.
- La procedura privata registra l’impronta SHA-256 del verificatore iniziale già cifrato di Auth. A ogni chiamata la funzione SQL controlla UID e stato del collegamento. A impronta invariata consente solo la risposta `gate=password` priva di dati. Account revocati, sospesi o privi di abilitazione vedono `gate=blocked`. Il cambio passa da Supabase Auth. Verificare su Supabase che il primo login non rigeneri da solo il verificatore e che il cambio lo modifichi. La dipendenza da `auth.users` va ricontrollata agli aggiornamenti del servizio.
- Per rigenerare lo strumento esegui `node tools/inviti.mjs` dalla radice con Node 24, impostando privatamente le variabili d’ambiente MASTER, PLAYER e PREFIX. Il prefisso usa da una a undici lettere. Il file HTML viene creato nella directory superiore senza sovrascrivere quello esistente. Controlla l’URL del sito nello script se cambi dominio. Il file contiene informazioni private. Non pubblicarlo, neppure temporaneamente.
