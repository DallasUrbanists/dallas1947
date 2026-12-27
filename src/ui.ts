// Player interface: a single navigation shell and input-profile preference. The existing
// simulation and input adapters remain the sole owners of movement and actions.
type UIProfile='desktop'|'touch'
const uiPrefsKey='dallas1947.interface.v1'
function uiReadPrefs(){try{return JSON.parse(localStorage.getItem(uiPrefsKey)||'{}')||{}}catch{return {}}}
let uiPrefs=uiReadPrefs(),uiProfile:UIProfile='desktop',uiPending:(()=>void)|null=null
let uiFocus:any=null,uiLesson=0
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
function applyComfort(){
 const hud=$('hud')
 hud.setAttribute('data-reticle',String(uiPrefs.reticle!==false))
 hud.setAttribute('data-size',uiPrefs.size||'regular')
 hud.setAttribute('data-buttons',String(!!uiPrefs.buttons))
 document.body?.setAttribute('data-reduced',String(reduced()))
 $('walkPad').setAttribute('aria-label',uiPrefs.buttons?'Move':'Move. Push to the edge to run.')
 paintLook()
 uiPaintLesson()
}
function comfortPanel(){
 const touch=uiProfile==='touch'
 const choice=(id,label,options,current)=>'<label class="adjust">'+label+'<select id="'+id+'">'+options.map(([key,name])=>'<option value="'+key+'"'+(current===key?' selected':'')+'>'+name+'</option>').join('')+'</select></label>'
 const flag=(id,label,on)=>'<button class="navItem soundSwitch" id="'+id+'" role="switch" aria-checked="'+on+'"><span class="navSymbol">'+uiIcon('controls')+'</span><strong>'+label+'</strong><span class="switchTrack" aria-hidden="true"></span></button>'
 return '<details class="comfort" id="comfort"><summary>Camera & accessibility</summary>'+
 choice('gain','Look sensitivity',[[50,'50%'],[75,'75%'],[100,'100%'],[125,'125%'],[150,'150%'],[200,'200%']],uiPrefs.gain||100)+
 flag('reticle','Show center dot',uiPrefs.reticle!==false)+flag('invert','Invert vertical look',!!uiPrefs.invert)+flag('reduced','Reduce motion',reduced())+
 '<p class="uiSub">Skip walking bob, boarding transitions and animated menu and map changes.</p>'+
 (touch?choice('size','Control size',[['compact','Small'],['regular','Standard'],['large','Large']],uiPrefs.size||'regular')+
 choice('dead','Joystick dead zone',[[6,'6%'],[12,'12%'],[20,'20%'],[30,'30%']],uiPrefs.dead||12)+
 flag('run','Always run on foot',!!uiPrefs.run)+flag('buttons','Directional buttons',!!uiPrefs.buttons)+
 '<p class="uiSub">Tap an arrow for one step or turn. Hold to keep going. Turn off Gyroscope look to use the Look arrows.</p>':'')+
 '<button class="chip" id="resetPrefs">Reset control preferences</button></details>'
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
  uiPrefs={tutorial:uiPrefs.tutorial,landmark:uiPrefs.landmark,quality:uiPrefs.quality,shadows:uiPrefs.shadows,materials:uiPrefs.materials,sky:uiPrefs.sky,wet:uiPrefs.wet};uiSave()
  disableMotion();autoTried=false
  const detected=uiDetect()
  uiSetProfile(detected==='uncertain'?uiProfile:detected)
  uiPage('settings');$('profile-auto').focus()
 })
}
const fullDoc=document as any
const fullRoot=fullDoc.documentElement
const isFull=()=>!!(fullDoc.fullscreenElement||fullDoc.webkitFullscreenElement)
function syncFullscreen(message=''){
 const btn=$('fullSwitch')
 if(!btn)return
 const available=!!((fullRoot?.requestFullscreen&&fullDoc.fullscreenEnabled!==false&&fullDoc.exitFullscreen)||
  (fullRoot?.webkitRequestFullscreen&&fullDoc.webkitFullscreenEnabled!==false&&fullDoc.webkitExitFullscreen))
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
 $('aimPad').setAttribute('data-side',lookSide())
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
 if(p==='desktop'&&mode==='intro')wantsLook=true
 $('exit').textContent=p==='desktop'?'X · Exit':'Exit'
 applyComfort()
}
function uiLaunch(action:()=>void){
 if(mode!=='intro'){action();return}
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
 'game-menu':'Game menu',experience:'Choose an experience',settings:'Settings & controls',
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
   uiItem('menuMap','City map','Places, field guide and transit','map')+
   uiItem('menuTime','Day & time','Explore the historical weekend','clock')+
   uiItem('menuSettings','Settings & controls','Graphics, input, sound and help','controls')+
   uiItem('roadmapBtn','Development roadmap','Research, districts and build progress','map')+
   uiItem('menuProject','About the project','Evidence and reconstruction notes','info')+
   '<button class="navItem soundSwitch" id="fullSwitch" role="switch" aria-label="Fullscreen" aria-describedby="fullStatus"><span class="navSymbol">'+uiIcon('full')+'</span><span><strong>Fullscreen</strong><small id="fullStatus" role="status"></small></span><span class="switchTrack" aria-hidden="true"></span></button>'+
   uiItem('menuHome','Return to title screen',playing?'End this exploration':'Choose how to start','home')+'</div>'
   uiBind('fullSwitch',toggleFullscreen);syncFullscreen()
   if(mapOnly){$('menuTime').hidden=true;$('menuSettings').hidden=true}
   const openGamePage=page=>playing||mapOnly?show(page):uiLaunch(()=>{start();show(page)})
   uiBind('menuMap',()=>openGamePage('places'));uiBind('menuTime',()=>show('time'))
   uiBind('menuSettings',()=>show('settings'));uiBind('roadmapBtn',openRoadmap);uiBind('menuProject',()=>show('about'));uiBind('menuHome',()=>playing?show('confirm-home'):resume())
 }else if(which==='experience'){
   out.innerHTML=uiSub('Start anywhere in the reconstructed city.')+'<h3 class="groupHead">Explore places</h3><div class="experienceGrid">'+
   uiItem('placeRecord','Commerce & Record','A street corner and streetcar turn')+uiItem('stpaul','St. Paul','Titche-Goettinger and Main Street')+uiItem('ervay','Ervay','Neiman Marcus and the Mercantile')+uiItem('akard','Akard','The Adolphus and Magnolia')+uiItem('visit','Skillern’s','Step inside the corner drugstore')+uiItem('shopWindows','Neiman Marcus','Browse imagined spring window displays')+'</div><h3 class="groupHead">Ride and discover transit</h3><div class="experienceGrid">'+
   uiItem('quick','Ride Line 16 · Seventh','Main &amp; St. Paul to Record &amp; Young via Commerce','tram')+uiItem('tour','City lines','Local streetcars, trolley coaches and buses','tram')+uiItem('terminalStart','Union Terminal','Explore the passenger rail demonstration','tram')+uiItem('terminalBoard','Terminal boards','Regional rail, buses and interurban services','clock')+'</div><h3 class="groupHead">Choose the time</h3>'+uiItem('dates','Day & time','February 28, March 1, March 2 or Typical day','clock')
   const go=(id,fn)=>uiBind(id,()=>uiLaunch(()=>{start();fn?.()}))
   go('placeRecord',null);go('stpaul',()=>visitSite(0));go('ervay',ervayStart);go('akard',akardStart);go('visit',shopStart);go('shopWindows',()=>visitNeiman(true));uiBind('quick',()=>uiLaunch(rideSeventh));go('tour',()=>show('lines'));go('terminalStart',meetTrain);go('terminalBoard',()=>show('departures'));uiBind('dates',()=>show('time'))
 }else if(which==='settings'){
   out.innerHTML='<h3 class="groupHead">Input method</h3><p class="uiSub">Choose how you move and look. You can change this at any time.</p><div class="profileOptions">'+
   [['auto','Automatic'],['desktop','Keyboard & mouse'],['touch','Touch controls']].map(([id,label])=>'<button id="profile-'+id+'" class="chip" aria-pressed="'+((uiPrefs.profile||'auto')===id)+'">'+label+'</button>').join('')+'</div><p class="profileNote" id="profileNote"></p>'+
   (uiProfile==='touch'?'<div class="stickSetting"><strong id="stickLabel">Move joystick</strong><div role="group" aria-labelledby="stickLabel" class="profileOptions"><button class="chip" id="move-left">Left</button><button class="chip" id="move-right">Right</button></div></div>':'')+
   '<div class="navList">'+uiItem('openGraphics','Graphics','Quality, effects and the Adolphus benchmark','controls')+'</div>'+
   '<h3 class="groupHead" id="landmarkLabel">Landmark detail</h3><div class="profileOptions" role="group" aria-labelledby="landmarkLabel">'+
   '<button class="chip" id="landmarkAuto">Follow graphics</button>'+
   landmarkNames.map((label,i)=>'<button class="chip" id="landmark'+i+'" aria-pressed="'+(landmarkBudget()===i)+'">'+label+'</button>').join('')+
   '</div><p class="uiSub" id="detailNote" role="status"></p>'+
   '<h3 class="groupHead">Game controls</h3><div class="navList">'+
   (uiProfile==='touch'?'<button class="navItem soundSwitch" id="motionSwitch" role="switch" aria-label="Gyroscope look" aria-describedby="motionStatus"><span class="navSymbol">'+uiIcon('controls')+'</span><span><strong>Gyroscope look</strong><small id="motionStatus" role="status"></small></span><span class="switchTrack" aria-hidden="true"></span></button>':'')+
   '<button class="navItem soundSwitch" id="speaker" role="switch" aria-label="City sound" aria-checked="'+!muted+'"><span class="navSymbol">'+uiIcon('sound')+'</span><strong>City sound</strong><span class="switchTrack" aria-hidden="true"></span></button>'+
   comfortPanel()+
   uiItem('controlsHelp','How to play','Movement, interaction and shortcuts','help')+
   '<button id="tutorialAgain" class="uiQuiet">'+uiIcon('play')+' Show tutorial again</button></div>'
   for(const p of ['auto','desktop','touch'])uiBind('profile-'+p,()=>{if(p==='auto'){delete uiPrefs.profile;uiSave();const detected=uiDetect();if(detected!=='uncertain')uiSetProfile(detected)}else uiSetProfile(p as UIProfile,true);uiPage('settings');$('profile-'+p).focus()})
   $('profileNote').textContent=uiProfile==='touch'?'Move and Look use opposite sides. Adjust speed and layout below.':'Keyboard profile: WASD to move, mouse or arrow keys to look.'
   if(uiProfile==='touch'){
    layoutSticks()
    for(const side of ['left','right'])uiBind('move-'+side,()=>{
     if(side===moveSide())return
     resetTouch()
     uiPrefs.moveSide=side;uiSave()
     layoutSticks();paintLook();uiPaintLesson()
    })
    uiBind('motionSwitch',()=>toggleMotion());paintMotion()
   }
   const showBudget=()=>{
    const follows=!landmarkNames.includes(uiPrefs.landmark)
    $('landmarkAuto').setAttribute('aria-pressed',String(follows))
    landmarkNames.forEach((_,i)=>$('landmark'+i).setAttribute('aria-pressed',String(!follows&&i===landmarkBudget())))
    $('detailNote').textContent='Adolphus & Magnolia · '+landmarkNames[landmarkBudget()]+' · '+['Simple façades for phones.','Balanced detail for laptops.','Fine ironwork and longer views.'][landmarkBudget()]
   }
   uiBind('landmarkAuto',()=>{delete uiPrefs.landmark;uiSave();showBudget()})
   landmarkNames.forEach((label,i)=>uiBind('landmark'+i,()=>{uiPrefs.landmark=label;uiSave();showBudget()}))
   showBudget()
   bindComfort()
   uiBind('openGraphics',()=>show('graphics'))
   uiBind('speaker',toggleAudio)
   uiBind('controlsHelp',()=>show('help'))
   uiBind('tutorialAgain',()=>{uiPrefs.tutorial=false;uiLesson=0;uiSave();resume();uiPaintLesson()})
 }else if(which==='input-choice'){
   out.innerHTML=uiSub('Choose your controls. You can change them anytime in Settings.')+'<div class="navList">'+uiItem('chooseDesktop','Keyboard & mouse','Walk with WASD and look with the mouse','controls')+uiItem('chooseTouch','Touch controls','Move by touch and look by motion or touch','controls')+'</div>'
   uiBind('chooseDesktop',()=>uiFinishChoice('desktop'));uiBind('chooseTouch',()=>uiFinishChoice('touch'))
 }else if(which==='confirm-home'){
   out.innerHTML=uiSub('This ends the current exploration. Your control preferences will be kept.')+'<button class="primary" id="confirmHome">Return to title</button><button class="uiQuiet" id="cancelHome">Keep exploring</button>'
   uiBind('confirmHome',()=>{rememberGameTime();disableMotion();autoTried=false;viewing=false;mode='intro';sec=originTime+3;refresh();resume();$('hud').hidden=true;$('intro').hidden=false;releaseLook();$('enter').focus()});uiBind('cancelHome',openGameMenu)
 }
}
const uiNewPages=['graphics','game-menu','experience','settings','input-choice','confirm-home']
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
 if(!panel){rememberGameTime();resetDialogMotion();uiFocus=document.activeElement}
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
 $('back').textContent=which==='graphics'?'Settings':'Game menu'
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
function uiPaintLesson(){
 const el=$('training');if(!el)return
 el.hidden=!!uiPrefs.tutorial||mode==='intro'||uiLesson>=4
 if(el.hidden)return
 const messages=uiProfile==='touch'?[uiPrefs.buttons?'Tap or hold the '+moveSide()+' arrows to move.':'Move with the '+moveSide()+' stick. Push to the edge to run.',motionState==='active'?'Turn your phone to look around.':'Use the '+lookSide()+(uiPrefs.buttons?' arrows to look.':' stick to look.'),'Tap an action when you approach a person, shop or vehicle.','Open Map to discover places and transit.']:['Use W A S D to walk. Hold Shift to run.','Move the mouse or use arrow keys to look.','Press E when an interaction appears.','Press M or open Map to discover the city.']
 if($('lessonText').textContent!==messages[uiLesson])$('lessonText').textContent=messages[uiLesson]
 $('lessonStep').textContent=(uiLesson+1)+' / 4'
}
function uiLearn(event:string){if(uiPrefs.tutorial)return;const expected=['move','look','interact','map'][uiLesson];if(event===expected){uiLesson++;if(uiLesson===4){uiPrefs.tutorial=true;uiSave()}uiPaintLesson()}}
function uiDismissLesson(){uiPrefs.tutorial=true;uiSave();uiPaintLesson()}
function uiHud(){
 const kind=viewing?'view':mode==='foot'?'walk':mode==='bench'?'bench':'ride'
 $('hud').setAttribute('data-context',kind)
 // Surface the existing safe alighting action exactly once.
 if(!$('exit').hidden&&!$('prompt').hidden&&$('hint').textContent.startsWith('Step off'))$('exit').hidden=true
}
