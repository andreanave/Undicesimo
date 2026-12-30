# Passaggio a undicesimo.navelab.it

## 37.3 in preparazione · sito statico

La copia manuale resta sul PC. Verifica offline riuscita. Il file scaricato da R2 è stato ripristinato su PostgreSQL temporaneo con conteggi coincidenti. L’integrità del file non dimostra che si possa ricostruire il servizio. Nessun dato di backup in Git.

## Preparazione senza attivazione

1. Proteggere main da Settings → Rules → Rulesets con una regola attiva sul ramo predefinito. Richiedere PR, conversazioni risolte e controllo “Test e sito statico” aggiornato sulla base. Bloccare cancellazione e force push. Con un unico manutentore lasciare zero approvazioni obbligatorie e nessuna eccezione. Non rendere privata la repository fino al ritiro del vecchio ingresso.
2. Predisporre in Cloudflare R2 un bucket privato dedicato undicesimo-copie con giurisdizione UE. Tenere disabilitati accesso pubblico e dominio personalizzato. Creare un token Object Read & Write limitato al solo bucket. Valutare blocco oggetti e conservazione prima dell’attivazione. Nessun riuso di credenziali di altri servizi.
3. La PR 50 è stata unita e la prova manuale è riuscita. Il calendario è stato unito con la PR 51. Verificare la prima esecuzione automatica prima della fase 2.

## Sito in bozza

Usare Node 24, `node --test --test-isolation=none *.test.mjs && node tools/prepara-sito.mjs` e pubblicare solo dist. Il client è la distribuzione UMD ufficiale npm @supabase/supabase-js 2.49.4, cartella dist/umd e LICENSE. Controllare CSP e 404 sul dominio di prova. Il parametro --navelab negli inviti è facoltativo e va usato solo dopo il passaggio. La build riscrive og:image solo in dist. Confrontare avvisi col codice pubblicato prima di autorizzarne il deploy. Nessuna modifica alle chiavi.

La costante fase in passaggio.mjs è spenta. Solo con conferma impostare avviso, poi passaggio dopo le prove. Ad ogni cambio incrementare le versioni delle risorse e dell’app. Il Watch resta sul vecchio ingresso per controllare i QR e richiede un aggiornamento manuale del collegamento. Per annullare tornare a spento e ripubblicare con versione superiore.

Piano proposto. Il sito attuale resta attivo. Nessuna modifica DNS, di accesso o ai dati è inclusa nella versione 37.

## Prima della prova

1. Mantenere GitHub come origine del codice. Configurare una distribuzione Cloudflare Pages da un ramo di prova, con una cartella di uscita dedicata alle sole risorse web. Escludere SQL, strumenti, dati di prova non necessari e documentazione interna. Verificare che profili, immagini, pagine Watch, MP3 e moduli funzionino dalla radice. Non includere segreti nel client.
2. Associare il sottodominio nel progetto Pages e verificare la zona DNS prima di creare il record. Evitare modifiche al dominio principale, alla posta e agli altri progetti. Verificare certificato HTTPS, assenza di contenuti misti, aggiornamento senza cache aggressiva di HTML e service worker. Impostare una politica per la provenienza delle richieste che non divulghi i link privati. Provare la Content Security Policy in modalità di sola segnalazione prima di applicarla.
3. Conservare il progetto Supabase corrente, verificare la copia e registrare il rischio del ripristino non provato. Provare in un gruppo di test le autorizzazioni per anonimo, giocatore e master sulle RPC, sulle funzioni e sulle tabelle. Controllare le policy RLS e limitare i tentativi sui flussi di accesso. Il DNS non protegge le API. Aggiornare le origini e gli URL di ritorno effettivamente usati da Auth, consentendo entrambi i siti durante la prova. Non affidarsi al solo CORS. Verificare che eventuali regole Cloudflare non ostacolino il browser del Watch.
4. Aggiornare og:image in index.html e gruppo.html e il contatto VAPID in supabase/functions/avvisi/index.ts. Conservare le chiavi VAPID. Il manifest e avvisi-sw.js usano percorsi relativi. Brevo è facoltativo e serve solo se si introduce un flusso email con indirizzi reali verificati. Non inviare email agli identificativi tecnici di login.

## Prova e passaggio

- Usare dati fittizi. Verificare apertura link di invito e recupero, cambio password, avatar, permessi, bozza invisibile ai giocatori, voto, referto, installazione iOS, notifiche, riapertura, abbinamento Watch e audio. Provare un vecchio link con query e frammento. Non registrare token o URL di invito nei log.
- Scegliere una finestra senza partite o votazioni in corso. Confermare i referti e conservare i QR ancora necessari prima di cambiare origine. Il nuovo dominio non legge sessioni, preferenze, progressi locali, registro del Watch o audio memorizzati sul vecchio dominio.
- Far riaprire il nuovo indirizzo e accedere di nuovo. Reinstallare la PWA, riattivare le notifiche e aggiornare i collegamenti del Watch. Provare un avviso ed evitare iscrizioni duplicate. I dati già salvati su Supabase restano condivisi.
- Tenere inizialmente attivo il vecchio ingresso. Per reindirizzare in seguito, mappare solo i percorsi previsti dalla precedente sottocartella alla nuova radice, conservando query e frammento sul client. Usare una destinazione fissa. Verificare su Safari, PWA e Watch prima di ritirare il vecchio sito.

## Fase 2 · solo anteprima protetta

Procedere soltanto dopo la prima copia automatica riuscita, compresa la rilettura R2. Nessun cambio DNS o dominio. Non unire la PR 49.

1. In Workers & Pages scegliere Pages e collegare GitHub. Limitare la GitHub App a andreanave/Undicesimo. Se l’installazione serve già altri progetti, fermarsi prima di revocare loro l’accesso.
2. Creare navelab-undicesimo con main come ramo di produzione. Le anteprime sono pubbliche per impostazione iniziale. Se la procedura impone una build prima di poter configurare Access, impostare temporaneamente il comando `exit 1` e la cartella `dist` così da impedire la pubblicazione. Non distribuire mai la radice della repository.
3. Disattivare le pubblicazioni automatiche di produzione. In Branch control scegliere per le anteprime Custom e includere unicamente `feat/navelab-fase1`. In Settings → General attivare Enable access policy. In Zero Trust → Access limitare la policy Allow alla sola email del titolare, eliminando eventuali regole più ampie. Controllare che sia coperto il wildcard delle anteprime. La policy di anteprima non protegge l’indirizzo principale pages.dev.
4. Per verificare la protezione prima di inviare l’app usare soltanto un’anteprima innocua del ramo, con comando temporaneo `mkdir -p dist && printf 'Prova' > dist/index.html` su checkout pulito. Verificare da finestra privata che URL del commit e alias del ramo richiedano Access. Se la protezione manca, fermarsi. Un errore DNS o un 404 non provano che Access sia attivo. Prima della build reale, controllare che entrambi gli indirizzi richiedano il login senza cookie e che dopo l’accesso autorizzato appaia soltanto la parola “Prova”.
5. Impostare NODE_VERSION=24, root del repository, nessun framework, build `node tools/prepara-sito.mjs`, output `dist`. Nessun segreto di backup o amministrazione. Avviare una nuova build del solo ramo della PR. Verificare sui due URL login Access e, dopo autenticazione, 404, intestazioni, client locale e interfaccia. Il backend è quello reale, evitare scritture di prova.

Riferimenti Cloudflare per [Access sulle anteprime](https://developers.cloudflare.com/pages/configuration/preview-deployments/) e [controllo dei rami](https://developers.cloudflare.com/pages/configuration/branch-build-controls/).

## Ripristino

In caso di errore sospendere il reindirizzamento e usare il precedente indirizzo ancora autorizzato. Ripristinare la distribuzione verificata, senza sovrascrivere il database condiviso. Mantenere i dati dei due dispositivi finché tutti i referti risultano confermati.

## Procedura di copia separata

Per avvio manuale, segreti della repository, scadenze e prova di ripristino seguire [la procedura R2](COPIE.md). Il recupero domenicale è separato dalla rilettura giornaliera.

## Prova temporanea sul dominio

Prima di cambiare l'ambiente di produzione annotare ramo, comando e ultima distribuzione riuscita, se presente. Conservare la regola Access sulle anteprime. Controllare anonimamente sia l'alias del ramo sia l'URL della build. Devono richiedere il login anche su /polso e /gruppo. Il dominio di produzione e l'indirizzo principale pages.dev sono pubblici.

Dopo i test della PR in bozza verificare lo SHA e tenere disattivate le distribuzioni automatiche. Selezionare temporaneamente il ramo verificato come ramo di produzione. Pubblicare solo il commit approvato con le impostazioni sopra e ricontrollare lo SHA della distribuzione. Fermarsi se Pages propone un commit diverso. Usare Domini personalizzati del progetto Pages per aggiungere il sottodominio, senza creare manualmente record DNS. Attendere certificato attivo. Controllare HTTPS, contenuti, intestazioni e 404, poi verificare di nuovo Access sulle anteprime. Il cambio di ramo non aggiorna GitHub Pages.

Il passaggio rimane spento. Per rientrare usare il sito precedente. Se occorre sospendere il nuovo ingresso, scollegare il dominio tramite Pages con autorizzazione del titolare. Riportare il ramo di produzione a main solo dopo il via libera e l'unione. Non abilitare distribuzioni automatiche dal ramo di prova.

La cronaca sul telefono è riconosciuta alla visualizzazione di una partita conclusa solo se formazione, gol e assist coincidono col referto. Il riconoscimento vale per quella versione del registro. Una modifica successiva blocca di nuovo il salto. Per dati storici senza conferma l'avviso permette, dopo verifica esplicita, di aprire il nuovo sito in una scheda separata. Nessuna cancellazione o scadenza delle bozze. Il Watch con azioni in corso resta escluso.
