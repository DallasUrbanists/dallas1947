// Standalone card pictures. Store stable subject and slide IDs, never DOM positions.
function createAtlasCards(entries,read,save){
 const roles={vehicle:'Vehicle · front three-quarter',portrait:'Building illustration',photo:'Photograph',plan:'Plan',map:'World Map',detail:'Detail'}
 const sets=new Map(),picks=read('pictures',{})||{},failed=new Set()
 function add(key,role,render,caption,link='',id=role){
  if(!entries.has(key))return
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push({role,id,caption:caption||entries.get(key).title+' · '+roles[role],render,link})
 }
 const image=src=>()=>`<img loading="lazy" alt="" src="${esc(src)}">`
 // North-up locator plates use the same survey points as the World Map.
 const surroundings=city.worldFeatures.filter(o=>o.box&&['water','street','rail','building','park'].includes(o.type))
 // Place readable, upright names near the closest point on each road.
 function streetNames(roads,footprints){
  const blocks=[[323,0,360,40],[135,238,225,267]]
  const names=new Set(),options=[]
  for(const [name,path] of roads){
   if(!name)continue
   const width=12+name.length*10
   for(let j=1;j<path.length;j++){
    const [x,y]=path[j-1],dx=path[j][0]-x,dy=path[j][1]-y
    const length=Math.hypot(dx,dy)
    if(length<width)continue
    const cos=dx/length,sin=dy/length
    const near=(180-x)*cos+(133-y)*sin
    const w=(width*Math.abs(cos)+24*Math.abs(sin))/2
    const h=(width*Math.abs(sin)+24*Math.abs(cos))/2
    for(const shift of [0,-45,45,-90,90,-135,135]){
     const d=Math.min(length-width/2,Math.max(width/2,near+shift))
     const cx=Math.round(x+cos*d),cy=Math.round(y+sin*d)
     if(cx-w<5||cx+w>355||cy-h<5||cy+h>262)continue
     // Test against the road's axes so a diagonal facade leaves its street clear.
     if(footprints.some(poly=>{
      const along=poly.map(([a,b])=>(a-cx)*cos+(b-cy)*sin)
      const across=poly.map(([a,b])=>(b-cy)*cos-(a-cx)*sin)
      return Math.min(...along)<width/2+4&&Math.max(...along)>-width/2-4&&
       Math.min(...across)<15&&Math.max(...across)>-15
     }))continue
     options.push({name,cx,cy,angle:Math.round(Math.atan2(sin,cos)*180/Math.PI)+(cos<0?180:0),
      box:[cx-w,cy-h,cx+w,cy+h],score:Math.hypot(cx-180,cy-133)})
    }
   }
  }
  let labels=''
  for(const {name,cx,cy,angle,box} of options.sort((a,b)=>a.score-b.score)){
   const id=name.replace(/^[NSEW] /,'').replace(/ (St|Ave|Blvd)$/,'')
   if(names.has(id)||blocks.some(([l,t,r,b])=>box[0]<r&&box[2]>l&&box[1]<b&&box[3]>t))continue
   names.add(id)
   blocks.push(box)
   labels+=`<text transform="translate(${cx} ${cy}) rotate(${angle})" y="6">${esc(name)}</text>`
   if(names.size===4)break
  }
  return labels
 }
 function locator(paths,color='#ad412e',building=false){
  const points=paths.flat()
  if(!points.length)return ''
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys)
  const [width,height]=building?[360,267]:[600,246]
  const u=building?Math.max(1.85,(right-left)/258,(bottom-top)/175):Math.max(2.4,(right-left)/490,(bottom-top)/191)
  const x=(right+left-width*u)/2,y=(top+bottom-height*u)/2
  const xy=p=>[Math.round((p[0]-x)/u),Math.round((p[1]-y)/u)]
  const d=path=>{
   const pts=[]
   for(const p of path){
    const q=xy(p),last=pts.at(-1)
    if(!last||Math.abs(last[0]-q[0])+Math.abs(last[1]-q[1])>2)pts.push(q)
   }
   return pts.length>1?'M'+pts.join('L'):''
  }
  const roads=[]
  const layers={street:'',rail:'',building:'',water:'',park:''}
  for(const o of surroundings){
   const [a,b,c,e]=o.box
   if(c<x||e<y||a>x+width*u||b>y+height*u||u>12&&o.type==='building'||u>45&&o.type==='street'&&o.width<65)continue
   for(const p of o.paths){
    layers[o.type]+=d(p)
    if(building&&o.type==='street')roads.push([o.label,p.map(xy)])
   }
  }
  const ink=esc(color||'#ad412e'),lines=paths.map(d).filter(Boolean),line=lines.join('')
  const pin=p=>{const [cx,cy]=xy(p);return `<circle cx="${cx}" cy="${cy}" r="${line?7:12}" fill="${ink}" stroke="white" stroke-width="3"/>`}
  if(building){
   // Compact names on locator cards leave space for neighboring streets.
   // Keep the full canonical names on the interactive World Map.
   const labels=streetNames(roads.map(([name,path])=>[
    name?.replace(/ (Street|Avenue|Road|Boulevard)$/,''),path
   ]),paths.map(p=>p.map(xy)))
   const highlight=line?lines.map(part=>`<path d="${part}Z" fill="${ink}" stroke="#fffdf6" stroke-width="2"/>`).join(''):pin(points[0])
   return `<svg class="buildingLocator" viewBox="0 0 360 267" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
    <rect x="-600" y="-400" width="1560" height="1067" fill="#e8e7d6"/>
    <path d="${layers.park}" fill="#cddcb6"/><path d="${layers.building}" fill="#d4d1bb"/>
    <g fill="none"><path d="${layers.water}" stroke="#90bcbf" stroke-width="7"/><path d="${layers.street}" stroke="#fffdf6" stroke-width="${Math.min(22,48/u)}"/>
    <path d="${layers.rail}" stroke="#b2a690" stroke-width="2"/></g>
    ${highlight}<g fill="#164740" stroke="#fffdf6" stroke-width="5" paint-order="stroke" text-anchor="middle" style="font:600 18px system-ui">${labels}</g>
    <path d="M340 10l-7 21 7-5 7 5Z" fill="#164740"/></svg>`
  }
  return `<svg viewBox="0 0 600 246" aria-hidden="true" fill="none" stroke-linecap="round">
   <rect width="600" height="246" fill="#e8e7d6"/><path d="${layers.park}" fill="#cddcb6"/><path d="${layers.building}" fill="#d4d1bb"/>
   <path d="${layers.water}" stroke="#90bcbf" stroke-width="7"/><path d="${layers.street}" stroke="#fffdf6" stroke-width="${Math.max(1.4,Math.min(14,48/u))}"/>
   <path d="${layers.rail}" stroke="#b2a690" stroke-width="2"/><path d="${line}" stroke="white" stroke-width="9"/><path d="${line}" stroke="${ink}" stroke-width="5"/>
   ${pin(points[0])}${line?pin(points.at(-1)):''}<path d="M574 18l-7 21 7-5 7 5Z" fill="#164740"/></svg>`
 }
 for(const r of map.routes){
  const key='routes/'+pamphletId(r.service||r)
  const record=entries.get(key)
  if(!record)continue
  add(key,'vehicle',record.image,record.title+' · '+r.mode+' · Dallas 1947')
  if(r.paths?.length)add(key,'map',()=>locator(r.paths,r.color),r.from+' – '+r.to+' · World Map, 1947')
 }
 const objects=new Map(city.objects.map(o=>[String(o.id),o]))
 for(const b of buildings){
  const key='buildings/'+b.key
  add(key,'portrait',entries.get(key).image,b.name+' · '+b.address)
  const paths=b.objects.flatMap(id=>objects.get(String(id))?.paths||[])
  const pin=[(b.pin[0]+96.7998)*93684/.3048,(32.7776-b.pin[1])*110906/.3048]
  add(key,'map',()=>locator(paths.length?paths:[[pin]],'#be3929',true),b.address+' · World Map, 1947')
  for(const [url,caption,src] of b.photos)if(src?.startsWith('data:'))add(key,'photo',image(src),caption,url,'photo:'+url)
 }
 for(const f of unionRegister.facilities){
  const key=f.tab+'/'+f.id
  const plan=t=>()=>facilityPages.plan(f,t,true).replace('class="utPlan"','class="planPlate"')
  if(f.tab==='stations')add(key,'portrait',entries.get('buildings/Union').image,'Dallas Union Terminal · Houston Street')
  add(key,'plan',plan(null),f.name+' · North to the left')
  if(f.tab==='yards')add(key,'map',()=>locator(unionRegister.tracks.map(t=>t.path)))
  for(const t of unionRegister.tracks)add(key+'/'+t.id,'plan',plan(t))
 }
 for(const b of bridgeRegister){
  const key='bridges/'+b.id
  add(key,'plan',()=>b.valley?terrainPages.figure(b.range):bridgePages.plan(b))
  add(key,'map',()=>locator([[b.center]]))
 }
 for(const o of terrainPages.records){
  add('terrain/'+o.id,'plan',()=>terrainPages.figure(o.range))
  add('terrain/'+o.id,'map',()=>locator(city.objects.find(o=>o.name==='Trinity River').paths,'#246b85'))
 }
 for(const r of railRegister.lines){
  const key='railroads/'+r.id
  add(key,'map',()=>railPages.preview(r))
  add(key,'detail',()=>railPages.preview(r,r.parts[0]),r.name+' · '+r.parts[0].role)
  for(const t of r.parts)add(key+'/'+t.suffix,'map',()=>railPages.preview(r,t))
 }
 const prints=new Map()
 customElements.define('atlas-street-print',class extends HTMLElement{
  connectedCallback(){
   const canvas=document.createElement('canvas')
   canvas.width=1080;canvas.height=675
   this.replaceChildren(canvas)
   prints.get(this.dataset.print).draw(canvas).catch(()=>{this.textContent='Map unavailable'})
  }
 })
 for(const k of entries.keys())if(k.startsWith('streets/')){
  const [,id,block]=k.split('/')
  if(id.startsWith('progress-')&&!streetPages.drafts().find(d=>d.id===id)?.rows.length)continue
  add(k,'map',()=>streetPages.preview(id,block))
  if(!block)add(k,'detail',()=>streetPages.preview(id,null,true))
  for(const layer of streetPages.layers(id,block)){
   const {audit,source,partial}=layer
   const role=audit?'modernMap':'print-'+source.id
   const token=k+'/'+role
   roles[role]=source.title
   prints.set(token,layer)
   const caption=entries.get(k).title+' · '+source.title+(partial?' · Partial coverage':'')+' · '+source.credit
   add(k,role,()=>'<atlas-street-print data-print="'+token+'"></atlas-street-print>',caption,source.url)
  }
 }
 function slides(key){return (sets.get(key)||[]).filter(s=>!failed.has(s.id)&&(s.role!=='modernMap'||atlasAudit.on))}
 function active(key,list=slides(key)){return list.find(s=>s.id===picks[key])||list[0]}
 function media(key,size){
  const list=slides(key),slide=active(key,list)
  if(!slide)return ''
  const i=list.indexOf(slide),light=size==='light',small=size==='small'
  const label=esc(entries.get(key).title)
  const building=size==='large'&&key.startsWith('buildings/')
  const live=building&&slide.role==='portrait'
  const frame=live?'':`<span class="artwork" aria-hidden="true">${slide.render()}</span>`
  const chevron='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2.5 10.5 8 5 13.5"/></svg>'
  // Keep the selection in view and taper the ends toward offscreen slides.
  const offset=Math.max(0,Math.min(i-3,list.length-7))
  const dots=list.slice(offset,offset+7).map((s,n)=>{
   const j=n+offset
   const distance=list.length>5?Math.abs(i-j):0
   const scale=distance>=4 ? .5 : distance===3 ? .65 : distance===2 ? .85 : 1
   return `<button style="--scale:${scale}" data-slide="${j}" aria-label="${building&&s.role==='portrait'?'3D model':roles[s.role]} · ${j+1} of ${list.length}" aria-pressed="${i===j}"></button>`
  }).join('')
  return `<div class="pictures ${size}" data-pictures="${key}" data-role="${slide.role}">
   ${live?`<button class="enlarge modelExpand" aria-label="Enlarge illustration of ${label}" title="Enlarge illustration"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4"/></svg></button>`:small||light?frame:`<button class="enlarge" aria-label="Enlarge ${label} · ${i+1} of ${list.length}">${frame}</button>`}
   ${small||list.length<2?'':`<button class="previous" data-step="-1" aria-label="Previous picture">${chevron}</button><button class="next" data-step="1" aria-label="Next picture">${chevron}</button><div class="pictureDots">${dots}</div>`}
   ${light?`<p aria-live="polite">${esc(slide.caption)} ${slide.link?`<a href="${esc(slide.link)}" target="_blank" rel="noopener">Source ↗</a>`:''}</p>`:''}
  </div>`
 }
 const box=document.createElement('dialog')
 box.id='pictureViewer'
 box.setAttribute('aria-label','Picture gallery')
 box.innerHTML='<button class="pictureClose" aria-label="Close gallery">×</button><section></section>'
 document.body.append(box)
 let origin
 box.querySelector('button').onclick=()=>box.close()
 box.onclick=e=>{if(e.target===box)box.close()}
 box.onclose=()=>{
  box.querySelector('section').replaceChildren()
  origin?.querySelector('.enlarge')?.focus({preventScroll:true})
  origin=null
 }
 function update(key){
  for(const node of document.querySelectorAll('[data-pictures="'+key+'"]')){
   const size=node.classList[1],focus=node.contains(document.activeElement)?document.activeElement:null
   const keep=focus?.matches('[data-slide]')?'[aria-pressed=true]':focus?'.'+focus.className:null
   const holder=document.createElement('template')
   holder.innerHTML=media(key,size)
   const next=holder.content.firstElementChild
   if(!next)continue
   node.replaceChildren(...next.childNodes)
   node.dataset.role=next.dataset.role
   if(keep)node.querySelector(keep)?.focus({preventScroll:true})
  }
 }
 function choose(key,step,index){
  const list=slides(key)
  const i=index??(list.indexOf(active(key,list))+step+list.length)%list.length
  if(!list[i])return
  picks[key]=list[i].id
  save('pictures',picks)
  update(key)
 }
 document.addEventListener('error',e=>{
  const key=e.target.closest?.('[data-pictures]')?.dataset.pictures
  if(!key||!e.target.isConnected)return
  const slide=active(key)
  if(!slide)return
  if(slide.role==='photo')failed.add(slide.id)
  else if(!picks[key])return
  delete picks[key]
  save('pictures',picks);update(key)
 },true)
 let start,swiped
 // Suppress the click synthesized by a swipe only until the next gesture.
 document.addEventListener('pointerdown',()=>{swiped=null},true)
 document.addEventListener('touchstart',e=>{
  const node=e.target.closest('.pictures:not(.small)')
  start=node&&e.touches.length===1?{node,at:e.timeStamp,x:e.touches[0].clientX,y:e.touches[0].clientY}:null
 },{passive:true})
 document.addEventListener('touchend',e=>{
  if(!start)return
  const {node,x,y,at}=start,touch=e.changedTouches[0]
  start=null
  const dx=touch.clientX-x
  const dy=touch.clientY-y
  // Some touch browsers consume the first click after a horizontal fling.
  // Dispatch a single short, stationary tap and suppress its synthetic click.
  const picture=e.target.closest('button.enlarge')
  if(picture&&e.cancelable&&!e.touches.length&&e.timeStamp-at<450&&Math.hypot(dx,dy)<9){
   e.preventDefault()
   swiped=null
   picture.click()
   return
  }
  if(Math.abs(dx)<42||Math.abs(dx)<=Math.abs(dy))return
  swiped=node
  setTimeout(()=>swiped=null,320)
  choose(node.dataset.pictures,dx<0?1:-1)
 },{passive:false})
 document.addEventListener('touchcancel',()=>{start=null},{passive:true})
 document.addEventListener('click',e=>{
  const node=e.target.closest('.pictures:not(.small)')
  if(!node||e.target.closest('a'))return
  e.preventDefault();e.stopPropagation()
  if(node===swiped)return
  const key=node.dataset.pictures,b=e.target.closest('button')
  if(b?.matches('.enlarge')){
   origin=node
   box.querySelector('section').innerHTML=media(key,'light')
   box.showModal()
  }else if(b?.hasAttribute('data-slide'))choose(key,0,+b.dataset.slide)
  else if(b?.dataset.step)choose(key,+b.dataset.step)
 },true)
 document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  const node=box.open?box.querySelector('.pictures'):e.target.closest('.pictures:not(.small)')
  if(node){e.preventDefault();e.stopPropagation();choose(node.dataset.pictures,e.key==='ArrowLeft'?-1:1)}
 },true)
 function toolbar(parent,category){
  const ids=[...sets.keys()].filter(k=>entries.get(k).parent===category)
  if(!ids.some(k=>slides(k).length>1))return
  const options=Object.keys(roles).filter(role=>ids.some(k=>slides(k).some(s=>s.role===role)))
  const bar=document.createElement('div')
  bar.className='pictureTools'
  bar.innerHTML=`<label>Pictures <select aria-label="Set all pictures"><option value="">Choose for all…</option>${options.map(r=>`<option value="${r}">${roles[r]}</option>`).join('')}<option value="reset">Reset to defaults</option></select></label><span role="status"></span>`
  bar.querySelector('select').onchange=e=>{
   e.stopPropagation()
   const role=e.target.value
   if(!role)return
   let count=0
   for(const k of ids){
    const slide=slides(k).find(s=>s.role===role)
    if(role==='reset')delete picks[k]
    else if(slide)picks[k]=slide.id
    else continue
    count++
    update(k)
   }
   save('pictures',picks)
   bar.querySelector('span').textContent=count+' '+(count===1?'picture':'pictures')+' set'
   e.target.value=''
  }
  parent.before(bar)
 }
 // Keep the model mounted beside the carousel overlay. Slide changes replace
 // the overlay's children only, leaving WebGL, camera and input state intact.
 function buildingMedia(card,model){
  const gallery=card.querySelector('.pictures')
  const panel=document.createElement('div')
  panel.className='buildingMedia'
  gallery.before(panel)
  panel.append(model,gallery)
 }
 function summary(key,heading){
  const card=document.createElement('article')
  card.className='mainCard'
  card.dataset.entity=key
  card.innerHTML=media(key,'large')+'<div class="cardFacts"></div>'
  heading.before(card)
  card.lastChild.append(heading)
  return card.lastChild
 }
 function timetable(p){
  const key='routes/'+p.id
  const leaf=p.face.querySelector('.print'),heading=leaf.querySelector('h1')
  const body=summary(key,heading)
  const r=p.active
  const carrier=r.companies.map(c=>linesCatalog.carriers[c]).join(', ')
  body.insertAdjacentHTML('afterbegin',`<div class="cardType">${esc(r.group)} · ${esc(carrier)}</div>`)
  body.insertAdjacentHTML('beforeend',`<p>${esc(r.points[0])} → ${esc(r.points.at(-1))}</p>`)
  const head=leaf.querySelector('header')
  if(head)head.before(body.parentNode)
 }
 function destination(el){
  const d=el?.dataset
  return d&&(d.go||d.facility||d.rr||d.link||el.hash?.slice(1))
 }
 function catalog(root){
  for(const card of root.querySelectorAll('.rdCard:not([data-entity])')){
   const key=destination(card.querySelector('h2 button'))?.split('/').slice(0,2).join('/')
   if(!sets.has(key))continue
   card.dataset.entity=key
   card.firstElementChild.outerHTML=media(key,'medium')
  }
  const related='.rdLines[role=group] [data-go],.biRecord [data-go],.rrDetails .rdLines [data-rr],.utLayout .rdLines [data-facility],.brLayout .rdLines [data-link]'
  for(const el of root.querySelectorAll('.rdPlace,.serviceLink,.utName button,'+related)){
   if(el.dataset.entity||el.closest('.mainCard'))continue
   const path=destination(el)
   const key=path?.startsWith('routes/')?path.split('/').slice(0,2).join('/'):path
   if(!sets.has(key))continue
   if(el.matches(related))el.classList.add('relatedCard')
   el.dataset.entity=key
   el.querySelector('img')?.remove()
   el.insertAdjacentHTML('afterbegin',media(key,'small'))
  }
 }
 const observer=new MutationObserver(records=>{
  for(const record of records)if(record.addedNodes.length)catalog(record.target)
 })
 function mount(key,restore){
  observer.disconnect()
  const entry=entries.get(key)
  const root=document.querySelector('body>main>section:not([hidden]):not(#webPage)')
  if(!root||!entry||paper)return
  const group=root.querySelector('.bgrid,#routeCards,#rdCards,#rrCards,#brCards,#trCards,.utRows')
  if(group){
   if(!group.matches('.utRows')){
    root.querySelector('.pictureTools')?.remove()
    toolbar(group,key)
   }
   observer.observe(group,{childList:true})
  }else if(root.matches('.ut')&&root.querySelector('.rdCard'))toolbar(root.querySelector('.rdCard'),key)
  if(sets.has(key)){
   const heading=root.querySelector('.rdHeading,h1')
   if(heading&&!heading.closest('.mainCard')){
    const body=summary(key,heading)
    if(key.startsWith('buildings/')){
     buildingMedia(body.parentNode,root.querySelector('.buildingModel'))
     for(const node of root.querySelectorAll(':scope>.baddress,:scope>.story,:scope>.rdLines,:scope>.claimBadge'))body.append(node)
    }else if(root.querySelector('.utBoard')){
     const calls=root.querySelectorAll('.utRows article')
     const count=new Set([...calls].map(c=>c.querySelector('.utName button').dataset.facility.split('/')[1])).size
     const track=key.split('/')[2]?entry.title+' · ':''
     body.insertAdjacentHTML('beforeend',`<p>${track}${esc(root.querySelector('.utBoard h2').textContent)} · ${count} ${count===1?'service':'services'}</p>`)
    }else if(heading.matches('h1')){
     const description=body.parentNode.nextElementSibling
     if(description?.matches('p'))body.append(description)
    }else if(key.split('/').length===3){
     body.insertAdjacentHTML('beforeend',`<p>${esc(entry.title)}</p>`)
    }else if(entry.subtitle&&entry.subtitle!==entry.title&&!heading.textContent.includes(entry.subtitle)){
     body.insertAdjacentHTML('beforeend',`<p>${esc(entry.subtitle)}</p>`)
    }
   }
  }
  if(restore&&history.state?.board&&root.querySelector('.utFilters')){
   const [day,kind]=root.querySelectorAll('.utFilters select')
   ;[day.value,kind.value]=history.state.board
   day.onchange()
  }
  catalog(root)
 }
 function refreshStreetMaps(){
  const keys=new Set([...document.querySelectorAll('[data-pictures^="streets/"]')].map(n=>n.dataset.pictures))
  for(const key of keys)update(key)
 }
 return {media,toolbar,sets,box,mount,timetable,refreshStreetMaps}
}
