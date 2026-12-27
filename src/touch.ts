// Each pad owns one pointer. Never synthesize key presses: a second thumb,
// a physical keyboard and scene dragging can all operate independently.
function touchStick(id:string){
 const pad=$(id),knob=$(id+'Knob')
 const stick={x:0,y:0,pointer:null,reset}
 function reset(){
  const ptr=stick.pointer
  stick.pointer=null
  stick.x=stick.y=0
  knob.style.transform=''
  pad.removeAttribute?.('data-held')
  if(ptr!==null&&pad.hasPointerCapture?.(ptr))pad.releasePointerCapture(ptr)
 }
 function track(e){
  if(e.pointerId!==stick.pointer)return
  const box=pad.getBoundingClientRect(),radius=box.width*.34
  const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2
  const d=Math.hypot(x,y),extent=Math.min(d,radius)
  const gain=clamp((extent/radius-.12)/.88,0,1)/Math.max(1,d)
  stick.x=x*gain;stick.y=y*gain
  const scale=extent/Math.max(1,d)
  knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
 }
 pad.onpointerdown=e=>{
  if(uiProfile!=='touch'||panel||mode==='intro'||viewing||pad.hidden||stick.pointer!==null||e.button!==0)return
  e.preventDefault()
  pad.setPointerCapture(e.pointerId)
  stick.pointer=e.pointerId
  pad.setAttribute('data-held','')
  track(e)
 }
 pad.onpointermove=track
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(e.pointerId===stick.pointer)reset()
 }
 return stick
}
const walkPad=touchStick('walkPad'),aimPad=touchStick('aimPad')
function resetTouch(){
 walkPad.reset();aimPad.reset();drag=null
 resetSensorFrame()
}
function touchRunSpeed(){
 const strength=Math.hypot(walkPad.x,walkPad.y)
 return mix(1.88,4.9,clamp((strength-.78)/.22,0,1))
}
function touchLook(dt:number){
 if(aimPad.x||aimPad.y){
  const gain=Math.hypot(aimPad.x,aimPad.y)*dt
  look(aimPad.x*gain*620,aimPad.y*gain*525)
 }
}

// Motion is enabled by a tap for this session only. Keep the right pad
// until the sensor has actually delivered a valid sample.
let motionState:'off'|'asking'|'waiting'|'active'='off',motionMessage=''
let motionToken=0,stopSensor=()=>{},sensorTimer=0
let lastSample:number|null=null,previousPose:number[]|null=null
let pendingYaw=0,pendingPitch=0
function resetSensorFrame(){
 lastSample=null;previousPose=null;pendingYaw=pendingPitch=0
}
function paintMotion(){
 const active=motionState==='active'
 if(active)aimPad.reset()
 $('aimPad').hidden=active
 const button=$('motionSwitch')
 if(button){
  button.setAttribute('aria-checked',String(motionState!=='off'))
  $('motionStatus').textContent=motionMessage||(active?'Turn your phone to look. Drag the scene to adjust your view.':
   motionState==='off'?'Optional for this session. The right stick stays available without motion access.':'Waiting for motion access…')
 }
 uiPaintLesson()
}
function disableMotion(reason=''){
 motionToken++
 if(sensorTimer)window.clearTimeout(sensorTimer)
 sensorTimer=0
 stopSensor();stopSensor=()=>{}
 resetSensorFrame()
 motionState='off';motionMessage=reason
 paintMotion()
 if(reason&&!panel&&mode!=='intro')notify(reason)
}
function checkSignal(){
 if(sensorTimer)window.clearTimeout(sensorTimer)
 sensorTimer=window.setTimeout(()=>{
  if(document.hidden)return
  if(lastSample!==null&&performance.now()-lastSample<1800){checkSignal();return}
  disableMotion('No motion readings. Use the right stick to look.')
 },2000)
}
function sensorDelta(x:number,y:number){
 const angle=(window.screen?.orientation?.angle??window.orientation??0)*PI/180
 const yaw=-(x*sin(angle)+y*cos(angle)),pitch=x*cos(angle)-y*sin(angle)
 if(Math.hypot(yaw,pitch)>.55)return // reject discontinuities when the OS recalibrates
 pendingYaw+=yaw;pendingPitch+=pitch
}
function sensorFrame(now:number){
 const dt=lastSample===null?0:(now-lastSample)/1000
 lastSample=now
 if(motionState==='waiting'){motionState='active';paintMotion()}
 return dt>0&&dt<.2&&!panel&&!document.hidden&&!viewing&&!crossing&&mode!=='intro'?dt:0
}
function applyMotion(dt:number){
 if(motionState!=='active')return
 if(panel||document.hidden||viewing||crossing||mode==='intro'){pendingYaw=pendingPitch=0;return}
 if(lastSample!==null&&performance.now()-lastSample>1800){disableMotion('Motion signal lost. Use the right stick to look.');return}
 const blend=1-Math.exp(-dt*28)
 const yaw=pendingYaw*blend,pitch=pendingPitch*blend
 pendingYaw-=yaw;pendingPitch-=pitch
 if(Math.abs(yaw)+Math.abs(pitch)>.00002)look(yaw/.004,-pitch/.003)
}
// DeviceOrientation uses intrinsic Z-X'-Y'' angles. Relative quaternions
// handle heading wrap and avoid an absolute compass or a fixed starting pose.
function motionPose(a:number,b:number,g:number){
 const k=PI/360,A=cos(a*k),B=cos(b*k),G=cos(g*k),u=sin(a*k),v=sin(b*k),w=sin(g*k)
 return [A*B*G-u*v*w,A*v*G-u*B*w,A*B*w+u*v*G,u*B*G+A*v*w]
}
async function toggleMotion(){
 if(motionState!=='off'){disableMotion();return}
 const device=window as any,Orientation=device.DeviceOrientationEvent
 const token=++motionToken
 motionMessage='';motionState='asking';paintMotion()
 const fail=(denied=false)=>{
  if(token===motionToken)disableMotion(denied?'Motion access denied. Use the right stick to look.':'Motion unavailable. Use the right stick to look.')
 }
 if(device.isSecureContext===false){disableMotion('Motion needs a secure connection. Use the right stick to look.');return}
 try{
  if(Orientation?.requestPermission){
   const result=await Orientation.requestPermission()
   if(token!==motionToken)return
   if(result!=='granted'){fail(true);return}
  }
  motionState='waiting'
  checkSignal()
  if(device.Gyroscope&&!Orientation?.requestPermission){
   const sensor=new device.Gyroscope({frequency:60})
   stopSensor=()=>{sensor.onreading=sensor.onerror=null;sensor.stop()}
   sensor.onerror=e=>fail(e.error?.name==='NotAllowedError')
   sensor.onreading=()=>{
    if(token!==motionToken||![sensor.x,sensor.y].every(Number.isFinite))return
    const dt=sensorFrame(performance.now())
    if(dt&&Math.hypot(sensor.x,sensor.y)>.012)sensorDelta(sensor.x*dt,sensor.y*dt)
   }
   sensor.start()
  }else if(Orientation){
   const read=e=>{
    if(token!==motionToken||![e.alpha,e.beta,e.gamma].every(Number.isFinite))return
    const dt=sensorFrame(performance.now()),pose=motionPose(e.alpha,e.beta,e.gamma)
    if(dt&&previousPose){
     const [a,b,c,d]=previousPose,[w,x,y,z]=pose
     const sign=a*w+b*x+c*y+d*z<0?-2:2
     const dx=sign*(a*x-b*w-c*z+d*y),dy=sign*(a*y+b*z-c*w-d*x)
     if(Math.hypot(dx,dy)>.00015)sensorDelta(dx,dy)
    }
    previousPose=pose
   }
   window.addEventListener('deviceorientation',read)
   stopSensor=()=>window.removeEventListener('deviceorientation',read)
  }else fail()
 }catch(err){fail(err?.name==='NotAllowedError')}
}
addEventListener('blur',resetTouch)
addEventListener('resize',resetTouch)
addEventListener('orientationchange',resetTouch)
document.addEventListener('visibilitychange',()=>{
 resetTouch()
 if(!document.hidden&&(motionState==='waiting'||motionState==='active'))checkSignal()
})
addEventListener('pagehide',()=>{resetTouch();disableMotion()})
