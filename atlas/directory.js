let activeView,query='',returnY=0
function showBuildings(tab,key){
 const root=$('#buildingDirectory')
 activeView?.dispose();activeView=null
 root.replaceChildren()
 document.title='Atlas · Dallas 1947'
 if(tab!=='buildings')return
 const b=buildings.find(b=>b.key===key)
 const href=k=>(embedded?esc(document.baseURI.split('#')[0])+'#atlas/':'#')+'buildings'+(k?'/'+k:'')
 const plate=b=>'<img alt="" width="240" height="178" src="data:image/png;base64,'+b.plate+'">'
 root.onclick=e=>{
  if(e.target.closest('[data-union-station]'))return navigateAtlas('stations/ST-001')
  const a=e.target.closest('a[data-record]')
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  if(!b)returnY=scrollY
  if(!a.dataset.record&&streetPages.returnLink)return navigateAtlas(streetPages.returnLink)
  navigateAtlas('buildings'+(a.dataset.record?'/'+a.dataset.record:''))
 }
 if(!b){
  root.innerHTML='<div class="bhead"><div><h1>Buildings</h1></div></div><div class="resultCount" role="status"></div><div class="bgrid"></div>'
  const input=searchInput,sorted=buildings.slice().sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}))
  function filter(){
   query=input.value
   const phrase=normalize(query),terms=phrase.split(' ')
   const list=sorted.filter(b=>{
    const text=normalize([b.name,b.alias,b.address,b.displayYears,b.story].join(' '))
    return terms.every(t=>text.includes(t))
   })
   if(phrase){
    const nameMatch=b=>normalize(b.name+' '+b.alias).includes(phrase)
    list.sort((a,b)=>Number(nameMatch(b))-Number(nameMatch(a)))
   }
   $('.resultCount').textContent=list.length+' of '+buildings.length+' buildings'
   $('.bgrid').innerHTML=list.map(b=>website?`<article class="bcard" data-entity="buildings/${b.key}">${website.cards.media('buildings/'+b.key,'medium')}<a class="cardtext" data-record="${b.key}" href="${href(b.key)}"><h2>${esc(b.name)}</h2><p>${esc(b.address)}</p></a></article>`:'<a class="bcard" data-record="'+b.key+'" href="'+href(b.key)+'"><div class="bplate">'+plate(b)+'</div><div class="cardtext"><h2>'+esc(b.name)+'</h2><p>'+esc(b.address)+'</p></div></a>').join('')||'<div class="empty">No matching buildings. <button>Clear search</button></div>'
   if($('.empty button'))$('.empty button').onclick=()=>{input.value='';input.oninput();input.focus()}
  }
  searchMode('Search buildings','Search by name, street or year',query,()=>{
   returnY=0
   filter()
   window.scrollTo(0,0)
  })
  filter()
  if(returnY)requestAnimationFrame(()=>{if(!root.hidden&&root.contains($('.bgrid')))scrollTo(0,returnY)})
  return
 }
 document.title=b.name+' · Buildings · Dallas 1947'
 const controls=(label,pairs,selected=pairs[0][0])=>'<div class="switches" role="group" aria-label="'+label+'">'+pairs.map(([key,title])=>'<button data-mode="'+key+'" aria-pressed="'+(key===selected)+'">'+title+'</button>').join('')+'</div>'
 const link=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'
 const gps=b.pin.slice().reverse().map(v=>v.toFixed(6)).join(',')
 const google='https://www.google.com/maps?q='+gps+'&z=18'
 root.innerHTML='<a class="crumb" data-record="" href="'+(streetPages.returnLink?(embedded?'#atlas/':'#')+streetPages.returnLink:href(''))+'">← '+(streetPages.returnLink?'Back to street':'All buildings')+'</a>'+
 '<h1>'+esc(b.name)+' <span>'+esc((b.displayYears||'').replace(/^c\. /,''))+'</span></h1><div class="baddress">'+esc(b.address)+'</div>'+(b.key==='Union'?'<div class="rdLines"><button data-union-station>Station &amp; platforms ↗</button></div>':'')+evidenceLink(buildingEvidence(b))+'<p class="story">'+esc(b.story)+'</p>'+
 '<div class="widgets"><section class="buildingModel"><div class="tools">'+controls('Lighting',[['day','Day'],['night','Night']])+controls('Setting',[['solo','Isolated'],['block','On block']],'block')+'</div>'+
 '<div class="stage"><canvas tabindex="0" aria-label="3D view of '+esc(b.name)+'. Use arrows to orbit and plus or minus to zoom." aria-describedby="modelHint"></canvas>'+
 '<div class="detailBar">'+controls('Detail',[['high','High'],['medium','Medium'],['low','Low']])+'</div>'+
 '<div class="bzoom"><button data-mode="in" aria-label="Zoom in on building">+</button><button data-mode="out" aria-label="Zoom out from building">−</button><button data-mode="reset" aria-label="Reset building view">↺</button></div></div><p id="modelHint" class="hint">Drag to orbit · Scroll or pinch to zoom · Shift-drag to move vertically</p></section>'+
 '<section><div class="tools">'+controls('Map',[['game','World Map'],['google','Google Maps']])+'</div><div class="location"></div><p class="hint">'+link(google,'Open Google Maps')+'</p></section></div>'+
 '<h2 class="subhead">Reference gallery</h2><div class="gallery"></div><dialog id="photoZoom" aria-label="Reference photographs"><button class="photoClose" aria-label="Close photograph">×</button><img referrerpolicy="no-referrer"><div class="photoNav"><button aria-label="Previous photograph">‹</button><span aria-live="polite"></span><button aria-label="Next photograph">›</button></div><p></p></dialog>'
 const gallery=$('.gallery'),dialog=$('#photoZoom')
 const big=dialog.querySelector('img'),nav=dialog.querySelector('.photoNav')
 let current,touchX
 dialog.querySelector('.photoClose').onclick=()=>dialog.close()
 function display(photo){
  const options=[...gallery.querySelectorAll('button img')]
  if(!options.length){dialog.close();return}
  current=photo
  big.src=photo.src;big.alt=photo.alt
  dialog.querySelector('p').replaceChildren(photo.closest('figure').querySelector('a').cloneNode(true))
  nav.hidden=options.length<2
  nav.querySelector('span').textContent=(options.indexOf(photo)+1)+' / '+options.length
  if(!dialog.open)dialog.showModal()
 }
 function step(direction){
  const options=[...gallery.querySelectorAll('button img')]
  if(options.length>1)display(options[(options.indexOf(current)+direction+options.length)%options.length])
 }
 nav.firstElementChild.onclick=()=>step(-1)
 nav.lastElementChild.onclick=()=>step(1)
 dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 }
 big.ontouchstart=e=>{touchX=e.touches.length===1?e.touches[0].clientX:null}
 big.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-touchX
  if(touchX!==null&&Math.abs(dx)>55)step(dx<0?1:-1)
  touchX=null
 }
 for(const [url,caption,img,original=caption] of b.photos){
  const item=document.createElement('figure')
  item.innerHTML='<figcaption>'+link(url,caption)+'<br>'+evidenceLink({
   title:'Photograph · '+b.name,context:b.address,kind:'Photo record',basis:original,links:{[url]:b.refs[url]||original},
   why:'The photograph is linked to this building in the reference gallery. Its date may differ from the Atlas date.'
  },'Photo evidence')+'</figcaption>'
  if(img){
   const button=document.createElement('button'),photo=new Image()
   photo.alt=caption;photo.loading='lazy';photo.referrerPolicy='no-referrer'
   photo.onerror=()=>{
    button.remove();item.classList.add('external')
    if(dialog.open)display(current===photo?gallery.querySelector('button img'):current)
   }
   photo.src=img
   button.append(photo);item.prepend(button)
   button.onclick=()=>display(photo)
  }else item.classList.add('external')
  gallery.append(item)
 }
 if(!b.photos.length)gallery.previousElementSibling.hidden=gallery.hidden=true
 let mapScale=1
 function mapMode(mode){
  const target=$('.location')
  if(mode==='google')target.innerHTML='<iframe title="Current location" src="'+google+'&amp;output=embed" loading="lazy"></iframe>'
  else{
   target.innerHTML=buildingMap(b)+'<div class="bzoom" role="group" aria-label="Map zoom"><button aria-label="Zoom in on World Map">+</button><button aria-label="Zoom out from World Map">−</button><button aria-label="Reset World Map zoom">↺</button></div>'
   const layer=target.querySelector('svg > g'),[plus,minus,reset]=target.querySelectorAll('button')
   function zoom(next){
    mapScale=Math.max(1/3,Math.min(5,next))
    layer.setAttribute('transform','scale('+mapScale+')')
    layer.querySelector('g').setAttribute('font-size',Math.min(54,26/mapScale))
    plus.disabled=mapScale===5;minus.disabled=mapScale===1/3
   }
   plus.onclick=()=>zoom(mapScale*1.5)
   minus.onclick=()=>zoom(mapScale/1.5)
   reset.onclick=()=>zoom(1)
   const svg=target.querySelector('svg')
   svg.onwheel=e=>{e.preventDefault();zoom(mapScale*Math.exp(-e.deltaY*.002))}
   let start
   const span=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)
   svg.ontouchstart=e=>{start=e.touches.length===2?mapScale/Math.max(1,span(e.touches)):0}
   svg.addEventListener('touchmove',e=>{
    if(start&&e.touches.length===2){e.preventDefault();zoom(start*span(e.touches))}
   },{passive:false})
   zoom(mapScale)
  }
 }
 mapMode('game')
 function unavailable(){
  $('.stage canvas').outerHTML=plate(b)
  $('.buildingModel').classList.add('modelFallback')
  $('.bzoom').hidden=true;$('.detailBar').hidden=true
  $('.stage + .hint').textContent='Interactive view unavailable. Showing the architectural illustration.'
  for(const el of $$('.buildingModel button'))el.disabled=true
 }
 try{
  activeView=modelView($('.stage canvas'),b)
 }catch(error){console.error(error);unavailable()}
 for(const button of $$('[data-mode]'))button.onclick=()=>{
  const value=button.dataset.mode
  if(value==='google'||value==='game')mapMode(value)
  else{
   activeView.change(value)
   $('.stage').classList.toggle('dark',value==='night'||value!=='day'&&$('.stage').classList.contains('dark'))
  }
  if(button.hasAttribute('aria-pressed'))for(const el of button.parentNode.children)el.setAttribute('aria-pressed',el===button)
 }
}
function buildingMap(b){
 // Same north-up feet projection and survey paths as the Atlas map.
 const [lon,lat]=b.pin,x=(lon+96.7998)*93684/.3048,y=(32.7776-lat)*110906/.3048
 const paths=[],labels=new Map()
 for(const item of city.objects){
  if(!['building','street','park','rail'].includes(item.type))continue
  const [l,t,r,d]=item.box
  if(l>x+1600||r<x-1600||d<y-1600||t>y+1600)continue
  const street=item.type==='street'
  for(const path of item.paths){
   const points=path.map(([u,v])=>[Math.round(u-x),Math.round(v-y)])
   const line=street||item.type==='rail'
   paths.push('<path d="M'+points.join('L')+(line?'':'Z')+'" fill="'+(line?'none':item.type==='park'?'#b4c79e':'#c5b79b')+'" stroke="'+(street?'#fffcf5':'#a6987d')+'" stroke-width="'+(street?item.width||48:2)+'"/>')
   if(!street||!item.name||item.name==='Street')continue
   const [u,v]=points[0],[U,V]=points.at(-1),len=Math.hypot(U-u,V-v)
   if(len<120)continue
   const h=Math.max(.15,Math.min(.85,-(u*(U-u)+v*(V-v))/(len*len))),X=u+h*(U-u),Y=v+h*(V-v)
   const distance=Math.hypot(X,Y)
   if(distance>2150||distance>=labels.get(item.name)?.distance)continue
   const angle=(Math.atan2(V-v,U-u)*180/Math.PI+270)%180-90
   labels.set(item.name,{distance,text:'<text transform="translate('+X+' '+Y+') rotate('+angle+')" dy=".34em">'+esc(item.name)+'</text>'})
  }
 }
 return '<svg role="img" aria-label="'+esc(b.name)+' on the 1947 World Map" viewBox="-525 -525 1050 1050" preserveAspectRatio="xMidYMid '+(website?'meet':'slice')+'"><g>'+paths.join('')+'<g fill="#364c44" font-size="26" text-anchor="middle">'+[...labels.values()].map(v=>v.text).join('')+'</g></g><path fill="#a33420" stroke="white" stroke-width="6" d="M0 0Q-48-58-48-87A48 48 0 1 1 48-87Q48-58 0 0Z"/><circle cy="-87" r="16" fill="white"/></svg>'
}
