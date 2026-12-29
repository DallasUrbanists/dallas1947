const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'â€™]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const tramMix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
const cityDisplay={outline:city.outline,unnamed:[]}
const groups={limits:'Dallas city limits',shade:'Shade outside Dallas',street:'Streets',building:'Buildings',
 water:'Waterways',park:'Parks & grounds',rail:'Rail infrastructure',labels:'Place names',route:'Transit routes',markers:'Transit markers',focus:'Transit-focus'}

function openMap(){
 const root=$('#game-map'),canvas=$('#gmCanvas'),key=$('#gmKey'),info=$('#gmInfo')
 const input=$('#gmSearch'),tip=$('#gmTip'),menu=$('#gmLayers')
 const visible=Object.fromEntries(Object.keys(groups).map(k=>[k,k!=='focus']))
 const items=[],index=new Map(),platforms=new Map()
 const {objects:features,routes:allRoutes,places,locators,tapers}=city
 function add(f){
  const pts=f.paths.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  f.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
  f.center=[(f.box[0]+f.box[2])/2,(f.box[1]+f.box[3])/2]
  f.n=items.length
  if(f.id!=null)index.set(f.id,f)
  f.terms=normalize([f.name,f.address,f.line?'Route '+f.line:'',f.from,f.to].join(' '))
  items.push(f)
 }
 features.forEach(add)
 for(const r of allRoutes){
  r.trip={from:[r.from],to:[r.to]}
  add(r)
  for(const [i,s] of r.calls.entries()){
   if(!platforms.has(s.group))platforms.set(s.group,{members:[],h:s.h,angle:s.angle})
   s.platform=platforms.get(s.group)
   s.platform.members.push(s)
   Object.assign(s,{parent:r,ordinal:i,type:'stop',paths:[[s.center]]})
   add(s)
  }
 }
 for(const f of [...places,...locators]){
  f.type='place'
  f.paths=[[f.center]]
  add(f)
 }
 const reference=mapTerritory()
 const phaseStreetPaths=f=>f.paths,references=()=>false,status=()=>'',routeDashed=()=>false,stopSuffix=()=>''
 const tipName=f=>f.name
 function initializeView(){[cx,cy,scale]=home()}
 function drawBase(){
  reference.territoryView(cx,cy,scale,W,H,'translate('+(W/2-cx*scale)+' '+(H/2-cy*scale)+') scale('+scale+')',visible.limits,visible.shade,false)
  return ''
 }
 function drawOverlays(){}
 function collectLabels(){}
 function drawTrip(){}
 function paintVehicles(){}
 function feature(e){return items[e.target.closest('[data-feature]')?.dataset.feature]}
 function tap({f}){if(f)pick(f,false);else clear()}
 /*:surface*/

 let day=2
 const days=['Fri Â· Feb 28','Sat Â· Mar 1','Sun Â· Mar 2']
 const kind=f=>f.mode||({street:'Street',building:'Building',water:'Waterway',park:'Park & grounds',rail:'Railway',stop:'Transit stop',place:'Place'})[f.type]
 const go=(f,title=f.name,detail='')=>button('data-go="'+f.n+'"',esc(title)+(detail?'<small>'+esc(detail)+'</small>':''))
 const time=t=>{const h=Math.floor(t/3600)%24
  return (h%12||12)+':'+String(Math.floor(t/60)%60).padStart(2,'0')+(h<12?' am':' pm')+(t>=86400?' +1 day':'')}
 function schedule(r,s){
  const board=r.days[day],offset=s?board.calls[s.ordinal]:0
  return '<details class="times"><summary>Departures Â· '+days[day]+'</summary><div class="gmDates">'+
    days.map((label,i)=>button('data-day="'+i+'" aria-pressed="'+(i===day)+'"',label)).join('')+'</div>'+
    '<div class="departures">'+board.starts.map(t=>'<span>'+time(t+offset)+'</span>').join('')+'</div></details>'
 }
 function describe(f){
  const head='<strong>'+esc(kind(f))+'</strong><h2>'+esc(f.name)+'</h2>'
  if(f.type==='route')return head+'<p>'+esc(f.from)+' â†’ '+esc(f.to)+'</p>'+
   '<p>'+(f.feet/5280).toFixed(2)+' mi Â· '+Math.round(f.days[day].duration/60)+' min</p>'+schedule(f)+
   '<strong>Stops</strong><p class="terminal">'+esc(f.from)+'</p>'+f.calls.map(s=>go(s)).join('')+
   '<p class="terminal">'+esc(f.to)+'</p>'
  if(f.type==='stop')return head+f.platform.members.map(s=>go(s.parent,'View route '+s.parent.name,'To '+s.parent.to)+schedule(s.parent,s)).join('')
  return head+(f.address?'<p>'+esc(f.address)+'</p>':'')
 }
 function closeMenu(){
  menu.hidden=true
  control('layers').setAttribute('aria-expanded',false)
 }
 function resetMapSearch(){
  mapQuery=''
  if(!root.hidden){
   input.value=''
   $('#atlasSearch span').textContent=''
  }
 }
 function clear(){
  if(selected)fade()
  closeMenu();info.hidden=tip.hidden=true;resetMapSearch();selected=null;queue()
 }
 function panel(html){
  closeMenu();info.innerHTML=close+html;info.hidden=false;info.scrollTop=0
 }
 function pick(f,fly=true){
  if(!f)return
  const layer=f.type==='place'?'labels':f.type==='stop'?'route':f.type
  if(!visible[layer]&&!(layer==='route'&&visible.markers&&f.type==='route')){visible[layer]=true;sync()}
  if(focus&&f.regional){visible.focus=false;sync()}
  fade();selected=f;resetMapSearch();tip.hidden=true
  panel(describe(f))
  if(f.type==='route')move(fit([f],true),530)
  else if(f.type==='stop')move(target(f.center,Math.max(1.35,scale),viewport(true)),490)
  else if(fly){
   const view=fit([f],true)
   move(target(f.center,Math.min(view[2],f.type==='place' ? .04:1.1),viewport(true)))
  }else queue()
 }
 function search(){
  mapQuery=input.value
  const q=normalize(mapQuery)
  if(!q)return clear()
  if(selected)fade()
  selected=null;queue()
  const seen=new Set(),results=[]
  for(const f of items){
   if(!f.terms.includes(q))continue
   if(f.platform&&seen.has(f.platform))continue
   if(f.platform)seen.add(f.platform)
   const score=String(f.line)===q||'route '+f.line===q?5:normalize(f.name)===q?4:normalize(f.name).startsWith(q)?3:1
   results.push({f,score})
  }
  results.sort((a,b)=>b.score-a.score)
  panel('<strong>'+results.length+' results</strong>'+results.slice(0,50).map(({f})=>go(f,f.name,f.platform?
   'Routes '+f.platform.members.map(s=>s.parent.line).join(', '):f.address||kind(f))).join('')+
   (results.length>50?'<p>Enter a longer name to narrow the results.</p>':results.length?'':'<p>Try Main, Adolphus or Route 13.</p>'))
 }
 function submit(){info.querySelector('[data-go]')?.click()}
 function sync(){
  visible.network=visible.recovered=visible.street
  visible.parts=visible.building
  focus=visible.focus
  key.hidden=!focus
  for(const el of $$('[data-show]'))el.checked=visible[el.dataset.show]
  queue()
 }
 $('#gmChoices').innerHTML=Object.entries(groups).map(([k,label])=>
  '<label><input type="checkbox" data-show="'+k+'">'+esc(label)+'</label>').join('')
 key.innerHTML=allRoutes.map(r=>button('data-go="'+r.n+'" style="background:'+r.color+'" aria-label="'+esc(r.name)+'" title="'+esc(r.name)+'"',r.line)).join('')
 menu.onchange=e=>{
  const k=e.target.dataset.show
  if(!Object.hasOwn(groups,k))return
  fade()
  visible[k]=e.target.checked
  if(k==='focus'&&visible.focus)visible.route=true
  if(k==='route'&&!visible.route)visible.focus=false
  sync()
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {go,gm,day:d}=b.dataset
  if(go!=null)return pick(items[go])
  if(d!=null){
   day=+d
   const schedules=[...info.querySelectorAll('.times')]
   const open=schedules.map(s=>s.open),top=info.scrollTop
   panel(describe(selected))
   info.querySelectorAll('.times').forEach((s,i)=>s.open=open[i])
   info.scrollTop=top
   return
  }
  if(gm==='layers'){
   const open=menu.hidden
   clear();menu.hidden=!open;control('layers').setAttribute('aria-expanded',open);return
  }
  if(gm==='close'){const layer=!menu.hidden;clear();(layer?control('layers'):canvas).focus()}
  if(gm==='in'||gm==='out')zoom(gm==='in'?1.5:1/1.5)
  if(gm==='home'||gm==='outlook'){clear();move(gm==='home'?home():fit(features),540)}
 })
 sync()
 new ResizeObserver(resize).observe(canvas)
 function journeyView(v){
  day=v.day
  if(!v.line)return pick(features.find(o=>o.name.startsWith(v.station)))
  const route=allRoutes.find(r=>r.line===v.line)
  pick(route)
  if(v.stop){
   const pt=route.paths[0][0]
   move(target(pt,1.45,viewport(true)),490)
   panel('<h2>'+esc(route.from)+'</h2><p>'+esc(route.name)+'</p>'+schedule(route))
  }
 }
 return {journeyView,resize,search,submit,selectLine:line=>pick(allRoutes.find(r=>String(r.line)===line))}
}

let mapQuery=''
const map=openMap()
const searchBox=$('#atlasSearch'),searchButton=$('#atlasSearch button'),searchInput=$('#gmSearch')
function searchMode(label,placeholder,value,update,submit){
 searchBox.hidden=false
 searchInput.setAttribute('aria-label',label)
 searchButton.setAttribute('aria-label',label)
 searchInput.placeholder=placeholder
 searchInput.value=value
 const summary=$('#atlasSearch span')
 summary.textContent=value
 searchButton.onclick=()=>searchInput.focus()
 searchInput.onblur=()=>{summary.textContent=searchInput.value}
 searchInput.oninput=()=>{
  update()
  summary.textContent=searchInput.value
 }
 searchInput.onkeydown=e=>{
  if(e.isComposing||!['Enter','Escape'].includes(e.key))return
  e.preventDefault()
  if(e.key==='Enter')submit?.()
  searchInput.blur()
 }
}
function page(route){
 const [tab,key]=route.split('/')
 for(const b of $$('[data-tab]')){
  const active=b.dataset.tab===tab
  b.setAttribute('aria-pressed',active)
  $(b.dataset.tab==='buildings'?'#buildingDirectory':'#'+b.dataset.tab).hidden=!active
 }
 searchBox.hidden=true
 showBuildings(tab,key)
 if(paper&&key===paper.id&&tab==='routes')return paperRoute(route)
 if(paper){dismissPaper();if(route==='routes')return}
 if(tab==='routes'){
  if(!key||!book.length)showRoutes()
  const record=book.find(r=>pamphletId(r)===key)
  if(record){openPaper(record,$('[data-paper="'+key+'"]'),route);return}
 }
 if(tab==='game-map'){
  searchMode('Search the game map','Street, building, stop or route',mapQuery,map.search,map.submit)
  map.resize()
  if(paperMap){map.journeyView(paperMap);paperMap=null}
  if(pendingLine){map.selectLine(pendingLine);pendingLine=null}
 }
 window.scrollTo(0,0)
}
// A file preview can also be an inline frame. Only the game owns its history.
const embedded=window.frameElement?.id==='atlasFrame'
const filePreview=!embedded&&window.parent&&window.parent!==window
let previewTab='routes'
const validRoute=s=>/^(?:game-map|routes(?:\/[a-z0-9-]+){0,6}|photos|buildings(?:\/[a-zA-Z0-9-]+)?)$/.test(s)
const readTab=()=>filePreview?previewTab:validRoute(location.hash.slice(1))?location.hash.slice(1):'game-map'
if(embedded){
 window.addEventListener('message',e=>{
  if(e.source===window.parent&&e.data?.type==='clock'){
   selectedDay=e.data.day;gameClock=e.data.seconds;playableLines=e.data.lines
  }
  if(e.source===window.parent&&typeof e.data==='string'&&e.data.startsWith('atlas:view:')&&validRoute(e.data.slice(11)))page(e.data.slice(11))
 })
 window.parent.postMessage('atlas:ready','*')
}else window.addEventListener('hashchange',()=>page(readTab()))
for(const b of $$('[data-tab]'))b.onclick=()=>navigateAtlas(b.dataset.tab)
function navigateAtlas(tab){
 if(embedded)return window.parent.postMessage('atlas:'+tab,'*')
 if(tab===readTab())return
 if(filePreview)previewTab=tab
 else history.pushState(null,'','#'+tab)
 page(tab)
}
function leave(){
 if(filePreview)return navigateAtlas('routes')
 if(embedded)window.parent.postMessage('dallas1947:close-atlas','*')
 else location.href='../'
}
$('#back').onclick=e=>{e.preventDefault();leave()}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented)return
 if(paper||$('#photoZoom')?.open)return
 e.preventDefault();leave()
})
page(readTab())
if(filePreview)$('#back').hidden=true
