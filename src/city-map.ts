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
   '<svg id="mapArt" aria-hidden="true" preserveAspectRatio="none"></svg><div id="mapPins"></div><span class="youAreHere" id="youAreHere" aria-hidden="true"></span></div>'+
   '<div class="mapTools"><button id="zoomMore" aria-label="Zoom in" title="Zoom in">+</button><button id="zoomLess" aria-label="Zoom out" title="Zoom out">−</button><button id="zoomFit" aria-label="Fit entire map" title="Fit entire map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg></button></div>'+
   '<span class="north" aria-hidden="true">↑ N</span></div>'
}
function mountCityMap(points,select,options:any={}){
 disposeMap()
 const surface=$('cityMap'),art=$('mapArt'),pins=$('mapPins'),you=$('youAreHere')
 const transit=!!options.line,locations=points.map(mapPoint),person=mapPoint(viewing?player:camera())
 let selected=options.selected??-1
 let width=0,height=0,fit=1,zoom=1,cx=605,cy=32,dragged=false
 const pointers=new Map<number,{x:number,y:number}>()
 const ink=options.ink||'#973722'
 let over=''
 if(transit){
  const path=mapPath(options.line)
  over='<polyline fill="none" stroke="#fff8e9" stroke-width="8" vector-effect="non-scaling-stroke" points="'+path+'"/><polyline fill="none" stroke="'+ink+'" stroke-linejoin="round" stroke-width="4" vector-effect="non-scaling-stroke" points="'+path+'"/>'
  for(const v of options.cars||[]){const q=mapPoint(v);over+='<circle cx="'+q.x+'" cy="'+q.y+'" r="6" fill="#102e30" stroke="white" stroke-width="2"/>'}
 }
 art.innerHTML=cityBaseMap()+over
 pins.innerHTML=points.map((p,i)=>'<button class="mapPin '+(transit?'stopPin':'placePin')+'" id="marker'+i+'" aria-label="'+p.name+'" title="'+p.name+'">'+(transit?i+1:'<span>'+p.name+'</span>')+'</button>').join('')
 const buttons=points.map((_,i)=>$('marker'+i))
 const priority=points.map((_,i)=>i).sort((a,b)=>(points[a].rank??100+a)-(points[b].rank??100+b))
 function paint(){
  const scale=fit*zoom,w=width/scale,h=height/scale
  cx=clamp(cx,Math.min(605,-218+w*.34),Math.max(605,1428-w*.34))
  cy=clamp(cy,Math.min(32,-307+h*.32),Math.max(32,371-h*.32))
  art.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '))
  const sx=q=>(q.x-cx)*scale+width/2,sy=q=>(q.y-cy)*scale+height/2
  you.style.left=sx(person)+'px';you.style.top=sy(person)+'px'
  // Keep pins and their labels clear of the compass and zoom controls.
  const occupied=[[0,0,52,42],[width-58,0,width,148]]
  // At lower zoom levels prioritize landmark names and the selected stop.
  // The searchable list and stop selector remain complete at every scale.
  for(const i of (selected<0?priority:[selected,...priority.filter(j=>j!==selected)])){
   const b=buttons[i],p=points[i],x=sx(locations[i]),y=sy(locations[i]),active=selected===i
   b.setAttribute('aria-pressed',String(active))
   const visible=x>6&&x<width-6&&y>6&&y<height-6
   const near=(x0,y0,x1,y1)=>occupied.some(r=>x0<r[2]&&x1>r[0]&&y0<r[3]&&y1>r[1])
   const gap=transit?16:20
   b.hidden=!visible||(!active&&(near(x-gap,y-gap,x+gap,y+gap)||(!transit&&p.rank==null&&zoom<1.5)))
   if(b.hidden)continue
   b.style.left=x+'px';b.style.top=y+'px'
   let label=false
   if(!transit){
    const extent=Math.min(162,Math.ceil(p.name.length*6.7)+18)
    const left=x+extent+10>width,lo=left?x-extent-9:x+9
    label=(active||p.rank!=null||zoom>=3)&&lo>0&&lo+extent<width&&y>16&&y<height-16&&!near(lo,y-15,lo+extent,y+15)
    b.className='mapPin placePin'+(label?' named':'')+(left?' leftward':'')
    if(label)occupied.push([lo,y-15,lo+extent,y+15])
   }
   occupied.push([x-gap,y-gap,x+gap,y+gap])
  }
  $('zoomMore').disabled=zoom>=24;$('zoomLess').disabled=zoom<=1
 }
 function size(){
  const first=!width
  width=surface.clientWidth||900;height=surface.clientHeight||380
  fit=Math.min(width/1680,height/720)
  if(first&&width<540&&!transit){zoom=1.8;cx=clamp(person.x,280,930);cy=person.y}
  paint()
 }
 function focusPoint(i,center=false){
  selected=i
  const q=locations[i]
  if(q&&(center||Math.abs(q.x-cx)*fit*zoom>width/2-24||Math.abs(q.y-cy)*fit*zoom>height/2-24)){
   if(center)zoom=Math.max(zoom,width<540?5:2.7)
   cx=q.x;cy=q.y
  }
  paint()
 }
 function changeZoom(value,x=width/2,y=height/2){
  const old=zoom;zoom=clamp(value,1,24)
  cx+=(x-width/2)*(1/old-1/zoom)/fit;cy+=(y-height/2)*(1/old-1/zoom)/fit
  if(zoom===1){cx=605;cy=32}
  paint()
 }
 function pan(x,y){cx-=x/(fit*zoom);cy-=y/(fit*zoom);paint()}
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
  const p=position(e)
  if(!pointers.size){dragged=false;origin=p}else dragged=true
  pointers.set(e.pointerId,p)
  // Keep the original button as the click target until the drag threshold.
  e.target.setPointerCapture?.(e.pointerId)
 }
 surface.onpointermove=e=>{
  const a=pointers.get(e.pointerId);if(!a)return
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
 buttons.forEach((b,i)=>b.onclick=e=>{if(!dragged||!e?.detail)select(i)})
 size()
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(size)
 observer?.observe(surface)
 mapCleanup=()=>{observer?.disconnect();pointers.clear()}
 return focusPoint
}
