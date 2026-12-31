// One scheduled ride between two short walks. Coordinates are Atlas feet.
// Keep this query off the render loop and never route across a city exit.
let directOrigin=null,returnDirectOpen=false,walkPlan=null,travelMidnights=0
const directNow=()=>travelMidnights*86400+sec
const feetApart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const walkSeconds=feet=>feet*.3048/footSpeed('walk')
const walkLength=feet=>playerDistance(feet*.3048)
function directRides(from,place){
 const result=[],range=1320,distance=feetApart(from,place.center)
 for(const p of gamePlans()){
  // Long-distance services with a single Dallas platform cannot link two stops.
  if(p.rows)continue
  const r=operatingLine(p.key),starts=[],ends=[]
  for(let i=0;i<p.points.length;i++){
   const q=r.stops[i],last=i===r.stops.length-1
   if(q.inside===false)continue
   // The final local platform allows alighting only.
   const point=p.points[i]||(last&&p.kind==='local'?atlasFeet(metres(stopSpot(q))):null)
   if(!point)continue
   const before=feetApart(from,point),after=feetApart(point,place.center)
   if(!last&&before<=range)starts.push({i,before})
   if(after<=range)ends.push({i,after})
  }
  let best=null
  for(const {i:stop,before} of starts){
   const earliest=sec+walkSeconds(before)+15
   const exit=r.crossings?.find(c=>c.exit&&c.s>=r.stops[stop].s)
   for(const {i:off,after} of ends){
    if(off<=stop||before+after>=distance||exit&&r.stops[off].s>=exit.s)continue
    for(const shift of [-1,0,1]){
     const day=localDay(activeDay,shift)
     if(activeDay!==3&&day!==activeDay+shift)continue
     const offset=(p.daily?.[day]||p.offsets)[stop]
     const trip=localSearch(p.starts[day],earliest-offset-86400*shift-.001)
     if(trip>=p.starts[day].length)continue
     const departure=transitAt(p,day,trip,stop)+86400*shift
     if(departure<earliest||departure>=sec+3600)continue
     const arrival=p.starts[day][trip]+86400*shift+(p.kind==='electric'?
      p.daily[day][off]-(r.stops[off].localCall?20:0):r.stops[off].arrival)
     if(!(arrival>departure)||activeDay===2&&arrival>=86400)continue
     const finish=arrival+walkSeconds(after)
     if(!best||finish<best.finish)best={p,stop,off,day,trip,before,after,place,departure,arrival,finish,
      leaveAt:departure+travelMidnights*86400,calendar:activeDay,epoch:travelMidnights}
    }
   }
  }
  if(best)result.push(best)
 }
 return result.sort((a,b)=>a.finish-b.finish||a.before-b.before).slice(0,4)
}
function directValid(plan){
 const left=plan.leaveAt-directNow()
 return (mode==='foot'||mode==='bench')&&left>0&&left<=3600&&activeDay===localDay(plan.calendar,travelMidnights-plan.epoch)
}
function previewDirect(plan){
 const {p,stop,day,trip}=plan
 selectTransit(p,stop,day,trip)
 transitChoice.direct=plan
 show('timetable')
}
function directBoard(){
 const list=$('directResults')
 if(!list||mode!=='foot')return
 directOrigin=atlasFeet(passengerFix())
 const links=directRides(directOrigin,placePoint())
 const focused=document.activeElement
 const active=focused?.id?.startsWith('directTrip')?focused.getAttribute?.('data-call'):null
 list.innerHTML=links.length?'<small>Next hour · Up to ¼ mile each way, straight line</small>'+
  links.map(({p,stop,off,before,after,departure,arrival,leaveAt},i)=>
   '<button class="serviceRow" id="directTrip'+i+'" data-call="'+[p.key,stop,off,leaveAt].join('/')+'">'+serviceBadge(p)+'<span><b>'+transitEsc(p.label)+'</b><small>'+
   transitEsc(p.names[stop])+' → '+transitEsc(p.names[off])+'</small><small>Walk '+walkLength(before)+' before · '+walkLength(after)+' after</small></span>'+
   '<time>'+transitClock(departure)+'<small>'+transitClock(arrival)+'</small></time></button>').join(''):
  '<p>No direct rides in the next hour with both stops within ¼ mile.</p>'
 links.forEach((plan,i)=>$('directTrip'+i).onclick=()=>{
  if(!directValid(plan)){directBoard();return}
  previewDirect(plan)
 })
 if(active){
  const index=links.findIndex(a=>[a.p.key,a.stop,a.off,a.leaveAt].join('/')===active)
  $(index<0?'directTitle':'directTrip'+index).focus({preventScroll:true})
 }
}
function directSummary(plan){
 if(!plan)return ''
 const {place,p,off,after,arrival}=plan
 return '<div class="directSummary"><strong>To '+transitEsc(place.name)+'</strong><small>Get off at '+
  transitEsc(p.names[off])+' · '+transitClock(arrival)+' · '+walkLength(after)+' from destination</small>'+
  '<small id="directStatus"></small></div>'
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
   plan.pin={name:plan.p.names[plan.stop],center:plan.p.points[plan.stop]}
   walkPlan=plan;mapDestination=plan.pin;miniSelection=plan.p.key
  }
  if(windowMap)closeAtlas()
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
  travelNotice('Reminder set · '+p.names[plan.off])
 }
}
