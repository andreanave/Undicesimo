# Registro del progetto

## Account gestiti a mano · PR #2, ramo `feat/configura-supabase`

- Decisione. Per circa 20 amici si preferiscono nome utente e password, senza Google o registrazione pubblica. Questa scelta sostituisce la proposta iniziale prima del rilascio del ramo.
- Compatibilità con gli account creati tramite indirizzo completo. Il modulo accetta anche l’email registrata in Supabase. Non è stato aggiunto alcun invio di posta. L’assegnazione del ruolo rimane manuale tramite UID.
- Modifiche. Configurazione del client Supabase, modulo mobile, cambio password, uscita e richiesta di associazione. Il nome utente è tradotto in un identificativo tecnico. Il recupero richiede l’organizzatore.
- Attivazione. Lasciare Email attivo, chiudere le registrazioni e creare manualmente l’organizzatore confermato. Nessuna modifica allo schema SQL già installato. I dati dimostrativi restano nel browser. Per ripristinare la demo impostare la configurazione a null.
- Verifiche. Test Node del motore e dei nomi utente. Prove Chromium con SDK reale e API simulate per accesso, errore, cambio password e uscita. Resta da provare un account creato in dashboard e il ciclo di approvazione su due telefoni nel progetto reale.

## Prima versione · Demo pubblicata su Pages con la PR #1 (`bcd222e`)

Ramo iniziale `feat/prima-versione`. La descrizione si riferisce ai file del ramo. Controllare separatamente lo stato di pubblicazione.

- Obiettivo. Riunire convocazioni, formazioni e storico in un’app utilizzabile da telefono.
- Scelte. Nome definitivo Undicesimo, sottotitolo L’assistente delle tue partite. Supabase sostituisce l’ipotesi iniziale Firebase. Le credenziali Google e il voto condiviso passano da Supabase. La demo conserva dati fittizi nel browser.
- Comportamento. Proposta di squadre su ruoli, rating e coppie. Referto individuale, votazione e classifica. WhatsApp apre un messaggio da inviare manualmente.
- Compatibilità. Restano i nomi tecnici `spogliatoio-v1` e `spogliatoio`. Per una nuova installazione seguire il README. Nessuna importazione automatica dalla demo.
- Verifiche. Test Node sul calcolo, prova in Chromium con larghezze da telefono e desktop, verifica locale della funzione SQL con utenti simulati. Il test locale non copre il servizio OAuth reale.
- Verificata la demo su Pages con viewport mobile. Ancora da provare accesso Google su un progetto Supabase configurato e ciclo completo con due telefoni. Vedere la [guida di continuità](docs/CONTINUITA.md).

Per le prossime modifiche aggiungere una voce sopra questa. Indicare ramo o PR, motivazione, cambiamenti, impatto sui dati, verifiche svolte, rischi residui e prossimo passo. Alla pubblicazione aggiungere data e riferimento alla versione distribuita.
