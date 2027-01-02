import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const html=fs.readFileSync('dist/atlas/index.html','utf8')
function embedded(name){
 const marker='const '+name+'='
 const start=html.indexOf(marker+'{')+marker.length
 return JSON.parse(html.slice(start,html.indexOf(';\n',start)))
}
const city=embedded('city'),inventory=embedded('streetPriorities')
const start=html.indexOf('function surveyedWorldStreets(')
assert(start>0)
const layer=vm.runInNewContext(html.slice(start,html.indexOf('function createWorldMap(',start))+';surveyedWorldStreets')
const {features,search}=layer(city,inventory)
const sections=features.filter(f=>f.surveySection)
const rows=inventory.streets.filter(r=>r.jobStatus==='complete'&&!r.roadId&&r.draft)
assert.equal(search.length,rows.length)
assert.equal(new Set(search.map(f=>f.name)).size,rows.length)
assert.equal(new Set(sections.map(f=>f.id)).size,sections.length)
for(const row of rows){
 const draft=JSON.parse(fs.readFileSync('atlas/drafts/'+row.draft+'-draft.json'))
 const route='progress-'+row.visitor.slug
 const result=search.find(f=>f.atlasKey==='streets/'+route)
 const streets=features.filter(f=>f.type==='street'&&(f.streetTitle||f.name)===row.visitor.name)
 assert.equal(streets.length,draft.segments.length,route)
 assert(streets.length>0&&result.surveyAliases.has(row.street))
 for(const [i,s] of draft.segments.entries()){
  const f=streets[i]
  assert(f.network&&f.surveySection&&f.width>0&&f.blockRoute===route)
  assert.equal(f.width,s.section.provisionalFt)
  assert.equal(f.paths.length,1)
  assert.deepEqual(f.paths[0],s.trace,route+' section '+i)
  assert.equal(result.paths[i],f.paths[0])
 }
}
for(const r of city.streetRegister.streets)for(const s of r.segments){
 if(s.object!=null)assert(features.includes(city.objects[s.object]),s.id)
}
assert(city.objects.every(f=>!f.surveySection))
console.log(rows.length,'surveys,',sections.length,'independent World Map sections')
