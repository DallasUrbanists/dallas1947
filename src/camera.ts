/** Player Camera 02. All boom distances are in the surveyed physical metre frame. */
const CAMERA_KEY='dallas1947.playerCamera.v1'
const CAMERA_DEFAULT={mode:'first',fov:64,distance:3.5}
function readCameraSettings(){
 try{
  const s=JSON.parse(localStorage.getItem(CAMERA_KEY)||'{}')
  return {mode:s.mode==='third'?'third':'first',fov:Number.isFinite(s.fov)?clamp(s.fov,45,110):64,distance:Number.isFinite(s.distance)?clamp(s.distance,1.5,8):3.5}
 }catch{return {...CAMERA_DEFAULT}}
}
let cameraSettings=readCameraSettings()
let cameraBlend=0,boomFraction=0,displayZoom=1.61,displayDistance=3.5,avatarYaw=0,avatarVisible=false
let cameraContext='',lastAnchor=null
function storeCameraSettings(){
 try{localStorage.setItem(CAMERA_KEY,JSON.stringify(cameraSettings))}catch{}
}
function setCameraMode(mode){
 cameraSettings.mode=mode==='third'?'third':'first';storeCameraSettings();paintCameraPanel()
}
function changeCameraDistance(distance){
 cameraSettings.distance=clamp(distance,1.5,8);storeCameraSettings();paintCameraPanel()
}
function lensForFov(fov){return 1/Math.tan(fov*PI/360)}
function thirdAvailable(){return mode==='foot'&&!viewing&&!crossing&&!inStore(player)&&player.x>=-91}
function resetCameraRig(){
 cameraBlend=0;boomFraction=0;displayZoom=lensForFov(cameraSettings.fov)
 displayDistance=cameraSettings.distance;avatarVisible=false;avatarYaw=player.yaw;cameraContext='';lastAnchor=null
}
function angleToward(a,b,t){return a+(mod(b-a+PI,2*PI)-PI)*t}
// Only architectural solids constrain the camera boom. Street furniture, traffic
// and pedestrians retain their normal walking collision, but are soft camera occluders.
function cameraSolidPoint(p){
 if(p.x<extent.west||p.x>extent.east||p.z<extent.south||p.z>extent.north)return false
 // Skillern's is a special indoor scene. Do not push an outdoor camera inside it.
 if(p.x>=12&&p.x<=24.8&&p.z>=12&&p.z<=24.8)return false
 if(p.z>11.31&&p.z<12&&Math.abs(p.x-18.4)<1.8&&Math.abs(p.x-18.4)>.79)return false
 return curb(p)<=11.51||surveyWalk(p)
}
// Conservative swept camera sphere against architecture; avoid falling through ground.
function boomLimit(anchor,offset,safe=cameraSolidPoint){
 const length=Math.hypot(offset.x,offset.y,offset.z)
 if(length<.001)return 0
 const n=Math.max(1,Math.ceil(length/.22)),radius=.20
 let lastSafe=0
 for(let j=1;j<=n;j++){
  const f=j/n,p={x:anchor.x+offset.x*f,z:anchor.z+offset.z*f}
  if(anchor.y+offset.y*f<.40)break
  let clear=true
  for(const [x,z] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]]){
   const q=fromMetres({x:p.x+x,z:p.z+z})
   if(!Number.isFinite(q.x+q.z)||!safe(q)){clear=false;break}
  }
  if(!clear)break
  lastSafe=f
 }
 return lastSafe
}
function playerCamera(base,dt=0){
 avatarVisible=false
 // Landmark exhibits, boarding animations and title views retain authored framing.
 if(mode==='intro'||viewing||crossing){cameraContext='';cameraBlend=0;boomFraction=0;return base}
 const available=thirdAvailable(),third=cameraSettings.mode==='third'&&available
 const context=available?'street':mode
 const anchor={...metres(player),y:base.y}
 const jumped=lastAnchor&&Math.hypot(anchor.x-lastAnchor.x,anchor.z-lastAnchor.z)>10
 if(context!==cameraContext||jumped){
  cameraContext=context;cameraBlend=0;boomFraction=0;avatarYaw=player.yaw
  displayZoom=lensForFov(cameraSettings.fov);displayDistance=cameraSettings.distance
 }
 lastAnchor=anchor
 const ease=1-Math.exp(-Math.max(0,dt)*12)
 cameraBlend=mix(cameraBlend,Number(third),ease)
 if(!available)cameraBlend=0
 if(Math.abs(cameraBlend-Number(third))<.002)cameraBlend=Number(third)
 const zoomTarget=mix(lensForFov(cameraSettings.fov),lensForFov(64),cameraBlend)
 displayZoom=mix(displayZoom,zoomTarget,ease)
 if(Math.abs(displayZoom-zoomTarget)<.0002)displayZoom=zoomTarget
 if(!cameraBlend){boomFraction=0;return {...base,zoom:displayZoom}}
 // Shoulder framing: orbit backwards around the eye pivot, slightly right and above it.
 const pitch=clamp(player.pitch-.13,-1.05,.88)
 displayDistance=mix(displayDistance,cameraSettings.distance,ease)
 if(Math.abs(displayDistance-cameraSettings.distance)<.002)displayDistance=cameraSettings.distance
 const back=displayDistance*cos(pitch)*cameraBlend
 const right=.68*cameraBlend
 const offset={x:right*cos(player.yaw)-back*sin(player.yaw),z:-right*sin(player.yaw)-back*cos(player.yaw),y:(.33-displayDistance*sin(pitch))*cameraBlend}
 const limit=boomLimit(anchor,offset)
 boomFraction=limit<boomFraction?limit:mix(boomFraction,limit,ease)
 const f=boomFraction
 const actual={x:anchor.x+offset.x*f,z:anchor.z+offset.z*f}
 const place=fromMetres(actual)
 const distance=Math.hypot(offset.x*f,offset.z*f)
 avatarVisible=distance>1.05
 const camPitch=mix(base.pitch,pitch,cameraBlend*f)
 return {...base,...place,y:anchor.y+offset.y*f,pitch:camPitch,zoom:displayZoom}
}
// Per-frame foreground reveal in surveyed metres. The shader checks eligible
// fragments strictly between the active eye and the avatar; the avatar and
// architectural meshes never receive the reveal. Coverage, rather than sorted
// alpha blending, leaves the player visible through layered foreground meshes.
function cameraReveal(){
 if(!avatarVisible||!thirdAvailable()||cameraBlend<=0)return [0,0,0,0]
 const p=metres(player)
 return [p.x,p.z,cameraBlend,1]
}
function paintCameraPanel(){
 const first=$('cameraFirst'),third=$('cameraThird')
 if(!first||!third)return
 const isThird=cameraSettings.mode==='third'
 first.setAttribute('aria-pressed',String(!isThird));third.setAttribute('aria-pressed',String(isThird))
 $('cameraFovRow').hidden=isThird;$('cameraDistanceRow').hidden=!isThird
 $('cameraFov').value=String(cameraSettings.fov)
 $('cameraDistance').value=String(cameraSettings.distance)
 $('cameraFovValue').textContent=Math.round(cameraSettings.fov)+'°'
 $('cameraDistanceValue').textContent=cameraSettings.distance.toFixed(1)+' m'
 $('cameraStatus').textContent=isThird&&!thirdAvailable()?'Third person will resume when you return to the open street.':'Changes apply immediately and are remembered on this device.'
}
function cameraPage(){
 $('contents').innerHTML='<div class="micro">Dallas 1947 / Camera</div><h2>Player camera</h2><div class="cameraChoices" role="group" aria-label="Camera perspective"><button id="cameraFirst" aria-pressed="false">First person</button><button id="cameraThird" aria-pressed="false">Third person</button></div><div id="cameraFovRow" class="cameraSetting"><label for="cameraFov">Vertical field of view <output id="cameraFovValue"></output></label><input id="cameraFov" type="range" min="45" max="110" step="1"><div class="cameraEnds"><span>Narrow</span><span>Wide</span></div></div><div id="cameraDistanceRow" class="cameraSetting"><label for="cameraDistance">Camera distance <output id="cameraDistanceValue"></output></label><input id="cameraDistance" type="range" min="1.5" max="8" step=".1"><div class="cameraEnds"><span>Close</span><span>Far</span></div><p class="fine">Scroll or pinch in the street to adjust distance. Foreground objects fade when they obstruct the player.</p></div><p id="cameraStatus" role="status" class="fine"></p><button id="cameraReset" class="under">Reset camera settings</button><button class="primary" id="cameraDone">Return to Dallas</button>'
 $('cameraFirst').onclick=()=>setCameraMode('first');$('cameraThird').onclick=()=>setCameraMode('third')
 $('cameraFov').oninput=()=>{cameraSettings.fov=clamp(Number($('cameraFov').value),45,110);storeCameraSettings();paintCameraPanel()}
 $('cameraDistance').oninput=()=>changeCameraDistance(Number($('cameraDistance').value))
 $('cameraReset').onclick=()=>{cameraSettings={...CAMERA_DEFAULT};storeCameraSettings();paintCameraPanel()}
 $('cameraDone').onclick=resume;paintCameraPanel()
}
function toggleCamera(){setCameraMode(cameraSettings.mode==='first'?'third':'first');notify(cameraSettings.mode==='third'?(thirdAvailable()?'Third person':'Third person selected — resumes on the street'):'First person')}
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
function cameraTouchMove(e){
 if(!touchPoints.has(e.pointerId))return false
 touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touchPoints.size<2)return false
 let gap=touchGap()
 if(pinchGap>0&&gap>0&&cameraSettings.mode==='third'&&thirdAvailable())changeCameraDistance(cameraSettings.distance*pinchGap/gap)
 pinchGap=gap;return true
}
function cameraTouchEnd(e){
 if(!touchPoints.has(e.pointerId))return false
 const wasPinch=touchPoints.size>=2||pinchGap>0
 touchPoints.delete(e.pointerId);pinchGap=0
 if(wasPinch)drag=null
 return wasPinch
}
