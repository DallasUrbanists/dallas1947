// Check the actual Atlas payload after building, including streets that
// consist of a mixture of transit fits, graph estimates and survey blocks.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const html=fs.readFileSync('dist/atlas/index.html','utf8')
function embedded(name){
 const marker='const '+name+'='
 const at=html.indexOf(marker+'{')
 assert(at>=0,name)
 const start=at+marker.length
 return JSON.parse(html.slice(start,html.indexOf(';\n',start)))
}
const city=embedded('city')
const roads=city.objects.filter(x=>x.type==='street').map(f=>({...f,name:f.streetTitle||f.name}))
const rows=embedded('streetPriorities').streets.filter(r=>r.draft)
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const key=s=>s.toLowerCase().replaceAll('.','').replace(/^(north|south|east|west|[nsew]) /,'')
 .replace(/ (street|st|ave|avenue|road|rd|boulevard|blvd)$/,'').replace(/^2nd$/,'second').replace(/^7th$/,'seventh')
// A single street may run across multiple map objects. Walk their actual
// chords in both directions and include interior vertices as possible ties.
function connected(paths,a,b){
 const seen=new Set(),todo=[a]
 while(todo.length){
  const p=todo.pop()
  if(distance(p,b)<5)return true
  for(const line of paths){
   if(seen.has(line)||!line.some(q=>distance(p,q)<5))continue
   seen.add(line)
   todo.push(...line)
  }
 }
 return false
}
for(const name of ['Main Street','Commerce Street','Pacific Avenue','Cedar Springs Road','Harwood Street','Cole Avenue']){
 const pieces=roads.filter(f=>key(f.name)===key(name))
 assert(pieces.length>1,name)
 assert(pieces.every(f=>f.name===name&&(!f.label||f.label===name)),name+' map labels')
}
for(const r of city.streetRegister.streets.filter(r=>r.type!=='Alley')){
 const names=new Set(roads.filter(f=>key(f.name)===key(r.name)).map(f=>f.name))
 assert(names.size<=1,r.name+' registered map names: '+[...names].join(', '))
 for(const gap of r.gaps||[])assert(gap.reason,r.name+' undocumented offset')
}
let breaks=0,sections=0
for(const row of rows){
 const name=row.visitor.name
 const matches=roads.filter(f=>key(f.name)===key(name))
 const labels=new Set(matches.map(f=>f.name))
 assert(labels.size<=1,name+' has competing map names: '+[...labels].join(', '))
 const paths=matches.flatMap(f=>f.paths)
 const draft=JSON.parse(fs.readFileSync('atlas/drafts/'+row.draft+'-draft.json'))
 assert.deepEqual(row.sections.map(s=>s.points),draft.segments.map(s=>s.trace),name+' thumbnail')
 const gaps=[]
 for(let i=1;i<row.sections.length;i++){
  const a=row.sections[i-1].points.at(-1),b=row.sections[i].points[0]
  if(distance(a,b)===0)continue
  gaps.push([draft.segments[i-1].to,draft.segments[i].from,+distance(a,b).toFixed(2)])
  assert(!connected(paths,a,b),name+' has a World Map path across '+a+' to '+b+' — review the source and reconcile the draft')
 }
 assert.deepEqual(gaps,draft.gaps.map(g=>[g.from,g.to,g.ft]),name+' break inventory')
 breaks+=gaps.length
 sections+=row.sections.length
}
for(const slug of ['cedarsprings','harwood']){
 const row=rows.find(r=>r.draft===slug)
 const paths=roads.filter(f=>f.name===row.visitor.name).flatMap(f=>f.paths)
 const [start,end]=slug==='cedarsprings'?['Woodrow','Turtle Creek at Bowen']:['Hickory','City Park']
 const from=row.sections.find(s=>s.block?.startsWith(start+' to ')).points[0]
 const to=row.sections.find(s=>s.block?.endsWith(' to '+end)).points.at(-1)
 assert(connected(paths,from,to),slug+' missing map connection')
 assert(row.sections.every((s,i)=>!i||distance(s.points[0],row.sections[i-1].points.at(-1))===0),slug)
}
assert(roads.some(f=>f.name==='Bryan Pkwy'))
assert(roads.some(f=>f.name==='Lemmon approach'&&String(f.paths[0][0])==='156,-10577'))
console.log(rows.length,'drafts,',sections,'sections,',breaks,'reviewed breaks')
