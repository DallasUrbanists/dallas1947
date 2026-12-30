const assert=require('node:assert/strict')
module.exports=(state,ids)=>{
 state("gameReady=true;start(36000);setCameraMode('third');uiSetProfile('touch')")
 let calls=0,links=0
 const skipped=[]
 for(const p of state('gamePlans()')){
  if(p.rows&&!p.outgoing||p.kind==='electric'&&p.reverse)continue
  const before=state("activeDay=3;sec=36000;gameTrip({key:"+p.key+",stop:"+p.first+",day:3,trip:0,ride:false});openCar()?.route")
  if(before!==p.key){skipped.push([p.id,p.key,before]);continue}
  state('joinCar(openCar());crossing=null;updateHud(camera())')
  if(p.kind==='electric'){
   state("show('lines')")
   assert.equal(state('panel'),'timetable')
   assert.equal(state('transitChoice.p.key'),p.key)
   state("resume()")
  }
  ids.journey.onclick()
  assert.equal(state('panel'),'passenger')
  assert.match(ids.contents.innerHTML,/Step off here/)
  const at=state('sec')
  if(ids.contents.innerHTML.includes('id="transfer0"')){
   ids.transfer0.onclick();assert.equal(state('panel'),'timetable')
   ids.back.onclick();assert.equal(state('panel'),'passenger');links++
  }
  ids.rideSchedule.onclick()
  assert.equal(state('transitChoice.p.key'),p.key)
  ids.back.onclick()
  ids.rideSeat.onclick();assert(state("mode==='local'&&satDown&&!panel"))
  ids.journey.onclick();ids.rideLeave.onclick()
  assert(state("mode==='foot'&&!panel&&!riding"))
  assert.equal(state('sec'),at)
  calls++
 }
 if(skipped.length)console.log('No matching open door on first sample',skipped)
 assert(calls>=60&&links>0)
 state("sec=36000;localStreet(pairRoutes[0].index,0,true);joinCar(openCar());crossing=null;sec+=riding.left+1;refresh();syncRider()")
 ids.journey.onclick()
 assert(!ids.contents.innerHTML.includes('id="rideLeave"'))
 assert.equal(state('panel'),'passenger')
 console.log('Player Experience 06 · Journey, timetable, seat, exit and paused clock at',calls,'open-door departures. Connection returns',links,'· moving exit suppressed.')
}
