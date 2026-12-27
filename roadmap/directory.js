// Selection is shared by the three views. The directory can be folded
// without resetting either the selected place or the map camera.
let locality=null,property=null,book='',blockFilter='all'
const recordButton=(attr,label,sub='',score=null)=>
 '<button class="entry" '+attr+'><span><b>'+esc(label)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+
 (score?'<span class="mini">'+score.map((v,i)=>'<span class="m'+i+'" title="'+metrics[i]+'">'+pct(v)+'</span>').join('')+'</span>':'')+arrow+'</button>'
const bookLinks=rows=>'<div class="entries">'+rows.join('')+'</div>'
const statusLine=b=>b.leaves.length?tally(b.leaves.length):'No eligible checks'
const blockBtn=(b,context='')=>recordButton('data-code="'+b.code+'"','Block '+b.code,context||b.facts.bounds||statusLine(b),b.score)
const nBtn=n=>recordButton('data-local="'+n.id+'"',n.name,n.codes.length?n.codes.length+' linked blocks · '+n.boundaryConfidence+' boundary evidence':'No survey yet',n.score)
const evidenceLinks=links=>links.map(({url,title,period,id})=>'<a class="sourceLink" target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc((id?id+' · ':'')+title)+' ↗<small>'+esc(period||'')+'</small></a>').join('')
function sourcesFor(n){
 const refs=geo.sources.filter(s=>n.sources.includes(s.id))
 for(const id of n.sources)if(!refs.some(s=>s.id===id)&&snapshot.references[id]){
  const [title,period,url]=snapshot.references[id];refs.push({id,title,period,url})
 }
 return refs.length?refs:areas[n.index].sources.map(url=>({title:new URL(url).hostname,url}))
}
const linkText=r=>r.type+' · '+r.confidence+' · '+r.evidence
function chooseScope(n,b=null,p=null){
 locality=n;property=p
 blockScope=p?{...lens(p.name,p.leaves),code:b.code,id:p.id}:b||n
}
function openBook(kind){
 book=kind;geoPath()
 if(kind)$('.geobar').scrollIntoView({block:'start'})
}
function visit(i,n=null,b=null,p=null,kind='district'){
 if(modal.open)modal.close()
 setDistrict(i)
 chooseScope(n,b,p)
 if(b||n)chart.frame(b?[b.code]:n.codes)
 else if(kind!=='city')chart.centerDistrict(i)
 book=kind
 page(selectedTab)
 if(book)$('.geobar').scrollIntoView({block:'start'})
}
function visitBlock(code,section=null){
 const b=blocks.get(code)
 const link=b.links.find(l=>l.neighborhood===locality?.id)||b.links.find(l=>l.type==='Primary')
 const n=link?neighborhoods.get(link.neighborhood):null
 visit(b.index,n,b,section?byBuilding.get(section):null,section?'building':'block')
}
function geoPath(){
 const b=blocks.get(blockScope?.code)
 const crumb=(key,label)=>'<button '+key+'>'+esc(label)+'</button>'
 const all=selectedTab==='timeline'&&timelineDistrict.value===''
 const trail=[crumb('data-action="cityBook"','Dallas')]
 if(!all&&book!=='city')trail.push(areas[district]?crumb('data-district="'+district+'"',areas[district].name):'Beyond Downtown')
 if(locality)trail.push(crumb('data-local="'+locality.id+'"',locality.name))
 if(b)trail.push(crumb('data-code="'+b.code+'"','Block '+b.code))
 if(property)trail.push(crumb('data-property="'+property.id+'"',property.name))
 $('#geoPath').innerHTML=trail.join('<span aria-hidden="true">›</span>')
 $('#browse').textContent=book?'Back to '+({neighborhoods:'map',progress:'progress',timeline:'timeline'})[selectedTab]+' ↓':blockScope?'Place details →':district===0?'Browse neighborhoods →':'Browse geography →'
 $('#browse').setAttribute('aria-expanded',!!book)
 $('#directory').hidden=!book
 if(book)renderDirectory()
}
function renderDirectory(){
 const d=areas[district]||areas[0],b=blocks.get(blockScope?.code)
 let body='',label='',title='',desc='',score=null,note=''
 const legend='<div class="key10">Research &nbsp; / &nbsp; Built &nbsp; / &nbsp; Complete</div>'
 const question=(title,text)=>'<div class="caution"><b>'+title+'</b> '+esc(text)+'</div>'
 const support=(links)=>'<details><summary>Historical sources · '+links.length+'</summary>'+evidenceLinks(links)+'</details>'
 if(book==='city'){
  label='City · '+areas.length+' districts';title='Dallas';score=citywide;desc='Downtown is the active survey. The other districts have planning checks and await ground surveys.'
  note='Equal district weights · scope outside surveyed blocks remains open.'
  body=legend+bookLinks(areas.map((a,i)=>recordButton('data-district="'+i+'"',String(i+1).padStart(2,'0')+'  '+a.name,i?'Planned · '+a.neighborhoods.length+' neighborhood'+(a.neighborhoods.length===1?'':'s'):'Active · '+blocks.size+' surveyed blocks',trees[i].score)))+
   question('City limits','These are project districts. Municipal status for February 28 through March 2, 1947 is tracked separately. No district outlines are assumed.')
 }else if(book==='district'){
  const items=[...blocks.values()].filter(x=>x.index===district).sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}))
  const unresolved=items.filter(x=>!x.links.length&&!x.topics.length)
  const pending=items.filter(x=>!x.links.some(l=>l.type==='Primary'))
  label=(district?'Planned':'Active priority')+' · District '+String(district+1).padStart(2,'0');title=d.name;score=trees[district].score
  desc=d.description;note=items.length+' blocks surveyed · '+d.neighborhoods.length+' neighborhood'+(d.neighborhoods.length===1?'':'s')+' · total coverage unknown'
  body='<div class="bookTitle"><h3>Neighborhoods</h3>'+legend+'</div>'+
   (d.neighborhoods.length?bookLinks(d.neighborhoods.map(n=>nBtn(neighborhoods.get(n.id)))):'<p>Neighborhood research pending. No blocks surveyed.</p>')+
   (items.length?'<div class="tabs10">'+[['all','All blocks',items],['pending','No primary',pending],['open','Unresolved',unresolved]].map(([key,name,list])=>'<button data-list="'+key+'" aria-pressed="'+(blockFilter===key)+'">'+name+' · '+list.length+'</button>').join('')+'</div>'+
    '<div class="index10">'+({all:items,pending,open:unresolved})[blockFilter].map(x=>'<button data-code="'+x.code+'">'+x.code+'</button>').join('')+'</div>':'')+
    '<p>'+esc(d.historicalName)+' · '+confidenceLine(d)+'</p><p>Search also includes '+esc(d.aliases.join(', ')||d.name)+'.</p>'+
    question('Municipal status',geo.annex[d.id]||'Exact weekend limits unresolved. District selection does not establish annexation. See D291 and D292.')+
    support(d.sources.map(url=>({title:new URL(url).hostname,url})))
 }else if(book==='local'&&locality){
  const n=locality
  title=n.name;label=d.name+' · Neighborhood';score=n.score;desc=n.background||d.description
  note=n.codes.length?n.codes.length+' current block links · '+statusLine(n)+' · shared checks counted once':'No surveyed blocks · scope unknown'
  body=confidenceLine(n)+question('Research gap',n.gap||'Verify period limits and inventory the first block.')+
   (n.aliases.length?'<p class="fine">Related searches · '+esc(n.aliases.join(', '))+'</p>':'')
  for(const type of ['Primary','Secondary','Historical']){
   const links=n.links.filter(l=>l.type===type)
   if(links.length)body+='<div class="bookTitle"><h3>'+type+' associations</h3>'+(type==='Historical'?'Outside totals':legend)+'</div>'+bookLinks(links.map(l=>blockBtn(blocks.get(l.block),l.confidence+' · '+l.evidence)))
  }
  body+=related(n.codes)+support(sourcesFor(n))
 }else if(book==='block'&&b){
  title=b.name;label=d.name+' · Physical block';score=b.score;desc=b.facts.bounds||'Bounding streets pending review.'
  note=(b.facts.study?'Study area '+b.facts.study+'  /  ':'')+'Sanborn block · '+(b.facts.number||'unresolved')+'  /  Sheets · '+b.sheets.join(', ')+'  /  '+b.sections.length+' survey section'+(b.sections.length===1?'':'s')+' · '+statusLine(b)
  body='<h3>Neighborhood associations</h3>'+(b.links.length?bookLinks(b.links.map(l=>recordButton('data-local="'+l.neighborhood+'"',neighborhoods.get(l.neighborhood).name,linkText(l)))):'<p>Neighborhood membership unresolved. This block remains in '+esc(d.name)+'.</p>')+
    (b.places.length||b.topics.length?'<p>'+[...b.topics,...b.places.map(p=>p.name+' · '+p.period)].map(esc).join('<br>')+'</p>':'')+
    '<div class="bookTitle"><h3>Buildings &amp; physical features</h3>'+legend+'</div>'+bookLinks(b.properties.map(p=>recordButton('data-property="'+p.id+'"',p.name,p.sections.length+' section'+(p.sections.length===1?'':'s')+' · '+(p.sections[0].address||p.id)+(p.leaves.length?'':' · excluded'),p.score)))+
    related([b.code])+question('Verify next','Check the weekend occupants, entrances and alterations. Sheet numbers and Sanborn block numbers are separate from survey IDs.')+
    '<details><summary>Evidence and dates</summary>'+b.links.map(l=>'<p>'+esc([l.period,l.sources.join(', '),l.notes].join(' · '))+'</p>'+evidenceLinks(sourcesFor(neighborhoods.get(l.neighborhood)))).join('')+evidenceLinks(['D08','D09'].map(id=>({id,title:snapshot.references[id][0],url:snapshot.references[id][2]})))+'</details>'
 }else if(book==='building'&&property){
  const p=property;title=p.name;label=b.name+' · Building record';score=p.score
  desc=[...new Set(p.sections.map(s=>s.address).filter(Boolean))].join(' · ')
  note=p.sections.length+' survey sections · '+statusLine(p)
  body=p.sections.map(s=>'<div class="bookTitle"><h3>'+s.id+' · Sheet '+s.sheet+'</h3>'+legend+'</div>'+
   (bySection.has(s.id)?bookLinks(bySection.get(s.id).leaves.map(t=>recordButton('data-item="'+t.id+'"',t.name,t.evidence+' · '+t.build,t.score))):'<p>Excluded from weekend reconstruction and totals.</p>')).join('')
 }
 const nav=book==='city'?'':(book==='district'?'':!blockScope?.leaves.length?'':'<button data-view="progress">Progress</button><button data-view="timeline">Timeline</button>')+
  (book!=='district'&&!(b?b.leaves.length:locality?.codes.length)?'':'<button data-view="neighborhoods">View on map ↗</button>')
 $('#directory').innerHTML='<div class="folio"><div><div class="caps">'+esc(label)+'</div><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p><p class="fine">'+esc(note)+'</p></div><div class="folioScore"><div class="caps">Tracked scope</div><div class="bars">'+meters(score||unscored(),true)+'</div><div class="tabs10">'+nav+'</div></div></div>'+body+
 '<p class="fine">Scores cover tracked work only. A dash means no scored inventory. A block association does not establish a boundary.</p>'
}
function related(codes){
 const items=codes.map(id=>blocks.get(id)),roads=[...new Set(items.flatMap(b=>b.streets))]
 const checks=uniqueChecks(items.flatMap(b=>b.shared))
 return (roads.length?'<details><summary>Streets &amp; infrastructure · '+roads.length+' observations</summary>'+bookLinks(roads.map(r=>recordButton('data-road="'+r.id+'"',r.name,r.note,mean(streetIndex.get(r.id)))))+'</details>':'')+
 (checks.length?'<details><summary>Related systems &amp; landmarks · '+checks.length+' checks</summary><p>Crossings and terminal approaches link to shared research. A route link does not establish a stop or boarding rights.</p>'+bookLinks(checks.map(t=>recordButton('data-item="'+t.id+'"',t.parent.name+' · '+t.name,t.evidence+' · '+t.build,t.score)))+'</details>':'')+
 (codes.length>1?'<details><summary>Browse buildings</summary>'+bookLinks(items.flatMap(b=>b.properties.map(p=>recordButton('data-property="'+p.id+'"',p.name,b.name+' · '+p.id,p.score))))+'</details>':'')
}

function places(){
 display('<div class="caps">Dallas · Geographic index</div><h2 id="modalTitle">Find a place</h2><input type="search" id="placeQuery" aria-label="Place, address or survey ID" placeholder="Try Palace, Film Row, 412 Harwood or A9S"><p class="fine" id="placeCount" role="status"></p><div id="placeHits"></div>')
 const q=$('#placeQuery')
 function refresh(){
  const terms=searchText(q.value).split(' ').filter(Boolean),rows=[]
  const match=s=>terms.every(t=>searchText(s).includes(t))
  for(const [i,d] of areas.entries()){
   if(match(areaTerms[i]))rows.push(recordButton('data-district="'+i+'"',d.name,d.aliases.join(' · ')))
  }
  if(terms.length){
   for(const n of neighborhoods.values())if(match(placeTerms(n)+' '+areas[n.index].name))rows.push(nBtn(n))
   for(const b of blocks.values()){
    const names=b.links.map(l=>neighborhoods.get(l.neighborhood).name).join(' ')
    const refs=b.places.map(p=>p.name).join(' ')
    if(match(b.name+' '+refs+' '+b.topics.join(' ')+' '+names+' '+b.facts.bounds))rows.push(blockBtn(b,refs||b.facts.bounds))
    for(const p of b.properties)if(match(p.name+' '+p.sections.map(s=>s.address+' '+s.id).join(' ')+' '+b.code+' '+names))
     rows.push(recordButton('data-property="'+p.id+'"',p.name,b.name+' · '+p.sections[0].address))
   }
   for(const r of [...atlas.downtown,...atlas.regional])if(match((r.name||'Unnamed')+' Street '+r.id))rows.push(recordButton('data-road="'+r.id+'"',r.name||'Unnamed',r.note||r.id))
  }
  $('#placeCount').textContent=rows.length+' results · Includes aliases and related places'
  $('#placeHits').innerHTML=rows.join('')||'<p>No matching records.</p>'
  $('#placeHits').scrollTop=0
 }
 q.oninput=refresh;q.onkeydown=e=>{if(e.key==='Enter')$('#placeHits button')?.click()}
 refresh();q.focus()
}
function geography(i){
 const d=areas[i]
 display('<div class="caps">District · '+(i+1)+'</div><h2 id="modalTitle">'+esc(d.name)+'</h2><p>'+esc(d.description)+'</p>'+confidenceLine(d)+
 '<p>'+esc(d.aliases.join(' · '))+'</p><button data-district="'+i+'" class="go">Open district directory →</button>'+
 (i===0?'<p class="fine">West End is a research topic. D6E has no scored buildings.</p>':'')+bookLinks(d.neighborhoods.map(n=>nBtn(neighborhoods.get(n.id))))+
 evidenceLinks(d.sources.map(url=>({title:new URL(url).hostname,url}))))
}
function choosePlace(i,block=null){
 if(block)return visitBlock(block.name.slice(6))
 modal.close();setDistrict(i);page(selectedTab)
}
function navigate(a){
 if(a.district!=null){visit(+a.district);return true}
 if(a.local){const n=neighborhoods.get(a.local);visit(n.index,n,null,null,'local');return true}
 if(a.code){visitBlock(a.code);return true}
 if(a.property){visitBlock(byBuilding.get(a.property).block,a.property);return true}
 if(a.list){blockFilter=a.list;renderDirectory();return true}
 if(a.view){
  book='';page(a.view)
  if(a.view==='neighborhoods'){
   if(property&&siteIndex.has(property.id))chart.focus(siteIndex.get(property.id))
   else if(blockScope)chart.frame(blockScope.code?[blockScope.code]:locality.codes)
   $('.plate').scrollIntoView({block:'nearest'})
  }
  return true
 }
 return false
}
function census(page=8){
 const url='https://commons.wikimedia.org/wiki/File:1950_Census_Enumeration_District_Maps_-_Texas_(TX)_-_Dallas_County_-_Dallas_-_ED_259-1_to_581_-_NARA_-_44271246_(page_'+page+').jpg'
 display('<div class="caps">1950 census · D301 · Dallas</div><h2 id="modalTitle">Sheet '+page+' of 16</h2>'+
  '<div class="index10">'+Object.keys(censusSheets).map(k=>'<button data-sheet="'+k+'" aria-pressed="'+(+k===page)+'">'+k+'</button>').join('')+'</div>'+
  snapshot.plates.filter(p=>p.sheet===page).map(p=>
   '<p><button class="plain" data-locate="'+p.id+'">'+(p.id===17?'Locate lake inset':'Locate on map')+' →</button></p>'+
   '<p class="fine">'+esc(p.evidence)+' · '+p.count+' alignment points · '+p.rms+' ft root mean square difference</p>').join('')+
  '<p class="fine">Fit measures agreement at the points used. Positions elsewhere can differ by hundreds of feet.'+
  (page===8?' The surveyed Downtown inset keeps its own alignment.':'')+'</p>'+
  '<a class="plain" href="'+url+'" target="_blank" rel="noreferrer">Open full-resolution source ↗</a>'+
  '<img class="folioMap" src="data:image/jpeg;base64,'+censusSheets[page]+'" alt="Dallas census page '+page+' in its original orientation">'+
  '<p class="fine">National Archives 44271246 · U.S. Census Bureau. Sheet numbers are separate from project districts. The 1950 ink is reference material only.</p>')
}
