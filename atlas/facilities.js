// Facility destinations share a physical plan and timetable. A yard move
// references its station track and approach without creating another rail.
const facilityPages=(()=>{
 const {facilities,tracks,platforms,calls,connections,revision,movements,freight}=unionRegister
 const [station,yard]=facilities
 const uri=(f,t)=>f.tab+'/'+f.id+(t?'/'+t.id:'')
 const go=(target,label)=>`<button data-facility="${target}">${esc(label)}</button>`
 const records=(f,t)=>calls.filter(c=>(f===station||c.move)&&(!t||t.number===c.track))
 const names=f=>f===station?'Stations':'Yards'
 const time=s=>{
  const m=Math.floor(((s%86400+86400)%86400)/60)
  return (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m<720?' am':' pm')
 }
 const clock=s=>time(s).replace(' ',':'+String((s%60+60)%60).padStart(2,'0')+' ')
 function feature(f,t,arm){
  const paths=f===yard?(arm!=null?[movements[arm]]:[...new Set(records(f,t).map(c=>c.move.arm))].map(i=>movements[i])):
   tracks.filter(p=>!t||p===t).map(p=>p.path)
  const x=paths.flat().map(p=>p[0]),y=paths.flat().map(p=>p[1])
  const box=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
  return {type:'rail',facility:f,target:uri(f,t),paths,box,regional:true,
   name:f.name+(t?' · Track '+t.number:''),address:f.subtitle,center:[(box[0]+box[2])/2,(box[1]+box[3])/2]}
 }
 function forPaper(id){
  const runs=calls.filter(c=>c.id===id)
  if(!runs.length)return ''
  return `<div class="rdLines utLinks">${runs.map(c=>go(uri(station,tracks[c.track-1]),'Union Terminal · Track '+c.track)).join('')}${runs.some(c=>c.move)?go(uri(yard),'Equipment moves'):''}</div>`
 }
 function evidence(f,t){
  const ops=f===yard
  return {title:f.name+(t?' · Track '+t.number:''),context:f.id+' · March 2, 1947 · '+revision,assessed:'December 30, 2026',
   kind:'Inferred',scope:'Operating limits',
   basis:ops?'The game positions empty equipment before a Dallas start and clears it after a Dallas finish. A later labor case documents switching and hose coupling. It does not locate individual tracks.':
    'The 1918 account distinguishes ten parallel tracks from sidings and main track. The playable terminal has five sheltered islands. Game assignments come from train paths, not a period platform roster.',
   history:'The ICC places two through freight tracks between North and South towers, 0.57 mile apart in 1945. Freight Nos. 1 and 2 are separate from passenger track numbers. A dispute concerning February 1947 describes a north-end grade crossing for passengers and baggage trucks. The playable transfer uses the overhead midway. The museum catalogs a later August 1947 diagram. Its exact switch limits remain unresolved.',
   why:ops?'The operating record covers empty movements over existing tracks. No yard mileage is added. The north and south limits are handoffs to running paths.':
    'The station reservation spans geo-union controls 137–141. The ten detailed tracks use the game mesh from local z −344 to −34 m. The county trace is a reference and adds no mileage.',
   related:'ST-001 · platform tracks T001–T010. YD-001 · empty equipment. RR-003 · north leads. RR-004 · south approach. Buildings / Union · architecture.',
   open:'Confirm March boundaries, track numbers and the north crossing against a dated plan. The storage ladder, service points, internal switches and dedicated yard leads have no surveyed positions. Through mains remain with their railroads.',
   links:{
    'https://rosap.ntl.bts.gov/view/dot/46819/dot_46819_DS1.pdf#page=4':'ICC investigation 2903 · June 1945 · pp. 4–5, freight limits',
    'https://emuseum.jfk.org/objects/22629/the-union-terminal-company-operating-rules-booklet':'Union Terminal rules No. 136 · August 1947 · catalog 2003.023.0001',
    'https://members.bmwe.org/awards/3d/pdf/3-03899.pdf#page=1':'Adjustment Board 3899 · north crossing, p. 1',
    'https://members.bmwe.org/awards/2d/oldpdf/2-01554.pdf#page=1':'Adjustment Board 1554 · passenger equipment, 1951 dispute',
    'https://fraser.stlouisfed.org/files/docs/publications/cfc/cfc_19180223_supplement.pdf#page=127':'Railway and Industrial Section · February 1918, Union Terminal Co.'
   }}
 }
 function plan(f,t,small=false){
  const ops=f===yard
  let svg='',y=0
  // North at left, east (Houston Street) above. The rail nearest
  // the building is on the west side of the first island.
  const label=(x,y,s,color='#183d37',size=11)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}">${s}</text>`
  const ink=ops?'#a33d26':'#17614e'
  const base=`<rect x="111" width="198" y="5" height="26" rx="3" fill="#193f38"/>${label(210,22,'Union Terminal · Houston St','#fff9e8',12)}${label(43,23,'North ←')}${label(377,23,'→ South')}`
  for(const p of platforms){
   y=48+(p.number-1)*49
   svg+=`<rect x="111" y="${y-8}" width="198" height="16" rx="3" fill="${p.number===t?.platform?'#f1bf68':'#dfcdac'}"/>${label(220,y+4,'Platform '+p.number)}`
  }
  svg+='<path d="M147 31V244" stroke="#b8ab8b" stroke-width="14"/><path d="M147 31V244" stroke="#fffaf0" stroke-width="10"/>'
  for(const p of tracks){
   const list=records(f,p),active=t?t===p:(!ops||list.length)
   const line=active?ink:'#a5a699',n=p.number
   y=65+Math.floor((n-1)/2)*49+(n%2?0:15)
   const a=y+(n%2?-4:4),d=`M42 ${a} Q87 ${y} 111 ${y} H309 Q350 ${y} 378 ${a}`
   const move=list[0]?.move
   const target=uri(f,p)
   const click=small||ops&&!move?'':`data-facility="${target}"`
   svg+=`<g ${click}><path data-rail="${n}" d="${d}" stroke="${line}" stroke-width="${p===t?4:2}" fill="none"/>`
   if(ops&&move){
    const right=(connections[move.arm].side==='North')===(move.kind==='Position')
    const x=connections[move.arm].side==='North'?88:332
    svg+=`<path data-arrow="${n}" data-y="${y}" d="M-6 -5L6 0L-6 5Z" fill="${line}" transform="translate(${x} ${y}) scale(${right?1:-1} 1)"/>`
   }
   svg+=`<circle cx="26" cy="${a}" r="10" fill="${line}"/>${label(26,a+4,n,'white',12)}<path d="${d}" stroke="transparent" stroke-width="14" fill="none"/></g>`
  }
  return `<svg class="utPlan" viewBox="0 0 420 300" role="img" aria-label="Union Terminal track plan, north to the left${t?', track '+t.number+' selected':''}">${base}${svg}${ops&&!small?yardMarker:''}</svg>`
 }
 const queries={stations:'',yards:''}
 function directory(root,f){
  const ops=f===yard,entries=records(f)
  root.innerHTML=`<div class="rdHeading"><h1>${names(f)}</h1><span role="status"></span></div>
   <article class="rdCard" style="--accent:${ops?'#a33d26':'#17614e'}">${plan(f,null,true)}
    <div class="rdBody"><div class="overline">${f.id} · ${ops?'Rail operations':'Passenger station'}</div>
    <h2>${go(uri(f),f.name)}</h2><p>${f.subtitle}</p>
    <div class="rdStats">${(ops?[...['Position','Clear'].map(k=>[entries.filter(c=>c.move.kind===k).length,k]),[new Set(entries.map(c=>c.track)).size,'Tracks']]:[[platforms.length,'Platforms'],[tracks.length,'Tracks'],[entries.length,'Daily calls']]).map(([n,k])=>`<span><b>${n}</b>${k}</span>`).join('')}</div>
    <strong>View ${ops?'yard':'station'} →</strong></div></article>`
  const card=root.querySelector('article')
  const terms=normalize([f.name,f.id,f.subtitle,...f.aliases,...entries.map(c=>c.name),...tracks.flatMap(p=>[p.record,'Track '+p.number])].join(' '))
  function filter(){
   const q=queries[f.tab]=searchInput.value
   card.hidden=!normalize(q).split(' ').every(k=>terms.includes(k))
   root.querySelector('[role=status]').textContent=card.hidden?'No matches':'1 of 1'
  }
  searchMode('Search '+names(f),'Name, track or train',queries[f.tab],filter,()=>{
   if(card.hidden)return
   const t=tracks.find(p=>[p.record,p.id,'Track '+p.number].some(k=>normalize(k)===normalize(searchInput.value)))
   navigateAtlas(uri(f,ops&&t&&!records(f,t).length?null:t))
  })
  filter()
 }
 function detail(root,f,t){
  const ops=f===yard,other=ops?station:yard,list=records(f,t)
  const options=tracks.filter(p=>!ops||records(f,p).length)
  const link=arm=>{
   const a=connections[arm]
   return go('railroads/'+a.link,a.side+(a.side==='North'?' lead '+Number(a.link.split('/L')[1]):' approach')+' ↗')
  }
  const select=(p,title)=>`<button aria-pressed="${p===t}" data-facility="${uri(f,p)}">${title}</button>`
  const summary=ops?'Empty equipment moves between the approaches and the passenger tracks.':t?.number===1?'Take the short terminal ride here.':t?.number===10?'No passenger boarding on this track.':t?'Use the midway stairs to reach Platform '+t.platform+'.':'Enter from Houston Street. At the midway stairs, choose Change platforms to transfer between trains.'
  root.innerHTML=`<button class="rdBack" data-facility="${f.tab}">← All ${f.tab}</button>
   <div class="rdHeading"><div><div class="overline">${f.id} · ${f.subtitle}</div><h1>${f.name}</h1></div>
   <div class="rdLines">${evidenceLink(evidence(f,t))}<button data-ut-map>View on map</button></div></div>
   <div class="utGrid ${ops?'utYard':''}"><section class="rdRead utLayout">
    <h2>${t?'Track '+t.number+(t.platform?' · Platform '+t.platform:''):ops?'Equipment movements':'Platforms & tracks'}</h2>
    <div class="utPick" role="group" aria-label="Select track">${select(undefined,'All')}${options.map(p=>select(p,p.number)).join('')}</div>
    ${plan(f,t)}
    ${ops?yardControls+'</section><div data-model-slot></div><section class="rdRead utLayout utMeta">':''}
    <p>${summary}</p>
    <div class="rdLines">${go(uri(other,t&&records(other,t).length?t:null),ops?'Station & platforms ↗':'Equipment yard ↗')}${go('buildings/Union','Terminal building ↗')}</div>
    <h3>Approaches</h3><div class="rdLines">${!t?go('railroads/RR-003','North leads ↗')+go('railroads/RR-004','South approach ↗'):[...new Map(list.flatMap(c=>ops?[c.move.arm]:[c.incoming,c.outgoing]).filter(i=>i!=null).map(i=>[connections[i].link,link(i)])).values()].join('')||'No scheduled connection'}</div>
    <div class="auditOnly rrAudit"><h3>Audit scope · ${revision}</h3>
    <p>${ops?'Empty movements only. Track records stay with ST-001. No dedicated yard track has been located.':(t?t.record:'ST-001-T001 through T010')+' · Station tracks only. The building, approaches and yard operations have separate records.'}</p>
    <p>Outside this facility · ${freight.tracks.length} freight tracks from ${freight.from} to ${freight.to} (${freight.miles} mi). Alignment unresolved.</p>
    <p>Historical limits and track numbers remain unresolved.</p>${evidenceLink(evidence(f,t),'Review evidence')}</div>
   </section><section class="rdRead utBoard">
    <h2>${list.length} ${ops?'equipment moves':'train calls'}</h2>
    ${list.length?`<div class="utFilters"><select aria-label="Service day">${paperDays.map((d,i)=>`<option value="${i}">${d}</option>`).join('')}</select>
     <select aria-label="Show movements">${(ops?['All','Position','Clear']:['All','Starts here','Through','Ends here']).map(k=>`<option>${k}</option>`).join('')}</select></div><div class="utRows"></div>`:`<p>${summary}</p>${go(uri(f),'Show all tracks')}`}
   </section></div>`
  root.querySelector('[data-ut-map]').onclick=()=>{facilityPages.pending=feature(f,t);navigateAtlas('game-map')}
  if(!list.length)return
  const [day,filter]=root.querySelectorAll('.utFilters select')
  if(ops){
   replay??=yardReplay()
   replay.attach(root)
  }
  day.value=String(selectedDay)
  const kind=c=>ops?c.move.kind:c.incoming===null?'Starts here':c.outgoing===null?'Ends here':'Through'
  function board(){
   const d=+day.value
   const rows=list.filter(c=>filter.value==='All'||kind(c)===filter.value)
    .map(c=>({c,s:c.times[d]+(ops?c.move.start:0)})).sort((a,b)=>a.s%86400-b.s%86400)
   const unit=ops?'equipment move':'train call'
   root.querySelector('.utBoard h2').textContent=rows.length+' '+unit+(rows.length===1?'':'s')
   root.querySelector('.utRows').innerHTML=rows.map(({c,s})=>{
    const a=ops?connections[c.move.arm]:null
    const route=ops?(a.side+' · '+(c.move.kind==='Position'?'into station':'out of station')):c.from+' → '+c.to
    return `<article><div class="utTop"><strong>${ops?clock(s)+' – '+clock(s+c.move.end-c.move.start):time(s)}</strong><span>${kind(c)}</span></div>
     <div class="utName"><button data-facility="routes/${c.id}/${serviceDays[d]}/${c.back?'return':'out'}">${serviceThumb(c.id)}<span>${esc(c.name)} ↗<small>${esc(route)}</small></span></button></div>
     <div class="rdLines">${go(uri(station,tracks[c.track-1]),'Track '+c.track+' · Platform '+tracks[c.track-1].platform)}
     ${ops?link(c.move.arm)+`<button data-preview="${calls.indexOf(c)}">Preview</button><button data-trace="${c.move.arm}">Trace move</button>`:embedded&&c.outgoing!==null?`<button data-meet="${calls.indexOf(c)}">Meet train</button>`:''}</div></article>`
   }).join('')||'<p>No matching movements.</p>'
   if(ops)replay.update(rows,clock)
  }
  day.onchange=()=>{selectedDay=+day.value;board()}
  filter.onchange=board
  root.querySelector('.utRows').onclick=e=>{
   const preview=e.target.closest('[data-preview]')
   if(preview)return replay.preview(preview.dataset.preview)
   const trace=e.target.closest('[data-trace]')
   if(trace){
    const arm=trace.dataset.trace
    facilityPages.pending=feature(f,tracks[connections[arm].track-1],arm)
    return navigateAtlas('game-map')
   }
   const b=e.target.closest('[data-meet]')
   if(!b)return
   const c=calls[b.dataset.meet]
   window.parent.postMessage({type:'coach',id:c.id,day:+day.value,trip:0,back:c.back},'*')
  }
  board()
 }
 function show(route){
  const [tab,id,suffix]=route.split('/'),root=$('#'+tab),f=facilities.find(q=>q.tab===tab)
  const t=tracks.find(p=>p.id===suffix)
  const previous=root.dataset.scope
  root.dataset.scope=id||''
  const keep=previous===id&&id&&root.querySelector('.utPick')&&root.dataset.active==='yes'
  document.title=(id?f.name+' · ':'')+names(f)+' · Dallas 1947'
  root.onclick=e=>{
   const a=e.target.closest('[data-facility]')
   if(a)navigateAtlas(a.dataset.facility)
  }
  if(!id)directory(root,f)
  else if(id!==f.id||suffix&&(!t||f===yard&&!records(f,t).length))root.innerHTML=go(tab,'Unknown record · All '+tab)
  else detail(root,f,t)
  root.dataset.active='yes'
  if(!keep)window.scrollTo(0,0)
 }
 let replay
 function before(route){
  if(replay&&route!==uri(yard)&&!tracks.some(t=>route===uri(yard,t)&&records(yard,t).length)){
   replay.dispose()
   replay=null
  }
 }
 return {before,show,feature,forPaper,pending:null}
})()
