# Specifiche della prima versione

Questo documento descrive il comportamento attuale. Le regole di calcolo valgono anche per una riscrittura in un altro linguaggio. Il [caso di prova](esempio.json) contiene solo dati inventati.

## Componenti e dipendenze

| Percorso | Responsabilità |
| --- | --- |
| [index.html](../index.html), [style.css](../style.css), [art.js](../art.js) | Pagina, navigazione adattiva, illustrazioni e avatar. Fino a 900 px presenze e squadre occupano schede distinte |
| [app.js](../app.js) | Pagine, moduli, validazione, convocazioni, condivisione e registrazione della gara |
| [engine.mjs](../engine.mjs) | Calcoli ripetibili a partire dallo storico e creazione dei dati dimostrativi |
| [store.js](../store.js) | Stato locale oppure autenticazione, lettura e scrittura tramite Supabase |
| [config.js](../config.js) | Selezione della modalità, URL e chiave pubblicabile |
| [supabase.sql](../supabase.sql) | Tabelle private, diritti e funzione PostgreSQL |
| [engine.test.mjs](../engine.test.mjs) | Test automatici delle regole |

Il browser carica moduli JavaScript senza compilazione. Servono HTTPS o localhost per le funzioni che richiedono un contesto sicuro, fra cui la creazione di UUID. Il collegamento a una gara usa il frammento `#ID_GARA`. In assenza di una gara valida si apre quella attiva. Il login con password ricarica lo stesso URL, incluso il frammento della gara. Il client ignora i token negli URL. Il client condiviso carica supabase-js 2.49.4 da esm.sh. Aggiorna i dati dopo le scritture, ogni 15 secondi in primo piano e quando la pagina torna visibile.

## Identità e password

[username.mjs](../username.mjs) elimina gli spazi esterni e converte il nome in minuscolo. Quando l’identificativo contiene @, il client verifica il formato di base e trasmette l’indirizzo completo a Supabase senza cambiare dominio. Non cerca account alternativi se l’accesso fallisce. Per i nomi brevi la regola è `^[a-z0-9][a-z0-9_-]{2,23}$`. Al nome viene aggiunto il suffisso riservato `@undicesimo.invalid`. Ad esempio `Marco_7` diventa `marco_7@undicesimo.invalid`. Cambiare il suffisso in una riscrittura renderebbe inaccessibili gli account esistenti senza migrazione.

Il client chiama `signInWithPassword` con l’identificativo e la password originale. Supabase Auth conserva la sessione nel browser. Il cambio password usa `updateUser`, con conferma e almeno 12 caratteri nel modulo. La politica effettiva lato server è quella del progetto Supabase. L’uscita chiude la sessione locale. Non salvare password nelle schede, nelle chiamate alla funzione calcetto o nel codice.

I nuovi utenti vengono creati manualmente e confermati in Supabase, con registrazioni pubbliche disabilitate. Le richieste di associazione sono riservate agli autenticati. L’autorizzazione del gruppo si basa sull’UID, mai sul nome digitato. La procedura di recupero manuale è nel [README](../README.md). La tabella club e il contratto SQL non cambiano.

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
| requests | Mappa UID → nome presentato nella richiesta di ingresso |

Profilo. `name` è il nome completo. `role` ammette Portiere, Difensore, Centrocampista e Attaccante. `base` è un intero da 1 a 99. `look` seleziona l’avatar. `quality` è la specialità scherzosa. `height` in cm e `weight` in kg sono facoltativi. Accettare stringhe numeriche o numeri in importazione e trattare la stringa vuota come assenza.

### Ciclo di una gara

1. **Convocazione.** Data locale `date` in formato AAAA-MM-GG, ora `time` in HH:mm, campo `place`, capienza pari `size` tra 4 e 16, liste `a` e `b` vuote. La proprietà `done` deve essere assente. Il server distingue l’assenza dalla presenza con valore falso.
2. **Formazioni.** Le liste contengono gli ID dei Blu e dei Rossi. Le risposte possono ancora cambiare. Se i presenti non corrispondono più alle formazioni, l’interfaccia chiede di rigenerare prima di aprire il referto.
3. **Risultato confermato.** `done=true`. Ogni partecipante ha una riga di `stats` nell’ordine fisso [gol, assist, parate, recuperi], quattro interi tra 0 e 99. `score` contiene [somma gol Blu, somma gol Rossi]. `eligible` associa a ogni partecipante il valore true. Il voto è aperto se manca `tally`. Le altre statistiche contano già.
4. **Voto chiuso.** `tally` associa a ogni partecipante il totale dei voti. Valori mancanti negli esempi storici equivalgono a zero. Il massimo positivo assegna il titolo MVP anche a più persone a pari merito. Nessun titolo se tutti hanno zero voti. Il bonus di rating dipende dai voti di ciascuno, anche se non vince.

Il generatore e i moduli applicano i vincoli sportivi nel client. La funzione SQL considera attendibile l’organizzatore quando salva l’intero documento. Per un’importazione verificare riferimenti, dimensioni, disgiunzione delle squadre e somme prima di scrivere.

## Calcolo del rating

Le partite giocate, vittorie, azioni e titoli MVP usano tutto lo storico concluso del giocatore. Per la forma ordinare quelle gare per data decrescente. A parità di data il codice conserva l’ordine di ingresso, senza usare l’ora. Una migrazione deve fissare un ordine compatibile. Considerare solo le prime otto, con indice i da 0 a 7.

```text
esito = 1 se vittoria, 0 se pareggio, -1 se sconfitta
azioni = min(3, 0.85 × gol + 0.75 × assist + 0.23 × parate + 0.43 × recuperi)
bonus = min(2, 0.65 × voti pubblicati)
forma = somma di (1.6 × esito + azioni - 1 + bonus) × 0.82^i
rating = limita tra 1 e 99 il valore floor(base + forma + 0.5)
```

Arrotondare una volta sola alla fine. In assenza di partite vale la base. Esempio con base 80, vittoria, un gol e un assist. Il contributo è 2,2 e il rating 82. Con due voti pubblicati si aggiungono 1,3 e il rating sale a 84. Per replicare JavaScript, quando la parte decimale è esattamente 0,5 arrotondare verso l’alto.

## Generazione delle squadre

1. Prendere i presenti nell’ordine della rosa. L’interfaccia rifiuta presenze oltre la capienza. Il motore richiede un numero pari tra 4 e 16.
2. Esaminare tutte le divisioni a metà mantenendo il primo giocatore nei Blu. Per gli altri tentare prima Blu e poi Rossi. Questo evita di contare due volte la stessa divisione a colori invertiti.
3. Per ogni coppia che finirebbe nello stesso gruppo, guardare le ultime otto gare concluse del **gruppo**, anche se i due erano assenti. Per ciascuna gara k, dalla più recente, sommare zero se non erano compagni, altrimenti 1,5 in caso di vittoria insieme o 1 negli altri casi, moltiplicato per 0,8 elevato a k.
4. Calcolare il costo usando le differenze assolute fra le due squadre. Contare ciascuna coppia una sola volta.

```text
costo = differenza delle somme dei rating
      + 1000 × differenza del numero di portieri
      + 2 × (differenza difensori + differenza centrocampisti + differenza attaccanti)
      + 0.6 × somma dei pesi di tutte le coppie interne alle due squadre
```

5. Ordinare per costo crescente conservando l’ordine di generazione a parità di costo. Tenere al massimo le prime dieci proposte entro il costo minimo più 6. La prima generazione usa la migliore. Le successive usano l’indice di variante modulo il numero di proposte. L’indice vive nella pagina. Le medie mostrate, con una cifra decimale, servono alla lettura.

## Contratto dell’API condivisa

Chiamare `public.calcetto(action text, payload jsonb)` con una sessione Supabase autenticata. Ad esempio `{"action":"reply","payload":{"mid":"g1","pid":"p1","value":"yes"}}`. Gli identificativi di esempio sono inventati. Le scritture restituiscono true oppure un errore SQL. Una nuova lettura recupera lo stato risultante.

| action | payload | Comportamento |
| --- | --- | --- |
| read | {} | Restituisce uid, admin, me, gate, data, responses, members e requests. I membri approvati e l’organizzatore ricevono anche revision. Solo l’organizzatore vede le associazioni e richieste. Chi attende ha gate=request e mappe vuote |
| request | value | Nome da 1 a 60 caratteri dopo aver tolto gli spazi esterni. Richiede un account senza profilo |
| allow | uid, pid | L’organizzatore associa un profilo disponibile o revoca l’accesso con pid nullo. Si può associare anche all’account di organizzatore |
| save | data, revision | L’organizzatore sostituisce data se la versione coincide. In caso di conflitto rileggere e riesaminare la modifica |
| reply | mid, pid, value | Risposta yes o no alla gara attiva aperta. Solo per sé, salvo l’organizzatore |
| vote | mid, value | value è l’ID di un altro partecipante. Il server ricava il votante dalla sessione e ammette un solo voto a gara per profilo |
| close | mid | L’organizzatore pubblica i totali della gara terminata, solo se ancora aperta |

Le scritture bloccano la riga del gruppo durante la transazione. Solo save, reply e close incrementano revision. Il voto registra la partecipazione in `voted(match_id, player)` e incrementa `counts(match_id, candidate, total)`. Le rispettive chiavi primarie sono le prime due colonne. Chiudere la gara conserva entrambe le tabelle.

Le tabelle hanno RLS attiva e lo schema privato non è accessibile ai ruoli del client. La funzione con privilegi del proprietario verifica i permessi. L’organizzatore rimane una figura di fiducia. Non esiste una tabella con il collegamento diretto votante-candidato, ma tempi, log e piccoli numeri possono rendere deducibili alcune scelte. La demo conserva invece l’associazione diretta nel browser e non offre riservatezza.
