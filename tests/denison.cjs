// Packaged module, simulated DOM and recording WebGL, no browser timings.
module.exports=state=>{
 const report=state(`(()=>{
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  start(36000)
  const [out,back]=denisonRoutes
  const square=(x,y,w)=>[x,y,x+w,y,x+w,y+w,x,y+w]
  const rings=[square(-3000,-900,2000),square(-2100,-400,4),square(-990,-900,500)]
  const line=[{x:-1000,z:0,s:0},{x:1000,z:0,s:2000}]
  const [a,b]=atlasFeet({x:0,z:0})
  rings[1]=square(a-1,b-1,2)
  const cuts=railCrossings(line,rings,municipalBoundary(rings))
  check(cuts.map(c=>+c.exit).join('')==='010101','hole and re-entry')
  let count=0,samples=0,boards=0,frames=0,removed=0
  const stream=streamCorridor({create:g=>{
   check(g.p.every(Number.isFinite),'invalid rail mesh')
   frames++
   const draw=()=>{}
   draw.dispose=()=>removed++
   return draw
  }})
  for(const r of denisonRoutes){
   check(r.crossings.length===1&&r.crossings[0].exit!==r.back,'municipal crossing')
   const c=r.crossings[0],m=r.motion
   check(Math.abs(electricStation(m,c.seconds)-c.s)<.001,'crossing time')
   check(m.legs.every(a=>Math.max(...a.speed)<=20.001),'line speed')
   const prior=traffic
   traffic=[]
   for(let s=0;s<855;s+=.5){
    const a=localAlong(r.points,r.back?r.points.at(-1).s-s:s)
    for(const side of [-1.4,0,1.4]){
     const q=fromMetres(world(a,side,0))
     if(q.z<=extent.north&&q.x<=extent.east)check(openPoint(q),'street clearance '+[r.back,s,side])
    }
   }
   traffic=prior
   let prev
   for(let t=0;t<=m.duration;t+=.5){
    const s=electricStation(m,t),p=localAlong(r.points,s)
    if(prev)check(dist(p,prev)<10.01,'position discontinuity')
    if(t%40===0)stream(p)
    check(cityLimit(atlasFeet(p)).inside===(r.back?t>c.seconds:t<c.seconds),'premature exit')
    const pose=poseM({kind:r.kind,route:r.index,s})
    check(Math.abs(dist(pose.front,pose.rear)-2*r.truck)<.003,'truck separation')
    for(const row of corridor.near(p))for(const lot of row.lots){
     const v=local(lot,p)
     check(Math.abs(v.x)>9||Math.abs(v.z)>9,'rail lot overlap')
    }
    samples++;prev=p
   }
   for(let day=0;day<4;day++){
    const {starts,offsets}=r.days[day]
    check(starts.length===16&&offsets.length===12,'Atlas plan')
    check(denisonCalls(day).length===32,'duplicate terminal calls')
    for(const t of starts){
     const when=t+(r.back?offsets.at(-1)+4:-25)
     activeDay=localDay(day,Math.floor(when/86400))
     meetElectric('platform',mod(when,86400))
     const v=services.find(v=>v.route===r.index&&v.open)
     check(v&&openPoint(player)&&cityLimit(atlasFeet(metres(player))).inside,'invalid terminal '+when)
     if(!r.back){
      check(openCar()?.key===v.key,'boarding point')
      joinCar(v);crossing=null;interact()
      check(satDown&&Number.isFinite(camera().x),'seating')
      stepDown();boards++
     }
     count++
    }
   }
  }
  for(const [day,links] of electricTurns.entries()){
   check(links.out.size===13,'Denison car assignments')
   for(const [start,backStart] of links.out){
    const id='ter-'+out.index+'@'+start
    for(const when of [backStart-240,backStart+120]){
     electricTraffic(when,day)
     check(distantElectric.filter(v=>v.key===id).length===1,'layover persistence')
    }
   }
  }
  check(removed>0&&frames>removed,'missing eviction')
  for(let day=0;day<4;day++){
   activeDay=day;sec=43200;meetElectric('north')
   const key=riding.key
   check(Math.abs(riding.exitIn-48)<.01,'review start')
   changeClock(6);refresh();electricNotice()
   check(!$('leavingDallas').hidden&&riding.exitIn>41,'advance notice')
   const scene=atlasScene()
   check(scene.vehicles.find(v=>v.current)?.line===out.id,'live map')
   changeClock(riding.exitIn-.02);refresh()
   check(!blink&&riding&&mode==='local','early return')
   changeClock(.04);refresh()
   const now=blink.at,time=sec
   advanceBlink(now+120);check(mode==='local'&&blink.phase==='close','early move')
   advanceBlink(now+251);check(mode==='local'&&blink.phase==='black'&&$('eyelids').style.cssText==='--shut:1','opacity')
   advanceBlink(now+268);check(mode==='foot'&&!satDown&&!riding&&openPoint(player),'landing')
   for(const t of [285,316,480,876])advanceBlink(now+t)
   check(!blink&&sec===time&&$('eyelids').hidden&&Number.isFinite(camera().x),'resume')
   check(services.find(v=>v.key===key).s>out.crossings[0].s,'lost trip')
   changeClock(800);refresh()
   check(distantElectric.some(v=>v.key===key),'off-map continuation')
   meetElectric('inbound')
   check(riding.destination==='Dallas'&&cityLimit(atlasFeet(poseM(riding))).inside,'inbound')
   changeClock(back.days[day].offsets.at(-1)-riding.age+1);refresh()
   check(riding.open&&riding.final&&!blink,'inbound doors')
   stepDown();check(mode==='foot'&&openPoint(player),'inbound platform')
  }
  return {count,samples,boards,frames,removed,exit:out.crossings[0],entry:back.crossings[0]}
 })()`)
 console.log('Denison benchmark passed',JSON.stringify(report))
}
