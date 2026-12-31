// Terrain records and the bridge share a single section and 3D mesh.
const terrainPages=(()=>{
 const v=trinity
 const ranges={
  reach:{name:'Full crossing',a:v.start,b:v.end,focus:0},
  river:{name:'River',a:-65,b:65,focus:0},
  west:{name:'Oak Cliff approach',a:v.start,b:-155,focus:-239},
  east:{name:'Downtown approach',a:492,b:v.end,focus:570}
 }
 const records=[
  {id:v.id,name:v.name,area:v.label,kind:'River · Banks · Floodplain',range:'river'},
  {id:'TR-002',name:'West levee',area:'Oak Cliff bank',kind:'Trinity River · Earthworks',range:'west'},
  {id:'TR-003',name:'East levee',area:'Downtown bank',kind:'Trinity River · Earthworks',range:'east'}
 ]
 const bridge={id:v.bridge,name:v.label,area:v.name,center:v.center,streets:[],aliases:['Oak Cliff','Houston Street'],type:'Road bridge',kind:'Road bridge · Concrete arches',range:'reach',valley:true}
 bridgeRegister.push(bridge)
 const feet=m=>+(m/.3048).toFixed(1)+' ft'
 const link=(path,text)=>`<button data-link="${path}">${text}</button>`
 const proof={title:v.label,context:v.id+' · '+v.section+' · '+v.bridge,kind:'Estimated',
  basis:'The HAER history records 71 ft 6 in concrete arch spans, the altered river course, pier work in 1944 and resurfacing in 1946. The earlier girder crossed the old channel.',
  history:'The mapped river supplies the channel alignment and width. The deck follows the bus corridor. Its width accommodates the existing lane paths.',
  why:'Detail 0 keeps surrounding districts flat. Detail 1 describes the floodplain and long transitions. Detail 2 controls the levees, banks, bed and bridge locally. The sides taper back to the surrounding landscape.',
  open:'The deck sets local zero. Heights, normal water stage, pier positions, parapets and the tie-ins are inferred. The limits of this section cover part of the structure. Verify against period leveling and as-built plans before using absolute elevations.',
  links:{'https://www.loc.gov/item/tx0759/':'Library of Congress · HAER TX-33','https://texashistory.unt.edu/ark:/67531/metapth834052/':'Dallas skyline from Oak Cliff · 1937','https://dallaslibrary.recollectcms.com/nodes/view/4222':'Dallas Public Library · Houston Street Viaduct','https://digitalcollections.smu.edu/digital/collection/mav/id/32':'SMU · Trinity River flood stage'}}
 let viewer,activeRoot
 function dispose(){
  viewer?.dispose();viewer=null
  activeRoot?.replaceChildren()
  activeRoot=null
 }
 function figure(range,s=null){
  const {a,b,name}=ranges[range],x=q=>20+560*(q-a)/(b-a),y=h=>48-h*5
  const pts=[a,...v.profile.map(p=>p[0]).filter(q=>q>a&&q<b),b].map(q=>[x(q),y(v.ground(v.point(q)))])
  const label=(u,h,t,anchor='middle')=>`<text x="${u}" y="${h}" text-anchor="${anchor}">${t}</text>`
  const text=range==='reach'?['West levee','East levee']:range==='river'?['West bank','East bank']:range==='west'?['Oak Cliff','Floodplain']:['Floodplain','Downtown']
  let body=`<path d="M${pts.join(' L')}V184H20Z" fill="#bdc69f"/>`
  if(a<0&&b>0){
   const bed=v.profile.filter(([s])=>Math.abs(s)<=v.halfChannel).map(([s,h])=>[x(s),y(h)])
   body+=`<path d="M${bed.join(' L')}Z" fill="#42858a"/>`
  }
  body+=`<path d="M${pts.join(' L')}" stroke="#21634c" fill="none" stroke-width="3"/>`
  for(let i=Math.ceil(a/v.span-.5);(i+.5)*v.span<=b;i++){
   const u=x((i+.5)*v.span)
   body+=`<path d="M${u} 48V${y(v.ground(v.point((i+.5)*v.span)))}" stroke="#89785e" stroke-width="${Math.max(1.4,x(1.85)-x(0))}"/>`
  }
  const arch=Array.from({length:Math.ceil((b-a)/1.5)+1},(_,i)=>{
   const q=Math.min(b,a+i*1.5)
   return [x(q),y(v.arch(q))]
  })
  body+=`<path d="M20 48L${arch.join(' L')}V48Z" fill="#a39277"/>`
  body+='<path d="M20 48H580" stroke="#70583e" stroke-width="6"/>'
  body+=label(20,31,text[0],'start')+label(580,31,text[1],'end')
  if(range==='reach'||range==='river')body+=label(x(0),30,'Trinity')
  else body+=label(x(ranges[range].focus),99,'Crest')
  if(s!=null)body+=`<path d="M${x(s)} 41V181" stroke="#ad3927" stroke-width="2.5" stroke-dasharray="5 3"/><circle cx="${x(s)}" cy="${y(v.ground(v.point(s)))}" r="6" stroke="white" stroke-width="2" fill="#ad3927"/>`
  return `<svg class="brFigure" role="img" aria-label="${name} profile beneath the viaduct" viewBox="0 0 600 196">${body}</svg>`
 }
 function card(o){
  const path=o.valley?'bridges/':'terrain/'
  return `<article class="rdCard"><div>${figure(o.range)}</div><div class="rdBody"><div class="overline">${o.area} <span class="auditOnly"> · ${o.id}</span></div><h2>${link(path+o.id,o.name)}</h2><p>${o.kind}</p><strong>${o.valley?'Inspect crossing':'View section'} →</strong></div></article>`
 }
 function model(canvas){
  const scene={
   center:{x:v.origin.x,z:v.origin.z,y:-9},
   vertex:`void main(){vec3 q=xyz-eye;gl_Position=vec4(dot(q,u),dot(q,v),dot(q,f)/1400.,1.);col=rgb;pos=xyz;st=tex;}`,
   uniforms:'uniform vec3 section;',
   fragment:`vec2 p=pos.xz-section.xy;
    float d=dot(p,vec2(cos(section.z),-sin(section.z)));
    if(d>60.||d< -14.)discard;
    float s=dot(p,vec2(sin(section.z),cos(section.z)))-d*${v.skew};
    vec3 paint=day*(abs(d)<12.5&&pos.y< -1.4?.77:1.);
    pixel=vec4(mix(paint,vec3(.79,.21,.10),.78*(1.-smoothstep(.14,.36,abs(s)))),1.);}`,
   mesh({Batch,drawValley}){const g=drawValley(new Batch(),v);scene.count=g.p.length/3;return g},
   draw({gl,loc,vao,w,h,yaw,pitch,zoom,shift}){
    const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),r=Math.cos(pitch),scale=1/(zoom*36)
    const {x,y,z}=scene.center
    gl.uniform3f(loc('eye'),x,y+shift,z)
    gl.uniform3f(loc('u'),c*scale*h/w,0,-s*scale*h/w)
    gl.uniform3f(loc('v'),s*t*scale,r*scale,c*t*scale)
    gl.uniform3f(loc('f'),s*r,-t,c*r)
    gl.uniform3f(loc('section'),x,z,v.origin.yaw)
    gl.bindVertexArray(vao)
    gl.drawArrays(gl.TRIANGLES,0,scene.count)
   }
  }
  const view=modelView(canvas,{yaw:v.origin.yaw-Math.PI/2},scene)
  return {...view,focus(s,reset){
   scene.target={yaw:v.origin.yaw-1.29,pitch:.34,...v.point(s),y:-8}
   if(reset)view.aim(scene.target)
   else view.pan(scene.target)
  }}
 }
 function show(key,isBridge=false){
  const root=$(isBridge?'#bridges':'#terrain'),o=isBridge?bridge:records.find(r=>r.id===key)
  activeRoot=root
  document.title=(o?.name||'Terrain')+' · Dallas 1947'
  root.onclick=e=>{
   const a=e.target.closest('[data-link]')
   if(a)navigateAtlas(a.dataset.link)
  }
  window.scrollTo(0,0)
  if(!o){
   root.innerHTML='<div class="rdHeading"><h1>Terrain</h1><span id="trCount" role="status"></span></div><div id="trCards"></div>'
   let matches
   function filter(){
    const words=normalize(searchInput.value).split(' ')
    matches=records.filter(t=>words.every(w=>normalize([t.id,t.name,t.kind,t.area,v.label].join(' ')).includes(w)))
    $('#trCount').textContent=matches.length+' of '+records.length+' landforms'
    $('#trCards').innerHTML=matches.map(card).join('')||'No matching landforms.'
   }
   searchMode('Search terrain','Landform, crossing or ID','',filter,()=>{if(matches.length)navigateAtlas('terrain/'+matches[0].id)})
   return filter()
  }
  root.innerHTML=`<button class="rdBack" data-link="${isBridge?'bridges':'terrain'}">← All ${isBridge?'bridges':'terrain'}</button>
   <div class="rdHeading"><div><div class="overline">${o.area}<span class="auditOnly"> · ${o.id} · ${v.section}</span></div><h1>${o.name}</h1></div>
   <div class="rdLines"><button id="trMap">View on map</button>${evidenceLink({...proof,context:o.id+' · '+v.section})}</div></div>
   <div class="brLayout trLayout">
    <section class="rdRead">
     <h2>Valley section</h2>
     <div class="trRanges">${Object.entries(ranges).map(([k,r])=>`<button data-range="${k}">${r.name}</button>`).join('')}</div>
     <div id="trChart"></div>
     <input type="range" id="trPosition" aria-label="Position along crossing" step="0.5">
     <div class="trCaption"><span>Vertical scale enlarged</span><output for="trPosition"></output></div>
     <dl id="trReadings"></dl>
     <div class="rdLines">${[...records,bridge].filter(r=>r!==o).map(r=>link((r.valley?'bridges/':'terrain/')+r.id,r.name)).join('')}</div>
    </section>
    <section class="rdRead brModel">
     <div class="brPick"><h2>3D view</h2><output>Section line</output></div>
     <canvas tabindex="0" aria-label="${v.label} and the Trinity floodplain"></canvas>
     <div class="brTools"><button data-view="out" aria-label="Zoom out">−</button><button data-view="in" aria-label="Zoom in">+</button><button data-view="reset">Reset view</button></div>
     <p class="trHint">Drag to rotate · Scroll or pinch to zoom</p>
    </section>
   </div><div id="trVisits" class="rdLines"></div>`
  try{
   viewer=model(root.querySelector('canvas'))
   for(const b of root.querySelectorAll('[data-view]'))b.onclick=()=>viewer.change(b.dataset.view)
  }catch{
   root.querySelector('.brModel').innerHTML='<h2>3D view</h2><p>Enable WebGL 2 to explore the crossing in 3D.</p>'
  }
  const slider=$('#trPosition'),buttons=root.querySelectorAll('[data-range]')
  let range
  function render(reset){
   const s=+slider.value,h=v.ground(v.point(s)),wet=Math.abs(s)<v.halfChannel
   const row=(label,value)=>`<dt>${label}</dt><dd>${value}</dd>`
   $('#trChart').innerHTML=figure(range,s)
   const [,,,detail]=v.profile.find(([q])=>q>=s)
   const pos=s?feet(Math.abs(s))+(s<0?' west':' east'):'River center'
   root.querySelector('.trCaption output').textContent=pos
   slider.setAttribute('aria-valuetext',pos)
   $('#trReadings').innerHTML=row('Deck','0 ft · local')+row(wet?'Channel bed':'Ground',feet(h))+
    (wet?row('Water surface',feet(v.water))+row('Water depth',feet(v.water-h)):row('Below deck',feet(-h)))+
    row('Arch span',feet(v.span))+row('Channel width',feet(2*v.halfChannel))+
    '<dt class="auditOnly">Terrain detail</dt><dd class="auditOnly">'+detail+' · '+['Flat','Generalized','Detailed'][detail]+'</dd>'
   viewer?.focus(s,reset)
  }
  function select(k){
   range=k
   const r=ranges[k]
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.range===k))
   slider.min=r.a;slider.max=r.b;slider.value=r.focus
   render(true)
  }
  for(const b of buttons)b.onclick=()=>select(b.dataset.range)
  slider.oninput=()=>render(false)
  $('#trMap').onclick=()=>{bridgePages.pending=v.bridge;navigateAtlas('game-map')}
  if(embedded&&map.canVisit){
   const visits=$('#trVisits')
   visits.innerHTML='<strong>Walk here</strong>'+Object.entries({deck:'On the viaduct',below:'Under the arches',bank:'Riverbank',west:'West levee',east:'East levee'}).map(([k,t])=>`<button data-visit="${k}">${t}</button>`).join('')
   for(const b of visits.querySelectorAll('button'))b.onclick=()=>{
    const k=b.dataset.visit
    window.parent.postMessage({type:'walk-here',point:{surface:k==='deck'?v.deck:'ground',center:v.visits[k],name:b.textContent}},'*')
   }
  }
  select(o.range)
 }
 return {show,card,dispose,records,figure}
})()
