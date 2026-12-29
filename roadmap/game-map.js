// Share only drawing and interaction. Boarding records stay route-specific.
// Compare distance along the modeled street in feet, independent of zoom.
// Opposite platforms may have the same name even a short distance apart.
function gamePlatforms(stops){
 const platforms=[]
 for(const stop of stops){
  const {h,station,name}=stop
  let platform=platforms.find(g=>g.name===name&&g.h===h&&
   g.members.every(s=>s.parent!==stop.parent&&Math.abs(s.station-station)<=12))
  if(!platform){platform={h,name,members:[]};platforms.push(platform)}
  platform.members.push(stop)
  stop.platform=platform
 }
 return platforms
}

// A bundle has one outward direction and one baseline. Compute the station
// and lateral direction in the rotated grid before adding the display fan.
function gameCallouts(ends,W,H,occupied,controls=[]){
 const rows=[],out=[],padding=13,step=24
 const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
 const along=(p,h)=>h?p[0]-.25*p[1]:p[1]+.25*p[0]
 const across=(p,h)=>h?p[1]+.25*p[0]:p[0]-.25*p[1]
 // Pack neighboring parallel streets ending at the same cross street together
 // when independent fans would collide. Start at the first lane, not route 1.
 for(const end of ends.slice().sort((a,b)=>across(a.p,a.h)-across(b.p,b.h))){
  const {h,sign,base,p}=end
  const row=rows.findLast(r=>r.h===h&&r.sign===sign&&
   Math.abs(along(r.base,h)-along(base,h))<=Math.max(4,end.tolerance)&&
   Math.abs(across(r.members.at(-1).p,h)-across(p,h))<115)
  if(row)row.members.push(end)
  else rows.push({h,sign,base,members:[end]})
 }
 const free=([x,y],boxes)=>!boxes.some(b=>b[0]<x+11.9&&b[2]>x-11.9&&b[1]<y+11.9&&b[3]>y-11.9)
 for(const {h,sign,members} of rows.sort((a,b)=>b.members.length-a.members.length)){
  const axis=h?1:0,normal=1-axis,limit=h?W:H,span=h?H:W
  const length=(members.length-1)*step
  const mid=(members[0].p[axis]+members.at(-1).p[axis])/2
  let layout,knee
  // Extend parallel strokes to the same x or y before fanning them out.
  // The two ends of every fan then have identical order, even on a tilt.
  for(const side of [sign,-sign]){
   const edge=Math.max(...members.map(m=>side*m.p[normal]))
   for(let level=0;level<4&&!layout;level++){
    const depth=side*(edge+26+level*step)
    if(depth<padding||depth>limit-padding)break
    const center=clamp(mid-length/2,padding,span-padding-length)
    for(let offset=0;offset<=144&&!layout;offset+=6){
     for(const delta of offset?[offset,-offset]:[0]){
      const start=center+delta
      if(start<padding||start+length>span-padding)continue
      const points=members.map((_,i)=>h?[depth,start+i*step]:[start+i*step,depth])
      if(points.every(p=>free(p,controls)&&free(p,occupied))){
       layout=points;knee=side*(edge+2);break
      }
     }
    }
   }
   if(layout)break
  }
  // A very small viewport can have no unobstructed strip. Keep lane
  // order even there, instead of collapsing the markers onto their ends.
  if(!layout){
   const start=clamp(mid-length/2,padding,span-padding-length)
   const side=members[0].p[normal]>limit/2?-1:1
   knee=side*Math.max(...members.map(m=>side*m.p[normal]))
   const depth=clamp(knee+side*26,padding,limit-padding)
   layout=members.map((_,i)=>h?[depth,start+i*step]:[start+i*step,depth])
  }
  members.forEach((m,i)=>{
   const [a,b]=layout[i]
   const v=m.p[axis]+(h?-.25:.25)*(knee-m.p[normal])
   const elbow=h?[knee,v]:[v,knee]
   occupied.push([a-12,b-12,a+12,b+12])
   out.push({...m,a,b,elbow})
  })
 }
 return out
}

// Independent north-up SVG. Geometry is expressed in local feet, labels in screen pixels.
let gameInstance
function gameView(name){
 if(!gameInstance)gameInstance=createGameView()
 gameInstance.show(name)
}
function createGameView(){
 const {review,photos,services}=snapshot.game
 const canvas=$('#gmCanvas'),root=$('#game-map'),info=$('#gmInfo'),menu=$('#gmLayers')
 const key=$('#gmKey'),input=$('#gmSearch'),tip=$('#gmTip')
 const reference=gameReference(phaseZero,$('#gmReference'))
 const names={limits:'1947 limits · provisional',shade:'Shade outside Dallas',street:'Streets & passages',network:'Estimated streets',recovered:'Restored streets',building:'Buildings',parts:'Outbuildings & shelters',water:'Waterways',park:'Parks & grounds',rail:'Rail infrastructure',crossing:'Crossings',route:'Transit',labels:'Place names',unnamed:'Unnamed boundaries'}
 const visible=Object.fromEntries(Object.keys(names).map(k=>[k,true]))
 const paper=$('#gmPrint')
 let printMap
 visible.archive=visible.narrow=visible.print=false
 visible.coverage=visible.unnamed=false
 visible.corridors=false
 visible.removed=false
 const removedCount=Object.keys(roadReview.removed).length.toLocaleString('en-US')
 $('#gmReviewCount').textContent=removedCount+' freeway segments and '+Object.keys(surface.later).length+' surface segments set aside.'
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
 function reviewChanges(n,feet){
  const previous=review47[n]
  if(!previous)return ''
  return '<details><summary>Route review · '+(feet/5280).toFixed(2)+' mi</summary>'+
   '<p>Prototype 47 · '+previous[0].toFixed(2)+' mi</p><p>'+esc(previous[1])+'</p></details>'
 }
 const features=items.filter(f=>!f.parent&&f.type!=='route')
 const benchmark=streetNetwork(phaseMap,index)
 const network=streetNetwork({...phaseMap,graph:plazaNetwork(phaseMap.graph,index)},index)
 const streetTests=streetcarTests(routes,index,phaseMap.graph,benchmark.test('drive'))
 const circuit=network.trace(phaseMap.edits.loop)
 const pilotIds=phaseMap.edits.loop.map(r=>r[0])
 let auditMode='drive'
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
 let dateKey='sun',operatingLines=fleetNetwork(allRoutes,dateKey)
 const formatTime=seconds=>serviceTime(seconds,dateKey)
 const timetable=r=>operatingLines[+r.line-1].service
 const dateTabs=()=>'<div class="gmDates" role="group" aria-label="Departure date">'+
  Object.entries(serviceDates).map(([key,d])=>'<button data-date="'+key+'" aria-pressed="'+(key===dateKey)+
   '" aria-label="'+d.label+'">'+d.label.slice(0,3)+'<br>'+d.label.split(' · ')[1]+'</button>').join('')+'</div>'
 function setDate(key){
  if(dateKey===key)return
  dateKey=key
  operatingLines=fleetNetwork(allRoutes,key)
  for(const b of menu.querySelectorAll?.('[data-fleet-date]')||[])b.setAttribute('aria-pressed',b.dataset.fleetDate===key)
 }
 function changeDate(key){
  if(key===dateKey)return
  const f=selected
  setDate(key)
  if(f?.type==='fleet')openFleet(f.line?.n||0,key!=='sun')
  else if(f?.type==='streetcar'&&f.parent)streetcarView(f.parent.line,undefined,!f.parent.tram,f.train)
  else if(f)describe(f)
  info.querySelector('[data-date="'+key+'"]')?.focus?.({preventScroll:true})
 }
 const fleetColor=l=>l.trial?'#8c452d':l.mode==='Streetcar'?'#125448':l.mode==='Bus'?'#285989':'#693e77'
 function inspection(line,full){
  const checks=line?[fleetGeometry.checks[line.n]]:Object.entries(fleetGeometry.checks).filter(([n])=>includesSign(+n,full)).map(([,c])=>c)
  const samples=checks.reduce((n,c)=>n+c.samples,0)
  const c=checks[0]
  const repairs=fleetGeometry.links.filter(link=>link.lines.some(n=>line?n===line.n:includesSign(n,full)))
  const fitted=repairs.filter(l=>l.method==='fit').length
  const tied=repairs.filter(l=>l.method==='tie').length
  const note=line?('Prototype 43 path · '+c.beforeHits+' footprint conflicts and '+(c.beforeOff/5280).toFixed(2)+' mi off mapped road or track.'):
   'The rail landing at Colorado includes an estimated flare.'
  return '<details><summary>Clearance · '+samples.toLocaleString('en-US')+' positions</summary>'+
   '<p>'+note+'</p><p>Gold marks provisional links, including '+fitted+' fitted to GIS and '+tied+' estimated joins. Revised paths clear mapped footprints and fit the modeled road or rail space at 1 ft intervals and bends. Rail cars stop 4 ft inside each end. Widths and turns include assumptions. No test of headroom, wiring or passing vehicles.</p></details>'
 }
 function gatewayNote(){
  return '<details><summary>Why 27, 31 and 35 changed</summary><p>Elm runs west, Commerce east and Main both ways beneath the tracks. Old approaches served local access. The fleet tests 27 via Griffin, 31 via Main and Hawkins, and 35 via Houston and Main under the railway.</p><p>D62 · Dealey Plaza nomination, section 7, p. 5. D35 · 1942 operator key. The turns in 1947 remain provisional.</p></details>'
 }
 function trialContext(n){
  if(dateKey==='sun')return evidenceCard(n)
  return '<p class="gmAuditNote">Trial only · '+(n===18?'Parkview is tested during busy periods using earlier feeder guidance.':n===32?'One express working is tested in limited periods. The actual operating days and hours are unknown.':'Separate service on this date remains unverified.')+
   '</p><details><summary>Sunday evidence for comparison</summary>'+evidenceCard(n)+'</details>'
 }
 function evidenceCard(n){
  const r=sundayReview[n]
  return '<article class="gmEvidence"><strong>'+esc(r.title)+'</strong><p>'+esc(r.detail)+'</p>'+
   '<p>'+esc(r.model)+'</p><details><summary>Sources and open question</summary><p>'+esc(r.next)+'</p>'+
   r.refs.map(id=>'<a target="_blank" rel="noopener noreferrer" href="'+sundaySources[id][1]+'">D'+id+' · '+esc(sundaySources[id][0])+' ↗</a>').join('')+'</details></article>'
 }
 function reviewSunday(){
  setDate('sun')
  clear()
  panel('<strong>Sunday · March 2, 1947</strong><h2>Five trial routes</h2>'+
   '<p>No dispatch record found for these five signs. The Sunday fleet starts with 30 estimated services. Add one trial at a time to check its effect.</p>'+
   button('data-scenario="0"','Run the 30-sign baseline →')+
   trialSigns.map(n=>{
    const r=sundayReview[n],l=operatingLines[n-1]
    return '<details class="gmCase"><summary>'+n+' · '+esc(r.name)+'<small>'+esc(r.title)+'</small></summary>'+
     evidenceCard(n)+button('data-scenario="'+n+'"','Test '+n+' · +'+l.service.starts.length+' departures →')+
     tramButton(allRoutes[n-1],'Inspect trial stops and times →')+'</details>'
   }).join('')+
   '<p>The 1949 notice describes changes effective September 12. Its reference to a Sunday newspaper supplies no service calendar. A missing entry cannot prove cancellation.</p>')
 }
 function openFleet(n=0,full=dateKey!=='sun',unit=0){
  const previous=selected?.type==='fleet'?selected:null
  clear()
  const line=operatingLines[n-1]
  const plan=serviceDates[dateKey],first=plan.bands[0][0]*60
  const day=previous?.date===dateKey&&previous.full===full?previous.day:fleetDay(operatingLines,full)
  const f=selected={type:'fleet',date:dateKey,day,full,line,unit,speed:previous?.speed||60,
   time:Math.max(first,Math.min(previous?.time??43200,day.end)),playing:false}
  progress=focus=compare=visible.coverage=false
  visible.route=visible.street=visible.network=visible.recovered=true
  update()
  const bus=unit&&day.fleet[unit-1]
  panel('<strong>'+plan.label+' · Estimate</strong><h2>Transit fleet</h2>'+dateTabs()+
   '<div class="gmDispatch"><select aria-label="Scenario" id="gmScenario">'+
   '<option value="limited"'+(!full?' selected':'')+'>30 · Omit trials</option>'+
   trialSigns.map(k=>'<option value="'+k+'"'+(k===full?' selected':'')+'>30 + '+k+' · '+esc(sundayReview[k].name)+'</option>').join('')+
   '<option value="all"'+(full===true?' selected':'')+'>All 35 · include trial signs</option></select>'+
   '<select aria-label="Inspect a route" id="gmLine"><option value="0">Citywide · all modes</option>'+
   operatingLines.map(l=>'<option value="'+l.n+'"'+(l===line?' selected':'')+'>'+l.n+' · '+esc(l.name)+(l.trial?' · trial':'')+'</option>').join('')+'</select>'+
   '<div class="gmDial"><output id="gmNow"></output><select aria-label="Playback speed" id="gmRate">'+
   [1,15,60,180].map(k=>'<option value="'+k+'"'+(k===f.speed?' selected':'')+'>'+k+'×</option>').join('')+'</select></div>'+
   '<input type="range" id="gmClock" min="'+first+'" max="'+day.end+'" step="1" value="'+f.time+'" aria-label="'+plan.label+' service clock">'+
   '<div class="gmStep">'+button('data-gm="playFleet"','Play')+button('data-gm="fitFleet"','Fit map')+'</div>'+
   '<div id="gmCounts"></div></div>'+
   '<small>Citywide · '+day.starts.length.toLocaleString('en-US')+' estimated departures · '+day.fleet.length+' vehicles</small>'+
   '<p>'+plan.note+'</p>'+
   (line?.trial?trialContext(n):'')+button('data-gm="evidence"','Review Sunday evidence →')+
   button('data-gm="plaza"','Inspect Triple Underpass →')+gatewayNote()+
   (bus?'<strong>Vehicle '+unit+' · '+bus.mode+'</strong><p id="gmDuty"></p><details><summary>Duty · '+bus.legs.length+' movements</summary>'+
    bus.legs.map(a=>'<div>'+formatTime(a.start)+' · '+a.line.n+' '+(a.back?'empty return':esc(a.line.name))+' → '+formatTime(a.end)+'</div>').join('')+'</details>':'')+
   (line?'<h3>'+line.n+' · '+esc(line.name)+'</h3><p>'+line.mode+' · '+line.source+'<br>'+esc(line.from)+' → '+esc(line.to)+'</p>'+
    '<p class="gmAuditNote">'+esc(line.note)+'</p>'+reviewChanges(line.n,line.trip.length)+'<p>'+line.fit+'% within 40 ft of the earlier street or rail inventory. '+line.overlap+'% follows the same corridor as '+line.similar+' within 40 ft.</p>'+
    '<p>'+(line.pair?'Turns into '+line.pair+' after recovery.':'Returns empty along the trial alignment.')+'</p>'+
    (!includesSign(n,full)?button('data-scenario="'+n+'"','Held · Run baseline + '+n+' →'):
    '<details><summary>'+line.service.starts.length+' estimated starts · '+Math.round(line.service.duration/60)+' min</summary>'+
    '<div class="gmTimes">'+line.service.starts.map(t=>'<span>'+formatTime(t)+'</span>').join('')+'</div></details>')+
    (includesSign(n,full)?tramButton(allRoutes[line.n-1],'View '+line.service.calls.length+' stops &amp; times →'):'')+
    (unit?button('data-fleet="'+line.n+'"','Show all vehicles on '+line.n):'')+button('data-fleet="0"','View all signs →'):
    '<p class="gmKeyFleet">Streetcar · <b>Bus</b> · <em>Trolley coach</em> · <i>Trial</i></p>'+
    '<p>Numbers identify destinations. Opposing trips can use the same tracks. Tap a vehicle or select a sign to inspect the evidence.</p>')+
   inspection(line,full)+
   '<p>Estimated movements only. Dashed paths mark trials and separate return paths. Hollow markers show empty returns, gold shows terminal recovery. A marker can represent an unverified service.</p>'+
   '<details><summary>Sources and limits</summary><p>D35 is the 1942 map. D22 and D53 cover Ervay–Seventh. D153 and D154 describe one trip. D80 is a 1949 change notice and D78 is from 1953. D560 is a retrospective guide. None gives a March 2 dispatch sheet.</p>'+
   '<p>Five-minute recovery, same-mode reuse at the same terminal. All 35 signs have modeled stops with 15 seconds for boarding. Empty returns skip stops. Returns and unsigned layovers are illustrative. The Sunday baseline omits 13, 18, 19, 30 and 32. Stop positions and times are estimates. Gold marks provisional links.</p></details>'+
   '<details><summary>All 35 destination numbers</summary>'+operatingLines.map(l=>button('data-fleet="'+l.n+'"',l.n+' · '+esc(l.name)+'<small class="gmSection">'+l.source+(l.pair?' · paired with '+l.pair:'')+'</small>')).join('')+'</details>')
  if(W<=700)info.style.maxHeight='36%'
  info.querySelector('#gmLine').onchange=e=>openFleet(+e.target.value,full)
  info.querySelector('#gmScenario').onchange=e=>{
   const v=e.target.value
   openFleet(+v||n,v==='all'||(+v||false))
  }
  info.querySelector('#gmRate').onchange=e=>f.speed=+e.target.value
  info.querySelector('#gmClock').oninput=e=>{f.time=+e.target.value;paintFleet(f)}
  move(fit(line?(unit&&line.pair?[line,operatingLines[line.pair-1]]:[line]):operatingLines.filter(l=>includesSign(l.n,full)),true),540)
 }
 function paintFleet(f){
  const layer=canvas.querySelector('#gmUnits')
  if(!layer)return
  let moving=0,dead=0,rest=0,waiting=0
  const marks=[]
  for(const b of f.day.fleet){
   const p=fleetAt(b,f.time)
   if(b.id===f.unit)info.querySelector('#gmDuty').textContent=p?p.state+(p.stop?' · '+p.stop:'')+' · '+p.line.n+' · '+p.line.name:'Off duty'
   if(!p||(f.unit?f.unit!==b.id:f.line&&p.line!==f.line))continue
   const parked=p.state==='Waiting'||p.state==='Recovering'
   if(parked)p.state==='Waiting'?waiting++:rest++
   else if(p.back)dead++
   else moving++
   const [x,y]=screen(p.xy)
   if(x<-32||x>W+32||y<-32||y>H+32)continue
   const color=fleetColor(p.line),big=scale>.019||f.line||f.unit
   const fill=parked?'#f0c36c':p.back?'#fffdf6':color
   marks.push('<g data-unit="'+b.id+'" transform="translate('+x+' '+y+')" style="cursor:pointer"><title>'+b.id+' · '+p.line.n+' '+esc(p.line.name)+' · '+p.state+(p.stop?' · '+esc(p.stop):'')+'</title>'+
    '<circle r="12" fill="transparent"/><g transform="rotate('+p.heading+') scale('+(big?1:.58)+')">'+
    '<path d="M-11 -7H6L14 0 6 7H-11Z" fill="'+fill+'" stroke="'+(parked||p.back?color:'#fffdf6')+'" stroke-width="1.7"/></g>'+
    (big?'<text text-anchor="middle" y="3.3" font-size="10" font-weight="bold" fill="'+(parked||p.back?color:'white')+'">'+p.line.n+'</text>':'')+'</g>')
  }
  layer.innerHTML=marks.join('')
  info.querySelector('#gmNow').textContent=formatTime(f.time)
  const slider=info.querySelector('#gmClock')
  slider.value=f.time
  slider.setAttribute?.('aria-valuetext',formatTime(f.time))
  info.querySelector('#gmCounts').textContent=moving+' in service · '+dead+' returning · '+rest+' recovering · '+waiting+' waiting'
  info.querySelector('[data-gm="playFleet"]').textContent=f.playing?'Pause':f.time>=f.day.end?'Replay':'Play'
 }
 function fleetTick(f,now){
  f.frame=0
  if(selected!==f||!f.playing)return
  if(root.hidden||canvas.closest?.('[hidden]')||!visible.route)f.playing=false
  if(now-f.last>=33||!f.playing){
   f.time=Math.min(f.day.end,f.time+Math.min(now-f.last,250)*f.speed/1000)
   f.last=now
   if(f.time>=f.day.end)f.playing=false
   paintFleet(f)
  }
  if(f.playing)f.frame=requestAnimationFrame(t=>fleetTick(f,t))
 }

 const selectedRuns=new Map()
 const runKey=r=>dateKey+'-'+r.line
 const selectedRun=(r,s)=>selectedRuns.get(runKey(r))??s.starts.findIndex(t=>t>=43200)
 function scheduleBoard(r,stop){
  if(!r?.sunday)return ''
  const s=timetable(r),plan=serviceDates[dateKey]
  const {starts,intervals,calls,duration}=s
  const delay=stop?calls[stop.ordinal-1]:0
  const series=starts.map(t=>formatTime(t+delay))
  const i=selectedRun(r,s)
  const direction=esc(r.trip.from[1])+' → '+esc(r.trip.to[1])
  return '<section class="gmSunday"><strong>'+plan.label+' · Estimate</strong>'+
   (sundayReview[r.line]?(dateKey!=='sun'?trialContext(+r.line):'<p class="gmAuditNote">Trial only · '+esc(sundayReview[r.line].title)+
    '</p><details><summary>Why is '+r.line+' held?</summary>'+evidenceCard(+r.line)+
    button('data-scenario="'+r.line+'"','Run baseline + '+r.line+' →')+'</details>'):'')+
   '<p>Line '+r.line+' · '+direction+'</p>'+
   '<b>'+series[0]+' – '+series.at(-1)+'</b><br>'+
   (stop?'At this stop':'From the start')+' · '+starts.length+' departures'+
   '<details><summary>Full schedule · '+(s.pattern==='limited'?'limited hours':'as often as every '+Math.min(...intervals)+' min')+'</summary>'+
   '<p>Minutes between departures at the origin · '+({local:'local',trunk:'frequent trunk',branch:'lower-frequency branch',limited:'busy periods only'})[s.pattern]+'</p>'+
   plan.bands.map(([, ,label],k)=>'<div class="gmBand">'+label+'<b>'+(intervals[k]?intervals[k]+' min':'No trips')+'</b></div>').join('')+
   '<p>Dallas time · '+(stop?'Departures here':'Departures from '+esc(r.trip.from[1]))+'</p>'+
   '<div class="gmTimes">'+series.map(t=>'<span>'+t+'</span>').join('')+'</div>'+
   '<p>'+plan.note+' D77 constrains fleet size only. Frequency, starting offsets and hours are assumptions. Times assume '+s.mph+' mph between stops and 15 seconds per stop. Exact trips, overnight service and holiday changes are unknown.</p></details>'+
   (stop?'':'<label>Choose a departure<select data-sunday="'+r.n+'">'+starts.map((t,k)=>
    '<option value="'+k+'"'+(k===i?' selected':'')+'>'+series[k]+' → '+formatTime(t+duration)+'</option>').join('')+
    '</select></label><p>Arrival · '+esc(r.trip.to[1])+' · <b data-clock="'+calls.length+'">'+formatTime(starts[i]+duration)+'</b></p><small>Estimated times appear in the stop list. Playback runs separately.</small>')+'</section>'
 }
 function callTime(r,i){
  const s=timetable(r)
  if(!s)return ''
  const k=selectedRun(r,s)
  return '<b data-clock="'+i+'">'+formatTime(s.starts[k]+s.calls[i])+'</b> · '
 }
 root.addEventListener('change',e=>{
  const n=e.target.dataset?.sunday
  if(n==null)return
  const r=allRoutes.find(x=>String(x.n)===n)
  selectedRuns.set(runKey(r),Number(e.target.value))
  const s=timetable(r)
  for(const el of info.querySelectorAll('[data-clock]')){
   el.textContent=formatTime(s.starts[Number(e.target.value)]+(s.calls[Number(el.dataset.clock)]??s.duration))
   if(el.animate&&motionOK())el.animate([{opacity:.3},{opacity:1}],{duration:180})
  }
 })
 function stopList(r){
  return '<strong>Modeled stops · '+r.calls.length+'</strong>'+
   '<p>'+r.downtown.length+' Downtown · '+(r.calls.length-r.downtown.length)+' outside Downtown. Distances from '+esc(r.trip.from?.[0]||'the start')+'.</p>'+
   r.calls.map((s,i)=>button('data-go="'+s.n+'" class="gmCall"',esc(s.name)+'<small>'+callTime(r,i)+
    (s.at==null?'':(s.at/5280).toFixed(2)+' mi · ')+(s.parent.extension?(s.ref==='42'||s.ref==='43'?'Transfer area · estimate':'Estimated'):s.feeder?'1942 transfer reference · estimated':s.outer?'Estimated':'Downtown model')+'</small>')).join('')
 }
 const tramButton=(r,label,leg)=>button('data-tram="'+r.line+'"'+(leg==null?'':' data-leg="'+leg+'"'),label)
 const tramMenu=()=>button('data-gm="fleet"','Transit fleet · 35 signs →')+button('data-gm="streetcars"','All streetcar routes →')+button('data-gm="coaches"','Bus &amp; trolley coach routes →')
 function tramLinks(f){
  if(f.extension)return tramButton(f,'Run full line →')
  if(f.test){
   const t=f.test
   return (['27','31'].includes(String(f.line))?'<p class="gmAuditNote">Earlier stop study. The fleet revises this route near Dealey Plaza.</p>'+button('data-fleet="'+f.line+'"','Inspect revised alignment →'):'')+
    (['16','17','18'].includes(String(f.line))?'<p class="gmAuditNote">Earlier through-run. Ervay now continues to Colonial at Emery. The eastern branches are separate.</p>':'')+tramButton(f,f.trip.error?'Review interruption →':'Run full line →<small>'+(f.trip.length/5280).toFixed(2)+' mi · '+f.calls.length+' stops</small>')
  }
  if(f.type==='stop'&&(f.parent.test?.stops||f.parent.extension)){
   const n=f.parent.calls.indexOf(f)
   return tramButton(f.parent,'Trace '+(n===f.parent.calls.length-1?'arrival':'departure')+' on line '+f.parent.line+' →',Math.min(n,f.parent.calls.length-2))
  }
  if(!['street','rail'].includes(f.type))return ''
  const lines=routes.filter(r=>(r.trip.links||r.test.links)?.some(l=>l.id===f.id))
  return lines.length?'<strong>Modeled transit lines</strong>'+lines.map(r=>tramButton(r,esc(r.name)+' →')).join(''):''
 }
 function streetcarView(line,leg,coaches=false,priorTrain=null){
  const r=allRoutes.find(f=>String(f.line)===String(line)),t=r?.test
  if(r)coaches=!r.tram
  const services=allRoutes.filter(f=>f.tram!==coaches)
  fade()
  clear()
  visible.street=visible.route=visible.recovered=visible.network=visible.rail=true
  compare=visible.print=visible.coverage=focus=progress=false
  update()
  selected={type:'streetcar',parent:r}
  const good=(coaches?coachTests:streetTests).filter(t=>!index.get(t.id).trip.error)
  const mi=n=>(n/5280).toFixed(2)+' mi'
  const title='<strong>'+(r?r.mode:coaches?'Bus &amp; trolley coach':'Streetcar')+' tests · Citywide</strong>'
  const size=()=>{if(W<=700)info.style.maxHeight='30%'}
  if(!r){
   const stops=services.reduce((n,r)=>n+r.calls.length,0)
   const record=!coaches&&index.get('record-south-young')
   panel(title+'<h2>'+(coaches?'Buses &amp; trolley coaches':'Streetcar corridors')+'</h2>'+
    '<div class="gmReach"><span><b>'+services.length+'</b>destination signs</span><span><b>'+stops+'</b>stop visits</span></div>'+
    '<p>'+(coaches?'Follow 15 bus and two trolley coach estimates. Overhead wire remains unverified.':'Run a streetcar between neighborhoods.')+' Numbers identify destinations. Stops, terminals and schedules are estimates. Trial signs are optional.</p>'+
    (record?button('data-go="'+record.n+'"','Record south of Young →<small>Restored street · '+good.filter(t=>index.get(t.id).trip.links.some(l=>l.id===record.id)).length+' routes</small>'):'')+
    '<strong>Choose a line</strong>'+services.map(f=>tramButton(f,esc(f.name)+(trialSigns.includes(+f.line)?' · Trial':'')+(coaches?' · '+f.mode:'')+' →<small>'+(f.trip.error?'Review interruption':esc(f.trip.from[0])+' → '+esc(f.trip.to[0])+' · '+mi(f.trip.length))+'</small>')).join(''))
   size()
   return move(fit(services,true),560)
  }
  const route=button('data-go="'+r.n+'"','View route '+r.line+' &amp; all stops →')
  const heading=title+'<h2>'+esc(r.name)+'</h2>'
  const trip=r.trip
  if(trip.error){
   panel(heading+'<p class="gmAuditNote">'+esc(trip.error)+'</p>'+route+tramMenu())
   size();return move(fit([r],true),520)
  }
  const {turns,links,feet}=t||{},stops=r.calls
  const n=Number(leg)
  if(Number.isInteger(n)&&n>=0&&n<stops.length-1){
   const a=stops[n],b=stops[n+1],last=n===stops.length-2
   const path=[streetcarPose(trip,a.at).xy,...trip.track.filter(p=>p[2]>a.at&&p[2]<b.at),streetcarPose(trip,b.at).xy]
   selected.run=path
   const xs=path.map(p=>p[0]),ys=path.map(p=>p[1])
   panel('<strong>Line '+r.line+' · Leg '+(n+1)+' of '+(stops.length-1)+' · '+Math.round(b.at-a.at)+' ft</strong>'+
    '<div class="gmLeg">'+esc(a.name)+'<br>→ '+esc(b.name)+'</div>'+
    '<div class="gmStep">'+tramButton(r,n?'← Previous':'← Full line',n?n-1:null)+tramButton(r,last?'Full line →':'Next →',last?null:n+1)+'</div>'+
    '<p>'+esc((a.outer||b.outer)?'Estimated neighborhood stop placement.':'Downtown stop model.')+'</p>'+
    tramButton(r,'Full trace · '+esc(r.name)+' →')+button('data-go="'+stops[n+1].n+'"','Inspect arrival stop →')+tramMenu())
   size()
   return move(fit([{box:[Math.min(...xs)-50,Math.min(...ys)-50,Math.max(...xs)+50,Math.max(...ys)+50]}],true),510)
  }
  const sections=r.extension?[]:corridorSections(trip.links)
  const sequence=r.extension?[]:[links[0].street,...turns.map(k=>k.to)]
  selected.train={trip,station:priorTrain?.station||0,playing:false}
  panel(heading+dateTabs()+'<div class="gmJourney"><div>'+esc(trip.from[0])+' → '+esc(trip.to[0])+'</div>'+
   '<div class="gmTrack"><input aria-label="'+r.mode+' position" type="range" id="gmSeek" value="0" min="0" max="1000"><output id="gmReadout">0.00 / '+mi(trip.length)+'</output></div>'+
   '<div class="gmNext" id="gmNext"></div><div class="gmStep">'+button('data-gm="ride"','Run '+r.mode.toLowerCase())+button('data-gm="locateCar"',coaches?'Locate':'Find car')+button('data-gm="whole"','Fit line')+'</div></div>'+
   (!r.extension&&corridorNotes[r.line]?'<p class="gmAuditNote">'+esc(sections.map(s=>s.name).join(' → '))+'</p>':'')+
   ([17,18].includes(+r.line)?'<p>Record is the limit of this reconstruction. The onward car working in March is unknown.</p>':'')+
   (trip.returning?'<p>Dashed lines show the estimated empty return. No extra scheduled trip.</p>':'')+
   '<p>'+esc(trip.from[1])+' → '+esc(trip.to[1])+'.</p>'+
   (r.extension?'<p class="gmAuditNote">Estimated route · ':'<p class="gmAuditNote">Estimated route · D35, May 1942. ')+esc(trip.note)+' Playback is accelerated. Pauses are illustrative. Exact service remains open.</p>'+reviewChanges(r.line,trip.length)+scheduleBoard(r)+
   (r.extension?'<details><summary>How stops were placed</summary><p>Modeled near mapped crossings, usually 65 ft before the junction. The express trial uses wider spacing. No stops are assigned on the Trinity viaducts.</p>'+
     (terminalContext[r.line]?'<p>D35 · May 1942. '+esc(terminalContext[r.line])+' The exact connection and service days are unknown.</p>':'')+
     '<p>No confirmed stop list or weekend running sheet.</p></details>':
   '<details><summary>Inspect full corridor · '+sections.length+' streets</summary>'+sections.map(s=>
     '<details><summary>'+esc(s.name)+' · '+Math.round(s.feet)+' ft</summary>'+s.links.map(l=>button('data-go="'+index.get(l.id).n+'"',esc(l.street)+' · '+Math.round(l.end-l.start)+' ft<small>'+esc(l.rail?'Exclusive railway':l.id)+'</small>')).join('')+'</details>').join('')+'</details>')+
   '<details><summary>All '+stops.length+' stops in travel order</summary>'+stopList(r)+'</details>'+
   '<div class="gmStep">'+tramButton(r,'Step through '+(stops.length-1)+' legs →',0)+'</div>'+
   (r.extension?'<p>Connected in travel order. Stops are estimated.</p>'+route+button('data-fleet="'+r.line+'"','Follow the transit fleet →')+tramMenu():
   '<p>Connected in travel order.</p><details><summary>Original Downtown stop survey</summary><p>Archived for comparison. The current run and its stops are listed above.</p><p>'+esc(sequence.join(' → '))+'</p><div class="gmAudit"><span><b>'+mi(feet)+'</b>street path</span><span><b>'+r.stops.length+'</b>stops</span><span><b>'+turns.length+'</b>'+(turns.length===1?'turn':'turns')+'</span></div>'+
   '<p>Original Downtown stops fall within 40 ft of their street centerline.</p>'+
   (t.stops.some(s=>s.outsideRoad)?'<p>'+t.stops.filter(s=>s.outsideRoad).length+' stop points lie beyond the provisional roadway edge. Review curb access separately.</p>':'')+
   '<p class="gmAuditNote">'+esc(t.note||(r.mode==='Trolley coach'?'Trolley wire and pole clearance remain untested.':'Downtown stop positions follow the existing model.'))+' This test measures street access only.</p></details>'+
   route+tramMenu()+
   '<details><summary>Inspect street segments</summary>'+links.map(l=>button('data-go="'+index.get(l.id).n+'"',esc(l.street)+' · '+Math.round(l.end-l.start)+' ft<small>'+esc(l.id)+'</small>')).join('')+'</details>'+
   '<details><summary>Choose a leg</summary>'+stops.slice(1).map((s,i)=>tramButton(r,esc(stops[i].name)+' → '+esc(s.name),i)).join('')+'</details>'))
  const train=selected.train
  info.querySelector('#gmSeek').oninput=e=>{
   if(selected?.train!==train)return
   train.hold=0
   train.station=trip.length*(Number(e.target.value)/1000)
   train.playing=false
   paintCar(train)
  }
  size()
  if(priorTrain)paintCar(train)
  else move(fit([r],true),560)
 }
 // Count only the mileage-ranked repairs in this comparison.
 function mileageReview(key,detail=false){
  const {repairs}=phaseMap.reach
  const ranked=repairs.slice().sort((a,b)=>b[auditMode]-a[auditMode])
  const job=key?ranked.find(j=>j.key===key):ranked[0]
  if(!job)return
  const rank=ranked.indexOf(job)
  const trip=benchmark.test(auditMode)
  const mi=feet=>(feet/5280).toFixed(2)
  const gains=auditMode==='walk'&&job.walking||job.gained
  const area=gains.ids.map(id=>index.get(id).paths[0]).concat(gains.clips.map(([,pts])=>pts))
  if(!selected)fade()
  clear()
  focus=progress=compare=visible.coverage=visible.print=false
  visible.street=visible.recovered=visible.network=true
  update()
  selected={type:'mileage',job,area,detail}
  const selectRepair=(j,text)=>button('data-repair="'+j.key+'"',text)
  const metric=mi(repairs.reduce((sum,r)=>sum+r[auditMode],0))
  const strip='<div class="gmReach"><span><b>+'+metric+' mi</b> gained</span><span><b>'+mi(trip.feet)+' mi</b> at baseline review</span></div>'
  panel('<strong>Street repairs · '+(rank+1)+' of '+ranked.length+'</strong><h2>'+esc(job.name)+'</h2>'+
   '<div class="gmGain"><b>+'+mi(job[auditMode])+' mi</b><span>newly reachable</span></div>'+
   '<div class="gmStep">'+selectRepair(ranked.at(rank-1),'← Previous')+
    button('data-gm="repairZoom" aria-pressed="'+detail+'"',detail?'Full area':'Zoom in')+
    selectRepair(ranked[(rank+1)%ranked.length],'Next →')+'</div>'+
   '<p class="gmSwatches"><span>Reconnected streets</span><span>Repair</span></p>'+
   '<p>'+esc(job.note)+'</p><small>Estimated · '+esc(job.source)+'</small>'+
   '<h3>From Pacific at Houston</h3>'+modeButtons()+strip+
   '<p>Each gain includes the repaired stretch and streets it opened. Linked repairs count together. Both tests assume two-way travel. Sidewalks and turning rules still need review.</p>'+
   '<h3>Ranked by miles gained</h3><div class="gmRank">'+
   ranked.map((j,i)=>button('data-repair="'+j.key+'" aria-current="'+(i===rank)+'"',
    '<span>'+esc(j.name)+'</span><b>+'+mi(j[auditMode])+'</b>')).join('')+'</div>'+
   button('data-gm="routesCheck"','View route tests →'))
  if(W<=700)info.style.maxHeight='34%'
  const paths=detail?job.runs:job.runs.concat(area)
  const pts=paths.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  const pad=detail?80:210
  move(fit([{box:[Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad]}],true),600)
 }
 function modeButtons(){
  return '<div class="streetModes">'+[['drive','Vehicle'],['walk','Walking']].map(([value,label])=>
   button('data-mode="'+value+'" aria-pressed="'+(value===auditMode)+'"',label)).join('')+'</div>'
 }
 function routeReview(site=0){
  if(!selected)fade()
  clear();focus=progress=compare=visible.coverage=visible.print=false
  visible.street=visible.recovered=visible.network=true
  update()
  const crossing=phaseMap.edits.crossings[site]
  const roads=crossing.ids.map(k=>index.get(k))
  const runs=roads.map(r=>r.paths[0])
  if(site===0){
   for(const key of ['young-wood','wood-jackson','jackson-commerce','commerce-main','main-elm','elm-pacific']){
    runs.push(index.get('dt-houston-'+key).paths[0])
   }
  }
  if(site===2)runs[0]=runs[0].slice(-5)
  selected={type:'checkRoute',site,runs,outside:crossing.outside}
  const counts=network.stats,trip=network.test(auditMode)
  const districtList=trip.districts.filter(d=>d.inside)
  const nearby=districtList.filter(d=>d.near).length
  const stats=[['In-city street groups',counts.groups],['Local connections added',phaseMap.joins.length],['Open ends to classify',phaseMap.audit.openEnds],['Within 80 ft',phaseMap.audit.nearEnds]]
  const links=phaseMap.edits.crossings.map((c,i)=>i===site?'':button('data-site="'+i+'"',esc(c.name)+' →')).join('')
  panel('<strong>Reference network · Street connections</strong><h2>'+esc(crossing.name)+'</h2>'+
    (site===0?'<p>Pacific at Houston to the Oak Cliff approach. The highlighted corridor connects across the Trinity.</p>'+
     modeButtons()+
     '<div class="gmAudit"><span><b>'+(trip.out/5280).toFixed(2)+' mi</b>outbound</span><span><b>'+(trip.back/5280).toFixed(2)+' mi</b>return</span><span><b>'+trip.share+'%</b>in reach</span></div>'+
     '<p class="gmAuditNote">Share of eligible street mileage reachable from Pacific. '+(auditMode==='drive'?'Excludes narrow paths and pedestrian links.':'Tests street continuity on foot. Sidewalks and safe crossings still need review.')+' Drive uses the plaza directions. Other links assume two-way access. Group counts use the earlier inventory.</p>':'')+
    tramMenu()+button('data-gm="mileage"','Street repairs · miles gained →')+
   '<p>'+esc(crossing.note)+'</p><h3>Review another corridor</h3>'+links+
    button('data-gm="streetNetwork"','North Houston loop →')+
    '<h3>Citywide review · Open</h3><dl class="phaseRows">'+stats.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v.toLocaleString('en-US')+'</dd></div>').join('')+'</dl>'+
    '<details><summary>District checks · '+nearby+' of '+districtList.length+'</summary><p>A check looks for a connected junction within a quarter mile of the district locator. It does not measure coverage of the district.</p>'+
     trip.districts.map(d=>button((d.inside?'data-cell':'data-locator')+'="'+d.cell+'"',esc(d.name)+'<small>'+(!d.inside?'Outside study area':d.near?'Connected junction nearby':'Check local access')+'</small>')).join('')+'</details>'+
    '<details><summary>Review local connections</summary>'+phaseMap.joins.map(j=>button('data-go="'+index.get(j.id).n+'"',esc(j.name)+'<small>'+esc(index.get(j.id).sub)+'</small>')).join('')+'</details>'+
    '<p>Grade holds keep some links separate. Open ends include real terminals, city edges and survey gaps. Street placement remains provisional.</p>'+
    button('data-gm="coverage"','Browse the city grid →'))
  if(W<=700)info.style.maxHeight='30%'
  const pts=runs.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  move(fit([{box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}],true),560)
 }
 function inspectNetwork(previous){
  if(!selected)fade()
  clear()
  focus=progress=compare=visible.coverage=visible.print=false
  visible.street=visible.recovered=true
  update()
  selected={type:'circuit',previous}
  const counts=network.stats
  panel('<strong>Street network · Reference</strong><h2>North Houston</h2>'+
   '<p>Follow Houston north from Pacific, turn onto McKinney and return by Record. The highlighted streets share junctions at all four corners.</p>'+
   '<div class="gmAudit"><span><b>'+circuit.length.toLocaleString('en-US')+' ft</b>loop</span><span><b>4</b>turns</span><span><b>32 ft</b>Houston</span></div>'+
   button('data-gm="compareHouston" aria-pressed="'+previous+'"',previous?'Hide earlier lines':'Compare earlier lines')+
   '<p class="gmAuditNote">'+(previous?'Dashed red shows the two former GIS estimates. ':'')+'One floating section and a repeated approach were removed. The continuation north of McKinney is held for review near Lamar Viaduct. Its crossing level is uncertain.</p>'+
   button('data-gm="routesCheck"','Across the Trinity · route tests →')+
   '<h3>Explore the loop</h3>'+pilotIds.map(k=>button('data-go="'+index.get(k).n+'"',esc(index.get(k).name)+' →')).join('')+
   '<h3>Across Dallas</h3><dl class="phaseRows">'+
   [['Street links',counts.edges],['Nodes',counts.nodes],['Separate groups',counts.groups],['Open ends',phaseMap.audit.openEnds],['Within 80 ft',phaseMap.audit.nearEnds]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v.toLocaleString('en-US')+'</dd></div>').join('')+'</dl>'+
   '<p>These are provisional connections. An open end can be a real destination. Walking access, traffic rules and crossing levels still need testing.</p>'+
   button('data-gm="coverage"','Browse the city grid →'))
  if(W<=700)info.style.maxHeight='30%'
  move(fit([{box:[-2890,-2520,-2250,-935]}],true),560)
 }
 function streetDetails(f){
  if(f.type!=='street'||f.context)return ''
  const neighbors=network.connections(f.id).filter(n=>phaseStreetPaths(n,references()).length)
  for(const {trip} of routes){
   for(const [i,l] of (trip.links||[]).entries())if(l.id===f.id){
    for(const other of [trip.links[i-1],trip.links[i+1]]){
     const n=index.get(other?.id)
     if(n&&n!==f&&!neighbors.includes(n))neighbors.push(n)
    }
   }
  }
  const onLoop=pilotIds.includes(f.id)
  return (onLoop?button('data-gm="streetNetwork"','Inspect the North Houston loop →'):'')+
    (neighbors.length?'<details><summary>Connecting sections · '+neighbors.length+'</summary><p>Estimated junctions. Access remains under review.</p>'+
      neighbors.map(r=>button('data-go="'+r.n+'"',esc(r.name)+'<small>'+esc(r.sub)+'</small>')).join('')+'</details>':
     '<p class="gmAuditNote">No in-city connection is mapped for this section.</p>')
 }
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
 let W,H,cx,cy,scale,selected=null,focus=false,progress=false,frame=0
 const clampMap=(v,a,b)=>Math.min(b,Math.max(a,v))
 const motionOK=()=>typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 let flight=null,ghost=null,compare=false
 const comparing=()=>compare&&!progress&&!focus
 function compareButton(){
  const b=control('compare')
  b.hidden=progress||focus
  b.setAttribute('aria-pressed',comparing())
  b.textContent=comparing()?(visible.removed?'All modern streets':'Phase 0 · unverified'):'Compare GIS'
  $('#gmStudy').hidden=progress||focus
  $('#phaseToggle').hidden=control('coverage').hidden=progress||focus
  $('#gmCoverageCheck').checked=visible.coverage
  for(const k of ['study','corridors','removed','print','narrow']){
   const input=$('#gmStudy').querySelector('[data-show="'+k+'"]')
   if(input)input.checked=k==='study'?compare:visible[k]
  }
 }
 function cityView(){
  clear()
  visible.limits=true
  move(fit([reference]),620)
 }
 function home(){return [-410,-1120,W<620 ? .34:Math.min(.57,W/2730)]}
 function viewport(inspect){
  if(!inspect)return [W/2,H/2,W-96,H-180]
  const phone=W<=700
  const left=phone?14:370,right=phone?52:72
  const top=phone?110+(info.offsetHeight||H*.30):W<=840?112:82
  const bottom=phone?54:key.hidden?65:Math.max(100,(key.offsetHeight||0)+74)
  return [(W+left-right)/2,(H+top-bottom)/2,W-left-right,Math.max(72,H-top-bottom)]
 }
 function target([x,y],s,[u,v]){
  return [x-(u-W/2)/s,y-(v-H/2)/s,s]
 }
 function fit(list,inspect=false){
  const lo=k=>Math.min(...list.map(f=>f.box[k])),hi=k=>Math.max(...list.map(f=>f.box[k]))
  const box=viewport(inspect),pad=inspect?Math.min(144,box[3]*.55):0
  const s=clampMap(Math.min((box[2]-pad)/(hi(2)-lo(0)||1),(box[3]-pad)/(hi(3)-lo(1)||1)),.001,2)
  return target([(lo(0)+hi(2))/2,(lo(1)+hi(3))/2],s,box)
 }
 function cancelMotion(){
  flight=null
  ghost?.remove();ghost=null
 }
 function move(to,duration=440,kind='travel'){
  cancelMotion()
  tip.hidden=true
  if(!duration||!motionOK()){[cx,cy,scale]=to}
  else flight={from:[cx,cy,scale],to,start:performance.now(),duration,kind}
  queue()
 }
 function zoom(k,x=W/2,y=H/2,duration=230){
  const [u,v,s]=flight?.kind==='zoom'?flight.to:[cx,cy,scale]
  const next=clampMap(s*k,.001,5)
  move([u+(x-W/2)*(1/s-1/next),v+(y-H/2)*(1/s-1/next),next],duration,'zoom')
 }
 function animate(now){
  frame=0
  if(flight){
   const {from,to,start,duration,kind}=flight
   const t=clampMap((now-start)/duration,0,1)
   const ease=kind==='zoom'?1-(1-t)**3:t*t*(3-2*t)
   scale=from[2]*(to[2]/from[2])**ease
   // Interpolate reciprocal scale for pointer-anchored zoom. A point under
   // the pointer remains there throughout the motion, including repeated ticks.
   const p=from[2]===to[2]?ease:(1/from[2]-1/scale)/(1/from[2]-1/to[2])
   cx=from[0]+(to[0]-from[0])*p
   cy=from[1]+(to[1]-from[1])*p
   if(t>=1){[cx,cy,scale]=to;flight=null}
   else queue()
  }
  draw()
 }
 function queue(){if(!frame)frame=requestAnimationFrame(animate)}
 // The renderer replaces SVG elements, so fade the previous drawing as one
 // compositor layer. The new drawing owns hit testing from the first frame.
 function fade(){
  if(!motionOK()||!canvas.animate)return
  ghost?.remove()
  const copy=document.createElementNS('http://www.w3.org/2000/svg','svg')
  copy.setAttribute('class','gmGhost')
  copy.setAttribute('aria-hidden','true')
  copy.innerHTML=canvas.innerHTML.replaceAll('gmPath','gmOldPath')
  canvas.after(copy)
  ghost=copy
  copy.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in-out'}).onfinish=()=>{
   copy.remove()
   if(ghost===copy)ghost=null
  }
 }
 function resize(){
  if(root.hidden)return
  if(W!==canvas.clientWidth||H!==canvas.clientHeight)cancelMotion()
  W=canvas.clientWidth;H=canvas.clientHeight
  if(!scale){
   if(root.hasAttribute?.('data-review-city')){
    compare=false;visible.corridors=false;visible.route=false
    ;[cx,cy,scale]=fit([reference])
   }else [cx,cy,scale]=home()
   compareButton()
  }
  queue()
 }
 const screen=([x,y])=>[(x-cx)*scale+W/2,(y-cy)*scale+H/2]
 const near=([x,y],m=0)=>x>=-m&&x<=W+m&&y>=-m&&y<=H+m
 const point=p=>p.map(v=>v.toFixed(1)).join(',')
 const path=pts=>'M'+pts.map(point).join('L')
 const status=f=>mapStates[f.assessment.state][0]
 const references=()=>visible.archive||['checkRoute','circuit','mileage'].includes(selected?.type)
 const batches=new Map()
 for(const f of features.filter(f=>f.network))for(const archive of [false,true]){
  const {width,context}=f,key=[width,context,status(f),archive].join('/')
  if(!batches.has(key))batches.set(key,{width,context,archive,status:status(f),d:''})
  for(const p of phaseStreetPaths(f,archive))batches.get(key).d+=path(p)
 }
 const returnTrace=(trip,color)=>'<path data-return="true" d="'+path(trip.returning.track.map(screen))+'" stroke="'+color+'" stroke-width="2.4" stroke-dasharray="6 5" opacity=".72"/>'
 const tag=f=>' data-feature="'+f.n+'"'
 const active=f=>f===selected||f===selected?.parent
 const button=(data,label)=>'<button '+data+'>'+label+'</button>'
 const chip=f=>'<span class="gmStatus"><i style="background:'+status(f)+'"></i>'+mapStates[f.assessment.state][1]+'</span>'
 function draw(){
  if(root.hidden||!W)return
  const printing=visible.print&&!progress&&!focus
  paper.setAttribute('class',printing?'on':'')
  if(printing&&paper.getContext){
   if(!printMap){printMap=makeBasemap();printMap.ready(queue)}
   const k=Math.min(2,window.devicePixelRatio||1)
   if(paper.width!==Math.round(W*k)||paper.height!==Math.round(H*k)){
    paper.width=Math.round(W*k);paper.height=Math.round(H*k)
   }
   const ctx=paper.getContext('2d')
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,paper.width,paper.height)
   printMap.paint(ctx,{cx:cx*.3048,cy:cy*.3048,s:scale/.3048,k,w:W,h:H,opacity:1,auto:true})
  }
  reference.draw(cx,cy,scale,W,H,visible.limits,comparing(),focus,visible.shade,visible.unnamed,visible.corridors&&!progress&&!focus,visible.removed,visible.narrow)
  const estimates=$('#gmEstimates')
  if(visible.autoStreet&&!progress&&!focus){
   if(!estimates.dataset.loaded){
    const rows=cityScans.flatMap(g=>g.rows)
    estimates.querySelectorAll('path').forEach((p,i)=>p.setAttribute('d',censusPath(rows.filter(r=>r[1]===i+2))))
    estimates.dataset.loaded='yes'
   }
   estimates.setAttribute('transform','translate('+(W/2-cx*scale)+' '+(H/2-cy*scale)+') scale('+scale+')')
   estimates.setAttribute('opacity','1')
  }else estimates.setAttribute('opacity','0')
  const ids=grid.draw(cx,cy,scale,W,H) 
  const grounds=[],rails=[],leaders=[],boxes=[],labels=[],fills=[],cases=[],roads=[],water=[],dots=[],lines=[],endpoints=[],hits=[],candidates=[],highlight=[]
  function reserve(x,y,w,h){
   const box=[x-w/2,y-h/2,x+w/2,y+h/2]
   if(box[0]<2||box[2]>W-2||box[1]<2||box[3]>H-2||boxes.some(b=>b[2]>box[0]&&b[0]<box[2]&&b[3]>box[1]&&b[1]<box[3]))return false
   boxes.push(box);return true
  }
  // Batch narrow corridors at city scale. At street scale use individually
  // selectable SVG paths with names, shoulders and per-feature review states.
  const overview=scale<.044
  if(overview&&visible.street&&visible.network&&!focus){
   const transform='translate('+(W/2-cx*scale)+' '+(H/2-cy*scale)+') scale('+scale+')'
   for(const batch of batches.values()){
    if(batch.archive!==references()||!batch.d)continue
    const w=Math.max(.95,batch.width*scale),ink=progress?batch.status:'#fffdf6'
    const p='<path vector-effect="non-scaling-stroke" transform="'+transform+'" opacity="'+(batch.context ? .58:1)+'" d="'+batch.d+'"'
    cases.push(p+' stroke-width="'+(w+(scale<.011 ? .72:1.05))+'"/>')
    roads.push(p+' stroke="'+ink+'" stroke-width="'+w+'"/>')
   }
  }
  for(const f of features){
   if(f.id==='R11-051')continue
   if(f.network&&(!visible.network||overview&&!active(f)))continue
   if(f.part&&!visible.parts||f.recovered&&!visible.recovered||!visible[f.type]||f.type==='building'&&scale<.056||focus&&f.regional)continue
   const [x,y,x2,y2]=f.box
   if(x>cx+W/2/scale||x2<cx-W/2/scale||y>cy+H/2/scale||y2<cy-H/2/scale)continue
   if(f.county&&!active(f)&&Math.max(x2-x,y2-y)*scale<2)continue
   const paths=scale<.018&&f.overview&&!active(f)?[f.overview]:phaseStreetPaths(f,references())
   if(!paths.length)continue
   const shapes=paths.map(r=>r.map(screen)),building=f.type==='building',wet=f.type==='water'
   if(f.shape){
    const pts=shapes[0],p=f.county&&f.shape==='line'?pts[Math.floor(pts.length/2)]:screen(f.center),d=shapes.map(path).join(''),polygon=f.shape==='polygon',rail=f.type==='rail',wet=f.type==='water'
    const color=progress&&!f.county?status(f):rail?(f.id.startsWith('geo-tram-')?'#8b684b':'#625549'):wet?'#6399a7':f.type==='crossing'?'#724d38':'#659068'
    if(f.shape==='point'){
     if(scale<.021&&!active(f))continue
     rails.push('<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(active(f)?7:4)+'" fill="'+color+'" stroke="#fffdf5" stroke-width="1.5"'+tag(f)+'/>' )
    }else if(polygon){
     grounds.push('<path d="'+d+'Z" fill-rule="evenodd" fill="'+color+'" fill-opacity="'+(wet ? .76:.40)+'" stroke="'+color+'" stroke-width="'+(f.county ? .6:1.4)+'"'+tag(f)+'/>')
    }else{
     const weight=rail?(overview?1.8:2.5):f.channel?Math.max(3,Math.min(90,f.channel*scale)):Math.max(.8,Math.min(3,scale*32))
     const stroke='<path d="'+d+'" stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+weight+'"'+tag(f)+'/>'
     ;(rail?rails:water).push(stroke)
     if(rail)rails.push('<path d="'+d+'" stroke="#f6efe1" stroke-width="1" stroke-dasharray="4 6" pointer-events="none"/>')
     if(!f.county||!overview||rail||f.channel)hits.push('<path d="'+d+'" stroke-width="9"'+tag(f)+'/>')
    }
    if(active(f))highlight.push('<path d="'+d+(polygon?'Z':'')+'" stroke="#102f29" stroke-width="3" stroke-dasharray="4 3"/>')
    if(visible.labels&&f.label&&(scale>.028||f.channel||f.county&&polygon&&(x2-x)*scale>90))candidates.push({f,p:[p[0],p[1]-(f.shape==='point'?15:0)],size:1000})
    continue
   }
   const d=shapes.map(pts=>path(pts)+(building?'Z':'')).join('')
   const line='<path d="'+d+'"'+(f.context?' opacity=".58"':'')
   const color=progress?status(f):wet?'#6097a1':building?(f.label?'#b5b3a0':'#c9c4b2'):'#fffdf6'
   if(building){
    fills.push(line+tag(f)+' fill-rule="evenodd" '+(f.shelter?'fill-opacity=".52" stroke-dasharray="3 2" ':'')+'fill="'+color+'" stroke="#f6f1e4" stroke-width=".85"/>')
    if(visible.labels&&!focus&&f.label&&scale>.28)candidates.push({f,p:screen(f.center),size:(x2-x)*(y2-y)})
   }else{
    const weight=wet?(f.kind==='river'?5:2):Math.max(.95,scale*f.width)
    const taper=phaseMap.edits.tapers[f.id]
    if(taper&&scale>.055){
     const from=index.get(taper.from)
     const pts=streetTaper(shapes[0],scale*from.width,weight,scale*taper.feet)
     if(pts){
      const outline='<path d="'+path(pts)+'Z"'
      cases.push(outline+' stroke-width="1.8"/>')
      roads.push(outline+tag(f)+' fill="'+color+'"/>')
     }
    }
    if(!wet)cases.push(line+' stroke-width="'+(weight+(scale>.1?1.8:.8))+'"/>')
    ;(wet?water:roads).push(line+tag(f)+' stroke="'+color+'" stroke-width="'+weight+'"'+(f.kind==='former'?' stroke-dasharray="5 5"':'')+'/>')
    if(weight<9)hits.push(line+tag(f)+' stroke-width="9"/>')
    if(visible.labels&&f.label&&(!focus||scale>.35)){
     const pts=shapes[0],first=pts[0],last=pts.at(-1)
     const len=Math.hypot(first[0]-last[0],first[1]-last[1])
     if(len>f.label.length*7+22)candidates.push({f,pts: first[0]>last[0]?pts.slice().reverse():pts,len,wet})
    }
   }
   if(active(f))highlight.push(line+' fill="none" stroke="#122f2c" stroke-width="3" stroke-dasharray="7 3"/>')
  }
  if(selected?.type==='mileage'&&visible.street&&visible.network){
   const {area,job}=selected
   const line=(p,ink,size)=>'<path d="'+path(p.map(screen))+'" stroke="'+ink+'" stroke-width="'+size+'"/>'
   for(const p of area)highlight.push(line(p,'#00675d',scale<.05?2.4:4))
   for(const p of job.runs){
    highlight.push(line(p,'#fff9e9',8),line(p,'#ab3f1c',4.5))
    const [x,y]=screen(p[Math.floor(p.length/2)])
    if(scale<.12)highlight.push('<circle cx="'+x+'" cy="'+y+'" r="5" fill="#ab3f1c" stroke="#fff9e9" stroke-width="2"/>')
   }
  }
  if(selected?.type==='checkRoute'&&visible.street){
   const mark=(p,dash)=>'<path d="'+path(p.map(screen))+'" stroke="'+(dash?'#90441d':'#00675d')+'" stroke-width="4" stroke-dasharray="'+(dash?'7 6':'none')+'"/>'
   for(const p of selected.runs)highlight.push(mark(p,false))
   if(selected.outside)highlight.push(mark(selected.outside,true))
  }
  if(selected?.type==='circuit'&&visible.street&&visible.recovered){
   const run=(p,color,weight,dash='')=>'<path d="'+path(p.map(screen))+'" stroke="'+color+'" stroke-width="'+weight+'" stroke-dasharray="'+dash+'"/>'
   for(const p of circuit.runs)highlight.push(run(p,'#fffdf6',7),run(p,'#00675d',4))
   for(const p of circuit.corners){
    const [x,y]=screen(p)
    highlight.push('<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="#fffdf6" stroke="#00675d" stroke-width="3"/>')
   }
   if(selected.previous)for(const p of Object.values(phaseMap.prior))highlight.push(run(p,'#fff6e4',6,'6 5'),run(p,'#ae3725',3.5,'6 5'))
  }
  if(selected?.type==='gis'&&comparing())highlight.push('<path d="'+selected.paths.map(r=>path(r.map(screen))).join('')+'" stroke="#0b5a80" stroke-width="5"/>')
  reference.placeNames(places,screen,reserve,visible.labels,scale)
  if(visible.route&&selected?.type==='fleet'){
   const f=selected
   if(visible.street&&visible.recovered)for(const link of fleetGeometry.links){
    if(f.line?!link.lines.includes(f.line.n):!link.lines.some(n=>includesSign(n,f.full)))continue
    const d=path(link.points.map(screen))
    highlight.push('<path data-fit="'+link.id+'" d="'+d+'" stroke="#d79427" opacity=".8" stroke-width="'+(f.line?8:4)+'"/>')
   }
   for(const l of operatingLines){
    if(f.line?(f.line!==l&&!(f.unit&&l.n===f.line.pair)):!includesSign(l.n,f.full))continue
    if(l.trip.returning)highlight.push(returnTrace(l.trip,fleetColor(l)))
    const d=path(l.trip.track.map(screen))
    highlight.push('<path d="'+d+'" stroke="'+fleetColor(l)+'" opacity="'+(f.line ? .88:.48)+'" stroke-width="'+(f.line?4:2)+'" '+(l.trial?'stroke-dasharray="7 4"':'')+'/>')
   }
  }else if(visible.route){
   const gap=clampMap(scale*27,1.7,5.5),width=gap*.73,ends=[],boarding=new Map()
   for(const f of allRoutes){
    const base=progress?status(f):focus?f.color:'#886143'
    const color=active(f)&&!progress&&!focus?'#a0341f':base
    // Fit the tested streets before applying visual lane offsets.
    if(active(f)&&f.trip?.returning)lines.push(returnTrace(f.trip,color))
    const tested=f.trip?.segments||f.test?.segments
    const paths=tested?tested.map(s=>s.points):f.paths
    const parts=tested?tested.map(s=>f.trip?.segments?s.part:f.parts[s.part]):f.parts
    const runs=paths.map(([a,b],i)=>{
     const offset=parts[i].lane*gap
     const shift=p=>{
      const [x,y]=screen(p),normal=parts[i].normal
      if(normal)return [x+normal[0]*offset,y+normal[1]*offset]
      return parts[i].h?[x+.24254*offset,y+.97014*offset]:[x+.97014*offset,y-.24254*offset]}
     return [shift(a),shift(b)]
    })
    for(let i=1;i<runs.length;i++){
     const prev=runs[i-1],next=runs[i]
     if(parts[i-1].normal||parts[i].normal){
      prev[1]=next[0]=tramMix(prev[1],next[0],.5)
     }else if(parts[i-1].h!==parts[i].h){
      const a=prev[1],b=next[0],dx=b[0]-a[0],dy=b[1]-a[1],u=parts[i].h?[.24254,.97014]:[.97014,-.24254]
      const t=dx*u[0]+dy*u[1]
      prev[1]=next[0]=[a[0]+u[0]*t,a[1]+u[1]*t]
     }
    }
    const d=path(runs.flat()),line='<path '+(trialSigns.includes(+f.line)?'stroke-dasharray="7 4" ':'')+'d="'+d+'"'
    const dim=selected&&(selected.type==='route'||selected.parent)&&!active(f)
    if(progress)lines.push(line+' stroke="#fffaf0" stroke-width="'+(width+1.55)+'"/>')
    lines.push(line+tag(f)+' stroke="'+color+'" stroke-width="'+width+'" opacity="'+(dim ? .26:focus||progress||active(f)?1:.52)+'"/>')
    if(active(f))highlight.push(line+' stroke="'+color+'" stroke-width="'+(width+1.5)+'"/>')
    hits.push(line+tag(f)+' stroke-width="'+(focus?9:5)+'"/>')
    for(const i of [0,1]){
     const k=i?runs.length-1:0,p=runs[k][i],q=runs[k][1-i]
     if(!near(p))continue
     const h=parts[k].h,axis=h?0:1
     ends.push({f,color,p,h,terminal:f.trip?.from?(i?f.trip.to:f.trip.from):null,base:screen(paths[k][i]),sign:Math.sign(p[axis]-q[axis])||1,tolerance:scale*6})
    }
    if(scale>=(focus ? .24:.55))for(const stop of f.calls){
     if(!near(screen(stop.center)))continue
     // Place the boarding symbol on its own display lane. Keep the source point untouched.
     const [sx,sy]=screen(stop.center)
     let x=sx,y=sy,best=Infinity
     for(const [[ax,ay],[bx,by]] of runs){
      const dx=bx-ax,dy=by-ay
      const t=clampMap(((sx-ax)*dx+(sy-ay)*dy)/(dx*dx+dy*dy||1),0,1)
      const px=ax+t*dx,py=ay+t*dy,distance=Math.hypot(px-sx,py-sy)
      if(distance<best){x=px;y=py;best=distance}
     }
     if(!boarding.has(stop.platform))boarding.set(stop.platform,[])
     boarding.get(stop.platform).push({stop,color,x,y,dim})
    }
   }
   for(const [platform,points] of boarding){
    const hit=points.find(p=>selected===p.stop)||points.find(p=>!p.dim)
    if(!hit)continue
    const {stop,color}=hit
    const r=selected===stop?7:4.3
    const label=esc(stop.name+(stop.outer?' · Estimated':'')+' · '+points.map(p=>p.stop.parent.name).join(' / '))
    let shape
    if(points.length===1){
     const {x,y}=hit
     if(!near([x,y],r))continue
     boxes.push([x-r-2,y-r-2,x+r+2,y+r+2])
     shape='<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'
    }else{
     // A single round-ended bar across the outermost serving lanes.
     // Resolve a common station, preserving the direction of the street.
     const theta=Math.atan2(1,4)
     const angle=platform.angle??(platform.h?Math.PI/2-theta:-theta)
     const u=Math.cos(angle),v=Math.sin(angle)
     const offsets=points.map(p=>p.x*u+p.y*v)
     const lo=Math.min(...offsets),hi=Math.max(...offsets)
     const across=points.reduce((s,p)=>s+p.y*u-p.x*v,0)/points.length
     const x=(lo+hi)*u/2-across*v,y=(lo+hi)*v/2+across*u
     const dx=Math.abs(u)*(hi-lo)/2+r+2,dy=Math.abs(v)*(hi-lo)/2+r+2
     if(!near([x,y],Math.max(dx,dy)))continue
     boxes.push([x-dx,y-dy,x+dx,y+dy])
     const w=hi-lo+2*r
     shape='<rect transform="translate('+x+' '+y+') rotate('+angle*180/Math.PI+')" x="'+(-w/2)+'" y="'+(-r)+'" width="'+w+'" height="'+2*r+'" rx="'+r+'"'
    }
    const stroke=progress?status(stop):points.length>1&&focus&&!active(stop.parent)?'#183e38':color
    dots.push(shape+tag(stop)+' data-lines="'+points.map(p=>p.stop.parent.line).join(' ')+'" stroke="'+stroke+'" stroke-width="2.6" fill="#fffdf5"><title>'+label+'</title>'+(points.length>1?'</rect>':'</circle>'))
   }
   const obstacles=[]
   const origin=canvas.getBoundingClientRect()
   for(const el of $$('#game-map .gmTools > *,#gmBar,#gmKey,.gmZoom')){
    if(el.hidden)continue
    const b=el.getBoundingClientRect()
    obstacles.push([b.left-origin.left,b.top-origin.top,b.right-origin.left,b.bottom-origin.top])
   }
   for(const {f,color,p:[x,y],a,b,elbow,terminal} of gameCallouts(ends,W,H,boxes,obstacles)){
    leaders.push('<path'+tag(f)+' d="M'+x+','+y+'L'+point(elbow)+'L'+a+','+b+'" stroke="'+color+'" stroke-width="1.3"/>')
    endpoints.push('<g'+tag(f)+'><circle cx="'+a+'" cy="'+b+'" r="10.5" fill="'+color+'" stroke="#fff" stroke-width="1.5"/><text x="'+a+'" y="'+(b+3.7)+'" text-anchor="middle" font-size="11" fill="white" stroke="#1a332d" stroke-width="1.6">'+f.line+'</text><title>'+esc(terminal?terminal.join(' · '):'Model limit · '+f.name)+'</title></g>')
   }
  }
  if(comparing()&&visible.labels&&scale>.08)reference.labels(screen,candidates)
  if(visible.labels&&!visible.coverage&&!focus&&scale<.043){
   for(const f of locators){
    const [x,y]=screen(f.center)
    if(!reserve(x,y,f.name.length*7.6+10,24))continue
    labels.push('<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="13" font-weight="700" stroke="#f9f6e9" stroke-width="4" fill="#284841">'+esc(f.name)+'</text>')
   }
  }
  const labeled=new Map()
  for(const {f,p,pts,len,wet} of candidates.sort((a,b)=>(a.f.type==='gis')-(b.f.type==='gis')||(b.len||0)-(a.len||0)||(b.size||0)-(a.size||0))){
   const label=f.label,mid=p||pts[0].map((v,i)=>(v+pts.at(-1)[i])/2)
   const [x,y]=mid
   if(!near(mid)||labeled.get(label)?.some(q=>Math.hypot(q[0]-x,q[1]-y)<(p?460:220)))continue
   const w=label.length*(p?6.5:7.2)+14
   if(p){
    if(!reserve(x,y,w,24))continue
    labels.push('<text x="'+x+'" y="'+(y+4)+'" font-size="12" fill="#2c433b" stroke="#fff9e9" stroke-width="3" text-anchor="middle">'+esc(label)+'</text>')
   }else{
    const a=pts[0],b=pts.at(-1)
    if(!reserve(x,y,w*Math.abs(b[0]-a[0])/len+16,w*Math.abs(b[1]-a[1])/len+16))continue
    const id='gmPath'+f.n
    labels.push('<path id="'+id+'" d="'+path(pts)+'" fill="none"/><text dy="4" text-anchor="middle" font-size="13" fill="'+(f.type==='gis'?'#254a60':wet?'#164967':'#514735')+'" stroke="#fffdf6" stroke-width="3.5"><textPath href="#'+id+'" startOffset="50%">'+esc(label)+'</textPath></text>')
   }
   if(!labeled.has(label))labeled.set(label,[])
   labeled.get(label).push(mid)
  }
  const group=(arr,style='')=>'<g '+style+'>'+arr.join('')+'</g>'
  if(selected?.type==='streetcar'&&selected.run&&visible.route){
   const pts=selected.run.map(screen),d=path(pts)
   highlight.push('<path d="'+d+'" stroke="#fff9e9" stroke-width="9"/><path data-trace="streetcar" d="'+d+'" stroke="#00675d" stroke-width="5"/>')
   for(const [x,y] of [pts[0],pts.at(-1)])highlight.push('<circle cx="'+x+'" cy="'+y+'" r="5" fill="#fff9e9" stroke="#00675d" stroke-width="3"/>')
   if(!flight&&motionOK())highlight.push('<circle r="5" fill="#a23420" stroke="#fff9e9" stroke-width="2"><animateMotion dur="1.8s" fill="freeze" path="'+d+'"/></circle>')
  }
  canvas.innerHTML='<g stroke-linejoin="round" stroke-linecap="round" fill="none">'+
   group([...grounds,...water,group(cases,'stroke="'+(scale<.055?'#998f7d':'#c0b9a4')+'"'),...roads,...rails,...fills],'opacity="'+(focus ? .42:1)+'"')+
   group(lines)+group(highlight,'pointer-events="none"')+group(labels,'pointer-events="none"')+
   group(hits,'stroke="transparent"')+group(dots)+group(leaders)+group(endpoints)+ids+(selected?.type==='fleet'&&visible.route?'<g id="gmUnits"></g>':'')+(selected?.train&&visible.route?carIcon:'')+'</g>'
  if(selected?.type==='fleet'&&visible.route)paintFleet(selected)
  if(selected?.train&&visible.route)paintCar(selected.train)
  const target=(W<520?58:92)/scale
  const dist=[5,10,20,25,50,100,200,500,1000,2000,2640,5280,10560,26400,52800].filter(n=>n<=target).at(-1)||5
  $('#gmScale').innerHTML=(dist>=2640?dist/5280+' mi':dist+' ft')+'<b style="width:'+Math.round(dist*scale)+'px"></b>'
 }
 const control=k=>$('[data-gm="'+k+'"]')
 const close=button('data-gm="close" class="gmClose" aria-label="Close panel"','×')
 // Keep the moving vehicle separate from the expensive map redraw.
 const carIcon='<g id="gmVehicle" pointer-events="none"><rect x="-23" y="-5" width="46" height="10" rx="4.5" fill="#123a33" stroke="#fff9ea" stroke-width="2"/><rect x="-16" y="-3" width="32" height="6" rx="2" fill="#dcab53"/><path d="M-8-3v6M0-3v6M8-3v6" stroke="#123a33"/><circle cx="19" r="2" fill="#fff9ea"/></g>'
 function paintCar(car){
  const {trip,station}=car
  const pose=streetcarPose(trip,station),[x,y]=screen(pose.xy)
  const vehicle=canvas.querySelector('#gmVehicle')
  vehicle?.setAttribute('transform','translate('+x+' '+y+') rotate('+pose.heading+') scale('+Math.max(.62,scale)*(trip.mode==='Streetcar'?1:.76)+(trip.mode==='Streetcar'?'':' '+Math.max(.62,scale)*.85)+')')
  const seek=info.querySelector('#gmSeek')
  if(!seek)return
  const next=info.querySelector('#gmNext')
  const call=trip.calls.find(s=>s.at>=station-.001)
  const label=call?((Math.abs(station-call.at)<.01?'At ':'Next · ')+call.ordinal+' / '+trip.calls.length+' · '+call.name):
   (station>=trip.length?'Arrived · ':'Terminus · ')+trip.to[0]
  if(next&&next.textContent!==label)next.textContent=label
  seek.value=Math.round(1000*station/trip.length)
  info.querySelector('#gmReadout').textContent=(station/5280).toFixed(2)+' / '+(trip.length/5280).toFixed(2)+' mi'
  info.querySelector('[data-gm="ride"]').textContent=car.playing?'Pause':station>=trip.length?'Replay':station?'Resume':'Run '+trip.mode.toLowerCase()
 }
 function tickCar(car,now){
  car.frame=0
  if(!car.playing||car!==selected?.train||canvas.isConnected===false)return
  if(!visible.route||canvas.closest?.('[hidden]')){car.playing=false;paintCar(car);return}
  const elapsed=clampMap(now-car.last,0,100)
  car.last=now
  // 1,300 ft/s at overview, slower during close inspection.
  if(!flight)advanceTransit(car,elapsed,Math.min(1300,100/scale))
  if(car.station>=car.trip.length)car.playing=false
  paintCar(car)
  if(car.playing)car.frame=requestAnimationFrame(t=>tickCar(car,t))
 }
 function clear(){grid.reset();if(selected)fade();info.hidden=menu.hidden=tip.hidden=true;selected=null;input.value='';control('layers').setAttribute('aria-expanded',false);queue()}
 function panel(html){
  menu.hidden=true;control('layers').setAttribute('aria-expanded',false)
  if(!info.hidden&&info.animate&&motionOK())info.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})
  info.style.maxHeight="";info.innerHTML=close+html;info.hidden=false;info.scrollTop=0
 }
 function update(){
  control('about').innerHTML='Dallas <i>·</i> March 2, 1947 <span>'+(references()?'Street references':'Phase 0')+'</span>'
  for(const [k,v] of Object.entries({focus,explore:!progress,progress}))control(k).setAttribute('aria-pressed',v)
  control('focus').hidden=progress
  if((selected?.type==='gis'||input.value)&&!comparing()||((focus||progress)&&info.innerHTML?.includes('phaseRows')))clear()
  compareButton()
  if(!menu.hidden){
   const box=$('#gmChoices').querySelector('[data-show="route"]')
   if(box)box.checked=visible.route
  }
  key.hidden=!progress&&!focus
  key.innerHTML=progress?mapStates.map(([color,name])=>'<span><i style="background:'+color+'"></i>'+name+'</span>').join(''):
   focus?allRoutes.map(r=>button('data-go="'+r.n+'" style="background:'+r.color+'" title="'+esc(r.name)+'" aria-label="'+esc(r.name)+'"',r.line)).join(''):''
  if(selected&&!['checkRoute','circuit','mileage','streetcar','fleet'].includes(selected.type)){describe(selected);if(W<=700)info.style.maxHeight='30%'}
  queue()
 }
 function describe(f){
  if(f.district)return panel('<strong>Water district · probable extent</strong><h2>'+esc(f.name)+'</h2><p>This tract along Maple Avenue appears to have been outside Dallas in March 1947. The City indexed its December 1950 annexation under the district’s name.</p><p>The red outline shows the gap in the Dallas records. The water district was a service district, and its full boundary may have differed.</p><p><a href="https://openjurist.org/110/sw2d/187/dallas-cty-f-w-s-v-mercantile-s" target="_blank" rel="noopener">1937 boundary description ↗</a> · <a href="https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf" target="_blank" rel="noopener">City index, ordinance 4981 ↗</a></p>')
  if(f.type==='municipality')return panel('<strong>Nearby municipality</strong><h2>'+esc(f.name)+'</h2><p>Outside Dallas on March 2, 1947.</p><p>The label marks the approximate town center. The outline shows Dallas jurisdiction only.</p><p>U.S. Census · 1940 and 1950 population tables and 1950 Dallas Vicinity sheets.</p>')
  if(f.type==='gis'){
   if(f.change){
    const [title,why,url]=changes[f.change]
    return panel('<strong>Modern alignment set aside</strong><h2>'+esc(f.name)+'</h2><p>'+esc(f.sub)+' · Segment '+f.seg+'</p><p>'+esc(why)+'</p><p>This decision does not rule out earlier streets. Excluded from progress.</p><a target="_blank" rel="noopener" href="'+esc(url)+'">'+f.change+' · '+esc(title)+' ↗</a>')
   }
   const label={main:'Freeway lanes',ramp:'Freeway ramp or access road',frontage:'Freeway frontage road',connector:'Connecting ramp'}[f.excluded]
   const note=['Insufficient print coverage','Ambiguous print','Too short to compare','Weak print signal','Possible parallel street edges'][f.screenCode]
   const refs=surface.anchors[f.id.slice(4)]||[]
   const evidence=!note?'':'<p><b>1950 Census</b> · '+(f.plate?'Sheet '+snapshot.plates.find(p=>p.id===f.plate).sheet+' · ':'')+note+'. This is an automated comparison, not a street identification.</p>'+(refs.length?'<p>Nearby earlier linework</p>'+refs.filter(id=>index.has(id)).map(id=>button('data-go="'+index.get(id).n+'"',esc(index.get(id).name)+' · '+esc(id))).join(''):'')
   const reason=label?'<p>'+label+' removed from the Phase 0 comparison. Earlier streets may have followed this alignment.</p>':f.review?'<p>Possible connector. Its relationship to a freeway needs checking.</p>':''
   return panel('<strong>'+(label?'Removed road':'Modern GIS · unverified')+'</strong><h2>'+esc(f.name)+'</h2><p>'+esc(f.sub)+' · Segment '+esc(String(f.seg))+'</p><p>'+esc(f.kind)+' · '+esc(f.fcc)+'</p>' +reason+evidence+grid.links(f)+'<p>'+(f.context?'Outside Dallas. ':'')+'Current centerline only. Presence, alignment, name and width on March 2, 1947 remain unconfirmed. Excluded from progress.</p><a target="_blank" rel="noopener" href="https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/'+f.sourceLayer+'">City of Dallas · Roads ↗</a>')
  }
  const conflict=structureStudy.widths[f.id]
  const fitResult=surveyFit[f.id]
  const fitDetails=fitResult?'<strong>Sanborn clearance</strong><p>'+fitResult[0]+' nearby section'+(fitResult[0]===1?'':'s')+'. Closest footprint · '+esc(fitResult[2])+' on sheet '+esc(fitResult[3])+' · '+fitResult[1]+' ft from the centerline.</p><p>'+(fitResult[4]?fitResult[4]+' possible overlap'+(fitResult[4]===1?'':'s')+' with the provisional roadway. Check width and alignment.':'No overlap at the current display width.')+'</p>':f.recovered?'<p>No mapped footprint within 65 ft to check alignment.</p>':''
  const serving=f.parent?[f,...f.platform.members.filter(s=>s!==f)]:[]
  const subtitle=serving.length>1?'Shared stop · Routes '+serving.map(s=>s.parent.line).join(', '):f.sub
  const image=photos.find(p=>byBuilding.has(f.id)&&byBuilding.get(p.site)===byBuilding.get(f.id))
  panel('<strong>'+esc(f.recovered?'Restored street':f.type==='route'?'Transit route':f.type)+'</strong><h2>'+esc(f.name)+'</h2>'+
   (f.calls||serving.length?dateTabs():'')+'<p>'+esc(subtitle)+'</p>'+(f.county?'':chip(f))+'<p>'+esc(f.note)+'</p>'+streetDetails(f)+fitDetails+
   (f.id==='air-D104-cole-01'?'<p><a href="https://texashistory.unt.edu/ark:/67531/metapth1030287/" target="_blank" rel="noopener">View the July 1947 aerial ↗</a></p><p>The park corners place the building about 33 ft from the 1945 roof estimate. The map uses the July image for its shape and location.</p>':'')+
   (conflict?'<p class="gmAuditNote">'+esc(conflict.note)+' '+esc(conflict.next)+'</p><p>Sections · '+esc(conflict.sections.join(', '))+'</p>':'')+
   (f.recovered||fitResult?.[4]||f.part?button('data-gm="walk"','Street restoration →'):'')+
   (f.part?button('data-go="'+(items.find(o=>o.block===f.block&&!o.part&&o.type==='building')?.n??f.n)+'"','View a primary footprint on this block →'):f.block?button('data-record="'+esc(f.id)+'"','Building record →'):'')+
   (image?button('data-photo="'+image.id+'"','Photo reference →'):'')+
   serving.map(s=>button('data-go="'+s.parent.n+'"','View route '+s.parent.line+(serving.length>1?' · '+esc(s.parent.name.split(' · ')[1]):''))).join('')+
   (f.ordinal?'<strong>Stop '+f.ordinal+' of '+f.parent.calls.length+' · '+(f.at/5280).toFixed(2)+' mi</strong><div class="gmStep">'+
    [-1,1].map(d=>{const s=f.parent.calls[f.ordinal-1+d];return s?button('data-go="'+s.n+'"',d<0?'← Previous stop':'Next stop →'):''}).join('')+'</div>':'')+
   (f.type==='route'?button('data-fleet="'+f.line+'"','Compare fleet alignment →'):'')+
   tramLinks(f)+
   (f.calls?scheduleBoard(f)+stopList(f):serving.map(s=>scheduleBoard(s.parent,s)).join(''))+
   (f.checks.length?'<strong>Roadmap checks</strong>'+f.checks.map(c=>button('data-item="'+c.id+'"',esc(f.type==='street'?streetFields.find(s=>s[0]===c.key.split('/')[1])?.[1]||c.name:c.name)+'<small>'+esc([c.evidence,c.build,c.value].filter(Boolean).join(' · '))+'</small>')).join(''):''))
 }
 function pick(f,fly){
  if(f.locator){
   clear()
   const cell=coverage.cells.find(c=>c.id===f.locator)
   panel('<strong>District locator</strong><h2>'+esc(f.name)+'</h2><p>Reference point only. No district boundary is implied.</p>'+
    '<p>Half-mile cell '+cell.id+' · '+cell.streets.length+' street traces, '+(cell.sections+cell.parts+cell.air+cell.plans.length)+' footprint records.</p>'+
    button('data-cell="'+cell.id+'"','Inspect this cell →'))
   move(target(f.center,.085,viewport(true)),520)
   return
  }
  if(f.cell)return grid.open(f.cell)
  grid.reset()
  fade()
  if(f.type==='street'&&!phaseStreetPaths(f,false).length)visible.archive=true
  selected=f;visible[f.type==='municipality'?'labels':f.parent?'route':f.type]=true;input.value=''
  if(f.network){visible.network=true;focus=false}
  if(f.part)visible.parts=true
  if(f.recovered)visible.recovered=true
  describe(f)
  if(W<=700)info.style.maxHeight='30%'
  if(f.type==='municipality'){
   move(target(f.center,f.district ? .09 : .045,viewport(true)),520)
   return
  }
  if((f.network||f.recovered||f.pilot||f.shape&&f.shape!=='point')&&fly){move(fit([f],true),540);return}
  if(f.type==='gis'){
   const to=fit([f],true)
   move(target(f.center,clampMap(to[2],.02,.8),viewport(true)))
   return
  }
  if(f.type==='route'){
   if(fly)move(fit([f],true),560)
   else queue()
   return
  }
  const box=viewport(true)
  if(f.type==='stop'){
   // Go to the boarding point even on a direct SVG hit, without pulling
   // back from a user's closer inspection.
   move(target(f.center,Math.max(1.35,scale),box),490)
  }else if(fly){
   if(f.county)return move(fit([f],true),520)
   const level=f.id==='air-D104-bowl' ? .34:f.regional||f.type==='water' ? .06:f.type==='street' ? .72:1.2
   move(target(f.center,level,box))
  }else{
   const [x,y]=screen(f.center)
   if(W<=700||x<380)move(target(f.center,scale,box),300)
   else queue()
  }
 }
 function find(){
  if(selected?.type==='fleet'){selected=null;queue()}
  const q=searchText(input.value)
  if(!q){clear();return}
  const cellResults=!focus&&!progress&&/^[ew]\d/.test(q)?grid.find(q):''
  if(cellResults)return panel('<strong>Research cells</strong>'+cellResults)
  const results=items.filter(f=>!f.retired&&phaseStreetPaths(f,visible.archive).length&&f.terms.includes(q)&&(!f.platform||f.platform.members.find(s=>s.terms.includes(q))===f)).sort((a,b)=>rank(b)-rank(a))
  if(comparing()){
   const modern=reference.roads.filter(f=>reference.included(f)&&f.terms.includes(q))
   modern.sort((a,b)=>Math.hypot(cx-a.center[0],cy-a.center[1])-Math.hypot(cx-b.center[0],cy-b.center[1]))
   results.push(...modern)
  }
  function rank(f){return (f.line===q||searchText(f.id)===q?5:f.block?.toLowerCase()===q?4:searchText(f.name)===q?3:searchText(f.name).startsWith(q)?2:0)}
  const matches=signReview.map(([name],i)=>[name,i+1]).filter(([name,n])=>q===String(n)||q==='route '+n||q===searchText(name))
  panel(matches.map(([name,n])=>button('data-fleet="'+n+'"','Fleet · '+n+' · '+esc(name))).join('')+'<strong>'+results.length+' results</strong>'+results.slice(0,60).map(f=>button('data-go="'+f.n+'"',esc(f.name)+'<small>'+esc(f.sub+(f.type==='street'&&f.alias?' · '+f.alias:''))+'</small>')).join('')+
    (results.length>60?'<p>First 60 shown. Add an address or section ID to narrow the results.</p>':!results.length?'<p>Try Adolphus, Main or Route 16. Coverage is incomplete.</p>':''))
 }
 input.oninput=find
 input.onkeydown=e=>{if(e.key==='Enter')info.querySelector('[data-go],[data-cell]')?.click()}
 function photo(id){
  const p=photos.find(p=>p.id===id)
  display('<div class="caps">'+esc(p.subject)+' · '+p.id+'</div><h2 id="modalTitle">'+esc(p.title)+'</h2>'+
   (p.image?'<img class="gmFull" alt="'+esc(p.subject+' · '+p.title)+'" src="data:image/jpeg;base64,'+p.image+'">':'')+
   '<p><b>'+esc(p.date)+'</b><br>'+esc(p.credit)+'</p><p>'+esc(p.note)+'</p>'+
   '<p><a href="'+esc(p.url)+'" target="_blank" rel="noopener">Open source ↗</a>'+
   (p.image?' · <a href="https://creativecommons.org/licenses/'+p.license+'/3.0/" target="_blank" rel="noopener">CC '+p.license.toUpperCase()+' 3.0</a> · Unchanged preview':' · Source link only')+'</p>'+
   button('class="plain" data-photo-map="'+p.site+'"','Locate on Game map →'))
 }
 function gallery(){
  for(const embedded of [true,false])$(embedded?'#gmGallery':'#gmArchive').innerHTML=photos.filter(p=>!!p.image===embedded).map(p=>
   button('class="'+(embedded?'gmPhoto':'')+'" data-photo="'+p.id+'"',
    (embedded?'<img alt="" src="data:image/jpeg;base64,'+p.image+'">':'')+'<span><b>'+esc(p.title)+'</b><small>'+esc(' '+p.subject+' · '+p.date)+'</small></span>'+
    (!embedded?'<small>'+p.id+' ↗</small>':''))).join('')
 }
 $('#article').addEventListener('click',e=>{
  const id=e.target.closest('[data-photo-map]')?.dataset.photoMap
  if(id){modal.close();page('game-map');pick(index.get(id),true)}
 })
 $('#photos').onclick=e=>{const id=e.target.closest('[data-photo]')?.dataset.photo;if(id)photo(id)}
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {gm,go,record,photo:id,cell,modern}=b.dataset
  if(b.dataset.fleet&&menu.contains?.(b)){menu.hidden=true;control('layers').setAttribute('aria-expanded',false)}
  if(b.dataset.fleetDate){setDate(b.dataset.fleetDate);return openFleet()}
  if(b.dataset.date)return changeDate(b.dataset.date)
  if(gm==='evidence')return reviewSunday()
  if(b.dataset.scenario!=null)return openFleet(+b.dataset.scenario,+b.dataset.scenario||false)
  if(gm==='fleet'||b.dataset.fleet!=null)return openFleet(Number(b.dataset.fleet||0),selected?.full??(dateKey!=='sun'))
  if(selected?.type==='fleet'){
   const f=selected
   if(gm==='plaza'){
    fade()
    visible.street=visible.network=visible.recovered=true
    visible.route=true
    update()
    return move(fit([{box:[-4310,-980,-1930,410]}],true),540)
   }
   if(gm==='fitFleet')return move(fit(f.line?[f.line]:operatingLines.filter(l=>includesSign(l.n,f.full)),true),540)
   if(gm==='playFleet'){
    if(f.time>=f.day.end)f.time=serviceDates[dateKey].bands[0][0]*60
    f.last=performance.now()
    f.playing=!f.playing
    if(f.playing&&!f.frame)f.frame=requestAnimationFrame(t=>fleetTick(f,t))
    return paintFleet(f)
   }
   if(['focus','progress','explore'].includes(gm))clear()
  }
  if(cell){fade();progress=focus=compare=false;update();return grid.open(cell)}
  if(b.dataset.locator)return grid.locate(b.dataset.locator)
  if(b.dataset.window){
   fade();compare=visible.corridors=false;visible.print=true;grid.printWindow(b.dataset.window);compareButton();return
  }
  if(modern){
   grid.reset();compare=true;visible.coverage=visible.narrow=false;compareButton();reference.prepare()
   const f=reference.roads.find(r=>String(r.oid)===String(modern)&&!r.context)||reference.roads.find(r=>String(r.oid)===String(modern))
   if(f){visible.removed=!!f.excluded;compareButton();return pick(f,true)}
  }
  if(gm==='atlas'){menu.hidden=true;control('layers').setAttribute('aria-expanded',false);control('layers').focus();openStreetAtlas();return}
  if(gm==='pilot'){menu.hidden=true;control('layers').setAttribute('aria-expanded',false);control('layers').focus();openCensusPilot();return}
  if(b.dataset.mode&&['walk','drive'].includes(b.dataset.mode)){
   auditMode=b.dataset.mode
   if(selected?.type==='mileage')return mileageReview(selected.job.key,selected.detail)
   return routeReview()
  }
  if(selected?.train&&['ride','locateCar','whole'].includes(gm)){
   const train=selected.train
   if(gm==='whole')return move(fit([selected.parent],true),520)
   if(gm==='locateCar'){
    train.playing=false;paintCar(train)
    return move(target(streetcarPose(train.trip,train.station).xy,.66,viewport(true)),540)
   }
   if(!visible.route){visible.route=true;update();queue()}
   if(train.station>=train.trip.length){train.station=0;train.hold=0}
   train.playing=!train.playing
   train.last=performance.now()
   paintCar(train)
   if(train.playing&&!train.frame)train.frame=requestAnimationFrame(now=>tickCar(train,now))
   return
  }
  if(b.dataset.tram&&menu.contains?.(b)){menu.hidden=true;control('layers').setAttribute('aria-expanded',false)}
  if(gm==='streetcars'||gm==='coaches'||b.dataset.tram!=null)return streetcarView(b.dataset.tram,b.dataset.leg,gm==='coaches')
  if(gm==='mileage'||b.dataset.repair)return mileageReview(b.dataset.repair)
  if(gm==='repairZoom'&&selected?.type==='mileage')return mileageReview(selected.job.key,!selected.detail)
  if(gm==='routesCheck'||b.dataset.site!=null)return routeReview(Number(b.dataset.site||0))
  if(gm==='streetNetwork'||gm==='compareHouston')return inspectNetwork(gm==='compareHouston'&&!selected?.previous)
  if(gm==='coverage'){compare=visible.corridors=visible.print=visible.removed=false;compareButton();return grid.overview()}
  if(gm==='finishCoverage'){fade();visible.coverage=false;clear();compareButton();return}
  if(go!=null)return pick(String(go).startsWith('g')?reference.roads[go.slice(1)]:items[go],true)
  if(gm==='walk'){
   clear();fade();visible.recovered=visible.street=true
   return panel('<strong>Phase 0 · March 2, 1947</strong><h2>Before the freeways</h2>'+
    '<div class="gmAudit"><span><b>'+recovery.length+'</b>street traces</span><span><b>'+accessories.length+'</b>secondary outlines</span><span><b>'+Object.values(surveyFit).filter(r=>r[4]).length+'</b>width checks</span></div>'+
    '<p>Select a street to inspect its alignment. Open Layers to compare the 1950 Census map or the modern network.</p>'+
    '<p class="gmAuditNote">The traces are estimates for selected corridors. No historical width or access is implied.</p>'+
    button('data-gm="streetNetwork"','North Houston · inspect the loop →')+
    button('data-gm="coverage"','Browse the reconstruction grid →')+
    button('data-go="'+index.get('air-D104-cole-01').n+'"','Cole Park · July 1947 aerial →')+
    button('data-go="'+index.get('d08-17-148-06').n+'"','Hawkins · Sanborn plans →')+
    button('data-go="'+index.get('d08-24-197-05').n+'"','Deep Ellum · Sanborn plans →')+
    button('data-go="'+index.get('air-D104-bowl').n+'"','Cotton Bowl · 1945 aerial →')+
    button('data-go="'+index.get('geo-lake-cliff-park').n+'"','Lake Cliff Park · water & grounds →')+
    button('data-go="'+index.get('east-junius').n+'"','Review residential streets · East Dallas →')+
    button('data-go="'+index.get('B4-R01').n+'"','Inspect an outbuilding · B4 →')+
    '<details><summary>Review flagged street widths</summary>'+Object.entries(surveyFit).filter(([,r])=>r[4]).map(([id,r])=>button('data-go="'+index.get(id).n+'"',esc(index.get(id).name)+' · '+esc(r[2]))).join('')+
    '</details>'+ 
    ['east','north','south'].map((g,i)=>'<h3>'+['Pearl to Deep Ellum','Woodall Rodgers corridor','City Hall and Canton'][i]+'</h3>'+
     recovery.filter(r=>r.group===g).map(r=>button('data-go="'+index.get(r.id).n+'"',esc(r.name)+'<span class="gmSection">'+esc(r.detail.split('.')[0])+'</span>')).join('')).join(''))
  }
  if(gm==='city')return cityView()
  if(gm==='cellPrint'){fade();compare=visible.corridors=false;visible.print=true;visible.coverage=false;compareButton();clear();return}
  if(gm==='compare'){
   compare=!compare
   if(!compare)visible.removed=false
   if(selected?.type==='gis'||input.value)clear()
   compareButton();queue();return
  }
  if(record){page('neighborhoods');visitBlock(index.get(record).block,record);return}
  if(id)return photo(id)
  if(gm==='in'||gm==='out')return zoom(gm==='in'?1.5:1/1.5)
  if(gm==='county'){
   clear();fade();focus=compare=visible.archive=visible.shade=visible.coverage=visible.print=visible.corridors=false
   visible.rail=visible.water=visible.labels=true
   update();return move(fit([countyMap]),620)
  }
  if(gm==='layers'){
   const open=menu.hidden;clear()
   menu.hidden=!open;control('layers').setAttribute('aria-expanded',open)
   const archive=menu.querySelector('[data-show="archive"]')
   if(archive)archive.checked=visible.archive
   $('#gmChoices').innerHTML=Object.keys(names).map(k=>'<label><input type="checkbox" data-show="'+k+'" '+(visible[k]?'checked':'')+'>'+names[k]+'</label>').join('')
   return
  }
  if(gm==='focus'&&!progress){fade();focus=!focus;if(focus)visible.route=true;update()}
  if(gm==='progress'||gm==='explore'){fade();progress=gm==='progress';focus=false;update()}
  if(gm==='home'||gm==='outlook'){clear();move(gm==='home'?home():fit([...features,reference]),540)}
  if(gm==='close')clear()
  if(gm==='about')display('<div class="caps">Game map · Prototype 52</div><h2 id="modalTitle">What’s on the map</h2><p>Choose a number in Layers for stop times and playback. Use the departure date tabs to compare three local service days. Friday and Saturday include all 35 signs for testing. Sunday omits trials 13, 18, 19, 30 and 32 by default. Late trips stay with their departure day. Static map geography remains March 2. Open Five trial routes for evidence and individual tests. The 1942 operator map guides the corridors. Turnarounds and stops remain estimates.</p><p>Phase 0 shows streets used by at least one modeled sign, including adjoining stretches of those streets in the previous study area. Dallas County in Layers fits the estimated railway network and modern water context, hiding the red tint. D622–D625 supply present-day geometry. Rail gaps and river widths are estimated. These layers do not count toward completion. Open Layers → Phase 1 street references for the earlier citywide inventory. Street connection and mileage studies use that reference network.</p><p>Open Layers and choose Transit fleet for simultaneous movements. For individual lines choose Streetcar tests or Bus &amp; trolley coach tests. The 18 runs use estimated outer alignments from the May 1942 operator map and checked Downtown streets. The railway viaduct is reserved for streetcars. Terminal positions, operating pairs, clearances and March 1947 service remain provisional.</p><p>March 2, 1947 is the target date. Phase 0 now focuses on usable streets and walking connections. Building placement is tracked separately. Open Layers and choose Street network to compare North Houston. The Downtown survey supplies footprints and street corridors. Regional observations combine the 1934 map, 1945 aerials, the July 1947 Cole Park photograph and 1950 Census sheets. Gaps indicate missing evidence.</p><p>On estimated streets, contemporary GIS names help you find the corresponding corridor. Select a street to check its source and name status.</p><p>Street widths use modeled curb distances or provisional estimates in feet. Selected parks, rail corridors and crossings have individual evidence notes. The coverage grid in Layers reports survey work separately from build status. Blank land does not imply an empty block.</p><h3>Estimated streets</h3><p>The 1950 city and vicinity sheets guide estimates for March 1947. Modern GIS supplies a centerline and a search name. Street names and widths are provisional. Park Cities lines are lighter. Missing streets, passages and uncertain crossings are still under study. Zoom in to inspect each line or turn on the Census layer to compare the print.</p><h3>Dallas limits · provisional</h3><p>The red outline follows '+phaseZero.stats.counts.add+' additions and '+phaseZero.stats.counts.remove+' removals effective through March 2. Ordinance 3973 is included. Ordinance 4025 took effect March 31. The red shade marks land outside Dallas, including other towns and unincorporated areas. Nearby place names are approximate. No dividing line is assumed between Highland Park and University Park.</p><p>The two pockets by the Fort Worth Cut-Off remain outside Dallas. The drawing closes narrow joins along the road Dallas annexed in 1946. Exact strip ends and the southern edge near Junior Drive need plat verification.</p><p>Named exclusions include a probable portion of Fresh Water Supply District No. 7. Zoom in near Maple Avenue or search for the district to see its history.</p><p>Turn on <b>Unnamed boundaries</b> in Layers to see six tracts in orange. Annexation records support these exclusions, but their exact edges and names remain uncertain. Unsupported gaps and stray lines are omitted. Unshaded land alone does not establish jurisdiction. Street clipping and area totals use the unchanged source geometry.</p><p>The reconstruction measures '+phaseZero.stats.sqmi.toFixed(3)+' square miles. Winter’s January 1 table gives 93.110. The discrepancy remains unresolved. No land was added to match the table.</p><p><a href="https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/Annexations/FeatureServer" target="_blank" rel="noopener">City annexations ↗</a> · <a href="https://deepblue.lib.umich.edu/bitstream/handle/2027.42/156545/0001717.pdf#page=31" target="_blank" rel="noopener">Winter, Table 5 ↗</a></p><p>Place labels · U.S. Census <a href="https://www2.census.gov/library/publications/decennial/1940/population-volume-1/33973538v1ch09.pdf#page=51" target="_blank" rel="noopener">1940 Table 7-D ↗</a>, <a href="https://www2.census.gov/library/publications/decennial/1950/population-volume-1/vol-01-46.pdf#page=19" target="_blank" rel="noopener">1950 Dallas County ↗</a> and the Dallas Vicinity sheets.</p><h3>Street and footprint study</h3><p>Reconstructed approaches use the 1934 Public Works map and Census sheet 8. The <a target="_blank" rel="noopener" href="https://www.loc.gov/item/sanborn08492_013/">Sanborn volume ↗</a> includes corrections through May 1950. The existing Downtown survey covers 82 blocks. Accessory structures and open shelters are approximate components. No extra completion checks were added.</p><h3>Phase 0 · Street comparison</h3><p>Compare GIS shows unverified modern <a href="https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer" target="_blank" rel="noopener">Dallas street records ↗</a> in blue. The Park Cities appear lighter. We set aside '+removedCount+' freeway, ramp and frontage segments across both areas. We also set aside '+Object.keys(surface.later).length+' modern surface segments at reviewed sites, including City Hall and Victory Park. Turn on <b>Show removed roads</b> to see and search them as dashed lines.</p><p><b>Freeway corridors</b> shows the purple areas to check against period maps for streets that were cut or lost. They follow the removed lines with search margins of 24 to 85 feet. They do not establish historical widths, demolition limits or replacement streets.</p><p>Use the 1950 Census map to compare printed blocks and roads. Hide weak and unresolved matches to keep only candidates near earlier lines or paired print edges. Short runs, print gaps and conflicting marks require inspection. A possible match is not proof. Other connectors still need research. Tap a line at close zoom or search by street or GIS number. Modern comparisons stay out of progress totals and disappear in Progress and Transit-focus.</p><p>Numbers mark the ends of modeled transit segments. Zoom in for stops. Outside the original Downtown sections, locations are estimates at mapped approaches. The operator’s May 1942 transfer directions give historical context. Neither a symbol nor a simulated pause establishes March 1947 boarding rights. Transit-focus separates services by color.</p><p>Progress measures research and construction together. A finished search may include justified estimates. Only an explicit maintainer review can mark work approved.</p>'+mapStates.map(([c,n])=>'<p class="gmStatus"><i style="background:'+c+'"></i>'+n+'</p>').join(''))
 })
 menu.onchange=e=>{
  fade()
  const k=e.target.dataset.show
  if(k==='coverage'){
   visible.coverage=e.target.checked
   if(!visible.coverage)clear()
   compareButton();queue();return
  }
  if(k==='study')compare=e.target.checked
  else visible[k]=e.target.checked
  if((k==='removed'||k==='narrow')&&visible[k])compare=true
  if(!compare)visible.removed=false
  if(selected?.type==='gis'||input.value)clear()
  if((k==='network'||k==='recovered')&&visible[k])visible.street=true
  if(k==='parts'&&visible.parts)visible.building=true
  if(k==='street'||k==='building'||k==='parts'||k==='network'||k==='recovered'){
   for(const key of ['street','building']){
    const box=$('#gmChoices').querySelector('[data-show="'+key+'"]')
    if(box)box.checked=visible[key]
   }
  }
  if(k==='archive'){
   if(!visible.archive&&(selected?.type==='street'&&!phaseStreetPaths(selected,false).length||references()))clear()
   if(input.value)find()
  }
  if(k==='route'&&!visible.route)focus=false
  update()
 }
 const pointers=new Map()
 const local=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 function feature(e){
  const f=items[e.target.closest('[data-feature]')?.dataset.feature]
  if(visible.coverage&&!progress&&!focus&&!comparing()&&(!f||scale<.025)){
   const [x,y]=local(e),c=grid.at(cx+(x-W/2)/scale,cy+(y-H/2)/scale)
   if(c)return c
  }
  if(f||!comparing()||scale<.018)return f
  const [u,v]=local(e)
  return reference.nearest([cx+(u-W/2)/scale,cy+(v-H/2)/scale],(e.pointerType==='touch'?10:5)/scale)
 }
 let down=null
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  cancelMotion()
  tip.hidden=true
  const p=local(e)
  pointers.set(e.pointerId,p);down=pointers.size===1?{p,f:feature(e),unit:e.target.closest?.('[data-unit]')?.dataset.unit}:null
  canvas.setPointerCapture(e.pointerId)
 }
 function gesture(){
  const [[x,y],[a,b]=[x,y]]=pointers.values()
  return [(x+a)/2,(y+b)/2,Math.hypot(x-a,y-b)]
 }
 canvas.onpointermove=e=>{
  const p=local(e)
  if(!pointers.has(e.pointerId)){
   const f=feature(e);tip.hidden=!f||e.pointerType==='touch'
   if(!tip.hidden){tip.textContent=f.platform?.members.length>1?f.name+' · Routes '+f.platform.members.map(s=>s.parent.line).join(', '):f.type==='gis'?f.name+' · Modern GIS':f.name;tip.style.left=Math.max(5,Math.min(W-214,p[0]+13))+'px';tip.style.top=Math.max(3,p[1]-42)+'px'}
   return
  }
  const [x,y,d]=gesture()
  pointers.set(e.pointerId,p)
  const [a,b,t]=gesture()
  if(down&&Math.hypot(down.p[0]-p[0],down.p[1]-p[1])>4)down=null
  if(down)return
  cx-=(a-x)/scale;cy-=(b-y)/scale
  if(t&&d)zoom(t/d,a,b,0);else queue()
 }
 canvas.onpointerleave=()=>tip.hidden=true
 canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId))return
  if(down?.unit&&selected?.type==='fleet'){
   const b=selected.day.fleet[down.unit-1],p=fleetAt(b,selected.time)
   if(p)openFleet(p.line.n,selected.full,b.id)
  }else if(down){if(selected?.type!=='fleet'){if(down.f)pick(down.f,false);else clear()}}
  down=null
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);down=null}
 canvas.addEventListener('wheel',e=>{e.preventDefault();tip.hidden=true;zoom(Math.exp(-clampMap(e.deltaY*(e.deltaMode?16:1),-170,170)*.003),...local(e),170)},{passive:false})
 canvas.onkeydown=e=>{
  if(['+','=','-'].includes(e.key))zoom(e.key==='-' ? .75:1.333)
  else if(e.key.startsWith('Arrow')){
   const [x,y,s]=flight?.kind==='pan'?flight.to:[cx,cy,scale]
   move([x+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*96/s,
    y+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*96/s,s],190,'pan')
  }else return
  e.preventDefault()
 }
 root.onkeydown=e=>{if(e.key==='Escape'&&(!info.hidden||!menu.hidden)){e.preventDefault();clear();canvas.focus()}}
 const grid=coverageView({panel,button,screen,move,fit,reference,visible,index,control,canvas,info,canShow:()=>!progress&&!focus,close:clear})
 new ResizeObserver(resize).observe(canvas)
 return {show(name){if(name==='photos')gallery();else resize()}}
}
