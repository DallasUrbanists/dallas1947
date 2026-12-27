// WGS84, north up. Local tangent-plane metres at the center of the study.
function makeAtlas(){
 const canvas=$('#basemap'),ctx=canvas.getContext('2d'),plate=$('.plate'),tip=$('#mapTip')
 const reference=makeBasemap()
 const opacity=$('#opacity'),printMode=$('#printMode')
 opacity.oninput=printMode.onchange=()=>schedule()
 const hasProgress=()=>layers.research||layers.build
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
 // Streets are symbols. Their screen weight never implies a measured width.
 const water=atlas.water.map(r=>({...r,xy:r.points.map(project),shape:path([r.points],r.kind==='lake')}))
 let selected=null,overRoad=null
 const roads=[...atlas.downtown,...atlas.regional].map(r=>{
  const xy=r.points.map(project),bounds=[0,1].map(i=>xy.map(p=>p[i])).map(a=>[Math.min(...a),Math.max(...a)])
  const rows=streetIndex.get(r.id)
  const title=r.name||'Unnamed street'
  const address=r.sheet?'1934 · Sheet '+r.sheet:'Downtown · Sanborn '+r.sheets.join(', ')
  const terms=searchText([title,address,r.id,r.note||'',...rows.map(n=>n.parent.parent.name)].join(' '))
  // Only a joined, implemented existence check can put a street on the build layer.
  const status=rows.filter(n=>n.key.startsWith('street/existence/'))
  const built=status.length>0&&status.every(n=>n.score[1])
  return {...r,rows,xy,bounds,title,address,terms,built,shape:path([r.points])}
 }).sort((a,b)=>Number(!!a.sheet)-Number(!!b.sheet)||a.title.localeCompare(b.title,'en',{numeric:true})||a.id.localeCompare(b.id,'en',{numeric:true}))
 const onMap=r=>layers.research||layers.build&&r.built
 const byRoad=new Map(roads.map(r=>[r.id,r]))
 function selectRoad(id,center=true){
  const r=byRoad.get(id)
  if(!r)return
  whole=false;selected=r;chosen=hover=overRoad=null;tip.hidden=true
  if(!blockScope||!r.rows.some(t=>blockScope.leaves.includes(t)))chooseScope(null)
  district=r.sheet?regionalIndex:0;timelineDistrict.value=String(district);resetFilters()
  if(center){
   size()
   const [[a,b],[c,d]]=r.bounds
   cx=(a+b)/2;cy=(c+d)/2
   s=clamp(Math.min(w*.64/Math.max(b-a,1),h*.56/Math.max(d-c,1)),base,2.8)
  }
  study=!r.sheet&&s>=buildingScale()
  showNeighborhood()
  canvas.focus({preventScroll:true})
 }
 function roadHit(p,tolerance=5){
  const [x,y]=world(p)
  let best=null,margin=tolerance/s
  for(const r of roads){
   if(!onMap(r))continue
   const [[a,b],[c,d]]=r.bounds
   if(x<a-margin||x>b+margin||y<c-margin||y>d+margin)continue
   for(let j=1;j<r.xy.length;j++){
    const [u,v]=r.xy[j-1],dx=r.xy[j][0]-u,dy=r.xy[j][1]-v
    const t=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1),0,1)
    const distance=Math.hypot(x-u-t*dx,y-v-t*dy)
    if(distance<margin){best=r;margin=distance}
   }
  }
  return best
 }
 function roadInfo(r){
  $('#active').textContent=r.sheet?'Beyond Downtown · D290':'Downtown · Sanborn'
  const fields=streetFields.map(([key,label])=>{
   const items=r.rows.filter(n=>n.key.split('/')[1]===key)
   const distinct=f=>[...new Set(items.map(f))]
   const status=distinct(n=>n.evidence).join(' / ')
   const build=distinct(n=>n.value||n.build).join(' · ')
   return '<button class="fieldCheck" data-attribute="'+key+'"><b>'+label+'</b><span>'+escape(status)+'</span><span>'+escape(build)+'</span></button>'
  }).join('')
  const name=r.title
  $('#overview').innerHTML='<h2>'+escape(name)+'</h2><p class="roadRef">'+escape(r.address+' · '+r.id)+'</p>'+
   '<p class="roadNote">'+escape(r.note||'Shown on the September 1934 city map. Its March 1947 status remains open.')+'</p>'+
   '<div class="fieldTable"><div class="fieldCheck"><b>Street check</b><span>Research</span><span>In game</span></div>'+fields+'</div>'+
   '<p class="note">Select a check to review its evidence. Line weight is symbolic. Widths in the game are estimates.</p>'
  $('#details').innerHTML='View all street checks '+arrow
  return true
 }
 function roadFocus(key){
  const rows=selected.rows.filter(n=>!key||n.key.split('/')[1]===key)
  if(rows.length===1)return inspect(rows[0].id)
  gridFocus({children:[],leaves:rows,name:selected.title+' · '+selected.id+(key?' · '+streetFields.find(x=>x[0]===key)[1]:'')})
 }
 function findRoad(){
  display('<div class="caps">Street index · '+format(roads.length)+' mapped sections</div><h2 id="modalTitle">Find a street</h2>'+
   '<input type="search" id="siteQuery" placeholder="Name, crossing, sheet or ID" aria-label="Search streets">'+
   '<select id="roadArea" aria-label="Street coverage"><option value="">All mapped areas</option><option value="core">Downtown · Sanborn</option><option value="outer">Beyond Downtown · 1934</option></select>'+
   '<p class="fine" id="count" aria-live="polite"></p><div id="results"></div>')
  const input=$('#siteQuery'),filter=$('#roadArea')
  function list(){
   const terms=searchText(input.value).split(' ')
   const hits=roads.filter(r=>(!filter.value||!!r.sheet===(filter.value==='outer'))&&terms.every(t=>r.terms.includes(t)))
   $('#count').textContent=format(hits.length)+' of '+format(roads.length)+' mapped sections'
   $('#results').innerHTML=hits.map(r=>'<button data-road="'+r.id+'"><b>'+escape(r.title)+'</b><small>'+escape(r.address+' · '+r.id+(r.note?' · '+r.note.split('. ')[0]:''))+'</small></button>').join('')||'<p>No mapped street matches. Try a cross street or sheet.</p>'
   $('#results').scrollTop=0
  }
  input.oninput=filter.onchange=list;input.onkeydown=e=>{if(e.key==='Enter')$('#results button')?.click()}
  list();input.focus()
 }

 const palette={confirmed:['#265842','#0b382a'],probable:['#6b9681','#336252'],inferred:[null,'#a26324'],unresolved:[null,'#706c62']}
 const labels=districts.map((d,i)=>{
  const b=document.createElement('button')
  b.className='pin';b.dataset.pick=i
  $('#mapLabels').append(b)
  return b
 })
 const origin=project([-96.8,32.79])
 let w=0,h=0,[cx,cy]=origin,s=0,base=0,study=false,chosen=null,hover=null,pending=0,whole=false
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
 const cityScale=()=>Math.min(w/18500,h/26800)
 const buildingScale=()=>.18
 const sheetScale=()=>Math.min(w/51000,h/52500)
 function reset(){
  whole=false;[cx,cy]=origin;s=cityScale();selected=overRoad=chosen=hover=null;study=false;tip.hidden=true
 }
 function sheets(){
  size();reset()
  whole=true;s=base=sheetScale()
  const [[l,b],[r,t]]=atlas.coverage.map(project)
  cx=(l+r)/2;cy=(b+t)/2
  showNeighborhood()
 }
 function locate(id){
  size()
  const [[l,r],[t,b]]=reference.extent(id)
  reset()
  cx=(l+r)/2;cy=(t+b)/2
  s=Math.max(.09,Math.min(.55,w*.91/(r-l),h*.9/(b-t)))
  layers.history=true;printMode.value='auto'
  if(!Number(opacity.value))opacity.value='85'
  whole=false
  showNeighborhood()
 }
 function layersChanged(){
  hover=overRoad=null;tip.hidden=true;canvas.classList.remove('over')
 }
 function frame(codes){
  const members=sites.filter(b=>codes.includes(b.block))
  if(!members.length)return
  size()
  const [x,y]=[0,1].map(i=>members.flatMap(b=>b.bounds[i]))
  cx=(Math.min(...x)+Math.max(...x))/2;cy=(Math.min(...y)+Math.max(...y))/2
  s=clamp(Math.min(w*.76/(Math.max(...x)-Math.min(...x)),h*.64/(Math.max(...y)-Math.min(...y))),base,4)
  whole=false;study=s>=buildingScale();selected=chosen=hover=overRoad=null
  showNeighborhood()
 }
 function block(n){frame([n.name.slice(6)])}
 function centerDistrict(i){
  if(i===0)return frame([...blocks.keys()])
  size();[cx,cy]=project(districts[i].slice(2,4));s=Math.max(cityScale(),.18);showNeighborhood()
 }
 const anchors=[]
 function anchor(kind,id,code,title){
  const members=sites.filter(b=>b.block===code)
  if(!members.length)return
  // Anchor each label to a surveyed footprint, with no implied perimeter.
  const mid=[0,1].map(i=>members.reduce((v,b)=>v+b[['x','y'][i]],0)/members.length)
  const dist=b=>Math.hypot(b.x-mid[0],b.y-mid[1])
  const nearest=members.sort((a,b)=>dist(a)-dist(b))[0]
  const el=document.createElement('button')
  el.className='pin geoPin '+kind;el.textContent=title;el.dataset[kind]=id;el.hidden=true
  el.title=kind==='local'?title+' · anchor at '+code+' · no boundary':'Block '+code
  $('#mapLabels').append(el)
  anchors.push({kind,id,el,p:[nearest.x,nearest.y]})
 }
 for(const n of neighborhoods.values())if(n.anchor)anchor('local',n.id,n.anchor,n.name)
 for(const id of blocks.keys())anchor('code',id,id,id)
 function locateLabels(){
  const used=[]
  const close=s>=.46
  for(const {el,p,kind,id} of anchors){
   const [x,y]=screen(p),r=kind==='local'?el.textContent.length*3.4+11:23
   el.hidden=whole||!hasProgress()||s<.11||s>1.45||(kind==='code')!==close||
    x<r||x>w-r||y<62||y>h-52||used.some(a=>Math.abs(a.x-x)<r+a.r&&Math.abs(a.y-y)<30)
   if(el.hidden)continue
   used.push({x,y,r})
   el.setAttribute('aria-pressed',kind==='local'?locality?.id===id:blockScope?.code===id||!!locality?.codes.includes(id))
   el.style.left=x+'px';el.style.top=y+'px'
  }
 }
 function size(){
  const b=canvas.getBoundingClientRect()
  if(!b.width||!b.height)return false
  const wasHome=!s||Math.abs(s-cityScale())<.00001
  w=b.width;h=b.height;base=sheetScale()
  if(whole)s=base
  else if(wasHome)s=cityScale()
  else s=Math.max(s,base)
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
  if(study&&!before&&!selected){district=0;resetFilters();$('#districtSelect').value=timelineDistrict.value='0'}
  if(s<=base+.00001){sheets();return}
  whole=false
  contain()
  if(before!==study){showNeighborhood();return}
  schedule()
 }
 function zoom(f,p=[w/2,h/2],from=p){
  const [x,y]=world(from)
  s=clamp(s*f,base,maximum)
  cx=x-(p[0]-w/2)/s;cy=y-(p[1]-h/2)/s
  hover=overRoad=null;tip.hidden=true
  update()
 }
 function focus(i,center=true){
  const b=sites[i]
  selected=overRoad=null
  whole=false
  const owner=blocks.get(b.block)
  const local=locality?.links.some(r=>r.block===b.block)?locality:neighborhoods.get(owner.links.find(l=>l.type==='Primary')?.neighborhood)
  chooseScope(local||null,owner,byBuilding.get(b.id));book=''
  district=0;$('#districtSelect').value=timelineDistrict.value='0';resetFilters()
  chosen=b;study=true
  if(center){cx=b.x;cy=b.y;s=Math.max(s,Math.min(2.7,Math.max(1.55,w/375)))}
  tip.hidden=true;hover=overRoad=null
  showNeighborhood()
  canvas.focus({preventScroll:true})
 }
 function explore(){
  s=0;focus(Math.max(0,sites.findIndex(b=>b.id==='C9-P17')))
 }
 function step(n){
  if(selected)return selectRoad(roads[(roads.indexOf(selected)+n+roads.length)%roads.length].id)
  if(study)focus(((chosen?.i??(n>0?-1:0))+n+sites.length)%sites.length)
  else setDistrict(((district===regionalIndex?0:district)+n+districts.length)%districts.length)
 }
 function detail(){
  const p=$('.summary')
  p.classList.toggle('viewSite',study||!!selected)
  p.classList.toggle('viewStreet',!!selected)
  for(const [k,label] of [['#prev','Previous'],['#next','Next']])$(k).setAttribute('aria-label',label+(selected?' street section':study?' building section':' district'))
  if(selected)return roadInfo(selected)
  if(!study)return false
  const b=chosen
  const title=b?.name||b?.address?.split(' / ')[0]||(b?'Building '+b.id:blockScope?.name||'Downtown survey')
  const note=!b?'Blank areas have no verified map detail. Select Why the gaps? to learn more.':
   b.status==='predecessor'?'This outline is from the revised Sanborn sheet. The earlier building’s exact footprint is unknown.':
   palette[b.confidence][0]?'Presence is supported. The outline follows the revised Sanborn sheet. The exact 1947 edges and height remain open.':
   'The survey records this outline. Its presence in March 1947 is '+(b.confidence==='inferred'?'inferred from limited evidence.':'unresolved.')
  const badge=b?'<b class="confidence '+b.confidence+'">'+b.confidence+'</b>':''
  $('#active').innerHTML='<i class="dot live"></i>Downtown survey'
  $('#overview').innerHTML='<h2>'+escape(title)+'</h2>'+
   (b?'<p>'+escape((b.name?b.address:b.address.split(' / ').slice(1).join(' / '))||'Block '+b.block+' · Downtown Dallas')+'</p>'+
   '<button class="plain" data-property="'+b.id+'">Block '+b.block+' · Building record →</button><dl class="facts"><div><dt>Survey section</dt><dd>'+b.id+'</dd></div><div><dt>1947 evidence</dt><dd>'+badge+'</dd></div><div><dt>In the game</dt><dd>'+(b.status==='predecessor'?'Earlier structure':'Shown')+'</dd></div><div><dt>Sanborn sheet</dt><dd>'+escape(b.sheet)+'</dd></div></dl>':
   (blockScope?'<p>Downtown · '+escape(blockScope.name)+' · '+tally(blockScope.leaves.length)+'</p><button class="sectionChecks" data-blockchecks="'+blockScope.id+'"><span>Block progress '+arrow+'</span><span class="sectionMeters">'+meters(blockScope.score,true)+'</span></button>':'')+
   '<p>Choose a footprint to see its address, section ID and research status. Each outline is a surveyed building section. A single property can have several sections.</p>')+
   (b?'<button class="sectionChecks" data-section="'+b.id+'"><span>Section progress '+arrow+'</span><span class="sectionMeters">'+meters(bySection.get(b.id).score,true)+'</span></button>':'')+
   '<button class="plain findSite" data-action="find">Search '+sites.length+' building sections '+arrow+'</button>'+
   '<p class="note">'+note+'</p>'
  $('#details').innerHTML=(blockScope?'View progress':'Back to districts')+' '+arrow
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
   '<h3>Streets and sidewalks</h3><p>Street lines identify documented corridors. We keep gaps where a connection is unsupported. Existence, alignment, right of way, pavement and sidewalks each have a separate check. Line thickness never represents a measured width.</p>'+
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
   '<h3>Dallas Vicinity · 1950 census</h3><p>'+link(snapshot.references.D300[2],'D300 · National Archives 44271263')+' pairs page 2 (north) with page 1 (south). The stitched map uses both full scans at about 8 ft per pixel. Positions across Dallas can differ by hundreds of feet. Folds, marks and missing ink remain, and the underlying map date is unresolved.</p>'+
   '<h3>Dallas city sheets · 1950 census</h3><p>Auto detail loads all 16 city sheets as you zoom. Toggle Vicinity only to compare. The original folds and gaps remain visible. A sheet can cross several districts.</p>'+
   '<p>We matched printed street junctions, water features and boundary turns to the vicinity map and neighboring sheets. When we left out one vicinity point at a time, the median difference was 168 ft and the largest was 789 ft. The eastern joins and the West Fork fold need further checks. These later maps cannot establish a 1947 boundary or a road width.</p>'+
   '<h3>Downtown · September 28, 1949</h3><p>Auto detail brings in '+link(snapshot.references.D301[2],'D301 · sheet 8')+' between Houston and Harwood at about 2.2 ft per pixel. Choose Vicinity only to compare the two maps. Adjust opacity to read the survey over the print.</p>'+
   '<p>At Downtown crossings left out of the alignment, the typical offset (root mean square) was 21 ft on the vicinity sheet and 19 ft on sheet 8. The measurements compare printed streets to our survey corridors. Individual corners can differ more.</p>'+
   '<p>Neither map establishes conditions on March 2, 1947. Printed boundaries, tracks and streets add no progress credit. Survey outlines and street labels stay sharp when the printed map reaches its limit.</p>'+
   '<h3>Research and build</h3><p>Green marks show the surveyed evidence. Copper outlines show sections present in the game and street corridors with implemented surfaces. A built shape can still need verification. An outline locates a survey section, without certifying the modeled edges or widths.</p>'+
   '<p>Sixteen numbered locators identify project districts. Their percentages cover tracked work. The Downtown survey contains '+sites.length+' visible sections. It omits '+snapshot.held+' held and '+snapshot.excluded+' excluded sections.</p>'+
   '<h3>Building outlines</h3><div class="swatches">'+legend()+'</div>'+
   '<p>Solid shapes mark probable or confirmed presence. Hollow shapes mark limited evidence. Dashed outlines mark unresolved presence. A gold border highlights your selection.</p>'+
   '<p>Outlines follow the surveyed Sanborn plans. Sheets in '+link(snapshot.references.D08[2],'D08')+' carry revisions through May 1950. The '+link(snapshot.references.D09[2],'earlier D09 volume')+' provides a comparison. Neither sheet alone fixes every building’s shape on March 2, 1947.</p>'+
   '<h3>Streets</h3><p>Downtown lines locate named streets between surveyed blocks. Sanborn labels and block edges establish the corridors. The lines are schematic. Select one for its source sheets and five separate checks. Outside Downtown, lighter lines record streets on the earlier city map. Their status in March 1947 remains open.</p>'+
   '<h3>Trinity River and other water · 1934</h3><p>Blue shows the river, tributaries and a lake. Dashes show older bends. Each trace follows a visible section on the September 1934 Dallas Public Works map, copied for the 1940 census. The strokes show where the earlier map places the river. They give no measurement of its width or 1947 banks.</p>'+
   '<p>D290 · University of Texas at Austin · sheets '+[5,8,11,14,16].map(n=>link(census+n+'.jpg',n===16?'16 (title)':n)).join(', ')+'.</p>'+
   '<h3>Map controls</h3><p>Drag to pan. Zoom with the wheel, pinch or double-click. With the map focused, use the arrow keys, +, − and Home. Press Enter to find a building.</p>'+
   '<button class="plain" data-action="gaps">Why the gaps? '+arrow+'</button>')
 }
 function legend(){
  return Object.keys(palette).filter(k=>sites.some(b=>b.confidence===k)).map(k=>'<span class="'+k+'">'+k+'</span>').join('')
 }
 function placeLabels(){
  plate.classList.toggle('detail',study)
  $('#study').hidden=!study&&!selected
  $('.inspect').hidden=study||!!selected||!hasProgress()||whole
  // Keep numbers attached to their own anchors. A short leader is a
  // locator only. No line connects one district to another.
  const boxes=[]
  const points=districts.map(d=>screen(project(d.slice(2,4))))
  // At the city view distribute names on either side of the survey so
  // the controls never cover Downtown's street and building progress.
  const layout=new Map()
  if(w>=560&&s<=cityScale()*1.15){
   const middle=screen(origin)[0]
   for(const side of [-1,1]){
    const group=points.map(([x,y],i)=>({i,x,y})).filter(p=>p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h&&
     (p.x<middle?-1:1)===side).sort((a,b)=>a.y-b.y)
    let last=side>0?40:-6
    const dy=33
    for(const p of group){p.v=Math.max(last+dy,p.y);last=p.v}
    let bottom=h-76
    for(const p of group.reverse()){
     p.v=Math.min(bottom,p.v)
     bottom=p.v-dy
     layout.set(p.i,{side,v:p.v,middle})
    }
   }
  }
  const indices=labels.map((_,i)=>i).sort((a,b)=>Number(b===district)-Number(a===district))
  for(const i of indices){
   const b=labels[i],d=districts[i],[x,y]=points[i]
   b.hidden=!hasProgress()||whole||study||!!selected||s>=.11||x<0||y<0||x>w||y>h
   if(b.hidden)continue
   const name=d[1],number=String(i+1).padStart(2,'0')
   const showName=district===i||layout.has(i)||w>=560&&s>.032
   const detail=[layers.research?'Research '+pct(scores(d)[0]):'',layers.build?'Built '+pct(scores(d)[1]):''].filter(Boolean).join(', ')
   b.setAttribute('aria-pressed',district===i)
   b.setAttribute('aria-label',name+', '+detail)
   b.title=name+' · '+detail
   b.textContent=number+(showName?'  '+name:'')
   const r=b.offsetWidth/2+2
   let spot
   if(layout.has(i)){
    const {v,middle,side}=layout.get(i)
    const u=middle+side*(r+Math.max(68,Math.abs(x-middle)+17))
    spot=[clamp(u,12+r,w-12-r),v]
   }
   for(const radius of [0,28,44,62,82,108,134]){
    if(spot)break
    for(let j=0;j<12;j++){
     const a=(j*5+i)*Math.PI/6
     const u=clamp(x+radius*Math.cos(a),r+10,w-r-10),v=clamp(y+radius*Math.sin(a),26,h-77)
     const [centerX,centerY]=points[0]
     if(Math.abs(centerX-u)<r+18&&Math.abs(centerY-v)<32)continue
     if(u+r>w-78&&v<94||boxes.some(k=>Math.abs(k.x-u)<k.r+r&&Math.abs(k.y-v)<32))continue
     spot=[u,v];break
    }
    if(spot)break
   }
   if(!spot){b.hidden=true;continue}
   const [u,v]=spot
   if(Math.hypot(x-u,y-v)>9){
    ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=2.6;ctx.strokeStyle='#fff9e4cc';ctx.stroke()
    ctx.lineWidth=1.15;ctx.strokeStyle='#23463d';ctx.stroke()
    ctx.beginPath();ctx.arc(x,y,2.6,0,2*Math.PI);ctx.fillStyle='#163e34';ctx.fill();ctx.restore()
   }
   b.style.left=u+'px';b.style.top=v+'px';boxes.push({x:u,y:v,r})
  }
 }
 function render(){
  if(!size())return
  const k=canvas.width/w
  ctx.setTransform(k,0,0,k,0,0)
  ctx.fillStyle='#eee8d5';ctx.fillRect(0,0,w,h)
  ctx.lineJoin='round';ctx.lineCap='butt'
  ctx.save();ctx.translate(w/2-s*cx,h/2-s*cy);ctx.scale(s,s)
  opacity.disabled=printMode.disabled=!layers.history
  const amount=Number(opacity.value)
  $('#opacityValue').textContent=amount+'%'
  opacity.setAttribute('aria-valuetext',amount+'%')
  const notice=!layers.history?'':amount===0?'1950 basemap · Opacity set to 0%.':
   reference.paint(ctx,{cx,cy,w,h,s,k,opacity:amount/100,auto:printMode.value==='auto'})
  function stroke(p,color,width,dash=[]){
   ctx.strokeStyle=color;ctx.lineWidth=width/s;ctx.setLineDash(dash.map(v=>v/s));ctx.stroke(p);ctx.setLineDash([])
  }
  function fill(p,c){ctx.fillStyle=c;ctx.fill(p,'evenodd')}
  if(layers.research)for(const feature of water){
   if(feature.kind==='lake')fill(feature.shape,'#a3c5c2')
   stroke(feature.shape,feature.kind==='river'?'#43818a':feature.kind==='former'?'#799e9d':'#558d98',
    feature.kind==='river'?3.5:1.6,feature.kind==='former'?[5,3]:[])
  }
  for(const r of roads){
   if(!onMap(r))continue
   const width=r.sheet?clamp(5*s,1.1,1.8):clamp(4*s,.65,1.65)
   stroke(r.shape,'#fff9e8',width+1.8)
   if(layers.research)stroke(r.shape,r.sheet?'#8c8170':'#245448',width)
   if(layers.build&&r.built)stroke(r.shape,'#a34522',layers.research?width*.55:width)
  }
  for(const r of [overRoad,selected])if(r&&onMap(r)){
   stroke(r.shape,'#ffecc9',6)
   stroke(r.shape,r===selected?'#b43f20':'#ce8a30',3)
  }
  const visible=!hasProgress()?[]:sites.filter(b=>b.bounds[0][0]<=cx+w/(2*s)&&b.bounds[0][1]>=cx-w/(2*s)&&b.bounds[1][0]<=cy+h/(2*s)&&b.bounds[1][1]>=cy-h/(2*s))
  for(const b of visible){
   const [body,border]=palette[b.confidence]
   if(blockScope&&hasProgress()&&(property?byBuilding.get(b.id)===property:blockScope.code?b.block===blockScope.code:locality?.codes.includes(b.block)))stroke(b.shape,'#ffc553',3)
   if(layers.research){
    if(body)fill(b.shape,layers.history&&amount&&study?body+'59':body)
    stroke(b.shape,border,study?clamp(s*.6,.8,1.55):.52,b.confidence==='unresolved'?[3,2]:[])
   }
   if(layers.build){
    // Preserve hollow interiors where evidence is uncertain.
    stroke(b.shape,layers.research?'#cc6a2c':'#8f391a',study?clamp(s*.7,1.05,1.95):.65,layers.research?[4,3]:[])
   }
  }
  if(study&&hasProgress())for(const b of [chosen,hover]){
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
  // Label the longest visible, straight portion of a trace once. Clip for
  // label placement only. Never create a cartographic link between paths.
  function along(rows,waterLabel){
   const pending=[]
   for(const r of rows){
    if(!r.name||waterLabel&&r.kind==='lake')continue
    if(!waterLabel&&s<(r.sheet ? .24 : .46)&&r!==selected)continue
    let best=null
    for(let j=1;j<r.xy.length;j++){
     const [x,y]=screen(r.xy[j-1]),[u,v]=screen(r.xy[j]),dx=u-x,dy=v-y
     const limits=(x,d,lo,hi)=>d?[ (lo-x)/d,(hi-x)/d ].sort((a,b)=>a-b):x<lo||x>hi?[1,0]:[0,1]
     const [left,right]=limits(x,dx,9,w-9),[top,bottom]=limits(y,dy,12,h-12)
     const a=Math.max(left,top,0),b=Math.min(right,bottom,1)
     if(b<=a)continue
     const len=(b-a)*Math.hypot(dx,dy),t=(a+b)/2
     if(best&&best.len>=len)continue
     let angle=Math.atan2(dy,dx)
     if(angle>Math.PI/2)angle-=Math.PI
     if(angle< -Math.PI/2)angle+=Math.PI
     const offset=waterLabel?11:0
     best={r,angle,len,p:world([x+dx*t+Math.sin(angle)*offset,y+dy*t-Math.cos(angle)*offset])}
    }
    if(best)pending.push(best)
   }
   const used=new Set()
   for(const {r,p,angle,len} of pending.sort((a,b)=>Number(b.r===selected)-Number(a.r===selected)||b.len-a.len)){
    if(used.has(r.name))continue
    const str=waterLabel?r.name:r.name.toUpperCase()
    const size=waterLabel?14:s>1.3?12:10
    if(len<str.length*size*.54&&!(waterLabel&&len>35)&&r!==selected)continue
    const start=occupied.length
    type(str,p,angle,size,waterLabel?'#27606a':r===selected?'#932f16':'#614e36',waterLabel)
    if(occupied.length>start)used.add(r.name)
   }
  }
  if(layers.research)along(water,true)
  along(roads.filter(onMap),false)
  if(study&&hasProgress()){
   if(chosen?.name)type(chosen.name,[chosen.x,chosen.y],-.244,14,'#143d32',true,true)
   if(s>1.05){
    const named=new Set([chosen?.name])
    for(const b of visible){
     if(!b.name||layers.research&&!palette[b.confidence][0]||named.has(b.name))continue
     named.add(b.name)
     if(b.name.length>26)continue
     type(b.name,[b.x,b.y],-.244,12,'#143d32',true)
    }
   }
  }
  placeLabels();locateLabels()
  $('[data-action="out"]').disabled=s<=base+.00001
  $('[data-action="in"]').disabled=s>=maximum
  const feet=[105600,52800,26400,10560,5280,2640,1320,1000,500,250,100,50,25,10,5].find(v=>v*.3048*s<=(w<560?63:100))||5
  $('#scale').textContent=feet>=5280?feet/5280+' mi':feet===2640?'½ mi':feet===1320?'¼ mi':feet.toLocaleString('en-US')+' ft'
  $('#scale').style.width=feet*.3048*s+'px'
  $('#emptyMap').hidden=layers.history||hasProgress()
  const hidden=selected&&!onMap(selected)||study&&!hasProgress()
  const status=hidden?'Selection hidden. Enable research to see it.':whole&&!layers.history?'Enable the 1950 basemap to see the sheets.':''
  const message=[notice,status].filter(Boolean).join(' ')
  if($('#mapDate').textContent!==message)$('#mapDate').textContent=message
  const key=[]
  if(layers.research)key.push(study&&visible.length?'<span class="swatches">'+legend()+'</span>':
   '<span class="riverKey">Water · 1934</span><span class="roadKey">Documented streets</span>')
  if(layers.build)key.push('<span class="builtKey">Built</span>')
  const mode=key.join(' ')
  if($('#mapGuide').dataset.mode!==mode){
   $('#mapGuide').innerHTML=mode
   $('#mapGuide').dataset.mode=mode
  }
 }
 function schedule(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;render()})}
 function hit(p){
  if(!hasProgress())return null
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
  tip.hidden=true;hover=overRoad=null;fingers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId)
  if(fingers.size>1)moved=true
 })
 canvas.addEventListener('pointermove',e=>{
  const p=eventPoint(e)
  if(!fingers.has(e.pointerId)){
   if(e.pointerType!=='touch'&&!fingers.size){
    const site=study?hit(p):null
    const street=site?null:roadHit(p)
    const b=site||street
    if(site!==hover||street!==overRoad){hover=site;overRoad=street;schedule()}
    canvas.classList.toggle('over',!!b)
    tip.hidden=!b
    if(b){
     tip.textContent=street?street.title+' · '+street.address:(b.name||b.address||'Survey section')+' · '+b.id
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
  const street=b?null:roadHit(p,e.pointerType==='touch'?10:6)
  if(b)focus(b.i,!study||s<.6)
  else if(street)selectRoad(street.id,s<.3)
  else if(chosen||selected){selected=chosen=null;showNeighborhood()}
 })
 for(const kind of ['pointercancel','lostpointercapture'])canvas.addEventListener(kind,e=>{fingers.delete(e.pointerId)})
 canvas.addEventListener('pointerleave',()=>{hover=overRoad=null;tip.hidden=true;schedule()})
 canvas.addEventListener('dblclick',e=>{if(!hit(eventPoint(e))&&!roadHit(eventPoint(e)))zoom(2,eventPoint(e))})
 canvas.addEventListener('wheel',e=>{
  if(s<=base&&e.deltaY>0&&!e.ctrlKey)return
  e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1)*.003,-.6,.6)),eventPoint(e))
 },{passive:false})
 canvas.addEventListener('keydown',e=>{
  const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(d){cx+=d[0]*74/s;cy+=d[1]*74/s;contain();if(s>base)update();else schedule()}
  else if(e.key==='Home')setDistrict(district===regionalIndex?0:district)
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.7:1.7)
  else if(e.key==='Enter')find()
  else return
  e.preventDefault()
 })
 reference.ready(schedule)
 new ResizeObserver(schedule).observe(canvas)
 return {locate,frame,centerDistrict,block,sheets,layersChanged,findRoad,selectRoad,roadFocus,street:()=>selected,gaps,render,reset,zoom,focus,detail,step,explore,find,sources,isStudy:()=>study}
}
