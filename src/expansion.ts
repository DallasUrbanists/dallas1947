// March 1947. Use even-odd parity just like the Atlas shade, including
// detached polygons and holes. Index edges by northing for walking substeps.
function municipalBoundary(rings){
 const bands=new Map(),band=y=>Math.floor(y/256)
 for(const r of rings)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
  const ax=r[j],ay=r[j+1],bx=r[i],by=r[i+1],dx=bx-ax,dy=by-ay
  if(!dx&&!dy)continue
  const edge={ax,ay,by,dx,dy}
  for(let k=band(Math.min(ay,by)-64);k<=band(Math.max(ay,by)+64);k++){
   if(!bands.has(k))bands.set(k,[])
   bands.get(k).push(edge)
  }
 }
 return ([x,y])=>{
  let inside=false,near=false
  for(const {ax,ay,by,dx,dy} of bands.get(band(y))||[]){
   if((ay>y)!==(by>y)&&x<ax+(y-ay)*dx/dy)inside=!inside
   const t=Math.min(1,Math.max(0,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
   if((x-ax-t*dx)**2+(y-ay-t*dy)**2<=64**2)near=true
  }
  return {inside,near}
 }
}
const cityLimit=municipalBoundary(DALLAS_RINGS)
function cityStep(p){
 const {inside,near}=cityLimit(atlasFeet(metres(p)))
 if(near&&performance.now()>noticeEnd)notify('Dallas city limits')
 if(inside&&relief.active){
  const next=relief.step(metres(player),metres(p),surfaceOf(player))
  if(!next)return false
  p.surface=next.id
 }
 return inside&&openPoint(p)
}

// Derive the live map position from the passenger or
// pedestrian, never from a third-person orbit or a cartographic offset.
function passengerFix(){
 if(aboard()||mode==='local'||mode==='coach')return projectedCamera(eyeCamera(),train)
 return {...metres(player),yaw:cameraSettings.mode==='third'?avatarYaw:player.yaw}
}
function atlasBearing(yaw){return mod((yaw-Math.atan2(.24254,.97014))*180/PI,360)}
let mapDestination=null
function updateDestination(){
 const el=$('waypoint')
 el.hidden=!mapDestination
 if(!mapDestination)return
 const [x,y]=atlasFeet(passengerFix()),[a,b]=mapDestination.center
 const bearing=mod(Math.round(Math.atan2(a-x,y-b)*4/PI),8)
 const distance=Math.hypot(a-x,b-y),dir=['N','NE','E','SE','S','SW','W','NW'][bearing]
 const plan=activeWalk()
 const range=distance<30?'Here':playerDistance(distance*.3048)+' '+dir
 const text=plan?'◆ '+plan.p.code+' · '+transitClock(plan.departure)+' · '+range+' · '+mapDestination.name:
  '◆ '+mapDestination.name+' · '+playerDistance(distance*.3048)+(distance<30?' · Here':' '+dir)
 if(el.textContent!==text)el.textContent=text
}
function atlasScene(live=false){
 if(mode==='intro'||mapOnly)return null
 const fix=passengerFix(),vehicles=[]
 function add(v,name,line='',current=false,reverse=false){
  const p=poseM(v)
  const route=v.kind&&v.route!=null?operatingLine(v.route):null
  vehicles.push({name,line,badge:route?.coach?route.line:undefined,current,inbound:!!route?.inbound,viaLakewood:!!route?.viaLakewood,center:atlasFeet(p),angle:atlasBearing(p.yaw+(reverse?PI:0))})
 }
 for(const v of services)if(!v.empty&&(!v.mainline||(riding?.route===v.route&&mode==='local'?riding.key===v.key:!v.rearCar)))add(v,v.line+' · '+v.destination,v.electricRail||v.coach?operatingLine(v.route).id:v.line,mode==='local'&&v.key===riding?.key)
 vehicles.push(...distantElectric,...distantCoaches)
 add(train,'620 · '+destination(train.dir),'',aboard(),train.dir<0)
 add(consist(sec)[1],'Union Terminal · Track 1','',mode==='coach',trainTime(sec).u>71)
 for(const v of regional)if(['train','interurban','coach'].includes(v.kind))add(v,v.line+' · '+v.dest)
 const look=mode==='foot'&&!viewing?atlasBearing(player.yaw):null
 if(live)return {look,destination:mapDestination,center:atlasFeet(fix),angle:atlasBearing(fix.yaw),vehicles,date:dayLabel[activeDay],clock:clock(sec),canVisit:mode==='foot'&&!blink&&!viewing}
 // The walking boundary now coincides with all seven Atlas rings.
 const levels=relief.all.filter(c=>c.thickness).map(c=>({
  id:c.id,label:c.label||c.id,
  ring:[c.lo,{x:c.hi.x,z:c.lo.z},c.hi,{x:c.lo.x,z:c.hi.z}].map(atlasFeet)
 }))
 const v=relief.valley
 if(v)levels.push({id:v.deck,label:v.label,ring:v.ring.map(atlasFeet)})
 const surface=surfaceOf(vehicleCameraInfo()?.car||player)
 return {look,center:atlasFeet(fix),surface,levels,angle:atlasBearing(fix.yaw),vehicles,citywide:true,destination:mapDestination,
  canVisit:mode==='foot'&&!blink&&!viewing,ways:environment.mapWays,
  date:dayLabel[activeDay],clock:clock(sec,false),
  stops:localRoutes.flatMap(r=>r.stops.slice(0,-1).flatMap((s,i)=>s.inside===false?[]:[{line:r.line,inbound:!!r.inbound,viaLakewood:r.viaLakewood,destination:r.destination,name:s.name,i,center:atlasFeet(metres(stopSpot(s)))}]))}
}

// Render-space AABBs can span several chunks. Retain stable draw order and
// keep recently visible cells in the update set until their meshes are evicted.
function districtChunks(bounds,size=256){
 const bins=new Map(),cell=n=>Math.floor(n/size)
 function visit(x0,z0,x1,z1,fn){
  for(let x=cell(x0);x<=cell(x1);x++)for(let z=cell(z0);z<=cell(z1);z++)fn(x+','+z)
 }
 bounds.forEach(({x0,z0,x1,z1},id)=>{
  if(![x0,z0,x1,z1].every(Number.isFinite))return
  visit(x0,z0,x1,z1,key=>{
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(id)
  })
 })
 let previous='',current=[]
 return ({x,z},range)=>{
  const key=[cell(x-range),cell(z-range),cell(x+range),cell(z+range)].join('/')
  if(key!==previous){
   previous=key
   const ids=new Set()
   visit(x-range,z-range,x+range,z+range,k=>{
    for(const id of bins.get(k)||[])ids.add(id)
   })
   current=[...ids].sort((a,b)=>a-b)
  }
  return current
 }
}
