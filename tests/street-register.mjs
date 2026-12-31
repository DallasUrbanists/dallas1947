import assert from 'node:assert/strict'
import fs from 'node:fs'
import {compileStreets,streetInputs} from '../atlas/street-inventory.mjs'
import {resolveStreet} from '../atlas/street-scope.mjs'

const input=streetInputs()
const audit=compileStreets(input)
const {register,issues,gridReview,baseline,queue}=audit
const select=(...args)=>resolveStreet(register,...args)
const rows=result=>result.runs.flat()
assert.deepEqual(register.streets.map(s=>s.segments.length),[35,71,40,16,14,16,24,1,1,0,0,0])
assert.equal(rows(select('Clover Alley'))[0].id,'AL-001-S001')
assert.equal(select('AL-004').area,'Commerce and Main · Lamar to Poydras')
assert.throws(()=>select('Unnamed alley'),/Ambiguous/)
const service=structuredClone(input)
const sr={id:'SR-001',type:'Service road',name:'Test service road',area:'Test block',ref:'Fixture',publicAccess:true,segments:[{id:'SR-001-S001',path:[[0,0],[1,0]]}]}
service.manifest.streets.push(sr)
assert.equal(resolveStreet(compileStreets(service).register,sr.name).street,sr.id)
sr.publicAccess=false
assert.throws(()=>compileStreets(service),/public identity/)
assert.equal(Object.keys(gridReview).length,98)
assert.equal(issues.filter(o=>o.reason.startsWith('Shared')).length,17)
assert.equal(issues.filter(o=>o.reason.startsWith('Multiple')).length,8)
assert.equal(baseline.synthetic,43)
assert.ok(queue.candidates.some(o=>o.id==='return-main'))
assert.ok(!queue.candidates.some(o=>o.name==='MAIN PL'))
assert.equal(queue.pendingJoins.length,2)
assert.equal(rows(select('Main Street')).length,35)
assert.deepEqual(rows(select('RD-001-DT')),rows(select('Main St.',{from:'Houston',to:'Pearl'})))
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
assert.equal(Object.keys(audit.junctions).length,224)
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
road.segments.splice(3,1)
road.gaps=[{from:'IN-003',to:'IN-004',reason:'Documented interruption'}]
assert.deepEqual(find(road.id).runs.map(r=>r.length),[3,31])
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
  assert.equal(feature.name+' '+s.type,s.name)
  assert.deepEqual(p.vertices,s.segments[i].vertices)
  assert.equal(feature.paths[0].length,Math.max(...p.vertices)+1)
  if(i){
   const prev=projection[i-1]
   if(prev.to!==p.from){
    assert.ok(s.gaps.some(g=>g.from===prev.to&&g.to===p.from&&g.reason))
    const [a,b]=feature.paths[0][p.vertices[0]],[x,y]=city.objects[prev.object].paths[0][prev.vertices[1]]
    assert.equal(Math.round(Math.hypot(a-x,b-y)),s.id==='RD-007'?72:s.id==='RD-004'?40:47)
    continue
   }
   assert.deepEqual(feature.paths[0][p.vertices[0]],city.objects[prev.object].paths[0][prev.vertices[1]])
  }
 }
}
assert(!('access' in publicData))
const {junctions}=publicData
const alleys=publicData.streets.filter(r=>r.type==='Alley')
assert.equal(alleys.length,5)
assert.equal(Object.keys(junctions).length,224)
const all=publicData.streets.flatMap(r=>r.segments.filter(s=>!s.path))
const byId=new Map(all.map(s=>[s.id,s]))
const parcels=JSON.parse(fs.readFileSync('model/parcels.json'))
const directory=new Set(JSON.parse(fs.readFileSync('atlas/buildings.json')).map(t=>t.key))
for(const {id,from,to,block,reconstruction} of all){
 assert.ok(block.alignment.span>0&&block.alignment.surveyLength>0)
 assert.ok(block.stations.length>=5)
 assert.equal(block.stations[0].at,0)
 assert.equal(block.stations.at(-1).at,block.alignment.span)
 assert.equal(block.faces.length,2)
 for(const face of block.faces){
  if(reconstruction){
   assert.equal(face.sites.length,0)
   assert.equal(face.cells.length,0)
   continue
  }
  assert.equal(!face.cells.length,id.startsWith("RD-006-")&&face.side==="south"||id.startsWith("RD-007-")&&face.side==="north",face.id)
  assert.ok(face.cells.every(c=>parcels.frames[c.cell]),face.id)
  const noSites=['001-F2','002-F2','006-F1','006-F2','014-F2'].map(v=>'RD-005-S'+v)
  if(id.startsWith("RD-006-")&&(face.side==="south"||[1,14].includes(Number(id.slice(-3)))))noSites.push(face.id)
  if(id.startsWith("RD-007-")&&face.side==="north")noSites.push(face.id)
  assert.equal(!face.sites.length,noSites.includes(face.id),face.id)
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
const corridor=rows(resolveStreet(publicData,'Main'))
assert.equal(resolveStreet(publicData,'Main').runs.length,1)
assert.equal(corridor[0].from,'IN-070')
assert.equal(corridor.at(-1).to,'IN-089')
assert.equal(corridor.filter(s=>s.reconstruction).length,20)
for(const [i,s] of corridor.entries()){
 const m=s.modern
 assert.ok(m.end>m.start&&m.segments.length&&m.ways.length,s.id)
 assert.equal(m.start,i?corridor[i-1].modern.end:0)
 assert.ok(m.widths.every(w=>w>0)&&m.sidewalks.flat().every(w=>w>0))
 assert.ok(s.pieces.every(p=>parseFloat(p.paving)>0&&p.lanes>0))
 if(s.reconstruction){
  assert.equal(s.existence,'Inferred')
  assert.deepEqual(s.block.parts[0].reading,[null,null,null])
  assert.ok(s.basis&&s.note&&!s.plates)
 }
}
assert.equal(Math.min(...corridor[0].block.stations.map(q=>q.y)),-24)
assert.deepEqual(corridor[0].block.parts[0].walks,[0,0])
assert.deepEqual(corridor[11].modern.widths,[44])
assert.equal(corridor[11].pieces[0].paving,'52 ft')
assert.equal(corridor[22].pieces[0].paving,'40 ft')
assert.equal(corridor[34].pieces[0].paving,'44 ft')
const elm=resolveStreet(publicData,'Elm')
assert.deepEqual(elm.runs.map(r=>r.length),[34,6])
assert.deepEqual(rows(select('RD-003-DT')).map(s=>s.id),rows(elm).slice(1,18).map(s=>s.id))
assert.deepEqual(junctions['IN-070'].links,['RD-001-S000','RD-003-S000'])
const historical=JSON.parse(fs.readFileSync('atlas/elm-history.json'))
const choices=JSON.parse(fs.readFileSync('atlas/elm-model.json'))
const dallas=JSON.parse(fs.readFileSync('atlas/elm-dallas.json'))
const osm=JSON.parse(fs.readFileSync('atlas/elm-osm.json'))
const blocks=rows(elm)
assert.equal(blocks.length,Object.keys(choices.decisions).length)
assert.ok(Object.values(historical.unresolved).every(v=>v===null))
for(const [i,s] of blocks.entries()){
 const m=s.modern,d=choices.decisions[s.id],p=choices.profiles[d.profile]
 assert.deepEqual(s.claims,d.claims)
 assert.ok(s.claims.every(id=>historical.events.some(e=>e.id===id)))
 assert.equal(s.flow,p.flow)
 assert.ok(m.end>m.start&&m.segments.length&&m.ways.length,s.id)
 assert.equal(m.start,i?blocks[i-1].modern.end:0)
 assert.ok(Math.abs(m.end-m.start-s.block.alignment.surveyLength)<.025)
 assert.ok(m.widths.every(w=>w>0)&&m.sidewalks.flat().every(w=>w>0))
 for(const t of s.block.parts){
  assert.equal(t.curbs[0]+t.curbs[1],p.width)
  assert.deepEqual(t.walks,d.walks||p.walks)
  assert.equal(t.lanes,p.lanes)
  if(s.reconstruction)assert.deepEqual(t.reading,[null,null,null])
 }
 for(const o of m.sections){
  const r=dallas.pavement.find(p=>p.sb_id===o.id)
  assert.equal(o.width,r.width_ft||null)
  assert.ok(m.roads.includes(r.Dalroads_ID))
 }
}
const spur=publicData.streets.find(r=>r.id==='RD-003').spur
assert.equal(spur.pavement,59544)
assert.ok(!blocks[0].modern.segments.includes(spur.pavement))
assert.deepEqual(spur.path.at(-1),blocks[0].block.alignment.ties.at(-1))
assert.deepEqual(blocks[0].block.parts[0].walks,[10,0])
assert.equal(blocks[0].flow,'Westbound')
assert.equal(Math.min(...blocks[0].block.stations.map(q=>q.y)),-24)
assert.equal(blocks[1].flow,'Both ways')
assert.deepEqual(blocks[1].modern.widths,[60])
assert.deepEqual(blocks[1].modern.cbdWidths.map(Number),[51])
assert.equal(blocks[1].pieces[0].paving,'52 ft')
assert.equal(blocks[39].pieces[0].paving,'16 ft')
assert.ok(blocks[28].modern.widths.includes(20))
assert.equal(blocks[28].pieces[0].paving,'40 ft')
for(const [records,id,key] of [[dallas.pavement,'sb_id','segments'],[osm.ways,'way','ways'],
 [dallas.walks,'ID','walkIDs'],[dallas.missing,'ID','missingIDs'],[dallas.ramps,'ID','rampIDs'],
 [dallas.lights,'OBJECTID','lightIDs'],[dallas.signs,'OBJECTID','signIDs'],[dallas.cbd,'CBD_ID','cbd'],
 [dallas.plan,'UNIQUEID','plan'],[dallas.terrain,'OBJECTID','terrainIDs']]){
 const got=new Set(blocks.flatMap(s=>s.modern[key]))
 if(key==='segments')got.add(spur.pavement)
 assert.deepEqual(got,new Set(records.map(r=>r[id])),key)
}
assert.deepEqual(new Set(dallas.city.map(r=>r.SEGMENT_ID)),new Set(dallas.pavement.map(p=>p.Dalroads_ID)))
const commerce=rows(resolveStreet(publicData,'West Commerce'))
const cm=JSON.parse(fs.readFileSync('atlas/commerce-model.json'))
const ch=JSON.parse(fs.readFileSync('atlas/commerce-history.json'))
const cd=JSON.parse(fs.readFileSync('atlas/commerce-dallas.json'))
const cw=JSON.parse(fs.readFileSync('atlas/commerce-osm.json'))
assert.equal(commerce.length,71)
assert.deepEqual(rows(select('RD-002-DT')).map(s=>s.id),commerce.slice(33,51).map(s=>s.id))
assert.equal(commerce[0].from,'IN-113')
assert.equal(commerce.at(-1).to,'IN-165')
assert.ok(Object.values(ch.unresolved).every(v=>v===null))
assert.deepEqual(new Set(cd.city.map(r=>r.SEGMENT_ID)),new Set(cd.pavement.map(r=>r.Dalroads_ID)))
for(const [i,s] of commerce.entries()){
 const m=s.modern,d=cm.decisions[s.id],p=cm.profiles[d.profile]
 assert.ok(m.end>m.start&&m.segments.length&&m.ways.length,s.id)
 assert.equal(m.start,i?commerce[i-1].modern.end:0)
 assert.ok(Math.abs(m.end-m.start-s.block.alignment.surveyLength)<.025)
 assert.deepEqual(m.segments,d.pavement)
 assert.deepEqual(m.ways,d.ways)
 assert.deepEqual(s.claims,d.claims)
 assert.ok(s.claims.every(id=>ch.events.some(e=>e.id===id)))
 assert.equal(s.flow,p.flow)
 for(const [i,t] of s.block.parts.entries()){
  assert.equal(t.curbs[0]+t.curbs[1],p.width)
  assert.deepEqual(t.walks,d.pieces?.[i].walks||p.walks)
  assert.equal(t.lanes,p.lanes)
  if(s.reconstruction)assert.deepEqual(t.reading,[null,null,null])
 }
}
const spurID=publicData.streets.find(r=>r.id===cm.street).spur.pavement
assert.equal(spurID,59547)
assert.equal(byId.get('RD-002-S129').pieces[0].paving,'60 ft')
assert.ok(Math.abs(byId.get('RD-002-S129').block.alignment.span-1969)<5)
assert.deepEqual(byId.get('RD-002-S000').block.parts[0].walks,[0,10])
assert.equal(Math.min(...byId.get('RD-002-S000').block.stations.map(s=>s.y)),-24)
assert.equal(byId.get('RD-002-S000').flow,'Eastbound')
assert.equal(byId.get('RD-002-S001').flow,'Both ways')
assert.deepEqual(byId.get('RD-002-S001').modern.widths,[50])
assert.deepEqual(byId.get('RD-002-S011').block.parts.map(t=>t.curbs),[[25.5,26.5],[26,26]])
assert.deepEqual(byId.get('RD-002-S033').modern.ways,[9941600])
for(const [key,field,identity] of [
 ['pavement','segments','sb_id'],['ways','ways','way'],['walks','walkIDs','ID'],['missing','missingIDs','ID'],
 ['ramps','rampIDs','ID'],['lights','lightIDs','OBJECTID'],['signs','signIDs','OBJECTID'],['signals','signalIDs','id'],
 ['plan','plan','UNIQUEID'],['cbd','cbd','CBD_ID'],['terrain','terrainTies','OBJECTID']]){
 const got=new Set(commerce.flatMap(s=>s.modern[field]))
 if(key==='pavement'){
  assert.equal(got.size,162)
  assert.ok(!got.has(spurID))
  got.add(spurID)
 }
 for(const id of cm.comparisonNotes.outside[key]){
  assert.ok(!got.has(id),key+' '+id)
  got.add(id)
 }
 const records=key==='ways'?cw.ways:cd[key]
 assert.deepEqual(got,new Set(records.map(o=>key==='terrain'?o.OBJECTID+'@'+o.geometry:o[identity])),key)
}
const jackson=resolveStreet(publicData,'Jackson St')
assert.deepEqual(jackson.runs.map(run=>run.length),[15,1])
assert.deepEqual(rows(select('RD-004-DT')).map(t=>t.id),jackson.runs[0].map(t=>t.id))
const jm=JSON.parse(fs.readFileSync('atlas/jackson-model.json'))
const jh=JSON.parse(fs.readFileSync('atlas/jackson-history.json'))
const jd=JSON.parse(fs.readFileSync('atlas/jackson-dallas.json'))
const jw=JSON.parse(fs.readFileSync('atlas/jackson-osm.json'))
assert.ok(Object.values(jh.unresolved).every(v=>v===null))
const js=rows(jackson)
assert.equal(js[0].from,'IN-054')
assert.equal(js.at(-1).to,'IN-167')
for(const [n,s] of js.entries()){
 const m=s.modern,d=jm.decisions[s.id],p=jm.profiles[d.profile]
 assert.equal(m.start,n?js[n-1].modern.end:0)
 assert.ok(m.segments.length&&m.ways.length&&m.cbd.length)
 assert.ok(Math.abs(m.end-m.start-s.block.alignment.surveyLength)<.025)
 assert.deepEqual([m.segments,m.ways,m.cbd],[d.pavement,d.ways,d.cbd])
 assert.deepEqual(s.claims,d.claims)
 assert.ok(s.claims.every(id=>jh.events.some(e=>e.id===id)))
 for(const [k,t] of s.block.parts.entries()){
  assert.equal(t.curbs[0]+t.curbs[1],p.width)
  assert.deepEqual(t.walks,d.pieces?.[k].walks||p.walks)
  assert.equal(t.lanes,p.lanes)
 }
}
assert.equal(js.at(-1).modern.end,5302.33)
assert.deepEqual(js.at(-1).block.parts[0].reading,[null,null,null])
assert.deepEqual(city.objects[js.at(-1).object].paths[0],jm.east.points)
assert.deepEqual(js.filter(s=>s.modern.access.some(o=>o.kind==='pedestrian')).map(o=>o.id),['RD-004-S008','RD-004-S009'])
assert.ok(js[8].modern.operations.some(o=>o.id==='1034.09'))
assert.deepEqual(js[8].modern.widths,[30])
assert.deepEqual(js[8].block.parts[0].curbs,[17.5,18.5])
for(const [key,field,id] of [
 ['city','roads','SEGMENT_ID'],['pavement','segments','sb_id'],['ways','ways','way'],['cbd','cbd','CBD_ID'],
 ['plan','plan','UNIQUEID'],['walks','walkIDs','ID'],['missing','missingIDs','ID'],['ramps','rampIDs','ID'],
 ['lights','lightIDs','OBJECTID'],['signs','signIDs','OBJECTID'],['signals','signalIDs','id'],['terrain','terrainTies','OBJECTID']]){
 const got=new Set(js.flatMap(s=>s.modern[field]))
 for(const excluded of jm.comparisonNotes.outside[key]){
  assert.ok(!got.has(excluded))
  got.add(excluded)
 }
 assert.deepEqual(got,new Set((key==='ways'?jw.ways:jd[key]).map(o=>key==='terrain'?o.OBJECTID+'@'+o.geometry:o[id])),key)
}
const wood=resolveStreet(publicData,'Wood St')
const ws=rows(wood)
assert.deepEqual(wood.runs.map(run=>run.length),[14])
const [wm,wh,wd,ww]=['model','history','dallas','osm'].map(name=>JSON.parse(fs.readFileSync('atlas/wood-'+name+'.json')))
assert.ok(Object.values(wh.unresolved).every(v=>v===null))
assert.equal(ws[0].from,'IN-168')
assert.equal(ws.at(-1).to,'IN-182')
assert.equal(ws.at(-1).modern.start,4368.59)
assert.equal(ws.at(-1).modern.end,4950.81)
assert.equal(ws.at(-1).pieces[0].alignment,'Disputed')
assert.deepEqual(ws.at(-1).modern.widths,[])
assert.ok(ws.at(-1).claims.includes('wood-oneway'))
assert.equal(ws.at(-1).flow,'One way · direction open')
assert.ok(ws.slice(0,-1).every(s=>s.flow==='Both ways'&&!s.claims.includes('wood-oneway')))
assert.deepEqual(ws[5].modern.widths,[36])
assert.equal(ws[6].block.parts.length,3)
assert.deepEqual(ws[9].block.parts[0].curbs,[17.5,18.5])
for(const [n,s] of ws.entries()){
 const m=s.modern,d=wm.decisions[s.id],p=wm.profiles[d.profile]
 assert.equal(m.start,n?ws[n-1].modern.end:0)
 assert.equal(!!m.segments.length,n!==13)
 assert.equal(!!m.ways.length,n!==13)
 assert.ok(Math.abs(m.end-m.start-s.block.alignment.surveyLength)<.025)
 assert.deepEqual([m.segments,m.ways,m.cbd],[d.pavement,d.ways,d.cbd])
 assert.deepEqual(s.claims,d.claims)
 assert.ok(s.claims.every(id=>wh.events.some(e=>e.id===id)))
 for(const [k,t] of s.block.parts.entries()){
  assert.equal(t.curbs[0]+t.curbs[1],p.width)
  assert.deepEqual(t.walks,d.pieces?.[k].walks||p.walks)
  assert.equal(t.lanes,p.lanes)
 }
}
for(const [key,field,id] of [
 ['city','roads','SEGMENT_ID'],['pavement','segments','sb_id'],['ways','ways','way'],['cbd','cbd','CBD_ID'],
 ['plan','plan','UNIQUEID'],['walks','walkIDs','ID'],['missing','missingIDs','ID'],['ramps','rampIDs','ID'],
 ['lights','lightIDs','OBJECTID'],['signs','signIDs','OBJECTID'],['signals','signalIDs','id'],['terrain','terrainTies','OBJECTID']]){
 const got=new Set(ws.flatMap(s=>s.modern[field]))
 for(const excluded of wm.comparisonNotes.outside[key]){
  assert.ok(!got.has(excluded))
  got.add(excluded)
 }
 assert.deepEqual(got,new Set((key==='ways'?ww.ways:wd[key]).map(o=>key==='terrain'?o.OBJECTID+'@'+o.geometry:o[id])),key)
}
const young=rows(resolveStreet(publicData,'Young St'))
assert.deepEqual(young.filter(s=>!s.modern.segments.length&&!s.modern.ways.length).map(s=>s.id),['RD-006-S015','RD-006-S016'])
assert.ok(young[13].modern.segments.includes(110122))
assert.equal(young.at(-1).to,'IN-147')
assert.equal(young.at(-1).modern.end,6230.23)
assert.equal(young[12].block.alignment.vertices,3)
const pacific=resolveStreet(publicData,'N Pacific Ave')
assert.deepEqual(pacific.runs.map(r=>r.length),[16,8])
const ps=rows(pacific)
assert.equal(ps.at(-1).modern.end,11035.29)
assert.equal(ps[16].modern.start,ps[15].modern.end)
assert.ok(ps[16].modern.segments.includes(44588))
assert.deepEqual(ps.filter(s=>!s.modern.segments.length).map(s=>s.id),[18,19,20,21,22,23,24].map(i=>'RD-007-S0'+i))
assert.ok(ps.slice(17).every(s=>!s.modern.ways.length))
assert.ok(ps[7].modern.operations.some(o=>o.operation.includes('LRT')))
assert.equal(publicData.streets.find(r=>r.id==='RD-007').currentPaths.length,39)
assert.throws(()=>select('South Pacific Avenue'),/Unknown/)
assert.equal(byId.get('RD-004-S001').object,'4836')
assert.equal(byId.get('RD-001-S000').object,'4851')
console.log('Street register passed: 12 streets, 216 blocks, 2 alley traces, 432 faces, 98 grid pieces and 224 junctions.')
