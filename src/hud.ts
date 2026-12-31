// Gameplay HUD. Only offer the actions that the player can take at this instant.
function hudText(id,value){
 const node=$(id)
 if(node.textContent!==value)node.textContent=value
}
function hudLocation(place,detail='',badge=''){
 hudText('where',place)
 hudText('route',detail)
 hudText('lineNo',String(badge))
}
function hudArrival(v){
 if(!v)return 'No service'
 if(!v.wait)return 'At stop'
 if(v.wait<300)return 'Due in '+waitText(v.wait)
 return (v.arrival>=86400?'Tomorrow ':'Due ')+clock(mod(v.arrival,86400),false)
}
function footHud(cmd){
 const place=locationName(player)
 if(inStore(player)){
  hudLocation('Skillern’s',dist(player,counter)<2.82?'Soda fountain':'Ruth is at the counter')
  return
 }
 if(cmd.startsWith('Board ')){
  const car=openCar()
  if(car){
   hudLocation(car.name,'Doors open · '+waitText(car.left),car.line)
   return
  }
 }
 const i=cmd==='Board streetcar'?train.i:nearPlatform()
 if(i>=0){
  hudLocation(stops[i],countdown(i),'16')
  return
 }
 if(atTitche(player)||dist(player,{x:visits[0][3],z:visits[0][4]})<4){
  hudLocation(place,'Titche-Goettinger')
  return
 }
 if(cmd==='See local departures'){
  const pair=nearestConnection(player,4)
  if(pair){
   const [i,j]=pair,r=localRoutes[i],v=localNext(sec,activeDay,i,j)
   hudLocation(r.stops[j].name,r.destination+' · '+hudArrival(v),r.line)
   return
  }
 }
 if(beyondSurvey(player)){
  const here=metres(player),nearby=environment.platformAt(here)
  if(nearby){
   const {stop,line}=nearby
   hudLocation(stop.name,playerDistance(dist(here,stop.platform))+' to stop',line.line)
  }else{
   const {place,subtitle}=districtAt(here)
   hudLocation(place,subtitle==='Dallas · Texas'?'':subtitle)
  }
  return
 }
 hudLocation(place)
}
function stationHud(){
 const tt=trainTime(sec)
 if(mode==='coach'){hudLocation('Union Terminal · Coach',(tt.open?'Departs in ':'Returns in ')+waitText(tt.remaining),'UT');return}
 if(island(player)>=0){
  const car=services.find(v=>v.mainline&&v.open&&island(stopSpot(v))===island(player)&&dist(player,stopSpot(v))<5)
  if(car){
   hudLocation(car.platform.name,operatingLine(car.route).name+' · '+(car.final?'Arrived':'Departs in '+waitText(car.left)),'UT')
   return
  }
  if(dist(player,berth)>=5.6){hudLocation('Union Terminal','Midway stairs · '+playerDistance(Math.abs(player.z-midwayZ)));return}
 }
 hudLocation('Union Terminal',playerDistance(dist(metres(player),metres(berth)))+' to train · '+(tt.open?'Departs in ':'Returns in ')+waitText(tt.remaining))
}
function viewHud(){
 if(viewing==='windows'){
  hudLocation('Neiman-Marcus','1618 Main · Window '+(windowNo+1)+' of 3')
  hudText('windowName',salonNames[windowNo])
 }else if(viewing==='bank')hudLocation('Mercantile National Bank','1943 clock · '+clock(sec))
 else hudLocation('Flying Red Horse','Magnolia Building')
}
function hudSight(){
 if(viewing||mode!=='foot'||crossing||blink)return ''
 const {x,z}=player
 if(x>=667&&x<=750&&z>=-77&&z<=39)return 'horse'
 if(x>=841&&x<=910&&z>=7&&z<=82)return 'bank'
 return ''
}
function canStepOff(){
 return mode==='local'?!!riding?.open:mode==='coach'?trainTime(sec).open:aboard()&&train.open
}
let shownCommand='',shownExit=false
function hudActions(cmd){
 const ready=!crossing&&!blink
 const primary=$('prompt'),step=cmd.startsWith('Step off')
 const label=cmd==='Take a window seat'?'Sit by the window':cmd==='See local departures'?'Nearby departures':cmd
 if(shownCommand!==cmd){
  shownCommand=cmd
  if(cmd)wakeHud()
  hudText('hint',label)
  primary.setAttribute('aria-label',label)
 }
 primary.hidden=!ready||!cmd
 const exitReady=ready&&!step&&canStepOff()
 if(exitReady&&!shownExit)wakeHud()
 shownExit=exitReady
 $('exit').hidden=!shownExit
 const sight=hudSight()
 const extra=$('sight')
 extra.hidden=!sight||cmd.startsWith('Board ')||cmd==='See the Mercantile clock'||cmd==='See local departures'||cmd==='Show next streetcar'
 if(!extra.hidden){
  const key=sight==='horse'?'G':'C'
  hudText('sightKey',key)
  hudText('sightLabel',sight==='horse'?'View Pegasus':'View the clock')
  extra.setAttribute('aria-keyshortcuts',key)
 }
}
function updateHud(cam){
 electricNotice()
 updateDestination()
 const cmd=action()
 const perspective=cameraSettings.mode==='third'?'third':'first'
 $('cameraBtn').setAttribute('aria-label','Camera settings ('+perspective+' person selected)')
 paintSimulation()
 hudText('compass',['N','NE','E','SE','S','SW','W','NW'][mod(Math.round(cam.yaw*4/PI),8)])
 $('windowTour').hidden=viewing!=='windows'
 if(!aboard()&&mode!=='local')$('journey').hidden=true
 if(viewing)viewHud()
 else if(mode==='local'&&riding)connectionHud()
 else if(aboard()){
  hudLocation('Seventh → '+destination(train.dir),train.waiting?stops[train.i]+'  ·  Departs in '+waitText(train.left):'Next · '+stops[train.next]+' in '+waitText(train.eta),'16')
  routeStrip()
 }else if(mode==='coach'||terminalDistrict(player))stationHud()
 else if(mode==='bench')hudLocation(locationName(player),'Seated on bench')
 else footHud(cmd)
 hudActions(cmd)
 const note=$('notify')
 if(!note.hidden&&(performance.now()>noticeEnd||noticeKind==='travel'&&(
    !hudOn('travelNotices')||hudOn('infoBox')&&note.textContent===$('where').textContent)))note.hidden=true
 paintRide()
 uiHud()
 updateMiniMap()
}
