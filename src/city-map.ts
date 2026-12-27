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
 art+='<path d="M-178 48 Q-151 158 -151 200L-151 306" fill="none" stroke="#765d47" stroke-width="5"/><path d="M-136 168.5H-105.82V189.8H-104.6V233.2H-105.82V254.5H-136V211H-203.68V205H-136Z" fill="#426d60"/>'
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
   '<svg id="mapArt" aria-hidden="true" preserveAspectRatio="none"></svg><svg id="transitArt" aria-hidden="true"></svg><div id="mapPins"></div><span class="youAreHere" id="youAreHere" aria-hidden="true"></span><span id="lineTip" aria-hidden="true" hidden></span></div>'+
   '<div class="mapTools"><button id="zoomMore" aria-label="Zoom in" title="Zoom in">+</button><button id="zoomLess" aria-label="Zoom out" title="Zoom out">−</button><button id="zoomFit" aria-label="Fit entire map" title="Fit entire map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg></button></div>'+
   '<span class="north" aria-hidden="true">↑ N</span><div id="mapChoices" role="group" hidden></div></div>'
}
// A small, fixed destination set. Merge the closest centers once, then
// traverse this hierarchy at the current scale. Panning never changes counts.
function placeTree(locations,points=[]){
 const nodes=locations.map((p,i)=>({...p,indices:[i],children:[],gap:0})).filter(n=>!points[n.indices[0]]?.terminal)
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
 if(!node)return []
 if(!node.children.length||node.gap*scale<42)return [node]
 return node.children.flatMap(child=>placeGroups(child,scale))
}
function dismissMapChoices(restore=true){
 const menu=$('mapChoices')
 if(!menu||menu.hidden)return false
 menu.hidden=true
 if($('linePreview'))$('linePreview').style.display='none'
 if(restore)$('cityMap').focus({preventScroll:true})
 return true
}
function mountCityMap(points,select,options:any={}){
 disposeMap()
 const surface=$('cityMap'),art=$('mapArt'),pins=$('mapPins'),you=$('youAreHere')
 const transit=!!options.lines,locations=points.map(mapPoint),person=mapPoint(viewing?player:camera())
 const network=transit?transitCorridors(options.lines):null
 const tree=transit?null:placeTree(locations,points)
 const terminals=locations.flatMap((p,i)=>points[i].terminal?[{...p,indices:[i]}]:[])
 const menu=$('mapChoices'),tip=$('lineTip')
 menu.hidden=tip.hidden=true
 let layout=[],selected=options.selected??-1
 let width=0,height=0,fit=1,zoom=1,cx=635,cy=32,dragged=false,animation=0
 let fitted=!!options.fitMarkers
 const pointers=new Map<number,{x:number,y:number}>()
 art.innerHTML=cityBaseMap()
 pins.innerHTML=points.map((p,i)=>'<button class="mapPin '+(transit?'stopPin':'placePin')+'" id="marker'+i+'" aria-label="'+p.name+(p.terminal?' · Terminal':'')+'" title="'+p.name+'">'+(transit?i+1:'<span>'+p.name+'</span>')+'</button>').join('')+
   (transit?'':points.map((_,i)=>'<button class="mapPin clusterPin" id="cluster'+i+'" hidden></button>').join(''))
 const buttons=points.map((_,i)=>$('marker'+i))
 const clusters=transit?[]:points.map((_,i)=>$('cluster'+i))
 function clearTip(){
  tip.hidden=true;surface.style.cursor=''
 }
 function hoverLine(p){
  const hit=nearestStroke(layout,p)
  if(!menu.hidden||!hit||hit.distance>=7){clearTip();return}
  const line=options.lines.find(l=>l.id===hit.id)
  const label=hit.ids.length>1?hit.ids.length+' lines':line.line+' · '+line.name
  if(tip.textContent!==label)tip.textContent=label
  tip.hidden=false;surface.style.cursor='pointer'
  const w=tip.offsetWidth,h=tip.offsetHeight
  tip.style.left=clamp(p.x+w+18<width?p.x+14:p.x-w-14,4,width-w-4)+'px'
  tip.style.top=clamp(p.y+h+18<height?p.y+14:p.y-h-14,4,height-h-4)+'px'
 }
 function preview(id){
  if(!transit)return
  const line=layout.find(l=>l.id===id),stroke=$('linePreview')
  if(line)stroke.setAttribute('points',line.coords)
  stroke.style.display=line?'':'none'
 }
 function offer(title,items,position,choose){
  menu.setAttribute('aria-label',title)
  menu.innerHTML='<div><strong>'+title+'</strong><button id="dismissChoices" aria-label="Dismiss choices">×</button></div>'+
   items.map(({label,active},i)=>'<button id="mapChoice'+i+'"'+(active?' aria-current="true"':'')+'>'+label+'</button>').join('')
  menu.hidden=false
  menu.style.left=clamp(position.x+10,6,width-menu.offsetWidth-6)+'px'
  menu.style.top=clamp(position.y-24,6,height-menu.offsetHeight-6)+'px'
  $('dismissChoices').onclick=()=>dismissMapChoices()
  items.forEach(({id},i)=>{
   const option=$('mapChoice'+i)
   option.onclick=()=>{dismissMapChoices();choose(id)}
   option.onpointerenter=()=>preview(id)
   option.onpointerleave=option.onblur=()=>preview(null)
   option.onfocus=()=>{if(option.matches?.(':focus-visible'))preview(id)}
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
  if(reduced())step(start+360)
  else requestAnimationFrame(step)
 }
 function fitTerminals(){
  // Reserve space on the right for zoom controls, including on small phones.
  const xs=locations.map(q=>q.x),ys=locations.map(q=>q.y)
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
  zoom=clamp(Math.min((width-106)/(r-l||1),(height-72)/(b-t||1))/fit,1,24)
  cx=(l+r)/2+22/(fit*zoom);cy=(t+b)/2;fitted=true
 }
 function resetView(){
  changeZoom(1)
  if(options.fitMarkers){fitTerminals();paint()}
 }
 function paint(){
  clearTip()
  const scale=fit*zoom,w=width/scale,h=height/scale
  cx=clamp(cx,Math.min(635,-210+w*.3),Math.max(635,1490-w*.3))
  cy=clamp(cy,Math.min(32,-307+h*.3),Math.max(32,390-h*.3))
  art.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '))
  const project=q=>({x:(q.x-cx)*scale+width/2,y:(q.y-cy)*scale+height/2})
  function positionButton(el,p){
   el.style.left=p.x+'px';el.style.top=p.y+'px'
   el.hidden=p.x<0||p.y<0||p.x>width||p.y>height
  }
  if(options.fitMarkers)you.hidden=true
  else positionButton(you,project(person))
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
   // Terminals stay separate from numbered place clusters. When they overlap
   // a place, use a short leader to keep both controls available.
   const offsets=new Map(),centers=groups.map(project)
   let leaders=''
   for(const terminal of terminals){
    const origin=project(terminal),i=terminal.indices[0]
    if(!options.fitMarkers&&origin.x>=0&&origin.x<=width&&origin.y>=0&&origin.y<=height){
     const clear=p=>p.x>=18&&p.y>=18&&p.x<=width-18&&p.y<=height-18&&
       (p.x<width-74||p.y>164)&&(p.x>64||p.y>55)&&centers.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=38)
     let p=origin
     if(!clear(p)){
      outer:for(const distance of [24,40,56,72])for(let k=0;k<12;k++){
       const q={x:origin.x+distance*cos(k*PI/6),y:origin.y+distance*sin(k*PI/6)}
       if(clear(q)){p=q;break outer}
      }
     }
     if(p!==origin){
      offsets.set(i,p)
      leaders+='<line x1="'+origin.x+'" y1="'+origin.y+'" x2="'+p.x+'" y2="'+p.y+'" stroke="#673a76" stroke-width="1.5"/>'
     }
     centers.push(p)
    }
    groups.push(terminal)
   }
   if(terminals.length)$('transitArt').innerHTML=leaders
   const used=new Set(),bundles=new Set(),occupied=[[0,0,52,42],[width-58,0,width,148]],labels=[]
   for(const group of groups){
    const i=group.indices[0],multiple=group.indices.length>1
    const p=offsets.get(i)||project(group),active=group.indices.includes(selected)
    const btn=multiple?clusters[i]:buttons[i]
    if(multiple){
     bundles.add(i)
     btn.textContent=String(group.indices.length)
     btn.setAttribute('aria-label',group.indices.length+' places · '+(zoom>=24?'Choose a place':'Zoom in'))
     btn.onclick=e=>{if(!dragged||!e?.detail)expand(group)}
    }else{
     used.add(i)
     if(active||points[i].terminal||points[i].rank!=null||zoom>=3)labels.push({i,...p,priority:active?-2:points[i].terminal?-1:points[i].rank??100+i})
     btn.className='mapPin placePin'+(points[i].terminal?' terminalPin':'')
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
     const gap=points[i].terminal?19:11,lo=left?x-extent-gap:x+gap
     if(lo<0||lo+extent>width||occupied.some(r=>r[4]!==i&&lo<r[2]&&lo+extent>r[0]&&y-15<r[3]&&y+15>r[1]))continue
     buttons[i].className+=' named'+(left?' leftward':'')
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
  if(fitted)fitTerminals()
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
  animation++;dismissMapChoices(false);fitted=false
  const old=zoom;zoom=clamp(value,1,24)
  cx+=(x-width/2)*(1/old-1/zoom)/fit;cy+=(y-height/2)*(1/old-1/zoom)/fit
  if(zoom===1){cx=635;cy=32}
  paint()
 }
 function pan(x,y){animation++;dismissMapChoices(false);fitted=false;cx-=x/(fit*zoom);cy-=y/(fit*zoom);paint()}
 function position(e){const r=surface.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 $('zoomMore').onclick=()=>changeZoom(zoom*1.6)
 $('zoomLess').onclick=()=>changeZoom(zoom/1.6)
 if(options.fitMarkers){
  $('zoomFit').title='Fit all terminals'
  $('zoomFit').setAttribute('aria-label','Fit all terminals')
 }
 $('zoomFit').onclick=resetView
 surface.onwheel=e=>{
  e.preventDefault();const p=position(e)
  changeZoom(zoom*Math.exp(clamp(-e.deltaY*(e.deltaMode?0.04:0.0025),-.55,.55)),p.x,p.y)
 }
 surface.onkeydown=e=>{
  const delta={ArrowLeft:[58,0],ArrowRight:[-58,0],ArrowUp:[0,58],ArrowDown:[0,-58]}[e.key]
  if(delta)pan(delta[0],delta[1])
  else if(e.key==='+'||e.key==='=')changeZoom(zoom*1.6)
  else if(e.key==='-')changeZoom(zoom/1.6)
  else if(e.key==='Home')resetView()
  else return
  e.preventDefault()
 }
 let origin={x:0,y:0}
 surface.onpointerleave=clearTip
 surface.onpointerdown=e=>{
  clearTip()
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
   if(transit&&e.pointerType==='mouse'&&!e.target.closest?.('button'))hoverLine(position(e))
   else clearTip()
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
  clearTip()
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
