const assert=require('node:assert/strict')
module.exports=(state,ids)=>{
 state("gameReady=true;start(36000);setCameraMode('third');uiSetProfile('touch')")
 let calls=0,links=0,targets=0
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
  const choices=state('rideCalls()')
  targets+=choices.length
  for(const c of choices){
   assert(Number.isFinite(c.eta)&&c.eta>=0&&c.eta<state('riding.exitIn??Infinity'))
   assert(c.point?.every(Number.isFinite),p.id+' · '+c.name)
  }
  const beforeTick=state('sec')
  const at=state('advanceSimulation(.1);sec')
  assert(Math.abs(at-beforeTick-.1)<1e-7)
  assert.equal(state('riding.route'),p.key)
  assert(state('canStepOff()'))
  state("timeCommand('pause');advanceSimulation(3)")
  if(ids.contents.innerHTML.includes('id="transfer0"')){
   ids.transfer0.onclick();assert.equal(state('panel'),'timetable')
   ids.back.onclick();assert.equal(state('panel'),'passenger');links++
  }
  ids.rideSchedule.onclick()
  assert.equal(state('transitChoice.p.key'),p.key)
  ids.back.onclick()
  state("timeCommand('pause')")
  ids.rideSeat.onclick();assert(state("mode==='local'&&satDown&&!panel"))
  ids.journey.onclick()
  state('advanceSimulation(.1)')
  ids.rideLeave.onclick()
  assert(state("mode==='foot'&&!panel&&!riding"))
  assert(Math.abs(state('sec')-at-.1)<1e-7)
  calls++
 }
 if(skipped.length)console.log('No matching open door on first sample',skipped)
 assert(calls>=60&&links>0&&targets>100)
 console.log('2.0 07 · Reachable reminder choices with a boarding point',targets,'on',calls,'sample rides')
 state("sec=36000;localStreet(pairRoutes[0].index,0,true);joinCar(openCar());crossing=null;sec+=riding.left+1;refresh();syncRider()")
 ids.journey.onclick()
 assert(!ids.contents.innerHTML.includes('id="rideLeave"'))
 assert.equal(state('panel'),'passenger')
 console.log('Player Experience 06 · Journey, timetable, live seat, exit and explicit pause at',calls,'open-door departures. Connection returns',links,'· moving exit suppressed.')
}
