// Included inside each controller so both maps use one camera and the
// same layer ordering, typography, route offsets and pointer handling.
 let W,H,cx,cy,scale,selected=null,focus=false,progress=false,frame=0
 const clampMap=(v,a,b)=>Math.min(b,Math.max(a,v))
 const motionOK=()=>typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 let flight=null,ghost=null,onMapNavigate=null,pressedVehicle=null
 let previewView=null,viewDirty=true,overscan=0
 function home(){return [-410,-1120,W<620 ? .34:Math.min(.57,W/2730)]}
 function viewport(inspect){
  if(!inspect)return [W/2,H/2,W-96,H-180]
  const phone=W<=700
  const left=phone?14:370,right=phone?52:72
  const top=phone?110+(info.offsetHeight||H*.30):W<=840?112:82
  const bottom=phone?54:key.hidden?65:Math.max(100,(key.offsetHeight||0)+74)
  return [(W+left-right)/2,(H+top-bottom)/2,W-left-right,Math.max(72,H-top-bottom)]
 }
 function target([x,y],s,[u,v]){
  return [x-(u-W/2)/s,y-(v-H/2)/s,s]
 }
 function fit(list,inspect=false){
  const lo=k=>Math.min(...list.map(f=>f.box[k])),hi=k=>Math.max(...list.map(f=>f.box[k]))
  const box=viewport(inspect),pad=inspect?Math.min(144,box[3]*.55,box[2]*.45):0
  const s=clampMap(Math.min((box[2]-pad)/(hi(2)-lo(0)||1),(box[3]-pad)/(hi(3)-lo(1)||1)),visible.offset==null ? .001:.00001,2)
  return target([(lo(0)+hi(2))/2,(lo(1)+hi(3))/2],s,box)
 }
 function cancelMotion(){
  flight=null
  ghost?.remove();ghost=null
 }
 function move(to,duration=440,kind='travel'){
  onMapNavigate?.(kind)
  cancelMotion()
  tip.hidden=true
  if(!duration||!motionOK()){[cx,cy,scale]=to}
  else flight={from:[cx,cy,scale],to,start:performance.now(),duration,kind}
  queue(kind==='zoom'||kind==='pan')
 }
 function zoom(k,x=W/2,y=H/2,duration=230){
  const [u,v,s]=flight?.kind==='zoom'?flight.to:[cx,cy,scale]
  const next=clampMap(s*k,visible.offset==null ? .001:.00001,5)
  move([u+(x-W/2)*(1/s-1/next),v+(y-H/2)*(1/s-1/next),next],duration,'zoom')
 }
 function animate(now){
  frame=0
  if(flight){
   const {from,to,start,duration,kind}=flight
   const t=clampMap((now-start)/duration,0,1)
   const ease=kind==='zoom'?1-(1-t)**3:t*t*(3-2*t)
   scale=from[2]*(to[2]/from[2])**ease
   // Interpolate reciprocal scale for pointer-anchored zoom. A point under
   // the pointer remains there throughout the motion, including repeated ticks.
   const p=from[2]===to[2]?ease:(1/from[2]-1/scale)/(1/from[2]-1/to[2])
   cx=from[0]+(to[0]-from[0])*p
   cy=from[1]+(to[1]-from[1])*p
   if(t>=1){[cx,cy,scale]=to;flight=null}
   else queue(true)
  }
  if(!viewDirty&&(flight||pointers.size)&&previewView?.())return
  draw()
 }
 function queue(motion=false){
  if(!motion)viewDirty=true
  if(!frame)frame=requestAnimationFrame(animate)
 }
 // The renderer replaces SVG elements, so fade the previous drawing as one
 // compositor layer. The new drawing owns hit testing from the first frame.
 function fade(){
  if(!motionOK()||!canvas.animate)return
  ghost?.remove()
  const copy=document.createElementNS('http://www.w3.org/2000/svg','svg')
  copy.setAttribute('class','gmGhost')
  copy.setAttribute('aria-hidden','true')
  copy.innerHTML=canvas.innerHTML.replaceAll('gmPath','gmOldPath')
  canvas.after(copy)
  ghost=copy
  copy.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in-out'}).onfinish=()=>{
   copy.remove()
   if(ghost===copy)ghost=null
  }
 }
 function resize(){
  if(root.hidden)return
  if(W!==canvas.clientWidth||H!==canvas.clientHeight)cancelMotion()
  W=canvas.clientWidth;H=canvas.clientHeight
  if(!scale){
   initializeView()
  }
  queue()
 }
 const screen=([x,y])=>[(x-cx)*scale+W/2,(y-cy)*scale+H/2]
 const near=([x,y],m=0)=>x>=-m&&x<=W+m&&y>=-m&&y<=H+m
 const point=p=>p.map(v=>v.toFixed(1)).join(',')
 const path=pts=>'M'+pts.map(point).join('L')
 // Store at most one padded window per service. Only the display copy uses
 // this cache. Keep test paths and source alignments independent of the view.
 const curveWindows=new WeakMap()
 function routeWindow(f,runs,style,gap){
  const key=[scale,W,H,visible.offset,gap,style.smooth,style.radius,overscan].join('/')
  const old=curveWindows.get(f)
  if(old&&old.key===key&&old.paths===f.paths&&old.parts===f.parts){
   const dx=(old.x-cx)*scale,dy=(old.y-cy)*scale
   if(Math.abs(dx)<=80&&Math.abs(dy)<=80)return {curves:old.curves,ink:old.ink,dx,dy}
  }
  const curves=[]
  const margin=overscan+96
  // A rounded sample integrates the line on either side. Keep an extra
  // radius for the displacement and another for its entire integration span.
  const reach=(style.radius||0)+(style.smooth?24:0)
  const pad=margin+2*reach+2
  let first=-1,last=-1
  function flush(){
   if(first<0)return
   // Include a neighbor on each side, even for a single long crossing.
   // A two-point input would otherwise bypass the corner sampler.
   const points=[first?runs[first-1][1]:runs[0][0]]
   for(let i=first;i<=last;i++)points.push(runs[i][1])
   const pts=transitPoints(points,style)
   let stroke=null
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i]
    if(outside(a,b,margin)){stroke=null;continue}
    if(!stroke){stroke=[a];curves.push(stroke)}
    stroke.push(b)
   }
   first=last=-1
  }
  function outside(a,b,p){
   return a[0]<-p&&b[0]<-p||a[0]>W+p&&b[0]>W+p||
    a[1]<-p&&b[1]<-p||a[1]>H+p&&b[1]>H+p
  }
  let a=runs[0][0]
  for(let i=0;i<runs.length;i++){
   const b=runs[i][1]
   if(!outside(a,b,pad)){
    if(first>=0&&i>last+2)flush()
    if(first<0)first=Math.max(0,i-1)
    last=Math.min(runs.length-1,i+1)
   }
   a=b
  }
  flush()
  const ink=curves.map(path).join('')
  curveWindows.set(f,{key,x:cx,y:cy,paths:f.paths,parts:f.parts,curves,ink})
  return {curves,ink,dx:0,dy:0}
 }
 const batches=new Map()
 for(const f of features.filter(f=>f.network))for(const archive of [false,true]){
  const {width,context}=f,key=[width,context,status(f),archive].join('/')
  if(!batches.has(key))batches.set(key,{width,context,archive,status:status(f),d:''})
  for(const p of phaseStreetPaths(f,archive))batches.get(key).d+=path(p)
 }
 const returnTrace=(trip,color)=>'<path data-return="true" d="'+path(trip.returning.track.map(screen))+'" stroke="'+color+'" stroke-width="2.4" stroke-dasharray="6 5" opacity=".72"/>'
 const tag=f=>' data-feature="'+f.n+'"'+(f.type==='water'?' data-water=""':'')
 const active=f=>f===selected||f===selected?.parent
 const button=(data,label)=>'<button '+data+'>'+label+'</button>'
 function draw(){
  if(root.hidden||!W)return
  viewDirty=false
  const ids=drawBase()
  const grounds=[],rails=[],leaders=[],boxes=[],labels=[],fills=[],cases=[],roads=[],water=[],dots=[],lines=[],endpoints=[],hits=[],candidates=[],highlight=[]
  if(typeof drawNeighborhoodWays==='function')drawNeighborhoodWays(grounds)
  function reserve(x,y,w,h){
   const box=[x-w/2,y-h/2,x+w/2,y+h/2]
   if(box[0]<2||box[2]>W-2||box[1]<2||box[3]>H-2||boxes.some(b=>b[2]>box[0]&&b[0]<box[2]&&b[3]>box[1]&&b[1]<box[3]))return false
   boxes.push(box);return true
  }
  // Batch narrow corridors at city scale. At street scale use individually
  // selectable SVG paths with names, shoulders and per-feature review states.
  const ink=typeof world==='object'&&world?.ink
  const detail=!ink||scale*ink.feet>=2**ink.detail
  const localRoads=!ink||scale*ink.feet>=2**ink.local
  const overview=scale<.044
  if(overview&&visible.street&&visible.network&&!focus){
   const transform='translate('+(W/2-cx*scale)+' '+(H/2-cy*scale)+') scale('+scale+')'
   for(const batch of batches.values()){
    if(batch.archive!==references()||!batch.d)continue
    if(!localRoads&&batch.width<48)continue
    const w=Math.max(.95,batch.width*scale),stroke=progress?batch.status:ink?.street||'#fffdf6'
    const p='<path vector-effect="non-scaling-stroke" transform="'+transform+'" opacity="'+(batch.context ? .58:1)+'" d="'+batch.d+'"'
    cases.push(p+' stroke-width="'+(w+(scale<.011 ? .72:1.05))+'"/>')
    roads.push(p+' stroke="'+stroke+'" stroke-width="'+w+'"/>')
   }
  }
  for(const f of features){
   if(f.id==='R11-051')continue
   if((!detail&&f.type==='building')||(!localRoads&&f.type==='street'&&f.width<48))continue
   if(f.network&&(!visible.network||overview&&!active(f)))continue
   if(f.part&&!visible.parts||f.recovered&&!visible.recovered||!visible[f.type]||f.type==='building'&&scale<.056||focus&&f.regional)continue
   const [x,y,x2,y2]=f.box
   if(x>cx+(W/2+overscan)/scale||x2<cx-(W/2+overscan)/scale||y>cy+(H/2+overscan)/scale||y2<cy-(H/2+overscan)/scale)continue
   if(f.county&&!active(f)&&Math.max(x2-x,y2-y)*scale<2)continue
   const paths=scale<.018&&f.overview&&!active(f)?[f.overview]:phaseStreetPaths(f,references())
   if(!paths.length)continue
   const shapes=paths.map(r=>r.map(screen)),building=f.type==='building',wet=f.type==='water'
   if(f.shape){
    const pts=shapes[0],p=f.county&&f.shape==='line'?pts[Math.floor(pts.length/2)]:screen(f.center),d=shapes.map(path).join(''),polygon=f.shape==='polygon',rail=f.type==='rail',wet=f.type==='water'
    const color=progress&&!f.county?status(f):ink&&['rail','water','park'].includes(f.type)?ink[f.type]:rail?(f.id.startsWith('geo-tram-')?'#8b684b':'#625549'):wet?'#6399a7':f.type==='crossing'?'#724d38':'#659068'
    if(f.shape==='point'){
     if(scale<.021&&!active(f))continue
     rails.push('<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(active(f)?7:4)+'" fill="'+color+'" stroke="#fffdf5" stroke-width="1.5"'+tag(f)+'/>' )
    }else if(polygon){
     grounds.push('<path d="'+d+'Z" fill-rule="evenodd" fill="'+color+'" fill-opacity="'+(ink?1:wet ? .76:.40)+'" stroke="'+color+'" stroke-width="'+(f.county ? .6:1.4)+'"'+tag(f)+'/>')
    }else{
     const weight=rail?(overview?1.8:2.5):f.channel?Math.max(3,Math.min(90,f.channel*scale)):Math.max(.8,Math.min(3,scale*32))
     const stroke='<path d="'+d+'" stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+weight+'"'+tag(f)+'/>'
     ;(rail?rails:water).push(stroke)
     if(rail&&detail)rails.push('<path d="'+d+'" stroke="#f6efe1" stroke-width="1" stroke-dasharray="4 6" pointer-events="none"/>')
     if(!f.county||!overview||rail||f.channel)hits.push('<path d="'+d+'" stroke-width="9"'+tag(f)+'/>')
    }
    if(active(f))highlight.push('<path d="'+d+(polygon?'Z':'')+'" stroke="#102f29" stroke-width="3" stroke-dasharray="4 3"/>')
    if(visible.labels&&f.label&&(scale>.028||f.channel||f.county&&polygon&&(x2-x)*scale>90))candidates.push({f,p:[p[0],p[1]-(f.shape==='point'?15:0)],size:1000})
    continue
   }
   const d=shapes.map(pts=>path(pts)+(building?'Z':'')).join('')
   const line='<path d="'+d+'"'+(f.context?' opacity=".58"':'')
   const color=progress?status(f):ink?wet?ink.water:building?ink.building:ink.street:wet?'#6097a1':building?(f.label?'#b5b3a0':'#c9c4b2'):'#fffdf6'
   if(building){
    fills.push(line+tag(f)+' fill-rule="evenodd" '+(f.shelter?'fill-opacity=".52" stroke-dasharray="3 2" ':'')+'fill="'+color+'" stroke="#f6f1e4" stroke-width=".85"/>')
    if(visible.labels&&!focus&&f.label&&scale>.28)candidates.push({f,p:screen(f.center),size:(x2-x)*(y2-y)})
   }else{
    const weight=wet?(f.kind==='river'?5:2):Math.max(.95,scale*f.width)
    const taper=tapers[f.id]
    if(taper&&scale>.055){
     const from=index.get(taper.from)
     const pts=streetTaper(shapes[0],scale*from.width,weight,scale*taper.feet)
     if(pts){
      const outline='<path d="'+path(pts)+'Z"'
      cases.push(outline+' stroke-width="1.8"/>')
      roads.push(outline+tag(f)+' fill="'+color+'"/>')
     }
    }
    if(!wet)cases.push(line+' stroke-width="'+(weight+(scale>.1?1.8:.8))+'"/>')
    ;(wet?water:roads).push(line+tag(f)+' stroke="'+color+'" stroke-width="'+weight+'"'+(f.kind==='former'?' stroke-dasharray="5 5"':'')+'/>')
    if(weight<9)hits.push(line+tag(f)+' stroke-width="9"/>')
    if(detail&&visible.labels&&f.label&&(!focus||scale>.35)){
     const pts=shapes[0],first=pts[0],last=pts.at(-1)
     const len=Math.hypot(first[0]-last[0],first[1]-last[1])
     if(len>f.label.length*7+22)candidates.push({f,pts: first[0]>last[0]?pts.slice().reverse():pts,len,wet})
    }
   }
   if(active(f))highlight.push(line+' fill="none" stroke="#122f2c" stroke-width="3" stroke-dasharray="7 3"/>')
  }
  reference.placeNames(places,screen,reserve,visible.labels,scale)
  drawOverlays(highlight)
  const reader=!!ink
  const showMarkers=(visible.markers??visible.route)&&(!ink||scale>=.024)
  if((visible.route||showMarkers)&&selected?.type!=='fleet'){
   const style=typeof atlasLineStyle==='function'?atlasLineStyle(scale):null
   const gap=style?2*style.offset:clampMap(scale*27,1.7,5.5),width=style?style.thickness:gap*.73,ends=[],boarding=new Map()
   for(const f of allRoutes){
    const base=progress?status(f):focus||f.towns?f.color:'#886143'
    const color=active(f)&&!progress&&!focus?'#a0341f':base
    // Fit the tested streets before applying visual lane offsets.
    if(visible.route&&active(f)&&f.trip?.returning)lines.push(returnTrace(f.trip,color))
    const tested=f.trip?.segments||f.test?.segments
    const paths=tested?tested.map(s=>s.points):f.paths
    const parts=tested?tested.map(s=>f.trip?.segments?s.part:f.parts[s.part]):f.parts
    const runs=paths.map(([a,b],i)=>{
     const offset=visible.offset===false?0:parts[i].lane*gap
     const shift=p=>{
      const [x,y]=screen(p),normal=parts[i].normal
      if(normal)return [x+normal[0]*offset,y+normal[1]*offset]
      return parts[i].h?[x+.24254*offset,y+.97014*offset]:[x+.97014*offset,y-.24254*offset]}
     return [shift(a),shift(b)]
    })
    if(visible.offset!==false)for(let i=1;i<runs.length;i++){
     const prev=runs[i-1],next=runs[i]
     if(parts[i-1].normal||parts[i].normal){
      prev[1]=next[0]=tramMix(prev[1],next[0],.5)
     }else if(parts[i-1].h!==parts[i].h){
      const a=prev[1],b=next[0],dx=b[0]-a[0],dy=b[1]-a[1],u=parts[i].h?[.24254,.97014]:[.97014,-.24254]
      const t=dx*u[0]+dy*u[1]
      prev[1]=next[0]=[a[0]+u[0]*t,a[1]+u[1]*t]
     }
    }
    let displayRuns=runs,ink=null,shiftPath=''
    if(visible.route&&style&&(style.radius||style.smooth)&&runs.length){
     const windowPath=routeWindow(f,runs,style,gap)
     const {curves,dx,dy}=windowPath
     ink=windowPath.ink
     if(dx||dy)shiftPath='transform="translate('+dx+' '+dy+')" '
     displayRuns=[]
     if(scale>=(focus ? .24 : .55))for(const curve of curves){
      const pts=dx||dy?curve.map(([x,y])=>[x+dx,y+dy]):curve
      for(let i=1;i<pts.length;i++)displayRuns.push([pts[i-1],pts[i]])
     }
    }
    const dim=selected&&(selected.type==='route'||selected.parent)&&!active(f)
    if(visible.route&&ink!==''){
     const d=ink??path(displayRuns.flat()),line='<path '+shiftPath+(routeDashed(f)?'stroke-dasharray="7 4" ':'')+'d="'+d+'"'
     if(progress)lines.push(line+' stroke="#fffaf0" stroke-width="'+(width+1.55)+'"/>')
     lines.push(line+tag(f)+' stroke="'+color+'" stroke-width="'+width+'" opacity="'+(dim ? .26:focus||progress||active(f)?1:.52)+'"/>')
     if(active(f))highlight.push(line+' stroke="'+color+'" stroke-width="'+(style?width:width+1.5)+'"/>')
     if(reader&&selected===f)world.route={d,ends:[runs[0][0],runs.at(-1)[1]]}
     hits.push(line+tag(f)+' stroke-width="'+(focus?9:5)+'"/>')
    }
    if(showMarkers&&!f.towns&&(visible.offset==null||scale>=.001||active(f)))for(const i of [0,1]){
     const k=i?runs.length-1:0,p=runs[k][i],q=runs[k][1-i]
     if(!near(p))continue
     const h=parts[k].h,axis=h?0:1
     ends.push({f,color,p,h,terminal:f.trip?.from?(i?f.trip.to:f.trip.from):null,base:screen(paths[k][i]),sign:Math.sign(p[axis]-q[axis])||1,tolerance:scale*6})
    }
    if(reader&&!showMarkers)continue
    if(f.towns&&showMarkers&&(active(f)||(!selected&&scale<.001))){
     for(const {name,p,n} of f.towns){
      const [x,y]=screen(p)
      if(!near([x,y])||!reserve(x,y-6,name.length*7+14,26))continue
      endpoints.push('<circle'+tag(n==null?f:{n})+' cx="'+x+'" cy="'+y+'" r="3.5" fill="'+color+'" stroke="#fff"/>')
      if(visible.labels)labels.push('<text x="'+x+'" y="'+(y-8)+'" text-anchor="middle" font-weight="700" font-size="12" stroke="#fffdf6" stroke-width="3" fill="#253d34">'+esc(name)+'</text>')
     }
    }
    if(visible.route&&scale>=(focus ? .24:.55))for(const stop of f.calls){
     if(!near(screen(stop.center),overscan))continue
     // Place the boarding symbol on its own display lane. Keep the source point untouched.
     const [sx,sy]=screen(stop.center)
     let x=sx,y=sy,best=Infinity
     for(const [[ax,ay],[bx,by]] of displayRuns){
      const dx=bx-ax,dy=by-ay
      const t=clampMap(((sx-ax)*dx+(sy-ay)*dy)/(dx*dx+dy*dy||1),0,1)
      const px=ax+t*dx,py=ay+t*dy,distance=Math.hypot(px-sx,py-sy)
      if(distance<best){x=px;y=py;best=distance}
     }
     if(!boarding.has(stop.platform))boarding.set(stop.platform,[])
     boarding.get(stop.platform).push({stop,color,x,y,dim})
    }
   }
   for(const [platform,points] of boarding){
    const hit=points.find(p=>selected===p.stop)||points.find(p=>!p.dim)
    if(!hit)continue
    const {stop,color}=hit
    const r=selected===stop?7:4.3
    const label=esc(stop.name+(stopSuffix(stop))+' · '+points.map(p=>p.stop.parent.name).join(' / '))
    let shape
    if(points.length===1){
     const {x,y}=hit
     if(!near([x,y],r+overscan))continue
     boxes.push([x-r-2,y-r-2,x+r+2,y+r+2])
     shape='<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'
    }else{
     // A single round-ended bar across the outermost serving lanes.
     // Resolve a common station, preserving the direction of the street.
     const theta=Math.atan2(1,4)
     const angle=platform.angle??(platform.h?Math.PI/2-theta:-theta)
     const u=Math.cos(angle),v=Math.sin(angle)
     const offsets=points.map(p=>p.x*u+p.y*v)
     const lo=Math.min(...offsets),hi=Math.max(...offsets)
     const across=points.reduce((s,p)=>s+p.y*u-p.x*v,0)/points.length
     const x=(lo+hi)*u/2-across*v,y=(lo+hi)*v/2+across*u
     const dx=Math.abs(u)*(hi-lo)/2+r+2,dy=Math.abs(v)*(hi-lo)/2+r+2
     if(!near([x,y],Math.max(dx,dy)+overscan))continue
     boxes.push([x-dx,y-dy,x+dx,y+dy])
     const w=hi-lo+2*r
     shape='<rect transform="translate('+x+' '+y+') rotate('+angle*180/Math.PI+')" x="'+(-w/2)+'" y="'+(-r)+'" width="'+w+'" height="'+2*r+'" rx="'+r+'"'
    }
    const stroke=progress?status(stop):points.length>1&&focus&&!active(stop.parent)?'#183e38':color
    dots.push(shape+tag(stop)+' data-lines="'+points.map(p=>p.stop.parent.line).join(' ')+'" stroke="'+stroke+'" stroke-width="2.6" fill="#fffdf5"><title>'+label+'</title>'+(points.length>1?'</rect>':'</circle>'))
   }
   const obstacles=[]
   const origin=canvas.getBoundingClientRect()
   for(const el of $$('#game-map .gmTools > *,#gmBar,#gmKey,.gmZoom')){
    if(el.hidden)continue
    const b=el.getBoundingClientRect()
    obstacles.push([b.left-origin.left,b.top-origin.top,b.right-origin.left,b.bottom-origin.top])
   }
   for(const {f,color,p:[x,y],a,b,elbow,terminal} of gameCallouts(ends,W,H,boxes,obstacles)){
    leaders.push('<path'+tag(f)+' d="M'+x+','+y+'L'+point(elbow)+'L'+a+','+b+'" stroke="'+color+'" stroke-width="1.3"/>')
    endpoints.push('<g'+tag(f)+'><circle cx="'+a+'" cy="'+b+'" r="10.5" fill="'+color+'" stroke="#fff" stroke-width="1.5"/><text x="'+a+'" y="'+(b+3.7)+'" text-anchor="middle" font-size="11" fill="white" stroke="#1a332d" stroke-width="1.6">'+f.line+'</text><title>'+esc(terminal?terminal.join(' · '):f.name)+'</title></g>')
   }
  }
  collectLabels(candidates)
  if(visible.labels&&!visible.coverage&&!focus&&scale<.043){
   for(const f of locators){
    const [x,y]=screen(f.center)
    if(!reserve(x,y,f.name.length*7.6+10,24))continue
    labels.push('<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="13" font-weight="700" stroke="#f9f6e9" stroke-width="4" fill="#284841">'+esc(f.name)+'</text>')
   }
  }
  const labeled=new Map()
  for(const {f,p,pts,len,wet} of candidates.sort((a,b)=>(a.f.type==='gis')-(b.f.type==='gis')||(b.len||0)-(a.len||0)||(b.size||0)-(a.size||0))){
   const label=f.label,mid=p||pts[0].map((v,i)=>(v+pts.at(-1)[i])/2)
   const [x,y]=mid
   if(!near(mid)||labeled.get(label)?.some(q=>Math.hypot(q[0]-x,q[1]-y)<(p?460:220)))continue
   const w=label.length*(p?6.5:7.2)+14
   if(p){
    if(!reserve(x,y,w,24))continue
    labels.push('<text x="'+x+'" y="'+(y+4)+'" font-size="12" fill="#2c433b" stroke="#fff9e9" stroke-width="3" text-anchor="middle">'+esc(label)+'</text>')
   }else{
    const a=pts[0],b=pts.at(-1)
    if(!reserve(x,y,w*Math.abs(b[0]-a[0])/len+16,w*Math.abs(b[1]-a[1])/len+16))continue
    const id='gmPath'+f.n
    labels.push('<path id="'+id+'" d="'+path(pts)+'" fill="none"/><text dy="4" text-anchor="middle" font-size="13" fill="'+(f.type==='gis'?'#254a60':wet?'#164967':'#514735')+'" stroke="#fffdf6" stroke-width="3.5"><textPath href="#'+id+'" startOffset="50%">'+esc(label)+'</textPath></text>')
   }
   if(!labeled.has(label))labeled.set(label,[])
   labeled.get(label).push(mid)
  }
  const group=(arr,style='')=>'<g '+style+'>'+arr.join('')+'</g>'
  drawTrip(highlight)
  canvas.innerHTML='<g stroke-linejoin="round" stroke-linecap="round" fill="none">'+
   group([...grounds,...water,group(cases,'stroke="'+(scale<.055?'#998f7d':'#c0b9a4')+'"'),...roads,...rails,...fills],'opacity="'+(focus ? .42:1)+'"')+
   group(lines)+group(highlight,'pointer-events="none"')+group(labels,'pointer-events="none"')+
   group(hits,'stroke="transparent"')+group(dots)+group(leaders)+group(endpoints)+ids+(selected?.type==='fleet'&&visible.route?'<g id="gmUnits"></g>':'')+(selected?.train&&visible.route?carIcon:'')+'</g>'
  paintVehicles()
  paintScale()
 }
 function paintScale(){
  const target=(W<520?58:92)/scale
  const dist=[5,10,20,25,50,100,200,500,1000,2000,2640,5280,10560,26400,52800,132000,264000,528000,1056000,2640000,5280000].filter(n=>n<=target).at(-1)||5
  $('#gmScale').innerHTML=(dist>=2640?dist/5280+' mi':dist+' ft')+'<b style="width:'+Math.round(dist*scale)+'px"></b>'
 }
 const control=k=>$('[data-gm="'+k+'"]')
 const close=button('data-gm="close" class="gmClose" aria-label="Close panel"','×')
 const pointers=new Map()
 const local=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 let down=null
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  cancelMotion()
  tip.hidden=true
  const p=local(e)
  pointers.set(e.pointerId,p);down=pointers.size===1?{p,f:feature(e),unit:e.target.closest?.('[data-unit]')?.dataset.unit}:null
  if(down?.unit!=null)down.vehicle=pressedVehicle?.(down.unit)
  canvas.setPointerCapture(e.pointerId)
 }
 function gesture(){
  const [[x,y],[a,b]=[x,y]]=pointers.values()
  return [(x+a)/2,(y+b)/2,Math.hypot(x-a,y-b)]
 }
 canvas.onpointermove=e=>{
  const p=local(e)
  if(!pointers.has(e.pointerId)){
   const f=feature(e);tip.hidden=!f||e.pointerType==='touch'
   if(!tip.hidden){tip.textContent=f.platform?.members.length>1?f.name+' · Routes '+f.platform.members.map(s=>s.parent.line).join(', '):tipName(f);tip.style.left=Math.max(5,Math.min(W-214,p[0]+13))+'px';tip.style.top=Math.max(3,p[1]-42)+'px'}
   return
  }
  const [x,y,d]=gesture()
  pointers.set(e.pointerId,p)
  const [a,b,t]=gesture()
  if(down&&Math.hypot(down.p[0]-p[0],down.p[1]-p[1])>4)down=null
  if(down)return
  if(!d)onMapNavigate?.('pan')
  cx-=(a-x)/scale;cy-=(b-y)/scale
  if(t&&d)zoom(t/d,a,b,0);else queue(true)
 }
 canvas.onpointerleave=()=>tip.hidden=true
 canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId))return
  if(down)tap(down)
  else if(!pointers.size&&previewView)queue()
  down=null
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(pointers.delete(e.pointerId)&&!pointers.size&&previewView)queue()
  down=null
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();tip.hidden=true;zoom(Math.exp(-clampMap(e.deltaY*(e.deltaMode?16:1),-170,170)*.003),...local(e),170)},{passive:false})
 canvas.onkeydown=e=>{
  if(['+','=','-'].includes(e.key))zoom(e.key==='-' ? .75:1.333)
  else if(e.key.startsWith('Arrow')){
   const [x,y,s]=flight?.kind==='pan'?flight.to:[cx,cy,scale]
   move([x+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*96/s,
    y+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*96/s,s],190,'pan')
  }else return
  e.preventDefault()
 }
 root.onkeydown=e=>{if(e.key==='Escape'&&(!info.hidden||!menu.hidden)){e.preventDefault();clear();canvas.focus()}}
