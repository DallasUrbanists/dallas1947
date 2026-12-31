// Shared work area. Keep geometry for this session, without storing screen coordinates.
let windowMap=false,windowDrag=null,panelPlace=null,mapPlace=null
// On compact screens keep the full map's navigation parent. Only the exposed
// scene and the movement control join the map while it is split.
let splitMap=false
function splitLayout(){
 if(windowRoom()||mode==='intro'||mapOnly||viewing||trial||blink)return ''
 const area=workArea(),w=area.w+24,h=area.h+24
 if(w>=540&&w>h&&h>=300)return moveSide()==='left'?'right':'left'
 return w>=310&&h>=550?'bottom':''
}
function paintSplit(layout){
 splitMap=!!layout
 document.body?.setAttribute('data-split',layout)
 atlasDialog.setAttribute('data-split',layout)
 $('sheet').inert=splitMap
 $('hud').inert=cvs.inert=!splitMap&&!!atlasParent&&!livePanel(atlasParent)
 measurePlayfield()
}
function switchSplit(on){
 const layout=on?splitLayout():''
 if(!atlasDialog.open||gamePage!=='game-map'||windowMap||!!layout===splitMap)return
 clearMapWalk();keys.clear();resetTouch();walking=false
 atlasDialog.close()
 paintSplit(layout)
 if(splitMap){atlasDialog.show();cvs.focus({preventScroll:true})}
 else{atlasDialog.showModal();atlasFrame.focus()}
 windowNotice()
}
let edgeMode=''
const edgeKey=()=>innerWidth>innerHeight?'edgeWide':'edgeTall'
function clearanceControls(){
 return '<h3 class="groupHead">Screen edges</h3>'+
  settingChoice('cutout','Camera cutout',[['auto','Automatic'],['top','Top'],['left','Left'],['right','Right'],['both','Both sides']],uiPrefs[edgeKey()]?.side||'auto')+
  '<div class="cameraSetting" id="insetRow" hidden><label for="insetAmount">Clearance <output id="insetValue"></output></label><input type="range" min="12" max="64" step="2" id="insetAmount"></div>'+
  '<p>Saved separately for portrait and landscape.</p>'
}
function edgePreference(){
 const saved=uiPrefs[edgeKey()]
 const side=['top','left','right','both'].includes(saved?.side)?saved.side:'auto'
 return {side,amount:clamp(Number(saved?.amount)||36,12,64)}
}
function applyClearance(){
 edgeMode=edgeKey()
 const {side,amount}=edgePreference()
 for(const edge of ['top','left','right']){
  const active=side===edge||side==='both'&&edge!=='top'
  document.documentElement.style?.setProperty?.('--extra-'+edge,(active?amount:0)+'px')
 }
 if(panel==='hud-settings'&&$('cutout')){
  $('cutout').value=side
  $('insetRow').hidden=side==='auto'
  $('insetAmount').value=String(amount)
  $('insetAmount').setAttribute('aria-valuetext',amount+' pixels')
  $('insetValue').textContent=amount+' px'
 }
}
function bindClearance(){
 applyClearance()
 $('cutout').onchange=$('insetAmount').oninput=()=>{
  uiPrefs[edgeKey()]={side:$('cutout').value,amount:Number($('insetAmount').value)}
  uiSave();applyClearance();layoutWindows()
 }
}
function workArea(){
 const r=$('safeBounds').getBoundingClientRect?.()
 const x=(r?.left||0)+12,y=(r?.top||0)+12
 return {x,y,w:(r?.width||innerWidth)-24,h:(r?.height||innerHeight)-24}
}
function windowRoom(){
 return innerWidth>=860&&innerHeight>=540&&workArea().w>=800&&workArea().h>=490
}
function fitWindow(rect,bounds){
 const w=clamp(rect.w,1,bounds.w),h=clamp(rect.h,1,bounds.h)
 return {x:clamp(rect.x,bounds.x,bounds.x+bounds.w-w),y:clamp(rect.y,bounds.y,bounds.y+bounds.h-h),w,h}
}
function windowRect(isMap){
 const box=isMap?$('atlasDialog'):$('dialog')
 const b=box.getBoundingClientRect?.()
 return b&&{x:b.left,y:b.top,w:b.width,h:b.height}
}
function positionWindow(isMap,requested){
 const box=isMap?$('atlasDialog'):$('dialog'),area=workArea()
 const r=fitWindow(requested,area)
 box.style.setProperty?.('--window-x',r.x+'px')
 box.style.setProperty?.('--window-y',r.y+'px')
 if(isMap){
  box.style.setProperty?.('--window-w',r.w+'px')
  box.style.setProperty?.('--window-h',r.h+'px')
  mapPlace=r
 }else{
  panelPlace=r
  box.setAttribute('data-placed','true')
 }
 measurePlayfield()
}
function layoutPanel(){
 const box=$('dialog'),dock=$('panelDock')
 const enabled=mode!=='intro'&&!trial&&!mapOnly&&windowRoom()&&!$('sheet').hidden
 dock.hidden=!enabled
 box.setAttribute('data-movable',String(enabled))
 if(!enabled||!panelPlace){box.setAttribute('data-placed','false');return}
 const r=windowRect(false)
 if(r)positionWindow(false,{...r,x:panelPlace.x,y:panelPlace.y})
}
// A single game-owned directory and ticket can sit beside either the street
// or the live map. Only the route and platform cross the frame boundary.
const servicePanel=which=>['transit','nearby','timetable'].includes(which)||Object.hasOwn(transitKinds,which)
function serviceLayout(){
 if(mode==='intro'||mapOnly||viewing||trial||blink)return ''
 if(windowRoom())return 'window'
 const {w,h}=workArea(),width=w+24,height=h+24
 if(width>=640&&width>height&&height>=300)return 'side'
 return width>=310&&height>=550?'stack':''
}
function compactService(){
 return windowMap&&!windowRoom()&&servicePanel(panel)
}
function paintPair(){
 const layout=windowMap&&servicePanel(panel)?serviceLayout():''
 document.body?.setAttribute('data-pair',layout)
 $('mapBar').hidden=$('mapCorner').hidden=!windowMap||!!layout&&layout!=='window'
}
function serviceNotice(action=''){
 if(!gamePage)return
 if(!windowMap){atlasFrame.contentWindow?.postMessage?.({type:'service-view',page:''},'*');return}
 const choice=panel==='timetable'?transitChoice:null
 const page=choice?'timetable':panel==='nearby'?'nearby':servicePanel(panel)?'routes':''
 atlasFrame.contentWindow?.postMessage?.({type:'service-view',page,key:choice?.p.key,stop:choice?.stop,action},'*')
}
function toggleServiceMap(id){
 if(windowMap){closeAtlas();return}
 const c=panel==='timetable'?transitChoice:null
 const request=c?{key:c.p.key,stop:c.stop,day:c.day,trip:c.trip}:panel==='nearby'?{view:'nearby'}:
  {view:'routes',filter:transitBrowse.group,query:transitBrowse.query}
 openAtlas(id,'game-map',request)
 if(serviceLayout()){mapWindowMode(true);paintRide()}
}
function serviceTools(){
 if(!servicePanel(panel)||mode==='intro')return
 const id=panel==='nearby'?'nearMap':panel==='timetable'?'serviceMap':'routeMap'
 const button=$(id)
 if(button){
  button.textContent=windowMap?'Hide map':'Show map'
  button.setAttribute('aria-pressed',String(windowMap))
  button.onclick=()=>toggleServiceMap(id)
 }
 if(panel==='timetable'&&$('fitService')){
  $('fitService').hidden=$('centerService').hidden=!windowMap
  $('fitService').onclick=()=>serviceNotice('fit')
  $('centerService').onclick=()=>serviceNotice('stop')
 }
}
function browseFromMap({page,key,stop}){
 if(!serviceLayout()||!['routes','nearby','timetable'].includes(page))return
 const p=page==='timetable'&&gamePlans().find(q=>q.key===key)
 if(page==='timetable'&&(!p||!Number.isInteger(stop)||!p.points[stop]))return
 if(splitMap)switchSplit(false)
 if(!windowMap)mapWindowMode(true,true)
 const next=page==='routes'?'transit':page
 // Switching between the two lists replaces a sibling. Returning from
 // a ticket restores the original search, scroll position and focus.
 if(panel==='timetable'&&uiTrail.at(-1)?.page===next){uiBack();return}
 if(panel===next&&!p){layoutMap();serviceNotice();$('close').focus();raiseWindow(false);return}
 if(p){
  const same=panel==='timetable'&&transitChoice.p.key===key
  selectTransit(p,stop,same?transitChoice.day:activeDay,same?transitChoice.trip:null)
 }
 if(servicePanel(panel)&&panel!==next&&next!=='timetable'){
  if(panel==='timetable'&&servicePanel(uiTrail.at(-1)?.page))uiTrail.pop()
  uiReturning=true
  try{if(next==='transit')transitBrowse={group:'',query:'',scroll:0};show(next)}
  finally{uiReturning=false}
 }else show(next)
}
function layoutMap(){
 if(compactService())return
 const area=workArea()
 const w=clamp(area.w*.41,406,640),h=Math.max(450,Math.min(area.h-68,650))
 const other=panel&&windowRect(false)
 const left=other?other.x+other.w/2>innerWidth/2:uiProfile==='touch'&&moveSide()==='right'
 const x=left?area.x:area.x+area.w-w
 const rect=mapPlace||{x,y:area.y+68,w,h}
 if(other&&rect.x<other.x+other.w&&rect.x+rect.w>other.x){
  const room=left?other.x-area.x:area.x+area.w-other.x-other.w
  if(room>=400){
   const width=Math.min(rect.w,Math.max(400,room-14))
   positionWindow(true,{...rect,x:left?area.x:area.x+area.w-width,w:width})
   return
  }
 }
 positionWindow(true,rect)
}
function windowNotice(){
 if(!gamePage||!atlasDialog.open)return
 atlasFrame.contentWindow?.postMessage?.({type:'map-window',companion:!!serviceLayout(),floating:windowMap,split:splitMap,compact:!!splitLayout(),available:windowRoom()&&!mapOnly,parentPanel:!!atlasParent},'*')
}
function raiseWindow(map){
 $('atlasDialog').setAttribute('data-front',String(map))
}
function mapWindowMode(floating,fromMap=false){
 if(!gamePage||!atlasDialog.open||floating===windowMap||floating&&mapOnly)return
 if(floating&&!windowRoom()&&!(serviceLayout()&&(fromMap||servicePanel(atlasParent))))return
 windowDrag=null
 clearMapWalk();keys.clear();resetTouch();walking=false
 // Reuse the same iframe. Switching between the top layer and a modeless
 // dialog must not reload the map, reset its pan or clear an open timetable.
 atlasDialog.close()
 windowMap=floating
 atlasDialog.setAttribute('data-window',String(floating))
 $('mapBar').hidden=$('mapCorner').hidden=!floating
 if(floating){
  panel=atlasParent
  atlasDialog.show()
  if(!fromMap)layoutMap()
  raiseWindow(true)
  if(panel){$('dialog').setAttribute('aria-modal','false');$('close').focus({preventScroll:true});raiseWindow(true)}
  else cvs.focus()
 }else{
  atlasParent=panel;atlasFromMenu=!!panel
  panel='atlas'
  releaseLook(true)
  atlasDialog.showModal()
  atlasFrame.focus()
 }
 paintPair();serviceTools();windowNotice();serviceNotice();measurePlayfield()
}
function layoutWindows(){
 if(edgeMode!==edgeKey())applyClearance()
 if(splitMap){
  const layout=splitLayout()
  if(layout)paintSplit(layout)
  else switchSplit(false)
 }
 if(windowMap&&!windowRoom()&&!(servicePanel(panel)&&serviceLayout()))mapWindowMode(false)
 paintPair()
 layoutPanel()
 if(windowMap)layoutMap()
 measurePlayfield();windowNotice()
}
function moveAcross(isMap){
 const rect=windowRect(isMap),a=workArea()
 if(!rect)return
 const left=rect.x+rect.w/2<a.x+a.w/2
 positionWindow(isMap,{...rect,x:left?a.x+a.w-rect.w:a.x})
 raiseWindow(isMap)
}
function changeWindow(isMap,rect,dx,dy,resize=false){
 if(resize){
  positionWindow(true,{...rect,w:Math.max(400,rect.w+dx),h:Math.max(450,rect.h+dy)})
 }else positionWindow(isMap,{...rect,x:rect.x+dx,y:rect.y+dy})
}
function bindWindowHandle(id,isMap,resize=false){
 const handle=$(id)
 handle.onpointerdown=e=>{
  if(windowDrag||e.button!==0||!windowRoom()||(!isMap&&$('panelDock').hidden)||(!resize&&e.target.closest?.('button,input,select')))return
  const rect=windowRect(isMap)
  if(!rect)return
  e.preventDefault()
  raiseWindow(isMap)
  handle.setPointerCapture(e.pointerId)
  windowDrag={id:e.pointerId,rect,x:e.clientX,y:e.clientY}
 }
 handle.onpointermove=e=>{
  if(windowDrag?.id!==e.pointerId)return
  changeWindow(isMap,windowDrag.rect,e.clientX-windowDrag.x,e.clientY-windowDrag.y,resize)
 }
 handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=e=>{
  if(windowDrag?.id===e.pointerId)windowDrag=null
 }
}
function windowKey(e,k){
 if(e.ctrlKey||e.altKey||e.metaKey)return false
 const focus=document.activeElement
 if(k==='m'&&livePanel()&&servicePanel(panel)&&!focus?.matches?.('input,select,textarea,[contenteditable]')){
  e.preventDefault()
  if(!e.repeat)toggleServiceMap('close')
  return true
 }
 if(k==='m'&&livePanel()&&windowRoom()&&!focus?.matches?.('input,select,textarea,[contenteditable]')){
  e.preventDefault()
  if(!e.repeat){if(windowMap)closeAtlas();else{openAtlas('close','game-map');mapWindowMode(true)}}
  return true
 }
 if(windowMap&&k==='escape'&&(!panel||atlasDialog.contains?.(focus))){
  e.preventDefault();closeAtlas();return true
 }
 if(!focus||!['mapCorner','mapDock','panelDock','mapSize'].includes(focus.id)||!k.startsWith('arrow'))return false
 const isMap=focus.id!=='panelDock'
 const amount=e.shiftKey?48:12
 const dx=k==='arrowleft'?-amount:k==='arrowright'?amount:0
 const dy=k==='arrowup'?-amount:k==='arrowdown'?amount:0
 e.preventDefault()
 changeWindow(isMap,windowRect(isMap),dx,dy,focus.id==='mapCorner'||focus.id==='mapSize')
 return true
}
function initWindows(){
 applyClearance()
 bindWindowHandle('panelBar',false)
 bindWindowHandle('mapBar',true)
 bindWindowHandle('mapCorner',true,true)
 $('panelDock').onclick=()=>moveAcross(false)
 $('mapDock').onclick=()=>moveAcross(true)
 $('mapExpand').onclick=()=>mapWindowMode(false)
 $('mapSize').onclick=()=>{
  const rect=windowRect(true),a=workArea(),large=rect.w<a.w*.6
  const w=large?a.w*.72:Math.max(400,a.w*.4),h=large?a.h*.9:Math.max(450,a.h*.65)
  positionWindow(true,{...rect,w,h,x:rect.x+rect.w/2>a.x+a.w/2?a.x+a.w-w:rect.x})
 }
 $('mapCorner').onclick=e=>{if(!e.detail)$('mapSize').onclick()}
 for(const name of ['focusin','pointerdown']){
  $('dialog').addEventListener?.(name,()=>raiseWindow(false),true)
  atlasDialog.addEventListener?.(name,()=>raiseWindow(true),true)
 }
 addEventListener('resize',()=>{windowDrag=null;layoutWindows()})
 addEventListener('blur',()=>{windowDrag=null})
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,layoutWindows)
}
