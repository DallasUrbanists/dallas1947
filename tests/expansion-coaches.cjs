const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
module.exports=state=>{
 const routes=state('coachRoutes')
 const cards=require('../atlas/services.json').services.filter(r=>['coach','bus'].includes(r.plate))
 const {corridor,returnLine}=vm.runInNewContext(fs.readFileSync('shared/schedules.js','utf8')+'\n'+fs.readFileSync('atlas/paper.js','utf8')+';({corridor,returnLine})')
 assert.equal(cards.length,22)
 assert.equal(routes.length,44)
 assert.equal(new Set(routes.map(r=>r.op)).size,7)
 for(const r of routes){
  const card=cards.find(c=>c.name===r.name)
  assert.deepEqual(Array.from(r.names),r.back?card.points.slice().reverse():card.points)
  for(const [day,d] of r.days.entries()){
   const b=corridor(r.back?returnLine(card):card,day,r.back)
   assert.equal(JSON.stringify(d),JSON.stringify({starts:b.starts,byTrip:b.byTrip}))
  }
 }
 const stats=state(`(()=>{
  const check=(ok,...msg)=>{if(!ok)throw Error(msg.join(' '))}
  start(36000)
  let samples=0,calls=0,exits=0,rides=0,entries=0,overnight=0,turns=0
  const traffic0=traffic,train0=train,render=population()
  let passengers=0
  traffic=[];train={x:-50000,z:-50000,yaw:0}
  for(const [index,a] of COACHES.arms.entries()){
   check(a.crossings.length>0&&a.crossings[0].exit!==a.back,'edge order',index)
   for(const [i,c] of a.crossings.entries()){
    check(Math.abs(coachStation(a,c.time)-c.s)<.002,'timing',index)
    check(!i||c.exit!==a.crossings[i-1].exit,'duplicate exit',index)
   }
   for(let i=1;i<a.knots.length;i++){
    const [t,s,v]=a.knots[i],p=a.knots[i-1]
    check(t>p[0]&&s>p[1]&&v<=19.001&&Math.abs((v-p[2])/(t-p[0]))<.931,'performance',index,i)
    check(Math.abs(coachStation(a,t-.00001)-s)<.05,'motion discontinuity',index,i)
   }
   for(let s=0;s<a.end;s+=3){
    const p=localAlong(a.points,s),q=fromMetres(p)
    check(dist(metres(q),p)<.01,'frame',index,s)
    if(q.x>=-90&&q.x<1151&&q.z>=-337&&q.z<272){
     for(const x of [-1.4,0,1.4])check(openPoint(fromMetres(world(p,x,0))),'clearance',index,s,x,p.x,p.z)
    }else if(cityLimit(atlasFeet(p)).inside){
     check(corridor.gap(p)<5.9,'road',index,s,p.x,p.z)
     for(const cell of corridor.near(p))for(const lot of cell.lots){
      const v=local(lot,p)
      check(Math.abs(v.x)>9||Math.abs(v.z)>9,'lot',index,s,lot.id)
     }
    }
    samples++
   }
  }
  traffic=traffic0;train=train0
  for(const r of coachRoutes){
   const {k,legs}=r
   for(let day=0;day<4;day++){
    const d=r.days[day]
    for(const [j,t] of d.starts.entries()){
     const at=t+d.byTrip[j][k],time=mod(at,86400)
     if(at>=86400)overnight++
     const cars=coachTraffic(time,localDay(day,Math.floor(at/86400)))
     const v=cars.find(c=>c.route===r.index&&c.trip===j)
     check(v&&v.open===!r.outgoing,'Dallas call',r.id,day,j,at)
     const atDoor=coachMoment(r,day,j,false)
     const here=coachTraffic(mod(atDoor,86400),localDay(day,Math.floor(atDoor/86400)))
     const bus=here.find(c=>c.route===r.index&&c.trip===j)
     check(bus?.open&&bus.final===!r.outgoing&&bus.stop===k,'doors',r.id,day,j)
     check(!here.some(c=>c!==bus&&c.open&&boxesOverlap({...poseM(c),w:c.width/2,l:c.half},{...poseM(bus),w:bus.width/2,l:bus.half})),'berth overlap',r.id,day,j)
     for(const [i,l] of legs.entries())if(l.arm!=null){
      const a=COACHES.arms[l.arm],timing=coachTiming(a,d.byTrip[j],i,legs.length)
      check(timing.scale>=1,'speed',r.id,i,j)
     }
     const savedServices=services
     services=[bus]
     let drawn=0
     render(time,{...world(bus,7,0),yaw:bus.yaw-PI/2,zoom:1,pitch:0},train,[],(batch,pos)=>{
      if(pos[1]===1.396){drawn++;check(Number.isFinite(batch.p[0]),'actor',r.id,j)}
     })
     services=savedServices
     check(drawn>0,'no passenger',r.id,j)
     passengers+=drawn
     if(!k||k===legs.length){
      const lead=coachTraffic(mod(at+(!k?-75:75),86400),day).find(c=>c.route===r.index&&c.trip===j)
      check(lead?.empty&&!lead.open&&dist(poseM(lead),poseM(bus))>170,'terminal approach',r.id)
     }
     calls++
    }
    meetCoach(r,day,0)
    check(openPoint(player)&&cityLimit(atlasFeet(metres(player))).inside,'curb',r.id,r.back,day)
    if(r.outgoing){
     check(openCar()?.route===r.index&&action().startsWith('Board '),'board',r.id,r.back,day,openCar()?.line)
     interact();crossing=null;interact()
     check(satDown&&Number.isFinite(camera().x),'seat',r.id)
     check(atlasScene().vehicles.filter(v=>v.current&&v.line===r.id).length===1,'marker',r.id)
     stepDown();check(mode==='foot'&&openPoint(player),'alight',r.id)
     rides++
    }
   }
   if(r.incoming){
    meetCoach(r,1,0,true)
    check(riding?.route===r.index&&cityLimit(atlasFeet(poseM(riding))).inside,'entry',r.id)
    const key=riding.key
    changeClock(r.days[1].byTrip[0][k]-riding.age+(r.outgoing?-30:3));refresh()
    check(!blink&&riding?.key===key&&riding.open,'arrival',r.id)
    if(r.outgoing){
     const p=poseM(riding)
     changeClock(31);refresh()
     check(riding?.key===key&&!riding.open&&dist(p,poseM(riding))<1,'through',r.id)
     turns++
    }
    stepDown();entries++
   }
   if(r.outgoing){
    meetCoach(r,0,0)
    joinCar(openCar());crossing=null
    const key=riding.key
    changeClock(riding.exitIn-42);refresh();electricNotice()
    check(!blink&&!$('leavingDallas').hidden&&Math.abs(riding.exitIn-42)<.001,'warning',r.id)
    changeClock(41.98);refresh();check(!blink,'early',r.id)
    changeClock(.04);refresh();check(blink&&mode==='local','late',r.id)
    const at=blink.at
    for(const t of [252,270,290,310,510,910])advanceBlink(at+t)
    check(!blink&&mode==='foot'&&openPoint(player)&&cityLimit(atlasFeet(metres(player))).inside&&dist(player,stopSpot(r.platform))<3,'landing',r.id)
    check(services.some(v=>v.key===key),'continuation',r.id)
    exits++
   }
  }
  return {samples,calls,passengers,overnight,rides,entries,turns,exits}
 })()`)
 console.log('Regional and intercity road services',stats)
 console.log(state('coachRoutes.map(r=>[r.name,r.back,r.k,r.days[0].starts.length,r.incoming?.crossings.length,r.outgoing?.crossings.length,r.platform.name].join("|")).join("\\n")'))
}
