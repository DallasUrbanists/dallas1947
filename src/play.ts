const $=(id:string)=>document.getElementById(id) as any
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const keys=new Set<string>()
let crossing=null
function crossDoor(from,into,dir){
 if(cameraSettings.mode==='third'){crossing=null;return}
 const localCam=local(train,from)
 let endSign=dir===1?Math.sign(localCam.z)||1:1
 const h=world(train,1.385,endSign*5.7)
 const a=world(train,.09,endSign*5.7)
 const street=world(train,2.5,endSign*5.7)
 if(reduced()||!last||train.left<1.83||dist(from,into)>10.4){crossing=null;return}
 const rise=surfaceRise(train,poseM(train))
 let path=[{...street,y:rise+1.67},{...h,y:rise+2.053},{...a,y:rise+2.414}]
 crossing={from,points:[from,...(dir===1?path:path.reverse()),into],start:performance.now(),into}
}
function interpolate(cam,now){
 if(!crossing)return cam
 const t=clamp((now-crossing.start)/1290,0,1),u=(t*t*(3-2*t))*4,j=Math.min(3,Math.floor(u))
 let a=crossing.points[j],b=crossing.points[j+1],f=u-j
 const start=crossing.from,end=crossing.into
 let c={x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f),yaw:start.yaw+(mod(end.yaw-start.yaw+PI,2*PI)-PI)*t,pitch:mix(start.pitch,end.pitch,t),zoom:mix(start.zoom,end.zoom,t)}
 if(t===1)crossing=null
 return c
}
function exitRide(){
 let cam=eyeCamera()
 leave(train.i)
 crossDoor(cam,eyeCamera(),-1)
 notify('You’re on '+stops[train.i])
}
let sec=originTime+3,mode='intro',panel='',last=0,noticeEnd=0,boardedAt=-1,seatSide=1,seatZ=0
let player={x:34.7,z:9.01,yaw:2.202,pitch:0},rideZ=4.19,bench=null,walkCycle=0,walking=false
let train=transit(sec),traffic=automobiles(sec),travelers=people(sec),draw,engineName=''
let viewing=false,windowNo=0
function toggleView(which='horse'){
 resetTouch()
 if(mode!=='foot'){notify('Step onto the street for a closer look');return}
 keys.clear();walking=false
 viewing=viewing===which?false:which
 if(!viewing){
  if(!openPoint(player))leave(nearest(player))
  notify('Back on foot  ·  '+locationName(player))
 }else{$('notify').hidden=true;noticeEnd=0}
}
function browseWindows(step){
 windowNo=mod(windowNo+step,3)
}
const aboard=()=>mode==='ride'||mode==='seat'
function clock(t,seconds=true){
 let h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=Math.floor(t)%60,fmt=i=>String(i).padStart(2,'0')
 return (h%12||12)+':'+fmt(m)+(seconds?':'+fmt(s):'')+(h<12?' AM':' PM')
}
function notify(msg){
 $('notify').textContent=msg;$('notify').hidden=false;noticeEnd=performance.now()+3200
}
function refresh(activeFrame=false){
 train=transit(sec);services=localTraffic(sec,activeDay).concat(electricTraffic(sec,activeDay),coachTraffic(sec,activeDay))
 regional=MILESTONE>=4?regionalActors(sec,activeDay):[]
 if(relief.active)assignVehicleLevels([train,...services,...regional])
 syncRider()
 const focus=activeFrame&&!viewing&&!blink&&(mode==='foot'||mode==='local')?(riding||player):null
 streetFlow(sec,focus)
}
function nearPlatform(){
 return platforms.findIndex(s=>dist(player,s)<5.12)
}
function nearDoor(){
 let q=local(train,player)
 return q.x>0&&q.x<4.7&&Math.abs(Math.abs(q.z)-5.7)<1.85
}
function canBoard(){return sameLevel(player,train)&&train.open&&(nearPlatform()===train.i||nearDoor())}
function board(){
 if(!canBoard())return
 let before=eyeCamera(),p=local(train,player)
 mode='ride';boardedAt=train.j;rideZ=p.z<0?-4.12:4.12
 player.yaw=train.dir<0?PI:0;player.pitch=-.039
 beginRideCamera();walking=false
 crossDoor(before,eyeCamera(),1)
 notify('On board  ·  Walk the aisle or take a seat')
}
function leave(i){
 seventhTour=false
 viewing=false
 let s=platforms[i]
 player={...surfaceTag(s),x:s.x,z:s.z,yaw:i===0?1.03:i===1?PI+.947:i===2?PI-.87:i===3?PI+.68:s.vertical?1.18:PI-.48,pitch:i===0?.377:i<=2?.17:.012};mode='foot';bench=null
}
// Main's north sidewalk, looking east past the two Akard street signs.
const mainAkardStart={x:690.72,z:96.806,yaw:1.7166,pitch:.2006}
const positionKey='dallas1947.position.v1'
let nextPositionSave=0
function savePosition(){
 if(blink)return
 if(mode==='intro'||trial||mapOnly)return
 const p={...surfaceTag(player),x:player.x,z:player.z,yaw:indoorRig?.yaw??player.yaw,
   pitch:indoorRig?indoorRig.pitch+.13:player.pitch}
 // Transit is deterministic at a given service day and second. World coordinates
 // alone would leave a rider at the boarding point or in the roadway.
 const context=mode==='bench'?{index:benches.indexOf(bench)}:
  mode==='local'?{key:riding?.key,chosenBoard,satDown,aisle}:
  mode==='coach'?{coachSeat,coachZ}:aboard()?{boardedAt,rideZ,seatSide,seatZ}:{}
 const rider=mode==='local'?riding:aboard()?train:mode==='coach'?consist(sec)[1]:player
 try{localStorage.setItem(positionKey,JSON.stringify({p,level:surfaceOf(rider),mode,sec,day:activeDay,facing:avatarYaw,...context}))}catch{}
}
function readPosition(){
 try{
  const s=JSON.parse(localStorage.getItem(positionKey)),p=s?.p
  if(p&&[p.x,p.z,p.yaw,p.pitch,s.sec,s.facing].every(Number.isFinite)&&
     (island(p)>=0||(p.x>=-148.35&&p.x<=extent.east&&p.z>=extent.south&&p.z<=extent.north)||(neighborhoodWalk(p)||relief.bridgeAt(metres(p)))&&cityLimit(atlasFeet(metres(p))).inside)&&
     Math.abs(p.pitch)<=PI/2&&s.sec>=0&&s.sec<86400&&[0,1,2,3].includes(s.day)&&
     ['foot','bench','local','ride','seat','coach'].includes(s.mode))return s
 }catch{}
 return null
}
function restorePosition(s){
 const bounded=(n,limit)=>Number.isFinite(n)&&Math.abs(n)<=limit
 const savedCar=s.mode==='local'?services.find(a=>a.key===s.key):s.mode==='coach'?consist(sec)[1]:['ride','seat'].includes(s.mode)?train:null
 if(s.level&&surfaceOf(savedCar||s.p)!==s.level)return false
 if(!savedCar&&!relief.support(metres(s.p),surfaceOf(s.p)))return false
 if(s.mode==='foot'){
  if(!openPoint(s.p))return false
 }else if(s.mode==='bench'){
  if(!Number.isInteger(s.index)||!benches[s.index]||dist(s.p,benches[s.index])>2.54)return false
  bench=benches[s.index]
 }else if(s.mode==='local'){
  const v=services.find(a=>a.key===s.key)
  if(!v||!Number.isInteger(s.chosenBoard)||s.chosenBoard<0||s.chosenBoard>=operatingLine(v.route).stops.length||
     typeof s.satDown!=='boolean'||!Number.isFinite(s.aisle)||s.aisle< -v.half+1.55||s.aisle>v.door-.62)return false
  riding=v;chosenBoard=s.chosenBoard;satDown=s.satDown;aisle=s.aisle
 }else if(s.mode==='coach'){
  if(!bounded(s.coachZ,8.7)||![-1,0,1].includes(s.coachSeat))return false
  coachZ=s.coachZ;coachSeat=s.coachSeat
 }else{
  if(!Number.isInteger(s.boardedAt)||!bounded(s.rideZ,5.74)||!bounded(s.seatZ,7.2)||![-1,1].includes(s.seatSide))return false
  boardedAt=s.boardedAt;rideZ=s.rideZ;seatSide=s.seatSide;seatZ=s.seatZ
 }
 const {x,z,yaw,pitch}=s.p
 player={...surfaceTag(s.p),x,z,yaw,pitch};mode=s.mode
 return true
}
function exploreDallas(){
 const saved=readPosition()
 if(saved)activeDay=saved.day
 start(saved?.sec)
 const restored=saved&&restorePosition(saved)
 if(!restored)player={...mainAkardStart}
 resetCameraRig()
 camera(0)
 avatarYaw=restored?saved.facing:1.5*PI
}
function start(time=startingGameTime()){
 seventhTour=false
 uiClearPanel();uiFocus=null;
 viewing=false;crossing=null;bench=null;served=false;walking=false;$('notify').hidden=true;noticeEnd=0
 sec=time;refresh();keys.clear()
 player={x:34.7,z:9.01,yaw:2.202,pitch:0}
 mode='foot';resetCameraRig();last=performance.now();$('intro').hidden=true;$('hud').hidden=false
 rememberGameTime();cvs.focus()
 beginSession()
}
function action(){
 if(viewing)return viewing==='windows'?'Leave the display':'Return to the street'
 if(mode==='local')return rideChoice()
 if(mode==='coach')return cameraSettings.mode==='first'&&trainTime(sec).open?'Step off · Union Terminal':coachSeat?'Stand up':'Take a window seat'
 if(mode==='foot'){
   if(terminalDistrict(player)){
    const car=openCar()
    if(car?.mainline)return 'Board '+car.line+' · '+car.destination
    if(island(player)>=0&&Math.abs(player.z-midwayZ)<5)return 'Change platforms'
    if(dist(player,berth)<5.6)return trainTime(sec).open?'Board passenger train':'Meet the train'
    return ''
   }
   const a=openCar()
   if(a)return 'Board '+a.line+' · '+a.destination
   if(dist(player,{x:694.8,z:26})<5.1||dist(player,{x:680,z:9})<5.1)return 'Read about the Adolphus'
   if(dist(player,{x:728.4,z:9})<5.8)return 'Read about Magnolia'
   if(player.z>=76&&player.z<81.53&&player.x>852.38&&player.x<868.42)return 'Browse the windows'
   if((player.x>841&&player.x<852.38&&player.z>=76&&player.z<81.53)||
      (player.x>=868&&player.x<873&&player.z>12&&player.z<76)||
      (player.x>841&&player.x<868&&Math.abs(player.z-9.6)<2.6))return 'About Neiman Marcus'
   if((player.x>891&&player.x<910&&(Math.abs(player.z-78.52)<2.94||Math.abs(player.z-9.48)<2.94))||
      (player.x>886.9&&player.x<892&&player.z>12&&player.z<76))return 'See the Mercantile clock'
   if(storeAction())return storeAction()
   if(canBoard())return 'Board streetcar'
   if(benches.some(q=>dist(player,q)<2.53))return 'Sit on bench'
   if(nearPlatform()>=0)return 'Show next streetcar'
   if(nearestConnection(player,4))return 'See local departures'
   if(atTitche(player))return 'About Titche-Goettinger'
   if(dist(player,{x:0,z:0})<6)return 'Inspect the turn'
 }
 if(mode==='bench')return 'Stand up'
 if(aboard()){
   if(cameraSettings.mode==='first'&&train.open&&train.j!==boardedAt)return 'Step off · '+stops[train.i]
   if(mode==='seat')return 'Stand up'
   return 'Take a window seat'
 }
 return ''
}
function interact(){
 if(panel||mode==='intro')return
 let cmd=action()
 if(viewing){toggleView(viewing);return}
 if(mode==='local'){
   if(cmd.startsWith('Step off'))stepDown()
   else {satDown=!satDown;player.yaw=satDown?-1.19:0;player.pitch=-.035}
   return
 }
 if(cmd==='Change platforms'){show('platforms');return}
 if(cmd==='See local departures'){show('lines');return}
 if(cmd.startsWith('Board ')&&cmd.includes(' · ')){joinCar(openCar());return}
 if(cmd==='About Titche-Goettinger'){show('titche');return}
 if(cmd==='Browse the windows'){windowNo=windowIndex(player);toggleView('windows');return}
 if(cmd==='See the Mercantile clock'){toggleView('bank');return}
 if(cmd==='About Neiman Marcus'){show('main');return}
 if(cmd==='Meet the train'){meetTrain();return}
 if(mode==='coach'&&cmd.startsWith('Step off')){atTerminal();return}
 if(cmd==='Board passenger train'||mode==='coach'){rideTrain();return}
 if(cmd.startsWith('Read about')){show('landmarks');return}
 if(cmd&&cmd===storeAction()){handleStore(cmd);return}
 if(cmd==='Board streetcar')board()
 else if(cmd==='Sit on bench'){
   bench=benches.find(b=>dist(player,b)<2.53)
   player.yaw=bench.yaw;player.pitch=-.045;mode='bench'
 }else if(cmd==='Show next streetcar')show('shuttle')
 else if(cmd==='Inspect the turn')show('about')
 else if(mode==='bench'){
   Object.assign(player,world(bench,0,.86));mode='foot'
 }else if(aboard()){
   if(cmd.startsWith('Step off'))exitRide()
   else if(mode==='seat'){mode='ride';player.yaw=train.dir<0?PI:0;player.pitch=0}
   else{
    mode='seat'
    seatSide=sin(player.yaw)<-.01?-1:1;seatZ=vacantWindow(seatSide,rideZ,sec)
    player.yaw=(train.dir<0?PI:0)+(train.dir)*seatSide*1.455;player.pitch=-.065
   }
 }
}
function openPoint(p){
 if(relief.active){
  if(!relief.support(metres(p),surfaceOf(p)))return false
  if(surfaceOf(p)!=='ground'||relief.bridgeAt(metres(p)))return !blockedByTransport(p)
 }
 if(beyondSurvey(p)&&!terminalDistrict(p))return neighborhoodWalk(p)&&!blockedByTransport(p)
 if(palacePorch(p))return !blockedByTransport(p)
 if(adolphusPost(p)||entranceProjectionBlocks(p))return false
 const rise=courthouseFoot(p)||municipalFoot(p)
 if(rise<0)return false
 if(rise>0)return !blockedByTransport(p)
 if(blockedByTransport(p))return false
 if(p.x< -91)return stationWalk(p)&&!traffic.some(a=>Math.abs(p.x-a.x)<2.67&&Math.abs(p.z-a.z)<1.22)
 if(p.x<extent.west||p.x>extent.east||p.z<extent.south||p.z>extent.north)return false
 if(p.x>=12&&p.x<=24.8&&p.z>=12&&p.z<=24.8)return storeWalk(p)
 // Keep the avatar's shoulders off the projecting corner post and
 // adjoining display ledges. Leave the door and its side approaches open.
 if(p.x>11.51&&p.x<threshold.x-2.2&&p.z>11.51&&p.z<24.8)return false
 // The surveyed sidewalk also covers the strip immediately beside the
 // entrance. Apply the doorpost guard before that walkability shortcut.
 if(p.z>11.31&&p.z<12&&Math.abs(p.x-18.4)<1.8&&Math.abs(p.x-18.4)>.79)return false
 if(curb(p)>11.51)return surveyWalk(p)
 if(benches.some(b=>{let q=local(b,p);return Math.abs(q.z)<.614&&Math.abs(q.x)<1.32}))return false
 let q=local(train,p)
 if(sameLevel(p,train)&&Math.abs(q.x)<1.56&&Math.abs(q.z)<7.48)return false
 // Street traffic is tested in physical metres in blockedByTransport.
 const [u,v]=offsets(p),dx=Math.abs(u),dz=Math.abs(v)
 for(let k of [10.6,29])if(Math.hypot(dx-8.34,dz-k)<.44||Math.hypot(dz-8.34,dx-k)<.44)return false
 return true
}
function move(dt){
 if(viewing){storeRoute=null;return}
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 syncIndoorCamera()
 const turn=axis('arrowright','arrowleft'),tilt=axis('arrowup','arrowdown')
 if(turn||tilt){
  manualLookAt=performance.now()
  turnPlayer(turn*dt*1.87*sensitivity(),tilt*dt*1.1*sensitivity()*vertical())
 }
 let f=clamp(axis('w','s')-walkPad.y,-1,1),s=clamp(axis('d','a')+walkPad.x,-1,1)
 const speed=keys.has('shift')?4.9:touchRunSpeed()
 walkKeys.tick(dt)
 walking=false
 if(storeRoute){
  if(mode!=='foot'||storeRoute.actor!==player||f||s)storeRoute=null
  else return stepStoreWalk(dt)
 }
 if(rideView&&cameraSettings.mode==='third'&&(mode==='local'||mode==='coach'||aboard())){
  const v=vehicleCameraInfo()
  if(!v||v.seated)return
  const view=activeRideOrbit(),yaw=view?.yaw??0
  // W/S walk the aisle. A/D also work from a side-on cutaway.
  const direction=clamp(f*(cos(yaw)<0?-1:1)-s*sin(yaw),-1,1)
  const before=mode==='local'?aisle:mode==='coach'?coachZ:rideZ
  let after
  if(mode==='local')after=aisle=clamp(aisle+direction*dt*1.42,-riding.half+1.55,riding.door-.62)
  else if(mode==='coach')after=coachZ=clamp(coachZ+direction*dt*1.5,-8.7,8.7)
  else after=rideZ=clamp(rideZ+direction*dt*1.35,-5.74,5.74)
  walking=Math.abs(after-before)>.00001
  if(walking){walkCycle+=Math.abs(after-before)*4.5;player.yaw=after>before?0:PI}
 }else if(mode==='local'){
  if(!satDown)aisle=clamp(aisle+(f*cos(player.yaw)-s*sin(player.yaw))*dt*1.42,-riding.half+1.55,riding.door-.62)
 }else if(mode==='coach'&&!coachSeat){
   coachZ=clamp(coachZ+(f*cos(player.yaw)-s*sin(player.yaw))*dt*1.5,-8.7,8.7)
 }else if(mode==='ride'){
  rideZ=clamp(rideZ+(f*(cos(player.yaw)>=0?1:-1)-s*sin(player.yaw))*dt*1.35,-5.74,5.74)
 }else if(mode==='foot'){
   let interior=inStore(player),old=metres(player)
   let v=speed*dt/Math.max(1,Math.hypot(s,f))
   // Use the last displayed view throughout the physics substeps of a frame.
   // The requested yaw can differ substantially while clearing a corner.
   const heading=cameraSettings.mode==='third'?(indoorRig?.yaw??entryView?.yaw??player.yaw):player.yaw
   // Avoid inverse-survey roundoff while idle. Still check vehicle contacts below.
   if(f||s){
     let pos=fromMetres(world({...old,yaw:heading},s*v,f*v))
     const alongX={x:pos.x,z:player.z}
     if(cityStep(alongX))Object.assign(player,alongX)
     const alongZ={x:player.x,z:pos.z}
     if(cityStep(alongZ))Object.assign(player,alongZ)
   }
   if(!openPoint(player)){
    for(let veh of [train,...services,...regional.filter(v=>v.kind!=='person'),...traffic]){
     if(!sameLevel(player,veh))continue
     const pose=poseM(veh),q=local(pose,metres(player)),isTrain=veh===train,w=isTrain?1.72:(veh.halfW||veh.width/2||1.12)+.35
     if(Math.abs(q.x)<w&&Math.abs(q.z)<(isTrain?7.68:(veh.halfL||veh.half||2.74)+.37)){
      let dest=fromMetres(world(pose,q.x<0?-w:w,q.z))
      if(cityStep(dest))Object.assign(player,dest)
     }
    }
    if(!openPoint(player)&&!relief.authored(metres(player)))leave(nearest(player))
   }
   if(inStore(player)!==interior){syncIndoorCamera();chime()}
   walking=!!(f||s)
   if(thirdAvailable()){const actual=metres(player);walking=walking&&Math.hypot(actual.x-old.x,actual.z-old.z)>.0001
    if(walking)avatarYaw=angleToward(avatarYaw,heading+Math.atan2(s,f),1-Math.exp(-dt*14))
   }
   if(walking)walkCycle+=dt*speed*4.5
 }
}
function eyeCamera(){
 if(viewing==='horse')return horseView()
 if(viewing==='bank')return bankView()
 if(viewing==='windows')return windowView(windowNo)
 const weight=relief.active?relief.trimWeight(metres(player)):1
 const trim=weight*(Math.max(0,courthouseFoot(player),municipalFoot(player),ferrisRise(player),porchRise(player),elmLanding(player))+(curb(player)>7.68?.15:0))
 let v={...player,y:(mode==='foot'?surfaceRise(player):0)+1.636+trim+(walking&&!reduced()?.024*sin(walkCycle):0),zoom:1.61}
 if(mode==='intro'){
   let aspect=innerWidth/innerHeight
   return {x:950,y:2.59,z:85.9,yaw:aspect<1?.943:.827,pitch:aspect<1?.212:.292,zoom:aspect<1?1.15:1.57}
 }
 if(mode==='foot'&&Math.abs(player.x-704)<12&&player.z<0&&player.z> -83)v.zoom=1.61-.233*clamp((v.pitch-.2)/.3,0,1)
 if(mode==='foot'&&Math.abs(player.x-880)<13&&player.z>93)v.zoom=1.36
 if(mode==='local')return passengerCamera(v)
 if(mode==='coach')return coachCamera(v)
 if(mode==='bench')return {...v,x:bench.x,z:bench.z,y:1.391+surfaceRise(bench)}
 if(aboard()){
   let p=mode==='seat'?world(train,.764*seatSide,seatZ):world(train,0,rideZ)
   return {...v,...p,y:surfaceRise(train,poseM(train))+(mode==='seat'?2.064:2.412),yaw:player.yaw+train.yaw,zoom:1.33}
 }
 return v
}
function camera(dt=0){return playerCamera(eyeCamera(),dt)}
function updateHud(cam){
 electricNotice()
 updateDestination()
 const i=aboard()?train.i:nearest(player),txt=action()
 $('cameraBtn').setAttribute('aria-label','Camera settings ('+(cameraSettings.mode==='third'?'third':'first')+' person selected)')
 $('cameraMode').textContent=cameraSettings.mode==='third'?'3P':'1P'
 $('clock').textContent=dayLabel[activeDay]+' · '+clock(sec,false)
 if($('hint').textContent!==txt){
   $('hint').textContent=txt
   // The browser can cache the previous accessible name while the map is open.
   $('prompt').setAttribute('aria-label',txt)
 }
 $('prompt').hidden=!txt||!!crossing
 const d=playerDistance(dist(metres(player),metres(platforms[i])))
 $('where').textContent=aboard()?'Seventh  ·  To '+destination(train.dir):mode==='bench'?'Seated on bench':locationName(player)
 $('route').textContent=aboard()?(train.waiting?stops[i]+'  ·  Departs in '+waitText(train.left):'Next  ·  '+stops[train.next]+' in '+waitText(train.eta)):d+' to stop  ·  '+countdown(i)
 const inside=inStore(player)&&mode==='foot'&&!viewing
 const station=mode==='coach'||terminalDistrict(player)
 $('lineNo').textContent=viewing?'★':station?'UT':'16'
 $('windowTour').hidden=viewing!=='windows'
 if(viewing==='windows'){
   $('where').textContent='Neiman-Marcus'
   $('route').textContent='1618 Main  ·  Window '+(windowNo+1)+' of 3'
   $('windowName').textContent=salonNames[windowNo]
 }else if(viewing==='bank'){
   $('where').textContent='Mercantile National Bank'
   $('route').textContent='1943 clock  '+clock(sec)+'  ·  T to change time  ·  C to return'
 }else if(viewing){
   $('where').textContent='Flying Red Horse'
   $('route').textContent='Magnolia Building  ·  G to return'
 }else if(station){
   let tt=trainTime(sec)
   $('where').textContent=mode==='coach'?'Union Terminal · Coach':'Union Terminal'
   $('route').textContent=(mode==='coach'?'':playerDistance(dist(metres(player),metres(berth)))+' to train  ·  ')+(tt.open?'Departs in ':'Returns in ')+waitText(tt.remaining)
   if(mode==='foot'&&island(player)>=0){
    const car=services.find(v=>v.mainline&&v.open&&island(stopSpot(v))===island(player)&&dist(player,stopSpot(v))<5)
    if(car){
     $('where').textContent=car.platform.name
     $('route').textContent=operatingLine(car.route).name+' · '+(car.final?'Arrived':'Departs in '+waitText(car.left))
    }else if(dist(player,berth)>=5.6)$('route').textContent='Midway stairs · '+playerDistance(Math.abs(player.z-midwayZ))
   }
 }
 if(inside){
  $('where').textContent='Skillern’s'
  $('route').textContent=dist(player,counter)<2.82?'At the soda fountain':'Meet Ruth at the counter'
 }
 $('storeGuide').hidden=viewing||station||aboard()||mode==='bench'||inside||dist(player,threshold)<3
 $('storeGuide').textContent=(dist(player,threshold)<54?'Skillern’s · '+playerDistance(dist(metres(player),metres(threshold))):'Stop '+(i+1)+' · '+stops[i])+'  · Map [M]'
 if(player.x>950&&player.x<1035&&player.z>57&&player.z<190){
   $('storeGuide').textContent='Titche-Goettinger  ·  Field guide [B]'
 }else if(player.x>791&&player.x<=950&&player.z>=-12&&player.z<164){
   $('storeGuide').textContent=(player.z>102?'Walk south to Main':player.x<880?'Neiman Marcus  ·  1618 Main':'Mercantile  ·  C for clock')+'  ·  M'
 }else if(player.x>667&&player.z>39&&player.z<111){
   $('storeGuide').textContent=(player.x>716?'West to Akard':player.x<692?'East to Akard':'South to Commerce')+'  ·  Adolphus & Magnolia  ·  M'
 }else if(player.x>662&&player.x<810&&player.z>=-77&&player.z<=39){
   $('storeGuide').textContent='Adolphus & Magnolia  ·  G for Pegasus'
 }
 $('compass').textContent=['N','NE','E','SE','S','SW','W','NW'][mod(Math.round(cam.yaw*4/PI),8)]
 $('exit').hidden=!(mode==='coach'&&trainTime(sec).open)&&!(aboard()&&train.open&&(train.j===boardedAt||cameraSettings.mode==='third'))
 routeStrip();connectionHud()
 if(mode==='foot'&&!station&&beyondSurvey(player)){
  const here=metres(player)
  const nearby=environment.platformAt(here)
  if(!nearby){neighborhoodHud(here);uiHud();return}
  const {stop,line}=nearby
  $('where').textContent=stop.name
  $('route').textContent=playerDistance(dist(here,stop.platform))+' to stop'
  $('lineNo').textContent=line.line
  $('storeGuide').textContent=typeLabel[line.kind]+' · M for the map'
 }
 uiHud()
 if(performance.now()>noticeEnd)$('notify').hidden=true
}
function resume(recapture=false){
 uiClearPanel();keys.clear();drag=null;last=performance.now()
 rememberGameTime();syncIndoorCamera();uiRestoreFocus();soundAndLookOnClose(recapture)
}
function jump(t,i=-1){
 if(mode==='local')stepDown()
 keys.clear()
 if(i>=0)leave(i)
 else if(aboard())leave(train.i)
 else if(mode==='coach')atTerminal()
 if(t>=86400&&activeDay<3)activeDay++
 sec=mod(t,86400);refresh()
 if(mode==='foot'&&!openPoint(player))leave(nearest(player))
 resume();notify(dayLabel[activeDay]+'  ·  '+clock(sec,false))
}
function show(which){
 if(which==='lines'&&riding?.coach)which=riding.mainline?'railroads':'coaches'
 if(which==='lines'&&riding?.electricRail){
  if(typeof history!=='undefined')history.pushState(null,'','#atlas/routes/'+electricPaper(riding))
  openAtlas();return
 }
 const shuttle=which==='shuttle',search=which==='guide'
 if(shuttle)which='lines'
 if(search)which='places'
 uiBeforePanel(which);keys.clear();crossing=null;panel=which
 releaseLook(true)
 audioPause(true)
 $('sheet').className=which==='camera'?'cameraSheet':which==='talk'?'conversation':uiMapPages.includes(which)?'atlas':''
 $('sheet').hidden=false
 const out=$('contents')
 let i=aboard()?(train.waiting?train.i:train.next):nearest(player)
 let kicker='<div class="micro">Dallas 1947 &nbsp; / &nbsp; '+dayLabel[activeDay]+'</div>'
 if(which==='camera'){cameraPage()}
 else if(uiNewPages.includes(which)){uiPage(which)}
 else if(which==='lines'){if(shuttle)dispatchView(-1,i);else networkPage()}
 else if(which==='departures'){regionalPage()}
 else if(which==='titche'){
  out.innerHTML=kicker+'<p>The store opened here in 1929. Look up past the awnings for the arches of the second floor, then count the paired windows just below the roof.</p><p>Walk around the corner onto St. Paul. Sixteen bays carry the store all the way to Elm. The Main and Elm fronts each have nine.</p><p>Small medallions by the doors pair cattle with oil on Main, cotton with wheat on St. Paul, and timber with manufacturing on Elm.</p><p>The 1950s addition is omitted. The glass displays, colors, crests and signs are imagined. The store is an exterior only.</p><small>National Register · 96000586</small>'
 }else if(['talk','menu','goods','history'].includes(which)){
   shopPage(which)
 }else if(which==='main'){
  out.innerHTML=kicker+'<p><b>Neiman-Marcus</b> moved to this corner in 1914. New space opened in 1927 and 1928. From the Main Street sidewalk, look for four floors of cream terra cotta. The two extra stories came in the 1950s.</p><p><b>Across Ervay</b>, the Mercantile National Bank rose in 1943. Its pink granite entrances face Main and Commerce. All four wooden dials follow Dallas game time. The shorter mast shown here predates the 1958 weather spire. That later beacon used green for fair weather and red for foul, with rising or falling white rings for warming or cooling.</p><p>The two exteriors are interpretations. The merchandise and signs are original designs for this scene. Sunday opening hours are unknown.</p><button id="seeWindows" class="primary">Browse three window displays</button><button class="under" id="seeClock">View the bank clock</button>'
  $('seeWindows').onclick=()=>{resume();windowNo=0;toggleView('windows')}
  $('seeClock').onclick=()=>{resume();toggleView('bank')}
 }else if(which==='landmarks'){
  out.innerHTML=kicker+'<p><b>The Adolphus</b> opened in 1912. Look up from Akard at the granite base, patterned brick, dormers and steep slate roof. Count the five tall arches on Commerce. Beyond the copper canopy, ten iron posts hold up the terrace. On Main, look for the Century sign at the arcade. The sign follows a photo from around 1946. Its color and the exact storefronts that weekend are uncertain. The office tower came in 1951.</p><p><b>Magnolia Building</b> opened in 1922. Look for the Ionic columns below the Commerce arch and the open bridge on floors 17 and 18. The 1934 Pegasus had two 40-by-30-foot enameled horses set 14 feet apart. The rotation speed and lighting hours are illustrative.</p><p>These exterior studies follow the Dallas landmark nominations. The court, roof steps and equipment wing follow the corrected fire insurance map. The sculpture, neon paths and finishes are interpretations.</p><button id="seeHorse" class="primary">View the flying red horse</button>'
  $('seeHorse').onclick=()=>{resume();toggleView()}
 }else if(which==='time'){
  timePage()
 }else if(which==='places'){
  fieldGuide()
 }else if(which==='help'){
   out.innerHTML=uiSub(uiProfile==='touch'?'Move on the '+moveSide()+'. '+(uiPrefs.buttons?'Tap or hold the arrows.':'Push the stick to the edge to run.')+' Drag the scene to look, pinch to zoom or tap Gyro to turn with your phone. Tap the action prompt to interact.':'Walk with W A S D. Drag or use arrow keys to look around. Press E to interact.')+[['Move / run','W A S D / Shift'],['Look around','Mouse drag / arrows'],['Player camera / switch view','K / Q'],['Third-person zoom','Scroll / pinch'],['Vehicle view','J'],['First-person mouse look / release','L / Esc'],['Interaction / exit vehicle','E / X'],['City map / transit','M / N'],['Day & time / field guide','T / B'],['Game menu / help','Esc or captured Tab / H'],['Pegasus / Mercantile clock','G / C'],['Window display','← / →'],['Sound / frame statistics','V / P']].map(([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<p>Board beside an open door. Walk along the aisle, take a seat, and step off when doors open. Use the city map to choose services and find boarding points. Line 16 Seventh follows a reconstructed downtown segment. Stops and timing are modeled.</p><button id="info" class="uiQuiet">Reconstruction notes</button>'
   $('info').onclick=()=>show('about')
 }else{
 out.innerHTML='<p class="uiSub">A historical reconstruction by Dallas Urbanists.</p><h3 class="notesTitle">Dallas in motion</h3><p>Use N for the city lines, connections and terminal boards. Choose Friday, Saturday, Sunday or an illustrative day with T. Texas Independence Day falls on Sunday. No holiday change has been assumed.</p><p><b>Line 16 · Seventh.</b> Richard H. Young photographed PCC 620 turning from Commerce onto Record on the Ervay–Seventh line on May 10, 1946. The turn is probable for March 1947.</p><p><b>The extension.</b> This ride follows the 1942 routing key via Main and Market. The 1953 key uses a different approach. Neither resolves the March 2 service. The southern limit at Young is a game boundary.</p><p><b>The street.</b> Main near Poydras draws on a view dated 1947. Skillern’s appears in 1946. The buildings, shop interiors, passengers and conversation are interpretations. Segregation shaped who could sit or travel where. The reconstruction leaves restrictions unenforced while carrier-specific rules and their application remain under study.</p><p><b>The timetable.</b> The game models 14 stops from Main at St. Paul to Record at Young. The return trip, timings and assignment of car 620 are illustrative.</p><p><b>St. Paul.</b> Look for Titche-Goettinger at Main. The guide (B) distinguishes provisional landmarks from footprints traced from Sanborn maps corrected through May 1950. No whole block is verified for this Sunday.</p><p><b>Ervay.</b> Neiman-Marcus has four floors and three imagined window displays. The Mercantile retains its earlier clock and spire. Both are exteriors.</p><p><b>Akard.</b> The hotel and Magnolia tower are exterior studies based on city landmark records. The Union Terminal train is a separate, invented two-minute demonstration. Sunday operations, streets and building dimensions remain approximate.</p><div class="micro">D19 / D22 / D23 / D35 / D48 / D52 / D53 / D54 / D64 / D72 / D78 / D120 / D129–134 / D139–140 / D201–209</div><small>Player Interface 09 &nbsp;·&nbsp; '+engineName+' &nbsp;·&nbsp; SUMO + Blender</small>'
 }
 // A connection can open the citywide direction picker instead of the schematic.
 if(panel!==which)return
 uiAfterPanel(which)
 if(search){$('findPlace').focus();$('browsePlaces').onclick()}
}

const exitButton=document.createElement('button')
exitButton.id='exit';exitButton.className='tbtn';exitButton.textContent='Exit'
exitButton.style.cssText='pointer-events:auto;position:absolute;bottom:21%;left:50%;transform:translateX(-50%)';exitButton.hidden=true
$('hud').append(exitButton)
$('cameraBtn').onclick=()=>show('camera')
$('fullBtn').onclick=toggleFullscreen;syncFullscreen()
$('lookBtn').onclick=()=>{flipLook();cvs.focus()}
$('journey').onclick=()=>show(mode==='local'?'lines':'shuttle')
$('windowPrev').onclick=()=>browseWindows(-1)
$('windowNext').onclick=()=>browseWindows(1)
exitButton.onclick=()=>{if(mode==='local'&&riding.open){stepDown();return}if(mode==='coach'&&trainTime(sec).open)atTerminal();else if(aboard()&&train.open)exitRide()}
$('enter').onclick=()=>uiLaunch(exploreDallas)
$('chooseExperience').onclick=()=>show('experience')
$('titleSettings').onclick=()=>show('settings')
$('gameLoading').oncancel=e=>e.preventDefault()
$('about').onclick=()=>show('about')
$('mapBtn').onclick=()=>openAtlas()
$('menuBtn').onclick=()=>show('game-menu')
$('prompt').onclick=()=>{if(!crossing)interact();if(!panel)cvs.focus()}
for(const [id,p] of uiMapTabs)$(id).onclick=()=>{if(panel!==p)show(p)}
$('sheet').onclick=e=>{if(!trial&&e.target===$('sheet'))resume()}
$('close').onclick=()=>resume()
$('back').onclick=()=>{
 if(panel==='graphics'||panel==='camera'){
  const target=panel==='camera'?'openCamera':'openGraphics'
  show('settings');$(target).focus()
 }else openGameMenu()
}
addEventListener('keydown',(e:KeyboardEvent)=>{
 if(blink){e.preventDefault();return}
 if(panel==='atlas'||$('gameLoading').open)return // Escape belongs to the native dialog.
 let k=e.key.toLowerCase()
 if(e.defaultPrevented)return
 if(k==='escape'&&trial){endHotel('Benchmark canceled.');return}
 if(k==='escape'){if(panel&&dismissMapChoices())return
 if(panel==='places'&&!$('placeResults').hidden){$('placeResults').hidden=true;$('browsePlaces').setAttribute('aria-expanded','false');$('findPlace').focus();return}
 if(panel)resume();else if(mode!=='intro'){if(capturing||fallbackLook)releaseLook();else show('game-menu')}return}
 if(panel&&uiTrap(e))return
 if(k==='tab'&&!panel&&mode!=='intro'&&(capturing||fallbackLook)){e.preventDefault();show('game-menu');return}
 if(panel==='places'&&k==='b'&&document.activeElement!==$('findPlace')){resume();return}
 if(panel==='camera'&&k==='k'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){resume();return}
 if(panel){if(k==='enter'&&panel==='time'&&document.activeElement===$('picker'))$('go').click();return}
 if(mode==='intro')return
 // Restored HUD focus must retain native activation without swallowing camera arrows.
 if(document.activeElement?.matches?.('button,input,select,a[href]')&&['enter',' '].includes(k))return
 if(document.activeElement?.matches?.('input,select')&&k.startsWith('arrow'))return
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(k==='k'&&!e.repeat){e.preventDefault();show('camera');return}
 if(k==='q'&&!e.repeat){e.preventDefault();toggleCamera();return}
 if(k==='j'&&!e.repeat){e.preventDefault();cycleVehicleCamera();return}
 if(k==='p'&&!e.repeat){
  diagnostics=!diagnostics;framesMs=[];slow=0;runSeconds=0;reportAt=0
  $('stats').hidden=!diagnostics;$('stats').textContent='Sampling frames…'
 }
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','e','n','m','h','t','x','g','c','b'].includes(k)){
   e.preventDefault()
   if(e.repeat)return
   keys.add(k)
   if(viewing==='windows'&&(k==='arrowright'||k==='arrowleft'))browseWindows(k==='arrowright'?1:-1)
   if(k==='c'&&!crossing)toggleView('bank')
   if(k==='g'&&!crossing)toggleView()
   if(k==='e'&&!crossing)interact()
   if(k==='x')exitButton.onclick()
   if(k==='m')openAtlas()
   if(k==='n')show('lines')
   if(k==='b')show('guide')
   if(k==='t')show('time')
   if(k==='h')show('help')
 }
})
addEventListener('keyup',(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>{keys.clear();clearCameraTouches()})
function saveSession(){rememberGameTime();savePosition()}
addEventListener('pagehide',saveSession)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSession();clearCameraTouches();keys.clear();last=performance.now();audioPause(document.hidden||!!panel)})
let drag=null
function look(dx,dy){
 if(viewing||mode==='intro'||panel||crossing)return
 manualLookAt=performance.now();turnPlayer(dx*.004*sensitivity(),-dy*.003*sensitivity()*vertical())
}
cvs.onpointerdown=e=>{
 if(document.pointerLockElement||panel||mode==='intro'||(e.pointerType==='mouse'&&e.button>0))return
 if(cameraTouchDown(e))return
 if(drag)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};cvs.setPointerCapture(e.pointerId)
}
cvs.onpointermove=e=>{
 if(cameraTouchMove(e))return
 if(mouseLookAllowed()&&fallbackLook&&e.pointerType==='mouse'&&!document.pointerLockElement){look(e.movementX||0,e.movementY||0);return}
 if(!drag||drag.id!==e.pointerId||document.pointerLockElement)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy)
 look(-dx,dy)
}
cvs.onpointerup=e=>{
 if(cameraTouchEnd(e))return
 if(drag?.id!==e.pointerId)return
 drag=null
}
// Pointer lock bypasses drag setup. Handle the gesture independently of drag.
cvs.ondblclick=e=>{
 if(e.button===0&&(!e.pointerType||e.pointerType==='mouse'))flipLook()
}
cvs.onpointercancel=cvs.onlostpointercapture=e=>{cameraTouchEnd(e);if(drag?.id===e.pointerId)drag=null}
cvs.onwheel=e=>{
 if(panel||!thirdAvailable()||e.ctrlKey||e.metaKey||!e.deltaY)return
 e.preventDefault()
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?500:1)
 zoomPerspective(delta)
}
document.addEventListener('mousemove',e=>{if(mouseLookAllowed()&&document.pointerLockElement===cvs)look(e.movementX,e.movementY)})
let diagnostics=false,runSeconds=0,framesMs=[],slow=0,reportAt=0
function recordFrame(delta,now){
 if(!diagnostics||delta<=0)return
 runSeconds+=delta
 framesMs.push(delta*1000)
 if(delta>.05)slow++
 if(now-reportAt>=1000){
   const n=framesMs.length,mean=framesMs.reduce((a,b)=>a+b,0)/n
   const p95=framesMs.sort((a,b)=>a-b)[Math.floor(n*.95)]
   $('stats').textContent=engineName+' · '+Math.round(1000/mean)+' fps · p95 '+Math.round(p95)+' ms · '+detailedCount+' blocks · '+(adolphusVisible<0?'':landmarkNames[adolphusVisible]+' · ')+slow+' frames over 50 ms · '+waitText(runSeconds)
   framesMs=[];reportAt=now
 }
}
let mapOnly=false,slowFor=0,slowWarned=false
let gameReady=false,pendingGameLaunch:(()=>void)|null=null
function recoverGraphics(){
 if(mapOnly)return
 // A graphics failure must not discard an Atlas already open at startup.
 const readingAtlas=panel==='atlas'
 mapOnly=true
 pendingGameLaunch=null
 if($('gameLoading').open)$('gameLoading').close()
 if(trial)endHotel('Context lost.')
 disableMotion();releaseLook();audioPause(true);keys.clear()
 uiClearPanel();mode='intro';viewing=false;engineName='Map only'
 document.body?.setAttribute('data-map-only','true')
 $('intro').hidden=false;$('hud').hidden=true;$('load').hidden=false
 $('load').textContent='3D graphics are unavailable. Explore the map, field guide and timetables here, or reload to retry WebGL.'
 $('enter').disabled=false
 $('enter').textContent='Browse city map'
 $('enter').onclick=()=>show('places')
 $('chooseExperience').textContent='Retry 3D'
 $('chooseExperience').onclick=()=>location.reload()
 if(readingAtlas){panel='atlas';atlasFromMenu=false;atlasFrame.focus()}
 else $('enter').focus()
}
function tick(now){
 if(mapOnly)return
 let delta=Math.max(0,(now-last)/1000);last=now
 if(blink&&!document.hidden){
  advanceBlink(now)
  sceneCamera=camera(.016)
  draw(sec,sceneCamera,train,travelers,traffic)
  updateHud(sceneCamera)
 }else if(trial&&!document.hidden)hotelFrame(now)
 else if(mode==='intro'&&!panel&&!document.hidden&&titleFrame(now)){
  requestAnimationFrame(tick);return
 }
 else if((!panel||panel==='camera')&&!document.hidden){
  if(mode!=='intro'&&!panel){
    if(!slowWarned&&delta>0&&delta<1){
     slowFor=Math.max(0,slowFor+(delta>0.1?delta:-delta*2))
     if(slowFor>6){slowWarned=true;notify('3D is running slowly. Open Map to explore without moving.')}
    }
    changeClock(delta)
    rememberGameTime()
    refresh(true)
    if(seventhTour)updateSeventhTour()
    let dt=Math.min(delta,.16)
    if(blink)dt=0
    applyMotion(dt)
    while(dt>0&&!crossing){move(Math.min(.025,dt));dt-=.025}
  }
  if(mode!=='intro'&&!panel&&now>=nextPositionSave){savePosition();nextPositionSave=now+1000}
  const cam=blendZoomView(interpolate(camera(Math.min(delta,.16)),now),Math.min(delta,.16))
  sceneCamera=cam
  draw(sec,cam,train,travelers,traffic)
  if(mode!=='intro'&&!panel){updateHud(cam);soundFrame(cam);recordFrame(delta,now)}
 }
 requestAnimationFrame(tick)
}
async function boot(){
 // Packaged HTML works offline. URL-hosted builds can also use the Babylon engine.
 let useB=false
 if(navigator.onLine&&location.hash!=='#offline'&&(location.protocol!=='file:'||location.hash==='#babylon')){
  useB=await new Promise(resolve=>{
   let s=document.createElement('script')
   s.src='https://cdn.jsdelivr.net/npm/babylonjs@8.46.0/babylon.js'
   s.onload=()=>resolve(!!(window as any).BABYLON);s.onerror=()=>resolve(false)
   document.head.append(s);setTimeout(()=>resolve(false),3300)
  })
 }
 function prepare(enabled){
   refresh()
   draw=graphics(enabled)
   engineName=enabled?'Babylon.js':'WebGL offline renderer'
   sceneCamera=camera()
   draw(sec,sceneCamera,train,travelers,traffic)
 }
 try{prepare(useB)}catch(err){
   if(!useB)throw err
   console.warn('Falling back to embedded WebGL',err)
   let old=cvs,next=old.cloneNode(false) as HTMLCanvasElement
   next.onpointerdown=old.onpointerdown;next.onpointerup=old.onpointerup;next.onpointermove=old.onpointermove;next.onpointercancel=old.onpointercancel;next.onwheel=old.onwheel;next.onlostpointercapture=old.onlostpointercapture
   old.replaceWith(next);cvs=next
   prepare(false)
 }
 cvs.addEventListener?.('webglcontextlost',recoverGraphics)
 gameReady=true
 $('load').hidden=true
 $('enterLabel').textContent='Explore Dallas'
 $('enterSpinner').hidden=true;$('enterArrow').hidden=false
 $('enter').disabled=false
 requestAnimationFrame(tick)
 if(pendingGameLaunch){
   const launch=pendingGameLaunch
   pendingGameLaunch=null
   $('gameLoading').close()
   uiLaunch(launch)
 }
}
