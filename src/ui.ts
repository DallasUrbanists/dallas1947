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

// Preferences change input rates only. World distances and speed limits stay fixed.
const reduced=()=>uiPrefs.reduced??uiMedia('(prefers-reduced-motion: reduce)')
const sensitivity=()=>Number(uiPrefs.gain||100)/100
const vertical=()=>uiPrefs.invert?-1:1
const hudOptions=[
 ['labels','Show HUD button labels'],
 ['infoBox','Show top-left info box'],
 ['idleHide','Hide HUD after 2 seconds idle']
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
 if(panel||mode==='intro'||keys.size||drag||touchPoints.size||walkPad.pointer!=null||walkPad.x||walkPad.y){wakeHud();return}
 if(performance.now()-lastHudInput>=2000){
  hudIdle=true;$('hud').setAttribute('data-idle','true')
 }
}
function applyHudPrefs(){
 wakeHud()
 const hud=$('hud')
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
function comfortPanel(){
 const touch=uiProfile==='touch'
 const choice=(id,label,options,current)=>'<label class="adjust">'+label+'<select id="'+id+'">'+options.map(([key,name])=>'<option value="'+key+'"'+(current===key?' selected':'')+'>'+name+'</option>').join('')+'</select></label>'
 const flag=(id,label,on)=>'<button class="navItem soundSwitch" id="'+id+'" role="switch" aria-checked="'+on+'"><span class="navSymbol">'+uiIcon('controls')+'</span><strong>'+label+'</strong><span class="switchTrack" aria-hidden="true"></span></button>'
 return '<div role="group" class="comfort" aria-label="Camera and accessibility">'+
 choice('gain','Look sensitivity',[[50,'50%'],[75,'75%'],[100,'100%'],[125,'125%'],[150,'150%'],[200,'200%']],uiPrefs.gain||100)+
 flag('reticle','Show center dot',uiPrefs.reticle!==false)+flag('invert','Invert vertical look',!!uiPrefs.invert)+flag('reduced','Reduce motion',reduced())+
 '<p class="uiSub">Skip walking bob, boarding transitions and animated menu and map changes.</p>'+
 (touch?choice('size','Control size',[['compact','Small'],['regular','Standard'],['large','Large']],uiPrefs.size||'regular')+
 choice('dead','Joystick dead zone',[[6,'6%'],[12,'12%'],[20,'20%'],[30,'30%']],uiPrefs.dead||12)+
 flag('run','Always run on foot',!!uiPrefs.run)+flag('buttons','Directional buttons',!!uiPrefs.buttons)+
 '<p class="uiSub">Tap an arrow to step or hold to walk. Drag the scene to look.</p>':'')+
 '<button class="chip" id="resetPrefs">Reset control preferences</button></div>'
}
function bindComfort(){
 for(const key of ['gain','dead','size']){
  const el=$(key)
  if(el)el.onchange=()=>{uiPrefs[key]=key==='size'?el.value:Number(el.value);uiSave();applyComfort()}
 }
 for(const key of ['reticle','invert','reduced','run','buttons'])uiBind(key,()=>{
  uiPrefs[key]=!(key==='reduced'?reduced():key==='reticle'?uiPrefs.reticle!==false:uiPrefs[key])
  $(key).setAttribute('aria-checked',String(uiPrefs[key]))
  uiSave();applyComfort()
 })
 uiBind('resetPrefs',()=>{
  uiPrefs={landmark:uiPrefs.landmark,quality:uiPrefs.quality,shadows:uiPrefs.shadows,materials:uiPrefs.materials,sky:uiPrefs.sky,wet:uiPrefs.wet,drawDistance:uiPrefs.drawDistance};uiSave()
  disableMotion();autoTried=false
  const detected=uiDetect()
  uiSetProfile(detected==='uncertain'?uiProfile:detected)
  cameraPage();$('resetPrefs').focus()
 })
}
const fullDoc=document as any
const fullRoot=fullDoc.documentElement
const isFull=()=>!!(fullDoc.fullscreenElement||fullDoc.webkitFullscreenElement)
function syncFullscreen(message=''){
 const btn=$('fullSwitch'),hud=$('fullBtn')
 const available=!!((fullRoot?.requestFullscreen&&fullDoc.fullscreenEnabled!==false&&fullDoc.exitFullscreen)||
  (fullRoot?.webkitRequestFullscreen&&fullDoc.webkitFullscreenEnabled!==false&&fullDoc.webkitExitFullscreen))
 hud.disabled=!available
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
 $('walkPad').setAttribute('data-side',moveSide())
 $('gyroBtn').setAttribute('data-side',lookSide())
 for(const side of ['left','right'])$('move-'+side)?.setAttribute('aria-pressed',String(moveSide()===side))
}
function uiSetProfile(p:UIProfile,remember=false){
 resetTouch()
 uiProfile=p
 layoutSticks()
 if(p!=='touch'){disableMotion();autoTried=false}
 else if(mode!=='intro')autoMotion()
 if(remember){uiPrefs.profile=p;uiSave()}
 if(document.body)document.body.dataset.input=p
 keys.clear();drag=null
 if(p==='touch'&&(capturing||fallbackLook))releaseLook(false)
 $('exit').textContent=p==='desktop'?'X · Exit':'Exit'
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
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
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
 graphics:'Graphics',camera:'Player camera',
 'game-menu':'Game menu',neighborhoods:'Explore Dallas',platforms:'Change platforms',railroads:'Passenger railroads',coaches:'Regional & intercity coaches',streetcars:'Streetcars',buses:'Buses & trolley coaches',experience:'Choose an experience',settings:'Settings & controls',
 'input-choice':'Choose controls','confirm-home':'Return to title?',help:'How to play',
 places:'City map',lines:'City map',departures:'City map',time:'Day & time',about:'About the project',
 titche:'Titche-Goettinger',main:'Main at Ervay',landmarks:'Commerce at Akard',
 history:'The corner drugstore',menu:'At the fountain',goods:'Bowls in the window',talk:'Ruth'
}
function uiBind(id,fn){const e=$(id);if(e)e.onclick=fn}
function uiPage(which){
 const out=$('contents'),playing=mode!=='intro'
 if(which==='graphics'){graphicsPage()}
 else if(which==='game-menu'){
   out.innerHTML='<div class="navList">'+
   uiItem('menuMap','City map','Atlas, routes and timetables','map')+
   (mapOnly?'':uiItem('outsideMenu','Dallas neighborhoods','Parks, streets and places across the city','map'))+
   uiItem('menuGuide','Downtown guide','Visit places and meet a vehicle','map')+
   uiItem('menuTime','Day & time','Explore the historical weekend','clock')+
   uiItem('menuSettings','Settings & controls','Camera, graphics, fullscreen and input','controls')+
   uiItem('atlasBtn','Atlas','Buildings, routes and photo catalog','map')+
   uiItem('menuProject','About the project','Evidence and reconstruction notes','info')+
   uiItem('menuHome','Return to title screen',playing?'End this exploration':'Choose how to start','home')+'</div>'
   if(mapOnly){$('menuTime').hidden=true;$('menuSettings').hidden=true}
   const openGamePage=page=>playing||mapOnly?show(page):uiLaunch(()=>{exploreDallas();show(page)})
   uiBind('outsideMenu',()=>show('neighborhoods'))
   uiBind('menuMap',()=>openAtlas('menuMap'));uiBind('menuGuide',()=>openGamePage('places'));uiBind('menuTime',()=>show('time'))
   uiBind('menuSettings',()=>show('settings'));uiBind('atlasBtn',()=>openAtlas('directory'));uiBind('menuProject',()=>show('about'));uiBind('menuHome',()=>playing?show('confirm-home'):resume())
 }else if(which==='neighborhoods'){
  neighborhoodPage()
 }else if(which==='platforms'){
  platformBoard()
 }else if(which==='railroads'){
  coachPicker(riding?.mainline?operatingLine(riding.route):railRoutes[0],0)
 }else if(which==='coaches'){
  coachPicker(riding?.coach?operatingLine(riding.route):undefined,riding?.coach?riding.trip:null)
 }else if(which==='streetcars'||which==='buses'){
  const group=which==='buses'?roadLines:streetcars
  const r=playing&&group.includes(localRoutes[chosenLine])?localRoutes[chosenLine]:group[0]
  streetcarPicker(r.index,playing&&r.index===chosenLine?chosenStop:r.first)
 }else if(which==='experience'){
   out.innerHTML=uiSub('Start anywhere in the reconstructed city.')+'<h3 class="groupHead">Explore places</h3><div class="experienceGrid">'+
   uiItem('outsideCity','Dallas neighborhoods','Walk beside the lake, through Fair Park or along neighborhood streets','map')+uiItem('placeRecord','Commerce & Record','A street corner and streetcar turn')+uiItem('stpaul','St. Paul','Titche-Goettinger and Main Street')+uiItem('ervay','Ervay','Neiman Marcus and the Mercantile')+uiItem('akard','Akard','The Adolphus and Magnolia')+uiItem('visit','Skillern’s','Step inside the corner drugstore')+uiItem('shopWindows','Neiman Marcus','Browse imagined spring window displays')+'</div><h3 class="groupHead">Ride and discover transit</h3><div class="experienceGrid">'+
   uiItem('allStreetcars','All streetcars','Choose a line, direction, stop and departure','tram')+uiItem('allBuses','Buses &amp; trolley coaches','Choose a route, direction, stop and departure','tram')+uiItem('allCoaches','Regional &amp; intercity coaches','Choose a carrier, direction and Dallas call','clock')+uiItem('allRailroads','Passenger railroads','Choose a train and platform at Union Terminal','clock')+uiItem('quick','Ride Line 16 · Seventh','Main &amp; St. Paul to Record &amp; Young via Commerce','tram')+uiItem('rideBelmont','1 · Belmont','Myrtle at Lawrence to Matilda at Mockingbird','tram')+uiItem('rideMyrtle','6 · Myrtle','Matilda at Mockingbird to Myrtle at Lawrence','tram')+uiItem('rideDenison','Texas Electric · Denison','Board at Interurban Terminal','tram')+uiItem('rideWaco','Texas Electric · Waco','Board at Interurban Terminal','tram')+uiItem('wacoExit','South to Lancaster','Ride toward Waco to the city limit','tram')+uiItem('wacoEntry','From Waco','Ride into Dallas to Interurban Terminal','tram')+uiItem('rideNorth','Leaving Dallas','Ride north to the city limit · last 48 seconds','tram')+uiItem('rideSouth','Return to Dallas','Ride south from the city limit to Interurban Terminal','tram')+uiItem('tour','City lines','Local streetcars, trolley coaches and buses','tram')+uiItem('terminalStart','Union Terminal','Explore the passenger rail demonstration','tram')+uiItem('terminalBoard','Terminal boards','Regional rail, buses and interurban services','clock')+'</div><h3 class="groupHead">Choose the time</h3>'+uiItem('dates','Day & time','February 28, March 1, March 2 or Typical day','clock')
   const go=(id,fn)=>uiBind(id,()=>uiLaunch(()=>{start();fn?.()}))
   uiBind('outsideCity',()=>show('neighborhoods'))
   uiBind('allRailroads',()=>show('railroads'));uiBind('allCoaches',()=>show('coaches'));uiBind('allStreetcars',()=>show('streetcars'));uiBind('allBuses',()=>show('buses'))
   go('rideWaco',()=>meetElectric('platform',null,wacoRoutes))
   go('wacoExit',()=>meetElectric('outbound',null,wacoRoutes))
   go('wacoEntry',()=>meetElectric('inbound',null,wacoRoutes))
   go('rideDenison',()=>meetElectric());go('rideNorth',()=>meetElectric('north'));go('rideSouth',()=>meetElectric('inbound'))
   for(const r of pairRoutes)go('ride'+r.destination,()=>localStreet(r.index,0,true))
   go('placeRecord',null);go('stpaul',()=>visitSite(0));go('ervay',ervayStart);go('akard',akardStart);go('visit',shopStart);go('shopWindows',()=>visitNeiman(true));uiBind('quick',()=>uiLaunch(rideSeventh));go('tour',()=>show('lines'));go('terminalStart',meetTrain);go('terminalBoard',()=>show('departures'));uiBind('dates',()=>show('time'))
 }else if(which==='settings'){
   out.innerHTML='<h3 class="groupHead">Input method</h3><p class="uiSub">Choose how you move and look. You can change this at any time.</p><div class="profileOptions">'+
   [['auto','Automatic'],['desktop','Keyboard & mouse'],['touch','Touch controls']].map(([id,label])=>'<button id="profile-'+id+'" class="chip" aria-pressed="'+((uiPrefs.profile||'auto')===id)+'">'+label+'</button>').join('')+'</div><p class="profileNote" id="profileNote"></p>'+
   (uiProfile==='touch'?'<div class="stickSetting"><strong id="stickLabel">Move joystick</strong><div role="group" aria-labelledby="stickLabel" class="profileOptions"><button class="chip" id="move-left">Left</button><button class="chip" id="move-right">Right</button></div></div>':'')+
   '<div class="navList">'+
   uiItem('openCamera','Player camera','Perspective, zoom and accessibility','camera')+
   uiItem('openGraphics','Graphics','Quality, draw distance and HUD','controls')+
   '<button class="navItem soundSwitch" id="fullSwitch" role="switch" aria-label="Fullscreen" aria-describedby="fullStatus"><span class="navSymbol">'+uiIcon('full')+'</span><span><strong>Fullscreen</strong><small id="fullStatus" role="status"></small></span><span class="switchTrack" aria-hidden="true"></span></button>'+
   (uiProfile==='touch'?'<button class="navItem soundSwitch" id="motionSwitch" role="switch" aria-label="Gyroscope look" aria-describedby="motionStatus"><span class="navSymbol">'+uiIcon('controls')+'</span><span><strong>Gyroscope look</strong><small id="motionStatus" role="status"></small></span><span class="switchTrack" aria-hidden="true"></span></button>':'')+
   '<button class="navItem soundSwitch" id="speaker" role="switch" aria-label="City sound" aria-checked="'+!muted+'"><span class="navSymbol">'+uiIcon('sound')+'</span><strong>City sound</strong><span class="switchTrack" aria-hidden="true"></span></button>'+
   uiItem('controlsHelp','How to play','Movement, interaction and shortcuts','help')+
   '</div>'
   for(const p of ['auto','desktop','touch'])uiBind('profile-'+p,()=>{if(p==='auto'){delete uiPrefs.profile;uiSave();const detected=uiDetect();if(detected!=='uncertain')uiSetProfile(detected)}else uiSetProfile(p as UIProfile,true);uiPage('settings');$('profile-'+p).focus()})
   $('profileNote').textContent=uiProfile==='touch'?'Drag the scene to look. Tap Gyro to toggle motion.':'Keyboard profile: WASD to move, mouse or arrow keys to look.'
   if(uiProfile==='touch'){
    layoutSticks()
    for(const side of ['left','right'])uiBind('move-'+side,()=>{
     if(side===moveSide())return
     resetTouch()
     uiPrefs.moveSide=side;uiSave()
     layoutSticks();paintLook()
    })
    uiBind('motionSwitch',()=>toggleMotion());paintMotion()
   }
   uiBind('fullSwitch',toggleFullscreen);syncFullscreen()
   uiBind('openCamera',()=>show('camera'))
   uiBind('openGraphics',()=>show('graphics'))
   uiBind('speaker',toggleAudio)
   uiBind('controlsHelp',()=>show('help'))
 }else if(which==='input-choice'){
   out.innerHTML=uiSub('Choose your controls. You can change them anytime in Settings.')+'<div class="navList">'+uiItem('chooseDesktop','Keyboard & mouse','Walk with WASD and look with the mouse','controls')+uiItem('chooseTouch','Touch controls','Move by touch and look by motion or touch','controls')+'</div>'
   uiBind('chooseDesktop',()=>uiFinishChoice('desktop'));uiBind('chooseTouch',()=>uiFinishChoice('touch'))
 }else if(which==='confirm-home'){
   out.innerHTML=uiSub('This ends the current exploration. Your control preferences will be kept.')+'<button class="primary" id="confirmHome">Return to title</button><button class="uiQuiet" id="cancelHome">Keep exploring</button>'
   uiBind('confirmHome',()=>{saveSession();disableMotion();autoTried=false;viewing=false;mode='intro';restartTitle();sec=originTime+3;refresh();resume();$('hud').hidden=true;$('intro').hidden=false;releaseLook();$('enter').focus()});uiBind('cancelHome',openGameMenu)
 }
}
const uiNewPages=['neighborhoods','platforms','railroads','coaches','buses','streetcars','graphics','game-menu','experience','settings','input-choice','confirm-home']
const uiMapTabs=[['navPlaces','places'],['navTransit','lines'],['navTerminals','departures']]
const uiMapPages=uiMapTabs.map(([,page])=>page)
// Observe the natural inner size so tabs, inline actions and disclosure rows
// share one transition. Never derive the new height from an animated parent.
let dialogHeight=0,dialogMotion:Animation|null=null
function resetDialogMotion(){
 dialogMotion?.cancel();dialogMotion=null;dialogHeight=0
}
function measureDialog(){
 const box=$('dialog')
 if($('sheet').hidden||!box.getBoundingClientRect)return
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
 observer.observe(document.getElementById('dialogBody'))
}
function uiBeforePanel(which:string){
 resetTouch()
 if(!panel){saveSession();resetDialogMotion();uiFocus=document.activeElement}
 disposeMap()
 if(which!=='input-choice')uiPending=null
}
function uiAfterPanel(which){
 $('intro').inert=true;$('hud').inert=true;cvs.inert=true
 $('sheet').setAttribute('data-view',which)
 const name=screenNames[which]||'Visitor information'
 $('panelTitle').textContent=name
 $('close').textContent=mode==='intro'?'Title screen':'Resume game'
 $('dialog').setAttribute('aria-label',name)
 $('back').textContent=which==='graphics'||which==='camera'?'Settings':'Game menu'
 $('back').hidden=which==='game-menu';$('uiTabs').hidden=!uiMapPages.includes(which)
 for(const [id,p] of uiMapTabs)$(id).setAttribute('aria-pressed',String(which===p))
 $('dialog').scrollTop=0;$('close').focus({preventScroll:true});measureDialog()
}
function openGameMenu(){show('game-menu')}
function uiClearPanel(){
 resetTouch()
 disposeMap();resetDialogMotion();panel='';uiPending=null;$('sheet').hidden=true;$('intro').inert=false;$('hud').inert=false;cvs.inert=false
}
function uiRestoreFocus(){
 if(mode==='intro'){if(uiFocus&&uiFocus.isConnected!==false)uiFocus.focus();else $('enter').focus()}
 else if(uiFocus&&uiFocus.isConnected!==false&&uiFocus!==document.body&&!uiFocus.closest?.('[hidden]'))uiFocus.focus()
 else cvs.focus()
 uiFocus=null
}
function uiTrap(e:KeyboardEvent){
 if(!panel||e.key!=='Tab')return false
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
 // Surface the existing safe alighting action exactly once.
 if(!$('exit').hidden&&!$('prompt').hidden&&$('hint').textContent.startsWith('Step off'))$('exit').hidden=true
}
