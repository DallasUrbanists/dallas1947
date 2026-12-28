const assert=require('node:assert/strict')
module.exports=function verifyFleet(step){
 const build=step('fleetNetwork'),day=step('fleetDay'),at=step('fleetAt')
 const lines=build(step('streetcarFixture.all'))
 assert.equal(lines.length,35)
 assert.equal(lines[0].pair,6)
 assert.equal(lines[15].pair,2)
 assert.notDeepEqual(lines[19].trip.track,lines[22].trip.track)
 // Every intermediate visit has the same distance and clock in the
 // published timetable, single-route player and fleet simulation.
 const trials=[13,18,19,30,32]
 assert.deepEqual(Array.from(lines.filter(l=>l.trial),l=>l.n),trials)
 const baseline=day(lines)
 assert.equal(baseline.starts.length,1716)
 const sources=step('sundaySources')
 for(const n of trials){
  const l=lines[n-1]
  assert.equal(l.review.sunday,n===18?'unlikely':'unknown')
  assert(l.review.refs.length>=2&&l.review.refs.every(id=>sources[id][1].startsWith('https://')))
  const test=day(lines,n)
  assert.equal(test.starts.length,baseline.starts.length+l.service.starts.length)
  for(const schedule of [baseline,test]){
   const allowed=sign=>!trials.includes(sign)||(schedule===test&&sign===n)
   assert(schedule.starts.every(s=>allowed(s.line.n)))
   assert(schedule.fleet.every(bus=>bus.legs.every(leg=>allowed(leg.line.n))))
  }
 }
 // Exercise every service date against the same paths, calls and operating rules.
 const dates=step('serviceDates'),clock=step('serviceTime'),weekend={}
 for(const [key,plan] of Object.entries(dates)){
  const routes=build(step('streetcarFixture.all'),key)
  const {starts,fleet,end}=day(routes,true),vehicles={},seen=new Set(),events=[]
  assert.equal(new Set(starts.map(x=>x.line.n)).size,35)
  assert.equal(clock(86400,key),'12:00 am '+plan.next)
  assert.equal(day(routes,false).starts.filter(x=>x.line.trial).length,0)
  let timedCalls=0,afterMidnight=0
  for(const bus of fleet){
   vehicles[bus.mode]=(vehicles[bus.mode]||0)+1
   let prior
   for(const leg of bus.legs){
    const {start,end,back,line}=leg
    events.push([bus.id,line.n,start,end,back])
    assert.equal(line.mode,bus.mode)
    if(prior){
     assert(start>=prior.end+300)
     const a=at(bus,prior.end),b=at(bus,start)
     assert(Math.hypot(a.xy[0]-b.xy[0],a.xy[1]-b.xy[1])<.11)
    }
    prior=leg
    assert.equal(at(bus,end).state,'Recovering')
    if(back)continue
    assert(line.service.starts.includes(start))
    assert.equal(end-start,line.service.duration)
    if(end>=86400)afterMidnight++
    const id=line.n+'-'+start
    assert(!seen.has(id));seen.add(id)
    for(const [j,offset]of line.service.calls.entries()){
     assert.equal(at(bus,start+offset-1).stop,line.trip.calls[j].name)
     timedCalls++
    }
   }
  }
  assert.equal(seen.size,starts.length)
  assert(afterMidnight>0)
  assert(vehicles.Streetcar<=251&&vehicles.Bus<=248&&vehicles['Trolley coach']<=30)
  const board=routes.map(({n,name,service:s,from,to,mode,trial,trip})=>{
   const reference=lines[n-1].service
   assert.deepEqual(s.calls,reference.calls)
   assert.equal(s.duration,reference.duration)
   assert(s.starts.length>0&&s.starts.at(-1)<86400)
   assert(s.starts.some(t=>t>=43200))
   assert.equal(s.pattern==='limited',key!=='sun'&&[18,32].includes(n))
   s.starts.forEach((t,i)=>{if(i)assert(t>s.starts[i-1])})
   for(const [k,[a,b]] of plan.bands.entries()){
    const within=s.starts.filter(t=>t>=a*60&&t<b*60),h=s.intervals[k]
    assert.equal(within.length,h?(b-a)/h:0)
    within.slice(1).forEach((t,i)=>assert.equal(t-within[i],60*h))
   }
   return {n,name,from,to,mode,trial,...s,stops:trip.calls.map(c=>c.name)}
  })
  weekend[key]={...plan,board,events,end,vehicles,starts:seen.size,afterMidnight,timedCalls}
  console.log('All signs',key,vehicles,seen.size,timedCalls,afterMidnight)
 }
 assert(weekend.fri.starts>weekend.sat.starts&&weekend.sat.starts>weekend.sun.starts)
 if(process.env.DALLAS_WEEKEND_EXPORT)require('node:fs').writeFileSync(process.env.DALLAS_WEEKEND_EXPORT,JSON.stringify(weekend))
 const starts=day(lines,true)
 for(const l of lines){
  const bus=starts.fleet.find(b=>b.legs.some(a=>!a.back&&a.line===l))
  const leg=bus.legs.find(a=>!a.back&&a.line===l)
  const {service:s,trip:t}=l
  assert.equal(s.calls.length,t.calls.length)
  for(const [j,stop] of t.calls.entries()){
   const depart=leg.start+s.calls[j]
   for(const instant of [depart-s.dwell,depart-.01]){
    const state=at(bus,instant)
    assert.equal(state.state,'At stop')
    assert.equal(state.stop,stop.name)
    assert(Math.abs(state.station-stop.at)<.001)
   }
   assert.equal(at(bus,depart).state,'In service')
  }
  const last=l.service.starts.at(-1)
  assert.equal(l.service.starts.filter(t=>t===last).length,1)
 }
 for(const b of starts.fleet)for(const a of b.legs)if(a.back)
  assert.equal(at(b,a.start+(a.end-a.start)/2).state,'Returning')
 const geo=step('fleetGeometry')
 assert.equal(geo.plaza.length,5)
 assert.equal(new Set(geo.links.map(l=>l.id)).size,geo.links.length)
 for(const {n,trip} of lines){
  const c=geo.checks[n]
  assert(c.samples>=trip.length-8 && Math.abs(c.length-trip.length)<.001,'Recheck swept body '+n)
  assert(trip.track.every(([x,y,d],i)=>Number.isFinite(x+y+d)&&(!i||trip.track[i-1][2]<d)))
 }
 for(const link of geo.links){
  assert(link.lines.length&&link.lines.every(n=>lines[n-1]))
  assert(link.method!=='fit'||link.gis.length>0)
  assert(link.method!=='rail'||link.lines.every(n=>lines[n-1].mode==='Streetcar'))
 }
 const near=(n,x,y,r=15)=>lines[n-1].trip.track.some(([a,b])=>Math.hypot(x-a,y-b)<r)
 const changes=step('review47')
 assert.equal(Object.keys(changes).length,20)
 for(const n of Object.keys(changes)){
  const l=lines[n-1]
  assert(l.note&&l.from&&l.to&&changes[n][0]>0)
 }
 for(const [n,x,y] of [[2,12089,11036],[5,3171,-9770],[7,6644,4189],[8,-2896,-16048],
  [9,1296,-12023],[15,3171,-9770],[16,12089,11036],[21,3538,4193],[26,-7592,-15004],
  [29,-16392,-20966],[33,-13574,8086]])assert(near(n,x,y),'terminal '+n)
 assert(!near(7,11893,9260)&&!near(3,3956,-25142))
 assert(near(5,-1450,159,42)&&!near(15,-1450,159,42))
 assert(near(25,-8469,-26134,42))
 assert(near(32,-473,-9428,42))
 assert.equal(geo.links.find(l=>l.id==='p48-throck').width,32)
 assert.deepEqual(Array.from(geo.links.find(l=>l.id==='p48-state').lines),[5,15])
 assert(near(27,-901,-1412)&&near(27,-834,-1145,19))
 assert(near(31,-2475,-449)&&near(31,3296,-1887,19))
 assert(near(35,-3025,-309)&&near(35,-3393,-143)&&near(35,-7187,1027))
 const [main,elm,commerce]=['main','elm','commerce'].map(k=>geo.plaza.find(p=>p.id==='plaza-'+k))
 assert.equal(main.flow,'both')
 assert.equal(elm.flow,'west')
 assert.equal(commerce.flow,'east')
 const base=step('phaseMap.graph'),idx=step('streetcarFixture.args[1]')
 const graph=step('plazaNetwork')(base,idx)
 const {links,direction}=graph
 assert(base.links['R11-051']&&!links['R11-051'])
 const from=id=>links[id][0][0],to=id=>links[id].at(-1)[1]
 const north='estimate-be0b0086b40be0',south='estimate-5c72ef783534a3',middle='estimate-787f535c532fd1'
 assert.equal(from(elm.id),to('dt-houston-main-elm'))
 assert.equal(to(elm.id),to(north))
 assert.equal(from(main.id),to('dt-houston-commerce-main'))
 assert.equal(to(main.id),to(middle))
 assert.equal(from(middle),links[north][0][1])
 assert.equal(from(commerce.id),to(south))
 assert.equal(to(commerce.id),from('dt-houston-commerce-main'))
 assert.equal(to('plaza-in'),from(south))
 assert.equal(from('plaza-in'),to('plaza-west'))
 assert.equal(from(north),to('plaza-west'))
 assert.equal(from('plaza-west'),from('bus-west-3'))
 assert.equal(direction[elm.id],1)
 assert.equal(direction[north].at(-1),-1)
 assert.equal(direction[main.id],undefined)
 assert.equal(direction[south],1)
 assert.equal(direction[commerce.id],1)
 const reach=step('streetNetwork')({...step('phaseMap'),graph},idx)
 for(const mode of ['drive','walk']){
  const t=reach.test(mode)
  for(const id of ['restore-a95c1ead66bdc7','restore-d13b4f4e3cbb7d',...geo.plaza.map(p=>p.id)])assert(t.streets.has(id),id)
  console.log(mode,t.share,t.feet/5280)
 }
 if(process.env.DALLAS_TRACK_EXPORT)require('node:fs').writeFileSync(process.env.DALLAS_TRACK_EXPORT,JSON.stringify(lines.map(l=>l.trip.track)))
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
