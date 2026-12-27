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
 const avenues=atlas.streets.map(s=>({...s,ends:s.points.map(project)}))
 const ink={side:path(atlas.minor),avenue:path(atlas.roads),channel:path([atlas.river]),relic:path(atlas.relic),
  levee:path(atlas.levees),lake:path([atlas.lake],true),parks:path(atlas.parks,true),rails:path(atlas.rails.map(r=>r.points)),
  wall:path(atlas.wall),streets:path(atlas.streets.map(s=>s.points))}
 const palette={confirmed:['#265842','#0b382a'],probable:['#6b9681','#336252'],inferred:['#d9ae70','#966c36'],unresolved:['#c2beae','#817e73']}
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
  const badge=b?'<b class="confidence '+b.confidence+'">'+b.confidence+'</b>':''
  $('#active').innerHTML='<i class="dot live"></i>Downtown survey'
  $('#overview').innerHTML='<h2>'+escape(title)+'</h2>'+
   (b?'<p>'+escape((b.name?b.address:b.address.split(' / ').slice(1).join(' / '))||'Block '+b.block+' · Downtown Dallas')+'</p>'+
   '<dl class="facts"><div><dt>Survey section</dt><dd>'+b.id+'</dd></div><div><dt>1947 evidence</dt><dd>'+badge+'</dd></div><div><dt>In the game</dt><dd>'+(b.status==='predecessor'?'Earlier structure':'Shown')+'</dd></div><div><dt>Sanborn sheet</dt><dd>'+escape(b.sheet)+'</dd></div></dl>':
   '<p>Choose a footprint to see its address, section ID and research status. Each outline is a surveyed building section. A single property can have several sections.</p>')+
   (b?'<button class="sectionChecks" data-section="'+b.id+'"><span>Section progress '+arrow+'</span><span class="sectionMeters">'+meters(bySection.get(b.id).score,true)+'</span></button>':'')+
   '<button class="plain findSite" data-action="find">Search '+sites.length+' building sections '+arrow+'</button>'+
   '<p class="note">'+(b?'Evidence rates presence in March 1947. Progress also includes the footprint and height.':'The survey covers '+snapshot.blocks+' blocks. Only sections shown in the game are drawn.')+'</p>'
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
 function sources(){
  const census='https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/dallas-texas-census-enumeration_districts-1940-'
  const link=(href,name)=>'<a rel="noreferrer" target="_blank" href="'+href+'">'+name+'</a>'
  display('<div class="caps">Map notes · March 2, 1947</div><h2 id="modalTitle">Reading the map</h2>'+
  '<p>Drag to pan. Use the wheel, pinch or double-click to zoom. With the map focused, use the arrow keys, +, − and Home. Select Surveyed buildings to inspect the Downtown footprints.</p>'+
  '<h3>Downtown survey</h3><div class="swatches">'+Object.keys(palette).map(k=>'<span class="'+k+'">'+k+'</span>').join('')+'</div>'+
  '<p>Each outline is a section from the Downtown survey, aligned to the project’s geographic coordinates. The gold outline marks your selection. The survey draws on Sanborn maps revised through May 1950 and earlier evidence. Color describes evidence of presence in March 1947. It does not verify every tenant, height or façade.</p>'+
  '<p>'+sites.length+' sections are shown. The map omits '+snapshot.held+' held and '+snapshot.excluded+' excluded sections. Neighborhood percentages measure tracked work across both physical structures and systems.</p>'+
  '<h3>Streets, river and railways</h3><p>City of Dallas, Department of Public Works, September 1934, copied for the 1940 census. See the University of Texas at Austin scans, sheets '+[5,8,11,14,16].map(n=>link(census+n+'.jpg',n===16?'16 (title)':n)).join(', ')+'.</p>'+
  '<p>Blue follows the diverted Trinity. Fine blue lines show earlier bends and tributaries. Tracks with cross ties mark railway corridors. The fine street lines come from the printed grid, with selected main roads traced by hand. Generalized lines can include gaps, map marks and registration error beyond Downtown. The survey takes precedence at building scale. The six freight traces at Wall and Santa Fe Junction are a separate study based on an undated railway plan, the 1944 crossing study and the 1945 aerial. No line establishes service on the target weekend.</p>'+
  '<h3>Project areas</h3><p>Names locate the seven areas in the roadmap. They include modern names and imply no official neighborhood boundaries. This study covers central Dallas. The precise March 1947 municipal boundary still needs verification.</p>')
 }
 let cityResult,cityPromise
 function compareLimits(){
  const endpoint='https://services2.arcgis.com/rwnOSbfKSwyTBcwN/ArcGIS/rest/services/Annexations/FeatureServer'
  display('<div class="caps">Municipal records · March 2, 1947</div><h2 id="modalTitle">Dallas city limits</h2>'+
   '<p>Compare the Downtown survey with the city’s historical extent. This estimate combines dated annexations and deannexations through March 2. Undated changes and year-only 1947 records stay out.</p>'+
   '<div id="limitResult" role="status">Requesting municipal records…</div>'+
   '<p class="fine">The Dallas City Plan Commission reported 93.110 square miles on January 1, 1947 and 104.742 a year later. The exact March boundary still needs a check against the 1947 Public Works map.</p>'+
   '<p class="fine"><a target="_blank" rel="noreferrer" href="'+endpoint+'">City of Dallas GIS</a> · <a target="_blank" rel="noreferrer" href="https://deepblue.lib.umich.edu/bitstream/handle/2027.42/156545/0001717.pdf?isAllowed=y&amp;sequence=1#page=31">Winter, table 5</a></p>')
  const out=$('#limitResult')
  cityPromise??=loadDallasLimits()
  cityPromise.then(result=>{
   const rings=path(result.rings,true)
   cityResult=rings;schedule()
   if(!out.isConnected)return
   out.innerHTML='<canvas id="cityExtent" width="960" height="580" aria-label="Approximate city boundary with the Downtown survey in brick red"></canvas>'+
    '<b>Provisional estimate · '+result.area.toFixed(1)+' sq mi</b><br>'+result.events+' changes on a 15 m grid · '+result.unknown+' records omitted. Red marks the surveyed sections. The dashed edge also appears on the main map.'
   const c=$('#cityExtent').getContext('2d')
   let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity
   for(const ring of result.rings)for(const p of ring){
    const [x,y]=project(p);x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)
   }
   const ratio=Math.min(900/(x2-x1),534/(y2-y1))
   c.translate(480,290);c.scale(ratio,ratio);c.translate(-(x1+x2)/2,-(y1+y2)/2)
   c.fillStyle='#b9c7a9';c.fill(rings,'evenodd')
   c.strokeStyle='#33594b';c.lineWidth=2/ratio;c.stroke(rings)
   c.strokeStyle='#56919c';c.lineWidth=4/ratio;c.stroke(ink.channel)
   c.fillStyle='#9e402d';for(const b of sites)c.fill(b.shape,'evenodd')
  }).catch(()=>{
   cityPromise=null
   if(out.isConnected)out.innerHTML='The municipal records are unavailable or failed the coverage check. The boundary is hidden. <button class="plain" data-action="limits">Retry online</button>'
  })
 }
 function placeLabels(){
  const color=['#346f83','#b97024','#21654e'][metric]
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
   const [dx,dy]=(compact?[[0,-16],[-36,-56],[-13,-48],[42,0],[20,39],[0,25],[-5,43]]:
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
   if(Math.abs(t-y)>28||Math.abs(x-u)>26){
    ctx.strokeStyle='#47594b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(u,t);ctx.lineTo(x,y);ctx.stroke()
    ctx.fillStyle=i===district?color:'#fffbeb';ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();ctx.stroke()
   }
  }
 }
 function render(){
  if(!size())return
  const k=canvas.width/w
  ctx.setTransform(k,0,0,k,0,0)
  ctx.fillStyle='#e6dec5';ctx.fillRect(0,0,w,h)
  ctx.lineJoin='round';ctx.lineCap='round'
  ctx.save();ctx.translate(w/2-s*cx,h/2-s*cy);ctx.scale(s,s)
  function stroke(p,color,width,dash=[]){
   ctx.strokeStyle=color;ctx.lineWidth=width/s;ctx.setLineDash(dash.map(v=>v/s));ctx.stroke(p);ctx.setLineDash([])
  }
  function fill(p,c){ctx.fillStyle=c;ctx.fill(p,'evenodd')}
  function hatch(p,color){
   ctx.save();ctx.clip(p);ctx.strokeStyle=color;ctx.lineWidth=.7/s;ctx.beginPath()
   for(let i=-h;i<w;i+=5){ctx.moveTo(...world([i,h]));ctx.lineTo(...world([i+h*.64,0]))}
   ctx.stroke();ctx.restore()
  }
  const local=clamp((s-.2)/.4,0,1)
  fill(ink.parks,'#bac5a0');hatch(ink.parks,'#859871')
  stroke(ink.parks,'#8c9879',1)
  stroke(ink.channel,'#c1c7a1',Math.max(20,250*s))
  stroke(ink.levee,'#969e7a',2.7,[1,3]);stroke(ink.levee,'#818e71',.8)
  stroke(ink.relic,'#88aaa3',Math.max(1.4,14*s))
  fill(ink.lake,'#89b6b2')
  stroke(ink.channel,'#538985',Math.max(8,82*s)+2)
  stroke(ink.channel,'#87b9b9',Math.max(8,82*s))
  stroke(ink.channel,'#b7d6ca',Math.max(1,8*s),[8,6])
  // Generalized lines are kept faint outside the survey at larger scales.
  ctx.globalAlpha=1-local*.66
  const width=clamp(17*s,1.7,12)
  stroke(ink.side,'#bdb69e',width+1.3);stroke(ink.side,'#f9f3e0',width)
  stroke(ink.avenue,'#b4a684',width*1.55+1.4);stroke(ink.avenue,'#fff4d6',width*1.55)
  stroke(ink.avenue,'#e5cb91',width*.55)
  for(const rail of [ink.rails,ink.wall]){
   stroke(rail,'#938773',5,[.55,4])
   stroke(rail,'#706858',2.5);stroke(rail,'#f5e9d1',1.05)
  }
  ctx.globalAlpha=1
  stroke(ink.streets,'#b5ac8d',Math.max(1.6,5*s)+.9)
  stroke(ink.streets,'#fff9e9',Math.max(1.6,5*s))
  const visible=sites.filter(b=>b.bounds[0][0]<=cx+w/(2*s)&&b.bounds[0][1]>=cx-w/(2*s)&&b.bounds[1][0]<=cy+h/(2*s)&&b.bounds[1][1]>=cy-h/(2*s))
  for(const b of visible){
   const value=bySection.get(b.id).score[metric]
   const [body,border]=study?palette[b.confidence]:[value?['#417a90','#bd782a','#448261'][metric]:'#a79e86',value?'#234e40':'#756f60']
   fill(b.shape,body)
   stroke(b.shape,border,study?clamp(s*.55,.65,1.55):.48)
  }
  if(study)for(const b of [chosen,hover]){
   if(!b)continue
   fill(b.shape,b===chosen?'#164c41':'#f3ce86')
   stroke(b.shape,'#173f37',4)
   stroke(b.shape,b===chosen?'#ffbd45':'#fff8da',2.3)
  }
  if(cityResult)stroke(cityResult,'#96422a',2.5,[7,5])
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
  if(s<.7){
   const p=atlas.river.map(project)
   const j=s<.18?Math.floor(p.length*.31):p.findIndex(pt=>{const [x,y]=screen(pt);return x>80&&y>70&&x<w-90&&y<h-70})
   if(j>0&&j<p.length-1)type('Trinity River',p[j],Math.atan2(p[j+1][1]-p[j-1][1],p[j+1][0]-p[j-1][0]),w<560?12:16,'#2b6a70',true)
   if(w>570)type('Fair Park',project([-96.7621,32.7813]),.24,13,'#365c42',true)
  }
  if(study){
   if(chosen?.name)type(chosen.name,[chosen.x,chosen.y],-.244,14,'#143d32',true,true)
   const used=new Set()
   const candidates=avenues.map(a=>{
    const [[x,y],[x2,y2]]=a.ends
    const t=clamp(((cx-x)*(x2-x)+(cy-y)*(y2-y))/((x2-x)**2+(y2-y)**2),.1,.9)
    const p=[x+(x2-x)*t,y+(y2-y)*t]
    return {name:a.name,p,a:Math.atan2(y2-y,x2-x),dist:Math.hypot(p[0]-cx,p[1]-cy)}
   }).sort((a,b)=>a.dist-b.dist)
   for(const l of candidates){
    if(used.has(l.name))continue
    const orig=occupied.length
    let a=l.a
    if(a>Math.PI/2)a-=Math.PI
    if(a< -Math.PI/2)a+=Math.PI
    type(l.name.toUpperCase(),l.p,a,s>1.55?12:10,'#544d39')
    if(orig!==occupied.length)used.add(l.name)
   }
   if(s>1.05){
    const named=new Set([chosen?.name])
    for(const b of visible){
     if(!b||!b.name||named.has(b.name))continue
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
  const guide=study?'<span class="swatches">'+(sites.some(b=>b.confidence==='confirmed')?'<span class="confirmed">Confirmed</span>':'')+'<span class="probable">Probable</span><span class="inferred">Inferred</span><span class="unresolved">Unresolved</span></span>':'1934 city map · 1940 census edition'
  if($('#mapGuide').dataset.mode!==String(study)){
   $('#mapGuide').innerHTML=guide;$('#mapGuide').dataset.mode=study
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
 return {compareLimits,render,reset,zoom,focus,detail,step,explore,find,sources,isStudy:()=>study}
}
