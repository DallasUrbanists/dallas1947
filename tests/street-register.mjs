import assert from 'node:assert/strict'
import fs from 'node:fs'
import {compileStreets,streetInputs} from '../atlas/street-inventory.mjs'
import {resolveStreet} from '../atlas/street-scope.mjs'

const input=streetInputs()
const audit=compileStreets(input)
const {register,issues,gridReview,baseline,queue}=audit
const select=(...args)=>resolveStreet(register,...args)
const rows=result=>result.runs.flat()
assert.deepEqual(register.streets.map(s=>s.segments.length),[15,18,17,15,1,1,0,0,0])
assert.equal(rows(select('Clover Alley'))[0].id,'AL-001-S001')
assert.equal(select('AL-004').area,'Commerce and Main · Lamar to Poydras')
assert.throws(()=>select('Unnamed alley'),/Ambiguous/)
const service=structuredClone(input)
const sr={id:'SR-001',type:'Service road',name:'Test service road',area:'Test block',ref:'Fixture',publicAccess:true,segments:[{id:'SR-001-S001',path:[[0,0],[1,0]]}]}
service.manifest.streets.push(sr)
assert.equal(resolveStreet(compileStreets(service).register,sr.name).street,sr.id)
sr.publicAccess=false
assert.throws(()=>compileStreets(service),/public identity/)
assert.equal(Object.keys(gridReview).length,56)
assert.equal(issues.filter(o=>o.reason.startsWith('Shared')).length,11)
assert.equal(issues.filter(o=>o.reason.startsWith('Multiple')).length,3)
assert.equal(baseline.synthetic,43)
assert.ok(queue.candidates.some(o=>o.id==='return-main'))
assert.ok(!queue.candidates.some(o=>o.name==='MAIN PL'))
assert.equal(queue.pendingJoins.length,2)
assert.equal(rows(select('Main Street')).length,15)
assert.deepEqual(rows(select('RD-001-DT')),rows(select('Main St.')))
const block=select('Main',{from:'Market Street',to:'Austin',side:'both'})
assert.deepEqual(block,select('RD-001-S003'))
assert.deepEqual(block,select('Main',{from:'IN-004',to:'IN-003'}))
const [market]=rows(block)
assert.deepEqual(market.grid,['H/1/1'])
assert.equal(market.survey,'dt-main-market-austin')
assert.deepEqual(market.faces.map(o=>o.id),['RD-001-S003-F1','RD-001-S003-F2'])
assert.deepEqual(rows(select('RD-001-S003-F1'))[0].faces,[market.faces[0]])
assert.deepEqual(rows(select('Main',{from:'Market',to:'Austin',side:'South'}))[0].faces,[market.faces[1]])
assert.equal(rows(select('IN-003')).length,2)
assert.equal(Object.keys(audit.junctions).length,69)
assert.deepEqual(audit.junctions['IN-003'].crossing,['dt-market-commerce-main','dt-market-main-elm'])
assert.deepEqual(audit.junctions['IN-004'].crossing,['dt-austin-commerce-main','dt-austin-main-elm'])
assert.equal(gridReview['H/1/1'].checks.paving.evidence,'Inferred')
assert.deepEqual(rows(select('RD-003-S017'))[0].sharedWith,['RD-003-S015','RD-003-S016'])
assert.throws(()=>select('Main',{from:'Houston'}),/both boundaries/)
assert.throws(()=>select('Main',{from:'Houston',to:'Unknown'}),/boundary/)
assert.throws(()=>select('Main',{side:'east'}),/face/)
assert.throws(()=>select('RD-001-S003',{from:'Market',to:'Lamar'}),/exceeds/)

// Source iteration order and transient graph node indices must not leak.
const reordered=streetInputs()
reordered.observations.reverse()
reordered.names.reverse()
reordered.manifest.streets.reverse()
reordered.grid.segments=Object.fromEntries(Object.entries(reordered.grid.segments).reverse())
const g=reordered.network.graph
g.nodes.reverse()
for(const edges of Object.values(g.links))for(const edge of edges){
 for(const k of [0,1])edge[k]=g.nodes.length-1-edge[k]
}
assert.deepEqual(compileStreets(reordered),audit)
const reversed=reordered.observations.find(o=>o.id===market.survey)
reversed.points.reverse()
const reverseBlock=rows(resolveStreet(compileStreets(reordered).register,market.id))[0]
assert.deepEqual(reverseBlock.vertices,[1,0])
assert.deepEqual(reverseBlock.faces,market.faces)

const broken=streetInputs()
delete broken.grid.segments['H/1/1']
const absent=compileStreets(broken)
assert.ok(absent.baseline.missing.includes('H/1/1'))
assert.equal(rows(resolveStreet(absent.register,market.id))[0].unresolved,true)
assert.equal(resolveStreet(absent.register,'Main').runs.length,3)
delete broken.network.graph.links[market.survey]
assert.ok(compileStreets(broken).issues.some(o=>o.id===market.id&&o.reason.includes('survey')))
broken.manifest.streets[0].segments[1].id=market.id
assert.throws(()=>compileStreets(broken),/Duplicate/)
const changed=streetInputs()
changed.manifest.streets[0].intersections['IN-003']='Austin'
assert.throws(()=>compileStreets(changed),/No matching cross street/)

// Synthetic naming and interruption fixtures, never published as Dallas history.
const fixture=structuredClone(register)
const [road,other,integral]=fixture.streets
Object.assign(road,{name:'Mockingbird Lane',district:'A',aliases:[],sections:[
 {id:'RD-001-W',name:'West Mockingbird Lane',from:'IN-001',to:'IN-004',end:.4},
 {id:'RD-001-E',name:'East Mockingbird Lane',aliases:['E Mockingbird Ln'],from:'IN-003',to:'IN-016',start:.4}
]})
Object.assign(other,{name:road.name,district:'B',aliases:[]})
Object.assign(integral,{name:'North Star Street',aliases:[]})
const find=(...args)=>resolveStreet(fixture,...args)
assert.throws(()=>find(road.name),/Ambiguous/)
assert.equal(find(road.name,{district:'B'}).street,other.id)
assert.equal(find('North Star Street').street,integral.id)
assert.throws(()=>find('Star Street'),/Unknown/)
assert.deepEqual(rows(find('RD-001-W')).at(-1).range,[0,.4])
assert.deepEqual(rows(find('E. Mockingbird Ln'))[0].range,[.4,1])
road.sections[1].start=.6
assert.equal(rows(find('East Mockingbird Lane'))[0].id,market.id)
road.segments.splice(2,1)
road.gaps=[{from:'IN-003',to:'IN-004',reason:'Documented interruption'}]
assert.deepEqual(find(road.id).runs.map(r=>r.length),[2,12])
assert.deepEqual(find(road.id).gaps,road.gaps)
fixture.history.push({id:'RD-001-S099',successors:['RD-001-S001','RD-001-S002']})
assert.throws(()=>find('RD-001-S099'),/RD-001-S001, RD-001-S002/)

// Verify the actual public payload, including every path range.
const city=JSON.parse(fs.readFileSync('atlas/index.html','utf8').split('const city=')[1].split(';\n')[0])
const publicData=city.streetRegister
assert.equal(publicData.version,register.version)
assert.doesNotMatch(JSON.stringify(publicData),/dt-main|estimate-|sheets|gridReview|D08/)
for(const s of register.streets){
 const projection=rows(resolveStreet(publicData,s.id))
 assert.deepEqual(projection.map(p=>p.id),s.segments.map(o=>o.id))
 for(const [i,p] of projection.entries()){
  if(p.path){assert.deepEqual(p.path,s.segments[i].path);continue}
  assert.ok(!p.unresolved,p.id)
  const feature=city.objects[p.object]
  assert.equal(feature.type,'street')
  assert.equal(feature.name+' Street',s.name)
  assert.deepEqual(p.vertices,s.segments[i].vertices)
  assert.equal(feature.paths[0].length,Math.max(...p.vertices)+1)
  if(i){
   const prev=projection[i-1]
   assert.deepEqual(feature.paths[0][p.vertices[0]],city.objects[prev.object].paths[0][prev.vertices[1]])
  }
 }
}
assert(!('access' in publicData))
const {junctions}=publicData
const alleys=publicData.streets.filter(r=>r.type==='Alley')
assert.equal(alleys.length,5)
assert.equal(Object.keys(junctions).length,69)
const all=publicData.streets.flatMap(r=>r.segments.filter(s=>!s.path))
const byId=new Map(all.map(s=>[s.id,s]))
const parcels=JSON.parse(fs.readFileSync('model/parcels.json'))
const directory=new Set(JSON.parse(fs.readFileSync('atlas/buildings.json')).map(t=>t.key))
for(const {id,from,to,block} of all){
 assert.ok(block.alignment.span>0&&block.alignment.surveyLength>0)
 assert.ok(block.stations.length>=5)
 assert.equal(block.stations[0].at,0)
 assert.equal(block.stations.at(-1).at,block.alignment.span)
 assert.equal(block.faces.length,2)
 for(const face of block.faces){
  assert.ok(face.cells.length&&face.cells.every(c=>parcels.frames[c.cell]),face.id)
  assert.ok(face.sites.length,face.id)
  for(const t of face.sites){
   assert.ok(t.interval[0]>=0&&t.interval[0]<t.interval[1]&&t.interval[1]<=block.alignment.span,face.id)
   if(t.key)assert.ok(directory.has(t.key))
   for(const d of t.doors)assert.ok(block.stations.some(q=>q.at===d.at))
  }
 }
 for(const [i,q] of block.stations.entries()){
  if(i)assert.ok(q.at>block.stations[i-1].at)
  const p=block.parts[q.piece]
  assert.ok(p.from<=q.at&&p.to>=q.at)
  assert.equal(p.legal,null)
  assert.ok(Number.isFinite(q.y))
  assert.ok(q.clear.every((w,k)=>w==null||w>0&&w<=p.walks[k]))
 }
 for(const k of [from,to])assert.ok(junctions[k].links.includes(id))
 assert.ok(junctions[from].limit+junctions[to].limit<=block.alignment.span)
}
assert.ok(Object.values(junctions).every(o=>o.approaches.length>=2&&o.links.every(id=>byId.has(id))))
const main=byId.get('RD-001-S003').block
assert.deepEqual(main.parts[0].walks,[15,13])
assert.deepEqual(main.faces.map(f=>f.sites.length),[5,5])
assert.equal(main.faces[1].sites.at(-1).key,'Graham')
assert.equal(main.faces[1].sites.at(-1).doors.length,4)
assert.equal(junctions['IN-003'].control,'Traffic signals')
assert.equal(junctions['IN-004'].approaches.length,4)
assert.equal(main.stations.filter(q=>q.clear[0]!=null).length,5)
assert.ok(main.stations.some(q=>q.clear[0]&&q.clear[0]<15))
assert.equal(main.stations.find(q=>q.fields['Stop offset']).at,main.stops[0].at)
assert.equal(main.stations.find(q=>q.fields['Stop offset']).fields['Stop offset'].model,main.stops[0].offset)
assert.equal(byId.get('RD-002-S004').block.faces[1].access.building,'Greyhound')
assert.ok(alleys.some(a=>a.name==='Clover Alley'))
assert.ok(alleys.some(a=>a.name==='Unnamed alley'&&a.blocks.includes('RD-001-S005')))
for(const road of ['RD-001','RD-003']){
 const sites=byId.get(road+'-S011').block.faces.flatMap(f=>f.sites)
 assert.ok(sites.some(s=>s.key==='Harris'))
}
console.log('Street register passed: 9 streets, 65 blocks, 2 alley traces, 130 faces, 56 grid pieces and 69 junctions.')
