// Station a rail path against all ring edges. Classify the intervals, so
// tangencies, duplicate vertices and brief excursions do not confuse entry
// with exit. Stations are metric, intersections are in north-up Atlas feet.
function railCrossings(points,rings,inside){
 const cuts=[points[0].s,points.at(-1).s]
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],[x,y]=atlasFeet(a),[X,Y]=atlasFeet(b)
  const dx=X-x,dy=Y-y
  for(const r of rings)for(let j=0,k=r.length-2;j<r.length;k=j,j+=2){
   const u=r[k]-x,v=r[k+1]-y,h=r[j]-r[k],w=r[j+1]-r[k+1],det=dx*w-dy*h
   if(!det)continue
   const t=(u*w-v*h)/det,l=(u*dy-v*dx)/det
   if(t>=0&&t<=1&&l>=0&&l<=1)cuts.push(mix(a.s,b.s,t))
  }
 }
 cuts.sort((a,b)=>a-b)
 const result=[]
 let last
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i]
  if(b-a<1e-6)continue
  const within=inside(atlasFeet(localAlong(points,(a+b)/2))).inside
  if(last!=null&&last!==within)result.push({s:a,exit:!within})
  last=within
 }
 return result
}
function electricStation(profile,time){
 const m=profile.legs.find(a=>time<=a.from+a.duration)||profile.legs.at(-1)
 const t=clamp(time-m.from,0,m.duration)
 const i=clamp(localSearch(m.clock,t)-1,0,m.clock.length-2)
 const dt=t-m.clock[i],acc=(m.speed[i+1]-m.speed[i])/(m.clock[i+1]-m.clock[i])
 return profile.s0+m.s0+i*m.ds+dt*(m.speed[i]+.5*dt*acc)
}
const electricLines=DENISON.map((data,i)=>{
 // Append the southern pair after the older route keys. Stored coach
 // and railroad passenger sessions must continue to select the same car.
 const south=i>=2,terminal=south?'Waco':'Denison'
 const index=localRoutes.length+i+(south?COACHES.routes.length+RAIL.routes.length:0)
 const r={...data,index,line:'TE',kind:'tram',south,terminal,inbound:data.back,destination:data.back?'Dallas':terminal,
  electricRail:true,through:true,half:7.18,truck:4.35,width:2.42,door:5.74,floor:.92,capacity:56}
 const base=r.stops[r.first].s
 r.motion.s0=base
 for(const p of r.points)p.ref=p.s+=base
 r.crossings=railCrossings(r.points,DALLAS_RINGS,cityLimit)
 for(const c of r.crossings){
  let lo=0,hi=r.motion.duration
  for(let k=0;k<36;k++){
   const t=(lo+hi)/2
   if(electricStation(r.motion,t)<c.s)lo=t
   else hi=t
  }
  c.seconds=hi
 }
 const q=r.stops[r.back?r.stops.length-1:0],p=localAlong(r.points,q.s)
 const side=fromMetres(world(p,2.64,r.door))
 Object.assign(q,{yaw:p.yaw,sideX:side.x,sideZ:side.z})
 r.platform=q
 for(const call of r.stops.filter(a=>a.localCall)){
  const at=localAlong(r.points,call.s),platform=world(at,3.18,r.door)
  const side=fromMetres(platform)
  Object.assign(call,{platform,yaw:at.yaw,sideX:side.x,sideZ:side.z,inside:cityLimit(atlasFeet(platform)).inside})
  if(!call.inside)throw Error('Check interurban platform '+call.name)
 }
 for(const edge of r.crossings.filter(c=>c.exit)){
  const p=localAlong(r.points,edge.s)
  edge.returns=r.stops.filter(a=>a.localCall&&a.inside).sort((a,b)=>Math.hypot(a.platform.x-p.x,a.platform.z-p.z)-Math.hypot(b.platform.x-p.x,b.platform.z-p.z))
 }
 return r
})
const denisonRoutes=electricLines.slice(0,2),wacoRoutes=electricLines.slice(2)
function operatingLine(i){
 const n=i-localRoutes.length-2
 return localRoutes[i]||denisonRoutes[i-localRoutes.length]||scheduledRoutes[n]||wacoRoutes[n-scheduledRoutes.length]
}

// Replace the illustrative Texas Electric rows. Keep original
// event records and their provenance in the immutable weekend dataset.
function denisonCalls(d,lines=denisonRoutes){
 const calls=[]
 for(const r of lines)for(const shift of [-1,0]){
  const {starts,offsets}=r.days[localDay(d,shift)]
  for(const t of starts){
   const sec=t+shift*86400+(r.back?offsets.at(-1):0)
   if(sec<0||sec>=86400)continue
   calls.push({day:d,sec,kind:'interurban',dest:r.terminal,line:'Texas Electric',terminal:'Interurban',
    action:r.back?'Arrive':'Depart',source:'Texas Electric',detail:r.south?'Dallas · Lancaster · Waxahachie · Hillsboro · Waco':'Dallas · Richardson · Plano · McKinney · Sherman · Denison',confidence:'Daily'})
  }
 }
 return calls
}
// Match an opposing trip only on the same line, allowing 5–60 minutes.
const turnPlan=lines=>lines[0].days.map(({starts,offsets},day)=>{
 const out=new Map(),back=new Map(),departures=lines[1].days[day].starts
 for(const t of starts){
  const arrival=t+offsets.at(-1)
  const dep=departures.find(s=>s>=arrival+300&&s<=arrival+3600&&!back.has(s))
  if(dep!=null){out.set(t,dep);back.set(dep,t)}
 }
 return {out,back}
})
const electricTurns=turnPlan(denisonRoutes),southernTurns=turnPlan(wacoRoutes)
let distantElectric=[]
function electricPaper(car){
 const r=operatingLine(car.route)
 const day=['friday','saturday','sunday'][Math.min(car.serviceDay,2)]
 return [r.id,day,r.back?'return':'out',car.trip].join('/')
}
function electricTraffic(t,d){
 const visible=[]
 distantElectric=[]
 for(const r of electricLines)for(const shift of [-1,0]){
  const serviceDay=localDay(d,shift),{starts,offsets}=r.days[serviceDay],n=offsets.length-1
  const links=(r.south?southernTurns:electricTurns)[serviceDay]
  for(let trip=0;trip<starts.length;trip++){
   const start=starts[trip]
   const age=t-shift*86400-start
   const previous=r.back?links.back.get(start):null,next=r.back?null:links.out.get(start)
   if(age<(previous!=null?0:-60)||age>=(next!=null?next-start:offsets[n]+60))continue
   const key=previous!=null?'ter-'+(r.index-1)+'@'+previous:'ter-'+r.index+'@'+start
   const j=r.first,elapsed=age-offsets[j]-(r.back?30:0)
   if(r.back?age<offsets[j]:age>=offsets[r.last]){
    // Outside the physical corridor use timetable interpolation, not
    // geometry, physics ticks, meshes or an immediate reversal at the line.
    const i=clamp(localSearch(offsets,age)-1,0,n-1),a=r.stops[i],b=r.stops[i+1]
    const f=clamp((age-offsets[i]-30)/(offsets[i+1]-offsets[i]-30),0,1)
    distantElectric.push({key,line:r.id,name:'Texas Electric · '+r.destination,inbound:r.back,current:false,
     center:atlasFeet({x:mix(a.x,b.x,f),z:mix(a.z,b.z,f)}),angle:atlasBearing(Math.atan2(b.x-a.x,b.z-a.z))})
    continue
   }
   const s=electricStation(r.motion,clamp(elapsed,0,r.motion.duration))
   const p=localAlong(r.points,s),door=fromMetres(world(p,r.width/2,r.door))
   const stop=clamp(localSearch(offsets,age),j,r.last),q=r.stops[stop]
   const final=r.back&&stop===n,open=q.localCall?age>=offsets[stop]-20:final?age>=offsets[n]:age<0
   const platform=q.localCall?q:r.platform
   const exit=r.crossings.find(c=>c.exit&&c.seconds>=elapsed)
   visible.push({...fromMetres(p),yaw:p.yaw,s,age,elapsed,stop,open,final,platform,key,electricRail:true,serviceDay,trip,
    exitIn:exit?exit.seconds-elapsed:Infinity,returnName:exit?.returns[0]?.name,route:r.index,line:r.line,destination:r.destination,name:q.name,
    left:offsets[stop]-age+(open&&final?60:q.localCall&&!open?-20:0),kind:'tram',load:19,capacity:r.capacity,half:r.half,width:r.width,
    door:r.door,floor:r.floor,truck:r.truck,doorX:door.x,doorZ:door.z,sideX:platform.sideX,sideZ:platform.sideZ})
  }
 }
 return visible
}
function meetElectricStop(r,q){
 const candidates=[]
 for(const shift of [-1,0,1]){
  const day=localDay(activeDay,shift),plan=r.days[day]
  for(const t of plan.starts){
   const when=t+plan.offsets[r.stops.indexOf(q)]-15+shift*86400
   if(when>=sec)candidates.push(when)
  }
 }
 if(!candidates.length)return
 const at=Math.min(...candidates)
 activeDay=localDay(activeDay,Math.floor(at/86400));sec=mod(at,86400)
 mode='foot';refresh();setLine(r.index,r.stops.indexOf(q))
 placePassenger(q);resetCameraRig();resume()
 notify(q.name+'  ·  Texas Electric to '+r.destination)
}
function electricLanding(r){
 // Fixed platform strip between the surveyed wings, away from the road.
 const p=stopSpot(r.platform)
 for(const dx of [0,-2,2,-3,3,-1,1,-4,4]){
  const q={x:p.x+dx,z:p.z}
  const nearPost=SECTIONS.E5E.some(row=>{
   if(row.f!=='shed')return false
   const [l,t,u,v]=surveyBounds(row)
   return [l+.73,(l+u)/2,u-.73].some(x=>Math.hypot(x-q.x,(v+t)/2-q.z)<1.8)
  })
  if(!nearPost&&cityLimit(atlasFeet(metres(q))).inside&&openPoint(q))
   return {...q,yaw:r.platform.yaw-1.55,pitch:.01}
 }
 // The open passenger passage is the same station's fallback landing.
 for(const x of [820,822,824]){
  const q={x,z:-120}
  if(cityLimit(atlasFeet(metres(q))).inside&&openPoint(q))return {...q,yaw:PI,pitch:0}
 }
}
function leaveElectric(r){
 const safe=electricLanding(r)
 if(!safe)return false
 mode='foot';player=safe;viewing=false;crossing=null;riding=null;bench=null
 walking=false;satDown=false;aisle=0;chosenBoard=0;keys.clear()
 resetCameraRig()
 return true
}
function meetElectric(which='platform',seconds=null,lines=denisonRoutes){
 const arrival=which==='arrival',inbound=arrival||which==='inbound'
 const r=lines[Number(inbound)],day=r.days[activeDay]
 const start=day.starts.find(t=>t>=sec+25)??day.starts[0]
 const edge=(r.back?r.crossings.at(-1):r.crossings[0]).seconds
 sec=seconds??(which==='platform'?start-25:which==='inbound'?start+day.offsets[r.first]+30+edge+4:start+edge-48)
 if(sec>=86400){sec-=86400;activeDay=localDay(activeDay,1)}
 mode='foot';refresh()
 if(!leaveElectric(r))return
 resume()
 if(which==='platform'||arrival){notify('Interurban Terminal  ·  Texas Electric '+(arrival?'from ':'to ')+r.terminal);return}
 const car=services.find(v=>v.route===r.index&&v.age>=0&&v.age<day.offsets.at(-1))
 if(car){joinCar(car);crossing=null;resetCameraRig()}
}
// Rescan both tracks independently. Several Dallas lines briefly leave
// and re-enter the municipal outline, including the Park Cities approaches.
for(const r of cityLines){
 for(const q of r.stops){
  q.inside=cityLimit(atlasFeet(q.platform)).inside&&cityLimit(atlasFeet(localAlong(r.points,q.s))).inside
 }
 r.first=r.stops.findIndex(q=>q.inside)
 r.crossings=railCrossings(r.points,DALLAS_RINGS,cityLimit)
 for(const edge of r.crossings){
  let lo=-30,hi=r.duration
  for(let i=0;i<36;i++){
   const t=(lo+hi)/2
   if(throughPose(r,t).s<edge.s)lo=t
   else hi=t
  }
  edge.seconds=hi
  const p=localAlong(r.points,edge.s)
  const gap=q=>Math.hypot(q.platform.x-p.x,q.platform.z-p.z)
  edge.returns=r.stops.filter(q=>q.inside).sort((a,b)=>gap(a)-gap(b))
 }
}
function streetcarLanding(edge){
 for(const q of edge.returns){
  for(const offset of [0,-1,1,-2,2]){
   const p=fromMetres(world({...q.platform,yaw:q.yaw},0,offset))
   if(!cityLimit(atlasFeet(metres(p))).inside||!openPoint(p))continue
   player={...p,yaw:q.yaw-1.94,pitch:.015}
   mode='foot';riding=null;crossing=null;bench=null;viewing=false
   walking=false;satDown=false;aisle=0;chosenBoard=0
   keys.clear();resetCameraRig()
   return q.name
  }
 }
}
let blink=null
function checkCityExit(v,next){
 if(!v||blink)return
 const r=operatingLine(v.route)
 const edge=v.coach?(v.edge&&(!next||next.edge!==v.edge)?{returns:[v.platform||r.platform]}:null):r.crossings?.find(c=>c.exit&&v.elapsed<=c.seconds&&(!next||next.route!==v.route||next.elapsed>c.seconds))
 if(edge){
  blink={phase:'close',at:performance.now(),route:r,edge}
  keys.clear();resetTouch();releaseLook(true);crossing=null
  $('eyelids').hidden=false
 }
}
function advanceBlink(now){
 if(!blink)return
 const b=blink,age=Math.max(0,now-b.at),lid=$('eyelids')
 let amount=1
 if(b.phase==='close'){
  amount=clamp(age/250,0,1)
  if(amount===1){b.phase='black';b.at=now}
 }else if(b.phase==='black'){
  // The return platform may be far behind the current train.
  streetFlow(sec)
  b.stop=streetcarLanding(b.edge)||(b.route.electricRail&&leaveElectric(b.route)&&'Interurban Terminal')
  if(b.stop){b.phase='load';b.at=now;b.frames=0}
 }else if(b.phase==='load'){
  if(++b.frames>=3&&age>=200){b.phase='open';b.at=now}
 }else{
  amount=clamp(1-age/390,0,1)
  if(!amount){
   blink=null;lid.hidden=true;keys.clear();suspended=false
   notify('Returned to Dallas  ·  '+b.stop)
   if(wantsLook)tryLook()
  }
 }
 lid.style.cssText='--shut:'+amount*amount*(3-2*amount)
}
function electricNotice(){
 const el=$('leavingDallas')
 el.hidden=!!blink||mode!=='local'||!(riding?.exitIn<=43)
 if(!el.hidden){
  $('exitSeconds').textContent=Math.ceil(riding.exitIn)+' sec'
  $('exitLocation').textContent='At the city limit you’ll return to '+(riding.returnName||'Interurban Terminal')+'. Your vehicle continues to '+riding.destination+'.'
 }
}
