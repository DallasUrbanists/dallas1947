// Run against the compiled roadmap script and the shared recording DOM.
const assert=require('node:assert/strict')
module.exports=function testGameMap(step,select){
 const canvas=select('#gmCanvas'),map=select('#game-map'),search=select('#gmSearch'),panel=select('#gmInfo')
 canvas.clientWidth=1280;canvas.clientHeight=760
 canvas.setPointerCapture=()=>{}
 map.hidden=false
 const actions={}
 map.addEventListener=(k,fn)=>actions[k]=fn
 const click=dataset=>{actions.click({target:{closest:()=>({dataset})}});step('0')}
 const attrs={}
 for(const id of ['gmTint','gmTerritory','gmOutline','gmTowns','gmUnnamed','gmCorridors']){
  attrs[id]={}
  select('#'+id).setAttribute=(k,v)=>attrs[id][k]=v
 }
 // Capture controller inputs without adding test hooks to the delivered site.
 step(`const runStreetcars=streetcarTests
  streetcarTests=(...args)=>{
   globalThis.streetcarFixture={check:runStreetcars,args}
   return runStreetcars(...args)
  }`)
 step("page('game-map'); streetcarFixture.all=[...streetcarFixture.args[1].values()].filter(f=>f.type==='route')")
 require('./streetcars.cjs')(step)
 require('./through-runs.cjs')(step)
 require('./route-stops.cjs')(step)
 require('./fleet.cjs')(step)
 require('./corridors.cjs')(step)
 assert.match(canvas.innerHTML,/textPath/)
 assert(!/NaN|Infinity/.test(canvas.innerHTML))
 for(const [width,height] of [[390,720],[1280,760]]){
  canvas.clientWidth=width;canvas.clientHeight=height
  click({fleetDate:'fri'})
  assert.match(panel.innerHTML,/Friday · Feb 28/)
  assert.match(panel.innerHTML,/value="all" selected/)
  assert.match(panel.innerHTML,/min="19800"/)
  click({date:'sat'})
  assert.match(panel.innerHTML,/Saturday · Mar 1/)
  assert.match(panel.innerHTML,/value="all" selected/)
  click({tram:'18'})
  assert.match(panel.innerHTML,/limited hours/)
  assert.match(panel.innerHTML,/No trips/)
  click({date:'fri'})
  assert.match(panel.innerHTML,/Friday · Feb 28/)
  assert.match(panel.innerHTML,/6:30–9:30 am/)
  click({tram:'1'})
  const first=step('streetcarFixture.all').find(r=>+r.line===1)
  click({go:String(first.calls[0].n)})
  assert.match(panel.innerHTML,/Friday · Feb 28/)
  click({date:'sat'})
  assert.match(panel.innerHTML,/Saturday · Mar 1/)
  assert.doesNotMatch(panel.innerHTML,/undefined|NaN|Friday · Feb 28 · Estimate/)
  click({date:'sun'})
  assert.match(panel.innerHTML,/Sunday · Mar 2/)
  click({gm:'evidence'})
  assert.equal((panel.innerHTML.match(/class="gmCase"/g)||[]).length,5)
  assert.match(panel.innerHTML,/Mount Auburn/)
  assert.match(panel.innerHTML,/D560/)
  for(const n of [13,18,19,30,32]){
   click({scenario:String(n)})
   assert(panel.innerHTML.includes('value="'+n+'" selected'))
   assert.match(panel.innerHTML,/Sources and open question/)
   assert(panel.innerHTML.includes(n===18?'1,774':'1,759'))
  }
  click({gm:'close'})
 }
 click({gm:'fleet'})
 assert.match(panel.innerHTML,/All 35/)
 assert.match(panel.innerHTML,/value="limited" selected/)
 assert.match(panel.innerHTML,/1,716/)
 click({fleet:'18'})
 assert.match(panel.innerHTML,/Held · Run baseline/)
 click({fleet:'0'})
 assert.match(canvas.innerHTML,/gmUnits/)
 assert.match(panel.innerHTML,/Inspect Triple Underpass/)
 click({gm:'plaza'})
 assert.match(canvas.innerHTML,/gmUnits/)
 click({fleet:'3'})
 assert.match(panel.innerHTML,/Route review/)
 assert.match(panel.innerHTML,/9.35 mi/)
 assert.match(panel.innerHTML,/Paulus at Gaston/)
 click({fleet:'8'})
 assert.match(canvas.innerHTML,/data-fit=/)
 assert.match(panel.innerHTML,/35 footprint conflicts/)
 click({fleet:'35'})
 assert.match(panel.innerHTML,/two-way Main portal/)
 click({fleet:'6'})
 assert.match(panel.innerHTML,/Myrtle/)
 click({gm:'close'})
 const query=q=>{search.value=q;search.oninput();step('0');return panel.innerHTML}
 const archive=checked=>{select('#gmLayers').onchange({target:{dataset:{show:'archive'},checked}});step('0')}
 assert.doesNotMatch(query('east-junius'),/data-go=/)
 archive(true)
 assert.match(query('east-junius'),/data-go=/)
 archive(false)
 assert.doesNotMatch(query('east-junius'),/data-go=/)
 click({gm:'close'})
 const pilots=step('censusPilot')
 assert.equal(pilots.length,3)
 for(const [i,g] of pilots.entries()){
  assert.equal(g.runs.length,[12,9,19][i])
  assert.equal(g.controls,g.evidence.length)
  assert(g.after<g.before)
  for(const r of g.runs){
   assert(r.plates.length&&r.edges>=0&&r.edges<=100)
   for(const path of [r.raw,r.fit,r.final])assert(path.length>1&&path.flat().every(Number.isFinite))
   assert(!/EXPY|freeway/i.test(r.name))
  }
 }
 assert(pilots[2].runs.some(r=>r.rail&&r.prior.includes('D43')))
 assert.equal(pilots[2].runs.filter(r=>/^(Ross|San Jacinto)/.test(r.name)).length,4)
 const study=step('coverage'),stats=study.summary
 // Phase 0 composite uses stable records. Area coverage counts each cell
 // once even when it contains many sections or crosses another district.
 const net=step('phaseMap')
 assert(net.roads.length>3000&&net.ids.length===net.roads.length)
 assert.equal(study.cells.filter(c=>c.streets.length).length,stats.streetCells)
 assert.equal(study.cells.filter(c=>c.air||c.plans.length||c.blocks.length).length,stats.buildingCells)
 assert.equal(study.cells.filter(c=>c.geo.length||c.streets.length||c.air||c.plans.length||c.blocks.length).length,stats.activeCells)
 assert.equal(stats.activeCells+stats.unobserved,495)
 assert(study.cells.every(c=>!['gap','indexed'].includes(c.status)||c.observation))
 assert.equal(stats.aerials,step('structureStudy.additional.length'))
 assert.equal(stats.openEnds,study.cells.reduce((a,c)=>a+c.ends,0))
 // P32. Test connectivity independently of visible road paint.
 const graph=net.graph
 assert.equal(graph.nodes.length,graph.stats.nodes)
 const adjacent=graph.nodes.map(()=>new Set())
 let feet=0,edgeCount=0
 for(const [id,edges] of Object.entries(graph.links)){
  assert(study.cells.some(c=>c.streets.includes(id)),id+' missing from spatial index')
  for(const [a,b,len] of edges){
   assert(graph.nodes[a]&&graph.nodes[b]&&len>0,id)
   adjacent[a].add(b);adjacent[b].add(a)
   feet+=len;edgeCount++
  }
 }
 assert.equal(edgeCount,graph.stats.edges)
 assert(Math.abs(feet/5280-stats.cityMi)<.01)
 const unseen=new Set(adjacent.keys())
 let groups=0
 while(unseen.size){
  const queue=[unseen.values().next().value]
  for(const v of queue)if(unseen.delete(v))for(const w of adjacent[v])queue.push(w)
  groups++
 }
 assert.equal(groups,graph.stats.groups)
 assert(graph.withheld.every(([a,b])=>a!==b&&!adjacent[a].has(b)))
 for(const id of Object.keys(net.edits.retire)){
  assert(net.prior[id]&&!net.ids.includes(id)&&!graph.links[id])
  assert(!study.cells.some(c=>c.streets.includes(id)))
 }
 for(const [id,r] of Object.entries(net.edits.trim)){
  const row=net.roads[net.ids.indexOf(id)]
  assert.equal(row[2],32)
  assert.deepEqual(row[5].at(r.startAt?0:-1),r.startAt||r.endAt)
  const peer=new Set(graph.links[r.keep].flatMap(([a,b])=>[a,b]))
  assert(graph.links[id].some(([a,b])=>peer.has(a)||peer.has(b)),id)
 }
 for(const reverse of [false,true]){
  const result=step("streetNetwork(phaseMap,new Map("+JSON.stringify(net.edits.loop.map(([id])=>[id,{}]))+")).connections('return-houston').length")
  assert(result>=2)
  const legs=reverse?net.edits.loop.slice().reverse().map(([id,a,b])=>[id,b,a]):net.edits.loop
  let endpoint
  for(const [id,a,b] of legs){
   const edges=(a===-1||a===1&&b===0)?graph.links[id].slice().reverse().map(([u,v,d])=>[v,u,d]):graph.links[id]
   // McKinney has one westmost link inside this test circuit.
   const start=id==='return-mckinney'&&a===1?edges.length-1:0
   const section=id==='return-mckinney'?[edges[start]]:edges
   for(const [u,v] of section){
    if(endpoint!==undefined)assert.equal(u,endpoint,id)
    endpoint=v
   }
  }
  assert.equal(endpoint,graph.links['return-houston'][0][0])
 }
 archive(true)
 assert.match(query('N Houston St'),/Restored/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Connecting sections/)
 assert.match(panel.innerHTML,/Review|review/)
 for(const [w,h] of [[390,720],[1280,760]]){
  canvas.clientWidth=w;canvas.clientHeight=h
  click({gm:'streetNetwork'})
  assert.match(panel.innerHTML,/2,669 ft/)
  assert.match(panel.innerHTML,/North Houston/)
  assert.match(canvas.innerHTML,/#00675d/)
  click({gm:'compareHouston'})
  assert.match(canvas.innerHTML,/#ae3725/)
  assert.match(panel.innerHTML,/Hide earlier/)
  click({gm:'compareHouston'})
  assert(!canvas.innerHTML.includes('#ae3725'))
  click({gm:'close'})
  assert(!canvas.innerHTML.includes('#00675d'))
 }
 click({gm:'home'})
 // Repaired crossings and the citywide acceptance review.
 assert.equal(net.joins.length,stats.localJoins)
 assert(stats.localJoins>70&&graph.stats.geometricPct>=70)
 for(const join of net.joins){
  const steps=graph.links[join.id]
  assert(steps.length>0)
  for(const [i,id] of join.parents.entries()){
   const node=i?steps.at(-1)[1]:steps[0][0]
   assert(graph.links[id].some(([a,b])=>a===node||b===node),join.id+' / '+id)
  }
 }
 // Rank only incremental mileage from Pacific at Houston, never the sum of
 // nearby street lengths. A second traversal of the delivered graph must
 // reproduce the compiler's totals, including the grade and access holds.
 const {repairs,baseline,restricted}=net.reach
 assert.equal(repairs.length,16)
 assert.equal(new Set(repairs.map(r=>r.key)).size,repairs.length)
 assert.equal(repairs[0].key,'mockingbird-west')
 assert.equal((repairs[0].drive/5280).toFixed(2),'27.23')
 for(const mode of ['drive','walk']){
  const blocked=new Set(mode==='walk'?[]:restricted)
  const byNode=Array.from(graph.nodes,()=>[])
  for(const [k,edges] of Object.entries(graph.links)){
   if(!blocked.has(k))for(const [a,b] of edges){byNode[a].push(b);byNode[b].push(a)}
  }
  const seen=new Set([graph.links['return-houston'][0][0]])
  for(const v of seen)for(const w of byNode[v])seen.add(w)
  let reach=0,prior=Infinity
  const credited=new Set()
  for(const [k,edges] of Object.entries(graph.links)){
   if(!blocked.has(k))for(const [a,b,d] of edges)if(seen.has(a))reach+=d
  }
  for(const job of repairs){
   assert(job[mode]>0&&job[mode]<=prior,job.key)
   prior=job[mode]
   const area=mode==='walk'&&job.walking||job.gained
   for(const k of area.ids){
    assert(!credited.has(k)&&!blocked.has(k)&&graph.links[k].every(([a,b])=>seen.has(a)&&seen.has(b)),k)
    credited.add(k)
   }
   for(const k of job.ids)assert(graph.links[k].some(([a])=>seen.has(a)),k)
   assert(job.runs.every(run=>run.length>1))
  }
  const gain=repairs.reduce((sum,job)=>sum+job[mode],0)
  const record=graph.links['record-south-young']
  assert(record.length===1&&seen.has(record[0][1])&&!blocked.has('record-south-young'))
  assert.equal(record[0][0],graph.links['dt-record-young-wood'][0][0])
  assert.equal(Math.round(record[0][2]),369)
  const previous=mode==='drive'?3975020.555:3981260.685
  assert(Math.abs(previous-baseline[mode]-gain-record[0][2])<.02)
  assert.equal(((reach-previous)/5280).toFixed(2),mode==='drive'?'20.40':'20.25')
  assert.equal((gain/5280).toFixed(2),'81.20')
 }
 // Follow paths through the delivered map in both responsive layouts.
 for(const [width,height] of [[390,720],[1280,760]]){
  canvas.clientWidth=width;canvas.clientHeight=height
  step("page('game-map')")
  for(const r of step('streetcarFixture.all').filter(r=>r.extension)){
   click({tram:r.line})
   assert.match(panel.innerHTML,/Choose a departure/)
   assert.match(panel.innerHTML,/Arrival · /)
   assert.match(panel.innerHTML,/Full schedule/)
   assert.equal(panel.innerHTML.includes('Trial only'),r.trial)
   assert.equal((panel.innerHTML.match(/data-clock=/g)||[]).length,r.calls.length+1)
   assert.doesNotMatch(panel.innerHTML,/undefined|NaN/)
   assert.doesNotMatch(canvas.innerHTML,/NaN|Infinity/)
   click({go:String(r.calls[0].n)})
   assert.match(panel.innerHTML,/At this stop/)

  }
  click({gm:'streetcars'})
  assert.match(panel.innerHTML,/18<\/b>destination signs/)
  assert.match(panel.innerHTML,/774<\/b>stop visits/)
  assert.doesNotMatch(panel.innerHTML,/ · 1 turns/)
  assert.match(panel.innerHTML,/7 routes/)
  const lines=Array.from(panel.innerHTML.matchAll(/data-tram="(\d+)"/g),m=>m[1])
  assert.deepEqual(lines,Array.from({length:18},(_,i)=>String(i+1)))
  const searchResults=query('Gaston Fitzhugh')
  assert.match(searchResults,/Gaston &amp; Fitzhugh/)
  const stop=step("streetcarFixture.args[0].find(r=>r.line=='20').calls.find(s=>s.name==='Gaston & Fitzhugh')")
  click({go:String(stop.n)})
  assert.match(panel.innerHTML,/Feeder 43/)
  assert.match(panel.innerHTML,/View route 23/)
  assert.match(panel.innerHTML,/Next stop/)
  assert.match(panel.innerHTML,/At this stop/)
  assert.match(panel.innerHTML,/Full schedule/)
  assert.match(canvas.innerHTML,/data-lines="19 20 23"/)
  click({go:String(stop.parent.n)})
  assert.match(panel.innerHTML,/1942 transfer reference/)
  assert.match(panel.innerHTML,/Modeled stops · 60/)
  assert.equal((panel.innerHTML.match(/data-clock=/g)||[]).length,61)
  assert.match(panel.innerHTML,/Choose a departure/)
  archive(false)
  click({gm:'coaches'})
  assert.match(panel.innerHTML,/17<\/b>destination signs/)
  assert.match(panel.innerHTML,/501<\/b>stop visits/)
  const coaches=Array.from(panel.innerHTML.matchAll(/data-tram="(\d+)"/g),m=>m[1])
  assert.deepEqual(coaches,Array.from({length:17},(_,i)=>String(i+19)))
  for(const tram of lines.concat(coaches)){
   click({tram})
   assert.match(panel.innerHTML,/Connected in travel order/)
   if(['23','24','27','31','34','35'].includes(tram))assert.match(canvas.innerHTML,/data-return=/)
   assert.match(panel.innerHTML,lines.includes(tram)?/Run streetcar/:['24','34'].includes(tram)?/Run trolley coach/:/Run bus/)
   assert.doesNotMatch(panel.innerHTML,/undefined|NaN/)
   if(['2','3','20','24','32'].includes(tram)){
    // Set a bounded clock for the SVG player without replacing the map's
    // normal requestAnimationFrame queue or relying on real time.
    step('globalThis.performance={now:()=>0}')
    const original=step('requestAnimationFrame'),frames=[]
    const play=()=>{
     step('globalThis.saveRAF=requestAnimationFrame;globalThis.rideFrames=[];requestAnimationFrame=cb=>rideFrames.push(cb)')
     click({gm:'ride'})
     frames.push(...step('requestAnimationFrame=saveRAF;rideFrames'))
    }
    play()
    assert.equal(frames.length,1)
    step('requestAnimationFrame=cb=>rideFrames.push(cb);rideFrames=[]')
    frames.shift()(100)
    const advance=step('requestAnimationFrame=saveRAF;rideFrames.shift()')
    assert(Number(select('#gmSeek').value)>0)
    click({gm:'ride'})
    assert.equal(select('[data-gm="ride"]').textContent,'Resume')
    advance(200)
    assert.equal(original,step('requestAnimationFrame'))
    step('delete globalThis.performance')
   }
   const seek=select('#gmSeek')
   for(const value of [0,500,1000]){
    seek.oninput({target:{value}})
    assert(!/NaN|Infinity/.test(select('#gmReadout').textContent))
   }
   assert.equal(select('[data-gm="ride"]').textContent,'Replay')
   click({gm:'locateCar'})
   assert.match(canvas.innerHTML,/id="gmVehicle"/)
   click({gm:'whole'})
   if(tram==='1')assert.match(panel.innerHTML,/St. Paul → Live Oak/)
   if(tram==='16')assert.match(panel.innerHTML,/Main → Market → Commerce → Record/)
   const total=Number(panel.innerHTML.match(/Step through (\d+) legs/)[1])
   for(const leg of [0,total-1]){
    click({tram,leg:String(leg)})
    assert(panel.innerHTML.includes('Leg '+(leg+1)+' of '+total))
    assert.match(canvas.innerHTML,/data-trace="streetcar"/)
    assert(!/NaN|Infinity/.test(canvas.innerHTML))
   }
  }
  click({gm:'streetcars'})
  click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
  assert.match(panel.innerHTML,/D301/)
  assert.equal((panel.innerHTML.match(/data-tram=/g)||[]).length,7)
  click({gm:'home'})
 }
 const spans=net.edits.crossings[0].ids.map(id=>graph.links[id])
 assert.equal(spans[0][0][0],graph.links['dt-houston-young-wood'][0][0])
 assert.equal(spans[0].at(-1)[1],spans[1][0][0])
 assert.equal(spans[1].at(-1)[1],spans[2][0][0])
 assert(graph.withheld.some(p=>p.includes(spans[0][0][1])))
 for(const [w,h] of [[390,720],[1280,760]]){
  canvas.clientWidth=w;canvas.clientHeight=h
  click({gm:'mileage'})
  assert.match(panel.innerHTML,/Denton &amp; W Mockingbird/)
  assert.match(panel.innerHTML,/27.23 mi/)
  assert.match(panel.innerHTML,/81.20 mi/)
  for(const job of repairs){
   click({repair:job.key})
   assert(panel.innerHTML.includes(job.name.replaceAll('&','&amp;')),job.key)
   assert.match(canvas.innerHTML,/#ab3f1c/)
   assert.doesNotMatch(canvas.innerHTML,/NaN|undefined|Infinity/)
  }
  click({gm:'repairZoom'})
  assert.match(panel.innerHTML,/Full area/)
  click({mode:'walk'})
  assert.match(panel.innerHTML,/774.27 mi/)
  assert.match(panel.innerHTML,/S Lamar Street/)
  click({mode:'drive'})
  assert.match(panel.innerHTML,/773.25 mi/)
  click({gm:'close'})
  click({gm:'routesCheck'})
  for(const mode of ['drive','walk']){
   click({mode})
   assert.match(panel.innerHTML,/Houston Street Viaduct/)
   assert.match(panel.innerHTML,/mi<\/b>outbound/)
   assert.match(panel.innerHTML,/mi<\/b>return/)
   assert.match(panel.innerHTML,/District checks/)
   assert.match(panel.innerHTML,/1.35 mi/)
   assert.match(panel.innerHTML,/80.14%/)
   assert.doesNotMatch(panel.innerHTML,/Infinity|undefined|NaN/)
   assert.match(canvas.innerHTML,/#00675d/)
  }
  for(const [site,feature] of net.edits.crossings.entries()){
   click({site:String(site)})
   assert(panel.innerHTML.includes(feature.name))
   assert.doesNotMatch(canvas.innerHTML,/Infinity|undefined|NaN/)
   if(feature.outside)assert.match(canvas.innerHTML,/#90441d/)
  }
  click({gm:'close'})
 }
 click({gm:'home'})
 const outlines=net.plans.additional
 assert.equal(new Set(study.cells.flatMap(c=>c.plans)).size,stats.planOutlines)
 assert.equal(outlines.length,stats.planOutlines)
 assert.deepEqual([...new Set(outlines.map(b=>b.sheet))].sort(),[17,18,19,23,24])
 assert(outlines.every(b=>study.cells.some(c=>c.plans.includes(b.id))&&b.rings[0].length>=3&&net.plans.registration[b.sheet].checkRmsFt<10))
 assert(stats.buildingCells>=36&&stats.aerials>=226)
 assert.match(query('Home Furniture'),/data-go=/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/D08 sheet 17/)
 assert.match(query('Cole Park building'),/data-go=/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/metapth1030287/)
 assert.match(panel.innerHTML,/July 1947/)
 const park=net.places.find(r=>r[0]==='Cole Park')
 assert.equal(park[2][0][0],1954)
 for(const id of ['air-D01-trunk-01','air-D104-lakewood-02','air-D01-illinois-01','air-D01-seventh-01','air-D104-cole-01']){
  assert(study.cells.some(c=>c.roofs.includes(id)))
 }
 assert.match(query('American Seating'),/data-go=/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/May 1950/)
 archive(true)
 assert.match(query('Clover Alley'),/Clover Alley/)
 const keys=new Set([...net.ids,...net.restored,...net.landscape])
 assert.equal(keys.size,net.roads.length+net.repairs.length+net.places.length)
 const hidden=new Set([...Object.keys(step('roadReview.removed')),...Object.keys(step('surface.later')),...step('roadReview.pending').map(String)])
 for(const [,park,width,plates,oids,pts] of net.roads){
  assert(park===0||park===1)
  assert(plates.every(i=>i>0&&i<=18)&&oids.every(i=>!hidden.has(String(i))))
  assert(width>0&&pts.length>=2&&pts.flat().every(Number.isFinite))
 }
 archive(true)
 for(const id of [net.ids[0],net.restored[0],net.landscape[0]]){
  assert.match(query(id),/data-go=/)
  click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
  assert.match(panel.innerHTML,/D30[01]/)
  assert.doesNotMatch(canvas.innerHTML,/NaN|Infinity|undefined/)
 }
 assert.match(query('Al Lipscomb'),/Grand Ave/)
 assert.match(query('area\/E04-S02'),/South Dallas/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Half-mile cell/)
 click({gm:'city'})
 assert.match(canvas.innerHTML,/non-scaling-stroke/)
 select('#gmLayers').onchange({target:{dataset:{show:'network'},checked:false}});step('0')
 assert.doesNotMatch(canvas.innerHTML,/non-scaling-stroke/)
 select('#gmLayers').onchange({target:{dataset:{show:'network'},checked:true}})
 click({gm:'home'})

 assert.equal(study.size,2640)
 assert.equal(study.cells.length,495)
 assert.equal(new Set(study.cells.map(c=>c.id)).size,495)
 assert.equal(study.districts.length,16)
 assert.equal(stats.objects,41599)
 assert.equal(stats.decided+stats.held,stats.objects)
 assert.equal(stats.covered+stats.setAside,stats.decided)
 assert.equal(new Set(Object.values(study.clusters).flat()).size,872)
 assert.equal(stats.intrusions,0)
 assert.equal(stats.validatedPct,0)
 assert.ok(study.cells.every(c=>c.held+c.removed+c.matched===c.ids&&c.print>=0&&c.print<=100))
 assert.equal(step('structureStudy.summary.primary'),862)
 assert.equal(step('structureStudy.summary.conflicts'),40)
 assert.equal(step('structureStudy.summary.streetFlags'),18)
 assert.equal(step('structureStudy.summary.blocks'),82)
 assert(step('structureStudy.additional.length')>0)
 assert(step('geoStudy.features').some(f=>f.kind==='rail'))
 assert(step('geoStudy.features').some(f=>f.kind==='park'&&f.shape==='polygon'))
 assert(select('#gmCoverageKey').hidden)
 click({gm:'coverage'})
 assert(!select('#gmCoverageKey').hidden)
 assert.match(panel.innerHTML,/Reconstruction coverage/)
 assert.match(panel.innerHTML,/95.6%/)
 assert.match(panel.innerHTML,/Milestones/)
 assert.match(query('E04-N04'),/data-cell="E04-N04"/)
 click({cell:'E04-N04'})
 assert.match(panel.innerHTML,/Junius area/)
 assert.match(panel.innerHTML,/Review checklist/)
 assert.match(canvas.innerHTML,/phaseIds/)
 click({cell:'E02-N01'})
 assert.match(panel.innerHTML,/Elm/)
 const road=panel.innerHTML.match(/data-modern="(\d+)"/)
 assert(road)
 click({modern:road[1]})
 assert.match(panel.innerHTML,/Modern GIS|Removed road|Modern alignment/)
 click({gm:'coverage'})
 const gap=study.cells.find(c=>c.printChecks)
 click({cell:gap.id})
 assert.match(panel.innerHTML,/Inspect map evidence/)
 click({window:gap.id+'/0'})
 assert.match(panel.innerHTML,/Print review/)
 click({gm:'coverage'})
 click({cell:'W01-N01'})
 assert.match(panel.innerHTML,/Sanborn sheets/)
 click({gm:'cellPrint'})
 assert(select('#gmCoverageKey').hidden)
 select('#gmLayers').onchange({target:{dataset:{show:'print'},checked:false}})
 click({gm:'finishCoverage'})
 archive(true)
 assert.match(query('trace-cochran-east'),/Cochran/)
 assert.match(query('east-junius'),/Junius/)
 assert.match(query('sd-grand'),/Grand/)
 archive(false)
 const toggle=(show,checked)=>{select('#gmLayers').onchange({target:{dataset:{show},checked}});step('0')}
 const county=step('countyMap.features')
 assert.equal(new Set(county.map(f=>f.id)).size,county.length)
 assert.equal(county.filter(f=>f.kind==='rail').length,18)
 const river=id=>county.find(f=>f.id===id).points
 assert.deepEqual(river('trinity')[0],river('trinity-west').at(-1))
 assert.deepEqual(river('trinity')[0],river('trinity-elm')[0])
 assert(river('trinity').at(-1)[1]>84000)
 assert.match(attrs.gmTerritory.class,/shade/)
 click({gm:'county'})
 assert.doesNotMatch(attrs.gmTerritory.class,/shade/)
 toggle('shade',true)
 assert.doesNotMatch(canvas.innerHTML,/NaN|Infinity|undefined/)
 assert.match(query('geo-white-rock'),/White Rock Lake/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/D301|D300/)
 assert.doesNotMatch(canvas.innerHTML,/NaN|Infinity|undefined/)
 for(const b of step('structureStudy.additional')){
  assert(query(b.id).includes('Aerial estimate'),b.id)
 }
 click({gm:'home'})
 assert.equal(step('accessories').length,371)
 assert.match(query('B4-R01'),/Accessory structure/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Sanborn D08/)
 click({gm:'walk'})
 assert.match(panel.innerHTML,/Woodall Rodgers/)
 assert.match(query('return-elm'),/Restored/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/D301 · sheet 8/)
 assert.match(panel.innerHTML,/Sanborn clearance/)
 assert.equal(Object.values(step('surveyFit')).filter(r=>r[4]).length,18)
 click({gm:'close'})
 // The date-filtered outline and present-day comparison are independent.
 const ref=select('#gmReference'),classes={}
 ref.setAttribute=(k,v)=>classes[k]=v
 const data=step('phaseZero')
 assert.equal(data.stats.date,'1947-03-02')
 assert.equal(data.stats.counts.add,428)
 assert.equal(data.stats.counts.remove,11)
 assert.equal(data.stats.sqmi,92.074283)
 assert.equal(data.stats.sourceObjects,161212)
 assert(data.outline.every(r=>r.length>=8&&r[0]===r.at(-2)&&r[1]===r.at(-1)))
 assert.equal(data.roads.filter(r=>r[5]===0).length,29153)
 assert.equal(data.roads.filter(r=>r[5]===1).length,1702)
 assert.equal(new Set(data.roads.map(r=>r[0]+'/'+r[5])).size,data.roads.length)
 assert(data.roads.every(r=>!['PAPER','CAD ONLY'].includes(r[3])&&r[6].every(line=>line.length>=4&&!(line.length%2)&&line.every(Number.isFinite))))
 const display=step('cityDisplay')
 assert.equal(display.places.length,16)
 assert.equal(display.outline.length,7)
 assert.equal(display.unnamed.length,6)
 assert.equal(display.districts[0][0],"Fresh Water Supply District No. 7")
 assert([...display.outline,...display.unnamed].every(r=>r.length>=8&&r[0]===r.at(-2)&&r[1]===r.at(-1)))
 click({gm:'city'})
 for(const name of ['Highland Park','University Park','Fruitdale','Cockrell Hill']){
  assert(select('#gmTowns').innerHTML.includes(name),name+' '+select('#gmTowns').innerHTML)
 }
 assert.match(attrs.gmTerritory.class,/shade/)
 assert.equal(classes.transform,attrs.gmTerritory.transform)
 assert.doesNotMatch(attrs.gmTerritory.class,/unnamed/)
 const tint=attrs.gmTint.d
 toggle('unnamed',true)
 assert.match(attrs.gmTerritory.class,/unnamed/)
 assert.equal((attrs.gmUnnamed.d.match(/Z/g)||[]).length,6)
 assert.equal(tint,attrs.gmTint.d)
 toggle('limits',false)
 assert.match(attrs.gmTerritory.class,/unnamed/)
 assert.doesNotMatch(attrs.gmTerritory.class,/limits/)
 toggle('limits',true)
 toggle('unnamed',false)
 assert.doesNotMatch(attrs.gmTerritory.class,/unnamed/)
 assert.equal((attrs.gmOutline.d.match(/Z/g)||[]).length,display.outline.length)
 assert(attrs.gmTint.d.endsWith(attrs.gmOutline.d))
 assert.equal((attrs.gmTint.d.match(/Z/g)||[]).length,display.outline.length+1)
 toggle('shade',false)
 assert.doesNotMatch(attrs.gmTerritory.class,/shade/)
 assert.match(attrs.gmTerritory.class,/limits/)
 toggle('shade',true)
 assert.match(query('Fresh Water'),/Water district/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/ordinance 4981/)
 assert.match(select('#gmTowns').innerHTML,/Fresh Water Supply/)
 assert.match(query('Highland Park'),/Outside Dallas/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/approximate town center/)
 assert.match(select('#gmTowns').innerHTML,/Highland Park/)
 click({gm:'city'})
 assert.match(classes.class,/limits/)
 assert.doesNotMatch(classes.class,/modern/)
 click({gm:'compare'})
 assert.match(classes.class,/modern/)
 assert.match(select('#gmNetwork').innerHTML,/gmRoad2/)
 const review=step('roadReview')
 assert.equal(review.extra.length,10941)
 assert.equal(Object.keys(review.removed).length,3805)
 assert.equal(review.pending.length,880)
 assert.equal((attrs.gmCorridors.d.match(/Z/g)||[]).length,review.hull.length)
 assert.doesNotMatch(classes.class,/removed|corridors/)
 assert.doesNotMatch(query('GIS 34532'),/Modern GIS #34532\b/)
 assert.match(query('GIS 55975'),/S GOOD LATIMER EXPY/)
 toggle('corridors',true)
 assert.match(classes.class,/corridors/)
 assert.equal(Object.keys(step('surface').later).length,132)
 assert.doesNotMatch(query('GIS 56186'),/Modern GIS #56186/)
 toggle('removed',true)
 assert.match(query('GIS 56186'),/CITY HALL PRIVATE DR/)
 click({go:panel.innerHTML.match(/data-go="(g\d+)"/)[1]})
 assert.match(panel.innerHTML,/1978/)
 assert.match(classes.class,/removed/)
 assert.match(query('GIS 34532'),/N CENTRAL EXPY NB/)
 click({go:panel.innerHTML.match(/data-go="(g\d+)"/)[1]})
 assert.match(panel.innerHTML,/Freeway lanes removed/)
 assert.match(panel.innerHTML,/MapServer\/0/)
 toggle('removed',false)
 assert(panel.hidden)
 assert.doesNotMatch(query('GIS 34532'),/Modern GIS #34532\b/)
 toggle('study',false)
 assert.match(classes.class,/corridors/)
 assert.doesNotMatch(classes.class,/modern/)
 toggle('study',true)
 toggle('narrow',true)
 assert.match(classes.class,/narrow/)
 assert.doesNotMatch(query('Stevens Village'),/Modern GIS #96/)
 toggle('narrow',false)
 assert.match(query('Stevens Village'),/Modern GIS #96/)
 click({go:panel.innerHTML.match(/data-go="(g\d+)"/)[1]})
 assert.match(panel.innerHTML,/Excluded from progress/)
 assert.match(canvas.innerHTML,/STEVENS VILLAGE DR|#0b5a80/)
 click({gm:'progress'})
 assert.doesNotMatch(classes.class,/modern|corridors|removed/)
 assert(panel.hidden)
 assert.doesNotMatch(query('Stevens Village'),/Modern GIS/)
 click({gm:'explore'})
 assert.match(classes.class,/modern/)
 click({gm:'layers'})
 select('#gmLayers').onchange({target:{dataset:{show:'limits'},checked:false}});step('0')
 assert.doesNotMatch(classes.class,/limits/)
 click({gm:'compare'})
 click({gm:'home'})
 assert.match(query('Main'),/Sanborn/)
 assert.match(query('Adolphus'),/Adolphus Hotel/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Building record/)
 assert.match(panel.innerHTML,/Photo reference/)
 click({gm:'home'})
 click({gm:'layers'})
 assert.match(select('#gmChoices').innerHTML,/Transit/)
 click({gm:'focus'})
 assert.equal((select('#gmKey').innerHTML.match(/data-go=/g)||[]).length,35)
 assert.match(canvas.innerHTML,/circle/)
 // Elm & Akard is modeled on both approaches. One marker per platform,
 // with only its own serving routes. Zooming cannot merge the platforms.
 const sharedHit=canvas.innerHTML.match(/<rect [^>]*data-feature="(\d+)" data-lines="1 5 8 19 20 23 24 27 32"[^>]*><title>Elm &amp; Akard/)
 assert(sharedHit)
 assert.match(canvas.innerHTML,/<rect [^>]*data-lines="6 15 22 30 34"[^>]*><title>Elm &amp; Akard/)
 const marker={button:0,pointerId:6,target:{closest:()=>({dataset:{feature:sharedHit[1]}})},clientX:612,clientY:304}
 canvas.onpointerdown(marker);canvas.onpointerup(marker);step('0')
 assert.match(panel.innerHTML,/Shared stop/)
 assert.equal((panel.innerHTML.match(/View route/g)||[]).length,9)
 assert.match(canvas.innerHTML,/<rect [^>]*rx="7"[^>]*data-lines="1 5 8 19 20 23 24 27 32"/)
 click({gm:'home'})
 click({gm:'progress'})
 assert.equal(select('[data-gm="focus"]').hidden,true)
 assert.equal((select('#gmKey').innerHTML.match(/<i /g)||[]).length,7)
 click({gm:'outlook'})
 assert(!canvas.innerHTML.includes('Model limit ·'))
 for(const name of ['Beckley','Lakewood','Vickery','Capitol','Swiss','Hickory','Western Heights','Skillman']){
  assert(canvas.innerHTML.includes('<title>'+name+' · '),name+' terminal')
 }
 assert.match(select('#gmScale').innerHTML,/ mi/)
 assert(!canvas.innerHTML.includes('NaN'))
 canvas.clientWidth=360;canvas.clientHeight=590
 step("page('game-map'); streetcarFixture.all=[...streetcarFixture.args[1].values()].filter(f=>f.type==='route')")
 click({gm:'home'})
 click({gm:'in'})
 assert.match(select('#gmScale').innerHTML,/ ft/)
 const image=canvas.innerHTML
 canvas.onpointerdown({button:0,pointerId:1,target:{closest:()=>null},clientX:200,clientY:230})
 canvas.onpointermove({pointerId:1,clientX:120,clientY:190});canvas.onpointerup({pointerId:1});step('0')
 assert.notEqual(canvas.innerHTML===image,true)
 assert.match(query('Route 16'),/Seventh/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Modeled stops/)
 assert(panel.innerHTML.indexOf('Modeled stops')<panel.innerHTML.indexOf('Roadmap checks'))
 const routeImage=canvas.innerHTML
 const go=()=>click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 go()
 assert.match(panel.innerHTML,/View route 16/)
 assert.match(canvas.innerHTML,/r="7"/)
 // Exercise the direct SVG hit as well as the list button.
 const id=canvas.innerHTML.match(/<circle [^>]*r="7" data-feature="(\d+)"/)[1]
 const hit={button:0,pointerId:7,target:{closest:()=>({dataset:{feature:id}})},clientX:180,clientY:300}
 go()
 assert.equal(canvas.innerHTML===routeImage,true)
 canvas.onpointerdown(hit);canvas.onpointerup(hit);step('0')
 assert.match(panel.innerHTML,/View route 16/)
 assert.match(canvas.innerHTML,/r="7"/)
 go()
 const layout=step('gameCallouts')
 for(const h of [true,false])for(const sign of [-1,1]){
  const ends=[1,-2,2,-1,0].map(n=>({h,sign,tolerance:4,base:[220,200],f:{n},
    p:h?[220+n,200+5*n]:[220+5*n,200-n]}))
  const slots=layout(ends,440,400,[])
  assert.equal(slots.map(x=>x.f.n).join(','),'-2,-1,0,1,2')
  assert.equal(new Set(slots.map(x=>h?x.a:x.b)).size,1)
  assert(slots.every((x,i)=>!i||h&&x.b-slots[i-1].b>=24||!h&&x.a-slots[i-1].a>=24))
 }
 // Three nearby eastbound groups terminate together. Their callouts
 // must share a column with no reversal or overlap between streets.
 const shared=[]
 for(const [street,size] of [4,4,5].entries()){
  const base=[340+street*9,128+street*36]
  for(let n=0;n<size;n++)shared.unshift({h:true,sign:1,tolerance:3,base,
   p:[base[0]+n,base[1]+4*n],f:{n:street*10+n}})
 }
 const stack=layout(shared,480,520,[],[[327,0,480,65]])
 assert.equal(new Set(stack.map(e=>e.a)).size,1)
 assert(stack.every((e,i)=>e.b>65&&(!i||e.b-stack[i-1].b>=24&&e.f.n>stack[i-1].f.n)))
 // Simulate frame timestamps to verify eased changes and a second zoom tick.
 step(`this.clock=0;this.matchMedia=()=>({matches:false});this.performance={now:()=>clock};
  this.oldRAF=requestAnimationFrame;this.requestAnimationFrame=fn=>{this.nextFrame=fn;return 1}`)
 const tick=()=>step('clock+=64;nextFrame(clock)')
 const initial=canvas.innerHTML
 click({gm:'in'});tick()
 assert.notEqual(initial===canvas.innerHTML,true)
 const during=canvas.innerHTML
 click({gm:'in'});tick();tick();tick();tick()
 assert.notEqual(during===canvas.innerHTML,true)
 assert(!/NaN|Infinity/.test(canvas.innerHTML))
 step('this.requestAnimationFrame=oldRAF;this.matchMedia=()=>({matches:true})')
 click({gm:'home'})
 assert.notEqual(canvas.innerHTML===during,true)
 click({gm:'layers'})
 select('#gmLayers').onchange({target:{dataset:{show:'route'},checked:false}});step('0')
 assert(!canvas.innerHTML.includes('Model limit'))
 step("page('photos')")
 assert.equal((select('#gmGallery').innerHTML.match(/data:image\/jpeg/g)||[]).length,2)
 select('#photos').onclick({target:{closest:()=>({dataset:{photo:'D421'}})}})
 assert.match(select('#article').innerHTML,/Andreas Praefcke/)
 const state=step(`((r={})=>mapAssessment('street',r,['Owner']).state)`)
 const record={}
 assert.equal(state(record),0);record.built=true;assert.equal(state(record),1)
 record.searchLog=['search'];assert.equal(state(record),2)
 record.assertions=Object.fromEntries(['centerline','curbWidth','sidewalks','surface'].map(k=>[k,{value:k==='sidewalks'?false:32,basis:'source'}]))
 record.archive=['plan'];assert.equal(state(record),3)
 record.detailed=true;assert.equal(state(record),4)
 Object.assign(record,{accessible:true,matchesGeometry:true,matchesDimensions:true,images:[{id:'ref',exact:true}]})
 assert.equal(state(record),4)
 record.comparisons=[{source:'ref',sheet:'a',sideBySide:true}]
 assert.equal(state(record),5)
 Object.assign(record,{refined:true,reviewed:true,approvedBy:'guest'})
 assert.equal(state(record),5);record.approvedBy='Owner';assert.equal(state(record),6)
 record.assertions.sidewalks.value=true;assert.equal(state(record),2)
 const building=step(`r=>mapAssessment('building',r,['Owner']).state`)
 record.assertions=Object.fromEntries('footprint location height stories use style materials facades openings roof signage'.split(' ').map(k=>[k,{value:'documented',basis:'archive'}]))
 Object.assign(record,{visible:true,landmark:false,survives:false,images:[{representative:true,id:'a'},{representative:true,id:'b'}]})
 assert.equal(building(record),4)
 record.comparisons=['a','b'].map(source=>({source,sheet:'study',angles:2}))
 assert.equal(building(record),6)
 record.survives=true;record.landmark=true
 assert.equal(building(record),2)
 record.images=[1,2,3,4,5].map(id=>({id,exact:true,modern:id<3,photo:true,streetView:id>=3,sides:['north']}))
 record.visibleSides=['north','east']
 record.comparisons=record.images.map(({id})=>({source:id,sheet:'photo',sideBySide:true}))
 assert.equal(building(record),2)
 record.images[4].sides=['east']
 assert.equal(building(record),6)
 click({gm:'explore'})
 click({gm:'coverage'})
 click({cell:'E02-N01'})
 assert.match(panel.innerHTML,/E02-N01/)
 assert.equal(panel.style.maxHeight,'32%')
 click({gm:'progress'})
 assert(select('#gmCoverageKey').hidden)
 click({gm:'explore'})
 click({gm:'finishCoverage'})
 console.log('Game map: desktop and phone DOM checks, search, transit, gallery and seven states passed')
}
