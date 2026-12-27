// A user gesture begins capture. Do not recapture after an explicit Escape.
let wantsLook=true, fallbackLook=false, capturing=false, inFlight=0, suspended=false
function mouseLookAllowed(){return uiProfile==='desktop'&&cameraSettings.mode==='first'}
function paintLook(){
 const enabled=mouseLookAllowed()
 $('lookBtn').disabled=$('lookBtn').hidden=!enabled
 if(uiProfile==='touch'){
  $('view').setAttribute('aria-label',(cameraSettings.mode==='third'?'Third':'First')+'-person Dallas. Use the '+moveSide()+(uiPrefs.buttons?' arrows':' stick')+' to move and drag the scene to look. Open Menu for settings.')
  return
 }
 const on=capturing||fallbackLook
 $('view').setAttribute('aria-label','Third-person Dallas. Drag or use arrows to turn. Scroll to zoom. K for camera settings.')
 if(!enabled)return
 $('view').setAttribute('aria-label','First-person 3D Dallas. '+(on?'Mouse look active. Press Escape to release cursor.':'Click the scene or use arrow keys to look.')+' Press M for map, Escape or captured Tab for menu.')
 $('lookBtn').setAttribute('aria-pressed',String(on))
 $('lookState').textContent=on?(fallbackLook?'Hover look':'Mouse look on'):'Mouse look off'
 $('lookBtn').title=on?'L · Release cursor':'L · Turn on mouse look'
}
function releaseLook(keep=false){
 inFlight++
 suspended=keep
 if(!keep)wantsLook=false
 fallbackLook=false;capturing=false;clearCameraTouches()
 if(document.pointerLockElement===cvs)document.exitPointerLock()
 paintLook()
}
function tryLook(){
 if(!mouseLookAllowed()||!wantsLook||mode==='intro'||panel)return
 suspended=false
 if(document.pointerLockElement===cvs){capturing=true;paintLook();return}
 const id=++inFlight
 function hoverInstead(){
  if(!mouseLookAllowed()||id!==inFlight||!wantsLook||panel||mode==='intro'||document.pointerLockElement===cvs)return
  fallbackLook=true;paintLook()
  notify('Move the mouse over the scene to look · L turns it off')
 }
 if(!cvs.requestPointerLock)return hoverInstead()
 try{
   const promise=cvs.requestPointerLock()
   promise?.catch(hoverInstead)
 }catch{hoverInstead()}
}
function flipLook(){
 if(!mouseLookAllowed()||panel||mode==='intro')return
 if(capturing||fallbackLook||document.pointerLockElement===cvs){releaseLook();notify('Cursor free · L turns mouse look on')}
 else{wantsLook=true;tryLook()}
}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===cvs){
  if(!mouseLookAllowed()||suspended||!wantsLook||panel||mode==='intro'){document.exitPointerLock();return}
  capturing=true;fallbackLook=false;drag=null
 }else if(capturing){
  capturing=false
  if(!panel&&!suspended){wantsLook=false;notify('Cursor free · L turns mouse look on')}
 }
 paintLook()
})
document.addEventListener('pointerlockerror',()=>{
 if(mouseLookAllowed()&&!suspended&&wantsLook&&!panel&&mode!=='intro'&&!capturing){fallbackLook=true;paintLook()}
})
addEventListener('keydown',(e:KeyboardEvent)=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||mode==='intro')return
 if(e.key.toLowerCase()==='l'&&!panel){e.preventDefault();flipLook()}
 if(e.key.toLowerCase()==='v'&&!panel)toggleAudio()
})
function beginSession(){
 paintLook()
 // Request pointer lock directly inside the initiating click.
 if(uiProfile==='desktop'){wantsLook=true;tryLook()}
 else autoMotion()
 enableAudio()
}
function soundAndLookOnClose(recapture=false){
 if(mode!=='intro'&&recapture&&wantsLook&&uiProfile==='desktop')tryLook()
 audioPause(false)
}
uiSetProfile(uiPrefs.profile==='touch'||uiPrefs.profile==='desktop'?uiPrefs.profile:uiDetect()==='touch'?'touch':'desktop')
boot().catch(e=>{console.error(e);recoverGraphics()})
