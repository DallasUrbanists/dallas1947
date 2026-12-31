// Read only. The build resolves the references against street and train paths.
const bridgePages=(()=>{
 const feet=n=>+(n/.3048).toFixed(2)+' ft'
 const go=(route,name)=>`<button class="brCross" data-link="${route}">${esc(name)} ↗</button>`
 const path=(points,stroke,width,extra='')=>`<path d="M${points.join('L')}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`
 const label=(x,y,s,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${esc(s)}</text>`
 const diagram=(title,H,body)=>`<svg class="brFigure" viewBox="0 0 600 ${H}" role="img" aria-label="${esc(title)}">${body}</svg>`
 const hit=(id,name,points,w)=>`<g data-passage="${id}"><title>${esc(name)}</title>${path(points,'transparent',w)}</g>`
 function plan(b,choice){
  const x=v=>300+(v-b.cx)*2.13,y=v=>123-(v-b.cz)*2.13
  let body='<rect width="600" height="246" fill="#e4e7d6"/>'
  let targets=''
  for(const st of b.streets){
   const points=st.points.map(([u,v])=>[x(u),y(v)])
   if(choice)targets+=hit(st.id,st.name+' Street',points,30)
   if(st.walk)body+=path(points.map(([u,v])=>[u,v-st.walkOffset*2.13]),'#c8a668',7)
   body+=path(points,choice===st.id?'#17634d':'#faf6e9',26)
   body+=path(points,choice===st.id?'white':'#93977e',1.4,'stroke-dasharray="8 6"')
  }
  body+=`<rect x="${x(b.west)}" width="${x(b.east)-x(b.west)}" height="246" fill="#baa88c" opacity=".67"/>`
  for(const t of b.tracks){
   const v=t.x,a=b.rail.slope*60
   if(choice)targets+=hit('T'+t.track,'Track '+t.track,[[x(v-a),251],[x(v+a),-5]],9.8)
   body+=path([[x(v-a),251],[x(v+a),-5]],choice==='T'+t.track?'#a33721':'#584c3e',choice==='T'+t.track?5:2.8)
  }
  for(const s of b.supports)for(const edge of [b.west,b.east])body+=`<rect x="${x(edge)-4}" y="${y(s.z)-5}" width="8" height="10" fill="#553d26"/>`
  body+=targets
  body+=b.streets.map((s,i)=>{
   const text=label(28,[51,126,194][i],s.name,'start')
   return choice?`<g data-passage="${s.id}">${text}</g>`:text
  }).join('')+
   label(579,123,'Houston →','end')+label(552,42,'N')+'<path d="M552 49l-10 25 10-7 10 7Z" fill="#153a33" transform="rotate(-14 552 49)"/>'
  return diagram('Plan of the three roads beneath the terminal tracks',246,body)
 }
 function section(b,selected){
  const y=63,bottom=y-b.profile.find(([x])=>x===b.cx)[1]*9
  let body=`<rect x="40" y="${y}" width="520" height="${b.thickness*9}" fill="#927e62"/><rect x="40" y="${y-12}" width="520" height="12" fill="#d9c7a5"/>`
  const z=v=>300-(v-b.cz)*9
  for(const a of b.supports)body+=`<rect x="${z(a.z)-a.width*4.5}" y="${y}" width="${a.width*9}" height="${bottom-y}" fill="#927e62"/>`
  for(const a of b.streets){
   const u=z(a.z),ink=selected===a.id?'#16654d':'#81816f'
   body+=path([[u-55,bottom],[u+55,bottom]],ink,7)+label(u,bottom+28,a.name)
   if(a.walk){
    const w=z(a.partition),side=z(b.cz+a.walk*b.abutment),d=z(a.z+a.walkOffset)
    body+=`<rect x="${w-b.walkPortal.divider*4.5}" y="${y}" width="${b.walkPortal.divider*9}" height="${bottom-y}" fill="#927e62"/><rect x="${Math.min(w,side)}" y="${y}" width="${Math.abs(w-side)}" height="${-b.walkPortal.soffit*9}" fill="#927e62"/>`
    body+=path([[d-13.7,bottom-2],[d+13.7,bottom-2]],'#bd8e4e',9)
   }
   body+=hit(a.id,a.name+' Street',[[u,y+14],[u,bottom+30]],120)
   if(selected===a.id)body+=path([[u,y+b.thickness*9],[u,bottom]],'#aa351d',2,'stroke-dasharray="5 3"')
  }
  return diagram('Cross-section facing downtown from the west',174,body+label(300,32,'Union Terminal tracks'))
 }
 function profile(b,s){
  const x=v=>26+548*(v-b.profile[0][0])/(b.profile.at(-1)[0]-b.profile[0][0])
  const bottom=130
  const pts=b.profile.map(([u,h])=>[x(u),42-h*9])
  let body=path([[26,42],[574,42]],'#a1a596',1,'stroke-dasharray="6 5"')
  body+=`<path d="M${pts.join('L')}V${bottom}H26Z" fill="#e4e7d6"/>`+path(pts,'#21634c',3)
  body+=`<rect x="${x(b.west)}" y="42" width="${x(b.east)-x(b.west)}" height="${b.thickness*9}" fill="#927e62"/>`
  if(s)body+=label(300,91,feet(s.gap)+' min.')
  return diagram('Road grade relative to the tracks. Vertical scale enlarged.',154,body+label(25,28,'West','start')+label(574,28,'Houston','end')+label(319,28,'Rail deck')+label(318,147,'−24 ft'))
 }
 function record(b){
  return {title:b.name,kind:'Estimated',context:b.id+' · '+b.area,links:b.sources,
   basis:'The district nomination describes a drop of about 24 ft from Houston, three 40 ft roadways and 10 ft walks along the outside of Elm and Commerce. It reports about 425 ft along Main and 495 ft along the curved approaches.',
   why:'A raised railway alone would omit the documented descent. A combined profile would require an extra rail elevation tie. The pilot keeps the terminal grade at local zero and lowers the roads. The mapped joins control length. The low point is a drainage transition, with grate locations estimated.',
   history:'The 1945 map supports a terminal corridor. The c. 1936 views guide the three road openings, separate pedestrian portals and square balustrade. The later photograph is useful for orientation and street lettering.',
   open:'Check the original bridge plans for track count, precise elevations, deck depth, piers, drainage, stair access, lighting, lettering and wire equipment. The eight running leads follow the game’s platform assignments. No watercourse crosses here.'}
 }
 const field=(k,v)=>`<dt>${k}</dt><dd>${esc(v)}</dd>`
 let view
 function dispose(){view?.dispose();view=null}
 function show(key){
  const root=$('#bridges'),b=bridgeRegister.find(o=>o.id===key)
  document.title=(b?.name||'Bridges')+' · Dallas 1947'
  root.onclick=e=>{
   const a=e.target.closest('[data-link]')
   if(a)navigateAtlas(a.dataset.link)
  }
  if(b?.valley)return terrainPages.show(b.id,true)
  if(!key){
   root.innerHTML='<div class="rdHeading"><h1>Bridges</h1><span id="brCount" role="status"></span></div><div id="brCards"></div>'
   let matches
   function filter(){
    const q=normalize(searchInput.value)
    matches=bridgeRegister.filter(o=>{
     const words=normalize([o.name,o.id,o.area,o.type,...o.aliases,o.rail?.name,o.rail?.id,...(o.streets||[]).flatMap(s=>[s.name,s.id,s.name+' Street'])].join(' '))
     return q.split(' ').every(w=>words.includes(w))
    })
    $('#brCount').textContent=matches.length+' of '+bridgeRegister.length+' '+(bridgeRegister.length===1?'bridge':'bridges')
    $('#brCards').innerHTML=matches.map(o=>o.valley?terrainPages.card(o):`<article class="rdCard"><div>${plan(o)}</div><div class="rdBody"><div class="overline">${esc(o.area)}<span class="auditOnly"> · ${o.id}</span></div><h2><button data-link="bridges/${o.id}">${esc(o.name)}</button></h2><p>${esc(o.rail.name)}</p><p>${o.streets.map(s=>s.name).join(' · ')}</p><strong>Inspect crossing →</strong></div></article>`).join('')||'No matching bridges.'
   }
   searchMode('Search bridges','Bridge, street, railroad or ID','',filter,()=>{if(matches.length)navigateAtlas('bridges/'+matches[0].id)})
   filter()
  }else if(!b)root.innerHTML=go('bridges','All bridges')
  else{
   const selected=session.get(key)||b.streets[1].id
   const options=b.streets.map(s=>[s.id,s.name]).concat(b.tracks.map(t=>['T'+t.track,'Track '+t.track]))
   root.innerHTML=`<button class="rdBack" data-link="bridges">← All bridges</button>
    <div class="rdHeading"><div><div class="overline">${b.area}<span class="auditOnly"> · ${b.id}</span></div><h1>${b.name}</h1></div>
    <div class="rdLines"><button id="brMap">View on map</button><button data-link="railroads/RR-003">North leads</button>${evidenceLink(record(b))}</div></div>
    <div class="brLayout"><div class="brColumn"><section class="rdRead brPlanPanel"><div class="brPick"><h2>Crossing plan</h2><select id="brSelect" aria-label="Inspect passage">${options.map(([id,label])=>`<option value="${id}" ${id===selected?'selected':''}>${label}</option>`).join('')}</select></div>
    <div id="brPlan"></div>
     <div class="brTracks" role="group" aria-label="${b.rail.name}"><span>Track</span>${b.tracks.map(t=>`<button aria-label="Track ${t.track}" data-track="T${t.track}">${t.track}</button>`).join('')}</div><p class="brHint">Select a street or track to focus the 3D view.</p></section>
    <section class="rdRead brSections"><h3>Looking east</h3><div id="brSection"></div><h3>Road profile <small>Vertical scale enlarged</small></h3><div id="brProfile"></div></section>
    </div><div class="brColumn">
    <section class="rdRead brModel">
     <div class="brPick"><h2>3D view</h2><output aria-live="polite"></output></div>
     <canvas tabindex="0" aria-describedby="brHelp"></canvas>
     <div class="brTools"><button data-cut aria-pressed="false" title="Remove the rail deck to reveal the streets">Cutaway</button>
      <button data-view="out" aria-label="Zoom out">−</button><button data-view="in" aria-label="Zoom in">+</button>
      <button data-view="reset">Reset view</button></div>
     <p class="brHint" id="brHelp">Drag to rotate · Scroll or pinch to zoom</p>
    </section>
    <section class="rdRead"><div id="brDetail"></div>
     <h3>Structure</h3><p>Concrete deck with square balusters, three road openings, two outer pedestrian passages, end abutments and flared wing walls. Ceiling lamps light each passage.</p>
     <dl>${field('Deck width',feet(b.east-b.west))}${field('Deck thickness',feet(b.thickness))}${field('Pier width',feet(b.pier))}${field('Railing height',feet(b.parapet))}</dl>
     <h3>Above</h3><p>${b.rail.name}</p>
     <h3>Below · streets & walks</h3><div class="rdLines">${b.streets.map(s=>go('streets/'+s.id,s.name+' Street')).join('')}</div>
    </section></div></div>`
   const pick=$('#brSelect')
   const panel=$('#bridges .brModel')
   try{view=bridgeView(panel,b)}catch(error){
    console.warn('Bridge viewer unavailable',error)
    panel.innerHTML='<h2>3D view</h2><p>Enable WebGL 2 to view the model. The diagrams and measurements are available here.</p>'
    $('#bridges .brPlanPanel .brHint').textContent='Select a street or track to see its measurements.'
   }
   const render=()=>{
    const id=pick.value,s=b.streets.find(st=>st.id===id),t=b.tracks.find(o=>'T'+o.track===id)
    session.set(key,id)
    view?.select(s,t)
    for(const a of $$('#bridges [data-track]'))a.setAttribute('aria-pressed',a.dataset.track===id)
    $('#brPlan').innerHTML=plan(b,id)
    $('#brSection').innerHTML=section(b,id)
    $('#brProfile').innerHTML=profile(b,s)
    const claim={title:s?s.name+' Street':'Lead '+t.track,context:b.id+' · '+(s?s.id:b.rail.id),kind:'Estimated',
     basis:s?'The road width and outer walks follow D62. Interpolated levels, wall widths, lamps and slab depth are model controls.':'The service compiler groups the approaching train paths by terminal assignment. This lead serves '+t.arms.length+' approach paths.',
     why:s?'Minimum headroom includes the ceiling lamps and pavement markings. The outer passages have separate lower ceilings. The roof test uses '+feet(b.roof)+'. The overhead test reserves '+feet(b.overhead)+' without asserting wire was installed. The walk test allows 6 ft 3 in above the curb. Lateral space is measured from pavement or sidewalk edge to the support.':'The rail check allows 1.75 m on either side of the track centre. The adjacent track gap is measured normal to the skew.',
     open:'The 1947 clearance and operating limits are unverified. These values describe the game only.',links:b.sources}
    const rows=s?field('Travel',s.flow)+field('Roadway',b.roadFt+' ft')+field('Clear span',feet(s.span))+field('Sidewalk',s.walk?(s.walk>0?'North':'South')+' · '+b.walkFt+' ft':'Use outer walks')+field('Road headroom',feet(s.gap))+(s.walk?field('Walk headroom',feet(s.walkGap)):'')+field('Side clearance',feet(s.checks.lateral)):
     field('Travel',t.track%2?'To terminal':'From terminal')+field('Track centres',feet(b.rail.spacing/Math.hypot(1,b.rail.slope)))+field('Deck edge margin',feet(t.margin))+field('Overhead','Open sky')
    const margins=s?Object.entries(s.checks).filter(([,v])=>v!=null).map(([k,v])=>field(({walk:'Walking envelope',roof:'Vehicle roof',overhead:'Overhead equipment',lateral:'Support margin'})[k],feet(v))).join(''):field('Between trains',feet(b.rail.spacing/Math.hypot(1,b.rail.slope)-3.5))
    $('#brDetail').innerHTML=`<div class="brPick"><h2>${s?s.name+' Street':'Track '+t.track}</h2>${evidenceLink(claim,'Clearances')}</div>
     <dl>${rows}</dl>${t?go('railroads/RR-003/L'+String(t.track).padStart(3,'0'),'Inspect lead '+t.track):''}<div class="auditOnly"><h3>Clearance margins</h3><dl>${margins}</dl></div>
     ${embedded&&map.canVisit?'<button class="brVisit">Walk here · '+(s?'Below':'Above')+'</button>':''}`
    const visit=$('#bridges .brVisit')
    if(visit)visit.onclick=()=>window.parent.postMessage({type:'walk-here',point:{surface:s?'ground':b.upper,center:(s||t).visit,name:b.name}},'*')
   }
   pick.onchange=render
   for(const diagram of [$('#brPlan'),$('#brSection')])diagram.onclick=e=>{
    const target=e.target.closest('[data-passage]')
    if(target){pick.value=target.dataset.passage;render()}
   }
   for(const a of $$('#bridges [data-track]'))a.onclick=()=>{pick.value=a.dataset.track;render()}
   $('#brMap').onclick=()=>{bridgePages.pending=key;navigateAtlas('game-map')}
   render()
  }
  window.scrollTo(0,0)
 }
 const session=new Map()
 return {show,dispose,plan,pending:null}
})()
