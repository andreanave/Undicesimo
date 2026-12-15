# Registro del progetto

## Collegamento a Supabase · Ramo `feat/configura-supabase`

- Il client usa il progetto del gruppo per poter condividere le presenze tra dispositivi. La pagina iniziale richiede il login Google. La demo rimane disponibile impostando localmente la configurazione a null.
- Nessuna migrazione automatica. Il passaggio conserva i dati locali nel browser. Per preparare il server seguire le istruzioni nel README. Per il ripristino basta ridistribuire la configurazione precedente.
- Verifiche prima del rilascio. Supabase Auth ha accettato la chiave pubblicabile. In Chromium a 390 px la pagina di accesso carica il client e prepara una richiesta Google PKCE per il progetto e il percorso Pages previsti. La navigazione è stata intercettata prima dell’invio. Superati i test del motore e le verifiche SQL locali con due account simulati.
- Al controllo iniziale il provider Google risultava disabilitato. Da verificare sul progetto reale installazione SQL, URL, provider, primo login, associazione dell’organizzatore e prova su due telefoni. Non attivare questo ramo sul sito prima di configurare SQL e Google.

## Prima versione · Demo pubblicata su Pages con la PR #1 (`bcd222e`)

Ramo iniziale `feat/prima-versione`. La descrizione si riferisce ai file del ramo. Controllare separatamente lo stato di pubblicazione.

- Obiettivo. Riunire convocazioni, formazioni e storico in un’app utilizzabile da telefono.
- Scelte. Nome definitivo Undicesimo, sottotitolo L’assistente delle tue partite. Supabase sostituisce l’ipotesi iniziale Firebase. Le credenziali Google e il voto condiviso passano da Supabase. La demo conserva dati fittizi nel browser.
- Comportamento. Proposta di squadre su ruoli, rating e coppie. Referto individuale, votazione e classifica. WhatsApp apre un messaggio da inviare manualmente.
- Compatibilità. Restano i nomi tecnici `spogliatoio-v1` e `spogliatoio`. Per una nuova installazione seguire il README. Nessuna importazione automatica dalla demo.
- Verifiche. Test Node sul calcolo, prova in Chromium con larghezze da telefono e desktop, verifica locale della funzione SQL con utenti simulati. Il test locale non copre il servizio OAuth reale.
- Verificata la demo su Pages con viewport mobile. Ancora da provare accesso Google su un progetto Supabase configurato e ciclo completo con due telefoni. Vedere la [guida di continuità](docs/CONTINUITA.md).

Per le prossime modifiche aggiungere una voce sopra questa. Indicare ramo o PR, motivazione, cambiamenti, impatto sui dati, verifiche svolte, rischi residui e prossimo passo. Alla pubblicazione aggiungere data e riferimento alla versione distribuita.
