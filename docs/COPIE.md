# Copia manuale e prova di recupero

La copia PC è stata controllata offline. Non è stato eseguito il ripristino del database reale. La verifica del formato e dei conteggi registrati non prova il recupero. Non riportare nomi, valori individuali o segreti in Git, registri o chat.

## Prima della prova

- Bucket R2 privato undicesimo-copie con giurisdizione UE e classe Standard. Disabilitare accesso pubblico e dominio personalizzato. Creare un token S3 Object Read & Write limitato a questo solo bucket. Non usare token amministrativi. Endpoint fisso https://<account>.eu.r2.cloudflarestorage.com.
- Configurare da R2 → Settings → Object lifecycle rules due regole di scadenza per prefisso. Per `giornaliere/` eliminare dopo 14 giorni dalla creazione, per `mensili/` dopo 365 giorni. Non impostare scadenze globali. Verificare le regole prima della prova. Le eliminazioni R2 sono asincrone. Il token applicativo non gestisce il ciclo di vita. Valutare protezioni da cancellazioni anticipate.
- GitHub → Settings → Secrets and variables → Actions → Repository secrets. Usare UNDICESIMO_DB_URL per l’URI del Session pooler verificato su porta 5432, database postgres, password codificata come componente URI e nessun parametro aggiuntivo. BACKUP_PASSWORD deve essere diversa da tutte le altre, almeno 24 caratteri casuali e conservata dal titolare fuori da GitHub. Non riutilizzare quella del PC. R2_ACCOUNT_ID, R2_ACCESS_KEY_ID e R2_SECRET_ACCESS_KEY sono dedicati al trasferimento.
- I segreti di repository sono disponibili anche ad altri workflow autorizzati. Verificare chi ha accesso in scrittura, limitare le Actions consentite, controllare le modifiche a tutti i workflow e tenere disattivati i log di debug. Il runner GitHub tratta dati in chiaro in memoria, la giurisdizione del bucket riguarda lo storage. Nessuna copia come artifact o cache. I metadati standard di GitHub restano visibili.
- Abilitare le notifiche personali GitHub Actions per gli errori. In https://github.com/settings/notifications scegliere Actions, Email e solo le esecuzioni fallite. Le email dipendono dalle preferenze e da chi avvia il workflow. Se la copia non parte, manca un esito da notificare.

## Unica prova manuale

Il workflow copia.yml deve essere presente sul ramo predefinito. Dopo verifica e consenso impostare la variabile di repository COPIE_R2 a manuale, eseguire Copia protetta da main, poi togliere la variabile. Nessuna copia su push o PR. Il calendario richiede una variabile distinta per valore. Su PR eseguire solo verifiche isolate senza segreti. Il job verifica TLS, specifico progetto e sola lettura. Usa uno snapshot per conteggi e pg_dump su public, auth, spogliatoio e oggetti grandi. I ruoli senza password sono esportati a parte. Restano esterni servizi, configurazione, funzioni Edge e Storage. Prima del trasferimento controlla il TAR cifrato age e legge il dump con pg_restore senza scrivere su database. La prima esecuzione riuscita del mese UTC alimenta un oggetto mensile separato. Ogni nuovo caricamento è riletto e confrontato byte per byte.

Il file giornaliero scaricato da R2 viene decifrato in memoria a ogni esecuzione manuale. Un contenitore PostgreSQL 17 senza rete, porte pubblicate o credenziali esterne usa un volume temporaneo in RAM. Il ripristino avviene in una transazione con ruolo limitato. I conteggi per tabella devono coincidere esattamente con quelli dello snapshot incluso nella copia. Una dipendenza mancante o una differenza fa fallire la prova. Il contenitore e i file del runner vengono rimossi alla fine. L’unico esito applicativo pubblico è riuscito o fallito. Non vengono ricreati privilegi, proprietà o servizi Supabase. Il test copre schema e dati delle tabelle esportate, senza simulare gli accessi reali.

Il nome giornaliero contiene data UTC, identificativo e tentativo. Il mensile contiene anno e mese UTC. Ogni scrittura richiede che la chiave sia assente. I permessi S3 consentono anche cancellazioni, quindi considerare le regole Bucket Lock sui due prefissi.

## Calendario facoltativo

La prova manuale reale con recupero isolato è riuscita. Lasciare COPIE_R2 su manuale finché non si verificano le quote. Il valore giornaliere abilita anche la copia alle 03:17 UTC solo su main. Verificare prima le scadenze R2, la classe Standard, le quote condivise e il piano Supabase. Ricontrollare i minuti GitHub prima di rendere privata la repository.

Per prudenza il trasferimento fallisce prima di scrivere se la copia supera 25 MB o il bucket supererebbe 1 GB riservando due copie. Anche un inventario incompleto interrompe il trasferimento. Nessuna cancellazione automatica da parte del workflow. Questi limiti non coprono gli altri bucket, le operazioni complessive o il traffico Supabase già consumato per leggere i dati. Nessuna garanzia contro addebiti a livello di account.

Il controllo di ripristino è predisposto per la domenica UTC, con recupero manuale in caso di mancata partenza. Un repository pubblico inattivo per 60 giorni può perdere il calendario. Controllare Actions, riabilitare il workflow e recuperare la copia mancante a mano. Con manuale funziona solo il lancio a mano e ogni tentativo a orario fallisce esplicitamente. Una variabile vuota o non valida fa fallire entrambi prima di leggere i segreti. Per fermare anche gli avvisi disabilitare il workflow e annullare eventuali esecuzioni. Non cancellare i backup.

## Prove senza accesso reale

Da tools/copie usare Go e bash prova.sh con un contenitore PostgreSQL temporaneo senza rete. bash prova-r2.sh simula il client S3 in locale.

Il controllo obbligatorio della PR su Ubuntu 24.04 usa lo stesso script client17.sh della copia. Se manca il pacchetto, abilita PGDG e installa postgresql-client-17. Controlla le versioni dei quattro eseguibili e prova.sh esegue il ciclo sintetico in contenitori PostgreSQL 17 senza segreti. La preparazione degli strumenti mostra gli errori. Le fasi con dati reali mantengono le diagnostiche riservate.
