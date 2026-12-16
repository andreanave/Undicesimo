# Registro del progetto

## Referto rapido e giudizi · `feat/referto-rapido`

- Base 50 per tutti e rotazione ogni sei minuti. Rimosso il vincolo dei portieri fissi. Le nuove gare usano solo gol e giudizi per le prestazioni individuali. Gli assist restano facoltativi per ridurre il lavoro a bordo campo.
- Contatori con bozza, importazione di testo dettato, preferenze per tre categorie e verifica dei gol discordanti. Categorie e coefficienti sono una proposta per la demo. Il link al voto richiede lo stesso browser. Nessun accesso condiviso o invio push.
- Migrazione locale unica con copia precedente. La [guida di continuità](docs/CONTINUITA.md) descrive il recupero. Nessuna modifica lato Supabase.
- Verificati calcoli, rotazione, dichiarazioni, compatibilità, importazione ed errori con Node. In Chromium verificati migrazione, bozza, link al voto, due profili, chiusura e storico. Controllate larghezze di 320, 390 e 1280 px. Restano da provare la dettatura reale su Apple Watch e il flusso su iPhone.

## Rosa e squadre ufficiali · 16 dicembre 2026 · `feat/rosa-bianchi-neri`

- Caricati 19 profili con maglie numerate e due squadre da cinque. Il collegamento al campo è disponibile nell’intestazione e nel messaggio WhatsApp. Le etichette delle squadre sono aggiornate fino al referto e alla votazione.
- Nessun risultato precedente. Tutti partono da 75 in attesa di concordare il punteggio. Il profilo di chi apre il sito va scelto esplicitamente.
- La nuova chiave locale lascia intatte le prove precedenti. Per il ripristino ripubblicare la versione della PR #3. Il database remoto rimane inattivo.
- Verificati con Node composizione, numeri e storico vuoto. In Chromium controllati il passaggio dalla vecchia memoria, la partita, i due colori, i nominativi distinti, la condivisione senza invio, il referto e il voto locale.

## Figurine e statistiche · `feat/figurine-giocatori`

- Obiettivo. Provare le schede da cellulare senza account. Il ramo parte dalla demo pubblica e lascia separata la PR #2.
- Cambiamenti. Album con quattro colori di ruolo, filtro e ordinamenti. Ogni profilo riporta il bilancio completo, la variazione del rating e fino a cinque referti recenti.
- Dati. Nessun nuovo campo, nessuna migrazione e nessun cambio dei pesi del rating. I dati rimangono nel singolo browser. Per tornare alla versione precedente ripristinare il codice della demo senza cancellare la memoria locale.
- Verifiche. Test Node di storico, ruoli, MVP, squadre e rating. Prova in Chromium a 320, 390 e 1280 px con dati fittizi, filtri, riapertura del link e navigazione ai referti. Resta la prova su un telefono fisico.

## Prima versione · Demo pubblicata con la PR #1

Ramo iniziale `feat/prima-versione`. La descrizione si riferisce ai file del ramo. Controllare separatamente lo stato di pubblicazione.

- Obiettivo. Riunire convocazioni, formazioni e storico in un’app utilizzabile da telefono.
- Scelte. Nome definitivo Undicesimo, sottotitolo L’assistente delle tue partite. Supabase sostituisce l’ipotesi iniziale Firebase. Le credenziali Google e il voto condiviso passano da Supabase. La demo conserva dati fittizi nel browser.
- Comportamento. Proposta di squadre su ruoli, rating e coppie. Referto individuale, votazione e classifica. WhatsApp apre un messaggio da inviare manualmente.
- Compatibilità. Restano i nomi tecnici `spogliatoio-v1` e `spogliatoio`. Per una nuova installazione seguire il README. Nessuna importazione automatica dalla demo.
- Verifiche. Test Node sul calcolo, prova in Chromium con larghezze da telefono e desktop, verifica locale della funzione SQL con utenti simulati. Il test locale non copre il servizio OAuth reale.
- Ancora da provare. Distribuzione Pages, accesso Google su un progetto Supabase configurato e ciclo completo con due telefoni. Vedere la [guida di continuità](docs/CONTINUITA.md).

Per le prossime modifiche aggiungere una voce sopra questa. Indicare ramo o PR, motivazione, cambiamenti, impatto sui dati, verifiche svolte, rischi residui e prossimo passo. Alla pubblicazione aggiungere data e riferimento alla versione distribuita.
