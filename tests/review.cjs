// Packaged game, with the normal dispatch, stop, camera and collision code.
module.exports=state=>{
 const report=state(`(()=>{
  function check(x,...detail){if(!x)throw Error(detail.join(' '))}
  start(36000)
  let calls=0,rides=0,starts=0,projections=0,pedestrians=0
  for(const r of electricLines){
   const n=r.stops.length-1
   for(let d=0;d<4;d++){
    const plan=r.days[d]
    check(plan.offsets[n]===(r.south?255:185)*60,'terminal allowance',r.id,plan.offsets[n])
    for(const [i,q] of r.stops.entries()){
     if(!q.localCall)continue
     check(!obstructed({...world(localAlong(r.points,q.s),3.65,2.74),yaw:q.yaw},.88,8),'platform conflict',q.name)
     check(q.inside&&q.platform&&!environment.solid(q.platform)&&!environment.wet(q.platform)&&!environment.rail(q.platform,.55),'platform clearance',r.id,q.name)
     for(const [trip,t] of plan.starts.entries()){
      const when=t+plan.offsets[i]
      const find=at=>electricTraffic(mod(at,86400),localDay(d,Math.floor(at/86400))).find(v=>v.route===r.index&&v.trip===trip)
      const a=find(when-20.01),b=find(when-20),c=find(when-.01),e=find(when)
      check(!a.open&&b.open&&c.open&&!e.open&&b.stop===i&&c.stop===i&&!c.final,'dwell',r.id,i,d,t)
      check(Math.abs(b.s-q.s)<.01&&Math.abs(c.s-q.s)<.01&&dist(poseM(b),poseM(c))<.01&&a.key===e.key,'hold',q.name)
      calls++
     }
     activeDay=d;sec=5*3600;mode='foot'
     meetElectricStop(r,q)
     updateHud(camera())
     check($('prompt')['aria-label']===$('hint').textContent&&$('hint').textContent.startsWith('Board TE'),'boarding label',q.name)
     const v=openCar()
     check(v?.route===r.index&&v.stop===i&&openPoint(player)&&!blockedByTransport(player),'platform board',q.name,d,r.back)
     joinCar(v);crossing=null;interact()
     check(satDown&&Number.isFinite(camera().x),'seat',q.name)
     updateHud(camera())
     check($('prompt')['aria-label']==='Stand up','seated label',q.name)
     stepDown()
     check(!riding&&mode==='foot'&&openPoint(player)&&dist(player,stopSpot(q))<2.2,'step off',q.name)
     joinCar(openCar());crossing=null;changeClock(16);refresh(true)
     check(!riding.open&&riding.key===v.key&&riding.s>q.s,'departure',q.name)
     rides++
    }
    activeDay=d;sec=43200;meetElectric('outbound',null,r.south?wacoRoutes:denisonRoutes)
    check(riding.returnName===(r.south?'Lisbon':'Vickery'),'return notice',r.id)
    mode='foot';riding=null
   }
  }
  const reference=(p,limit)=>{
   let best=null
   for(const r of localRoutes)for(let j=0;j<r.stops.length-1;j++){
    const q=r.stops[j],d=Math.abs(p.x-q.sideX)+Math.abs(p.z-q.sideZ)
    if(q.inside!==false&&d<limit){limit=d;best=[r.index,j]}
   }
   return best
  }
  for(const r of cityLines)for(const q of r.stops)if(q.inside){
   const p=stopSpot(q)
   check(String(nearestConnection(p,16))===String(reference(p,16)),'nearest stop',r.line,q.name)
   starts++
  }
  for(const d of [0,1,2,3])for(const at of [0,29100,63420,86399]){
   activeDay=d;sec=at
   visitNeighborhood('Downtown',placeStart(neighborhoodStops.at(-1)))
   refresh()
   const close=()=>travelers.filter(q=>dist(q,player)<95).map(p=>[p.key,p.x,p.z,p.yaw])
   const crowd=close()
   pedestrians+=crowd.length
   refresh(true)
   check(JSON.stringify(close())===JSON.stringify(crowd),'pedestrian consistency',d,at)
  }
  for(const list of [cityLines,electricLines,COACHES.arms,RAIL.arms])for(const r of list)
   for(let s=r.points[0].s;s<r.points.at(-1).s;s+=93){
    const p=localAlong(r.points,s)
    if((p.x<station(0,-5)||p.x>=station(0,16))&&(p.z>=station(1,16)||p.z<station(1,-5))){
     check(dist(metres(fromMetres(p)),p)<.0001,'inverse survey',p.x,p.z)
     projections++
    }
   }
  // Compare the cached membership with the original 3 x 3 lookup.
  for(const [key,c] of corridor.cells){
   const expected=[]
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const q=corridor.cells.get(terrainKey(c.x+112*i,c.z+112*j))
    if(q)expected.push(q)
   }
   const row=corridor.near(c)
   check(key===terrainKey(c.x,c.z)&&row.length===expected.length&&row.every((q,i)=>q===expected[i]),'corridor cell',key)
  }
  return {calls,rides,starts,projections,pedestrians,cells:corridor.cells.size}
 })()`)
 console.log('Expansion 11',JSON.stringify(report))
}
