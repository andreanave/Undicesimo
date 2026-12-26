# Registrare le azioni da Apple Watch

## Versione 36.6 · voci della telecronaca

In Modalità Stadio scegli **Prepara telecronaca completa** prima di attivare l’audio. Le 27 frasi comprendono anche pareggio, sorpasso, rimonta, doppietta e tripletta. Dopo l’attivazione usa **Prova pareggio**. Per i nomi dei portieri scegli anche **Prepara i cambi con i nomi**. Le registrazioni personali hanno la precedenza.

## Versione 36.5 · registro delle azioni e audio

Con squadre confermate apri **Modalità Stadio** sul telefono e usa il nuovo link privato di sessione sul Watch. Chi lo possiede può inviare comandi e azioni alla bozza. Tienilo per te. Il link fisso rimane indipendente. Attiva l’audio e avvia il cronometro. Su iPhone controlla **Bozza salvata** dopo il primo gol. Se sul polso leggi **Da sincronizzare**, riapri la pagina del Watch con il telefono in primo piano e attendi prima di terminare. Il registro indica il minuto del tocco. In pausa o senza timer recente compare un trattino.

Alla fine scegli **Controlla referto Watch** oppure **Referto** sullo stesso telefono. Verifica le azioni prima di confermare. Il registro è locale e si perde cancellando i dati del sito. Conserva il QR di riserva per i conteggi. Un cambio di formazione crea un altro registro.


## Versione 36.4 · un cambio per entrambe le squadre

Prima di iniziare prepara i cambi con i nomi se vuoi sentirli. Attiva l’audio e usa Prova cambio. Il fischio di cambio è più grave e più tenue di quello iniziale. Per sentire solo la frase con i due nomi seleziona **Solo voce ai cambi con nomi pronti**. Se manca la voce del turno resta il fischio. Le prove sono disponibili prima della gara o in pausa. A 55 minuti e a fine gara senti la telecronaca solo se preparata. Non serve cambiare impostazioni Bluetooth.

## Cronometro della sessione privata

Dal telefono apri la modalità Stadio e attiva l’audio. Invia solo a te il link privato appena copiato e tieni il pannello aperto. Il link fisso serve al segnapunti indipendente. Sul Watch attendi Pronto e prova Stadio · Timer, Inizia, Pausa e Riprendi. Verifica il tempo anche sul telefono. Ricevuto indica che il telefono ha risposto. In caso di attesa controlla la rete e che la sessione sia ancora quella del link. A 5:45 il preavviso è visivo, a 6:00 ascolta un solo cambio. Prova al risveglio del polso e alla fine usa Termina e Ferma lo stadio. Controlla la bozza prima di confermare. Se manca un’azione recupera i totali con il QR.

Per provare senza Mac inizia da [Segnapunti di prova](https://andreanave.github.io/Undicesimo/polso.html). Ha dieci nomi di esempio e non comunica con il gruppo. Sia il gol sia l’assist incrementano di uno il rispettivo conteggio. Per i nuovi referti conta l’esito della squadra (+1, 0, −1). Il master salva il risultato da iPhone.

## Link fisso

Il link fisso è facoltativo. Con il comando rapido già funzionante basta sostituire l’URL della prova una volta sola. Chi conosce il link può leggere anche le formazioni future fino alla revoca. Conservalo nel comando personale. Evita la condivisione del comando, gli screenshot del link e l’invio in chat.

### Configurazione una tantum

1. Nel progetto Supabase che contiene il gruppo già attivo, apri **SQL Editor → New query**. Copia tutto [polso.sql](../polso.sql) e premi **Run**. È sufficiente questo file. Lo script si può ripetere e conserva l’eventuale collegamento esistente. Su un progetto vuoto completa prima la [configurazione di base](ACCESSI.md).
2. Su iPhone entra in Undicesimo come master e apri **Account → Link fisso Apple Watch → Crea link privato → Copia link fisso**. Il link è visibile solo in questa schermata. Se lo perdi, **Sostituisci link** invalida quello precedente. **Revoca link** blocca le nuove richieste. Una pagina già caricata può conservare la formazione fino alla chiusura.
3. In **Comandi Rapidi** apri i tre puntini di Undicesimo e incolla il link completo nel campo URL, mantenendo l’azione che visualizza la pagina web. Salva. Se parti da zero, crea un comando con **URL** seguito dall’azione per mostrare la pagina web. In **Dettagli** abilita **Mostra su Apple Watch** e scegli Undicesimo tra le complicazioni di Comandi Rapidi sul quadrante. Vedi la [guida Apple](https://support.apple.com/it-it/guide/shortcuts/apd5888b0858/ios).
4. Genera le squadre nell’app e apri il comando sul Watch con una connessione attiva. Controlla entrambe le colonne. Se la pagina era rimasta aperta su una gara precedente, scegli **Riepilogo e QR → Aggiorna squadre** dopo aver trasferito i vecchi conteggi. La pagina non sostituisce le squadre mentre giochi.
5. Registra le azioni sempre sullo stesso dispositivo. Per tornare alla gara tocca Undicesimo sul quadrante. A fine partita usa il QR come descritto sotto. Il master controlla e salva la bozza su iPhone.

### Se la formazione non compare

- **Nessuna gara aperta** indica una partita chiusa o assente. Crea la nuova gara.
- **Squadre da preparare** indica che mancano le formazioni o le presenze sono cambiate. Verifica e rigenera le squadre da master.
- **Link non valido o revocato** richiede di verificare il collegamento nel comando. Se serve, sostituiscilo dal master.
- Se manca la connessione, riprova appena torna la rete. Non chiudere una pagina funzionante con azioni da trasferire. Se cambi formazione si apre un registro diverso.

La prova con Comandi Rapidi sul Series 11 ha confermato il ritorno alla pagina dimostrativa e la persistenza dei conteggi durante l’allenamento. Il master ha confermato sul Series 11 anche l’apertura del link generato tramite il comando rapido dal quadrante. Conservare il comando esistente. Per la PR 17 resta da verificare che lo stesso link mostri le nuove formazioni confermate e che il QR riporti la bozza corretta su iPhone.

## 1. Pagina da Messaggi

1. Da iPhone copia il link della prova e invialo a te stesso in **Messaggi**. Verifica che il messaggio compaia sull’orologio. In alternativa usa un messaggio di posta che puoi aprire sul Watch.
2. Sull’orologio tocca il link. Se il lettore si apre in modalità di lettura, prova la visualizzazione del sito. Verifica che appaiano i pulsanti.
3. Tocca un nome e poi **Gol**. Ripeti con un compagno e **Assist**. Il punteggio aumenta solo al gol.
4. Se scegli il nome sbagliato usa **← Indietro**. La **X** di Messaggi in alto a sinistra chiude la pagina. La pagina web non può intercettarla.
5. Se hai già registrato l’azione, scorri sotto **Riepilogo** e tocca **Annulla**. Verifica nome e azione. **← Indietro** conserva i dati. Per rimuovere soltanto l’ultima azione aspetta che si attivi **Sì, annulla** e toccalo. Per ripulire la prova vai in **Riepilogo → Azzera dati → Sì, azzera tutto**.

### Prova con Allenamento attivo

1. Prima di giocare avvia un allenamento sul Watch, apri il link di prova da Messaggi e registra un gol. Prendi nota del punteggio.
2. Abbassa il polso, aspetta un minuto e sollevalo. Dal quadrante usa la complicazione **Messaggi**. Nella griglia dinamica le icone possono cambiare posizione. Se serve ruota la Digital Crown nella griglia per vedere tutte le app.
3. Controlla se ritrovi la pagina e il punteggio. Prova a segnare un assist e verifica il conteggio nel riepilogo. Torna ad Allenamento dal quadrante e verifica che la sessione sia ancora in corso.

La prova da Messaggi sul Series 11 ha mostrato che è possibile ritrovare la pagina dopo aver abbassato il polso. Se i conteggi spariscono, passa alla soluzione con Comandi Rapidi prima della partita. Il browser integrato può sospendere le pagine o eliminare la memoria locale. Serve una connessione per il primo caricamento. La pagina non gestisce lo schermo in background.

### Link per una sola partita

1. Con il profilo master su iPhone verifica le presenze e le squadre. Da **Squadre → Apple Watch · Segnapunti** usa **Condividi link privato** oppure **Copia link**. Per la prova sul telefono c’è anche **Prova sul telefono**.
2. Invia a te stesso il link appena generato. Ogni nuova gara o modifica delle formazioni richiede un nuovo link. Il link contiene i nomi della rosa delle due squadre. Chi lo riceve può leggerli. Non contiene credenziali e non abilita la scrittura in Supabase.
3. Aprilo dall’orologio. Verifica i nomi sul display prima di giocare. Dopo un gol tocca chi ha segnato e **Gol**. Per l’assist, se certo, tocca il compagno e **Assist**. Ogni dispositivo conserva una copia locale indipendente. Registra le azioni su un dispositivo soltanto.
4. Alla fine tocca **Riepilogo e QR → Mostra QR**. Inquadra il codice con Fotocamera su iPhone e apri il collegamento. Se serve, accedi come master. Il codice trasferisce i conteggi in una bozza della partita attiva. In caso di errore di lettura usa i totali sullo schermo per la trascrizione manuale.
5. Ricontrolla nomi, assist ed esito. Puoi usare **Condividi bozza** oppure **Salva referto**. Se i conteggi sono incompleti, chiudi la bozza e scegli **Squadre → Referto → Solo esito**. Seleziona chi ha vinto o il pareggio. Solo il salvataggio del master aggiorna la classifica.

Il QR è disponibile soltanto con una gara vera. Il codice della formazione permette di intercettare una gara diversa, ma non autentica chi ha segnato. I contatori arrivano a 99 per voce e giocatore. La somma degli assist di una squadra non può superarne i gol. Il controllo finale è nel referto. Conserva i conteggi fino alla verifica. Usa **Azzera dati** sull’orologio dopo il salvataggio.

## 2. Comandi Rapidi senza dettatura

È l’alternativa se il browser del Watch non mantiene la pagina. La configurazione è manuale e richiede solo iPhone e Apple Watch. I nomi delle azioni possono variare con la versione del sistema.

1. In **Promemoria** su iPhone prepara una lista **Azioni calcetto** sincronizzata con l’orologio. Spunta o archivia prima le azioni delle gare precedenti.
2. In Undicesimo apri **Squadre → Apple Watch · Segnapunti → Alternativa con Comandi Rapidi → Copia i nomi**.
3. In **Comandi Rapidi** su iPhone premi **+** e chiama il comando **Segna azione**. Aggiungi l’azione **Testo** e incolla i nomi, uno per riga. Aggiorna il testo a ogni cambio di formazione.
4. Aggiungi **Dividi testo** per nuove righe, poi **Scegli dall’elenco** con selezione singola. Usa **Imposta variabile** per chiamare il risultato **Giocatore**.
5. Aggiungi **Scegli dal menu** con due voci, **Gol** e **Assist**. Nel ramo Gol aggiungi un’azione **Testo** con la parola Gol, uno spazio e la variabile Giocatore. Nel secondo ramo fai lo stesso con la parola Assist. Inserisci la variabile dall’editor.
6. Dopo **Fine menu** aggiungi **Aggiungi nuovo promemoria**. Usa il risultato del menu come titolo e **Azioni calcetto** come lista. Disattiva la richiesta di conferma dell’azione se disponibile. Fai una prova su iPhone per autorizzare l’accesso.
7. Nei dettagli attiva **Mostra su Apple Watch**. Apri **Comandi Rapidi** sul Watch o associa il comando a una complicazione del quadrante compatibile. Lancia il comando per ogni azione, scegli il nome e poi la voce. Controlla la sincronizzazione prima della gara.

Per trasferire le azioni puoi creare un secondo comando su iPhone. Usa **Trova promemoria** nella sola lista Azioni calcetto, incompleti e della partita corrente. Estrai i titoli, combinali con righe nuove e copiali negli appunti. In Undicesimo apri **Referto → Inserisci anche gol e assist → Importa appunti o Comandi Rapidi**. Incolla le righe, tocca **Verifica appunti** e controlla prima di sostituire i conteggi.

```text
Gol Leo
Assist Sam
Gol Gio
```

Per correggere un errore rimuovi il promemoria corrispondente prima di importare. Una riga ripetuta vale una seconda azione. Riferimento Apple per [Comandi Rapidi su Apple Watch](https://support.apple.com/it-it/guide/watch/apd99050d435/watchos).

## 3. App watchOS

Il [prototipo SwiftUI](../watchOS/README.md) offre selezione, gol, assist, annullamento e conteggi locali. Richiede compilazione e firma Apple. Non è un’app installabile dal sito. Senza Mac personale un’altra persona con l’ambiente Apple può preparare una versione firmata per [TestFlight](https://developer.apple.com/testflight/). Nessuna build è stata inviata.

Per una scorciatoia da quadrante si può anche provare un browser per Watch con segnalibri, ad esempio [µBrowser](https://apps.apple.com/it/app/id1590622755). È a pagamento e la scheda segnala supporto JavaScript limitato. Prima verifica la soluzione gratuita. Non è richiesta alcuna app a pagamento per la pagina web.
