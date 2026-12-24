import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newerVersion,releaseNotes} from './versione.mjs'
test('La PWA riconosce le versioni numeriche più recenti senza retrocedere',()=>{
 const html=v=>'<script type="module" src="app.js?v='+v+'"></script>'
 assert.ok(newerVersion(html('30.10'),'30.9'))
 assert.ok(newerVersion(html('31'),'30.11'))
 for(const v of ['30','29','30.0','30-beta','31&x',''])assert.equal(newerVersion(html(v),'30'),false)
 assert.equal(newerVersion('<h1>Errore</h1>','30'),false)
})
test('Entrambi gli ingressi condividono la versione anche senza annunci',()=>{
 const versions=['index.html','gruppo.html'].map(path=>readFileSync(path,'utf8').match(/app\.js\?v=([\d.]+)/)[1])
 assert.equal(versions[0],versions[1])
 assert.ok(versions[0])
 assert.equal(releaseNotes['33'],undefined)
 assert.equal(releaseNotes['34'],undefined)
})
