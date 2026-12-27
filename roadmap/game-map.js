// Independent north-up SVG. Geometry is expressed in local feet, labels in screen pixels.
let gameInstance
function gameView(name){
 if(!gameInstance)gameInstance=createGameView()
 gameInstance.show(name)
}
function createGameView(){
 const {review,photos,services}=snapshot.game
 const canvas=$('#gmCanvas'),root=$('#game-map'),info=$('#gmInfo'),menu=$('#gmLayers')
 const key=$('#gmKey'),input=$('#gmSearch'),tip=$('#gmTip')
 const names={street:'Streets & passages',building:'Buildings',water:'Waterways',route:'Transit',labels:'Place names'}
 const visible=Object.fromEntries(Object.keys(names).map(k=>[k,true]))
 const items=[],index=new Map(),colors=['#ad3924','#006560','#7044a5','#985715','#25438d','#963e72','#327532','#9c312e','#2c658a','#584097','#87511b','#046955','#843a67','#25458c','#6e5913','#8a353f','#546427','#2d6680']
 const ft=1/.3048
 const project=([lon,lat])=>[(lon+96.7998)*93684*ft,(32.7776-lat)*110906*ft]
 // Record at Commerce is the game origin. Rotate the street grid into the survey frame.
 const [ox,oy]=project([-96.8067298,32.7782781])
 const world=({x,y})=>[ox+(.97014*x+.24254*y)*ft,oy+(-.24254*x+.97014*y)*ft]
 function add(f){
  const points=f.paths.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  f.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
  f.center=[(f.box[0]+f.box[2])/2,(f.box[1]+f.box[3])/2]
  f.terms=searchText([f.name,f.sub,f.id,f.alias].join(' '))
  f.checks=f.checks||[]
  f.assessment=mapAssessment(f.type,{built:f.built,started:f.started,...review.records[f.id]},review.approvers)
  f.n=items.length;items.push(f);index.set(f.id,f)
 }
 for(const b of atlas.buildings){
  // A later replacement outline cannot stand in for its unknown predecessor.
  if(b.status!=='shown')continue
  const checks=bySection.get(b.id)?.leaves||[]
  add({type:'building',id:b.id,name:b.name||b.address||'Building '+b.id,sub:[b.address,'Block '+b.block,b.id].filter(Boolean).join(' · '),
   paths:b.rings.map(r=>r.map(project)),checks,built:b.pieces>0,started:b.heightFt!=null||checks.some(c=>c.key.endsWith('/presence')&&trusted(c.evidence)),
   label:b.name,block:b.block,note:'Sanborn D08 · sheet '+b.sheet+' · '+b.confidence+' presence.'+(b.heightFt?' Survey height '+b.heightFt+' ft.':' Height requires further research.')})
 }
 for(const r of [...atlas.downtown,...atlas.regional]){
  const checks=streetIndex.get(r.id)||[],regional=!r.segments
  const widths=[...new Set(checks.filter(c=>c.key.startsWith('street/paving/')&&c.value).map(c=>parseFloat(c.value)))]
  const width=widths.length===1?widths[0]:/Lane|Exchange Place|Prather/.test(r.name)?16:32
  const built=checks.some(c=>c.key.startsWith('street/existence/')&&c.score[1])
  add({type:'street',id:r.id,name:r.name||'Unnamed street',label:r.name,regional,width,checks,built,
   started:!regional&&checks.some(c=>/street\/(paving|walks|row)\//.test(c.key)&&c.value&&c.evidence!=='Unknown'),
   sub:regional?'1934 observation · sheet '+r.sheet:'Sanborn D08 · '+r.sheets.join(', '),
   paths:[r.points.map(project)],alias:r.note,note:(r.note||'Recorded in 1934. Survival in 1947 is uncertain.')+' '+width+' ft curb to curb · '+(widths.length===1?'game estimate.':'provisional display width.')})
 }
 for(const r of atlas.water)add({type:'water',id:r.id,name:r.name||'Unnamed '+r.kind,sub:'1934 observation · sheet '+r.sheet,
  kind:r.kind,label:r.name,paths:[r.points.map(project)],note:'Only the observed reach is drawn. The banks and March 1947 course need confirmation.'})
 const routes=services.map((s,i)=>{
  const id='transit/local/'+s.line
  const checks=tasks.filter(c=>c.key.startsWith(id+'/')&&(!c.key.includes('1947-')||c.key.endsWith(review.asOf)))
  const mode={tram:'Streetcar',trolley:'Trolley coach',bus:'Bus'}[s.kind]
  const r={id,type:'route',line:s.line,name:s.line+' · '+s.name,sub:mode+' · Downtown model',alias:'Route '+s.line+' '+s.name,checks,
   paths:s.parts.map(p=>[world(p.a),world(p.b)]),parts:s.parts,color:colors[i%colors.length],built:true,started:true,
   note:s.sources+' · Circles with route numbers mark the limits of modeled service. The full historical line and Sunday timetable remain under study.'}
  add(r)
  r.stops=s.stops.map((p,k)=>{
   const stop={type:'stop',name:p.name,id:id+'/stop/'+k,sub:mode+' · '+r.name,paths:[[world(p)]],parent:r,
    checks:checks.filter(c=>/stops|shuttle/.test(c.key)),built:true,note:'Modeled boarding point. Exact 1947 stop location unverified.'}
   add(stop);return stop
  })
  return r
 })
 const features=items.filter(f=>!f.parent&&f.type!=='route')
 let W,H,cx,cy,scale,selected=null,focus=false,progress=false,frame=0
 const clampMap=(v,a,b)=>Math.min(b,Math.max(a,v))
 function home(){cx=-410;cy=-1050;scale=W<620?.34:Math.min(.57,W/2730)}
 function fit(list){
  const lo=k=>Math.min(...list.map(f=>f.box[k])),hi=k=>Math.max(...list.map(f=>f.box[k]))
  cx=(lo(0)+hi(2))/2;cy=(lo(1)+hi(3))/2
  scale=clampMap(Math.min((W-96)/(hi(2)-lo(0)||1),(H-180)/(hi(3)-lo(1)||1)),.002,2)
 }
 function zoom(k,x=W/2,y=H/2){
  const next=clampMap(scale*k,.001,5)
  cx+=(x-W/2)*(1/scale-1/next);cy+=(y-H/2)*(1/scale-1/next);scale=next;queue()
 }
 function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
 function resize(){
  if(root.hidden)return
  W=canvas.clientWidth;H=canvas.clientHeight
  if(!scale)home()
  queue()
 }
 const screen=([x,y])=>[(x-cx)*scale+W/2,(y-cy)*scale+H/2]
 const near=([x,y],m=0)=>x>=-m&&x<=W+m&&y>=-m&&y<=H+m
 const point=p=>p.map(v=>v.toFixed(1)).join(',')
 const path=pts=>'M'+pts.map(point).join('L')
 const status=f=>mapStates[f.assessment.state][0]
 const tag=f=>' data-feature="'+f.n+'"'
 const active=f=>f===selected||f===selected?.parent
 const button=(data,label)=>'<button '+data+'>'+label+'</button>'
 const chip=f=>'<span class="gmStatus"><i style="background:'+status(f)+'"></i>'+mapStates[f.assessment.state][1]+'</span>'
 function draw(){
  if(root.hidden||!W)return
  const boxes=[],labels=[],fills=[],cases=[],roads=[],water=[],dots=[],lines=[],endpoints=[],hits=[],candidates=[],highlight=[]
  function reserve(x,y,w,h){
   const box=[x-w/2,y-h/2,x+w/2,y+h/2]
   if(box[0]<2||box[2]>W-2||box[1]<2||box[3]>H-2||boxes.some(b=>b[2]>box[0]&&b[0]<box[2]&&b[3]>box[1]&&b[1]<box[3]))return false
   boxes.push(box);return true
  }
  for(const f of features){
   if(!visible[f.type]||f.type==='building'&&scale<.056||focus&&f.regional)continue
   const [x,y,x2,y2]=f.box
   if(x>cx+W/2/scale||x2<cx-W/2/scale||y>cy+H/2/scale||y2<cy-H/2/scale)continue
   const shapes=f.paths.map(r=>r.map(screen)),building=f.type==='building',wet=f.type==='water'
   const d=shapes.map(pts=>path(pts)+(building?'Z':'')).join('')
   const line='<path d="'+d+'"'
   const color=progress?status(f):wet?'#6097a1':building?(f.label?'#b5b3a0':'#c9c4b2'):'#fffdf6'
   if(building){
    fills.push(line+tag(f)+' fill="'+color+'" stroke="#f6f1e4" stroke-width=".85"/>')
    if(visible.labels&&!focus&&f.label&&scale>.28)candidates.push({f,p:screen(f.center),size:(x2-x)*(y2-y)})
   }else{
    const weight=wet?(f.kind==='river'?5:2):Math.max(.95,scale*f.width)
    if(!wet)cases.push(line+' stroke-width="'+(weight+(scale>.1?1.8:.5))+'"/>')
    ;(wet?water:roads).push(line+tag(f)+' stroke="'+color+'" stroke-width="'+weight+'"'+(f.kind==='former'?' stroke-dasharray="5 5"':'')+'/>')
    if(weight<9)hits.push(line+tag(f)+' stroke-width="9"/>')
    if(visible.labels&&f.label&&(!focus||scale>.35)){
     const pts=shapes[0],first=pts[0],last=pts.at(-1)
     const len=Math.hypot(first[0]-last[0],first[1]-last[1])
     if(len>f.label.length*7+22)candidates.push({f,pts: first[0]>last[0]?pts.slice().reverse():pts,len,wet})
    }
   }
   if(active(f))highlight.push(line+' fill="none" stroke="#122f2c" stroke-width="3" stroke-dasharray="7 3"/>')
  }
  if(visible.route){
   const gap=clampMap(scale*27,1.7,5.5),width=gap*.73,ends=new Map()
   for(const f of routes){
    const base=progress?status(f):focus?f.color:'#886143'
    const color=active(f)&&!progress&&!focus?'#a0341f':base
    const runs=f.paths.map(([a,b],i)=>{
     const offset=f.parts[i].lane*gap
     const shift=p=>{const [x,y]=screen(p);return f.parts[i].h?[x+.24254*offset,y+.97014*offset]:[x+.97014*offset,y-.24254*offset]}
     return [shift(a),shift(b)]
    })
    for(let i=1;i<runs.length;i++){
     const prev=runs[i-1],next=runs[i]
     if(f.parts[i-1].h!==f.parts[i].h){
      const a=prev[1],b=next[0],dx=b[0]-a[0],dy=b[1]-a[1],u=f.parts[i].h?[.24254,.97014]:[.97014,-.24254]
      const t=dx*u[0]+dy*u[1]
      prev[1]=next[0]=[a[0]+u[0]*t,a[1]+u[1]*t]
     }
    }
    const d=path(runs.flat()),line='<path d="'+d+'"'
    const dim=selected&&(selected.type==='route'||selected.parent)&&!active(f)
    if(progress)lines.push(line+' stroke="#fffaf0" stroke-width="'+(width+1.55)+'"/>')
    lines.push(line+tag(f)+' stroke="'+color+'" stroke-width="'+width+'" opacity="'+(dim ? .26:focus||progress||active(f)?1:.52)+'"/>')
    if(active(f))highlight.push(line+' stroke="'+color+'" stroke-width="'+(width+1.5)+'"/>')
    hits.push(line+tag(f)+' stroke-width="'+(focus?9:5)+'"/>')
    for(const p of [runs[0][0],runs.at(-1)[1]]){
     if(!near(p))continue
     const id=point(p)
     if(!ends.has(id))ends.set(id,{p,rows:[]})
     ends.get(id).rows.push({f,color})
    }
    if(!dim&&scale>=(focus ? .24:.55))for(const stop of f.stops){
     // Place the boarding symbol on its own display lane. Keep the source point untouched.
     const [sx,sy]=screen(stop.center)
     let x=sx,y=sy,best=Infinity
     for(const [[ax,ay],[bx,by]] of runs){
      const dx=bx-ax,dy=by-ay
      const t=clampMap(((sx-ax)*dx+(sy-ay)*dy)/(dx*dx+dy*dy||1),0,1)
      const px=ax+t*dx,py=ay+t*dy,distance=Math.hypot(px-sx,py-sy)
      if(distance<best){x=px;y=py;best=distance}
     }
     if(!near([x,y],6))continue
     boxes.push([x-6,y-6,x+6,y+6])
     const dot='<circle cx="'+x+'" cy="'+y+'"'
     dots.push(dot+tag(stop)+' r="'+(selected===stop?7:4.3)+'" stroke="'+(progress?status(stop):color)+'" stroke-width="2.6" fill="#fffdf5"><title>'+esc(stop.name)+' · '+esc(f.name)+'</title></circle>')
    }
   }
   for(const {p:[x,y],rows} of ends.values())for(const {f,color} of rows){
    let a=x,b=y
    for(let j=0;j<90;j++){
     const t=j*2.4,r=12*Math.sqrt(j)
     a=clampMap(x+r*Math.cos(t),12,W-12);b=clampMap(y+r*Math.sin(t),12,H-12)
     if(reserve(a,b,23,23))break
    }
    endpoints.push('<g'+tag(f)+'><path d="M'+x+','+y+'L'+a+','+b+'" stroke="'+color+'"/><circle cx="'+a+'" cy="'+b+'" r="10.5" fill="'+color+'" stroke="#fff" stroke-width="1.5"/><text x="'+a+'" y="'+(b+3.7)+'" text-anchor="middle" font-size="11" fill="white" stroke="#1a332d" stroke-width="1.6">'+f.line+'</text><title>Model limit · '+esc(f.name)+'</title></g>')
   }
  }
  const labeled=new Map()
  for(const {f,p,pts,len,wet} of candidates.sort((a,b)=>(b.len||0)-(a.len||0)||(b.size||0)-(a.size||0))){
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
    labels.push('<path id="'+id+'" d="'+path(pts)+'" fill="none"/><text dy="4" text-anchor="middle" font-size="13" fill="'+(wet?'#164967':'#514735')+'" stroke="#fffdf6" stroke-width="3.5"><textPath href="#'+id+'" startOffset="50%">'+esc(label)+'</textPath></text>')
   }
   if(!labeled.has(label))labeled.set(label,[])
   labeled.get(label).push(mid)
  }
  const group=(arr,style='')=>'<g '+style+'>'+arr.join('')+'</g>'
  canvas.innerHTML='<g stroke-linejoin="round" stroke-linecap="round" fill="none">'+
   group([...water,...fills,group(cases,'stroke="#c0b9a4"'),...roads],'opacity="'+(focus ? .42:1)+'"')+
   group(lines)+group(highlight,'pointer-events="none"')+group(labels,'pointer-events="none"')+
   group(hits,'stroke="transparent"')+group(dots)+group(endpoints)+'</g>'
  const target=(W<520?58:92)/scale
  const dist=[5,10,20,25,50,100,200,500,1000,2000,2640,5280,10560,26400,52800].filter(n=>n<=target).at(-1)||5
  $('#gmScale').innerHTML=(dist>=2640?dist/5280+' mi':dist+' ft')+'<b style="width:'+Math.round(dist*scale)+'px"></b>'
 }
 const control=k=>$('[data-gm="'+k+'"]')
 const close=button('data-gm="close" class="gmClose" aria-label="Close panel"','×')
 function clear(){info.hidden=menu.hidden=tip.hidden=true;selected=null;input.value='';control('layers').setAttribute('aria-expanded',false);queue()}
 function panel(html){
  menu.hidden=true;control('layers').setAttribute('aria-expanded',false)
  info.style.maxHeight="";info.innerHTML=close+html;info.hidden=false;info.scrollTop=0
 }
 function update(){
  for(const [k,v] of Object.entries({focus,explore:!progress,progress}))control(k).setAttribute('aria-pressed',v)
  control('focus').hidden=progress
  key.hidden=!progress&&!focus
  key.innerHTML=progress?mapStates.map(([color,name])=>'<span><i style="background:'+color+'"></i>'+name+'</span>').join(''):
   focus?routes.map(r=>button('data-go="'+r.n+'" style="background:'+r.color+'" title="'+esc(r.name)+'" aria-label="'+esc(r.name)+'"',r.line)).join(''):''
  if(selected){describe(selected);if(W<=700)info.style.maxHeight='30%'}
  queue()
 }
 function describe(f){
  const image=photos.find(p=>byBuilding.has(f.id)&&byBuilding.get(p.site)===byBuilding.get(f.id))
  panel('<strong>'+esc(f.type==='route'?'Transit route':f.type)+'</strong><h2>'+esc(f.name)+'</h2>'+
   '<p>'+esc(f.sub)+'</p>'+chip(f)+'<p>'+esc(f.note)+'</p>'+
   (f.block?button('data-record="'+esc(f.id)+'"','Building record →'):'')+
   (image?button('data-photo="'+image.id+'"','Photo reference →'):'')+
   (f.parent?button('data-go="'+f.parent.n+'"','View route '+f.parent.line):'')+
   (f.checks.length?'<strong>Roadmap checks</strong>'+f.checks.map(c=>button('data-item="'+c.id+'"',esc(f.type==='street'?streetFields.find(s=>s[0]===c.key.split('/')[1])?.[1]||c.name:c.name)+'<small>'+esc([c.evidence,c.build,c.value].filter(Boolean).join(' · '))+'</small>')).join(''):'')+
   (f.stops?'<strong>Modeled stops</strong>'+f.stops.map(s=>button('data-go="'+s.n+'"',esc(s.name))).join(''):''))
 }
 function pick(f,fly){
  selected=f;visible[f.parent?'route':f.type]=true;input.value=''
  describe(f)
  if(fly){
   if(f.type==='route')fit([f])
   else{[cx,cy]=f.center;scale=f.regional||f.type==='water' ? .06:f.type==='street'?.72:1.2}
  }
  // Keep the selected point beside the inspector on wide screens or below it on phones.
  if(f.type!=='route'){
   const [x,y]=screen(f.center)
   if(W>700&&x<380)cx-=(W*.66-x)/scale
   if(W<=700){info.style.maxHeight='30%';cy-=(H*.64-y)/scale}
  }
  queue()
 }
 function find(){
  const q=searchText(input.value)
  if(!q){clear();return}
  const results=items.filter(f=>f.terms.includes(q)).sort((a,b)=>rank(b)-rank(a))
  function rank(f){return (f.line===q||searchText(f.id)===q?5:f.block?.toLowerCase()===q?4:searchText(f.name)===q?3:searchText(f.name).startsWith(q)?2:0)}
  panel('<strong>'+results.length+' results</strong>'+results.slice(0,60).map(f=>button('data-go="'+f.n+'"',esc(f.name)+'<small>'+esc(f.sub+(f.type==='street'&&f.alias?' · '+f.alias:''))+'</small>')).join('')+
    (results.length>60?'<p>First 60 shown. Add an address or section ID to narrow the results.</p>':!results.length?'<p>Try Adolphus, Main or Route 16. Coverage is incomplete.</p>':''))
 }
 input.oninput=find
 input.onkeydown=e=>{if(e.key==='Enter')info.querySelector('[data-go]')?.click()}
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
  const {gm,go,record,photo:id}=b.dataset
  if(go!=null)return pick(items[go],true)
  if(record){page('neighborhoods');visitBlock(index.get(record).block,record);return}
  if(id)return photo(id)
  if(gm==='in'||gm==='out')return zoom(gm==='in'?1.5:1/1.5)
  if(gm==='layers'){
   const open=menu.hidden;clear()
   menu.hidden=!open;control('layers').setAttribute('aria-expanded',open)
   menu.innerHTML=close+'<strong>Map layers</strong>'+Object.keys(names).map(k=>'<label><input type="checkbox" data-show="'+k+'" '+(visible[k]?'checked':'')+'>'+names[k]+'</label>').join('')+button('data-gm="about"','Coverage and sources →')
   return
  }
  if(gm==='focus'){focus=!focus;if(focus)visible.route=true;update()}
  if(gm==='progress'||gm==='explore'){progress=gm==='progress';focus=false;update()}
  if(gm==='home'||gm==='outlook'){clear();if(gm==='home')home();else fit(features)}
  if(gm==='close')clear()
  if(gm==='about')display('<div class="caps">Game map · Prototype 12</div><h2 id="modalTitle">What’s on the map</h2><p>March 2, 1947 is the target date. The Downtown survey supplies footprints and street corridors. Regional streets and water are observations from 1934. Gaps indicate missing evidence.</p><p>Street widths use modeled curb distances or provisional estimates in feet. The outline of Dallas, parks and rail infrastructure await registration. Blank land does not imply an empty block.</p><p>Numbers mark the ends of modeled transit segments. Zoom in for stops. Transit-focus separates services by color.</p><p>Progress measures research and construction together. A finished search may include justified estimates. Only an explicit maintainer review can mark work approved.</p>'+mapStates.map(([c,n])=>'<p class="gmStatus"><i style="background:'+c+'"></i>'+n+'</p>').join(''))
 })
 menu.onchange=e=>{
  const k=e.target.dataset.show
  visible[k]=e.target.checked
  if(k==='route'&&!visible.route)focus=false
  update()
 }
 const pointers=new Map()
 const local=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 const feature=e=>items[e.target.closest('[data-feature]')?.dataset.feature]
 let down=null
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  tip.hidden=true
  const p=local(e)
  pointers.set(e.pointerId,p);down=pointers.size===1?{p,f:feature(e)}:null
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
   if(!tip.hidden){tip.textContent=f.name;tip.style.left=Math.max(5,Math.min(W-214,p[0]+13))+'px';tip.style.top=Math.max(3,p[1]-42)+'px'}
   return
  }
  const [x,y,d]=gesture()
  pointers.set(e.pointerId,p)
  const [a,b,t]=gesture()
  if(down&&Math.hypot(down.p[0]-p[0],down.p[1]-p[1])>4)down=null
  if(down)return
  cx-=(a-x)/scale;cy-=(b-y)/scale
  if(t&&d)zoom(t/d,a,b);else queue()
 }
 canvas.onpointerleave=()=>tip.hidden=true
 canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId))return
  if(down){if(down.f)pick(down.f,false);else clear()}
  down=null
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);down=null}
 canvas.addEventListener('wheel',e=>{e.preventDefault();tip.hidden=true;zoom(Math.exp(-clampMap(e.deltaY*(e.deltaMode?16:1),-170,170)*.003),...local(e))},{passive:false})
 canvas.onkeydown=e=>{
  if(['+','=','-'].includes(e.key))zoom(e.key==='-' ? .75:1.333)
  else if(e.key.startsWith('Arrow')){
   cx+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*96/scale
   cy+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*96/scale;queue()
  }else return
  e.preventDefault()
 }
 root.onkeydown=e=>{if(e.key==='Escape'&&(!info.hidden||!menu.hidden)){e.preventDefault();clear();canvas.focus()}}
 new ResizeObserver(resize).observe(canvas)
 return {show(name){if(name==='photos')gallery();else resize()}}
}
