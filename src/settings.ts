// Settings use the live input, camera and renderer adapters. No draft state.
function settingSwitch(id,label,on,description='',icon='',status=''){
 const text=status?'<small id="'+status+'" role="status"></small>':description?'<small id="'+id+'Hint">'+description+'</small>':''
 const ref=status||(description?id+'Hint':'')
 return '<button class="navItem soundSwitch settingSwitch" id="'+id+'" role="switch" aria-label="'+label+'" aria-checked="'+!!on+'"'+(ref?' aria-describedby="'+ref+'"':'')+'>'+
  (icon?'<span class="navSymbol">'+uiIcon(icon)+'</span>':'')+'<span><strong>'+label+'</strong>'+text+'</span><span class="switchTrack" aria-hidden="true"></span></button>'
}
function settingChoice(id,label,options,current){
 return '<div class="settingLine"><label for="'+id+'">'+label+'</label><select id="'+id+'">'+options.map(([key,text])=>
  '<option value="'+key+'"'+(key===current?' selected':'')+'>'+text+'</option>').join('')+'</select></div>'
}
function settingGroup(name,items,selected){
 return '<div class="profileOptions" role="group" aria-label="'+name+'">'+items.map(([id,text])=>
  '<button class="chip" id="'+id+'" aria-pressed="'+(id===selected)+'">'+text+'</button>').join('')+'</div>'
}
function settingFlag(key,read,after=()=>{}){
 uiBind(key,()=>{
  uiPrefs[key]=!read()
  $(key).setAttribute('aria-checked',String(read()))
  uiSave();applyComfort();after()
 })
}
function resetSection(keys,render,id){
 for(const k of keys)delete uiPrefs[k]
 uiSave();render();$(id).focus()
}
function settingsPage(){
 const input=uiProfile==='touch'?'Touch':'Keyboard &amp; mouse'
 const quality=gradeTitle(gradeName())
 const rows=[
  ['openControls','Controls','controls','controls',uiPrefs.profile?input:'Auto · '+input],
  ['openCamera','Camera','camera','camera',cameraSettings.mode==='third'?'Third person':'First person'],
  ['openGraphics','Graphics','graphics','graphics',Object.hasOwn(grades,uiPrefs.quality)?quality:'Auto · '+quality],
  ['openHud','Heads-up display','hud','hud-settings','']
 ]
 $('contents').innerHTML='<div class="navList travelList settingsIndex">'+rows.map(([id,label,icon,,value])=>uiNav(id,label,icon,value)).join('')+
  '<h3 class="groupHead">Quick settings</h3>'+
  settingSwitch('speaker','City sound',!muted,'','sound')+
  settingSwitch('fullSwitch','Fullscreen',isFull(),'','full','fullStatus')+
  settingSwitch('reduced','Reduce motion',reduced(),'Limits camera movement and transitions.','motion')+'</div>'
 for(const [id,,,page] of rows)uiBind(id,()=>show(page))
 uiBind('speaker',toggleAudio)
 uiBind('fullSwitch',toggleFullscreen);syncFullscreen()
 settingFlag('reduced',reduced)
}
const paceKeys=(['walk','run'] as const)
function paceRow(key){
 const id=key+'Pace'
 return '<div class="cameraSetting"><label for="'+id+'">'+(key==='walk'?'Walk':'Run')+' speed <output id="'+id+'Value"></output></label>'+
  '<input type="range" id="'+id+'" step="0.1"></div>'
}
function bindPaces(){
 function paint(){
  for(const key of paceKeys){
   const id=key+'Pace',input=$(id),value=(pace(key)/10).toFixed(1)
   input.min=String((key==='run'?Math.max(stride.run.min,pace('walk')+1):stride.walk.min)/10)
   input.max=String((key==='walk'?Math.min(stride.walk.max,pace('run')-1):stride.run.max)/10)
   input.value=value
   input.setAttribute('aria-valuetext',value+' mph')
   $(id+'Value').textContent=value+' mph'
  }
 }
 for(const key of paceKeys){
  const id=key+'Pace',input=$(id)
  input.oninput=()=>{
   uiPrefs[id]=Math.round(clamp(Number(input.value),Number(input.min),Number(input.max))*10)
   paint();uiSave()
  }
 }
 paint()
}
function controlsPage(){
 const touch=uiProfile==='touch'
 const percents=values=>values.map(v=>[v,v+'%'])
 const method=uiPrefs.profile||'auto'
 $('contents').innerHTML='<div class="preferences"><h3 class="groupHead">Input method</h3>'+
  settingGroup('Input method',[['profile-auto','Auto'],['profile-desktop','Keyboard &amp; mouse'],['profile-touch','Touch']],'profile-'+method)+
  (method==='auto'?'<p class="profileNote" role="status">Using '+(touch?'touch controls':'keyboard and mouse')+'.</p>':'')+
  '<h3 class="groupHead">Movement</h3>'+paceKeys.map(paceRow).join('')+
  (touch?settingSwitch('run','Always run on foot',uiPrefs.run):'')+
  settingSwitch('walkResume','Unpause when walking',uiPrefs.walkResume===true)+
  settingSwitch('walkRealTime','End fast-forward on foot',uiPrefs.walkRealTime!==false)+
  '<h3 class="groupHead">Looking around</h3>'+
  settingChoice('gain','Look sensitivity',percents([50,75,100,125,150,200]),uiPrefs.gain||100)+
  settingSwitch('invert','Invert vertical look',uiPrefs.invert)+
  (touch?settingSwitch('motionSwitch','Gyroscope look',false,'','','motionStatus')+
   '<h3 class="groupHead">Touch controls</h3>'+
   '<div class="settingLine"><span>Movement side</span>'+settingGroup('Movement side',[['move-left','Left'],['move-right','Right']],'move-'+moveSide())+'</div>'+
   settingChoice('size','Control size',[['compact','Small'],['regular','Standard'],['large','Large']],uiPrefs.size||'regular')+
   settingSwitch('buttons','Directional buttons',uiPrefs.buttons,'Use arrows instead of the joystick.')+
   '<div id="stickZone"'+(uiPrefs.buttons?' hidden':'')+'>'+settingChoice('dead','Joystick dead zone',percents([6,12,20,30]),uiPrefs.dead||12)+'</div>':'')+
  '<div class="navList travelList">'+uiNav('controlsHelp','How to play','help')+'</div>'+
  '<button id="resetPrefs" class="under">Reset controls</button></div>'
 bindPaces()
 for(const p of ['auto','desktop','touch'])uiBind('profile-'+p,()=>{
  if(p==='auto'){
   delete uiPrefs.profile;uiSave()
   const detected=uiDetect()
   uiSetProfile(detected==='uncertain'?uiProfile:detected)
  }else uiSetProfile(p as UIProfile,true)
  controlsPage();$('profile-'+p).focus({preventScroll:true})
 })
 for(const key of touch?['gain','dead','size']:['gain']){
  const el=$(key)
  el.onchange=()=>{uiPrefs[key]=key==='size'?el.value:Number(el.value);uiSave();applyComfort()}
 }
 settingFlag('invert',()=>!!uiPrefs.invert)
 if(touch){
  layoutSticks()
  for(const side of ['left','right'])uiBind('move-'+side,()=>{
   resetTouch();uiPrefs.moveSide=side;uiSave();layoutSticks();paintLook()
  })
  settingFlag('buttons',()=>!!uiPrefs.buttons,()=>{resetTouch();$('stickZone').hidden=!!uiPrefs.buttons})
  settingFlag('run',()=>!!uiPrefs.run)
  uiBind('motionSwitch',()=>toggleMotion());paintMotion()
 }
 settingFlag('walkResume',()=>uiPrefs.walkResume===true)
 settingFlag('walkRealTime',()=>uiPrefs.walkRealTime!==false)
 uiBind('controlsHelp',()=>show('help'))
 uiBind('resetPrefs',()=>resetSection(['profile','moveSide','gain','invert','size','dead','run','buttons','motion','walkResume','walkRealTime','walkPace','runPace'],()=>{
  disableMotion();autoTried=false
  const detected=uiDetect()
  uiSetProfile(detected==='uncertain'?uiProfile:detected)
  controlsPage()
 },'resetPrefs'))
}
function hudPage(){
 $('contents').innerHTML='<div class="preferences"><h3 class="groupHead">Visibility</h3>'+
  hudOptions.map(([id,label])=>settingSwitch(id,label,hudOn(id))).join('')+
  '<div class="cameraSetting"><label for="hudOpacity">HUD opacity <output id="hudPercent" for="hudOpacity"></output></label>'+
  '<input type="range" min="10" max="100" step="1" id="hudOpacity"></div>'+
  miniSettings()+clearanceControls()+
  '<button id="resetHud" class="under">Reset display</button></div>'
 for(const [key] of hudOptions)settingFlag(key,()=>hudOn(key))
 const opacity=$('hudOpacity')
 const paint=()=>{
  $('hudPercent').textContent=opacity.value+'%'
  opacity.setAttribute('aria-valuetext',opacity.value+'%')
 }
 opacity.value=String(clamp(Number(uiPrefs.hudOpacity)||100,10,100));paint()
 opacity.oninput=()=>{
  uiPrefs.hudOpacity=clamp(Number(opacity.value),10,100)
  opacity.value=String(uiPrefs.hudOpacity);paint();uiSave();applyHudPrefs()
 }
 bindMiniSettings()
 bindClearance()
 uiBind('resetHud',()=>resetSection([...hudOptions.map(([k])=>k),...miniKeys,'hudOpacity','edgeWide','edgeTall'],()=>{miniReset();applyClearance();applyComfort();hudPage()},'resetHud'))
}

function helpContent(){
 const touch=uiProfile==='touch'
 const section=(heading,actions)=>'<h3 class="groupHead">'+heading+'</h3>'+actions.map(([label,action])=>
  '<div class="keyRow"><span>'+label+'</span><b>'+action+'</b></div>').join('')
 const key=s=>'<kbd>'+s+'</kbd>'
 const desktop=rows=>rows.map(([name,k])=>[name,k.split(' / ').map(key).join(' / ')])
 const move=touch?[
  ['Move',(moveSide()==='left'?'Left ':'Right ')+(uiPrefs.buttons?'arrows':'stick')],
  ['Run',uiPrefs.run?'Automatic':uiPrefs.buttons?'Turn on Always run on foot':'Push to the edge'],
  ['Look','Drag or use Gyro'],['Zoom','Pinch'],['Interact','Tap the prompt']
 ]:desktop([['Move / run','W A S D / Shift'],['Look','Drag / Arrow keys'],['Zoom','Scroll'],['Interact / exit vehicle','E / X'],['Mouse look in first person','L / Esc']])
 const travel=touch?[['Map and transit','Map'],['Change view','Camera'],['Pause / play','Ⅱ / ▶'],['Simulation speed','Clock · − / +'],['Day & time','Clock or Menu'],['Leave a vehicle','Step off at a stop']]:
  desktop([['Map / mini-map','M / I'],['Nearby or current journey','N'],['Downtown places','B'],['Pause / play','Z'],['Slower / faster','[ / ]'],['Day & time','T'],['Camera / switch view','K / Q'],['Vehicle camera','J']])
 return '<div class="preferences">'+section('Getting around',move)+section('Travel and views',travel)+
  '<p>Board at an open door. Choose a reminder in Journey or on your trip’s timetable. Places suggests a stop when your ride comes within ¼ mile.</p>'+
  '<p>Switch between Nearby, Routes and Places without losing your selections. Choose the active section again to see its list.</p>'+
  '<p>Follow me keeps you in view. Pan to browse freely.'+(touch?' Choose Split on a phone to walk beside the map.':' Use WASD to walk on the map and the arrow keys to pan.')+'</p>'+
  (windowRoom()?'<p>Drag a panel by its title. Choose Window on the map to keep it beside the game.'+(touch?'':' Press M in Settings to open the map alongside it.')+'</p>':'')+
  (touch?'':section('More shortcuts',desktop([['Game menu','Esc'],['Menu with mouse locked','Tab'],['How to play','H'],['Sound / frame statistics','V / P'],['Pegasus / clock','G / C'],['Window displays','← / →']])))+
  '<button id="info" class="uiQuiet">Reconstruction notes</button></div>'
}
