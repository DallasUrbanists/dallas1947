const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const arrow='<span aria-hidden="true">→</span>'
const embedded=window.parent!==window
const layers={history:true,research:true,build:true}
let district=0,blockScope=null,phase=0,selectedTab='neighborhoods',pageNo=0,flat=false,scopeNode=null
const openGroups=new Set(trees.flatMap(t=>t.children.map(n=>n.id)))
const search=$('#search'),filter=$('#filter'),milestone=$('#milestoneSelect'),modal=$('#modal')
const districtPicker=$('#districtSelect'),timelineDistrict=$('#timelineDistrict')
const meters=(values,large=false)=>values.map((v,i)=>
 '<div class="meter m'+i+'">'+(large?'<span>'+metrics[i]+'</span>':'')+
 '<b aria-label="'+metrics[i]+' '+esc(pct(v))+'">'+esc(pct(v))+'</b><div class="track"><i style="width:'+v*100+'%"></i></div></div>').join('')
const header=label=>'<div class="row caps legend"><span>'+label+'</span>'+metrics.map((s,i)=>'<span class="m'+i+'">'+s+'</span>').join('')+'</div>'
const tally=n=>format(n)+' '+(n===1?'check':'checks')
const matches={
 all:()=>true,research:n=>!n.score[0],ready:n=>n.score[0]&&!n.score[1],unbuilt:n=>!n.score[1],
 assumed:n=>!n.score[0]&&n.score[1],complete:n=>n.score[2],revise:n=>n.review==='mismatch',
 review:n=>n.score[0]&&n.score[1]&&n.review==='pending',disputed:n=>n.evidence==='Disputed'
}
const hasFilter=()=>!!(search.value.trim()||filter.value!=='all'||milestone.value||scopeNode)
function resetFilters(){
 search.value='';filter.value='all';milestone.value='';pageNo=0;scopeNode=null;flat=false
}
function geoPath(){
 const all=selectedTab==='timeline'&&timelineDistrict.value===''
 const area=areas[district]
 $('#geoPath').innerHTML=all?'<button data-action="places">All districts · 16 '+arrow+'</button>':
  !area?'<button data-action="places">Beyond Downtown · 1934 '+arrow+'</button>':
  '<button data-geo="'+district+'">'+esc(area.name)+' · Places &amp; sources '+arrow+'</button>'+
  (blockScope?'<button class="scopeChip" data-action="unblock">'+blockScope.name+' ×</button>':'')
}
const confidenceLine=d=>'<span class="confPair"><span>Name <b>'+d.nameConfidence+'</b></span><span>Boundary <b>'+d.boundaryConfidence+'</b></span></span>'
function places(){
 display('<div class="caps">Dallas · 16 districts</div><h2 id="modalTitle">Find a place</h2>'+
  '<input type="search" id="placeQuery" aria-label="Place or block" placeholder="Try Uptown, Old East Dallas or C9">'+
  '<p class="fine" id="placeCount" role="status"></p><div id="placeHits"></div>')
 const q=$('#placeQuery')
 function refresh(){
  const terms=searchText(q.value).split(' ').filter(Boolean)
  const rows=[]
  for(const [i,d] of areas.entries()){
   const blocks=i?[]:blockIndex.filter(n=>terms.length&&terms.every(t=>searchText('Downtown '+n.name).includes(t)))
   if(!i&&terms.includes('d6e'))rows.push('<button data-geo="0"><b>Downtown / Block D6E '+arrow+'</b><small>Excluded section · No score</small></button>')
   if(terms.every(t=>areaTerms[i].includes(t))){
    const aliases=[...new Set([...d.aliases,...d.neighborhoods.map(n=>n.name)])]
    rows.push('<button data-geo="'+i+'"><b>'+String(i+1).padStart(2,'0')+' · '+esc(d.name)+' '+arrow+'</b><small>'+esc(aliases.join(' · '))+'</small></button>')
   }
   if(terms.some(t=>t==='block'||/\d/.test(t)))for(const n of blocks)
    rows.push('<button data-block="'+n.id+'"><b>Downtown / '+n.name+' '+arrow+'</b><small>Neighborhood unassigned · '+tally(n.leaves.length)+'</small></button>')
  }
  $('#placeCount').textContent=rows.length?rows.length+' results · Search includes modern and related place names.':'No matches. Try a district or a survey block ID.'
  $('#placeHits').innerHTML=rows.join('')
  $('#placeHits').scrollTop=0
 }
 q.oninput=refresh;q.onkeydown=e=>{if(e.key==='Enter')$('#placeHits button')?.click()}
 refresh();q.focus()
}
function geography(i){
 const d=areas[i]
 const neighborhoods=d.neighborhoods.map(n=>'<div class="locality"><b>'+esc(n.name)+'</b>'+confidenceLine(n)+
  '<small>'+esc(n.aliases.join(' · '))+'</small><small>No blocks assigned.</small></div>').join('')
 const blocks=i===0?'<details class="blockList"><summary>Neighborhood unassigned · '+blockIndex.length+' scored blocks</summary>'+
  '<p class="fine">Select a block to follow the same building checks across all three views. D6E is the 82nd survey block. Its only section is excluded, so it has no score.</p>'+
  '<div>'+blockIndex.map(n=>'<button data-block="'+n.id+'">'+n.name.slice(6)+'</button>').join('')+'</div></details>':''
 const links=d.sources.map(url=>'<a class="sourceLink" target="_blank" rel="noreferrer" href="'+esc(url)+'">'+
  esc(new URL(url).hostname.replace(/^www\./,''))+' ↗</a>').join('')
 display('<div class="caps">District '+String(i+1).padStart(2,'0')+' / 16 · '+(i?'Planned':'Active priority')+'</div>'+
  '<h2 id="modalTitle">'+esc(d.name)+'</h2><p>'+esc(d.description)+'</p>'+
  '<h3>Historical name · '+esc(d.historicalName)+'</h3>'+confidenceLine(d)+
  '<p class="fine">Also indexed under '+esc(d.aliases.join(' · '))+'. These search terms can refer to nearby or overlapping places. Locators give approximate positions. Boundaries remain undrawn.</p>'+
  '<button class="go" data-area="'+i+'">Show district '+({neighborhoods:'on map',progress:'in Progress',timeline:'on timeline'})[selectedTab]+' '+arrow+'</button>'+
  '<h3>Neighborhoods and blocks</h3>'+(neighborhoods||'<p class="fine">Neighborhood inventory pending. No blocks assigned.</p>')+blocks+
  '<details class="citations"><summary>Place sources · '+d.sources.length+'</summary>'+links+'</details>'+
  '<button class="plain" data-action="places">← Find another place</button>')
}
function choosePlace(i,block=null){
 modal.close()
 setDistrict(i)
 blockScope=block
 if(block)chart.block(block)
 page(selectedTab)
}
const chart=makeAtlas()
function paintMap(){
 chart.render()
 $$('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',layers[b.dataset.layer]))
 geoPath()
}
function showNeighborhood(){
 paintMap()
 districtPicker.value=String(district)
 $('#districtRows').innerHTML=header('District')+districts.map((d,i)=>'<button class="row district" data-jump="'+i+'"><span><em>'+String(i+1).padStart(2,'0')+'</em>'+esc(d[1])+' '+arrow+'</span>'+meters(scores(d))+'</button>').join('')+
  '<button class="row total" data-action="help"><strong>16-district average</strong>'+meters(citywide)+'</button>'+
  '<p class="fine footnote">Each district counts equally. Earlier observations remain separate until boundaries are verified. <button class="plain" data-jump="'+regionalIndex+'">Beyond Downtown →</button></p>'
 if(chart.detail())return
 if(district===regionalIndex){
  $('#active').innerHTML='Street inventory · D290'
  $('#overview').innerHTML='<h2>Beyond Downtown</h2><p>'+format(atlas.regional.length)+' street sections are mapped from the 1934 city plan. Confirming their status in March 1947 is still open.</p><div class="bars">'+meters(beyond.score,true)+'</div><p class="note">These sections are grouped by source. They stay outside the 16 district scores until their boundaries are documented.</p>'
  $('#details').innerHTML='Explore street checks '+arrow
  return
 }
 const d=districts[district],live=district===0
 $('#active').innerHTML='<i class="dot'+(live?' live':'')+'"></i>'+(live?'Active reconstruction':'Planned area')
 $('#overview').innerHTML='<h2>'+esc(d[1])+'</h2><p>'+esc(d[4])+'</p><button class="placeDetail" data-geo="'+district+'">'+confidenceLine(areas[district])+' '+arrow+'</button><div class="bars">'+meters(scores(d),true)+'</div>'+
  (live?'<p class="note"><b>'+tally(city.leaves.length)+' in scope.</b> The game shows '+snapshot.shown+' of '+snapshot.eligible+' eligible sections. Of '+snapshot.blocks+' surveyed blocks, '+blockIndex.length+' have scored work. Scores also include streets, transit and daily life.</p>':
  '<p class="note"><b>Inventory pending.</b> Earlier street observations appear in Beyond Downtown. Boundaries and the full neighborhood inventory remain open.</p>')
 $('#details').innerHTML=(live?'Explore Downtown progress':'View planned work')+arrow
}
function setDistrict(i){
 district=Number(i)===regionalIndex?regionalIndex:(Number(i)+districts.length)%districts.length
 blockScope=null;phase=0;timelineDistrict.value=String(district)
 chart.reset();resetFilters();showNeighborhood()
}
function page(name){
 selectedTab=name
 geoPath()
 $$('[data-tab]').forEach(b=>{
  const active=b.dataset.tab===name
  b.setAttribute('aria-pressed',active)
  $('#'+b.dataset.tab).hidden=!active
 })
 if(name==='neighborhoods')paintMap()
 if(name==='progress')renderGrid()
 if(name==='timeline')renderTimeline()
 if(window.scrollY>$('.hero').offsetHeight)$('nav').scrollIntoView({block:'start'})
}
// Alternative summaries slice the same checks without adding weight to a parent.
const slices=new Map()
function attributes(n){
 if(!n.pool||n.path.length!==3)return ''
 const building=n===city.children[0].children[0]
 const keys=building?['presence','plan','height']:streetFields.map(f=>f[0])
 const labels=building?['Presence in March 1947','Footprint alignment','Maximum height']:streetFields.map(f=>f[1])
 const rows=keys.map((key,i)=>{
  const leaves=n.leaves.filter(t=>building?t.key.endsWith('/'+key):t.key.startsWith('street/'+key+'/'))
  const name=labels[i]
  slices.set(key,{name,leaves,children:[]})
  return '<button class="row tree slice" data-slice="'+key+'"><span class="name"><span>'+name+' '+arrow+'<small>'+tally(leaves.length)+'</small></span></span>'+meters(mean(leaves))+'</button>'
 })
 return '<div class="sliceTitle caps">By attribute</div>'+rows.join('')+'<div class="sliceTitle caps">'+(building?'By neighborhood and block':'By street')+'</div>'
}
function branch(n){
 const open=openGroups.has(n.id)
 const shown=n.caption?esc(n.caption)+' · ':''
 const summary=shown+tally(n.leaves.length)
 return '<button class="row tree branch'+(n.path.length===2?' category':'')+'" data-toggle="'+n.id+'" aria-expanded="'+open+'" style="--depth:'+(n.path.length-2)+'">'+
  '<span class="name"><span class="chev">'+(open?'−':'+')+'</span><span>'+esc(n.name)+'<small>'+summary+'</small></span></span>'+meters(n.score)+'</button>'+
  (open?attributes(n)+n.children.map(c=>c.children?branch(c):leaf(c,false)).join(''):'')
}
const pathFor=n=>n.path.slice(1,-1).filter((s,i,a)=>!a[i+1]?.startsWith(s+' · ')).join(' / ')
function leaf(n,showPath){
 const state=n.evidence+' · '+n.build+(n.review==='match'?' · Reviewed':n.review==='mismatch'?' · Difference found':'')
 return '<button class="row tree leaf" data-item="'+n.id+'" style="--depth:'+(showPath?0:n.path.length-2)+'"><span class="name"><span class="chev">›</span><span>'+
  (showPath?'<small class="crumb">'+esc(pathFor(n))+'</small>':'')+esc(n.name)+'<small>'+esc(state)+'</small></span></span>'+meters(n.score)+'</button>'
}
const pageSize=30
function renderGrid(){
 const root=blockScope||trees[district],filtered=hasFilter(),list=filtered||flat
 const words=searchText(search.value).split(' ').filter(Boolean)
 const target=scopeNode||root
 const hits=target.leaves.filter(n=>matches[filter.value](n)&&(!milestone.value||n.phase===+milestone.value)&&words.every(t=>n.search.includes(t)))
 const pages=Math.max(1,Math.ceil(hits.length/pageSize))
 pageNo=Math.min(pageNo,pages-1)
 const from=pageNo*pageSize
 $('#expand').textContent=filtered?'Clear filters':flat?'Show groups':'All checks'
 $('#scope').innerHTML=(scopeNode?'<button class="scopeChip" data-action="scopeOff">'+esc(scopeNode.name)+' ×</button>':'')+
  '<span class="fine" role="status">'+(list?(hits.length?format(from+1)+'–'+format(Math.min(from+pageSize,hits.length))+' of ':'')+tally(hits.length)+' · Overall scores stay fixed.':district&&district!==regionalIndex?'Initial scope · Inventory pending':tally(root.leaves.length)+' · Select a group to explore its evidence.')+'</span>'+
  (pages>1&&list?'<div class="paging"><button data-page="-1" aria-label="Previous results" '+(pageNo?'':'disabled')+'>‹</button><span>'+(pageNo+1)+' / '+pages+'</span><button data-page="1" aria-label="Next results" '+(pageNo<pages-1?'':'disabled')+'>›</button></div>':'')
 $('#grid').innerHTML=header(list?'Deliverable':'Work in scope')+
  '<button data-action="help" class="row total"><strong>'+root.name+'</strong>'+meters(root.score)+'</button>'+
  (list?hits.length?hits.slice(from,from+pageSize).map(n=>leaf(n,true)).join('')+
   (pages>1?'<div class="pageNav"><button class="plain" data-page="-1" '+(pageNo?'':'disabled')+'>← Previous</button><span>Page '+(pageNo+1)+' of '+pages+'</span><button class="plain" data-page="1" '+(pageNo<pages-1?'':'disabled')+'>Next →</button></div>':''):
  '<div class="blank">No checks match these filters. <button class="plain" data-action="reset">Clear filters</button></div>':
  root.children.map(c=>c.children?branch(c):leaf(c,false)).join(''))
}
function gridFocus(n){
 const root=trees.find(t=>t.leaves.includes(n.leaves[0]))
 if(root!==trees[district]||(blockScope&&!n.leaves.every(t=>blockScope.leaves.includes(t))))setDistrict(trees.indexOf(root))
 resetFilters()
 if(n.children)scopeNode=n
 else for(let p=n.parent;p;p=p.parent)openGroups.add(p.id)
 page('progress')
 const node=n.children?$('#scope button'):$('[data-item="'+n.id+'"]')
 node?.focus({preventScroll:true});node?.scrollIntoView({block:n.children?'nearest':'center'})
}
function showMilestone(i){
 timelineDistrict.value=String(district)
 phase=0;page('timeline')
 const article=$('#mile-'+i)
 article.querySelector('details').open=true
 article.querySelector('summary').focus({preventScroll:true})
 article.scrollIntoView({block:'center'})
}
function renderTimeline(){
 const pick=timelineDistrict.value,area=pick===''?null:trees[+pick]
 const rows=blockScope?blockScope.leaves:area?area.leaves:tasks
 const lists=milestones.map((_,i)=>rows.filter(n=>n.phase===i))
 const phasesHere=milestones.map((m,i)=>lists[i].length?m[1]:-1)
 $('#phaseFilter').innerHTML=['All milestones',...phases].map((name,i)=>{
  const num=phasesHere.filter(p=>p!==-1&&(!i||p===i-1)).length
  return '<button data-phase="'+i+'" aria-pressed="'+(phase===i)+'">'+name+' <small>'+num+'</small></button>'
 }).join('')
 $('#timelineGuide').textContent='Each milestone shows the share of its checks. Released work can still need research. Future dates are open.'
 $('#milestones').innerHTML=milestones.map(([name,p,research,build,release],i)=>{
  const items=lists[i]
  if(!items.length||phase&&p!==phase-1)return ''
  const groups=trees.map((t,j)=>({t,j,checks:items.filter(x=>x.path[0]===t.name)})).filter(r=>r.checks.length)
  const values=mean(items)
  return '<article id="mile-'+i+'" class="milestone p'+p+'"><span class="number">'+String(i+1).padStart(2,'0')+'</span><div>'+
   '<div class="caps">'+phases[p]+(release?' · '+release:'')+'</div><h3>'+name+'</h3>'+
   '<div class="lanes"><p><b>Research</b>'+research+'</p><p><b>Build</b>'+build+'</p></div>'+
   '<div class="timelineMeters">'+meters(values,true)+'</div>'+
   '<details><summary>'+tally(items.length)+' · See work by district</summary>'+
    groups.map(({t,j,checks})=>'<button class="timelineArea" data-work="'+i+'" data-neighborhood="'+j+'"><strong>'+esc(blockScope?.name||t.name)+'</strong><span>'+tally(checks.length)+' · '+format(counts(checks)[2])+' complete '+arrow+'</span></button>').join('')+
    '<div class="previewChecks">'+[...new Set(items.map(n=>n.parent))].slice(0,3).map(parent=>{
     const n=items.find(c=>c.parent===parent&&!c.score[2])||items.find(c=>c.parent===parent)
     return '<button data-item="'+n.id+'">'+esc(n.path[0]+' · '+parent.name+' / '+n.name)+' '+arrow+'</button>'
    }).join('')+'</div></details></div></article>'
 }).join('')||'<div class="blank">No milestones in this selection. <button class="plain" data-phase="0">All milestones</button></div>'
}
function display(content){
 $('#article').innerHTML=content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('.close').focus()
}
function inspect(id){
 const n=records.get(id)
 const links=cite(n).map(k=>{
  const [title,period,url]=snapshot.references[k]
  return '<a class="sourceLink" target="_blank" rel="noreferrer" href="'+esc(url)+'"><b>'+k+' ↗</b><span>'+esc(title)+'<small>'+esc(period)+'</small></span></a>'
 }).join('')
 const match=n.review==='match'?'Reviewed match':n.review==='mismatch'?'Difference found':n.score[1]?'Historical comparison open':'Implementation open'
 display('<div class="caps">'+esc(n.path[0])+' · '+match+'</div><h2 id="modalTitle">'+esc(n.name)+'</h2>'+
  '<p class="fine">'+esc(pathFor(n))+'</p>'+
  '<div class="status"><div><small>Research</small>'+esc(n.evidence)+'</div><div><small>Build</small>'+esc(n.build)+'</div><div><small>Complete</small>'+pct(n.score[2])+'</div></div>'+
  '<h3>Evidence and implementation</h3><p>'+esc(n.record[1])+'</p><p class="fine">'+esc(n.record[0])+'</p>'+
  (links?'<details class="citations"><summary>View '+cite(n).length+' source'+(cite(n).length>1?'s':'')+'</summary>'+links+'</details>':'')+
  '<h3>Next check</h3><p>'+esc(n.goal)+'</p><div class="recordLinks">'+
  (n.links?.length?n.links.map(link=>'<button class="go" data-road="'+link+'">Show street on map '+arrow+'</button>').join(''):'')+
  (n.site?'<button class="go" data-map="'+n.site+'">Show on map '+arrow+'</button>':'')+
  '<button class="plain" data-moment="'+n.id+'">Timeline · '+milestones[n.phase][0]+' '+arrow+'</button>'+
  (selectedTab==='timeline'||hasFilter()||flat?'<button class="plain" data-locate="'+n.id+'">Locate in Progress '+arrow+'</button>':'')+'</div>')
}
function help(){
 display('<div class="caps">Reading the roadmap</div><h2 id="modalTitle">How progress is measured</h2>'+
 '<p>Percentages describe tracked work. Downtown currently has '+tally(city.leaves.length)+'. Uncatalogued parts of Dallas are outside that inventory.</p>'+
 '<h3>Research</h3><p>Confirmed or probable evidence earns credit for one specific claim. Inferred, disputed, unknown and unfinished research stays open.</p>'+
 '<h3>Built</h3><p>A working model or system earns credit even when based on an assumption. A built feature needing revision still counts as implemented. Placeholders and partial builds stay open.</p>'+
 '<h3>Complete</h3><p>A check needs accepted evidence, a finished build and a reviewed match. For example, a verified streetcar turn earns credit for the turn alone. Its Sunday schedule is a separate check.</p>'+
 '<h3>How groups add up</h3><p>Physical Structures and Systems each carry half of a district’s score. Groups average their direct children. Comparable building and street checks count equally within their inventories. Timeline percentages count checks within each milestone. Filters leave district scores unchanged.</p>'+
 '<p>Each eligible building section has three checks for presence, plan and height. In the research layer, a filled footprint indicates probable or confirmed presence. Hollow outlines flag uncertainty. The '+snapshot.held+' held sections remain in scope. Later structures are excluded.</p>'+
 '<p>The five street checks cover existence, alignment, right of way, pavement and sidewalks. An earlier plan documents a street for its own date. Beyond Downtown tracks those observations separately from district scores. Future areas begin with six planning checks each. The 16-district average gives every district equal weight. New inventory can change the denominator.</p>'+
 '<button class="plain" data-action="sync">About this build '+arrow+'</button>')
}
function sync(){
 const heights=atlas.buildings.filter(b=>b.pieces&&b.heightFt!=null)
 const agree=heights.filter(b=>Math.abs(b.heightFt*.3048-b.heightM)<=.001).length
 const total=counts(city.leaves)
 display('<div class="caps">Build record · '+snapshot.revision+'</div><h2 id="modalTitle">What feeds the roadmap</h2>'+
  '<p>This edition uses Building Sync 005, Transportation 01 and survey 26. Every game build joins the registered survey to the game model and compares the current streets, routes, timetable listings and calendar entries with their evidence.</p>'+
  '<h3>Downtown inventory</h3><p>'+format(snapshot.shown)+' sections shown · '+snapshot.held+' on hold · '+snapshot.excluded+' excluded. '+format(agree)+' of '+format(heights.length)+' comparable heights match the revised Sanborn readings within 0.004 ft. The sheets include changes through May 1950.</p>'+
  '<p>'+format(atlas.downtown.length)+' mapped street sections cover Downtown. The progress grid tracks '+format(snapshot.streets.leaves.length/5)+' game and survey sections across five street checks. Beyond Downtown includes '+format(atlas.regional.length)+' earlier observations. The weekend covers Friday, February 28 through Sunday, March 2, 1947, Dallas time. Typical Dallas is illustrative.</p>'+
  '<h3>'+tally(city.leaves.length)+'</h3><p>'+format(total[0])+' have accepted research, '+format(total[1])+' are built and '+format(total[2])+' pass both with a reviewed match. These are raw counts. Progress percentages balance the categories.</p>'+
  '<p class="fine">Source links are available inside individual checks. Historical judgments change when reviewed evidence is added to a build. The map and check inventory work offline. Only external source links require a connection.</p>'+
  '<button class="plain" data-action="help">How progress is measured '+arrow+'</button>')
}
function leave(){
 if(embedded)window.parent.postMessage('dallas1947:close-roadmap','*')
}
if(embedded)$('#back').onclick=e=>{e.preventDefault();leave()}
else if(location.protocol==='file:'&&!location.pathname.endsWith('/roadmap/index.html'))$('#back').href='https://dallas1947.com/'
const actions={
 places,help,sync,unblock:()=>choosePlace(0),sheets:()=>chart.sheets(),dismiss:()=>modal.close(),details:()=>chart.street()?chart.roadFocus():chart.isStudy()?setDistrict(0):page('progress'),prev:()=>chart.step(-1),next:()=>chart.step(1),
 in:()=>chart.zoom(1.7),out:()=>chart.zoom(1/1.7),home:()=>setDistrict(district===regionalIndex?0:district),
 buildings:()=>chart.explore(),find:()=>chart.find(),roadIndex:()=>chart.findRoad(),sources:()=>chart.sources(),gaps:()=>chart.gaps(),
 expand:()=>{if(hasFilter())resetFilters();else flat=!flat;pageNo=0;renderGrid()},
 scopeOff:()=>{scopeNode=null;pageNo=0;renderGrid()},reset:()=>{resetFilters();renderGrid()}
}
document.addEventListener('click',e=>{
 if(e.target===modal){modal.close();return}
 const b=e.target.closest('button')
 if(!b)return
 const a=b.dataset
 if(a.tab)page(a.tab)
 if(a.action)actions[a.action]()
 if(a.layer!=null){layers[a.layer]=!layers[a.layer];chart.layersChanged();paintMap()}
 if(a.geo!=null)geography(+a.geo)
 if(a.area!=null)choosePlace(+a.area)
 if(a.blockchecks)page('progress')
 if(a.block)choosePlace(0,records.get(a.block))
 if(a.road){
  modal.close();page('neighborhoods');chart.selectRoad(a.road)
  $('.plate').scrollIntoView({block:'nearest'})
 }
 if(a.attribute)chart.roadFocus(a.attribute)
 if(a.site!=null){modal.close();chart.focus(+a.site)}
 if(a.pick!=null){setDistrict(a.pick);if(e.detail===0)$('[data-pick="'+district+'"]')?.focus({preventScroll:true})}
 if(a.jump!=null){setDistrict(a.jump);page('progress')}
 if(a.toggle){
  if(openGroups.has(a.toggle))openGroups.delete(a.toggle);else openGroups.add(a.toggle)
  renderGrid();$('[data-toggle="'+a.toggle+'"]')?.focus({preventScroll:true})
 }
 if(a.item)inspect(a.item)
 if(a.page){
  pageNo= Math.max(0,pageNo+Number(a.page));renderGrid()
  $('#scope').scrollIntoView({block:'nearest'});$('#grid .leaf')?.focus({preventScroll:true})
 }
 if(a.inventory){
  modal.close()
  gridFocus(a.inventory==='streets'?snapshot.streets:city.children[1])
 }
 if(a.slice)gridFocus(slices.get(a.slice))
 if(a.section)gridFocus(bySection.get(a.section))
 if(a.map){
  modal.close();page('neighborhoods');chart.focus(siteIndex.get(a.map))
  $('.plate').scrollIntoView({block:'nearest'})
 }
 if(a.phase!=null){phase=+a.phase;renderTimeline();$('[data-phase="'+phase+'"]').focus({preventScroll:true})}
 if(a.work!=null){if(!blockScope)setDistrict(a.neighborhood);else resetFilters();milestone.value=a.work;page('progress')}
 if(a.moment){
  const n=records.get(a.moment)
  modal.close()
  const i=trees.findIndex(t=>t.leaves.includes(n))
  if(i!==district||blockScope&&!blockScope.leaves.includes(n))setDistrict(i)
  showMilestone(n.phase)
 }
 if(a.locate){modal.close();gridFocus(records.get(a.locate))}
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||modal.open)return
 if(selectedTab==='progress'&&(hasFilter()||flat)){e.preventDefault();actions.reset()}
 else if(embedded){e.preventDefault();leave()}
})
districtPicker.innerHTML=areas.map((d,i)=>'<option value="'+i+'">'+esc(d.name)+'</option>').join('')+
 '<optgroup label="Unassigned observations"><option value="'+regionalIndex+'">Beyond Downtown · 1934</option></optgroup>'
timelineDistrict.innerHTML='<option value="">All districts &amp; observations</option>'+districtPicker.innerHTML
timelineDistrict.value='0'
milestone.innerHTML='<option value="">All milestones</option>'+milestones.map((m,i)=>'<option value="'+i+'">'+m[0]+'</option>').join('')
districtPicker.onchange=e=>{setDistrict(e.target.value);renderGrid()}
timelineDistrict.onchange=()=>{
 if(timelineDistrict.value!=='')setDistrict(timelineDistrict.value)
 else{blockScope=null;chart.reset();resetFilters();showNeighborhood()}
 phase=0;geoPath();renderTimeline()
}
search.oninput=filter.onchange=milestone.onchange=()=>{pageNo=0;renderGrid()}
$('#revision').textContent='Build record · '+snapshot.revision
showNeighborhood()
