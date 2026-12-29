// DOM-independent assembly for the development map and the player Atlas export.
function assembleGameMap(){
 const {review,photos,services}=snapshot.game
 const items=[],index=new Map(),colors=['#ad3924','#006560','#7044a5','#985715','#25438d','#963e72','#327532','#9c312e','#2c658a','#584097','#87511b','#046955','#843a67','#25458c','#6e5913','#8a353f','#546427','#2d6680']
 const ft=1/.3048
 const project=([lon,lat])=>[(lon+96.7998)*93684*ft,(32.7776-lat)*110906*ft]
 // Record at Commerce is the game origin. Rotate the street grid into the survey frame.
 const [ox,oy]=project([-96.8067298,32.7782781])
 const world=({x,y})=>[ox+(.97014*x+.24254*y)*ft,oy+(-.24254*x+.97014*y)*ft]
 function add(f){
  if(['estimate-be0b0086b40be0','estimate-787f535c532fd1','estimate-5c72ef783534a3'].includes(f.id)){
   if(f.id==='estimate-be0b0086b40be0'){
    const fork=fleetGeometry.plaza.find(r=>r.id==='plaza-in').points[0]
    f.paths=[f.paths[0].slice(f.paths[0].findIndex(p=>tramFeet(p,fork)<.01))]
   }
   f.width=40
   f.sub='Triple Underpass · estimated approach'
   f.note='D62 · Plaza roads were 40 ft wide. Exact merges estimated from D444. The railway passes overhead.'
  }
  if(['bus-elmWest-1','bus-west-1'].includes(f.id)){
   f.sub='Dealey Plaza · local access'
   f.note='D62 describes former street alignments used for local access. Local access only. Route 35 uses the middle portal.'
  }
  if(f.id in phaseMap.edits.aliases){
   f.alias=phaseMap.edits.aliases[f.id]+' '+(f.alias||'')
   f.note+=' This centerline replaces two offset estimates. Use McKinney to reach Record. The northward continuation near the rail yard remains under review.'
  }
  if(phaseMap.edits.corrections[f.id]){
   f.note=phaseMap.edits.corrections[f.id].reason+' '+f.note
  }
  // Smooth inferred changes of width between short approach records.
  // Survey dimensions and the 40 ft plaza approaches are unchanged.
  if(['trace-ross','restore-6d9663dba1a56f','restore-c6c84442e5361a','restore-ec159d1f568344','restore-39162ceab29026'].includes(f.id)){
   f.width=44
   f.note+=' Transit corridor width estimated at 44 ft.'
  }
  if(f.id==='estimate-101a106bc8a349'){
   f.alias=f.name
   f.name=f.label='Tate'
   f.note+=' D35 shows Tate east of the jog on the Hampton line. Modern Brandon is retained for search.'
  }
  if(f.id==='bus-capitol-9'){f.name=f.label='Henderson'}
  if(['estimate-161ecf24b9fe51','estimate-e7a14fa20dc5b9'].includes(f.id)){
   f.alias=f.name
   f.name=f.label='Oakland'
   f.note+=' D35 uses Oakland. Modern street name retained for search.'
  }
  const points=f.paths.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  f.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
  f.center=[(f.box[0]+f.box[2])/2,(f.box[1]+f.box[3])/2]
  f.terms=searchText([f.name,f.sub,f.id,f.alias].join(' '))
  f.checks=f.checks||[]
  f.assessment=mapAssessment(f.type,{built:f.built,started:f.started,...review.records[f.id]},review.approvers)
  f.n=items.length;items.push(f);index.set(f.id,f)
 }
 for(const b of atlas.buildings){
  // A later replacement outline cannot stand in for its unknown predecessor.
  if(b.status!=='shown')continue
  const checks=bySection.get(b.id)?.leaves||[]
  add({type:'building',id:b.id,name:b.name||b.address||'Building '+b.id,sub:[b.address,'Block '+b.block,b.id].filter(Boolean).join(' · '),
   paths:b.rings.map(r=>r.map(project)),checks,built:b.pieces>0,started:b.heightFt!=null||checks.some(c=>c.key.endsWith('/presence')&&trusted(c.evidence)),
   label:b.name,block:b.block,note:'Sanborn D08 · sheet '+b.sheet+' · '+b.confidence+' presence.'+(b.heightFt?' Survey height '+b.heightFt+' ft.':' Height requires further research.')})
 }
 for(const b of accessories){
  const role=b.shelter?'Open shelter':'Accessory structure'
  add({type:'building',id:b.id,part:true,block:b.block,shelter:b.shelter,
   name:b.address||role+' '+b.id,sub:role+' · Block '+b.block+' · '+b.id,
   paths:b.rings.map(r=>r.map(project)),built:true,
   note:'Sanborn D08 · sheet '+b.sheet+' · Secondary survey footprint. Inferred for March 1947. Shown as a component of its block, without a separate progress award.'})
 }
 for(const b of phaseMap.plans.additional){
  const info=phaseMap.plans.registration[b.sheet]
  add({type:'building',id:b.id,name:b.name,label:b.name.startsWith('Plan outline')?'':b.name,
   paths:b.rings.map(r=>r.map(project)),alias:(b.sheet<=18?'Hawkins corridor ':'')+'Deep Ellum Sanborn '+b.sheet+' block '+b.block,
   sub:(b.sheet<=18?'Hawkins corridor':'Deep Ellum')+' · D08 sheet '+b.sheet+' · Sanborn block '+b.block,
   note:'Estimated outline from a plan corrected through May 1950. A shape can span several tenants. The printed use and March 1947 occupancy need separate confirmation. Check crossings · '+info.checkRmsFt+' ft RMS ('+info.checks+' checks).'+(b.tight?' Check street clearance before modeling.':''),built:false})
 }
 for(const [i,[name,pts,loc]] of phaseMap.plans.extras.entries()){
  const alley=name.includes('Alley'),tail=name==='Unnamed approach'
  add({type:'street',recovered:true,id:'plan-street-'+i,name,label:tail?'':name,paths:[pts],width:alley?12:tail?32:16,
   sub:'Deep Ellum · '+(tail?loc:'D08 sheet '+loc),note:'Estimated centerline. Width is provisional. Paving, access and March 1947 conditions remain open.'})
 }
 for(const b of structureStudy.additional){
  add({type:'building',id:b.id,name:b.name||b.address||b.id,label:b.name,sub:'Aerial estimate · '+(b.id==='air-D104-cole-01'?'July 1947 and D104':b.source)+' · '+b.id,
    paths:b.rings.map(r=>r.map(project)),alias:b.address,note:b.note+' Local 1945 flight check error · '+structureStudy.registration[b.registration].checkRmsFt+' ft RMS.',built:false})
 }
 for(const r of coverage.pilots){
  add({type:'street',pilot:true,id:r.id,name:r.name,label:r.name,width:32,paths:[r.points],
   sub:(r.id.startsWith('east-')?'East Dallas · ':'')+r.location,alias:[...(r.aliases||[]),...r.sources,r.location].join(' '),note:r.note+' Width shown at 32 ft provisionally.'})
 }
 const replaced=new Set(recovery.flatMap(r=>r.supersedes||[]))
 for(const r of [...atlas.downtown,...atlas.regional]){
  if(replaced.has(r.id)||coverage.holds[r.id])continue
  const checks=streetIndex.get(r.id)||[],regional=!r.segments
  const widths=[...new Set(checks.filter(c=>c.key.startsWith('street/paving/')&&c.value).map(c=>parseFloat(c.value)))]
  const width=widths.length===1?widths[0]:/Lane|Exchange Place|Prather/.test(r.name)?16:32
  const built=checks.some(c=>c.key.startsWith('street/existence/')&&c.score[1])
  add({type:'street',id:r.id,name:r.name||'Unnamed street',label:r.name,regional,width,checks,built,
   started:!regional&&checks.some(c=>/street\/(paving|walks|row)\//.test(c.key)&&c.value&&c.evidence!=='Unknown'),
   sub:regional?'1934 observation · sheet '+r.sheet:'Sanborn D08 · '+r.sheets.join(', '),
   paths:[r.points.map(project)],alias:r.note,note:(r.note||'Recorded in 1934. Survival in 1947 is uncertain.')+' '+width+' ft curb to curb · '+(widths.length===1?'game estimate.':'provisional display width.')})
 }
 // Snap only rounding differences at an existing surveyed street vertex.
 const surveyNodes=atlas.downtown.flatMap(r=>r.points.map(project))
 function joined(p){
  return surveyNodes.find(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1)||p
 }
 for(const r of recovery){
  add({type:'street',recovered:true,id:r.id,name:r.name,label:r.name.startsWith('Unnamed')?'':r.name,
   sub:'Restored · '+r.location,alias:'Restored '+(r.earlier||'')+' D301 '+(r.aliases||[]).join(' '),width:r.name==='Clover Alley'?12:32,paths:[r.points.map(joined)],
   note:r.detail+' '+(r.earlier?r.earlier+' and ':'')+'D301 · sheet '+(r.sheet||8)+'. Inferred centerline, '+(r.name==='Clover Alley'?12:32)+' ft provisional width. March 2 conditions, paving and sidewalks are unresolved.'})
 }
 // D300 print readings are local. Modern names remain searchable even
 // when the 1947 name is unclear. Geometry and naming are separate claims.
 const olderNames={'AL LIPSCOMB WAY':'Grand Ave','MARTIN LUTHER KING JR BLVD':'Forest Ave',
   'S RIVERFRONT BLVD':'Industrial Blvd','N RIVERFRONT BLVD':'Industrial Blvd','BOTHAM JEAN BLVD':'S Lamar St'}
 const laterName=/HEGGINS|MALCOLM X|CESAR CHAVEZ|JACKSON JR|GROVER C|BAILEY WAY|ROBERT B CULLUM|HENDERSON JR/
 const modernTitle=s=>s.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase())
 for(const [i,[gis,context,width,plates,oids,points,gap]] of phaseMap.roads.entries()){
  const id=phaseMap.ids[i],old=olderNames[gis],label=old||(laterName.test(gis)?'':modernTitle(gis))
  const sources=plates.map(p=>p===18?'D300':('D301/'+(snapshot.plates.find(s=>s.id===p)?.sheet??p))).join(', ')
  const repair=phaseMap.reach.repairs.find(j=>j.ids.includes(id))
  const warning=phaseMap.widths[id]?' Nominal edges may overlap a footprint. Check clearance before building.':''
  add({type:'street',id,name:label||'Street near '+modernTitle(gis),label,alias:gis,network:true,regional:true,context,width,paths:[points],
    sub:(context?'Park Cities context':'Estimated corridor')+' · '+sources,
    note:(repair?'Estimated repair · '+repair.source+'. '+repair.note+' ':'Paired Census lines support this corridor. ')+(gap?'Includes a short inferred section at a junction or between printed runs. ':'')+
     'March 1947 continuity and exact alignment remain uncertain. '+(old?'Period name estimated from D300. ':'Current name for orientation only. ')+
     'Provisional width '+width+' ft. Paving, right-of-way and sidewalks unresolved.'+warning+' GIS '+oids.join(', ')+'.'})
 }
 for(const [i,[name,points,note]] of phaseMap.repairs.entries()){
  add({type:'street',id:phaseMap.restored[i],name,label:name,recovered:true,sub:'Restored · inferred for 1947',
    paths:[points],width:32,note:note+' Provisional 32 ft. Width, material and sidewalks need review.'})
 }
 for(const [i,[name,kind,points,note]] of phaseMap.places.entries()){
  if(!kind.startsWith('park'))continue
  add({id:phaseMap.landscape[i],name,label:name,type:kind.startsWith('park')?'park':'water',
    shape:kind==='park-point'?'point':kind==='stream'?'line':'polygon',paths:[points],
    sub:'Inferred for 1947'+(kind==='park-point'?' · location only':''),regional:true,note})
 }
 for(const r of [...geoStudy.features].sort((a,b)=>(b.kind==='park')-(a.kind==='park'))){
  if(r.kind==='water'||r.kind==='rail'&&!r.id.startsWith('geo-tram-'))continue
  add({type:r.kind,id:r.id,name:r.name,label:r.name,shape:r.shape,paths:[r.points],alias:(r.aliases||[]).join(' '),
    sub:r.confidence+' · '+r.sources.join(' · '),note:r.note+(r.grade?' Crossing grade · '+r.grade+'.':''),regional:true})
 }
 // County context has its own provenance and never awards progress checks.
 for(const r of countyMap.features){
  const rail=r.kind==='rail',old=geoStudy.features.find(o=>o.id===r.id)
  add({id:r.id,type:r.kind,name:r.name|| (r.shape?'Unnamed water body':'Unnamed waterway'),label:r.name,
   shape:r.shape||'line',paths:[r.points,...(r.holes||[])],regional:true,county:true,overview:r.overview,channel:r.width,
   alias:[old?.name,...(old?.aliases||[])].join(' '),
   sub:rail?'Estimated railway · Dallas County':'Modern water · geographic context',
   note:rail?r.ref+' · D622. Period alignments and surviving rights of way are joined by estimates. Track count, junctions and operation are unresolved.':
    (r.id==='geo-white-rock'?'D301 also shows this lake. ':'')+(r.ref||'D623 · D624')+' · Modern hydrography. Display widths are illustrative. The 1947 banks and course may differ.'})
 }
 for(const j of phaseMap.joins){
  const [a,b]=j.parents.map(k=>index.get(k))
  add({id:j.id,name:j.name,type:'street',recovered:true,width:j.width,paths:[j.points],label:'',
   sub:'Estimated join · '+a.name+' / '+b.name,alias:a.id+' '+b.id,
   note:'Short connection inferred from the alignment of nearby streets. Width shown provisionally at '+j.width+' ft. Access and construction date remain open.'})
 }
 for(const road of phaseMap.approaches){
  add({id:road.id,type:'street',name:road.name,label:road.name,width:road.width,recovered:true,
    paths:[road.points],sub:'Streetcar approach · inferred for 1947',alias:'Record south of Young',note:road.note})
 }
 for(const road of [...phaseMap.extensions.roads,...phaseMap.bus.roads]){
  const rail=road.rail
  add({id:road.id,type:rail?'rail':'street',name:road.name,label:road.name,width:road.width,recovered:!rail,
   sub:rail?'Exclusive streetcar track · estimated':road.id.startsWith('bus-')?'Bus corridor · estimated street':'Streetcar corridor · estimated street',
   paths:[road.points],note:rail?'D35 · D301 · Separate railway crossing between Record and Oak Cliff. The approaches and elevation are provisional. Road vehicles cannot use it.':
    (road.crossing?road.crossing+' ':'')+'D35 · D300 · D301 · Estimated connection between mapped streets. Provisional width of '+road.width+' ft. The precise alignment, paving and grade remain open.'})
 }
 const routes=services.map((s,i)=>{
  const id='transit/local/'+s.line
  const checks=tasks.filter(c=>c.key.startsWith(id+'/')&&(!c.key.includes('1947-')||c.key.endsWith(review.asOf)))
  const mode={tram:'Streetcar',trolley:'Trolley coach',bus:'Bus'}[s.kind]
  const r={id,type:'route',mode,tram:s.kind==='tram',line:s.line,name:s.line+' · '+s.name,sub:mode+' · Downtown model',alias:'Route '+s.line+' '+s.name,checks,
   paths:s.parts.map(p=>[world(p.a),world(p.b)]),parts:s.parts,color:colors[i%colors.length],built:true,started:true,
   note:s.sources+' · Circles with route numbers mark the limits of modeled service. The full historical line and Sunday timetable remain under study.'}
  add(r)
  r.stops=s.stops.map((p,k)=>{
   const stop={type:'stop',name:p.name,id:id+'/stop/'+k,sub:mode+' · '+r.name,paths:[[world(p)]],parent:r,
    checks:checks.filter(c=>/stops|shuttle/.test(c.key)),built:true,note:'Modeled boarding point. Exact 1947 stop location unverified.'}
   // Choose the closest run before adding visual lane offsets.
   let distance=Infinity
   for(const {h,a,b} of s.parts){
    const x=Math.max(Math.min(a.x,b.x),Math.min(p.x,Math.max(a.x,b.x)))
    const y=Math.max(Math.min(a.y,b.y),Math.min(p.y,Math.max(a.y,b.y)))
    const d=Math.hypot(x-p.x,y-p.y)
    if(d<distance){distance=d;stop.h=h;stop.station=(h?p.x:p.y)*ft}
   }
   add(stop);return stop
  })
  return r
 })
 for(const {id,name,points,width,flow} of fleetGeometry.plaza){
  add({id,type:'street',name,label:name,alias:'Triple Underpass Dealey Plaza',width,paths:[points],recovered:true,
   sub:'Triple Underpass · '+(flow==='both'?'two-way':flow+'bound'),
   note:'D62 · Section 7, page 5. The plaza streets pass under the railway. The reported 40 ft roadway width is carried through the estimated joins to D444. Centerlines and portal positions are approximate.'})
 }
 for(const {id,name,width,points} of [...corridorRoads,...reviewedStreets]){
  add({id,type:'street',name,label:name,width,paths:[points],recovered:true,
   sub:'Transit street · provisional',
   note:'D35 · May 1942 operator map. Alignment estimated from the diagram and surviving streets. Width and March 1947 use remain open.'})
 }
 for(const {id,name,width,points,method,lines} of fleetGeometry.links){
  const rail=method==='rail'
  add({id,type:rail?'rail':'street',name,label:name,width,paths:[points],recovered:!rail,shape:rail?'line':undefined,
   sub:'Transit connection · estimated',note:'Signs '+lines.join(', ')+' · '+(rail?'Exclusive rail.':method==='fit'?'Fitted to modern GIS.':'Estimated join.')+' Exact 1947 alignment remains open.'})
 }
 for(const {id,name,width,points} of fleetGeometry.referenceLinks){
  add({id,type:'street',name,label:name,width,paths:[points],recovered:true,
   sub:'Phase 1 reference',note:'Earlier provisional connection, excluded from Phase 0 service.'})
 }
 const features=items.filter(f=>!f.parent&&f.type!=='route')
 const benchmark=streetNetwork(phaseMap,index)
 const network=streetNetwork({...phaseMap,graph:plazaNetwork(phaseMap.graph,index)},index)
 const streetTests=streetcarTests(routes,index,phaseMap.graph,benchmark.test('drive'))
 const circuit=network.trace(phaseMap.edits.loop)
 const pilotIds=phaseMap.edits.loop.map(r=>r[0])
 const coachTests=streetcarTests(routes,index,phaseMap.graph,benchmark.test('drive'),true)
 streetcarRuns(routes,index,phaseMap)
 // Keep the source visit list for the original Downtown audit only.
 for(const r of routes){
  const retired={16:['Main & St. Paul','Main & Ervay'],27:['Elm & Record','Elm & Market','Elm & Lamar']}
  r.downtown=+r.line===31?[]:r.stops.filter(s=>!retired[r.line]?.includes(s.name))
  for(const s of r.stops)if(!r.downtown.includes(s))s.retired=true
 }
 gamePlatforms(routes.flatMap(r=>r.downtown))
 routeStops(routes,phaseMap.stopRegister,index,add)
 // Fleet playback is deliberately isolated from the scored street and stop layers.
 const allRoutes=extendSunday(routes,phaseMap.stopRegister,index,add,colors)
 sundayLanes(allRoutes)
 const places=[...cityDisplay.places,...cityDisplay.districts].map(([name,lon,lat],i)=>{
  const district=i>=cityDisplay.places.length
  const f={name,id:'municipality/'+searchText(name).replaceAll(' ','-'),type:'municipality',district,sub:district?'Water district · probable extent':'Outside Dallas · March 1947',
   paths:[[project([lon,lat])]]}
  add(f);return f
 })
 // Project locators have no implied neighborhood boundary.
 const locators=coverage.districts.filter(d=>d[2]).map(([name,cell,,x,y])=>{
  const f={type:'district',id:'area/'+cell,name,sub:'District locator · '+cell,paths:[[[x,y]]],locator:cell}
  add(f);return f
 })

 return {features,items,index,allRoutes,routes,benchmark,network,streetTests,coachTests,circuit,pilotIds,locators,places,photos}
}
