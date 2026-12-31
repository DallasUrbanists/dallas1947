// Claims carry only the text needed to open them. No global index of obsolete
// measurements accumulates while a reader moves the section slider.
function auditSwitch(on){
 return `<label class="auditSwitch"><span>Audit mode</span><input data-audit-switch aria-label="Audit mode" role="switch" type="checkbox" ${on?'checked':''}></label>`
}
function evidenceLink(c,label='Evidence',inline=false){
 const kind=c.kind||'Unknown',text=esc(label)
 const status=auditColor(kind)==='Record'?'':kind
 const button=`<button type="button" class="auditOnly ${inline?'claimLink':'claimBadge'} ${auditColor(kind)}" data-proof="${esc(JSON.stringify(c))}" aria-haspopup="dialog" title="${esc(kind)} · View evidence">${text}${!inline&&status&&label!==kind?` · ${esc(status)}`:''}</button>`
 return inline?`<span class="readingOnly">${text}</span>`+button:button
}
function auditColor(kind){
 kind=kind?.replace(/^./,c=>c.toUpperCase())
 return ({Verified:'Verified',Probable:'Estimated',Inferred:'Estimated',Estimated:'Estimated',Extrapolated:'Extrapolated',Uncertain:'Extrapolated',Unresolved:'Extrapolated',Invented:'Invented',Disputed:'Invented',Unknown:'Unknown',Missing:'Unknown'})[kind]||'Record'
}
function buildingEvidence(b){
 const sites=b.footprints||[]
 const level=sites.length===1?sites[0].confidence:''
 return {title:b.name,context:b.address,kind:level||'Building record',
  scope:level?'Footprint identification':'',
  related:sites.map(f=>f.id+' · Sanborn sheet '+f.sheet+' · '+f.confidence).join('\n'),
  history:[b.years,b.about].filter(Boolean).join('\n'),
  basis:b.key==='Union'?'The terminal has a separate location pin.':'The location pin uses the centre of the mapped footprint bounds. A footprint can cover more than one occupant.',
  links:b.refs,open:'Check the dates on each record before applying architectural details to March 1947.'}
}
function mapSources(){
 const year=new Date().getFullYear()
 return {title:'World Map',context:'Dallas · March 2, 1947',kind:'Map sources',
  basis:'The streets, buildings and transit lines come from the Atlas registers. Downtown block measurements draw on Sanborn sheets (D08). The 1962 street study (D288, p. 26) informs width estimates.',
  history:'The World Map and route maps compare 1947 with '+year+'. The comparison uses live OpenFreeMap tiles. Individual features can have different survey dates.',
  why:'The two views share a camera. The width of a line on screen depends on zoom. Pins can mark the center of a footprint rather than its entrance.',
  open:'Coverage varies by district. A blank area does not establish that a feature was absent. There is no single positional tolerance for the whole city. Select a street and inspect its block measurements for local differences in feet.',
  links:{'https://openfreemap.org/':'OpenFreeMap','https://www.openstreetmap.org/copyright':'OpenStreetMap contributors'}}
}
function mapEvidence(f){
 if(f.id!=null){
  for(const road of city.streetRegister.streets){
   const s=road.segments.find(s=>s.object===String(f.id))
   if(s)return streetEvidence(road,s)
  }
  const b=buildings.find(b=>b.objects?.includes(String(f.id)))
  if(b)return buildingEvidence(b)
 }
 const transit=f.parent||f.type==='route'
 return {title:f.name,context:'Dallas · March 2, 1947',kind:'Unknown',
  basis:transit?'The map follows the Atlas service and stop register. Select a timetable to inspect individual service claims.':
   'The Atlas places this feature using its registered '+(f.type==='building'?'footprint':f.type==='place'?'location':'map geometry')+'.',
  why:f.paths?.length?'The selection point comes from the bounds of the mapped feature. It may differ from the entrance or platform.':'The marker identifies a location in the Atlas.',
  open:'No independent placement confidence is assigned to this feature.'}
}
function streetEvidence(r,s){
 if(s?.unresolved)return {title:r.name,context:s.id,kind:'Unknown',basis:'This block remains in the inventory. Its surveyed path or model assignment needs review.'}
 const title=s?r.name+' · '+r.intersections[s.from]+' – '+r.intersections[s.to]:r.name
 if(s?.reconstruction)return {title,context:s.id,kind:'Inferred',scope:'Reconstructed section',
  basis:s.basis,why:s.note,open:'Crossing names may be location aids. Exact curbs, lane markings and property lines remain open.'}
 if(!s&&r.currentPaths)return {title,context:r.id,kind:'Street record',basis:r.id==='RD-007'?pacificHistory[0].note:r.id==='RD-006'?youngHistory[0].note:r.id==='RD-005'?'Wood runs from Houston to Pearl. An August 1946 one-way entry supports the final block beyond Harwood.':r.id==='RD-004'?'Jackson runs from Houston to Pearl on the grid. The 2100 block resumes at a separate Pearl tie and ends near Preston.':'The mapped extent includes the downtown grid from Houston to Pearl. The approach through Dealey Plaza and the blocks east of Pearl use reconstructed sections.',
  why:'Compare each block with the Dallas inventories. Modern records cannot verify the 1947 dimensions.'}
 return {title,context:s?s.id:r.id,kind:s?s.existence:'Street record',scope:s?'Street existence':'',
  basis:s?'Sanborn D08 · Sheet '+s.plates.join(', ')+'. Street existence is '+s.existence.toLowerCase()+'.':
   'The street overview covers the mapped extent. Alignment and widths are inferred.',
  why:s?'Alignment · '+s.pieces[0].alignment+'. Widths · '+s.pieces[0].dimensions+'. '+
   (s.sharedWith?.length?'Shared model runs are divided in proportion to survey length. ':'')+
   'The width estimates use the later D288 street study, page 26.':'Street dimensions describe the game. The directory covers mapped portions of Main, Commerce, Elm, Jackson, Wood, Young and Pacific.',
  open:(s?.id==='RD-005-S014'?'Check ordinance 3890 for travel direction and the overlapping fronts at Harwood against sheet 15. ':['RD-004-S006','RD-004-S007'].includes(s?.id)?'Review Kendall with both adjacent blocks. The model and survey divide the Poydras–Field span at different points. ':'')+'The exact 1947 curb lines, legal right-of-way and paving materials remain open.'}
}

function createAtlasAudit(){
 const key='dallas1947.atlas.audit.visit'
 const drawer=$('#atlasEvidence')
 let on=false,trigger=null,exit=null
 try{on=sessionStorage.getItem(key)==='on'}catch{}
 function sync(){
  document.documentElement?.classList.toggle('auditing',on)
  for(const el of $$('[data-audit-switch]'))el.checked=on
 }
 function dismiss(){
  if(!drawer.open)return
  drawer.close()
  if(trigger?.isConnected){
   trigger.removeAttribute('aria-current')
   trigger.focus({preventScroll:true})
  }
  trigger=exit=null
 }
 function close(){
  const action=exit
  dismiss()
  action?.()
 }
 function show(c,origin,after=null){
  if(!on)return
  dismiss()
  trigger=origin;exit=after
  const part=(name,v)=>v?`<details open><summary>${name}</summary><p>${esc(v)}</p></details>`:''
  const links=Object.entries(c.links||{}).map(([url,label])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a></li>`).join('')
  drawer.innerHTML=`<div class="aeTop"><strong>Evidence &amp; rationale</strong><button type="button" aria-label="Close evidence">Close ×</button></div>
   <p class="aeContext">${esc(c.context||'Dallas 1947')}</p><h2 id="aeTitle">${esc(c.title)}</h2>
   <b class="aeStatus ${auditColor(c.kind)}">${esc((c.scope?c.scope+' · ':'')+(c.kind||'Unknown'))}</b>
   ${c.comparison?'<dl>'+c.comparison.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>':''}
   ${c.art||''}${part('What we know',c.basis)}${links?'<details open><summary>Sources &amp; further reading</summary><ul>'+links+'</ul></details>':''}
   ${part('Historical context',c.history)}${part('Why this value',c.why)}${part('What remains open',c.open)}${part('Related records',c.related)}${part('Audit scope',c.inventory)}
   ${c.assessed?'<p class="aeContext">Assessed '+esc(c.assessed)+'</p>':''}`
  const button=drawer.querySelector('button')
  button.onclick=close
  trigger?.setAttribute('aria-current','true')
  drawer.showModal()
  drawer.scrollTop=0
  button.focus({preventScroll:true})
 }
 function set(value){
  if(on===value)return
  if(!value&&drawer.open)close()
  if(!value){
   if(!website&&!$('#atProgress').hidden)navigateAtlas('game-map')
   $('#atProgress').replaceChildren?.()
  }
  const anchor=$$('#streets .rdRead :is(h2,h3,summary,.biCaption,tr:not(.auditOnly)),#buildingDirectory h1').find(el=>{
   const b=el.getBoundingClientRect()
   return b.height&&b.top>=55&&b.top<innerHeight
  })
  const top=anchor?.getBoundingClientRect().top
  on=value
  try{sessionStorage.setItem(key,on?'on':'off')}catch{}
  sync()
  streetPages.auditChanged()
  website?.auditChanged()
  if(paper){
   const path=paper.path
   paper.path=null;paper.notes=on
   paperRoute(path,true)
   website?.world.after('routes/'+paper.id)
   paper.face.querySelector('[data-audit-switch]')?.focus({preventScroll:true})
  }
  if(anchor?.isConnected)window.scrollBy(0,anchor.getBoundingClientRect().top-top)
 }
 drawer.oncancel=e=>{e.preventDefault();close()}
 drawer.onclick=e=>{if(e.target===drawer&&(e.clientX<drawer.getBoundingClientRect().left||e.clientY<drawer.getBoundingClientRect().top))close()}
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-proof]')
  if(b&&on)show(JSON.parse(b.dataset.proof),b)
 })
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-audit-switch]'))set(e.target.checked)
 })
 $('#auditTools').innerHTML=auditSwitch(on)
 sync()
 return {get on(){return on},get open(){return !!drawer.open},show,dismiss,set}
}
