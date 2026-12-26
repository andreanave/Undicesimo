# Passaggio a undicesimo.navelab.it

Piano proposto. Il sito attuale resta attivo. Nessuna modifica DNS, di accesso o ai dati è inclusa nella versione 37.

## Prima della prova

1. Mantenere GitHub come origine del codice. Configurare una distribuzione Cloudflare Pages da un ramo di prova, con una cartella di uscita dedicata alle sole risorse web. Escludere SQL, strumenti, dati di prova non necessari e documentazione interna. Verificare che profili, immagini, pagine Watch, MP3 e moduli funzionino dalla radice. Non includere segreti nel client.
2. Associare il sottodominio nel progetto Pages e verificare la zona DNS prima di creare il record. Evitare modifiche al dominio principale, alla posta e agli altri progetti. Verificare certificato HTTPS, assenza di contenuti misti, aggiornamento senza cache aggressiva di HTML e service worker. Impostare una politica per la provenienza delle richieste che non divulghi i link privati. Provare la Content Security Policy in modalità di sola segnalazione prima di applicarla.
3. Conservare il progetto Supabase corrente, verificare backup e ripristino. Provare in un gruppo di test le autorizzazioni per anonimo, giocatore e master sulle RPC, sulle funzioni e sulle tabelle. Controllare le policy RLS e limitare i tentativi sui flussi di accesso. Il DNS non protegge le API. Aggiornare le origini e gli URL di ritorno effettivamente usati da Auth, consentendo entrambi i siti durante la prova. Non affidarsi al solo CORS. Verificare che eventuali regole Cloudflare non ostacolino il browser del Watch.
4. Aggiornare og:image in index.html e gruppo.html e il contatto VAPID in supabase/functions/avvisi/index.ts. Conservare le chiavi VAPID. Il manifest e avvisi-sw.js usano percorsi relativi. Brevo è facoltativo e serve solo se si introduce un flusso email con indirizzi reali verificati. Non inviare email agli identificativi tecnici di login.

## Prova e passaggio

- Usare dati fittizi. Verificare apertura link di invito e recupero, cambio password, avatar, permessi, bozza invisibile ai giocatori, voto, referto, installazione iOS, notifiche, riapertura, abbinamento Watch e audio. Provare un vecchio link con query e frammento. Non registrare token o URL di invito nei log.
- Scegliere una finestra senza partite o votazioni in corso. Confermare i referti e conservare i QR ancora necessari prima di cambiare origine. Il nuovo dominio non legge sessioni, preferenze, progressi locali, registro del Watch o audio memorizzati sul vecchio dominio.
- Far riaprire il nuovo indirizzo e accedere di nuovo. Reinstallare la PWA, riattivare le notifiche e aggiornare i collegamenti del Watch. Provare un avviso ed evitare iscrizioni duplicate. I dati già salvati su Supabase restano condivisi.
- Tenere inizialmente attivo il vecchio ingresso. Per reindirizzare in seguito, mappare solo i percorsi previsti dalla precedente sottocartella alla nuova radice, conservando query e frammento sul client. Usare una destinazione fissa. Verificare su Safari, PWA e Watch prima di ritirare il vecchio sito.

## Ripristino

In caso di errore sospendere il reindirizzamento e usare il precedente indirizzo ancora autorizzato. Ripristinare la distribuzione verificata, senza sovrascrivere il database condiviso. Mantenere i dati dei due dispositivi finché tutti i referti risultano confermati.

## Procedura di copia separata

Per avvio manuale, segreti della repository, scadenze e prova di ripristino seguire [la procedura R2](COPIE.md). Calendario escluso fino a ripristino riuscito e consenso esplicito.
