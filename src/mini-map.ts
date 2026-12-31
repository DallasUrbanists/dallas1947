// The mini-map lives entirely in the game. Cache north-up geography in
// Atlas feet. Only the final crop, bearings and guidance move with the player.
let miniSelection=null,miniBase=null,miniLayout=null,miniLast='',miniFrame=0,miniMeasure=0
const miniChoices=[
 ['miniNorth','Orientation',[['north','North up'],['heading','Heading up']]],
 ['miniSize','Size',[['medium','Medium'],['small','Small'],['large','Large']]],
 ['miniZoom','Zoom',[['normal','Standard'],['close','Close'],['wide','Wide']]],
 ['miniCorner','Position',[['auto','Automatic'],['bl','Bottom left'],['br','Bottom right'],['tl','Top left'],['tr','Top right']]],
 ['miniTransit','Transit',[['near','Nearby stops'],['selected','Selected service'],['all','All services']]],
 ['miniOpacity','Opacity',[['100','100%'],['85','85%'],['70','70%'],['55','55%']]]
]
const miniKeys=['miniEnabled',...miniChoices.map(([key])=>key)]
function miniSettings(){
 return '<h3 class="groupHead">Mini-map</h3>'+settingSwitch('miniEnabled','Show mini-map',uiPrefs.miniEnabled)+
  '<div id="miniOptions"'+(uiPrefs.miniEnabled?'':' hidden')+'>'+
  miniChoices.map(([key,label,options])=>settingChoice(key,label,options,uiPrefs[key]||options[0][0])).join('')+
  (miniSelection==null?'':'<button id="miniClear" class="under">Clear selected service</button>')+'</div>'
}
function miniReset(){
 miniBase=miniLayout=null;miniLast='';miniFrame=miniMeasure=0
 $('miniMap').hidden=true
 $('miniMap').title='Expand mini-map';$('miniMap').setAttribute('aria-label','Expand mini-map')
}
function bindMiniSettings(){
 settingFlag('miniEnabled',()=>!!uiPrefs.miniEnabled,()=>{miniReset();$('miniOptions').hidden=!uiPrefs.miniEnabled})
 for(const [key] of miniChoices)$(key).onchange=()=>{uiPrefs[key]=$(key).value;uiSave();miniReset()}
 if(miniSelection!=null)uiBind('miniClear',()=>{miniSelection=null;$('miniClear').hidden=true;$('miniTransit').focus();miniReset()})
}
function toggleMini(){
 uiPrefs.miniEnabled=!uiPrefs.miniEnabled
 miniReset();uiSave();applyHudPrefs()
 if(!panel&&uiPrefs.miniEnabled)updateMiniMap()
}
function miniScale(){return uiPrefs.miniZoom==='close'?.32:uiPrefs.miniZoom==='wide'?.081:.165}
function miniKey(){return mode==='local'&&riding?riding.route:aboard()?-1:mode==='coach'?-2:miniSelection}
function expandMini(){
 if(panel||windowMap||blink||!uiPrefs.miniEnabled)return
 openGameMap('miniMap','game-map',{view:'mini',key:miniKey(),scale:miniScale()})
}

// Try the requested corner first. Slide clear of the actual controls before
// trying another corner or shrinking the map. Account for mirrored thumb pads.
function miniFit(area,obstacles,preferred,size,extra=0){
 // Keep a clear strip through the center for the character in portrait.
 size=Math.min(size,Math.max(88,Math.floor((area.w/2-24)/4)*4))
 const corners=[...new Set([preferred,'bl','br','tr','tl'])]
 for(let w=size;w>=88;w-=8)for(const corner of corners){
  const top=corner[0]==='t',x=area.x+(corner[1]==='l'?0:area.w-w)
  const height=w+extra
  if(w>area.w||height>area.h)continue
  let y=area.y+(top?0:area.h-height)
  const blockers=obstacles.filter(r=>r.width&&r.height&&x+w+10>r.left&&x<r.right+10)
  blockers.sort((a,b)=>top?a.top-b.top:b.bottom-a.bottom)
  for(const r of blockers)if(y+height+10>r.top&&y<r.bottom+10)y=top?r.bottom+10:r.top-height-10
  if(y>=area.y&&y+height<=area.y+area.h)return {x,y,w,height}
 }
 return null
}
function placeMini(guide){
 const area=workArea(),compact=area.w<530||area.h<480
 const size=uiPrefs.miniSize==='small'?144:uiPrefs.miniSize==='large'?256:192
 const w=compact?Math.min(size,Math.round(size*.73/8)*8):size
 const pref=uiPrefs.miniCorner
 const corner=pref&&pref!=='auto'?pref:uiProfile==='touch'&&moveSide()==='left'?'br':'bl'
 const obstacles=Array.from(document.querySelectorAll('#hud .top>.panel,#hud .tools,#hudActions,#hudTrip,#hud #gyroBtn,#walkPad,#stats,#notify,#leavingDallas,#hud .cross'),
  (node:Element)=>node.getBoundingClientRect())
 const rect=miniFit(area,obstacles,corner,w,guide?24:0)
 if(rect&&(!miniLayout||rect.x!==miniLayout.x||rect.y!==miniLayout.y||rect.w!==miniLayout.w||rect.height!==miniLayout.height)){
  const {x,y,w}=rect
  Object.assign($('miniMap').style,{left:x+'px',top:y+'px',width:w+'px',height:rect.height+'px',opacity:clamp(+uiPrefs.miniOpacity||100,55,100)/100})
 }
 return rect
}
const miniPaths=new WeakMap()
function miniPath(points){
 if(!miniPaths.has(points)){
  const path=points.map(p=>atlasFeet(p)),xs=path.map(p=>p[0]),ys=path.map(p=>p[1])
  miniPaths.set(points,[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),path])
 }
 return miniPaths.get(points)
}
const miniShuttle=()=>route.map(([x,z])=>metres({x,z}))
let miniRails=null,miniTrack=null
function miniLines(key){
 if(key===-2)return [miniPath(miniTrack??=Array.from({length:48},(_,i)=>metres(consist(22+i)[1])))]
 if(key===-1)return [miniPath(miniRails??=miniShuttle())]
 if(key==null||key<0)return []
 const r=operatingLine(key)
 return r.coach?[r.incoming,r.outgoing].filter(Boolean).map(arm=>miniPath(arm.points)):[miniPath(r.points)]
}
function miniBackdrop(x,y,w,s,dpr,key,filter){
 const bitmap=miniBase?.bitmap||document.createElement('canvas')
 const n=Math.ceil(w*2*dpr),half=n/2,span=half/(s*dpr)
 bitmap.width=bitmap.height=n
 const c=bitmap.getContext('2d')
 c.setTransform(s*dpr,0,0,s*dpr,half-x*s*dpr,half-y*s*dpr)
 c.lineCap=c.lineJoin='round'
 c.fillStyle='#e1d4b8';c.fillRect(x-span-2,y-span-2,span*2+4,span*2+4)
 const trace=points=>{
  c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
 }
 const near=([l,t,r,b])=>r>x-span&&l<x+span&&b>y-span&&t<y+span
 const stroke=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 const draw=(lines,color,width)=>{
  c.beginPath()
  for(const line of lines)if(near(line))trace(line[4])
  stroke(color,width)
 }
 const metric=([x,z])=>atlasFeet({x,z})
 for(const a of environment.grounds){
  const [u,v]=atlasFeet(a),r=(a.w+a.d)/.3048
  if(Math.abs(u-x)>span+r||Math.abs(v-y)>span+r)continue
  c.beginPath();trace(a.ring.map(metric));c.fillStyle=a.wet?'#86bdc6':'#adc59a';c.fill()
 }
 for(const [,width,path] of TERRAIN.streams){
  c.beginPath();trace(path.map(metric));stroke('#86bdc6',Math.max(2/s,width/.3048))
 }
 const streets=environment.mapWays.filter(near)
 draw(streets,'#c4b699',Math.max(2/s,36))
 draw(streets,'#fff8e5',Math.max(1.6/s,28))
 c.beginPath()
 for(const path of TERRAIN.railways)trace(path.map(metric))
 c.setLineDash([4/s,3/s]);stroke('#877965',1.1/s);c.setLineDash([])
 c.beginPath()
 for(const ring of DALLAS_RINGS){
  c.moveTo(ring[0],ring[1])
  for(let i=2;i<ring.length;i+=2)c.lineTo(ring[i],ring[i+1])
  c.closePath()
 }
 stroke('#fff6d9',4/s);c.setLineDash([6/s,3/s]);stroke('#913b36',2.2/s);c.setLineDash([])
 const plans=gamePlans()
 if(filter==='all')draw(new Set(plans.flatMap(p=>miniLines(p.key))),'#54827d',1.35/s)
 const lines=miniLines(key)
 draw(lines,'#fff9e7',5/s);draw(lines,'#106059',3/s)
 function stopsAt(points,active){
  c.beginPath()
  const r=(active?3:2)/s
  for(const pt of points)if(pt&&Math.abs(pt[0]-x)<span&&Math.abs(pt[1]-y)<span){
   c.moveTo(pt[0]+r,pt[1]);c.arc(...pt,r,0,2*PI)
  }
  c.fillStyle=active?'#fff5ce':'#28645f';c.fill();stroke(active?'#135650':'#fff4df',1.1/s)
 }
 if(filter!=='selected')stopsAt(plans.flatMap(p=>p.points),false)
 if(key===-1)stopsAt(platforms.map(p=>atlasFeet(metres(rail(p.s)))),true)
 else if(key!=null)stopsAt(plans.find(p=>p.key===key)?.points||[],true)
 return {bitmap,x,y,w,s,dpr,key,filter}
}

// In a vehicle, use its travel heading independently of the passenger camera.
function miniRide(){
 if(aboard())return {vehicle:train,back:train.dir<0,next:atlasFeet(metres(rail(platforms[train.next].s))),name:stops[train.next]}
 if(mode==='coach')return {vehicle:consist(sec)[1],back:trainTime(sec).u>71,next:atlasFeet(metres(berth)),name:'Union Terminal'}
 if(mode!=='local'||!riding)return null
 const v=riding,r=operatingLine(v.route),i=v.stop+(v.open?1:0),q=r.stops[i]
 const edge=Number.isFinite(v.exitIn)&&v.exitIn<=v.left
 const next=!edge&&!v.turning&&q?.inside!==false&&q?(
  q.platform?atlasFeet(q.platform):r.electricRail&&q===r.platform?atlasFeet(metres(stopSpot(q))):null):null
 return {vehicle:v,back:false,next,name:next?q.name:''}
}
function miniProject([x,y],[u,v],s,turn,limit){
 const dx=(x-u)*s,dy=(y-v)*s
 const a=dx*cos(turn)+dy*sin(turn),b=dy*cos(turn)-dx*sin(turn)
 const ratio=Math.max(1,Math.abs(a)/limit,Math.abs(b)/limit)
 return {x:a/ratio,y:b/ratio,angle:Math.atan2(a,-b),outside:ratio>1}
}
function paintMini(canvas,w,dpr,center,angle,ride,key){
 const [x,y]=center,s=miniScale(),filter=uiPrefs.miniTransit||'near',h=w/2
 const turn=uiPrefs.miniNorth==='heading'?angle:0
 const b=miniBase
 if(!b||b.w!==w||b.s!==s||b.key!==key||b.filter!==filter||b.dpr!==dpr||
    Math.max(Math.abs(x-b.x),Math.abs(y-b.y))*s>w*.26)miniBase=miniBackdrop(x,y,w,s,dpr,key,filter)
 const pixels=Math.round(w*dpr)
 if(canvas.width!==pixels)canvas.width=canvas.height=pixels
 const c=canvas.getContext('2d')
 c.setTransform(dpr,0,0,dpr,pixels/2,pixels/2)
 c.save();c.rotate(-turn)
 c.drawImage(miniBase.bitmap,(miniBase.x-x)*s-w,(miniBase.y-y)*s-w,w*2,w*2)
 c.restore()
 function fill(color,border='#fff9ea',width=1.7){
  c.fillStyle=color;c.fill();c.strokeStyle=border;c.lineWidth=width;c.stroke()
 }
 function dot(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,PI*2);fill(color)
 }
 function arrow(x,y,a,color,r){
  c.save();c.translate(x,y);c.rotate(a);c.beginPath()
  c.moveTo(0,-r);c.lineTo(.77*r,.84*r);c.lineTo(0,.52*r);c.lineTo(-.77*r,.84*r);c.closePath()
  fill(color);c.restore()
 }
 const project=(pt,margin=13)=>miniProject(pt,center,s,turn,h-margin)
 // Put north inside the edge. If guidance occupies it, keep the
 // bearings true and move the north badge inward along its own bearing.
 const guides=[]
 const mark=(pt,color,margin)=>{
  const m=project(pt,margin);guides.push(m)
  if(m.outside)arrow(m.x,m.y,m.angle,color,8)
  else dot(m.x,m.y,5,color)
 }
 // Red diamond and edge pointer match the HUD destination. Gold is the
 // upcoming platform. Keep both markers when they share a bearing.
 if(ride?.next)mark(ride.next,'#b36a08',mapDestination?28:13)
 if(mapDestination){
  const m=project(mapDestination.center);guides.push(m)
  if(m.outside)arrow(m.x,m.y,m.angle,'#ab3127',9)
  else{
   c.save();c.translate(m.x,m.y);c.rotate(PI/4);c.beginPath();c.rect(-5,-5,10,10);fill('#ab3127');c.restore()
  }
 }
 if(!ride&&mode==='foot'){
  const a=atlasBearing(player.yaw)*PI/180-turn-PI/2
  c.beginPath();c.moveTo(0,0);c.arc(0,0,Math.min(h*.63,42),a-.56,a+.56);c.closePath()
  c.fillStyle='#245d982e';c.fill()
 }
 if(ride){
  const m=project(atlasFeet(poseM(ride.vehicle)))
  dot(m.x,m.y,12,'#123d37')
 }
 arrow(0,0,angle-turn,ride?'#efa533':'#144d9b',10)
 let nx=-(h-18)*sin(turn),ny=-(h-18)*cos(turn)
 if(guides.some(m=>Math.hypot(nx-m.x,ny-m.y)<21)){
  const radius=h-40
  nx=-radius*sin(turn);ny=-radius*cos(turn)
  if(radius<22||guides.some(m=>Math.hypot(nx-m.x,ny-m.y)<20))return
 }
 dot(nx,ny,10,'#183c37')
 c.fillStyle='#fff6db';c.textAlign='center';c.textBaseline='middle';c.font='bold 12px system-ui';c.fillText('N',nx,ny+.5)
}
let miniBounds=''
function updateMiniMap(){
 const button=$('miniMap')
 if(!uiPrefs.miniEnabled||panel||windowMap||viewing||blink||trial||mode==='intro'){
  if(!button.hidden)button.hidden=true
  return
 }
 if(hudIdle)return
 const now=performance.now()
 const key=miniKey(),guide=(!hudOn('infoBox')&&!!mapDestination)||(key!=null&&(mode==='foot'||!hudOn('infoBox')))
 const bounds=[guide,innerWidth,innerHeight,uiProfile,moveSide(),shownCommand,shownExit,$('notify').hidden,$('stats').hidden,
  $('sight').hidden,$('waypoint').hidden,$('journey').hidden].join('/')
 if(bounds!==miniBounds||now>=miniMeasure||button.hidden&&miniLayout){
  miniBounds=bounds;miniMeasure=now+350;miniLayout=placeMini(guide)
  if($('miniGuide').hidden!==!guide)$('miniGuide').hidden=!guide
  if(button.hidden!==!miniLayout)button.hidden=!miniLayout
 }
 if(!miniLayout||now<miniFrame)return
 miniFrame=now+32
 const fix=passengerFix(),center=atlasFeet(fix),ride=miniRide()
 const yaw=ride?poseM(ride.vehicle).yaw+(ride.back?PI:0):fix.yaw
 const angle=atlasBearing(yaw)*PI/180,w=miniLayout.w-4,dpr=Math.min(window.devicePixelRatio||1,2)
 const walking=activeWalk()
 const signature=[guide,hudOn('infoBox'),walking?.leaveAt,...center,angle,player.yaw,ride?.name,mapDestination?.name,mapDestination?.center,w,dpr,key].join('/')
 if(miniLast===signature)return
 miniLast=signature
 paintMini($('miniCanvas'),w,dpr,center,angle,ride,key)
 if(guide){
  const dest=(walking||!hudOn('infoBox'))&&mapDestination
  const plan=key!=null&&key>=0?gamePlans().find(p=>p.key===key):null
  const service=plan?plan.code+' '+plan.to:key===-1?'16 Seventh':'Union Terminal'
  hudText('miniName',walking?walking.p.code+' · '+transitClock(walking.departure):dest?dest.name:ride?.name?'Next · '+ride.name:service)
  const feet=dest?Math.hypot(dest.center[0]-center[0],dest.center[1]-center[1]):0
  hudText('miniDistance',dest?feet<30?'Here':playerDistance(feet*.3048):'')
 }
 const selected=!ride&&key!=null?operatingLine(key):null
 const label='Expand mini-map'+(selected?' · '+selected.line+' '+selected.destination:'')+(ride?.name?' · Next stop '+ride.name:'')+(mapDestination?' · Destination '+mapDestination.name:'')
 if(button.title!==label){button.title=label;button.setAttribute('aria-label',label)}
}
