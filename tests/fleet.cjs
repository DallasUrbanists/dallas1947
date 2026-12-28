const assert=require('node:assert/strict')
module.exports=function verifyFleet(step){
 const build=step('fleetNetwork'),day=step('fleetDay'),at=step('fleetAt')
 const lines=build(step('streetcarFixture.args[0]'))
 assert.equal(lines.length,35)
 assert.equal(lines[0].pair,6)
 assert.equal(lines[15].pair,2)
 assert.notDeepEqual(lines[19].trip.track,lines[22].trip.track)
 const report={revision:step('snapshot.revision'),lines:lines.map(({trip,service,...l})=>({...l,feet:trip.length,minutes:service.intervals,departures:service.starts.length})),scenarios:[]}
 for(const full of [true,false]){
  const d=day(lines,full),units={},served=new Set(),events=[]
  assert.equal(new Set(d.starts.map(s=>s.line.n)).size,full?35:30)
  for(const b of d.fleet){
   units[b.mode]=(units[b.mode]||0)+1
   assert(!at(b,b.ready))
   for(const [i,l] of b.legs.entries()){
    const {line,start,end,back}=l
    assert.equal(line.mode,b.mode)
    const p=at(b,start),q=at(b,end)
    assert(p&&q&&end>start)
    assert.equal(q.state,'Recovering')
    assert.equal(at(b,end+299).state,'Recovering')
    if(i){
     const prev=b.legs[i-1]
     assert(prev.end+300<=start)
     const last=at(b,prev.end)
     assert(Math.hypot(...p.xy.map((x,k)=>x-last.xy[k]))<.11)
    }
    if(!back){
     const id=line.n+'-'+start
     assert(!served.has(id));served.add(id)
    }
    events.push([b.id,line.n,start,end,back])
    let prior=p.station
    for(let t=start;t<end;t+=60){
     const s=at(b,t)
     assert([...s.xy,s.heading].every(Number.isFinite))
     assert(back?s.station<=prior:s.station>=prior)
     prior=s.station
    }
   }
  }
  assert.equal(served.size,d.starts.length)
  assert(units.Streetcar<251&&units.Bus<248&&units['Trolley coach']<30)
  const noon=d.fleet.map(b=>at(b,43200)).filter(Boolean)
  console.log('Fleet',full,units,served.size,events.length,noon.length,d.end)
  report.scenarios.push({full,units,scheduled:served.size,events,end:d.end})
 }
 if(process.env.DALLAS_FLEET_EXPORT)require('node:fs').writeFileSync(process.env.DALLAS_FLEET_EXPORT,JSON.stringify(report))
}
