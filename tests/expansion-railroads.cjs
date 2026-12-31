const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
module.exports=state=>{
 const cards=require('../atlas/services.json').services.filter(r=>r.group==='Railroad')
 const {corridor,returnLine,briBoard}=vm.runInNewContext(fs.readFileSync('shared/schedules.js','utf8')+'\n'+fs.readFileSync('atlas/paper.js','utf8')+';({corridor,returnLine,briBoard})')
 const lines=state('railRoutes')
 assert.equal(cards.length,22)
 assert.equal(lines.length,43)
 for(const card of cards){
  const directions=lines.filter(r=>r.name===card.name)
  assert.deepEqual(Array.from(directions,x=>x.back),returnLine(card)?[false,true]:[false])
  for(const r of directions)for(const [day,d] of r.days.entries()){
   const b=corridor(r.back?returnLine(card):card,day,r.back)
   if(card.companies[0]==='bri'){
    const rows=briBoard(card.trains[+r.back]).operatingRows
    for(const row of rows){
     const i=r.names.indexOf(row.name)
     if(i>=0)assert.equal((d.starts[0]+d.byTrip[0][i])%86400,row.time)
     if(row.name==='Dallas'&&row.arrival!=null)assert.equal(r.dallasDwell,row.time-row.arrival)
    }
   }
   assert.deepEqual(Array.from(r.names),Array.from(b.names))
   assert.equal(JSON.stringify(d),JSON.stringify({starts:b.starts,byTrip:b.byTrip}))
  }
 }
 const stats=state(`(()=>{
  function check(ok,...msg){if(!ok)throw Error(msg.join(' '))}
  start(36000)
  let calls=0,boards=0,arrivals=0,through=0,exits=0,samples=0,overnight=0
  const safe=()=>island(player)>=0&&openPoint(player)&&cityLimit(atlasFeet(metres(player))).inside
  const renderer=population()
  for(const [index,a] of RAIL.arms.entries()){
   check(a.minRadius>80&&a.crossings.length&&a.crossings[0].exit!==a.back,'geometry',index,a.minRadius)
   for(const c of a.crossings)check(Math.abs(coachStation(a,c.time)-c.s)<.002,'cut',index)
   for(let i=1;i<a.knots.length;i++){
    const [t,s,v]=a.knots[i],p=a.knots[i-1]
    check(t>p[0]&&s>p[1]&&v<=29.01&&Math.abs((v-p[2])/(t-p[0]))<.541,'speed',index,i)
    check(Math.abs(coachStation(a,t-.00001)-s)<.1,'continuity',index,i)
   }
   for(let s=0;s<a.end;s+=6){
    const p=localAlong(a.points,s)
    if(!cityLimit(atlasFeet(p)).inside)continue
    const z=p.z
    if(z>=-343&&z<=-35&&p.x< -138&&p.x> -240){
     check(Array.from({length:9},(_,i)=>Math.abs(trackX(z)+terminalRail(i)-p.x)).some(d=>d<.36),'yard',index,z,p.x)
    }else check(corridor.nearTrack(p,6),'track coverage',index,s,p.x,z)
    for(const cell of corridor.near(p))for(const lot of cell.lots)check(dist(p,lot)>17,'lot',index,s,lot.id)
    samples++
   }
  }
  // All four schedules are the same daily pattern. Sweep running,
  // arriving and empty equipment independently of passenger demand.
  const boxes=v=>[v,...powerUnits(v),...(operatingLine(v.route).family==='motor'?[]:[{...v,s:v.s-20.8}])]
   .map(w=>({...poseM(w),w:w.width/2,l:w.half}))
  for(let t=0;t<86400;t+=2){
   const runs=coachTraffic(t,1,railRoutes).filter(v=>!v.rearCar)
   for(const [i,a] of runs.entries())for(const b of runs.slice(i+1)){
    if(dist(a,b)>110)continue
    const y=boxes(b)
    check(!boxes(a).some(p=>y.some(q=>boxesOverlap(p,q))),'dispatch',a.route,b.route,t)
   }
  }
  for(const r of railRoutes){
   const {k,legs}=r
   for(let day=0;day<4;day++){
    const d=r.days[day],row=d.byTrip[0],time=d.starts[0]+row[k]
    if(time>=86400)overnight++
    if(r.dallasDwell){
     const present=t=>coachTraffic(mod(t,86400),day,[r]).some(v=>v.open)
     check(!present(time-r.dallasDwell-1)&&present(time-r.dallasDwell)&&present(time-1)&&!present(time),'Union dwell',r.name,day)
    }
    for(const [i,l] of legs.entries())if(l.arm!=null){
     const a=RAIL.arms[l.arm]
     check(coachTiming(a,row,i,legs.length,i+1===k?r.dallasDwell:60).scale>=1,'allowance',r.name,i)
    }
    meetCoach(r,day,0)
    const cars=services.filter(c=>c.route===r.index)
    check(safe()&&cars.length===(r.family==='motor'?1:2),'platform',r.name,r.track,day,player.x,player.z)
    const first=cars[0],power=powerUnits(first)
    check(power.length===(r.spec?2:r.family==='motor'?0:1),'equipment',r.name)
    const units=[...cars,...power].map(c=>({...poseM(c),w:c.width/2,l:c.half}))
    for(const [i,p] of units.entries()){
     check(units.slice(i+1).every(q=>!boxesOverlap(p,q)),'coupling',r.name)
     for(const v of services)if(v.mainline&&v.route!==r.index)for(const c of [v,...powerUnits(v)])
      check(!boxesOverlap(p,{...poseM(c),w:c.width/2,l:c.half}),'conflict',r.name,v.route)
    }
    calls++
    if(!day){
     let drawn=0
     renderer(sec,{...world(first,7,0),yaw:first.yaw-PI/2,zoom:1,pitch:0},train,[],()=>drawn++)
     check(drawn>0,'passengers',r.name)
    }
    for(const car of cars){
     placePassenger(car.platform)
     check(safe()&&car.open&&car.stop===k&&car.final===!r.outgoing,'call',r.name)
     if(!r.outgoing){check(!openCar(),'end of run',r.name);continue}
     check(openCar()?.key===car.key&&action().startsWith('Board '),'door',r.name,r.track,day,car.key,openCar()?.key)
     interact();crossing=null;interact()
     check(satDown&&Number.isFinite(camera().x)&&vehicleCameraInfo().seatFloor===1.691,'seat',r.name)
     check(atlasScene().vehicles.filter(v=>v.current&&v.line===r.id).length===1,'map',r.name)
     stepDown();check(safe()&&dist(player,stopSpot(car.platform))<2,'step down',r.name)
     boards++
    }
   }
   if(r.incoming){
    meetCoach(r,1,0,true)
    check(riding?.route===r.index&&cityLimit(atlasFeet(poseM(riding))).inside,'entry',r.name)
    const key=riding.key
    changeClock(r.days[1].byTrip[0][k]-riding.age+(r.outgoing?-30:3));refresh()
    check(!blink&&riding?.key===key&&riding.open,'arrival',r.name)
    if(r.outgoing){
     const p=poseM(riding)
     changeClock(31);refresh()
     check(riding?.key===key&&!riding.open&&dist(p,poseM(riding))<1,'through',r.name)
     through++
    }
    stepDown();check(safe(),'arrival landing',r.name);arrivals++
   }
   if(r.outgoing)for(const q of r.family==='motor'?[r.platform]:[r.platform,r.rear]){
    meetCoach(r,0,0);placePassenger(q);joinCar(openCar());crossing=null
    const key=riding.key
    changeClock(riding.exitIn-42);refresh();electricNotice()
    check(!blink&&!$('leavingDallas').hidden&&Math.abs(riding.exitIn-42)<.001,'warning',r.name)
    changeClock(41.98);refresh()
    check(!blink&&cityLimit(atlasFeet(localAlong(r.outgoing.points,riding.s))).inside,'early',r.name)
    changeClock(.04);refresh();check(blink&&mode==='local','late',r.name)
    const at=blink.at
    for(const t of [252,270,290,310,510,910])advanceBlink(at+t)
    check(!blink&&mode==='foot'&&safe()&&dist(player,stopSpot(q))<3,'landing',r.name)
    check(services.some(v=>v.key===key),'continued run',r.name)
    exits++
   }
  }
  return {samples,calls,overnight,boards,arrivals,through,exits}
 })()`)
 console.log('Passenger railroads',stats)
 for(const r of lines){
  const t=(r.days[0].starts[0]+r.days[0].byTrip[0][r.k])/60
  console.log([r.name,r.names[0],r.destination,r.track+1,String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+(t>=1440?' +1':''),r.family,r.incoming?.crossings.length||0,r.outgoing?.crossings.length||0].join(' | '))
 }
}
