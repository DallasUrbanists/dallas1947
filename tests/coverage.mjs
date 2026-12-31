import assert from 'node:assert/strict'
import fs from 'node:fs'
import {summarize} from '../atlas/coverage.mjs'

const claims=[
 {id:'A',build:'Built',evidence:'Inferred'},
 {id:'B',build:'Partial',evidence:'Disputed'},
 {id:'C',build:'Not started',evidence:'Verified'}
]
const prior={revision:'v1',ids:['A','B','C'],passed:['A'],corrections:['B']}
const same=summarize(claims,prior,'v1')
assert.deepEqual(same.counts,{identified:3,modeled:1,partial:1,tested:1,verified:1,disputed:1,missing:1,correction:1,added:0,stale:0})
assert.deepEqual(same,summarize([...claims].reverse(),prior,'v1'))
const changed=summarize(claims.slice(1),prior,'v2').counts
assert.equal(changed.identified,3)
assert.equal(changed.missing,2)
assert.equal(changed.tested,0)
assert.equal(changed.stale,1)
const added=summarize([...claims,{...claims[2],id:'D'}],prior,'v3').counts
assert.equal(added.added,1)
assert.equal(added.modeled,1)
assert.throws(()=>summarize([...claims,claims[0]]),/Duplicate/)
const report=JSON.parse(fs.readFileSync('atlas/index.html','utf8').split('const atlasCoverage=')[1].split(';\n')[0])
const metrics=Object.fromEntries(report.groups.flatMap(g=>g.rows.map(r=>[r.key,r.counts])))
for(const r of Object.values(metrics)){
 assert.equal(r.modeled+r.partial+r.missing,r.identified)
 assert(r.tested<=r.modeled+r.partial)
}
assert.equal(metrics.blocks.modeled,176)
assert.equal(metrics.faces.modeled,153)
assert.equal(metrics.faces.missing,199)
assert.equal(metrics.survey.identified,194)
assert.equal(metrics.survey.missing,115)
assert.equal(metrics['grid-alignment'].disputed,2)
assert.equal(metrics.rail.missing,1)
assert.equal(metrics.yard.identified,22)
assert.equal(metrics.routes.identified,81)
assert.equal(JSON.stringify(report).includes('dt-jackson'),false)
console.log('Atlas coverage passed · retained IDs, new discoveries, independent claims and stale checks')
