# Prototipo SwiftUI per Apple Watch

Questo sorgente richiede un target watchOS 10 o successivo. È un prototipo locale 5 contro 5. Per provare i pulsanti senza compilare, usare [la pagina web](https://andreanave.github.io/Undicesimo/polso.html).

1. Su macOS, in Xcode creare un progetto **watchOS → App** e scegliere **Watch-only App**. Scegliere SwiftUI e un identificativo proprio.
2. Sostituire il file che definisce la struttura con `@main` con [UndicesimoApp.swift](UndicesimoApp.swift). Mantenere una sola struttura `@main` nel target. Non occorrono dipendenze esterne.
3. Provare in simulatore. Da **Modifica nomi** impostare prima i cinque Bianchi e poi i cinque Neri. Selezionare un nome, registrare un gol o un assist e verificare conteggi, annullamento, riapertura e azzeramento. Sul dispositivo è previsto un riscontro aptico.
4. Per il dispositivo fisico configurare firma e profilo sviluppatore. Senza Mac personale, uno sviluppatore può preparare una build firmata su un Mac anche remoto e distribuirla tramite TestFlight con i requisiti Apple. Il file Swift da solo non è installabile.

Il prototipo conserva una gara in AppStorage e consente di leggere i totali per trascriverli dal master. Il trasferimento QR è implementato nella versione web. Il prototipo non include codice Supabase, né nomi reali, certificati o invio a TestFlight. Richiede verifica su Xcode e su hardware reale prima della distribuzione.
