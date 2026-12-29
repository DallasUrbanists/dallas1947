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
  const a=e.target.closest('a[data-record]')
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  if(!b)returnY=scrollY
  navigateAtlas('buildings'+(a.dataset.record?'/'+a.dataset.record:''))
 }
 if(!b){
  root.innerHTML='<div class="bhead"><div><div class="overline">Downtown Dallas &nbsp; / &nbsp; March 1947</div><h1>Buildings</h1></div><label class="bsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" aria-label="Search buildings" placeholder="Search by name, street or year"></label></div><div class="resultCount" role="status"></div><div class="bgrid"></div>'
  const input=$('.bsearch input'),sorted=buildings.slice().sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}))
  input.value=query
  function filter(){
   query=input.value
   const terms=normalize(query).split(' ')
   const list=sorted.filter(b=>{
    const text=normalize([b.name,b.alias,b.address,b.years,b.about].join(' '))
    return terms.every(t=>text.includes(t))
   })
   $('.resultCount').textContent=list.length+' of '+buildings.length+' buildings'
   $('.bgrid').innerHTML=list.map(b=>'<a class="bcard" data-record="'+b.key+'" href="'+href(b.key)+'"><div class="bplate">'+plate(b)+'</div><div class="cardtext"><h2>'+esc(b.name)+'</h2><p>'+esc(b.address)+'</p></div></a>').join('')||'<div class="empty">No matching buildings. <button>Clear search</button></div>'
   if($('.empty button'))$('.empty button').onclick=()=>{input.value='';filter();input.focus()}
  }
  input.oninput=()=>{returnY=0;filter()};filter()
  if(returnY)requestAnimationFrame(()=>{if(!root.hidden&&root.contains(input))scrollTo(0,returnY)})
  return
 }
 document.title=b.name+' · Buildings · Dallas 1947'
 const controls=(label,pairs)=>'<div class="switches" role="group" aria-label="'+label+'">'+pairs.map(([key,title],i)=>'<button data-mode="'+key+'" aria-pressed="'+!i+'">'+title+'</button>').join('')+'</div>'
 const link=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'
 const gps=b.pin.slice().reverse().map(v=>v.toFixed(6)).join(',')
 const google='https://www.google.com/maps?q='+gps+'&z=18'
 root.innerHTML='<a class="crumb" data-record="" href="'+href('')+'">← All buildings</a>'+
 '<h1>'+esc(b.name)+' <span>'+esc(b.years||'Year unconfirmed')+'</span></h1><div class="baddress">'+esc(b.address)+'</div><p class="story">'+esc(b.about)+'</p>'+
 '<div class="widgets"><section><div class="tools">'+controls('Lighting',[['day','Day'],['night','Night']])+controls('Setting',[['solo','Isolated'],['block','On block']])+'</div>'+
 '<div class="stage">'+plate(b)+'<canvas tabindex="0" aria-label="3D model of '+esc(b.name)+'. Use arrows to orbit and plus or minus to zoom."></canvas>'+
 '<div class="bzoom"><button data-mode="in" aria-label="Zoom in on building">+</button><button data-mode="out" aria-label="Zoom out from building">−</button><button data-mode="reset" aria-label="Reset model view">↺</button></div></div><p class="hint">Drag to orbit · Scroll or pinch to zoom · Shift-drag to move vertically</p></section>'+
 '<section><div class="tools">'+controls('Map',[['game','Game map'],['google','Google Maps']])+'</div><div class="location"></div><p class="hint">Approximate location · '+link(google,'Open Google Maps')+'</p></section></div>'+
 '<h2 class="subhead">Reference gallery</h2><div class="gallery"></div><dialog id="photoZoom"><button aria-label="Close photograph">×</button><img><p></p></dialog>'+
 '<h2 class="subhead">Sources &amp; further reading</h2><ul class="sources">'+Object.entries(b.refs).map(([url,label])=>'<li>'+link(url,label)+'</li>').join('')+'</ul>'
 const gallery=$('.gallery'),dialog=$('#photoZoom')
 dialog.querySelector('button').onclick=()=>dialog.close()
 for(const [url,caption,img] of b.photos){
  const item=document.createElement('figure')
  item.innerHTML='<figcaption>'+link(url,caption)+'</figcaption>'
  if(img){
   const button=document.createElement('button'),photo=new Image()
   photo.alt=caption;photo.loading='lazy';photo.referrerPolicy='no-referrer'
   photo.onerror=()=>{button.remove();item.classList.add('external')}
   photo.src=img
   button.append(photo);item.prepend(button)
   button.onclick=()=>{
    const big=dialog.querySelector('img')
    big.src=photo.src;big.alt=caption
    dialog.querySelector('p').innerHTML=link(url,caption);dialog.showModal()
   }
  }else item.classList.add('external')
  gallery.append(item)
 }
 if(!b.photos.length)gallery.textContent='No individually identified photograph is available.'
 function mapMode(mode){
  const target=$('.location')
  if(mode==='google')target.innerHTML='<iframe title="Approximate current location" src="'+google+'&amp;output=embed" loading="lazy"></iframe>'
  else target.innerHTML=buildingMap(b)
 }
 mapMode('game')
 function unavailable(){
  $('.stage canvas').hidden=true;$('.bzoom').hidden=true
  $('.stage + .hint').textContent='Interactive model unavailable. Showing the architectural illustration.'
  for(const el of $$('.widgets section:first-child button'))el.disabled=true
 }
 try{
  activeView=modelView($('.stage canvas'),b)
  $('.stage img').hidden=true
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
 const paths=[],labels=[],seen=new Set()
 for(const item of city.objects){
  if(!['building','street','park','rail'].includes(item.type))continue
  const [l,t,r,d]=item.box
  if(l>x+800||r<x-800||d<y-660||t>y+660)continue
  const street=item.type==='street'
  for(const path of item.paths){
   const points=path.map(([u,v])=>[Math.round(u-x),Math.round(v-y)])
   const line=street||item.type==='rail'
   paths.push('<path d="M'+points.join('L')+(line?'':'Z')+'" fill="'+(line?'none':item.type==='park'?'#b4c79e':'#c5b79b')+'" stroke="'+(street?'#fffcf5':'#a6987d')+'" stroke-width="'+(street?item.width||48:2)+'"/>')
   if(!street||!item.name||item.name==='Street'||seen.has(item.name))continue
   const [u,v]=points[0],[U,V]=points.at(-1),len=Math.hypot(U-u,V-v)
   if(len<120)continue
   const h=Math.max(.15,Math.min(.85,-(u*(U-u)+v*(V-v))/(len*len))),X=u+h*(U-u),Y=v+h*(V-v)
   if(Math.abs(X)>460||Math.abs(Y)>445)continue
   const angle=(Math.atan2(V-v,U-u)*180/Math.PI+270)%180-90
   labels.push('<text transform="translate('+X+' '+Y+') rotate('+angle+')" dy="9">'+esc(item.name)+'</text>')
   seen.add(item.name)
  }
 }
 return '<svg role="img" aria-label="'+esc(b.name)+' on the 1947 game map" viewBox="-525 -525 1050 1050" preserveAspectRatio="xMidYMid slice">'+paths.join('')+'<g fill="#364c44" font-size="26" text-anchor="middle">'+labels.join('')+'</g><path fill="#a33420" stroke="white" stroke-width="6" d="M0 0Q-48-58-48-87A48 48 0 1 1 48-87Q48-58 0 0Z"/><circle cy="-87" r="16" fill="white"/></svg>'
}

