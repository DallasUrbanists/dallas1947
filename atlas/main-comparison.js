// Keep reference dates visible even when the audit columns are hidden.
function mainComparison(road,block){
 if(!road.currentPaths)return ''
 const arc='https://services2.arcgis.com/rwnOSbfKSwyTBcwN/ArcGIS/rest/services/'
 const link=(href,label)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
 const layer=(name,n=0)=>arc+name+'/FeatureServer/'+n
 const pci=layer('PavementCondition',1)
 const walk=layer('Dallas_Sidewalk_Master_Plan_June2021',1)
 const sources=`<div class="mainSources">${link(pci,'Dallas pavement')} · ${link(walk,'Sidewalks')} ·
 ${link(layer('Dallas_Thoroughfare_and_CBD_Plan'),'CBD plan')} · ${link('https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/2','City streets')} · ${link('https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/1','Major streets')} ·
 ${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors · ODbL')}</div>`
 const miles=(road.rows.at(-1).modern.end/5280).toFixed(2)
 const elm=road.id==='RD-003'
 const commerce=road.id==='RD-002'
 const jackson=road.id==='RD-004'
 const wood=road.id==='RD-005'
 const added=road.id==='RD-006'?youngHistory:road.id==='RD-007'?pacificHistory:null
 const history=added|| (wood?woodHistory:jackson?jacksonHistory:commerce?commerceHistory:elm?elmHistory:null)
 if(added&&!block){
  return `<section class="mainStudy"><h3>Following ${esc(road.aliases[0])} in 1947 · ${miles} mi</h3>
   <p>${esc(added[0].note)}</p>
   <div class="commerceStops">${added.filter(e=>e.block).map(e=>`<button data-go="streets/${road.id}/${e.block}">${esc(e.title)} →</button>`).join('')}</div>
   <details><summary>What changed along ${esc(road.aliases[0])}?</summary>
   ${added.map(e=>`<article><small>${esc(e.date)}</small><p>${esc(e.note)} ${e.url?link(e.url,e.title):''}</p></article>`).join('')}
   ${sources}</details></section>`
 }
 if(wood&&!block){
  const open=(id,title)=>`<button data-go="streets/RD-005/${id}">${esc(title)} →</button>`
  return `<section class="mainStudy"><h3>Following Wood in 1947 · ${miles} mi</h3>
   <p>Start at Houston opposite Union Terminal. At Lamar the working pavement narrows from 52 to 36 ft. Follow Poydras and Marilla past the Santa Fe buildings to Field. Two-way travel west of Harwood and curb positions are approximate.</p>
   <div class="commerceStops">${open('S001','Houston')}${open('S006','Poydras')}${open('S007','Marilla')}${open('S010','Browder')}${open('S014','Harwood Park')}</div>
   <p>The 1944–45 directory ends at Harwood, 0.83 mi from Houston. A 1946 one-way rule covers the last 582 ft to Pearl. The precise bend and traffic direction remain open. Turn on Modern Wood to compare the offset at Griffin and the gap at Harwood Park.</p>
   <details><summary>What changed along Wood?</summary>
   ${history.map(e=>`<article><small>${esc(e.date)}</small>${open(e.block,e.title)}<p>${esc(e.note)} ${link(e.url,'Source')}</p></article>`).join('')}
   ${sources}</details></section>`
 }
 if(jackson&&!block){
  const open=(id,title)=>`<button data-go="streets/RD-004/${id}">${esc(title)} →</button>`
  return `<section class="mainStudy"><h3>Following Jackson in 1947 · ${miles} mi</h3>
   <p>From Houston opposite Union Terminal, follow Jackson east across Akard to Pearl. Go about 40 ft north along Pearl for the last block to Preston, now Cesar Chavez. The mileage excludes that short turn.</p>
   <div class="commerceStops">${open('S001','Houston')}${open('S006','Kendall')}${open('S009','Akard')}${open('S013','Prather')}${open('S016','Preston')}</div>
   <p>The pavement narrows from 52 to 36 ft at Lamar in this reconstruction. Precise curbs, two-way travel and the last block’s position are approximate. The game covers the first 15 blocks.</p>
   <p>Turn on Modern Jackson to see the pedestrian stretch in purple near Akard. The blue dashes follow city pavement records, including streets with restricted access.</p>
   <details><summary>What changed along Jackson?</summary>
   ${history.map(e=>`<article><small>${esc(e.date)}</small>${open(e.block,e.title)}<p>${esc(e.note)} ${e.url?link(e.url,'Source'):''}</p></article>`).join('')}
   <p>West Jackson in Cement City became Pollard. The private parking aisle west of Houston is outside the route.</p>
   ${sources}</details></section>`
 }
 if(commerce&&!block){
  const open=(id,title)=>`<button data-go="streets/RD-002/${id}">${title} →</button>`
  return `<section class="mainStudy"><h3>Following Commerce in 1947 · ${miles} mi</h3>
   <p>West Commerce begins near the Lone Star cement plant and crosses the Trinity. Commerce passes under the railway at Dealey Plaza, crosses downtown and Deep Ellum, then bends toward Parry at Fair Park.</p>
   <p>The two directories place the ends near the plant and Parry. The exact ties are approximate. Modern Commerce continues west to Westmoreland. The brown frontage at Houston is outside the mileage.</p>
   <div class="commerceStops">${open('S100','Cement City')}${open('S129','Viaduct')}${open('S000','Plaza')}${open('S011','Akard')}${open('S023','Deep Ellum')}${open('S038','Parry')}</div>
   <p>18 downtown blocks keep the game grid. The other ${road.rows.length-18} sections use working dimensions. Select a block for its plan, profile and city records.</p>
   <details><summary>What changed along Commerce?</summary>
   ${history.map(e=>`<article><small>${esc(e.date)}</small>${open(e.block,esc(e.title))}<p>${esc(e.note)} ${e.url?link(e.url,'Source'):''}</p></article>`).join('')}
   ${sources}</details></section>`
 }
 const citation=e=>e.url?link(e.url,e.title):esc(e.title)
 if(elm&&!block){
  return `<section class="mainStudy"><h3>Following Elm in 1947 · ${miles} mi</h3>
   <p>Elm curves under the railway at Dealey Plaza, crosses downtown and runs through Deep Ellum. At Carroll the street resumes about 47 ft to the north. The narrow last stretch reaches Collett.</p>
   <p>The 17 downtown blocks keep their original grid. The other 23 sections have approximate dimensions. The mileage excludes the jog along Carroll and the brown Old Elm spur at Houston.</p>
   <details><summary>What changed along Elm?</summary>
    ${elmHistory.map(e=>`<article><small>${esc(e.date)}</small><button data-go="streets/RD-003/${e.block}">${esc(e.title)} →</button>
    <p>${esc(e.note)} ${e.url?link(e.url,'Source'):''}</p></article>`).join('')}
    ${sources}</details></section>`
 }
 if(!block){
  const events=[
   ['2005','Houston to Market','Dallas describes narrowing these blocks to 36 ft and reports wider sidewalks between Field and St. Paul. Other city records give different widths.','https://dallascityhall.com/departments/pnv/Documents/Comprehensive%20Transportation%20Plan%20for%20the%20Dallas%20Central%20Business%20District%202005.pdf#page=28','S001'],
   ['1993–94','Martin to Harwood','Dallas dates much of the 44 ft paving to these years. The 1947 reconstruction keeps the downtown grid’s 52 ft section.',pci,'S011'],
   ['1989','Deep Ellum','The city lists 40 ft paving from Good toward Exposition. Without earlier curb measurements, this is a working width for 1947.',pci,'S022'],
   ['1968–73','Pearl to Good','The elevated expressway changed the western edge of Deep Ellum. Follow Main through its earlier crossings without the ramps.','https://atlas.thc.texas.gov/NR/pdfs/100009082/100009082.pdf#page=10','S017'],
   ['1956','Streetcars','Dallas streetcar service ended. The 1947 stop lists and the downtown track drawing bring back parts of that network.','https://atlas.thc.texas.gov/NR/pdfs/100009082/100009082.pdf#page=10','S009'],
   ['Before 1947','Dealey Plaza','Main descends about 24 ft under the railway. The walks belong to the two outer roads.','https://npgallery.nps.gov/NRHP/GetAsset/NHLS/93001607_text#page=5','S000']
  ]
  return `<section class="mainStudy"><h3>Following Main in 1947 · ${miles} mi</h3>
   <p>From the Commerce fork, Main passes under the railway, crosses downtown and Deep Ellum, then turns northeast toward Columbia. West Main across the Trinity and Main Place are separate streets.</p>
   <p>The 15 downtown blocks use the existing street grid. The other 20 sections use approximate dimensions. Choose a block to compare its 1947 section with present-day records.</p>
   <details><summary>What changed along Main?</summary>
   ${events.map(([year,title,note,url,id])=>`<article><small>${year}</small><button data-go="streets/RD-001/${id}">${title} →</button><p>${note} ${link(url,'Source')}</p></article>`).join('')}
   <p>At the east end, ${link('https://www.dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Resources%20Page/Streetcar%20Suburbs%20of%20Dallas.pdf#page=67','the city’s streetcar history')} places the convergence near Carroll. The exact tie to Columbia is approximate.</p>
   ${sources}</details></section>`
 }
 const contextPhoto=elm&&elmHistory.find(e=>e.context&&block.id.endsWith(e.block))
 const material=v=>v&&v!=='Unknown'?v:'No reading'
 const m=block.modern,p=block.block.parts[0],width=p.curbs[0]+p.curbs[1]
 const values=(arr,unit='')=>arr.some(v=>v!=='--')?esc([...new Set(arr.filter(v=>v!=='--'))].sort((a,b)=>a-b).join(' / '))+unit:'No reading'
 const bar=(label,w,color)=>`<div class="mainBar"><span>${label}</span><i style="width:${100*w/60}%;background:${color}"></i><b>${w} ft</b></div>`
 const code=Number(block.id.slice(-3))
 const context=code===1||code===2?`The ${link('https://dallascityhall.com/departments/pnv/Documents/Comprehensive%20Transportation%20Plan%20for%20the%20Dallas%20Central%20Business%20District%202005.pdf#page=28','CBD transportation study')} describes narrowing to 36 ft. The plan lists 44 ft proposed and 52 ft existing. The pavement inventory also lists 52 ft. The finished curb line needs an independent check.`:
  code>=5&&code<=8?`The 1947 grid retains Poydras, Martin and Murphy. ${link('https://www.dmagazine.com/urbanism-transportation/2015/07/the-history-of-dallas-urbanism-in-the-story-of-a-seafood-restaurant/','Later redevelopment')} changed the crossings near Griffin.`:
  code>=7&&code<=14?'The city dates this narrower paving to the 1990s. The downtown grid supplies the earlier section.':
  'The 1947 width is a working estimate from the downtown grid. The surviving records do not establish exact curb positions.'
 return `<section class="mainStudy"><h3>Pavement across ${esc(road.aliases[0])}</h3>
  ${bar('1947 draft',width,'var(--brick)')}${m.widths.map(w=>bar('City file',w,'var(--green)')).join('')}
  <p>${block.note?esc(block.note):context}</p>
  ${history?`<p>${m.start.toLocaleString('en-US')}–${m.end.toLocaleString('en-US')} ft along ${esc(road.aliases[0])} · ${esc(block.flow)}</p>
   ${contextPhoto?`<p>${esc(contextPhoto.note)} ${citation(contextPhoto)}</p>`:''}
   ${commerce&&code===0?`<p>The brown line follows a separate frontage beside Houston. Its 26 ft width comes from Dallas 59547. The through road uses the south side of the underpass.</p>`:''}
   ${elm&&code===0?`<p>Old Elm · The brown spur runs west from Houston for about 252 ft. Its working width of ${road.spur.width} ft comes from Dallas ${road.spur.pavement}. Its exact extent in 1947 is open.</p>`:''}
   ${elm&&code===33?'<p>Use Carroll for the 47 ft between legs. This distance is outside the Elm total.</p>':''}
   <p>${history.filter(e=>block.claims.includes(e.id)&&e.url).map(citation).join(' · ')}</p>`:''}
  ${block.reconstruction?`<p>Approximate section · ${esc(block.basis)}. ${code===0?'Four lanes are approximate.':'Lane counts and walks are approximate. The flat profile uses local zero.'}</p>`:''}
  <details><summary>Modern records · ${road.referenceDate}</summary>
  <p>${m.segments.length?'Nearby sections overlap this block.':wood?'No surviving roadway match through Harwood Park.':'No modern roadway matched this reach.'} ${m.divided?'Some widths cover a single carriageway. Do not add them together.':''} A blank or zero width supplies no measurement.</p>
  <dl>${[
   ['Inspections',values(m.inspections)],['Construction years',values(m.construction)],['Surface',esc(m.surfaces.map(material).join(' / ')||'No reading')],
   ...history?[
    ['CBD pavement',values(m.cbdWidths,' ft')],['CBD proposed',values(m.proposals,' ft')],
    ['CBD section IDs',values(m.cbd)],['City road IDs',values(m.roads)],['Speed · city',values(m.speeds,' mph')],
    ...(jackson||wood||added)?m.operations.map(o=>['CBD '+o.id,esc(o.operation)]):[],
   ...(jackson||wood||added)?m.access.map(o=>['OSM '+o.id,esc([o.kind,o.oneway==='yes'?'one-way':o.oneway==='no'?'two-way':null,o.bicycle?'bicycle · '+o.bicycle:null].filter(Boolean).join(' · '))]):[],
   ...commerce?m.planSections.map(t=>['Plan '+t.id,esc(t.text)]):m.plan.length?[['Thoroughfare plan','38 ft paving · 60 ft right-of-way']]:[]
   ]:[],
   ['CBD plan right-of-way',values(m.row,' ft')],['Lane tags · OSM',values(m.laneTags)],
   ['Left walk · city',values(m.sidewalks[0],' ft')],['Right walk · city',values(m.sidewalks[1],' ft')],
   ['Walk records',m.walkRecords],['Missing walk records',m.missing],['Ramps listed present',m.ramps],
   ['Light records',m.lights],['Street name signs',m.signs],['Nearby signals',esc(m.signals.join(', ')||'None matched')],
   ['Terrain contours',values([...new Set(m.contours)],' ft')]
  ].map(([key,value])=>`<dt>${key}</dt><dd>${value}</dd>`).join('')}</dl>
  <p>Left and right follow the city records. Widths do not measure clear walking space. Contours cross a reference line and give terrain context only. Counts cover matched records and may include portions of adjacent blocks.</p>
  <h3>City pavement sections</h3><p>${m.sections.length?'Lengths cover whole city records, including parts outside this block. Each direction is listed separately where available.':'None matched'}</p>
  ${m.sections.map(o=>`<article><b>${o.block?o.block+' block':'Junction'} · ${esc(o.flow||'No direction')}</b>
   <p>${o.length} ft long · ${o.width?o.width+' ft wide':'No width'} · ${esc(material(o.material))}<br>
   <small>Dallas ${o.id} · ${o.year||'Undated'} · Condition ${o.condition||'not rated'}</small></p></article>`).join('')}
  <p>OSM ways · ${m.ways.map(id=>link('https://www.openstreetmap.org/way/'+id,String(id)+(commerce&&id===9941600?' · unnamed link':''))).join(', ')||'None matched'}</p>
  ${sources}</details></section>`
}
