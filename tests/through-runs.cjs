const assert=require('node:assert/strict')
const fs=require('node:fs')
module.exports=function throughRuns(step){
 const [routes,index]=step('streetcarFixture.args')
 for(const road of [false,true]){
  const fleet=routes.filter(r=>r.tram!==road)
  const phase=step('phaseMap'),run=step('streetcarRuns'),pose=step('streetcarPose')
  const used=new Set(),out=[]
  assert.equal(fleet.length,road?8:10)
  assert(!phase.graph.links['car-viaduct-1'])
  for(const r of fleet){
   const t=r.trip
   assert(!t.error,r.line+' '+t.error)
   assert(t.length>({16:6.64,17:4.94,18:4.44,27:2.48,31:2.84}[r.line]??(road?3:7))*5280&&t.length<12*5280)
   if(road){
    assert([t.from[0],t.to[0]].includes(r.name.split(' · ')[1]))
    assert(t.length-r.test.feet>5280)
    assert(t.links.every(l=>index.get(l.id).type==='street'))
    assert.equal(t.mode,[24,34].includes(+r.line)?'Trolley coach':'Bus')
    assert.equal(t.links.some(l=>l.street==='Houston St Viaduct'),[20,22,23].includes(+r.line))
    assert(r.test.stops.every((s,i,a)=>s.offset<=40&&(!i||s.at>a[i-1].at)))
   }else{
    if([17,18].includes(+r.line))assert(t.offset===0&&t.feet-r.test.feet>3*5280)
    else assert(t.offset>5280&&t.feet-t.offset-r.test.feet>5280)
    assert.equal(t.to[0],r.name.split(' · ')[1])
   }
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
   assert.equal(t.links.some(l=>l.rail),[10,11,12,14,16].includes(+r.line))
   const stops=r.downtown.map(s=>({id:s.id,name:s.name,street:s.streetId,stationFt:s.at}))
   out.push({line:r.line,from:t.from,to:t.to,note:t.note,feet:t.length,track:t.track,links:t.links,stops})
  }
  const data=road?phase.bus:phase.extensions
  const retired=['car-junius-11','car-junius-13','car-park-10','car-park-4','car-park-6','car-park-8','car-park-9','bus-gaston-2','bus-lake-10','bus-lake-8','bus-skill-5','car-forney-1','car-hampton-2','car-hampton-4','car-hampton-6','car-mount-1','car-second-5','car-second-7','bus-capitol-11','bus-west-18','bus-elmWest-1','bus-west-1','bus-swiss-3','car-belmont-5','car-myrtle-4','car-myrtle-14']
  for(const item of data.roads)assert.equal(used.has(item.id),!retired.includes(item.id),item.id)
  if(road)for(const id of ['R11-051','R11-052',...retired])assert(!used.has(id))
  function breaks(key,change){
   const features=new Map(index),copy=fleet.map(r=>({...r}))
   if(change)change(features)
   else features.delete(key)
   run(copy,features,phase)
   return copy.filter(r=>r.trip.error).map(r=>r.line).join(',')
  }
  if(road){
   assert.equal(breaks('p47-pacific'),'20,22,23')
   assert.equal(breaks('p47-beacon'),'20,22')
   assert.equal(breaks('bus-south-13'),'20,22,23')
   assert.equal(breaks('bus-ross-4'),'24,34')
   assert.equal(breaks('p45-west'),'35')
   assert.equal(breaks('p46-hawkins'),'31')
   assert.equal(breaks('east-worth'),'')
   assert.equal(breaks('estimate-4067f343a65d56'),'27')
   assert.equal(breaks('restore-71f6d179a52a5c'),'31')
   assert.equal(breaks(null,m=>m.set('p45-west',{...m.get('p45-west'),type:'rail'})),'35')
   assert.equal(phase.graph.coaches.stats.groups,1)
  }else{
   assert.equal(breaks('p47-seventh'),'16')
   assert.equal(breaks('p47-haskell'),'11,14')
   assert.equal(breaks('p47-second'),'10,12')
   assert.equal(breaks('p47-lindsley'),'17')
   assert.equal(breaks('car-viaduct-1'),'10,11,12,14,16')
   assert.equal(breaks('car-parry-1'),'11,14,17,18')
   assert.equal(breaks('car-belmont-9'),'1')
   assert.equal(breaks('p46-exline'),'1')
   assert.equal(breaks('p46-bryan'),'1')
   for(const street of ['p48-bowen','p48-columbia','p48-cole','p48-mckinney','east-beacon']){
    assert.equal(breaks(street),'3,4')
   }
   assert.equal(breaks('p48-emery'),'16')
   assert.equal(breaks('east-henderson'),'')
   const id='estimate-0a11a8690c9e9e'
   assert.equal(breaks(id,m=>m.set(id,{...m.get(id),paths:[[[0,0],[1,1]]]})),'3,4')
  }
  const file=road?process.env.DALLAS_BUS_EXPORT:process.env.DALLAS_TRAM_EXPORT
  if(file)fs.writeFileSync(file,JSON.stringify({
   schema:road?'dallas1947/coach-runs/1':'dallas1947/streetcar-runs/1',revision:step('snapshot.revision'),date:data.asOf,
   assumptions:'Estimated through-runs. D35 and provisional connections. No timetable or implied service day.',
   units:'Survey feet, east and south. Track rows are x, y, distance. Stops use running distance.',
   routes:out
  }))
  console.log((road?'Coaches':'Streetcars')+' passed · '+used.size+' features · '+out.length+' arrivals · broken links rejected')
 }
}
