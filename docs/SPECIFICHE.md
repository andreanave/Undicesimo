# Specifiche della prima versione

## 38.3 · Leggenda al primo accesso

La presentazione automatica delle Leggende vale per account, indipendentemente da gruppo, versione e dispositivo. Si consulta la preferenza booleana `legends_intro_seen` nei metadati utente di Auth. Un valore positivo nella sessione basta, altrimenti si verifica il profilo aggiornato. Al primo inserimento della carta nelle novità automatiche si registra la preferenza anche in locale. Si recupera il precedente indicatore locale per utente e gruppo. Se la verifica remota fallisce si omette la carta. L’apertura manuale delle novità non propone Leggende. Cuori e permessi rimangono separati.

## 38.2 · Duelli tra presenti

Solo i due partecipanti leggono il duello. Si usa il giocatore collegato all’account o al master in campo. Per invitare o accettare, entrambi devono avere un account collegato e presenza yes nella gara attiva. Le azioni terminano al calcio d’inizio (Europe/Rome) o se la gara entra in votazione o termina. Solo chi riceve può accettare o rifiutare, solo chi invita può ritirare. Una sola sfida per gruppo, gara e coppia senza ordine, anche dopo rifiuto o ritiro.

Per i duelli accettati si ricalcola l’esito dal referto pubblicato, incluse le rettifiche. Se manca un partecipante nelle formazioni finali la sfida è annullata. Per gol o assist si confrontano i conteggi, anche a parità. Un dato assente resta sconosciuto. Per MVP, attaccante, difensore, portiere o regista vince chi riceve il premio. Se lo ricevono entrambi è pareggio, se manca a entrambi nessuno vince. Nessun punto o credito aggiuntivo.

La Home propone 1X2 agli utenti con figurina collegata anche assenti, a squadre ufficiali e pronostico aperto, se manca il segno. Il rinvio vale sul dispositivo per account, gruppo, partita, orario e formazioni. La scheda Pronostici resta disponibile.

## 38.1 · Sfide, segnapunti e accesso

La quinta voce Sfide apre #sfide. Traguardi ordina quelli in corso per quota raggiunta e separa quelli conquistati. Duelli (#duelli) propone il rivale incontrato più spesso. Il bilancio copre tutte le gare pubblicate per i due giocatori e mostra gli otto scontri diretti più recenti, apribili. Pronostici mantiene #pronostici. Classifica ospita Rendimento e Mercato. L’anteprima Leggende usa una chiave locale per utente e gruppo indipendente dalla versione, con ripiego in memoria. Azzerando i dati del browser o cambiando dispositivo si può rivedere.

La scelta di una password richiede almeno sei punti di codice, almeno una cifra 0–9, una maiuscola Unicode e un simbolo o segno di punteggiatura Unicode. Limite di 72 byte UTF-8. Il login mantiene le credenziali esistenti. Nel segnapunti web, dopo 1800 ms senza conferma WebSocket per gol o assist, ritentare una sola volta via HTTP con identico identificatore se la revisione è ancora corrente e la sessione è attiva. Le conferme, le revoche e gli eventi più recenti impediscono di ritentare un’azione superata.

## 38.0 · Carriera e trofei

Ricalcolare sui referti conclusi fino a oggi a Roma. Per la versione 6 richiedere risultati pubblicati entro adesso e sondaggio applicato, saltato o disattivato. Per ogni persona assegnare 10 CR a presenza, 5 in più a vittoria, 15 a premio sportivo e 5 a pronostico esatto dalla classifica 1X2. Due vittorie e due pronostici esatti senza premi danno 40 CR. In caso di errore segnalare l’esclusione dei pronostici. Classifica a pari posto per uguale totale. Finiture Bosco, Glaciale, Aurora e Oro a 0, 30, 75 e 150 CR, senza spesa.

Traguardi di carriera a 5 gol o 4 assist in una gara, 3 premi difesa, 10 MVP, 10 presenze di fila con zero gol espliciti, 5 assenze consecutive dichiarate con risposta negativa fuori dalle squadre, 10 assist totali. Le lacune nei conteggi interrompono la rispettiva serie.

TOTW sui primi cinque per somma dei punti partita, inclusi i pari col quinto, da lunedì a domenica dopo fine settimana e pubblicazione dei referti ufficiali. POTM segue il vincitore mensile esistente. Record Breaker prende l’ultima gara che supera il massimo precedente di gol conosciuto. Flashback usa la miglior gara per punti esclusa la più recente, a parità la più recente fra le restanti.

Wrapped per mese solare e stagione da settembre ad agosto, con differenza di quotazione ricostruita tra fine e inizio periodo. Mostrare tutti i pari merito per vittorie insieme e sconfitte contro, escludendo i loro nomi dal PNG. Patrimonio fantasy dato da saldo più valore corrente delle carte locali.

## 37.19 · Studio avatar

L’editor di giocatori e leggende aggiunge 125 scelte mantenendo gli indici esistenti. Si contano le varianti aggiunte alle liste e una scelta per ogni nuovo segno attivabile. Totali principali di 60 tagli, 22 tinte, 25 opzioni di barba, 21 sguardi, 12 colori degli occhi, 16 sopracciglia, 8 nasi, 24 bocche, 20 accessori per la testa, 16 occhiali, 10 accessori al collo e 24 segni indipendenti. Ogni lista include l’opzione neutra dove prevista.

Le nove espressioni rapide impostano soltanto brow, eyes e mood. Non occorre memorizzare un identificativo del gruppo. Il campo mood conserva l’occhiolino storico con indice 1. Nelle anteprime dei tratti si possono omettere gli accessori che li coprono. L’anteprima principale mostra sempre la combinazione selezionata.

## 37.18 · Navigazione e sincronizzazione

Il controllo del gruppo resta ogni 15 secondi in primo piano. Un aggiornamento automatico può condividere la lettura in corso. Una scrittura avvia sempre una lettura nuova. A parità di gruppo, profilo, ruolo e revisione, il timer può riusare lo stato di attesa della gara per meno di 60 secondi se manca più di un minuto all’apertura. Mai riusare votazioni aperte, stati conclusi o errori. Al rientro si richiede lo stato aggiornato.

Le statistiche e le ultime variazioni si riutilizzano in memoria solo sullo stesso documento condiviso. La demo locale ricalcola a ogni richiesta. Il grafico usa un unico storico ordinato per giocatore e ricalcola ogni prezzo escludendo progressivamente le partite più recenti. Formule, premi e saldo restano invariati.

## 37.17 · Cuori e storie delle figurine

La Panoramica e le novità mostrano una carta dall’album del gruppo. La selezione ruota alla data di Roma quando si ridisegna la schermata, usando i giorni trascorsi dal 1 gennaio 1970 modulo la lunghezza dell’elenco degli ID ordinati. Il campo facoltativo `motif` vale `field` (predefinito) o `gazelle`.

Un cuore per gruppo, carta e giocatore collegato. La funzione `cuori_leggende(gid,carta,attivo)` verifica l’accesso e ricava l’identità dal server, compreso il master collegato. Con `attivo` nullo legge soltanto, con vero inserisce se manca, con falso rimuove se presente. Restituisce la possibilità di interagire e per ciascuna leggenda esistente il totale dei giocatori in rosa e lo stato personale. Una carta cancellata esce dal conteggio e le reazioni restano associate al vecchio ID. Nessun effetto su punti, classifiche o revisione del gruppo.

L’immagine 9:16 viene composta sul dispositivo dopo un tocco. Per i giocatori usa nome di maglia, avatar, ruolo, overall, partite, gol, assist, valore virtuale e vittorie. Le Leggende usano soprannome, avatar o iniziali, overall, velocità, attacco, abilità e ricordo. Il PNG non contiene cuori né link di accesso. Nessun invio automatico.

## 37.16 · Leggende

**Album commemorativo**. La mappa facoltativa `data.legends` è separata da `data.players`. Un identificativo autonomo per figurina, nome fino a 45 caratteri, soprannome fino a 22, due abilità fino a 32 ciascuna e un ricordo facoltativo fino a 140. Velocità e attacco sono interi da 1 a 120, con overall pari alla media arrotondata per eccesso in caso di mezzo punto. Per esempio, 110 e 105 danno 108. In assenza di avatar si usano le iniziali della prima e dell’ultima parola del nome. L’avatar usa le opzioni del normale editor, memorizzate nella sola figurina.

Il gruppo può leggere l’album. Solo il master può aggiungere, modificare e rimuovere voci con controllo di revisione. Un nome già presente nell’album non si può duplicare. Nessuna iscrizione, convocazione, statistica, quotazione fantasy o classifica è associata alla carta.

## 37.15 · Quotazioni e rosa fantasy

**Valore**. Sostituisce il prezzo della 37.13 anche nello storico. La base è 1.000.000 € × 2^((overall esatto − 50) / 6). Alla base si applicano in modo additivo i correttivi seguenti, usando esclusivamente gare concluse.

- Presenze +2% per gara, massimo 20%.
- Risultati 30% × (vittorie − sconfitte) / (presenze + 3).
- Gol e assist separatamente 10% × totale / (numero dei relativi referti + 3), massimo 20% per voce. Una statistica assente non conta come referto.
- Premi sportivi 45% × numero di riconoscimenti / (presenze + 3), massimo 45%. Gli scherzi non incidono.

Il denominatore aumentato di tre limita l’effetto delle prime gare. Arrotondare una volta al migliaio più vicino, minimo 1.000 €. Per esempio, con overall 52, quattro vittorie e due sconfitte senza altri dati il prezzo è 1.495.000 €. Due prezzi uguali condividono la posizione. Il valore della formazione è la somma delle quotazioni arrotondate, l’overall medio è la media dei rating esatti.

**Rosa fantasy**. Ogni account nel gruppo parte con 10.000.000 € virtuali. La conferma blocca acquisti duplicati, saldo negativo, oltre cinque figurine e quotazioni cambiate. Si conservano solo saldo e coppie identificativo e prezzo d’acquisto. Alla vendita si accredita il prezzo corrente. Se un giocatore non è più in rosa, si recupera il costo di acquisto. Il risultato è saldo più valore delle carte meno capitale iniziale. Le figurine non sono esclusive. La simulazione locale non influisce su convocazioni, presenze, rating, premi o pronostici.

**Pronostici**. La percentuale di esiti esatti è il rapporto tra punti e giocate arrotondato all’intero percentuale. Resta invariato l’ordinamento per punti.

## 37.14 · Bozze, mercato e pronostici

**Bozza privata**. Una per gruppo, legata alla gara attiva e disponibile solo al master. Il salvataggio prima della pubblicazione conserva i due elenchi ordinati per i turni e l’origine della divisione. Il server richiede la revisione corrente e la incrementa. Le risposte dei partecipanti restano invariate. L’app riusa la bozza solo con stessi presenti e regole compatibili, altrimenti ricalcola l’anteprima. Una lista importata richiede la revisione esplicita prima di applicare insieme presenze e squadre. Per ritirare le squadre ufficiali servono gara attiva prima dell’inizio, nessuna urna e nessun referto in chiusura. Si conserva la divisione in privato e si azzerano le due liste pubbliche rimuovendo ufficialità e origine.

**Pronostici**. Un solo segno per gruppo, gara e figurina attiva collegata, anche se la persona è master o non gioca. Segno modificabile con conferma esplicita su squadre ufficiali pari da almeno due per lato, coincidenti con le presenze. Il server confronta data, ora e liste a ogni invio e chiude all’ora di inizio in Europa/Roma. Ciascuno legge solo il proprio segno e la classifica aggregata. A referto chiuso il punteggio esatto ha precedenza su Solo esito. Vittoria dei Bianchi, pareggio e vittoria dei Neri corrispondono rispettivamente a 1, X e 2. Ogni previsione esatta vale un punto separato dal rendimento sportivo. A parità di punti si condivide la posizione. Valgono solo i pronostici con gli stessi giocatori per lato del referto, indipendentemente dall’ordine dei turni. Una rettifica ricalcola il totale. Nessuna puntata o premio in denaro.

**Mercato**. Da Classifica o Giocatori si apre la stessa vista con ordinamento, filtro per ruolo preferito e confronto fra due giocatori diversi. Quotazioni invariate dalla 37.13.

## 37.13 · Figurine e mercato

**Quotazione**. Euro fittizi, indipendenti da classifica e bilanciamento. Il valore usa l’overall esatto al quadrato moltiplicato per 400, arrotondato al migliaio più vicino con minimo 1.000, più 10.000 per ognuna delle prime 20 presenze. Esempio con overall 50 e tre presenze, 1.030.000 €. Ogni punto storico deriva dai referti conclusi fino a quella gara con la base attuale. Le date seguono l’orario della partita. La variazione confronta due valori consecutivi dello stesso giocatore. La percentuale ha per denominatore la quotazione precedente. Un referto in attesa di bonus può cambiare. L’elenco ordina per valore decrescente, i filtri per entità della variazione in euro e poi per nome. La scheda mostra fino a sei gare e il punto di partenza.

**Giocatore del mese**. Sostituisce la selezione TOTM per categoria. Per ogni mese solare già concluso in Europa/Roma si considerano i premi definitivi in evidenza, verificati contro i vincitori effettivi della squadra. Conta la data della gara. Una gara in attesa di voti o con premi o bonus ancora aperti sospende il titolo del mese. Vince chi ha più coccarde in evidenza, a parità prevalgono nell’ordine il numero di MVP in evidenza e quello di gare distinte con coccarda in evidenza. In parità assoluta o senza coccarde il titolo resta libero. L’album evidenzia un solo POTM del mese precedente dal giorno 1 al 7 inclusi. Lo storico è ricalcolato anche per i mesi precedenti dai referti disponibili. Nessuna modifica ai dati dei premi o alla valutazione sportiva.

**Campo**. Le due viste usano gli stessi giocatori, lati e ordine. Cambiano le coordinate visive per far posto alle figurine. Le divise di giornata non cambiano l’avatar salvato. Preferenza locale in `undicesimo:campo`.

## 37.12 · Dal referto ai premi

Prima della chiusura il master controlla il numero di schede e i punti del risultato. A parità tra schede inviate e account attivi non si propone un promemoria, anche quando resta un accesso da verificare. La prima revisione del referto non scrive dati. La conferma definitiva verifica ancora la revisione e le schede sul server. Rimangono invariate la soglia di cinque e la maggioranza stretta con almeno due preferenze per il premio automatico.

Con voto chiuso il master vede le cinque categorie per entrambe le squadre. La tabella riunisce i premi in `poll.awards` e, solo durante la decisione, le voci sospese della risposta riservata `dubbi`. Se la lettura fallisce il master può riprovarla senza ripetere la chiusura. La panoramica mantiene le gare con `poll.phase` uguale a `closed` per il master fino a conferma o rinuncia ai bonus. Dopo la decisione si consulta lo storico.

## 37.11 · Cinque voci in campo

Alla prima edizione immutata si aggiungono 90 tracce parlate, per un totale di 278 file. Ogni nuova voce ha 10 gol, 7 assist, 2 cambi portiere e un intervento per ciascuno degli eventi pareggio, vantaggio, rimonta, doppietta, tripletta, ultimi minuti e fine. Completano ciascuna voce due aperture e due risposte, abbinate a voci diverse in sei nuovi duetti. Per attivare la risposta vale la regola del gol seguito entro 15 secondi da un assist valido della stessa squadra.

Le chiavi nuove sono `bundle/<gruppo>/v2/<id>`. Le parti da 12 a 16 contengono 18 registrazioni ciascuna, l’ultima include tutte le coppie. Il client verifica anche la corrispondenza tra battuta e voce. La funzione di sola lettura accetta gli indici interi da 0 a 16 e sceglie la cartella v1 per le prime dodici parti e v2 per le successive. La prima edizione e il formato di scambio delle 48 frasi restano invariati.

Per ciascun tipo di evento la rotazione consuma le battute senza ripetizioni. Tra quelle disponibili preferisce una voce diversa dall’ultima e le voci non ancora sentite nel giro corrente. La risposta di un duetto conta come ultima voce. Le esultanze usano una rotazione separata. Il filtro del catalogo e la prova di ascolto non cambiano la selezione automatica durante la gara.

## 37.10 · Telecronaca pronta

La prima edizione comprende 188 file MP3. Le 28 tracce base e le 20 extra usano le chiavi preesistenti `v1/<gruppo>/<id>.mp3`. Le altre 140 (96 battute, 18 coppie apertura e risposta, 8 esultanze) usano `bundle/<gruppo>/v1/<id>`. Le registrazioni `personal/<gruppo>/<id>` hanno la precedenza e non vengono inviate al server. L’app conserva anche l’originale per ripristinarlo alla rimozione della copia personale. Le statistiche e le azioni di partita restano indipendenti dall’audio.

Il master del primo gruppo scarica i volumi mancanti all’apertura di Libreria, Stadio o Prova arbitro. Nessuna sintesi automatica in questo percorso, anche con server irraggiungibile. Dopo il controllo iniziale i file locali sono già utilizzabili. La composizione dei volumi è fissa in `pacchetti.mjs`. I primi due contengono 14 frasi ciascuno, il terzo le 20 extra, i due successivi 9 duetti ciascuno. Seguono 6 volumi da 16 battute e un volume da 8 effetti. Per ciascuno si controllano edizione, indice, numero e ordine degli ID, dimensioni e SHA-256 prima della transazione IndexedDB. Un blocco respinto o interrotto si richiede alla riapertura. Il download ricontrolla le chiavi nella transazione di scrittura ed evita di sostituire copie locali già valide.

La funzione `libreria-stadio` richiede JWT e verifica il gruppo configurato con FISH_CLUB_ID. Interroga la RPC calcetto con la sessione del richiedente e ammette solo un master senza gate dello stesso gruppo. Il client può indicare solo gruppo e indice intero da 0 a 11. La funzione usa la chiave di servizio esclusivamente per leggere il volume corrispondente dal bucket privato, senza collegamenti pubblici o cache HTTP condivise. Nessun accesso a Fish durante il download.

## 37.9 · Opale, avatar e telecronaca

La data della gara a mezzanotte UTC determina il pallone tramite il resto positivo del numero di giorni dal 1970 diviso per tre. Nell’ordine Onda, Notte e Lampo. La grafica resta uguale a fine gara. Le scelte di avatar esistenti conservano gli stessi indici. Le nuove opzioni sono aggiunte in coda e non influiscono sulle squadre o sui punti.

La scheda mostra orario e campo prima della gara, punteggio e ordine delle squadre a risultato confermato oppure il solo esito. Il pulsante con la risposta apre la conferma di modifica. La condivisione rimane separata. Il profilo mostra il rating arrotondato accanto al ritratto e quello preciso sotto i numeri.

Le 48 frasi fisse di Fish Audio hanno una copia testuale in voci-testi.mjs, verificata contro gli script del server. I testi della libreria personale sono separati. Ascolta è disponibile per gli audio caricati e i duetti completi. I tasti di prova extra usano le voci base disponibili in assenza delle extra del tipo richiesto. Il client limita l’attesa di ogni richiesta vocale a 105 secondi e di ogni accesso alla memoria a 8 secondi. Dopo l’interruzione ignora la risposta vocale tardiva. Nessun nuovo tentativo automatico a pagamento.

## 37.8 · Accesso e battute abbinate

Mostrare le novità una volta per utente, versione e archivio locale dopo voto obbligatorio ed esito personale. Riapertura manuale da Account. Nell’avviso usare il giocatore associato e l’ultimo esito pubblicato del gruppo corrente. Solo con variazione positiva dell’overall mostrare il guadagno e il collegamento alla partita. Nessun nuovo accredito o invio push. La scheda separa Numeri, Premi e Partite.

Dopo una conferma positiva del recupero, rimuovere il frammento privato dalla cronologia e mostrare il login con nome precompilato e campo password vuoto. Nessun accesso implicito. Questa regola sostituisce il comportamento di recupero della 37.5.2.

La guida è facoltativa e viene proposta una volta per utente e archivio locale, separatamente sul web mobile e dalla Home. Hanno precedenza il voto obbligatorio e i nuovi risultati. Il solo ingresso non richiede permessi. La voce in Account resta disponibile.

Le 18 coppie hanno identificatori distinti dalle registrazioni esistenti. Se viene scelta un’apertura, la risposta ha precedenza sugli assist generici solo per l’evento immediatamente successivo, entro 15 secondi dalla selezione, per un altro giocatore della stessa squadra e con lo stesso registro precedente. Un annullamento invalida l’abbinamento. Il limite riguarda la battuta, mai la registrazione dei punti.

## 37.7 · Rotazione delle voci

Una posizione per battuta o effetto, con chiave stabile per gruppo in IndexedDB. I file MP3 o WAV devono essere decodificabili, di massimo 2 MB e otto secondi. Nessun caricamento in rete. Per ciascun evento si esauriscono le clip disponibili, preferendo una voce diversa da quella precedente se possibile. Le esultanze ruotano indipendentemente e non modificano la voce precedente. Senza file nuovo si usano i suoni disponibili. Le anteprime delle sole frasi Fish restano separate. La verifica Jammable è riservata al master del gruppo abilitato e restituisce soltanto l’esito di una GET su /api/v1/credits.

## 37.6 · Raccolta estesa

Le 28 chiavi originali mantengono lo stesso significato. Si aggiungono goal10…goal19 e assist10…assist19. Il server accetta varianti intere da 0 a 19 solo per gol e assist. Usa i due profili Fish Audio esistenti, con testi fissi senza nomi e una sola richiesta s3-pro-free per frase. Il client carica prima le clip locali del gruppo. Richiede le nuove varianti solo su comando a gioco fermo, alternando gol e assist. Alla prima risposta di errore si ferma e conserva i risultati. La preparazione si interrompe anche se parte la gara, dopo l’eventuale richiesta in corso.

Le anteprime pescano solo dalle nuove clip e usano la coda delle voci senza produrre azioni. In partita un annuncio speciale disponibile ha la precedenza sulla rotazione generale. La rotazione aggiunge le frasi appena pronte al giro in corso senza ripetere quelle già usate. Il trasferimento richiede tutte le 28 clip di base e ammette fino a 20 nuove clip in ordine, senza duplicati. Convalida tutto il file prima di inserire le sole clip mancanti. Esclude nomi, formazioni e referti.

## 37.5 · Arbitro fuori campo e voto

Per una gara ufficiale ancora votabile o in attesa di apertura, il master può designare un solo profilo attivo esterno alle due cinquine. La designazione è privata e specifica per gruppo e partita. L’operazione `arbitro` di `fine_gara` controlla proprietario, revisione, designazione precedente, squadre, data e ora. Una stringa vuota revoca la scelta. Dopo la scheda dell’arbitro ogni modifica è respinta. Alla chiusura la designazione viene rimossa.

Con la designazione i possibili votanti passano da dieci a undici. L’arbitro attivo concorre al minimo di account per aprire il voto e la sua scheda alla soglia di cinque per i premi. Il calcolo dei primi irraggiungibili considera la scheda aggiuntiva. Se quattro giocatori hanno già votato e vota anche l’arbitro, il master vede 5/11. L’account master collegato e quello del medesimo giocatore condividono una sola scheda. Nessun diritto di voto deriva dal solo link di controllo. Restano dieci i candidati, le presenze e le righe del referto. L’arbitro esterno non riceve punti né premi.

## 37.4.1 · ritorno del tempo via HTTPS

Quando manca WebSocket il Watch invia in POST a /tempo la sola chiave di sessione nel corpo. Il server ascolta il relativo canale Realtime, inoltra un solo messaggio timer filtrato e chiude entro 11 secondi. Nessun comando di gioco generato dal server, nessun archivio. Il Watch mantiene una richiesta alla volta e interrompe alla fine o quando la pagina viene nascosta. La conferma richiede la stessa revisione della cronaca ricevuta su iPhone. Un invio HTTP riuscito da solo non conferma il salvataggio.

## 37.4 in preparazione · arbitro a bordo campo

Nella modalità arbitro locale Segnapunti e Cronaca sono due viste dello stesso registro. La selezione di un giocatore apre un menu con nome e squadra. Gol e Assist confermano una singola azione. Indietro, Escape e il tocco fuori dal menu chiudono la scelta senza alterare la sessione. Annulla richiede conferma anche dalla cronaca. Nessuna variazione al formato del referto o ai permessi.

## 37.3.6 in preparazione · risveglio del segnapunti

Al focus o al ripristino dalla cache di navigazione, a pagina visibile e prima della fine, richiedere lo stato tramite sync. Riaprire il canale se manca il collegamento o il timer ricevuto, oppure se il campione supera otto secondi. Nessun nuovo evento di gioco. In assenza della funzione WebSocket mantenere l’invio HTTP e indicare Timer solo su iPhone senza avviare la stima locale. Rimane il limite di due minuti per il recupero della fine a pagina del telefono aperta.

## 37.3.5 in preparazione · trasferimento telecronaca

Formato JSON undicesimo-voci-1 con 28 elementi clips ordinati. Ogni elemento contiene id di frase generica, hash SHA-256 esadecimale dei byte e audio in base64. Nessun identificativo di gruppo o giocatore. Massimo 32 MiB complessivi, 5 milioni di byte per frase. È una copia in chiaro da conservare privatamente. Verificare formato, ordine, dimensioni, integrità e decodifica prima della transazione IndexedDB. I controlli di integrità non autenticano il mittente. Accettare solo la propria esportazione. Non sostituire le tracce esistenti.

## 37.3.4 in preparazione · telecronaca di riserva

Il pacchetto Fish ha 28 frasi generiche salvate per origine, dispositivo e gruppo. La lettura precede le richieste delle frasi mancanti. Il download si interrompe al primo errore. La funzione usa un singolo tentativo con s3-pro-free, 90 secondi massimi per la sintesi e risposta 504 per timeout. Una risposta non valida produce 502.

Il pulsante di prova del dispositivo abilita fino alla chiusura una sola voce italiana indicata dal browser come locale. Utilizza unicamente frasi fisse senza nomi per gol, assist, eventi speciali, cambio, ultimi minuti e fine. Niente lettura del tabellone. Sospende le richieste successive alla frase in corso. Il conteggio delle frasi Fish resta separato. Riprova disattiva la voce locale. Restano disponibili fischio, esultanza e modalità silenziosa.

## 37.3.3 in preparazione · arbitro

Account → Arbitro di giornata è riservato al master. La prova usa nomi fittizi e nessun registro della gara. Per segnare sul telefono servono gara attiva aperta, squadre confermate e presenze coerenti. Il telefono non apre il canale remoto. Il registro segue le regole del segnapunti e usa lo stesso archivio per utente, gruppo, gara e formazione. Gol e assist sono azioni distinte. Si annulla l’ultima azione previa conferma. Solo la conferma esplicita del master rende definitivo il referto.

Il timer locale conserva nella scheda l’istante, lo stato e i millisecondi giocati a ogni avvio, pausa o ripresa. Alla riapertura entro 90 minuti somma il tempo trascorso solo se era in marcia. A fine gara rimuove il timer. La cronaca resta sul dispositivo. I turni durano sei minuti effettivi. Dopo una ricarica va riattivato l’audio.

La delega richiede una cronaca vuota e la data della gara secondo il telefono del master in Europe/Rome. Il canale resta valido per una sessione di massimo 90 minuti finché la finestra è aperta, la gara è valida e il giorno coincide. Il link è trasferibile e contiene i nomi. I comandi vengono accettati da chiunque lo possieda. Non concede accesso al profilo del master. La chiusura revoca il controllo ma non cancella i nomi dal link. Alla fine esplicita o al sessantesimo minuto, il telefono ripete lo stato finale ogni otto secondi per due minuti e risponde alle richieste di sincronizzazione senza registrare azioni. Se il browser viene sospeso o il canale di ritorno manca, la consegna non è garantita.

## 37.3 in preparazione · sito statico

Sul link privato Stadio il timer resta in alto nelle viste di gioco, escluso il QR. Stadio → Ricollega timer rinnova il collegamento senza inviare Inizia. Se manca il tempo di ritorno, il Watch può indicare una stima dal comando di avvio o dall’ultimo aggiornamento, marcata come tale fino al nuovo messaggio iPhone. Senza una base temporale resta in attesa. La stima non produce minuti ufficiali o fischi.

Il luogo della gara genera un URL Google Maps codificato, condiviso anche nel messaggio. Senza luogo non compare alcun link. La modalità Home e le bozze locali bloccano il salto. Un solo avviso per giorno locale e archivio del browser, condiviso fra le pagine. Archivi separati o cancellati hanno contatori indipendenti. Il segnapunti attende la gara e tace se ci sono azioni. Se la memoria è illeggibile nessun salto.

Passaggio limitato ai percorsi noti del vecchio sito, destinazione fissa con parametri e frammento conservati. Nessun inoltro automatico sul polso. Il controllo della copia R2 rifiuta discrepanze tra i byte inviati e riletti.

La build usa un elenco esplicito di risorse. Se manca un file richiesto o un modulo locale importato direttamente, interrompere la preparazione. Il codice demo usa identificativi stabili e nomi fittizi.

## 37.2.1 su GitHub Pages · trasferimento telecronaca

Formato JSON undicesimo-voci-1 con 28 elementi clips ordinati. Ogni elemento contiene id di frase generica, hash SHA-256 esadecimale dei byte e audio in base64. Nessun identificativo di gruppo o giocatore. Massimo 32 MiB complessivi, 5 milioni di byte per frase. È una copia in chiaro da conservare privatamente.

## Versione 37.2 · scelta delle squadre

Per ciascuna divisione aggiungere al costo precedente 0,65 volte lo scarto assoluto fra i conteggi di esordienti nelle gare considerate, 0,55 volte lo scarto fra i conteggi di giocatori con referto completo e 0,15 volte lo scarto tra le somme dei referti completi limitati a tre per giocatore. La regola è una preferenza e lascia validi i vincoli del master.

Tenere la migliore e al massimo una seconda entro un punto di costo. Preferire la prima entro mezzo punto con almeno due scambi anche invertendo i colori. Se esiste una formazione ufficiale valida tenerla e aggiungere al massimo la prima scelta distinta. Conservare scambi e turni con cronologie separate fino alla chiusura. Confrontare il costo con la versione iniziale della scheda, considerando invariati gli scarti inferiori a 0,01. Salvare solo la scelta confermata.

## Versione 37.1 · menu e azioni rapide

Il tocco sulla scheda apre il profilo. La pressione di 520 ms apre le azioni rapide. Uno spostamento oltre 10 px o uno scorrimento annulla l’attesa. Il confronto richiede almeno due giocatori e la modifica avatar segue gli stessi permessi del profilo. Fino a 600 px di larghezza, solo Account e Azioni rapide si chiudono con un trascinamento verso il basso oltre 72 px sul titolo. I comandi ordinari restano disponibili senza gesti.

## Versione 37 · profili e confronto squadre

Sostituisce la selezione delle proposte complete delle versioni precedenti. Ordinare gli identificativi e fissare il primo a sinistra per eliminare i duplicati a colori invertiti. Rispettare tutte le incompatibilità e la dimensione dei lati. Considerare fino a 24 gare concluse con risultato valido e almeno un presente in comune, in ordine decrescente di data e ora. Il peso di recenza è 0,92 elevato alla posizione da zero. La forma segue la regressione descritta nella versione 35 con questa nuova finestra e con il nuovo peso di recenza. Per ogni coppia sommare gli esiti pesati da compagni e dividere per 4 più la somma dei pesi. L’intesa di squadra somma le coppie ordinate distinte e divide per la dimensione meno uno.

Usare gol e assist solo se tutti i valori sono interi non negativi, i gol coincidono col risultato per lato e gli assist non superano i gol. Per ciascuna azione limitare a tre il dato individuale, sottrarre la media dei compagni incluso il giocatore, dimezzare e pesare per recenza. Sommare rispettivamente ai premi attacco e regia. Difesa e porta usano solo premi. Contare esclusivamente premi applicati e dividere il peso per il numero dei vincitori. Dividere per 3 più peso delle gare giudicate e, per attacco e regia, anche delle gare con referto valido.

Minimizzare la somma di scarto assoluto dei totali OVR esatti, 0,6 volte lo scarto assoluto medio tra rating affiancati in ordine decrescente, 0,9 volte lo scarto delle somme di forma, 0,7 volte quello di intesa, 0,45 volte la somma degli scarti dei conteggi per ruolo dichiarato e 1,5 volte la somma degli scarti dei totali sui quattro profili. Per la selezione applicare il criterio della 37.2. Coefficienti euristici, nessuna probabilità dichiarata. La conferma è sempre del master.

Al primo accesso conservare il passaggio 1, 2 o 3 per account, gruppo e scheda nel browser. La ripresa automatica non scavalca voto obbligatorio o link diretto. Cancellare la preferenza al salvataggio dell’avatar o al rinvio esplicito. Non conservare bozze dei campi. Il registro Stadio ricostruisce le azioni dalla revisione ricevuta senza dedurre collegamenti tra gol e assist.

## Versione 36.7 · audio automatico

Questa versione sostituisce le procedure manuali precedenti. Memorizzare in IndexedDB per gruppo e versione i file MP3 anonimi come ArrayBuffer. Leggere prima tutti i file disponibili, poi generare in sequenza le sole frasi mancanti, iniziando da gol, assist e cambio. Alla prima indisponibilità fermare le richieste e offrire la ripresa. Nessun caricamento di registrazioni personali. Nomi a video, nessun invio di nomi per la generazione. Un solo contesto Web Audio attivato dal gesto sul telefono. La prova manuale del fischio funziona anche durante la partita senza toccare il cronometro. Al cambio accodare una sola frase dopo il fischio, se pronta.

## Versione 36.6 · voci della telecronaca

Il modello della cronaca legge gol, ultimi cinque minuti e finale. Il secondo modello legge assist e turni in porta. Per ogni gol scegliere una sola clip. Una registrazione personale prevale, poi viene la battuta specifica per esito del gol, poi quella personale per doppietta o tripletta se il gol non modifica la testa della gara. In assenza della clip prevista usare la rotazione gol disponibile o il solo effetto. Mostrare entrambi i traguardi sul telefono. Nessuna sintesi di sistema.

## Versione 36.5 · registro delle azioni e audio

Il Watch conserva i codici azione (doppio dell’indice in rosa, più uno per assist) e in parallelo i secondi di gioco al tocco. Con stato in esecuzione ricevuto da meno di 18 secondi, proiettare il tempo del telefono fino al tocco. Mostrare 1′ per 0–59 s, 2′ per 60–119 s e al massimo 60′. Usare null quando il tempo non è disponibile. Inviare sul canale privato di sessione il registro completo, senza nomi, con tag della formazione e revisione crescente. Ripetere ogni cinque secondi se manca la conferma, a pagina visibile e sessione attiva. Eliminare l’ultimo evento elimina anche il tempo corrispondente.

Sul telefono validare tag, conteggi, lunghezze e tempi. Conservare la bozza in memoria locale persistente per account, gruppo, partita e formazione. Rifiutare revisioni più vecchie. Le ripetizioni non sommano azioni. La chiusura del timer non assegna punti. Le modifiche manuali prevalgono alla conferma. La cronologia originale resta sul dispositivo. Il QR importa solo i totali.

Al gol ricostruire il vantaggio della squadra che ha segnato, ignorando gli assist. Annunciare pareggio se il margine arriva a zero e sorpasso se arriva a uno dopo il primo gol della partita. Se la squadra era stata sotto, annunciare la rimonta. Segnalare anche il secondo e il terzo gol personale.

## Versione 36.4 · un cambio per entrambe le squadre

L’iPhone mantiene un solo tempo giocato per entrambe le squadre. Il Watch proietta l’ultimo stato ricevuto. Mostrare i secondi trascorsi per difetto e quelli rimanenti per eccesso. Preavviso solo visivo a 15 secondi dal cambio. Ai minuti 6, 12, 18, 24, 30, 36, 42, 48 e 54 segnalare insieme i due nuovi portieri. Dal minuto 54 mostrare il tempo alla fine. Le pause non avanzano il turno. A 60 minuti chiudere senza un altro cambio. Il segnapunti rimane locale fino al trasferimento tramite QR.

## Versione 36.3 · altezza della pagina installata

Nell’app mobile installata ricalcolare l’altezza in pixel all’apertura, al ripristino e al ridimensionamento. In verticale a schermo intero, se manca una porzione compatibile con lo spazio superiore, usare l’altezza dello schermo. Altrimenti usare quella della finestra. La barra include lo spazio inferiore per i gesti. Nel browser mantenere le unità dinamiche CSS.

## Versione 36.2 · rating, presenze e ritratto

L’arrotondamento all’intero più vicino, con metà verso l’alto, è solo visivo. Per esempio 52,50 appare come 53. Ordinamento e bilanciamento usano ancora 52,50. Arrotondare la media solo dopo averla calcolata sui valori precisi. Punti e bonus mantengono le frazioni. Nel profilo ricostruire OVR e variazione per ogni gara conclusa con gli stessi dati e la stessa funzione del riepilogo personale, in ordine dalla più recente.

Nei gruppi mostrare in senso orario Attacco, Porta, Difesa e Regia. Il grafico a sei assi resta nella demo con votazioni pertinenti. Nessuna modifica alle formule. Nel ritratto conservare gli indici esistenti e aggiungere i tagli 32–35, gli sguardi 6–8 e le barbe 9–10. Il campo facoltativo `scene` vale 0 in assenza di decorazione, da 1 a 6 per Stadio, Fulmini, Spighe, Codice, Palestra e Chef. La miniatura usa il colore associato.

Mostrare le due risposte solo a chi deve ancora scegliere. Per una risposta salvata mostrare presenza, assenza o lista d’attesa con Modifica. Richiedere conferma del cambio e rileggere lo stato aggiornato.

## Versione 36.1 · scheda personale del master

Il collegamento di gruppo già restituito da fine_gara con profile=true identifica la scheda personale del master. Il menu e gli strumenti di modifica usano questo riferimento. Il salvataggio master usa save con revisione e modifica solo i campi personali della scheda associata. Il giocatore continua a usare profile. Le credenziali rimangono separate. Durante l’attesa precedente alla fine della partita il pannello dei voti resta nascosto.

## Versione 36 · timer e identità

Le due viste Rosa e Figurine condividono filtri e ordinamento. I ritratti mostrano nome maglia, ruolo preferito e OVR intero. I decimali restano nella scheda personale.

Il preavviso diventa solo visivo. Al cambio si riproduce la voce disponibile o un fischio. Il telefono pubblica tempo giocato, stato, istante e identificativo ricevuto sullo stesso canale temporaneo dopo i comandi e circa ogni otto secondi. Il Watch stima il tempo tra aggiornamenti e dopo 18 secondi senza dati mostra attesa. Il comando del timer senza conferma può partire una seconda volta via HTTP con lo stesso identificativo dopo 1,8 secondi. Il telefono scarta duplicati e controlli più vecchi. La ricezione non certifica l’uscita audio. Nessun salvataggio dei messaggi nel database.

## Versione 36 · ordinamento e riepilogo personale

Giocatori e Classifica usano il rating esatto decrescente, poi il nome maglia in ordine alfabetico italiano. Il selettore di entrambe le pagine modifica la vista, senza cambiare i punti. La preferenza è locale al browser, al gruppo e all’account. In assenza di memoria persistente vale nella sessione.

Alla prima apertura utile dopo la pubblicazione dell’ultimo esito personale definitivo la figurina mostra l’OVR intero e il confronto preciso. Le sei abilità confrontano le due finestre storiche prima e dopo la gara. La riduzione movimento mostra subito i numeri finali. La funzione di ripetizione nella scheda rimane disponibile.

## Versione 35 · riconoscimenti e squadre

Durante la finestra settimanale ogni assegnatario di un premio riceve il distintivo della categoria anche in caso di condivisione. La selezione in evidenza determina la finitura oro, gli altri premi la finitura ghiaccio. Il viola mensile prevale sull’oro. Il valore arrotondato della figurina serve solo alla visualizzazione. La scheda mostra la precisione del rating usato nei calcoli.

Con tutti i posti coperti e le regole disponibili, il master vede la prima soluzione valida della graduatoria calcolata sugli identificativi ordinati. In assenza di una bozza privata compatibile, la proposta viene ricalcolata localmente e resta privata fino alla conferma esplicita. Se le incompatibilità escludono tutte le soluzioni la conferma resta bloccata.

Alla forza individuale si somma tanh del coefficiente appreso sulle ultime otto gare concluse. Per ogni partita il vettore x vale +1 per squadra A, −1 per B e 0 per gli assenti. Obiettivo 1 per vittoria A, 0,5 per pareggio e 0 per vittoria B. Da pesi nulli, 40 iterazioni simultanee con w nuovo = 0,91 w + 0,03 Σ x (obiettivo − sigmoide(x·w)) 0,85^i, dove i parte da zero per la gara più recente. Senza risultati il contributo è nullo e in ogni caso resta entro un punto. Lo scarto mostrato confronta le medie OVR, senza stimare percentuali di vittoria.

## Versione 33 · telecronaca opzionale

Il pacchetto completo richiede fino a 27 richieste sequenziali per sessione, interrompibili fra le frasi. Per gol e assist estrarre senza ripetizione fra le varianti pronte, evitando di ripetere l’ultima al nuovo giro. In coda fino a tre annunci oltre a quello in corso. Il cambio in porta e il fischio interrompono la coda. Al minuto 55 avvisare una volta. Alla fine fermare il timer, suonare il fischio e riprodurre il saluto. Mostrare l’ultimo punteggio ricevuto dal Watch, anche dopo annullamento, senza usarlo per il referto.

Solo il master del gruppo abilitato può preparare gli annunci. La funzione voci-stadio rilegge la RPC calcetto con il token del richiedente. Per gol e assist genera una frase fissa senza dati di giocatori. Per ogni turno confronta i due nomi con la formazione ufficiale della gara attiva ancora aperta, in ordine Bianchi e Neri. In caso di discordanza non invia la richiesta a Fish Audio. Usa solo il testo costruito sul server, nessun ID del gruppo o della partita. L’operatore deve essere autorizzato a usare le voci e trasmettere i nomi.

Su richiesta esplicita due pulsanti separati preparano le frasi generiche e i turni. La funzione usa i due modelli pubblici selezionati e il profilo s3-pro-free senza ripetizioni su altri piani. File e registrazioni restano nella sessione. In caso di interruzione la richiesta successiva salta le frasi già pronte. Priorità alla registrazione caricata, poi alla voce preparata, poi agli effetti standard. Nessuna generazione al tocco sul Watch, nessun effetto su premi, voti o referti.

## Versione 32 · precedenza sulle regole v31

Per i premi sospesi shared-31 con almeno due voti per primo, anche con tre o più primi, il master può scegliere nessuno, un primo o due primi distinti. La funzione accetta la stringa vuota, un ID in testa, :pair se esattamente due o un array di due ID distinti in testa. Mantiene soglia, importi e consenso ai bonus della v31. I giocatori vedono i vincitori pubblicati, senza lista degli esclusi, conteggi o procedura di scelta. Questa regola sostituisce il blocco con tre primi perché il gruppo sta sperimentando la ripartizione.

Stadio usa l’ordine delle formazioni ufficiali. Ogni 360 secondi giocati avanza di un posto ciclicamente, con preavviso negli ultimi 15 secondi e fine al minuto 60. Il timer parte al ricevimento del comando sul telefono. Le pause non contano. Limite di sicurezza di 90 minuti dall’apertura anche in pausa. Nessun aggiornamento al referto o alle impostazioni iOS. Il link contiene nel frammento la formazione e una chiave casuale da 192 bit. Il canale riceve comandi e indici, scarta duplicati e messaggi oltre 15 secondi. Nessun recupero automatico di suoni persi. La chiusura interrompe l’ascolto ma il link conserva i nomi. Solo il QR trasferisce i conteggi.

## Versione 31 · regole dei nuovi referti 5 contro 5

La RPC fine_gara applica pointsRule = shared-31. Senza questo campo resta la formula della gara originale. Risultato +1/0/−1. Bonus azioni = min(1,50, 0,25 × (gol + assist)) per giocatore con tabellino, zero con solo esito. Durante la fase closed i bonus sono proposti al master. Con applied entrano in classifica insieme, con skipped si mantiene il solo risultato. In assenza totale di schede non c’è un secondo passaggio e la chiusura del referto conferma anche le azioni. La chiusura con 1–4 schede non assegna premi votati.

Con almeno cinque schede ogni premio per squadra richiede due preferenze a testa. Un primo con maggioranza assoluta dei voti validi è riconosciuto alla chiusura. Negli altri casi il master può confermare il primo unico o una coppia in testa, oppure lasciare libero il premio. Da tre primi in su resta libero. I «Passo» non contano. Un premio singolo vale 0,50 per MVP e 0,25 per reparto. Con due primi la scelta :pair viene validata sul server contro urna e conteggi. Il server salva i due ID in un array invece della stringa singola. Ciascuno riceve 0,25 per MVP o 0,15 per reparto, valori fissi anche se la somma del reparto sale a 0,30. La coccarda della squadra scelta vale per entrambi. Bonus cumulabili in centesimi. Nessuna preferenza individuale nel riepilogo.

L’indicatore riservato al master dopo cinque schede considera tutte le schede mancanti sui dieci, anche se qualcuno deve ancora attivarsi. Un primo unico con almeno due voti è irraggiungibile se ogni altro candidato, anche ricevendo tutti i voti possibili escluso l’autovoto, resta sotto di lui. Questo riguarda la posizione, non la soglia del 50%. Le voci senza voti rientrano fra quelle aperte.

## Riepilogo dei punti · versione 30.3

Il salvataggio dei vincitori pubblica i nomi e chiude le decisioni sui premi. Rimane possibile rimandare la scelta sui bonus. Con fase closed e nessuna voce sospesa il master può generare una foto provvisoria, anche riaprendo la gara. Prima della decisione i giocatori vedono solo i punti già acquisiti. In fase applied il totale include il bonus secondo la formula della gara. In fase skipped restano i nomi dei vincitori e i soli punti base. Il totale indica la variazione della singola partita, non il rating complessivo. Un trattino nella tabella premi indica un vincitore assente. Nessun conteggio delle preferenze viene esportato.

## Conteggi privati · versione 30.2

Il master richiede a fine_gara l’operazione dubbi con payload {"totals":true}. A urna chiusa riceve leaders (stesso dizionario della v30) e totals. Per ogni voce sospesa votes è il numero di voti di ciascun primo, valid la somma delle preferenze della voce. La soglia è la parte intera di valid/2 più uno. I pari ricevono lo stesso conteggio. Le due quantità vengono cancellate con la decisione e restano fuori dai dati di gruppo, dalle immagini e dai bonus. Senza aggregati si mostra «Conteggio non disponibile». I vecchi client ricevono solo il dizionario originale.

## Decisioni sui premi · versione 30.1

La lista riservata al master contiene solo i primi per squadra e categoria. Con 4 voti su 9 e nessun altro a 4, il solo primo appare nel menu perché servono 5 voti per il premio automatico. Con 4 su 8 manca comunque la maggioranza assoluta. In parità compaiono tutti i primi. I «Passo» sono esclusi. La schermata usa solo i candidati restituiti dal server e non ricostruisce i conteggi.

## Esito personale e coccarde

Versione 30. Le preferenze, i conteggi e le identità dei votanti non vengono inclusi nei nuovi campi del referto.

1. Per ogni categoria e colore oltre metà dei voti validi dà il premio automatico. I «Passo» non sono voti validi. Alla chiusura del voto, prima di svuotare i conteggi, il server copia in `spotlight` le sole chiavi dei premi automatici e i relativi ID giocatore. Per esempio `{"mvp-a":"p4"}`. Un premio con maggioranza su entrambi i lati produce due coccarde.
2. Quando il master risolve i dubbi, nessuna scelta manuale sostituisce una maggioranza. Se non c’è una maggioranza e il master assegna la voce a una sola squadra, l’unico premiato riceve la coccarda. Se premia entrambe, il campo `featured` della richiesta `decidi` indica la squadra da evidenziare per ciascuna categoria interessata, per esempio `{"keeper":"b"}`. Senza una scelta valida il server rifiuta l'intera decisione. Entrambi mantengono il premio e gli eventuali bonus. Nessun premio significa nessuna coccarda.
3. Il server scrive `resultsAt` con l’istante di conferma finale dei bonus, sia per `applied` sia per `skipped`. Senza schede vale la chiusura del referto. Solo le gare concluse di formula 6 con questo istante e stato definitivo attivano le novità. La versione precedente non genera avvisi retroattivi.
4. Il popup sceglie l’esito pubblicato più recentemente tra le gare del giocatore. Mostra il confronto prima e dopo quella partita in ordine di calendario, ricalcolato con lo stesso motore delle schede, a parità di rating iniziale. Il limite di 99 può attenuare la differenza mostrata. Il giocatore deve prima terminare eventuali votazioni obbligatorie. In locale si memorizza solo l’ultimo avviso visto per gruppo, account e giocatore con ID gara e istante. Su un altro dispositivo o dopo aver cancellato i dati il popup può riapparire. In assenza di memoria persistente vale solo la sessione. Riapertura dalla propria scheda. Il master ottiene il solo ID a lui collegato con `fine_gara`, operazione `stato`, parametro `profile: true`, senza impersonare altri account.
5. Le coccarde dorate dell’ultima gara appaiono dalla pubblicazione per un massimo di 168 ore e cessano al calcio d’inizio della gara ufficiale successiva. Una futura convocazione non le cancella. Un singolo scudo per giocatore riporta la sigla principale, con precedenza a MVP, e il numero di ulteriori coccarde. La scheda le elenca tutte. Il referto mantiene il ricordo della distinzione.
6. Regola storica fino alla 37.12, sostituita dal POTM nella 37.13. Dal giorno 1 al 7 compresi, ora di Roma, le coccarde viola TOTM (Team of the Month) evidenziano per ciascuna delle cinque categorie chi ha più coccarde nelle partite del mese solare precedente. Si conta la data della gara. Si considerano i soli esiti definitivi disponibili al momento della lettura. Tutti i primi a pari merito con almeno una coccarda sono inclusi. Nessun premio se la categoria è vuota. Nessuna delle due decorazioni aumenta punti, abilità o pesi nel bilanciamento.

Questo documento descrive il comportamento attuale. Le regole di calcolo valgono anche per una riscrittura in un altro linguaggio. Il [caso di prova](esempio.json) contiene solo dati inventati.

## Primo accesso e recupero · versione 37.5.2

Il tipo di link determina il modulo. Con `#invito/` il destinatario sceglie nome e password, crea l’account e prosegue con la figurina assegnata. Con `#recupero/` usa il nome esistente, cambia la password e accede. I moduli iniziali offrono una sola azione. Una sessione già aperta richiede l’uscita esplicita per proseguire. L’accesso ordinario resta disponibile dal sito e come alternativa in caso di invito scaduto o già usato.

Solo nel recupero, all’uscita dal campo o all’invio, il client elimina un punto finale se il nome risultante supera la validazione e avvisa il giocatore. Per esempio `mare.2.` diventa `mare.2`, mentre `mare..2` resta non valido. L’identità, i vincoli del server e i link privati rimangono invariati.

## Recupero password · versione 30

- Per creare un link servono master attivo, revisione corrente e conferma con password negli ultimi cinque minuti secondo il token Auth. La revoca richiede master e revisione. Il nome utente appare solo nel messaggio privato del singolo recupero, mai nella rosa. Dal client 37.5.1 la copia e la condivisione riportano il nome utente esatto su una riga dedicata, senza aggiungere punteggiatura. Per esempio, un profilo chiamato `mare.2` conserva il punto interno.
- Un solo link per gruppo e scheda. Il client genera 32 byte casuali, invia l’impronta SHA-256 alla funzione `recupero_master` e mette il segreto esadecimale nel frammento `#recupero/…`. Il server conserva l’impronta, il termine di 6 ore, le identità vincolate e un indicatore della versione delle credenziali. Il link non apre una sessione. La semplice visualizzazione non lo consuma.
- L’Edge Function `recupera-password` riceve soltanto token, nome utente e nuova password. Valida formato e regole del modulo, usa `consuma_recupero` con privilegi server e modifica solo la password dell’UID restituito tramite l’API amministrativa Auth. Il riscatto elimina il record una sola volta e ricontrolla proprietario, giocatore, nome, versione delle credenziali, stato attivo e scadenza. Escludere master, giocatore collegato al master, account condivisi tra gruppi, sospesi o con invito pendente. Se Auth fallisce dopo il consumo serve un nuovo link.
- Dopo la conferma il client rimuove il frammento e usa il normale accesso. Restano invariati identità, presenze, figurina, storico e voto per gruppo, gara e scheda. L’uscita da una vecchia sessione conserva la destinazione del link di voto. Esempio con la scheda 8 di Aurora e un sondaggio aperto. Chi ha già inviato resta conteggiato una volta. Chi non ha votato può ancora farlo fino alla chiusura.

## Identità visiva e avvio

- Lo [stemma vettoriale](../logo.svg) riproduce la U con campo, pallone e bordo chiaro. Usarlo da solo nelle icone e sulle maglie. Affiancare il nome come testo nell’intestazione e nel PNG della gara. Sfondo blu notte `#0c1220`, superfici `#141e30`, testi `#f7faff`, accenti lime `#b5ed65` e menta `#6be1ae`. Le linee di campo sono decorative.
- [Manifest](../manifest.webmanifest) comune a `index.html` e `gruppo.html`. Identità, avvio e ambito valgono `./` rispetto alla cartella di installazione, anche sotto `/Undicesimo/`. Modalità `standalone`. Avvio privo di parametri e frammenti di invito. Le icone PNG quadrate hanno fondo opaco, senza angoli arrotondati. Favicon 48, Apple 180, generiche 192 e 512, variante ritagliabile 512 con simbolo nel cerchio centrale di raggio 40% del lato.
- Fino a 900 pixel CSS le quattro sezioni restano in basso con margine per i gesti del sistema. Il segnapunti conserva pagina, scorciatoia, dati locali e comandi propri. Nessun service worker o salvataggio aggiuntivo dei dati del gruppo. La modalità installata richiede comunque la rete.

## Componenti e dipendenze

| Percorso | Responsabilità |
| --- | --- |
| [index.html](../index.html), [gruppo.html](../gruppo.html), [style.css](../style.css), [art.js](../art.js) | Pagina, navigazione adattiva, illustrazioni e avatar. Fino a 900 px presenze e squadre occupano schede distinte |
| [app.js](../app.js) | Pagine, moduli, validazione, convocazioni, condivisione e registrazione della gara |
| [riepilogo.mjs](../riepilogo.mjs) | Dati della singola gara, composizione PNG e condivisione locale |
| [match.mjs](../match.mjs) | Migrazione locale, turni, appunti, schede, chiusura e contributo alla forma |
| [engine.mjs](../engine.mjs) | Calcoli ripetibili a partire dallo storico e creazione dei dati dimostrativi |
| [store.js](../store.js) | Stato locale oppure autenticazione, lettura e scrittura tramite Supabase |
| [config.js](../config.js) | Supabase su entrambi gli ingressi. Demo con `?demo=1` solo su localhost, 127.0.0.1 e [::1] |
| [supabase.sql](../supabase.sql) | Tabelle private, diritti e funzione PostgreSQL |
| [engine.test.mjs](../engine.test.mjs) | Test automatici delle regole |

Il browser carica moduli JavaScript senza compilazione. Servono HTTPS o localhost per le funzioni che richiedono un contesto sicuro, fra cui la creazione di UUID. Il collegamento a una gara usa il frammento `#ID_GARA`. In assenza di una gara valida si apre quella attiva. Per il login con password e il frammento di attivazione vedi [Accessi](ACCESSI.md). Il client condiviso carica supabase-js 2.49.4 da esm.sh. Aggiorna i dati dopo le scritture, ogni 15 secondi in primo piano e quando la pagina torna visibile.

## Album e storico individuale

Il frammento riservato `#giocatori` apre la rosa. Il filtro e l’ordine scelti restano in memoria durante la navigazione. A parità di valore si usa l’ordine alfabetico italiano. Il conteggio nel titolo indica il totale della rosa. La vista del gruppo mostra partite, gol e vittorie. Nella demo si mostrano i titoli MVP al posto delle vittorie. Gli ordinamenti per azione sostituiscono il valore centrale per rendere il confronto omogeneo.

La scheda usa gli stessi dati del rating. `playerHistory` restituisce le presenze nelle formazioni di gare concluse, in ordine di data decrescente. Il bilancio aggrega tutto lo storico. Nelle ultime cinque gare il punteggio mostra prima i gol della squadra del giocatore. Aprendo il referto si torna all’ordine Bianchi e Neri. La variazione è il rating finale meno la base, dopo arrotondamento e limiti. Il totale Coccarde comprende i premi sportivi delle gare con `scoring: 3`, inclusi gli MVP. Il contatore MVP comprende anche i titoli storici.

## Dati iniziali della demo e della prima installazione

[rosa.mjs](../rosa.mjs) contiene gli ID, i nomi pubblici e i numeri iniziali. Il numero di maglia è un intero facoltativo da 1 a 99, univoco nella rosa. I numeri iniziali sono estratti una sola volta e restano stabili fra dispositivi. Le maglie sul campo e le figurine leggono lo stesso campo `number`. La data è fissa e l’orario è locale italiano. Il campo apre la destinazione Maps quando il nome corrisponde a quello iniziale.

Il valore iniziale è 50 e il ruolo provvisorio è “Da definire”. Questo ruolo non aggiunge penalità di posizione nel generatore. Le posizioni sul disegno non stabiliscono ruoli. La gara con `official=true` mantiene l’ordine delle formazioni ricevute. Il master può rivedere le proposte anche a presenze invariate. Ogni conferma esplicita salva la formazione scelta come ufficiale. La formazione salvata cambia solo alla conferma.

Se le presenze non coincidono con la formazione, il master vede una disposizione temporanea dei presenti da 2 fino alla capienza. Ogni lato può avere al massimo metà dei presenti arrotondata per eccesso. Tra le soluzioni valide si minimizzano prima i cambi di colore e poi la differenza tra le medie dei rating. Si rispettano i vincoli privati anche con un numero dispari. In assenza di soluzioni, in soprannumero o per i giocatori si mostra l’elenco neutro. Nessun aggiornamento automatico delle formazioni ufficiali, dei turni o del link Watch.

## Struttura dei dati

Gli ID dei giocatori e delle gare sono stringhe stabili, di norma UUID. I nomi delle persone non sono identificatori. Il codice non conserva una fotografia del nome, del ruolo o del rating alla data della gara. Cambiare il profilo può quindi cambiare anche la presentazione dello storico.

Nello schema PostgreSQL `spogliatoio`, la tabella `club` contiene una sola riga con id 1. I campi sono i seguenti.

| Campo | Significato |
| --- | --- |
| owner_uid | UUID Supabase Auth dell’organizzatore, inizialmente nullo |
| revision | Contatore intero di versione per gli aggiornamenti concorrenti |
| data.players | Mappa ID giocatore → profilo |
| data.matches | Mappa ID gara → gara |
| data.active | ID dell’ultima gara impostata come attiva, anche se appena terminata |
| responses | Mappa ID gara → ID giocatore → yes oppure no. Chiave assente equivale a risposta in attesa |
| members | Mappa UID autenticato → ID giocatore, con un solo account associato a ciascun profilo |
| requests | Campo della versione precedente, non usato nei nuovi accessi |

Profilo. `name` è il nome pubblico nella rosa. `role` è la preferenza del giocatore e ammette Difensore, Centrocampista, Attaccante e Da definire. `base` è un intero da 1 a 99. `look` guida la palette della figurina e le opzioni iniziali dell’editor. I campi storici `quality`, `height` e `weight` restano archiviati. La versione gruppi li esclude dalle risposte e dai moduli. Vedi [gruppi e profili](#gruppi-e-profili).

### Identità della figurina

`nickname` e `bio` sono stringhe opzionali di massimo 18 e 160 unità UTF-16. Il modulo applica questi limiti HTML e rimuove gli spazi esterni. Valore assente o vuoto significa nessuna personalizzazione. Il testo viene mostrato come testo semplice. Il nome sulla maglia riusa `nickname`. Si mostra in anteprima, sulla figurina e sotto il numero in campo, con ritorno a `name` se vuoto. L’album ordina per il testo mostrato sulla maglia, anche come spareggio tra valori uguali. La vista del campo usa lo stesso testo anche nelle etichette accessibili. Il nome nella rosa continua a identificare il giocatore nelle convocazioni, nei testi condivisi delle squadre, nei voti e nella dettatura. Le credenziali rimangono separate. Non usare dati di autenticazione come valore alternativo. Cambiare il nome sulla maglia lascia intatti ID, nome di accesso, nome nella rosa e storico.

La riga sotto il nome della figurina legge sempre il ruolo preferito. Valori mancanti, non ammessi o ancora da scegliere si visualizzano come «Ruolo da definire», con sigla OVR. I tre ruoli specifici corrispondono a DIF, CEN, ATT. Il filtro dell’album usa la stessa regola. L’indicazione «Tu» è separata. Il giocatore sceglie la preferenza in configurazione e può rivederla. Una nuova scheda del gruppo parte da «Da definire». Il modulo master conserva le preferenze esistenti.

Il profilo confronta questa scelta con il [ruolo effettivo](VALUTAZIONI.md#ruolo-effettivo), calcolato a ogni apertura da `skillProfile(playerHistory(data,id))`. Con almeno tre gare valutate selezionare il massimo unico sopra 50 degli assi arrotondati `attack`, `playmaker`, `defence`, `keeper`. Nessun ruolo calcolato viene scritto su database o usato per modificare il rating o i criteri del generatore.

### Avatar

Album, scheda e miniature mostrano la sagoma con punto interrogativo se `face` è assente, vuoto o privo di indici riconosciuti e validi. Anche zero è un indice valido. `look` da solo non rivela il ritratto. Il salvataggio esplicito dall’editor memorizza tutti gli indici. La rimozione confermata elimina solo `face` dal giocatore attivo. Chiudere senza salvare mantiene lo stato precedente. La demo simula l’identità con `me`, liberamente selezionabile. Per gli [accessi condivisi](ACCESSI.md) la verifica è nella funzione SQL.

Il campo facoltativo `face` nel profilo è una mappa di indici interi a partire da zero. L’ordine di memorizzazione è quello di `faceOptions` in [art.js](../art.js), indipendente dall’ordine dei campioni nell’interfaccia. Aggiungere nuovi stili in fondo. Gli indici errati o mancanti ricevono il valore predefinito derivato da `look` (zero se assente).

| Chiave | Valori in ordine | Valore predefinito |
| --- | --- | --- |
| cut | Ciuffo, riga centrale, ricci, corto, a punta, raccolti, sfumato, rasato, cresta, frangia, afro, lunghi, ribelli, doppio bun, trecce, pompadour, buzz cut, French crop, Ivy League, flat top, sfumatura alta, stempiato, riga laterale, ricci sfumati, tendina, all’indietro, mullet, mossi lunghi, chignon alto, coda bassa, dreadlocks, alle spalle | look modulo 4 |
| hair | Bruno, castano, nero, caffè, ramato, biondo, argento, platino, rame, rosa, blu, viola, menta, rosso | look modulo 5 |
| skin | Miele, chiara, bronzo, pesca, ambra, scura, ebano | look modulo 5 |
| beard | Senza barba, piena, corta, baffi, pizzetto, manubrio, vichinga, basette, ferro di cavallo | 1 se look è multiplo di 3, altrimenti 0 |
| glasses | Nessuno, tondi, rettangolari, pixel, pirata, a cuore, aviatore, visiera | 0 |
| hat | Niente, bandana, fascia Italia, corona, cappellino, aureola, cornetti, berretto, cuffie, cowboy, festa | 0 |
| mood | Sorriso, occhiolino, linguaccia, bolla rosa, denti stretti, stupore, risata, impassibile, lacrimuccia | 0 |
| captain | Niente, fascia da capitano | 0 |
| shape | Ovale, tondo, squadrato, affusolato | 0 |
| eyes | Classico, spalancato, sorridente, assonnato, arrabbiato, a stella | 0 |
| iris | Moro, nocciola, verde, cielo, grigio, miele, viola | 0 |
| brow | Classiche, folte, ad arco, decise, alzata, monociglio | 0 |
| nose | Piccolo, largo, a punta, tondo | 0 |
| shirt | Di ruolo, bianca, nera, azzurra, rossa, viola, lime | 0 |
| pattern | Verticale, tinta unita, orizzontale, diagonale, a metà, scacchi | 0 |
| neck | Niente, catena, medaglia, papillon | 0 |
| freckles, mole, tape, bolt, earring, stripes, scar, blush, diamond, sweat, star, flag | Un campo indipendente per ciascun segno, 0 assente o 1 presente | 0 |

I segni sono rispettivamente lentiggini, neo, cerotto, fulmine, orecchino, strisce, cicatrice, rossore, diamante, sudore, stella e tricolore. Le combinazioni preimpostate sono state rimosse. Gli avatar già personalizzati conservano i singoli valori. La scelta casuale conserva carnagione e segni. La maglia è estetica e indipendente dai colori della gara.

I 32 indici di `cut` sono stabili. `cutGroups` in art.js ordina la galleria in 12 tagli corti, 10 medi e 10 lunghi. Il filtro è temporaneo. La miniatura della galleria imposta `hat` a zero soltanto nella copia usata per l’anteprima. La scelta modifica il solo taglio. Le frecce scorrono tutti gli indici nell’ordine memorizzato.

La stessa funzione disegna il volto SVG in miniatura e sulla figurina. Le modifiche restano in memoria temporanea fino alla conferma. L’editor del profilo conserva il campo `face`. Nessun dato estetico influisce sui punteggi.

### Ciclo di una gara

1. **Convocazione.** Data locale `date` in formato AAAA-MM-GG, ora `time` in HH:mm, campo `place`, capienza pari `size` tra 4 e 16, liste `a` e `b` vuote. La proprietà `done` deve essere assente. Il server distingue l’assenza dalla presenza con valore falso.
2. **Formazioni.** Le liste contengono gli ID dei Bianchi e dei Neri. Le risposte possono ancora cambiare. Se i presenti non corrispondono più alle formazioni, l’interfaccia chiede di rigenerare prima di aprire il referto.
3. **Risultato confermato.** `done=true`. Nei referti con conteggi ogni partecipante ha una riga di `stats` nell’ordine fisso [gol, assist, parate, recuperi], quattro interi tra 0 e 99. `score` contiene [somma gol Bianchi, somma gol Neri]. Con `scoring: 4`, `scoring: 5` o `scoring: 6` la gara termina qui. Nei formati con votazione `eligible` associa a ogni partecipante il valore true e il voto è aperto se manca `tally`.
4. **Voto chiuso.** `tally` associa a ogni partecipante il totale dei voti. Valori mancanti negli esempi storici equivalgono a zero. Le regole del premio dipendono dalla versione del referto. Nessun titolo se tutti hanno zero voti.

Il generatore e i moduli applicano i vincoli sportivi nel client. La funzione SQL considera attendibile l’organizzatore quando salva l’intero documento. Per un’importazione verificare riferimenti, dimensioni, disgiunzione delle squadre e somme prima di scrivere.

### Referto diretto del gruppo

**Rettifica della sola gara autorizzata.** Conservare le formazioni e la vittoria dei Bianchi nel formato 6 con `outcome=1`, `score=null` e `stats=null`. Gol e assist non entrano nelle schede né nel bilanciamento. Il contributo sostituisce quello precedente. Le righe parziali con gol sconosciuti di una precedente versione restano leggibili per compatibilità.

**Rendimento nel profilo.** La percentuale di vittorie è arrotondata all’intero su tutte le presenze concluse. Calcolare separatamente i totali e il numero di gare con gol noti e con assist noti. Per ogni media dividere il totale per il suo numero di gare, con al massimo due decimali. Senza osservazioni mostrare un trattino. Esempio con due gare, [null, 1, 0, 0] e [2, 0, 0, 0], la media è 2 gol su una gara e 0,5 assist su due gare. Le medie descrivono il rendimento e non modificano il rating.

Il formato corrente usa `scoring: 6`. Le gare senza conteggi sono supportate dal formato 5. Il master sceglie l’esito o registra le azioni confermate. Nel primo caso `score` e `stats` sono null e `outcome` indica 1 per la vittoria dei Bianchi, −1 per quella dei Neri, 0 per il pareggio. Il segno indica il colore, indipendentemente dai punti. Il collegamento `#esito/ID_GARA/a` precompila Bianchi, con `b` per Neri e `draw` per il pareggio. Non salva automaticamente. La gara conta nello storico delle presenze, esiti e coppie. Senza statistiche le schede mostrano trattini al posto di gol e assist se non ci sono altri referti con conteggi.

In un referto completo di versione 4, 5 o 6 l’esito si ricava dalla differenza fra i gol. Una correzione esplicita del master mantiene la versione della gara. Il formato 4 richiede i conteggi perché usa gol e assist per calcolare i punti. La riga è [gol, assist, 0, 0]. Le due squadre devono avere la stessa dimensione, senza duplicati. Gli assist totali non superano i gol della squadra e ogni giocatore può assistere solo i compagni. Non si creano `eligible`, `tally` o `judgments`. Senza `eligible` la funzione SQL rifiuta il voto. I referti storici conservano versione, regole e accesso ai risultati precedenti. Il radar a sei assi resta legato alle gare di versione 3.

Il frammento facoltativo `#referto/ID_GARA/BIANCHI/NERI` apre una bozza per il master. Ogni gruppo elenca le triple `ID:GOL:ASSIST` separate da virgole. Esempio inventato `#referto/g1/a:2:0,b:0:1/c:1:0,d:0:0`. Usare un link privato, perché i dati della bozza sono leggibili nel frammento. Ogni partecipante deve comparire una volta nella squadra corretta. Non si salva nulla aprendo il link. Se il referto esiste, viene mostrato solo il risultato salvato. Una correzione esplicita sostituisce le statistiche sulla stessa gara, con verifica dello stato e della revisione. La classifica è ricalcolata dallo storico.

### Segnapunti e passaggio di dispositivo

Il modulo `polso-core.mjs` costruisce un link per `polso.html`. Il frammento contiene un identificatore di formazione e i nomi in ordine Bianchi, Neri. L’identificatore è FNV-1a a 32 bit sulle unità UTF-16 di JSON.stringify([ID, date, a, b]), in base 36. I nomi sono JSON UTF-8 in Base64url senza riempimento. Il link codifica i nomi in chiaro e va custodito. Questo collegamento per una singola partita non richiede una lettura da Supabase. Senza frammento mostra dati di esempio senza esportazione.

Il link fisso facoltativo usa il frammento `#gara/CHIAVE`. La funzione `gestisci_polso` verifica il master attivo tramite `calcetto('read')`. Consente le operazioni `stato`, `crea` e `revoca`. A ogni creazione concatena due UUID v4 senza trattini e restituisce la chiave una volta sola. La tabella privata `spogliatoio.polso` conserva solo lo SHA-256 della chiave e l’UID del master per l’unico gruppo. Una sostituzione invalida la chiave precedente.

Al caricamento, il Watch usa la chiave pubblicabile del progetto senza sessione utente. Invia la chiave privata del collegamento nel corpo di un POST a `leggi_polso`. Solo questa funzione è eseguibile da anon per il segnapunti. Verifica impronta, titolarità e stato di attivazione del master. Restituisce `revocato`, `pausa`, `attesa` o la formazione della gara attiva con codice, data, due liste di ID della rosa e nomi ordinati. Le squadre devono avere da 2 a 8 persone ciascuna, in numero uguale, tutte distinte e coincidenti con i presenti. Nessun UID di accesso, profilo, storico o dato di contatto è incluso. La pagina non salva la chiave in localStorage e non la inserisce nel QR. Chi conosce il link può leggere le formazioni fino alla revoca. Evitare di registrare il corpo della richiesta nei log. La revoca non cancella le copie già lette.

Il calcolo dell’identificatore, i conteggi e il QR sono comuni a entrambi i collegamenti. Le formazioni restano ferme durante la partita. Per rileggerle occorre riaprire il comando o richiedere l’aggiornamento nel riepilogo. Un errore non apre la demo né carica formazioni precedenti.

Ogni azione è indice del giocatore × 2, più 1 per un assist. Dopo aver scelto il nome, **← Indietro** torna all’elenco senza aggiungere azioni. La X appartiene al browser del Watch.

**Annulla**, sotto il riepilogo, apre una richiesta di conferma con nome e tipo di azione. Solo **Sì, annulla** elimina l’ultimo evento. **Azzera dati** richiede una conferma distinta per svuotare l’intero registro. Entrambe le conferme sono disabilitate per i primi 650 ms contro il doppio tocco. **← Indietro** conserva il registro. Se il browser segnala che la pagina è nascosta con `visibilitychange` o `pagehide`, la richiesta decade e si torna all’elenco.

La memoria locale usa `undicesimo-polso-` seguito dall’identificatore. Può non sopravvivere alla chiusura del browser sul Watch. A fine gara il QR contiene `#polso/IDENTIFICATORE/CONTEGGI` sul sito del gruppo. I conteggi sono coppie di byte gol e assist da 0 a 99, nello stesso ordine, codificate in Base64url. Il lettore verifica la formazione della partita attiva e apre il modulo solo al master. Il codice non autorizza scritture e non prova l’identità di chi lo ha creato. Verificare sempre i dati prima del salvataggio. Libreria QR locale qrcode-generator 2.0.4, licenza MIT in vendor. La [guida](APPLE-WATCH.md) include l’alternativa con Comandi Rapidi.

### Immagine di fine partita

La funzione `matchSummary` riceve un referto diretto di versione 4, 5 o 6 già validato. Con il solo esito si omettono punteggio numerico e statistiche individuali. La bozza usa una copia temporanea dei conteggi del modulo, senza modificare lo stato o chiamare `save`. Dopo la registrazione si usano i dati della partita salvata. Le gare storiche e la demo mantengono la condivisione testuale. Il disegno distingue vittoria dei Bianchi, vittoria dei Neri e pareggio.

Il PNG misura 1080 × 1800 px senza premi e 1080 × 1980 px con premi. La versione 29 evidenzia risultato, punti, MVP e stato dei bonus. Include data, ora, campo, punteggio, nomi della rosa, gol, assist e punti della singola partita calcolati con `contribution`. Nessun arrotondamento del rating è applicato ai punti mostrati. L’ordine interno a ciascun colore è decrescente per punti, poi per gol, poi segue la formazione. La dicitura **Da confermare** e il suffisso `-bozza` distinguono le bozze. Il file non include link, identificativi, dati fisici o credenziali.

Il browser compone il PNG con Canvas 2D, il carattere DM Sans e l’illustrazione originale `coppa.png`. Preparare il file prima del tocco di condivisione, perché Web Share richiede un gesto esplicito. `navigator.canShare` verifica il supporto per il file. Offrire sempre il download. Alla chiusura revocare l’URL temporaneo. Nessun caricamento dell’immagine su Supabase o GitHub. Una copia condivisa fuori dal sito è visibile a chi la riceve.

### Sostituzione prima del referto

Solo l’organizzatore locale può confermare un cambio nella partita attiva senza risultato. L’uscente deve essere schierato, l’entrante deve appartenere alla rosa ed essere fuori da entrambe le formazioni. Sostituire l’ID nello stesso indice della stessa lista. Conservare `official`, l’ordine dei turni in porta e tutte le altre risposte. Scrivere insieme la gara e le risposte `no` per chi esce e `yes` per chi entra. Non trasferire le azioni già annotate a un’altra persona. La chiave della bozza comprende la formazione ordinata. Eventuali altre incongruenze nelle presenze continuano a bloccare il referto.

### Referto e voti della demo

- Le coppie di portieri seguono gli indici delle due formazioni. La coppia i copre i minuti da 6i incluso a 6(i+1) escluso. Dopo l’ultimo giocatore il ciclo ricomincia.
- Nelle nuove gare locali la conferma salva `scoring: 3` e righe [gol, assist, 0, 0]. Gli ultimi due valori mantengono compatibilità con le gare precedenti. In ciascuna squadra gli assist complessivi non possono superare i gol. Gli assist di una persona non possono superare i gol dei suoi compagni.
- Gli [appunti](APPUNTI.md) accettano una riga per gol o assist indipendente o azioni separate da punto e virgola. Si riconoscono “gol” o “goal”, marcatore e facoltativamente “assist” e compagno. Identificare un solo partecipante per nome normalizzato senza accenti e punteggiatura comune oppure per numero. Un errore invalida l’intera anteprima. Le righe duplicate contano ogni volta. L’applicazione sostituisce la bozza.
- Il link `#vota/ID_GARA` apre la scheda o i totali nel browser che contiene il referto. Senza quel referto appare un avviso. Il link non trasferisce dati.
- In `votes[ID_GARA]` la mappa `claims` associa il giocatore ai suoi gol interi da 0 a 99. Lo zero vale come risposta e impedisce il doppio invio. La mappa `counts` contiene una mappa ID candidato → intero per categoria. I candidati delle due formazioni sono disgiunti, quindi il colore si ricava dalla gara. Il voto di un Bianco pesa come quello di un Nero.
- Con `scoring: 3` ogni preferenza del modulo ha chiave `categoria-a` per i Bianchi o `categoria-b` per i Neri. I codici sportivi sono `mvp`, `defence`, `running`, `teamwork`, `keeper`, `playmaker`, `sprint`. Una sola scheda per partecipante. Ogni campo ammette zero o un altro partecipante del colore previsto. Lo stesso candidato può ricevere più premi. Una scelta mancante o vuota vale astensione. Rifiutare l’intera scheda per chiavi ignote, autovoto o colore errato.
- La versione 3 accetta anche `orbit` (In orbita), `oscar` (Premio Oscar) e `pizza` (Terzo tempo), con le stesse regole per colore. Salvare in `judgments` soltanto le categorie scherzose con almeno un voto. Un campo assente equivale a zero voti. Dopo la pubblicazione ricavare i vincitori con la stessa regola delle coccarde. Contarli a parte in `playerHistory.fun`. Escluderli da premi sportivi, totale giudizi, rating, radar, XP e generazione delle squadre.
- Con `scoring: 2` rimane il formato precedente con un solo candidato per ciascuna delle tre voci `mvp`, `defence` e `teamwork`, indipendentemente dal colore.
- Prima della chiusura contano solo i gol del referto. Ogni differenza richiede una scelta tra referto e dichiarazione. Se i totali coincidono o manca una risposta vale il referto. Si ricontrollano i vincoli sugli assist. Se la correzione li viola si può scegliere di azzerare tutti gli assist della partita. Alla chiusura si aggiornano insieme righe, risultato, `tally` per l’MVP e `judgments` per tutte le altre categorie. Si elimina la scheda aggregata temporanea. Il numero dei voti resta consultabile anche per chi non ha vinto.
- La demo usa un singolo browser e una scheda del browser alla volta. Non offre garanzie di riservatezza. Il vecchio formato locale senza versione mantiene il singolo voto MVP con l’associazione diretta tra profilo e candidato. Per il recupero vedere la [guida di continuità](CONTINUITA.md).

### Partecipazione

Contare tutte le gare concluse (`done`) con il giocatore in formazione, anche a voto aperto. Calcolare 10 XP per gara senza memorizzare un secondo contatore. Il titolo si ricava dalla soglia più alta raggiunta in partite. Le soglie sono 0 Esordiente, 5 Titolare, 15 Veterano, 30 Bandiera e 50 Leggenda del campo. Mostrare la percentuale arrotondata tra soglia attuale e successiva, poi 100% dopo 50 gare. Gli XP non entrano nella classifica o nel bilanciamento.

### Assegnazione delle coccarde

Per ogni voce calcolare separatamente il massimo dei voti tra i giocatori di `a` e di `b`. Gli ID mancanti valgono zero. Per ogni colore assegnare la coccarda solo se il massimo è positivo e appartiene a un unico candidato. Si usa la maggioranza relativa, senza soglia minima. Con 3, 2 e 2 voti vince il primo. Con 2, 2 e 1 il premio rimane libero. Il colore opposto è indipendente. Per la versione 3 si usano i totali pubblicati. Per la versione 6 si leggono direttamente i vincitori pubblicati. Nessun premio prima della pubblicazione.

Le gare precedenti con versione 2 o senza versione mantengono l’MVP unico per l’intera gara, con tutti i primi a pari merito se il massimo è positivo. Conservano la loro formula anche per i candidati senza titolo.

## Calcolo del rating

Le partite giocate, vittorie, azioni e titoli MVP usano tutto lo storico concluso del giocatore. Per la componente storica della forma ordinare solo le gare con versione precedente alla 5 per data decrescente. A parità di data il codice conserva l’ordine di ingresso, senza usare l’ora. Una migrazione deve fissare un ordine compatibile. Considerare solo le prime otto, con indice i da 0 a 7.

```text
esito = 1 se vittoria, 0 se pareggio, -1 se sconfitta
per scoring = 6
  contributo = esito + bonus del sondaggio solo se applicati
per scoring = 5
  contributo = 1 se il giocatore ha vinto, altrimenti 0
per scoring = 4
  contributo = esito + min(1.5, 0.5 × gol) + 0.25 × assist
per scoring = 3
  azioni = min(1.5, 0.5 × gol)
  bonus = 1 × MVP vinto + 0.5 × numero di altre coccarde sportive vinte
  contributo = esito + azioni + bonus
per scoring = 2
  azioni = min(1.5, 0.5 × gol)
  bonus = min(1.5, 0.5 × voti MVP) + min(1.5, 0.5 × (difesa + gioco di squadra))
  contributo = esito + azioni + bonus
per gare precedenti senza scoring
  azioni = min(3, 0.85 × gol + 0.75 × assist + 0.23 × parate + 0.43 × recuperi)
  contributo = 1.6 × esito + azioni - 1 + min(2, 0.65 × voti MVP)
forma = somma dei contributi delle versioni 5 e 6 esclusi i bonus + somma storica di contributo × 0.82^i
premi = somma dei bonus applicati della versione 6 (uno al massimo per gara)
rating = limita tra 1 e 99 il valore floor(base + forma + 0.5) + premi
```

Arrotondare una volta sola prima di aggiungere i bonus del sondaggio di gruppo. I quarti di punto si conservano anche nella figurina e nel bilanciamento. In assenza di partite vale la base. Con la versione 4, una vittoria con quattro gol e un assist vale 2,75 punti. Con base 50 e nessun’altra gara, la figurina mostra 53. Con la versione 3, base 50, vittoria, quattro gol e una coccarda difesa si ottengono 50 + 1 + 1,5 + 0,5 = 53. Il bonus massimo delle sette coccarde è 4. Nel [caso di prova](esempio.json) i due candidati bianchi alla corsa sono a pari merito e non ricevono quel premio. Ciascun colore ha un MVP. In questo esempio di versione 3 gli assist non influenzano la forma. Per replicare JavaScript, quando la parte decimale è esattamente 0,5 arrotondare verso l’alto.

## Grafico a sei assi della demo

Partire da `playerHistory` in ordine decrescente di data. Mantenere solo le gare con `scoring = 3` e conteggi pubblicati, inclusi quelli tutti a zero. Prendere al massimo le prime otto. Gli indici i vanno da 0 a 7 dopo il filtro. I premi si ricavano dai conteggi e dai colori come descritto sopra.

Ordine in senso orario dall’alto, identico a `expected.skills` nel [caso di prova](esempio.json) e alle etichette della [tabella delle valutazioni](VALUTAZIONI.md).

1. Attacco usa 4 × min(3, gol confermati).
2. Velocità usa la vittoria della coccarda `sprint`.
3. Resistenza usa `running`.
4. Porta usa `keeper`.
5. Difesa usa `defence`.
6. Regia usa `playmaker`.

Per gli assi da 2 a 6 il contributo di gara vale 12 in caso di vittoria della voce e 0 altrimenti. Le gare prive di `sprint` danno zero su quell’asse. Per ogni asse calcolare `min(99, floor(50 + somma(contributo_i × 0.82^i) + 0.5))`. La base del grafico è sempre 50 anche se l’organizzatore cambia quella del rating. Il dettaglio riporta la somma senza pesi dei premi o dei gol ammessi. Il raggio è proporzionale al valore diviso per 99. Non salvare i valori derivati né usarli come ulteriore bonus.

## Convocazione settimanale

Proporre la prima data dello stesso giorno della settimana strettamente successiva sia alla gara attiva conclusa sia alla data locale di oggi. Sommare multipli di sette giorni di calendario per evitare spostamenti per ora legale. Senza una gara di riferimento proporre oggi più sette giorni. Data, ora, campo e capienza sono modificabili. Generare un nuovo UUID e due liste vuote. Nessuna copia di risposte, ufficialità o dati sportivi. La gara viene creata solo al salvataggio.

Il promemoria del master richiede almeno un posto libero e una persona in attesa. Mostra il numero dei presenti e dei posti mancanti senza elencare chi deve rispondere. Il messaggio normale include le squadre ufficiali solo se i presenti coincidono con le formazioni salvate. Entrambi includono il link della gara, senza chiave del Watch. WhatsApp si apre solo su richiesta e l’utente sceglie i destinatari.

## Generazione delle squadre

La procedura seguente descrive il generatore storico di compatibilità (`teamOptions`). Per i gruppi aggiornati si applica [Generazione per il gruppo](#generazione-per-il-gruppo).

1. Prendere i presenti nell’ordine della rosa. L’interfaccia rifiuta presenze oltre la capienza. Il motore richiede un numero pari tra 4 e 16.
2. Esaminare tutte le divisioni a metà mantenendo il primo giocatore nei Bianchi. Per gli altri tentare prima Bianchi e poi Neri. Questo evita di contare due volte la stessa divisione a colori invertiti.
3. Per ogni coppia che finirebbe nello stesso gruppo, guardare le ultime otto gare concluse del **gruppo**, anche se i due erano assenti. Per ciascuna gara k, dalla più recente, sommare zero se non erano compagni, altrimenti 1,5 in caso di vittoria insieme o 1 negli altri casi, moltiplicato per 0,8 elevato a k.
4. Calcolare il costo usando le differenze assolute fra le due squadre. Contare ciascuna coppia una sola volta.

```text
costo = differenza delle somme dei rating
      + 2 × (differenza difensori + differenza centrocampisti + differenza attaccanti)
      + 0.6 × somma dei pesi di tutte le coppie interne alle due squadre
```

5. Ordinare per costo crescente conservando l’ordine di generazione a parità di costo. Tenere al massimo le prime dieci proposte entro il costo minimo più 6. L’anteprima parte dalla migliore proposta oppure, se coincide con i presenti, dalla formazione salvata. In questo caso rimuovere dalle alternative la stessa divisione anche a colori invertiti. L’indice vive nella pagina. Mostrare le medie con una cifra decimale.
6. Due tocchi su avversari scambiano gli ID nei rispettivi indici. Se il secondo tocco è sullo stesso nome, deselezionarlo. Un compagno sostituisce la selezione. Conservare gli scambi in memoria per consentire di annullarli in ordine inverso. Cambiare proposta richiede conferma per scartare gli scambi.
7. La chiusura dell’anteprima non salva nulla. Alla conferma ricontrollare master, partita attiva e aperta, revisione, capienza, squadre pari con ID unici e corrispondenza esatta con i presenti. Salvare insieme `a`, `b` e `official=true` tramite il normale salvataggio del master. I cambi di formazione modificano il codice del Watch. I dati della vecchia bozza non vengono trasferiti.

## Fine del gioco e referti indipendenti · v30

- Per la gara ufficiale con dieci presenti il server restituisce `ended` dopo 60 minuti reali dall’inizio in Europe/Rome. Finché il master non registra l’esito, `done` resta assente. I non convocati del gruppo vedono solo fase e fine del gioco. Restano valide le soglie di attivazione del voto. Le partite prive di squadre valide seguono la procedura di preparazione esistente.
- `data.active` identifica la gara che raccoglie le presenze. Se il master crea una nuova convocazione dopo la fine del gioco, il trigger marca la precedente con `awaitingVotes:true`. Accetta solo una nuova chiave, data successiva e formazioni vuote, conservando rosa e gare. Il client propone il turno del gruppo. Il server impedisce di fabbricare il marcatore e mantiene il blocco su squadre, risposte e partecipanti. Restano separati ID del gruppo e della gara. La chiusura toglie il marcatore alla sola gara indicata. I punti si aggiornano a quel passaggio, anche se la prossima gara è già pronta.
- Il client legge tutte le gare in attesa oltre all’attiva. Un link di voto o di bozza riapre la gara indicata. Il QR del Watch è accettato solo se il codice della formazione identifica una singola gara non ancora registrata. Non riutilizzare i conteggi della gara precedente sulla nuova.
- **Rivedi i voti** mostra le dieci selezioni compresi i “Passo” e consente di correggerle, senza scritture. Solo **Conferma e invia** invia il voto. Dopo la risposta positiva e se l’opzione è selezionata, `ricevute.mjs` conserva localmente gli ID scelti separati per gruppo, UID, gara e giocatore. L’app mostra la ricevuta solo dopo conferma del server che quel profilo ha votato, a sondaggio aperto. Al primo aggiornamento dell’account che rileva la chiusura o la rimozione della gara, la copia viene eliminata. Evitare la copia sui dispositivi condivisi. Il browser può esporre i dati locali a chi ne controlla l’archiviazione. Nessuna sincronizzazione tra dispositivi o recupero retroattivo. Storage indisponibile o risposta interrotta possono lasciare un voto valido senza copia.

### Esito dei premi in v30

Regola per i referti con `awardRule = majority-sum`. Ogni coppia categoria e colore è indipendente. Escludere le astensioni, sommare i voti espressi e confrontare il doppio del massimo con quel totale. Se lo supera vince il primo. Se non ci sono voti nessuna coccarda. Altrimenti conservare solo gli ID a pari massimo nella colonna privata `urne.sospesi`, anche se ce n’è uno solo. Cancellare conteggi e votanti nella stessa transazione.

| Preferenze di esempio | Azione |
| --- | --- |
| 5, 3, 1 | Premio al primo |
| 4, 3, 2 oppure 4, 2, 2 | Il master valuta il primo oppure nessun premio |
| 3, 3, 1 | Il master sceglie tra i primi due oppure nessun premio |
| Solo “Passo” | Nessun premio |

A voto chiuso `fine_gara` accetta dal solo master attivo `dubbi` per leggere i candidati e `decidi` per confermare una decisione per ogni voce sospesa. Richiede revisione corrente e chiavi esatte. Stringa vuota significa nessun premio. La scelta è unica e definitiva. Rimandare lascia invariati i candidati. Nessun bonus prima della decisione e della successiva conferma separata. Il server respinge anche i vecchi client che tentano di saltare la revisione.

Ogni MVP vale 0,50 e ogni reparto 0,25. Per MVP e due reparti lo stesso giocatore ottiene 1 punto aggiuntivo se approvato. Il massimo dei cinque premi è 1,50. L’esito continua a dare +1, 0 o −1. Gli assist e i gol restano statistiche. Le gare senza il nuovo marcatore conservano la formula precedente.

## Partecipazione al voto · versione 30

La chiamata `fine_gara` con operazione `stato` aggiunge due liste solo nella risposta al master del gruppo durante il voto aperto della gara attiva. Si parte dai dieci titolari delle squadre ufficiali e si escludono gli ID di scheda già presenti in `votanti`, anche se l’account è cambiato. Prima della prima scheda l’insieme dei votanti è vuoto. I restanti ID, ordinati per squadra e posizione, sono suddivisi secondo gli stessi controlli di abilitazione del voto.

- `pending` contiene chi è attivo e può inviare la scheda. Il master può copiare il solo link del sondaggio, con gruppo e gara. Non parte alcun messaggio automatico.
- `inactive` contiene chi deve verificare l’accesso. Il master può aprire la gestione degli inviti. Esempio con nove voti e una decima scheda ancora da collegare. Solo quella scheda compare tra gli accessi da verificare. Dopo l’attivazione passa tra i voti attesi e all’invio scompare.
- La panoramica aggiorna l’elenco con la lettura ordinaria. Il riepilogo di chiusura mostra la situazione al momento dell’apertura. Se arriva un voto durante la conferma il server rifiuta la chiusura su un conteggio superato. I nomi si ricavano dalla rosa e dalla maglia. Senza liste valide resta il contatore.
- Nessun nome di accesso, orario di voto, preferenza o conteggio per candidato viene inviato. Il partecipante è informato che il master vede chi manca. I due elenchi non vengono salvati, pubblicati o inclusi nel PNG.

## Voto prima del referto · versione 27

Per la gara attiva del gruppo con due cinquine ufficiali, distinte e coincidenti con i dieci «sì», questo percorso sostituisce l’apertura manuale dopo il referto. La sessione è verificata con lo stesso controllo del gruppo. Il server considera ora iniziale la data e l’ora locali della gara in Europe/Rome. Somma 60 minuti reali, anche oltre mezzanotte. Alle 20 si può iniziare a votare dalle 21. La RPC calcola lo stato a richiesta. Nessun processo pianificato e nessuna notifica automatica.

- Almeno cinque dei dieci devono aver completato il primo accesso. Contare i profili attivi distinti, escludendo proprietario, sospesi ed eliminati. Dopo il primo invio una disattivazione non annulla il voto già aperto. La riserva non convocata non vota.
- Il client controlla all’accesso, quando torna visibile e ogni 15 secondi se visibile. Mostra la scheda al partecipante che deve ancora inviarla, anche entrando dallo storico. Può uscire dall’account. Una volta inviata o a gara chiusa può navigare normalmente. I menu e le regole del voto seguono il sondaggio condiviso sotto. Nessun gol o assist nella scheda.
- Il master vede quanti sono attivi e quante schede sono arrivate. Il collegamento privato per gruppo verifica proprietario corrente, iscrizione e stato attivo dell’account giocatore. Abilita soltanto il voto con quel profilo. Le due sessioni condividono il medesimo identificativo di partecipazione. Nessun privilegio gestionale passa al giocatore.
- Il primo voto valido crea l’urna privata. La gara rimane aperta senza punti. Il trigger impedisce cambi di gara, formazione, convocazione e rimozione dei partecipanti mentre si raccolgono le schede. Si rifiutano invii duplicati, variazioni di data, ora o squadre e schede senza preferenze.
- Solo il master conferma la chiusura. Confrontare revisione e numero di schede sotto blocco della riga del gruppo. Se superati, richiedere un nuovo controllo. Ricalcolare il risultato dai conteggi o accettare il solo esito. Scrivere insieme referto di versione 6 e premi, svuotando i conteggi e gli identificativi dei votanti. Senza schede la gara termina con il solo referto. Con meno di cinque schede si avvisa il master, che decide se attendere. I bonus restano una scelta successiva.
- La simulazione non chiama le operazioni di voto e chiusura. Usa il medesimo calcolo di risultato, rating e abilità su una copia. Le preferenze di esempio non influenzano la classifica.

## Sondaggio condiviso

Le regole di preferenza e bonus sono comuni. L’apertura manuale descritta qui sotto resta per i referti del flusso precedente.

Fino alla versione 26 la prima registrazione di una gara del gruppo con cinque per lato aggiunge `surveyEnabled=true`. Nessun recupero automatico sulle gare concluse. La funzione `public.sondaggio(gara_id, azione, scheda)` verifica la sessione tramite `public.calcetto` e serializza le richieste bloccando la riga del gruppo. La scrittura generale del gruppo resta affidata al master, come per i referti.

- `leggi` controlla la fase e l’eventuale invio personale. Solo il master vede i numeri degli attivi e degli invii. La soglia si valuta all’apertura sulle formazioni finali, escludendo account non collegati, eliminati, sospesi, con password iniziale e l’identità master.
- `apri` richiede il master e almeno cinque account giocatore attivi tra i dieci. Lo stato passa da `ready` a `open`. Il link è `#vota/ID_GARA`. Non parte alcun messaggio automatico.
- `vota` accetta una sola scheda per profilo partecipante. Le sole categorie sono MVP (`mvp`), miglior difensore (`defence`), miglior attaccante (`attack`), miglior regista (`playmaker`) e miglior portiere (`keeper`). Per ognuna si può scegliere al massimo un giocatore per lato, `a` per i Bianchi e `b` per i Neri. Un campo vuoto o mancante equivale a “Passo”. Lo stesso giocatore può essere scelto più volte in categorie diverse. Esempio inventato `{"attack-a":"z3","mvp-a":"z3","mvp-b":"z5"}`. Sono escluse schede vuote, autovoti, avversari sul lato errato e campi sconosciuti. Lo schema privato conserva separatamente l’insieme dei votanti e conteggi aggregati per categoria e colore. Gli utenti del sito, incluso il master, non possono leggere le scelte individuali. Con poche schede sono possibili deduzioni. Il gestore del database ha privilegi tecnici ulteriori.
- `chiudi` richiede almeno una scheda e il master. Salva solo il vincitore unico di ciascuna voce in `poll.awards` con `poll.phase=closed`. In assenza di preferenze o in parità omette la voce. Svuota i conteggi e l’elenco dei votanti. I premi restano visibili nel profilo indipendentemente dai punti.
- `assegna` o `salta` possono seguire solo la chiusura, una sola volta e solo dal master. In `applied` si applica per giocatore il massimo tra 0, 0,50 per MVP e 0,25 per ciascun reparto vinto. In `skipped`, in attesa o senza sondaggio, il bonus è zero. Con base 50, sconfitta, MVP e premio portiere approvati si ottiene 49,50 e si conservano due coccarde. Una vittoria con due premi di reparto approvati porta a 51,25. Si calcola lo stesso contributo per il referto, il profilo e il riepilogo.
- La scheda conta i premi sportivi, somma i bonus dei sondaggi applicati e calcola la serie massima di vittorie sulle presenze concluse. Pareggio e sconfitta interrompono la serie. L’assenza non la interrompe.

## Contratto dell’API condivisa storica

La modalità è attiva sulla pagina principale e su gruppo.html per gli account collegati. Gli errori di rete non attivano la demo. I nuovi referti usano `save` senza voti. Per le gare storiche abilitate il server supporta il singolo voto MVP. La nuova scheda usa la funzione separata descritta sopra.

Chiamare `public.calcetto(action text, payload jsonb)` con una sessione Supabase autenticata. Ad esempio `{"action":"reply","payload":{"mid":"g1","pid":"p1","value":"yes"}}`. Gli identificativi di esempio sono inventati. Le scritture restituiscono true oppure un errore SQL. Una nuova lettura recupera lo stato risultante.

| action | payload | Comportamento |
| --- | --- | --- |
| read | {} | Restituisce uid, admin, me, gate, data, responses e revision ai membri attivi. Per gli altri restituisce solo un blocco password o blocked e dati vuoti |
| profile | face, nickname, bio e, dopo la migrazione gruppi, number, role, age facoltativi | Aggiorna i soli campi indicati della scheda associata all’UID. Nessun ID fornito dal client. face nullo rimuove il ritratto |
| save | data, revision | L’organizzatore sostituisce data se la versione coincide. In caso di conflitto rileggere e riesaminare la modifica |
| reply | mid, pid, value | Risposta yes o no alla gara attiva aperta. Solo per sé, salvo l’organizzatore |
| vote | mid, value | value è l’ID di un altro partecipante. Il server ricava il votante dalla sessione e ammette un solo voto a gara per profilo |
| close | mid | L’organizzatore pubblica i totali della gara terminata, solo se ancora aperta |

Le scritture bloccano la riga del gruppo durante la transazione. Save, profile, reply e close incrementano revision, così come la registrazione privata di un account. Il voto registra la partecipazione in `voted(match_id, player)` e incrementa `counts(match_id, candidate, total)`. Le rispettive chiavi primarie sono le prime due colonne. Chiudere la gara conserva entrambe le tabelle.

Le tabelle hanno RLS attiva e lo schema privato non è accessibile ai ruoli del client. La funzione con privilegi del proprietario verifica i permessi. L’organizzatore rimane una figura di fiducia. Non esiste una tabella con il collegamento diretto votante-candidato, ma tempi, log e piccoli numeri possono rendere deducibili alcune scelte. Il formato locale precedente conserva l’associazione diretta nel browser.

### Generazione per il gruppo

La lista importata deve corrispondere alla capienza. Un nome o soprannome identifica una persona solo se univoco. Si può usare anche #numero. La pagina mantiene la bozza in memoria. Solo la conferma chiama `lineup` con ID gara, squadre, revisione e flag `imported`. Con l’importazione, i presenti esclusi tornano in attesa, gli assenti esclusi restano assenti. Senza importazione il server richiede che gli ID coincidano con tutti e soli i presenti. Il salvataggio è atomico.

`team-rules` accetta dal master un elenco di coppie di ID diversi esistenti, con controllo di revisione. La colonna `club.team_rules` è separata da `data`. Solo la lettura del master include `teamRules`. Il Watch e i profili dei giocatori non ricevono le regole. Generazione, scambi e salvataggio verificano le incompatibilità. Anche il comando storico `save` verifica le nuove formazioni della gara aperta. Se nessuna suddivisione è possibile, la proposta si interrompe.

Il generatore considera le ultime otto gare concluse del gruppo, dalla più recente. Per un giocatore contano solo le gare giocate con una riga di gol e assist valida per ciascun partecipante. Sommare per queste gare `0,8 × min(gol, 3) + 0,45 × min(assist, 3)` e dividere per il numero di gare valide più 3. Aggiungere questo valore al rating solo durante la generazione.

Per ogni coppia considerare le sole partite da compagni. Il peso di una gara di indice i nello storico del gruppo è `0,85^i`, partendo da zero. Dividere la somma degli esiti pesati dal lato della coppia per la somma dei pesi più 4. Sommare i valori delle coppie interne a ciascuna squadra una volta sola. Il costo è la differenza assoluta di forza complessiva, più due volte le differenze assolute di numerosità dei tre ruoli definiti, più 1,2 volte la differenza assoluta fra le somme delle coppie. Mantenere il primo presente nei Bianchi ed esplorare tutte le divisioni pari ammesse. Mostrare al massimo dieci soluzioni entro il minimo più 6, ordinate per costo crescente.

## Rinomina dell’accesso

Alla prima sostituzione riuscita della password il client salva in sessionStorage il solo UID per mostrare il benvenuto una volta dopo la ricarica. Confronta questo UID con l’utente attivo. Un link alla partita ha la precedenza. Senza memoria di sessione si usa Account. Tenere il nome corrente evita ogni scrittura su Auth. Al primo accesso si sfrutta l’autenticazione recente. Per le modifiche successive da Account il client verifica la password attuale con Auth e controlla che l’UID corrisponda prima di invocare la funzione. La funzione riceve soltanto il nome e la sessione.

La [funzione nome-utente](../supabase/functions/nome-utente/index.ts) accetta POST autenticato con il solo campo JSON `username`. Ripete la validazione di `loginId`, impone il suffisso tecnico e verifica il token presso Auth prima di leggerne i metodi di autenticazione. Richiede un accesso con password nei 600 secondi precedenti, indirizzo tecnico confermato, UID coincidente e risposta `calcetto('read')` con `gate=null`, `admin=false` e giocatore collegato. Solo per tale UID richiede ad Auth Admin l’aggiornamento dell’indirizzo con conferma tecnica, senza invio di email all’indirizzo fittizio. Non scrive direttamente nelle tabelle Auth o del gruppo. La disponibilità del nome è garantita da Auth al salvataggio. Tradurre in conflitto i codici email_exists, user_already_exists e la violazione di unicità 23505 rilevata su GoTrue v2.177.0, anche se il servizio risponde con HTTP 500. Gli altri errori restano generici. Il vecchio nome può tornare disponibile. Nessun alias permanente.

Risposte principali con campo `code` uguale a `ok`, `taken` per conflitto, `invalid` per formato, `recent` per accesso da ripetere o `denied` per permessi. Se la rete cade dopo la scrittura, rileggere il nome con Auth prima di un altro tentativo. Il client richiede il rinnovo della sessione dopo il cambio.

## Gruppi e profili

Implementazione nel ramo `feat/gruppi-e-profili`. Dipende da [gruppi.sql](../gruppi.sql). L'account Auth resta unico. Un gruppo è una riga di `spogliatoio.club`. Il master ha lo stesso account di gestione per i suoi gruppi e un account distinto per giocare. Ogni riga conserva la propria mappa privata UID → scheda, la rosa, le incompatibilità, le gare, le presenze, la revisione e le preferenze `settings`.

- `name` è il nome del gruppo (1–36 caratteri, unico per master ignorando maiuscole e spazi esterni). `place` è il campo abituale (1–80 caratteri), `time` l'ora locale HH:MM e `day` il giorno da 0 domenica a 6 sabato. Proporre la prima ricorrenza da oggi successiva alla gara precedente. Usare giorni di calendario e conservare la capienza precedente, inizialmente 10. Le modifiche alla singola partita non aggiornano le preferenze e viceversa. Nessuna prenotazione automatica.
- `calcetto` accetta `_club` nel payload. La prima lettura senza ID sceglie la prima iscrizione ordinata per ID. Le scritture senza ID restano legate al gruppo 1 per compatibilità. Una lettura autorizzata aggiunge `club`, `settings` e `clubs` (ID e nome delle sole iscrizioni). Solo il master riceve `linked`, elenco di schede collegate senza UID, e `teamRules`. Il parametro URL `?gruppo=2` indirizza la pagina. Ogni richiesta ricontrolla sessione, attivazione e appartenenza lato server.
- `club-new` con `settings` crea un gruppo vuoto e restituisce l'ID. `club-edit` richiede anche `revision`. `club-add` riceve `pid` di origine e `target` di destinazione. Richiede lo stesso master, blocca entrambe le righe e rifiuta iscrizioni duplicate. Crea una nuova scheda con il solo nome della rosa di origine, rating 50, senza numero, età o avatar. Queste tre operazioni sono riservate al master.
- `profile` opera sulla scheda della sessione. Numero intero 1–99, unico nella rosa. La scheda preparata dal master può essere senza numero. Età intera facoltativa 1–120 in anni, visibile alla rosa e aggiornabile manualmente. Il valore nullo cancella il dato. Il ruolo preferito usa le opzioni esistenti, con porta a rotazione. Il client suggerisce numeri liberi. Il server blocca la riga e controlla la rosa intera anche nelle scritture del master. In caso di conflitto rileggere e scegliere un altro numero.
- `speciality` conta per giocatore i premi di attacco, regia, difesa e porta di tutti i sondaggi conclusi del gruppo (formula 6). Mostra tutte le voci al massimo positivo, anche se il master non accredita bonus. Esclude MVP e lascia vuota la specialità senza premi. La statistica è descrittiva. Rating, calcolo storico del radar e generazione delle squadre sono invariati.
- L'urna usa la chiave composta `(club_id,gara)`. Le chiamate storiche `sondaggio` e `gestisci_polso` puntano al primo gruppo. Gli altri gruppi passano per `calcetto` con `poll` (mid, operation, ballot) o `watch` (operation). Il vecchio voto MVP singolo è riservato al gruppo 1. La chiave privata del Watch risolve la sola formazione autorizzata. Il QR riporta l'ID del gruppo, senza la chiave. Dal secondo gruppo la memoria locale aggiunge `g<ID>:` prima del codice della gara. Il primo mantiene la chiave di memoria precedente.

## Statistiche, riserve e avvisi

Il client 24 introduce il radar aggiornato, il confronto e i premi. La versione 25 richiede i moduli aggiuntivi per le riserve, la provenienza delle formazioni e gli avvisi. Le funzioni pure sono in `stagione.mjs`, `engine.mjs` e `riepilogo.mjs`. Le statistiche usano i dati del solo gruppo attivo. [Dettagli del radar](VALUTAZIONI.md#i-sei-assi).

**Insieme e contro.** Considerare solo gare concluse con entrambi i giocatori in campo. Moltiplicare l’esito dei Bianchi per +1 se la scheda aperta è dei Bianchi, −1 altrimenti. Accumulare separatamente presenze, vittorie, pareggi e sconfitte per stesso colore e colore opposto. Nessun minimo di gare, nessun bonus.

**Equilibrio.** Tra le otto gare concluse più recenti, calcolare la quota con scarto assoluto minore di 2 e la media degli scarti solo sui punteggi numerici. Riportare la copertura. `origin` è `suggested` se viene confermata una proposta senza scambi, `changed` se ci sono scambi o sostituzioni, `unknown` o assente per lo storico senza indicazione. Le gare senza origine restano nel totale. L’analisi è visibile nel menu del master. Le informazioni pubbliche di una gara non contengono le incompatibilità.

**Riserve.** L'ordine della lista incollata propone i primi N titolari e i rimanenti come riserve. Il master modifica la selezione senza scritture. Le riserve già disponibili si conservano in coda se assenti dalla nuova lista. La partita contiene `bench`, elenco ordinato di ID fuori dalle formazioni. La disponibilità in riserva non è una risposta `yes`, non entra in Watch, sondaggio, rating o presenze giocate. Il server blocca la riga del gruppo per ogni modifica.

- `convocazione(gid,mid,richiesta)` con `action=reply`, `pid`, `value=yes|no` accetta il master o il titolare della scheda. Se tutti i posti sono occupati o c'è già una coda, una nuova disponibilità va in fondo. Una seconda conferma mantiene la posizione. La risposta negativa rimuove dalla coda. Un posto libero non promuove automaticamente la prima riserva.
- `action=lineup` accetta solo il master. Richiede `a,b,revision,imported,bench,origin` ed eventualmente `outgoing`. Valida riserve, titolari e uscente. Riusa la conferma protetta di `calcetto` per revisione, capienza, presenze e vincoli. L'uscente diventa assente e il subentrante occupa la stessa posizione. Sulle gare ufficiali complete il comando di cambio gestisce una rinuncia alla volta. Se mancano più persone ricomporre la lista prima di confermare. Il Watch deve ricaricare la rosa.
- Un PNG di formula 6 a sondaggio chiuso mostra i cinque premi per colore, anche in caso di vincitore ripetuto. `closed` indica bonus in attesa, `skipped` solo premi e `applied` punti già comprensivi del solo bonus maggiore. Le bozze escludono la tabella premi. Il PNG non contiene preferenze o ID di account.

**Web Push.** Il service worker `avvisi-sw.js` apre soltanto un URL della PWA con gruppo, gara ed eventuale frammento di voto. Nessuna cache dei profili. La funzione Edge `avvisi` verifica il token tramite Auth e usa internamente `avvisi_privati` con il ruolo di servizio. La chiave privata VAPID è generata al primo controllo di un giocatore e resta nello schema privato. Il browser riceve solo la chiave pubblica. Il client può richiedere stato, attivazione o disattivazione per dispositivo e gruppo. Fino a cinque dispositivi per gruppo e utente. Disattivare prima di uscire da un dispositivo condiviso. La disattivazione rimuove l’iscrizione da quel gruppo e mantiene eventuali altre iscrizioni del dispositivo.

Solo il master può richiedere l'invio per `teams` (squadre ufficiali correnti con presenze coerenti) o `vote` (voto aperto). Il server seleziona gli account attivi in campo e iscritti, senza trasmetterne i nomi. Al massimo un tentativo per tipo, gara e gruppo ogni dieci minuti se ci sono destinatari. Durata massima nel servizio push di un'ora. Sono previsti i servizi Apple, Google FCM e Mozilla. Rifiutare i reindirizzamenti e rimuovere i recapiti scaduti su 404 o 410. Il conteggio indica le accettazioni del servizio, non prova la consegna fisica.

## Barra inferiore su telefono

Fino a 900 pixel CSS dopo l'accesso, la pagina segue l'altezza visibile dinamica. L'intestazione resta visibile e il contenuto centrale ha uno scorrimento indipendente. La barra occupa 66 pixel di pulsanti, un pixel di bordo e lo spazio per il gesto Home. La sua altezza determina anche il limite inferiore del contenuto. Cambiare sezione o aprire una gara riporta il contenuto all'inizio. La schermata di accesso conserva lo scorrimento della pagina.

## Aggiornamento manuale della PWA

Il menu Account mostra la versione caricata e il comando Aggiorna app. Il client verifica con una richiesta senza cache che raggiunga il documento di Undicesimo e, se possibile, sostituisce la pagina corrente con lo stesso percorso e un parametro temporaneo univoco. Il parametro contiene solo istante, sezione, vista della partita e filtro. Al caricamento viene rimosso prima di generare link condivisi. Gruppo e frammento di navigazione restano invariati. In caso di errore durante la verifica resta disponibile il menu. La sessione continua a dipendere da Supabase. Non si cancellano credenziali, preferenze, dati locali o iscrizioni agli avvisi. Il service worker gestisce solo gli avvisi.

## Gestione della rosa e controllo prepartita · versione 29

La funzione pubblica `gestione_rosa` usa i permessi del chiamante. La funzione privata verifica che la sessione appartenga al master attivo del gruppo e blocca la riga del gruppo. La lista restituisce revisione, ID pubblici delle schede collegate, attive e protette, scadenze e tentativi esauriti. UID, credenziali, indirizzi e impronte rimangono privati. Il vecchio elenco rimane disponibile durante il ritorno alla versione precedente.

Le azioni `scollega` e `recupera` richiedono la revisione visualizzata e un solo collegamento alla scheda selezionata. Rifiutare i collegamenti del master, gli utenti condivisi tra più gruppi, gli account sospesi o eliminati e i casi con invito concorrente. Rimuovere la relazione e le iscrizioni push della persona per quel gruppo e incrementare la revisione. Per `recupera` creare contestualmente un invito personale di sette giorni come nella versione 26. Qualsiasi errore annulla la transazione. Conservare account Auth, profilo, presenze, partite e voti. Una scheda già usata per votare non può votare di nuovo dopo il cambio di account.

In prepartita contare solo i presenti della rosa con la stessa abilitazione usata da `fine_gara`. Un invito pendente e una password iniziale non costituiscono un accesso attivo. Controllare che la formazione ufficiale coincida con i presenti, senza doppioni, prima di mostrare l’orario fornito dal server. La soglia resta cinque su dieci. Lo stato di voto aperto prevale se dopo il primo invio gli attivi calano. La schermata è una fotografia al momento dell’apertura. Nessuna presenza o formazione viene salvata.

Il suggerimento avvisi compare ai presenti prima del voto. La chiusura è locale al dispositivo, al gruppo e alla scheda. Il consenso viene richiesto solo su azione esplicita, come nella versione 25.

## Inviti personali

Un solo invito per coppia gruppo e scheda. Solo un master attivo di quel gruppo può chiamare `inviti_master` per elencare, creare, sostituire o revocare. La lista separa i collegamenti dalle scadenze. Il browser genera 32 byte casuali, inserisce il valore esadecimale nel frammento `#invito/` e invia al DB solo l'impronta SHA-256 del testo. Nessuna persistenza del link nell'app. Le scritture richiedono la scadenza precedente per escludere una lista obsoleta. La generazione non crea utenti. Il link vale sette giorni e identifica la scheda unicamente tramite l'impronta conservata sul server.

La funzione Edge riceve token, nome e password personale su HTTPS. Verifica formato, lunghezza e requisiti prima di richiedere al DB una prenotazione tramite RPC riservata al servizio. Nessun parametro per UID, privilegi, scheda o gruppo. Il gruppo nel collegamento serve alla navigazione. Il DB blocca gruppo e invito in ordine, verifica scadenza e disponibilità della scheda e restituisce un UUID per il tentativo. Fino a dodici prenotazioni per link, due minuti di attesa in caso di esito incerto. Un errore di nome già usato libera la prenotazione senza associare utenti esistenti.

La Admin API crea un nuovo utente confermato nel dominio tecnico con quel riferimento in app_metadata. La conferma richiede nome tecnico e riferimento concordi. Nessun uso di user_metadata per autorizzare. Il DB inserisce la mappatura, incrementa la revisione, inserisce il marcatore letterale `personal` per una password già scelta dal titolare ed elimina l'invito nella stessa transazione. Il marcatore è distinto da ogni impronta iniziale dei vecchi account. Se Auth ha creato l'utente e la conferma è andata persa, il tentativo successivo ritrova solo quell'utente e completa la mappatura. Non aggiorna alcuna password. Resta necessario il normale login. La vecchia procedura `#attiva/` mantiene il cambio obbligatorio per i vecchi inviti. Nessuna modifica al calcolo del sondaggio o ai referti.

## Novità e aggiornamento della PWA · v30

Al caricamento e al rientro in primo piano il client verifica la versione numerica dello script nel documento HTML di origine, senza inviare frammenti, credenziali di gioco o parametri del gruppo. Richiesta senza cache con timeout di sei secondi. La navigazione automatica scatta solo per una versione superiore e preserva percorso, gruppo, frammento e sezione. L'avvio subito dopo la sostituzione del documento non innesca un altro controllo. Rete assente o risposta incompatibile lasciano la pagina aperta. Il controllo manuale rimane disponibile.

Accesso, moduli e voto obbligatorio hanno la precedenza. La finestra dei risultati personali precede le note. Il popup delle novità viene segnato come mostrato per account e versione su quel dispositivo. Se l'archiviazione è indisponibile vale per la pagina aperta. Si può rileggere da Account. Le letture da Supabase sono indipendenti dalla verifica della versione e continuano al rientro e ogni quindici secondi in primo piano.

## Procedura di copia separata

Per avvio manuale, segreti della repository, scadenze e prova di ripristino seguire [la procedura R2](COPIE.md). Calendario escluso fino a ripristino riuscito e consenso esplicito.
