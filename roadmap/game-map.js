// Independent north-up SVG. Geometry is expressed in local feet, labels in screen pixels.
let gameInstance
function gameView(name){
 if(!gameInstance)gameInstance=createGameView()
 gameInstance.show(name)
}
function createGameView(){
 const {features,items,index,allRoutes,routes,benchmark,network,streetTests,coachTests,circuit,pilotIds,locators,places,photos}=assembleGameMap()
 let auditMode='drive'
 const canvas=$('#gmCanvas'),root=$('#game-map'),info=$('#gmInfo'),menu=$('#gmLayers')
 const key=$('#gmKey'),input=$('#gmSearch'),tip=$('#gmTip')
 const reference=gameReference(phaseZero,$('#gmReference'))
 const names={limits:'1947 limits · provisional',shade:'Shade outside Dallas',street:'Streets & passages',network:'Estimated streets',recovered:'Restored streets',building:'Buildings',parts:'Outbuildings & shelters',water:'Waterways',park:'Parks & grounds',rail:'Rail infrastructure',crossing:'Crossings',route:'Transit',labels:'Place names',unnamed:'Unnamed boundaries'}
 const visible=Object.fromEntries(Object.keys(names).map(k=>[k,true]))
 const paper=$('#gmPrint')
 let printMap
 visible.archive=visible.narrow=visible.print=false
 visible.coverage=visible.unnamed=false
 visible.corridors=false
 visible.removed=false
 const removedCount=Object.keys(roadReview.removed).length.toLocaleString('en-US')
 $('#gmReviewCount').textContent=removedCount+' freeway segments and '+Object.keys(surface.later).length+' surface segments set aside.'
 function reviewChanges(n,feet){
  const previous=review47[n]
  if(!previous)return ''
  return '<details><summary>Route review · '+(feet/5280).toFixed(2)+' mi</summary>'+
   '<p>Prototype 47 · '+previous[0].toFixed(2)+' mi</p><p>'+esc(previous[1])+'</p></details>'
 }
 let dateKey='sun',operatingLines=fleetNetwork(allRoutes,dateKey)
 const formatTime=seconds=>serviceTime(seconds,dateKey)
 const timetable=r=>operatingLines[+r.line-1].service
 const dateTabs=()=>'<div class="gmDates" role="group" aria-label="Departure date">'+
  Object.entries(serviceDates).map(([key,d])=>'<button data-date="'+key+'" aria-pressed="'+(key===dateKey)+
   '" aria-label="'+d.label+'">'+d.label.slice(0,3)+'<br>'+d.label.split(' · ')[1]+'</button>').join('')+'</div>'
 function setDate(key){
  if(dateKey===key)return
  dateKey=key
  operatingLines=fleetNetwork(allRoutes,key)
  for(const b of menu.querySelectorAll?.('[data-fleet-date]')||[])b.setAttribute('aria-pressed',b.dataset.fleetDate===key)
 }
 function changeDate(key){
  if(key===dateKey)return
  const f=selected
  setDate(key)
  if(f?.type==='fleet')openFleet(f.line?.n||0,key!=='sun')
  else if(f?.type==='streetcar'&&f.parent)streetcarView(f.parent.line,undefined,!f.parent.tram,f.train)
  else if(f)describe(f)
  info.querySelector('[data-date="'+key+'"]')?.focus?.({preventScroll:true})
 }
 const fleetColor=l=>l.trial?'#8c452d':l.mode==='Streetcar'?'#125448':l.mode==='Bus'?'#285989':'#693e77'
 function inspection(line,full){
  const checks=line?[fleetGeometry.checks[line.n]]:Object.entries(fleetGeometry.checks).filter(([n])=>includesSign(+n,full)).map(([,c])=>c)
  const samples=checks.reduce((n,c)=>n+c.samples,0)
  const c=checks[0]
  const repairs=fleetGeometry.links.filter(link=>link.lines.some(n=>line?n===line.n:includesSign(n,full)))
  const fitted=repairs.filter(l=>l.method==='fit').length
  const tied=repairs.filter(l=>l.method==='tie').length
  const note=line?('Prototype 43 path · '+c.beforeHits+' footprint conflicts and '+(c.beforeOff/5280).toFixed(2)+' mi off mapped road or track.'):
   'The rail landing at Colorado includes an estimated flare.'
  return '<details><summary>Clearance · '+samples.toLocaleString('en-US')+' positions</summary>'+
   '<p>'+note+'</p><p>Gold marks provisional links, including '+fitted+' fitted to GIS and '+tied+' estimated joins. Revised paths clear mapped footprints and fit the modeled road or rail space at 1 ft intervals and bends. Rail cars stop 4 ft inside each end. Widths and turns include assumptions. No test of headroom, wiring or passing vehicles.</p></details>'
 }
 function gatewayNote(){
  return '<details><summary>Why 27, 31 and 35 changed</summary><p>Elm runs west, Commerce east and Main both ways beneath the tracks. Old approaches served local access. The fleet tests 27 via Griffin, 31 via Main and Hawkins, and 35 via Houston and Main under the railway.</p><p>D62 · Dealey Plaza nomination, section 7, p. 5. D35 · 1942 operator key. The turns in 1947 remain provisional.</p></details>'
 }
 function trialContext(n){
  if(dateKey==='sun')return evidenceCard(n)
  return '<p class="gmAuditNote">Trial only · '+(n===18?'Parkview is tested during busy periods using earlier feeder guidance.':n===32?'One express working is tested in limited periods. The actual operating days and hours are unknown.':'Separate service on this date remains unverified.')+
   '</p><details><summary>Sunday evidence for comparison</summary>'+evidenceCard(n)+'</details>'
 }
 function evidenceCard(n){
  const r=sundayReview[n]
  return '<article class="gmEvidence"><strong>'+esc(r.title)+'</strong><p>'+esc(r.detail)+'</p>'+
   '<p>'+esc(r.model)+'</p><details><summary>Sources and open question</summary><p>'+esc(r.next)+'</p>'+
   r.refs.map(id=>'<a target="_blank" rel="noopener noreferrer" href="'+sundaySources[id][1]+'">D'+id+' · '+esc(sundaySources[id][0])+' ↗</a>').join('')+'</details></article>'
 }
 function reviewSunday(){
  setDate('sun')
  clear()
  panel('<strong>Sunday · March 2, 1947</strong><h2>Five trial routes</h2>'+
   '<p>No dispatch record found for these five signs. The Sunday fleet starts with 30 estimated services. Add one trial at a time to check its effect.</p>'+
   button('data-scenario="0"','Run the 30-sign baseline →')+
   trialSigns.map(n=>{
    const r=sundayReview[n],l=operatingLines[n-1]
    return '<details class="gmCase"><summary>'+n+' · '+esc(r.name)+'<small>'+esc(r.title)+'</small></summary>'+
     evidenceCard(n)+button('data-scenario="'+n+'"','Test '+n+' · +'+l.service.starts.length+' departures →')+
     tramButton(allRoutes[n-1],'Inspect trial stops and times →')+'</details>'
   }).join('')+
   '<p>The 1949 notice describes changes effective September 12. Its reference to a Sunday newspaper supplies no service calendar. A missing entry cannot prove cancellation.</p>')
 }
 function openFleet(n=0,full=dateKey!=='sun',unit=0){
  const previous=selected?.type==='fleet'?selected:null
  clear()
  const line=operatingLines[n-1]
  const plan=serviceDates[dateKey],first=plan.bands[0][0]*60
  const day=previous?.date===dateKey&&previous.full===full?previous.day:fleetDay(operatingLines,full)
  const f=selected={type:'fleet',date:dateKey,day,full,line,unit,speed:previous?.speed||60,
   time:Math.max(first,Math.min(previous?.time??43200,day.end)),playing:false}
  progress=focus=compare=visible.coverage=false
  visible.route=visible.street=visible.network=visible.recovered=true
  update()
  const bus=unit&&day.fleet[unit-1]
  panel('<strong>'+plan.label+' · Estimate</strong><h2>Transit fleet</h2>'+dateTabs()+
   '<div class="gmDispatch"><select aria-label="Scenario" id="gmScenario">'+
   '<option value="limited"'+(!full?' selected':'')+'>30 · Omit trials</option>'+
   trialSigns.map(k=>'<option value="'+k+'"'+(k===full?' selected':'')+'>30 + '+k+' · '+esc(sundayReview[k].name)+'</option>').join('')+
   '<option value="all"'+(full===true?' selected':'')+'>All 35 · include trial signs</option></select>'+
   '<select aria-label="Inspect a route" id="gmLine"><option value="0">Citywide · all modes</option>'+
   operatingLines.map(l=>'<option value="'+l.n+'"'+(l===line?' selected':'')+'>'+l.n+' · '+esc(l.name)+(l.trial?' · trial':'')+'</option>').join('')+'</select>'+
   '<div class="gmDial"><output id="gmNow"></output><select aria-label="Playback speed" id="gmRate">'+
   [1,15,60,180].map(k=>'<option value="'+k+'"'+(k===f.speed?' selected':'')+'>'+k+'×</option>').join('')+'</select></div>'+
   '<input type="range" id="gmClock" min="'+first+'" max="'+day.end+'" step="1" value="'+f.time+'" aria-label="'+plan.label+' service clock">'+
   '<div class="gmStep">'+button('data-gm="playFleet"','Play')+button('data-gm="fitFleet"','Fit map')+'</div>'+
   '<div id="gmCounts"></div></div>'+
   '<small>Citywide · '+day.starts.length.toLocaleString('en-US')+' estimated departures · '+day.fleet.length+' vehicles</small>'+
   '<p>'+plan.note+'</p>'+
   (line?.trial?trialContext(n):'')+button('data-gm="evidence"','Review Sunday evidence →')+
   button('data-gm="plaza"','Inspect Triple Underpass →')+gatewayNote()+
   (bus?'<strong>Vehicle '+unit+' · '+bus.mode+'</strong><p id="gmDuty"></p><details><summary>Duty · '+bus.legs.length+' movements</summary>'+
    bus.legs.map(a=>'<div>'+formatTime(a.start)+' · '+a.line.n+' '+(a.back?'empty return':esc(a.line.name))+' → '+formatTime(a.end)+'</div>').join('')+'</details>':'')+
   (line?'<h3>'+line.n+' · '+esc(line.name)+'</h3><p>'+line.mode+' · '+line.source+'<br>'+esc(line.from)+' → '+esc(line.to)+'</p>'+
    '<p class="gmAuditNote">'+esc(line.note)+'</p>'+reviewChanges(line.n,line.trip.length)+'<p>'+line.fit+'% within 40 ft of the earlier street or rail inventory. '+line.overlap+'% follows the same corridor as '+line.similar+' within 40 ft.</p>'+
    '<p>'+(line.pair?'Turns into '+line.pair+' after recovery.':'Returns empty along the trial alignment.')+'</p>'+
    (!includesSign(n,full)?button('data-scenario="'+n+'"','Held · Run baseline + '+n+' →'):
    '<details><summary>'+line.service.starts.length+' estimated starts · '+Math.round(line.service.duration/60)+' min</summary>'+
    '<div class="gmTimes">'+line.service.starts.map(t=>'<span>'+formatTime(t)+'</span>').join('')+'</div></details>')+
    (includesSign(n,full)?tramButton(allRoutes[line.n-1],'View '+line.service.calls.length+' stops &amp; times →'):'')+
    (unit?button('data-fleet="'+line.n+'"','Show all vehicles on '+line.n):'')+button('data-fleet="0"','View all signs →'):
    '<p class="gmKeyFleet">Streetcar · <b>Bus</b> · <em>Trolley coach</em> · <i>Trial</i></p>'+
    '<p>Numbers identify destinations. Opposing trips can use the same tracks. Tap a vehicle or select a sign to inspect the evidence.</p>')+
   inspection(line,full)+
   '<p>Estimated movements only. Dashed paths mark trials and separate return paths. Hollow markers show empty returns, gold shows terminal recovery. A marker can represent an unverified service.</p>'+
   '<details><summary>Sources and limits</summary><p>D35 is the 1942 map. D22 and D53 cover Ervay–Seventh. D153 and D154 describe one trip. D80 is a 1949 change notice and D78 is from 1953. D560 is a retrospective guide. None gives a March 2 dispatch sheet.</p>'+
   '<p>Five-minute recovery, same-mode reuse at the same terminal. All 35 signs have modeled stops with 15 seconds for boarding. Empty returns skip stops. Returns and unsigned layovers are illustrative. The Sunday baseline omits 13, 18, 19, 30 and 32. Stop positions and times are estimates. Gold marks provisional links.</p></details>'+
   '<details><summary>All 35 destination numbers</summary>'+operatingLines.map(l=>button('data-fleet="'+l.n+'"',l.n+' · '+esc(l.name)+'<small class="gmSection">'+l.source+(l.pair?' · paired with '+l.pair:'')+'</small>')).join('')+'</details>')
  if(W<=700)info.style.maxHeight='36%'
  info.querySelector('#gmLine').onchange=e=>openFleet(+e.target.value,full)
  info.querySelector('#gmScenario').onchange=e=>{
   const v=e.target.value
   openFleet(+v||n,v==='all'||(+v||false))
  }
  info.querySelector('#gmRate').onchange=e=>f.speed=+e.target.value
  info.querySelector('#gmClock').oninput=e=>{f.time=+e.target.value;paintFleet(f)}
  move(fit(line?(unit&&line.pair?[line,operatingLines[line.pair-1]]:[line]):operatingLines.filter(l=>includesSign(l.n,full)),true),540)
 }
 function paintFleet(f){
  const layer=canvas.querySelector('#gmUnits')
  if(!layer)return
  let moving=0,dead=0,rest=0,waiting=0
  const marks=[]
  for(const b of f.day.fleet){
   const p=fleetAt(b,f.time)
   if(b.id===f.unit)info.querySelector('#gmDuty').textContent=p?p.state+(p.stop?' · '+p.stop:'')+' · '+p.line.n+' · '+p.line.name:'Off duty'
   if(!p||(f.unit?f.unit!==b.id:f.line&&p.line!==f.line))continue
   const parked=p.state==='Waiting'||p.state==='Recovering'
   if(parked)p.state==='Waiting'?waiting++:rest++
   else if(p.back)dead++
   else moving++
   const [x,y]=screen(p.xy)
   if(x<-32||x>W+32||y<-32||y>H+32)continue
   const color=fleetColor(p.line),big=scale>.019||f.line||f.unit
   const fill=parked?'#f0c36c':p.back?'#fffdf6':color
   marks.push('<g data-unit="'+b.id+'" transform="translate('+x+' '+y+')" style="cursor:pointer"><title>'+b.id+' · '+p.line.n+' '+esc(p.line.name)+' · '+p.state+(p.stop?' · '+esc(p.stop):'')+'</title>'+
    '<circle r="12" fill="transparent"/><g transform="rotate('+p.heading+') scale('+(big?1:.58)+')">'+
    '<path d="M-11 -7H6L14 0 6 7H-11Z" fill="'+fill+'" stroke="'+(parked||p.back?color:'#fffdf6')+'" stroke-width="1.7"/></g>'+
    (big?'<text text-anchor="middle" y="3.3" font-size="10" font-weight="bold" fill="'+(parked||p.back?color:'white')+'">'+p.line.n+'</text>':'')+'</g>')
  }
  layer.innerHTML=marks.join('')
  info.querySelector('#gmNow').textContent=formatTime(f.time)
  const slider=info.querySelector('#gmClock')
  slider.value=f.time
  slider.setAttribute?.('aria-valuetext',formatTime(f.time))
  info.querySelector('#gmCounts').textContent=moving+' in service · '+dead+' returning · '+rest+' recovering · '+waiting+' waiting'
  info.querySelector('[data-gm="playFleet"]').textContent=f.playing?'Pause':f.time>=f.day.end?'Replay':'Play'
 }
 function fleetTick(f,now){
  f.frame=0
  if(selected!==f||!f.playing)return
  if(root.hidden||canvas.closest?.('[hidden]')||!visible.route)f.playing=false
  if(now-f.last>=33||!f.playing){
   f.time=Math.min(f.day.end,f.time+Math.min(now-f.last,250)*f.speed/1000)
   f.last=now
   if(f.time>=f.day.end)f.playing=false
   paintFleet(f)
  }
  if(f.playing)f.frame=requestAnimationFrame(t=>fleetTick(f,t))
 }

 const selectedRuns=new Map()
 const runKey=r=>dateKey+'-'+r.line
 const selectedRun=(r,s)=>selectedRuns.get(runKey(r))??s.starts.findIndex(t=>t>=43200)
 function scheduleBoard(r,stop){
  if(!r?.sunday)return ''
  const s=timetable(r),plan=serviceDates[dateKey]
  const {starts,intervals,calls,duration}=s
  const delay=stop?calls[stop.ordinal-1]:0
  const series=starts.map(t=>formatTime(t+delay))
  const i=selectedRun(r,s)
  const direction=esc(r.trip.from[1])+' → '+esc(r.trip.to[1])
  return '<section class="gmSunday"><strong>'+plan.label+' · Estimate</strong>'+
   (sundayReview[r.line]?(dateKey!=='sun'?trialContext(+r.line):'<p class="gmAuditNote">Trial only · '+esc(sundayReview[r.line].title)+
    '</p><details><summary>Why is '+r.line+' held?</summary>'+evidenceCard(+r.line)+
    button('data-scenario="'+r.line+'"','Run baseline + '+r.line+' →')+'</details>'):'')+
   '<p>Line '+r.line+' · '+direction+'</p>'+
   '<b>'+series[0]+' – '+series.at(-1)+'</b><br>'+
   (stop?'At this stop':'From the start')+' · '+starts.length+' departures'+
   '<details><summary>Full schedule · '+(s.pattern==='limited'?'limited hours':'as often as every '+Math.min(...intervals)+' min')+'</summary>'+
   '<p>Minutes between departures at the origin · '+({local:'local',trunk:'frequent trunk',branch:'lower-frequency branch',limited:'busy periods only'})[s.pattern]+'</p>'+
   plan.bands.map(([, ,label],k)=>'<div class="gmBand">'+label+'<b>'+(intervals[k]?intervals[k]+' min':'No trips')+'</b></div>').join('')+
   '<p>Dallas time · '+(stop?'Departures here':'Departures from '+esc(r.trip.from[1]))+'</p>'+
   '<div class="gmTimes">'+series.map(t=>'<span>'+t+'</span>').join('')+'</div>'+
   '<p>'+plan.note+' D77 constrains fleet size only. Frequency, starting offsets and hours are assumptions. Times assume '+s.mph+' mph between stops and 15 seconds per stop. Exact trips, overnight service and holiday changes are unknown.</p></details>'+
   (stop?'':'<label>Choose a departure<select data-sunday="'+r.n+'">'+starts.map((t,k)=>
    '<option value="'+k+'"'+(k===i?' selected':'')+'>'+series[k]+' → '+formatTime(t+duration)+'</option>').join('')+
    '</select></label><p>Arrival · '+esc(r.trip.to[1])+' · <b data-clock="'+calls.length+'">'+formatTime(starts[i]+duration)+'</b></p><small>Estimated times appear in the stop list. Playback runs separately.</small>')+'</section>'
 }
 function callTime(r,i){
  const s=timetable(r)
  if(!s)return ''
  const k=selectedRun(r,s)
  return '<b data-clock="'+i+'">'+formatTime(s.starts[k]+s.calls[i])+'</b> · '
 }
 root.addEventListener('change',e=>{
  const n=e.target.dataset?.sunday
  if(n==null)return
  const r=allRoutes.find(x=>String(x.n)===n)
  selectedRuns.set(runKey(r),Number(e.target.value))
  const s=timetable(r)
  for(const el of info.querySelectorAll('[data-clock]')){
   el.textContent=formatTime(s.starts[Number(e.target.value)]+(s.calls[Number(el.dataset.clock)]??s.duration))
   if(el.animate&&motionOK())el.animate([{opacity:.3},{opacity:1}],{duration:180})
  }
 })
 function stopList(r){
  return '<strong>Modeled stops · '+r.calls.length+'</strong>'+
   '<p>'+r.downtown.length+' Downtown · '+(r.calls.length-r.downtown.length)+' outside Downtown. Distances from '+esc(r.trip.from?.[0]||'the start')+'.</p>'+
   r.calls.map((s,i)=>button('data-go="'+s.n+'" class="gmCall"',esc(s.name)+'<small>'+callTime(r,i)+
    (s.at==null?'':(s.at/5280).toFixed(2)+' mi · ')+(s.parent.extension?(s.ref==='42'||s.ref==='43'?'Transfer area · estimate':'Estimated'):s.feeder?'1942 transfer reference · estimated':s.outer?'Estimated':'Downtown model')+'</small>')).join('')
 }
 const tramButton=(r,label,leg)=>button('data-tram="'+r.line+'"'+(leg==null?'':' data-leg="'+leg+'"'),label)
 const tramMenu=()=>button('data-gm="fleet"','Transit fleet · 35 signs →')+button('data-gm="streetcars"','All streetcar routes →')+button('data-gm="coaches"','Bus &amp; trolley coach routes →')
 function tramLinks(f){
  if(f.extension)return tramButton(f,'Run full line →')
  if(f.test){
   const t=f.test
   return (['27','31'].includes(String(f.line))?'<p class="gmAuditNote">Earlier stop study. The fleet revises this route near Dealey Plaza.</p>'+button('data-fleet="'+f.line+'"','Inspect revised alignment →'):'')+
    (['16','17','18'].includes(String(f.line))?'<p class="gmAuditNote">Earlier through-run. Ervay now continues to Colonial at Emery. The eastern branches are separate.</p>':'')+tramButton(f,f.trip.error?'Review interruption →':'Run full line →<small>'+(f.trip.length/5280).toFixed(2)+' mi · '+f.calls.length+' stops</small>')
  }
  if(f.type==='stop'&&(f.parent.test?.stops||f.parent.extension)){
   const n=f.parent.calls.indexOf(f)
   return tramButton(f.parent,'Trace '+(n===f.parent.calls.length-1?'arrival':'departure')+' on line '+f.parent.line+' →',Math.min(n,f.parent.calls.length-2))
  }
  if(!['street','rail'].includes(f.type))return ''
  const lines=routes.filter(r=>(r.trip.links||r.test.links)?.some(l=>l.id===f.id))
  return lines.length?'<strong>Modeled transit lines</strong>'+lines.map(r=>tramButton(r,esc(r.name)+' →')).join(''):''
 }
 function streetcarView(line,leg,coaches=false,priorTrain=null){
  const r=allRoutes.find(f=>String(f.line)===String(line)),t=r?.test
  if(r)coaches=!r.tram
  const services=allRoutes.filter(f=>f.tram!==coaches)
  fade()
  clear()
  visible.street=visible.route=visible.recovered=visible.network=visible.rail=true
  compare=visible.print=visible.coverage=focus=progress=false
  update()
  selected={type:'streetcar',parent:r}
  const good=(coaches?coachTests:streetTests).filter(t=>!index.get(t.id).trip.error)
  const mi=n=>(n/5280).toFixed(2)+' mi'
  const title='<strong>'+(r?r.mode:coaches?'Bus &amp; trolley coach':'Streetcar')+' tests · Citywide</strong>'
  const size=()=>{if(W<=700)info.style.maxHeight='30%'}
  if(!r){
   const stops=services.reduce((n,r)=>n+r.calls.length,0)
   const record=!coaches&&index.get('record-south-young')
   panel(title+'<h2>'+(coaches?'Buses &amp; trolley coaches':'Streetcar corridors')+'</h2>'+
    '<div class="gmReach"><span><b>'+services.length+'</b>destination signs</span><span><b>'+stops+'</b>stop visits</span></div>'+
    '<p>'+(coaches?'Follow 15 bus and two trolley coach estimates. Overhead wire remains unverified.':'Run a streetcar between neighborhoods.')+' Numbers identify destinations. Stops, terminals and schedules are estimates. Trial signs are optional.</p>'+
    (record?button('data-go="'+record.n+'"','Record south of Young →<small>Restored street · '+good.filter(t=>index.get(t.id).trip.links.some(l=>l.id===record.id)).length+' routes</small>'):'')+
    '<strong>Choose a line</strong>'+services.map(f=>tramButton(f,esc(f.name)+(trialSigns.includes(+f.line)?' · Trial':'')+(coaches?' · '+f.mode:'')+' →<small>'+(f.trip.error?'Review interruption':esc(f.trip.from[0])+' → '+esc(f.trip.to[0])+' · '+mi(f.trip.length))+'</small>')).join(''))
   size()
   return move(fit(services,true),560)
  }
  const route=button('data-go="'+r.n+'"','View route '+r.line+' &amp; all stops →')
  const heading=title+'<h2>'+esc(r.name)+'</h2>'
  const trip=r.trip
  if(trip.error){
   panel(heading+'<p class="gmAuditNote">'+esc(trip.error)+'</p>'+route+tramMenu())
   size();return move(fit([r],true),520)
  }
  const {turns,links,feet}=t||{},stops=r.calls
  const n=Number(leg)
  if(Number.isInteger(n)&&n>=0&&n<stops.length-1){
   const a=stops[n],b=stops[n+1],last=n===stops.length-2
   const path=[streetcarPose(trip,a.at).xy,...trip.track.filter(p=>p[2]>a.at&&p[2]<b.at),streetcarPose(trip,b.at).xy]
   selected.run=path
   const xs=path.map(p=>p[0]),ys=path.map(p=>p[1])
   panel('<strong>Line '+r.line+' · Leg '+(n+1)+' of '+(stops.length-1)+' · '+Math.round(b.at-a.at)+' ft</strong>'+
    '<div class="gmLeg">'+esc(a.name)+'<br>→ '+esc(b.name)+'</div>'+
    '<div class="gmStep">'+tramButton(r,n?'← Previous':'← Full line',n?n-1:null)+tramButton(r,last?'Full line →':'Next →',last?null:n+1)+'</div>'+
    '<p>'+esc((a.outer||b.outer)?'Estimated neighborhood stop placement.':'Downtown stop model.')+'</p>'+
    tramButton(r,'Full trace · '+esc(r.name)+' →')+button('data-go="'+stops[n+1].n+'"','Inspect arrival stop →')+tramMenu())
   size()
   return move(fit([{box:[Math.min(...xs)-50,Math.min(...ys)-50,Math.max(...xs)+50,Math.max(...ys)+50]}],true),510)
  }
  const sections=r.extension?[]:corridorSections(trip.links)
  const sequence=r.extension?[]:[links[0].street,...turns.map(k=>k.to)]
  selected.train={trip,station:priorTrain?.station||0,playing:false}
  panel(heading+dateTabs()+'<div class="gmJourney"><div>'+esc(trip.from[0])+' → '+esc(trip.to[0])+'</div>'+
   '<div class="gmTrack"><input aria-label="'+r.mode+' position" type="range" id="gmSeek" value="0" min="0" max="1000"><output id="gmReadout">0.00 / '+mi(trip.length)+'</output></div>'+
   '<div class="gmNext" id="gmNext"></div><div class="gmStep">'+button('data-gm="ride"','Run '+r.mode.toLowerCase())+button('data-gm="locateCar"',coaches?'Locate':'Find car')+button('data-gm="whole"','Fit line')+'</div></div>'+
   (!r.extension&&corridorNotes[r.line]?'<p class="gmAuditNote">'+esc(sections.map(s=>s.name).join(' → '))+'</p>':'')+
   ([17,18].includes(+r.line)?'<p>Record is the limit of this reconstruction. The onward car working in March is unknown.</p>':'')+
   (trip.returning?'<p>Dashed lines show the estimated empty return. No extra scheduled trip.</p>':'')+
   '<p>'+esc(trip.from[1])+' → '+esc(trip.to[1])+'.</p>'+
   (r.extension?'<p class="gmAuditNote">Estimated route · ':'<p class="gmAuditNote">Estimated route · D35, May 1942. ')+esc(trip.note)+' Playback is accelerated. Pauses are illustrative. Exact service remains open.</p>'+reviewChanges(r.line,trip.length)+scheduleBoard(r)+
   (r.extension?'<details><summary>How stops were placed</summary><p>Modeled near mapped crossings, usually 65 ft before the junction. The express trial uses wider spacing. No stops are assigned on the Trinity viaducts.</p>'+
     (terminalContext[r.line]?'<p>D35 · May 1942. '+esc(terminalContext[r.line])+' The exact connection and service days are unknown.</p>':'')+
     '<p>No confirmed stop list or weekend running sheet.</p></details>':
   '<details><summary>Inspect full corridor · '+sections.length+' streets</summary>'+sections.map(s=>
     '<details><summary>'+esc(s.name)+' · '+Math.round(s.feet)+' ft</summary>'+s.links.map(l=>button('data-go="'+index.get(l.id).n+'"',esc(l.street)+' · '+Math.round(l.end-l.start)+' ft<small>'+esc(l.rail?'Exclusive railway':l.id)+'</small>')).join('')+'</details>').join('')+'</details>')+
   '<details><summary>All '+stops.length+' stops in travel order</summary>'+stopList(r)+'</details>'+
   '<div class="gmStep">'+tramButton(r,'Step through '+(stops.length-1)+' legs →',0)+'</div>'+
   (r.extension?'<p>Connected in travel order. Stops are estimated.</p>'+route+button('data-fleet="'+r.line+'"','Follow the transit fleet →')+tramMenu():
   '<p>Connected in travel order.</p><details><summary>Original Downtown stop survey</summary><p>Archived for comparison. The current run and its stops are listed above.</p><p>'+esc(sequence.join(' → '))+'</p><div class="gmAudit"><span><b>'+mi(feet)+'</b>street path</span><span><b>'+r.stops.length+'</b>stops</span><span><b>'+turns.length+'</b>'+(turns.length===1?'turn':'turns')+'</span></div>'+
   '<p>Original Downtown stops fall within 40 ft of their street centerline.</p>'+
   (t.stops.some(s=>s.outsideRoad)?'<p>'+t.stops.filter(s=>s.outsideRoad).length+' stop points lie beyond the provisional roadway edge. Review curb access separately.</p>':'')+
   '<p class="gmAuditNote">'+esc(t.note||(r.mode==='Trolley coach'?'Trolley wire and pole clearance remain untested.':'Downtown stop positions follow the existing model.'))+' This test measures street access only.</p></details>'+
   route+tramMenu()+
   '<details><summary>Inspect street segments</summary>'+links.map(l=>button('data-go="'+index.get(l.id).n+'"',esc(l.street)+' · '+Math.round(l.end-l.start)+' ft<small>'+esc(l.id)+'</small>')).join('')+'</details>'+
   '<details><summary>Choose a leg</summary>'+stops.slice(1).map((s,i)=>tramButton(r,esc(stops[i].name)+' → '+esc(s.name),i)).join('')+'</details>'))
  const train=selected.train
  info.querySelector('#gmSeek').oninput=e=>{
   if(selected?.train!==train)return
   train.hold=0
   train.station=trip.length*(Number(e.target.value)/1000)
   train.playing=false
   paintCar(train)
  }
  size()
  if(priorTrain)paintCar(train)
  else move(fit([r],true),560)
 }
 // Count only the mileage-ranked repairs in this comparison.
 function mileageReview(key,detail=false){
  const {repairs}=phaseMap.reach
  const ranked=repairs.slice().sort((a,b)=>b[auditMode]-a[auditMode])
  const job=key?ranked.find(j=>j.key===key):ranked[0]
  if(!job)return
  const rank=ranked.indexOf(job)
  const trip=benchmark.test(auditMode)
  const mi=feet=>(feet/5280).toFixed(2)
  const gains=auditMode==='walk'&&job.walking||job.gained
  const area=gains.ids.map(id=>index.get(id).paths[0]).concat(gains.clips.map(([,pts])=>pts))
  if(!selected)fade()
  clear()
  focus=progress=compare=visible.coverage=visible.print=false
  visible.street=visible.recovered=visible.network=true
  update()
  selected={type:'mileage',job,area,detail}
  const selectRepair=(j,text)=>button('data-repair="'+j.key+'"',text)
  const metric=mi(repairs.reduce((sum,r)=>sum+r[auditMode],0))
  const strip='<div class="gmReach"><span><b>+'+metric+' mi</b> gained</span><span><b>'+mi(trip.feet)+' mi</b> at baseline review</span></div>'
  panel('<strong>Street repairs · '+(rank+1)+' of '+ranked.length+'</strong><h2>'+esc(job.name)+'</h2>'+
   '<div class="gmGain"><b>+'+mi(job[auditMode])+' mi</b><span>newly reachable</span></div>'+
   '<div class="gmStep">'+selectRepair(ranked.at(rank-1),'← Previous')+
    button('data-gm="repairZoom" aria-pressed="'+detail+'"',detail?'Full area':'Zoom in')+
    selectRepair(ranked[(rank+1)%ranked.length],'Next →')+'</div>'+
   '<p class="gmSwatches"><span>Reconnected streets</span><span>Repair</span></p>'+
   '<p>'+esc(job.note)+'</p><small>Estimated · '+esc(job.source)+'</small>'+
   '<h3>From Pacific at Houston</h3>'+modeButtons()+strip+
   '<p>Each gain includes the repaired stretch and streets it opened. Linked repairs count together. Both tests assume two-way travel. Sidewalks and turning rules still need review.</p>'+
   '<h3>Ranked by miles gained</h3><div class="gmRank">'+
   ranked.map((j,i)=>button('data-repair="'+j.key+'" aria-current="'+(i===rank)+'"',
    '<span>'+esc(j.name)+'</span><b>+'+mi(j[auditMode])+'</b>')).join('')+'</div>'+
   button('data-gm="routesCheck"','View route tests →'))
  if(W<=700)info.style.maxHeight='34%'
  const paths=detail?job.runs:job.runs.concat(area)
  const pts=paths.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  const pad=detail?80:210
  move(fit([{box:[Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad]}],true),600)
 }
 function modeButtons(){
  return '<div class="streetModes">'+[['drive','Vehicle'],['walk','Walking']].map(([value,label])=>
   button('data-mode="'+value+'" aria-pressed="'+(value===auditMode)+'"',label)).join('')+'</div>'
 }
 function routeReview(site=0){
  if(!selected)fade()
  clear();focus=progress=compare=visible.coverage=visible.print=false
  visible.street=visible.recovered=visible.network=true
  update()
  const crossing=phaseMap.edits.crossings[site]
  const roads=crossing.ids.map(k=>index.get(k))
  const runs=roads.map(r=>r.paths[0])
  if(site===0){
   for(const key of ['young-wood','wood-jackson','jackson-commerce','commerce-main','main-elm','elm-pacific']){
    runs.push(index.get('dt-houston-'+key).paths[0])
   }
  }
  if(site===2)runs[0]=runs[0].slice(-5)
  selected={type:'checkRoute',site,runs,outside:crossing.outside}
  const counts=network.stats,trip=network.test(auditMode)
  const districtList=trip.districts.filter(d=>d.inside)
  const nearby=districtList.filter(d=>d.near).length
  const stats=[['In-city street groups',counts.groups],['Local connections added',phaseMap.joins.length],['Open ends to classify',phaseMap.audit.openEnds],['Within 80 ft',phaseMap.audit.nearEnds]]
  const links=phaseMap.edits.crossings.map((c,i)=>i===site?'':button('data-site="'+i+'"',esc(c.name)+' →')).join('')
  panel('<strong>Reference network · Street connections</strong><h2>'+esc(crossing.name)+'</h2>'+
    (site===0?'<p>Pacific at Houston to the Oak Cliff approach. The highlighted corridor connects across the Trinity.</p>'+
     modeButtons()+
     '<div class="gmAudit"><span><b>'+(trip.out/5280).toFixed(2)+' mi</b>outbound</span><span><b>'+(trip.back/5280).toFixed(2)+' mi</b>return</span><span><b>'+trip.share+'%</b>in reach</span></div>'+
     '<p class="gmAuditNote">Share of eligible street mileage reachable from Pacific. '+(auditMode==='drive'?'Excludes narrow paths and pedestrian links.':'Tests street continuity on foot. Sidewalks and safe crossings still need review.')+' Drive uses the plaza directions. Other links assume two-way access. Group counts use the earlier inventory.</p>':'')+
    tramMenu()+button('data-gm="mileage"','Street repairs · miles gained →')+
   '<p>'+esc(crossing.note)+'</p><h3>Review another corridor</h3>'+links+
    button('data-gm="streetNetwork"','North Houston loop →')+
    '<h3>Citywide review · Open</h3><dl class="phaseRows">'+stats.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v.toLocaleString('en-US')+'</dd></div>').join('')+'</dl>'+
    '<details><summary>District checks · '+nearby+' of '+districtList.length+'</summary><p>A check looks for a connected junction within a quarter mile of the district locator. It does not measure coverage of the district.</p>'+
     trip.districts.map(d=>button((d.inside?'data-cell':'data-locator')+'="'+d.cell+'"',esc(d.name)+'<small>'+(!d.inside?'Outside study area':d.near?'Connected junction nearby':'Check local access')+'</small>')).join('')+'</details>'+
    '<details><summary>Review local connections</summary>'+phaseMap.joins.map(j=>button('data-go="'+index.get(j.id).n+'"',esc(j.name)+'<small>'+esc(index.get(j.id).sub)+'</small>')).join('')+'</details>'+
    '<p>Grade holds keep some links separate. Open ends include real terminals, city edges and survey gaps. Street placement remains provisional.</p>'+
    button('data-gm="coverage"','Browse the city grid →'))
  if(W<=700)info.style.maxHeight='30%'
  const pts=runs.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  move(fit([{box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}],true),560)
 }
 function inspectNetwork(previous){
  if(!selected)fade()
  clear()
  focus=progress=compare=visible.coverage=visible.print=false
  visible.street=visible.recovered=true
  update()
  selected={type:'circuit',previous}
  const counts=network.stats
  panel('<strong>Street network · Reference</strong><h2>North Houston</h2>'+
   '<p>Follow Houston north from Pacific, turn onto McKinney and return by Record. The highlighted streets share junctions at all four corners.</p>'+
   '<div class="gmAudit"><span><b>'+circuit.length.toLocaleString('en-US')+' ft</b>loop</span><span><b>4</b>turns</span><span><b>32 ft</b>Houston</span></div>'+
   button('data-gm="compareHouston" aria-pressed="'+previous+'"',previous?'Hide earlier lines':'Compare earlier lines')+
   '<p class="gmAuditNote">'+(previous?'Dashed red shows the two former GIS estimates. ':'')+'One floating section and a repeated approach were removed. The continuation north of McKinney is held for review near Lamar Viaduct. Its crossing level is uncertain.</p>'+
   button('data-gm="routesCheck"','Across the Trinity · route tests →')+
   '<h3>Explore the loop</h3>'+pilotIds.map(k=>button('data-go="'+index.get(k).n+'"',esc(index.get(k).name)+' →')).join('')+
   '<h3>Across Dallas</h3><dl class="phaseRows">'+
   [['Street links',counts.edges],['Nodes',counts.nodes],['Separate groups',counts.groups],['Open ends',phaseMap.audit.openEnds],['Within 80 ft',phaseMap.audit.nearEnds]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v.toLocaleString('en-US')+'</dd></div>').join('')+'</dl>'+
   '<p>These are provisional connections. An open end can be a real destination. Walking access, traffic rules and crossing levels still need testing.</p>'+
   button('data-gm="coverage"','Browse the city grid →'))
  if(W<=700)info.style.maxHeight='30%'
  move(fit([{box:[-2890,-2520,-2250,-935]}],true),560)
 }
 function streetDetails(f){
  if(f.type!=='street'||f.context)return ''
  const neighbors=network.connections(f.id).filter(n=>phaseStreetPaths(n,references()).length)
  for(const {trip} of routes){
   for(const [i,l] of (trip.links||[]).entries())if(l.id===f.id){
    for(const other of [trip.links[i-1],trip.links[i+1]]){
     const n=index.get(other?.id)
     if(n&&n!==f&&!neighbors.includes(n))neighbors.push(n)
    }
   }
  }
  const onLoop=pilotIds.includes(f.id)
  return (onLoop?button('data-gm="streetNetwork"','Inspect the North Houston loop →'):'')+
    (neighbors.length?'<details><summary>Connecting sections · '+neighbors.length+'</summary><p>Estimated junctions. Access remains under review.</p>'+
      neighbors.map(r=>button('data-go="'+r.n+'"',esc(r.name)+'<small>'+esc(r.sub)+'</small>')).join('')+'</details>':
     '<p class="gmAuditNote">No in-city connection is mapped for this section.</p>')
 }
 let compare=false
 const tapers=phaseMap.edits.tapers
 const routeDashed=f=>trialSigns.includes(+f.line)
 const stopSuffix=stop=>stop.outer?' · Estimated':''
 const tipName=f=>f.type==='gis'?f.name+' · Modern GIS':f.name
 const comparing=()=>compare&&!progress&&!focus
 function compareButton(){
  const b=control('compare')
  b.hidden=progress||focus
  b.setAttribute('aria-pressed',comparing())
  b.textContent=comparing()?(visible.removed?'All modern streets':'Phase 0 · unverified'):'Compare GIS'
  $('#gmStudy').hidden=progress||focus
  $('#phaseToggle').hidden=control('coverage').hidden=progress||focus
  $('#gmCoverageCheck').checked=visible.coverage
  for(const k of ['study','corridors','removed','print','narrow']){
   const input=$('#gmStudy').querySelector('[data-show="'+k+'"]')
   if(input)input.checked=k==='study'?compare:visible[k]
  }
 }
 function cityView(){
  clear()
  visible.limits=true
  move(fit([reference]),620)
 }
 const status=f=>mapStates[f.assessment.state][0]
 const references=()=>visible.archive||['checkRoute','circuit','mileage'].includes(selected?.type)
 const chip=f=>'<span class="gmStatus"><i style="background:'+status(f)+'"></i>'+mapStates[f.assessment.state][1]+'</span>'
 function initializeView(){
   if(root.hasAttribute?.('data-review-city')){
    compare=false;visible.corridors=false;visible.route=false
    ;[cx,cy,scale]=fit([reference])
   }else [cx,cy,scale]=home()
   compareButton()
 }
 function drawBase(){
  const printing=visible.print&&!progress&&!focus
  paper.setAttribute('class',printing?'on':'')
  if(printing&&paper.getContext){
   if(!printMap){printMap=makeBasemap();printMap.ready(queue)}
   const k=Math.min(2,window.devicePixelRatio||1)
   if(paper.width!==Math.round(W*k)||paper.height!==Math.round(H*k)){
    paper.width=Math.round(W*k);paper.height=Math.round(H*k)
   }
   const ctx=paper.getContext('2d')
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,paper.width,paper.height)
   printMap.paint(ctx,{cx:cx*.3048,cy:cy*.3048,s:scale/.3048,k,w:W,h:H,opacity:1,auto:true})
  }
  reference.draw(cx,cy,scale,W,H,visible.limits,comparing(),focus,visible.shade,visible.unnamed,visible.corridors&&!progress&&!focus,visible.removed,visible.narrow)
  const estimates=$('#gmEstimates')
  if(visible.autoStreet&&!progress&&!focus){
   if(!estimates.dataset.loaded){
    const rows=cityScans.flatMap(g=>g.rows)
    estimates.querySelectorAll('path').forEach((p,i)=>p.setAttribute('d',censusPath(rows.filter(r=>r[1]===i+2))))
    estimates.dataset.loaded='yes'
   }
   estimates.setAttribute('transform','translate('+(W/2-cx*scale)+' '+(H/2-cy*scale)+') scale('+scale+')')
   estimates.setAttribute('opacity','1')
  }else estimates.setAttribute('opacity','0')
  return grid.draw(cx,cy,scale,W,H)
 }
 function drawOverlays(highlight){
  if(selected?.type==='mileage'&&visible.street&&visible.network){
   const {area,job}=selected
   const line=(p,ink,size)=>'<path d="'+path(p.map(screen))+'" stroke="'+ink+'" stroke-width="'+size+'"/>'
   for(const p of area)highlight.push(line(p,'#00675d',scale<.05?2.4:4))
   for(const p of job.runs){
    highlight.push(line(p,'#fff9e9',8),line(p,'#ab3f1c',4.5))
    const [x,y]=screen(p[Math.floor(p.length/2)])
    if(scale<.12)highlight.push('<circle cx="'+x+'" cy="'+y+'" r="5" fill="#ab3f1c" stroke="#fff9e9" stroke-width="2"/>')
   }
  }
  if(selected?.type==='checkRoute'&&visible.street){
   const mark=(p,dash)=>'<path d="'+path(p.map(screen))+'" stroke="'+(dash?'#90441d':'#00675d')+'" stroke-width="4" stroke-dasharray="'+(dash?'7 6':'none')+'"/>'
   for(const p of selected.runs)highlight.push(mark(p,false))
   if(selected.outside)highlight.push(mark(selected.outside,true))
  }
  if(selected?.type==='circuit'&&visible.street&&visible.recovered){
   const run=(p,color,weight,dash='')=>'<path d="'+path(p.map(screen))+'" stroke="'+color+'" stroke-width="'+weight+'" stroke-dasharray="'+dash+'"/>'
   for(const p of circuit.runs)highlight.push(run(p,'#fffdf6',7),run(p,'#00675d',4))
   for(const p of circuit.corners){
    const [x,y]=screen(p)
    highlight.push('<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="#fffdf6" stroke="#00675d" stroke-width="3"/>')
   }
   if(selected.previous)for(const p of Object.values(phaseMap.prior))highlight.push(run(p,'#fff6e4',6,'6 5'),run(p,'#ae3725',3.5,'6 5'))
  }
  if(selected?.type==='gis'&&comparing())highlight.push('<path d="'+selected.paths.map(r=>path(r.map(screen))).join('')+'" stroke="#0b5a80" stroke-width="5"/>')
  if(visible.route&&selected?.type==='fleet'){
   const f=selected
   if(visible.street&&visible.recovered)for(const link of fleetGeometry.links){
    if(f.line?!link.lines.includes(f.line.n):!link.lines.some(n=>includesSign(n,f.full)))continue
    const d=path(link.points.map(screen))
    highlight.push('<path data-fit="'+link.id+'" d="'+d+'" stroke="#d79427" opacity=".8" stroke-width="'+(f.line?8:4)+'"/>')
   }
   for(const l of operatingLines){
    if(f.line?(f.line!==l&&!(f.unit&&l.n===f.line.pair)):!includesSign(l.n,f.full))continue
    if(l.trip.returning)highlight.push(returnTrace(l.trip,fleetColor(l)))
    const d=path(l.trip.track.map(screen))
    highlight.push('<path d="'+d+'" stroke="'+fleetColor(l)+'" opacity="'+(f.line ? .88:.48)+'" stroke-width="'+(f.line?4:2)+'" '+(l.trial?'stroke-dasharray="7 4"':'')+'/>')
   }
  }
 }
 function collectLabels(candidates){
  if(comparing()&&visible.labels&&scale>.08)reference.labels(screen,candidates)
 }
 function drawTrip(highlight){
  if(selected?.type==='streetcar'&&selected.run&&visible.route){
   const pts=selected.run.map(screen),d=path(pts)
   highlight.push('<path d="'+d+'" stroke="#fff9e9" stroke-width="9"/><path data-trace="streetcar" d="'+d+'" stroke="#00675d" stroke-width="5"/>')
   for(const [x,y] of [pts[0],pts.at(-1)])highlight.push('<circle cx="'+x+'" cy="'+y+'" r="5" fill="#fff9e9" stroke="#00675d" stroke-width="3"/>')
   if(!flight&&motionOK())highlight.push('<circle r="5" fill="#a23420" stroke="#fff9e9" stroke-width="2"><animateMotion dur="1.8s" fill="freeze" path="'+d+'"/></circle>')
  }
 }
 function paintVehicles(){
  if(selected?.type==='fleet'&&visible.route)paintFleet(selected)
  if(selected?.train&&visible.route)paintCar(selected.train)
 }
 function tap(down){
  if(down?.unit&&selected?.type==='fleet'){
   const b=selected.day.fleet[down.unit-1],p=fleetAt(b,selected.time)
   if(p)openFleet(p.line.n,selected.full,b.id)
  }else if(down){if(selected?.type!=='fleet'){if(down.f)pick(down.f,false);else clear()}}
 }
 /*:surface*/
 // Keep the moving vehicle separate from the expensive map redraw.
 const carIcon='<g id="gmVehicle" pointer-events="none"><rect x="-23" y="-5" width="46" height="10" rx="4.5" fill="#123a33" stroke="#fff9ea" stroke-width="2"/><rect x="-16" y="-3" width="32" height="6" rx="2" fill="#dcab53"/><path d="M-8-3v6M0-3v6M8-3v6" stroke="#123a33"/><circle cx="19" r="2" fill="#fff9ea"/></g>'
 function paintCar(car){
  const {trip,station}=car
  const pose=streetcarPose(trip,station),[x,y]=screen(pose.xy)
  const vehicle=canvas.querySelector('#gmVehicle')
  vehicle?.setAttribute('transform','translate('+x+' '+y+') rotate('+pose.heading+') scale('+Math.max(.62,scale)*(trip.mode==='Streetcar'?1:.76)+(trip.mode==='Streetcar'?'':' '+Math.max(.62,scale)*.85)+')')
  const seek=info.querySelector('#gmSeek')
  if(!seek)return
  const next=info.querySelector('#gmNext')
  const call=trip.calls.find(s=>s.at>=station-.001)
  const label=call?((Math.abs(station-call.at)<.01?'At ':'Next · ')+call.ordinal+' / '+trip.calls.length+' · '+call.name):
   (station>=trip.length?'Arrived · ':'Terminus · ')+trip.to[0]
  if(next&&next.textContent!==label)next.textContent=label
  seek.value=Math.round(1000*station/trip.length)
  info.querySelector('#gmReadout').textContent=(station/5280).toFixed(2)+' / '+(trip.length/5280).toFixed(2)+' mi'
  info.querySelector('[data-gm="ride"]').textContent=car.playing?'Pause':station>=trip.length?'Replay':station?'Resume':'Run '+trip.mode.toLowerCase()
 }
 function tickCar(car,now){
  car.frame=0
  if(!car.playing||car!==selected?.train||canvas.isConnected===false)return
  if(!visible.route||canvas.closest?.('[hidden]')){car.playing=false;paintCar(car);return}
  const elapsed=clampMap(now-car.last,0,100)
  car.last=now
  // 1,300 ft/s at overview, slower during close inspection.
  if(!flight)advanceTransit(car,elapsed,Math.min(1300,100/scale))
  if(car.station>=car.trip.length)car.playing=false
  paintCar(car)
  if(car.playing)car.frame=requestAnimationFrame(t=>tickCar(car,t))
 }
 function clear(){grid.reset();if(selected)fade();info.hidden=menu.hidden=tip.hidden=true;selected=null;input.value='';control('layers').setAttribute('aria-expanded',false);queue()}
 function panel(html){
  menu.hidden=true;control('layers').setAttribute('aria-expanded',false)
  if(!info.hidden&&info.animate&&motionOK())info.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})
  info.style.maxHeight="";info.innerHTML=close+html;info.hidden=false;info.scrollTop=0
 }
 function update(){
  control('about').innerHTML='Dallas <i>·</i> March 2, 1947 <span>'+(references()?'Street references':'Phase 0')+'</span>'
  for(const [k,v] of Object.entries({focus,explore:!progress,progress}))control(k).setAttribute('aria-pressed',v)
  control('focus').hidden=progress
  if((selected?.type==='gis'||input.value)&&!comparing()||((focus||progress)&&info.innerHTML?.includes('phaseRows')))clear()
  compareButton()
  if(!menu.hidden){
   const box=$('#gmChoices').querySelector('[data-show="route"]')
   if(box)box.checked=visible.route
  }
  key.hidden=!progress&&!focus
  key.innerHTML=progress?mapStates.map(([color,name])=>'<span><i style="background:'+color+'"></i>'+name+'</span>').join(''):
   focus?allRoutes.map(r=>button('data-go="'+r.n+'" style="background:'+r.color+'" title="'+esc(r.name)+'" aria-label="'+esc(r.name)+'"',r.line)).join(''):''
  if(selected&&!['checkRoute','circuit','mileage','streetcar','fleet'].includes(selected.type)){describe(selected);if(W<=700)info.style.maxHeight='30%'}
  queue()
 }
 function describe(f){
  if(f.district)return panel('<strong>Water district · probable extent</strong><h2>'+esc(f.name)+'</h2><p>This tract along Maple Avenue appears to have been outside Dallas in March 1947. The City indexed its December 1950 annexation under the district’s name.</p><p>The red outline shows the gap in the Dallas records. The water district was a service district, and its full boundary may have differed.</p><p><a href="https://openjurist.org/110/sw2d/187/dallas-cty-f-w-s-v-mercantile-s" target="_blank" rel="noopener">1937 boundary description ↗</a> · <a href="https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf" target="_blank" rel="noopener">City index, ordinance 4981 ↗</a></p>')
  if(f.type==='municipality')return panel('<strong>Nearby municipality</strong><h2>'+esc(f.name)+'</h2><p>Outside Dallas on March 2, 1947.</p><p>The label marks the approximate town center. The outline shows Dallas jurisdiction only.</p><p>U.S. Census · 1940 and 1950 population tables and 1950 Dallas Vicinity sheets.</p>')
  if(f.type==='gis'){
   if(f.change){
    const [title,why,url]=changes[f.change]
    return panel('<strong>Modern alignment set aside</strong><h2>'+esc(f.name)+'</h2><p>'+esc(f.sub)+' · Segment '+f.seg+'</p><p>'+esc(why)+'</p><p>This decision does not rule out earlier streets. Excluded from progress.</p><a target="_blank" rel="noopener" href="'+esc(url)+'">'+f.change+' · '+esc(title)+' ↗</a>')
   }
   const label={main:'Freeway lanes',ramp:'Freeway ramp or access road',frontage:'Freeway frontage road',connector:'Connecting ramp'}[f.excluded]
   const note=['Insufficient print coverage','Ambiguous print','Too short to compare','Weak print signal','Possible parallel street edges'][f.screenCode]
   const refs=surface.anchors[f.id.slice(4)]||[]
   const evidence=!note?'':'<p><b>1950 Census</b> · '+(f.plate?'Sheet '+snapshot.plates.find(p=>p.id===f.plate).sheet+' · ':'')+note+'. This is an automated comparison, not a street identification.</p>'+(refs.length?'<p>Nearby earlier linework</p>'+refs.filter(id=>index.has(id)).map(id=>button('data-go="'+index.get(id).n+'"',esc(index.get(id).name)+' · '+esc(id))).join(''):'')
   const reason=label?'<p>'+label+' removed from the Phase 0 comparison. Earlier streets may have followed this alignment.</p>':f.review?'<p>Possible connector. Its relationship to a freeway needs checking.</p>':''
   return panel('<strong>'+(label?'Removed road':'Modern GIS · unverified')+'</strong><h2>'+esc(f.name)+'</h2><p>'+esc(f.sub)+' · Segment '+esc(String(f.seg))+'</p><p>'+esc(f.kind)+' · '+esc(f.fcc)+'</p>' +reason+evidence+grid.links(f)+'<p>'+(f.context?'Outside Dallas. ':'')+'Current centerline only. Presence, alignment, name and width on March 2, 1947 remain unconfirmed. Excluded from progress.</p><a target="_blank" rel="noopener" href="https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/'+f.sourceLayer+'">City of Dallas · Roads ↗</a>')
  }
  const conflict=structureStudy.widths[f.id]
  const fitResult=surveyFit[f.id]
  const fitDetails=fitResult?'<strong>Sanborn clearance</strong><p>'+fitResult[0]+' nearby section'+(fitResult[0]===1?'':'s')+'. Closest footprint · '+esc(fitResult[2])+' on sheet '+esc(fitResult[3])+' · '+fitResult[1]+' ft from the centerline.</p><p>'+(fitResult[4]?fitResult[4]+' possible overlap'+(fitResult[4]===1?'':'s')+' with the provisional roadway. Check width and alignment.':'No overlap at the current display width.')+'</p>':f.recovered?'<p>No mapped footprint within 65 ft to check alignment.</p>':''
  const serving=f.parent?[f,...f.platform.members.filter(s=>s!==f)]:[]
  const subtitle=serving.length>1?'Shared stop · Routes '+serving.map(s=>s.parent.line).join(', '):f.sub
  const image=photos.find(p=>byBuilding.has(f.id)&&byBuilding.get(p.site)===byBuilding.get(f.id))
  panel('<strong>'+esc(f.recovered?'Restored street':f.type==='route'?'Transit route':f.type)+'</strong><h2>'+esc(f.name)+'</h2>'+
   (f.calls||serving.length?dateTabs():'')+'<p>'+esc(subtitle)+'</p>'+(f.county?'':chip(f))+'<p>'+esc(f.note)+'</p>'+streetDetails(f)+fitDetails+
   (f.id==='air-D104-cole-01'?'<p><a href="https://texashistory.unt.edu/ark:/67531/metapth1030287/" target="_blank" rel="noopener">View the July 1947 aerial ↗</a></p><p>The park corners place the building about 33 ft from the 1945 roof estimate. The map uses the July image for its shape and location.</p>':'')+
   (conflict?'<p class="gmAuditNote">'+esc(conflict.note)+' '+esc(conflict.next)+'</p><p>Sections · '+esc(conflict.sections.join(', '))+'</p>':'')+
   (f.recovered||fitResult?.[4]||f.part?button('data-gm="walk"','Street restoration →'):'')+
   (f.part?button('data-go="'+(items.find(o=>o.block===f.block&&!o.part&&o.type==='building')?.n??f.n)+'"','View a primary footprint on this block →'):f.block?button('data-record="'+esc(f.id)+'"','Building record →'):'')+
   (image?button('data-photo="'+image.id+'"','Photo reference →'):'')+
   serving.map(s=>button('data-go="'+s.parent.n+'"','View route '+s.parent.line+(serving.length>1?' · '+esc(s.parent.name.split(' · ')[1]):''))).join('')+
   (f.ordinal?'<strong>Stop '+f.ordinal+' of '+f.parent.calls.length+' · '+(f.at/5280).toFixed(2)+' mi</strong><div class="gmStep">'+
    [-1,1].map(d=>{const s=f.parent.calls[f.ordinal-1+d];return s?button('data-go="'+s.n+'"',d<0?'← Previous stop':'Next stop →'):''}).join('')+'</div>':'')+
   (f.type==='route'?button('data-fleet="'+f.line+'"','Compare fleet alignment →'):'')+
   tramLinks(f)+
   (f.calls?scheduleBoard(f)+stopList(f):serving.map(s=>scheduleBoard(s.parent,s)).join(''))+
   (f.checks.length?'<strong>Roadmap checks</strong>'+f.checks.map(c=>button('data-item="'+c.id+'"',esc(f.type==='street'?streetFields.find(s=>s[0]===c.key.split('/')[1])?.[1]||c.name:c.name)+'<small>'+esc([c.evidence,c.build,c.value].filter(Boolean).join(' · '))+'</small>')).join(''):''))
 }
 function pick(f,fly){
  if(f.locator){
   clear()
   const cell=coverage.cells.find(c=>c.id===f.locator)
   panel('<strong>District locator</strong><h2>'+esc(f.name)+'</h2><p>Reference point only. No district boundary is implied.</p>'+
    '<p>Half-mile cell '+cell.id+' · '+cell.streets.length+' street traces, '+(cell.sections+cell.parts+cell.air+cell.plans.length)+' footprint records.</p>'+
    button('data-cell="'+cell.id+'"','Inspect this cell →'))
   move(target(f.center,.085,viewport(true)),520)
   return
  }
  if(f.cell)return grid.open(f.cell)
  grid.reset()
  fade()
  if(f.type==='street'&&!phaseStreetPaths(f,false).length)visible.archive=true
  selected=f;visible[f.type==='municipality'?'labels':f.parent?'route':f.type]=true;input.value=''
  if(f.network){visible.network=true;focus=false}
  if(f.part)visible.parts=true
  if(f.recovered)visible.recovered=true
  describe(f)
  if(W<=700)info.style.maxHeight='30%'
  if(f.type==='municipality'){
   move(target(f.center,f.district ? .09 : .045,viewport(true)),520)
   return
  }
  if((f.network||f.recovered||f.pilot||f.shape&&f.shape!=='point')&&fly){move(fit([f],true),540);return}
  if(f.type==='gis'){
   const to=fit([f],true)
   move(target(f.center,clampMap(to[2],.02,.8),viewport(true)))
   return
  }
  if(f.type==='route'){
   if(fly)move(fit([f],true),560)
   else queue()
   return
  }
  const box=viewport(true)
  if(f.type==='stop'){
   // Go to the boarding point even on a direct SVG hit, without pulling
   // back from a user's closer inspection.
   move(target(f.center,Math.max(1.35,scale),box),490)
  }else if(fly){
   if(f.county)return move(fit([f],true),520)
   const level=f.id==='air-D104-bowl' ? .34:f.regional||f.type==='water' ? .06:f.type==='street' ? .72:1.2
   move(target(f.center,level,box))
  }else{
   const [x,y]=screen(f.center)
   if(W<=700||x<380)move(target(f.center,scale,box),300)
   else queue()
  }
 }
 function find(){
  if(selected?.type==='fleet'){selected=null;queue()}
  const q=searchText(input.value)
  if(!q){clear();return}
  const cellResults=!focus&&!progress&&/^[ew]\d/.test(q)?grid.find(q):''
  if(cellResults)return panel('<strong>Research cells</strong>'+cellResults)
  const results=items.filter(f=>!f.retired&&phaseStreetPaths(f,visible.archive).length&&f.terms.includes(q)&&(!f.platform||f.platform.members.find(s=>s.terms.includes(q))===f)).sort((a,b)=>rank(b)-rank(a))
  if(comparing()){
   const modern=reference.roads.filter(f=>reference.included(f)&&f.terms.includes(q))
   modern.sort((a,b)=>Math.hypot(cx-a.center[0],cy-a.center[1])-Math.hypot(cx-b.center[0],cy-b.center[1]))
   results.push(...modern)
  }
  function rank(f){return (f.line===q||searchText(f.id)===q?5:f.block?.toLowerCase()===q?4:searchText(f.name)===q?3:searchText(f.name).startsWith(q)?2:0)}
  const matches=signReview.map(([name],i)=>[name,i+1]).filter(([name,n])=>q===String(n)||q==='route '+n||q===searchText(name))
  panel(matches.map(([name,n])=>button('data-fleet="'+n+'"','Fleet · '+n+' · '+esc(name))).join('')+'<strong>'+results.length+' results</strong>'+results.slice(0,60).map(f=>button('data-go="'+f.n+'"',esc(f.name)+'<small>'+esc(f.sub+(f.type==='street'&&f.alias?' · '+f.alias:''))+'</small>')).join('')+
    (results.length>60?'<p>First 60 shown. Add an address or section ID to narrow the results.</p>':!results.length?'<p>Try Adolphus, Main or Route 16. Coverage is incomplete.</p>':''))
 }
 input.oninput=find
 input.onkeydown=e=>{if(e.key==='Enter')info.querySelector('[data-go],[data-cell]')?.click()}
 function photo(id){
  const p=photos.find(p=>p.id===id)
  display('<div class="caps">'+esc(p.subject)+' · '+p.id+'</div><h2 id="modalTitle">'+esc(p.title)+'</h2>'+
   (p.image?'<img class="gmFull" alt="'+esc(p.subject+' · '+p.title)+'" src="data:image/jpeg;base64,'+p.image+'">':'')+
   '<p><b>'+esc(p.date)+'</b><br>'+esc(p.credit)+'</p><p>'+esc(p.note)+'</p>'+
   '<p><a href="'+esc(p.url)+'" target="_blank" rel="noopener">Open source ↗</a>'+
   (p.image?' · <a href="https://creativecommons.org/licenses/'+p.license+'/3.0/" target="_blank" rel="noopener">CC '+p.license.toUpperCase()+' 3.0</a> · Unchanged preview':' · Source link only')+'</p>'+
   button('class="plain" data-photo-map="'+p.site+'"','Locate on Game map →'))
 }
 function gallery(){
  for(const embedded of [true,false])$(embedded?'#gmGallery':'#gmArchive').innerHTML=photos.filter(p=>!!p.image===embedded).map(p=>
   button('class="'+(embedded?'gmPhoto':'')+'" data-photo="'+p.id+'"',
    (embedded?'<img alt="" src="data:image/jpeg;base64,'+p.image+'">':'')+'<span><b>'+esc(p.title)+'</b><small>'+esc(' '+p.subject+' · '+p.date)+'</small></span>'+
    (!embedded?'<small>'+p.id+' ↗</small>':''))).join('')
 }
 $('#article').addEventListener('click',e=>{
  const id=e.target.closest('[data-photo-map]')?.dataset.photoMap
  if(id){modal.close();page('game-map');pick(index.get(id),true)}
 })
 $('#photos').onclick=e=>{const id=e.target.closest('[data-photo]')?.dataset.photo;if(id)photo(id)}
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {gm,go,record,photo:id,cell,modern}=b.dataset
  if(b.dataset.fleet&&menu.contains?.(b)){menu.hidden=true;control('layers').setAttribute('aria-expanded',false)}
  if(b.dataset.fleetDate){setDate(b.dataset.fleetDate);return openFleet()}
  if(b.dataset.date)return changeDate(b.dataset.date)
  if(gm==='evidence')return reviewSunday()
  if(b.dataset.scenario!=null)return openFleet(+b.dataset.scenario,+b.dataset.scenario||false)
  if(gm==='fleet'||b.dataset.fleet!=null)return openFleet(Number(b.dataset.fleet||0),selected?.full??(dateKey!=='sun'))
  if(selected?.type==='fleet'){
   const f=selected
   if(gm==='plaza'){
    fade()
    visible.street=visible.network=visible.recovered=true
    visible.route=true
    update()
    return move(fit([{box:[-4310,-980,-1930,410]}],true),540)
   }
   if(gm==='fitFleet')return move(fit(f.line?[f.line]:operatingLines.filter(l=>includesSign(l.n,f.full)),true),540)
   if(gm==='playFleet'){
    if(f.time>=f.day.end)f.time=serviceDates[dateKey].bands[0][0]*60
    f.last=performance.now()
    f.playing=!f.playing
    if(f.playing&&!f.frame)f.frame=requestAnimationFrame(t=>fleetTick(f,t))
    return paintFleet(f)
   }
   if(['focus','progress','explore'].includes(gm))clear()
  }
  if(cell){fade();progress=focus=compare=false;update();return grid.open(cell)}
  if(b.dataset.locator)return grid.locate(b.dataset.locator)
  if(b.dataset.window){
   fade();compare=visible.corridors=false;visible.print=true;grid.printWindow(b.dataset.window);compareButton();return
  }
  if(modern){
   grid.reset();compare=true;visible.coverage=visible.narrow=false;compareButton();reference.prepare()
   const f=reference.roads.find(r=>String(r.oid)===String(modern)&&!r.context)||reference.roads.find(r=>String(r.oid)===String(modern))
   if(f){visible.removed=!!f.excluded;compareButton();return pick(f,true)}
  }
  if(gm==='atlas'){menu.hidden=true;control('layers').setAttribute('aria-expanded',false);control('layers').focus();openStreetAtlas();return}
  if(gm==='pilot'){menu.hidden=true;control('layers').setAttribute('aria-expanded',false);control('layers').focus();openCensusPilot();return}
  if(b.dataset.mode&&['walk','drive'].includes(b.dataset.mode)){
   auditMode=b.dataset.mode
   if(selected?.type==='mileage')return mileageReview(selected.job.key,selected.detail)
   return routeReview()
  }
  if(selected?.train&&['ride','locateCar','whole'].includes(gm)){
   const train=selected.train
   if(gm==='whole')return move(fit([selected.parent],true),520)
   if(gm==='locateCar'){
    train.playing=false;paintCar(train)
    return move(target(streetcarPose(train.trip,train.station).xy,.66,viewport(true)),540)
   }
   if(!visible.route){visible.route=true;update();queue()}
   if(train.station>=train.trip.length){train.station=0;train.hold=0}
   train.playing=!train.playing
   train.last=performance.now()
   paintCar(train)
   if(train.playing&&!train.frame)train.frame=requestAnimationFrame(now=>tickCar(train,now))
   return
  }
  if(b.dataset.tram&&menu.contains?.(b)){menu.hidden=true;control('layers').setAttribute('aria-expanded',false)}
  if(gm==='streetcars'||gm==='coaches'||b.dataset.tram!=null)return streetcarView(b.dataset.tram,b.dataset.leg,gm==='coaches')
  if(gm==='mileage'||b.dataset.repair)return mileageReview(b.dataset.repair)
  if(gm==='repairZoom'&&selected?.type==='mileage')return mileageReview(selected.job.key,!selected.detail)
  if(gm==='routesCheck'||b.dataset.site!=null)return routeReview(Number(b.dataset.site||0))
  if(gm==='streetNetwork'||gm==='compareHouston')return inspectNetwork(gm==='compareHouston'&&!selected?.previous)
  if(gm==='coverage'){compare=visible.corridors=visible.print=visible.removed=false;compareButton();return grid.overview()}
  if(gm==='finishCoverage'){fade();visible.coverage=false;clear();compareButton();return}
  if(go!=null)return pick(String(go).startsWith('g')?reference.roads[go.slice(1)]:items[go],true)
  if(gm==='walk'){
   clear();fade();visible.recovered=visible.street=true
   return panel('<strong>Phase 0 · March 2, 1947</strong><h2>Before the freeways</h2>'+
    '<div class="gmAudit"><span><b>'+recovery.length+'</b>street traces</span><span><b>'+accessories.length+'</b>secondary outlines</span><span><b>'+Object.values(surveyFit).filter(r=>r[4]).length+'</b>width checks</span></div>'+
    '<p>Select a street to inspect its alignment. Open Layers to compare the 1950 Census map or the modern network.</p>'+
    '<p class="gmAuditNote">The traces are estimates for selected corridors. No historical width or access is implied.</p>'+
    button('data-gm="streetNetwork"','North Houston · inspect the loop →')+
    button('data-gm="coverage"','Browse the reconstruction grid →')+
    button('data-go="'+index.get('air-D104-cole-01').n+'"','Cole Park · July 1947 aerial →')+
    button('data-go="'+index.get('d08-17-148-06').n+'"','Hawkins · Sanborn plans →')+
    button('data-go="'+index.get('d08-24-197-05').n+'"','Deep Ellum · Sanborn plans →')+
    button('data-go="'+index.get('air-D104-bowl').n+'"','Cotton Bowl · 1945 aerial →')+
    button('data-go="'+index.get('geo-lake-cliff-park').n+'"','Lake Cliff Park · water & grounds →')+
    button('data-go="'+index.get('east-junius').n+'"','Review residential streets · East Dallas →')+
    button('data-go="'+index.get('B4-R01').n+'"','Inspect an outbuilding · B4 →')+
    '<details><summary>Review flagged street widths</summary>'+Object.entries(surveyFit).filter(([,r])=>r[4]).map(([id,r])=>button('data-go="'+index.get(id).n+'"',esc(index.get(id).name)+' · '+esc(r[2]))).join('')+
    '</details>'+ 
    ['east','north','south'].map((g,i)=>'<h3>'+['Pearl to Deep Ellum','Woodall Rodgers corridor','City Hall and Canton'][i]+'</h3>'+
     recovery.filter(r=>r.group===g).map(r=>button('data-go="'+index.get(r.id).n+'"',esc(r.name)+'<span class="gmSection">'+esc(r.detail.split('.')[0])+'</span>')).join('')).join(''))
  }
  if(gm==='city')return cityView()
  if(gm==='cellPrint'){fade();compare=visible.corridors=false;visible.print=true;visible.coverage=false;compareButton();clear();return}
  if(gm==='compare'){
   compare=!compare
   if(!compare)visible.removed=false
   if(selected?.type==='gis'||input.value)clear()
   compareButton();queue();return
  }
  if(record){page('neighborhoods');visitBlock(index.get(record).block,record);return}
  if(id)return photo(id)
  if(gm==='in'||gm==='out')return zoom(gm==='in'?1.5:1/1.5)
  if(gm==='county'){
   clear();fade();focus=compare=visible.archive=visible.shade=visible.coverage=visible.print=visible.corridors=false
   visible.rail=visible.water=visible.labels=true
   update();return move(fit([countyMap]),620)
  }
  if(gm==='layers'){
   const open=menu.hidden;clear()
   menu.hidden=!open;control('layers').setAttribute('aria-expanded',open)
   const archive=menu.querySelector('[data-show="archive"]')
   if(archive)archive.checked=visible.archive
   $('#gmChoices').innerHTML=Object.keys(names).map(k=>'<label><input type="checkbox" data-show="'+k+'" '+(visible[k]?'checked':'')+'>'+names[k]+'</label>').join('')
   return
  }
  if(gm==='focus'&&!progress){fade();focus=!focus;if(focus)visible.route=true;update()}
  if(gm==='progress'||gm==='explore'){fade();progress=gm==='progress';focus=false;update()}
  if(gm==='home'||gm==='outlook'){clear();move(gm==='home'?home():fit([...features,reference]),540)}
  if(gm==='close')clear()
  if(gm==='about')display('<div class="caps">Game map · Prototype 52</div><h2 id="modalTitle">What’s on the map</h2><p>Choose a number in Layers for stop times and playback. Use the departure date tabs to compare three local service days. Friday and Saturday include all 35 signs for testing. Sunday omits trials 13, 18, 19, 30 and 32 by default. Late trips stay with their departure day. Static map geography remains March 2. Open Five trial routes for evidence and individual tests. The 1942 operator map guides the corridors. Turnarounds and stops remain estimates.</p><p>Phase 0 shows streets used by at least one modeled sign, including adjoining stretches of those streets in the previous study area. Dallas County in Layers fits the estimated railway network and modern water context, hiding the red tint. D622–D625 supply present-day geometry. Rail gaps and river widths are estimated. These layers do not count toward completion. Open Layers → Phase 1 street references for the earlier citywide inventory. Street connection and mileage studies use that reference network.</p><p>Open Layers and choose Transit fleet for simultaneous movements. For individual lines choose Streetcar tests or Bus &amp; trolley coach tests. The 18 runs use estimated outer alignments from the May 1942 operator map and checked Downtown streets. The railway viaduct is reserved for streetcars. Terminal positions, operating pairs, clearances and March 1947 service remain provisional.</p><p>March 2, 1947 is the target date. Phase 0 now focuses on usable streets and walking connections. Building placement is tracked separately. Open Layers and choose Street network to compare North Houston. The Downtown survey supplies footprints and street corridors. Regional observations combine the 1934 map, 1945 aerials, the July 1947 Cole Park photograph and 1950 Census sheets. Gaps indicate missing evidence.</p><p>On estimated streets, contemporary GIS names help you find the corresponding corridor. Select a street to check its source and name status.</p><p>Street widths use modeled curb distances or provisional estimates in feet. Selected parks, rail corridors and crossings have individual evidence notes. The coverage grid in Layers reports survey work separately from build status. Blank land does not imply an empty block.</p><h3>Estimated streets</h3><p>The 1950 city and vicinity sheets guide estimates for March 1947. Modern GIS supplies a centerline and a search name. Street names and widths are provisional. Park Cities lines are lighter. Missing streets, passages and uncertain crossings are still under study. Zoom in to inspect each line or turn on the Census layer to compare the print.</p><h3>Dallas limits · provisional</h3><p>The red outline follows '+phaseZero.stats.counts.add+' additions and '+phaseZero.stats.counts.remove+' removals effective through March 2. Ordinance 3973 is included. Ordinance 4025 took effect March 31. The red shade marks land outside Dallas, including other towns and unincorporated areas. Nearby place names are approximate. No dividing line is assumed between Highland Park and University Park.</p><p>The two pockets by the Fort Worth Cut-Off remain outside Dallas. The drawing closes narrow joins along the road Dallas annexed in 1946. Exact strip ends and the southern edge near Junior Drive need plat verification.</p><p>Named exclusions include a probable portion of Fresh Water Supply District No. 7. Zoom in near Maple Avenue or search for the district to see its history.</p><p>Turn on <b>Unnamed boundaries</b> in Layers to see six tracts in orange. Annexation records support these exclusions, but their exact edges and names remain uncertain. Unsupported gaps and stray lines are omitted. Unshaded land alone does not establish jurisdiction. Street clipping and area totals use the unchanged source geometry.</p><p>The reconstruction measures '+phaseZero.stats.sqmi.toFixed(3)+' square miles. Winter’s January 1 table gives 93.110. The discrepancy remains unresolved. No land was added to match the table.</p><p><a href="https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/Annexations/FeatureServer" target="_blank" rel="noopener">City annexations ↗</a> · <a href="https://deepblue.lib.umich.edu/bitstream/handle/2027.42/156545/0001717.pdf#page=31" target="_blank" rel="noopener">Winter, Table 5 ↗</a></p><p>Place labels · U.S. Census <a href="https://www2.census.gov/library/publications/decennial/1940/population-volume-1/33973538v1ch09.pdf#page=51" target="_blank" rel="noopener">1940 Table 7-D ↗</a>, <a href="https://www2.census.gov/library/publications/decennial/1950/population-volume-1/vol-01-46.pdf#page=19" target="_blank" rel="noopener">1950 Dallas County ↗</a> and the Dallas Vicinity sheets.</p><h3>Street and footprint study</h3><p>Reconstructed approaches use the 1934 Public Works map and Census sheet 8. The <a target="_blank" rel="noopener" href="https://www.loc.gov/item/sanborn08492_013/">Sanborn volume ↗</a> includes corrections through May 1950. The existing Downtown survey covers 82 blocks. Accessory structures and open shelters are approximate components. No extra completion checks were added.</p><h3>Phase 0 · Street comparison</h3><p>Compare GIS shows unverified modern <a href="https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer" target="_blank" rel="noopener">Dallas street records ↗</a> in blue. The Park Cities appear lighter. We set aside '+removedCount+' freeway, ramp and frontage segments across both areas. We also set aside '+Object.keys(surface.later).length+' modern surface segments at reviewed sites, including City Hall and Victory Park. Turn on <b>Show removed roads</b> to see and search them as dashed lines.</p><p><b>Freeway corridors</b> shows the purple areas to check against period maps for streets that were cut or lost. They follow the removed lines with search margins of 24 to 85 feet. They do not establish historical widths, demolition limits or replacement streets.</p><p>Use the 1950 Census map to compare printed blocks and roads. Hide weak and unresolved matches to keep only candidates near earlier lines or paired print edges. Short runs, print gaps and conflicting marks require inspection. A possible match is not proof. Other connectors still need research. Tap a line at close zoom or search by street or GIS number. Modern comparisons stay out of progress totals and disappear in Progress and Transit-focus.</p><p>Numbers mark the ends of modeled transit segments. Zoom in for stops. Outside the original Downtown sections, locations are estimates at mapped approaches. The operator’s May 1942 transfer directions give historical context. Neither a symbol nor a simulated pause establishes March 1947 boarding rights. Transit-focus separates services by color.</p><p>Progress measures research and construction together. A finished search may include justified estimates. Only an explicit maintainer review can mark work approved.</p>'+mapStates.map(([c,n])=>'<p class="gmStatus"><i style="background:'+c+'"></i>'+n+'</p>').join(''))
 })
 menu.onchange=e=>{
  fade()
  const k=e.target.dataset.show
  if(k==='coverage'){
   visible.coverage=e.target.checked
   if(!visible.coverage)clear()
   compareButton();queue();return
  }
  if(k==='study')compare=e.target.checked
  else visible[k]=e.target.checked
  if((k==='removed'||k==='narrow')&&visible[k])compare=true
  if(!compare)visible.removed=false
  if(selected?.type==='gis'||input.value)clear()
  if((k==='network'||k==='recovered')&&visible[k])visible.street=true
  if(k==='parts'&&visible.parts)visible.building=true
  if(k==='street'||k==='building'||k==='parts'||k==='network'||k==='recovered'){
   for(const key of ['street','building']){
    const box=$('#gmChoices').querySelector('[data-show="'+key+'"]')
    if(box)box.checked=visible[key]
   }
  }
  if(k==='archive'){
   if(!visible.archive&&(selected?.type==='street'&&!phaseStreetPaths(selected,false).length||references()))clear()
   if(input.value)find()
  }
  if(k==='route'&&!visible.route)focus=false
  update()
 }
 function feature(e){
  const f=items[e.target.closest('[data-feature]')?.dataset.feature]
  if(visible.coverage&&!progress&&!focus&&!comparing()&&(!f||scale<.025)){
   const [x,y]=local(e),c=grid.at(cx+(x-W/2)/scale,cy+(y-H/2)/scale)
   if(c)return c
  }
  if(f||!comparing()||scale<.018)return f
  const [u,v]=local(e)
  return reference.nearest([cx+(u-W/2)/scale,cy+(v-H/2)/scale],(e.pointerType==='touch'?10:5)/scale)
 }
 const grid=coverageView({panel,button,screen,move,fit,reference,visible,index,control,canvas,info,canShow:()=>!progress&&!focus,close:clear})
 new ResizeObserver(resize).observe(canvas)
 return {show(name){if(name==='photos')gallery();else resize()}}
}
