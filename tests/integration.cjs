// Regression checks on the cumulative, packaged world. Run with
// node tests/standalone.cjs --integration after building.
module.exports=state=>{
 const report=state(`(()=>{
  const check=(ok,group,...data)=>{if(!ok)throw Error(group+' '+data.join(' '))}
  start(36000)
  const before=signs.size,cache=fleetMeshes()
  check(cache.size()===0,'lazy start')
  let variants=0
  for(const k of cache.keys()){
   const g=cache.get(k)
   check(g.p.length>0&&g.p.every(Number.isFinite)&&g.p.length===g.c.length&&g.uv.length*3===g.p.length*2,'fleet geometry',k)
   check(cache.get(k)===g&&signs.size===before,'sign preflight',k)
   cache.drop(k);variants++
  }
  check(cache.size()===0,'release')
  // Independent point projection against the shader equation. Every
  // visible corner must keep the batch, including rotated vehicles.
  let viewed=0,rejected=0
  for(let j=0;j<3600;j++){
   const yaw=j*.019,pitch=sin(j*.01),lens=.6+hash01(j+84)*2.5,ratio=j%2?390/844:16/9
   const p=[75*sin(j*.53),11,97*cos(j*.432),j*.111]
   const b={x:4,y:1,z:3,w:7,h:13,d:23}
   const visible=sightVolume([0,1.65,0,yaw],[pitch,lens,ratio,110])(b,p)
   if(!visible)rejected++
   for(const i of [-1,1])for(const k of [-1,1])for(const h of [-1,1]){
    const {x,z}=world({x:p[0],z:p[2],yaw:p[3]},b.x+i*b.w,b.z+k*b.d)
    const y=b.y+h*b.h+p[1]-1.65,d=x*sin(yaw)+z*cos(yaw),f=d*cos(pitch)+y*sin(pitch)
    if(Math.hypot(x,z)<=110&&Math.abs((x*cos(yaw)-z*sin(yaw))*lens/ratio)<=f&&Math.abs((y*cos(pitch)-d*sin(pitch))*lens)<=f){
     check(visible,'visible corner rejected',j);viewed++
    }
   }
  }
  check(viewed>500&&rejected>500,'frustum exercise')
  let created=0,drawn=0,freed=0
  const renderer=visibleRenderer({start(){},create(){
   created++;const draw=()=>{drawn++};draw.dispose=()=>freed++;return draw
  }})
  const box=new Batch();box.block(0,1,0,2,2,2,cream)
  renderer.start([0,1,0,0],[0,1,1,100],null,null)
  const drawBox=renderer.create(box)
  drawBox([0,0,-16,0]);drawBox([0,0,118,0])
  check(!created,'invisible upload')
  drawBox([0,0,10,0]);drawBox([0,0,11,.2]);drawBox([0,0,-16,0]);drawBox.dispose()
  check(created===1&&drawn===2&&freed===1,'reuse')
  let boardings=0,arrivals=0,samples=0,landings=0,links=0
  const [out,back]=wacoRoutes
  for(const r of [...cityLines,...electricLines,...scheduledRoutes])check(operatingLine(r.index)===r,'service ID',r.index)
  for(const r of wacoRoutes){
   check(r.crossings.map(q=>+q.exit).join('')===(r.back?'010':'101'),'Waco crossings')
   check(r.stops.length===12&&r.motion.legs.every(a=>Math.max(...a.speed)<=20.001),'Waco envelope')
   const tr=traffic;traffic=[]
   for(let s=0;s<=1300;s+=.5){
    const p=localAlong(r.points,r.back?r.points.at(-1).s-s:s)
    for(const x of [-1.4,0,1.4]){
     const q=fromMetres(world(p,x,0))
     if(!beyondSurvey(q))check(cameraSolidPoint(q),'Waco wall',r.back,s,x)
    }
   }
   traffic=tr
   for(let t=0;t<r.motion.duration;t+=.5){
    const s=electricStation(r.motion,t),p=localAlong(r.points,s)
    const hits=r.crossings.filter(c=>c.seconds<t).length
    check(cityLimit(atlasFeet(p)).inside===(r.back?hits%2===1:hits%2===0),'Waco parity',t)
    check(corridor.near(p).some(c=>c.electric.some(q=>q.back===r.back&&dist(q,p)<6.2)),'missing electric track',s)
    samples++
   }
   for(let day=0;day<4;day++){
    const {starts,offsets}=r.days[day]
    check(starts.length===16&&offsets.length===12&&denisonCalls(day,electricLines).length===64,'electric schedule')
    for(const start of starts){
     const at=start+(r.back?offsets.at(-1)+4:-25)
     activeDay=localDay(day,Math.floor(at/86400))
     meetElectric(r.back?'arrival':'platform',mod(at,86400),wacoRoutes)
     const v=services.find(v=>v.route===r.index&&v.open)
     const path=[r.id,['friday','saturday','sunday'][Math.min(localDay(activeDay,-Math.floor(at/86400)),2)],r.back?'return':'out',starts.indexOf(start)].join('/')
     check(v&&electricPaper(v)===path,'electric trip link',path,v&&electricPaper(v))
     check(v&&openPoint(player)&&cityLimit(atlasFeet(metres(player))).inside,'terminal',day,at)
     if(r.back){check(mode==='foot'&&!riding&&dist(player,stopSpot(r.platform))<5,'arrival side',day,at);arrivals++;continue}
     check(openCar()?.key===v.key,'Waco door',day,at)
     joinCar(v);crossing=null;interact()
     check(satDown&&Number.isFinite(camera().x),'Waco seat')
     stepDown();check(mode==='foot'&&openPoint(player),'step down');boardings++
    }
   }
  }
  for(let d=0;d<4;d++){
   activeDay=d;sec=43200
   meetElectric('outbound',null,wacoRoutes)
   const key=riding.key
   check(Math.abs(riding.exitIn-48)<.01&&riding.destination==='Waco','exit start')
   changeClock(6);refresh(true);electricNotice()
   check(!$('leavingDallas').hidden&&atlasScene().vehicles.some(q=>q.current&&q.line===out.id),'electric alert')
   changeClock(riding.exitIn-.02);refresh(true);check(!blink,'early blink')
   changeClock(.04);refresh(true);check(blink&&mode==='local','late blink')
   const now=blink.at,time=sec
   for(const t of [251,269,285,316,472,880])advanceBlink(now+t)
   check(!blink&&mode==='foot'&&!riding&&sec===time&&openPoint(player)&&dist(player,stopSpot(out.stops.find(s=>s.name==='Lisbon')))<5,'Waco landing')
   landings++
   changeClock(out.crossings[1].seconds-out.crossings[0].seconds+1);refresh(true)
   check(services.some(a=>a.key===key&&cityLimit(atlasFeet(poseM(a))).inside)&&!blink,'passenger-free reentry')
   changeClock(1000);refresh()
   check(distantElectric.some(q=>q.key===key),'Waco off-map continuation')
   meetElectric('inbound',null,wacoRoutes)
   check(riding.route===back.index&&cityLimit(atlasFeet(poseM(riding))).inside,'Waco inbound')
   changeClock(back.days[d].offsets.at(-1)-riding.age+1);refresh(true)
   check(riding.open&&riding.final&&!blink,'Waco arrival')
   stepDown();check(mode==='foot'&&openPoint(player),'inbound exit')
   for(const [t,dep] of southernTurns[d].out){
    for(const age of [-60,60]){
     electricTraffic(dep+age,d)
     check(distantElectric.filter(v=>v.key==='ter-'+out.index+'@'+t).length===1,'Waco turn')
    }
    links++
   }
  }
  // Verify the optimised proximity pass leaves timetable state intact.
  for(let d=0;d<4;d++)for(const at of [30,28800,63600,86390]){
   activeDay=d;sec=at
   visitNeighborhood('East Dallas',placeStart(neighborhoodStops[8]))
   refresh()
   const roster=JSON.stringify(atlasScene().vehicles)
   refresh(true)
   check(!traffic.length&&!travelers.length&&JSON.stringify(atlasScene().vehicles)===roster,'service consistency',d,at)
   visitNeighborhood('Downtown',placeStart(neighborhoodStops.at(-1)))
   refresh(true)
   const cars=JSON.stringify(traffic)
   refresh()
   check(cars===JSON.stringify(traffic),'downtown reconstruction',d,at)
  }
  const clearance=[]
  for(const group of [cityLines,denisonRoutes,wacoRoutes,COACHES.arms,RAIL.arms]){
   let samples=0
   for(const r of group){
    for(let s=r.points[0].s;s<r.points.at(-1).s;s+=6){
     const p=localAlong(r.points,s)
     if(urbanCore(p)||!cityLimit(atlasFeet(p)).inside)continue
     for(const x of [-1.6,0,1.6])check(!environment.solid(world(p,x,0)),'building clearance',r.line||group.indexOf(r),s,x)
     samples++
    }
   }
   check(samples>0,'missing corridor')
   clearance.push(samples)
  }
  return {clearance,variants,viewed,rejected,boardings,arrivals,samples,landings,links}
 })()`)
 console.log('Integration',JSON.stringify(report))
}
