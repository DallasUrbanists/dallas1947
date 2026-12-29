// A user gesture begins capture. Do not recapture after an explicit Escape.
let wantsLook=false, fallbackLook=false, capturing=false, inFlight=0, suspended=false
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
 $('view').setAttribute('aria-label','First-person 3D Dallas. '+(on?'Mouse look active. Double-click or press Escape to release cursor.':'Double-click the scene or use arrow keys to look.')+' Press M for map, Escape or captured Tab for menu.')
 $('lookBtn').setAttribute('aria-pressed',String(on))
 $('lookState').textContent=on?(fallbackLook?'Hover look':'Mouse look on'):'Mouse look off'
 $('lookBtn').title=on?'L · Release cursor':'L · Turn on mouse look'
}
function releaseLook(keep=false,keepPinch=false){
 inFlight++
 suspended=keep
 if(!keep)wantsLook=false
 fallbackLook=false;capturing=false
 if(!keepPinch)clearCameraTouches()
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
// Keep the roadmap above the game. A visit from the menu returns to
// that same menu, preserving its focus and the existing pause.
const roadmapDialog=$('roadmapDialog') as HTMLDialogElement
const roadmapFrame=$('roadmapFrame') as HTMLIFrameElement
let roadmapOpenedAt=0,roadmapFromMenu=false
function openRoadmap(){
 if(panel&&panel!=='game-menu')return
 roadmapFromMenu=panel==='game-menu'
 if(!roadmapFromMenu)uiBeforePanel('roadmap')
 roadmapOpenedAt=performance.now()
 panel='roadmap'
 keys.clear()
 releaseLook(true)
 audioPause(true)
 if(!roadmapFrame.srcdoc)roadmapFrame.srcdoc=ROADMAP_PAGE
 roadmapDialog.showModal()
 roadmapFrame.focus()
}
function closeRoadmap(){
 if(!roadmapDialog.open)return
 const elapsed=performance.now()-roadmapOpenedAt
 if(crossing)crossing.start+=elapsed
 if(noticeEnd)noticeEnd+=elapsed
 roadmapDialog.close()
 if(roadmapFromMenu){panel='game-menu';$('roadmapBtn').focus();return}
 resume()
 if(mode==='intro')$('roadmap').focus()
}
$('roadmap').onclick=openRoadmap
roadmapDialog.oncancel=e=>{e.preventDefault();closeRoadmap()}
addEventListener('message',(e:MessageEvent)=>{
 if(e.source===roadmapFrame.contentWindow&&e.data==='dallas1947:close-roadmap')closeRoadmap()
})
addEventListener('keydown',(e:KeyboardEvent)=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key.toLowerCase()==='r'&&!panel){e.preventDefault();openRoadmap();return}
 if(mode==='intro')return
 if(e.key.toLowerCase()==='l'&&!panel){e.preventDefault();flipLook()}
 if(e.key.toLowerCase()==='v'&&!panel)toggleAudio()
})
function beginSession(){
 paintLook()
 // Mouse look starts only after a deliberate toggle in first person.
 if(uiProfile==='touch')autoMotion()
 enableAudio()
}
function soundAndLookOnClose(recapture=false){
 if(mode!=='intro'&&recapture&&wantsLook&&uiProfile==='desktop')tryLook()
 audioPause(false)
}
uiSetProfile(uiPrefs.profile==='touch'||uiPrefs.profile==='desktop'?uiPrefs.profile:uiDetect()==='touch'?'touch':'desktop')
if(typeof location!=='undefined'&&location.hash==='#roadmap')openRoadmap()
boot().catch(e=>{console.error(e);recoverGraphics()})
