// The directory, timetable and map use the simulation's service keys. Keep
// browsing state separate from the game clock, the active stop and the save.
const transitEsc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const transitClock=t=>clock(mod(t,86400),false)+(t>=86400?' +'+Math.floor(t/86400):'')
function transitIdentity(p){
 const r=operatingLine(p.key),local=p.kind==='local',electric=p.kind==='electric'
 const group=local?(r.kind==='tram'?'streetcars':'buses'):electric?'interurbans':r.mainline?'railroads':'coaches'
 const company=local?'Dallas Railway & Terminal':electric?'Texas Electric Railway':r.company
 const label=local?r.destination:electric?r.terminal:r.name
 const type=local?typeLabel[r.kind]:electric?'Interurban':r.mainline?'Train':'Coach'
 return {group,company,label,type,code:r.line}
}
function transitMate(p){
 return gamePlans().find(q=>p.mate!=null?q.key===p.mate:q.id===p.id&&q.reverse!==p.reverse)
}
let transitIndex=null
function transitMatches(group,query){
 transitIndex??=indexServices(gamePlans())
 return findServices(transitIndex,group,query)
}
let transitBrowse={group:'',query:'',scroll:0},transitChoice=null
function transitPage(group=''){
 if(!uiReturning)transitBrowse={group,query:'',scroll:0}
 const state=transitBrowse,playing=mode!=='intro'
 $('contents').innerHTML='<div class="serviceBook">'+travelBar('routeMap')+
  '<div class="serviceFields"><label>Find a service<input id="serviceSearch" type="search" aria-controls="serviceList" enterkeyhint="search" placeholder="Line, place or company" autocomplete="off"></label>'+
  '<label>Service type<select id="serviceGroup"><option value="">All services</option>'+
  Object.entries(transitKinds).map(([k,name])=>'<option value="'+k+'">'+transitEsc(name)+'</option>').join('')+'</select></label></div>'+
  '<div class="serviceCount"><span role="status" id="serviceCount"></span><button id="clearService">Clear filters</button></div>'+
  '<div id="serviceList"></div>'+
  (playing?'<div class="serviceTools"><button class="chip" id="terminalBoard">Stations &amp; terminals</button></div>':'')+'</div>'
 if(playing)$('terminalBoard').onclick=()=>show('departures')
 const input=$('serviceSearch'),select=$('serviceGroup'),list=$('serviceList')
 input.value=state.query;select.value=state.group
 function paint(){
  const matches=transitMatches(state.group,state.query)
  $('serviceCount').textContent=matches.length+' service'+(matches.length===1?'':'s')
  $('clearService').hidden=!state.query&&!state.group
  list.innerHTML=matches.map(({p})=>{
   const title=transitEsc(p.label),detail=serviceDetail(p,state.query)
   return '<button class="serviceRow" id="service'+p.key+'">'+serviceBadge(p)+'<span><b>'+title+'</b><small>'+transitEsc(detail)+'</small></span><i aria-hidden="true">›</i></button>'
  }).join('')||'<p>No services found. Try a different name or service type.</p>'
  for(const {p} of matches)$('service'+p.key).onclick=()=>{
   selectTransit(p,p.first,activeDay)
   show('timetable')
  }
  list.scrollTop=state.scroll
  return matches
 }
 const update=()=>{state.query=input.value;state.group=select.value;state.scroll=0;return paint()}
 input.oninput=select.onchange=update
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'&&input.value){e.preventDefault();input.value='';update()}
  if(e.key==='Enter'){
   e.preventDefault()
   const first=transitMatches(state.group,state.query)[0]
   if(first)$('service'+first.p.key).focus()
  }
 }
 $('clearService').onclick=()=>{input.value=select.value='';update();input.focus()}
 paint()
}
function serviceBadge(p){
 return '<span class="serviceBadge '+p.group+'">'+transitEsc(p.code)+'</span>'
}
function selectTransit(p,stop,day,trip=null){
 if(!p.points[stop])stop=p.first
 const now=mode==='intro'?startingGameTime():sec
 const starts=p.starts[day]
 const next=starts.findIndex((_,j)=>transitAt(p,day,j,stop)>=now)
 miniSelection=p.key
 transitChoice={p,stop,day,trip:starts[trip]!=null?trip:Math.max(0,next)}
}
function transitSummary(p,stop,d,j){
 const r=operatingLine(p.key),start=p.starts[d][j],when=transitAt(p,d,j,stop)
 if(p.kind==='local'){
  const q=r.stops[stop],edge=r.crossings.find(c=>c.exit&&c.s>q.s)
  if(edge)return Math.ceil((edge.seconds-q.departure)/60)+' min to city limit · Return to '+edge.returns[0].name
  const back=r.links[Math.min(2,d)].get(start),mate=transitMate(p)
  return Math.ceil((transitAt(p,d,j,p.names.length-1)-when)/60)+' min to '+p.names.at(-1)+
   (back!=null&&mate?' · Continues as '+mate.code+' '+mate.to+' at '+transitClock(back):'')
 }
 if(p.rows){
  const a=r.outgoing||r.incoming,i=r.outgoing?r.k:r.k-1
  const timing=coachTiming(a,p.rows[d][j],i,r.legs.length,r.outgoing?60:r.dallasDwell)
  const mins=Math.ceil((r.outgoing?a.crossings[0].time:a.duration-a.crossings.at(-1).time)*timing.scale/60)
  return r.outgoing?'About '+mins+' min to city limit · Return to '+p.station:'About '+mins+' min from city limit to '+p.station
 }
 return p.reverse?'Inbound to Dallas':'Outbound to '+p.to
}
function timetablePage(focus=''){
 const {p,stop,day,trip}=transitChoice,mate=transitMate(p)
 const arrival=p.rows?!p.outgoing:p.kind==='electric'&&p.reverse&&stop===p.first
 const times=p.starts[day].map((_,j)=>transitAt(p,day,j,stop)),when=times[trip]
 const at=i=>transitAt(p,day,trip,i)
 const options=(names,value)=>names.map((name,i)=>name==null?'':'<option value="'+i+'"'+(i===value?' selected':'')+'>'+transitEsc(name)+'</option>').join('')
 const stops=p.names.map((name,i)=>p.points[i]?name:null)
 const field=(id,name,items,k)=>'<label>'+name+'<select id="'+id+'">'+options(items,k)+'</select></label>'
 const branch=p.id==='drt-22'&&!p.reverse?gamePlans().find(q=>q.id==='drt-23'&&!q.reverse):null
 const earlier=when!=null&&day===activeDay&&when<(mode==='intro'?startingGameTime():sec)
 const title=transitEsc(p.label)
 const direct=transitChoice.direct
 const meetLabel=direct||runKey()?(arrival?'Jump to arrival':p.kind==='rail'?'Jump to platform':'Jump to stop'):
  arrival?'Meet arrival':p.kind==='rail'?'Meet at platform':'Meet at stop'
 const other=mate&&(mate.kind==='local'?mate.code+' '+mate.to:'To '+mate.to)
 const calls=when==null?'':p.names.map((name,i)=>{
  const label='<time>'+transitClock(at(i))+'</time><span>'+transitEsc(name)+'</span>'
  return p.points[i]?'<button id="callStop'+i+'" aria-pressed="'+(i===stop)+'">'+label+'</button>':'<div>'+label+'</div>'
 }).join('')
 const scroll=$('dialog').scrollTop||0
 $('contents').innerHTML='<div class="serviceBook">'+travelBar('serviceMap')+'<div class="serviceHeading">'+serviceBadge(p)+'<div><h3>'+title+'</h3><small>'+transitEsc(p.company)+'</small></div></div>'+
  '<div class="serviceWay"><strong>'+transitEsc(p.names[0])+' → '+transitEsc(p.names.at(-1))+'</strong>'+
  (mate?'<button id="reverseService" class="chip">⇄ '+transitEsc(other)+'</button>':'')+
  (branch?'<button class="chip" id="serviceBranch">23 Lakewood</button>':'')+'</div>'+
  (stops.filter(Boolean).length>1?field('serviceStop',arrival?'Arrival stop':runKey()?'Stop':'Board at',stops,stop):'<div class="serviceStation">'+transitEsc(p.station||p.names[stop])+'</div>')+
  '<div class="serviceFields">'+field('serviceDay','Service day',dayLabel,day)+
  (times.length?field('serviceTrip',arrival?'Arrival':'Departure',times.map(transitClock),trip):'')+'</div>'+
  (times.length?(direct?directSummary(direct):'<div class="serviceSummary">'+'<b id="tripEarlier"'+(earlier?'':' hidden')+'>Earlier than game time · </b>'+transitEsc(transitSummary(p,stop,day,trip))+'</div>')+
  stopShortcut()+'<div class="serviceActions">'+(direct?'<button class="primary" id="servicePin"></button>':'')+
  '<button class="'+(direct?'chip':'primary')+'" id="serviceMeet">'+meetLabel+' · '+transitClock(when)+'</button>'+
  (!direct&&mode!=='intro'?'<button class="chip" id="servicePin">Set destination</button>':'')+
  (mode==='intro'?'<button class="chip" id="serviceMap">View on map</button>':'')+
  (mode!=='intro'?'<button class="chip" id="fitService" hidden>Fit route</button><button class="chip" id="centerService" hidden>Show stop</button>':'')+
  (mode!=='intro'?'<button class="chip" id="serviceAtlas">View in Atlas ↗</button>':'')+
  (p.rows?'<button class="chip" id="serviceRide">'+(p.incoming?'Ride into Dallas':'Ride to city limit')+'</button>':'')+
  (p.kind==='rail'&&p.incoming&&p.outgoing?'<button class="chip" id="serviceExit">Ride to city limit</button>':'')+'</div>'+
  '<h4 class="groupHead">Stop times'+(at(p.names.length-1)>=172800?' · +1 next day, +2 two days later':at(p.names.length-1)>=86400?' · +1 next day':'')+'</h4>'+
  '<div id="serviceTimes" role="region" aria-label="Stop times" tabindex="0">'+calls+'</div>':'<p role="status">No trips on this day.</p>')+'</div>'
 function reset(q,i,d,j,id){
  selectTransit(q,i,d,j);timetablePage(id)
 }
 function turn(q,id){
  const i=q.names.findIndex((name,i)=>name===p.names[stop]&&q.points[i])
  reset(q,i,day,null,id)
 }
 if(mate)$('reverseService').onclick=()=>turn(mate,'reverseService')
 if(branch)$('serviceBranch').onclick=()=>turn(branch,'reverseService')
 $('serviceDay').onchange=()=>reset(p,stop,+$('serviceDay').value,null,'serviceDay')
 if(stops.filter(Boolean).length>1)$('serviceStop').onchange=()=>reset(p,+$('serviceStop').value,day,trip,'serviceStop')
 if(times.length){
  $('serviceTrip').onchange=()=>reset(p,stop,day,+$('serviceTrip').value,'serviceTrip')
  const request={key:p.key,day,stop,trip}
  if(direct)paintWalk(direct)
  else if(mode!=='intro')bindDestination('servicePin',{name:p.station||p.names[stop],center:p.points[stop]})
  $('serviceMeet').onclick=()=>gameTrip({...request,ride:false})
  if(mode==='intro')$('serviceMap').onclick=()=>openGameMap('serviceMap','game-map',request)
  if(mode!=='intro')$('serviceAtlas').onclick=()=>browseAtlas('routes/'+p.id)
  if(p.rows)$('serviceRide').onclick=()=>gameTrip({...request,ride:true})
  if(p.kind==='rail'&&p.incoming&&p.outgoing)$('serviceExit').onclick=()=>uiLaunch(()=>meetCoach(operatingLine(p.key),day,trip,'exit'))
  stops.forEach((s,i)=>{if(s)$('callStop'+i).onclick=()=>reset(p,i,day,trip,'callStop'+i)})
  const list=$('serviceTimes')
  list.scrollTop=Math.max(0,$('callStop'+stop).offsetTop-list.clientHeight/3)
 }
 bindCompanionTools();paintStopShortcut(true)
 if(focus){
  syncCompanion(focus==='serviceStop'||focus.startsWith('callStop')?'stop':'')
  $('dialog').scrollTop=scroll
  $(focus)?.focus({preventScroll:true})
  $(focus)?.scrollIntoView?.({block:'nearest'})
 }
}
