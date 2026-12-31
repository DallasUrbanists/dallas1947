// All three diagrams use the same selected station. Atlas survey ties and
// modeled dimensions use different reference frames and are labeled separately.
const blockInspector=(()=>{
 const fmt=x=>x==null?'Unknown':Number(x.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2})
 const ft=x=>x==null?'Unknown':fmt(x)+' ft'
 const title=x=>x&&x[0].toUpperCase()+x.slice(1)
 const doorAt=(b,at)=>b.faces.flatMap(f=>f.sites.flatMap(s=>s.doors.map(d=>({...d,site:s})))).find(d=>d.at===at)
 const junction=id=>city.streetRegister.junctions[id]
 const blockLink=id=>'streets/'+id.slice(0,6)+'/'+id.slice(7)
 const driveway=d=>d.replace(' · exact opening unknown','')
 const known=x=>x!=null&&x!==''
 const tick=(x,y,h)=>`<path d="M${x} ${y}v${h}" stroke="var(--brick)" stroke-width="2" stroke-dasharray="5 3"/>`
 const svg=(label,h,content)=>`<svg role="img" aria-label="${esc(label)}" viewBox="0 0 520 ${h}">${content}</svg>`
 const line=(x,y,u,v,stroke,w=1)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${stroke}" stroke-width="${w}"/>`
 const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${fill}"/>`
 const txt=(x,y,v,anchor='middle',fill='var(--ink)')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}">${esc(String(v))}</text>`
 const marker=(x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="var(--brick)" stroke="white" stroke-width="1.5"/>`
 const colors={walk:'#e4cfaa',road:'#c1cfc7',wall:'#87998e',ink:'#164b43'}
 function drawings(r,s,i){
  const b=s.block,{span}=b.alignment,station=b.stations[i],{at,y,piece}=station,p=b.parts[piece]
  const X=v=>20+480*v/span,x=X(at),{walk,road,wall,ink}=colors
  const [west,east]=[s.from,s.to].map(id=>junction(id))
  const height=Math.max(...b.parts.flatMap(t=>t.walks.map((w,k)=>w+t.curbs[k])))
  const sy=49/height,Y=v=>78-v*sy
  let plan=''
  for(const t of b.parts){
   const start=X(t.from),w=X(t.to)-start
   plan+=rect(start,Y(t.curbs[0]+t.walks[0]),w,(t.curbs[0]+t.walks[0]+t.curbs[1]+t.walks[1])*sy,walk)
   plan+=rect(start,Y(t.curbs[0]),w,(t.curbs[0]+t.curbs[1])*sy,road)
  }
  if(p.lanes>1)plan+='<path d="M20 78H500" stroke="white" stroke-dasharray="8 5" stroke-width="2"/>'
  for(const [j,face] of b.faces.entries()){
   const baseline=j?131:27
   for(const site of face.sites){
    const [a,c]=site.interval.map(X),active=a<=x&&c>=x
    plan+=rect(a,j?baseline:9,c-a-1,18,active?ink:wall)
    for(const d of site.doors)plan+=rect(X(d.at)-3,baseline-4,6,8,'#ac442d')
   }
  }
  if(b.rail)for(const side of [-1,1]){
   const z=Y(b.rail.offset+side*b.rail.spacing/2)
   plan+=line(X(b.rail.start),z,X(b.rail.end),z,ink,1.5)
  }
  for(const stop of b.stops)plan+=`<circle cx="${X(stop.at)}" cy="${Y(stop.offset)}" r="5" fill="#295f84" stroke="white"/>`
  for(const [j,v] of [west,east].entries())if(v.limit!=null){
   const w=480*Math.min(span/2,v.limit)/span
   plan+=rect(j?500-w:20,29,w,98,'#d4dad1')
  }
  plan+=tick(x,5,146)+marker(x,78)
  if(p.walks[0])plan+=txt(260,45,'North sidewalk')
  if(p.walks[1])plan+=txt(260,119,'South sidewalk')
  const [n,d]=p.walks,[cn,cs]=p.curbs,width=n+d+cn+cs,k=480/width
  const a=20+n*k,c=500-d*k,center=a+cn*k
  let section=rect(20,51,480,22,walk)+rect(a,51,c-a,22,road)
  section+=line(20,51,a,51,ink,2)+line(c,51,500,51,ink,2)+line(a,51,c,51,wall,2)
  section+=txt(20,19,'North','start')+txt(500,19,'South','end')+txt(260,19,'Curb to curb')
  section+=txt((20+a)/2,41,ft(n))+txt((c+500)/2,41,ft(d))+txt((a+c)/2,41,ft(cn+cs))
  section+=tick(center,47,32)
  if(b.rail&&at>=b.rail.start&&at<=b.rail.end)for(const side of [-1,1])
   section+=rect(center-k*(b.rail.offset+side*b.rail.spacing/2)-2,50,4,9,ink)
  const min=Math.min(...b.stations.map(q=>q.y)),max=Math.max(...b.stations.map(q=>q.y))
  const V=v=>max===min?24:40-34*(v-min)/(max-min)
  const pts=b.stations.map(q=>X(q.at)+','+V(q.y))
  let profile=`<path d="M${pts.join('L')}V47H20Z" fill="#e4e9d9"/><path d="M${pts.join('L')}" stroke="${ink}" stroke-width="2" fill="none"/>`
  profile+=b.stations.map(q=>`<circle cx="${X(q.at)}" cy="${V(q.y)}" r="3.5" fill="${ink}"/>`).join('')
  profile+=tick(x,2,46)+marker(x,V(y))+txt(20,66,'0 ft','start')+txt(500,66,ft(span),'end')
  const stop=b.stops.find(t=>t.at===at),door=doorAt(b,at)
  return `<div class="biCaption"><b>Plan${b.parts.length>1?'<span class="auditOnly"> · Model piece '+(piece+1)+'</span>':''}</b><span>${esc(r.intersections[s.from])} → ${esc(r.intersections[s.to])}</span></div>
   <div data-chart="plan">${svg('Block plan, north side above',156,plan)}</div>
   <div class="biKey">${b.faces.some(f=>f.sites.length)?'<span>Frontage</span>':''}${b.rail?'<span data-rail>620 rails</span>':''}${b.stops.length?'<span data-stop>Stop</span>':''}${b.faces.some(f=>f.sites.some(t=>t.doors.length))?'<span data-door>Door</span>':''}</div>
   <div class="biCaption"><b>Cross-section</b><span>${p.lanes===1?'1 shared lane':p.lanes+' lanes'}</span></div>${svg('Full sidewalk and pavement widths',84,section)}
   ${station.clear.every(Number.isFinite)?`<div class="biClear"><span>${ft(station.clear[0])}</span>Clear walk<span>${ft(station.clear[1])}</span></div>`:''}
   <div class="biCaption"><b>Longitudinal profile</b><span>${ft(y)} · local</span></div>
   <div data-chart="profile">${svg('Height along the roadway',74,profile)}</div>
   ${door||stop?`<p class="biPoint">${esc(door?door.site.address+' · '+(door.open?'Walk-in entrance':'Façade door'):stop.name+' · 620 stop')}</p>`:''}`
 }
 function comparisons(r,s,i){
  const b=s.block,{alignment:a,stations}=b,q=stations[i],p=b.parts[q.piece],part=s.pieces[q.piece]
  const drawing=s.basis||'Sanborn D08 · '+s.plates.join(', '),grid=s.basis||'Street model',width='D288 p. 26 · 1962 pattern / street model'
  const row=(label,h,m,confidence,ref,unit=' ft')=>{
   const field=q.fields[label]
   if(field){
    h=field.historical??h;m=field.model??m
    confidence=field.confidence||confidence;ref=field.ref;unit=field.unit??unit
   }
   const value=v=>!known(v)?'Unknown':typeof v==='number'?fmt(v)+unit:String(v)
   const diff=Number.isFinite(m)&&Number.isFinite(h)?(m>h?'+':'')+fmt(m-h)+unit:'—'
   const claim={title:label,context:r.name+' · '+s.id+' · '+ft(q.at)+' from west',kind:confidence,scope:'Historical reading',
    comparison:[['Model',value(m)],['Historical',value(h)],['Δ',diff]],basis:ref,
    why:ref===width?'Widths use a later street study. Equal values do not independently verify the 1947 dimensions.':
     ref==='Static path sample'?'Clear walk measures the widest continuous space between static obstacles at this point.':
     known(h)?'The difference is the model value minus the historical reading. Confidence applies to the historical reading.':'',
    open:known(h)?'':label==='Driveways'?'The exact opening is unknown.':'No historical reading is recorded at this point.'}
   return `<tr class="${known(m)?'':'auditOnly'}"><th scope="row">${esc(label)}</th><td>${evidenceLink(claim,value(m),true)}</td><td class="auditOnly">${esc(value(h))}</td><td class="auditOnly">${esc(diff)}</td></tr>`
  }
  const no=(...labels)=>labels.map(label=>row(label,null,null,'Unknown','No reading')).join('')
  const model=(label,m,ref=grid,u)=>row(label,null,m,'Unknown',m==null?'No reading':ref,u)
  function group(name,rows,open=false){
   return `<details data-group="${name}" ${open?'open':''}><summary>${name}</summary>
    <table><thead><tr><th>Reading</th><th><span class="readingOnly">Value</span><span class="auditOnly">Model</span></th><th class="auditOnly">Historical</th><th class="auditOnly">Δ</th></tr></thead><tbody>${rows}</tbody></table></details>`
  }
  const prev=stations[i?i-1:0],next=stations[i||1],grade=100*(next.y-prev.y)/(next.at-prev.at)
  const faces=b.faces.map(f=>f.sites.find(t=>q.at>=t.interval[0]&&q.at<=t.interval[1]))
  const rail=b.rail&&q.at>=b.rail.start&&q.at<=b.rail.end?b.rail:null
  const door=doorAt(b,q.at)
  const compare=(label,h,m)=>row(label,h,m,h==null?'Unknown':'Inferred',h==null?grid:width)
  return group('Widths',compare('Pavement',p.reading[0],p.curbs[0]+p.curbs[1])+
   ['North','South'].map((side,k)=>compare(side+' sidewalk',p.reading[k+1],p.walks[k])).join('')+
   model('North curb offset',p.curbs[0])+model('South curb offset',p.curbs[1])+
   model('Clear walk · north',q.clear[0],'Static path sample')+model('Clear walk · south',q.clear[1],'Static path sample')+
   model('Legal right-of-way',p.legal,'No ordinance on file'),true)+
   group('Alignment',row('Length',s.reconstruction?null:a.surveyLength,a.span,part.alignment,drawing+' / '+grid)+
    row('Bearing',s.reconstruction?null:a.bearing,a.modelBearing,part.alignment,drawing+' / '+grid,'°')+
    ['West','East'].map((side,j)=>['X','Y'].map((axis,k)=>row(side+' tie · '+axis,s.reconstruction?null:a.ties[j][k],a.model[j][k],part.alignment,drawing+' / Atlas feet')).join('')).join('')+
    model('Curves',a.vertices>2?'Polyline':'Straight',grid)+model('Interruptions',r.gaps?.find(g=>g.from===s.to||g.to===s.from)?.reason,'Street register'))+
   group('Frontages',faces.map((site,j)=>model((j?'South':'North')+' face offset',site?.offset,'Model footprint')).join('')+
    model('Threshold at section',door?.threshold,door?.ref||'No recorded threshold')+
    model('Driveways',b.faces.find(f=>f.access)?.access.driveways?.map(driveway).join(', '),'Building directory')+
    model('Door frame sill',door?.sill,door?.ref)+no('Entrance floor','Parcel boundary','Setback'))+
   group('Road use',model('Lanes',p.lanes,grid,'')+model('North curb',title(p.use[0]))+model('South curb',title(p.use[1]))+
    model('Directions',s.flow||'Both ways',s.flow?s.note:s.basis||'Motor paths')+no('Turn movement','Turn restrictions','Loading access','Paving material','Condition','Drainage'))+
   group('Streetscape',model('620 track offset',rail?.offset,'Reference rail path')+model('Rail centres',rail?.spacing,'Fleet geometry')+
    model('Contact wire',rail?.wire,'Fleet geometry')+model('620 stop',b.stops.find(t=>t.at===q.at)?.name,'Stop register')+
    no('Stop offset')+model('Curb height',s.reconstruction?null:.49,'Sidewalk mesh')+model('Lamp poles',s.reconstruction?null:b.poles.length,'Block fixtures','')+
    model('Street signs',s.reconstruction?null:b.poles.filter(t=>t.sign).length,'Lamp fixtures','')+no('Curb material','Trees','Hydrants'))+
   group('Profile',model('West elevation',stations[0].y,'Local datum')+model('At section',q.y,'Local datum')+
    model('East elevation',stations.at(-1).y,'Local datum')+model('Interval grade',grade,'Surface samples','%')+
    model('Crests and dips',stations.every(t=>t.y===q.y)?'Flat':null,'Surface samples')+no('Historical grade changes'))
 }

 function fronts(b){
  return b.faces.map(face=>`<details class="biFace"><summary>${title(face.side)} frontage · ${face.sites.length} sites</summary>
   ${evidenceLink({title:title(face.side)+' frontage',context:face.id,kind:'Parcel frames',related:face.access?.driveways?.join('\n'),basis:face.cells.map(c=>c.cell).join(', ')||'No parcel frame recorded.',open:'Footprints do not establish legal setbacks.'},face.id)}
   ${[...face.access?.driveways||[],...face.access?.loading||[]].map(d=>`<p>${esc(driveway(d))}</p>`).join('')}
   ${face.sites.map(t=>`<article><b>${esc(t.address||'Frontage')}</b>
    ${t.key?`<button data-go="buildings/${t.key}">${esc(buildings.find(o=>o.key===t.key).name)} ↗</button>`:''}
    <small>${fmt(t.interval[0])}–${ft(t.interval[1])} along block</small>
    <small>Face ${ft(t.offset)} from axis</small>
    ${evidenceLink({title:t.address||t.site,kind:t.confidence,scope:'Footprint identification',context:face.id,basis:t.site+' · Footprint projected onto the street axis.',open:'Legal setback unknown.'},t.site)}
    ${t.doors.map(d=>`<button data-station="${d.at}">${d.open?'Walk-in door':'Façade door'} · ${ft(d.at)}</button>`).join('')}
   </article>`).join('')||'No linked footprint.'}</details>`).join('')
 }
 function render(r,s,view){
  const b=s.block
  if(!b)return '<p>Block geometry unavailable.</p>'
  const mid=b.alignment.span/2
  const i=view.station??b.stations.findIndex(q=>q.at>=mid-.01)
  return `<div class="bi">
   <div class="biCaption"><h3>Section along block</h3><output id="biAt" for="biRange">${ft(b.stations[i].at)} from west</output></div>
   <input id="biRange" aria-label="Measurement point in feet" type="range" min="0" max="${b.alignment.span}" step=".01" value="${b.stations[i].at}" aria-valuetext="${ft(b.stations[i].at)} from west">
   <div id="biDraw">${drawings(r,s,i)}</div>
   ${evidenceLink({title:'Reading the measurements',kind:'Method',context:r.name+' · '+s.id,
    basis:'Δ is the model value minus the historical reading. Confidence refers to the historical reading. A dash means no numeric comparison is available.',
    why:s.note||(s.sharedWith.length?'Shared grid length is split in proportion to the survey runs. ':'')+'Width estimates use a later street study. Full sidewalks include obstructions. Clear walk measures the widest continuous space between static obstacles at the selected point.'},'How to read Δ')}
   <div id="biMeasurements">${comparisons(r,s,i)}</div>
   <h3>Block faces</h3>${fronts(b)}
   </div>`
 }
 function bind(r,s,view){
  if(!s?.block)return
  const slider=$('#biRange'),b=s.block
  const select=i=>{
   const open=new Set(Array.from(document.querySelectorAll('#biMeasurements details[open]'),el=>el.dataset.group))
   slider.value=b.stations[i].at;view.station=i
   const label=ft(b.stations[i].at)+' from west'
   slider.setAttribute('aria-valuetext',label)
   $('#biAt').textContent=label
   $('#biDraw').innerHTML=drawings(r,s,i)
   $('#biMeasurements').innerHTML=comparisons(r,s,i)
   for(const el of document.querySelectorAll('#biMeasurements details'))el.open=open.has(el.dataset.group)
  }
  const nearest=pos=>{
   const dist=i=>Math.abs(pos-b.stations[i].at)
   return b.stations.reduce((best,q,i)=>dist(i)<dist(best)?i:best,0)
  }
  slider.oninput=()=>select(nearest(+slider.value))
  slider.onkeydown=e=>{
   const delta={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
   if(!delta)return
   e.preventDefault()
   select(Math.min(b.stations.length-1,Math.max(0,nearest(+slider.value)+delta)))
  }
  $('.bi').onclick=e=>{
   const door=e.target.closest('[data-station]')
   if(door){
    select(b.stations.findIndex(q=>q.at===+door.dataset.station))
    slider.focus({preventScroll:true});slider.scrollIntoView({block:'center'})
   }
   const chart=e.target.closest('[data-chart]')
   if(!chart)return
   const box=chart.getBoundingClientRect(),pos=((e.clientX-box.left)*520/box.width-20)*b.alignment.span/480
   select(nearest(pos))
  }
 }
 const areaName=o=>o.area?.split('. ')[0]
 function connections(r,s){
  const rows=s?[s]:r.rows
  const ids=[...new Set(rows.flatMap(t=>[t.from,t.to]))]
  const access=city.streetRegister.streets.filter(o=>rows.some(t=>o.blocks?.includes(t.id)))
  const link=(id,label)=>`<button data-go="streets/${id}">${esc(label)} ↗</button>`
  return `<h3>${ids.length} intersections</h3>
   <div class="rdLines" role="group" aria-label="Connecting intersections">${ids.map(id=>link(id,r.intersections[id])).join('')}</div>
   ${access.length?`<h3>Alleys &amp; service roads</h3>
    <div class="rdLines" role="group" aria-label="Alleys and service roads">${access.map(o=>link(o.id,o.name+' · '+areaName(o))).join('')}</div>`:''}`
 }
 function card(o,thumbnail,target='streets/'+o.id){
  return `<article class="rdCard" style="--accent:var(--green)">${thumbnail}<div class="rdBody"><div class="overline auditOnly">${o.id}</div>
    <h2><button data-go="${target}">${esc(o.name)}</button></h2>
    <p>${o.area?esc(areaName(o)):o.approaches.length+' approaches'}</p><strong>${o.area?'View street':'Inspect intersection'} →</strong></div></article>`
 }
 function record(root,o,data,segment){
  const paths=(segment?[segment]:o.rows||[]).map(s=>s.points)
  const distance=paths.reduce((sum,p)=>sum+p.slice(1).reduce((n,[x,y],i)=>n+Math.hypot(x-p[i][0],y-p[i][1]),0),0)
  const link=id=>{
   const r=data.find(r=>r.id===id.slice(0,6)),s=r.rows.find(t=>t.id===id)
   return `<button data-go="${blockLink(id)}">${esc(r.name)} · ${esc(r.intersections[s.from])} – ${esc(r.intersections[s.to])} ↗</button>`
  }
  document.title=o.name+' · Streets · Dallas 1947'
  root.innerHTML=`<button class="rdBack" data-go="streets">← All streets</button>
   <h1>${esc(o.name)}</h1><p><span class="auditOnly">${o.id} · </span>${esc(areaName(o)||'Intersection')}</p>
   ${evidenceLink({title:o.name,context:o.id,kind:o.area?'Street record':'Intersection record',
    basis:o.reconstruction?'Reconstructed crossing. The links identify adjacent street sections.':o.area?o.area+' · '+o.ref:'Sidewalk geometry and traffic controls describe the game.',
    related:o.corners?.map(t=>t.side+' · '+(t.site||'No footprint')+' · '+t.face).join(', '),
    open:o.area?(!paths.length?'The exact route is unknown. ':'')+(o.publicAccess===true?'':'Public access in 1947 is unknown. ')+'Width and paving are unknown.':
     (o.limit==null?'Limits unresolved in the shared street model. ':'')+'Historical junction details remain unknown.'})}
   <div class="rdSplit biRecord"><section class="rdRead bi">
   ${o.area?`<h2>${esc(o.type)}</h2>
    ${paths.length?`<p>Mapped length · ${ft(distance)}</p>`:''}
    ${segment?`<p>${esc(segment.id)}</p><button data-go="streets/${o.id}">Street overview ↗</button>`:
     o.rows.map(s=>`<button data-go="streets/${o.id}/${s.id.split('-').at(-1)}">Segment ${s.id.split('-').at(-1)} ↗</button>`).join('')}
    ${o.publicAccess===true?'<p>Public access</p>':''}`:
    `<h2>Connected approaches</h2>${o.approaches.map(v=>`<p>${esc(v)}</p>`).join('')}
    ${o.limit==null?'':'<h3>Junction surface</h3><p>'+ft(o.limit)+' each way along the street from the junction centre.</p>'}
    <p>Local elevation · ${ft(o.elevation)}</p>
    ${o.corners.map(t=>{const b=buildings.find(b=>b.key===t.key)
     return b?`<button data-go="buildings/${b.key}">${title(t.side)} · ${esc(b.name)} ↗</button>`:''}).join('')}`}
    </section><section class="rdRead bi"><h2>Linked blocks</h2>
    ${(o.links||o.blocks||[]).map(link).join('')||'Outside the registered street ranges.'}
    ${o.area?'':`<h3>Junction details</h3><dl>${[['Corner radii',o.radii.map(ft).join(' / ')],['Curb returns',o.returns],['Crossing paths',o.crossings==='Both sidewalk ends tested'?'Both sidewalk ends':o.crossings],['Control devices',o.control],['Track junctions',o.trackJunction]].map(([k,v])=>`<dt class="${v?'':'auditOnly'}">${k}</dt><dd class="${v?'':'auditOnly'}">${esc(v||'Unknown')}</dd>`).join('')}</dl>`}
   </section></div>`
  window.scrollTo(0,0)
 }
 return {render,bind,card,record,connections}
})()
