# Come leggere il valore di un giocatore

**Gruppo online** · Nella versione 6 ogni vittoria vale +1, il pareggio 0 e la sconfitta −1. Nella versione 5 la sconfitta continua a valere 0. Per questi due formati le azioni individuali contribuiscono alle statistiche e al bilanciamento delle squadre.

**Storico** · I referti di versione 4 assegnano +1 per vittoria, 0 per pareggio e −1 per sconfitta. Ogni gol vale +0,5 fino a +1,5 per giocatore. Ogni assist confermato vale +0,25. Il formato sperimentale di versione 3 conserva le sue coccarde.

Due giocatori con lo stesso rating possono dare contributi diversi. Il rating serve alla composizione delle squadre. Il grafico a sei assi mostra in quali aspetti un giocatore si è distinto nelle gare recenti. I valori sono una proposta per il gruppo, da verificare sul campo.

## Riferimenti consultati

| Fonte pubblica | Che cosa descrive | Idea per Undicesimo |
| --- | --- | --- |
| [Fubles, domande frequenti](https://www.fubles.com/it/pages/faq) | Il livello va da 0 a 100, parte da 60 e cambia partita per partita. Tra i fattori indicati compaiono risultato, voti, loro affidabilità e quotazioni della partita. Si votano compagni e avversari. | Partenza comune a 50 come scelto dal gruppo. Verificare in futuro se con pochi voti serva una soglia per assegnare le coccarde. |
| [TeamStats, statistiche individuali](https://www.teamstats.net/analyse/track-player-performance) | I referti aggiornano presenze, gol, assist e valutazioni. Le schede includono grafici, premi e collegamenti alle partite. | Riutilizzare il referto per spiegare i valori, senza una seconda raccolta di dati. |
| [EA Sports FC, esempio di scheda](https://www.ea.com/games/ea-sports-fc/ratings/player-ratings/kylian-mbappe/231747) | La scheda mostra una valutazione generale e attributi distinti. Accelerazione e velocità di sprint sono nella velocità, la resistenza nella fisicità. | Distinguere chi scatta più rapidamente da chi mantiene la corsa per tutta la gara. |
| [Konami, guida a eFootball](https://www.konami.com/efootball/it/page/overview) | I punti progresso possono essere assegnati automaticamente per massimizzare la valutazione generale oppure manualmente per sviluppare statistiche specifiche. | Mostrare come si sviluppano le singole qualità e lasciare al giocatore la personalizzazione del profilo estetico. |

Le pagine descrivono i prodotti. Non forniscono una formula completa e trasferibile al calcetto. Pesi, domande e grafico sono scelte di Undicesimo.

## Ruolo effettivo

La preferenza è una scelta personale. Per stimare il ruolo effettivo servono almeno tre gare valutate tra le ultime otto considerate dal grafico. La soglia iniziale limita le conclusioni ricavate da una serata sola. Una partita con il solo esito e senza premi non conta verso questa soglia.

Confrontiamo i valori visibili di Attacco, Regia, Difesa e Porta. Se il valore massimo supera 50 e appartiene a un solo reparto, quel reparto determina il ruolo effettivo. A parità in testa, senza crescita o con dati insufficienti, mostriamo «Da definire». La scheda indica il progresso verso le tre gare oppure la voce decisiva e il suo valore. Il rating generale misura il rendimento complessivo e non distingue i reparti. Velocità e Resistenza sono trasversali. Nessuno di questi tre valori scioglie le parità.

| Voce prevalente | Ruolo effettivo |
| --- | --- |
| Attacco | Attaccante |
| Regia | Centrocampista |
| Difesa | Difensore |
| Porta | Portiere |

Esempio con tre gare valutate e tre premi di difesa. La Difesa sale a 80. Se le altre voci restano a 50, il ruolo effettivo è Difensore. Il ruolo preferito può restare Centrocampista. Il calcolo è descrittivo, senza punti aggiuntivi o cambi delle squadre e dei turni in porta.

## I sei assi

Considerare le ultime otto gare valutabili del giocatore in ordine di data decrescente. Una gara di formula 6 entra se ha punteggio e conteggi di gol e assist validi per tutti o se ha premi pubblicati. I due segnali sono indipendenti. Una gara con il solo esito, senza premi, non consuma un posto. Le gare storiche di formula 3 con voto pubblicato continuano a usare le coccarde originali.

| Voce | Informazione usata nelle gare di formula 6 | Incremento per la gara più recente |
| --- | --- | --- |
| Attacco | Gol su tabellino completo e premio Attaccante | 4 a gol fino a tre gol, più 12 per il premio |
| Regia | Assist su tabellino completo e premio Regista | 4 ad assist fino a tre assist, più 12 per il premio |
| Porta | Premio Portiere | 12 |
| Difesa | Premio Difensore | 12 |
| Velocità e resistenza | Nessuna misura nelle nuove gare | Nessun incremento |

Il grafico parte da 50 e arriva a 99. Ogni gara precedente pesa il 18% in meno. Arrotondare dopo la somma. Due premi Difensore consecutivi valgono 50 + 12 + 12 × 0,82 = 71,84, arrotondato a 72. Toccando un’etichetta si leggono le informazioni disponibili. Un 50 può significare storico assente, nessuna preferenza, parità o nessun premio. Le vecchie coccarde Scatto e Polmoni d’acciaio restano leggibili nel formato 3.

Gli indicatori sono descrittivi. I premi di reparto compaiono anche senza bonus. L'MVP resta in bacheca. Nei referti storici il master può applicare il bonus più alto per giocatore una sola volta. Nella v30 in preparazione i referti con regola majority-sum sommano una sola volta tutti i bonus confermati (+0,50 per MVP e +0,25 per reparto). Il grafico non modifica la classifica o il bilanciamento. In futuro confrontare la copertura dei dati e l'equilibrio su un campione di gare prima di modificare i pesi.

## Premi e coccarde · proposta v30

Il premio di squadra incide sulle abilità secondo le regole della scheda e può dare bonus se il master li approva. La coccarda evidenzia un premio sulla figurina senza modificare alcun calcolo. Esempio con maggioranze di 6 su 9 e 5 su 8 nella stessa categoria, una per squadra. Entrambi hanno la coccarda. Se il secondo riceve 4 su 8 e il master gli conferma il premio, la coccarda resta al primo. [Calendario e TOTM](SPECIFICHE.md#esito-personale-e-coccarde).
