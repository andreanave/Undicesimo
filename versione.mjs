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
 '30.3':[['Riepilogo dei premi','Dopo il salvataggio dei premi il master può condividere i punti proposti. La foto definitiva mostra i bonus confermati, i totali e i vincitori per squadra.']],
 '30.2':[['Voti dei candidati','Il master vede i voti dei primi e il totale valido per ciascun premio sospeso. I voti individuali restano privati.']],
 '30.1':[['Premi in sospeso','Il master ora distingue subito chi è primo da solo dai pari merito. La soglia per il premio automatico resta oltre il 50% dei voti validi.']],
 '30':[
  ['Dopo la partita','Rivedi gol, assist e variazioni delle abilità dalla tua figurina.'],
  ['Coccarde e TOTM','Scopri i premi della settimana e la selezione del mese nell’album.'],
  ['Voti e premi','Controlla le scelte prima di inviarle. Il master risolve i pari merito e conferma i bonus.']
 ]
}
