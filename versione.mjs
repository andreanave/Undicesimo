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
export const releaseNotes={
 '33':[['Telecronaca in prova','Dieci esultanze, dieci commenti agli assist e avvisi per il finale di partita. Il tabellino e i punteggi non cambiano.']],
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
