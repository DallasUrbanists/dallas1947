// Each selection has a stable, shareable route. Only the extent changes
// when the reader isolates a component or returns to the whole line.
function railEndpoint(label){
 return label.replace(/ · (?:mapped (?:end|limit)|map edge)$/,'').replace(/^Western map edge$/,'West side').replace(/^Northwest map edge$/,'Northwest side')
}
const railPages=(()=>{
 const {lines,services,citations,revision}=railRegister
 const paths=r=>r.parts.map(t=>t.path)
 const byId=id=>lines.find(r=>r.id===id)
 const byService=id=>services.find(r=>r.id===id)
 const fmt=ft=>ft<528?Math.round(ft).toLocaleString('en-US')+' ft':+(ft/5280).toFixed(2)+' mi'
 const scope=(r,p)=>r.id+(p?'/'+p.suffix:'')
 const go=(route,title,attr='')=>`<button data-rr="${esc(route)}" ${attr}>${esc(title)}</button>`
 const link=(id,title)=>go('railroads/'+id,title)
 const join=ids=>ids.map(k=>linesCatalog.carriers[k]).filter(Boolean).join(' · ')
 const papers=id=>lines.filter(r=>r.services.includes(id))
 const aliases=r=>[r.name,r.id,r.type,r.owner,...r.aliases,...r.history,...r.parts.map(p=>p.id),r.from,r.to].join(' ')
 const atMap=f=>lines.filter(r=>r.map===f.id||r.mapAliases.includes(f.id))
 function forPaper(id){
  const rows=papers(id)
  if(!rows.length)return ''
  return `<details class="rrPaper"><summary>Railroads · ${rows.length}</summary>${rows.map(r=>`<button data-rail-line="${r.id}">${esc(r.name)} ↗</button>`).join('')}</details>`
 }
 const box=pts=>{
  const x=pts.map(p=>p[0]),y=pts.map(p=>p[1])
  return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
 }
 const palette=['#a03f2d','#1c6a54','#275f83','#7e512a']
 const ink=r=>palette[(+r.id.slice(3)-1)%palette.length]
 let context
 function mapArt(r,p,small){
  const W=small?400:740,H=small?166:372,pts=p?[p.path]:paths(r)
  const [a,b,c,d]=box(pts.flat()),cx=(a+c)/2,cy=(b+d)/2
  const scale=Math.min((W-72)/Math.max(250,c-a),(H-54)/Math.max(135,d-b))
  const xy=([x,y])=>[+(W/2+(x-cx)*scale).toFixed(1),+(H/2+(y-cy)*scale).toFixed(1)]
  const path=q=>'M'+q.map(xy).join('L')
  const pin=(q,radius,fill)=>`<circle cx="${xy(q)[0]}" cy="${xy(q)[1]}" r="${radius}" fill="${fill}" stroke="#fffaf0" stroke-width="2"/>`
  context??=city.worldFeatures.filter(f=>['street','building','rail','water','park'].includes(f.type)).flatMap(f=>f.paths.map(q=>({f,q,bounds:box(q)})))
  const layers={street:[],building:[],rail:[],water:[],park:[]}
  for(const {f,q,bounds:[x,y,X,Y]} of context){
   if((x-cx)*scale>W/2||(cx-X)*scale>W/2||(y-cy)*scale>H/2||(cy-Y)*scale>H/2)continue
   if(f.type==='building'&&scale<.04||f.type==='street'&&scale<.009&&f.width<55)continue
   if(f.type==='water'&&scale<.009&&!/Trinity River|White Rock Lake/.test(f.name))continue
   layers[f.type].push(path(q))
  }
  const layer=(type,fill,stroke,width)=>`<path d="${layers[type].join('')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  let art=layer('park','#cdd8b9','none',0)+layer('building','#d4d2bc','none',0)+layer('water','none','#94b9b8',Math.min(16,Math.max(1.7,scale*115)))+
   layer('street','none','#fffdf2',Math.min(9,Math.max(.85,scale*43)))+layer('rail','none','#b2aa94',small?1:1.8)
  let labels=''
  const occupied=[]
  for(const q of city.locators){
   const [x,center]=xy(q.center),y=center-(small?9:14)
   if(x<45||x>W-45||y<17||y>H-18||occupied.some(([X,Y])=>Math.abs(x-X)<110&&Math.abs(y-Y)<23))continue
   occupied.push([x,y])
   labels+=`<text pointer-events="none" x="${x}" y="${y}" text-anchor="middle" fill="#596653" stroke="#efefdf" stroke-width="4" paint-order="stroke" font-size="${small?12:17}">${esc(q.name)}</text>`
  }
  for(const t of p?[p]:r.parts){
   const line=path(t.path),color=ink(r),w=small?3.4:5
   art+=`<path d="${line}" stroke="#fffdf3" stroke-width="${w+2}"/><path d="${line}" stroke="${color}" stroke-width="${w}" ${t.underground?'stroke-dasharray="6 4"':''}/>`
   if(!small)art+=`<path d="${line}" data-rr="railroads/${scope(r,t)}" stroke="transparent" stroke-width="12"/>`
   if(!small||r.parts.length<=6)art+=pin(t.path[0],small?3.7:5,color)+pin(t.path.at(-1),small?3.7:5,color)
   if(p||!small&&r.parts.length<3)for(const e of t.events)art+=pin(e.point,5,e.kind==='Turnout'?'#b04624':'#133f39')
  }
  if(!small){
   const span=[25,50,100,250,500,1000,2640,5280,10560,26400].filter(x=>x*scale<150).at(-1)||25
   art+=`<path d="M20 346v7h${span*scale}v-7" stroke="#173c35" stroke-width="2"/><text x="20" y="338" font-size="17" fill="#173c35" stroke="#efefdf" paint-order="stroke" stroke-width="4">${fmt(span)}</text>`
  }
  return `<div class="rdMap rrMap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(r.name+' · '+(p?.id||'whole line'))}" fill="none" stroke-linecap="round" stroke-linejoin="round">${art}${labels}<g transform="translate(${W-25} 15)" fill="#183f37"><text text-anchor="middle" font-size="14" y="4">N</text><path d="M0 9l-6 17 6-4 6 4Z"/></g></svg></div>`
 }
 function evidence(r,p){
  const links={'https://www.chicagorailfan.com/stbrdal.html':'Dallas approaches and running rights · comparative history'}
  for(const id of [...r.sources,'D300','D301']){
   const a=citations[id]
   if(a?.[2]?.startsWith('http'))links[a[2]]=id+' · '+a[0]+' · '+a[1]
  }
  if(['RR-001','RR-002'].includes(r.id)){
   links['https://www.txrrhistory.com/towers/019/019.htm']='Tower 19 · track charts and crossing history'
   links['https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Santa%20Fe%20II%20National%20Register%20Form.pdf#page=4']='Dallas landmark survey · Santa Fe Terminal No. 4, pp. 3–4'
  }
  if(r.id==='RR-014')links['https://txrrhistory.com/towers/118/118.htm']='Dallas Belt · towers and approach tracks'
  if(r.id==='RR-001')links['https://www.historictrains.org/collection/w7dy64bey8hg1irzk4h1e7kdirr1a5']='Santa Fe · Paris Branch history'
  const list=p?[p]:r.parts
  return {title:p?p.id+' · '+r.name:r.name,kind:'Inferred',context:revision+' · reviewed December 30, 2026',
   basis:(p?.underground?'The landmark survey describes the tunnel below four freight buildings. A single line through their mapped centers represents the corridor. No tunnel track count is assumed.':
    r.id==='RR-023'?'The private viaduct follows the streetcar survey. Eight local destination signs and the Waco interurban share the interior controls. The Colorado rail approach overlays the south end.':
    p?.bridge?'The eight lead paths come from train assignments over the Triple Underpass. Their numbers are model identifiers.':
    'County rail traces combine period sources and later mapping. Maps show alignments, with limited evidence for parallel tracks. Carrier names identify associations. Title and exact operating rights need confirmation.'),
   history:(r.editorial?'Editorial name. ':'')+(r.history.length?'Historical names include '+r.history.join(', ')+'. ':'')+
    'Map sources include '+r.sources.join(', ')+'. Reference date March 2, 1947. Check the dates on individual maps.',
   why:(p?.range||r.source+' ['+r.first+'–'+r.last+']')+' · Atlas feet. '+(r.id==='RR-003'?'Alignment is the mean of the eight parallel leads. The station and yard limits are provisional. ':
    'Alignment follows the principal line. Track mileage adds individually traced components, excluding the unresolved warehouse spur. ')+
    'Train paths and their opposite-direction offsets do not add mileage. A map crossing alone provides no switch or grade information.',
   inventory:[list.map(t=>t.id).join(' · '),(p||r).from+' → '+(p||r).to,
    p?p.construction+' · '+p.evidence:list.filter(t=>!t.gap).length+' of '+list.length+' traced tracks included in mileage',
    'Historical track numbers unresolved.',
    p&&'Outside this selection · '+(r.parts.filter(q=>q!==p).map(q=>q.suffix).join(', ')||'no other tracks on this line'),
    r.operators.length?'Passenger operators · '+join(r.operators):'',
    p?.bridge?'Level deck · edge clearance margin '+(p.margin/.3048).toFixed(2)+' ft · open overhead':'Grade and clearance require a local survey.'
   ].filter(Boolean).join('\n'),
   open:r.issues,links}
 }
 function stats(r){
  return `<div class="rdStats"><span><b>${fmt(r.alignment)}</b>Alignment</span><span><b>${fmt(r.track)}</b>Track</span><span><b>${r.parts.length}</b>${r.parts.length===1?'Component':'Components'}</span></div>`
 }
 let query='',kind='',matches=[]
 const tokens=s=>normalize(s).split(' ').filter(Boolean)
 function directory(root){
  document.title='Railroads · Dallas 1947'
  const types=[...new Set(lines.map(r=>r.type))]
  root.innerHTML=`<div class="rdHeading"><h1>Railroads</h1><span id="rrCount" role="status"></span></div>
   <div class="rdTools"><label>Line type<select id="rrType"><option value="">All</option>${types.map(t=>`<option>${t}</option>`).join('')}</select></label><button id="rrClear">Reset</button></div><div id="rrCards"></div>`
  const select=$('#rrType')
  select.value=kind
  function filter(){
   query=searchInput.value;kind=select.value
   const words=tokens(query)
   matches=lines.filter(r=>{
    if(kind&&r.type!==kind)return false
    const terms=normalize([aliases(r),join(r.operators),...r.services.map(id=>byService(id).name),...r.parts.flatMap(t=>[t.role,t.from,t.to])].join(' '))
    return words.every(w=>terms.includes(w))
   })
   $('#rrCount').textContent=matches.length+' of '+lines.length+' railroads'
   $('#rrCards').innerHTML=matches.map(r=>`<article class="rdCard" style="--accent:${ink(r)}">${mapArt(r,null,true)}
    <div class="rdBody"><div class="overline">${r.id} · ${r.type}</div><h2>${link(r.id,r.name)}</h2>
    <p>${esc(railEndpoint(r.from))} → ${esc(railEndpoint(r.to))}</p>${stats(r)}<strong>View railroad →</strong></div></article>`).join('')||'<p>No matching railroads.</p>'
  }
  searchMode('Search railroads','Search railroads',query,filter,()=>{
   if(!matches.length)return
   const r=matches[0],part=r.parts.find(p=>normalize(p.id)===normalize(query))
   navigateAtlas('railroads/'+scope(r,part))
  })
  select.onchange=filter
  $('#rrClear').onclick=()=>{searchInput.value='';select.value='';filter();searchInput.onblur()}
  filter()
 }
 function detail(root,r,p){
  const list=p?[p]:r.parts,ids=p?p.services:r.services
  const related=lines.filter(o=>o.parent===r.id||o.id===r.parent)
  // Consecutive main sections share a distance origin and a turnout.
  // A parallel lead or an off-line spur has its own origin.
  const events=[]
  let distance=0
  for(const t of list){
   const through=t.kind==='M'||r.type==='Connector'
   for(const e of t.events){
    if(through&&events.some(x=>x.name===e.name&&String(x.point)===String(e.point)))continue
    events.push({...e,at:(through?distance:0)+e.at,part:t})
   }
   if(through)distance+=t.feet
  }
  const evLink=e=>{
   if(e.kind==='Customer'){
    const b=buildings.find(b=>b.name===e.name)
    if(b)return `<button data-rr="buildings/${b.key}" class="serviceLink"><img loading="lazy" alt="" src="data:image/png;base64,${b.plate}"><span>${esc(e.name)} ↗</span></button>`
   }
   if(!e.link)return esc(e.name)
   return go((e.link.startsWith('BR-')?'bridges/':'railroads/')+e.link,e.name+' ↗')
  }
  document.title=(p?p.id+' · ':'')+r.name+' · Dallas 1947'
  root.innerHTML=`<button class="rdBack" data-rr="railroads">← All railroads</button>
   <div class="rdHeading"><div><div class="overline">${p?.id||r.id} · ${r.type}</div><h1>${esc(r.name)}</h1></div>
    <div class="rdLines">${evidenceLink(evidence(r,p))}<button id="rrMap">View on map</button></div></div>
   <div class="rrGrid"><section class="rdSheet">${mapArt(r,p,false)}
    <div class="rdStrip"><b>${p?.id||r.id}</b><span>${esc(railEndpoint((p||r).from))} → ${esc(railEndpoint((p||r).to))}</span></div></section>
    <aside class="rdRead"><h2>Track inventory</h2>
     <div class="rrParts">${go('railroads/'+r.id,'Whole line','aria-pressed="'+!p+'"')}
     ${r.parts.map(t=>`<button aria-pressed="${t===p}" data-rr="railroads/${scope(r,t)}"><b>${t.suffix}</b> ${t.role}<small>${esc(railEndpoint(t.from))} → ${esc(railEndpoint(t.to))}</small></button>`).join('')}</div>
    </aside>
    <section class="rdRead rrDetails">
     <h2>${p?p.role+' · '+p.suffix:'Line overview'}</h2>
     ${p?`<p>${fmt(p.feet)} · ${esc(railEndpoint(p.from))} → ${esc(railEndpoint(p.to))}</p>`:stats(r)}
     ${r.owner?`<p><b>Railroad</b> · ${esc(r.owner)}</p>`:''}
     ${r.history.length?`<p><b>Also known as</b> · ${esc(r.history.join(' · '))}</p>`:''}
     ${related.length?`<h3>${r.parent?'Parent line':'Branches'}</h3><div class="rdLines">${related.map(o=>link(o.id,o.name)).join('')}</div>`:''}
     ${r.id==='RR-003'||r.id==='RR-004'?`<div class="rdLines">${go('stations/ST-001','Union Terminal station ↗')}${go('yards/YD-001','Equipment yard ↗')}${go('buildings/Union','Terminal building ↗')}</div>`:''}
     ${events.length?`<h3>Along the ${p?'track':'line'}</h3><small>Distances from ${esc(railEndpoint((p||r).from))}${!p&&r.parts.some(t=>t.kind==='P'||t.kind==='C'&&r.type!=='Connector')?'. Separate tracks start at zero.':''}</small><ol class="rrEvents">${events.map(e=>`<li><small>${p?'':e.part.suffix+' · '}${fmt(e.at)}</small><span>${evLink(e)}<small>${e.kind}</small></span></li>`).join('')}</ol>`:''}
     <h3>${ids.length} passenger ${ids.length===1?'service':'services'}</h3>
     <div class="rdLines">${ids.map(id=>`<button class="serviceLink" data-rr="routes/${id}">${serviceThumb(id)}<span>${esc(byService(id).name)} ↗</span></button>`).join('')}</div>
    </section></div>`
  $('#rrMap').onclick=()=>{
   const route=scope(r,p),points=list.flatMap(t=>t.path)
   const [x,y,X,Y]=box(points)
   railPages.pending={type:'rail',name:r.name+(p?' · '+p.suffix:''),railScope:route,paths:list.map(t=>t.path),box:[x,y,X,Y],center:[(x+X)/2,(y+Y)/2],regional:true}
   navigateAtlas('game-map')
  }
 }
 function show(route){
  const [,id,suffix]=route.split('/'),r=byId(id),p=r?.parts.find(t=>t.suffix===suffix)
  const root=$('#railroads'),previous=root.dataset.line
  root.dataset.line=id||''
  root.onclick=e=>{
   const target=e.target.closest('[data-rr]')
   if(target)navigateAtlas(target.dataset.rr)
  }
  if(!id)directory(root)
  else if(!r||suffix&&!p)root.innerHTML=go('railroads','All railroads')+'<p>Unknown railroad or component.</p>'
  else detail(root,r,p)
  if(!id||previous!==id)window.scrollTo(0,0)
 }
 return {show,preview:(r,t)=>mapArt(r,t,true),pending:null,forPaper,terms:f=>atMap(f).map(aliases).join(' '),
  forFeature:(f,button)=>atMap(f).map(r=>button('data-rail="'+r.id+'"',esc(r.name)+' ↗')).join('')}
})()
