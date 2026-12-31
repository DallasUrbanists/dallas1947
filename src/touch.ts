// Each pad owns one pointer. Never synthesize key presses: a second thumb,
// a physical keyboard and scene dragging can all operate independently.
function touchStick(id:string){
 const pad=$(id),knob=$(id+'Knob')
 const stick={x:0,y:0,pointer:null,reset}
 function reset(){
  walkKeys.clear()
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
  const dead=(uiPrefs.dead||12)/100
  const gain=clamp((extent/radius-dead)/(1-dead),0,1)/Math.max(1,d)
  if(gain>0)walkingIntent()
  stick.x=x*gain;stick.y=y*gain
  const scale=extent/Math.max(1,d)
  knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
 }
 pad.onpointerdown=e=>{
  if(uiPrefs.buttons||uiProfile!=='touch'||!sceneInput()||mode==='intro'||viewing||pad.hidden||stick.pointer!==null||e.button!==0)return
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
const walkPad=touchStick('walkPad')

// Native buttons also accept keyboard and assistive-technology click events.
function bindDirections(pad,stick,title){
 let held=null,elapsed=0,remaining=0
 const clear=()=>{held=null;elapsed=remaining=0}
 const box=$(pad+'Arrows')
 const directions=[['up',0,-1,'↑'],['left',-1,0,'←'],['right',1,0,'→'],['down',0,1,'↓']] as const
 box.innerHTML=directions.map(([name,x,y,symbol])=>'<button id="'+pad+name+'" aria-label="'+title+' '+(title==='Move'&&y?(y<0?'forward':'backward'):name)+'">'+symbol+'</button>').join('')
 for(const [name,x,y] of directions){
  const el=$(pad+name)
  const allowed=()=>uiPrefs.buttons&&uiProfile==='touch'&&sceneInput()&&!viewing&&!crossing&&mode!=='intro'&&!$(pad).hidden
  const engage=()=>{walkingIntent();stick.x=x;stick.y=y;elapsed=remaining=0}
  el.onpointerdown=e=>{
   if(!allowed()||held!==null||e.button!==0)return
   e.stopPropagation();el.setPointerCapture(e.pointerId);held=e.pointerId;engage()
  }
  el.onpointerup=e=>{
   if(held!==e.pointerId)return
   held=null;remaining=Math.max(0,.15-elapsed)
   if(!remaining)stick.reset()
  }
  el.onlostpointercapture=el.onpointercancel=e=>{if(held===e.pointerId)stick.reset()}
  el.onclick=e=>{if(!e.detail&&allowed()&&held===null){engage();remaining=.15}}
 }
 return {clear,tick(dt){
  if(held!==null)elapsed+=dt
  if(remaining>0&&(remaining-=dt)<=0)stick.reset()
 }}
}
const walkKeys=bindDirections('walkPad',walkPad,'Move')

function resetTouch(){
 walkPad.reset();clearCameraTouches()
 resetSensorFrame()
}
// Store tenths of a mile per hour. Preserve exact original rates at the defaults.
const stride={walk:{min:10,max:60,normal:42,meters:1.88},run:{min:50,max:180,normal:110,meters:4.9}}
function pace(key:'walk'|'run'){
 const value=uiPrefs[key+'Pace'],spec=stride[key]
 const n=Number.isInteger(value)?clamp(value,spec.min,spec.max):spec.normal
 return key==='run'?Math.max(n,pace('walk')+1):n
}
function footSpeed(key:'walk'|'run'){
 const n=pace(key)
 return n===stride[key].normal?stride[key].meters:n*.044704
}
function touchRunSpeed(){
 if(uiProfile==='touch'&&uiPrefs.run)return footSpeed('run')
 const walk=footSpeed('walk')
 if(uiProfile==='touch'&&uiPrefs.buttons)return walk
 const strength=Math.hypot(walkPad.x,walkPad.y)
 return mix(walk,footSpeed('run'),clamp((strength-.78)/.22,0,1))
}
// Auto-start on touch only. Never request gated permission without a gesture.
let autoTried=false,autoStarted=false
function autoMotion(){
 if(autoTried||uiProfile!=='touch'||uiPrefs.motion===false||motionState!=='off')return
 const device=window as any
 if(device.isSecureContext===false||(!device.Gyroscope&&!device.DeviceOrientationEvent))return
 if(device.DeviceOrientationEvent?.requestPermission&&uiPrefs.motion!==true){
  paintMotion()
  return
 }
 autoTried=true
 void toggleMotion(true)
}
$('gyroBtn').onclick=()=>toggleMotion(false)
function motionChoice(on){
 uiPrefs.motion=on;uiSave()
}
let motionState:'off'|'asking'|'waiting'|'active'='off',motionMessage=''
let motionToken=0,stopSensor=()=>{},sensorTimer=0
let lastSample:number|null=null,previousPose:number[]|null=null
let pendingYaw=0,pendingPitch=0
function resetSensorFrame(){
 lastSample=null;previousPose=null;pendingYaw=pendingPitch=0
}
function paintMotion(){
 const active=motionState==='active'
 const gated=motionState==='off'&&(window as any).DeviceOrientationEvent?.requestPermission&&uiPrefs.motion!==true
 $('gyroBtn').setAttribute('aria-description',gated?'Requires motion permission.':'')
 $('gyroBtn').setAttribute('aria-pressed',String(motionState!=='off'))
 const button=$('motionSwitch')
 if(button){
  button.setAttribute('aria-checked',String(motionState!=='off'))
  $('motionStatus').textContent=motionMessage||(active?'Turn your phone to look.':
   motionState==='off'?'May need motion permission.':'Waiting for motion access…')
 }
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
  disableMotion('No motion readings. Drag the scene to look.')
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
 if(motionState==='waiting'){motionState='active';if(!autoStarted)motionChoice(true);paintMotion()}
 return dt>0&&dt<.2&&sceneInput()&&!document.hidden&&!viewing&&!crossing&&mode!=='intro'?dt:0
}
function applyMotion(dt:number){
 if(motionState!=='active')return
 if(!sceneInput()||document.hidden||viewing||crossing||mode==='intro'){pendingYaw=pendingPitch=0;return}
 if(lastSample!==null&&performance.now()-lastSample>1800){disableMotion('Motion signal lost. Drag the scene to look.');return}
 const blend=1-Math.exp(-dt*28)
 const yaw=pendingYaw*blend,pitch=pendingPitch*blend
 // Sensor look remains active while the HUD is idle.
 pendingYaw-=yaw;pendingPitch-=pitch
 if(Math.abs(yaw)+Math.abs(pitch)>.00002)look(yaw/.004,-pitch/.003)
}
// DeviceOrientation uses intrinsic Z-X'-Y'' angles. Relative quaternions
// handle heading wrap and avoid an absolute compass or a fixed starting pose.
function motionPose(a:number,b:number,g:number){
 const k=PI/360,A=cos(a*k),B=cos(b*k),G=cos(g*k),u=sin(a*k),v=sin(b*k),w=sin(g*k)
 return [A*B*G-u*v*w,A*v*G-u*B*w,A*B*w+u*v*G,u*B*G+A*v*w]
}
async function toggleMotion(automatic=false){
 autoTried=true
 if(motionState!=='off'){motionChoice(false);disableMotion();return}
 const device=window as any,Orientation=device.DeviceOrientationEvent
 autoStarted=automatic===true
 const token=++motionToken
 motionMessage='';motionState='asking';paintMotion()
 const fail=(denied=false)=>{
  if(token!==motionToken)return
  if(denied)motionChoice(false)
  disableMotion(denied?'Motion access denied. Drag the scene to look.':'Motion unavailable. Drag the scene to look.')
 }
 if(device.isSecureContext===false){disableMotion('Motion needs a secure connection. Drag the scene to look.');return}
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
addEventListener('pagehide',()=>{resetTouch();disableMotion();autoTried=false})
addEventListener('pageshow',()=>{if(mode!=='intro'&&!panel&&!window.DeviceOrientationEvent?.requestPermission)autoMotion()})
