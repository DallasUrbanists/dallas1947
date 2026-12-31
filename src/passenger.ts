// Live journey summary. Connections are scheduled calls near a platform,
// never a guarantee that a particular transfer can be made.
function tripNow(){
 const v=riding,p=gamePlans().find(p=>p.key===v.route),r=operatingLine(v.route)
 const day=v.serviceDay??localDay(activeDay,Math.floor((sec-v.age)/86400))
 const trip=v.trip??p.starts[day].findIndex(t=>localKey(r,t)===v.key)
 return {v,r,p,day,trip}
}
function nearbyTransfers(p,point,seconds,radius=500,count=6,transfer=!!p){
 if(!point)return []
 const day=localDay(activeDay,Math.floor(seconds/86400)),at=mod(seconds,86400)
 const choices=[]
 for(const q of gamePlans()){
  if(q.id===p?.id||q.rows&&!q.outgoing)continue
  let stop=-1,distance=radius
  q.points.forEach((pair,i)=>{
   if(!pair||q.kind==='electric'&&q.reverse&&i===q.first)return
   const d=Math.hypot(pair[0]-point[0],pair[1]-point[1])
   if(d<distance||stop<0&&d===distance){stop=i;distance=d}
  })
  if(stop<0)continue
  // Allow time to leave the vehicle and walk the straight-line distance.
  // This is a lower bound. Crossings and platform access can take longer.
  const earliest=at+(transfer?5+distance*.3048/footSpeed('walk'):0)
  let best=null
  for(const shift of [-1,0,1]){
   const d=localDay(day,shift)
   if(shift&&day!==3&&d===day)continue
   const j=q.starts[d].findIndex((_,j)=>transitAt(q,d,j,stop)+shift*86400>=earliest)
   if(j<0)continue
   const wait=transitAt(q,d,j,stop)+shift*86400-at
   if(!best||wait<best.wait)best={q,stop,d,j,wait,distance,when:at+wait}
  }
  if(best&&best.wait<3600)choices.push(best)
 }
 // On foot match the map's nearest-first order. Aboard, compare
 // departure times within the much smaller transfer area.
 const byDistance=(a,b)=>a.distance-b.distance||a.wait-b.wait
 const byTime=(a,b)=>a.wait-b.wait||a.distance-b.distance
 return choices.sort(transfer?byTime:byDistance).slice(0,count)
}
function connectionList(links,where){
 if(!links.length)return ''
 return '<h4 class="groupHead">Connections · '+transitEsc(where)+'</h4>'+links.map(({q,stop,distance,when,d,j},k)=>
  '<button class="serviceRow" id="transfer'+k+'" data-call="link/'+[q.key,stop,d,j].join('/')+'">'+serviceBadge(q)+'<span><b>'+transitEsc(q.label)+'</b><small>'+
  transitEsc(q.station||q.names[stop])+' · '+(distance<35?'At stop':Math.round(distance)+' ft')+'</small></span><time>'+transitClock(when)+'</time></button>').join('')
}
function bindConnections(links){
 links.forEach(({q,stop,d,j},k)=>$('transfer'+k).onclick=()=>{selectTransit(q,stop,d,j);show('timetable')})
}
function trackJourney(){
 const state=trainTime(sec),point=atlasFeet(metres(berth))
 const links=nearbyTransfers(null,point,sec+(rideTarget?.eta??(state.open?0:state.remaining)),500,6,true)
 $('contents').innerHTML='<div class="serviceBook"><div class="serviceHeading"><h3>Union Terminal · Track 1</h3></div>'+
  '<div class="serviceWay"><div><strong>Union Terminal</strong><small id="rideStatus">'+rideSummary().detail+'</small></div></div>'+
  '<div class="serviceActions">'+(state.open?'<button class="primary" id="rideLeave">Step off here</button>':'')+
  '<button id="rideSeat" class="chip">'+(coachSeat?'Stand up':'Sit by the window')+'</button>'+
  '<button id="rideMap" class="chip">Map</button></div>'+rideControls()+connectionList(links,'Union Terminal')+'</div>'
 if(state.open)$('rideLeave').onclick=()=>leaveFromRide('track1',0)
 $('rideSeat').onclick=()=>{if(mode==='coach'){resume();rideTrain()}}
 $('rideMap').onclick=()=>openGameMap('rideMap','game-map')
 bindRideControls();bindConnections(links)
}
function passengerPage(){
 if(mode==='coach')return trackJourney()
 if(mode!=='local'||!riding){resume();return}
 const {v,r,p,day,trip}=tripNow()
 const i=v.stop,edge=!v.open&&Number.isFinite(v.exitIn)&&v.exitIn<=v.left
 const name=edge?'Dallas city limit':v.name
 const status=edge?'Return to '+v.returnName:v.turning?'Turning at the end of the line':
  v.open?'Doors open · '+waitText(Math.max(0,v.left)):'In '+waitText(Math.max(0,v.left))
 const q=r.stops[i],platform=p.points[i]||(!p.rows&&q?.inside&&q.platform?atlasFeet(q.platform):null)
 const target=rideTarget?.key===runKey()?rideTarget:null
 const eta=target?target.eta:v.open?0:Math.max(v.left,0)
 const links=edge||v.turning?[]:nearbyTransfers(p,target?.point||platform,sec+eta)
 const mate=v.nextKey&&transitMate(p)
 const next=trip>=0&&!edge&&!v.turning?p.names.slice(i+1,i+4).map((s,k)=>
  '<li><time>'+transitClock(transitAt(p,day,trip,i+1+k))+'</time>'+transitEsc(s)+'</li>').join(''):''
 $('contents').innerHTML='<div class="serviceBook"><div class="serviceHeading">'+serviceBadge(p)+'<div><h3>'+transitEsc(p.label)+'</h3><small>'+
  transitEsc(p.type+' · To '+(p.kind==='local'?p.names.at(-1):p.to))+'</small></div></div>'+
  '<div class="serviceWay"><div><small>'+(v.open?'At stop':edge?'Leaving Dallas':'Next stop')+'</small><strong>'+transitEsc(name)+'</strong><small id="rideStatus">'+transitEsc(status)+'</small></div></div>'+
  '<div class="serviceActions">'+(canStepOff()?'<button id="rideLeave" class="primary">Step off here</button>':'')+
  '<button class="chip" id="rideSeat">'+(satDown?'Stand up':'Sit by the window')+'</button>'+
  '<button class="chip" id="rideMap">Route map</button>'+
  '<button class="chip" id="rideSchedule">Timetable</button></div>'+
  transferNote()+rideControls()+(next?'<ol class="nextCalls">'+next+'</ol>':'')+
  (mate?'<p class="serviceSummary">Continues as '+transitEsc(mate.code+' '+mate.to)+'</p>':'')+
  connectionList(links,target?.name||name)+'</div>'
 bindRideControls()
 if(canStepOff()){
  const key=runKey(),at=v.stop
  $('rideLeave').onclick=()=>leaveFromRide(key,at)
 }
 $('rideSeat').onclick=()=>{if(v.key===riding?.key){resume();changeSeat()}}
 $('rideMap').onclick=()=>{
  if(!companionLayout())return openGameMap('rideMap','game-map',{view:'journey',key:p.key,day,trip,stop:i})
  selectTransit(p,i,day,trip);show('timetable')
  if(!windowMap)toggleCompanionMap('serviceMap')
  else syncCompanion('fit')
 }
 $('rideSchedule').onclick=()=>{selectTransit(p,i,day,trip);show('timetable')}
 bindConnections(links)
}
function changeSeat(){
 satDown=!satDown
 player.yaw=satDown?-1.19:0;player.pitch=-.035
}
function currentJourney(){
 if(mode==='local'&&riding||mode==='coach')return show('passenger')
 return show(aboard()?'shuttle':'lines')
}
