# Copia manuale e prova di recupero

La copia PC è stata controllata offline. Non è stato eseguito il ripristino del database reale. La verifica del formato e dei conteggi registrati non prova il recupero. Non riportare nomi, valori individuali o segreti in Git, registri o chat.

## Prima della prova

- Bucket R2 privato undicesimo-copie con giurisdizione UE e classe Standard. Disabilitare accesso pubblico e dominio personalizzato. Creare un token S3 Object Read & Write limitato a questo solo bucket. Non usare token amministrativi. Endpoint fisso https://<account>.eu.r2.cloudflarestorage.com.
- Configurare da R2 → Settings → Object lifecycle rules due regole di scadenza per prefisso. Per `giornaliere/` eliminare dopo 14 giorni dalla creazione, per `mensili/` dopo 365 giorni. Non impostare scadenze globali. Verificare le regole prima della prova. Le eliminazioni R2 sono asincrone. Il token applicativo non gestisce il ciclo di vita. Valutare protezioni da cancellazioni anticipate.
- GitHub → Settings → Secrets and variables → Actions → Repository secrets. Usare UNDICESIMO_DB_URL per l’URI del Session pooler verificato su porta 5432, database postgres, password codificata come componente URI e nessun parametro aggiuntivo. BACKUP_PASSWORD deve essere diversa da tutte le altre, almeno 24 caratteri casuali e conservata dal titolare fuori da GitHub. Non riutilizzare quella del PC. R2_ACCOUNT_ID, R2_ACCESS_KEY_ID e R2_SECRET_ACCESS_KEY sono dedicati al trasferimento. HEARTBEAT_URL è il collegamento segreto del monitor.
- I segreti di repository sono disponibili anche ad altri workflow autorizzati. Verificare chi ha accesso in scrittura, limitare le Actions consentite, controllare le modifiche a tutti i workflow e tenere disattivati i log di debug. Il runner GitHub tratta dati in chiaro in memoria, la giurisdizione del bucket riguarda lo storage. Nessuna copia come artifact o cache. I metadati standard di GitHub restano visibili.
- Abilitare le notifiche personali GitHub Actions per gli errori. Il monitor indipendente proposto è Healthchecks.io, da autorizzare e configurare prima di usarlo. Collegare un indirizzo email, verificare la ricezione e salvare l’URL nel formato https://hc-ping.com/<uuid>. Il ping senza corpo indica solo esito, tempo e metadati di rete. Una chiamata /fail segnala errore, una riuscita azzera il timer. Se l’avviso stesso fallisce, il job fallisce. In fase di prova verificare gli avvisi, poi sospendere il monitor fino all’attivazione del calendario.

## Unica prova manuale

Il workflow copia.yml deve essere presente sul ramo predefinito. Dopo verifica e consenso impostare la variabile di repository COPIE_R2 a manuale, eseguire Copia protetta da main, poi togliere la variabile. Nessun trigger su push, PR o calendario. Su PR eseguire solo verifiche isolate senza segreti. Il job verifica TLS, specifico progetto e sola lettura. Usa uno snapshot per conteggi e pg_dump su public, auth, spogliatoio e oggetti grandi. I ruoli senza password sono esportati a parte. Restano esterni servizi, configurazione, funzioni Edge e Storage. Prima del trasferimento controlla il TAR cifrato age e legge il dump con pg_restore senza scrivere su database. La prima esecuzione riuscita del mese UTC alimenta un oggetto mensile separato. Ogni nuovo caricamento è riletto e confrontato byte per byte.

Scaricare dalla cartella giornaliere il file cifrato della prova prima della scadenza. Conservare la copia originale. In ambiente isolato e senza credenziali di produzione ripristinare dal file scaricato con una procedura compatibile con schemi gestiti e ruoli Supabase. Confrontare ogni tabella con conteggi.json della stessa copia. Controllare anche permessi e accessi. Eliminare l’ambiente temporaneo e qualsiasi file non cifrato. Registrare esito e sole discrepanze in privato. Non ripristinare mai in produzione per questa prova.

## Calendario ancora escluso

Solo dopo prova di ripristino documentata e OK esplicito, nuova PR per aggiungere schedule alle 03:17 UTC e abilitare l’evento esclusivamente su main. Impostare monitor esterno con periodo 24 ore e tolleranza 6 ore. Verificare che un ping mancante generi un avviso anche con Actions disabilitate. Un repository pubblico inattivo per 60 giorni può perdere il calendario. Controllare Actions, riabilitare il workflow e recuperare la copia mancante a mano. Per fermare togliere la variabile, annullare eventuali esecuzioni e disabilitare il workflow. Non cancellare i backup.

## Prove senza accesso reale

Da tools/copie usare Go e bash prova.sh con un contenitore PostgreSQL temporaneo senza rete. bash prova-r2.sh sostituisce sia il client S3 sia il monitor con simulazioni locali.
