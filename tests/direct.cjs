const assert=require('node:assert/strict')
module.exports=(state,ids)=>{
 const totals=state(`(()=>{
  let options=0,overnight=0
  const lines=new Set()
  for(const day of [0,1,2,3]){
   activeDay=day
   for(const when of [36000,86340]){
    sec=when
    for(const p of gamePlans()){
     if(p.rows)continue
     const pts=p.points.filter(Boolean)
     if(pts.length<2)continue
     const from=pts[0],place={name:'Test',center:pts.at(-1)}
     const list=directRides(from,place)
     const seen=new Set()
     for(const [index,plan] of list.entries()){
      const {p,day,trip,stop,off,before,after,departure,arrival,finish}=plan
      const r=operatingLine(p.key)
      if(!directValid(plan)||!p.points[stop]||off<=stop||before>1320||after>1320||
       departure<sec+walkSeconds(before)+15||departure>=sec+3600||arrival<=departure||
       seen.has(p.key)||index&&list[index-1].finish>finish||list.length>4||
       r.crossings?.some(c=>c.exit&&c.s>=r.stops[stop].s&&c.s<=r.stops[off].s)||
       Math.abs(mod(transitAt(p,day,trip,stop),86400)-mod(departure,86400))>.01)
       throw Error('Bad direct ride '+[p.id,day,trip,stop,off])
      seen.add(p.key);lines.add(p.key);options++
      if(departure>=86400)overnight++
     }
    }
   }
  }
  return {options,overnight,directions:lines.size}
 })()`)
 assert(totals.options>0&&totals.directions>1&&totals.overnight>0)
 const start=()=>state(`(()=>{
  activeDay=3;start(36000)
  const r=pairRoutes[0],p=gamePlans().find(p=>p.key===r.index)
  placePassenger(r.stops[p.first])
  const off=p.first+6
  placeChoice={name:p.names[off],note:'Destination',center:p.points[off]}
  show('location')
 })()`)
 function pick(){
  ids.directBoard.open=true;ids.directBoard.ontoggle()
  assert.match(ids.directResults.innerHTML,/directTrip0/)
  const index=state('directRides(directOrigin,placePoint()).findIndex(a=>a.p.key===pairRoutes[0].index)')
  assert(index>=0)
  ids['directTrip'+index].onclick()
  assert.equal(state('panel'),'timetable')
  assert.match(ids.contents.innerHTML,/Get off at/)
  assert.equal(ids.servicePin.textContent,'Walk to stop & remind me')
 }
 start()
 const before=state('JSON.stringify([sec,player,activeDay,simulation.paused])')
 pick()
 ids.back.onclick()
 assert(state("panel==='location'"))
 assert(ids.directBoard.open)
 pick()
 ids.servicePin.onclick()
 assert.equal(state('JSON.stringify([sec,player,activeDay,simulation.paused])'),before)
 assert(state('activeWalk()&&mapDestination===walkPlan.pin&&!panel'))
 state("mode='bench';checkWalk();mode='foot'")
 assert(state('activeWalk()'))
 ids.menuBtn.onclick();ids.menuWalk.onclick()
 assert.equal(ids.servicePin.textContent,'Stop guidance')
 ids.servicePin.onclick()
 assert(state('!activeWalk()&&!mapDestination'))
 start();pick();ids.servicePin.onclick()
 state('advanceSimulation(walkPlan.departure-sec+1)')
 assert(state('!activeWalk()&&!rideTarget&&mapDestination.name===placeChoice.name'))
 start();pick();ids.servicePin.onclick()
 const plan=state('walkPlan')
 state('advanceSimulation(walkPlan.departure-sec-3);refresh()')
 assert(state('openCar()?.route===walkPlan.p.key'))
 assert(state('plannedBoard(openCar())'))
 assert(!state('plannedBoard({...openCar(),left:openCar().left+900})'))
 assert(!state('plannedBoard({...openCar(),stop:walkPlan.stop+1})'))
 state('joinCar(openCar());crossing=null')
 assert(state("mode==='local'&&!activeWalk()"))
 assert.equal(state('rideTarget?.i'),plan.off)
 assert.equal(state('mapDestination.name'),plan.place.name)
 // The running game caps an occupied frame's catch-up at two minutes.
 for(let t=state('rideTarget.eta')+1;t>0;t-=10)state('advanceSimulation('+Math.min(t,10)+')')
 assert(state("canStepOff()&&rideTarget.stage==='open'"))
 state('stepDown();refresh();watchArrival()')
 assert.equal(state('mapDestination.name'),plan.place.name)
 start();pick();ids.servicePin.onclick()
 state('mapDestination=null;checkWalk()')
 assert(state('!walkPlan&&!mapDestination'))
 // Reproduce the browser review from the opposite platform in Oak Cliff.
 state("activeDay=3;start(18*3600+94);placeChoice=placeIndex().find(p=>p.name==='Downtown')")
 const skillman=state("gamePlans().find(p=>p.code==='20'&&p.names.includes('Sixth & Starr')&&p.names.includes('Elm & Akard'))")
 assert(skillman)
 state('placePassenger(operatingLine('+skillman.key+').stops['+skillman.names.indexOf('Sixth & Starr')+']);show("location")')
 ids.directBoard.open=true;ids.directBoard.ontoggle()
 const index=state("directRides(directOrigin,placePoint()).findIndex(a=>a.p.code==='20')")
 assert(index>=0)
 ids['directTrip'+index].onclick()
 ids.servicePin.onclick()
 assert.equal(state('walkPlan.p.names[walkPlan.off]'),'Elm & Akard')
 assert.equal(state('transitClock(walkPlan.departure)'),'6:03 PM')
 state('advanceSimulation(walkPlan.departure-sec-5);refresh()')
 assert(state('plannedBoard(openCar())'))
 state('joinCar(openCar());crossing=null')
 assert.equal(state('rideTarget.name'),'Elm & Akard')
 for(let t=state('rideTarget.eta')+1;t>0;t-=15)state('advanceSimulation('+Math.min(t,15)+')')
 assert(state("canStepOff()&&rideTarget.stage==='open'&&riding.name==='Elm & Akard'"))
 state('stepDown();refresh();watchArrival()')
 assert(state("mode==='foot'&&mapDestination.name==='Downtown'&&!rideTarget"))
 console.log('2.0 12 · 20 Skillman from Sixth & Starr to Elm & Akard, automatic reminder and Downtown pin passed')
 state('mapDestination=null;start(36000)')
 console.log('2.0 12 · Direct rides',totals,'· four calendars, stop order, city exits, walking, Back, cancellation, missed trip, real scheduled boarding and alighting passed')
}
