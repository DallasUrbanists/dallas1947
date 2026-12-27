// WGS84, north up. Local tangent-plane metres at the center of the study.
function makeAtlas(){
 const canvas=$('#basemap'),ctx=canvas.getContext('2d'),plate=$('.plate'),tip=$('#mapTip')
 const project=([lng,lat])=>[(lng+96.7998)*93684,(32.7776-lat)*110906]
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 const path=(lines,closed=false)=>{
  const p=new Path2D()
  for(const l of lines){
   l.forEach((v,i)=>i?p.lineTo(...project(v)):p.moveTo(...project(v)))
   if(closed)p.closePath()
  }
  return p
 }
 const sites=atlas.buildings.filter(b=>['shown','predecessor'].includes(b.status)).map((b,i)=>{
  const corners=b.rings.flat().map(project)
  const bounds=[0,1].map(n=>corners.map(v=>v[n])).map(v=>[Math.min(...v),Math.max(...v)])
  const [x,y]=bounds.map(([a,b])=>(a+b)/2)
  return {...b,i,x,y,bounds,shape:path(b.rings,true),terms:[b.name,b.address,b.block,b.id].join(' ').toLowerCase()}
 })
 // Each reach starts a new subpath, including consecutive observations
 // on the same sheet. Never connect, extend or smooth across missing data.
 const water=path(atlas.water.map(r=>r.points))
 const palette={confirmed:['#265842','#0b382a'],probable:['#6b9681','#336252'],inferred:[null,'#a26324'],unresolved:[null,'#706c62']}
 const labels=districts.map((d,i)=>{
  const b=document.createElement('button')
  b.className='pin';b.dataset.pick=i
  $('#mapLabels').append(b)
  return b
 })
 let w=0,h=0,cx=0,cy=0,s=0,base=0,study=false,chosen=null,hover=null,pending=0
 const maximum=9
 const screen=([x,y])=>[(x-cx)*s+w/2,(y-cy)*s+h/2]
 const world=([x,y])=>[(x-w/2)/s+cx,(y-h/2)/s+cy]
 const eventPoint=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 function contain(){
  // Keep some of the documented sheet area in view during a drag.
  const [[left,bottom],[right,top]]=atlas.coverage.map(project)
  const dx=Math.min(w/s*.33,(right-left)/2),dy=Math.min(h/s*.33,(bottom-top)/2)
  cx=clamp(cx,left+dx,right-dx);cy=clamp(cy,top+dy,bottom-dy)
 }
 const cityScale=()=>Math.min(w/7540,h/5530)
 const buildingScale=()=>Math.min(.32,base*3.1)
 function reset(){
  cx=cy=0;s=base;chosen=hover=null;study=false;tip.hidden=true
 }
 function size(){
  const b=canvas.getBoundingClientRect()
  if(!b.width||!b.height)return false
  const wasHome=!base||s<=base+.00001
  w=b.width;h=b.height;base=cityScale()
  if(wasHome)s=base
  const k=Math.min(3,devicePixelRatio||1)
  if(canvas.width!==Math.round(w*k)||canvas.height!==Math.round(h*k)){
   canvas.width=Math.round(w*k);canvas.height=Math.round(h*k)
  }
  return true
 }
 function update(){
  const before=study
  study=s>=buildingScale() && Math.abs(cx)<840+w/(2*s) && Math.abs(cy+240)<505+h/(2*s)
  if(!study)chosen=null
  if(study&&!before){district=0;resetFilters();$('#districtSelect').value=0}
  if(s<=base+.00001){cx=cy=0;s=base}
  contain()
  if(before!==study){showNeighborhood();return}
  schedule()
 }
 function zoom(f,p=[w/2,h/2],from=p){
  const [x,y]=world(from)
  s=clamp(s*f,base,maximum)
  cx=x-(p[0]-w/2)/s;cy=y-(p[1]-h/2)/s
  hover=null;tip.hidden=true
  update()
 }
 function focus(i,center=true){
  const b=sites[i]
  district=0;$('#districtSelect').value=0;resetFilters()
  chosen=b;study=true
  if(center){cx=b.x;cy=b.y;s=Math.max(s,Math.min(2.7,Math.max(1.55,w/375)))}
  tip.hidden=true;hover=null
  showNeighborhood()
  canvas.focus({preventScroll:true})
 }
 function explore(){
  s=0;focus(Math.max(0,sites.findIndex(b=>b.id==='C9-P17')))
 }
 function step(n){
  if(study)focus(((chosen?.i??(n>0?-1:0))+n+sites.length)%sites.length)
  else setDistrict(district+n)
 }
 function detail(){
  const p=$('.summary')
  p.classList.toggle('viewSite',study)
  for(const [k,label] of [['#prev','Previous'],['#next','Next']])$(k).setAttribute('aria-label',label+(study?' building section':' neighborhood'))
  if(!study)return false
  const b=chosen
  const title=b?.name||b?.address?.split(' / ')[0]||(b?'Building '+b.id:'Downtown survey')
  const note=!b?'Blank areas have no verified map detail. Select Why the gaps? to learn more.':
   b.status==='predecessor'?'This outline is from the revised Sanborn sheet. The earlier building’s exact footprint is unknown.':
   palette[b.confidence][0]?'Presence is supported. The outline follows the revised Sanborn sheet. The exact 1947 edges and height remain open.':
   'The survey records this outline. Its presence in March 1947 is '+(b.confidence==='inferred'?'inferred from limited evidence.':'unresolved.')
  const badge=b?'<b class="confidence '+b.confidence+'">'+b.confidence+'</b>':''
  $('#active').innerHTML='<i class="dot live"></i>Downtown survey'
  $('#overview').innerHTML='<h2>'+escape(title)+'</h2>'+
   (b?'<p>'+escape((b.name?b.address:b.address.split(' / ').slice(1).join(' / '))||'Block '+b.block+' · Downtown Dallas')+'</p>'+
   '<dl class="facts"><div><dt>Survey section</dt><dd>'+b.id+'</dd></div><div><dt>1947 evidence</dt><dd>'+badge+'</dd></div><div><dt>In the game</dt><dd>'+(b.status==='predecessor'?'Earlier structure':'Shown')+'</dd></div><div><dt>Sanborn sheet</dt><dd>'+escape(b.sheet)+'</dd></div></dl>':
   '<p>Choose a footprint to see its address, section ID and research status. Each outline is a surveyed building section. A single property can have several sections.</p>')+
   (b?'<button class="sectionChecks" data-section="'+b.id+'"><span>Section progress '+arrow+'</span><span class="sectionMeters">'+meters(bySection.get(b.id).score,true)+'</span></button>':'')+
   '<button class="plain findSite" data-action="find">Search '+sites.length+' building sections '+arrow+'</button>'+
   '<p class="note">'+note+'</p>'
  $('#details').innerHTML='Back to neighborhoods '+arrow
  return true
 }
 function find(){
  display('<div class="caps">Downtown · '+snapshot.blocks+' blocks</div><h2 id="modalTitle">Find a building</h2>'+
   '<input id="siteQuery" type="search" placeholder="Name, street, address or survey ID" aria-label="Name, street, address or survey ID">'+
   '<p class="fine" id="count" aria-live="polite"></p><div id="results"></div>')
  const input=$('#siteQuery')
  function list(){
   const terms=input.value.trim().toLowerCase().split(/\s+/)
   const results=sites.filter(b=>terms.every(t=>b.terms.includes(t)))
   $('#count').textContent=results.length+' of '+sites.length+' sections'
   $('#results').innerHTML=results.map(b=>'<button data-site="'+b.i+'"><b>'+escape(b.name||b.address||b.id)+'</b><small>'+b.id+(b.name?' · '+escape(b.address):'')+'</small></button>').join('')||'<p>Try a street name or block ID.</p>'
   $('#results').scrollTop=0
  }
  input.oninput=list;input.onkeydown=e=>{if(e.key==='Enter')$('#results button')?.click()}
  list();input.focus()
 }
 function gaps(){
  display('<div class="caps">Map coverage · March 1947</div><h2 id="modalTitle">Why the gaps?</h2>'+
   '<p>Blank space means we lack verified geometry for that location. A street, track or footpath may have existed there.</p>'+
   '<h3>Streets and sidewalks</h3><p>Building addresses tell us which streets people used. They cannot give us exact curb lines. We leave the spaces between surveyed blocks open.</p>'+
   '<button class="plain" data-inventory="streets">Review street and sidewalk checks '+arrow+'</button>'+
   '<h3>Tracks and routes</h3><p>A timetable or a documented turn can establish a connection without fixing its course on the ground. The map leaves out schematic routes and does not connect isolated observations.</p>'+
   '<button class="plain" data-inventory="systems">Review systems checks '+arrow+'</button>'+
   '<h3>City and neighborhood limits</h3><p>Neighborhood names help you browse the project. Exact 1947 boundaries are still under review. No estimated outlines are drawn.</p>'+
   '<button class="plain" data-action="sources">Sources and legend '+arrow+'</button>')
 }
 function sources(){
  const census=snapshot.references.D290[2]+'dallas-texas-census-enumeration_districts-1940-'
  const link=(href,name)=>'<a rel="noreferrer" target="_blank" href="'+escape(href)+'">'+name+'</a>'
  display('<div class="caps">Map notes · March 2, 1947</div><h2 id="modalTitle">Reading the map</h2>'+
   '<p>Seven labels locate project areas. Their percentages cover tracked work. The Downtown survey contains '+sites.length+' visible sections. It omits '+snapshot.held+' held and '+snapshot.excluded+' excluded sections.</p>'+
   '<h3>Building outlines</h3><div class="swatches">'+legend()+'</div>'+
   '<p>Solid shapes mark probable or confirmed presence. Hollow shapes mark limited evidence. Dashed outlines mark unresolved presence. A gold border highlights your selection.</p>'+
   '<p>Outlines follow the surveyed Sanborn plans. Sheets in '+link(snapshot.references.D08[2],'D08')+' carry revisions through May 1950. The '+link(snapshot.references.D09[2],'earlier D09 volume')+' provides a comparison. Neither sheet alone fixes every building’s shape on March 2, 1947.</p>'+
   '<h3>Trinity River · 1934</h3><p>Blue marks follow separate portions of the channel on the September 1934 Dallas Public Works map, copied for the 1940 census. The strokes show where the earlier map places the river. They give no measurement of its width or 1947 banks.</p>'+
   '<p>D290 · University of Texas at Austin · sheets '+[5,11,14,16].map(n=>link(census+n+'.jpg',n===16?'16 (title)':n)).join(', ')+'.</p>'+
   '<h3>Map controls</h3><p>Drag to pan. Zoom with the wheel, pinch or double-click. With the map focused, use the arrow keys, +, − and Home. Press Enter to find a building.</p>'+
   '<button class="plain" data-action="gaps">Why the gaps? '+arrow+'</button>')
 }
 function legend(){
  return Object.keys(palette).filter(k=>sites.some(b=>b.confidence===k)).map(k=>'<span class="'+k+'">'+k+'</span>').join('')
 }
 function placeLabels(){
  const compact=w<560
  plate.classList.toggle('detail',study)
  $('#study').hidden=!study;$('#layer').hidden=study
  $('.inspect').hidden=study
  const boxes=[]
  for(const [i,d] of districts.entries()){
   const b=labels[i]
   b.hidden=study
   if(study)continue
   const [x,y]=screen(project(d.slice(2,4)))
   if(x<0||y<0||x>w||y>h){b.hidden=true;continue}
   const v=pct(scores(d)[metric])
   b.setAttribute('aria-pressed',district===i)
   b.setAttribute('aria-label',d[1]+', '+metrics[metric]+' '+v)
   if(b.dataset.value!==v){b.innerHTML=d[1]+'<small>'+v+'</small>';b.dataset.value=v}
   const r=b.offsetWidth/2+3
   const [dx,dy]=(compact?[[0,-48],[-36,-56],[-13,-48],[42,0],[20,39],[0,25],[-5,43]]:
    [[0,-62],[-35,6],[0,7],[27,4],[0,12],[5,6],[-5,-14]])[i]
   const u=clamp(x+dx,r+12,w-r-(compact&&i===2?23:12))
   let t=clamp(y+dy,compact?(i===2?84:66):62,h-83)
   for(let j=0;j<5;j++){
    const clash=boxes.find(k=>Math.abs(k.x-u)<k.r+r&&Math.abs(k.y-t)<(compact?43:55))
    if(!clash)break
    t=clash.y+(t>clash.y?1:-1)*(compact?44:56)
   }
   if(t<40||t>h-68){b.hidden=true;continue}
   b.style.left=u+'px';b.style.top=t+'px'
   boxes.push({x:u,y:t,r})
  }
 }
 function render(){
  if(!size())return
  const k=canvas.width/w
  ctx.setTransform(k,0,0,k,0,0)
  ctx.fillStyle='#eee8d5';ctx.fillRect(0,0,w,h)
  ctx.lineJoin='round';ctx.lineCap='butt'
  ctx.save();ctx.translate(w/2-s*cx,h/2-s*cy);ctx.scale(s,s)
  function stroke(p,color,width,dash=[]){
   ctx.strokeStyle=color;ctx.lineWidth=width/s;ctx.setLineDash(dash.map(v=>v/s));ctx.stroke(p);ctx.setLineDash([])
  }
  function fill(p,c){ctx.fillStyle=c;ctx.fill(p,'evenodd')}
  // Water is earlier regional context only. A screen-space stroke
  // records the trace without projecting a width or drawing the banks.
  const showWater=!study&&s<.32
  if(showWater)stroke(water,'#518789',3)
  const visible=sites.filter(b=>b.bounds[0][0]<=cx+w/(2*s)&&b.bounds[0][1]>=cx-w/(2*s)&&b.bounds[1][0]<=cy+h/(2*s)&&b.bounds[1][1]>=cy-h/(2*s))
  for(const b of visible){
   const [body,border]=palette[b.confidence]
   if(body)fill(b.shape,body)
   stroke(b.shape,border,study?clamp(s*.6,.8,1.55):.52,b.confidence==='unresolved'?[3,2]:[])
  }
  if(study)for(const b of [chosen,hover]){
   if(!b)continue
   // Selection never fills a plan whose target-date presence is in doubt.
   stroke(b.shape,'#173f37',4)
   stroke(b.shape,b===chosen?'#ffbd45':'#fff8da',2.3)
  }
  ctx.restore()
  const occupied=[]
  function type(str,p,a,size,ink,serif=false,priority=false){
   const [x,y]=screen(p)
   if(x<0||y<0||x>w||y>h)return
   ctx.font=(serif?'italic bold '+size+'px Georgia':'600 '+size+'px "Segoe UI",sans-serif')
   const l=ctx.measureText(str).width+6
   const dx=(l*Math.abs(Math.cos(a))+size*Math.abs(Math.sin(a)))/2
   const dy=(size*Math.abs(Math.cos(a))+l*Math.abs(Math.sin(a)))/2
   if(x<dx+6||x>w-dx-6||y<dy+7||y>h-7-dy)return
   if(!priority&&occupied.some(t=>Math.abs(x-t.x)<dx+t.dx+4&&Math.abs(y-t.y)<dy+t.dy+3))return
   occupied.push({x,y,dx,dy})
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.textBaseline='middle';ctx.textAlign='center'
   ctx.lineWidth=3;ctx.strokeStyle='#fff9e5';ctx.strokeText(str,0,0);ctx.fillStyle=ink;ctx.fillText(str,0,0);ctx.restore()
  }
  if(showWater){
   for(const reach of atlas.water){
    const points=reach.points.map(project)
    const label=w<560?'Trinity · 1934':'Trinity River · 1934'
    for(let j=1;j<points.length;j++){
     const [x,y]=points[j-1],[u,v]=points[j]
     if(Math.hypot(u-x,v-y)*s<(w<560?68:106))continue
     const a=Math.atan2(v-y,u-x)
     type(label,[(x+u)/2+Math.sin(a)*13/s,(y+v)/2-Math.cos(a)*13/s],a,w<560?12:14,'#2b6a70',true)
     if(occupied.length)break
    }
    if(occupied.length)break
   }
  }
  if(study){
   if(chosen?.name)type(chosen.name,[chosen.x,chosen.y],-.244,14,'#143d32',true,true)
   if(s>1.05){
    const named=new Set([chosen?.name])
    for(const b of visible){
     if(!b.name||!palette[b.confidence][0]||named.has(b.name))continue
     named.add(b.name)
     if(b.name.length>26)continue
     type(b.name,[b.x,b.y],-.244,12,'#143d32',true)
    }
   }
  }
  placeLabels()
  $('[data-action="out"]').disabled=s<=base+.00001
  $('[data-action="in"]').disabled=s>=maximum
  const length=[1000,500,250,100,50,25,10,5,2,1].find(v=>v*s<(w<560?58:98))
  $('#scale').textContent=length===1000?'1 km':length+' m'
  $('#scale').style.width=length*s+'px'
  const mode=!visible.length?'gap':study?'survey':'overview'
  const legendMode=mode+(showWater?'Water':'')
  if($('#mapGuide').dataset.mode!==legendMode){
   $('#mapGuide').innerHTML=mode==='survey'?'<span class="swatches">'+legend()+'</span>':
    (showWater?'<span class="riverKey">Trinity · 1934</span>':'')+
    (mode==='gap'?'No surveyed buildings in view.':'Blank areas lack verified map detail.')
   $('#mapGuide').dataset.mode=legendMode
  }
 }
 function schedule(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;render()})}
 function hit(p){
  const [x,y]=world(p)
  for(let i=sites.length-1;i>=0;i--){
   const b=sites[i],[[a,c],[d,f]]=b.bounds
   if(x>=a&&x<=c&&y>=d&&y<=f){
    ctx.save();ctx.resetTransform()
    const inside=ctx.isPointInPath(b.shape,x,y,'evenodd')
    ctx.restore()
    if(inside)return b
   }
  }
  return null
 }
 const fingers=new Map()
 let moved=false,start=null
 const midpoint=([[a,b],[c,d]])=>[(a+c)/2,(b+d)/2]
 const distance=([[a,b],[c,d]])=>Math.max(1,Math.hypot(a-c,b-d))
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  const p=eventPoint(e)
  if(!fingers.size){start=p;moved=false}
  tip.hidden=true;hover=null;fingers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId)
  if(fingers.size>1)moved=true
 })
 canvas.addEventListener('pointermove',e=>{
  const p=eventPoint(e)
  if(!fingers.has(e.pointerId)){
   if(study&&e.pointerType!=='touch'&&!fingers.size){
    const b=hit(p)
    if(b!==hover){hover=b;schedule()}
    canvas.classList.toggle('over',!!b)
    tip.hidden=!b
    if(b){
     tip.textContent=(b.name||b.address||'Survey section')+' · '+b.id
     tip.style.left=clamp(p[0]+12,10,w-tip.offsetWidth-12)+'px'
     tip.style.top=clamp(p[1]-tip.offsetHeight-10,10,h-66)+'px'
    }
   }
   return
  }
  const prev=[...fingers.values()],from=fingers.get(e.pointerId)
  fingers.set(e.pointerId,p)
  if(fingers.size===2){
   const now=[...fingers.values()]
   zoom(distance(now)/distance(prev),midpoint(now),midpoint(prev))
  }else if(fingers.size===1){
   if(Math.hypot(p[0]-start[0],p[1]-start[1])>3)moved=true
   if(moved){cx-=(p[0]-from[0])/s;cy-=(p[1]-from[1])/s;contain();if(s>base)update();else schedule()}
  }
 })
 canvas.addEventListener('pointerup',e=>{
  if(!fingers.delete(e.pointerId)||moved)return
  const p=eventPoint(e),b=hit(p)
  if(b)focus(b.i,!study||s<.6)
  else if(chosen){chosen=null;showNeighborhood()}
 })
 for(const kind of ['pointercancel','lostpointercapture'])canvas.addEventListener(kind,e=>{fingers.delete(e.pointerId)})
 canvas.addEventListener('pointerleave',()=>{hover=null;tip.hidden=true;schedule()})
 canvas.addEventListener('dblclick',e=>{if(!hit(eventPoint(e)))zoom(2,eventPoint(e))})
 canvas.addEventListener('wheel',e=>{
  if(s<=base&&e.deltaY>0&&!e.ctrlKey)return
  e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1)*.003,-.6,.6)),eventPoint(e))
 },{passive:false})
 canvas.addEventListener('keydown',e=>{
  const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(d){cx+=d[0]*74/s;cy+=d[1]*74/s;contain();if(s>base)update();else schedule()}
  else if(e.key==='Home')setDistrict(district)
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.7:1.7)
  else if(e.key==='Enter')find()
  else return
  e.preventDefault()
 })
 new ResizeObserver(schedule).observe(canvas)
 return {gaps,render,reset,zoom,focus,detail,step,explore,find,sources,isStudy:()=>study}
}
