// Full passenger cards against the same packaged operating model used by M and N.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(f,'utf8')
module.exports=(state,road=false)=>{
 const city=JSON.parse(read('atlas/index.html').split('const city=')[1].split(/;\r?\n/)[0])
 const {book,returnLine,localBoard}=vm.runInNewContext(read('shared/schedules.js')+'\n'+read('atlas/paper.js')+
  '\nbook=city.routes.map(r=>({...r,points:[r.from,r.to]})).map(passengerLine);({book,returnLine,localBoard})',{city})
 const routes=state(road?'roadLines':'streetcars')
 assert.equal(routes.length,road?30:22)
 assert.equal(new Set(routes.map(r=>r.line)).size,road?17:18)
 if(road){
  assert.equal(routes.filter(r=>r.kind==='trolley').length,4)
  assert.equal(routes.filter(r=>r.kind==='bus').length,26)
  assert.equal(routes.filter(r=>r.viaLakewood).length,1)
 }
 let listed=0,links=0
 for(const r of routes){
  const card=book.find(x=>x.line===(r.viaLakewood?'23':r.line)),active=r.inbound?returnLine(card):card
  for(const [day,starts] of r.days.entries()){
   const board=localBoard(active,day)
   assert.deepEqual(Array.from(board.names),Array.from(r.stops,q=>q.name))
   assert.deepEqual(Array.from(board.starts),Array.from(starts))
   assert.deepEqual(Array.from(board.offsets),Array.from(r.stops,(q,i)=>i===r.stops.length-1?q.arrival:q.departure))
   listed+=starts.length
   links+=r.links[day].size
  }
  assert.equal(r.viaLakewood?'23':returnLine(active).line,state('localRoutes['+r.partner+'].line'))
  for(const leg of r.legs){
   assert(Math.max(...leg.speed)<=r.v+.0001)
   for(let i=1;i<leg.speed.length;i++)assert(Math.abs(leg.speed[i]**2-leg.speed[i-1]**2)/(2*leg.ds)<r.a+.001)
  }
 }
 const checks=state(`(()=>{
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  start(36000)
  let contactPairs=0,samples=0,calls=0,platforms=0,outside=0,rides=0,exits=0,turns=0,visits=0
  for(const r of ${road?'roadLines':'streetcars'}){
   const mate=localRoutes[r.partner],end=r.points.at(-1),start=mate.points[0]
   check(dist(end,start)<.01&&cos(end.yaw-start.yaw)>.999,'terminal jump '+r.line)
   const previous=traffic,shuttle=train
   traffic=[];train={x:-10000,z:-10000,yaw:0}
   for(let s=0;s<end.s;s+=2){
    const a=localAlong(r.points,s),p=fromMetres(a)
    check(dist(metres(p),a)<.01,'projection '+r.line)
    if(p.x>=-90&&p.x<1151&&p.z>=-337&&p.z<272){
     for(const x of [-1.4,0,1.4])check(openPoint(fromMetres(world(a,x,0))),'street clearance '+[r.line,s,x])
    }else if(s<r.length)check(corridor.gap(a)<5,'missing track '+[r.line,s])
    if(r.kind==='trolley'&&s>=6&&s%10===0){
     const v={kind:r.kind,route:r.index,s},gap=LOCAL_DATA.headGap
     const left=localWireContact(v,-gap/2),right=localWireContact(v,gap/2)
     check(Math.abs(dist(left,right)-gap)<.001,'wrong shoe spacing')
     const spans=corridor.near(left).flatMap(c=>c.roads.filter(p=>p.kind==='trolley'&&dist(p,left)<14))
     for(const [shoe,dx] of [[left,-gap/2],[right,gap/2]]){
      check(spans.some(p=>{
       const q=local(p,shoe)
       return Math.abs(q.z)<=p.len/2+.03&&Math.abs(q.x-(p.main?r.lateral:0)-dx)<.03
      }),'missing contact wire '+[r.line,r.inbound,s,dx])
     }
     contactPairs++
    }
    if(s%10===0){
     const pose=poseM({kind:r.kind,route:r.index,s})
     check(Math.abs(dist(pose.front,pose.rear)-2*r.truck)<.004,'truck span')
     for(const cell of corridor.near(a))for(const lot of cell.lots){
      const v=local(lot,a)
      check(Math.abs(v.x)>9||Math.abs(v.z)>9,'occupied lot '+[r.line,lot.id,s])
     }
    }
    samples++
   }
   for(const q of r.stops){
    if(q.inside){check(openPoint(stopSpot(q)),'closed platform '+[r.line,q.name]);platforms++}
    else outside++
   }
   traffic=previous;train=shuttle
   for(let day=0;day<4;day++){
    const cal=Math.min(day,2)
    for(const t of r.days[cal]){
     const at=t+r.stops.at(-1).arrival+1,cars=[]
     throughTraffic(cars,r,mod(at,86400),at>=86400?Math.min(3,day+1):day)
     const v=cars.find(v=>v.key===localKey(r,t))
     check(v?.open&&v.final,'missing trip '+[day,r.line,t])
     visits++
    }
    for(const [i,q] of r.stops.slice(0,-1).entries()){
     if(!q.inside)continue
     const next=localNext(36000,day,r.index,i),cars=[]
     throughTraffic(cars,r,next.time,next.day)
     throughTraffic(cars,mate,next.time,next.day)
     const car=cars.find(v=>v.key===next.key)
     check(car?.open&&car.stop===i,'missed doors '+[day,r.line,i,next.key])
     calls++
    }
    activeDay=day;sec=36000;localStreet(r.index,r.first,true)
    const v=openCar()
    check(v?.route===r.index&&v.kind===r.kind&&v.open,'wrong car '+[r.line,v?.line,day,r.first])
    check(action().startsWith('Board '),'boarding action '+r.line)
    interact();crossing=null;interact()
    check(satDown&&Number.isFinite(camera().x),'seat '+r.line)
    check(atlasScene().vehicles.filter(v=>v.current).length===1,'current marker')
    stepDown();check(mode==='foot'&&openPoint(player),'exit '+r.line)
    rides++
   }
   for(const edge of r.crossings.filter(c=>c.exit)){
    const j=r.stops.findLastIndex(q=>q.inside&&q.departure<edge.seconds)
    check(j>=0,'no boarding stop '+r.line)
    activeDay=0;sec=36000;localStreet(r.index,j,true);joinCar(openCar());crossing=null
    const dt=edge.seconds-riding.elapsed
    changeClock(dt-.02);refresh();electricNotice()
    check(!blink&&!$('leavingDallas').hidden&&riding.exitIn<.03,'warning '+r.line)
    changeClock(.04);refresh()
    check(blink&&mode==='local','missed crossing '+r.line)
    const at=blink.at
    for(const t of [252,270,290,310,510,910])advanceBlink(at+t)
    check(!blink&&mode==='foot'&&openPoint(player)&&cityLimit(atlasFeet(metres(player))).inside,'unsafe return '+r.line)
    exits++
   }
   if(!r.crossings.length){
    const [t,b]=r.links[0].entries().next().value
    activeDay=0;sec=t+r.stops.at(-1).arrival+2;refresh()
    joinCar(services.find(v=>v.key===localKey(r,t)));crossing=null;satDown=true
    for(const time of [t+r.duration-1,b-1,b+1]){
     sec=time;refresh()
     check(mode==='local'&&satDown&&riding.route===(time===t+r.duration-1?r.index:mate.index),'through seat '+[r.line,time])
    }
    stepDown();turns++
   }
  }
  return {visits,calls,samples,platforms,outside,rides,turns,exits,contactPairs}
 })()`)
 console.log(road?'City buses and trolley coaches passed':'City streetcars passed',JSON.stringify({listed,links,...checks}))
}
