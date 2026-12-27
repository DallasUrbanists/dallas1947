// The basemap, labels, player, stops and guide all use the renderer's street fit.
// Only the viewBox and screen-space marker positions change during a gesture.
let cityBase='',mapCleanup:(()=>void)|null=null
function disposeMap(){mapCleanup?.();mapCleanup=null}
function mapPoint(p){const q=metres(p);return {x:q.x,y:-q.z}}
function mapPath(points){return points.map(p=>{const q=mapPoint(p);return q.x.toFixed(2)+','+q.y.toFixed(2)}).join(' ')}
function cityBaseMap(){
 if(cityBase)return cityBase
 let art='<rect x="-220" y="-310" width="1660" height="693" fill="#e7d7b5"/>'
 const paths=['','']
 for(const area of Object.values(SECTIONS) as any[])for(const r of area)if(r.n){
  const index=r.id.includes('-P')?0:1
  paths[index]+=[r.p,...(r.holes||[])].map(ring=>'M'+mapPath(ring.map(([x,z])=>({x,z})))+'Z').join('')
 }
 for(let k=0;k<2;k++)art+='<path fill="'+(k?'#b3c2a1':'#81a796')+'" stroke="#f7ebd2" stroke-width="0.7" fill-rule="evenodd" d="'+paths[k]+'"/>'
 for(const [key,s] of Object.entries(STREET.segments) as any){
  if(!s.active)continue
  const [dir,i,j]=key.split('/'),x=Number(i)*88,z=Number(j)*88
  const points=[{x,z},{x:x+(dir==='H'?88:0),z:z+(dir==='V'?88:0)}]
  art+='<polyline points="'+mapPath(points)+'" fill="none" stroke="#fff3d8" stroke-linecap="round" stroke-width="'+(s.cl+s.cr)+'"/>'
 }
 art+='<path d="M-178 48 Q-151 158 -151 200L-151 306" fill="none" stroke="#765d47" stroke-width="5"/><rect x="-140" y="191" width="37" height="65" fill="#426d60"/>'
 art+='<path d="M'+mapPath([{x:-76,z:-188},{x:-12,z:-188},{x:-12,z:-252},{x:-76,z:-252}])+'Z" fill="#a2b67b"/>'
 const label=(x,z,name,angle=0)=>{
   const q=mapPoint({x,z})
   return '<text transform="translate('+q.x+' '+q.y+') rotate('+angle+')" y="4" fill="#5c513d" font-size="13" font-weight="600" text-anchor="middle" stroke="#fff3d8" stroke-width="3" paint-order="stroke">'+name+'</text>'
 }
 for(let i=-2;i<=4;i++)for(const x of [220,748,1012])art+=label(x,88*(1-i),avenues[i])
 for(let i=0;i<streets.length;i++)for(const z of [131,-132])art+=label(88*i,z,streets[i],-90)
 cityBase=art
 return art
}
function mapMarkup(){
 return '<div class="mapFrame"><div id="cityMap" tabindex="0" role="group" aria-label="Downtown Dallas map. Drag or use arrow keys to pan. Use plus and minus to zoom. Home fits the map.">'+
   '<svg id="mapArt" aria-hidden="true" preserveAspectRatio="none"></svg><svg id="transitArt" aria-hidden="true"></svg><div id="mapPins"></div><span class="youAreHere" id="youAreHere" aria-hidden="true"></span></div>'+
   '<div class="mapTools"><button id="zoomMore" aria-label="Zoom in" title="Zoom in">+</button><button id="zoomLess" aria-label="Zoom out" title="Zoom out">−</button><button id="zoomFit" aria-label="Fit entire map" title="Fit entire map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg></button></div>'+
   '<span class="north" aria-hidden="true">↑ N</span><div id="mapChoices" role="group" hidden></div></div>'
}
// A small, fixed destination set. Merge the closest centers once, then
// traverse this hierarchy at the current scale. Panning never changes counts.
function placeTree(locations){
 const nodes=locations.map((p,i)=>({...p,indices:[i],children:[],gap:0}))
 while(nodes.length>1){
  let gap=Infinity,a=0,b=1
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const d=(nodes[i].x-nodes[j].x)**2+(nodes[i].y-nodes[j].y)**2
   if(d<gap){gap=d;a=i;b=j}
  }
  const left=nodes[a],right=nodes[b],indices=left.indices.concat(right.indices)
  const t=right.indices.length/indices.length
  nodes[a]={indices,children:[left,right],gap:Math.max(Math.sqrt(gap),left.gap,right.gap),
   x:mix(left.x,right.x,t),y:mix(left.y,right.y,t)}
  nodes.splice(b,1)
 }
 return nodes[0]
}
function placeGroups(node,scale){
 if(!node.children.length||node.gap*scale<42)return [node]
 return node.children.flatMap(child=>placeGroups(child,scale))
}
function dismissMapChoices(restore=true){
 const menu=$('mapChoices')
 if(!menu||menu.hidden)return false
 menu.hidden=true
 if(restore)$('cityMap').focus({preventScroll:true})
 return true
}
function mountCityMap(points,select,options:any={}){
 disposeMap()
 const surface=$('cityMap'),art=$('mapArt'),pins=$('mapPins'),you=$('youAreHere')
 const transit=!!options.lines,locations=points.map(mapPoint),person=mapPoint(viewing?player:camera())
 const network=transit?transitCorridors(options.lines):null
 const tree=transit?null:placeTree(locations)
 const menu=$('mapChoices')
 menu.hidden=true
 let layout=[],selected=options.selected??-1
 let width=0,height=0,fit=1,zoom=1,cx=635,cy=32,dragged=false,animation=0
 const pointers=new Map<number,{x:number,y:number}>()
 art.innerHTML=cityBaseMap()
 pins.innerHTML=points.map((p,i)=>'<button class="mapPin '+(transit?'stopPin':'placePin')+'" id="marker'+i+'" aria-label="'+p.name+'" title="'+p.name+'">'+(transit?i+1:'<span>'+p.name+'</span>')+'</button>').join('')+
   (transit?'':points.map((_,i)=>'<button class="mapPin clusterPin" id="cluster'+i+'" hidden></button>').join(''))
 const buttons=points.map((_,i)=>$('marker'+i))
 const clusters=transit?[]:points.map((_,i)=>$('cluster'+i))
 function offer(title,items,position,choose){
  menu.setAttribute('aria-label',title)
  menu.innerHTML='<div><strong>'+title+'</strong><button id="dismissChoices" aria-label="Dismiss choices">×</button></div>'+
   items.map(({label,active},i)=>'<button id="mapChoice'+i+'"'+(active?' aria-current="true"':'')+'>'+label+'</button>').join('')
  menu.hidden=false
  menu.style.left=clamp(position.x+10,6,width-menu.offsetWidth-6)+'px'
  menu.style.top=clamp(position.y-24,6,height-menu.offsetHeight-6)+'px'
  $('dismissChoices').onclick=()=>dismissMapChoices()
  items.forEach(({id},i)=>$('mapChoice'+i).onclick=()=>{
   dismissMapChoices();choose(id)
  })
  $('mapChoice0').focus({preventScroll:true})
 }
 function expand(group){
  const coords=group.indices.map(i=>locations[i])
  const xs=coords.map(p=>p.x),ys=coords.map(p=>p.y)
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
  const target=Math.min(24,Math.max(zoom*1.1,Math.min((width-104)/(r-l||1),(height-64)/(b-t||1))/fit))
  if(zoom>=24){
   offer('Choose a place',group.indices.map(id=>({id,label:points[id].name})),{x:width/2-124,y:height/2-64},select)
   return
  }
  const x=(l+r)/2+22/(fit*target),y=(t+b)/2
  const from={cx,cy,zoom},token=++animation,start=performance.now()
  surface.focus({preventScroll:true})
  function step(now){
   if(token!==animation)return
   const t=clamp((now-start)/360,0,1),ease=t*t*(3-2*t)
   zoom=t===1?target:from.zoom*(target/from.zoom)**ease
   cx=mix(from.cx,x,ease);cy=mix(from.cy,y,ease)
   paint()
   if(t<1)requestAnimationFrame(step)
  }
  if(uiMedia('(prefers-reduced-motion: reduce)'))step(start+360)
  else requestAnimationFrame(step)
 }
 function paint(){
  const scale=fit*zoom,w=width/scale,h=height/scale
  cx=clamp(cx,Math.min(635,-210+w*.3),Math.max(635,1490-w*.3))
  cy=clamp(cy,Math.min(32,-307+h*.3),Math.max(32,390-h*.3))
  art.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '))
  const project=q=>({x:(q.x-cx)*scale+width/2,y:(q.y-cy)*scale+height/2})
  function positionButton(el,p){
   el.style.left=p.x+'px';el.style.top=p.y+'px'
   el.hidden=p.x<0||p.y<0||p.x>width||p.y>height
  }
  positionButton(you,project(person))
  if(transit){
   layout=transitLayout(network,project,scale)
   const snap=drawTransit($('transitArt'),layout,options.routeId,options.cars,project)
   const stops=locations.map(snap)
   buttons.forEach((button,i)=>{
    const p=stops[i],tight=stops.some((q,k)=>k!==i&&Math.hypot(p.x-q.x,p.y-q.y)<32)
    positionButton(button,p)
    button.className='mapPin stopPin'+(tight&&i!==selected?' compact':'')
    button.setAttribute('aria-pressed',String(selected===i))
   })
  }else{
   const groups=placeGroups(tree,scale)
   const used=new Set(),bundles=new Set(),occupied=[[0,0,52,42],[width-58,0,width,148]],labels=[]
   for(const group of groups){
    const i=group.indices[0],multiple=group.indices.length>1
    const p=project(group),active=group.indices.includes(selected)
    const btn=multiple?clusters[i]:buttons[i]
    if(multiple){
     bundles.add(i)
     btn.textContent=String(group.indices.length)
     btn.setAttribute('aria-label',group.indices.length+' places · '+(zoom>=24?'Choose a place':'Zoom in'))
     btn.onclick=e=>{if(!dragged||!e?.detail)expand(group)}
    }else{
     used.add(i)
     if(active||points[i].rank!=null||zoom>=3)labels.push({i,...p,priority:active?-1:points[i].rank??100+i})
     btn.className='mapPin placePin'
    }
    btn.setAttribute('aria-pressed',String(active))
    positionButton(btn,p)
    if(!btn.hidden)occupied.push([p.x-17,p.y-17,p.x+17,p.y+17,i])
   }
   buttons.forEach((btn,i)=>{if(!used.has(i))btn.hidden=true;if(!bundles.has(i))clusters[i].hidden=true})
   for(const {i,x,y} of labels.sort((a,b)=>a.priority-b.priority)){
    if(buttons[i].hidden||y<16||y>height-16)continue
    const extent=Math.min(164,Math.ceil(points[i].name.length*6.8)+18)
    for(const left of [false,true]){
     const lo=left?x-extent-11:x+11
     if(lo<0||lo+extent>width||occupied.some(r=>r[4]!==i&&lo<r[2]&&lo+extent>r[0]&&y-15<r[3]&&y+15>r[1]))continue
     buttons[i].className='mapPin placePin named'+(left?' leftward':'')
     occupied.push([lo,y-15,lo+extent,y+15])
     break
    }
   }
  }
  $('zoomMore').disabled=zoom>=24;$('zoomLess').disabled=zoom<=1
 }
 function size(){
  const first=!width
  width=surface.clientWidth||900;height=surface.clientHeight||380
  fit=Math.min(width/1770,height/760)
  if(first&&options.viewport)({zoom,cx,cy}=options.viewport)
  if(first&&width<540&&!transit){zoom=1.8;cx=clamp(person.x,280,930);cy=person.y}
  paint()
 }
 function focusPoint(i,center=false){
  animation++;dismissMapChoices(false)
  selected=i
  const q=locations[i]
  if(q&&(center||Math.abs(q.x-cx)*fit*zoom>width/2-24||Math.abs(q.y-cy)*fit*zoom>height/2-24)){
   if(center){
    zoom=Math.max(zoom,width<540?5:2.7)
    // A search result should have its own pin whenever the scale permits it.
    while(tree&&zoom<24&&placeGroups(tree,fit*zoom).some(g=>g.indices.length>1&&g.indices.includes(i)))zoom=Math.min(24,zoom*1.4)
   }
   cx=q.x;cy=q.y
  }
  paint()
 }
 function changeZoom(value,x=width/2,y=height/2){
  animation++;dismissMapChoices(false)
  const old=zoom;zoom=clamp(value,1,24)
  cx+=(x-width/2)*(1/old-1/zoom)/fit;cy+=(y-height/2)*(1/old-1/zoom)/fit
  if(zoom===1){cx=635;cy=32}
  paint()
 }
 function pan(x,y){animation++;dismissMapChoices(false);cx-=x/(fit*zoom);cy-=y/(fit*zoom);paint()}
 function position(e){const r=surface.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 $('zoomMore').onclick=()=>changeZoom(zoom*1.6)
 $('zoomLess').onclick=()=>changeZoom(zoom/1.6)
 $('zoomFit').onclick=()=>changeZoom(1)
 surface.onwheel=e=>{
  e.preventDefault();const p=position(e)
  changeZoom(zoom*Math.exp(clamp(-e.deltaY*(e.deltaMode?0.04:0.0025),-.55,.55)),p.x,p.y)
 }
 surface.onkeydown=e=>{
  const delta={ArrowLeft:[58,0],ArrowRight:[-58,0],ArrowUp:[0,58],ArrowDown:[0,-58]}[e.key]
  if(delta)pan(delta[0],delta[1])
  else if(e.key==='+'||e.key==='=')changeZoom(zoom*1.6)
  else if(e.key==='-')changeZoom(zoom/1.6)
  else if(e.key==='Home')changeZoom(1)
  else return
  e.preventDefault()
 }
 let origin={x:0,y:0}
 surface.onpointerdown=e=>{
  if(e.button!==0)return
  animation++;dismissMapChoices(false)
  const p=position(e)
  if(!pointers.size){dragged=false;origin=p}else dragged=true
  pointers.set(e.pointerId,p)
  // Keep the original button as the click target until the drag threshold.
  e.target.setPointerCapture?.(e.pointerId)
 }
 surface.onpointermove=e=>{
  const a=pointers.get(e.pointerId)
  if(!a){
   if(transit&&e.pointerType==='mouse')surface.style.cursor=nearestStroke(layout,position(e))?.distance<7?'pointer':''
   return
  }
  const b=position(e)
  if(!dragged&&Math.hypot(b.x-origin.x,b.y-origin.y)<5)return
  dragged=true
  pointers.set(e.pointerId,b)
  const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1]
  if(other){
   const ratio=Math.hypot(b.x-other.x,b.y-other.y)/Math.max(1,Math.hypot(a.x-other.x,a.y-other.y))
   changeZoom(zoom*ratio,other.x,other.y)
  }else pan(b.x-a.x,b.y-a.y)
 }
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>pointers.delete(e.pointerId)
 surface.onclick=e=>{
  if(!transit||dragged||e.target.closest?.('button'))return
  const p=position(e),hit=nearestStroke(layout,p)
  if(!hit||hit.distance>(e.pointerType==='touch'?12:7))return
  // Selecting a visible stretch should open a stop near the tap, even if
  // the player is exploring the opposite end of the city.
  const target={x:cx+(p.x-width/2)/(fit*zoom),y:cy+(p.y-height/2)/(fit*zoom)}
  const choose=id=>options.onLine(id,{cx,cy,zoom},target)
  if(hit.ids.length===1)choose(hit.id)
  else offer('Choose a line',options.lines.filter(l=>hit.ids.includes(l.id)).map(l=>({
   id:l.id,label:l.line+' · '+l.name,active:l.id===options.routeId
  })),p,choose)
 }
 buttons.forEach((b,i)=>b.onclick=e=>{if(!dragged||!e?.detail)select(i)})
 size()
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(size)
 observer?.observe(surface)
 mapCleanup=()=>{animation++;observer?.disconnect();pointers.clear()}
 return focusPoint
}
