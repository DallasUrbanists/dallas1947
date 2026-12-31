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
// Keep the Atlas above the game. A visit from the menu returns to
// that same menu, preserving its focus and the clock state.
const atlasDialog=$('atlasDialog') as HTMLDialogElement
const atlasFrame=$('atlasFrame') as HTMLIFrameElement
let atlasFromMenu=false,atlasParent='',gamePage='',mapOrigin=''
// The top window owns all in-game entries, including tabs in the srcdoc frame.
function atlasTab(){
 if(typeof location!=='undefined'&&/^#atlas\/(?:stations(?:\/ST-\d+(?:\/T\d+)?)?|yards(?:\/YD-\d+(?:\/T\d+)?)?)$/.test(location.hash))return location.hash.slice(7)
 if(typeof location==='undefined')return ''
 if(/^#atlas\/railroads(?:\/RR-[0-9]+(?:\/[MSPCXYLT][0-9]+)?)?$/.test(location.hash))return location.hash.slice(7)
 if(/^#atlas\/terrain(?:\/TR-[0-9]+)?$/.test(location.hash))return location.hash.slice(7)
 if(/^#atlas\/bridges(?:\/BR-[0-9]+)?$/.test(location.hash))return location.hash.slice(7)
 if(/^#atlas\/streets(?:\/(?:(?:RD|AL|SR)-[0-9]+(?:\/S[0-9]+)?|IN-[0-9]+))?$/.test(location.hash))return location.hash.slice(7)
 if(/^#atlas\/buildings(?:\/[a-zA-Z0-9-]+)?$/.test(location.hash))return location.hash.slice(7)
 if(/^#atlas\/routes(?:\/[a-z0-9-]+){0,6}$/.test(location.hash))return location.hash.slice(7)
 if(location.hash==='#atlas/coverage')return 'coverage'
 return location.hash==='#atlas/photos'?'photos':
  ['#atlas','#atlas/game-map'].includes(location.hash)?'game-map':''
}
// Only the embedded gameplay map can forward walking. A keyup from the
// frame must never cancel a newer keypress that belongs to the scene.
const mapWalk=new Set<string>()
function clearMapWalk(){
 for(const key of mapWalk)keys.delete(key)
 mapWalk.clear()
 if(panel==='atlas'&&!splitMap)walking=false
}
function mapWalkInput(data){
 const {key,down}=data
 if(key==='release'){clearMapWalk();return}
 if(!['w','a','s','d','shift'].includes(key)||typeof down!=='boolean')return
 if(!down){
  if(mapWalk.delete(key))keys.delete(key)
  if(!mapWalk.size&&panel==='atlas'&&!splitMap)walking=false
  return
 }
 if(gamePage!=='game-map'||blink||trial||mode==='intro'||viewing||crossing||
    (panel!=='atlas'&&!sceneInput())||mapWalk.has(key))return
 mapWalk.add(key)
 acceptPlayKey(key)
}
let mapRequest=null
function syncAtlas(refreshScene=true){
 if(!atlasDialog.open)return
 if(refreshScene&&typeof localRoutes!=='undefined')atlasFrame.contentWindow?.postMessage?.({type:'clock',game:!!gamePage,canWindow:!!gamePage&&!mapOnly&&windowRoom(),floating:windowMap,split:splitMap,compact:!!gamePage&&!!splitLayout(),travel:gamePage?{companion:!!companionLayout(),plans:gamePlans(),places:mapPlaces(),day:activeDay,request:mapRequest,reduced:reduced()}:null,parentPanel:!!atlasParent,playing:mode!=='intro',scene:atlasScene(),day:activeDay<3?activeDay:2,seconds:mode==='intro'?startingGameTime():sec,lines:localRoutes.map(r=>({line:r.line,through:r.through,inbound:!!r.inbound,stop:r.stops[r.first??0].name,offset:r.stops[r.first??0].departure}))},'*')
 atlasFrame.contentWindow?.postMessage?.('atlas:view:'+(gamePage||atlasTab()||'game-map'),'*')
}
let atlasReturn=''
function openAtlas(origin='',route='',request=null){
 if(panelExpanded)sizePanel(false)
 if(windowMap){
  if(!route&&origin!=='atlas'){closeAtlas();return}
  closeAtlas()
 }
 mapRequest=request
 if(panel&&panel!=='game-menu'&&!route)return
 atlasParent=panel
 atlasReturn=origin||document.activeElement?.id||''
 gamePage=route||(origin!=='atlas'&&mode!=='intro'&&!atlasTab()?'game-map':'')
 mapOrigin=gamePage
 atlasDialog.setAttribute('aria-label',gamePage?'Map and transit':'Dallas 1947 Atlas')
 atlasFrame.title=gamePage?'Map and transit':'Dallas 1947 Atlas'
 if(!gamePage&&!atlasTab()&&typeof history!=='undefined')history.pushState(null,'','#atlas')
 atlasFromMenu=!!panel
 if(!atlasFromMenu)uiBeforePanel('atlas')
 else resetTouch()
 walking=false
 panel='atlas'
 keys.clear()
 releaseLook(true)
 audioPause(false)
 nextMapPulse=0
 if(!atlasFrame.srcdoc)atlasFrame.srcdoc=ATLAS_PAGE
 atlasDialog.setAttribute('aria-busy',String(!!gamePage))
 atlasDialog.showModal()
 paintRide()
 atlasFrame.focus()
 syncAtlas()
}
function closeAtlas(){
 if(!atlasDialog.open)return
 if(atlasTab())history.pushState(null,'',location.pathname+location.search)
 const returning=!!gamePage
 clearMapWalk()
 if(splitMap){keys.clear();resetTouch();walking=false;paintSplit('')}
 atlasDialog.close()
 if(windowMap){
  atlasDialog.inert=false
  windowMap=false;windowDrag=null;gamePage=''
  paintPair();bindCompanionTools()
  atlasDialog.setAttribute('data-window','false')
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
 if(atlasFromMenu){panel=atlasParent;updatePinAction();$(atlasReturn)?.focus?.({preventScroll:true});return}
 resume()
 if(mode==='intro'&&atlasReturn==='atlas')$('atlas').focus()
}
// The Pages game has a sibling Atlas website. Offline files and the
// installed Play app keep their self-contained reader and return controls.
const publicSite=typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&!document.querySelector('link[rel="manifest"]')
function browseAtlas(){
 if(publicSite&&mode==='intro')location.assign('atlas/')
 else openAtlas('atlas')
}
if(publicSite){
 $('atlas').removeAttribute('aria-haspopup')
 $('atlas').removeAttribute('aria-controls')
}
$('atlas').onclick=browseAtlas
atlasDialog.oncancel=e=>{e.preventDefault();closeAtlas()}
addEventListener('message',(e:MessageEvent)=>{
 if(e.source!==atlasFrame.contentWindow||!atlasDialog.open)return
 if(gamePage&&e.data?.type==='map-walk'){mapWalkInput(e.data);return}
 if(gamePage&&e.data==='game-map:window'){
  if(splitMap||!windowRoom())switchSplit(!splitMap)
  else mapWindowMode(true)
  return
 }
 if(gamePage&&e.data?.type==='game-time'&&['pause','slower','faster','normal'].includes(e.data.command)){
  timeCommand(e.data.command);return
 }
 if(gamePage&&e.data?.type==='browse-service')return browseFromMap(e.data)
 if(gamePage&&e.data==='game-map:shown'){syncCompanion();sendMapPulse(performance.now(),true);atlasDialog.setAttribute('aria-busy','false');return}
 if(gamePage&&e.data==='play:journey'){openRidePanel();return}
 if(gamePage&&e.data?.type==='game-service'){
  if(gamePlans().some(p=>p.key===e.data.key))miniSelection=e.data.key
  return
 }
 if(gamePage&&e.data?.type==='game-trip')return gameTrip(e.data)
 if(gamePage&&e.data==='play:resume'){atlasFromMenu=false;closeAtlas();return}
 if(gamePage&&mode!=='intro'&&['play:places','play:neighborhoods','play:transit','play:departures'].includes(e.data)){
  const mapParent=windowMap?panel:atlasParent,focus=atlasReturn
  closeAtlas()
  uiTrail.push({page:'atlas',focus,mapParent,scroll:0})
  uiReturning=true
  try{show(e.data.slice(5))}finally{uiReturning=false}
  return
 }
 if(e.data==='dallas1947:close-atlas')return closeAtlas()
 if(e.data?.type==='walk-here'&&mode==='foot'&&!viewing&&!blink){
  const data=e.data.point
  if(typeof data?.name!=='string'||data.name.length>200||!Array.isArray(data.center)||data.center.length!==2||!data.center.every(Number.isFinite)||!cityLimit(data.center).inside)return
  const target=atlasSurvey(data.center)
  if(data.surface!==undefined&&!relief.choices(target).some(c=>c.id===data.surface)){
   closeAtlas();resume();notify('No open path on that level');return
  }
  const q=walkingArrival(target,null,data.surface)
  closeAtlas()
  if(q)visitNeighborhood(data.name,q)
  else {resume();notify('No open path nearby')}
  return
 }
 if(e.data?.type==='destination'&&mode!=='intro'){
  const p=e.data.point
  if(p===null||typeof p?.name==='string'&&p.name.length<=200&&Array.isArray(p.center)&&p.center.length===2&&p.center.every(Number.isFinite)){
   mapDestination=p
   updateDestination();updatePinAction()
  }
  return
 }
 if(e.data?.type==='meet-stop'&&mode!=='intro'){
  const {line,i}=e.data,r=localRoutes.find(r=>r.line===line&&!!r.inbound===!!e.data.inbound)
  if(!r||!Number.isInteger(i)||i<0||i>=r.stops.length-1||r.stops[i].inside===false)return
  closeAtlas()
  if(r.through&&[0,1,2].includes(e.data.day))activeDay=e.data.day
  localStreet(r.index,i,true)
  return
 }
 if(e.data?.type==='coach'){
  const {id,day,back,trip}=e.data
  const r=scheduledRoutes.find(r=>r.id===id&&r.back===back)
  if(!r||![0,1,2].includes(day)||!Number.isInteger(trip)||r.days[day].starts[trip]==null)return
  closeAtlas()
  uiLaunch(()=>meetCoach(r,day,trip))
  return
 }
 if(e.data?.type==='electric-stop'){
  const {id,name,back}=e.data
  const r=electricLines.find(r=>r.id===id&&r.back===back)
  const q=r?.stops.find(q=>q.localCall&&q.inside&&q.name===name)
  if(!q)return
  closeAtlas()
  uiLaunch(()=>meetElectricStop(r,q))
  return
 }
 if(e.data?.type==='electric'){
  const {day,trip,back}=e.data
  if(![0,1,2].includes(day)||!Number.isInteger(trip)||typeof back!=='boolean')return
  const lines=e.data.south===true?wacoRoutes:denisonRoutes
  const {starts,offsets}=lines[+back].days[day]
  if(starts[trip]==null)return
  const at=starts[trip]+(back?offsets.at(-1)+4:-25)
  closeAtlas()
  uiLaunch(()=>{
   if(mode==='intro')start()
   activeDay=localDay(day,Math.floor(at/86400))
   meetElectric(back?'arrival':'platform',mod(at,86400),lines)
  })
  return
 }
 if(e.data?.type==='passenger'){
  const {terminal,line,day,seconds}=e.data
  if(!Number.isInteger(day)||day<0||day>2||!Number.isFinite(seconds)||seconds<0||seconds>=86400)return
  const ix=localRoutes.findIndex(r=>String(r.line)===line&&!!r.inbound===!!e.data.inbound)
  if(ix<0&&!Object.hasOwn(terminalViews,terminal))return
  closeAtlas()
  uiLaunch(()=>{
   activeDay=day
   if(mode==='intro')start(seconds)
   else jump(seconds)
   if(ix>=0)localStreet(ix,localRoutes[ix].first??0,true)
   else goTerminal(terminal)
  })
  return
 }
 if(e.data==='atlas:ready')return syncAtlas()
 if(typeof e.data!=='string'||!/^atlas:(coverage|routes(?:\/[a-z0-9-]+){0,6}|stations(?:\/ST-\d+(?:\/T\d+)?)?|yards(?:\/YD-\d+(?:\/T\d+)?)?|railroads(?:\/RR-[0-9]+(?:\/[MSPCXYLT][0-9]+)?)?|terrain(?:\/TR-[0-9]+)?|bridges(?:\/BR-[0-9]+)?|streets(?:\/(?:(?:RD|AL|SR)-[0-9]+(?:\/S[0-9]+)?|IN-[0-9]+))?|photos|game-map|buildings(?:\/[a-zA-Z0-9-]+)?)$/.test(e.data))return
 const tab=e.data.slice(6)
 if(gamePage&&(tab.startsWith('bridges/')||tab.startsWith('railroads/')||tab.startsWith('stations/')||tab.startsWith('yards/'))){
  if(splitMap)switchSplit(false)
  if(windowMap)mapWindowMode(false)
  gamePage=''
  atlasDialog.setAttribute('aria-label','Dallas 1947 Atlas')
  atlasFrame.title='Dallas 1947 Atlas'
  history.pushState(null,'','#atlas/'+tab)
  syncAtlas();return
 }
 if(gamePage){
  if(tab==='routes'&&mapOrigin!=='game-map')return closeAtlas()
  gamePage=tab.startsWith('routes/')?tab:'game-map'
  syncAtlas(false);return
 }
 if(tab!==atlasTab())history.pushState(null,'','#atlas/'+tab)
 syncAtlas(false)
})
addEventListener('hashchange',()=>{
 if(!atlasTab())closeAtlas()
 else if(atlasDialog.open)syncAtlas(false)
 else openAtlas()
})
addEventListener('keydown',(e:KeyboardEvent)=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key.toLowerCase()==='r'&&!panel){e.preventDefault();browseAtlas();return}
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
 if(publicSite&&/^#atlas(?:\/|$)/.test(location.hash))location.replace('atlas/'+location.hash.replace(/^#atlas\/?/,'#'))
 else if(publicSite&&location.hash==='#roadmap')location.replace('project/#roadmap')
 else if(location.hash==='#roadmap')location.replace('roadmap/')
 else if(atlasTab())openAtlas()
}
boot().catch(e=>{console.error(e);recoverGraphics()})
