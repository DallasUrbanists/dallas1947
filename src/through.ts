// Passenger operations use metric stations throughout. Convert back to
// legacy street coordinates only for collision, character and camera APIs.
const belmont=localRoutes.find(r=>r.line==='1')
for(const [i,compiled] of THROUGH.entries()){
 const old=compiled.inbound?null:localRoutes.find(x=>x.line===compiled.line)
 const index=old?.index??localRoutes.length
 const r={...LOCAL_DATA.fleet[compiled.kind||'tram'],kind:'tram',...old,...compiled,index,through:true,
  path:old?.path??(i===1?belmont.path.slice().reverse():null),
  ids:old?.ids??'D35 · D250',confidence:old?.confidence??'Modeled',
  note:old?.note??'Dallas Railway & Terminal.'}
 localRoutes[index]=r
 for(const q of r.stops){
  const p=localAlong(r.points,q.s),platform=world(p,r.kind!=='tram'?4.65:/^(Harwood|Ervay) &/.test(q.name)?5.8:q.name==='St. Paul & Pacific'?6.15:7.25,r.door)
  if(r.kind!=='tram'){
   const lane=fromMetres(p)
   if(lane.x>=-91&&lane.x<=extent.east&&lane.z>=extent.south&&lane.z<=extent.north&&Math.abs(cos(p.yaw))>.995){
    const x=col(lane.x),seg=section(0,x,Math.floor(lane.z/88)),right=cos(p.yaw)>0
    if(seg?.active){
     const offset=right?(seg.cr+seg.pr)*.5:-(seg.cl+seg.pl)*.5
     platform.x=station(0,x)+offset
    }
   }
  }
  const side=fromMetres(platform),door=fromMetres(world(p,r.width/2,r.door))
  Object.assign(q,fromMetres(p),{yaw:p.yaw,platform,sideX:side.x,sideZ:side.z,doorX:door.x,doorZ:door.z})
 }
}
// The compiler emits consecutive operating pairs, including same-number returns.
const cityLines=THROUGH.map(c=>localRoutes.find(r=>r.line===c.line&&!!r.inbound===!!c.inbound))
const streetcars=cityLines.filter(r=>r.kind==='tram'),roadLines=cityLines.filter(r=>r.kind!=='tram')
const pairRoutes=streetcars.slice(0,2)
// Let vehicles using the same curb finish boarding before another
// service takes up its layover, including the shared Lamar departure.
for(const r of roadLines){
 const p=r.stops[0].platform
 const shared=roadLines.filter(a=>Math.hypot(a.stops[0].platform.x-p.x,a.stops[0].platform.z-p.z)<10)
 r.berthTimes=r.days.map((_,day)=>shared.flatMap(a=>a.days[day]).sort((a,b)=>a-b))
}
for(const r of cityLines)r.covered=r.days.map(()=>new Set())
for(const [i,r] of cityLines.entries()){
 const mate=cityLines[i^1]
 r.partner=mate.index
 // Each return departure is assigned once. A minimum recovery follows
 // the physical terminal turn. Extra cars enter or finish at the terminals.
 r.links=r.days.map((starts,day)=>{
  const next=mate.days[day],links=new Map()
  let i=0
  for(const s of starts){
   while(i<next.length&&next[i]<s+r.duration+30)i++
   if(i<next.length&&next[i]-s-r.duration<=1200&&(!i||next[i-1]<s+r.duration+30)){
    mate.covered[day].add(next[i])
    links.set(s,next[i++])
   }
  }
  return links
 })
}
function throughPose(r,age){
 const last=r.stops.length-1
 let stop=0,end=last+1
 while(stop<end){
  const mid=(stop+end)>>1
  if(age>=r.stops[mid].departure)stop=mid+1
  else end=mid
 }
 const turning=stop>last
 const q=r.stops[Math.min(stop,last)],open=!turning&&age>=q.arrival
 let s=q.s
 if(!open&&stop){
  const a=r.legs[stop-1],t=clamp(age-a.from,0,a.duration)
  const i=clamp(localSearch(a.clock,t)-1,0,a.clock.length-2),dt=t-a.clock[i]
  s=a.s0+a.ds*i+dt*(a.speed[i]+.5*dt*(a.speed[i+1]-a.speed[i])/(a.clock[i+1]-a.clock[i]))
 }
 const p=localAlong(r.points,s)
 return {...fromMetres(p),yaw:p.yaw,s,open,stop:Math.min(stop,last),turning,final:stop>=last,
  left:turning?r.duration-age:(open?q.departure:q.arrival)-age}
}
function throughTraffic(out,r,t,day){
 const mate=localRoutes[r.partner]
 for(let shift=t<r.duration+1200?-1:0;shift<=0;shift++){
  const serviceDay=localDay(day,shift),calendar=serviceDay===3?2:serviceDay
  const starts=r.days[calendar],links=r.links[calendar],at=t-shift*86400
  const assigned=r.covered[calendar]
  for(let i=localSearch(starts,at+30)-1;i>=0&&starts[i]>at-r.duration-1201;i--){
   const start=starts[i],age=at-start,back=links.get(start)
   if(age<0&&assigned.has(start))continue
   if(age>=r.duration&&(back==null||at>=back))continue
   // Keep the platform clear until the preceding car has departed.
   const slots=mate.berthTimes?.[calendar]??mate.days[calendar]
   const previous=back!=null?slots[localSearch(slots,back)-2]:null
   const delay=Math.max(0,(previous??0)+14-start-r.duration)
   const turning=r.legs.at(-1)
   const elapsed=age<turning.from?age:turning.from+(age-turning.from)*turning.duration/(turning.duration+delay)
   const waiting=age>=r.duration+delay,sign=waiting?mate:r
   const v=waiting?throughPose(mate,at-back):throughPose(r,elapsed)
   const q=sign.stops[v.stop],door=v.open?{x:q.doorX,z:q.doorZ}:world(v,r.width/2,r.door)
   const clockAge=waiting?at-back:elapsed
   const edge=sign.crossings?.find(c=>c.exit&&c.seconds>=clockAge)
   const nextKey=back!=null?localKey(mate,back):null
   const key=waiting?nextKey:localKey(r,start)
   out.push({...v,key,nextKey:waiting?null:nextKey,route:sign.index,line:sign.line,kind:sign.kind,
    serviceDay:waiting?localDay(serviceDay,Math.floor(back/86400)):serviceDay,age:clockAge,elapsed:clockAge,exitIn:edge?edge.seconds-clockAge:Infinity,returnName:edge?.returns[0]?.name,
    destination:sign.destination,name:v.turning?mate.destination:q.name,
    doorX:door.x,doorZ:door.z,sideX:q.sideX,sideZ:q.sideZ,load:Math.round(r.capacity*localFlow(t,day)*.76),
    capacity:r.capacity,half:r.half,width:r.width,door:r.door,floor:r.floor,truck:r.truck})
  }
 }
}
