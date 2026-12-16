# Registrare le azioni da Apple Watch

Per provare senza Mac inizia da [Segnapunti di prova](https://andreanave.github.io/Undicesimo/polso.html). Ha dieci nomi di esempio e non comunica con il gruppo. Sia il gol sia l’assist incrementano di uno il rispettivo conteggio. In classifica conta esclusivamente la vittoria.

## 1. Pagina da Messaggi

1. Da iPhone copia il link della prova e invialo a te stesso in **Messaggi**. Verifica che il messaggio compaia sull’orologio. In alternativa usa un messaggio di posta che puoi aprire sul Watch.
2. Sull’orologio tocca il link. Se il lettore si apre in modalità di lettura, prova la visualizzazione del sito. Verifica che appaiano i pulsanti.
3. Tocca un nome e poi **Gol**. Ripeti con un compagno e **Assist**. Il punteggio aumenta solo al gol.
4. Se scegli il nome sbagliato usa **← Indietro**. La **X** di Messaggi in alto a sinistra chiude la pagina. La pagina web non può intercettarla.
5. Se hai già registrato l’azione, scorri sotto **Riepilogo** e tocca **Annulla**. Verifica nome e azione. **← Indietro** conserva i dati. Per rimuovere soltanto l’ultima azione aspetta che si attivi **Sì, annulla** e toccalo. Per ripulire la prova vai in **Riepilogo → Azzera dati → Sì, azzera tutto**.

### Prova con Allenamento attivo

1. Prima di giocare avvia un allenamento sul Watch, apri il link di prova da Messaggi e registra un gol. Prendi nota del punteggio.
2. Abbassa il polso, aspetta un minuto e sollevalo. Se ricompare Allenamento, premi rapidamente due volte la Digital Crown per aprire le app recenti. Seleziona **Messaggi**. Se manca dalle recenti, aprila dall’elenco delle app.
3. Controlla se ritrovi la pagina e il punteggio. Prova a segnare un assist e verifica il conteggio nel riepilogo. Torna ad Allenamento dalle app recenti e verifica che la sessione sia ancora in corso.

La prova da Messaggi sul Series 11 ha mostrato che è possibile ritrovare la pagina dopo aver abbassato il polso. Il comportamento durante un allenamento è ancora da verificare. Se i conteggi spariscono, passa alla soluzione con Comandi Rapidi prima della partita. Il browser integrato può sospendere le pagine o eliminare la memoria locale. Serve una connessione per il primo caricamento. La pagina non gestisce lo schermo in background.

### Partita con le tue formazioni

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
