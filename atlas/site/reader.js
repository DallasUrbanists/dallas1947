const page=$('#page'),root=document.documentElement,tree=$('#tree nav'),drawer=$('#drawer')
const input=$('form input'),dialog=$('dialog')
const titles={coverage:'Inventory coverage',home:'Atlas', 'world-map':'World Map',physical:'Physical world',systems:'Plans & systems',buildings:'Buildings',stations:'Stations',yards:'Yards',terrain:'Terrain',streets:'Streets',intersections:'Intersections',alleys:'Alleys & service roads',bridges:'Bridges',railroads:'Railroads',routes:'Routes',photos:'Photographs',guide:'Reader’s guide','guide/read':'How to read the Atlas','guide/audit':'Reading the evidence','guide/system':'How Dallas fits together','guide/words':'Glossary',search:'Search',project:'Project website',play:'The game'}
const groups={
 physical:['buildings','streets','intersections','alleys','bridges','railroads','stations','yards','terrain'],
 systems:['routes'],
 guide:['guide/read','guide/audit','guide/system','guide/words']
}
const directory=['physical','systems','photos','guide']
const descriptions={
 physical:'Explore the ground beneath Dallas and the buildings, streets and tracks that stand upon it.',
 systems:'Follow the services that connect Dallas. A route tells you where a train or streetcar runs and which stops it serves.',
 photos:'See Dallas through the camera.',
 guide:'Learn your way around the Atlas.'
}
const union='stations/ST-001',sun='routes/sp-sunbeam',triple='bridges/BR-001',main='streets/RD-001'
const cats=[...groups.physical,...groups.systems,'photos']
const records=Object.values(items)
const catalog=k=>records.filter(r=>r.id.split('/')[0]===k&&r.id.split('/').length===2)
const name=k=>items[k]?.title||titles[k]||'Entry unavailable'
const esc=(s='')=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(k,label=name(k))=>`<a href="#${esc(k)}">${esc(label)}</a>`
const readPref=(k,d)=>{try{return JSON.parse(localStorage.getItem('atlas.site.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('atlas.site.'+k,JSON.stringify(v))}catch{}}
const picks=readPref('media',{}),openNodes=new Set(readPref('tree',['physical','systems']))
let audit=false,current='',active,transition
function theme(t){
 root.dataset.theme=t
 $('#theme').textContent=t==='dark'?'☀':'☾'
 if(aux)aux.document.documentElement.dataset.theme=t
 save('theme',t)
}
theme(readPref('theme','light'))
$('#theme').onclick=()=>theme(root.dataset.theme==='light'?'dark':'light')
const phone=()=>innerWidth<=900
function indexShown(yes){
 root.classList.toggle('folded',!yes)
 if(!phone())save('folded',!yes)
}
indexShown(!phone()&&!readPref('folded',false))
$('#fold').onclick=()=>indexShown(false)
$('#unfold').onclick=()=>indexShown(root.classList.contains('folded'))
function trail(k){
 if(k==='home')return []
 const base=k.startsWith('guide/')?k:k.split('/')[0]
 const group=Object.keys(groups).find(g=>groups[g].includes(base))
 const ancestors=k.split('/').map((_,i,a)=>a.slice(0,i+1).join('/')).slice(0,-1).filter(p=>p!==group)
 return ['home',group,...ancestors].filter(Boolean)
}
function branches(k){
 if(groups[k])return groups[k].filter(p=>audit||p!=='guide/audit')
 if(cats.includes(k))return catalog(k).map(r=>r.id)
 const entry=items[k]
 return entry?.links.Blocks?.filter(id=>id.startsWith(k+'/'))||entry?.links.Sections||[]
}
function indexTree(reveal=false){
 if(reveal)trail(current).forEach(k=>openNodes.add(k))
 function row(k){
  const children=branches(k),open=openNodes.has(k),selected=k===current&&!(k==='guide/audit'&&!audit)
  const control=children.length?`<button aria-expanded="${open}" aria-label="Toggle ${esc(name(k))}" data-key="${k}">${open?'⌄':'›'}</button>`:'<span></span>'
  return `<li><div>${control}<a href="#${k}" ${selected?'aria-current="page"':''}>${esc(k==='home'?'Home':name(k))}</a></div>${open&&children.length?'<ul>'+children.map(row).join('')+'</ul>':''}</li>`
 }
 tree.innerHTML='<ul>'+['home','world-map',...directory,...(audit?['coverage']:[])].map(row).join('')+'</ul>'
 if(reveal)$('[aria-current]',tree)?.scrollIntoView({block:'nearest'})
}
tree.onclick=e=>{
 const k=e.target.dataset.key
 if(!k)return
 if(openNodes.has(k))openNodes.delete(k);else openNodes.add(k)
 save('tree',[...openNodes]);indexTree()
 $('button[data-key="'+k+'"]',tree)?.focus({preventScroll:true})
}
function slides(r){
 const result=[]
 if(r.art)result.push([r.art,r.caption||r.title+' · '+r.sub])
 if(r.photo)result.push([r.photo,items['photos/'+r.photo].caption])
 if(r.paths.length){
  result.push(['map',r.title+' · '+(r.context?'Surrounding blocks':'World Map, 1947')])
  if(!r.art)result.push(['close',r.title+' · Street detail'])
 }
 return result
}
dialog.onclose=()=>{if($('#light canvas'))sizing.unobserve($('#light canvas'));$('#light').replaceChildren()}
const activeKey=r=>slides(r).find(([k])=>k===picks[r.id])?.[0]||slides(r)[0]?.[0]
function media(r,size){
 const list=slides(r),key=activeKey(r),i=list.findIndex(([k])=>k===key)
 const art=images[key]?`<img alt="" src="${images[key]}">`:'<canvas aria-hidden="true"></canvas>'
 const simple=size==='small',light=size==='light'
 const buttons=list.length>1&&!simple?`<button class="prev" aria-label="Previous image" data-step="-1">‹</button><button class="next" aria-label="Next image" data-step="1">›</button><div class="dots">${list.map((_,n)=>`<button aria-label="Image ${n+1}" data-slide="${n}" aria-pressed="${n===i}"></button>`).join('')}</div>`:''
 return `<div class="media ${size}" data-record="${r.id}">${art}${!simple&&!light?`<button class="enlarge" aria-label="Enlarge image of ${esc(r.title)}"></button>`:''}${buttons}</div>${light?'<p>'+esc(list[i]?.[1])+'</p>':''}`
}
function drawImage(canvas){
 const box=canvas.parentElement,r=items[box.dataset.record]
 const w=box.clientWidth,h=box.clientHeight
 if(!w||!h)return
 canvas.width=w;canvas.height=h
 draw(canvas,r,frame(r,w,h,activeKey(r)==='close'),true)
}
const sizing=new ResizeObserver(entries=>{for(const {target} of entries)if(target.isConnected)drawImage(target)})
const visible=new IntersectionObserver(entries=>{
 for(const v of entries)if(v.isIntersecting){drawImage(v.target);sizing.observe(v.target);visible.unobserve(v.target)}
},{rootMargin:'120px'})
function hydrate(){
 for(const c of all('.media canvas'))if(!c.dataset.watched){c.dataset.watched=1;visible.observe(c)}
}
let swipe
document.addEventListener('touchstart',e=>{
 const box=e.target.closest('.media:not(.small)')
 swipe=box&&e.touches.length===1?{box,x:e.touches[0].clientX,y:e.touches[0].clientY}:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!swipe)return
 const {box,x,y}=swipe
 swipe=null
 const dx=e.changedTouches[0].clientX-x
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)*2){
  turn(items[box.dataset.record],dx<0?1:-1)
 }
},{passive:true})
function changeImage(r,i){
 const list=slides(r)
 picks[r.id]=list[(i+list.length)%list.length][0]
 save('media',picks)
 for(const m of all('#page .media'))if(m.dataset.record===r.id){
  if($('canvas',m))sizing.unobserve($('canvas',m))
  m.outerHTML=media(r,m.classList[1])
 }
 if($('#light canvas'))sizing.unobserve($('#light canvas'))
 if(dialog.open)$('#light').innerHTML=media(r,'light')
 hydrate()
}
function turn(r,n){changeImage(r,slides(r).findIndex(([k])=>k===activeKey(r))+n)}
dialog.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key))turn(active,e.key==='ArrowLeft'?-1:1)
}
function card(r,size='medium'){
 const small=size==='small'
 return `<article class="card ${size}" data-id="${r.id}">${media(r,size)}<a class="body" href="#${r.id}">
 <span class="tag">${esc(small?name(r.id.split('/')[0]):r.sub)}</span>
 <strong>${esc(r.title)}</strong>${small?'<small>'+esc(r.sub)+'</small>':''}<i>↗</i></a></article>`
}
const list=ids=>`<div class="list">${ids.map(k=>card(items[k],'small')).join('')}</div>`
function evidence(label='Evidence'){
 return audit?`<button class="note" data-color="${esc(label)}" data-evidence title="Open the evidence drawer">${esc(label)} ↗</button>`:''
}
function displayEvidence(){
 const r=items[current]
 if(!r||!audit)return
 const group=(title,html)=>`<details open><summary>${title}</summary>${html}</details>`
 const notes=Object.entries(r.notes).map(([k,v])=>`<p><b>${esc(k)}</b><br>${esc(v)}</p>`).join('')
 const refs=Object.entries(r.refs||{}).filter(([url])=>url.startsWith('https://')).map(([url,title])=>`<p><a target="_blank" rel="noopener" href="${esc(url)}">${esc(title)} ↗</a></p>`).join('')
 const [a,b]=r.compare||[]
 drawer.innerHTML=`<div class="cap">Evidence<button aria-label="Close evidence" onclick="drawer.hidden=true">×</button></div><h2>${esc(r.title)}</h2><code>${esc(r.id)}</code>
 ${group('Record',notes||'See the source entry.')}
 ${a&&b?group('Length in feet',`<table><thead><tr><th>Model</th><th>Historical</th><th>Δ</th></tr></thead><tbody><tr><td>${a}</td><td>${b}</td><td>${(a-b).toFixed(2)}</td></tr></tbody></table><p>Δ is model minus historical reading.</p>`):''}
 ${refs?group('Sources',refs):''}${link('guide/audit')}`
 drawer.hidden=false
}
function related(label,ids){
 if(label==='Calls'){
  const rows=data.visits.map(({route,from,to,track})=>card({...items[route],sub:from+' → '+to+' · Track '+track},'small'))
  return `<h2>Calls <small>${rows.length}</small></h2><div class="list">${rows.join('')}</div>`
 }
 return `<h2>${esc(label)} <small>${ids.length}</small></h2>${list(ids)}`
}
function mainCard(r){
 const facts=Object.entries(r.facts).filter(([,v])=>v!==undefined&&v!==null)
 const notes=[...new Set(Object.values(r.notes).filter(v=>['Probable','Inferred','Unknown','Confirmed'].includes(v)))]
 return `<article class="card large" data-id="${r.id}"><div class="lead">${media(r,'large')}
 <div class="intro"><span class="tag">${esc(name(r.id.split('/')[0]))}</span><h1>${esc(r.title)}</h1>
 <p>${esc(r.sub)}</p>
 <div class="extra">${facts.map(([k,v])=>`<div class="fact"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
 ${r.credit?`<a href="${esc(r.credit)}" target="_blank" rel="noopener">Photograph credit ↗</a>`:''}
 <div class="actions"><button data-map="inline">Map here</button><button data-map="float">Float map ↗</button>${evidence()}${notes.map(v=>evidence(v)).join('')}</div></div></div></div>
 </article>`
}
function detail(r){
 const sections=Object.entries(r.links).filter(([,ids])=>ids.length)
  .map(([label,ids])=>`<section class="related">${related(label,ids)}</section>`)
 return mainCard(r)+'<div id="slot"></div>'+sections.join('')
}
function home(){
 return `<section class="hero"><div><span class="tag">City guide &nbsp; / &nbsp; March 1947</span>
 <h1>Dallas Atlas</h1><p>Find your way through Dallas, from the steps of Union Terminal to the streetcars on Main Street.</p>
 <a class="primary" href="#world-map">Open World Map &nbsp; ↗</a></div>
 <a class="engine" href="#${sun}"><img alt="Sunbeam" src="${images[items[sun].art]}"><span>Southern Pacific &nbsp; · &nbsp; Sunbeam &nbsp; ↗</span></a></section>
 <div class="section"><h2>A first walk through Dallas</h2>${link('guide/read','How to read the Atlas →')}</div>
 <div class="grid">${[union,triple,main].map(k=>card(items[k])).join('')}</div>
 <h2>Browse the index</h2><div class="directory">${directory.map(group).join('')}</div>`
}
function group(k){
 return `<section><h3>${link(k)}</h3>${groups[k]?branches(k).map(p=>link(p)).join(''):'<p>'+descriptions[k]+'</p>'}</section>`
}
function groupPage(k){
 const examples={physical:[union,main,triple],systems:[sun,'routes/drt-1']}
 const links=branches(k).map(p=>link(p)).join('')
 return `<h1>${esc(name(k))}</h1><p>${descriptions[k]}</p><nav class="subjects" aria-label="${esc(name(k))}">${links}</nav>
 ${examples[k]?'<h2>Explore Dallas</h2>'+list(examples[k]):''}`
}
function collection(k){
 const rows=catalog(k),art=rows.some(r=>r.art)
 return `<div class="section"><h1>${esc(name(k))} <small>${rows.length}</small></h1>
 <label>Show on all &nbsp;<select id="bulk"><option value="">Individual views</option><option value="map">World Map</option>${art?`<option value="art">${k==='routes'?'Vehicle · front three-quarter':'Illustration or photograph'}</option>`:'<option value="close">Detail</option>'}</select></label></div>
 <div class="grid">${rows.map(r=>card(r)).join('')}</div>`
}
const essays={
 'guide/read':[
 ['Find a place','Search by name at the top of the page or open the index. Look under Physical world for a railroad, a street or a station. Look under Plans & systems for the routes that serve them. The line above a heading traces the way back through the index.'],
 ['Read a card','Small cards lead to entries. In a catalogue, choose the name to open the entry or the picture to see it enlarged. The dots below a picture mark other views.',[union]],
 ['Follow the map','Choose Map here for a look at the neighborhood. Float the World Map to keep it beside you as you turn the pages. Compare 1947 with 2026 by moving the divider.'],
 ['A closer look','Switch on Audit mode above to uncover hidden insights from the future.']
 ],
 'guide/audit':[
 ['Audit mode','Turn on Audit mode in the masthead to inspect records. Switch it off to close the drawer and return to ordinary reading.'],
 ['Read the marks','A green link opens the record. Amber marks probable or inferred readings. Red marks an unknown value. The words carry the meaning even without color.'],
 ['Compare a block','Open Houston – Record and choose Evidence. Read Model first, then Historical. The difference in feet is the model length minus the historical reading. Expand Record for the source sheet and confidence.',[main+'/S001']]
 ],
 'guide/system':[
 ['Tracks and services','The railroad belongs to the physical world. The route describes the service along it. A train calls at a station. Passengers use the station building and crews move the cars through the yard. Several services may travel over the same railroad.',[sun,union,'buildings/Union','yards/YD-001']],
 ['Streets and crossings','Intersections bound blocks. At the Triple Underpass three streets pass beneath the railroad. Follow a street to see its blocks.',[triple,main,main+'/S001']]
 ],
 'guide/words':[
 ['Block','The stretch of a street between two successive intersections.'],
 ['Explorable area','The ground open to exploration. City limits mark the municipal boundary.'],
 ['Railroad','A connected line of track. A branch leaves the main line and a spur serves a particular destination. In this guide, railroad is the usual word for a railway.'],
 ['Route','A service that carries passengers between places. Several routes may share one road or railroad.'],
 ['Station','A place where passengers board or leave a train. A terminal is a station where journeys begin or end.'],
 ['World Map','The map of Dallas in 1947. The comparison view bears its own year.'],
 ['Yard','A group of tracks where crews sort, store and prepare cars.']
 ]
}
function essay(k){
 const sections=essays[k]
 const diagrams=[
  [[sun,'Train','calls at',union,'Station'],[union,'Station','occupies','buildings/Union','Building'],[sun,'Train','uses','yards/YD-001','Yard']],
  [[triple,'Bridge','crosses',main,'Street'],[main,'Street','contains',main+'/S001','Block']]
 ]
 const diagram=i=>'<figure>'+diagrams[i].map(([a,label,verb,b,name])=>
  `<div>${link(a,label)}<span>${verb}</span>${link(b,name)}</div>`).join('')+'</figure>'
 return `<article class="essay"><h1>${name(k)}</h1><details><summary>On this page</summary>${sections.map(([title],i)=>`<a href="#${k}:${i}">${title}</a>`).join('')}</details>${sections.map(([title,text,ids],i)=>`<h2 id="part${i}">${title}</h2><p>${text}</p>${k==='guide/system'?diagram(i):''}${ids?list(ids):''}`).join('')}${audit&&k!=='guide/audit'?link('guide/audit'):''}</article>`
}
function inventory(){
 const row=({label,counts:c})=>`<tr><th>${esc(label)}</th><td>${c.identified}</td><td>${c.modeled}</td><td>${c.tested}</td><td>${c.verified}</td></tr>`
 return `<h1>Inventory coverage</h1><p>Review · ${data.coverage.review}</p>`+data.coverage.groups.map(g=>`<details class="report"><summary>${esc(g.name)}</summary><p>${esc(g.note)}</p>
 <table><thead><tr><th>Measure</th><th>Identified</th><th>Modeled</th><th>Tested</th><th>Verified</th></tr></thead><tbody>${g.rows.map(row).join('')}</tbody></table></details>`).join('')
}
function contents(){
 const k=current
 if(k==='coverage'&&audit)return inventory()
 if(items[k])return detail(items[k])
 if(k==='home')return home()
 if(k==='world-map')return '<h1>World Map</h1><div id="slot"></div><button class="bring" onclick="displayMap(&quot;page&quot;)">Bring map here</button>'
 if(k==='project'||k==='play')return `<article class="essay"><span class="tag">Site preview · ${k==='play'?'play.':''}dallas1947.com</span><h1>${name(k)}</h1><p>${k==='play'?'Closed beta access required.':'Project overview, development roadmap and closed beta access belong here.'}</p>${link('home','Return to the Atlas')}</article>`
 if(essays[k])return essay(k)
 if(groups[k])return groupPage(k)
 if(cats.includes(k))return collection(k)
 if(k==='search'){
  const q=input.value.toLowerCase().trim().replace(/^(rd-\d+|rr-\d+)-([a-z]\d+)$/, '$1/$2')
  const results=records.filter(r=>[r.title,r.sub,r.id].join(' ').toLowerCase().includes(q))
  return `<h1>Search <small>${results.length}</small></h1>${results.length?list(results.map(r=>r.id)):'<p>Try a street, train or building name.</p>'}`
 }
 return '<h1>Entry unavailable</h1>'+link('home')
}
function render(scroll=0){
 const [key,part]=location.hash.slice(1).split(':')
 current=({'game-map':'world-map',map:'world-map',places:'physical',ways:'physical',transport:'systems'})[key]||key||'home'
 if(current==='search')input.value=new URLSearchParams(location.hash.split(':')[1]).get('q')||''
 if(current==='coverage'&&!audit){current='home';history.replaceState({},'','#home')}
 if(dialog.open)dialog.close()
 if(['inline','page'].includes(mode))displayMap('closed')
 drawer.hidden=true
 drawer.replaceChildren()
 document.body.classList.toggle('game',current==='play')
 for(const a of all('header nav a'))a.classList.toggle('selected',a.hash==='#'+(['project','play'].includes(current)?current:'home'))
 document.title=name(current)+' · Dallas 1947'
 indexTree(true)
 visible.disconnect();sizing.disconnect()
 page.innerHTML=(trail(current).length&&!['play','project'].includes(current)?'<nav class="crumb">'+trail(current).map(k=>link(k)).join(' <span>›</span> ')+'</nav>':'')+contents()
 if(current==='world-map'&&!aux)displayMap('page')
 hydrate()
 window.scrollTo(0,scroll)
 if(essays[current]&&part&&/^\d+$/.test(part))$('#part'+part)?.scrollIntoView()
}
function mark(el){
 if(!el)return
 for(const [node,key] of [[el,'paper'],[$('.media',el),'picture'],[$('strong,h1',el),'title']])if(node)node.style.viewTransitionName=key
}
function navigate(hash,old,scroll=0,back=false){
 if(transition)transition.skipTransition()
 if(phone())indexShown(false)
 const source=old||(back?$('.card.large'):null)
 const key=source?.dataset.id
 function update(){
  if(!back){
   const index=old?all('.card',page).filter(el=>el.dataset.id===key).indexOf(old):0
   history.replaceState({y:scrollY,index},'')
   history.pushState({},'',hash)
  }
  render(scroll)
  const matches=all('.card',page).filter(el=>el.dataset.id===key)
  const dest=matches[back?history.state?.index||0:0]||matches[0]
  if(back&&dest&&!scroll)dest.scrollIntoView({block:'nearest'})
  const focus=back&&dest?$('.body',dest):$('h1',page)
  if(focus){if(!focus.href)focus.tabIndex=-1;focus.focus({preventScroll:true})}
  return dest
 }
 if(!key||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return update()
 mark(source)
 const t=transition=document.startViewTransition(()=>mark(update()))
 t.finished.finally(()=>{
  if(transition!==t)return
  for(const el of all('[style*="view-transition-name"]',page))el.style.viewTransitionName=''
  transition=null
 })
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]'),b=e.target.closest('button')
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();navigate(a.hash,a.closest('.card'));return}
 if(!b)return
 if(b.dataset.map){
  if(mode==='inline'&&b.dataset.map==='inline')displayMap('closed')
  else displayMap(b.dataset.map,items[current])
 }
 if(b.hasAttribute('data-evidence'))displayEvidence()
 const box=b.closest('.media')
 if(!box)return
 active=items[box.dataset.record]
 if(b.classList.contains('enlarge')){
  $('#light').innerHTML=media(active,'light');dialog.showModal();hydrate();return
 }
 if(b.dataset.step)turn(active,+b.dataset.step)
 else changeImage(active,+b.dataset.slide)
 const host=dialog.open?dialog:page
 const match=all('.media',host).find(m=>m.dataset.record===active.id)
 $(b.dataset.step?`[data-step="${b.dataset.step}"]`:`[data-slide="${b.dataset.slide}"]`,match)?.focus({preventScroll:true})
})
page.onchange=e=>{
 if(e.target.id!=='bulk'||!e.target.value)return
 for(const r of catalog(current)){
  const key=e.target.value==='art'?r.art:e.target.value
  if(slides(r).some(([k])=>k===key))picks[r.id]=key
 }
 save('media',picks);render(scrollY)
}
$('form').onsubmit=e=>{e.preventDefault();navigate('#search:q='+encodeURIComponent(input.value))}
$('#float').onclick=()=>displayMap(aux?'pop':'float',items[current]||target)
$('#audit').onclick=()=>{
 audit=!audit
 $('#audit').setAttribute('aria-checked',audit)
 root.classList.toggle('audit',audit)
 const inline=mode==='inline'
 render(scrollY)
 if(inline)displayMap('inline',items[current])
}
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='/'&&e.target!==input){e.preventDefault();input.focus()}
 if(e.key==='Escape'){
  if(!drawer.hidden)drawer.hidden=true
  else if(mode==='float')$('#mapClose').click()
  else if(phone())indexShown(false)
 }
})
history.scrollRestoration='manual'
window.onpopstate=e=>navigate(location.hash,null,e.state?.y||0,true)
render()
