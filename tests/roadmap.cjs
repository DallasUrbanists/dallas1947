// Run after building. Exercise the data shipped in both offline documents.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const page=fs.readFileSync('roadmap/index.html','utf8')
const game=fs.readFileSync('index.html','utf8')
assert.equal(game,fs.readFileSync('dist/index.html','utf8'))
assert.equal(JSON.parse(game.match(/const ROADMAP_PAGE=(.*);\n/)[1]),page)
const js=page.split('<script>')[1].split('</script>')[0]
new vm.Script(js)
const guide=JSON.parse(fs.readFileSync('model/guide-index.json','utf8'))
const scope={assert,guide,report:null}
vm.runInNewContext(js.slice(0,js.indexOf('const $='))+`
assert.equal(districts.length,7)
const ll=([x,y])=>x>-96.87&&x< -96.74&&y>32.72&&y<32.84
assert.ok(districts.every(d=>ll(d.slice(2,4))))
assert.equal(new Set(atlas.buildings.map(b=>b.id)).size,862)
assert.equal(new Set(atlas.buildings.map(b=>b.block)).size,snapshot.blocks)
assert.ok(atlas.buildings.every(b=>b.rings.length&&b.rings.every(r=>r.length>=3&&r.every(ll))))
for(const [k,v] of Object.entries(guide)){
 const rows=atlas.buildings.filter(b=>b.block===k)
 assert.equal(rows.length,v.total,k)
 assert.equal(rows.filter(b=>['shown','predecessor'].includes(b.status)).length,v.shown,k)
 for(const key of ['held','excluded'])assert.equal(rows.filter(b=>b.status===key).length,v[key],k)
}
const shown=atlas.buildings.filter(b=>['shown','predecessor'].includes(b.status))
assert.equal(shown.length,848)
assert.deepEqual(['probable','inferred','unresolved'].map(c=>shown.filter(b=>b.confidence===c).length),[579,143,126])
assert.equal(shown.find(b=>b.id==='C9-P17').name,'Magnolia Building')
assert.equal(atlas.streets.length,157)
assert.equal(atlas.rails.length,14)
assert.ok([atlas.river,...atlas.roads,...atlas.minor,...atlas.rails.map(r=>r.points),...atlas.streets.map(r=>r.points)].every(r=>r.length>=2&&r.every(ll)))
assert.equal(city.children.length,2)
assert.deepEqual(districts.slice(1).map(scores).flat().filter(Boolean),[])
for(const n of records.values()){
 assert(n.score.every(s=>s>=0 && s<=1))
 assert(n.score[2]<=n.score[0] && n.score[2]<=n.score[1])
 if(!n.children)assert(milestones[n.phase])
}
for(const j of [0,1,2]){
 assert.equal(city.score[j],(city.children[0].score[j]+city.children[1].score[j])/2)
}
const width=[...records.values()].find(n=>n.name==='Pavement widths')
assert.equal(width.leaves.length,snapshot.main.length)
assert.deepEqual(width.score,[0,1,0])
assert.deepEqual(city.leaves.find(n=>n.name==='Sunday · Mar 2 schedule').score,[0,1,0])
assert.deepEqual(city.leaves.find(n=>n.review==='mismatch').score,[1,1,0])
assert.deepEqual(city.leaves.find(n=>n.review==='match').score,[1,1,1])
report={districts:districts.length,checks:city.leaves.length,segments:width.leaves.length,milestones:milestones.length}
`,scope)
console.log('Standalone and embedded roadmaps match. Scoring checks passed.',scope.report)
