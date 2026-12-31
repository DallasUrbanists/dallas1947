// The standalone reader wraps the existing catalogues and inspectors.
// Game frames retain their parent-owned navigation and history.
function createAtlasWebsite(){
 const {titles,groups,directory,descriptions,union,sun,triple,main,cats,essays,essay}=atlasLibrary()
 const root=document.documentElement
 const entries=new Map(),children=new Map()
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('atlas.site.'+k))??d}catch{return d}}
 function save(k,v){try{localStorage.setItem('atlas.site.'+k,JSON.stringify(v))}catch{}}
 const expanded=new Set(read('tree',['physical','systems']))
 const compact=matchMedia('(max-width:900px)')
 const aliases={alleys:'streets','game-map':'world-map',map:'world-map',places:'physical',ways:'physical',transport:'systems'}
 function add(key,title,parent,subtitle='',terms=[],image){
  if(entries.has(key))throw Error('Duplicate Atlas address '+key)
  if(parent&&!entries.has(parent))throw Error('Missing Atlas parent '+parent)
  const text=normalize([key,title,subtitle,...terms].join(' '))
  entries.set(key,{key,title,parent,subtitle,text,image})
  if(!children.has(parent))children.set(parent,[])
  children.get(parent).push(key)
 }
 add('home','Home')
 add('world-map',titles['world-map'],'home')
 add('coverage','Coverage','home','Inventory coverage')
 for(const k of directory){
  add(k,titles[k],'home')
  for(const c of groups[k]||[])add(c,titles[c],k)
 }
 const {streets,junctions}=city.streetRegister
 for(const r of streets){
  const key='streets/'+r.id
  const extent=r.area||r.intersections[r.segments[0].from]+' to '+r.intersections[r.segments.at(-1).to]
  add(key,r.name,'streets',extent,[r.type,r.district,...r.aliases],()=>streetPages.preview(r.id))
  for(const s of r.segments){
   const title=s.path?'Segment '+s.id.split('-').at(-1):r.intersections[s.from]+' – '+r.intersections[s.to]
   add(key+'/'+s.id.split('-').at(-1),title,key,r.name,[s.id])
  }
 }
 for(const j of Object.values(junctions))add('streets/'+j.id,j.name,'intersections',j.id)
 const img=src=>()=>`<img alt="" loading="lazy" src="${src}">`
 for(const b of buildings)add('buildings/'+b.key,b.name,'buildings',b.address,[b.alias,b.displayYears],img('data:image/png;base64,'+b.plate))
 for(const b of bridgeRegister)add('bridges/'+b.id,b.name,'bridges',b.area,b.aliases||[],b.valley?null:()=>bridgePages.plan(b))
 for(const t of terrainPages.records)add('terrain/'+t.id,t.name,'terrain',t.area,[t.kind])
 for(const r of railRegister.lines){
  const key='railroads/'+r.id
  add(key,r.name,'railroads',r.owner||r.id,[r.from,r.to,...r.history])
  for(const p of r.parts)add(key+'/'+p.suffix,railEndpoint(p.from)+' – '+railEndpoint(p.to),key,r.name,[p.id,p.role])
 }
 for(const f of unionRegister.facilities){
  const key=f.tab+'/'+f.id
  add(key,f.name,f.tab,f.subtitle,f.aliases,f.building?entries.get('buildings/'+f.building)?.image:null)
  for(const track of unionRegister.tracks)add(key+'/'+track.id,'Track '+track.number,key,f.name,[f.id+'-'+track.id])
 }
 for(const r of city.routes)add('routes/'+pamphletId(r),r.name,'routes',r.mode,[r.from,r.to,...r.calls.map(c=>c.name)],img(linesCatalog.plates[linesCatalog.localImages[r.line]]))
 for(const r of linesCatalog.services)add('routes/'+pamphletId(r),r.name,'routes',r.group,[...r.points,...r.companies.map(c=>linesCatalog.carriers[c])],img(linesCatalog.plates[r.image]))
 const cards=createAtlasCards(entries,read,save)
 const name=k=>{
  const entry=entries.get(k)
  return entry?.title==='Unnamed alley'?entry.title+' · '+entry.subtitle:entry?.title||titles[k]||k
 }
 function resolve(hash){
  const k=Object.hasOwn(aliases,hash)?aliases[hash]:hash.replace(/^(?:intersections|alleys)\//,'streets/')
  if(k==='coverage'&&!atlasAudit.on)return 'home'
  if(entries.has(k)||validRoute(k)||/^search:q=/.test(k)||/^guide\/(read|audit|system|words):\d+$/.test(k)||k==='project')return k
  return 'home'
 }
 function keyOf(route){
  const key=route.split(':')[0]
  return entries.has(key)?key:key.startsWith('routes/')?key.split('/').slice(0,2).join('/'):key
 }
 const visible=k=>atlasAudit.on||!['guide/audit','coverage'].includes(k)
 const branches=k=>(children.get(k)||[]).filter(visible)
 const link=(k,label=name(k))=>`<a href="#${esc(k)}">${esc(label)}</a>`
 function trail(k){
  const chain=[]
  for(let p=entries.get(k)?.parent;p;p=entries.get(p)?.parent)chain.unshift(p)
  return k==='home'?[]:chain.length?chain:['home']
 }

 // Keep the catalogue search and its state separate from site-wide search.
 root.classList.add('atlasSite')
 const header=$('body>header'),content=$('main')
 header.innerHTML=`<button id="webToggle" aria-controls="webIndex" aria-label="Toggle Atlas index">☰</button>
  <a href="#project" class="webBrand" aria-label="Dallas 1947"><span>✯</span><span> Dallas <i>1947</i></span></a>
  <nav aria-label="Dallas 1947"><a href="#project">Project</a><a href="#home">Atlas</a><a href="../">Play ↗</a></nav>
  <form role="search" id="webSearch">
   <button type="button" aria-label="Search the Atlas" aria-controls="webQuery" aria-expanded="false" title="Search the Atlas (/)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>
   <input id="webQuery" type="search" aria-label="Search the Atlas" placeholder="Search the Atlas" autocomplete="off" hidden>
  </form>`
 content.insertAdjacentHTML('beforebegin',`<aside id="webIndex"><div><button aria-label="Close index">&laquo;</button></div><nav aria-label="Atlas index"></nav>
  <section id="webSettings" aria-label="Atlas preferences">
   <button id="visitor" aria-expanded="false" aria-controls="visitorMenu"><span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span>Visitor</button>
   <section id="visitorMenu" aria-label="Visitor preferences" hidden>
    <label class="auditSwitch"><span>Dark theme</span><input id="webTheme" type="checkbox" role="switch" aria-label="Dark theme" aria-describedby="themeHint"><small role="tooltip" id="themeHint">Use darker pages and panels. Map colors stay the same.</small></label>
    <label class="auditSwitch"><span>Reduced motion</span><input id="webMotion" type="checkbox" role="switch" aria-label="Reduced motion" aria-describedby="motionHint"><small role="tooltip" id="motionHint">Skip animations and start yard movements paused. Your device’s reduced motion setting always takes priority.</small></label>
   </section>
  </section>
 </aside><span id="webResize" role="separator" aria-label="Resize Atlas index" aria-orientation="vertical" tabindex="0" aria-valuemin="238"></span>`)
 $('#webSettings').append($('#auditTools'))
 $('main>nav').hidden=true
 $('main>nav').insertAdjacentHTML('afterend','<div id="webLine"><nav aria-label="Breadcrumb"></nav></div><section id="webPage" hidden></section>')
 $('#webLine').append(searchBox)
 // The original Pages host serves the brochure alongside the legacy game.
 if(location.hostname==='dallas1947.com'){
  for(const a of header.querySelectorAll('a[href="#project"]'))a.href='/project/'
 }
 const tree=$('#webIndex nav'),panel=$('#webPage'),search=$('#webSearch input'),toggle=$('#webToggle')
 $('#game-map').setAttribute('aria-label','World Map of Dallas, March 2, 1947')
 $('#gmCanvas').setAttribute('aria-label','World Map. Arrow keys to pan, plus or minus to zoom. Search for individual features.')
 const searchButton=$('#webSearch button')
 function expandSearch(open){
  search.hidden=!open&&!search.value
  searchButton.setAttribute('aria-expanded',!search.hidden)
 }
 function focusSearch(){
  if(compact.matches)showIndex(false)
  expandSearch(true)
  search.focus()
  search.select()
 }
 searchButton.onclick=focusSearch
 search.onblur=()=>expandSearch(false)
 function theme(value){
  root.dataset.theme=value
  $('#webTheme').checked=value==='dark'
 }
 theme(read('theme','light'))
 $('#webTheme').onchange=()=>{
  theme(root.dataset.theme==='dark'?'light':'dark')
  save('theme',root.dataset.theme)
 }
 const visitor=$('#visitor'),menu=$('#visitorMenu'),motion=$('#webMotion')
 function userMenu(open){
  menu.hidden=!open
  visitor.setAttribute('aria-expanded',open)
 }
 visitor.onclick=()=>userMenu(menu.hidden)
 const dismiss=e=>{if(!menu.hidden&&!menu.contains(e.target)&&!visitor.contains(e.target))userMenu(false)}
 document.addEventListener('pointerdown',dismiss)
 document.addEventListener('focusin',dismiss)
 const system=matchMedia('(prefers-reduced-motion: reduce)')
 function applyMotion(){
  const reduced=system.matches||read('reduced',false)===true
  root.classList.toggle('lessMotion',reduced)
  motion.checked=reduced
  motion.setAttribute('aria-disabled',system.matches)
  if(reduced){
   document.dispatchEvent(new Event('atlasreduce'))
  }
 }
 system.addEventListener('change',applyMotion)
 motion.onchange=()=>{
  if(!system.matches)save('reduced',motion.checked)
  applyMotion()
 }
 applyMotion()
 const index=$('#webIndex'),grip=$('#webResize')
 let width=Number(read('width',264))||264
 function resize(next){
  const max=compact.matches?Math.min(innerWidth-16,460):Math.min(innerWidth-620,480)
  const size=Math.max(238,Math.min(max,Math.round(next)))
  root.style.setProperty('--webSide',size+'px')
  grip.setAttribute('aria-valuenow',size)
  grip.setAttribute('aria-valuemax',max)
  return size
 }
 resize(width)
 window.addEventListener('resize',()=>resize(width))
 grip.onpointerdown=e=>{
  if(e.button!==0)return
  grip.setPointerCapture(e.pointerId)
  index.classList.add('dragging')
 }
 grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId))width=resize(e.clientX)}
 grip.onlostpointercapture=()=>{index.classList.remove('dragging');save('width',width)}
 grip.ondblclick=()=>{
  // Measure the rendered font and indent at every open depth, including offscreen rows.
  tree.classList.add('measuring')
  const left=tree.getBoundingClientRect().left
  const edge=Math.max(...Array.from(tree.querySelectorAll('a'),a=>a.getBoundingClientRect().right-left))
  tree.classList.remove('measuring')
  width=resize(Math.ceil(edge+tree.offsetWidth-tree.clientWidth+12))
  save('width',width)
 }
 grip.onkeydown=e=>{
  const size=+grip.getAttribute('aria-valuenow')
  const next={ArrowLeft:size-12,ArrowRight:size+12,Home:238,End:480}[e.key]
  if(next){e.preventDefault();width=resize(next);save('width',width)}
 }
 function shade(){
  index.classList.toggle('hasAbove',tree.scrollTop>2)
  index.classList.toggle('hasMore',tree.scrollHeight-tree.clientHeight-tree.scrollTop>2)
 }
 tree.addEventListener('scroll',shade)
 new ResizeObserver(shade).observe(tree)
 function showIndex(open,persist=false){
  if(!open)userMenu(false)
  root.classList.toggle('webFold',!open)
  index.inert=!open
  grip.hidden=!open
  toggle.setAttribute('aria-expanded',open)
  if(!compact.matches&&persist)save('folded',!open)
 }
 function layout(){showIndex(!compact.matches&&!read('folded',false))}
 layout()
 compact.addEventListener('change',layout)
 toggle.onclick=()=>showIndex(root.classList.contains('webFold'),true)
 $('#webIndex button').onclick=()=>{showIndex(false,true);toggle.focus()}
 let current='',address=''
 function collapseBranch(k){
  if(!expanded.has(k))return false
  const nested=branches(k).filter(child=>branches(child).length)
  return !nested.length||nested.some(child=>expanded.has(child))
 }
 function row(k){
   const kids=k==='home'?[]:branches(k),open=expanded.has(k)
   const control=kids.length?`<button aria-label="Toggle ${esc(name(k))}" aria-expanded="${open}" data-branch="${k}"><svg aria-hidden="true" viewBox="0 0 12 12"><path d="M4 2l4 4-4 4"/></svg></button>`:'<span></span>'
   const action=collapseBranch(k)?'Collapse all':'Expand all'
   const bulk=kids.length?`<button data-all="${k}" aria-label="${action} under ${esc(name(k))}">${action}</button>`:''
   const tab=k==='world-map'?'game-map':cats.includes(k)?k:''
   return `<li><div>${control}<a href="#${k}"${tab?' data-tab="'+tab+'"':''}${current===k?' aria-current="page"':''}>${esc(name(k))}</a>${bulk}</div>${open&&kids.length?'<ul>'+kids.map(row).join('')+'</ul>':''}</li>`
  }
 function drawTree(reveal){
  if(reveal)for(const p of trail(current))expanded.add(p)
  tree.innerHTML='<ul>'+['home',...branches('home')].map(row).join('')+'</ul>'
  shade()
  const selected=reveal&&tree.querySelector('[aria-current]')
  if(selected){
   const row=selected.getBoundingClientRect(),bounds=tree.getBoundingClientRect()
   if(row.top<bounds.top)tree.scrollTop+=row.top-bounds.top
   else if(row.bottom>bounds.bottom)tree.scrollTop+=row.bottom-bounds.bottom
  }
 }
 tree.onclick=e=>{
  const {branch,all}=e.target.dataset,key=branch||all
  if(!key)return
  const close=all?collapseBranch(key):expanded.has(key)
  const wasOpen=expanded.has(key)
  function clearBranch(k){
   expanded.delete(k)
   for(const child of branches(k))if(branches(child).length)clearBranch(child)
  }
  if(all){
   clearBranch(key)
   if(!close){
    expanded.add(key)
    if(wasOpen)for(const child of branches(key))if(branches(child).length)expanded.add(child)
   }
  }else if(close)expanded.delete(key)
  else expanded.add(key)
  save('tree',[...expanded])
  const li=e.target.closest('li'),button=li.querySelector('[data-branch]')
  button.setAttribute('aria-expanded',!close)
  for(const bulk of tree.querySelectorAll('[data-all]')){
   const k=bulk.dataset.all
   bulk.textContent=collapseBranch(k)?'Collapse all':'Expand all'
   bulk.setAttribute('aria-label',bulk.textContent+' under '+name(k))
  }
  let list=li.querySelector(':scope>ul')
  const from=list?.getBoundingClientRect().height||0
  list?.getAnimations().forEach(a=>a.cancel())
  if(!close){
   if(!list)list=li.appendChild(document.createElement('ul'))
   list.innerHTML=branches(key).map(row).join('')
  }
  list.inert=close
  const finish=()=>{if(close)list.remove();shade()}
  if(root.classList.contains('lessMotion'))return finish()
  const to=close?0:list.scrollHeight
  const animation=list.animate([{height:from+'px',overflow:'hidden'},{height:to+'px',overflow:'hidden'}],{duration:200,easing:'ease-out'})
  animation.onfinish=finish
  shade()
 }
 function card(k,large=false){
  const o=entries.get(k)
  const picture=cards.media(k,'small')
  return `<a data-entity="${k}" class="webCard${large?' feature':''}" href="#${k}">
   ${picture?'<div class="webPlate">'+picture+'</div>':''}
   <div><small>${esc(name(o.parent))}</small><strong>${esc(o.title)}</strong>${o.subtitle?'<span>'+esc(o.subtitle)+'</span>':''}</div></a>`
 }
 const list=ids=>`<div class="webList">${ids.map(k=>card(k)).join('')}</div>`
 function home(){
  return `<div class="webHero"><div><small>City guide &nbsp; / &nbsp; March 1947</small>
   <h1>Dallas Atlas</h1><p>Find your way through Dallas, from the steps of Union Terminal to the streetcars on Main Street.</p>
   <a href="#world-map">Open World Map &nbsp; ↗</a></div>
   <a class="webTrain" data-entity="${sun}" href="#${sun}">${cards.media(sun,'small')}<small>Southern Pacific &nbsp; · &nbsp; Sunbeam &nbsp; ↗</small></a></div>
   <div class="webHeading"><h2>A first walk through Dallas</h2>${link('guide/read','How to read the Atlas →')}</div>
   <div class="webWalk">${[union,triple,main].map(k=>card(k,true)).join('')}</div>
   <h2>Browse the index</h2><div class="webDirectory">${directory.map(k=>`<section><h3>${link(k)}</h3>${groups[k]?branches(k).map(p=>link(p)).join(''):'<p>'+descriptions[k]+'</p>'}</section>`).join('')}</div>`
 }
 function article(){
  if(current==='home')return home()
  if(current==='project')return `<h1>Dallas 1947</h1><p>Explore Dallas on Sunday, March 2, 1947. Browse the illustrated Atlas or enter the city in the game.</p><div class="webLinks">${link('home','Read the Atlas')}<a href="../">Play Dallas 1947 ↗</a></div>`
  if(essays[current])return essay(current,{name,link,list,audit:atlasAudit.on})
  if(groups[current]){
   const examples={physical:[union,main,triple],systems:[sun,'routes/drt-1']}
   return `<h1>${esc(name(current))}</h1><p>${descriptions[current]}</p><div class="webLinks">${branches(current).map(k=>link(k)).join('')}</div>
    ${examples[current]?'<h2>Explore Dallas</h2>'+list(examples[current]):''}`
  }
  if(current==='search'){
   const q=new URLSearchParams(address.slice(7)).get('q')||''
   search.value=q
   expandSearch(false)
   const words=normalize(q).split(' ').filter(Boolean)
   const rows=[...entries.values()].filter(o=>visible(o.key)&&words.length&&words.every(w=>o.text.includes(w)))
   const score=o=>normalize(o.title)===normalize(q)?0:normalize(o.key).endsWith(normalize(q))?1:normalize(o.title).startsWith(words[0])?2:3
   rows.sort((a,b)=>score(a)-score(b))
   return `<h1>Search <small>${rows.length}</small></h1><p>${q?'Results for “'+esc(q)+'”':'Enter a name, address or record number above.'}</p>${list(rows.map(o=>o.key))}`
  }
  return ''
 }
 const world=createWorldMap(entries,card)
 function begin(route){
  world.before(keyOf(route))
  if(route==='home'&&location.hash==='#coverage'&&!atlasAudit.on)history.replaceState({},'','#home')
  address=route;current=keyOf(route)
  userMenu(false)
  if(compact.matches)showIndex(false)
  drawTree(true)
  for(const a of header.querySelectorAll('nav a'))a.classList.toggle('webActive',a.hash===(current==='project'?'#project':'#home'))
  const crumbs=trail(current).map(k=>link(k,k==='home'?'Atlas':name(k)))
  // The inspector's H1 names the parent when a track or block is selected.
  if(current==='world-map'||current.split('/').length===3)crumbs.push(`<span aria-current="page">${esc(name(current))}</span>`)
  $('#webLine nav').innerHTML=crumbs.join(' <span>›</span> ')
  $('#webLine').hidden=current==='home'||current==='world-map'
  panel.innerHTML=article()
  panel.hidden=!panel.innerHTML
  if(route==='intersections')return 'streets'
  return route==='world-map'?'game-map':route
 }
 function finish(route,restore){
  const y=window.scrollY
  cards.mount(current,restore)
  world.after(current)
  if(!restore&&current.startsWith('streets/'))window.scrollTo(0,y)
  document.title=(current==='home'?'Atlas':name(current))+' · Dallas 1947'
  const part=route.split(':')[1]
  if(essays[current]&&part){
   panel.querySelector('details').open=true
   $('#part'+part)?.scrollIntoView({block:'start'})
  }
  else if(restore&&history.state?.atlas){
   const {y,focus}=history.state
   window.scrollTo(0,y)
   const target=originCard(history.state)
   const link=target?.matches('button,a')?target:target?.querySelector('[data-open],.cardtext,h2 button')
   ;(link||focusables()[focus])?.focus({preventScroll:true})
  }
 }
 function auditChanged(){
  if(current==='coverage'&&!atlasAudit.on){
   history.replaceState({},'','#home')
   page('home')
   return
  }
  drawTree(false)
  if(current==='streets'||current==='intersections')cards.mount(current,false)
  if(!panel.hidden)panel.innerHTML=article()
 }
 const focusables=()=>[...content.querySelectorAll('a,button,input,select,summary,[tabindex]')].filter(el=>el.getClientRects().length)
 history.scrollRestoration='manual'
 // Occurrences matter when two departures of the same train share a portrait.
 let pressed,source,transition
 content.addEventListener('click',e=>{
  pressed=e.target.closest('[data-entity]')
  setTimeout(()=>pressed=null,0)
 },true)
 function matches(key){
  return [...content.querySelectorAll('[data-entity]')].filter(el=>el.dataset.entity===key&&el.getClientRects().length)
 }
 function originCard(state){
  if(!state?.subject)return null
  const list=matches(state.subject)
  if(state.call!=null)return list.find(el=>el.closest('[data-call]')?.dataset.call===state.call)
  return list[state.index]
 }
 function remember(){
  const focus=content.contains(document.activeElement)?focusables().indexOf(document.activeElement):-1
  source=pressed&&!pressed.matches('.mainCard')?pressed:null
  const subject=source?.dataset.entity
  const index=subject?matches(subject).indexOf(source):-1
  const call=source?.closest('[data-call]')?.dataset.call
  const board=call!=null?[...source.closest('.utBoard').querySelectorAll('.utFilters select')].map(el=>el.value):null
  history.replaceState({atlas:true,y:window.scrollY,focus,subject,index,call,board},'')
 }
 function mark(card){
  if(!card)return
  card.style.viewTransitionName='subject'
  const art=card.querySelector('.buildingMedia,.pictures')
  if(art)art.style.viewTransitionName='portrait'
  const title=card.querySelector('h1,h2,strong,.utName button>span,.rdPlace>span,.serviceLink>span')
  if(title)title.style.viewTransitionName='subject-title'
 }
 function resetMarks(){
  for(const el of content.querySelectorAll('[style*="view-transition-name"]'))el.style.viewTransitionName=''
 }
 document.addEventListener('atlasreduce',()=>transition?.skipTransition())
 function move(route,restore,render){
  transition?.skipTransition()
  resetMarks()
  const target=keyOf(route)
  const reverse=restore&&current&&current===history.state?.subject
  const start=reverse?matches(current).find(el=>el.matches('.mainCard')):source
  source=null
  if(cards.box.open)cards.box.close()
  if(!start||!reverse&&start.dataset.entity!==target||!start.isConnected)return render()
  const update=()=>{
   render()
   const dest=reverse?originCard(history.state):matches(target).find(el=>el.matches('.mainCard'))
   if(!reverse&&dest){
    const title=dest.querySelector('h1')
    title.tabIndex=-1
    title.focus({preventScroll:true})
   }
   return dest
  }
  if(!document.startViewTransition||root.classList.contains('lessMotion'))return update()
  mark(start)
  const active=transition=document.startViewTransition(()=>{
   resetMarks()
   mark(update())
  })
  active.finished.finally(()=>{
   if(active===transition){transition=null;resetMarks()}
  })
 }
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
  const a=e.target.closest('a[href^="#"]')
  if(!a||!a.closest('#webIndex,body>header,#webPage,#webLine,#atProgress'))return
  e.preventDefault()
  if(compact.matches)showIndex(false)
  navigateAtlas(resolve(a.hash.slice(1)))
 })
 $('#webSearch').onsubmit=e=>{e.preventDefault();search.blur();navigateAtlas('search:q='+encodeURIComponent(search.value.trim()))}
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.target.closest('#worldPanel'))return
  if(e.key==='Escape'&&!menu.hidden){e.preventDefault();userMenu(false);visitor.focus();return}
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')){
   e.preventDefault();focusSearch()
  }
  if(e.key==='Escape'&&compact.matches&&!root.classList.contains('webFold')){
   e.preventDefault();showIndex(false);toggle.focus()
  }else if(e.key==='Escape'&&e.target===search){e.preventDefault();search.value='';search.blur();searchButton.focus()}
  else if(e.key==='Escape'&&paper&&!e.target.closest('input,select')){e.preventDefault();navigateAtlas('routes')}
 },true)
 return {resolve,begin,finish,remember,auditChanged,cards,move,world}
}
