// Run against the normal game bundle, never the synthetic Phase 03 crossing.
module.exports=state=>{
 const result=state(`(()=>{
  const check=(ok,...why)=>{if(!ok)throw Error(why.join(' '))}
  gameReady=true;start(43200)
  const [b]=relief.bridges,deck=b.upper
  const mesh=new Batch()
  drawBridge(mesh,relief,b)
  check(mesh.p.length>900&&mesh.p.every(Number.isFinite),'bridge mesh')
  const at=(p,id='ground')=>({...fromMetres(p),surface:id,yaw:PI/2,pitch:0})
  const near=(x,y)=>Math.abs(y-x)<.002
  let visits=0,steps=0,checks=0,trains=0,minRoof=Infinity,minSide=Infinity
  const models=fleetMeshes()
  const bus=localRoutes.find(r=>r.kind==='bus')
  const bodies=[sedan(0),models.get(bus.index*2),buildTram()]
  // Test the static routes separately from timed occupancy.
  traffic=[]
  function traverse(path,upper){
   for(const sign of [-1,1]){
    let last
    for(const q of sign===1?path:[...path].reverse()){
     if(!last)player=at(q)
     else{
      const dest=fromMetres(q)
      check(cityStep(dest),'blocked',q.x,q.z,surfaceOf(player))
      Object.assign(player,dest)
     }
     const eye=eyeCamera().y
     if(last)check(Math.abs(eye-last)<.085,'camera jump',eye,last,q.x,q.z)
     last=eye
     if(upper&&q.z>b.south+.2&&q.z<b.north-.2)check(surfaceOf(player)===deck,'lost deck')
     if(!upper)check(surfaceOf(player)==='ground','false turn')
     steps++
    }
    check(surfaceOf(player)==='ground','failed to rejoin')
   }
  }
  for(const s of b.streets){
   for(const side of [0,...(s.walk?[s.walkOffset]:[])]){
    const path=[]
    for(let i=1;i<s.points.length;i++){
     const [x,z]=s.points[i-1],[X,Z]=s.points[i],n=Math.ceil(Math.hypot(X-x,Z-z)/.22)
     for(let j=0;j<n;j++){
      const p={x:mix(x,X,j/n),z:mix(z,Z,j/n)+side}
      if(p.x>=b.profile[0][0]&&p.x<=b.profile.at(-1)[0])path.push(p)
     }
    }
    traverse(path,false)
   }
   if(s.walk){
    const walk={x:b.cx,z:s.z+s.walkOffset}
    check(!relief.support({x:b.cx,z:s.partition})&&relief.support(walk)&&!relief.support(walk,'ground',4),'pedestrian portal',s.name)
    check(s.walkGap>1.905&&s.walkGap<s.gap,'walk headroom',s.name)
   }
   for(const yaw of [-PI/2,PI/2])for(const body of bodies){
    const box=bodyEnvelope(body)
    for(let x=b.west-8;x<=b.east+8;x+=1){
     const p={x,z:s.z,yaw},clear=vehicleClearance(relief,p,'ground',body)
     check(clear.margin>b.lampDepth,'vertical clearance',s.name,x)
     minRoof=Math.min(minRoof,clear.margin-b.lampDepth)
     const side=Math.min(...b.supports.map(a=>Math.abs(a.z-p.z)-a.width/2),s.walk?Math.abs(s.partition-p.z)-b.walkPortal.divider/2:Infinity)-Math.max(-box.left,box.right)
     check(side>0,'lateral clearance',s.name)
     minSide=Math.min(minSide,side)
     checks++
    }
   }
   for(const sign of [-1,1]){
    const z=s.z+sign*(b.roadFt*.1524-.17)
    const gutter=x=>relief.ground({x,z})
    for(const side of [-1,1])for(let d=1;d<=35;d++)
     check(gutter(b.cx+d*side)>gutter(b.cx+(d-1)*side),'reverse drainage',s.name,side,d)
   }
   const p={x:b.cx,z:s.z}
   check(near(relief.ground(p),-7.3152)&&relief.choices(p).length===2,'crossing levels',s.name)
   check(!relief.support(p,'ground',6.1)&&relief.support(p,'ground',b.overhead),'equipment')
   for(const id of [deck,'ground']){
    player=walkingArrival(p,0,id);mode='foot'
    check(player&&dist(metres(player),p)<.01&&surfaceOf(player)===id,'visit',id)
    for(const view of ['third','first']){
     cameraSettings.mode=view;resetCameraRig()
     const eye=camera(.016)
     check(relief.free(projectedCamera(eye,train),eye.y-.1,.2),'camera',view,id)
    }
    savePosition()
    const saved=readPosition()
    player={...mainAkardStart}
    check(saved&&restorePosition(saved)&&surfaceOf(player)===id,'saved level',id)
    visits++
   }
  }
  // Route 35 uses two offset lanes through Main. Sample the service
  // paths directly, including long straight chords with no interior nodes.
  const lanes=new Set()
  for(const r of cityLines.filter(r=>r.line==='35')){
   const body=models.get(r.index*2),box=bodyEnvelope(body)
   for(let i=1;i<r.points.length;i++){
    const a=r.points[i-1],c=r.points[i]
    if(Math.min(a.x,c.x)>b.east||Math.max(a.x,c.x)<b.west)continue
    const yaw=Math.atan2(c.x-a.x,c.z-a.z)
    for(let x=b.west;x<=b.east;x++){
     const u=(x-a.x)/(c.x-a.x),z=mix(a.z,c.z,u)
     if(!(u>=0&&u<=1)||Math.abs(z-b.cz)>b.abutment)continue
     const p={x,z,yaw},vertical=vehicleClearance(relief,p,'ground',body).margin-b.lampDepth
     const spread=Math.abs(sin(yaw))*Math.max(-box.left,box.right)+Math.abs(cos(yaw))*Math.max(-box.back,box.front)
     const side=Math.min(...b.supports.map(s=>Math.abs(z-s.z)-s.width/2))-spread
     check(Math.abs(z-b.cz)<b.roadFt*.1524&&side>0&&vertical>0,'Route 35',x,z)
     lanes.add(Math.sign(c.x-a.x))
     minRoof=Math.min(minRoof,vertical)
     minSide=Math.min(minSide,side)
     checks++
    }
   }
  }
  check(lanes.has(-1)&&lanes.has(1),'Route 35 missing a direction')
  for(const s of b.supports){
   const q={x:b.cx,z:s.z}
   check(!relief.support(q)&&relief.support(q,deck),'solid wall')
  }
  for(const t of b.tracks){
   const line=[]
   for(let z=b.south-2;z<=b.north+2;z+=.2)line.push({x:t.x+(z-b.cz)*b.rail.slope,z})
   traverse(line,true)
   for(const arm of t.arms){
    const r=railRoutes.find(r=>r.legs.some(l=>l.arm===arm))
    const a=RAIL.arms[arm]
    const items=['coach'+r.name+'0',...(r.family==='motor'?[]:['engine'+r.name]),...(r.spec?['tender'+r.name]:[])]
    for(const key of items){
     const body=models.get(key),box=bodyEnvelope(body)
     const half=Math.max(-box.left,box.right)
     check(half<b.rail.spacing/Math.hypot(1,b.rail.slope)/2,'adjacent track',key,half)
     for(const p of a.points.filter(p=>p.z>b.south&&p.z<b.north&&Math.abs(p.x-b.cx)<55)){
      const v={...fromMetres(p),yaw:0,mainline:true}
      assignVehicleLevels([v])
      check(surfaceOf(v)===deck&&near(surfaceRise(v),0),'train off deck',key,arm,p.x,p.z)
      check(Math.min(p.x-b.west,b.east-p.x)>half,'edge',arm)
      if(Math.abs(p.z-b.cz)<25)check(near(p.x,t.x+b.rail.slope*(p.z-b.cz)),'track alignment',arm)
      trains++
     }
    }
   }
  }
  check(trains>600,'missing train paths')
  return {visits,steps,checks,trains,minRoof,minSide}
 })()`)
 console.log('BR-001 grade separation passed',result)
}
