import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {streetInputs,compileStreets} from '../atlas/street-inventory.mjs'
import {compareStreet} from '../atlas/main-street.mjs'

// Review only. Never allocate permanent IDs from a provisional graph limit.
const [slug,dir='atlas/drafts']=process.argv.slice(2)
const runs={
 akard:['trace-akard-south','return-akard','trace-akard'],
 harwood:['restore-03321637737523','sd-harwood','trace-harwood-south','trace-harwood'],
 record:['record-south-young','return-record']
}
assert(Object.hasOwn(runs,slug))
const read=key=>JSON.parse(fs.readFileSync(dir+'/'+slug+'-'+key+'.json'))
const city=read('dallas'),osm=read('osm')
const feet=vm.runInNewContext(fs.readFileSync('roadmap/registration.js','utf8')+';surveyFeet')
const input=streetInputs(),{junctions}=compileStreets(input),g=input.network.graph
const surveys=input.observations.filter(o=>o.name.toLowerCase()===slug).sort((a,b)=>a.points[0][1]-b.points[0][1])
assert.equal(surveys.length,6)
const segments=[],gaps=[],history=[]
const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v)
function add(id){
 const edges=g.links[id]
 assert(edges.every(([a],i)=>!i||a===edges[i-1][1]),id)
 const nodes=[edges[0][0],...edges.map(e=>e[1])]
 if(g.nodes[nodes[0]][1]<g.nodes[nodes.at(-1)][1])nodes.reverse()
 const trace=nodes.map(n=>g.nodes[n])
 const survey=surveys.find(o=>o.id===id)
 const row=id==='estimate-ab983e90e2ed16'?{
  sheets:'1944–45 directory p. 1298 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3075/',
  note:'McKinney then Cedar Springs before Moody. Estimated alignment between shared graph nodes using the modern corridor. Exact 1947 line and access unknown.'
 }:id==='sd-harwood'?{
  sheets:'D301/8 ED 329 and 346, D290/14, D444/D457',
  note:'roadmap/gis/south_dallas.py RUNS and TIES. Hickory through Grand to Park Row. Graph generalizes the line south of Corinth. Crossing rights unknown.'
 }:survey||input.names.find(o=>o.id===id)
 const ties=Object.keys(junctions).filter(k=>junctions[k].crossing.includes(id))
 const block={id,from:id+'-start',to:id+'-end',trace,ties}
 if(survey){
  assert.equal(ties.length,2)
  assert(distance(trace[0],feet(row.points[0]))<1&&distance(trace.at(-1),feet(row.points.at(-1)))<1)
  block.grid=row.segments.map(key=>({key,...input.grid.segments[key]}))
 }
 history.push({id,sheets:row.sheets||row.earlier,note:row.note||row.detail||JSON.parse(fs.readFileSync('roadmap/restored.json'))[input.network.restored.indexOf(id)]?.[2],measured1947WidthFt:null})
 const last=segments.at(-1)
 if(last){
  const ft=distance(last.trace.at(-1),trace[0])
  if(ft)gaps.push({from:last.to,to:block.from,ft:+ft.toFixed(2)})
 }
 segments.push(block)
}
runs[slug].slice(0,-1).forEach(add)
surveys.forEach(o=>add(o.id))
add(runs[slug].at(-1))
if(slug==='harwood')add('estimate-ab983e90e2ed16')
const modern=compareStreet({id:'draft',segments,gaps},[],feet,city,osm)
// Width proxies are pinned so an extract refresh cannot silently revise the model.
const approaches={
 'trace-akard-south':['Blakeney to Canton',50],
 'return-akard':['Canton to Young',28],
 'trace-akard':['Pacific to McKinney',44],
 'restore-03321637737523':['Metropolitan to Park Row',30],
 'sd-harwood':['Park Row to Hickory',40],
 'trace-harwood-south':['City Park to Young',50],
 'trace-harwood':['Pacific to McKinney',44],
 'estimate-ab983e90e2ed16':['McKinney to Cedar Springs',44],
 'record-south-young':['South study edge to Young',52],
 'return-record':['Pacific to McKinney',33],
}
for(const s of segments){
 const m=modern[s.id]
 s.stationFt=[m.start,m.end]
 if(s.grid||approaches[s.id]){
  if(s.grid)assert.equal(s.grid.length,1)
  const pavement=m.segments.map(id=>city.pavement.find(p=>p.sb_id===id))
  const [block,width]=approaches[s.id]||[]
  const positive=pavement.map(p=>p.width_ft).filter(w=>w>0).sort((a,b)=>a-b)
  if(block){
   const fallback=s.id==='record-south-young'
   assert.equal(width,fallback?52:positive[Math.floor(positive.length/2)],s.id)
   s.basis=fallback?'Adjoining Young–Wood grid width. Study edge only.':'Upper median of positive modern Dallas widths by matched ID. Local variation unresolved.'
  }
  const {cl,cr}=s.grid?.[0]||{}
  s.section={
   ...(block?{block}:{}),
   provisionalFt:width??+((cl+cr)/0.3048).toFixed(2),
   readings:pavement.map(p=>({id:p.sb_id,year:p.insp_year,widthFt:p.width_ft>0?p.width_ft:null})),
   access:m.ways.map(id=>osm.ways.find(w=>w.way===id)).map(w=>({id:w.way,type:w.tags.highway}))
  }
  assert(s.section.provisionalFt>0)
 }
 s.comparison={pavement:m.segments,ways:m.ways,cbd:m.cbd}
 assert(m.end>m.start)
}
// Directional estimates may overlap the surveyed route. Keep them outside station totals.
const review=input.names.filter(o=>!segments.some(s=>s.id===o.id)&&o.name.toLowerCase().match(new RegExp('^[ns] '+slug+' st$'))).map(o=>{
 const links=g.links[o.id]
 return {id:o.id,name:o.name,ends:[g.nodes[links[0][0]],g.nodes[links.at(-1)[1]]]}
})
const unmatched=Object.fromEntries([['pavement',city.pavement,'sb_id'],['ways',osm.ways,'way'],['cbd',city.cbd,'CBD_ID']].map(([key,rows,field])=>{
 const used=new Set(segments.flatMap(s=>s.comparison[key]))
 return [key,rows.map(r=>r[field]).filter(id=>!used.has(id))]
}))
// Report proximity only. A short separation does not authorize joining controls.
for(const candidate of review){
 candidate.nearest=candidate.ends.map(point=>{
  const nearest=segments.flatMap(s=>[s.trace[0],s.trace.at(-1)].map((p,i)=>({
   end:i?s.to:s.from,ft:+distance(point,p).toFixed(2)
  }))).sort((a,b)=>a.ft-b.ft)[0]
  return nearest
 })
}
if(slug==='harwood'){
 const meeting=review.find(r=>r.id==='estimate-c6ccea1a0e31bf')
 assert.deepEqual(meeting.nearest[0],{end:segments[0].from,ft:0})
 assert.equal(review.find(r=>r.id==='estimate-3fec83fec166e4').nearest[0].ft,4.24)
}
const expected={record:[],harwood:[1104.97],akard:[65.63]}
assert.deepEqual(gaps.map(g=>g.ft),expected[slug],'Review changed control separations')
for(const [index,s] of segments.entries()){
 assert.equal(s.stationFt[0],index?segments[index-1].stationFt[1]:0)
 if(index&&s.grid&&segments[index-1].grid){
  const common=s.ties.filter(id=>segments[index-1].ties.includes(id))
  assert.equal(common.length,gaps.some(g=>g.to===s.from)?0:1)
 }
}
if(slug==='harwood'){
 const path=segments.find(s=>s.id==='sd-harwood').trace
 for(const [x,y] of [[6094,3485],[6271,3729],[6644,4189]])
  assert(path.some(([u,v])=>u===x&&v===y),'Review South Dallas tie')
}
for(const s of segments.filter(s=>!s.grid)){
  const links=g.links[s.id]
  const nodes=[links[0][0],...links.map(e=>e[1])]
  if(g.nodes[nodes[0]]!==s.trace[0])nodes.reverse()
  s.graphTies=nodes.map(node=>Object.keys(g.links).filter(k=>k!==s.id&&g.links[k].some(([a,b])=>a===node||b===node)))
 }
if(slug==='harwood'){
 const end=segments.at(-1)
 assert(end.graphTies[0].includes('trace-mckinney-north'))
 assert(end.graphTies.at(-1).includes('estimate-2d58056f35a86b'))
 const park=segments.find(s=>s.id==='trace-harwood-south')
 assert(park.graphTies.slice(0,2).every(t=>t.includes('estimate-3fec83fec166e4')))
}
if(slug==='record'){
 assert.deepEqual(segments.at(-1).graphTies.slice(1).flat(),['trace-ross','trace-corbin-west','return-munger','return-mckinney'])
}
if(slug==='akard'){
 assert(segments[0].graphTies[0].includes('trace-blakeney'))
 assert(segments[1].graphTies[0].includes('return-canton'))
 assert(segments.at(-1).graphTies[4].includes('trace-ross'))
 assert(segments.at(-1).graphTies.at(-1).includes('trace-mckinney-north'))
 const south=segments.find(s=>s.id==='dt-akard-jackson-commerce').section
 assert.deepEqual(south.readings.map(p=>p.widthFt),[null,null])
 assert.deepEqual(south.access,[{id:322124919,type:'pedestrian'}])
 assert.equal(segments.find(s=>s.id==='dt-akardn-commerce-main').section.readings[0].widthFt,22)
 assert(segments.find(s=>s.id==='dt-akard-jackson-commerce').ties.includes('IN-027'))
 assert(segments.find(s=>s.id==='dt-akardn-commerce-main').ties.includes('IN-028'))
}
const result={review,unmatched,target:input.manifest.target,status:'in-progress',direction:'south to north',
 units:'Atlas feet for traces. Grid offsets in metres. Grid profiles are provisional.',history,segments,gaps}
fs.writeFileSync('reports/'+slug+'-draft.json',JSON.stringify(result,null,2)+'\n')
console.table(segments.map(s=>[s.id,s.stationFt.join('-'),s.comparison.pavement.join(),s.ties.join()]))
console.log(gaps)
