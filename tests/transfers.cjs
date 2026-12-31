// Run two real scheduled vehicles, moving to each platform in the harness.
// Walking segments are checked by distance and time, not by simulated footpaths.
const assert=require('node:assert/strict')
module.exports=(state,ids)=>{
 const setup=day=>state(`(()=>{
  activeDay=${day};start(18*3600+94)
  const p=gamePlans().find(p=>p.code==='20'&&p.names.includes('Sixth & Starr'))
  placePassenger(operatingLine(p.key).stops[p.names.indexOf('Sixth & Starr')])
  placeChoice=placeIndex().find(p=>p.name==='Fair Park')
  show('location')
 })()`)
 const grid=state(`(()=>{
  const all=[...rideLines().values()].flat()
  let probes=0,checks=0
  for(let i=0;i<all.length;i+=Math.max(1,Math.floor(all.length/50))){
   const [x,y]=all[i].call.point
   for(const point of [[x,y],[x-1320,y],[x,y+1320.01]]){
    const expected=all.filter(({call})=>feetApart(point,call.point)<=1320)
     .sort((a,b)=>a.line.order-b.line.order||a.call.i-b.call.i)
    const found=nearbyRideCalls(point).flatMap(([,calls])=>calls)
    if(expected.length!==found.length||expected.some(({call},j)=>call!==found[j]))throw Error('Stop grid mismatch')
    probes++; checks+=found.length
   }
  }
  return {probes,checks,total:all.length}
 })()`)
 assert(grid.probes&&grid.checks)
 console.log('Stop grid vs full scan including quarter-mile edges',grid)
 let count=0
 for(const day of [0,1,2,3]){
  setup(day)
  const list=state('directRides(atlasFeet(passengerFix()),placePoint(),true)')
  assert(list.length&&list.length<=4)
  for(const [i,leg] of list.entries()){
   const b=leg.next
   assert(b&&leg.p.id!==b.p.id&&leg.off>leg.stop&&b.off>b.stop)
   assert(leg.before<=1320&&b.before<=660&&b.after<=1320)
   assert(b.departure-leg.arrival>=60+b.before*.3048/state("footSpeed('walk')"))
   assert(b.departure-leg.arrival<3600)
   if(i)assert(leg.finish>=list[i-1].finish)
   for(const s of [leg,b]){
    const r=state('operatingLine('+s.p.key+')')
    assert(!r.crossings?.some(c=>c.exit&&c.s>=r.stops[s.stop].s&&c.s<=r.stops[s.off].s))
   }
   count++
  }
 }
 ids.changeBoard.open=true;ids.changeBoard.ontoggle()
 assert.match(ids.changeResults.innerHTML,/changeTrip0/)
 ids.changeTrip0.onclick()
 assert.match(ids.contents.innerHTML,/Change at/)
 ids.back.onclick()
 assert(ids.changeBoard.open)
 ids.changeTrip0.onclick()
 const before=state('sec')
 ids.servicePin.onclick()
 assert.equal(state('sec'),before)
 const plan=state('walkPlan')
 for(const leg of [plan,plan.next]){
  assert.equal(state('walkPlan.p.key'),leg.p.key)
  state('placePassenger(operatingLine(walkPlan.p.key).stops[walkPlan.stop]);advanceSimulation(walkPlan.leaveAt-directNow()-5);refresh()')
  assert(state('plannedBoard(openCar())'),'board '+leg.p.code+' '+leg.p.names[leg.stop])
  state('joinCar(openCar());crossing=null;currentJourney()')
  assert.equal(state('rideTarget.i'),leg.off)
  if(leg.next){
   assert.match(ids.contents.innerHTML,/Change at/)
   assert(state('pendingChange()===rideTarget.change'))
   state('refreshLivePanel(0);mapDestination=null;liveSecond=-1;refreshLivePanel(1)')
   assert.doesNotMatch(ids.contents.innerHTML,/Change at/)
   state('mapDestination=rideTarget.change.place;liveSecond=-1;refreshLivePanel(2)')
   assert.match(ids.contents.innerHTML,/Change at/)
  }
  state('resume()')
  for(let t=state('rideTarget.eta')+1;t>0;t-=20)state('advanceSimulation('+Math.min(t,20)+')')
  assert(state("canStepOff()&&rideTarget.stage==='open'"))
  state('stepDown();refresh();watchArrival()')
 }
 assert(state("mode==='foot'&&!activeWalk()&&!rideTarget&&mapDestination.name==='Fair Park'"))
 console.log('2.0 13 · Oak Cliff to Fair Park',count,'choices across four days · boarded',plan.p.code,'then',plan.next.p.code,'with transfer pin, reminders and final alighting')
 state('mapDestination=null;start(36000)')
}
