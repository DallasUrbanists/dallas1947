// A trip key, not a spawn, is held while riding. No route is generated on demand.
let activeDay=3,services=[],regional=[],riding=null,satDown=false,aisle=0,chosenLine=0,chosenStop=0
const dayLabel=['Fri · Feb 28','Sat · Mar 1','Sun · Mar 2','Typical day']
const typeLabel={tram:'Streetcar',trolley:'Trolley coach',bus:'Motor bus'}
function setLine(i,j){
 chosenLine=i;chosenStop=j
}
function stopSpot(q){return {...surfaceTag(q),x:q.sideX,z:q.sideZ}}
function localStreet(i,j,meet=false){
 const r=localRoutes[i],q=r.stops[j],next=localNext(sec,activeDay,i,j)
 if(q.inside===false)return
 if(mode==='intro')start()
 if(meet&&next){activeDay=next.day;sec=next.time}
 setLine(i,j);mode='foot';refresh();placePassenger(q)
 resetCameraRig();resume()
 notify(r.line+'  ·  '+r.destination+'  /  '+q.name)
}
function placePassenger(q){
 riding=null;mode='foot';viewing=false;crossing=null;bench=null;walking=false;keys.clear()
 const base={...stopSpot(q),yaw:q.yaw}
 player={...base,yaw:q.yaw-1.94,pitch:.015}
 for(let j of [0,-.65,.65,-1.3,1.3,-2.1,2.1]){
  const p={...world(base,0,j),...surfaceTag(base)}
  if(openPoint(p)&&cityLimit(atlasFeet(metres(p))).inside){Object.assign(player,p);break}
 }
}
// Index in legacy player coordinates, retaining route order for ties.
let connectionBins
function nearestConnection(p,limit=5.1){
 if(!connectionBins){
  connectionBins=new Map()
  let order=0
  for(const r of localRoutes)for(let j=0;j<r.stops.length-1;j++){
   const q=r.stops[j],key=spotKey(q.sideX,q.sideZ)
   if(q.inside===false)continue
   if(!connectionBins.has(key))connectionBins.set(key,[])
   connectionBins.get(key).push({q,i:r.index,j,order:order++})
  }
 }
 let best=null,d=limit
 for(let i=Math.floor((p.x-limit)/18);i<=Math.floor((p.x+limit)/18);i++)
 for(let j=Math.floor((p.z-limit)/18);j<=Math.floor((p.z+limit)/18);j++){
  const bucket=connectionBins.get(i*10000+j)
  if(!bucket)continue
  for(const item of bucket){
   if(!sameLevel(p,item.q))continue
   const l=Math.abs(p.x-item.q.sideX)+Math.abs(p.z-item.q.sideZ)
   if(l<d||l===d&&best&&item.order<best.order){d=l;best=item}
  }
 }
 return best?[best.i,best.j]:null
}
function openCar(){
 let near=null,d=1e5
 for(let v of services){
  if(!sameLevel(player,v)||!v.open||v.final||v.left<.45)continue
  let at=dist(player,stopSpot(v)),door=dist(player,{x:v.doorX,z:v.doorZ})
  if(v.mainline&&(at>3.25||local(v,player).x<1.8||island(player)!==island(stopSpot(v))))continue
  if(at>4.55&&(door>2.4||local(v,player).x<=0))continue
  if(operatingLine(v.route).stops[v.stop].inside===false)continue
  const rank=at-(v.route===chosenLine&&v.stop===chosenStop?5:0)
  if(rank<d){d=rank;near=v}
 }
 return near
}
function rideChoice(){
 if(!riding)return ''
 if(cameraSettings.mode==='first'&&riding.open&&riding.stop!==chosenBoard)return 'Step off · '+riding.name
 return satDown?'Stand up':'Sit by the window'
}
let chosenBoard=0
function joinCar(v){
 if(!v||!sameLevel(player,v))return
 const before=camera(),r=operatingLine(v.route)
 riding=v;chosenBoard=v.stop;mode='local';satDown=false;aisle=v.door-.91
 player.yaw=0;player.pitch=-.03
 beginRideCamera();walking=false
 if(cameraSettings.mode==='first'&&last&&v.left>2.3){
   let q=world(v,v.width*.5,v.door),into=camera(),rise=surfaceRise(v,poseM(v))
   crossing={from:before,points:[before,{...world(v,v.width*.5+1.35,v.door),y:rise+1.65},{...q,y:rise+1.98},{...world(v,.43,v.door),y:into.y},into],into,start:performance.now()}
 }
 notify(r.line+'  ·  '+r.destination+'   /   W S to walk, E to sit')
}
function stepDown(){
 const v=riding
 if(!v)return
 const r=operatingLine(v.route),j=Math.min(v.stop,r.stops.length-1),q=v.platform||r.stops[j]
 if(v.electricRail&&!q.localCall){if(leaveElectric(r))notify('Interurban Terminal  ·  Dallas');return}
 if(q.inside===false){streetcarLanding({returns:r.stops.filter(s=>s.inside)});return}
 placePassenger(q.surface||!v.surface?q:{...q,surface:v.surface});notify(q.name+'  ·  N for connections')
}
function syncRider(){
 if(mode!=='local'){riding=null;return}
 let next=services.find(v=>v.key===riding?.key)
 if(!next&&riding?.nextKey){
  next=services.find(v=>v.key===riding.nextKey)
  if(next){chosenBoard=0;setLine(next.route,0);notify(next.line+'  ·  '+next.destination)}
 }
 checkCityExit(riding,next)
 if(blink)return
 if(!next||next.stop>=operatingLine(next.route).stops.length){if(riding)stepDown();return}
 riding=next
 if(next.open&&next.final&&!next.nextKey&&next.left<4)stepDown()
}
function passengerCamera(v){
 const a=riding,rise=relief.active?surfaceRise(a,poseM(a)):0
 if(a.mainline)return {...v,...world(a,satDown?-.939:0,satDown?-2.4:aisle),y:rise+(satDown?2.46:2.87),yaw:a.yaw+player.yaw,zoom:1.31}
 return {...v,...world(a,satDown?-.72:0,satDown?-1.9:aisle),y:rise+a.floor+(satDown?1.15:1.6),yaw:a.yaw+player.yaw,zoom:1.25}
}
function connectionHud(){
 if(mode==='local'&&riding){
   let a=riding,r=operatingLine(a.route)
   $('where').textContent=r.destination
   $('route').textContent=a.turning?'Turning for '+a.name:a.age< -30?'Layover · Departs in '+waitText(-a.age):a.name+' · '+(a.open?'Doors open ':'in ')+waitText(a.left)
   $('lineNo').textContent=r.line
   $('storeGuide').hidden=true
   $('exit').hidden=!a.open
   $('journey').hidden=false
   routeMarkers(r.stops,true)
   $('journey').title=a.name+' · N for connections'
   $('endOfLine').textContent=(a.open?'At ':'Next ')+(a.stop+1)+' of '+r.stops.length
   $('routeRun').style.width=clamp(100*((a.progress??a.s)-r.stops[0].s)/(r.stops.at(-1).s-r.stops[0].s),0,100)+'%'
   $('bead').style.left=$('routeRun').style.width
 }else if(mode==='foot'&&!viewing){
   const a=nearestConnection(player,9)
   if(a&&nearPlatform()<0&&!atTitche(player)&&dist(player,{x:visits[0][3],z:visits[0][4]})>4){
    let r=localRoutes[a[0]],v=localNext(sec,activeDay,...a)
    $('storeGuide').hidden=false
    $('storeGuide').textContent=r.line+'  '+r.destination+' · '+(!v?'No service':v.wait?'Due '+waitText(v.wait):'At stop')+' · N'
   }
 }
}
function changeClock(dt){
 let t=sec+dt
 if(t>=86400&&activeDay!==3){
  if(activeDay===2){activeDay=3;notify('Weekend complete · continuing in '+dayLabel[3])}
  else activeDay++
 }
 sec=mod(t,86400)
}
// The illustrative shuttle shares a picker with the local route fragments.
// It retains its own schedule, directions and boarding semantics.
function dispatchView(i=chosenLine,j=chosenStop,viewport=null){
 const shuttle=i===-1,r=shuttle?null:localRoutes[i]
 if(r&&!r.path){setLine(i,j);show(r.kind==='tram'?'streetcars':'buses');return}
 if(!shuttle)setLine(i,j)
 const lines=mapServices()
 const points=shuttle?platforms.map((p,k)=>({...rail(p.s),name:stops[k]})):r.stops
 const current=shuttle?[train]:services.filter(v=>v.route===i)
 $('contents').innerHTML='<button id="allStreetcars" class="chip">All streetcars</button> <button id="allBuses" class="chip">Buses &amp; trolley coaches</button><div class="tripFields"><label>Line<select id="chooseLine">'+
   lines.map(l=>'<option value="'+l.id+'"'+(l.id===i?' selected':'')+'>'+l.line+' · '+l.name+'</option>').join('')+'</select></label>'+
   '<label>Stop<select id="chooseStop">'+points.map((p,k)=>'<option value="'+k+'"'+(k===j?' selected':'')+'>'+(k+1)+' · '+p.name+'</option>').join('')+'</select></label></div>'+
   mapMarkup()+'<div class="transitKey"><span>Selected line</span><span>Other lines</span>Choose a line on the map or above.</div><div id="tripCard" aria-live="polite"></div><div class="mapCaption"><span><i></i>You</span><span>'+dayLabel[activeDay]+' · '+clock(sec,false)+' · Modeled service</span></div>'
 $('allStreetcars').onclick=()=>show('streetcars')
 $('allBuses').onclick=()=>show('buses')
 const focus=mountCityMap(points,k=>pick(k),{lines,routeId:i,selected:j,cars:current,viewport,onLine:selectService})
 function pick(k,preserve=false){
  $('chooseStop').value=String(k)
  if(!preserve)focus(k)
  if(shuttle)shuttleCard(k);else{setLine(i,k);localTripCard(i,k)}
 }
 pick(j,!!viewport)
 $('chooseStop').onchange=()=>pick(Number($('chooseStop').value))
 $('chooseLine').onchange=()=>selectService(Number($('chooseLine').value))
 function selectService(id,view=null,target=null){
  const p=riding||(aboard()?train:player)
  let near=0
  if(target){
   const stops=id===-1?platforms.map(q=>rail(q.s)):localRoutes[id].stops
   let best=Infinity
   stops.forEach((stop,k)=>{
    const q=mapPoint(stop),d=Math.hypot(q.x-target.x,q.y-target.y)
    if(d<best){near=k;best=d}
   })
  }else if(id===-1)near=nearest(p)
  else localRoutes[id].stops.slice(0,-1).forEach((v,n)=>{if(dist(p,v)<dist(p,localRoutes[id].stops[near]))near=n})
  dispatchView(id,near,view);$(view?'cityMap':'chooseLine').focus({preventScroll:true})
 }
}
function localTripCard(i,j){
 const r=localRoutes[i],q=r.stops[j],next=localNext(sec,activeDay,i,j)
 if(q.inside===false){
  $('tripCard').innerHTML='<h3>'+q.name+'</h3><p>Beyond Dallas city limits</p>'
  return
 }
 const nearby=[]
 for(const other of localRoutes)if(other!==r)other.stops.slice(0,-1).forEach((v,n)=>{
  const d=dist(metres(stopSpot(v)),metres(stopSpot(q)))
  if(v.inside!==false&&d<110)nearby.push({d,other,n})
 })
 nearby.sort((a,b)=>a.d-b.d)
 const links=nearby.slice(0,4).map(({d,other},k)=>'<button class="chip" id="link'+k+'">'+other.line+' '+other.destination+' · '+playerDistance(d)+'</button>').join('')
 const last=j===r.stops.length-1
 $('tripCard').innerHTML='<div class="placeSummary"><div><h3>'+q.name+'</h3><p>'+typeLabel[r.kind]+' · '+(last?'Alight only':next?next.wait?'Due in '+waitText(next.wait):'Boarding':'No service')+'</p></div>'+
  '<div class="mapActions"><button class="chip" id="goSide">Visit stop</button>'+
  (!last&&next?'<button class="primary" id="goCar">Meet '+typeLabel[r.kind].toLowerCase()+' · '+clock(next.time,false)+'</button>':'')+'</div></div>'+
  (links?'<details><summary>Nearby connections</summary><div class="selectors">'+links+'</div></details>':'')+
  '<details><summary>Route evidence &amp; access</summary><p>'+r.note+' '+r.ids+' · '+r.confidence+'. Stops, intervals, assignment and loads are modeled. Nearby distances are straight-line estimates. Use E to board, sit or leave and X to leave at any open stop. '+(r.through?'Stay aboard through the terminal turn for the paired service when a return is scheduled.':'Cars continue beyond this window of downtown.')+'</p><p>Segregation constrained Black passengers’ access and seating in Dallas. The game does not enforce racial restrictions. Vehicle-specific rules, fares and transfer eligibility remain unresolved. A connection here indicates proximity only.</p></details>'
 nearby.slice(0,4).forEach(({other,n},k)=>$('link'+k).onclick=()=>{dispatchView(other.index,n);$(other.path?'chooseLine':'carCall').focus()})
 $('goSide').onclick=()=>localStreet(i,j)
 if(!last&&next)$('goCar').onclick=()=>localStreet(i,j,true)
}
// A single ticket picker for every direction. The Downtown schematic
// retains its original 19 traces, while the Atlas owns citywide navigation.
function streetcarPicker(i,j){
 const r=localRoutes[i],mate=localRoutes[r.partner]
 if(!r.stops[j]?.inside||j===r.stops.length-1)j=r.first
 const q=r.stops[j],day=activeDay,starts=localStarts(day,r)
 const dest=r.stops.at(-1).name
 const options=r.stops.map((s,k)=>k===r.stops.length-1?'':'<option value="'+k+'" '+(k===j?'selected ':'')+(s.inside?'':'disabled')+'>'+s.name+(s.inside?'':' · Outside Dallas')+'</option>').join('')
 const next=Math.max(0,starts.findIndex(s=>s+q.departure>sec+2))
 const times=starts.map((s,k)=>'<option value="'+k+'" '+(k===next?'selected':'')+'>'+clock(mod(s+q.departure,86400),false)+(s+q.departure>=86400?' · next day':'')+'</option>').join('')
 const road=r.kind!=='tram'
 const lines=(road?roadLines:streetcars).filter(a=>!a.inbound).sort((a,b)=>+a.line-+b.line)
 $('contents').innerHTML='<div class="carTicket'+(road?' roadTicket':'')+'"><div class="carHead"><span>Dallas Railway &amp; Terminal</span><span>'+dayLabel[day]+'</span></div>'+
  '<div class="carLines" role="group" aria-label="'+(road?'Buses and trolley coaches':'Streetcar routes')+'">'+lines.map(a=>'<button data-kind="'+a.kind+'" id="carLine'+a.line+'" aria-pressed="'+((r.viaLakewood?'23':r.line)===a.line)+'"><b>'+a.line+'</b>'+a.destination+'</button>').join('')+'</div>'+
  '<div class="carDirection"><div><small>'+(road?typeLabel[r.kind]+' · ':'')+'BOUND FOR</small><h3>'+dest+'</h3></div><button class="chip" id="swapCars">⇄ '+mate.line+' · '+mate.destination+'</button></div>'+
  '<div class="carFields"><label>Board at<select id="carCall">'+options+'</select></label><label>Departure<select id="carTime">'+times+'</select></label></div>'+
  '<div id="carRun"></div><button id="meetStreetcar" class="primary">Meet '+r.line+' · '+r.destination+'</button>'+
  '<button class="chip" id="streetcarMap">View route in Atlas</button></div>'
 for(const a of lines)$('carLine'+a.line).onclick=()=>streetcarPicker(a.index,a.first)
 $('swapCars').onclick=()=>streetcarPicker(mate.index,mate.first)
 $('carCall').onchange=()=>streetcarPicker(i,Number($('carCall').value))
 const edge=r.crossings.find(c=>c.exit&&c.s>q.s)
 function describe(){
  const start=starts[Number($('carTime').value) || 0],end=r.stops.at(-1)
  const minutes=Math.ceil(((edge?.seconds??end.arrival)-q.departure)/60)
  const back=r.links[Math.min(2,day)].get(start)
  $('carRun').textContent=edge?minutes+' min to Dallas city limits · Return to '+edge.returns[0].name:
   minutes+' min to '+end.name+(back!=null?' · Continues as '+mate.line+' '+mate.destination+' at '+clock(back,false):'')
 }
 $('carTime').onchange=describe;describe()
 $('meetStreetcar').onclick=()=>{
  const trip=starts[Number($('carTime').value)||0]
  uiLaunch(()=>{
   if(mode==='intro')start()
   const t=trip+q.departure-10
   activeDay=localDay(day,Math.floor(t/86400))
   sec=mod(t,86400)
   localStreet(i,j,true)
  })
 }
 $('streetcarMap').onclick=()=>{
  const trip=Number($('carTime').value)||0
  const schedule=['friday','saturday','sunday'][Math.min(2,day)]
  const route=(r.viaLakewood?'23':r.line)+'/'+schedule+'/'+(r.inbound?'return':'out')+'/'+trip
  resume()
  if(typeof history!=='undefined')history.pushState(null,'','#atlas/routes/drt-'+route)
  openAtlas()
 }
}
function networkPage(){
 // Recovery mode must keep the map tabs available after a graphics failure.
 if(mapOnly){setLine(0,0);dispatchView();return}
 if(aboard()){dispatchView(-1,train.waiting?train.i:train.next);return}
 const q=mode==='local'&&riding?[riding.route,riding.stop]:nearestConnection(player,16)
 if(q)setLine(...q)
 else if(!localRoutes[chosenLine]?.path)setLine(0,0)
 dispatchView()
}
