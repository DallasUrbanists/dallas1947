import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {streetInputs,compileStreets} from '../atlas/street-inventory.mjs'
import {compareStreet} from '../atlas/main-street.mjs'

// Review only. Never allocate permanent IDs from a provisional graph limit.
const [slug,dir='atlas/drafts']=process.argv.slice(2)
const runs={
 harwood:['restore-03321637737523','trace-harwood-south','trace-harwood'],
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
 const row=survey||input.names.find(o=>o.id===id)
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
const modern=compareStreet({id:'draft',segments,gaps},[],feet,city,osm)
for(const s of segments){
 const m=modern[s.id]
 s.stationFt=[m.start,m.end]
 s.comparison={pavement:m.segments,ways:m.ways,cbd:m.cbd}
 assert(m.end>m.start)
}
// Directional estimates may overlap the surveyed route. Keep them outside station totals.
const review=input.names.filter(o=>o.name.toLowerCase().match(new RegExp('^[ns] '+slug+' st$'))).map(o=>{
 const links=g.links[o.id]
 return {id:o.id,name:o.name,ends:[g.nodes[links[0][0]],g.nodes[links.at(-1)[1]]]}
})
const unmatched=Object.fromEntries([['pavement',city.pavement,'sb_id'],['ways',osm.ways,'way'],['cbd',city.cbd,'CBD_ID']].map(([key,rows,field])=>{
 const used=new Set(segments.flatMap(s=>s.comparison[key]))
 return [key,rows.map(r=>r[field]).filter(id=>!used.has(id))]
}))
const result={review,unmatched,target:input.manifest.target,status:'in-progress',direction:'south to north',
 units:'Atlas feet for traces. Grid offsets in metres. Grid profiles are provisional.',history,segments,gaps}
fs.writeFileSync('reports/'+slug+'-draft.json',JSON.stringify(result,null,2)+'\n')
console.table(segments.map(s=>[s.id,s.stationFt.join('Ã¢â‚¬â€œ'),s.comparison.pavement.join(),s.ties.join()]))
console.log(gaps)
