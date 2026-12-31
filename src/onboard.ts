// A reminder belongs to one physical run, independent of the timetable
// currently being browsed. Stop indices distinguish repeated street names.
let rideTarget=null,rideBoost=null,rideMessage='',ridePaint=''
function runKey(){
 if(mode==='local'&&riding)return [riding.key,riding.route,riding.serviceDay].join('/')
 if(aboard())return 'seventh'
 if(mode==='coach')return 'track1'
 return ''
}
function stopBoost(){
 if(rideBoost&&simulation.rate===8)simulation.rate=1
 rideBoost=null
}
function cancelReminder(){
 rideTarget=null;stopBoost();rideMessage='';ridePaint=''
}
function rideRemaining(){
 return mode==='local'?riding.left:aboard()?train.left:trainTime(sec).remaining
}
function atRideStop(){
 return canStepOff()&&(aboard()?train.i:mode==='local'?riding.stop:0)
}
function callDelay(i){
 if(aboard())return arrivalIn(i,sec)
 if(mode==='coach')return 120-trainTime(sec).u
 const v=riding,r=operatingLine(v.route),q=r.stops[i]
 if(!q||q.inside===false||v.turning||i<v.stop||i===v.stop&&v.open)return Infinity
 if(v.coach&&i!==r.k||v.electricRail&&!q.localCall&&q!==r.platform)return Infinity
 // Regional timetable entries are departures except at the terminus.
 // The operating vehicle is authoritative for its next door interval.
 const arrival=v.electricRail?r.days[v.serviceDay].offsets[i]-(q.localCall?20:0):q.arrival
 const delay=i===v.stop?v.left:arrival-v.age
 return delay>=0&&delay<(v.exitIn??Infinity)?delay:Infinity
}
function rideCalls(){
 if(mode==='coach')return [{i:0,name:'Union Terminal',eta:callDelay(0),point:atlasFeet(metres(berth))}]
 if(aboard()){
  const calls=[]
  for(let i=train.next;i>=0&&i<=LAST;i+=train.dir)calls.push({i,name:stops[i],eta:callDelay(i),point:atlasFeet(metres(platforms[i]))})
  return calls
 }
 if(mode!=='local'||!riding)return []
 const {r,v,p}=tripNow(),calls=[]
 for(let i=v.stop;i<r.stops.length;i++){
  const eta=callDelay(i)
  if(!Number.isFinite(eta))continue
  const q=r.stops[i]
  calls.push({i,eta,name:q.name,point:p.points[i]||(q.platform?atlasFeet(q.platform):null)})
 }
 return calls
}
// Offer one upcoming call on the occupied run. A place is a geographic
// hint only. A timetable must identify the exact scheduled vehicle.
function stopSuggestion(){
 if(!runKey()||blink||crossing||rideTarget?.stage==='open')return null
 if(panel==='timetable'){
  if(mode!=='local'||!riding)return null
  const {p,day,trip}=tripNow(),c=transitChoice
  if(c.p.key!==p.key||c.day!==day||c.trip!==trip)return null
  const call=rideCalls().find(q=>q.i===c.stop)
  return call?{call,detail:'On this trip'}:null
 }
 const place=panel==='location'?placeChoice:mapDestination
 if(!place)return null
 let best=null,distance=1320
 for(const call of rideCalls()){
  if(!call.point||!Number.isFinite(call.eta))continue
  const d=Math.hypot(call.point[0]-place.center[0],call.point[1]-place.center[1])
  if(d<distance||!best&&d===distance){best=call;distance=d}
 }
 if(!best)return null
 const where=panel==='location'?'this place':place.name
 return {call:best,detail:playerDistance(distance*.3048)+' from '+where+' · straight line'}
}
function stopShortcut(){
 return runKey()?'<button id="stopReminder" hidden><strong id="stopReminderName"></strong><small id="stopReminderDetail"></small></button>':''
}
let reminderView=''
function paintStopShortcut(force=false){
 if(!['timetable','location','passenger'].includes(panel)&&!shuttleJourneyOpen(panel))return
 if(!force&&!runKey())return
 const button=$('stopReminder')
 if(!button)return
 const key=runKey(),v=mode==='local'?riding:null
 const signature=[panel,key,v?.stop,v?.open,v?.turning,aboard()?train.next:null,train.dir,
  !!crossing,!!blink,rideTarget?.i,rideTarget?.stage,mapDestination?.name,mapDestination?.center].join('/')
 if(!force&&signature===reminderView)return
 reminderView=signature
 const suggestion=stopSuggestion()
 button.hidden=!suggestion
 if(!suggestion){
  button.onclick=null
  if(document.activeElement===button)$('close').focus({preventScroll:true})
  return
 }
 const {call,detail}=suggestion
 const selected=rideTarget?.i===call.i
 const verb=selected?'Cancel reminder':rideTarget?'Move reminder to':'Remind me at'
 hudText('stopReminderName',verb+(selected?' · ':' ')+call.name)
 hudText('stopReminderDetail',detail)
 button.setAttribute('data-selected',String(selected))
 const owner=panel,prior=rideTarget
 button.onclick=()=>{
  // A live stop may have passed between pointer-down and activation.
  if(panel!==owner||runKey()!==key||rideTarget!==prior||stopSuggestion()?.call.i!==call.i)return
  requestArrival(selected?-1:call.i)
  if(panel==='passenger')passengerPage()
  else if(shuttleJourneyOpen(panel))renderShuttleControls()
  else paintStopShortcut(true)
  $('stopReminder')?.focus({preventScroll:true})
 }
}
function requestArrival(i){
 cancelReminder()
 const call=rideCalls().find(q=>q.i===i)
 if(call){
  rideTarget={...call,key:runKey(),stage:'riding',departed:atRideStop()!==i}
  watchArrival()
 }
 paintRide()
}
function watchArrival(){
 if(!rideTarget&&!rideBoost)return
 const key=runKey()
 if(blink||!key||rideTarget&&rideTarget.key!==key){cancelReminder();return}
 if(rideBoost&&(key!==rideBoost.key||riding?.exitIn<=43||rideBoost.departure&&(
  atRideStop()!==rideBoost.stop||rideRemaining()<=4)))stopBoost()
 const t=rideTarget
 if(!t)return
 if(atRideStop()!==t.i)t.departed=true
 if(t.departed&&atRideStop()===t.i){
  if(t.stage!=='open'){
   t.stage='open';t.eta=0;stopBoost()
   if(simulation.rate>1)simulation.rate=1
   wakeHud()
   if(uiPrefs.pauseOnArrival&&!simulation.paused)timeCommand('pause')
  }
  return
 }
 if(t.stage==='open'){cancelReminder();return}
 const delay=callDelay(t.i)
 if(!Number.isFinite(delay)){cancelReminder();return}
 // Seventh's simulated door takes a fraction of a second to open.
 t.eta=aboard()&&train.i===t.i&&train.waiting?0:delay
 if(t.eta<=25){
  stopBoost()
  if(simulation.rate>1)simulation.rate=1
  if(t.stage==='riding'){
   t.stage='near';wakeHud()
   if(uiPrefs.arrivalBell)chime()
  }
 }
}
function boostJourney(){
 if(rideBoost){stopBoost();return}
 if(!runKey()||blink||crossing||riding?.exitIn<=43)return
 const departure=!rideTarget&&canStepOff()
 if(departure&&rideRemaining()<=4)return
 if(!departure&&!rideTarget){
  const next=rideCalls()[0]
  if(next){
   if(next.eta<=25)return
   requestArrival(next.i)
  }else if(!Number.isFinite(riding?.exitIn))return
 }
 if(!departure&&rideTarget&&rideTarget.stage!=='riding')return
 rideBoost={key:runKey(),departure,stop:atRideStop()}
 simulation.rate=8
 wakeHud()
}
// Each surface has its own controls, including the native map dialog.
// Only text and visibility change during a pulse, preserving keyboard focus.
const rideSurfaces=['hudTrip','panelTrip','mapTrip']
function rideSummary(){
 if(!runKey()||blink)return null
 const open=canStepOff(),v=mode==='local'?riding:null,t=rideTarget
 const edge=v&&Number.isFinite(v.exitIn)&&v.exitIn<=v.left&&!open
 const line=v?v.line:aboard()?'16':'Track 1'
 const name=v?edge?'Dallas city limit':v.name:aboard()?stops[open?train.i:train.next]:'Union Terminal'
 const wait=v?edge?v.exitIn:v.left:aboard()&&!open?train.eta:rideRemaining()
 const status=open?'Doors open':edge?'Leaving Dallas':v?.turning?'Turning':'Next'
 const detail=t?.stage==='open'?'Your stop · Doors open':t?.stage==='near'?'Approaching · '+waitText(t.eta):
  t?'Your stop · '+waitText(t.eta):status+' · '+waitText(Math.max(0,wait))
 return {line,name:t?.name||name,detail,urgent:!!t&&t.stage!=='riding',open:open&&(!t||t.stage==='open'),edge}
}
function openRidePanel(){
 if(!runKey()||blink||crossing)return
 if(mapDialog.open&&!windowMap){
  const mapParent=mapParentPanel,focus=mapReturnFocus
  closeGameMap()
  uiTrail.push({page:'game-map',focus,mapParent,scroll:0})
  uiReturning=true
  try{currentJourney()}finally{uiReturning=false}
 }else currentJourney()
}
function leaveFromRide(key,stop){
 if(!key||key!==runKey()||stop===false||atRideStop()!==stop||blink||crossing)return
 if(mapDialog.open){mapFromMenu=false;closeGameMap()}
 if(panel)resume()
 exitButton.onclick()
 paintRide()
}
function paintRide(){
 const key=runKey()
 if((rideTarget&&rideTarget.key!==key)||(rideBoost&&rideBoost.key!==key))cancelReminder()
 if(!key&&ridePaint==='off')return
 const a=rideSummary(),active=!!a
 const showMap=active&&!!gamePage&&mapDialog.open&&!(windowMap&&pairedPanel(panel))
 const journeyPage=panel==='passenger'||panel==='lines'&&aboard()
 const showPanel=active&&!!panel&&panel!=='game-map'&&(!journeyPage||$('dialog').scrollTop>165)
 const showHud=active&&!panel&&!windowMap&&(!!rideTarget||mode==='coach'||!hudOn('infoBox'))
 const message=a?.urgent?a.name+(a.open?' · Doors open':' · Approaching'):''
 if(message!==rideMessage){rideMessage=message;wakeHud()}
 const stop=active?atRideStop():false
 const signature=[key,stop,a?.name,a?.detail,showHud,showPanel,showMap,crossing!=null,rideBoost?.departure,
  !!rideTarget,!!rideBoost,panel,simulation.rate,simulation.paused].join('/')
 if(ridePaint===signature)return
 ridePaint=key?signature:'off'
 if(journeyPage&&$('arrivalStatus'))hudText('arrivalStatus',rideTarget&&a?a.detail:'')
 for(const [index,id] of rideSurfaces.entries()){
  const bar=$(id),visible=[showHud,showPanel,showMap][index]
  bar.hidden=!visible
  if(!visible){hudText(id+'Announcement','');continue}
  bar.setAttribute('data-alert',String(a.urgent))
  hudText(id+'Line',a.line)
  hudText(id+'Name',a.name)
  hudText(id+'Time',a.detail)
  const info=$(id+'Open'),leave=$(id+'Leave')
  info.title='Current journey · '+a.name+' · '+a.detail
  info.onclick=journeyPage&&id==='panelTrip'?()=>{$('dialog').scrollTop=0;paintRide()}:openRidePanel
  leave.hidden=!a.open||!!crossing||id==='hudTrip'
  leave.onclick=()=>leaveFromRide(key,stop)
  hudText(id+'Announcement',message)
 }
 if(aboard()&&panel==='lines'&&$('rideStatus'))hudText('rideStatus',a?.detail||'')
 if(active&&$('rideFast')&&(panel==='passenger'||panel==='lines')){
  const button=$('rideFast'),depart=!rideTarget&&canStepOff()
  const next=!depart&&!rideTarget?rideCalls()[0]:null
  const boundary=!next&&Number.isFinite(riding?.exitIn)
  button.textContent=rideBoost?'Return to 1×':depart?'8× until departure':rideTarget?'8× to my stop':
   boundary?'8× toward city limits':'8× to next stop'
  const enoughTime=depart?rideRemaining()>4:rideTarget?rideTarget.stage==='riding':boundary||next?.eta>25
  button.hidden=!rideBoost&&(!!crossing||riding?.exitIn<=43||!enoughTime)
 }
}
function rideControls(){
 const calls=rideCalls()
 if(rideTarget&&!calls.some(q=>q.i===rideTarget.i))calls.unshift(rideTarget)
 const options=[['off','Off'],...calls.map(q=>[String(q.i),transitEsc(q.name)])]
 const dropdown=calls.length?settingChoice('alightAt','Remind me at',options,rideTarget?String(rideTarget.i):'off'):''
 const fast=canStepOff()||calls.length||rideBoost||Number.isFinite(riding?.exitIn)&&riding.exitIn>43
 if(!dropdown&&!fast)return ''
 return '<div class="rideControls preferences">'+stopShortcut()+dropdown+
  (rideTarget?'<p id="arrivalStatus"></p>'+settingSwitch('pauseOnArrival','Pause at my stop',uiPrefs.pauseOnArrival)+
   settingSwitch('arrivalBell','Arrival sound',uiPrefs.arrivalBell):'')+
  (fast?'<button class="chip" id="rideFast"></button>':'')+'</div>'
}
function bindRideControls(){
 paintStopShortcut(true)
 function redraw(focus){
  if(panel==='passenger')passengerPage()
  else if(panel==='lines')renderShuttleControls()
  $(focus)?.focus({preventScroll:true})
 }
 if($('alightAt'))$('alightAt').onchange=()=>{
  const value=$('alightAt').value
  requestArrival(value==='off'?-1:Number(value))
  redraw('alightAt')
 }
 if(rideTarget){
  settingFlag('pauseOnArrival',()=>!!uiPrefs.pauseOnArrival)
  settingFlag('arrivalBell',()=>!!uiPrefs.arrivalBell)
 }
 if($('rideFast'))$('rideFast').onclick=()=>{boostJourney();paintSimulation();redraw('rideFast')}
 ridePaint='';paintRide()
}
function renderShuttleControls(){
 const node=$('shuttleJourney')
 if(!node)return
 const i=train.open?train.i:train.next
 const point=rideTarget?.point||atlasFeet(metres(platforms[i]))
 const links=nearbyTransfers(null,point,sec+(rideTarget?.eta??(train.open?0:train.eta)),500,6,true)
 node.innerHTML='<div class="serviceBook"><div class="serviceWay"><div><strong>'+transitEsc(stops[i])+'</strong><small id="rideStatus">'+rideSummary().detail+'</small></div></div>'+
  (train.open?'<button class="primary" id="rideLeave">Step off here</button>':'')+rideControls()+
  connectionList(links,rideTarget?.name||stops[i])+'</div>'
 if(train.open)$('rideLeave').onclick=()=>leaveFromRide('seventh',i)
 bindRideControls();bindConnections(links)
}
