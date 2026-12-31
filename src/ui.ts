// Player interface: a single navigation shell and input-profile preference. The existing
// simulation and input adapters remain the sole owners of movement and actions.
type UIProfile='desktop'|'touch'
const uiPrefsKey='dallas1947.interface.v1'
function uiReadPrefs(){try{return JSON.parse(localStorage.getItem(uiPrefsKey)||'{}')||{}}catch{return {}}}
let uiPrefs=uiReadPrefs(),uiProfile:UIProfile='desktop',uiPending:(()=>void)|null=null
let uiFocus:any=null
function uiSave(){try{localStorage.setItem(uiPrefsKey,JSON.stringify(uiPrefs))}catch{}}
function uiMedia(q:string){return !!window.matchMedia?.(q).matches}
function uiDetect():UIProfile|'uncertain'{
 const touch=(navigator.maxTouchPoints||0)>0||uiMedia('(any-pointer: coarse)')
 const mouse=uiMedia('(any-pointer: fine)')&&uiMedia('(any-hover: hover)')
 if(touch&&mouse)return 'uncertain'
 if(touch)return 'touch'
 if(mouse||!window.matchMedia)return 'desktop'
 return 'uncertain'
}
const moveSide=()=>uiPrefs.moveSide==='left'?'left':'right'
const lookSide=()=>moveSide()==='left'?'right':'left'

// Player preferences never change vehicle speeds or world distances.
const reduced=()=>uiPrefs.reduced??uiMedia('(prefers-reduced-motion: reduce)')
const sensitivity=()=>Number(uiPrefs.gain||100)/100
const vertical=()=>uiPrefs.invert?-1:1
const hudOptions=[
 ['labels','Button labels'],
 ['infoBox','Location and clock'],
 ['reticle','Center dot'],
 ['travelNotices','Travel notices'],
 ['idleHide','Hide after 2 seconds of inactivity']
]
const hudOn=key=>key==='idleHide'?!!uiPrefs[key]:uiPrefs[key]!==false
let lastHudInput=performance.now(),hudIdle=false
function wakeHud(){
 lastHudInput=performance.now()
 if(hudIdle){hudIdle=false;$('hud').setAttribute('data-idle','false')}
}
for(const event of ['pointerdown','pointermove','pointerup','pointercancel','keydown','keyup','wheel','focusin'])
 document.addEventListener(event,wakeHud,true)
function updateHudIdle(){
 if(!uiPrefs.idleHide||hudIdle)return
 if(rideTarget&&rideTarget.stage!=='riding'||simulation.paused||simulation.rate!==1||panel||mode==='intro'||keys.size||drag||touchPoints.size||walkPad.pointer!=null||walkPad.x||walkPad.y){wakeHud();return}
 if(performance.now()-lastHudInput>=2000){
  hudIdle=true;$('hud').setAttribute('data-idle','true')
 }
}
function applyHudPrefs(){
 wakeHud()
 const hud=$('hud')
 $('miniToggle').setAttribute('aria-pressed',String(!!uiPrefs.miniEnabled))
 hud.setAttribute('data-labels',String(hudOn('labels')))
 hud.setAttribute('data-info',String(hudOn('infoBox')))
 const alpha=clamp(Number(uiPrefs.hudOpacity)||100,10,100)
 hud.style.setProperty?.('--hud-alpha',String(alpha/100))
}
function applyComfort(){
 applyHudPrefs()
 const hud=$('hud')
 hud.setAttribute('data-reticle',String(uiPrefs.reticle!==false))
 hud.setAttribute('data-size',uiPrefs.size||'regular')
 hud.setAttribute('data-buttons',String(!!uiPrefs.buttons))
 document.body?.setAttribute('data-reduced',String(reduced()))
 $('walkPad').setAttribute('aria-label',uiPrefs.buttons?'Move':'Move. Push to the edge to run.')
 paintLook()
}
const fullDoc=document as any
const fullRoot=fullDoc.documentElement
const isFull=()=>!!(fullDoc.fullscreenElement||fullDoc.webkitFullscreenElement)
function syncFullscreen(message=''){
 const btn=$('fullSwitch'),hud=$('fullBtn')
 const available=!!((fullRoot?.requestFullscreen&&fullDoc.fullscreenEnabled!==false&&fullDoc.exitFullscreen)||
  (fullRoot?.webkitRequestFullscreen&&fullDoc.webkitFullscreenEnabled!==false&&fullDoc.webkitExitFullscreen))
 hud.disabled=hud.hidden=!available
 hud.title=!available?'Fullscreen unavailable':isFull()?'Exit fullscreen':'Enter fullscreen'
 hud.setAttribute('aria-pressed',String(isFull()))
 if(!btn){if(message)notify(message);return}
 btn.disabled=!available
 btn.setAttribute('aria-checked',String(isFull()))
 $('fullStatus').textContent=available?message:'Unavailable in this browser.'
}
async function toggleFullscreen(){
 try{
  if(isFull())await (fullDoc.exitFullscreen||fullDoc.webkitExitFullscreen).call(fullDoc)
  else await (fullRoot.requestFullscreen||fullRoot.webkitRequestFullscreen).call(fullRoot)
  syncFullscreen()
 }catch{syncFullscreen('Fullscreen was blocked by your browser.')}
}
for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,()=>{resetTouch();syncFullscreen()})
for(const name of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(name,()=>syncFullscreen('Fullscreen was blocked by your browser.'))

function layoutSticks(){
 $('sheet').setAttribute('data-move',moveSide())
 if(panel)measurePlayfield()
 $('walkPad').setAttribute('data-side',moveSide())
 $('gyroBtn').setAttribute('data-side',lookSide())
 for(const side of ['left','right'])$('move-'+side)?.setAttribute('aria-pressed',String(moveSide()===side))
}
function uiSetProfile(p:UIProfile,remember=false){
 resetTouch()
 uiProfile=p
 if(document.body)document.body.dataset.input=p
 layoutSticks()
 if(p!=='touch'){disableMotion();autoTried=false}
 else if(mode!=='intro')autoMotion()
 if(remember){uiPrefs.profile=p;uiSave()}
 keys.clear();drag=null
 if(p==='touch'&&(capturing||fallbackLook))releaseLook(false)
 applyComfort()
}
function uiLaunch(action:()=>void){
 if(mode!=='intro'){action();return}
 if(!gameReady&&!mapOnly){
   const loading=$('gameLoading')
   if(!loading.open){pendingGameLaunch=action;loading.showModal()}
   return
 }
 const pref=uiPrefs.profile
 const inferred=pref==='touch'||pref==='desktop'?pref:uiDetect()
 if(inferred==='uncertain'){
   uiPending=action;show('input-choice');return
 }
 uiSetProfile(inferred);action()
}
function uiFinishChoice(p:UIProfile){
 const action=uiPending;uiPending=null;uiSetProfile(p,true)
 if(action)action();else resume()
}
const uiIcon=(name:string)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+({
 compass:'<circle cx="12" cy="12" r="10"/><path d="m17 7-3 7-7 3 3-7z"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
 station:'<path d="M2 9 12 3l10 6H2zm2 10h16M2 22h20M6 9v10m6-10v10m6-10v10"/>',
 bus:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 7h16M4 13h16M8 16h.5m7 0h.5M7 19v2m10-2v2"/>',
 shop:'<path d="M3 11 5 4h14l2 7a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 14v7h14v-7M9 21v-5h6v5"/>',
 ticket:'<path d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zM15 7v2m0 2v2m0 2v2"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
 graphics:'<path d="M2 5h20v13H2zM8 22h8m-4-4v4M5 15l5-6 4 4 2-2 3 4"/>',
 hud:'<path d="M2 5h20v14H2zM5 9h5m-5 3h2m8 4h4"/><circle cx="18" cy="9" r="1"/>',
 motion:'<path d="M2 8h6M1 12h4m-2 4h4"/><circle cx="15" cy="12" r="7"/><path d="M11 12h8"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 home:'<path d="m3 11 9-8 9 8v10h-6v-7H9v7H3z"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
 map:'<path d="m3 5 6-2 6 3 6-3v16l-6 3-6-3-6 2zM9 3v16M15 6v16"/>',
 play:'<path d="m9 5 11 7-11 7z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
 book:'<path d="M12 6C8 3 3 4 3 4v15c4-1 6-1 9 2 3-3 6-3 9-2V4s-5-1-9 2zM12 6v15"/>',
 controls:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="currentColor"/><circle cx="15" cy="17" r="2.5" fill="currentColor"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
 pin:'<path d="M12 22s7-7 7-13a7 7 0 0 0-14 0c0 6 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/>',
 tram:'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M9 18l-3 4m9-4 3 4M9 15h.01M15 15h.01M12 3V1"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 2m0 3h.01"/>',
 }[name]||'')+'</svg>'
const uiItem=(id,title,desc,icon='pin')=>'<button class="navItem" id="'+id+'"><span class="navSymbol">'+uiIcon(icon)+'</span><span><strong>'+title+'</strong><small>'+desc+'</small></span><span class="chevron" aria-hidden="true">›</span></button>'
const uiSub=(sub:string)=>'<p class="uiSub">'+sub+'</p>'
const screenNames={
 graphics:'Graphics',camera:'Camera',controls:'Controls','hud-settings':'Heads-up display',
 'game-menu':'Game menu',transit:'Transit',journeys:'Suggested journeys',nearby:'Nearby departures',passenger:'Current journey',timetable:'Timetable',interurbans:'Transit',neighborhoods:'Explore on foot',platforms:'Change platforms',railroads:'Transit',coaches:'Transit',streetcars:'Transit',buses:'Transit',experience:'Start exploring',settings:'Settings',
 'input-choice':'Choose controls','confirm-home':'Return to title?',help:'How to play',
 location:'Place',places:'Downtown places',lines:'Local departures',departures:'Stations & terminals',time:'Day & time',about:'About Dallas 1947',
 titche:'Titche-Goettinger',main:'Main at Ervay',landmarks:'Commerce at Akard',
 history:'The corner drugstore',menu:'At the fountain',goods:'Bowls in the window',talk:'Ruth'
}
function uiBind(id,fn){const e=$(id);if(e)e.onclick=fn}
function uiPage(which){
 const out=$('contents'),playing=mode!=='intro'
 if(which==='graphics'){graphicsPage()}
 else if(which==='location'){placePage()}
 else if(which==='neighborhoods'){
  walkingPage()
 }else if(['game-menu','experience','journeys'].includes(which)){
  navigationPage(which)
 }else if(which==='platforms'){
  platformBoard()
 }else if(which==='transit'||Object.hasOwn(transitKinds,which)){
  transitPage(which==='transit'?'':which)
 }else if(which==='nearby'){
  nearbyPage()
 }else if(which==='passenger'){
  passengerPage()
 }else if(which==='timetable'){
  timetablePage()
 }else if(which==='settings'){
   settingsPage()
 }else if(which==='controls'){
   controlsPage()
 }else if(which==='hud-settings'){
   hudPage()
 }else if(which==='input-choice'){
   out.innerHTML='<div class="navList">'+uiItem('chooseDesktop','Keyboard & mouse','Walk with WASD and look with the mouse','controls')+uiItem('chooseTouch','Touch controls','Move by touch and look by motion or touch','controls')+'</div>'
   uiBind('chooseDesktop',()=>uiFinishChoice('desktop'));uiBind('chooseTouch',()=>uiFinishChoice('touch'))
 }else if(which==='confirm-home'){
   const saved=readPosition()
   out.innerHTML=uiSub(saved&&saved.day===activeDay&&saved.sec===sec?'You can continue this exploration from the title screen.':'Your current position could not be saved on this device.')+'<button class="primary" id="confirmHome">Return to title</button><button class="uiQuiet" id="cancelHome">Cancel</button>'
   uiBind('confirmHome',()=>{saveSession();if(crowdActive)crowdStop();disableMotion();autoTried=false;viewing=false;riding=null;mode='intro';restartTitle();updateTitleAction();sec=originTime+3;refresh();resume();$('hud').hidden=true;$('intro').hidden=false;releaseLook();$('enter').focus()});uiBind('cancelHome',uiBack)
 }
}
const uiNewPages=['nearby','location','passenger','timetable','controls','hud-settings','neighborhoods','platforms','railroads','coaches','buses','streetcars','graphics','game-menu','experience','transit','interurbans','journeys','settings','input-choice','confirm-home']
const uiMapTabs=[['navPlaces','places'],['navTransit','lines'],['navTerminals','departures']]
const uiMapPages=uiMapTabs.map(([,page])=>page)
// Observe the natural inner size so tabs, inline actions and disclosure rows
// share one transition. Never derive the new height from an animated parent.
let dialogHeight=0,dialogMotion:Animation|null=null
function resetDialogMotion(){
 dialogMotion?.cancel();dialogMotion=null;dialogHeight=0
}
// Offset the projection into the uncovered rectangle, without changing the
// player's heading, lens preferences, follow distance or backing buffer.
let playOffset=[0,0],playShift=[0,0,0,0],lastProjection=0
function playFieldOffset(rect,width,height){
 if(rect.width>=width*.8)return [0,clamp(1-rect.top/height,0,.7)]
 return [rect.left+(rect.width||0)/2<width/2?rect.right/width:rect.left/width-1,0]
}
function measurePlayfield(){
 const rect=livePanel()&&$('dialog').getBoundingClientRect?.()
 if(splitMap){
  const b=mapDialog.getBoundingClientRect?.()
  playOffset=b?playFieldOffset(b,innerWidth,innerHeight):[0,0]
 }else if(windowMap&&mapPlace){
  const m=mapPlace
  let left=0,right=innerWidth
  for(const b of [rect,{left:m.x,right:m.x+m.w}])if(b){
   if(b.left+b.right<innerWidth)left=Math.max(left,b.right)
   else right=Math.min(right,b.left)
  }
  playOffset=[right>left?(left+right)/innerWidth-1:0,0]
 }else playOffset=rect?playFieldOffset(rect,innerWidth,innerHeight):[0,0]
}
function framePlayfield(benchmark){
 const now=performance.now(),instant=benchmark||mode==='intro'||reduced()
 const amount=instant?1:1-Math.exp(-Math.max(0,now-lastProjection)/65)
 lastProjection=now
 for(let i=0;i<2;i++){
  const target=!benchmark&&(livePanel()||windowMap||splitMap)?playOffset[i]:0
  playShift[i]=Math.abs(playShift[i]-target)<.001?target:mix(playShift[i],target,amount)
 }
}
addEventListener('resize',measurePlayfield)
function measureDialog(){
 const box=$('dialog')
 if($('sheet').hidden||!box.getBoundingClientRect)return
 measurePlayfield()
 const top=$('panelBar').offsetHeight
 if(top)box.style.setProperty?.('--ride-top',top+'px')
 const from=dialogMotion?box.getBoundingClientRect().height:dialogHeight
 dialogMotion?.cancel();dialogMotion=null
 const to=box.getBoundingClientRect().height
 dialogHeight=to
 if(!from||Math.abs(from-to)<1||reduced()||!box.animate)return
 const motion=box.animate([{height:from+'px'},{height:to+'px'}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'})
 dialogMotion=motion
 motion.onfinish=()=>{if(dialogMotion===motion)dialogMotion=null}
}
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(measureDialog)
 new ResizeObserver(()=>{if(panelPlace)layoutPanel();measurePlayfield()}).observe(document.getElementById('dialog'))
 observer.observe(document.getElementById('dialogBody'))
}
// Keep input ownership explicit. Only these nonmodal panels share the playfield.
const playPanels=new Set(['game-menu','settings','camera','controls','graphics','hud-settings','passenger'])
// The Seventh car shares its journey page with the on-foot line picker.
const shuttleJourneyOpen=which=>which==='lines'&&aboard()
function livePanel(which=panel){
 return (playPanels.has(which)||pairedPanel(which)||shuttleJourneyOpen(which))&&mode!=='intro'&&!mapOnly&&!viewing&&!trial&&!blink
}
function sceneInput(){
 return !blink&&(!panel||livePanel()||panel==='game-map'&&(splitMap||mapWalk.size>0))
}
function uiBeforePanel(which:string){
 uiRemember(which)
 if(compactPair()&&!pairedPanel(which))closeGameMap()
 if(!pairedPanel(which)&&which!=='game-map'&&which!=='passenger'&&!shuttleJourneyOpen(which)&&!uiReturning)travelTabs.clear()
 resetTouch()
 if(!panel){saveSession();resetDialogMotion();uiFocus=document.activeElement}
 disposeMap()
 if(which!=='input-choice')uiPending=null
}
function uiAfterPanel(which){
 const live=livePanel(which)
 $('intro').inert=true;$('hud').inert=!live;cvs.inert=!live
 $('sheet').setAttribute('data-live',String(live))
 $('hud').setAttribute('data-live',String(live))
 $('dialog').setAttribute('aria-modal',String(!live&&!windowMap))
 $('sheet').setAttribute('data-view',which)
 $('sheet').setAttribute('data-travel','false')
 const name=shuttleJourneyOpen(which)?'Current journey':which==='neighborhoods'&&mode!=='intro'?'Places':screenNames[which]||'Visitor information'
 $('panelTitle').textContent=name
 $('close').textContent=mode==='intro'?'Title screen':'Close'
 $('simBar').hidden=mode==='intro'||mapOnly
 ridePaint='';paintRide()
 paintSimulation()
 $('dialog').setAttribute('aria-label',name)
 $('back').textContent='‹  Back'
 $('back').hidden=!uiTrail.length;$('uiTabs').hidden=!uiMapPages.includes(which)
 for(const [id,p] of uiMapTabs)$(id).setAttribute('aria-pressed',String(which===p))
 paintPair();layoutPanel();if(windowMap)layoutMap()
 bindCompanionTools();syncCompanion()
 raiseWindow(false)
 $('dialog').scrollTop=0;$('close').focus({preventScroll:true});measureDialog()
}
function openGameMenu(){show('game-menu')}
function uiClearPanel(){
 travelTabs.clear()
 uiTrail.length=0
 windowDrag=null
 resetTouch()
 $('hud').setAttribute('data-live','false')
 disposeMap();resetDialogMotion();panel='';uiPending=null;$('sheet').hidden=true;compactHeader();$('intro').inert=false;$('hud').inert=false;cvs.inert=false
}
function uiRestoreFocus(){
 if(mode==='intro'){if(uiFocus&&uiFocus.isConnected!==false)uiFocus.focus();else $('enter').focus()}
 else if(uiFocus&&uiFocus.isConnected!==false&&uiFocus!==document.body&&!uiFocus.closest?.('[hidden]'))uiFocus.focus()
 else cvs.focus()
 uiFocus=null
}
function uiTrap(e:KeyboardEvent){
 if(!panel||e.key!=='Tab'||!panelExpanded&&(windowMap||livePanel()))return false
 const nodes=[...($('dialog').querySelectorAll?.('button:not([disabled]),a[href],summary,input:not([disabled]),select:not([disabled]),[tabindex="0"]')||[])].filter((x:any)=>x.getClientRects?.().length&&!x.closest('[hidden]')) as HTMLElement[]
 if(!nodes.length)return false
 const a=document.activeElement,first=nodes[0],last=nodes.at(-1)
 if(e.shiftKey&&(a===first||!nodes.includes(a as HTMLElement))){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&(a===last||!nodes.includes(a as HTMLElement))){e.preventDefault();first.focus()}
 return true
}
function uiHud(){
 updateHudIdle()
 const kind=viewing?'view':mode==='foot'?'walk':mode==='bench'?'bench':'ride'
 $('hud').setAttribute('data-context',kind)
}
