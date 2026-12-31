// Pair the packaged game with its actual iframe script and a minimal DOM.
// Only browser checks exercise layout, native focus and user gestures.
const assert=require('node:assert/strict'),vm=require('node:vm')
module.exports=function checkMap(state,ids,listeners){
 state("gameReady=true;start(36000);player={...mainAkardStart};activeDay=3;refresh()")
 const nodes=new Map(),noop=()=>{}
 function select(k){
  if(!nodes.has(k))nodes.set(k,{dataset:{},clientWidth:980,clientHeight:700,offsetHeight:150,offsetWidth:340,offsetLeft:14,offsetTop:14,
   hidden:['#buildingDirectory','#gmLayers','#gmInfo','#gmTip','#gmKey','#photos'].includes(k),innerHTML:'',style:{},lastChild:{},
   classList:{toggle:noop},setAttribute(a,v){this[a]=v},addEventListener(a,f){this['on'+a]=f},
   insertBefore:noop,replaceChildren:noop,focus:noop,hasAttribute:()=>false,querySelectorAll:()=>[],querySelector:()=>null,
   getBoundingClientRect:()=>({left:0,top:0,width:980,height:700})})
  return nodes.get(k)
 }
 const tabs=['game-map','photos','buildings','routes'].map(tab=>({dataset:{tab},setAttribute:noop}))
 const send=data=>listeners.message({source:ids.atlasFrame.contentWindow,data})
 const events={}
 const dispatch=(event,key,editing=false,flags={})=>{
  const data={key,target:{closest:()=>editing?{}:null},preventDefault(){this.defaultPrevented=true},...flags}
  for(const fn of events[event]||[])fn(data)
 }
 let last
 const parent={postMessage(data){last=data}}
 let motion=false,now=0,next=0
 const pending=new Map()
 const advance=t=>{
  now=t
  const calls=[...pending.values()]
  pending.clear()
  calls.forEach(f=>f(t))
 }
 const env={document:{body:select('body'),createElement:tag=>select('new-'+tag),querySelector:select,
  querySelectorAll:s=>s==='[data-tab]'?tabs:[],addEventListener:(k,f)=>(events[k]??=[]).push(f)},location:{hash:''},
  window:{frameElement:{id:'atlasFrame'},parent,scrollTo:noop,addEventListener(k,f){this[k]=f}},
  ResizeObserver:class{observe(){}},performance:{now:()=>now},requestAnimationFrame:f=>{pending.set(++next,f);return next},
  cancelAnimationFrame:id=>pending.delete(id),matchMedia:()=>({matches:!motion}),console}
 const canvas=select('#gmCanvas'),staticLayer=select('drawing'),movingLayer=select('live')
 staticLayer.insertAdjacentHTML=noop
 Object.assign(canvas,{firstElementChild:staticLayer,lastElementChild:movingLayer,
  querySelector:q=>q==='[data-live-symbols]'?movingLayer:null,insertAdjacentHTML:noop})
 env.document.body.classList.contains=()=>false
 vm.createContext(env)
 vm.runInContext(state('ATLAS_PAGE').split('<script>')[1].split('</script>')[0],env)
 const root=select('#game-map'),info=select('#gmInfo')
 const post=data=>env.window.message({source:parent,data})
 ids.atlasDialog.show=ids.atlasDialog.showModal=()=>{ids.atlasDialog.open=true}
 ids.atlasDialog.close=()=>{ids.atlasDialog.open=false}
 let compactFallback=false
 ids.atlasFrame.contentWindow={postMessage:msg=>post(compactFallback&&msg?.travel?{...msg,travel:{...msg.travel,companion:false}}:compactFallback&&msg?.type==='map-window'?{...msg,companion:false}:msg)}
 const map=vm.runInContext('map',env)
 const click=dataset=>root.onclick({target:{closest:()=>({dataset})}})
 const plans=state('gamePlans()')
 assert.equal(new Set(plans.map(p=>p.key)).size,143)
 assert.equal(new Set(plans.map(p=>p.id)).size,81)
 const snapshot=()=>state('JSON.stringify([sec,activeDay,mode,player,cameraSettings.mode])')
 const before=snapshot()
 assert(!state('uiPrefs.miniEnabled||miniBase'))
 const ctx=new Proxy({},{get:(obj,k)=>obj[k]??noop})
 const create=state('document').createElement
 state('document').createElement=tag=>tag==='canvas'?{getContext:()=>ctx}:create(tag)
 ids.miniCanvas.getContext=()=>ctx
 ids.miniToggle.onclick()
 assert(!ids.miniMap.hidden)
 assert(!ids.atlasFrame.srcdoc,'Mini-map must not load the Atlas')
 const cached=state('miniBase')
 state('miniFrame=0;player.yaw+=.1;updateMiniMap();player.yaw-=.1')
 assert.equal(state('miniBase'),cached)
 assert(Math.abs(state('miniProject([500,0],[0,0],1,PI/2,60).y')+60)<1e-8)
 assert.equal(state('miniFit({x:0,y:0,w:360,h:600},[{left:0,top:400,right:190,bottom:600,width:190,height:200}],"bl",144).y'),246)
 assert.equal(state('miniFit({x:12,y:12,w:296,h:544},[],"bl",144,24).w'),124)
 assert(state('gamePlans().every(p=>miniLines(p.key).every(v=>v.slice(0,4).every(Number.isFinite)))'))
 state("uiPrefs.miniTransit='all';uiPrefs.miniNorth='heading';miniReset();updateMiniMap()")
 assert.equal(state('miniBase.filter'),'all')
 ids.miniToggle.onclick()
 assert(ids.miniMap.hidden)
 assert.equal(state('miniBase'),null)
 state('delete uiPrefs.miniTransit;delete uiPrefs.miniNorth;player.yaw=mainAkardStart.yaw')
 ids.mapBtn.onclick()
 advance(0)
 const [x,y]=state('atlasScene().center')
 const fix=(step,paused=false)=>post({type:'game-live',day:3,seconds:36000,rate:1,paused,scene:{center:[x+step,y]}})
 const shift=()=>Number(staticLayer.transform.match(/^translate\(([^ ]+)/)[1])
 motion=true
 fix(20)
 advance(120)
 const middle=shift()
 advance(240)
 assert(middle<0&&Math.abs(shift()-middle*2)<.001,'follow interpolates midway')
 fix(30)
 fix(20,true)
 advance(360)
 assert(Math.abs(shift()-middle*2)<.001,'pause cancels interpolation')
 motion=false
 fix(0)
 assert(Math.abs(shift())<.001,'reduced motion snaps to fix')
 console.log('Map follow midpoint, pause cancellation and reduced motion passed')
 // Exercise the real cross-frame requests first, then the self-contained
 // timetable fallback used for title previews and exceptionally small windows.
 map.guide.openTab('nearby')
 assert.equal(last.type,'browse-service')
 send(last)
 assert(state("windowMap&&panel==='nearby'&&livePanel()&&sceneInput()"))
 assert.match(ids.contents.innerHTML,/Within a mile/)
 assert(info.hidden)
 ids.nearTrip0.onclick()
 assert.equal(state('panel'),'timetable')
 assert.deepEqual(map.guide.point,state('transitChoice.p.points[transitChoice.stop]'))
 ids.back.onclick()
 map.guide.openTab('routes');send(last)
 assert.equal(ids.serviceCount.textContent,'81 services')
 ids.serviceSearch.value='Belmont';ids.serviceSearch.oninput()
 const chosen=plans.find(p=>p.id==='drt-1')
 ids['service'+chosen.key].onclick()
 ids.reverseService.onclick()
 ids.serviceStop.value='2';ids.serviceStop.onchange()
 ids.serviceTrip.value='1';ids.serviceTrip.onchange()
 assert.deepEqual(map.guide.point,state('transitChoice.p.points[2]'))
 ids.fitService.onclick();ids.centerService.onclick()
 for(const [w,h,layout] of [[390,844,'stack'],[844,390,'side'],[1280,720,'window']]){
  state('innerWidth='+w+';innerHeight='+h+';layoutWindows()')
  assert.equal(state('serviceLayout()'),layout)
  assert(state("windowMap&&panel==='timetable'&&transitChoice.p.id==='drt-6'&&transitChoice.trip===1&&transitChoice.stop===2"))
 }
 ids.serviceMap.onclick()
 assert(state("!atlasDialog.open&&panel==='timetable'"))
 ids.serviceMap.onclick()
 assert(state("windowMap&&panel==='timetable'&&mapRequest.trip===1"))
 ids.back.onclick()
 assert.equal(ids.serviceSearch.value,'Belmont')
 for(const p of plans){
  map.guide.pickPlan(p,p.first);send(last)
  assert.equal(state('transitChoice.p.key'),p.key)
  assert.deepEqual(map.guide.point,p.points[p.first])
  assert(info.hidden)
 }
 const unchanged=state('transitChoice')
 for(const bad of [{key:-10000},{stop:-1},{stop:1.5},{page:'settings'}])send({...last,...bad})
 assert.equal(state('transitChoice'),unchanged)
 ids.back.onclick()
 assert.equal(ids.serviceSearch.value,'Belmont')
 state('innerWidth=390;innerHeight=844;layoutWindows()')
 ids.close.onclick()
 assert(state("atlasDialog.open&&!windowMap&&panel==='atlas'"))
 send('play:resume')
 assert.equal(snapshot(),before)
 state('innerWidth=1280;innerHeight=720;layoutWindows()')
 console.log('2.0 08 · Single transit panel, 143 map selections, stop and trip sync, filters, compact rotation, invalid requests and map return passed')
 compactFallback=true
 ids.mapBtn.onclick()
 map.guide.openTab('nearby')
 assert.match(info.innerHTML,/Nearby services/)
 assert.match(info.innerHTML,/Main &amp; Akard/)
 map.guide.openTab('routes')
 assert.equal(info.innerHTML.match(/data-go=/g).length,81)
 assert.match(info.innerHTML,/Belmont/)
 const directory=info.innerHTML
 const follows=()=>select('#gmLocate')['aria-pressed']
 assert.equal(follows(),'true')
 select('#gmCanvas').onkeydown({key:'ArrowRight',preventDefault:noop})
 assert.equal(follows(),'false')
 state('sendMapPulse(0,true)')
 assert.equal(follows(),'false')
 click({gm:'locate'})
 assert.equal(follows(),'true')
 click({gm:'in'})
 assert.equal(follows(),'true')
 assert.equal(info.innerHTML,directory)
 console.log('Player follow, manual pan, zoom and directory retention passed')
 assert(!select('#playWindow').hidden)
 select('#playWindow').onclick();send(last)
 assert(state("windowMap&&panel===''&&atlasDialog.open"))
 assert(select('#playWindow').hidden)
 ids.atlasDialog.getBoundingClientRect=()=>{
  const {x:left,y:top,w:width,h:height}=state('mapPlace')
  return {left,top,width,height}
 }
 ids.mapSize.onclick()
 const wide=state('mapPlace.w')
 ids.mapSize.onclick()
 assert(state('mapPlace.w')<wide)
 ids.mapCorner.setPointerCapture=noop
 ids.mapCorner.onpointerdown({pointerId:33,clientX:500,clientY:630,button:0,target:{},preventDefault:noop})
 ids.mapCorner.onpointermove({pointerId:33,clientX:50,clientY:50})
 assert(state('mapPlace.w===400&&mapPlace.h===450'))
 ids.mapCorner.onpointerup({pointerId:33})
 ids.cameraBtn.onclick()
 assert(state("panel==='camera'&&windowMap"))
 ids.mapExpand.onclick()
 assert(state("panel==='atlas'&&!windowMap&&atlasParent==='camera'"))
 assert(!select('#playWindow').hidden)
 select('#playWindow').onclick();send(last)
 ids.close.onclick()
 assert(state("windowMap&&!panel"))
 state("innerWidth=390;innerHeight=844;layoutWindows()")
 assert(state("!windowMap&&panel==='atlas'"))
 // Small screens now offer Split in place of Window.
 assert(!select('#playWindow').hidden)
 assert.equal(select('#playWindow').textContent,'Split')
 select('#playWindow').onclick();send(last)
 assert(state("splitMap&&sceneInput()&&panel==='atlas'"))
 assert.equal(ids.atlasDialog['data-split'],'bottom')
 assert.equal(select('#playWindow').textContent,'Full')
 state('innerWidth=844;innerHeight=390;layoutWindows()')
 assert.equal(ids.atlasDialog['data-split'],'left')
 state("uiPrefs.moveSide='left';layoutWindows()")
 assert.equal(ids.atlasDialog['data-split'],'right')
 state("delete uiPrefs.moveSide")
 select('#playWindow').onclick();send(last)
 assert(state("!splitMap&&panel==='atlas'"))
 state("innerWidth=280;innerHeight=340;layoutWindows()")
 assert(select('#playWindow').hidden)
 state("innerWidth=1280;innerHeight=720;layoutWindows()")
 assert.equal(select('#playWindow').textContent,'Window')
 assert.equal(info.innerHTML,directory)
 assert.equal(snapshot(),before)
 console.log('Map window, independent camera panel, corner resize, size presets, compact fallback and selection preservation passed')
 state('sendMapPulse(0,true)')
 assert.match(select('#playClock').textContent,/1×/)
 select('#mapFaster').onclick();send(last)
 assert.equal(state('simulation.rate'),2)
 select('#playClock').onclick();send(last)
 assert(state('simulation.paused'))
 assert.match(select('#playClock').textContent,/▶/)
 assert.equal(info.innerHTML,directory)
 select('#mapSlower').onclick();send(last)
 select('#playClock').onclick();send(last)
 assert(state('!simulation.paused&&simulation.rate===1'))
 // Use the actual iframe keyboard listeners and deliver only their posted commands.
 last=null
 dispatch('keydown','w',true);dispatch('keydown','d',false,{ctrlKey:true})
 dispatch('keydown','S',false,{isComposing:true})
 assert.equal(last,null)
 listeners.message({source:{},data:{type:'map-walk',key:'w',down:true}})
 send({type:'map-walk',key:'e',down:true})
 assert(state('!keys.size'))
 dispatch('keydown','w');send(last)
 assert(state("sceneInput()&&keys.has('w')"))
 dispatch('keyup','w');send(last)
 assert(state('!sceneInput()&&!keys.size'))
 dispatch('keydown','a');send(last)
 dispatch('focusin','',true);send(last)
 assert(state('!keys.size'))
 dispatch('keydown','d');send(last)
 env.window.blur();send(last)
 assert(state('!keys.size'))
 console.log('Map walking, editor isolation, key release, source and key checks passed')
 const results=select('results'),query=select('query')
 query.dataset={serviceSearch:''}
 info.querySelector=s=>s==='[data-service-results]'?results:s==='[data-service-search]'?query:null
 query.value='zephyr'
 info.oninput({target:query})
 assert.equal(results.innerHTML.match(/data-go=/g).length,2)
 assert.match(results.innerHTML,/Sam Houston Zephyr/)
 assert.match(results.innerHTML,/Texas Zephyr/)
 query.value=''
 info.oninput({target:query})
 assert.equal(results.innerHTML.match(/data-go=/g).length,81)
 info.querySelector=()=>null
 click({go:info.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(info.innerHTML,/Timetable/)
 click({action:'back'});assert.match(info.innerHTML,/All services/)
 map.guide.openTab('places')
 assert.equal(info.innerHTML.match(/data-place=/g).length,18)
 click({place:'0'});assert.match(info.innerHTML,/Fair Park/)
 click({gm:'set'});send(last);assert.match(ids.waypoint.textContent,/Fair Park/)
 click({gm:'pin'});click({gm:'unset'});send(last);assert(ids.waypoint.hidden)
 let boards=0,slots=0
 for(const p of plans){
  assert.equal(map.guide.match(p.id,!!p.reverse).key,p.key)
  assert(p.points[p.first]?.every(Number.isFinite),p.id)
  assert.equal(p.points.length,p.names.length)
  for(const day of [0,1,2,3]){
   const starts=p.starts[day]
   for(const [j,t] of starts.entries()){
    const offsets=p.rows?.[day]?.[j]||p.daily?.[day]||p.offsets
    assert.equal(offsets.length,p.names.length)
    assert(offsets.every(a=>Number.isFinite(t+a)))
    slots++
   }
   const trip=starts.length-1
   map.guide.pickPlan(p,p.first)
   info.onchange({target:{dataset:{field:'day'},value:String(day)}})
   if(trip<0){assert.match(info.innerHTML,/No trips/);continue}
   info.onchange({target:{dataset:{field:'trip'},value:String(trip)}})
   assert(!/undefined|NaN|Infinity|annotationMode|data-fact|paperDialog/.test(info.innerHTML),p.id)
   assert.equal(root.hidden,false)
   click({action:'meet'})
   assert.deepEqual({...last},{type:'game-trip',key:p.key,stop:p.first,day,trip,ride:false})
   if(p.mate!=null){
    click({action:'reverse'});click({action:'meet'});assert.equal(last.key,p.mate)
   }
   boards++
  }
 }
 const valid={type:'game-trip',key:plans[0].key,stop:plans[0].first,day:3,trip:0,ride:false}
 for(const bad of [{stop:-1},{day:4},{trip:99999},{key:999},{stop:0},{ride:true}]){
  send({...valid,...bad})
  assert(ids.atlasDialog.open)
 }
 send('play:resume')
 assert.equal(snapshot(),before)
 for(const at of [0,36000,86390]){
  const nearby=state('nearbyTransfers(null,atlasFeet(passengerFix()),'+at+',5280,8)')
  assert(nearby.length<=8)
  assert(nearby.every(({distance,wait},i)=>distance<=5280&&wait>=0&&wait<3600&&(!i||distance>=nearby[i-1].distance)))
 }
 state("show('nearby')")
 assert.match(ids.contents.innerHTML,/Within a mile/)
 ids.nearTrip0.onclick()
 assert.equal(state('panel'),'timetable')
 ids.servicePin.onclick()
 assert.equal(snapshot(),before)
 const pinned=state('mapDestination.name')
 state('uiPrefs.infoBox=false')
 ids.miniToggle.onclick()
 assert(ids.miniMap.title.includes(pinned))
 assert.equal(ids.miniName.textContent,pinned)
 assert.match(ids.miniDistance.textContent,/ft|mi|Here/)
 ids.miniMap.onclick()
 assert(ids.atlasDialog.open)
 assert.equal(state('mapRequest.key'),state('transitChoice.p.key'))
 assert.equal(state('mapRequest.view'),'mini')
 assert.equal(select('#gmPin').hidden,false)
 assert.equal(select('#gmLocate')['aria-pressed'],'true')
 assert(info.hidden,'Expand without a timetable over the map')
 send({type:'game-service',key:9999})
 assert.equal(state('miniSelection'),state('transitChoice.p.key'))
 const belmont=plans.find(p=>p.id==='drt-1')
 map.guide.pickPlan(belmont,belmont.first)
 assert.equal(last.type,'game-service')
 send(last)
 assert.equal(state('miniSelection'),belmont.key)
 state('delete uiPrefs.infoBox')
 send('play:resume')
 assert(state('uiPrefs.miniEnabled'))
 assert.equal(snapshot(),before)
 ids.miniToggle.onclick()
 console.log('2.0 06 · Mini-map isolation, 143 direction bounds, heading, layout, cached crop, pin, follow and return passed')
 assert(pinned)
 ids.waypoint.onclick()
 assert(info.innerHTML.includes('Clear destination'))
 assert.equal(select('#gmPin').hidden,false)
 state('sendMapPulse(0,true)')
 assert.match(select('#gmPin').textContent,/ft|mi|Here/)
 click({gm:'unset'});send(last)
 assert.equal(state('mapDestination'),null)
 send('play:resume')
 assert.equal(snapshot(),before)
 console.log('Player Experience 11 · In-world departures, stop selection, HUD pin, map synchronization and clearing passed')
 compactFallback=false
 for(const id of ['drt-1','drt-6','drt-23','ter-denison-line',plans.find(p=>p.kind==='coach').id,plans.find(p=>p.kind==='rail').id]){
  const p=plans.find(x=>x.id===id&&!x.reverse)
  ids.mapBtn.onclick()
  map.guide.pickPlan(p,p.first);send(last)
  assert(state("windowMap&&panel==='timetable'"))
  ids.serviceMeet.onclick()
  assert.equal(state('panel'),'')
  assert.equal(state('mode'),'foot')
  assert.equal(state('activeDay'),3)
  assert.equal(ids.atlasDialog.open,false)
  if(p.kind==='local'){
   assert.equal(state('openCar()?.route'),p.key)
   state('joinCar(openCar());crossing=null')
   ids.miniToggle.onclick()
   assert.equal(state('miniBase.key'),p.key)
   assert(state('miniRide().vehicle===riding'))
   ids.miniToggle.onclick()
   ids.journey.onclick()
   assert.equal(state('panel'),'passenger')
   ids.rideMap.onclick()
   assert(state("windowMap&&panel==='timetable'&&transitChoice.p.key===riding.route"))
   assert(info.hidden)
   assert.equal(select('#routes').hidden,true)
   assert.equal(ids.panelTrip.hidden,false)
   assert.equal(ids.mapTrip.hidden,true)
   dispatch('keydown','n')
   assert.equal(last,'play:journey')
   send(last)
   assert.equal(state('panel'),'passenger')
   ids.back.onclick()
   assert(ids.atlasDialog.open)
   send('play:resume')
   assert.equal(state('panel'),'timetable')
   ids.close.onclick()
   assert.equal(state('mode'),'local')
  }
 }
 state("rideSeventh()")
 ids.miniToggle.onclick()
 assert.equal(state('miniBase.key'),-1)
 assert(state('miniRide().next.every(Number.isFinite)'))
 state("meetElectric('north');miniFrame=0;updateMiniMap()")
 assert(state('miniBase.key===riding.route&&riding.electricRail'))
 assert(state('miniLines(-2)[0].slice(0,4).every(Number.isFinite)'))
 ids.miniToggle.onclick()
 console.log('Mini-map ride markers passed for local service, Seventh and Denison, plus Union Terminal track geometry')
 console.log('Player Experience 04 · 81 map routes, 143 directions, '+boards+' nonempty day boards, '+slots+' scheduled trips, pinning, history, guarded launch and ride restoration passed')
}
