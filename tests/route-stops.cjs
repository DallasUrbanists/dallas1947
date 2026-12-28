const assert=require('node:assert/strict')
const fs=require('node:fs')

module.exports=function checkStops(step){
 const [routes,index]=step('streetcarFixture.args')
 const advance=step('advanceTransit'),pose=step('streetcarPose')
 const ids=new Set(),platforms=new Set(),out=[]
 let feeders=0
 for(const r of routes){
  const {trip,calls}=r
  assert.equal(trip.calls,calls)
  assert(calls.length>r.stops.length)
  assert.deepEqual(calls.filter(s=>!s.outer),r.stops)
  for(const [i,s] of calls.entries()){
   assert.equal(s.ordinal,i+1)
   assert.equal(index.get(s.id),s)
   assert(!ids.has(s.id))
   ids.add(s.id)
   assert(s.at>0&&s.at<trip.length)
   assert(!i||s.at>calls[i-1].at)
   const {xy}=pose(trip,s.at)
   if(s.outer){
    platforms.add(s.platform)
    if(s.feeder)feeders++
    assert(s.platform.members.every(o=>o.outer&&o.name===s.name&&
     Math.hypot(o.center[0]-s.center[0],o.center[1]-s.center[1])<2))
    assert.equal(s.checks.length,0)
    assert(Math.hypot(s.center[0]-xy[0],s.center[1]-xy[1])<.01)
    assert(index.get(s.on).type==='street'&&index.get(s.cross).type==='street')
    assert(!/Viaduct/.test(index.get(s.streetId).name))
    assert(!['R11-051','bus-west-1','bus-south-13'].includes(s.streetId))
    assert(s.note.includes('D35')&&s.note.includes('unverified'))
   }
   out.push({line:r.line,id:s.id,name:s.name,order:s.ordinal,at:s.at,xy,mode:r.mode,
    source:s.outer?'estimate':'Downtown',platform:s.platform.members.map(p=>p.id).sort()[0],
    street:s.streetId,on:s.on,cross:s.cross,feeder:s.feeder,note:s.note})
  }
  // A frame longer than a block must still stop at the first visit.
  const car={trip,station:0}
  let visited=0
  for(let frame=0;frame<3000&&car.station<trip.length;frame++){
   const prior=car.station
   advance(car,frame%2?100:75,1300)
   assert(car.station>=prior)
   if(car.hold===420){
    assert.equal(car.station,calls[visited++].at)
    advance(car,100,1300)
    assert.equal(car.station,calls[visited-1].at)
   }
  }
  assert.equal(visited,calls.length)
  assert.equal(car.station,trip.length)
  car.station=0
  advance(car,100,1e6)
  assert.equal(car.station,calls[0].at)
 }
 assert.equal(ids.size,870)
 assert.equal(platforms.size,530)
 assert.equal(feeders,30)
 if(process.env.DALLAS_STOP_EXPORT)fs.writeFileSync(process.env.DALLAS_STOP_EXPORT,
   JSON.stringify({revision:step('snapshot.revision'),units:'survey feet',calls:out}))
 console.log('Stop playback passed · 870 visits, 530 outer positions, 30 transfer references')
}
