// Evidence states: outside, unresolved, paired with GIS, repeated print.
// All coordinates (including fitted endpoints) are atlas feet.
function citySegment(r,fit=true){
 const i=fit&&r[1]===2?9:3
 return r.slice(i,i+4)
}
function censusPath(rows,fit=true){
 return rows.map(r=>{
  const [a,b,c,d]=citySegment(r,fit)
  return 'M'+a+' '+b+'L'+c+' '+d
 }).join('')
}
function openStreetAtlas(){
 const dialog=$('#streetAtlas')
 if(dialog.open)return
 dialog.showModal()
 if(dialog.dataset.ready)return
 dialog.dataset.ready='yes'
 const get=k=>dialog.querySelector('#sa'+k)
 const map=get('Map'),paper=get('Paper'),vec=get('Lines'),base=makeBasemap()
 const sheets=get('Sheet'),fit=get('Adjust')
 const colors=['#645e56','#a95300','#074fa1','#006445']
 const labels=['Context','Review','GIS match','Print estimate']
 const checks=labels.map((_,i)=>get(i))
 const rows=cityScans.flatMap(g=>g.rows)
 let W,H,x,y,s,home,active,selected,frame,animation,drag
 const sheet=r=>r[0]===17?13:r[0]
 sheets.innerHTML='<option value="0">All 16 sheets</option>'+cityScans.map(g=>'<option value="'+g.sheet+'">Sheet '+g.sheet+(g.sheet===13?' · both plates':'')+'</option>').join('')
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 function queue(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 base.ready(queue)
 function draw(){
  if(!dialog.open||!s)return
  const left=x-W/(2*s),top=y-H/(2*s),right=left+W/s,bottom=top+H/s
  vec.setAttribute('viewBox',[left,top,W/s,H/s].join(' '))
  const k=Math.min(2,window.devicePixelRatio||1)
  if(get('Scan').checked){
   if(paper.width!==Math.round(W*k)||paper.height!==Math.round(H*k)){
    paper.width=Math.round(W*k);paper.height=Math.round(H*k)
   }
   const ctx=paper.getContext('2d')
   const density=s*k/.3048
   ctx.setTransform(density,0,0,density,-left*s*k,-top*s*k)
   ctx.clearRect(left*.3048,top*.3048,W/s*.3048,H/s*.3048)
   const corners=[[left,top],[right,top],[right,bottom],[left,bottom]].map(p=>p.map(v=>v*.3048))
   base.pilot(ctx,corners,Math.max(.07,density))
  }
  const feet=80/s
  get('Scale').textContent=feet>=5280?(feet/5280).toFixed(1)+' mi':Math.round(feet)+' ft'
 }
 function move(a,b,z){
  cancelAnimationFrame(animation)
  const start=performance.now(),from=[x,y,s]
  function tick(now){
   const t=reduced()||!from[2]?1:Math.min(1,Math.max(0,(now-start)/330))
   const f=t*t*(3-2*t)
   x=t===1?a:from[0]+(a-from[0])*f
   y=t===1?b:from[1]+(b-from[1])*f
   s=t===1?z:from[2]*Math.pow(z/from[2],f)
   queue()
   if(t<1)animation=requestAnimationFrame(tick)
  }
  tick(start)
 }
 function zoom(f,u=0,v=0){
  const next=Math.max(.001,Math.min(2,s*f))
  move(x+u*(1/s-1/next),y+v*(1/s-1/next),next)
 }
 function inspect(r){
  selected=r
  get('Highlight').setAttribute('d',r?censusPath([r],fit.checked):'')
  get('Note').textContent=r?'Sheet '+sheet(r)+' · '+labels[r[1]]+' · '+Math.round(Math.hypot(r[3]-r[5],r[4]-r[6]))+' ft on print · '+r[2]+'% paired ink. '+[
   'Outside the working city limits. Context only.',
   'Uncertain line or boundary crossing. Held out of the estimate.',
   'Modern reference '+r[7]+' (GIS '+r[8]+'). Historical name and dates remain open.',
   'Repeated parallel block faces support a provisional street. No surviving alignment selected.'
  ][r[1]]:sheets.value==='13'?'Both parts of sheet 13 lie beyond the March 2 study mask. Context lines are shown for inspection.':'Select a line for evidence. Counts represent fragments. Gaps and crossing grades remain open.'
 }
 function refresh(){
  for(let i=0;i<4;i++)get('Group'+i).style.opacity=checks[i].checked?1:0
  paper.style.opacity=get('Scan').checked?.64:0
  if(selected&&!checks[selected[1]].checked)inspect(null)
  queue()
 }
 function choose(){
  const page=Number(sheets.value)
  active=page?cityScans[page-1].rows:rows
  const counts=[]
  for(let i=0;i<4;i++){
   const group=active.filter(r=>r[1]===i)
   counts.push(group.length)
   get('Count'+i).textContent=group.length.toLocaleString('en-US')
   get('Group'+i).setAttribute('d',censusPath(group,fit.checked))
  }
  if(page&&!counts[2]&&!counts[3]){
   checks[0].checked=!!counts[0];checks[1].checked=!!counts[1]
  }
  const xx=active.flatMap(r=>[r[3],r[5]]),yy=active.flatMap(r=>[r[4],r[6]])
  const l=Math.min(...xx),t=Math.min(...yy),w=Math.max(...xx)-l,h=Math.max(...yy)-t
  home=[l+w/2,t+h/2,.92*Math.min(W/w,H/h)]
  get('Total').textContent=(counts[2]+counts[3]).toLocaleString('en-US')+' provisional · '+active.length.toLocaleString('en-US')+' detected'
  inspect(null);refresh();move(...home)
  if(vec.animate&&!reduced())vec.animate([{opacity:.1},{opacity:1}],{duration:330})
 }
 function resize(){
  W=map.clientWidth;H=map.clientHeight
  if(dialog.open&&W&&H)queue()
 }
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.target!==map)return
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(delta){move(x+delta[0]*90/s,y+delta[1]*90/s,s);e.preventDefault()}
 }
 dialog.onclick=e=>e.stopPropagation()
 get('Close').onclick=()=>dialog.close()
 get('Plus').onclick=()=>zoom(1.8)
 get('Minus').onclick=()=>zoom(1/1.8)
 get('Fit').onclick=()=>move(...home)
 sheets.onchange=choose
 fit.onchange=()=>{
  const group=get('Group2')
  group.setAttribute('d',censusPath(active.filter(r=>r[1]===2),fit.checked))
  if(group.animate&&!reduced())group.animate([{opacity:0},{opacity:checks[2].checked?1:0}],{duration:250})
  inspect(selected)
 }
 for(const box of [...checks,get('Scan')])box.onchange=refresh
 map.onwheel=e=>{
  e.preventDefault()
  const b=map.getBoundingClientRect()
  zoom(Math.exp(-.003*e.deltaY),e.clientX-b.left-W/2,e.clientY-b.top-H/2)
 }
 map.onpointerdown=e=>{
  if(drag||e.target.closest('button'))return
  cancelAnimationFrame(animation)
  drag=[e.pointerId,e.clientX,e.clientY,x,y];map.setPointerCapture(e.pointerId)
 }
 map.onpointermove=e=>{
  if(!drag||drag[0]!==e.pointerId)return
  x=drag[3]-(e.clientX-drag[1])/s;y=drag[4]-(e.clientY-drag[2])/s;queue()
 }
 map.onpointercancel=()=>{drag=null}
 map.onpointerup=e=>{
  if(!drag||drag[0]!==e.pointerId)return
  const click=Math.hypot(e.clientX-drag[1],e.clientY-drag[2])<5
  drag=null
  if(!click)return
  const rect=map.getBoundingClientRect(),u=x+(e.clientX-rect.left-W/2)/s,v=y+(e.clientY-rect.top-H/2)/s
  let found=null,distance=11/s
  for(const r of active){
   if(!checks[r[1]].checked)continue
   const [a,b,c,d]=citySegment(r,fit.checked),m=c-a,n=d-b
   const f=Math.min(1,Math.max(0,((u-a)*m+(v-b)*n)/(m*m+n*n)))
   const z=Math.hypot(a+f*m-u,b+f*n-v)
   if(z<distance){distance=z;found=r}
  }
  inspect(found)
  if(found&&s<.092)move(u,v,.12)
 }
 new ResizeObserver(resize).observe(map)
 resize();sheets.value='8';choose()
}
