// The reader keeps a single canvas, camera and selection across all hosts.
// Source coordinates are east/south in survey feet around the Dallas origin.
const worldInk={ground:'#eeeadd',street:'#fffdf6',case:'#c0b9a4',rail:'#505b63',water:'#83b4c5',
 park:'#bdcfac',building:'#c9c4b2',labels:'#24463b',local:12,detail:14,feet:360*307400/512}
function worldStyle({sources,glyphs}){
 const c=worldInk,layers=[{id:'paper',type:'background',paint:{'background-color':c.ground}}]
 function add(id,group,source,type,minzoom,paint,layout={},filter){
  layers.push({id,metadata:{group},source:'openmaptiles','source-layer':source,type,minzoom,paint,layout,...(filter?{filter}:{})})
 }
 for(const id of ['park','water'])add(id,id,id,'fill',0,{'fill-color':c[id]})
 add('streams','water','waterway','line',10,{'line-color':c.water,'line-width':2})
 const round={'line-cap':'round','line-join':'round'}
 const major=['motorway','trunk','primary','secondary','tertiary']
 const rail=['rail','transit']
 // Paint every road edge before any pavement so side streets join without a seam.
 for(const casing of [true,false]){
  for(const large of [true,false]){
   const filter=large?['in','class',...major]:['!in','class',...major,...rail,'path','pier','aerialway','ferry']
   const width=z=>Math.max(.95,(large?52:30)*2**z/c.feet)+(casing?1.8:0)
   add((large?'major':'local')+(casing?'-case':''),'street','transportation','line',large?0:c.local,
    {'line-color':casing?c.case:c.street,'line-width':['interpolate',['exponential',2],['zoom'],10,width(10),13,width(13),20,width(20)]},round,filter)
  }
 }
 add('tracks','rail','transportation','line',0,{'line-color':c.rail,'line-width':['step',['zoom'],1.8,c.detail,2.5]},round,['in','class',...rail])
 add('ties','rail','transportation','line',c.detail,{'line-color':'#f6efe1','line-width':1,'line-dasharray':[4,6]},round,['in','class',...rail])
 add('footprints','building','building','fill',c.detail,{'fill-color':c.building,'fill-outline-color':'#f6f1e4'})
 for(const road of [false,true]){
  add(road?'streets':'places','labels',road?'transportation_name':'place','symbol',road?c.detail:0,
   {'text-color':c.labels,'text-halo-color':c.street,'text-halo-width':1.75},
   {'text-font':['Noto Sans Regular'],'text-size':road?13:15,'text-field':['get','name'],'symbol-placement':road?'line':'point'},
   road?undefined:['in','class','city','town','suburb','neighbourhood'])
 }
 return {version:8,sources,glyphs,layers}
}

function worldComparison(root,bar){
 const find=s=>root.querySelector(s),host=find('.todayMap'),year=new Date().getFullYear()
 bar.insertAdjacentHTML('afterbegin',`<div class="worldYears" role="group" aria-label="Map year">
  <button data-year="1947" aria-pressed="true">1947</button><button data-year="split" aria-pressed="false">Split</button><button data-year="current" aria-pressed="false">${year}</button></div>`)
 root.insertAdjacentHTML('beforeend',`<div class="mapDivider" role="slider" tabindex="0" aria-label="Share of 1947 map" aria-valuemin="0" aria-valuemax="100"><span>↔</span></div>
  <span class="mapNotice" role="status"></span><svg class="worldSelection" aria-hidden="true"></svg>`)
 const divider=find('.mapDivider'),note=find('.mapNotice'),overlay=find('.worldSelection')
 let mode='1947',percent=50,live,loading=false,style,latest,timer,ready=false,last=''
 function position(x){
  percent=Math.max(0,Math.min(100,x))
  root.style.setProperty('--split',percent+'%')
  divider.setAttribute('aria-valuenow',Math.round(percent))
 }
 position(50)
 divider.onpointerdown=e=>{divider.setPointerCapture(e.pointerId);divider.focus({preventScroll:true});e.preventDefault()}
 divider.onpointermove=e=>{
  if(!divider.hasPointerCapture(e.pointerId))return
  const r=root.getBoundingClientRect()
  position(100*(e.clientX-r.left)/r.width)
 }
 divider.onkeydown=e=>{
  const d=e.shiftKey?10:2
  const v={Home:0,End:100,ArrowRight:percent+d,ArrowLeft:percent-d,ArrowUp:percent+d,ArrowDown:percent-d}[e.key]
  if(v!=null){position(v);e.preventDefault();e.stopPropagation()}
 }
 function sync(){
  root.classList.toggle('split',ready&&mode==='split')
  root.classList.toggle('today',ready&&mode==='current')
  bar.querySelectorAll('[data-year]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.year===mode))
 }
 function unavailable(){
  clearTimeout(timer)
  const failed=live
  live=null;ready=loading=false;last=''
  failed?.remove()
  if(mode==='1947')return
  mode='1947';sync()
  note.textContent=year+' map unavailable. Showing 1947. Check your connection and retry.'
 }
 function render(){
  if(!live||!latest||mode==='1947')return
  const {cx,cy,z,visible}=latest
  const camera=[cx,cy,z,host.clientWidth,host.clientHeight].join()
  if(camera!==last){
   last=camera
   live.resize()
   live.jumpTo({center:[cx*.3048/93684-96.7998,32.7776-cy*.3048/110906],zoom:z})
  }
  if(!live.isStyleLoaded()&&!ready)return
  for(const {id,metadata} of style.layers){
   if(!metadata)continue
   const value=visible[metadata.group]?'visible':'none'
   if((live.getLayoutProperty(id,'visibility')||'visible')!==value)live.setLayoutProperty(id,'visibility',value)
  }
 }
 async function choose(next){
  mode=next;sync()
  note.textContent=mode!=='1947'&&!ready?'Loading '+year+' map…':''
  if(mode==='1947'||live||loading)return render()
  loading=true
  try{
   const [,source]=await Promise.all([loadMapLibre(),landscapeStyle()])
   style=worldStyle(source)
   const view=live=new window.maplibregl.Map({container:host,style,interactive:false,trackResize:false,
    attributionControl:false,fadeDuration:0,center:[-96.7998,32.7776],zoom:14})
   timer=setTimeout(unavailable,16000)
   view.on('error',e=>{
    if(view!==live)return
    if(!ready&&!e.tile)return unavailable()
    if(mode!=='1947')note.textContent='Some '+year+' map details are unavailable.'
   })
   view.on('load',()=>{
    if(view!==live)return
    clearTimeout(timer);ready=true
    note.textContent='';render();sync()
   })
   render()
  }catch{unavailable()}finally{loading=false}
 }
 bar.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>choose(b.dataset.year))
 function paint(state){
  latest=state
  render()
  const {selected:f,screen,path,route}=state
  if(!f||f.type==='route'&&!route){overlay.replaceChildren();return}
  const linear=['route','street','rail'].includes(f.type)
  const points=linear?[f.paths[0][0],f.paths.at(-1).at(-1)]:[f.center]
  const pins=(route?.ends||points.map(screen)).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')
  const line=route?.d||f.paths?.map(p=>path(p.map(screen))).join('')||''
  overlay.innerHTML=`<g fill="#ad3f2a" stroke="#fffdf6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
   <path d="${line}" fill="none" stroke-width="7"/><path d="${line}" fill="none" stroke="#ad3f2a" stroke-width="3.5"/>
   ${pins}</g>`
 }
 return {paint,capture:()=>({mode,percent}),restore:s=>{position(s.percent);choose(s.mode)}}
}

// Build the default Atlas layer from the same coordinates as the visitor pages.
// Keep city.objects intact for register indices, transit fits and source review.
function surveyedWorldStreets(city,inventory){
 const registered=new Set(city.streetRegister.streets.flatMap(r=>r.segments.map(s=>String(s.object))))
 const surveys=new Map(),features=[],search=[]
 for(const row of inventory.streets){
  if(row.jobStatus!=='complete'||row.roadId||!row.sections?.length)continue
  const {name,slug}=row.visitor
  const aliases=new Set([row.street])
  surveys.set(name,aliases)
  search.push({type:'street',name,paths:row.sections.map(s=>s.points),
   atlasKey:'streets/progress-'+slug,surveyAliases:aliases})
  // Each trace stands alone. Joining endpoints here would bridge offsets and
  // rail breaks. Widths are the provisional estimates in the street survey.
  for(const [i,s] of row.sections.entries()){
   features.push({id:'survey-'+slug+'-'+i,type:'street',name,label:name,
    width:s.provisionalFt,paths:[s.points],network:true,blockRoute:'progress-'+slug,
    blockRange:s.block+' · provisional',surveySection:true})
  }
 }
 const base=city.objects.filter(f=>{
  if(f.type!=='street'||registered.has(String(f.id)))return true
  const aliases=surveys.get(f.streetTitle||f.name)
  if(!aliases)return true
  aliases.add(f.name)
  return false
 })
 // Locators need the very same set of objects the map indexes and bounds.
 city.worldFeatures=base.concat(features)
 return {features:city.worldFeatures,search}
}

function createWorldMap(entries,card){
 // The register and original search terms use the source name. Apply
 // the reviewed title to interactive selections after the index is built.
 for(const f of city.objects)if(f.streetTitle){
  f.name=f.streetTitle
  f.terms+=' '+f.name.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 }
 const root=$('#game-map'),home=root.parentNode,deck=document.createElement('div')
 deck.id='worldPanel'
 root.before(deck)
 deck.innerHTML=`<div class="worldBar"><strong title="Move World Map">World Map</strong>
  <button data-host="float">Float map</button><button data-host="pop">Pop out ↗</button>
  <button data-host="close" aria-label="Close map">×</button></div>`
 deck.append(root)
 const bar=deck.firstChild,find=s=>deck.querySelector(s)
 const comparison=worldComparison(root,bar)
 const search=document.createElement('input')
 search.type='search';search.placeholder='Search the World Map'
 search.setAttribute('aria-label',search.placeholder)
 find('.gmTools').prepend(search)
 search.oninput=()=>map.search(search.value)
 search.onkeydown=e=>{if(e.key==='Enter')map.submit()}
 find('#gmChoices').insertAdjacentHTML('afterbegin','<label><input type="checkbox" data-show="explorable">Explorable area</label>')
 // Same geometry at present, independent switches for the two boundaries.
 find('#gmTerritory').insertAdjacentHTML('beforeend','<path class="worldExtent" stroke="#20596c" stroke-width="5" stroke-dasharray="2 7" vector-effect="non-scaling-stroke"/>')
 const outline=find('#gmOutline'),extent=find('.worldExtent')
 let mode='',popup=null,borrowed=null,origin=null,current='',returnTo='home'
 const ids=new Map(buildings.flatMap(b=>b.objects.map(id=>[String(id),'buildings/'+b.key])))
 function describe(f){
  let key=f.atlasKey||f.target,attr=''
  if(f.facility)attr='data-facility="'+key+'"'
  if(f.bridge){key='bridges/'+f.bridge.id;attr='data-bridge="'+f.bridge.id+'"'}
  if(f.railScope){key='railroads/'+f.railScope;attr='data-rail="'+f.railScope+'"'}
  if(f.blockRoute){key='streets/'+f.blockRoute;attr='data-street="'+f.blockRoute+'"'}
  if(f.type==='building')key??=ids.get(String(f.id))
  const line=f.parent||f
  if(line.type==='route')key='routes/'+(line.service?pamphletId(line.service):'drt-'+line.line)
  if(!entries.has(key))return ''
  const link=card(key).replace('<a ','<a '+attr+' ').replace('<strong>','<h2>').replace('</strong>','</h2>')
  const context=f.surveySection?'<p>'+esc(f.blockRange)+'</p>':f.parent?'<b>'+esc(f.name)+'</b>':''
  return context+link+evidenceLink(mapEvidence(f))
 }
 const api=map.connect({ink:worldInk,describe,paint:comparison.paint,get full(){return mode==='page'},resetSearch(){search.value=''},
  boundary(on){extent.style.display=on?'':'none';if(on&&extent.getAttribute('d')!==outline.getAttribute('d'))extent.setAttribute('d',outline.getAttribute('d'))}})
 const phone=matchMedia('(max-width:650px),(max-height:440px)')
 const clamp=(x,lo,hi)=>Math.min(Math.max(lo,x),hi)
 let rect
 function place(r=rect){
  if(mode!=='float'||phone.matches)return
  const w=clamp(r?.w||innerWidth*.44,400,innerWidth),h=clamp(r?.h||innerHeight*.66,360,innerHeight)
  const x=clamp(r?.x??innerWidth-w-20,0,innerWidth-w),y=clamp(r?.y??86,0,innerHeight-h)
  rect={x,y,w,h}
  Object.assign(deck.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
 }
 window.addEventListener('resize',()=>place())
 function drag(el,corner){
  let start
  el.onpointerdown=e=>{
   if(mode!=='float'||phone.matches||e.button!==0)return
   start={x:e.clientX,y:e.clientY,box:rect}
   el.setPointerCapture(e.pointerId);e.preventDefault()
  }
  el.onpointermove=e=>{
   if(!el.hasPointerCapture(e.pointerId)||!start)return
   const {x,y,w,h}=start.box,dx=e.clientX-start.x,dy=e.clientY-start.y
   if(!corner)return place({x:x+dx,y:y+dy,w,h})
   const left=corner.includes('w')?clamp(x+dx,0,x+w-400):x
   const top=corner.includes('n')?clamp(y+dy,0,y+h-360):y
   const right=corner.includes('e')?clamp(x+w+dx,x+400,innerWidth):x+w
   const bottom=corner.includes('s')?clamp(y+h+dy,y+360,innerHeight):y+h
   place({x:left,y:top,w:right-left,h:bottom-top})
  }
 }
 drag(find('strong'))
 for(const corner of ['nw','ne','sw','se']){
  const el=document.createElement('span')
  el.dataset.corner=corner;deck.append(el);drag(el,corner)
 }
 function theme(){
  if(!popup)return
  const html=popup.document.documentElement
  html.className='atlasSite worldWindow'
  html.dataset.theme=document.documentElement.dataset.theme
  for(const k of ['auditing','lessMotion'])html.classList.toggle(k,document.documentElement.classList.contains(k))
 }
 new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']})
 function host(next,anchor){
  const old=popup
  if(next!=='pop')popup=null
  mode=deck.dataset.host=next
  deck.hidden=root.hidden=!next
  root.classList.toggle('away',next!=='page')
  if(next==='inline')anchor.after(deck)
  else (next==='pop'?popup.document.body:next==='float'?document.body:home).append(deck)
  if(old&&!popup&&!old.closed){
   if(borrowed?.window===old)old.document.body.textContent='The map is open in the Atlas. Close the inline map to return here.'
   else old.close()
  }
  if(next==='page')find('.gmTools').prepend(searchBox)
  else if(deck.contains(searchBox))$('#webLine').append(searchBox)
  search.hidden=next==='page'
  find('[data-host=float]').hidden=next==='float'
  find('[data-host=float]').textContent=next==='pop'?'↙ Pop in':'Float map'
  find('[data-host=pop]').hidden=next==='pop'
  find('[data-host=close]').hidden=next==='page'||next==='pop'
  deck.removeAttribute('style')
  place()
  if(next)map.resize()
  for(const b of document.querySelectorAll('[data-world=inline]'))b.setAttribute('aria-expanded',next==='inline'&&b===origin)
 }
 function pop(){
  const win=window.open('','','popup,width=760,height=600')
  if(!win){find('.mapNotice').textContent='Allow pop-ups to open a separate map.';return}
  popup=win
  win.document.title='World Map'
  for(const el of document.querySelectorAll('head style,head link[rel=stylesheet]'))win.document.head.append(el.cloneNode(true))
  theme()
  win.onpagehide=()=>{if(popup===win){popup=null;host('float')}}
  win.onresize=()=>map.resize()
  host('pop')
 }
 window.addEventListener('pagehide',()=>{release();if(popup)host('float')})
 function close(){
  const saved=borrowed
  borrowed=null
  if(saved?.window&&!saved.window.closed){
   popup=saved.window
   popup.document.body.replaceChildren()
   theme()
  }
  host(popup?'pop':saved?.mode||'')
  if(saved){api.restore(saved.view);comparison.restore(saved.year)}
  origin?.focus({preventScroll:true})
 }
 function release(){
  borrowed?.window?.close()
  borrowed=null
 }
 function pin(){
  release()
  if(mode==='pop'){popup.focus();return}
  host('float')
 }
 bar.onclick=e=>{
  const action=e.target.dataset.host
  if(!action)return
  const page=mode==='page'
  if(action==='close')return close()
  if(action==='pop'){pop();if(!popup)return}
  else host('float')
  release()
  if(page)navigateAtlas(returnTo)
 }
 deck.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented&&['inline','float'].includes(mode)){e.preventDefault();close()}
 })
 deck.addEventListener('click',e=>{
  const a=e.target.closest('a.webCard')
  if(a){
   e.preventDefault();e.stopPropagation()
   if((mode==='float'&&phone.matches)||(['float','inline'].includes(mode)&&current===a.hash.slice(1)))close()
   if(current!==a.hash.slice(1))navigateAtlas(a.hash.slice(1))
  }else if(popup&&e.target.closest('[data-proof]')){
   const b=e.target.closest('[data-proof]')
   host('float');b.click()
  }else if(!e.target.closest('[data-proof]'))e.stopPropagation()
 })
 function geometry(key){
  const [type,id,part]=key.split('/')
  let paths=[],kind='street'
  if(type==='photos'){
   const site=photoData.sites[id]
   if(!site)return null
   kind='building'
   paths=site.rings.map(path=>path.map(([x,y])=>[(x+96.7998)*93684/.3048,(32.7776-y)*110906/.3048]))
  }
  if(type==='streets')paths=streetPages.mapPaths(id,part)
  if(type==='buildings'){
   const b=buildings.find(b=>b.key===id)
   kind='building'
   paths=b.objects.flatMap(id=>city.objects.find(o=>String(o.id)===String(id))?.paths||[])
   if(!paths.length)paths=[[[(b.pin[0]+96.7998)*93684/.3048,(32.7776-b.pin[1])*110906/.3048]]]
  }
  if(type==='railroads'){
   kind='rail'
   paths=railRegister.lines.find(r=>r.id===id).parts.filter(p=>!part||p.suffix===part).map(p=>p.path)
  }
  if(type==='terrain'){
   kind='place'
   const range=terrainPages.records.find(t=>t.id===id).range
   paths=[[trinity.visits[range]||trinity.center]]
  }
  const points=paths.flat()
  if(!points.length)return null
  const x=points.map(p=>p[0]),y=points.map(p=>p[1])
  const box=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
  return {atlasKey:key,railScope:type==='railroads'?key.slice(10):null,type:kind,paths,box,name:entries.get(key).title,center:[(box[0]+box[2])/2,(box[1]+box[3])/2]}
 }
 function locate(key){
  const [type,id,part]=key.split('/')
  if(type==='routes')return map.selectLine(id.replace(/^drt-/,''))
  if(type==='bridges')return map.showBridge(id)
  if(['stations','yards'].includes(type))return map.showRail(facilityPages.feature(unionRegister.facilities.find(f=>f.id===id),unionRegister.tracks.find(t=>t.id===part)))
  api.pick(geometry(key))
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-world]')
  if(!b)return
  const entry=b.closest('.mainCard')
  if(b.dataset.world==='inline'){
   if(mode==='inline')return close()
   if(mode==='float'||mode==='pop')borrowed={mode:'float',window:popup,view:api.capture(),year:comparison.capture()}
   origin=b;host('inline',entry)
   deck.scrollIntoView({block:'nearest',behavior:'instant'})
  }else{origin=b;pin()}
  locate(entry.dataset.entity)
 })
 function before(key){
  if(mode==='inline')close()
  if(key==='world-map'){
   if(current&&current!=='world-map')returnTo=readTabFromPage
   host('page')
  }else if(!mode||mode==='page')host('')
  current=key
 }
 let readTabFromPage='home'
 function after(key){
  readTabFromPage=readTab()
  const el=document.querySelector('.mainCard[data-entity="'+CSS.escape(key)+'"] .cardFacts')
  if(!el||el.querySelector('.worldActions'))return
  if(key.startsWith('streets/')&&!geometry(key))return
  const existing=el.querySelector('#brMap,#trMap,#rrMap,[data-ut-map]')
  el.insertAdjacentHTML('beforeend','<div class="worldActions"><button data-world="inline" aria-expanded="false">Map here</button><button data-world="float">Float map ↗</button></div>')
  if(existing){
   // Preserve the inspector's public control ID, with a single map action.
   existing.textContent='Float map ↗'
   existing.dataset.world='float'
   existing.onclick=null
   el.querySelector('.worldActions [data-world=float]').replaceWith(existing)
  }
  if(mode==='inline'&&!deck.isConnected){
   origin=el.querySelector('[data-world=inline]')
   host('inline',el.closest('.mainCard'))
  }
 }
 return {before,after,pin,showSubject(key,button){origin=button;pin();locate(key)}}
}
