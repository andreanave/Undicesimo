import test from 'node:test'
import assert from 'node:assert/strict'
import {sampleBallots,simulateAwards} from './fine-gara.mjs'
import {awardBonus} from './match.mjs'
const game={a:[...'abcde'],b:[...'fghij']}

test('la prova produce cinque schede senza autovoti né modifiche alla gara',()=>{
 const copy=structuredClone(game)
 const ballots=sampleBallots(game,'f',{'mvp-a':'a','mvp-b':'g'})
 assert.equal(Object.keys(ballots).length,5)
 for(const [id,choices] of Object.entries(ballots)){
  for(const [key,pid] of Object.entries(choices)){
   assert.notEqual(id,pid)
   assert.ok(game[key.at(-1)].includes(pid))
  }
 }
 const awards=simulateAwards(game,ballots)
 assert.equal(awards['mvp-a'],'a')
 assert.equal(awards['mvp-b'],'g')
 assert.deepEqual(copy,game)
})

test('in parità nessun vincitore e fra più premi vale solo il bonus più alto',()=>{
 const awards=simulateAwards(game,{
  a:{'mvp-b':'f','defence-b':'f','keeper-a':'b'},
  b:{'mvp-b':'f','defence-b':'f','keeper-a':'a'}
 })
 assert.deepEqual(awards,{'mvp-b':'f','defence-b':'f'})
 const match={...game,scoring:6,poll:{phase:'skipped',awards}}
 assert.equal(awardBonus(match,'f'),0)
 match.poll.phase='applied'
 assert.equal(awardBonus(match,'f'),.5)
})
