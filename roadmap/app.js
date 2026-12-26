const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const buttons=(list,attr,selected)=>list.map((s,i)=>'<button data-'+attr+'="'+i+'" aria-pressed="'+(i===selected)+'">'+s+'</button>').join('')
const arrow='<span aria-hidden="true">→</span>'
const embedded=window.parent!==window
let district=0, metric=2, scale=1, phase=0
const expanded=new Set(city.children.map(c=>c.id)), collapsedMatches=new Set()
let selectedTab='neighborhoods'
const search=$('#search'), filter=$('#filter'), modal=$('#modal')
const hasFilter=()=>filter.value!=='all'||search.value.trim()!==''
const matches={
 all:()=>true, research:n=>!n.score[0],ready:n=>n.score[0]&&!n.score[1],
 assumed:n=>!n.score[0]&&n.score[1],complete:n=>n.score[2],revise:n=>n.review==='mismatch'
}
const meters=(values,large=false)=>values.map((v,i)=>
 '<div class="meter m'+i+'">'+(large?'<span>'+metrics[i]+'</span>':'')+
 '<b aria-label="'+metrics[i]+' '+pct(v)+'">'+pct(v)+'</b><div class="track"><i style="width:'+v*100+'%"></i></div></div>').join('')
const header=label=>'<div class="row caps legend"><span>'+label+'</span>'+metrics.map((s,i)=>'<span class="m'+i+'">'+s+'</span>').join('')+'</div>'

function paintMap(){
 const areas=$$('[data-area]')
 $('#areaTint').innerHTML=areas.map(a=>{
  const d=districts.find(x=>x[0]===a.dataset.area)
  const selected=d===districts[district]
  const color=['#2e6a7c','#b36a22','#1b6450'][metric]
  return '<path d="'+a.getAttribute('d')+'" stroke="'+(selected?'#184e43':'#928873')+'" stroke-width="'+(selected?2.7:1.3)+'" stroke-dasharray="'+(selected?'none':'6 4')+'" fill="'+color+'" fill-opacity="'+((selected?.19:.015)+scores(d)[metric]*.55)+'"/>'
 }).join('')
 $('#mapLabels').innerHTML=districts.map((d,i)=>{
  const [,name,x,y]=d,selected=i===district, value=pct(scores(d)[metric])
  const w=name.length*9.6+37
  return '<g class="place '+(selected?'selected':'')+'" role="button" tabindex="0" aria-pressed="'+selected+'" aria-label="'+name+', '+metrics[metric]+' '+value+'" data-pick="'+i+'" transform="translate('+x+' '+y+')">'+
   '<rect class="plaque" x="'+(-w/2)+'" y="-14" width="'+w+'" height="29" rx="3"/>'+
   '<text y="6">'+name+'</text><rect class="rate" x="-21" y="14" width="42" height="20" rx="3"/><text class="percent" y="29">'+value+'</text></g>'
 }).join('')
 const [, ,x,y]=districts[district]
 const pan=(center,length)=>Math.max(length*(1-scale),Math.min(0,length/2-center*scale))
 $('#mapArt').setAttribute('transform','translate('+pan(x,800)+' '+pan(y,490)+') scale('+scale+')')
 $('[data-action="out"]').disabled=scale<=1
 $('[data-action="in"]').disabled=scale>=2
 $$('[data-layer]').forEach((b,i)=>b.setAttribute('aria-pressed',i===metric))
}
function showNeighborhood(){
 paintMap()
 const d=districts[district], live=!district
 $('#active').innerHTML='<i class="dot'+(live?' live':'')+'"></i>'+(live?'Active reconstruction':'Planned area')
 $('#overview').innerHTML='<h2>'+d[1]+'</h2><p>'+d[4]+'</p>'+
  '<div class="bars">'+meters(scores(d),true)+'</div>'+
  (live?'<p class="note"><b>Scores above are illustrative.</b> The current game shows '+snapshot.shown+' of '+snapshot.eligible+' eligible building sections across '+snapshot.blocks+' historic blocks.</p>':
  '<p class="note"><b>Scope pending.</b> Work starts at 0% until the first neighborhood inventory is defined.</p>')
 $('#details').innerHTML=(live?'Explore Downtown progress':'View planned work')+arrow
 $('#districtSelect').value=district
 $('#districtRows').innerHTML=header('Neighborhood')+districts.map((d,i)=>'<button class="row district" data-jump="'+i+'"><span>'+d[1]+' '+arrow+'</span>'+meters(scores(d))+'</button>').join('')
}
function setDistrict(i){
 district=(Number(i)+districts.length)%districts.length
 showNeighborhood()
 resetFilters()
}
function resetFilters(){search.value='';filter.value='all';collapsedMatches.clear()}
function page(name){
 selectedTab=name
 $$('[data-tab]').forEach(b=>{
  const active=b.dataset.tab===name
  b.setAttribute('aria-pressed',active)
  $('#'+b.dataset.tab).hidden=!active
 })
 if(name==='progress')renderGrid()
 if(name==='timeline')renderTimeline()
 if(window.scrollY>$('.hero').offsetHeight) $('nav').scrollIntoView({block:'start'})
}
function tree(node,hits,openForSearch){
 if(!node.leaves.some(l=>hits.has(l)))return ''
 const group=!!node.children, open=group&&(openForSearch?!collapsedMatches.has(node.id):expanded.has(node.id))
 const block=node.path.length===2
 const state=group?(node.leaves.length+' checks'):(node.record?'Source data':'Example')+' · '+node.evidence+' / '+node.build
 const cls='row tree '+(block?'category ':'')+(group?'branch':'leaf')
 const tag=group?'data-toggle="'+node.id+'" aria-expanded="'+open+'"':'data-item="'+node.id+'"'
 return '<button '+tag+' class="'+cls+'" style="--depth:'+(node.path.length-2)+'"><span class="name"><span class="chev">'+(group?(open?'−':'+'):'›')+'</span><span>'+node.name+'<small>'+state+'</small></span></span>'+meters(node.score)+'</button>'+
  (open?node.children.map(c=>tree(c,hits,openForSearch)).join(''):'')
}
function renderGrid(){
 const pending=district!==0
 const q=search.value.trim().toLowerCase()
 const hits=new Set(city.leaves.filter(n=>n.path.join(' ').toLowerCase().includes(q)&&matches[filter.value](n)))
 const allOpen=[...records.values()].every(n=>!n.children||expanded.has(n.id)||n===city)
 $('#expand').textContent=allOpen?'Collapse all':'Expand all'
 $('#expand').disabled=pending
 if(hasFilter())$('#expand').textContent='Clear filters'
 search.disabled=filter.disabled=pending
 const intro='<div class="fine">'+(pending?'Inventory pending':hasFilter()?hits.size+' matching checks · Scores reflect the full scope.':'Sample scores · Select a group to expand or a check to inspect its evidence.')+'</div>'
 $('#grid').innerHTML=intro+header('Deliverable')+
  '<div class="row total"><strong>'+districts[district][1]+'</strong>'+meters(scores(districts[district]))+'</div>'+
  (pending?city.children.map(c=>'<div class="row tree"><strong>'+c.name+'</strong>'+meters(empty)+'</div>').join('')+
    '<div class="blank"><h3>Planned for a later phase</h3><p>'+districts[district][4]+'</p><button class="plain" data-jump="0">See Downtown progress →</button></div>':
   hits.size?city.children.map(n=>tree(n,hits,hasFilter())).join(''):
   '<div class="blank">No matching checks. <button class="plain" data-action="reset">Clear filters</button></div>')
}
function renderTimeline(){
 $('#phaseFilter').innerHTML=buttons(['All milestones',...phases],'phase',phase)
 $('#milestones').innerHTML=milestones.map(([name,p,research,build,release],i)=>{
  if(phase && p!==phase-1)return ''
  const items=city.leaves.filter(n=>n.phase===i)
  const summary=items.length?'<div class="phaseScores">'+metrics.map((label,j)=>'<span class="m'+j+'">'+label+' <b>'+pct(items.reduce((sum,n)=>sum+n.score[j],0)/items.length)+'</b></span>').join('')+'</div>':''
  const details=items.length?'<details><summary>'+items.length+' sample checks in Downtown</summary>'+summary+
    items.map(n=>'<button data-item="'+n.id+'">'+n.path.slice(-2).join(' · ')+' '+arrow+'</button>').join('')+'</details>':
    '<button class="plain" data-action="atlas">Browse neighborhoods →</button>'
  return '<article class="milestone p'+p+'"><span class="number">0'+(i+1)+'</span><div><div class="caps">'+phases[p]+(release?' · '+release:'')+'</div><h3>'+name+'</h3><div class="lanes"><p><b>Research</b>'+research+'</p><p><b>Build</b>'+build+'</p></div>'+details+'</div></article>'
 }).join('')
}
function display(content){
 $('#article').innerHTML=content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('.close').focus()
}
function inspect(id){
 const n=records.get(id)
 display('<div class="caps">'+(n.record?'Source data · Sync 005':'Example check · Sample status')+'</div>'+
  '<h2 id="modalTitle">'+n.name+'</h2><p class="fine">'+n.path.slice(0,-1).join(' / ')+'</p>'+
  '<div class="status"><div><small>Research</small>'+n.evidence+'</div><div><small>Build</small>'+n.build+'</div><div><small>Complete</small>'+pct(n.score[2])+'</div></div>'+
  '<h3>'+(n.record?'What the evidence supports':'About this example')+'</h3><p>'+(n.record?n.record[1]:'This example demonstrates the review process. Its scores are illustrative and await a historical audit.')+'</p>'+
  (n.record?'<p class="fine">Source · '+n.record[0]+'</p>':'')+
  '<h3>Next check</h3><p>'+n.goal+'</p><p class="fine">Milestone 0'+(n.phase+1)+' · '+milestones[n.phase][0]+'</p>'+
  (selectedTab==='timeline'?'<button class="go" data-locate="'+id+'">Locate in Progress '+arrow+'</button>':''))
}
function help(){
 display('<div class="caps">Prototype 01 · Reading the roadmap</div><h2 id="modalTitle">How progress is measured</h2>'+
 '<p>These scores illustrate a small sample of Downtown work. They are not estimates of how much of Dallas is finished.</p>'+
 '<h3>Research</h3><p>A check earns credit when confirmed by direct evidence or judged probable from consistent evidence spanning the date. Unknown, disputed and inferred details stay open.</p>'+
 '<h3>Built</h3><p>A finished implementation counts even if it uses an estimate or needs revision. Partial work and placeholders remain visible without full credit.</p>'+
 '<h3>Complete</h3><p>Credit requires a finished build reviewed against accepted evidence, with a match. Each group averages its immediate children. Physical Structures and Systems each contribute half of a neighborhood’s score. Filters leave the totals unchanged.</p>'+
 '<h3>What comes from the game?</h3><p>The building inventory and Main Street widths come from Building Sync 005. Route 10 uses the Transportation 01 assumptions. Other check statuses are examples. Street and neighborhood shapes on this map are schematic.</p>'+
 '<p>The general reference date is March 2, 1947. Transit covers February 28 through March 2, with separate daily schedules. Typical Dallas is illustrative. Future areas start at zero until surveyed.</p>')
}
function leave(){
 if(embedded)window.parent.postMessage('dallas1947:close-roadmap','*')
}
if(embedded)$('#back').onclick=e=>{e.preventDefault();leave()}
else if(location.protocol==='file:' && !location.pathname.endsWith('/roadmap/index.html'))$('#back').href='https://dallas1947.com/'
const actions={
 help,dismiss:()=>modal.close(),details:()=>page('progress'),prev:()=>setDistrict(district-1),next:()=>setDistrict(district+1),
 in:()=>{scale=Math.min(2,scale+.5);paintMap()},out:()=>{scale=Math.max(1,scale-.5);paintMap()},home:()=>{scale=1;paintMap()},
 expand:()=>{if(hasFilter()){resetFilters();renderGrid();return}
   const open=$('#expand').textContent==='Expand all';expanded.clear();if(open)records.forEach(n=>{if(n.children)expanded.add(n.id)});renderGrid()},
 reset:()=>{resetFilters();renderGrid()},atlas:()=>page('neighborhoods')
}
document.addEventListener('click',e=>{
 if(e.target===modal){modal.close();return}
 const b=e.target.closest('button,[data-pick],[data-area]')
 if(!b)return
 const a=b.dataset
 if(a.tab)page(a.tab)
 if(a.action)actions[a.action]()
 if(a.layer!=null){metric=+a.layer;paintMap()}
 if(a.pick!=null||a.area){
  setDistrict(a.pick??districts.findIndex(d=>d[0]===a.area))
  if(e.detail===0)$('[data-pick="'+district+'"]').focus({preventScroll:true})
 }
 if(a.jump!=null){setDistrict(a.jump);page('progress')}
 if(a.toggle){
  const toggles=hasFilter()?collapsedMatches:expanded
  if(toggles.has(a.toggle))toggles.delete(a.toggle);else toggles.add(a.toggle)
  renderGrid();$('[data-toggle="'+a.toggle+'"]')?.focus({preventScroll:true})
 }
 if(a.item)inspect(a.item)
 if(a.phase!=null){phase=+a.phase;renderTimeline();$('[data-phase="'+a.phase+'"]').focus({preventScroll:true})}
 if(a.locate){
  modal.close();setDistrict(0)
  const n=records.get(a.locate)
  records.forEach(parent=>{if(parent.leaves.includes(n))expanded.add(parent.id)})
  page('progress')
  const row=$('#grid [data-item="'+n.id+'"]');row.focus();row.scrollIntoView({block:'center'})
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&embedded&&!modal.open){
  e.preventDefault()
  if(search.value){search.value='';renderGrid()}else leave()
 }
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-pick]')){
  e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
 }
})
$('#districtSelect').innerHTML=districts.map((d,i)=>'<option value="'+i+'">'+d[1]+'</option>').join('')
$('#districtSelect').onchange=e=>{setDistrict(e.target.value);renderGrid()}
search.oninput=filter.onchange=()=>{collapsedMatches.clear();renderGrid()}
showNeighborhood()
