const assert=require('node:assert/strict')
const fs=require('node:fs')
module.exports=function throughRuns(step){
 const [routes,index]=step('streetcarFixture.args')
 const trams=routes.filter(r=>r.tram)
 const phase=step('phaseMap'),run=step('streetcarRuns'),pose=step('streetcarPose')
 const used=new Set(),out=[]
 assert.equal(trams.length,10)
 assert(!phase.graph.links['car-viaduct-1'])
 for(const r of trams){
  const t=r.trip
  assert(!t.error,r.line+' '+t.error)
  assert(t.length>7*5280&&t.length<12*5280)
  assert(t.offset>5280&&t.feet-t.offset-r.test.feet>5280)
  assert.equal(t.to[0],r.name.split(' · ')[1])
  let prev,prior
  for(const link of t.links){
   used.add(link.id)
   assert(index.has(link.id)&&link.end>link.start)
   if(prev)assert.deepEqual(prev,link.points[0])
   prev=link.points.at(-1)
  }
  // March a vehicle along the same arc-length path used in playback.
  // Require finite positions, no jumps or abrupt heading reversals.
  for(let i=0;i<=Math.ceil(t.length/2);i++){
   const p=pose(t,Math.min(t.length,i*2))
   assert(p.xy.every(Number.isFinite)&&Number.isFinite(p.heading))
   if(prior){
    assert(Math.hypot(p.xy[0]-prior.xy[0],p.xy[1]-prior.xy[1])<=2.00001)
    assert(Math.cos((p.heading-prior.heading)*Math.PI/180)>.85)
   }
   prior=p
  }
  assert.deepEqual(prior.xy,prev)
  assert.deepEqual(pose(t,0).xy,t.links[0].points[0])
  assert.equal(t.links.some(l=>l.rail),Number(r.line)>=10)
  const stops=r.test.stops.map(s=>({id:s.id,name:s.name,street:s.streetId,centerlineFt:t.offset+s.at}))
  out.push({line:r.line,from:t.from,to:t.to,note:t.note,feet:t.length,track:t.track,links:t.links,stops})
 }
 for(const road of phase.extensions.roads)assert(used.has(road.id),road.id)
 function breaks(key,change){
  const features=new Map(index),copy=trams.map(r=>({...r}))
  if(change)change(features)
  else features.delete(key)
  run(copy,features,phase)
  return copy.filter(r=>r.trip.error).map(r=>r.line).join(',')
 }
 assert.equal(breaks('car-viaduct-1'),'10,11,12,14,16,17,18')
 assert.equal(breaks('car-parry-1'),'11,14,16,17,18')
 assert.equal(breaks('car-belmont-9'),'1')
 const id='estimate-0a11a8690c9e9e'
 assert.equal(breaks(id,m=>m.set(id,{...m.get(id),paths:[[[0,0],[1,1]]]})),'3,4')
 if(process.env.DALLAS_TRAM_EXPORT)fs.writeFileSync(process.env.DALLAS_TRAM_EXPORT,JSON.stringify({
  schema:'dallas1947/streetcar-runs/1',revision:step('snapshot.revision'),date:phase.extensions.asOf,
  assumptions:'Estimated through-runs. D35 and provisional connections. No timetable or implied service day.',
  units:'Survey feet, east and south. Track rows are x, y, distance. Stops are on the unrounded link chain.',
  routes:out
 }))
 console.log('Through-runs passed · '+used.size+' shared features · 10 arrivals · broken links rejected')
}
