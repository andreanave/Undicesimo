// Battute originali per il calcetto. I nomi identificano i modelli sintetici.
export const speakers=['Adani','Piccinini','Pardo']
const calls={
 goal:[
  ['Ma che cosa ha fatto! Fatemi rivedere questo gol!','La zampata! Rete! Rete! Non gli è servito altro!','Colpisce lui, colpisce ancora lui! E la rete si gonfia!'],
  ['Gooooool! Ha disegnato una porta dentro la porta!','Ci prova. Ci riesce! Che gol!','Dentro, dentro, dentro! Ci voleva il goniometro per metterla lì!'],
  ['Guardate come la tratta! Il pallone gli vuole bene!','Un lampo! Pallone in fondo al sacco!','Gol! Un istante fa era chiuso, adesso è in copertina!'],
  ['Che bellezza! Ha fatto ballare anche la recinzione!','Ancora lì! E la mette! Incredibile!','Ma dove l’ha infilata? Il portiere sta ancora facendo i conti!'],
  ['Gol! Questa la racconta ai nipoti già domani mattina!','Tutto in un attimo. Rete! E che rete!','Signori, si è acceso il campo! Che gol si è inventato!'],
  ['Quel pallone ha bussato, è entrato e ha chiuso la porta!','Secco, preciso. Gol! Nessuno si è mosso!','Gol! Aveva detto che passava solo a salutare!'],
  ['Si è preso un pezzetto di cielo sopra il sintetico! Gol!','Una sentenza! Il portiere può solo guardare!','Eccolo qua, eccolo qua! Il gol che fa saltare la panchina!'],
  ['Ragazzi, qui c’è un’opera d’arte e il museo è aperto fino alle dieci!','Che giocata! Si gira anche il custode!','Il pallone è in rete, la borraccia è in tribuna! Che festa!'],
  ['Goooool! E adesso chi glielo dice che domani si lavora?','La piazza! Missione compiuta, palla al centro!','Si gonfia la rete! E si gonfia anche il petto del marcatore!'],
  ['La porta era piccola. L’idea era gigantesca!','Rete! Ha fatto sembrare facile una cosa difficilissima!','Gol! Segnatevi il minuto, perché in chat durerà una settimana!']
 ],
 assist:[
  ['Non c’era spazio. L’ha inventato con un passaggio!','L’imbucata! È lì che nasce tutto!','Palla morbida, morbida! Consegna a domicilio!'],
  ['Lo vede prima ancora che parta. Questa è intesa!','Il suggerimento è perfetto. Basta spingerla!','Ha messo il pallone proprio dove arriva il piede!'],
  ['Ha dato amore al compagno attraverso un pallone!','Occhio al passaggio. Vale mezzo gol!','Gli ha apparecchiato la tavola. Mancava solo il tovagliolo!'],
  ['Ditemi voi come ha visto quel corridoio da lì!','Il tocco che cambia tutto! Millimetrico!','Due contro uno, scelto il tempo giusto. Che regalo!'],
  ['È una lettera scritta col piede. E arriva al destinatario!','Altruista! La serve e va già a festeggiare!','Lo ha mandato in porta con le istruzioni già allegate!'],
  ['Il gol lo firma uno, ma la penna gliel’ha data l’altro!','Una palla col contagiri. Da manuale!','Visione panoramica! Ha visto pure il parcheggio dietro la porta!'],
  ['La difesa legge, lui ha già girato pagina. Che assist!','L’ultimo passaggio! Nemmeno un centimetro di troppo!','Assist al bacio! Ora almeno un grazie glielo deve dire!']
 ],
 keepers:[
  ['Cambio portieri! Coraggio, ora tocca a voi!','Si cambia in porta. Sotto i prossimi!','Giro di guanti! Avanti i nuovi portieri!'],
  ['Cambio in porta! Da qui il calcio si vede in un altro modo!','Portieri, cambio! Occhio alla ripresa!','È il turno dei portieri! Fate il cambio, niente scuse!']
 ],
 equalizer:[['Di nuovo insieme! Questa partita ha due cuori!','La riprendono! È di nuovo parità!','Pari, pari, pari! Tutto da rifare!']],
 lead:[['Adesso sono davanti! È cambiato il vento!','La mettono dentro! E si prendono il vantaggio!','Freccia accesa, sorpasso riuscito! Sono avanti!']],
 comeback:[['Erano sotto e ora comandano! Che ribellione!','Clamoroso! Hanno capovolto la partita!','L’hanno girata come una frittata! Rimonta completata!']],
 brace:[['Due volte lui! E due volte ci ha fatto alzare in piedi!','Doppietta! Si ripete, implacabile!','E sono due! Gli hanno lasciato il bis!']],
 hat:[['Tre gol! Portategli il pallone, se lo abbraccia tutta la notte!','Tripletta! Semplicemente incontenibile!','Uno, due e tre! Il pallone però è del centro sportivo!']],
 last:[['Cinque minuti alla fine! Adesso si corre anche con il cuore!','Ultimi cinque minuti. Qui si decide tutto!','Mancano cinque minuti! Il fiato è finito, le idee forse no!']],
 end:[['È finita! Questo campo stasera ha raccontato una storia!','Triplice fischio! Si chiude qui la partita!','Finisce qui! Adesso parte il recupero al bancone!']]
}
// Due voci diverse per ogni coppia. La risposta parte solo dopo l’assist.
const pairs=[
 [1,'Rete! Chi gli ha dato un pallone così?',0,'Uno che ha visto il futuro un secondo prima di noi!'],
 [0,'Che gol! Ma fermate il video un attimo prima!',2,'Eccolo, il passaggio! Ha tagliato il campo in due!'],
 [2,'Gol! Questa me la dovete spiegare!',1,'Basta guardare l’assist. Tutto lì!'],
 [1,'La mette dentro! Tutto merito suo?',2,'Aspetta, aspetta! C’è un cameriere da ringraziare!'],
 [0,'Una poesia! Chi ha scritto il primo verso?',1,'L’uomo dell’assist! Una precisione chirurgica!'],
 [2,'Il gol è servito! Chi paga il conto?',0,'Chi ha segnato! Dopo quell’assist, la cena è il minimo!']
]
const num=n=>String(n+1).padStart(2,'0')
const line=(kind,id,text,i)=>({kind,id,text,speaker:speakers[i],edition:2})
const singles=Object.entries(calls).flatMap(([kind,rows])=>rows.flatMap((row,n)=>
 row.map((text,i)=>line(kind,['ad','pi','pa'][i]+'-'+kind+'-'+num(n),text,i))))
const duets=pairs.flatMap(([i,a,j,b],n)=>[
 line('apertura','apertura-mix-'+num(n),a,i),
 line('risposta','risposta-mix-'+num(n),b,j)
])
export const newCalls=[...singles,...duets]

// Etichette delle tracce incluse. I file personali mantengono il proprio ruolo.
export const castNames=[...speakers,'Caressa','Bergomi']
export const castOptions=castNames.map(name=>'<option>'+name+'</option>').join('')
export function narrator(item){
 if(item.edition===2)return item.speaker
 if(item.kind==='crowd')return 'Pubblico'
 if(['assist','keepers','risposta'].includes(item.kind))return 'Bergomi'
 if(!item.fish&&!['goal','apertura'].includes(item.kind)&&Number(item.id.slice(-2))%2===0)return 'Bergomi'
 return 'Caressa'
}
