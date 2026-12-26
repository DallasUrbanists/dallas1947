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
const scope={assert,report:null}
vm.runInNewContext(js.slice(0,js.indexOf('const $='))+`
assert.equal(districts.length,7)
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
