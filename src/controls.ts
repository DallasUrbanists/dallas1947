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
// The map is a game component. Its view state survives closing the dialog.
const mapDialog=$('mapDialog') as HTMLDialogElement
const mapHost=$('mapHost')
let gameMap=null,mapFromMenu=false,mapParentPanel='',gamePage=''
function sendMap(data){gameMap?.update(data)}
function focusMap(){if(gameMap)gameMap.focus();else mapHost.focus()}
function mountGameMap(){
 if(!gameMap&&mapHost.attachShadow)gameMap=createGameMap(mapHost,onGameAction)
 syncGameMap()
 focusMap()
}
// Only release keys owned by the map so the scene keeps its own keypresses.
const mapWalk=new Set<string>()
function clearMapWalk(){
 for(const key of mapWalk)keys.delete(key)
 mapWalk.clear()
 if(panel==='game-map'&&!splitMap)walking=false
}
function mapWalkInput(data){
 const {key,down}=data
 if(key==='release'){clearMapWalk();return}
 if(!['w','a','s','d','shift'].includes(key)||typeof down!=='boolean')return
 if(!down){
  if(mapWalk.delete(key))keys.delete(key)
  if(!mapWalk.size&&panel==='game-map'&&!splitMap)walking=false
  return
 }
 if(gamePage!=='game-map'||blink||trial||mode==='intro'||viewing||crossing||
    (panel!=='game-map'&&!sceneInput())||mapWalk.has(key))return
 mapWalk.add(key)
 acceptPlayKey(key)
}
let mapRequest=null
function syncGameMap(refreshScene=true){
 if(!mapDialog.open)return
 if(refreshScene&&typeof localRoutes!=='undefined')sendMap({type:'clock',canWindow:!!gamePage&&!mapOnly&&windowRoom(),floating:windowMap,split:splitMap,compact:!!gamePage&&!!splitLayout(),travel:gamePage?{companion:!!companionLayout(),plans:gamePlans(),places:mapPlaces(),day:activeDay,request:mapRequest,reduced:reduced()}:null,parentPanel:!!mapParentPanel,playing:mode!=='intro',scene:atlasScene(),day:activeDay<3?activeDay:2,seconds:mode==='intro'?startingGameTime():sec,lines:localRoutes.map(r=>({line:r.line,through:r.through,inbound:!!r.inbound,stop:r.stops[r.first??0].name,offset:r.stops[r.first??0].departure}))})
 sendMap('show')
}
let mapReturnFocus=''
function openGameMap(origin='',route='',request=null){
 if(panelExpanded)sizePanel(false)
 if(windowMap){
  if(!route){closeGameMap();return}
  closeGameMap()
 }
 mapRequest=request
 if(panel&&panel!=='game-menu'&&!route)return
 mapParentPanel=panel
 mapReturnFocus=origin||document.activeElement?.id||''
 gamePage='game-map'
 mapFromMenu=!!panel
 if(!mapFromMenu)uiBeforePanel('game-map')
 else resetTouch()
 walking=false
 panel='game-map'
 keys.clear()
 releaseLook(true)
 audioPause(false)
 nextMapPulse=0
 mapDialog.setAttribute('aria-busy',String(!!gamePage))
 mapDialog.showModal()
 paintRide()
 mountGameMap()
}
function closeGameMap(){
 if(!mapDialog.open)return
 const returning=!!gamePage
 clearMapWalk()
 if(splitMap){keys.clear();resetTouch();walking=false;paintSplit('')}
 mapDialog.close()
 if(windowMap){
  mapDialog.inert=false
  windowMap=false;windowDrag=null;gamePage=''
  paintPair();bindCompanionTools()
  mapDialog.setAttribute('data-window','false')
  $('mapBar').hidden=$('mapCorner').hidden=true
  if(panel){
   $('dialog').setAttribute('aria-modal',String(!livePanel()))
   updatePinAction()
   $('close').focus({preventScroll:true})
  }else cvs.focus()
  measurePlayfield()
  return
 }
 gamePage=''
 if(returning&&!reduced())$('mapReturn')?.animate?.([{opacity:.3},{opacity:0}],{duration:180,easing:'ease-out'})
 if(mapFromMenu){panel=mapParentPanel;updatePinAction();$(mapReturnFocus)?.focus?.({preventScroll:true});return}
 resume()
}
const publicSite=typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&!document.querySelector('link[rel="manifest"]')
function atlasURL(entry=''){
 const base=location.protocol==='file:'?'atlas/index.html':publicSite?'atlas/':'https://atlas.dallas1947.com/'
 return base+(entry?'#'+entry:'')
}
function atlasNotice(text){
 const label=mode==='intro'?$('load'):mapDialog.open?$('mapStatus'):panel?$('readerNotice'):null
 if(!label)return notify(text)
 label.textContent=text
 label.hidden=false
 setTimeout(()=>{if(label.textContent===text)label.hidden=true},5500)
}
function browseAtlas(entry=''){
 if(typeof location==='undefined')return
 if(location.protocol!=='file:'&&navigator.onLine===false){
  atlasNotice('The Atlas needs a connection. The game map is available offline.')
  return
 }
 if(mode==='intro'){location.assign(atlasURL(entry));return}
 // Open synchronously while the original user gesture is still active.
 const reader=window.open('about:blank','_blank')
 if(!reader){atlasNotice('Allow a new tab to open the Atlas.');return}
 reader.opener=null
 if(!simulation.paused)timeCommand('pause')
 if(mapDialog.open)closeGameMap()
 if(!panel)show('game-menu')
 reader.location.replace(atlasURL(entry))
}
$('atlas').onclick=()=>browseAtlas()
mapDialog.oncancel=e=>{e.preventDefault();closeGameMap()}
function onGameAction(message){
 if(!mapDialog.open)return
 if(message?.type==='atlas-link')return browseAtlas(message.entry)
 if(gamePage&&message?.type==='map-walk'){mapWalkInput(message);return}
 if(gamePage&&message==='game-map:window'){
  if(splitMap||!windowRoom())switchSplit(!splitMap)
  else mapWindowMode(true)
  return
 }
 if(gamePage&&message?.type==='game-time'&&['pause','slower','faster','normal'].includes(message.command)){
  timeCommand(message.command);return
 }
 if(gamePage&&message?.type==='browse-service')return browseFromMap(message)
 if(gamePage&&message==='game-map:shown'){syncCompanion();sendMapPulse(performance.now(),true);mapDialog.setAttribute('aria-busy','false');return}
 if(gamePage&&message==='play:journey'){openRidePanel();return}
 if(gamePage&&message?.type==='game-service'){
  if(gamePlans().some(p=>p.key===message.key))miniSelection=message.key
  return
 }
 if(gamePage&&message?.type==='game-trip')return gameTrip(message)
 if(gamePage&&message==='play:resume'){mapFromMenu=false;closeGameMap();return}
 if(gamePage&&mode!=='intro'&&['play:places','play:neighborhoods','play:transit','play:departures'].includes(message)){
  const mapParent=windowMap?panel:mapParentPanel,focus=mapReturnFocus
  closeGameMap()
  uiTrail.push({page:'game-map',focus,mapParent,scroll:0})
  uiReturning=true
  try{show(message.slice(5))}finally{uiReturning=false}
  return
 }
 if(message==='close-map')return closeGameMap()
 if(message?.type==='walk-here'&&mode==='foot'&&!viewing&&!blink){
  const data=message.point
  if(typeof data?.name!=='string'||data.name.length>200||!Array.isArray(data.center)||data.center.length!==2||!data.center.every(Number.isFinite)||!cityLimit(data.center).inside)return
  const target=atlasSurvey(data.center)
  if(data.surface!==undefined&&!relief.choices(target).some(c=>c.id===data.surface)){
   closeGameMap();resume();notify('No open path on that level');return
  }
  const q=walkingArrival(target,null,data.surface)
  closeGameMap()
  if(q)visitNeighborhood(data.name,q)
  else {resume();notify('No open path nearby')}
  return
 }
 if(message?.type==='destination'&&mode!=='intro'){
  const p=message.point
  if(p===null||typeof p?.name==='string'&&p.name.length<=200&&Array.isArray(p.center)&&p.center.length===2&&p.center.every(Number.isFinite)){
   mapDestination=p
   updateDestination();updatePinAction()
  }
  return
 }
 if(message?.type==='meet-stop'&&mode!=='intro'){
  const {line,i}=message,r=localRoutes.find(r=>r.line===line&&!!r.inbound===!!message.inbound)
  if(!r||!Number.isInteger(i)||i<0||i>=r.stops.length-1||r.stops[i].inside===false)return
  closeGameMap()
  if(r.through&&[0,1,2].includes(message.day))activeDay=message.day
  localStreet(r.index,i,true)
  return
 }
 if(message?.type==='electric-stop'){
  const {id,name,back}=message
  const r=electricLines.find(r=>r.id===id&&r.back===back)
  const q=r?.stops.find(q=>q.localCall&&q.inside&&q.name===name)
  if(!q)return
  closeGameMap()
  uiLaunch(()=>meetElectricStop(r,q))
  return
 }

}
addEventListener('keydown',(e:KeyboardEvent)=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key.toLowerCase()==='r'&&!panel&&!e.target?.closest?.('input,select,textarea,[contenteditable]')){e.preventDefault();browseAtlas();return}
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
initWindows()
muted=uiPrefs.muted===true
uiSetProfile(uiPrefs.profile==='touch'||uiPrefs.profile==='desktop'?uiPrefs.profile:uiDetect()==='touch'?'touch':'desktop')
// Preserve direct research bookmarks without exposing the editor in the game.
if(typeof location!=='undefined'){
 if(/^#atlas(?:\/|$)/.test(location.hash))location.replace(atlasURL(location.hash.replace(/^#atlas\/?/,'')))
 else if(publicSite&&location.hash==='#roadmap')location.replace('project/#roadmap')
 else if(location.hash==='#roadmap')location.replace('roadmap/')
}
boot().catch(e=>{console.error(e);recoverGraphics()})
