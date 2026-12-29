// Exercise the compiled game, using standalone.cjs's recording WebGL and DOM.
const assert=require('node:assert/strict'),fs=require('node:fs')
module.exports=state=>{
 const city=JSON.parse(fs.readFileSync('atlas/index.html','utf8').split('const city=')[1].split(/;\r?\n/)[0])
 const cards=city.routes.filter(r=>['1','6'].includes(r.line))
 const pair=state('pairRoutes')
 let listed=0,links=0
 assert.equal(pair.length,2)
 for(const r of pair){
  const card=cards.find(c=>c.line===r.line)
  assert.deepEqual(Array.from(r.stops,q=>q.name),[card.from,...card.calls.map(q=>q.name),card.to])
  for(const [j,day] of card.days.entries()){
   assert.deepEqual(Array.from(r.days[j]),day.starts)
   listed+=day.starts.length
   assert.equal(r.links[j].size,new Set(r.links[j].values()).size)
   links+=r.links[j].size
   assert.deepEqual(Array.from(r.stops.slice(1,-1),q=>q.departure),day.calls)
   assert.equal(r.stops.at(-1).arrival,day.duration)
   assert.deepEqual(Array.from(r.links[j].values()),Array.from(pair.find(x=>x!==r).covered[j]))
  }
  for(const leg of r.legs){
   assert(Math.max(...leg.speed)<=r.v+.0001)
   for(let k=1;k<leg.speed.length;k++){
    const a=Math.abs(leg.speed[k]**2-leg.speed[k-1]**2)/(2*leg.ds)
    assert(a<r.a+.001)
   }
  }
 }
 const report=state(`(()=>{
  start(36000)
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  let visits=0,samples=0,turns=0,rides=0,midnight=0
  for(const r of pairRoutes){
   const mate=localRoutes[r.partner],end=r.points.at(-1),entry=mate.points[0]
   check(dist(end,entry)<.01&&cos(end.yaw-entry.yaw)>.999,'terminal discontinuity')
   for(const q of r.stops){
    check(dist(metres(stopSpot(q)),q.platform)<.01&&cityLimit(atlasFeet(q.platform)).inside,q.name)
    check(corridor.gap(q.platform)<11.65,'platform outside strip '+q.name)
   }
   // Isolate static walk blockers from transient cabs and delivery vehicles.
   const streetTraffic=traffic
   traffic=[]
   for(let s=0;s<r.length;s+=2){
    const a=localAlong(r.points,s)
    if(a.z>260||a.z< -321)continue
    for(const side of [-1.45,1.45])check(openPoint(fromMetres(world(a,side,0))),'street clearance '+s)
   }
   traffic=streetTraffic
   let prev
   for(let t=0;t<=r.duration;t+=.5){
    const a=throughPose(r,t),m=metres(a),p=localAlong(r.points,a.s)
    check(cityLimit(atlasFeet(m)).inside&&dist(m,p)<.01,'registration '+r.line+' '+t)
    if(prev)check(dist(prev,m)<=r.v*.5+.002,'speed or jump '+t)
    const pose=poseM({...a,route:r.index,kind:r.kind})
    check(Math.abs(dist(pose.front,pose.rear)-2*r.truck)<.003,'truck span '+t)
    for(const c of corridor.near(m))for(const q of c.lots){
     const v=local(q,m)
     check(Math.abs(v.x)>9||Math.abs(v.z)>9,'lot on rail '+q.id)
    }
    prev=m;samples++
   }
   for(let day=0;day<4;day++){
    const calendar=Math.min(2,day)
    for(const s of r.days[calendar]){
     const at=s+r.stops.at(-1).arrival+1,out=[]
     throughTraffic(out,r,mod(at,86400),at>=86400?Math.min(day+1,3):day)
     const v=out.find(v=>v.key===localKey(r,s))
     check(v&&v.open&&v.final,'missed terminal '+[day,s,at])
     if(at>=86400)midnight++
     visits++
    }
    for(const [j,q] of r.stops.slice(0,-1).entries()){
     activeDay=day;sec=36100;localStreet(r.index,j,true)
     const v=openCar()
     check(openPoint(player)&&v?.route===r.index&&v.stop===j,'boarding '+[day,r.line,q.name])
     joinCar(v);crossing=null;interact()
     check(mode==='local'&&satDown&&Number.isFinite(camera().x),'seating')
     const before=atlasScene()
     check(before.vehicles.filter(a=>a.current).length===1,'map')
     sec+=r.stops[j+1].arrival-v.age+1;refresh()
     check(riding?.stop===j+1&&riding.open,'missed call '+q.name)
     stepDown();check(mode==='foot'&&openPoint(player),'alighting '+r.stops[j+1].name)
     rides++
    }
    for(const [s,b] of r.links[calendar]){
     const probe=[]
     throughTraffic(probe,r,b-1,day)
     check(probe.filter(v=>v.key===localKey(mate,b)&&v.open).length===1,'return departure '+b)
    }
    const [s,b]=r.links[calendar].entries().next().value
    activeDay=day;sec=s-8;refresh()
    joinCar(services.find(v=>v.key===localKey(r,s)));satDown=true
    for(const t of [s+r.stops.at(-1).arrival+4,s+r.duration-4,b-1,b+1]){
     sec=t;refresh()
     check(mode==='local'&&satDown&&riding.line===(t>=b-1?mate.line:r.line),'lost seat through turn')
     check(Number.isFinite(camera().x),'invalid passenger camera')
    }
    turns++
    stepDown()
   }
  }
  let made=0,disposed=0
  const stream=streamCorridor({create:g=>{check(g.p.every(Number.isFinite),'mesh')
   made++;const draw=()=>{};draw.dispose=()=>disposed++;return draw}})
  for(const r of pairRoutes)for(const q of r.stops)stream(q.platform)
  check(disposed>0&&made-disposed<corridor.cells.size,'stream eviction')
  return {rides,turns,visits,midnight,samples,cells:corridor.cells.size,lots:[...corridor.cells.values()].flatMap(c=>c.lots).length,made,disposed}
 })()`)
 console.log('Belmont and Myrtle passed',JSON.stringify({listed,links,...report}))
}
