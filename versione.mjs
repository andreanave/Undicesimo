// La versione pubblicata è nell'HTML. Il controllo non richiede token né dati di gruppo.
export function newerVersion(html,current){
 const remote=html.match(/<script\b[^>]*\bsrc=["']app\.js\?v=(\d+(?:\.\d+)*)["']/i)?.[1]
 if(!remote||!/^\d+(?:\.\d+)*$/.test(current))return false
 const a=remote.split('.').map(Number),b=current.split('.').map(Number)
 for(let i=0;i<Math.max(a.length,b.length);i++){
  const diff=(a[i]||0)-(b[i]||0)
  if(diff)return diff>0
 }
 return false
}
// Inserire solo gli annunci approvati per il gruppo. Le altre versioni si aggiornano in silenzio.
export const releaseNotes={
 '38.2':[
  ['Duelli tra presenti','Sfida un altro presente su gol, assist o un premio. Basta accettare prima della partita.'],
  ['Pronostici per tutti','Anche chi salta la gara può scegliere 1, X o 2 dalla Home.']
 ],
 '38.1':[
  ['Sfide a portata di mano','Segui i traguardi, confronta i duelli e gioca il tuo pronostico dalla barra in basso.'],
  ['Leggende','Ritrova le figurine storiche in Giocatori → Leggende.']
 ],
 '38.0':[
  ['Carriera e trofei','Apri una figurina per trovare i sette traguardi, i crediti del gruppo e le edizioni speciali.'],
  ['Wrapped','Scegli una stagione o un mese e condividi la tua storia con la finitura che hai sbloccato.']
 ],
 '37.19':[
  ['125 nuove opzioni per il tuo avatar','Apri la tua figurina e scegli Modifica avatar. Trovi 60 tagli, nuove barbe, accessori e segni da combinare.'],
  ['Espressioni rapide','Nella sezione Viso prova nove espressioni. Poi regola occhi, bocca e sopracciglia come preferisci.']
 ],
 '37.17':[
  ['Un cuore per le Leggende','Tocca il cuore per mostrare il tuo apprezzamento. Toccalo di nuovo per toglierlo. Il gruppo vede solo il totale.'],
  ['La tua figurina in una storia','Apri una scheda e scegli Condividi storia. Puoi salvare l’immagine o inviarla dal telefono.']
 ],
 '37.16':[
  ['Leggende','In Giocatori trovi le figurine di chi ha fatto la storia del gruppo. Aprile per scoprire le abilità speciali e i ricordi della squadra.'],
  ['Oltre il 99','Le leggende possono arrivare a 120. Questi numeri sono per gioco e restano fuori dalle classifiche e dal mercato.']
 ],
 '37.15':[
  ['La tua rosa fantasy','In Classifica → Mercato hai 10 milioni virtuali per scegliere fino a cinque figurine. La rosa resta su questo dispositivo.'],
  ['Nuove quotazioni','Apri una figurina nel mercato per capire quanto pesano risultati, presenze, gol, assist e premi.'],
  ['Pronostici','Confronta le squadre prima del calcio d’inizio e controlla la percentuale di esiti indovinati.']
 ],
 '37.14':[
  ['Mercato in Classifica','Filtra le quotazioni per ruolo e confronta due figurine. Tutti i valori sono di fantasia.'],
  ['Pronostici 1X2','Scegli Bianchi, pareggio o Neri prima della partita. Ogni previsione esatta vale un punto a parte.'],
  ['Più spazio sul campo','Figurine più piccole e una conferma in più per pubblicare le squadre.']
 ],
 '37.13':[
  ['Il mercato delle figurine','In Giocatori apri Mercato per confrontare le quotazioni in euro di fantasia. Tocca un nome per vedere il grafico.'],
  ['La tua squadra sul campo','Passa dalle figurine alle maglie. L’app ricorda la vista che scegli.'],
  ['Giocatore del mese','Una sola figurina viola per il mese concluso. Nella scheda apri Premi per vedere tutti i mesi vinti.']
 ],
 '37.11':[
  ['Cinque voci in campo','La telecronaca si arricchisce di 90 tracce sintetiche e sei nuovi duetti. Il master può provare ogni voce in Stadio.']
 ],
 '37.10':[
  ['Telecronaca pronta','Il master del gruppo abilitato può scaricare la raccolta da Account o aprendo Stadio. Le frasi restano disponibili sul dispositivo.']
 ],
 '37.9':[
  ['La tua partita','Data, orario e campo sono in primo piano. Tocca la tua risposta per modificare la disponibilità.'],
  ['Una maglia nuova','In Account apri Modifica avatar. Prova i nuovi colori e motivi, il casco da portiere e gli sfondi.'],
  ['Tre palloni','Il pallone cambia con la data della partita. Tutti vedono lo stesso disegno.']
 ],
 '37.8':[
  ['La tua nuova figurina','Apri il profilo e passa da Numeri a Premi o Partite.'],
  ['Gara in primo piano','Orario, campo e squadre sono nella panoramica. Tocca la tua maglia per aprire la scheda.'],
  ['Undicesimo sulla Home','In Account trovi la guida per installare l’app e attivare gli avvisi di gara.']
 ],
 '32':[['Turni in porta','Le squadre confermate seguono l’ordine dei cambi concordato prima del calcio d’inizio.'],['Premi','Un premio condiviso può andare a due giocatori. I bonus restano separati dalla pubblicazione dei premi.']],
 '31':[
  ['Premi condivisi','Due primi con almeno due voti a testa possono dividersi il premio. Con tre o più primi il premio resta libero.'],
  ['Gol e assist','Nelle nuove gare valgono +0,25 ciascuno, fino a +1,50 complessivi per giocatore. Il master conferma i bonus.'],
  ['Prima della chiusura','Il master vede quanti primi sono irraggiungibili e quante categorie sono in parità, senza vedere le preferenze.']
 ],
 '30.3':[['Riepilogo dei premi','Dopo il salvataggio dei premi il master può condividere i punti proposti. La foto definitiva mostra i bonus confermati, i totali e i vincitori per squadra.']],
 '30.2':[['Voti dei candidati','Il master vede i voti dei primi e il totale valido per ciascun premio sospeso. I voti individuali restano privati.']],
 '30.1':[['Premi in sospeso','Il master ora distingue subito chi è primo da solo dai pari merito. La soglia per il premio automatico resta oltre il 50% dei voti validi.']],
 '30':[
  ['Dopo la partita','Rivedi gol, assist e variazioni delle abilità dalla tua figurina.'],
  ['Coccarde e TOTM','Scopri i premi della settimana e la selezione del mese nell’album.'],
  ['Voti e premi','Controlla le scelte prima di inviarle. Il master risolve i pari merito e conferma i bonus.']
 ]
}
