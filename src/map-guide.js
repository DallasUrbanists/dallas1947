// Included inside openMap. Use its feature index and camera, with gameplay
// timetables supplied by the live simulation. Never open an Atlas paper here.
const guide=(()=>{
 let data=null,entry=null,originDay=0,tab='',filter='',ticket=null
 let focusedStop=false
 const stack=[],plans=new Map(),routes=new Map()
 const dates=['Fri · Feb 28','Sat · Mar 1','Sun · Mar 2','Typical day']
 const idOf=r=>r.service?pamphletId(r.service):'drt-'+r.line
 for(const r of allRoutes)routes.set(idOf(r),r)
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const away=d=>d<2640?Math.round(d).toLocaleString('en-US')+' ft':(d/5280).toFixed(1)+' mi'
 const at=transitAt
 let directoryIndex=null,searchText=''
 const options=(rows,value)=>rows.map(([v,text])=>'<option value="'+esc(v)+'"'+(v===value?' selected':'')+'>'+esc(text)+'</option>').join('')
 const field=(name,label,rows,value)=>'<label>'+label+'<select data-field="'+name+'">'+options(rows,value)+'</select></label>'
 const action=(name,text,cls='')=>button('data-action="'+name+'" class="'+cls+'"',text)
 const row=(label,sub,badge='',color='')=>'<span class="tripRow">'+(badge?'<b style="background:'+esc(color||'#245944')+'">'+esc(badge)+'</b>':'')+
  '<span>'+esc(label)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><i aria-hidden="true">›</i></span>'
 const nav=()=>$$('[data-play]').forEach(b=>b.setAttribute('aria-pressed',String(tab===b.dataset.play&&(!info.hidden||!!pairedPage))))
 function reset(){
  stack.length=0;tab='';ticket=null;focusedStop=false;nav()
 }
 function remember(){
  if(info.hidden)return
  stack.push({html:info.innerHTML,scroll:info.scrollTop,focusIndex:[...info.querySelectorAll('button,select')].indexOf(scope.activeElement),
   tab,filter,searchText,ticket,selected,focusedStop,query:mapQuery,view:flight?.to||[cx,cy,scale]})
  if(stack.length>16)stack.shift()
 }
 function back(){
  const s=stack.pop()
  if(!s){clear();canvas.focus();return}
  tab=s.tab;filter=s.filter;searchText=s.searchText;ticket=s.ticket;selected=s.selected;focusedStop=s.focusedStop
  mapQuery=input.value=$('#atlasSearch span').textContent=s.query
  info.innerHTML=s.html;info.hidden=false;info.scrollTop=s.scroll
  const search=info.querySelector('[data-service-search]')
  if(search)search.value=searchText
  nav();move(s.view,240)
  info.querySelectorAll('button,select')[s.focusIndex]?.focus({preventScroll:true})
 }
 function render(html,focusField=''){
  const parent=stack.at(-1)
  const returnTo=parent&&!parent.ticket&&({routes:'Routes',nearby:'Nearby',places:'Places'})[parent.tab]
  const before=parent?action('back','‹ '+(returnTo||'Back'),'tripBack'):''
  panel('<div class="tripHead">'+before+'</div>'+html)
  nav()
  const target=focusField?info.querySelector('[data-field="'+focusField+'"]'):info.querySelector('h2')
  if(target){if(!focusField)target.tabIndex=-1;target.focus({preventScroll:true})}
 }
 function next(p,i,d=originDay){
  const j=p.starts[d].findIndex((_,j)=>at(p,d,j,i)>=gameClock)
  return j<0?null:{d,j,t:at(p,d,j,i)}
 }
 function link(p,i,sub=''){
  const r=routes.get(p.id),n=next(p,i)
  const time=n?paperTime(n.t):p.starts[originDay].length?'Last trip passed':'No service today'
  const text=p.kind==='local'?p.to:r.name
  const detail=[p.station?(p.outgoing?'To '+p.to:'From '+p.names[0]):'',sub,time].filter(Boolean).join(' · ')
  return button('data-plan="'+p.key+'" data-stop="'+i+'"',row(text,detail,p.badge,r.color))
 }
 function nearby(live=false){
  const found=[]
  for(const p of plans.values()){
   let best=null
   p.points.forEach((point,i)=>{
    if(!point)return
    const d=distance(scene.center,point)
    if(!best||d<best.d)best={p,i,d}
   })
   if(best)found.push(best)
  }
  found.sort((a,b)=>a.d-b.d)
  const near=found.filter(x=>x.d<=5280)
  const list=(near.length?near:found.slice(0,5)).slice(0,20)
  const heading='<strong>From your position</strong><h2>'+(near.length?'Nearby services':'Closest services')+'</h2>'+
   action('departures','Stations &amp; terminals ›','tripText')
  const content=list.map(({p,i,d})=>link(p,i,away(d)+' · '+(p.station||p.names[i]))).join('')
  if(!live)return render(heading+'<div id="gmNearbyRows">'+content+'</div>')
  const area=info.querySelector('#gmNearbyRows')
  if(!area||area.contains?.(scope.activeElement))return
  const top=info.scrollTop
  area.innerHTML=content
  info.scrollTop=top
  return true
 }
 function serviceResults(){
  const family=Object.hasOwn(transitKinds,filter)
  const list=findServices(directoryIndex,family?filter:'',searchText).filter(({p})=>
   family||!filter||(routes.get(p.id).service?.group||'Local')===filter)
  return list.map(({p})=>{
   const r=routes.get(p.id)
   return button('data-go="'+r.n+'"',row(p.label,serviceDetail(p,searchText),p.code,r.color))
  }).join('')||'<p>No services found.</p>'
 }
 function directory(refocus=false){
  directoryIndex??=indexServices(data.plans)
  const groups=[...new Set([...routes.values()].map(r=>r.service?.group||'Local'))].filter(k=>k!=='Railroad')
  render('<strong>Transit</strong><h2>Routes</h2>'+
   '<label>Find a service<input type="search" autocomplete="off" data-service-search placeholder="Line, place or company" value="'+esc(searchText)+'"></label>'+
   field('group','Service type',[['','All services · '+directoryIndex.length],...Object.entries(transitKinds),...groups.map(k=>[k,k])],filter)+
   '<div data-service-results>'+serviceResults()+'</div>',refocus?'group':'')
 }
 info.oninput=e=>{
  if(!data||e.target.dataset.serviceSearch==null)return
  searchText=e.target.value
  e.target.setAttribute('value',searchText)
  info.querySelector('[data-service-results]').innerHTML=serviceResults()
 }
 // Companion mode draws geography only. The game panel owns the directory,
 // schedule, service day and travel actions, even after a viewport change.
 let pairedPage=''
 function browse(page,p=null,stop=null){
  if(!data?.companion)return false
  onGameAction({type:'browse-service',page,key:p?.key,stop})
  return true
 }
 function companion(msg){
  if(!data)return
  const {page,key,stop,action}=msg
  const previous=pairedPage
  pairedPage=page
  $('#closePair').hidden=!page
  shell.classList.toggle('pairedMap',!!page)
  if(!page){
   if(previous){tab='';if(ticket?.d==null)ticket=null;nav();queue()}
   return
  }
  const p=plans.get(key)
  const changed=selected!==routes.get(p?.id)||ticket?.p!==p
  const stopChanged=ticket?.stop!==stop
  if(!info.hidden||previous!==page&&['location','timetable'].includes(previous))clear()
  if(page==='places'||page==='location'){
   tab='places';nav()
   if(msg.place){
    const {name,center}=msg.place
    selected={name,center,box:[...center,...center],type:'place',paths:[[center]],area:true,preview:true}
    // Hiding the second clock changes the canvas height. Measure it before
    // starting the flight, otherwise the pending resize cancels the move.
    resize()
    move(target(center,.42,available()),previous||action?280:0)
   }
   return
  }
  tab=page==='nearby'?'nearby':'routes';nav()
  if(!p||!p.points[stop])return
  const r=routes.get(p.id)
  if(!r)return
  ticket={p,stop};selected=r
  visible.route=true
  if(r.regional)visible.focus=false
  if(changed)sync()
  if(action==='stop'||!changed&&stopChanged)focusStop(stop)
  else if(changed||action==='fit')fitRoute()
  else queue()
 }
 function openTab(name,request=null){
  if(!request&&['nearby','routes','places'].includes(name)&&browse(name))return
  if(name===tab&&!info.hidden&&!ticket){clear();return}
  clear();tab=name;filter='';searchText=''
  if(name==='places')render('<strong>Explore on foot</strong><h2>Places</h2>'+
   action('places',row('Downtown guide','Buildings and landmarks'))+action('neighborhoods',row('Explore on foot','Choose a starting point'))+
   '<h3>On the map</h3>'+data.places.map((p,i)=>button('data-place="'+i+'"',row(p.name,p.detail))).join(''))
  if(name==='routes'){
   filter=request?.filter||'';searchText=request?.query||''
   directory()
  }
  if(name==='nearby'&&scene)nearby()
 }
 function match(id,reverse=false){
  return [...plans.values()].find(p=>p.id===id&&!!p.reverse===reverse)
 }
 function inspect(f){
  if(!data)return false
  if(f.type==='route'){
   const p=match(idOf(f))
   if(p){if(!browse('timetable',p,p.first))showTrip(p);return true}
  }
  if(!f.parent){ticket=null;return false}
  const ids=new Set((f.platform?.members||[f]).map(s=>idOf(s.parent)))
  const links=[]
  for(const p of plans.values()){
   if(!ids.has(p.id))continue
   const i=p.points.findIndex((pt,j)=>pt&&
    (normalize(p.names[j])===normalize(f.name)||p.kind==='electric'&&f.name==='Dallas'&&j===p.first)&&
    (p.kind!=='local'||distance(pt,f.center)<200))
   if(i>=0)links.push(link(p,i,p.kind==='electric'?'To '+p.to:''))
  }
  selected=f;ticket=null
  render('<strong>'+esc(kind(f))+'</strong><h2>'+esc(f.name)+'</h2>'+waypoint(f)+links.join('')+
   [...ids].map(id=>go(routes.get(id),'Full route · '+routes.get(id).name)).join(''))
  move(target(f.center,Math.max(scale,1.35),available()),320)
  return true
 }
 function showTrip(p,stop=p.first,d=originDay,trip=null,focusField=''){
  const r=routes.get(p.id)
  if(!r)return
  if(!p.points[stop])stop=p.first
  if(!p.starts[d])d=originDay
  const starts=p.starts[d]
  const j=starts[trip]!=null?trip:next(p,stop,d)?.j??0
  const mate=plans.get(p.mate)||match(p.id,!p.reverse)
  if(ticket?.p!==p)focusedStop=false
  if(ticket?.p!==p)onGameAction({type:'game-service',key:p.key})
  ticket={p,stop,d,j}
  const change=selected!==r
  selected=r;tip.hidden=true;resetMapSearch()
  visible.route=true
  if(r.regional)visible.focus=false
  sync()
  const board=p.points.flatMap((pt,k)=>pt?[[k,p.names[k]]]:[])
  const times=starts.map((_,k)=>[k,paperTime(at(p,d,k,stop))])
  const arrival=p.rows?!p.outgoing:p.kind==='electric'&&p.reverse&&stop===p.first
  const heading=p.kind==='local'?p.badge+' · '+p.to:r.name
  const dayRows=dates.map((s,k)=>[k,s])
  const when=times.length?at(p,d,j,stop):null
  const summary=esc(p.names[0])+' → '+esc(p.names.at(-1))
  const direction=mate?action('reverse','⇄ '+esc(mate.badge?mate.badge+' · '+mate.to:'To '+mate.to),'tripText'):''
  const branch=p.id==='drt-22'&&!p.reverse&&match('drt-23')
  render('<strong>'+esc(r.mode)+'</strong><h2>'+esc(heading)+'</h2>'+
   (r.address&&p.kind!=='local'?'<p>'+esc(r.address)+'</p>':'')+
   '<p class="tripDirection">'+summary+'</p><div class="tripOptions">'+direction+action('fit','Fit route','tripText')+action('atlas','View in Atlas ↗','tripText')+'</div>'+(branch?action('branch','23 · Lakewood ›','tripText'):'')+
   (board.length>1?field('stop',arrival?'Arrival stop':'Board at',board,stop):'<p class="tripStation">'+esc(p.station||p.names[stop])+'</p>')+
   '<div class="tripFields">'+field('day','Service day',dayRows,d)+(times.length?field('trip',arrival?'Arrival':'Departure',times,j):'')+'</div>'+
   (times.length?(('<p id="gmEarlier"'+(d===originDay&&when<gameClock?'':' hidden')+'>Earlier than game time</p>')+
    action('meet',(arrival?'Meet arrival':'Meet at '+(p.kind==='rail'?'platform':'stop'))+' · '+esc(paperTime(when)),'tripPrimary')+
    '<div class="tripOptions">'+action('center','Show stop','tripText')+(scene?action('pinStop','Set destination','tripText'):'')+'</div>'+
    (p.rows?action('ride',p.incoming?'Ride into Dallas':'Ride to city limit','tripText'):'')+
    '<div class="tripTimes"><h3>Timetable</h3>'+p.names.map((name,i)=>{
     const label='<time>'+esc(paperTime(at(p,d,j,i)))+'</time><span>'+esc(name)+'</span>'
     return p.points[i]?button('data-call="'+i+'" aria-pressed="'+(i===stop)+'"',label):'<div>'+label+'</div>'
    }).join('')+'</div>'):'<p>No trips on this day.</p>'),focusField)
  if(focusField==='stop')focusStop(stop)
  else if(change)fitRoute()
 }
 // Measure the portion left for the map after the card and zoom controls.
 function available(){
  if(info.hidden)return [W/2,H/2,W-96,Math.max(75,H-150)]
  const right=W-65,side=info.offsetLeft+info.offsetWidth+12
  const left=right-side>=155?side:12
  const top=left===side?64:info.offsetTop+info.offsetHeight+22
  const bottom=Math.max(top+40,H-(key.hidden?40:100))
  return [(left+right)/2,(top+bottom)/2,right-left,bottom-top]
 }
 function fitRoute(ms=320){
  focusedStop=false
  const [x,y,a,b]=selected.box,box=available()
  const s=Math.max(.00001,Math.min(1.3,box[2]/(a-x||1),box[3]/(b-y||1))*.85)
  move(target(selected.center,s,box),ms)
 }
 function focusStop(i,ms=300){
  focusedStop=true
  move(target(ticket.p.points[i],1.12,available()),ms)
 }
 function refit(){
  if(pairedPage==='location'&&selected?.preview&&info.hidden){
   move(target(selected.center,.42,available()),0);return
  }
  if(data&&ticket&&(!info.hidden||pairedPage)&&selected===routes.get(ticket.p.id)){
   if(focusedStop)focusStop(ticket.stop,0)
   else fitRoute(0)
  }
 }
 function pickPlan(p,stop){
  if(browse('timetable',p,stop??p.first))return
  remember()
  showTrip(p,stop)
  if(stop!=null&&p.points[stop])focusStop(stop)
 }
 function handle(b){
  if(b.dataset.action==='atlas'&&ticket){navigateAtlas('routes/'+ticket.p.id);return true}
  const a=b.dataset.action
  if(a==='back'){back();return true}
  if(['departures','places','neighborhoods'].includes(a)){
   onGameAction('play:'+a);return true
  }
  if(b.dataset.place!=null){
   const {name,center}=data.places[+b.dataset.place]
   pick({name,center,box:[...center,...center],paths:[[center]],type:'place',area:true});return true
  }
  if(b.dataset.plan!=null){
   pickPlan(plans.get(+b.dataset.plan),+b.dataset.stop);return true
  }
  if(!ticket)return false
  const {p,d,j,stop}=ticket
  if(a==='fit'){fitRoute();return true}
  if(a==='center'){focusStop(stop);return true}
  if(a==='pinStop'&&scene){
   const center=p.points[stop],name=p.station||p.names[stop]
   pin={name,center,box:[...center,...center],type:'place',paths:[[center]]}
   $('#gmPin').hidden=false
   onGameAction({type:'destination',point:{name,center}})
   focusStop(stop)
   b.textContent='Destination set'
   return true
  }
  if(a==='reverse'||a==='branch'){
   const mate=a==='branch'?match('drt-23'):plans.get(p.mate)||match(p.id,!p.reverse)
   const i=mate.names.findIndex((name,i)=>name===p.names[stop]&&mate.points[i])
   showTrip(mate,i<0?mate.first:i,d);return true
  }
  if(b.dataset.call!=null){showTrip(p,+b.dataset.call,d,j,'stop');return true}
  if(a==='meet'||a==='ride'){
   onGameAction({type:'game-trip',key:p.key,stop,day:d,trip:j,ride:a==='ride'})
   return true
  }
  return false
 }
 info.onchange=e=>{
  if(!data)return
  const k=e.target.dataset.field,v=e.target.value
  if(k==='group'){filter=v;directory(true);return}
  if(!ticket||!k)return
  const {p,d,stop}=ticket
  showTrip(p,k==='stop'?+v:stop,k==='day'?+v:d,k==='trip'?+v:k==='stop'?j:null,k)
 }
 function serviceKey(e){
  if(!data||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||!info.querySelector('[data-service-results]'))return false
  const input=info.querySelector('[data-service-search]')
  if(e.target===input&&e.key==='Escape'&&input.value){
   e.preventDefault();input.value='';info.oninput({target:input});return true
  }
  const rows=[...info.querySelectorAll('[data-service-results] button')]
  const i=rows.indexOf(e.target)
  if(!rows.length||!(e.target===input?['ArrowDown','Enter'].includes(e.key):i>=0&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)))return false
  e.preventDefault()
  const j=e.key==='Home'?0:e.key==='End'?rows.length-1:i+(e.key==='ArrowUp'?-1:1)
  ;(j<0?input:rows[Math.min(j,rows.length-1)]).focus()
  return true
 }
 function configure(travel){
  if(pairedPage){
   pairedPage='';$('#closePair').hidden=true;shell.classList.toggle('pairedMap',false)
  }
  data=travel;entry=data?.request
  if(entry?.view==='restore'){nav();return}
  reset();plans.clear();directoryIndex=null
  if(!data)return
  originDay=data.day
  for(const p of data.plans)plans.set(p.key,p)
 }
 function enter(path){
  if(!data)return
  const req=entry
  entry=null
  if(req?.view==='restore')return
  if(req?.view==='mini'&&scene){
   const plan=plans.get(req.key),line=plan&&routes.get(plan.id)
   if(line){
    selected=line;visible.route=true
    if(line.regional)visible.focus=false
    sync()
   }
   follow(true)
   move([...scene.center,req.scale],0,'follow')
   return
  }
  if(data.companion&&['places','place'].includes(req?.view))return
  if(req?.view==='place'&&req.point){
   const {name,center}=req.point
   return pick({name,center,box:[...center,...center],paths:[[center]],type:'place',area:true})
  }
  if(req?.view==='pin'&&pin)return pick(pin)
  if(data.companion&&req&&(!req.view||['nearby','routes'].includes(req.view)))return
  if(['nearby','routes','places'].includes(req?.view))return openTab(req.view,req)
  const [,id,day,way,j]=path.split('/')
  const p=plans.get(req?.key)||match(id,way==='return')
  if(p)showTrip(p,req?.stop,req?.day??dates.findIndex((_,i)=>serviceDays[i]===day),req?.trip??(j==null?null:+j))
 }
 let lastNearbyMinute=-1,lastNearbyCenter=null
 function refreshClock(day){
  originDay=day
  const minute=Math.floor(gameClock/60)
  if(tab==='nearby'&&!ticket&&!info.hidden&&(lastNearbyMinute!==minute||!lastNearbyCenter||distance(scene.center,lastNearbyCenter)>100)){
   if(nearby(true)){
    lastNearbyMinute=minute
    lastNearbyCenter=scene.center
   }
  }
  if(ticket&&ticket.d!=null&&$('#gmEarlier')){
   const {p,d,j,stop}=ticket
   $('#gmEarlier').hidden=!(d===day&&at(p,d,j,stop)<gameClock)
  }
 }
 function allowPair(enabled){if(data)data.companion=enabled}
 return {allowPair,companion,refreshClock,configure,serviceKey,enter,openTab,handle,inspect,remember,reset,back,match,pickPlan,available,refit,
  get point(){return selected?.preview?selected.center:data&&ticket&&(!info.hidden||pairedPage)?ticket.p.points[ticket.stop]:null},
  get active(){return !!data},get nested(){return stack.length>0}}
})()
