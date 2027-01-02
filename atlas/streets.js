// Keep the directory independent of the game map's camera and network tiles.
const streetPages=(()=>{
 const colors=['#a03f2d','#176951','#275f83','#845323','#664983']
 const text=s=>normalize(s).replace(/\bst\b/g,'street')
 const short=s=>s.split('-').at(-1)
 const endpoint=(r,s)=>r.intersections[s.from]+' – '+r.intersections[s.to]
 const path=(r,s)=>'streets/'+r.id+(s?'/'+short(s.id):'')
 const localPin=([lon,lat])=>[(lon+96.7998)*93684/.3048,(32.7776-lat)*110906/.3048]
 const unique=a=>[...new Set(a)]
 function distance([x,y],points){
  let d=Infinity
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],dx=points[i][0]-a,dy=points[i][1]-b
   const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
   d=Math.min(d,Math.hypot(x-a-t*dx,y-b-t*dy))
  }
  return d
 }
 function prepare(street,index){
  const r={...street,color:colors[index%colors.length]}
  r.simple=!!r.area&&!Object.keys(r.intersections).length
  if(r.simple){
   r.rows=r.segments.map(s=>({...s,points:s.path,pieces:[],lines:[]}))
   r.extent=r.area
   r.terms=text([r.id,r.name,r.type,r.area,r.district,...r.aliases,...r.blocks||[],...r.rows.map(s=>s.id)].join(' '))
   return r
  }
  r.rows=r.segments.map(s=>{
   const pts=s.unresolved?[]:city.objects[s.object].paths[0]
   const cross=[s.from,s.to].map(k=>text(r.intersections[k].split(' (')[0]))
   const lines=city.routes.filter(route=>route.calls.some(c=>{
    const parts=c.name.split(' & ').map(text)
    return parts.includes(text(r.aliases[0]))&&cross.some(k=>parts.includes(k))
   }))
   return {...s,points:s.vertices?.[0]?[...pts].reverse():pts,lines,places:[],pieces:s.pieces||[]}
  })
  // An address identifies the street. Nearest pin suggests a block, not a verified entrance.
  r.places=buildings.filter(b=>text(b.address).split(' ').includes(text(r.aliases[0])))
  for(const b of r.places){
   const pin=localPin(b.pin)
   const [closest]=r.rows.map(s=>({s,d:distance(pin,s.points)})).sort((a,b)=>a.d-b.d)
   if(closest.d<240)closest.s.places.push(b)
  }
  r.pieces=r.rows.flatMap(s=>s.pieces)
  r.extent=r.intersections[r.rows[0].from]+' to '+r.intersections[r.rows.at(-1).to]
  r.terms=text([r.id,r.name,...r.aliases,r.district,...r.catalogRanges.map(o=>o.id),...r.sections.flatMap(o=>[o.id,o.name]),
    ...Object.values(r.intersections),...r.places.flatMap(b=>[b.name,b.address]),
    ...r.rows.flatMap(s=>[s.id,s.from,s.to,...s.faces.map(f=>f.id)])].join(' '))
  return r
 }
 const format=a=>{
  const v=a.filter(Number.isFinite)
  if(!v.length)return 'Unknown'
  return unique([Math.min(...v),Math.max(...v)]).join('–')+' ft'
 }
 const walks=p=>p.walks?.split('/').map(v=>parseFloat(v))||[]
 const range=(r,walk=false)=>format(r.pieces.flatMap(p=>walk?walks(p):[parseFloat(p.paving)]))
 const svgPath=points=>'M'+points.map(p=>p.join(',')).join('L')
 let data,base
 function background(x,y,w,h){
  const inside=([a,b])=>Math.abs(a-x)<w*.6+350&&Math.abs(b-y)<h*.6+350
  const back=base.filter(o=>o.points.some(inside))
  const parcels=back.filter(o=>o.building).map(o=>o.d+'Z').join('')
  const roads=back.filter(o=>!o.building).map(o=>o.d).join('')
  return `<path d="${parcels}" fill="#d7d5bf" stroke="#c3c0a9" stroke-width="2"/>
   <path d="${roads}" stroke="#fdfbf3" stroke-width="48" fill="none"/>`
 }
 // Junction 'at' uses the game grid. Use the surveyed street endpoints
 // here so that the mark and the street card share the same projection.
 function locationOf(o){
  const street=data.find(r=>r.id===o.road)
  let points=o.rows?.flatMap(s=>s.points),area=false
  if(street){
   const row=street.rows.find(s=>s.points.length&&(s.from===o.id||s.to===o.id))
   points=row?[row.from===o.id?row.points[0]:row.points.at(-1)]:[]
  }else if(!points?.length){
   const sides=data.flatMap(r=>r.rows.filter(s=>o.blocks?.includes(s.id)&&s.points.length))
   points=sides.flatMap((s,i)=>i?[...s.points].reverse():s.points)
   area=true
  }
  return {points,area,street}
 }
 function thumbnail(o){
  const {points,area,street}=locationOf(o)
  if(!points.length)return ''
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2
  const w=Math.max(900,(Math.max(...xs)-Math.min(...xs))*1.2,(Math.max(...ys)-Math.min(...ys))*3.05),h=w*.415,u=w/390
  const color=street?.color||'#176951'
  const pin=([a,b],size)=>`<circle cx="${a}" cy="${b}" r="${u*size}" fill="${color}" stroke="#fffdf6" stroke-width="${2.5*u}"/>`
  let mark
  if(street)mark=`<circle cx="${x}" cy="${y}" r="${u*21}" fill="${color}" fill-opacity=".2" stroke="${color}" stroke-width="${u*2}"/>`+pin(points[0],9)
  else if(area)mark=`<path d="${svgPath(points)}Z" fill="${color}" fill-opacity=".25" stroke="${color}" stroke-dasharray="${6*u} ${4*u}" stroke-width="${2*u}"/>
    <text x="${x}" y="${y+u*5}" text-anchor="middle" font-size="${14*u}" font-weight="700" fill="#173b34" paint-order="stroke" stroke="#fffdf6" stroke-width="${4*u}">Block area</text>`
  else mark=`<path d="${svgPath(points)}" stroke="${color}" stroke-width="${5*u}" fill="none"/>`+pin(points[0],5)+pin(points.at(-1),5)
  return `<div class="rdMap"><svg role="img" aria-label="${esc(o.name)} · ${street?'intersection':area?'block area':'alignment'}, north up" viewBox="${x-w/2} ${y-h/2} ${w} ${h}">${background(x,y,w,h)}${mark}</svg></div>`
 }
 // Draw the same survey features at card, street and block scales.
 function chart(r,s,close=false,preview=false,compare=false){
  // Modern leads affect framing only. Anchor labels on the historical path.
  const alignment=close&&s?.points.length?s.points:r.rows.flatMap(t=>t.points)
  const points=compare&&!close?alignment.concat(r.currentPaths.flat().map(localPin)):alignment
  if(!points.length)return '<p>No mapped alignment</p>'
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2
  const ratio=preview ? .415 : .36
  const w=Math.max(close?640:0,(Math.max(...xs)-Math.min(...xs))*(close?1.9:1.18),(Math.max(...ys)-Math.min(...ys))/(ratio*(close ? .61 : .74))),h=w*ratio
  const unit=w/(preview?390:880)
  const overlay=compare?r.currentPaths.map(p=>`<path d="${svgPath(p.map(localPin))}" stroke="#195e90" stroke-width="${unit*3.5}" stroke-dasharray="${unit*7} ${unit*4}" fill="none"/>`).join(''):''
  const pedestrian=compare&&r.pedestrianPaths?r.pedestrianPaths.map(p=>
   `<path d="${svgPath(p.map(localPin))}" stroke="#653990" stroke-width="${unit*5}" stroke-linecap="round" fill="none"><title>Pedestrian stretch near Akard</title></path>`).join(''):''
  const spur=r.spur?`<path d="${svgPath(r.spur.path)}" fill="none" stroke="#99582a" stroke-width="${unit*5}"><title>${esc(r.spur.title)}</title></path>`:''
  const body=r.rows.filter(t=>t.points.length).map(t=>{
   const d=svgPath(t.points),active=t===s
   return `<path d="${d}" fill="none" stroke="${s&&!active?'#789690':compare?'#b34528':r.color}" stroke-width="${unit*(active?10:preview?4:6)}" stroke-linecap="round"/>`
  }).join('')
  const hits=preview?'':r.rows.filter(t=>t.points.length).map(t=>
    `<path data-block="${t.id}" d="${svgPath(t.points)}" stroke="transparent" stroke-width="${unit*36}" fill="none"><title>${esc(endpoint(r,t))}</title></path>`).join('')
  const marks=r.rows.flatMap(t=>[t.points[0],t.points.at(-1)]).filter(Boolean).map(p=>
   `<circle cx="${p[0]}" cy="${p[1]}" r="${unit*(preview?2.3:4.5)}" fill="#fffaf0" stroke="${r.color}" stroke-width="${unit*1.5}"/>`).join('')
  const focus=s?.points.length?s:null
  const ends=focus?[focus.points[0],focus.points.at(-1)]:[alignment[0],alignment.at(-1)]
  const names=focus?[focus.from,focus.to]:[r.rows[0].from,r.rows.at(-1).to]
  const labels=ends.map(([a,b],i)=>{
   const size=unit*(preview?13:window.innerWidth<680?28:18)
   const baseline=b+(r.currentPaths?(i?-1:1.65):(i?2:-1.35))*size
   const labelY=Math.max(y-h/2+size*1.2,Math.min(y+h/2-size*.55,baseline))
   return `<circle cx="${a}" cy="${b}" r="${unit*(preview?4:7)}" fill="${r.color}" stroke="white" stroke-width="${unit*2}"/><text x="${a}" y="${labelY}" font-size="${size}" font-weight="700" text-anchor="${i?'end':'start'}" paint-order="stroke" stroke="#f9f6eb" stroke-width="${unit*5}" fill="#173b34">${esc(r.intersections[names[i]])}</text>`
  }).join('')
  return `<svg role="img" aria-label="${esc(r.name)} alignment, north up" viewBox="${x-w/2} ${y-h/2} ${w} ${h}">
   ${background(x,y,w,h)}${body}${spur}${overlay}${pedestrian}${marks}${labels}${hits}</svg>`
 }
 const filters=[
  ['type','Road type',['Street','Avenue','Boulevard','Lane','Alley','Service road','Unknown'],r=>[r.type]],
  ['review','Existence',['Inferred','Probable','Disputed','Verified','Unknown'],(r,s)=>[s.existence]],
  ['build','Build',['Built','Not built','Unknown'],(r,s)=>s.pieces.map(p=>p.built?'Built':'Not built')],
  ['missing','Missing evidence',['Surface','Legal width','No gaps'],()=>['Surface','Legal width']],
  ['paving','Pavement',['16 ft','20 ft','24 ft','36 ft','40 ft','44 ft','52 ft','60 ft','Unknown'],(r,s)=>s.pieces.map(p=>p.paving)],
  ['lanes','Lanes',['1 lane','2 lanes','4 lanes','Unknown'],(r,s)=>s.pieces.map(p=>p.lanes&&p.lanes+(p.lanes===1?' lane':' lanes'))],
  ['park','Curb use',['Parallel','Taxi','Transit','Loading','None','Unknown'],(r,s)=>s.pieces.flatMap(p=>p.curbs||[])],
  ['cars','Streetcar stops',['At either end','None listed','Unknown'],(r,s)=>[s.lines.some(l=>l.mode==='Streetcar')?'At either end':'None listed']],
  ['surface','Surface',['Unknown'],()=>['Unknown']]
 ]
 let kind='streets',query='',values={},expanded=false,route='',directoryY=0,returnLink=''
 const views=new Map()
 const reviewOnly=new Set(['review','build','missing','surface'])
 function match(r,s){
  return filters.every(([id,,,get])=>{
   if(!values[id]||(!atlasAudit.on&&(reviewOnly.has(id)||values[id]==='Unknown')))return true
   if(r.slug&&!['type','paving'].includes(id))return false
   const list=r.simple&&id!=='type'&&id!=='missing'?[]:get(r,s)
   return (list.length?list:[null]).some(v=>text(v||'Unknown')===text(values[id]))
  })
 }
 function searchRows(r){
  const q=text(query).replace(/\bto\b/g,'').replace(/ +/g,' ').trim()
  if(!q||[r.id,r.name,r.district,...r.aliases,...r.catalogRanges.map(o=>o.id),...r.sections.flatMap(o=>[o.id,o.name])].some(v=>text(v)===q))return r.rows
  if(/^(rd|in|al|sr) \d+/.test(q)){
   return r.rows.filter(s=>[s.id,s.from,s.to,...s.faces.map(f=>f.id)].some(k=>text(k)===q))
  }
  const words=q.split(' ').filter(w=>w!=='street')
  const targets=r.rows.filter(s=>{
   const terms=text([r.name,r.district,endpoint(r,s),...s.places.flatMap(b=>[b.address,b.name])].join(' '))
   return words.every(w=>terms.includes(w))
  })
  return targets.length?targets:words.every(w=>r.terms.includes(w))?r.rows:[]
 }
 // Keep partial streets out of registered coverage and game routing.
 let progress
 function drafts(){
  return progress??=streetPriorities.streets.filter(r=>r.visitor&&!r.roadId).map(r=>{
   const rows=(r.sections||[]).map(s=>{
    const [from,to]=s.block.split(' to ')
    return {...s,from,to,pieces:[{paving:s.provisionalFt+' ft'}]}
   })
   // Offsets can have the same cross street on both ends (Akard at
   // Commerce). Capitalization changes alone do not interrupt a path.
   const split=rows.some((s,i)=>i&&s.points[0].some((v,k)=>v!==rows[i-1].points.at(-1)[k]))
   const extent=rows.length?(split?'Separate stretches':rows[0].from+' to '+rows.at(-1).to)+' · '+rows.length+(rows.length===1?' section':' sections'):'Route under study'
   const intersections=Object.fromEntries(rows.flatMap(s=>[s.from,s.to]).map(n=>[n,n]))
   return {...r.visitor,street:r.street,id:'progress-'+r.visitor.slug,rows,extent,intersections,color:'#176951'}
  })
 }
 function draftMap(r,close=false){
  if(!r.rows.length)return ''
  return '<div class="rdMap">'+chart(r,close?r.rows[0]:null,close,true)+'</div>'
 }
 function progressPage(root,r){
  document.title=r.name+' · Streets · Dallas 1947'
  root.innerHTML=`<button class="rdBack" data-go="streets">← All streets</button>
   <div class="rdHeading"><div><div class="overline">In progress · March 2, 1947</div>
    <h1>${esc(r.name)}</h1></div></div>
   <div class="rdProgress"><div class="rdSheet">${draftMap(r)}
   <div class="rdBody"><h2>${esc(r.extent)}</h2><p>${esc(r.story)}</p>
   <h3>What remains uncertain</h3><p>${esc(r.limits)}</p>
   ${r.directory?`<p><a href="${esc(r.directory.url)}" target="_blank" rel="noopener">${esc(r.directory.label)}</a></p>`:''}</div></div>
   ${r.rows.length?`<div class="rdRead"><h2>Mapped sections</h2>
   <p>Downtown widths come from the model. Beyond Young and Pacific we use the middle of the available modern widths or an adjoining estimate. A section may span several blocks.</p>
   <dl>${r.rows.map(s=>`<dt>${esc(s.block)}</dt><dd>${s.provisionalFt} ft</dd>`).join('')}</dl></div>`:''}</div>`
 }
 function directory(root){
  const heading={streets:'Streets',junctions:'Intersections'}[kind]
  document.title=heading+' · Dallas 1947'
  root.innerHTML=`<div class="rdHeading"><div><h1>${esc(heading)}</h1></div><span role="status" id="rdCount"></span></div>
   <div class="biKinds">${[['streets','Streets'],['junctions','Intersections']].map(([k,v])=>`<button data-kind="${k}" aria-pressed="${kind===k}">${v}</button>`).join('')}</div>
   <div class="rdTools" ${kind==='streets'?'':'hidden'}>${filters.slice(0,3).map(select).join('')}<button id="rdMore" aria-expanded="${expanded}" aria-controls="rdExtra">More filters</button><button id="rdReset">Clear filters</button></div>
   <div class="rdTools" id="rdExtra" ${kind==='streets'&&expanded?'':'hidden'}>${filters.slice(3).map(select).join('')}</div>
   <div id="rdCards"></div><div id="rdCatalogNotes" ${kind==='streets'?'':'hidden'}>${evidenceLink({title:'Street directory',kind:'Catalog extent',basis:'Street cards cover registered blocks, traced runs and streets known only by their surrounding blocks. Widths describe the game model.',open:'Historical curb positions and paving materials remain open questions.'},'About these records')}</div>`
  function select([id,title,options]){
   if(!atlasAudit.on){
    if(reviewOnly.has(id))return ''
    options=options.filter(o=>o!=='Unknown')
   }
   return `<label>${title}<select aria-label="${title}" data-filter="${id}"><option value="">All</option>${options.map(o=>`<option value="${o}" ${o===values[id]?'selected':''}>${o}</option>`).join('')}</select></label>`
  }
  let targets
  function render(){
   targets=[]
   const cards=[]
   const q=text(query)
   const k=/^in [0-9]/.test(q)?'junctions':/^(?:rd|al|sr) [0-9]|\balley\b|\bservice road\b/.test(q)?'streets':kind
   for(const button of $$('.biKinds button'))button.setAttribute('aria-pressed',button.dataset.kind===k)
   $('.rdTools').hidden=k!=='streets'
   $('#rdExtra').hidden=k!=='streets'||!expanded
   $('#rdCatalogNotes').hidden=k!=='streets'
   if(k!=='streets'){
    const rows=Object.values(city.streetRegister[k]),words=q.split(' ').filter(w=>w&&w!=='street')
    for(const row of rows){
     const terms=text([row.id,row.name,row.area,row.ref,...row.approaches||[]].join(' '))
     if(words.every(w=>terms.includes(w))){targets.push('streets/'+row.id);cards.push(blockInspector.card(row,thumbnail(row)))}
    }
    $('#rdCards').innerHTML=cards.join('')||'<p>No matching records.</p>'
    $('#rdCount').textContent=cards.length+' of '+rows.length+' '+'intersections'
    return
   }
   // A draft hidden by filters must not suppress an alley with the same name.
   const pending=drafts().filter(r=>r.rows.length?r.rows.some(s=>match(r,s)):match({...r,simple:true}))
   const named=pending.filter(r=>[r.name,r.street].some(n=>text(n)===q))
   const exact=data.filter(r=>(!values.type||values.type===r.type)&&[r.id,r.name,...r.aliases].some(v=>text(v)===text(query)))
   for(const r of named.length?[]:exact.length?exact:data){
    if(r.simple){
     if(!match(r)||!q.split(' ').every(w=>w==='street'||r.terms.includes(w)))continue
     const segment=r.rows.find(s=>text(s.id)===q)
     targets.push(path(r,segment))
     cards.push(blockInspector.card(r,thumbnail(r),path(r,segment)))
     continue
    }
    const matches=searchRows(r).filter(s=>match(r,s))
    if(!matches.length)continue
    const t=matches.length!==r.rows.length?matches[0]:null
    targets.push(path(r,t))
    const n=r.rows.filter(s=>s.existence==='Probable').length
    cards.push(`<article class="rdCard" style="--accent:${r.color}">
     <div class="rdMap">${chart(r,null,false,true)}</div>
     <div class="rdBody"><div class="overline auditOnly">${r.id}</div>
     <h2><button data-go="${path(r,t)}">${esc(r.name)}</button></h2><p>${esc(r.extent)}</p>
     <div class="rdStats"><span><b>${Object.keys(r.intersections).length}</b>Intersections</span><span><b>${r.places.length}</b>Buildings</span><span><b>${r.rows.length}</b>Segments</span></div>
     <dl><dt>Pavement</dt><dd>${range(r)}</dd><dt>Sidewalks</dt><dd>${range(r,true)}</dd></dl>
     <div class="rdReview auditOnly"><b>Street existence by segment</b>${n} probable · ${r.rows.filter(s=>s.existence==='Inferred').length} inferred · ${r.rows.filter(s=>!s.existence).length} unknown</div>
     <strong>${t?esc(endpoint(r,t)):'View street'} →</strong></div></article>`)
   }
   for(const r of named.length?named:exact.length?[]:pending){
    if(!q.split(' ').every(w=>text(r.name+' '+r.extent).includes(w)))continue
    targets.push(path(r))
    cards.push(`<article class="rdCard" style="--accent:var(--green)">${draftMap(r)}
      <div class="rdBody"><div class="overline">In progress</div>
      <h2><button data-go="${path(r)}">${esc(r.name)}</button></h2>
      <p>${esc(r.extent)}</p><p>${esc(r.story)}</p><strong>Explore progress →</strong></div></article>`)
   }
   $('#rdCards').innerHTML=cards.join('')||'<p>No matching streets. Try a cross street or clear the filters.</p>'
   $('#rdCount').textContent=cards.length+' of '+(data.length+pending.length)+' streets'
   $('#rdReset').hidden=!(query||Object.values(values).some(Boolean))
  }
  $('.biKinds').onclick=e=>{
   const k=e.target.closest('[data-kind]')?.dataset.kind
   if(k&&website&&kind!==k)return navigateAtlas({streets:'streets',junctions:'intersections'}[k])
   if(k){kind=k;query='';directoryY=0;directory(root)}
  }
  root.onchange=e=>{values[e.target.dataset.filter]=e.target.value;render()}
  $('#rdMore').onclick=e=>{
   expanded=!expanded
   $('#rdExtra').hidden=!expanded
   e.currentTarget.setAttribute('aria-expanded',expanded)
  }
  $('#rdReset').onclick=()=>{query='';values={};directory(root);searchInput.focus()}
  searchMode('Search streets',kind==='junctions'?'Intersection or ID':'Street, intersection, address or ID',query,()=>{
   query=searchInput.value;render();window.scrollTo(0,0)
  },()=>{if(targets.length)navigateAtlas(targets[0])})
  render()
  window.scrollTo(0,directoryY)
 }

 function detail(root,r,s,view){
  document.title=r.name+' · Streets · Dallas 1947'
  const index=r.rows.indexOf(s)
  const section=r.sections.find(o=>r.rows.findIndex(t=>t.from===o.from)<=index&&index<=r.rows.findIndex(t=>t.to===o.to))
  const lines=s?s.lines:unique(r.rows.flatMap(t=>t.lines)).sort((a,b)=>a.line-b.line)
  const places=s?s.places:r.places
  root.innerHTML=`<button class="rdBack" data-go="streets">← All streets</button>
   <div class="rdHeading"><div><div class="overline"><span class="auditOnly">${r.id} · </span>${r.district} · ${r.rows.length} segments</div><h1>${esc(r.name)}</h1></div>
    ${r.sections.length?`<select id="rdSection" aria-label="Street section"><option value="">Street overview</option>${r.sections.map(o=>`<option value="${o.from}" ${o===section?'selected':''}>${esc(o.name)}</option>`).join('')}</select>`:''}</div>
   <div class="rdSheet" style="--accent:${r.color}">
    <div class="rdMap"><div id="rdPlot"></div><svg class="rdNorth" viewBox="0 0 30 52" role="img" aria-label="North"><text x="15" y="14" text-anchor="middle" fill="currentColor" font-weight="700">N</text><path d="M15 19 26 48 15 42 4 48Z" fill="white" stroke="currentColor" stroke-width="2"/><path d="M15 19V42L4 48Z" fill="currentColor"/></svg></div>
    <div class="rdStrip"><span>${esc(r.extent)}</span>
    ${r.currentPaths?`<label><input type="checkbox" id="rdCompare" ${view.compare?"checked":""}>Modern ${esc(r.aliases[0])} · blue dashes</label>`:""}<button class="rdJump">Blocks ↓</button><button data-go="${path(r)}" ${s?'':'disabled'}>Overview</button><button id="rdZoom" ${s?.points.length?'':'disabled'}></button></div>
   </div>
   <div class="rdSplit">
    <div class="rdList"><h2>Blocks <small>West to east</small></h2><div id="rdRows">
     ${r.rows.map(t=>`${r.gaps?.filter(g=>g.to===t.from).map(g=>`<p class="rdGap">${esc(g.reason)}</p>`).join('')||''}<button data-block="${t.id}" aria-pressed="${s===t}"><small class="auditOnly">${short(t.id)}</small>${esc(endpoint(r,t))}</button>`).join('')}</div></div>
    <section class="rdRead" aria-label="Street details">
     <div class="biCaption"><div class="overline ${s?'auditOnly':''}">${s?s.id:'Street overview'}</div>${evidenceLink(streetEvidence(r,s))}</div>
     <h2>${esc(s?endpoint(r,s):r.extent)}</h2>
     ${s?`<div class="rdPager"><button data-go="${path(r,r.rows[index-1])}" ${index?'':'disabled'}>← Previous</button>
       <span>${index+1} of ${r.rows.length}</span><button data-go="${path(r,r.rows[index+1])}" ${index===r.rows.length-1?'disabled':''}>Next →</button></div>`:
      `<p>Choose a block on the map or in the list to explore its dimensions.</p>
       <dl><dt>Pavement</dt><dd>${range(r)}</dd><dt>Sidewalks</dt><dd>${range(r,true)}</dd><dt>Intersections</dt><dd>${Object.keys(r.intersections).length}</dd></dl>`}
     ${mainComparison(r,s)}
     ${!s?bridgeRegister.filter(b=>b.streets.some(a=>a.id===r.id)).map(b=>`<button class="brCross" data-go="bridges/${b.id}">${esc(b.name)} · west of Houston ↗</button>`).join(''):''}
     ${blockInspector.connections(r,s)}
     <h3>${lines.length} ${lines.length===1?'route':'routes'} ${s?'at these intersections':'with stops'}</h3>
     <div class="rdLines">${lines.map(l=>`<button data-go="routes/${pamphletId(l)}" class="serviceLink" title="${esc(l.mode)}">${serviceThumb(pamphletId(l))}<span>${esc(l.name)}</span></button>`).join('')||'No named stops listed.'}</div>
     <h3>${places.length} ${places.length===1?'building':'buildings'}</h3>
     ${places.map(b=>`<button class="rdPlace" data-go="buildings/${b.key}"><img alt="" loading="lazy" width="72" height="54" src="data:image/png;base64,${b.plate}"><span>${esc(b.name)} ↗<small>${esc(b.address)}</small></span></button>`).join('')||'No matching address in the directory.'}
     ${s?blockInspector.render(r,s,view):''}
    </section>
   </div>`
  const draw=()=>{
   $('#rdPlot').innerHTML=chart(r,s,view.close,false,view.compare)
   $('#rdZoom').textContent=view.close&&s?'Fit street':'Zoom to block'
  }
  draw()
  blockInspector.bind(r,s,view)
  $('.rdJump').onclick=()=>{
   $('.rdList').scrollIntoView()
   $('#rdRows button').focus({preventScroll:true})
  }
  $('#rdZoom').onclick=()=>{view.close=!view.close;draw()}
  root.onchange=e=>{
   if(e.target.id==='rdCompare'){view.compare=e.target.checked;draw()}
   if(e.target.id==='rdSection')navigateAtlas(path(r,r.rows.find(t=>t.from===e.target.value)))
  }
  // A shorter detail panel can otherwise clamp the previous scroll position.
  if(view.y){
   const shortfall=view.y+window.innerHeight-document.documentElement.scrollHeight
   if(shortfall>0)root.style.paddingBottom=shortfall+'px'
  }
  window.scrollTo(0,view.y||0)
  if(view.pager){
   $('.rdPager button:'+view.pager+'-child')?.focus({preventScroll:true})
   delete view.pager
  }
 }
 function before(next){
  if(route==='streets')directoryY=window.scrollY||0
  if(route.startsWith('streets/')){
   const view=views.get(route)
   if(view){
    view.y=window.scrollY||0
   }
   if(/^(buildings|routes)\//.test(next))returnLink=route
  }
  if(!/^(buildings|routes)\//.test(next))returnLink=''
  route=next
 }
 function prepareData(){
  if(!data){
   data=city.streetRegister.streets.map(prepare)
   base=city.worldFeatures.filter(o=>['building','street'].includes(o.type)).flatMap(o=>
    o.paths.filter(p=>p.length>1).map(points=>({building:o.type==='building',points,d:svgPath(points)})))
  }
 }
 function preview(id,code,close=false){
  prepareData()
  const draft=drafts().find(d=>d.id===id)
  if(draft)return draftMap(draft,close)
  const r=data.find(row=>row.id===id)
  if(r&&!r.simple){
   const segment=code?r.rows.find(s=>short(s.id)===code):close?r.rows[0]:null
   return '<div class="rdMap">'+chart(r,segment,!!segment,true)+'</div>'
  }
  const o=city.streetRegister.junctions[id]||r
  if(!o)return ''
  const art=thumbnail(o)
  return close?art.replace(/viewBox="([^"]+)"/,(_,box)=>{
   const [x,y,w,h]=box.split(' ').map(Number)
   return `viewBox="${x-w/2} ${y-h/2} ${w*2} ${h*2}"`
  }):art
 }
 function show(current,category){
  prepareData()
  if(category&&category!==kind){kind=category;query='';directoryY=0}
  const root=$('#streets'),[,id,code]=current.split('/')
  const r=data.find(o=>o.id===id),s=r?.rows.find(t=>short(t.id)===code)
  root.style.paddingBottom=''
  root.onclick=e=>{
   const b=e.target.closest('[data-go],[data-block]')
   if(!b)return
   const t=b.dataset.block&&r?.rows.find(x=>x.id===b.dataset.block)
   const go=t?path(r,t):b.dataset.go
   if(!go||go===current)return
   if(go.startsWith('streets/')&&r){
    const view=views.get(current)
    const pager=b.closest('.rdPager')?(b.previousElementSibling?'last':'first'):null
    views.set(go,{compare:view?.compare,close:!!view?.close&&go!==path(r),pager,y:(pager||b.closest('#rdRows'))?window.scrollY:Math.min(window.scrollY,$('header').offsetHeight)})
   }
   navigateAtlas(go)
   if(t)requestAnimationFrame(()=>$('#rdRows [aria-pressed=true]')?.focus({preventScroll:true}))
  }
  if(!id)return directory(root)
  const draft=drafts().find(d=>d.id===id)
  if(draft){progressPage(root,draft);streetMapGallery(root,draft);return}
  const record=city.streetRegister.junctions[id]||(r?.simple?r:null)
  if(record&&(!code||s)){
   if(!query)kind=record.area?'streets':'junctions'
   blockInspector.record(root,record,data,s)
   if(r?.simple)streetMapGallery(root,r,s)
   return
  }
  if(!r||code&&!s){
   root.innerHTML='<h1>Street record unavailable</h1><button data-go="streets">← All streets</button>'
   return
  }
  if(!views.has(current))views.set(current,{})
  detail(root,r,s,views.get(current))
  streetMapGallery(root,r,s)
 }
 function auditChanged(){
  if(!atlasAudit.on)for(const key of Object.keys(values)){
   if(reviewOnly.has(key)||values[key]==='Unknown')delete values[key]
  }
  if(route==='streets'){
   directoryY=window.scrollY
   directory($('#streets'))
  }
 }
 function mapPaths(id,block){
  prepareData()
  const road=data.find(r=>r.id===id)||drafts().find(r=>r.id===id)
  if(road?.rows.length)return road.rows.filter(s=>!block||short(s.id)===block).map(s=>s.points).filter(p=>p.length)
  const record=city.streetRegister.junctions[id]||road
  if(!record)return []
  const {points,area}=locationOf(record)
  if(!points.length)return []
  // An area-only alley has no surveyed alignment. Mark its vicinity.
  if(!area)return [points]
  const center=[0,1].map(i=>{
   const axis=points.map(p=>p[i])
   return (Math.min(...axis)+Math.max(...axis))/2
  })
  return [[center]]
 }
 function layers(id,code){
  prepareData()
  const road=data.find(r=>r.id===id)||drafts().find(r=>r.id===id)
  if(!road)return []
  const block=code&&road.rows.find(s=>short(s.id)===code)
  return streetMapLayers(road,block)
 }
 return {drafts,before,show,preview,layers,mapPaths,auditChanged,get detail(){return route.startsWith('streets/')},get returnLink(){return returnLink}}
})()
