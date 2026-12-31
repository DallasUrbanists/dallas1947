import {gameData} from './game-data.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import vm from 'node:vm'
import {surveySync} from './survey-sync.mjs'
import {streets} from './streets.mjs'
import {transport} from './transport.mjs'
import {cityLife} from './city-life.mjs'

const here=name=>new URL(name,import.meta.url)
const readText=name=>fs.readFileSync(here(name),'utf8').replace(/\r\n/g,'\n')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const safePath=path=>fs.readFileSync(here('../'+path))

export function inventory(load=safePath){
 const inputs=new Map()
 const read=path=>{
  if(!inputs.has(path))inputs.set(path,load(path))
  return inputs.get(path).toString('utf8').replace(/\r\n/g,'\n')
 }
 const game=gameData(read)
 const extent=JSON.parse(read('roadmap/geography.json'))
 if(Object.keys(extent).join()!=='coverage')throw Error('Unreviewed progress map layer')
 const atlas={...extent,...surveySync(read),
  downtown:JSON.parse(read('roadmap/downtown.json')),regional:JSON.parse(read('roadmap/regional.json')),
  water:JSON.parse(read('roadmap/nature.json'))}
 const {physical,systems}=cityLife(read)
 const roads=streets(read,atlas.downtown);roads.pool=true
 const blocks=Object.values(JSON.parse(read('model/guide-index.json')))
 const sum=key=>blocks.reduce((n,b)=>n+b[key],0)
 // A few surveyed lanes are drawn inside a block, outside the transport grid.
 // Count only the corresponding visible work, never an inferred legal boundary.
 const survey=read('src/survey.ts'),ferris=read('src/ferris.ts'),motion=read('src/motion.ts')
 const extraSurfaces={}
 for(const [id,marker] of Object.entries({
  'dt-lane-jackson-commerce':"zone==='D5C'?837:928",
  'dt-prather-jackson-commerce':"zone==='D5C'?837:928",
  'dt-olive-elm-pacific':'g.tile(1100,220,',
  'dt-parkavenue-young-wood':'g.tile(1011,-220,',
  'dt-liveoak-elm-pacific':'g.quad([[890,.163,188]',
  'dt-exchangeplace-main-elm':'g.tile(660.345,132,',
  'dt-marilla-young-wood':'marillaRoad(g)'
 })){
  const r=atlas.downtown.find(o=>o.id===id)
  if(!r||r.segments.length)continue
  if(!survey.includes(marker)||!motion.includes("return '"+r.name)||
     (r.name==='Marilla'&&!ferris.includes('const path=PARCELS.marilla'))||
     (['Lane','Prather'].includes(r.name)&&!survey.includes('g.tile(cx,-44,')))continue
  extraSurfaces[id]=true
 }
 const snapshot={game,memberships:JSON.parse(read('roadmap/memberships.json')),blockFacts:JSON.parse(read('roadmap/blocks.json')),places:JSON.parse(read('roadmap/places.json')),districts:JSON.parse(read('roadmap/districts.json')),extraSurfaces,blocks:blocks.length,shown:sum('shown'),eligible:sum('total')-sum('excluded'),
  held:sum('held'),excluded:sum('excluded'),streets:roads,physical,systems:[...transport(read),...systems],
  references:JSON.parse(read('roadmap/sources.json'))}
 // The root file remains playable offline. Carry the overview, native
 // Downtown tile and sheet 8 with it. Fetch other tiles only when visible.
 const tiles=JSON.parse(read('roadmap/vicinity.json')),basemapImages={}
 const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
 if(digest(JSON.stringify(tiles))!=='9bcd7be57f417a2270a6943cccd0c898e96e86ca4402a12bb8dac9047e9b7a1b')
  throw Error('Unexpected D300/D301 tile inventory')
 const registration=JSON.parse(read('roadmap/registration.json'))
 const expected=[]
 snapshot.plates=registration.plates.map(({id,sheet,extent,tiles,cut,matrix,warp,evidence,controls,rms,native,scan},index)=>{
  if(id!==index+1||sheet!==(id===17?13:id)||matrix.length!==6||matrix[0]*matrix[3]<=matrix[1]*matrix[2]||
     warp.length!==25||!controls.every(n=>registration.pairs[n])||controls.length<3||!cut.length||
     !/^[a-f0-9]{64}$/.test(scan)||![extent,...tiles].every(([x,y,w,h])=>x>=0&&y>=0&&w>0&&h>0&&x+w<=native[0]&&y+h<=native[1]))
   throw Error('Invalid D301 registration '+id)
  expected.push('p'+id,...tiles.map((_,j)=>'p'+id+'-'+j))
  return {id,sheet,extent,tiles,cut,matrix,warp,evidence,count:controls.length,rms}
 })
 if(snapshot.plates.length!==17||expected.join()!==registration.tiles.map(t=>t[0]).join())
  throw Error('Incomplete D301 mosaic')
 for(const [id,sha] of [...tiles,...registration.tiles]){
  const bytes=load('roadmap/tiles/'+id+'.webp')
  if(digest(bytes)!==sha)throw Error('Incorrect census tile '+id)
  if(id.startsWith('8-')||id==='city'||id==='1-4-4')basemapImages[id]=bytes.toString('base64')
 }
 const hash=createHash('sha256')
 for(const name of ['streetcar.js','corridors.js','streetcar-run.js','streetcar-extensions.json','bus-extensions.json','route-stops.json','route-stops.js','fleet.js','streetcar-streets.json','street-repairs.json','street-joins.json','street-edits.json','street-network.js','infill.json','plan-buildings.json','edge-review.json','network.json','outlying.json','restored.json','restored-holds.json','period-buildings.json','landscape.json','census-atlas.js','census-city.json','pilot.js','census-pilot.json','coverage.js','coverage.json','geo-study.json','structure-study.json','trace-recovery.json','accessories.json','recovery-fit.json','recovery.json','surface.json','changes.json','display.json','phase0.json','road-review.json','game-reference.js','game-data.mjs','game-status.js','game-map.js','game-map.css','game-map.html','survey-sync.mjs','streets.mjs','transport.mjs','city-life.mjs','data.js','geography.js','basemap.js','build.mjs'])read('roadmap/'+name)
 for(const k of [...inputs.keys()].sort())hash.update(k+'\0').update(k.endsWith('.glb')?inputs.get(k):read(k)).update('\0')
 snapshot.revision=hash.digest('hex').slice(0,10)
 return {snapshot,atlas,basemapImages}
}
// Run the same scoring model in CI and in either browser view. A bad join must fail before writing either page.
export function model({snapshot,atlas}){
 const scope={snapshot,atlas}
 vm.runInNewContext(readText('data.js')+'\n'+readText('geography.js')+'\nObject.assign(this,{trees,city,citywide,tasks,byKey,bySection,records,siteIndex,milestones,cite,counts,streetIndex,streetFields,regionalIndex,beyond,areas,blockIndex,areaTerms,blocks,neighborhoods,byBuilding,lens})',scope)
 return scope
}
function checkGeography({atlas,snapshot}){
 // Only explicitly registered layers enter the public map. Each path is
 // independent, including runs of the same street on different sheets.
 const fields=(obj,names)=>Object.keys(obj).sort().join(',')===names
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>-96.87&&p[0]<-96.74&&p[1]>32.72&&p[1]<32.84
 if(!fields(atlas,'buildings,coverage,downtown,regional,water')||JSON.stringify(atlas.coverage)!=='[[-97.04,32.545],[-96.516,32.99]]')
  throw Error('Unreviewed progress map layer or invalid extent')
 const names=['Downtown','Deep Ellum','North Dallas','Little Mexico (El Barrio)','Oak Lawn','East Dallas',
  'The Cedars','Fair Park','South Dallas','Oak Cliff','Love Field','Preston Hollow','Vickery','White Rock Lake','Lisbon','Honey Springs']
 const validName=d=>typeof d.name==='string'&&d.name.trim()&&Array.isArray(d.aliases)&&d.aliases.every(s=>typeof s==='string'&&s.trim())&&
  ['Confirmed','Probable','Inferred','Unknown','High'].includes(d.nameConfidence)&&['High for square','High for core','Partial','Unresolved','Unknown'].includes(d.boundaryConfidence)
 const ids=new Set()
 if(snapshot.districts.length!==names.length)throw Error('Unexpected district count')
 for(const [i,d] of snapshot.districts.entries()){
  if(!fields(d,'aliases,boundaryConfidence,description,historicalName,id,lat,lon,name,nameConfidence,neighborhoods,sources')||
    d.name!==names[i]||!validName(d)||d.boundaryConfidence!=='Unknown'||!d.description||!d.historicalName||ids.has(d.id)||!/^[a-z-]+$/.test(d.id)||
    !Number.isFinite(d.lon)||!Number.isFinite(d.lat)||d.lon<=-97.04||d.lon>=-96.516||d.lat<=32.545||d.lat>=32.99||
    !d.neighborhoods.every(n=>Object.keys(n).every(k=>['aliases','boundaryConfidence','name','nameConfidence','id','anchor','background','gap','sources'].includes(k))&&validName(n))||
    !d.sources.every(url=>/^https?:\/\//.test(url)&&!new URL(url).username))throw Error('Invalid district or unsupported boundary '+d.id)
  ids.add(d.id)
 }
 if(!snapshot.references.D301||!snapshot.references.D300||!snapshot.references.D290||!snapshot.references.D08||!snapshot.references.D09)throw Error('Missing map citations')
 const seen=new Set()
 for(const layer of ['downtown','regional','water']){
  if(!atlas[layer].length)throw Error('Missing layer '+layer)
  for(const o of atlas[layer]){
   const base=typeof o.name==='string'&&!/[<>]/.test(o.name)&&/^[a-zA-Z0-9_.-]+$/.test(o.id)&&
    !seen.has(o.id)&&o.points.length>1&&o.points.every(point)
   if(!base)throw Error('Invalid or duplicate map feature '+o.id)
   seen.add(o.id)
   if(layer==='downtown'){
    if(!fields(o,'evidence,id,name,note,points,segments,sheets')||!o.name||!o.note||!o.sheets.length||
       !o.sheets.every(x=>/^\d+$/.test(x))||!['Probable','Inferred','Unknown'].includes(o.evidence))throw Error('Invalid Sanborn record '+o.id)
   }else{
    if(![5,8,11,14].includes(o.sheet))throw Error('Missing D290 source sheet '+o.id)
    if(layer==='regional'?!fields(o,'id,name,points,sheet'):
     !fields(o,'id,kind,name,points,sheet')||!['river','creek','lake','former'].includes(o.kind)||(o.kind==='lake'&&o.points.length<3))
     throw Error('Unsupported '+layer+' observation '+o.id)
   }
  }
 }
}
export function validate(data){
 checkGeography(data)
 const m=model(structuredClone(data))
 for(const r of [...m.atlas.downtown,...m.atlas.regional]){
  const checks=m.streetIndex.get(r.id)||[]
  const expected=5*Math.max(1,r.segments?.length||0)
  if(checks.length!==expected||m.streetFields.some(([key])=>checks.filter(n=>n.key.split('/')[1]===key).length!==expected/5))
   throw Error('Missing street checks for '+r.id)
 }
 const allowed=['Confirmed','Probable','Inferred','Unknown','In progress','Disputed','Not started']
 const build=['Built','Partly built','Not started','Placeholder','Needs revision']
 const sources=new Set()
 for(const n of m.tasks){
  if(!allowed.includes(n.evidence)||!build.includes(n.build)||!['match','pending','mismatch'].includes(n.review)
     ||!n.record?.[0]||!n.record[1]||!n.goal||!m.milestones[n.phase]||(n.site&&!m.siteIndex.has(n.site))
     ||(n.review==='match'&&!n.score[2]))throw Error('Invalid status or reference for '+n.key+' '+n.evidence+' '+n.build+' '+n.review)
  for(const id of m.cite(n))sources.add(id)
 }
 const missing=[...sources].filter(id=>!m.snapshot.references[id])
 if(missing.length)throw Error('Add the approved public citations for '+missing.join(', '))
 for(const [id,[name,,link]] of Object.entries(m.snapshot.references)){
  if(!name||!/^https?:\/\//i.test(link)||new URL(link).username)throw Error('Invalid citation '+id)
 }
 return m
}
export function renderRoadmap(data=inventory(),onModel){
 validate(data)
 const census=JSON.parse(readText('census.json'))
 if(Object.keys(census).length!==16||!Array.from({length:16},(_,i)=>census[i+1]).every(s=>s?.startsWith('/9j/')))throw Error('Invalid D301 pages')
 const recovered=['recovery.json','trace-recovery.json'].flatMap(n=>JSON.parse(readText(n)))
 for(const {replacePoints:r} of recovered)if(r)Object.assign(recovered.find(f=>f.id===r.id),r)
 const readMap=n=>JSON.parse(readText(n+'.json'))
 const coverage=readMap('coverage'),structure=readMap('structure-study'),period=readMap('period-buildings')
 const plans=readMap('plan-buildings'),infill=readMap('infill')
 Object.assign(plans.updates,infill.updates)
 Object.assign(plans.registration,infill.fits)
 plans.additional.push(...infill.plans)
 for(const [cell,ids] of Object.entries(infill.cells))(plans.cells[cell]??=[]).push(...ids)
 period.additional.push(...infill.additional)
 Object.assign(period.registration,infill.registration)
 for(const r of recovered)Object.assign(r,plans.updates[r.id])
 const phase={plans,...readMap('network'),extensions:readMap('streetcar-extensions'),bus:readMap('bus-extensions'),stopRegister:readMap('route-stops'),repairs:readMap('restored').concat(readMap('outlying')),places:readMap('landscape').map(row=>row[0]===infill.park[0]?infill.park:row)}
 if(phase.ids.length!==phase.roads.length||phase.repairs.length!==phase.restored.length||phase.places.length!==phase.landscape.length)throw Error('Rebuild phase_index.py after source changes')
 for(const [source,digest] of Object.entries(phase.graph.inputs)){
  if(createHash('sha256').update(readText(source+'.json')).digest('hex')!==digest)
   throw Error('Rebuild phase_index.py after changing '+source)
 }
 const edits=readMap('street-edits')
 if(JSON.stringify(phase.edits)!==JSON.stringify(edits))throw Error('Rebuild the street graph after editing street-edits.json')
 const held={...readMap('restored-holds'),...plans.holds},edgeNotes=readMap('edge-review')
 Object.assign(coverage.holds,held)
 for(const [key,values] of Object.entries(coverage.links)){
  coverage.links[key]=values.filter(id=>!held[id])
  if(!coverage.links[key].length)delete coverage.links[key]
 }
 for(const c of coverage.cells){
  const d=phase.cells[c.id]||{}
  if(edgeNotes[c.id])c.observation=edgeNotes[c.id]
  c.plans=plans.cells[c.id]||[]
  c.streets=c.streets.filter(id=>!held[id]&&!plans.updates[id]).concat(d.streets||[])
  c.geo.push(...d.geo||[])
  c.roofs=(c.roofs||[]).concat(d.roofs||[])
  c.air=c.roofs.length
  c.ends=d.ends||0
  if(['gap','indexed','partial','survey'].includes(c.status))
   c.status=c.air||c.plans.length||c.blocks.length?'survey':c.streets.length||c.geo.length?'partial':c.print<85?'gap':'indexed'
 }
 if(coverage.cells.some(c=>['indexed','gap'].includes(c.status)&&!c.observation))throw Error('Missing map gap review')
 if(phase.audit.aerials!==structure.additional.length+period.additional.length)throw Error('Rebuild footprint coverage')
 if(plans.additional.length!==phase.audit.planOutlines)throw Error('Stale plan coverage')
 delete plans.cells
 delete phase.cells
 Object.assign(coverage.summary,phase.audit)
 structure.additional.push(...period.additional)
 Object.assign(structure.registration,period.registration)
 Object.assign(structure.aerialHolds,period.held)
 structure.summary.additional=structure.additional.length
 const modelScripts=['data.js','geography.js','game-status.js','map-layout.js','street-network.js','streetcar.js','corridors.js','streetcar-run.js','route-stops.js','fleet.js','registration.js','map-model.js']
 const parts={game:readText('game-map.html'),styles:readText('style.css')+readText('game-map.css'),skyline:readText('skyline.svg'),map:readText('map.svg'),
  code:'const snapshot = '+json(data.snapshot)+';\nconst atlas = '+json(data.atlas)+';\n'+
   'const cityDisplay = '+json(JSON.parse(readText('display.json')))+';\n'+
   'const accessories = '+json(JSON.parse(readText('accessories.json')))+';\n'+
   'const surveyFit = '+json(JSON.parse(readText('recovery-fit.json')))+';\n'+
   'const cityScans = '+json(JSON.parse(readText('census-city.json')))+';\n'+
   'const censusPilot = '+json(JSON.parse(readText('census-pilot.json')))+';\n'+
   'const phaseMap = '+json(phase)+';\n'+
   'const coverage = '+json(coverage)+';\n'+
   'const structureStudy = '+json(structure)+';\n'+
   'const countyMap = '+json(JSON.parse(readText('county.json')))+';\n'+
   'const geoStudy = '+json(JSON.parse(readText('geo-study.json')))+';\n'+
   'const recovery = '+json(recovered)+';\n'+
   'const surface = '+json(JSON.parse(readText('surface.json')))+';\n'+
   'const changes = '+json(JSON.parse(readText('changes.json')))+';\n'+
   'const roadReview = '+json(JSON.parse(readText('road-review.json')))+';\n'+
   'const phaseZero = '+json(JSON.parse(readText('phase0.json')))+';\n'+
   'const censusSheets = '+json(census)+';\n'+
   'const basemapImages = '+json(data.basemapImages)+';\n'+
   modelScripts.map(readText).join('\n')}
 if(onModel){
  // Build player data before any UI scripts run. The projection in shared/world.mjs
  // selects only display fields, never the internal review or the GIS inventory.
  onModel(vm.runInNewContext(parts.code+`
    const game=assembleGameMap()
    Object.assign(game,{cityDisplay,phaseStreetPaths,tapers:phaseMap.edits.tapers,serviceFor})
  `,{}))
 }
 const controls=['basemap.js','map.js','directory.js','game-reference.js','coverage.js','pilot.js','census-atlas.js','game-map.js','app.js']
 parts.code+='\n'+controls.map(readText).join('\n').replace('/*:surface*/',()=>readText('map-surface.js'))
 return readText('template.html').replace(/<!--:(\w+)-->/g,(_,key)=>parts[key])
}
export function buildRoadmap(onModel){
 const html=renderRoadmap(inventory(),onModel)
 fs.writeFileSync(here('index.html'),html)
 return html
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))buildRoadmap()
