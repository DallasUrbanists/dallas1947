// Only the city clock uses scaled time. Input, camera, fades and alerts use
// elapsed real time. A panel is never an implicit pause or unpause command.
const rates=[.25,.5,1,2,4,8,16]
const simulation={paused:false,rate:1}
let liveMinute=-1
let paintedTime='',livePage='',liveSecond=-1,rideSignature='',nextMapPulse=0
function resetSimulation(){
 if(activeWalk())mapDestination=null
 walkPlan=null;travelMidnights=0
 cancelReminder()
 simulation.paused=false;simulation.rate=1
 paintedTime=livePage=rideSignature='';liveSecond=-1;nextMapPulse=0
}
function walkingIntent(){
 if(uiPrefs.walkResume===true&&simulation.paused&&mode==='foot'&&!viewing&&!crossing&&sceneInput()){
  timeCommand('pause',true)
 }
}
function acceptPlayKey(key){
 if(['w','a','s','d'].includes(key))walkingIntent()
 keys.add(key)
}
function timeCommand(command,fromWalk=false){
 if(mode==='intro'||blink||trial||mapOnly)return
 if(command==='pause'){
  simulation.paused=!simulation.paused
  walking=false
  if(!fromWalk){clearMapWalk();keys.clear();resetTouch()}
  last=performance.now()
  audioPause(simulation.paused)
 }else{
  rideBoost=null
  const i=rates.indexOf(simulation.rate)
  simulation.rate=command==='normal'?1:rates[clamp(i+(command==='faster'?1:-1),0,rates.length-1)]
 }
 wakeHud();paintSimulation()
 if(panel==='atlas'||windowMap)sendMapPulse(performance.now(),true)
}
function timeShortcut(e,k){
 const cmd=({z:'pause','[':'slower',']':'faster'})[k]
 if(!cmd||mode==='intro'||e.altKey||e.ctrlKey||e.metaKey||trial||
    document.activeElement?.matches?.('input:not([type=range]),select,textarea,[contenteditable]'))return false
 e.preventDefault()
 if(!e.repeat)timeCommand(cmd)
 return true
}
function paintSimulation(){
 if(mode==='intro')return
 const {rate,paused}=simulation
 const leaving=mode==='local'&&riding?.exitIn<=43
 const key=[activeDay,Math.floor(sec),rate,paused,leaving,panel].join('/')
 if(key===paintedTime)return
 paintedTime=key
 const speed=rate+'×',label=paused?'Play':'Pause'
 hudText('clock',paused?'Paused · '+clock(sec,false):rate===1?uiWhen(activeDay,sec):clock(sec,false)+' · '+speed)
 $('hud').setAttribute('data-time-status',String(paused||rate!==1))
 const button=$('hudPause')
 button.setAttribute('aria-label',label+' simulation')
 button.setAttribute('data-paused',String(paused))
 button.title=label+' simulation (Z)'
 hudText('simIcon',paused?'▶':'Ⅱ')
 hudText('simClock',clock(sec))
 hudText('simRate',speed)
 hudText('simPause',label)
 $('simRate').setAttribute('aria-label','Simulation speed '+speed+' · Reset to normal')
 $('simPause').setAttribute('data-paused',String(paused))
 $('simSlower').disabled=rate===rates[0]
 $('simFaster').disabled=rate===rates.at(-1)
 $('simAlert').hidden=!leaving
 if(leaving)hudText('simAlert','Leaving Dallas · '+Math.ceil(riding.exitIn)+' sec · Return to '+riding.returnName)
 if(panel==='game-menu'){
  hudText('pauseLocation',uiHere())
  const day=$('menuTime')?.querySelector?.('small')
  if(day)day.textContent=dayLabel[activeDay]
 }
}
function advanceSimulation(delta){
 watchArrival()
 if(simulation.paused||delta<=0){checkWalk();return}
 const moving=walkPad.x||walkPad.y||['w','a','s','d'].some(k=>keys.has(k))
 if(simulation.rate>1&&mode==='foot'&&moving&&uiPrefs.walkRealTime!==false)simulation.rate=1
 // Bound catch-up after a stall. Sample occupied trips in small steps so a
 // terminal hand-off, door interval or exit cannot disappear between frames.
 let remaining=mode==='local'?Math.min(delta,120):delta
 while(remaining>1e-8&&!blink&&!simulation.paused){
  if(mode==='local'&&riding?.exitIn<=43&&simulation.rate>1)simulation.rate=1
  const dt=Math.min(remaining*simulation.rate,mode==='local'||rideTarget||rideBoost?1:seventhTour?4:86400)
  remaining-=dt/simulation.rate
  changeClock(dt)
  refresh(true)
  watchArrival()
  if(seventhTour)updateSeventhTour()
 }
 checkWalk()
 rememberGameTime()
}
let lastMapYaw=0,lastMapPin=null
function sendMapPulse(now,force=false){
 if(!gamePage||!atlasDialog.open||mode==='intro'||(!force&&(now<nextMapPulse||windowMap&&panelExpanded)))return
 paintRide()
 nextMapPulse=now+250
 if(!force&&simulation.paused&&lastMapYaw===player.yaw&&lastMapPin===mapDestination)return
 lastMapYaw=player.yaw;lastMapPin=mapDestination
 const warning=mode==='local'&&riding?.exitIn<=43?'Leaving Dallas · '+Math.ceil(riding.exitIn)+' sec':''
 atlasFrame.contentWindow?.postMessage({type:'game-live',scene:atlasScene(true),seconds:sec,
  day:activeDay,paused:simulation.paused,rate:simulation.rate,warning},'*')
}
function refreshLivePanel(now){
 if(panel==='atlas'){sendMapPulse(now);livePage=panel;return}
 const second=Math.floor(sec)
 const opened=livePage!==panel
 const minute=Math.floor(sec/60),changed=liveMinute!==minute
 if(!opened&&second===liveSecond)return
 paintStopShortcut()
 liveMinute=minute
 livePage=panel;liveSecond=second
 if(panel==='departures')updateTerminalClock()
 if(panel==='location'){
  hudText('placeDistance',placeDirection())
  if(changed&&$('placeBoard')?.open)placeBoard()
  if(mode==='foot'&&($('directBoard')?.open||$('changeBoard')?.open)&&
   (changed||!directOrigin||feetApart(directOrigin,atlasFeet(passengerFix()))>=100))directBoard(!!$('changeBoard')?.open)
 }
 if(panel==='lines'){
  updateLineClock()
  if(aboard()&&$('shuttleJourney')){
   const signature=['seventh',train.j,train.open,rideTarget?.i].join('/')
   if(rideSignature!==signature){rideSignature=signature;renderShuttleControls()}
  }
 }
 if(panel==='timetable'){
  if(transitChoice.direct)paintWalk(transitChoice.direct)
  const {p,day,trip,stop}=transitChoice
  if(!transitChoice.direct&&p.starts[day].length&&$('tripEarlier'))$('tripEarlier').hidden=!(day===activeDay&&transitAt(p,day,trip,stop)<sec)
 }
 if(panel!=='passenger'&&panel!=='nearby')return
 if(panel==='passenger'&&mode==='coach'){
  const signature='coach/'+canStepOff()+'/'+rideTarget?.stage
  if(!opened&&rideSignature===signature&&!changed){hudText('rideStatus',rideSummary().detail);return}
  rideSignature=signature;passengerPage();return
 }
 const v=riding
 if(panel==='passenger'&&(mode!=='local'||!v)){resume();return}
 if(panel==='passenger'){
  const signature=[v.key,v.stop,v.open,v.turning,canStepOff(),v.exitIn<=v.left,rideTarget?.i].join('/')
  if(!opened&&signature===rideSignature&&!changed){
   if(!v.turning&&!(v.exitIn<=v.left))hudText('rideStatus',(v.open?'Doors open · ':'In ')+waitText(Math.max(0,v.left)))
   return
  }
  rideSignature=signature
 }else if(!opened&&!changed&&!nearbyMoved())return
 const focus=document.activeElement?.id,top=$('dialog').scrollTop
 if(panel==='passenger')passengerPage()
 else nearbyPage()
 $('dialog').scrollTop=top
 if(focus&&focus!==document.activeElement?.id)($(focus)||$('close')).focus({preventScroll:true})
}
