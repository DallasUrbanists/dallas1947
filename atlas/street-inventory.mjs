import {registeredStreet} from './registered-street.mjs'
const editions=new Map([['RD-006',registeredStreet('young')],['RD-007',registeredStreet('pacific')]])
import {woodReference} from './wood-street.mjs'
import {mainTraces,attachStreet} from './main-street.mjs'
import {elmTraces,elmReference} from './elm-street.mjs'
import {jacksonTraces,jacksonReference} from './jackson-street.mjs'
import {commerceTraces,commerceReference} from './commerce-street.mjs'
import fs from 'node:fs'
import vm from 'node:vm'
import {streets as reviewStreets} from '../roadmap/streets.mjs'
import {resolveStreet} from './street-scope.mjs'
import {inspectBlocks} from './block-inspector.mjs'

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8')
const json=path=>JSON.parse(read(path+'.json'))
const surveyFeet=vm.runInNewContext(read('roadmap/registration.js')+';surveyFeet')
const sorted=items=>items.sort((a,b)=>a.id.localeCompare(b.id,'en'))
const perimeter=id=>id.endsWith('/-4')||/^H\/[^/]+\/4$/.test(id)

export function streetInputs(){
 const map=name=>json('roadmap/'+name)
 const network=map('network')
 const outlying=map('outlying')
 const names=[
  ...network.roads.map(([name],i)=>({id:network.ids[i],name})),
  ...map('regional'),...map('trace-recovery'),...map('recovery'),
  ...map('bus-extensions').roads,...map('streetcar-extensions').roads,
  ...map('restored').concat(outlying).map(([name],i)=>({id:network.restored[i],name})),
  ...network.joins,...network.approaches
 ]
 return {plans:map('plan-buildings'),manifest:json('atlas/street-register'),grid:json('transport/streets/street'),
  observations:map('downtown'),network,names,edits:map('street-edits'),joins:map('street-joins'),
  outlyingSourceRows:outlying.length,repairs:map('street-repairs')}
}

function reviewGrid(grid,observations){
 const groups=reviewStreets(()=>JSON.stringify(grid),observations).children
 const result={}
 for(const street of groups)for(const field of street.children)for(const check of field.children){
  const [,kind,...parts]=check.key.split('/')
  const id=parts.join('/')
  const entry=result[id]??={name:street.name,checks:{}}
  const {evidence,build,review,value,record}=check
  entry.checks[kind]={evidence,build,review,value,record,reading:check.reading}
 }
 return result
}

// Graph node numbers are used only during validation. A street's audit IDs
// survive a graph rebuild, including renumbered nodes and reversed paths.
function surveyRange(o,graph){
 const edges=graph.links[o.id]
 if(!edges?.length||edges.some(([a,b],i)=>!graph.nodes[a]||!graph.nodes[b]||i&&edges[i-1][1]!==a))return
 const ends=[edges[0][0],edges.at(-1)[1]]
 const close=(i,j)=>{
  const [x,y]=surveyFeet(o.points.at(i)),[u,v]=graph.nodes[ends[j]]
  return Math.hypot(x-u,y-v)<1
 }
 if(close(0,1)&&close(-1,0))ends.reverse()
 else if(!close(0,0)||!close(-1,1))return
 const last=o.points.length-1
 if(graph.nodes[ends[0]][0]>graph.nodes[ends[1]][0])return {nodes:ends.reverse(),vertices:[last,0]}
 return {nodes:ends,vertices:[0,last]}
}

function sourceQueue({manifest,network,names,edits,joins,repairs},pilotIDs){
 const {links}=network.graph
 const pilotNames=new Set(manifest.streets.map(r=>r.name.replace(/ (Street|Avenue)$/,'').toLowerCase()))
 const candidates=sorted(names.filter(o=>pilotNames.has(o.name.toLowerCase().replace(/^(west|east|w|e) /,'').replace(/ (st(reet)?|ave(nue)?)$/,'')))
  .map(({id,name})=>({id,name,edges:links[id]?.length||0,
   state:edits.retire[id]?'retired':links[id]?'check continuity and historical identity':'check absence from graph'})))
 const relevant=new Set([...pilotIDs,...candidates.map(o=>o.id)])
 const parents=j=>j.parents.join('|')
 const compiled=new Map(network.joins.map(j=>[parents(j),j.id]))
 const pendingJoins=joins.filter(j=>!compiled.has(j.ids.join('|'))).map(j=>j.ids)
 const touched=joins.filter(j=>j.ids.some(id=>relevant.has(id))).map(j=>({parents:j.ids,id:compiled.get(j.ids.join('|'))}))
 const repairsInScope=repairs.repairs.filter(r=>r.changes.some(c=>relevant.has(c.id))).map(r=>r.key).sort()
 const changes={}
 for(const kind of ['trim','aliases','tapers','substitute','corrections'])
  changes[kind]=Object.keys(edits[kind]).filter(id=>relevant.has(id)).sort()
 return {candidates,retired:edits.retire,changes,pendingJoins,relatedJoins:touched,repairsInScope,
  restricted:repairs.restricted.filter(id=>relevant.has(id)).sort(),
  gradeSeparated:edits.overpasses.filter(id=>relevant.has(id)).sort()}
}

export function compileStreets(input=streetInputs()){
 const {manifest,grid,network,edits,joins,repairs}=input
 if(manifest.version!==1||manifest.target!==edits.target)throw Error('Street register version or date mismatch')
 const observations=sorted([...input.observations])
 const surveys=new Map(observations.map(o=>[o.id,o]))
 if(surveys.size!==observations.length)throw Error('Duplicate survey ID')
 const reviewed=reviewGrid(grid,observations)
 const register=structuredClone(manifest)
 register.streets.sort((a,b)=>Number(!!a.area)-Number(!!b.area)||a.id.localeCompare(b.id,'en'))
 const ids=new Set(),assigned=new Set(),owners=new Map(),nodeIDs=new Map(),idNodes=new Map()
 function reserve(id){
  if(!id||ids.has(id))throw Error('Duplicate or empty inventory ID: '+id)
  ids.add(id)
 }
 const issues=[],junctions={}
 const approaches=new Map()
 for(const o of observations)for(const [a,b] of network.graph.links[o.id]||[]){
  for(const node of [a,b]){
   if(!approaches.has(node))approaches.set(node,new Set())
   approaches.get(node).add(o)
  }
 }
 const issue=(id,reason)=>issues.push({id,reason})
 for(const street of register.streets){
  reserve(street.id)
  if(street.type==='Service road'&&(!street.name||street.publicAccess!==true||!/^SR-\d+$/.test(street.id)))
   throw Error('Service road needs a public identity: '+street.id)
  if(street.type==='Alley'&&!/^AL-\d+$/.test(street.id))throw Error('Invalid alley ID: '+street.id)
  // A street can be documented before its junctions and block faces are surveyed.
  street.aliases??=[]
  street.sections??=[]
  street.intersections??={}
  street.catalogRanges??=[]
  if(street.area&&!Object.keys(street.intersections).length){
   if(!street.ref||(!street.segments.length&&!street.blocks?.length))throw Error('Missing street location: '+street.id)
   for(const s of street.segments){
    reserve(s.id)
    const path=s.path||input.plans.updates[s.source]?.points||input.plans.extras.find(([name])=>name===s.source)?.[1]
    if(!s.id.startsWith(street.id+'-S')||!path||path.length<2||!path.every(p=>p.length===2&&p.every(Number.isFinite)))
     throw Error('Invalid street trace: '+s.id)
    Object.assign(s,{path,faces:[],grid:[]})
   }
   continue
  }
  if(street.id==='RD-001')mainTraces(input,street,surveyFeet)
  if(street.id==='RD-002')commerceTraces(input,street)
  if(street.id==='RD-003')elmTraces(input,street)
  if(street.id==='RD-004')jacksonTraces(input,street)
  editions.get(street.id)?.validate(input,street)
  if(street.id==='RD-005')woodReference.validate(input,street)
  const {intersections,segments}=street
  for(const id in intersections){
   const owner=street.sharedJunctions?.[id]
   if(!owner)reserve(id)
   else if(junctions[id]?.street!==owner||junctions[id].label!==intersections[id]&&!(street.id==='RD-006'&&id==='IN-147'&&junctions[id].label==='Hawkins'&&intersections[id]==='Commerce at Hawkins'))throw Error('Unknown shared junction '+id)
  }
  for(const s of [...street.sections,...street.catalogRanges||[]])reserve(s.id)
  for(const [i,s] of segments.entries()){
   reserve(s.id)
   if(!intersections[s.from]||!intersections[s.to]||s.from===s.to)throw Error('Invalid boundaries: '+s.id)
   if(i&&segments[i-1].to!==s.from&&!street.gaps?.some(g=>g.from===segments[i-1].to&&g.to===s.from&&g.reason))
    throw Error('Undocumented interruption: '+s.id)
   s.faces=street.faces.map((side,i)=>{
    const id=s.id+'-F'+(i+1)
    reserve(id)
    return {id,side}
   })
   if(s.reconstruction){
    if(!s.trace||s.grid.length)throw Error('Invalid reconstruction '+s.id)
    s.vertices=[0,s.trace.length-1]
    for(const id of [s.from,s.to])junctions[id]??={street:street.id,label:intersections[id],crossing:[]}
    continue
   }
   if(assigned.has(s.survey))throw Error('Duplicate survey assignment: '+s.survey)
   assigned.add(s.survey)
   const o=surveys.get(s.survey)
   const range=o&&surveyRange(o,network.graph)
   if(!range||o.name+' '+street.type!==street.name||o.segments.join()!==s.grid.join()){
    s.unresolved=true
    issue(s.id,'Missing or changed survey, graph extent, street name or grid assignment')
   }else{
    s.vertices=range.vertices
    s.sheets=o.sheets
    s.evidence=o.evidence
    for(const [j,id] of [s.from,s.to].entries()){
     const node=range.nodes[j]
     if((idNodes.has(id)&&idNodes.get(id)!==node)||(nodeIDs.has(node)&&nodeIDs.get(node)!==id))
      throw Error('Conflicting graph junction at '+id)
     nodeIDs.set(node,id)
     idNodes.set(id,node)
     const label=intersections[id].replace(/ \(north leg\)$/,'')
     const crossing=[...approaches.get(node)].filter(r=>r.name===label).map(r=>r.id)
     if(!crossing.length)throw Error('No matching cross street at '+id+' ('+label+')')
     junctions[id]={street:street.id,label:intersections[id],crossing}
    }
   }
   for(const k of s.grid){
    if(perimeter(k))throw Error('Synthetic link in historical scope: '+k)
    if(!owners.has(k))owners.set(k,[])
    owners.get(k).push(s.id)
    if(!grid.segments[k]?.active||reviewed[k]?.name!==street.name){
     s.unresolved=true
     issue(s.id,'Missing, inactive or renamed grid piece '+k)
    }
   }
   if(s.grid.length>1)issue(s.id,'Multiple grid pieces: '+s.grid.join(', '))
  }
 }
 const blockIDs=new Set(register.streets.flatMap(r=>r.segments.filter(s=>s.survey).map(s=>s.id)))
 for(const r of register.streets)for(const id of r.blocks||[])if(!blockIDs.has(id))throw Error('Invalid linked block '+id)
 for(const h of register.history){
  reserve(h.id)
  if(!h.successors.length||h.successors.some(id=>!ids.has(id)))throw Error('Invalid successor: '+h.id)
 }
 for(const street of register.streets)for(const section of [...street.sections,...street.catalogRanges||[]])resolveStreet(register,section.id)
 for(const [k,used] of owners)if(used.length>1)issue(k,'Shared grid piece: '+used.join(', '))
 for(const s of register.streets.flatMap(r=>r.segments)){
  s.sharedWith=[...new Set(s.grid.flatMap(id=>owners.get(id)))].filter(id=>id!==s.id).sort()
 }
 const pilotNames=new Set(register.streets.map(r=>r.name))
 for(const o of observations)if((pilotNames.has(o.name+' Street')||pilotNames.has(o.name+' Avenue'))&&!assigned.has(o.id))issue(o.id,'Unassigned survey')
 const missing=[],disputed=[],unmatched=[]
 for(const id of Object.keys(reviewed).sort()){
  const r=reviewed[id]
  if(r.checks.existence.build==='Not started')missing.push(id)
  if(Object.values(r.checks).some(c=>c.evidence==='Disputed'))disputed.push(id)
  if(pilotNames.has(r.name)&&!owners.has(id))unmatched.push(id)
 }
 for(const id of unmatched)issue(id,'Pilot grid piece without a survey assignment')
 for(const id of disputed)if(owners.has(id))issue(id,'Disputed alignment')
 const keys=Object.keys(grid.segments)
 const mapped=Object.keys(network.graph.links)
 const queue=sourceQueue(input,assigned)
 const baseline={gridPieces:keys.length,synthetic:keys.filter(perimeter).length,
  activeInterior:keys.filter(k=>!perimeter(k)&&grid.segments[k].active).length,
  reviewedAndActiveOrMissing:Object.keys(reviewed).length,missing,disputed,
  downtownSurveys:observations.length,mappedOutsideDowntownSurvey:mapped.filter(id=>!surveys.has(id)).length,
  outlyingSourceRows:input.outlyingSourceRows,
  graph:network.graph.stats,joins:joins.length,compiledJoins:network.joins.length,repairs:repairs.repairs.length}
 const gridReview=Object.fromEntries([...owners.keys()].sort().map(k=>[k,reviewed[k]]))
 return {register,baseline,junctions,gridReview,reviewed,issues:sorted(issues),queue}
}

// Only publish card identities and existing Atlas path references. Keep
// research notes, GIS aliases, raw survey keys and graph nodes out of the game.
export function projectStreets(sites){
 const input=streetInputs()
 const {register,gridReview}=compileStreets(input)
 function piece(key){
  const model=input.grid.segments[key],checks=gridReview[key]?.checks
  if(!model?.active||!checks)return {built:false}
  return {built:checks.existence.build==='Built',paving:checks.paving.value,
   walks:checks.walks.value,lanes:model.lanes,curbs:[model.parkL,model.parkR],
   alignment:checks.alignment.evidence,dimensions:checks.paving.evidence}
 }
 // The native map indexes only playable grid blocks and existing alley traces.
 for(const main of register.streets.filter(r=>r.segments.some(s=>s.reconstruction))){
  main.segments=main.segments.filter(s=>!s.reconstruction)
  const ids=new Set(main.segments.flatMap(s=>[s.from,s.to]))
  for(const id in main.intersections)if(!ids.has(id))delete main.intersections[id]
  main.aliases=input.manifest.streets.find(s=>s.id===main.id).aliases
  delete main.district
  delete main.gaps
  delete main.sharedJunctions
  delete main.spur
 }
 const inspection=inspectBlocks(input,register,gridReview)
 return {version:register.version,junctions:inspection.junctions,streets:register.streets.map(street=>({
  ...street,district:street.district||'Downtown',
  segments:street.segments.map(({id,from,to,faces,survey,unresolved,vertices,grid,sheets,sharedWith,evidence,path})=>{
   if(path)return {id,path,faces,pieces:[]}
   const object=sites.get(survey)
   if(unresolved||object===undefined)return {id,from,to,faces,unresolved:true}
   return {id,from,to,faces,object:String(object),vertices,plates:sheets,existence:evidence,
    pieces:grid.map(piece),sharedWith,block:inspection.blocks[id]}
  })
 }))}
}

// Expand only the Atlas view after compiling the shared simulation network.
export function extendStreets(city){
 const input=streetInputs()
 const {register}=compileStreets(input)
 // Young is appended to the native map after Jackson. In Atlas place it
 // after the original extensions to preserve existing map object IDs.
 const young=city.streetRegister.streets.find(r=>r.id==='RD-006').segments
 const base=city.objects.length-young.length
 const pending=new Map(young.map(s=>[s,city.objects[Number(s.object)]]))
 if([...pending.values()].some(o=>!o||Number(o.id)<base||o.name!=='Young'||city.tapers[o.id]))
  throw Error('Review appended Young objects')
 city.objects.splice(base)
 // Keep already published Atlas object positions stable when adding roads.
 for(const [id,reference] of [['RD-001',undefined],['RD-003',elmReference],['RD-002',commerceReference],['RD-004',jacksonReference],['RD-005',woodReference],...editions]){
  if(id==='RD-006')for(const [s,o] of pending){
   s.object=o.id=String(city.objects.length)
   city.objects.push(o)
  }
  const road=register.streets.find(r=>r.id===id)
  attachStreet(city,road,input.observations,surveyFeet,reference)
 }
}
