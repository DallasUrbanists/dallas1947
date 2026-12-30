/** Player Camera 15. Perspective preference is independent of the active camera rig.
 * All world or vehicle-local distances are measured in physical metres. */
const maxRideDistance=40,maxTrainDistance=70
const CAMERA_KEY='dallas1947.playerCamera.v1'
const CAMERA_DEFAULT={mode:'third',fov:64,distance:6.9,assist:'balanced',vehicle:'contextual'}
function readCameraSettings(){
 try{
  const s=JSON.parse(localStorage.getItem(CAMERA_KEY)||'{}')
  return {mode:CAMERA_DEFAULT.mode,trainDistance:Number.isFinite(s.trainDistance)?clamp(s.trainDistance,11,maxTrainDistance):null,rideDistance:Number.isFinite(s.rideDistance)?clamp(s.rideDistance,1.5,maxRideDistance):null,fov:Number.isFinite(s.fov)?clamp(s.fov,45,110):64,distance:Number.isFinite(s.distance)?clamp(s.distance,1.5,8):CAMERA_DEFAULT.distance,assist:['minimal','balanced','cinematic'].includes(s.assist)?s.assist:'balanced',vehicle:['contextual','interior','exterior','cinematic'].includes(s.vehicle)?s.vehicle:'contextual'}
 }catch{return {...CAMERA_DEFAULT}}
}
let cameraSettings=readCameraSettings()
let cameraBlend=0,boomFraction=0,displayZoom=1.61,displayDistance=3.5,avatarYaw=0,avatarVisible=false
let cameraContext='',lastAnchor=null,orbitAngle=0,orbitSide=1,orbitLift=0,orbitChoice=null
let cameraAvatar=null,activeCameraRig='first',manualLookAt=-Infinity
// Perspective is session-only. Retain the other adjustments across launches.
function storeCameraSettings(){
 const {mode,...preferences}=cameraSettings
 try{localStorage.setItem(CAMERA_KEY,JSON.stringify(preferences))}catch{}
}
// Capture the rendered pose, including an interrupted blend. Both rigs must
// be in world metres here (a ride's eye camera can be vehicle-local).
let zoomView=null
function blendZoomView(dest,dt){
 const a=zoomView
 if(!a)return dest
 a.elapsed+=dt
 if(a.elapsed>=.36||a.mode!==mode||viewing||crossing||reduced()){
  zoomView=null
  return dest
 }
 const u=a.elapsed/.36,t=u*u*(3-2*u),b=projectedCamera(dest,train)
 const q={x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),yaw:angleToward(a.yaw,b.yaw,t)}
 if(cameraAvatar&&Math.hypot(q.x-cameraAvatar.x,q.z-cameraAvatar.z)<.62)avatarVisible=false
 return {...dest,...fromMetres(q),cameraMetric:q,yaw:q.yaw,y:mix(a.y,dest.y,t),
  pitch:mix(a.pitch,dest.pitch,t),zoom:mix(a.zoom,dest.zoom,t)}
}
function setCameraMode(next,keepPinch=false,animateZoom=false){
 zoomView=animateZoom&&sceneCamera&&!reduced()?{...sceneCamera,...projectedCamera(sceneCamera,train),elapsed:0,mode}:null
 const third=next==='third'
 cameraSettings.mode=third?'third':'first'
 storeRoute=null
 if(third){crossing=null;releaseLook(true,keepPinch)}
 else{
  entryView=null;paintLook()
  if(window.matchMedia?.('(pointer:fine)').matches!==false)tryLook()
 }
 syncIndoorCamera();storeCameraSettings();paintCameraPanel()
}
function changeCameraDistance(distance){
 const orbit=activeRideOrbit()
 if(orbit){
  orbit.radius=clamp(distance,rideDistanceMin(),rideDistanceMax())
  if(orbit===rideView.follow){
   const key=rideView.key==='coach'||riding?.mainline?'trainDistance':'rideDistance'
   cameraSettings[key]=orbit.radius;storeCameraSettings()
  }else orbit.pitch=ridePitch(orbit.pitch,orbit.radius)
  paintCameraPanel();return
 }
 const next=clamp(distance,1.5,8)
 if(indoorRig&&next!==cameraSettings.distance){
  // Start manual zoom at the actual entry radius, even after an outdoor collision.
  indoorRig.radius=clamp(indoorRig.radius+next-cameraSettings.distance,.85,8.5)
  indoorRig.pitch=indoorPitch(indoorRig.pitch,indoorRig.radius)
 }
 cameraSettings.distance=next;storeCameraSettings();paintCameraPanel()
}
function lensForFov(fov){return 1/Math.tan(fov*PI/360)}
function thirdAvailable(){return mode!=='intro'&&!viewing}
function resetOrbit(){orbitAngle=0;orbitSide=1;orbitLift=0;orbitChoice=null;boomFraction=0}
function resetCameraRig(){
 zoomView=null
 rideView=null;rideFrame=null
 entryView=null;storeRoute=null;syncIndoorCamera()
 cameraBlend=0;displayZoom=lensForFov(cameraSettings.fov);displayDistance=cameraSettings.distance
 avatarVisible=false;cameraAvatar=null;avatarYaw=player.yaw;cameraContext='';lastAnchor=null;activeCameraRig='first';resetOrbit()
}
function angleToward(a,b,t){return a+(mod(b-a+PI,2*PI)-PI)*t}
// Architectural collision only. Do not change walking collision or fade buildings.
function cameraSolidPoint(p,y=1.68){
 if(p.x>=11&&p.x<=27&&p.z>=156&&p.z<=165&&recordForecourt(p,y)===false)return false
 if(palacePorch(p))return true
 if(adolphusPost(p)||entranceProjectionBlocks(p))return false
 if(terminalDistrict(p))return stationWalk(p)
 if(beyondSurvey(p))return !environment.solid(metres(p))
 if(p.x<extent.west||p.x>extent.east||p.z<extent.south||p.z>extent.north)return false
 if(p.x>=12&&p.x<=24.8&&p.z>=12&&p.z<=24.8)return false
 // The walking buffer beside the door is empty air at camera height.
 const rise=courthouseFoot(p)||municipalFoot(p)
 return rise>=0&&(rise>0||curb(p)<=11.51||surveyWalk(p))
}
function sweepOrbit(anchor,offset,safe,radius=.18,project=fromMetres){
 const length=Math.hypot(offset.x,offset.y,offset.z)
 if(length<.001)return 0
 const n=Math.max(1,Math.ceil(length/.28))
 let lastSafe=0
 for(let j=1;j<=n;j++){
  const f=j/n,y=anchor.y+offset.y*f,p={x:anchor.x+offset.x*f,z:anchor.z+offset.z*f}
  if(y<(relief.active?relief.ground(p):0)+.40)break
  let clear=true
  // Use a centre ray near the pivot so a player close to a wall doesn't trap the rig.
  const r=radius*Math.min(1,length*f/.48)
  for(const [x,z] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
   const q=project({x:p.x+x,z:p.z+z})
   if(!Number.isFinite(q.x+q.z)||relief.active&&!relief.free({x:p.x+x,z:p.z+z},y-.15,.30)||!safe(q,y)){clear=false;break}
  }
  if(!clear)break
  lastSafe=f
 }
 return lastSafe
}
function boomLimit(anchor,offset,safe=cameraSolidPoint){return sweepOrbit(anchor,offset,safe)}
function orbitOffset(yaw,pitch,d,side,lift){
 const back=d*cos(pitch),right=side*.68*Math.min(1,d/2.2)
 return {x:right*cos(yaw)-back*sin(yaw),z:-right*sin(yaw)-back*cos(yaw),y:.33-d*sin(pitch)+lift}
}
// A clear arc, measured from the front of Skillern's around to Record.
// The two faces share the same corner in physical metres. Start steering
// before the player reaches it, even if they hug the window while running.
function storefrontYaw(anchor,yaw,pitch,d,dt){
 const offset=orbitOffset(0,pitch,d,1,0)
 const shoulder=Math.atan2(offset.x,-offset.z)
 const radius=Math.hypot(offset.x,offset.z)
 const corner=metres({x:12,z:threshold.z})
 const west=corner.x-anchor.x,south=corner.z-anchor.z
 const gap=Math.max(west,south)
 const length=Math.hypot(radius,offset.y)
 const eyeMargin=mix(.55,1.45,clamp((anchor.y+offset.y-2.32)/.26,0,1))
 // Reserve pivot clearance gradually over the last metre of approach.
 const pivotLimit=.20*length/(.48*radius)*Math.max(0,1-gap)
 const edge=(eyeMargin-gap)/radius
 const clearance=Math.max(edge,mix(pivotLimit,edge,clamp(gap,0,1)))
 const limit=Math.acos(clamp(clearance,-1,1))
 // Tighten the trailing end of the arc before changing faces. At equal
 // clearance the arc is centered between the two normals. Relax the
 // restriction with distance so W can carry the player past the post.
 const blend=clamp((west-south)/3,-1,1)
 const turn=blend*(1.5-.5*blend*blend)
 const mid=PI/4*(1+turn)
 const span=Math.max(0,limit-PI/4*(1-Math.abs(turn))*clamp(1-gap*.78,0,1))
 const lo=mid-span,hi=mid+span
 const wanted=angleToward(mid,yaw-shoulder,1)
 let angle=clamp(wanted,lo,hi)
 if(orbitChoice){
  const step=dt*2.6,ease=1-Math.exp(-dt*5.5)
  // Once the entire circle clears, unwind any remaining correction along
  // the shortest path, including when retreating from the shop.
  if(span>=PI)return yaw+orbitAngle+clamp(angleToward(orbitAngle,0,ease)-orbitAngle,-step,step)
  // Carry the previous correction across the corner. Unwrap in the open
  // arc so that a target behind the wall can't swap shoulders in one frame.
  const prior=angleToward(mid,yaw+orbitAngle-shoulder,1)
  if((wanted<lo||wanted>hi)&&Math.abs(wanted-prior)>PI)angle=prior<mid?lo:hi
  angle=clamp(prior+clamp((angle-prior)*ease,-step,step),lo,hi)
 }
 return angle+shoulder
}
// Search order: preferred, yaw around the corner, opposite shoulder, vertical shift,
// then the best shortened candidate. Keep the last viable orbit to avoid oscillation.
function chooseOrbit(anchor,yaw,pitch,d,safe,project,space,old=null,assist='balanced'){
 const evaluate=(a,side,lift)=>{
  const offset=orbitOffset(yaw+a,pitch,d,side,lift)
  const fraction=sweepOrbit(anchor,offset,safe,space==='cabin'?.11:.18,project)
  const reach=Math.hypot(offset.x,offset.z)*fraction
  return {a,side,lift,offset,fraction,reach}
 }
 const preferred=evaluate(0,1,0)
 // Looking up a street facade often brings the camera down to the
 // pavement. A shorter, clear boom keeps the chosen building in view
 // instead of swinging down the block to recover the full distance.
 if(preferred.fraction>.995||space==='street'&&pitch>.1&&preferred.reach>=1.55)return preferred
 let best=preferred
 const worth=c=>c.reach-.30*Math.abs(c.a)-.12*Math.abs(c.lift)-.08*(c.side!==1)
 const test=(a,side,lift)=>{
  const c=evaluate(a,side,lift)
  if(worth(c)>worth(best)+.02)best=c
  return c.fraction>.995&&c.reach>=Math.min(1.1,d*.65)?c:null
 }
 const sign=old&&old.a<-.01?-1:1
 const angles=assist==='minimal'&&space==='street'?[15,30]:assist==='cinematic'||space!=='street'?[15,30,45,60,90,120,150,180]:[15,30,45,60,90]
 if(old&&(old.a||old.side!==1||old.lift)){
  const c=test(old.a,old.side,old.lift)
  if(c&&Math.abs(old.a)<=angles.at(-1)*PI/180)return c
 }
 for(const deg of angles)for(const s of [sign,-sign]){
  if(deg===180&&s!==sign)continue
  const c=test(s*deg*PI/180,1,0);if(c)return c
 }
 for(const a of [0,sign*PI/6,-sign*PI/6,sign*PI/2,-sign*PI/2]){
  const c=test(a,-1,0);if(c)return c
 }
 for(const lift of [space==='cabin'?-.35:.65,space==='cabin'?.25:1.05])
  for(const a of [0,sign*PI/4,-sign*PI/4,sign*PI/2,-sign*PI/2]){
   const c=test(a,1,lift);if(c)return c
  }
 // Narrow interiors can need a shorter but still external-to-avatar view. Try every
 // side when the 1.1 m visibility floor is threatened, including viewing from ahead.
 if(best.reach<1.1&&space!=='street')for(const a of [PI/2,-PI/2,PI,PI*.75,-PI*.75]){
  const c=test(a,-1,-.18);if(c)return c
 }
 return best
}
function avatarFor(base){
 const p=metres(base),ground=terminalDistrict(base)?.237:beyondSurvey(base)?.038:curb(base)<7.7?.013:.155+Math.max(0,courthouseFoot(base),municipalFoot(base),ferrisRise(base),porchRise(base),elmLanding(base))
 const y=relief.active?ground*relief.trimWeight(p)+surfaceRise(base,p):ground
 return {...p,y,yaw:mode==='bench'?bench.yaw:avatarYaw,clip:mode==='bench'?'sit':walking?'walk':'idle',reference:base}
}
// Freeze the rendered view, including any street corner correction. Keep the
// follow target at a constant height so the walking cycle cannot move the lens.
const torsoHeight=.96
let entryView=null,indoorRig=null
function indoorPitch(pitch,radius){
 return clamp(pitch,-1.4,Math.asin(Math.min(.99,(torsoHeight-.10)/radius)))
}
function syncIndoorCamera(){
 const inside=mode==='foot'&&cameraSettings.mode==='third'&&inStore(player)
 if(inside===!!indoorRig)return
 cameraContext='';resetOrbit()
 if(inside){
  const view=entryView||{yaw:player.yaw,pitch:player.pitch-.13,radius:cameraSettings.distance,zoom:lensForFov(64)}
  indoorRig={...view,pitch:indoorPitch(view.pitch,view.radius)}
  entryView=null
 }else indoorRig=null
}
function turnPlayer(yawDelta,pitchDelta){
 const orbit=activeRideOrbit()
 if(orbit){
  orbit.yaw+=yawDelta
  orbit.pitch=orbit===rideView.follow?clamp(orbit.pitch+pitchDelta,-1.42,-.06):ridePitch(orbit.pitch+pitchDelta,orbit.radius)
  return
 }
 if(indoorRig){
  indoorRig.yaw+=yawDelta
  indoorRig.pitch=indoorPitch(indoorRig.pitch+pitchDelta,indoorRig.radius)
  player.yaw=indoorRig.yaw;player.pitch=indoorRig.pitch
 }else{
  player.yaw+=yawDelta;player.pitch=clamp(player.pitch+pitchDelta,-1.32,1.3)
 }
}
function indoorCamera(base){
 const {yaw,pitch,radius,zoom}=indoorRig
 cameraAvatar=avatarFor(base);avatarVisible=true;cameraBlend=1
 activeCameraRig='building interior'
 const back=radius*cos(pitch)
 const eye={x:cameraAvatar.x-back*sin(yaw),z:cameraAvatar.z-back*cos(yaw),yaw}
 return {...base,...fromMetres(eye),cameraMetric:eye,y:cameraAvatar.y+torsoHeight-radius*sin(pitch),yaw,pitch,zoom}
}
function playerCamera(base,dt=0){
 syncIndoorCamera()
 const v=vehicleCameraInfo()
 rideFrame=null
 if(!v)rideView=null
 else if(rideView?.key!==v.key)beginRideCamera(v)
 entryView=null
 avatarVisible=false;cameraAvatar=null
 // User-selected landmarks are authored exhibit views, not an automatic perspective change.
 if(mode==='intro'||viewing){cameraContext='';cameraBlend=0;activeCameraRig='exhibit';resetOrbit();return base}
 if(indoorRig)return indoorCamera(base)
 const third=cameraSettings.mode==='third'
 const space=terminalDistrict(player)?'terminal':mode==='bench'?'bench':'street'
 const context=v?v.key:space
 const anchorWorld=metres(base)
 const jumped=lastAnchor&&!v&&Math.hypot(anchorWorld.x-lastAnchor.x,anchorWorld.z-lastAnchor.z)>10
 const changed=context!==cameraContext||jumped
 if(changed){cameraContext=context;resetOrbit();if(!v&&!walking)avatarYaw=player.yaw}
 lastAnchor=anchorWorld
 const ease=1-Math.exp(-Math.max(0,dt)*11),slow=1-Math.exp(-Math.max(0,dt)*5.5)
 // On boarding or map jumps the rig is solved in its new frame immediately, not
 // animated through the actor's eyes or through vehicle/building walls.
 if(changed&&third){cameraBlend=1;displayDistance=cameraSettings.distance}
 else cameraBlend=mix(cameraBlend,Number(third),ease)
 if(Math.abs(cameraBlend-Number(third))<.002)cameraBlend=Number(third)
 const zoomTarget=mix(lensForFov(cameraSettings.fov),lensForFov(64),cameraBlend)
 displayZoom=changed?zoomTarget:mix(displayZoom,zoomTarget,ease)
 if(Math.abs(displayZoom-zoomTarget)<.0002)displayZoom=zoomTarget
 if(!third){
  if(rideView?.steering)rideView.steering.paused=true
  activeCameraRig='first';cameraBlend=0;resetOrbit();return {...base,zoom:displayZoom}}
 if(v)return vehicleCamera(base,v,dt)
 cameraAvatar=avatarFor(base)
 displayDistance=mix(displayDistance,cameraSettings.distance,ease)
 if(Math.abs(displayDistance-cameraSettings.distance)<.002)displayDistance=cameraSettings.distance
 let anchor={...anchorWorld,y:base.y},yaw=base.yaw,pitch=clamp(base.pitch-.13,-.68,.55)
 // Ease the street aim onto the same torso pivot before reaching the door.
 // At the threshold both rigs now describe the same eye vector, with no bob.
 const nearDoor=mode==='foot'?clamp((7-dist(player,threshold))/4,0,1):0
 const center=nearDoor*nearDoor*(3-2*nearDoor)
 if(center)anchor.y=mix(base.y,cameraAvatar.y+1.636,center)
 let safe=cameraSolidPoint,project=fromMetres
 let d=displayDistance*cameraBlend
 const storefront=mode==='foot'&&player.x<24.8&&player.z<24.8&&Math.max(12-player.x,threshold.z-player.z)<Math.max(4,d+1.6)
 if(storefront&&d>0){
  // A steep upward look should stop at ground clearance, not shorten the boom.
  pitch=Math.min(pitch,Math.asin(Math.min(1,(anchor.y+.33-.42)/d)))
  yaw=storefrontYaw(anchor,yaw,pitch,d,dt)
 }
 const assist=performance.now()-manualLookAt<500&&space==='street'?'minimal':cameraSettings.assist
 const chosen=chooseOrbit(anchor,yaw,pitch,d,safe,project,space,storefront?null:orbitChoice,assist)
 activeCameraRig=space==='bench'?'seated':space
 // Retract while crossing a hard obstruction during the swing; never interpolate
 // a camera through masonry. Length restores gradually after the obstacle clears.
 // Keep the storefront correction in the same frame as the general solver.
 // Leaving the arc now eases back to the requested heading instead of
 // dropping the entire correction on the first unrestricted frame.
 const instant=changed||!orbitChoice
 if(storefront){
  chosen.a=angleToward(0,yaw+chosen.a-base.yaw,1)
  yaw=base.yaw
 }
 const deltaAngle=angleToward(orbitAngle,chosen.a,slow)-orbitAngle
 orbitAngle=instant||storefront?chosen.a:orbitAngle+(space==='street'?clamp(deltaAngle,-dt*2.6,dt*2.6):deltaAngle)
 orbitSide=instant?chosen.side:mix(orbitSide,chosen.side,slow)
 orbitLift=instant?chosen.lift:mix(orbitLift,chosen.lift,slow)
 orbitChoice=chosen
 let offset=orbitOffset(yaw+orbitAngle,pitch,d,orbitSide,orbitLift)
 let limit=instant?chosen.fraction:sweepOrbit(anchor,offset,safe,space==='cabin'?.11:.18,project)
 // If the intermediate angle squeezes below the visibility floor, prefer the
 // verified clear pose rather than momentarily reverting to the player's eyes.
 if(limit*Math.hypot(offset.x,offset.z)<1.0&&chosen.reach>1.05){
  orbitAngle=chosen.a;orbitSide=chosen.side;orbitLift=chosen.lift;offset=chosen.offset;limit=chosen.fraction
 }
 boomFraction=instant?limit:limit<boomFraction?limit:mix(boomFraction,limit,ease)
 if(chosen.reach>=1.05&&boomFraction*Math.hypot(offset.x,offset.z)<1.05)boomFraction=limit
 const f=boomFraction,q={x:anchor.x+offset.x*f,z:anchor.z+offset.z*f,y:anchor.y+offset.y*f}
 const heading=yaw+orbitAngle
 const target={
  x:anchor.x+sin(heading)*(space==='street'?1.25:.42),z:anchor.z+cos(heading)*(space==='street'?1.25:.42),y:anchor.y-.36
 }
 if(center){
  target.x=mix(target.x,cameraAvatar.x,center)
  target.z=mix(target.z,cameraAvatar.z,center)
  target.y=mix(target.y,cameraAvatar.y+torsoHeight,center)
 }
 const dx=target.x-q.x,dz=target.z-q.z
 const aimYaw=Math.atan2(dx,dz),aimPitch=clamp(Math.atan2(target.y-q.y,Math.hypot(dx,dz)),center===1?-1.4:-1.24,1.24)
 avatarVisible=third&&Math.hypot(q.x-anchor.x,q.z-anchor.z)>.62
 if(mode==='foot'){
  const radius=Math.hypot(q.x-cameraAvatar.x,q.z-cameraAvatar.z,q.y-cameraAvatar.y-torsoHeight)
  entryView={yaw:aimYaw,pitch:aimPitch,radius,zoom:displayZoom}
 }
 return {...base,...fromMetres(q),y:q.y,yaw:aimYaw,pitch:aimPitch,zoom:displayZoom}
}
// Soft foreground geometry receives the existing screen-door reveal only between
// the resolved camera and visible character. The exterior-follow vehicle stays opaque.
function cameraReveal(){
 if(!avatarVisible||!cameraAvatar||!thirdAvailable()||cameraBlend<=0)return [0,0,0,0]
 if(rideFrame){
  const {focus,t,v,fade,obscured,radius}=rideFrame
  if(t===1){
   if(!obscured&&!fade)return [0,0,0,0]
   const feather=fade*fade*(3-2*fade)
   return [focus.x,focus.z,v.width+1.5+Math.min(radius*.68,22)*feather,2+v.floor]
  }
  // Radius around the upright avatar or the long axis of the vehicle.
  return [focus.x,focus.z,mix(.49,v.width+.95,t),2+v.floor]
 }
 return [cameraAvatar.x,cameraAvatar.z,cameraBlend,1]
}
function paintCameraPanel(){
 const first=$('cameraFirst'),third=$('cameraThird')
 if(!first||!third)return
 const isThird=cameraSettings.mode==='third'
 first.setAttribute('aria-pressed',String(!isThird));third.setAttribute('aria-pressed',String(isThird))
 $('cameraFovRow').hidden=isThird;$('cameraDistanceRow').hidden=!isThird
 const orbit=isThird&&activeRideOrbit(),slider=$('cameraDistance')
 slider.min=String(orbit?rideDistanceMin():1.5);slider.max=String(orbit?rideDistanceMax():8)
 $('cameraFov').value=String(cameraSettings.fov);slider.value=String(currentDistance())
 $('cameraFovValue').textContent=Math.round(cameraSettings.fov)+'°';$('cameraDistanceValue').textContent=(currentDistance()/.3048).toFixed(1)+' ft'
 slider.setAttribute('aria-valuetext',$('cameraDistanceValue').textContent)
 $('cameraAssist').value=cameraSettings.assist;$('cameraVehicle').value=cameraSettings.vehicle
 const touch=uiProfile==='touch'
 $('cameraStatus').textContent=touch
  ? (isThird?'Drag to turn. Pinch to zoom.'+(orbit?' Use the on-screen prompts to sit, stand or exit.':''):'Drag to look around. Spread two fingers to zoom in or pinch together to zoom out. The game starts in third person on reload.')
  : orbit?'Drag to orbit. Scroll or pinch to zoom up to '+playerDistance(rideDistanceMax())+'. E to sit or stand. X to exit when doors open.':isThird?'Drag to turn. Scroll or pinch to zoom. On foot, WASD follows the view. Mouse look is available in first person only.':'Scroll up to narrow the field of view or down to widen it. Double-click the scene or press L to toggle mouse look.'
}
function changeCameraFov(value){
 const next=clamp(value,45,110)
 if(next===cameraSettings.fov)return
 cameraSettings.fov=next
 storeCameraSettings();paintCameraPanel()
}
function cameraPage(){
 $('contents').innerHTML='<div class="cameraChoices" role="group" aria-label="Camera perspective"><button id="cameraFirst" aria-pressed="false">First person</button><button id="cameraThird" aria-pressed="false">Third person</button></div><div id="cameraFovRow" class="cameraSetting"><label for="cameraFov">Vertical field of view <output id="cameraFovValue"></output></label><input id="cameraFov" type="range" min="45" max="110" step="1"><div class="cameraEnds"><span>Narrow</span><span>Wide</span></div></div><div id="cameraDistanceRow" class="cameraSetting"><label for="cameraDistance">Camera distance <output id="cameraDistanceValue"></output></label><input id="cameraDistance" type="range" min="1.5" max="8" step=".1"><div class="cameraEnds"><span>Close</span><span>Far</span></div><label for="cameraAssist">Automatic camera assistance</label><select id="cameraAssist"><option value="minimal">Minimal</option><option value="balanced">Balanced</option><option value="cinematic">Cinematic</option></select><label for="cameraVehicle">Vehicle camera</label><select id="cameraVehicle"><option value="contextual">Automatic · Aisle / seated</option><option value="interior">Keep cutaway</option><option value="exterior">Keep exterior</option><option value="cinematic">Cinematic travel</option></select><p class="fine">Automatic keeps the boarding view until you sit, then follows the vehicle.</p></div><p id="cameraStatus" role="status" class="fine"></p><button id="cameraReset" class="under">Reset camera settings</button>'+comfortPanel()+'<button class="primary" id="cameraDone">Return to Dallas</button>'
 bindComfort()
 $('cameraFirst').onclick=()=>setCameraMode('first');$('cameraThird').onclick=()=>setCameraMode('third')
 $('cameraFov').oninput=()=>changeCameraFov(Number($('cameraFov').value))
 $('cameraDistance').oninput=()=>changeCameraDistance(Number($('cameraDistance').value))
 $('cameraAssist').onchange=()=>{cameraSettings.assist=$('cameraAssist').value;storeCameraSettings();orbitChoice=null;paintCameraPanel()}
 $('cameraVehicle').onchange=()=>{cameraSettings.vehicle=$('cameraVehicle').value;storeCameraSettings();cameraContext='';paintCameraPanel()}
 $('cameraReset').onclick=()=>{cameraSettings={...CAMERA_DEFAULT};if(vehicleCameraInfo())beginRideCamera(vehicleCameraInfo(),null);if(indoorRig)indoorRig.radius=cameraSettings.distance;setCameraMode(cameraSettings.mode)}
 $('cameraDone').onclick=()=>resume();paintCameraPanel()
}
function toggleCamera(){setCameraMode(cameraSettings.mode==='first'?'third':'first');notify(cameraSettings.mode==='third'?'Third person':'First person')}
function cycleVehicleCamera(){
 if(!vehicleCameraInfo()){notify('Board a vehicle to cycle its views');return}
 const options=['contextual','interior','exterior','cinematic']
 cameraSettings.vehicle=options[(options.indexOf(cameraSettings.vehicle)+1)%options.length];cameraContext='';storeCameraSettings()
 notify('Vehicle camera: '+cameraSettings.vehicle)
}
const touchPoints=new Map<number,{x:number,y:number}>()
let pinchGap=0
function clearCameraTouches(){touchPoints.clear();pinchGap=0;drag=null}
function touchGap(){const [a,b]=[...touchPoints.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
function cameraTouchDown(e){
 if(e.pointerType!=='touch')return false
 touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touchPoints.size<2)return false
 cvs.setPointerCapture(e.pointerId);drag=null;pinchGap=touchGap()
 return true
}
// Stop at each endpoint first. Only further zoom input changes perspective.
// Keep the live pinch pair so the same gesture can continue in the new view.
function zoomPerspective(delta,pinch=false){
 if(!delta)return
 if(cameraSettings.mode==='third'){
  const d=currentDistance(),min=activeRideOrbit()?rideDistanceMin():1.5
  if(delta<0&&d<=min){
   setCameraMode('first',pinch,true)
   changeCameraFov(110)
   cameraBlend=0;displayZoom=lensForFov(110)
  }else changeCameraDistance(pinch?d*(1+delta):d+delta*.006)
 }else{
  const fov=cameraSettings.fov
  if(delta>0&&fov>=110){
   setCameraMode('third',pinch,true)
   changeCameraDistance(activeRideOrbit()?rideDistanceMin():1.5)
   cameraBlend=1;displayDistance=cameraSettings.distance;displayZoom=lensForFov(64)
  }else changeCameraFov(pinch?Math.atan((1+delta)/lensForFov(fov))*360/PI:fov+delta*.04)
 }
}
function cameraTouchMove(e){
 if(!touchPoints.has(e.pointerId))return false
 touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touchPoints.size<2)return false
 let gap=touchGap()
 if(pinchGap>0&&gap>0&&!panel&&thirdAvailable()){
  zoomPerspective(pinchGap/gap-1,true)
 }
 pinchGap=gap;return true
}
function cameraTouchEnd(e){
 if(!touchPoints.has(e.pointerId))return false
 const wasPinch=touchPoints.size>=2||pinchGap>0
 touchPoints.delete(e.pointerId);pinchGap=0
 if(wasPinch)drag=null
 return wasPinch
}
