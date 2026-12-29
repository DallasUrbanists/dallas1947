// The grid is an index into the observations. It never defines a historic district.
function coverageView({panel,button,screen,move,fit,reference,visible,index,control,canvas,info,canShow,close}){
 const {cells,size,summary:s,controls,clusters,districts}=coverage
 const modern=phaseZero.roads.concat(roadReview.extra)
 const parts=new Map(cells.map(c=>[c.id,c]))
 const cluster=new Map(Object.entries(clusters).flatMap(([k,a])=>a.map(id=>[id,k])))
 const titles={survey:'Footprints started',partial:'Linework or places',indexed:'Sheets indexed',gap:'Limited sheet coverage',street:'Street survey complete',network:'Network complete',builtSurvey:'Buildings surveyed',verified:'Validated'}
 const colors={survey:'#146451',partial:'#5489a2',indexed:'#c1ae7e',gap:'#b35838',street:'#7b6645',network:'#495c81',builtSurvey:'#945963',verified:'#395434'}
 const n=v=>v.toLocaleString('en-US')
 const section=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>'
 const stat=(k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>'
 const rows=html=>'<dl class="phaseRows">'+html+'</dl>'
 const btn=(id,label,sub='')=>button('data-cell="'+id+'"',esc(label)+(sub?'<small>'+esc(sub)+'</small>':''))
 const link=f=>button('data-go="'+f.n+'"',esc(f.name)+'<small>'+esc(f.sub)+'</small>')
 const key=()=>Object.keys(titles).map(k=>{
  const count=cells.filter(c=>c.status===k).length
  if(!count&&['street','network','builtSurvey'].includes(k))return ''
  return '<div><i style="background:'+colors[k]+'"></i>'+titles[k]+'<b>'+count+'</b></div>'
 }).join('')
 let chosen=null
 const tag=id=>'<strong>Phase 0 &nbsp; / &nbsp; '+id+'</strong>'
 const cover=$('#gmCoverage')
 // Keep the SVG grid fixed in feet. Its clipping path uses the analytical
 // effective-date mask, independent of the cosmetic outline and red tint.
 const rings=phaseZero.outline.map(a=>'M'+a.join(' ')+'Z').join('')
 cover.innerHTML='<defs><clipPath id="phaseMask"><path clip-rule="evenodd" d="'+rings+'"/></clipPath></defs><g clip-path="url(#phaseMask)">'+
  cells.map(c=>'<rect x="'+c.x*size+'" y="'+c.y*size+'" width="'+size+'" height="'+size+'" fill="'+colors[c.status]+'" stroke="#304337" stroke-width=".75" vector-effect="non-scaling-stroke"/>').join('')+
  '<rect id="gmActiveCell" width="'+size+'" height="'+size+'" fill="none" stroke="#162f29" stroke-width="3" vector-effect="non-scaling-stroke"/></g>'
 const enabled=()=>visible.coverage&&canShow()
 function draw(x,y,k,w,h){
  const on=enabled()
  cover.setAttribute('class',on?'on':'')
  $('#gmCoverageKey').hidden=!on
  if(!on)return ''
  cover.setAttribute('transform','translate('+(w/2-k*x)+' '+(h/2-k*y)+') scale('+k+')')
  const a=$('#gmActiveCell')
  a.setAttribute('transform',chosen?'translate('+chosen.x*size+' '+chosen.y*size+')':'translate(999999 999999)')
  if(k*size<89)return ''
  const labels=[]
  for(const c of cells){
   const [u,v]=screen(c.at)
   if(u<-50||u>w+50||v<0||v>h||c.area*k*k<3700)continue
   labels.push('<text text-anchor="middle" x="'+u+'" y="'+(v+4)+'">'+c.id+'</text>')
  }
  return '<g class="phaseIds" pointer-events="none">'+labels.join('')+'</g>'
 }
 function focus(c){
  const a=c.x*size,b=c.y*size
  return {box:[a,b,a+size,b+size],cell:c}
 }
 function show(html,obj){
  close();visible.coverage=true
  control('layers').setAttribute('aria-expanded',false)
  const check=$('#gmCoverageCheck')
  check.checked=true
  panel(html)
  if(canvas.clientWidth<=700)info.style.maxHeight='32%'
  chosen=obj.cell||null
  move(fit([obj],true),580)
 }
 function overview(){
  chosen=null
  const outstanding=s.objects-s.decided
  show(tag('Citywide')+'<h2>Reconstruction coverage</h2><p>'+s.cells+' half-mile cells intersect the provisional Dallas limits. Select a square to inspect its evidence.</p>'+
   button('data-gm="streetNetwork"','Street network · North Houston →')+
   '<p>Phase 0 focuses on driving and walking. Footprints are separate research records.</p>'+
   '<div class="phaseLegend">'+key()+'</div>'+
   rows(stat('Municipal study area',s.sqmi.toFixed(2)+' sq mi')+stat('1950 city sheets available','~'+s.indexedPct+'%')+
   stat('Cells with geometry',s.activeCells+' / '+s.cells)+stat('Cells with street lines',s.streetCells+' / '+s.cells)+stat('Cells with footprints',s.buildingCells+' / '+s.cells)+
    stat('Street traces inside Dallas',n(s.cityMi)+' mi')+stat('Of which estimated',n(s.estimatedMi)+' mi')+stat('Park Cities estimates',n(s.parkMi)+' mi')+stat('Street review complete',s.networkPct+'%'))+
   '<p class="gmAuditNote">Lengths include provisional lines and may overlap. The two 1950 printings are evidence for estimates. Darker cells show where observations have begun. A single trace can start a cell. Only a full review can validate it.</p>'+
   section('No mapped geometry · '+s.unobserved,cells.filter(c=>['gap','indexed'].includes(c.status)).sort((a,b)=>b.area-a.area).map(c=>btn(c.id,c.id,(c.area/43560).toFixed(1)+' acres · '+c.ids+' modern segments')).join(''))+
    '<h3>Review areas</h3>'+btn('E02-N01','Elm, Main & Commerce','Downtown to Deep Ellum')+btn('E04-N04','East Dallas','Residential calibration')+
   btn('E03-S02','South Dallas','Latimer & the I-45 corridor')+
   btn('W04-S05','Oak Cliff','1945 aerial · Jefferson')+btn('E05-N01','Fair Park','Cotton Bowl & Exposition')+
   btn('E01-N06','Cole Park','1945 and July 1947 aerials')+
   btn('W03-S08','Oak Cliff','Beckley and Illinois')+btn('W04-S04','Oak Cliff','Seventh and Bishop')+
   btn('E06-N06','East Dallas','Goliad and Lakewood')+btn('E04-N01','South Dallas','Grand and Trunk')+
   btn('W01-N01','Downtown survey','Sanborn buildings and width checks')+
   section('Milestones & exceptions',rows(stat('Street survey area',s.streetsPct+'%')+stat('Network reviewed',s.networkPct+'%')+stat('Separate street groups',n(phaseMap.graph.stats.groups))+stat('Street links',n(phaseMap.graph.stats.edges))+stat('Open line ends',n(s.openEnds))+stat('Near misses within 80 ft',n(s.nearEnds))+stat('Estimated width conflicts',s.widthWarnings)+stat('Prior line overlap checks',s.similar)+stat('Footprint overlaps',s.overlaps)+stat('Street intrusions',s.intrusions)+stat('Rail intrusions',s.railConflicts))+'<p>Area uses signed-off cells only. An open end may mark the edge of the survey or a genuine dead end.</p>')+
   section('Original GIS comparison',rows(stat('City & Park Cities IDs',n(s.objects))+stat('Modern IDs assessed', (100*s.decided/s.objects).toFixed(1)+'%')+stat('Set aside',n(s.setAside))+stat('Already represented',n(s.covered))+stat('On hold',n(outstanding))+stat('Connector candidates',n(s.connectors))+stat('Connector groups',n(s.groups))+stat('Print gaps to inspect',s.windows)+stat('In freeway study areas',s.freewayWindows))+
   '<p>Modern sources count once across masks. Matching geometry is a comparison result. The historical map keeps the independently supported line.</p>')+
   section('Sanborn & aerial sources',rows(stat('Survey blocks',structureStudy.summary.blocks)+stat('Primary survey sheets',structureStudy.summary.sheets)+stat('Additional plan outlines',s.planOutlines)+stat('Primary sections shown',structureStudy.summary.shown+' / '+structureStudy.summary.primary)+stat('Secondary outlines',structureStudy.summary.secondary)+stat('Aerial estimates',s.aerials))+
    structureStudy.aerials.map(r=>'<p><b>'+esc(r.id+' · '+r.date+' · '+r.area)+'</b><br>'+esc(r.note)+'</p>').join('')+
    Object.entries(structureStudy.registration).map(([k,r])=>'<p>'+esc(k)+' · '+r.controls.length+' controls · '+r.checks.length+' separate checks · '+r.checkRmsFt+' ft check RMS</p>').join(''))+
   section('Held alignments & roofs',Object.entries({...coverage.holds,...structureStudy.aerialHolds}).map(([k,v])=>'<p><b>'+esc(k)+'</b> · '+esc(v)+'</p>').join(''))+
   section('District locators',districts.map(([name,id,inside])=>inside?btn(id,name,id):button('data-locator="'+id+'"',esc(name)+'<small>Locator outside the study mask</small>')).join(''))+
   section('Open a research cell',Object.keys(titles).map(k=>section(titles[k],cells.filter(c=>c.status===k).map(c=>btn(c.id,c.id)).join(''))).join(''))+
   button('data-gm="finishCoverage"','Hide coverage'),reference)
 }
 function open(id){
  const c=parts.get(id)
  if(!c)return
  const entries=ids=>ids.map(k=>index.get(k)).filter(Boolean)
  const streets=entries(c.streets),geo=entries(c.geo)
  const list=items=>items.map(link).join('')
  const sources=c.plates.map(i=>snapshot.plates.find(p=>p.id===i))
  const calibration=streets.some(f=>f.pilot&&f.id.startsWith('east-'))?'<p>Junius area · D290 sheet 8 and D301 sheet 4. Three control crossings and three independent checks. A local translation reduced the check error from '+controls.beforeFt+' to '+controls.afterFt+' ft RMS. This test does not move the atlas.</p>':''
  const decisions=(c.roadRows||[]).map(j=>modern[j]).sort((a,b)=>Number(cluster.has(b[0]))-Number(cluster.has(a[0]))||a[2].localeCompare(b[2])||a[0]-b[0])
  const decisionButtons=decisions.map(([i,segment,street])=>{
   const status=roadReview.removed[i]||surface.later[i]?'Set aside':cluster.has(i)?'Connector group '+cluster.get(i):coverage.links[i]?'Represented':'Open'
   return button('data-modern="'+i+'"',esc(street)+'<small>GIS '+i+' · '+status+'</small>')
  }).join('')
  const review=['sources','streets','passages','freeways','rail','nature','validation']
  const next=c.warnings.length?'Review street clearance against Sanborn footprints.':c.connectors?'Check connector grades and earlier approaches.':c.print<85?'Locate additional map or aerial coverage.':c.held?'Check surviving streets against dated evidence.':'Compare all historical frontages and missing passages.'
  show(tag('Research cell')+'<h2>'+id+'</h2><p class="phaseSummary"><i style="background:'+colors[c.status]+'"></i>'+titles[c.status]+' · '+(c.area/43560).toFixed(1)+' acres</p>'+
   (c.observation?'<p><b>Print review · D300'+(c.plates.length?' and D301':'')+'</b><br>'+esc(c.observation)+'</p>':'')+
   '<p class="gmAuditNote">'+next+'</p>'+
   rows(stat('1950 city print available','~'+c.print+'%')+stat('Street traces & estimates',streets.length)+stat('Water, rail & places',geo.length)+stat('Sanborn primary',c.sections||'None shown')+stat('Secondary outlines',c.parts)+stat('Plan estimates',c.plans.length)+stat('Aerial estimates',c.air)+stat('Ends to check',c.ends)+stat('Print gaps to inspect',c.windows)+stat('Width checks',c.warnings.length))+
   button('data-gm="coverage"','← All Dallas cells')+
   (c.plates.length?button('data-gm="cellPrint"','Compare the 1950 sheet →'):'')+
   section('Review checklist · '+review.filter(k=>c.reviewed.includes(k)).length+' / '+review.length,rows(review.map((k,i)=>stat(['Source coverage','Street alignments','Alleys & passages','Freeway displacement','Track & grade','Water crossings','Route validation'][i],c.reviewed.includes(k)?'Reviewed':'Open')).join('')))+
   section('Sources & alignment',sources.map(p=>'<p>D301 · sheet '+p.sheet+' · '+p.rms+' ft registration RMS across the plate.</p>').join('')+
    (c.sheets.length?'<p>D08 · Sanborn sheets '+esc(c.sheets.join(', '))+'. Corrections through May 1950.</p>':'<p>No primary block survey here.</p>')+
    (c.windows?'<p>'+c.windows+' printed gaps lack nearby modern surface streets. '+c.freewayWindows+' fall in freeway study areas. Folds, railways and map offsets can also trigger these checks.</p>':'')+
    (c.air?'<p>Estimated roof outlines from period aerial imagery. See individual source notes.</p>':'')+calibration+'<p>D291 · date-filtered municipal area. A cell can cross a district or share a feature with its neighbor.</p>')+
   section('Original GIS comparison · '+c.ids,rows(stat('Modern IDs held',c.held)+stat('Set aside',c.removed)+stat('Represented',c.matched)+stat('Check connectors',c.connectors))+
    '<p>D444, D456 and D457. Select an ID to compare its modern geometry.</p>'+decisionButtons)+
   (c.printChecks?section('Print gaps · '+c.windows,c.printChecks.map(([plate,x,y,len,freeway],i)=>button('data-window="'+id+'/'+i+'"','Sheet '+snapshot.plates.find(p=>p.id===plate).sheet+' · '+len+' ft'+(freeway?' · freeway study':'')+'<small>Inspect map evidence '+(i+1)+'</small>')).join('')):'')+
   (c.warnings.length?section('Check street widths',list(entries(c.warnings))):'')+
   (streets.length?section('Street traces & estimates',list(streets)): '')+
   (geo.length?section('Rail, water & places',list(geo)):'')+
   (c.plans.length?section('Sanborn estimates · plans corrected through May 1950',list(entries(c.plans))):'')+
   (c.roofs?.length?section('Aerial footprints',list(entries(c.roofs))):'')+
   (c.blocks.length?section('Survey blocks',c.blocks.map(b=>button('data-record="'+indexForBlock(b)+'"','Block '+esc(b))).join('')):'')+
   button('data-gm="finishCoverage"','Hide coverage'),focus(c))
 }
 function indexForBlock(id){return [...index.values()].find(f=>f.type==='building'&&f.block===id)?.id||''}
 function at(x,y){
  if(!enabled())return
  const c=cells.find(c=>c.x===Math.floor(x/size)&&c.y===Math.floor(y/size))
  if(!c)return
  let inside=false
  for(const r of phaseZero.outline)for(let i=2;i<r.length;i+=2){
   const [a,b,u,v]=[r[i-2],r[i-1],r[i],r[i+1]]
   if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside
  }
  if(inside)return {name:c.id+' · '+titles[c.status],cell:c.id}
 }
 function links(f){
  const ids=coverage.links[f.id.slice(4)]
  const group=cluster.get(f.oid)
  return (ids?'<strong>Represented by</strong>'+ids.map(k=>link(index.get(k))).join(''):'')+
   (group?'<p>Connector group '+group+' · '+clusters[group].length+' records. Proximity does not establish a junction.</p>'+clusters[group].filter(i=>i!==f.oid).map(i=>button('data-modern="'+i+'"','Compare GIS '+i)).join(''):'')
 }
 function locate(id){
  const d=districts.find(r=>r[1]===id)
  if(d)show(tag('District reference')+'<h2>'+esc(d[0])+'</h2><p>This locator falls outside the working March 2 mask. It supplies no municipal or neighborhood boundary.</p>'+button('data-gm="coverage"','← All Dallas cells'),{box:[d[3]-3000,d[4]-3000,d[3]+3000,d[4]+3000]})
 }
 function printWindow(id){
  const [key,i]=id.split('/')
  const [plate,x,y,len]=parts.get(key).printChecks[i]
  show(tag('Print review')+'<h2>Sheet '+snapshot.plates.find(p=>p.id===plate).sheet+'</h2><p>Study the center of the view. A '+len+' ft run of print has no close match on the surviving surface network. Folds, levees and rails also produce this pattern.</p>'+btn(key,'← '+key),{box:[x-850,y-850,x+850,y+850]})
  visible.coverage=false
 }
 return {draw,at,open,overview,links,locate,printWindow,reset(){chosen=null},find(q){return cells.filter(c=>searchText(c.id).startsWith(q)).slice(0,8).map(c=>btn(c.id,c.id,titles[c.status])).join('')}}
}
