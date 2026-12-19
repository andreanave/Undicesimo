# Undicesimo · L’assistente delle tue partite

## Per chi e perché

Ogni settimana un gruppo di amici deve capire chi c’è, dividere le squadre e ricordarsi com’è finita. Le conferme si perdono in chat e i gol restano più impressi dei recuperi. Undicesimo raccoglie queste informazioni e propone due formazioni spiegabili. La decisione finale resta al gruppo.

La priorità è usare il telefono prima del lavoro o a bordo campo. Dopo l’accesso, chi apre una convocazione deve vedere subito quando e dove si gioca e rispondere con un tocco. Chi organizza deve poter registrare anche le conferme ricevute a voce. L’identità visiva richiama il calcio tra amici, con schede ironiche e linguaggio rispettoso.

## Una settimana tipo

| Momento | Chi agisce | Cosa deve poter verificare |
| --- | --- | --- |
| Convocazione | Organizzatore | Data, ora locale, campo, posti e link alla gara corretta |
| Risposte | Giocatore | La sua risposta compare tra le presenze e può cambiare fino al risultato |
| Formazioni | Organizzatore | Nessun escluso o duplicato, turni in porta di sei minuti e rating medi visibili |
| Dopo la partita | Organizzatore | Il master conferma il solo esito o un referto con le azioni della gara |
| Terzo tempo | Partecipante | Può verificare i punti della propria gara e segnalare eventuali errori al master |
| Settimana seguente | Gruppo | Si ritrovano formazioni e statistiche. Risultati recenti e coppie influiscono sulle proposte |

## Decisioni di prodotto

- Ogni gruppo ha un organizzatore e una gara da giocare alla volta. Il campo è una preferenza del gruppo. Cambiarlo per una sera lascia la rosa invariata. Il master può aprire il sondaggio con almeno cinque account giocatore attivi tra i dieci partecipanti. Ogni votante ha una preferenza facoltativa per colore e per premio.
- GitHub Pages offre una distribuzione statica semplice. Supabase è la scelta del proprietario, che già lo conosce. L’obiettivo è restare nei piani gratuiti. Le quote dei fornitori possono cambiare.
- La demo locale mantiene il cambio di identità per le prove. Il sito principale e i vecchi link del gruppo usano Supabase. Il giocatore ritrova il proprio profilo dopo il login da qualsiasi telefono. Le prove locali restano escluse dai dati condivisi. La U con campo e pallone identifica il gruppo dalla schermata Home alle maglie delle figurine e al riepilogo di fine gara. Il blu notte fa risaltare i testi bianchi, il verde indica le azioni principali. Sul telefono si raggiungono Panoramica, Giocatori, Partite e Classifica dalla barra in basso. Sul Watch lo stemma occupa spazio solo durante l’avvio.
- Le figurine valorizzano ogni ruolo e portano ai referti che spiegano i numeri. Il colore indica la posizione, senza assegnare rarità o valore a una persona.
- WhatsApp trasporta il link. Prima di registrare una gara, il master può chiedere conferma con un riepilogo visivo in un solo messaggio. Dopo la conferma la stessa grafica è disponibile ai membri dal risultato. Il mittente conferma l’invio e i destinatari rispondono nell’app. Nessun accesso alla cronologia del gruppo.
- Il rating aiuta a mescolare le squadre. Si parte da 50. Per evitare discussioni sull’attribuzione delle azioni, ogni vincitore guadagna un punto. Nelle nuove gare il pareggio vale zero e la sconfitta sottrae un punto. Gol e assist sono statistiche facoltative. Dal polso si scelgono giocatore e azione senza dettare nomi. Nella demo si provano i giudizi su difesa, parate e gioco di squadra. Gli assist restano facoltativi perché sono difficili da annotare durante il gioco. Altezza e peso sono facoltativi e visibili agli iscritti. Raccoglierli solo con il consenso della persona.
- I pesi delle statistiche sono un punto di partenza. Prima di cambiarli confrontare più gare e ascoltare anche chi gioca in porta o in difesa. La valutazione non misura il valore personale.

## Identità nel gruppo

Il nome di accesso e la password seguono la persona. Maglia, nome in campo, età facoltativa, ruolo, avatar e carriera appartengono alla singola rosa. Il master gestisce le iscrizioni. La configurazione guidata mostra il gruppo già assegnato. Il giocatore sceglie i dettagli senza dover richiedere un altro invito. Le specialità raccontano i premi di reparto più frequenti. Non si aggiungono punti alla classifica.

## Passaggio dalla demo al gruppo

Il flusso parte dal link della gara in WhatsApp. Il master propone la data successiva a cadenza settimanale, prepara un promemoria collettivo e confronta le formazioni in privato. Può scambiare due avversari e sceglie quando pubblicare le squadre. Il Watch con link fisso riceve la formazione salvata alla successiva apertura. Dopo l’accesso con nome utente e password il partecipante ritrova la scheda della gara. Un eventuale avviso PWA richiederà installazione e consenso dove previsti, più un servizio di invio. Conservare il link come accesso principale.

I [due accessi dell’organizzatore](ACCESSI.md) separano gestione e partecipazione. L’account master gestisce le partite. Il secondo account usa la scheda personale esistente senza privilegi sportivi. Questa scelta sostituisce l’ipotesi di un solo UID con due ruoli. Ogni attivazione include un link privato casuale perché la password iniziale concordata è prevedibile. Il cambio della password è obbligatorio anche per il master. Dopo questo passaggio chi gioca deve poter conservare il nome di accesso assegnato o sceglierne un altro, poi scegliere un nome sulla maglia e creare il proprio avatar o rimandare. Il nome di accesso rimane separato dal soprannome visibile al gruppo. Il nome usato nel gruppo rimane riconoscibile anche quando cambiano le credenziali.

### Prova del voto di fine gara

Il server verifica l’identità e l’appartenenza alle formazioni, accetta una sola scheda per persona e riserva la chiusura al master. I premi si pubblicano alla chiusura. La classifica varia solo con una seconda decisione esplicita. Evitare di conservare i collegamenti tra votanti e candidati. Prima del rilascio verificare accessi concorrenti, revoca, voto duplicato e possibili deduzioni in gruppi piccoli.

Il master registra i gol e gli assist. Il sondaggio del gruppo propone cinque domande con due scelte facoltative per domanda. Si votano MVP, miglior difensore, miglior attaccante, miglior regista e miglior portiere. Sono azioni osservate in partita, anche durante i turni in porta. La scelta per colore dà spazio anche a chi ha perso. Con quattro compagni selezionabili e cinque premi, imporre un nome diverso ogni volta costringerebbe a saltare almeno una voce. Si possono premiare più qualità della stessa persona. La regola concordata per la prova limita l’effetto in classifica al singolo bonus più alto per gara, al massimo mezzo punto contro un punto per la vittoria. Dopo le prime partite, verificare con il gruppo la durata del voto e la distribuzione dei premi. La demo conserva le sue domande originali.

Il [grafico delle caratteristiche](VALUTAZIONI.md) aiuta a capire perché due persone con lo stesso rating possono essere complementari. Si usano solo gol e premi osservabili. Le impressioni sullo scatto e sulla resistenza restano distinte. L’eventuale impiego delle caratteristiche nella generazione delle squadre va verificato quando ci sarà abbastanza storico.

La personalizzazione dell’avatar evita di raccogliere fotografie. Ogni giocatore comincia in incognito. Il punto interrogativo lascia posto al ritratto solo quando il giocatore lo salva. Nella demo si può selezionare qualsiasi profilo locale. I comandi per personalizzarlo appaiono solo sulla scheda attiva. Questa selezione serve a simulare l’esperienza di ogni giocatore. Il codice della modalità condivisa prevede una scrittura limitata al proprio ritratto, soprannome e descrizione con controllo lato server, separata dalle modifiche a ruolo, rating e dati della gara.

### Come si personalizza il ritratto

Le opzioni di [Memoji](https://support.apple.com/it-it/111115), [Avataaars](https://www.dicebear.com/styles/avataaars/) e [Adventurer](https://www.dicebear.com/styles/adventurer/) hanno suggerito di separare tratti del viso, espressione, accessori e abbigliamento. I disegni sono SVG originali generati sul dispositivo. Nessun dato del gruppo viene inviato ai siti di riferimento.

Il giocatore compone il proprio avatar a partire dai singoli dettagli. La galleria separa le lunghezze e permette di confrontare le acconciature sullo stesso volto. I look completi preimpostati sono stati rimossi su richiesta del gruppo.

## Spunti da Fubles

Le [domande frequenti di Fubles](https://www.fubles.com/it/pages/faq) descrivono un servizio per organizzare partite e trovare giocatori in zona. Per una rosa già formata è utile soprattutto risolvere i forfait. La demo consente il cambio manuale all’interno della rosa, conservando il resto delle formazioni. Non c’è un collegamento con Fubles né una ricerca pubblica di giocatori.

Per il gruppo teniamo distinti il rendimento sportivo, la costanza e i ricordi della serata. Il rating serve per formare le squadre. I titoli valorizzano le presenze anche di chi segna poco. I premi da spogliatoio sono facoltativi e chiusi inizialmente per mantenere rapido il voto. I segni del volto si possono combinare e rimangono quando si prova un look diverso. Gli accessi sono attivi. I pagamenti restano sospesi.

## Idee da valutare con il gruppo

| Possibilità | Problema da verificare prima di svilupparla |
| --- | --- |
| Quota campo e PayPal | Dopo il voto, valutare un collegamento per pagare e un riepilogo riservato all’organizzatore. Tenere pagamenti e punteggi indipendenti |
| Lista di attesa automatica | Quanto spesso superiamo i posti? Chi ha precedenza? |
| Correzione dopo la chiusura | Come gestire voti e rating già pubblicati dopo una modifica? |
| Ulteriori riconoscimenti | Si riesce a compilare il referto da telefono senza allungare il dopo partita? |
| Lettura delle risposte WhatsApp | Verificare supporto ufficiale per il gruppo, autorizzazioni, consenso e costi prima di prometterla |

Queste idee sono ancora aperte. Non sono incluse nella prima versione.

### Idee per il gruppo dopo la prova del voto

Undicesimo è pensato per gruppi privati che si organizzano su WhatsApp e giocano ogni settimana. La priorità è formare squadre equilibrate e lasciare al gruppo un ricordo della partita con meno lavoro possibile. Il ramo gruppi consente al master di gestire più rose indipendenti. Restano fuori ambito la distribuzione commerciale e le competizioni fra gruppi.

La [presentazione pubblica di DeciMatch](https://decimatch.live/#gioca) mostra intese e rivalità, formazione della settimana, lista di attesa e riepiloghi di lega. La [scheda su App Store](https://apps.apple.com/it/app/decimatch/id6798352113) descrive anche l’andamento della carriera. Sono riferimenti pubblici. I criteri qui sotto sono proposte per Undicesimo, ancora da scegliere e sviluppare.

1. **Equilibrio delle partite, solo master.** Mostrare quante gare con punteggio noto finiscono in pareggio o con un gol di scarto, indicando anche la copertura. Esempio inventato su otto gare, sei con risultato numerico e due con solo esito. Se quattro sono combattute, mostrare “4 su 6 · 2 senza punteggio”. Prima di confrontare le proposte del generatore con le scelte manuali, registrare se la formazione finale è rimasta quella suggerita o è cambiata. Lo storico senza questa informazione resta senza attribuzione. Lo scarto è un indizio, da solo non dimostra l’efficacia del generatore.
2. **Insieme e contro, sulla figurina.** Scegliere un compagno e leggere separatamente partite, vittorie, pareggi e sconfitte da compagni e da avversari. Bastano le formazioni finali e l’esito. Mostrare sempre il numero di partite e rinviare i primati con pochi dati. Il generatore considera già le coppie. Evitare doppi pesi, ulteriori punti e qualsiasi riferimento alle regole private.
3. **Il mercoledì in una foto.** Estendere il riepilogo da condividere a mano su WhatsApp con i premi pubblicati per colore. Una persona può vincere più coccarde. Mostrare i bonus soltanto dopo la decisione del master e segnalare se sono ancora in attesa. Niente voti individuali o azioni mancanti presentate come zeri.
4. **Riserve in ordine di disponibilità.** Se la lista supera dieci, proporre al master di distinguere titolari e riserve in anteprima. In caso di rinuncia riutilizzare il cambio esistente e ricontrollare i vincoli prima della conferma. Nessuna promozione automatica basata sul solo ordine della chat.

Le idee riutilizzano i referti e le preferenze raccolte. Per ora restano rinviati cassa e pagamenti. Non serve aggiungere altre domande, una bacheca da gestire o una seconda competizione.
