const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const tramMix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
const cityDisplay={outline:city.outline,unnamed:[]}
const groups={limits:'Dallas city limits',shade:'Shade outside Dallas',street:'Streets',building:'Buildings',
 water:'Waterways',park:'Parks & grounds',rail:'Rail infrastructure',labels:'Place names',route:'Transit',focus:'Transit-focus'}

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
 const days=['Fri · Feb 28','Sat · Mar 1','Sun · Mar 2']
 const kind=f=>f.mode||({street:'Street',building:'Building',water:'Waterway',park:'Park & grounds',rail:'Railway',stop:'Transit stop',place:'Place'})[f.type]
 const go=(f,title=f.name,detail='')=>button('data-go="'+f.n+'"',esc(title)+(detail?'<small>'+esc(detail)+'</small>':''))
 const time=t=>{const h=Math.floor(t/3600)%24
  return (h%12||12)+':'+String(Math.floor(t/60)%60).padStart(2,'0')+(h<12?' am':' pm')+(t>=86400?' +1 day':'')}
 function schedule(r,s){
  const board=r.days[day],offset=s?board.calls[s.ordinal]:0
  return '<details class="times"><summary>Departures · '+days[day]+'</summary><div class="gmDates">'+
    days.map((label,i)=>button('data-day="'+i+'" aria-pressed="'+(i===day)+'"',label)).join('')+'</div>'+
    '<div class="departures">'+board.starts.map(t=>'<span>'+time(t+offset)+'</span>').join('')+'</div></details>'
 }
 function describe(f){
  const head='<strong>'+esc(kind(f))+'</strong><h2>'+esc(f.name)+'</h2>'
  if(f.type==='route')return head+'<p>'+esc(f.from)+' → '+esc(f.to)+'</p>'+
   '<p>'+(f.feet/5280).toFixed(2)+' mi · '+Math.round(f.days[day].duration/60)+' min</p>'+schedule(f)+
   '<strong>Stops</strong><p class="terminal">'+esc(f.from)+'</p>'+f.calls.map(s=>go(s)).join('')+
   '<p class="terminal">'+esc(f.to)+'</p>'
  if(f.type==='stop')return head+f.platform.members.map(s=>go(s.parent,'View route '+s.parent.name,'To '+s.parent.to)+schedule(s.parent,s)).join('')
  const photos=city.photos.map((p,i)=>p.site===f.n?button('data-photo="'+i+'"',esc(p.title)+' ↗'):'').join('')
  return head+(f.address?'<p>'+esc(f.address)+'</p>':'')+photos
 }
 function closeMenu(){
  menu.hidden=true
  control('layers').setAttribute('aria-expanded',false)
 }
 function clear(){
  if(selected)fade()
  closeMenu();info.hidden=tip.hidden=true;input.value='';selected=null;queue()
 }
 function panel(html){
  closeMenu();info.innerHTML=close+html;info.hidden=false;info.scrollTop=0
 }
 function pick(f,fly=true){
  if(!f)return
  const layer=f.type==='place'?'labels':f.type==='stop'?'route':f.type
  if(!visible[layer]){visible[layer]=true;sync()}
  if(focus&&f.regional){visible.focus=false;sync()}
  fade();selected=f;input.value='';tip.hidden=true
  panel(describe(f))
  if(f.type==='route')move(fit([f],true),530)
  else if(f.type==='stop')move(target(f.center,Math.max(1.35,scale),viewport(true)),490)
  else if(fly){
   const view=fit([f],true)
   move(target(f.center,Math.min(view[2],f.type==='place' ? .04:1.1),viewport(true)))
  }else queue()
 }
 function search(){
  const q=normalize(input.value)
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
 input.oninput=search
 input.onkeydown=e=>{if(e.key==='Enter')info.querySelector('[data-go]')?.click()}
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
  const {go,gm,photo,day:d}=b.dataset
  if(go!=null)return pick(items[go])
  if(photo!=null)return showPhoto(+photo)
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
 return {resize,pickSite:n=>pick(items[n])}
}

const picture=$('#picture')
const map=openMap()
function page(tab){
 for(const b of $$('[data-tab]')){
  const active=b.dataset.tab===tab
  b.setAttribute('aria-pressed',active)
  $('#'+b.dataset.tab).hidden=!active
 }
 if(tab==='game-map')map.resize()
 window.scrollTo(0,0)
}
for(const b of $$('[data-tab]'))b.onclick=()=>page(b.dataset.tab)
const photoImage=p=>'<img alt="'+esc(p.subject+' · '+p.title)+'" src="data:image/jpeg;base64,'+p.image+'">'
function showPhoto(i){
 const p=city.photos[i]
 $('article').innerHTML=photoImage(p)+'<h2 id="caption">'+esc(p.title)+'</h2><p>'+esc(p.subject)+' · '+esc(p.date)+'</p>'+
  '<small><a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+esc(p.credit)+'</a> · <a href="https://creativecommons.org/licenses/'+p.license+'/3.0/" target="_blank" rel="noopener">CC '+p.license.toUpperCase()+' 3.0</a></small>'+
  '<button class="locate">Show on Game map →</button>'
 $('.locate').onclick=()=>{picture.close();page('game-map');map.pickSite(p.site)}
 picture.showModal()
}
$('#gmGallery').innerHTML=city.photos.map((p,i)=>'<button class="gmPhoto" data-photo="'+i+'">'+photoImage(p)+
 '<span><b>'+esc(p.title)+'</b><small>'+esc(p.subject+' · '+p.date)+'</small></span></button>').join('')
$('#gmGallery').onclick=e=>{
 const b=e.target.closest('[data-photo]')
 if(b)showPhoto(+b.dataset.photo)
}
function leave(){
 if(window.parent!==window)window.parent.postMessage('dallas1947:close-atlas','*')
 else location.href='../'
}
$('#back').onclick=e=>{e.preventDefault();leave()}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented||picture.open)return
 e.preventDefault();leave()
})
page(location.hash==='#photos'?'photos':'game-map')
