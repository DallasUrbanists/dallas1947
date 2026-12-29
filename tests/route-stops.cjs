const assert=require('node:assert/strict')
const fs=require('node:fs')

module.exports=function checkStops(step){
 const [original,index]=step('streetcarFixture.args')
 const routes=step('streetcarFixture.all')
 assert.equal(routes.length,35)
 assert.equal(original.length,18)
 assert.equal(routes.filter(r=>r.extension).length,17)
 const advance=step('advanceTransit'),pose=step('streetcarPose')
 const ids=new Set(),platforms=new Set(),out=[]
 const board=[]
 const time=step('sundayTime')
 assert.equal(time(86400),'12:00 am Mon')
 assert.equal(time(43200),'12:00 pm')
 for(const r of routes){
  const {starts,intervals,duration,calls,mph,dwell}=r.sunday
  assert.equal(calls.length,r.calls.length)
  assert(calls.at(-1)<duration)
  assert(calls.every((x,i)=>x>(calls[i-1]||0)))
  assert(starts[0]>=21600&&starts.at(-1)<86400)
  assert.equal(intervals.length,4)
  starts.forEach((x,i)=>{
   if(i)assert.equal(x-starts[i-1],60*intervals[[32400,64800,79200].filter(t=>starts[i-1]>=t).length])
  })
  board.push({trial:step("trialSigns").includes(+r.line),pattern:r.sunday.pattern,line:r.line,name:r.name,mode:r.mode,from:r.trip.from[1],to:r.trip.to[1],
   mph,dwell,starts,intervals,duration,stops:r.calls.map((s,i)=>({id:s.id,name:s.name,departure:calls[i]}))})
 }
 assert.equal(new Set(board.map(x=>x.line)).size,35)
 for(const [mode,limit] of Object.entries({'Streetcar':251,'Trolley coach':30,Bus:248})){
  const events=board.filter(r=>r.mode===mode).flatMap(r=>r.starts.flatMap(t=>[[t,1],[t+r.duration+300,-1]]))
  let active=0,peak=0
  for(const [,d] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]))peak=Math.max(peak,active+=d)
  assert(active===0&&peak>0&&peak<limit)
  console.log(mode,'peak directions plus 5 min recovery',peak)
 }
 if(process.env.DALLAS_SUNDAY_EXPORT)fs.writeFileSync(process.env.DALLAS_SUNDAY_EXPORT,
  JSON.stringify({revision:step('snapshot.revision'),scenario:'Illustrative Sunday',date:'1947-03-02',
   units:'Dallas seconds from midnight for starts, elapsed seconds for stops and duration, minutes for intervals',board}))
 let feeders=0
 for(const r of routes){
  const {trip,calls}=r
  assert.equal(trip.calls,calls)
  assert(calls.length>r.downtown.length)
  assert.deepEqual(calls.filter(s=>!s.outer),r.downtown)
  for(const [i,s] of calls.entries()){
   assert.equal(s.ordinal,i+1)
   assert.equal(index.get(s.id),s)
   assert(!ids.has(s.id))
   ids.add(s.id)
   assert(s.at>0&&s.at<trip.length)
   assert(!i||s.at>calls[i-1].at)
   const {xy}=pose(trip,s.at)
   if(r.extension){
    assert.equal(s.checks.length,0)
    assert.equal(index.get(s.on).type,'street')
    assert(step('phaseStreetPaths')(index.get(s.on),false).length)
    assert(Number.isInteger(s.cross)||index.get(s.cross).type==='street')
    assert(!/Viaduct|Freeway/.test(index.get(s.on).name))
    assert(s.note.includes('unverified'))
    assert(s.platform.members.every(m=>m.name===s.name&&step('tramFeet')(pose(m.parent.trip,m.at).xy,s.center)<12))
    assert(Math.hypot(s.center[0]-xy[0],s.center[1]-xy[1])<.01)
   }else if(s.outer){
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
    reference:s.ref,source:r.extension?'estimate':s.outer?'estimate':'Downtown',platform:s.platform.members.map(p=>p.id).sort()[0],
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
 assert.equal(ids.size,1275)
 assert.equal(out.filter(s=>s.reference==='court').length,2)
 assert.equal(out.filter(s=>s.line==='32').length,15)
 assert(out.some(s=>s.line==='2'&&s.name==='Seventh & Bishop'&&s.reference==='42'))
 assert(out.some(s=>s.line==='6'&&s.name==='Bryan & Fitzhugh'&&s.reference==='43'))
 assert.equal(platforms.size,533)
 assert.equal(feeders,24)
 if(process.env.DALLAS_STOP_EXPORT)fs.writeFileSync(process.env.DALLAS_STOP_EXPORT,
   JSON.stringify({revision:step('snapshot.revision'),units:'survey feet',calls:out}))
 console.log('Stop playback passed · 1275 visits across 35 signs')
}
