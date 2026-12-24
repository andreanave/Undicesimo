import {teamWinner,surveyCategories} from './match.mjs?v=30'

// Solo per la prova in memoria. I voti veri sono aggregati sul server.
export function simulateAwards(game,ballots){
 const awards={}
 for(const key of Object.keys(surveyCategories))for(const side of ['a','b']){
  const field=key+'-'+side
  const counts={}
  for(const [player,choices] of Object.entries(ballots)){
   const choice=choices[field]
   if(choice&&choice!==player&&game[side].includes(choice))counts[choice]=(counts[choice]??0)+1
  }
  const winner=teamWinner(game[side],counts)
  if(winner&&2*counts[winner]>Object.values(counts).reduce((a,b)=>a+b,0))awards[field]=winner
 }
 return awards
}

export function sampleBallots(game,player,choices){
 const ballots={[player]:choices}
 // Le quattro schede di esempio sono riproducibili, anche tornando indietro.
 for(const id of [...game.a,...game.b].filter(id=>id!==player).slice(0,4)){
  const ballot={}
  for(const [i,key] of Object.keys(surveyCategories).entries()){
   for(const side of ['a','b']){
    const team=game[side]
    const first=choices[key+'-'+side]||team[i]
    ballot[key+'-'+side]=first===id?team[(team.indexOf(id)+1)%5]:first
   }
  }
  ballots[id]=ballot
 }
 return ballots
}
