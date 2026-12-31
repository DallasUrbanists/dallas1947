import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {compileStreets,streetInputs} from './street-inventory.mjs'

const hash=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0,16)
const file=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8').replaceAll('\r\n','\n')
const state=present=>present?'Built':'Not started'
const claim=(id,build,evidence='Unknown',label=id)=>({id,build,evidence,label})

// Compare identities before counting. Losing a path or an entire input row must
// not turn an unfinished inventory into a smaller, apparently complete one.
export function summarize(items,prior={},revision){
 const live=new Map()
 for(const item of items){
  if(!item.id||live.has(item.id))throw Error('Duplicate or empty coverage ID '+item.id)
  live.set(item.id,item)
 }
 const before=new Set(prior.ids)
 const ids=[...new Set([...before,...live.keys()])].sort()
 const current=revision===prior.revision
 const passes=new Set(current?prior.passed:[])
 const fixes=new Set(current?prior.corrections:[])
 const counts={identified:ids.length,modeled:0,partial:0,tested:0,correction:0,verified:0,disputed:0,missing:0,added:0,stale:0}
 const issues=[],evidence={}
 for(const id of ids){
  const record=live.get(id)||claim(id,'Not started')
  const {build,label}=record
  const missing=build==='Not started'
  const passed=passes.has(id)&&!missing&&!fixes.has(id)
  counts.modeled+=+(build==='Built')
  counts.partial+=+(build==='Partial'||build==='Partly built')
  counts.missing+=+missing
  counts.tested+=+passed
  counts.correction+=+fixes.has(id)
  counts.stale+=+(!current&&!!prior.passed?.includes(id))
  counts.added+=+(!before.has(id)&&!!prior.ids)
  evidence[record.evidence]=(evidence[record.evidence]||0)+1
  if(missing||fixes.has(id)||record.evidence==='Disputed')issues.push({id,label,missing,disputed:record.evidence==='Disputed',correction:fixes.has(id)})
 }
 counts.verified=evidence.Verified||0
 counts.disputed=evidence.Disputed||0
 if(counts.modeled+counts.partial+counts.missing!==ids.length)throw Error('Invalid construction state')
 return {counts,evidence,issues}
}

export function coverage({city,inventory,union,crossings,valley,records,services}){
 const input=streetInputs(),audit=compileStreets(input)
 const prior=JSON.parse(file('atlas/coverage-review.json'))
 const groups=[],ledger={}
 const streets=city.streetRegister,segments=streets.streets.flatMap(r=>r.segments.filter(s=>s.from&&s.to))
 const assigned=new Map(audit.register.streets.flatMap(r=>r.segments.filter(s=>s.survey).map(s=>[s.survey,s.id])))
 const observed=input.observations
 const byId=new Map(segments.map(s=>[s.id,s]))
 const grid=Object.entries(audit.reviewed)
 const parts=inventory.lines.flatMap(r=>r.parts)
 const moves=union.calls.filter(c=>c.move)
 const routes=[...city.routes.map(r=>claim('drt-'+r.line,state(r.paths.length&&r.calls.length))),
  ...services.map(r=>claim(r.companies[0]+'-'+r.name,state(r.points.length>1)))]
 const modelFiles=['src/metric.ts','src/motors.ts','src/play.ts','src/expansion.ts','src/district.ts','src/elevation.ts','model/elevations.json','model/parcels.json','model/sections.json','tests/placement.cjs','tests/street-register.mjs']
 const streetRev=hash([streets,input.grid,modelFiles.map(file),segments.map(s=>city.objects[s.object]?.paths)])
 function group(name,target,note){
  const group={name,target,note,rows:[]}
  groups.push(group)
  return (key,label,items,dependency,checks=[])=>{
   const revision=hash([dependency,items,checks])
   ledger[key]={revision,ids:items.map(i=>i.id).sort(),eligible:checks}
   const result=summarize(items,prior.groups[key],revision)
   const issues=result.issues.map(({label,missing,disputed,correction})=>({label,missing,disputed,correction}))
   group.rows.push({key,label,...result,issues})
  }
 }
 const blocks=group('Streets','streets','Each registered block counts once. Shared grid pieces count only in the separate grid inventory. A frontage needs a linked footprint. Atlas-only sections do not establish game traversal. Walks and drives cover Jackson from Houston to Pearl.')
 const complete=segments.filter(s=>s.block&&s.object!=null)
 const jackson=complete.filter(s=>!s.reconstruction&&s.id.startsWith('RD-004-')).map(s=>s.id)
 blocks('blocks','Block alignments',segments.map(s=>claim(s.id,state(!!s.block),s.existence)),streetRev,complete.map(s=>s.id))
 blocks('faces','Block faces',segments.flatMap(s=>s.faces.map(f=>claim(f.id,state(s.block?.faces.find(t=>t.id===f.id)?.sites.length)))),streetRev,complete.flatMap(s=>s.block.faces.filter(f=>f.sites.length).map(f=>f.id)))
 for(const [key,label] of [['walk','Sidewalk traversal'],['drive','Vehicle traversal']])
  blocks(key,label,segments.map(s=>claim(s.id,state(!s.reconstruction&&s.block?.parts.every(p=>key==='walk'?p.walks.every(w=>w>0):p.lanes>0)))),streetRev,jackson)
 const surveyed=group('Downtown survey','streets','One observation per survey range. Missing here means no resolved Atlas block assignment. Other districts and unconfirmed extensions are excluded.')
 surveyed('survey','Assigned ranges',observed.map(o=>claim(o.id,state(!!byId.get(assigned.get(o.id))?.block),o.evidence,o.name)),streetRev)
 const pieces=group('Street grid','streets',audit.baseline.synthetic+' synthetic perimeter links excluded. Each reviewed interior piece remains in scope if removed. An envelope measures modeled width only. Legal boundaries remain open.')
 for(const [field,label] of Object.entries({existence:'Existence',alignment:'Alignment',paving:'Pavement',walks:'Sidewalks',row:'Street envelope'}))
  pieces('grid-'+field,label,grid.map(([id,r])=>claim(id,r.checks[field].build,r.checks[field].evidence,r.name)),streetRev)
 const nodes=group('Street connections','streets','Junctions count once per shared record. Streets without a traced path remain missing.')
 const junctions=[...new Set(segments.flatMap(s=>[s.from,s.to]))]
 nodes('junctions','Intersections',junctions.map(id=>claim(id,state(streets.junctions[id]?.links.length))),streetRev,Object.keys(streets.junctions))
 nodes('access','Alleys and service roads',streets.streets.filter(r=>['Alley','Service road'].includes(r.type)).map(r=>claim(r.id,state(r.segments.some(s=>s.path?.length>1||s.object!=null)))),streetRev)
 const lines=group('Railroads','railroads','Individual components, including known gaps. Shared edges have one owner. Partial construction includes mapped alignments without complete track detail. Tests cover continuity, ownership and service links.')
 lines('rail','Track components',parts.map(p=>claim(p.id,p.gap||!p.path?.length?'Not started':p.construction,p.evidence)),[inventory.revision,file('tests/rail-inventory.cjs')],parts.filter(p=>!p.gap).map(p=>p.id))
 const facilityRev=hash([union,file('src/terminal.ts'),file('src/railroad.ts'),file('tests/union.cjs')])
 const stations=group('Stations','stations/ST-001','Union Terminal only. Platform assignments are inferred. Through freight and curb stops are excluded.')
 stations('station','Station tracks',union.tracks.map(t=>claim(t.record,state(t.path.length),'Inferred')),facilityRev,union.tracks.map(t=>t.record))
 const yards=group('Yards','yards/YD-001','Scheduled empty moves only. Each direction counts separately. Unlocated storage tracks and switches are excluded.')
 const operations=moves.map(c=>claim(c.id+'-'+c.move.kind,state(union.movements[c.move.arm]?.length),'Inferred'))
 yards('yard','Equipment moves',operations,facilityRev,operations.map(o=>o.id))
 const crossingRev=hash([crossings,valley,file('src/bridge.ts'),file('src/valley.ts'),file('src/elevation.ts'),file('tests/bridges.cjs'),file('tests/trinity.cjs')])
 const bridges=group('Bridges','bridges','Registered crossings only. Road opening checks cover the Triple Underpass.')
 const structures=[...crossings.map(b=>claim(b.id,state(b.streets.length),'Inferred')),claim(valley.bridge,state(valley.id),'Inferred')]
 bridges('bridges','Structures',structures,crossingRev,structures.map(b=>b.id))
 const openings=crossings.flatMap(b=>b.streets.map(s=>claim(b.id+'-'+s.id,state(!!s.checks),'Inferred')))
 bridges('openings','Road openings',openings,crossingRev,openings.map(o=>o.id))
 const terrain=group('Terrain','terrain','Trinity crossing study area only. Flat districts outside the study are excluded.')
 const reaches=[valley.id,'TR-002','TR-003']
 terrain('terrain','River and levees',reaches.map(id=>claim(id,state(valley.id),'Inferred')),crossingRev,reaches)
 const buildings=group('Buildings','buildings','One record per directory entry. Background footprints and unassigned outbuildings are excluded.')
 buildings('buildings','Illustrated models',records.map(b=>claim(b.key,state(b.plate&&b.pin),undefined,b.name)),hash([records.map(b=>[b.key,b.plate]),file('tests/buildings.cjs')]),records.map(b=>b.key))
 const service=group('Routes','routes','Tests cover published schedules. Local lines and regional timetables count once per service. Return trips and operating days do not create extra records.')
 service('routes','Timetables',routes,hash([city.routes,services,file('shared/schedules.js'),file('atlas/paper.js'),file('tests/paper.cjs')]),routes.map(r=>r.id))
 const survey=groups.flatMap(g=>g.rows).find(r=>r.key==='survey').counts
 const discovery={observed:survey.identified,assigned:survey.modeled,
  outside:audit.baseline.mappedOutsideDowntownSurvey,candidates:audit.queue.candidates.length,pending:audit.queue.pendingJoins.length}
 const revision=hash(ledger)
 fs.mkdirSync('reports',{recursive:true})
 fs.writeFileSync('reports/atlas-coverage.json',JSON.stringify({revision,ledger,discovery,groups,grid:audit.reviewed,issues:audit.issues},null,2)+'\n')
 return {revision,review:prior.date,groups,discovery}
}
