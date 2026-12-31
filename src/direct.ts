// Scheduled journeys between short walks. Coordinates are Atlas feet.
// Build the stop index on first use. The clock runs independently of searches.
let directOrigin=null,returnDirectOpen=false,walkPlan=null,travelMidnights=0
const directNow=()=>travelMidnights*86400+sec
const feetApart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const walkSeconds=feet=>feet*.3048/footSpeed('walk')
const walkLength=feet=>playerDistance(feet*.3048)
let rideIndex=null
function rideLines(){
 if(rideIndex)return rideIndex
 // Single-platform services have no second Dallas stop.
 rideIndex=new Map()
 gamePlans().filter(p=>!p.rows).forEach((p,order)=>{
  const r=operatingLine(p.key),calls=[]
  for(let i=0;i<p.points.length;i++){
   const q=r.stops[i],last=i===r.stops.length-1
   if(q.inside===false)continue
   const point=p.points[i]||(last&&p.kind==='local'?atlasFeet(metres(stopSpot(q))):null)
   if(!point)continue
   const exit=r.crossings?.find(c=>c.exit&&c.s>=q.s)
   calls.push({i,point,board:!last,s:q.s,limit:exit?.s??Infinity})
  }
  const line={p,r,calls,order}
  for(const call of calls){
   const key=call.point.map(rideCell).join('/')
   if(!rideIndex.has(key))rideIndex.set(key,[])
   rideIndex.get(key).push({line,call})
  }
 })
 return rideIndex
}
// Keep only immutable stop coordinates in the grid. Eligibility, walking
// time, calendars and departure choices are recomputed for each search.
const rideCell=n=>Math.floor(n/1320)
function nearbyRideCalls(point){
 const groups=new Map(),grid=rideLines(),[x,y]=point.map(rideCell)
 for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
  for(const {line,call} of grid.get(i+'/'+j)||[]){
   if(feetApart(point,call.point)>1320)continue
   if(!groups.has(line))groups.set(line,[])
   groups.get(line).push(call)
  }
 }
 for(const calls of groups.values())calls.sort((a,b)=>a.i-b.i)
 return [...groups].sort(([a],[b])=>a.order-b.order)
}
function scheduledLeg(line,a,b,earliest,until){
 if(!a.board||b.i<=a.i||b.s>=a.limit)return null
 const {p,r}=line,stop=a.i,off=b.i
 let best=null
 for(const shift of [-1,0,1]){
  const day=localDay(activeDay,shift)
  if(activeDay!==3&&day!==activeDay+shift)continue
  const offset=(p.daily?.[day]||p.offsets)[stop]
  const trip=localSearch(p.starts[day],earliest-offset-86400*shift-.001)
  if(trip>=p.starts[day].length)continue
  const departure=transitAt(p,day,trip,stop)+86400*shift
  if(departure<earliest||departure>=until)continue
  const arrival=p.starts[day][trip]+86400*shift+(p.kind==='electric'?
   p.daily[day][off]-(r.stops[off].localCall?20:0):r.stops[off].arrival)
  if(!(arrival>departure)||(activeDay!==3&&activeDay+Math.floor(arrival/86400)>2))continue
  if(!best||arrival<best.arrival)best={p,stop,off,day,trip,departure,arrival,
   leaveAt:departure+travelMidnights*86400,calendar:activeDay,epoch:travelMidnights}
 }
 return best
}
function directRides(from,place,transfer=false){
 const distance=feetApart(from,place.center),plans=new Map(),cells=new Map()
 const accept=(first,before,last,after,walk=0)=>{
  if(before+walk+after>=distance)return
  const finish=last.arrival+walkSeconds(after),id=first.p.key+'/'+last.p.key
  if(plans.has(id)&&plans.get(id).finish<=finish)return
  const plan={...first,before,place,after,finish}
  if(transfer)plan.next={...last,place,before:walk,after,finish,connection:true}
  plans.set(id,plan)
 }
 const cell=n=>Math.floor(n/660)
 for(const [line,starts] of nearbyRideCalls(from)){
  for(const a of starts){
   if(!a.board)continue
   const before=feetApart(from,a.point),earliest=sec+walkSeconds(before)+15
   for(const b of line.calls){
    const after=transfer?0:feetApart(b.point,place.center)
    if(!transfer&&after>1320)continue
    const first=scheduledLeg(line,a,b,earliest,sec+3600)
    if(!first)continue
    if(!transfer){accept(first,before,first,after);continue}
    const key=b.point.map(cell).join('/')
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push({first,before,point:b.point})
   }
  }
 }
 if(transfer&&cells.size)for(const [line,ends] of nearbyRideCalls(place.center)){
  for(const a of line.calls){
   if(!a.board||a.i>=ends.at(-1).i)continue
   const [x,y]=a.point.map(cell)
   for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
    for(const {first,before,point} of cells.get(i+'/'+j)||[]){
     if(first.p.id===line.p.id)continue
     const walk=feetApart(point,a.point)
     if(walk>660||before+walk>=distance)continue
     const ready=first.arrival+60+walkSeconds(walk)
     for(const b of ends){
      const last=scheduledLeg(line,a,b,ready,first.arrival+3600)
      if(last)accept(first,before,last,feetApart(b.point,place.center),walk)
     }
    }
   }
  }
 }
 const results=[...plans.values()].sort((a,b)=>a.finish-b.finish||a.before-b.before)
 if(!transfer)return results.slice(0,4)
 // Avoid returning several minor variants of the same first boarding.
 const seen=new Set()
 return results.filter(a=>{
  const key=a.p.key+'/'+a.stop
  if(seen.has(key))return false
  seen.add(key);return true
 }).slice(0,4)
}
function directValid(plan){
 const left=plan.leaveAt-directNow()
 return (mode==='foot'||mode==='bench')&&left>0&&left<=(plan.connection?3660:3600)&&activeDay===localDay(plan.calendar,travelMidnights-plan.epoch)
}
function previewDirect(plan){
 const {p,stop,day,trip}=plan
 selectTransit(p,stop,day,trip)
 transitChoice.direct=plan
 show('timetable')
}
function rideOption(a){
 const leg=({p,stop,off,departure,arrival})=>'<span class="rideLeg">'+serviceBadge(p)+
  '<span><b>'+transitEsc(p.label)+'</b><small>'+transitEsc(p.names[stop])+' → '+transitEsc(p.names[off])+'</small></span>'+
  '<span class="rideTimes"><time>'+transitClock(departure)+'</time><small>'+transitClock(arrival)+'</small></span></span>'
 const walk=a.next?'<span class="rideChange">Walk '+walkLength(a.next.before)+' · '+waitText(a.next.departure-a.arrival)+' to change</span>'+leg(a.next):''
 return leg(a)+walk+'<small class="rideWalk">Walk '+walkLength(a.before)+' before · '+walkLength(a.after)+' after</small>'
}
function rideDescription(a){
 const leg=({p,stop,off,departure,arrival})=>p.code+' '+p.label+', board at '+p.names[stop]+' at '+transitClock(departure)+
  ', get off at '+p.names[off]+' at '+transitClock(arrival)
 return transitEsc('Walk '+walkLength(a.before)+'. '+leg(a)+'. '+
  (a.next?'Walk '+walkLength(a.next.before)+' to transfer. '+leg(a.next)+'. ':'')+
  'Walk '+walkLength(a.after)+' to '+a.place.name+'.')
}
function directBoard(transfer=false){
 const prefix=transfer?'change':'direct'
 const list=$(prefix+'Results')
 if(!list||mode!=='foot')return
 directOrigin=atlasFeet(passengerFix())
 const links=directRides(directOrigin,placePoint(),transfer)
 const focused=document.activeElement
 const active=focused?.id?.startsWith(prefix+'Trip')?focused.getAttribute?.('data-call'):null
 const callId=a=>[a.p.key,a.stop,a.off,a.leaveAt,a.next?.p.key,a.next?.stop,a.next?.off,a.next?.leaveAt].join('/')
 list.innerHTML=links.length?'<small>Next hour · Straight-line walks'+(transfer?' · Up to 660 ft to change':' · Up to ¼ mile each way')+'</small>'+
  links.map((a,i)=>'<button class="serviceRow rideOption" id="'+prefix+'Trip'+i+'" data-call="'+callId(a)+
   '" aria-label="'+rideDescription(a)+'">'+rideOption(a)+'</button>').join(''):
  '<p>No '+(transfer?'one-transfer':'direct')+' rides in the next hour with both stops within ¼ mile.</p>'
 links.forEach((plan,i)=>$(prefix+'Trip'+i).onclick=()=>{
  if(!directValid(plan)){directBoard(transfer);return}
  previewDirect(plan)
 })
 if(active)focusAfterRefresh(focused.id,active)
}
function changeDetails(next){
 return '<small>Walk '+walkLength(next.before)+' to '+transitEsc(next.p.names[next.stop])+'</small>'+
  '<small><b>'+transitEsc(next.p.code+' '+next.p.label)+'</b> · '+transitClock(next.departure)+'</small>'
}
function directSummary(plan){
 if(!plan)return ''
 const {place,p,off,arrival,next}=plan,last=next||plan
 return '<div class="directSummary"><strong>To '+transitEsc(place.name)+'</strong>'+
  (next?'<small>Change at '+transitEsc(p.names[off])+' · '+transitClock(arrival)+'</small>'+changeDetails(next):'')+
  '<small>Get off at '+transitEsc(last.p.names[last.off])+' · '+transitClock(last.arrival)+' · '+walkLength(last.after)+' from destination</small>'+
  '<small id="directStatus"></small></div>'
}
// Attach a connection only to the active reminder. Cancelling, changing
// stops or replacing the destination also releases the planned connection.
function pendingChange(){
 const t=rideTarget
 return t?.change&&t.key===runKey()&&t.change.place===mapDestination?t.change:null
}
function transferNote(){
 const next=pendingChange()
 return next?'<div class="directSummary"><strong>Change at '+transitEsc(rideTarget.name)+'</strong>'+changeDetails(next)+'</div>':''
}
function finishChange(next){
 if(!next||mode!=='foot'||mapDestination!==next.place)return
 if(!directValid(next)){travelNotice('Connection missed · '+next.place.name);return}
 startWalk(next)
 travelNotice(next.p.code+' · '+next.pin.name+' · '+transitClock(next.departure))
}
function startWalk(plan){
 plan.pin={name:plan.p.names[plan.stop],center:plan.p.points[plan.stop]}
 walkPlan=plan;mapDestination=plan.pin;miniSelection=plan.p.key
}
function activeWalk(){
 return walkPlan&&mapDestination===walkPlan.pin?walkPlan:null
}
function paintWalk(plan){
 const button=$('servicePin')
 if(!button)return
 const following=activeWalk()===plan
 const feet=feetApart(atlasFeet(passengerFix()),plan.p.points[plan.stop])
 const left=plan.leaveAt-directNow(),valid=directValid(plan)
 hudText('directStatus',!valid?'Departure passed · Return for more rides':
  walkLength(feet)+' to board · '+(left<walkSeconds(feet)?'Too far to walk in time':waitText(left)+' until departure'))
 hudText('servicePin',following?'Stop guidance':'Walk to stop & remind me')
 button.disabled=!following&&!valid
 button.onclick=()=>{
  if(transitChoice.direct!==plan||panel!=='timetable')return
  if(activeWalk()===plan){
   mapDestination=null;walkPlan=null
  }else{
   if(!directValid(plan)){paintWalk(plan);return}
   startWalk(plan)
  }
  if(windowMap)closeGameMap()
  updateDestination();resume()
  if(walkPlan)travelNotice(plan.p.code+' · '+plan.pin.name+' · '+transitClock(plan.departure))
 }
}
function checkWalk(){
 if(!walkPlan)return
 if(!activeWalk()){
  walkPlan=null
  if(panel==='game-menu'&&$('menuWalk'))$('menuWalk').hidden=true
  return
 }
 if(directValid(walkPlan))return
 const plan=walkPlan
 mapDestination=plan.place;walkPlan=null
 if(panel==='game-menu'&&$('menuWalk'))$('menuWalk').hidden=true
 if(mode==='foot')travelNotice('Departure passed · '+plan.place.name)
}
function plannedBoard(v){
 const plan=activeWalk()
 return plan&&v.open&&v.route===plan.p.key&&v.stop===plan.stop&&
  Math.abs(plan.leaveAt-directNow()-v.left)<2
}
function boardWalk(){
 const plan=activeWalk()
 if(!plan)return
 const {p,day,trip,v}=tripNow()
 const matching=plannedBoard(v)&&day===plan.day&&trip===plan.trip
 mapDestination=plan.place;walkPlan=null
 if(matching&&rideCalls().some(q=>q.i===plan.off)){
  requestArrival(plan.off)
  if(rideTarget&&plan.next)rideTarget.change=plan.next
  travelNotice('Reminder set · '+p.names[plan.off])
 }
}
