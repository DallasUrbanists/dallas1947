// Census-first comparison. Deliberately independent of the game camera,
// geometry and progress checks. Atlas coordinates are local feet.
function openCensusPilot(){
 const modal=$('#censusPilot')
 if(modal.dataset.ready){modal.showModal();return}
 modal.dataset.ready='true'
 modal.addEventListener('keydown',e=>e.stopPropagation())
 modal.addEventListener('click',e=>e.stopPropagation())
 const el=id=>modal.querySelector('#cp'+id)
 const layerNames=['Scan','Raw','Fit','Final']
 const layers=['Census scan','Traced lines','GIS adjustment','1947 estimate']
 const colors=['#645745','#b33416','#1446b4','#006047']
 const notes=[
  'Follow Elm, Main and Commerce from the eastern edge of Downtown. The 1945 aerial and earlier block study refine the Deep Ellum approaches. Bopp and Canton are print names pending date checks.',
  'The Fitzhugh, Collett and Munger crossings repeat across five streets. Compare the paper grid with the surviving intersections, then check the Prairie alignment in the estimate.',
  'The print still shows a railway. D43 dates work at Hall to January 31 and the first track removal to March 3. Keep the March 2 rail corridor and omit the expressway. The paper seam interrupts Ross and San Jacinto. Their connections and all crossing grades remain open.'
 ]
 el('Areas').innerHTML=censusPilot.map((g,i)=>'<button data-area="'+i+'">'+g.title+'</button>').join('')
 el('Layers').innerHTML=layers.map((s,i)=>'<label style="--cp:'+colors[i]+'"><input type="checkbox" '+(i===0||i===3?'checked':'')+'>'+s+'</label>').join('')
 const stage=el('Stage'),paper=el('Scan'),view=el('View'),rail=el('Line'),base=makeBasemap()
 const checks=[...el('Layers').querySelectorAll('input')]
 let area=0,zoom=1,x=0,y=0,drag=null,frame=0
 function scan(){
  if(!modal.open||!checks[0].checked)return
  const [l,t,w,h]=censusPilot[area].box
  const k=paper.width/w/.3048
  const c=paper.getContext('2d')
  c.setTransform(k,0,0,k,-l*.3048*k,-t*.3048*k)
  c.clearRect(l*.3048,t*.3048,w*.3048,h*.3048)
  const corners=[[l,t],[l+w,t],[l+w,t+h],[l,t+h]].map(p=>p.map(a=>a*.3048))
  const sheets=base.pilot(c,corners,k)
  el('Paper').textContent=sheets.length?'D301  /  Sheet '+sheets.join(' + '):'Loading Census sheets…'
 }
 base.ready(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(scan)})
 function position(){
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  const [,,a,b]=censusPilot[area].box
  const s=Math.min(w/a,h/b)*zoom
  const constrain=(v,limit)=>Math.max(-limit,Math.min(limit,v))
  x=constrain(x,Math.max(0,(a*s-w)/2))
  y=constrain(y,Math.max(0,(b*s-h)/2))
  stage.style.width=a*s+'px';stage.style.height=b*s+'px'
  stage.style.transform='translate('+((w-a*s)/2+x)+'px,'+((h-b*s)/2+y)+'px)'
  el('Less').disabled=zoom<=1
  el('More').disabled=zoom>=10
  el('Scale').textContent=Math.round(70/s)+' ft'
 }
 function magnify(z,u=0,v=0){
  const next=Math.max(1,Math.min(10,z))
  x=u+(x-u)*next/zoom;y=v+(y-v)*next/zoom
  zoom=next;position()
 }
 function change(){
  layerNames.forEach((key,i)=>{
   const node=el(key)
   node.style.opacity=checks[i].checked?(i===0&&checks.slice(1).some(c=>c.checked)?.65:1):0
   node.classList.toggle('off',!checks[i].checked)
  })
  el('Paper').hidden=!checks[0].checked
  el('Empty').hidden=checks.some(c=>c.checked)
  scan()
 }
 function selectRun(i){
  const g=censusPilot[area],item=g.runs[i]
  rail.value=String(i)
  stage.querySelectorAll('[data-run]').forEach(p=>p.classList.toggle('muted',!!item&&Number(p.dataset.run)!==i))
  el('Note').textContent=item?item.prior+'. '+(item.name==='Hall'?'Work at the underpass began January 31 (D43). The marker locates the approximate crossing. Extent of construction and access are unresolved.':item.rail?'Dashed line marks an estimated corridor. Service and grade unknown.':
    item.ties+' control points on this run. '+(item.gis.length?'Additional GIS matches '+item.gis.join(', ')+'. ':'')+
    'Paired ink at '+item.edges+'% of samples. This tests print quality only.'):notes[area]
 }
 function choose(i){
  area=i
  const g=censusPilot[i],[l,t,w,h]=g.box
  el('Areas').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  el('Stats').textContent=g.runs.length+' traces  /  '+g.controls+' controls  /  '+g.before+' → '+g.after+' ft RMS'
  rail.innerHTML='<option value="-1">All traces</option>'+g.runs.map((r,j)=>'<option value="'+j+'">'+esc(r.name)+'</option>').join('')
  paper.width=Math.round(w/2.25);paper.height=Math.round(h/2.25)
  for(const [j,key] of layerNames.entries()){
   if(!j)continue
   const svg=el(key)
   svg.setAttribute('viewBox',[l,t,w,h].join(' '))
   svg.innerHTML=g.runs.map((r,n)=>{
    const pts=r[key.toLowerCase()]
    const work=key==='Final'&&r.name==='Hall'
     ? '<circle cx="2123" cy="-7677" r="88" fill="#f9bd57" stroke="#6a3400" stroke-width="18"/><text x="2280" y="-7740" fill="#542c10" stroke="#fff9ed" stroke-width="34" paint-order="stroke" font-size="155" font-weight="bold">Hall works</text>':''
    return '<g data-run="'+n+'"><title>'+esc(r.name)+'</title><polyline vector-effect="non-scaling-stroke" fill="none" stroke="'+colors[j]+'" stroke-width="'+[0,3,3,3.5][j]+'" '+(r.rail?'stroke-dasharray="8 5"':'')+' points="'+pts.join(' ')+'"/>'+work+'</g>'
   }).join('')
  }
  zoom=1;x=y=0
  stage.classList.add('instant');position();void stage.offsetWidth;stage.classList.remove('instant')
  if(stage.animate&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   stage.animate([{opacity:.1},{opacity:1}],{duration:270})
  selectRun(-1);change()
 }
 el('Areas').onclick=e=>{if(e.target.dataset.area!==undefined)choose(+e.target.dataset.area)}
 el('Layers').onchange=change
 rail.onchange=()=>selectRun(+rail.value)
 el('Less').onclick=()=>magnify(zoom/1.6)
 el('More').onclick=()=>magnify(zoom*1.6)
 el('Reset').onclick=()=>magnify(1)
 el('Close').onclick=()=>modal.close()
 view.onwheel=e=>{
  e.preventDefault()
  const r=view.getBoundingClientRect()
  magnify(zoom*Math.exp(-.002*e.deltaY),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 }
 view.onpointerdown=e=>{
  if(e.target.closest('button')||drag)return
  drag=[e.pointerId,e.clientX,e.clientY,x,y,e.target.closest('[data-run]')]
  view.setPointerCapture(e.pointerId);stage.classList.add('instant')
 }
 view.onpointermove=e=>{
  if(drag&&drag[0]===e.pointerId){x=drag[3]+e.clientX-drag[1];y=drag[4]+e.clientY-drag[2];position()}
 }
 view.onpointerup=e=>{
  if(!drag||drag[0]!==e.pointerId)return
  if(Math.hypot(e.clientX-drag[1],e.clientY-drag[2])<5)selectRun(+(drag[5]?.dataset.run??-1))
  drag=null;stage.classList.remove('instant')
 }
 view.onpointercancel=()=>{drag=null;stage.classList.remove('instant')}
 view.onkeydown=e=>{
  const step={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]}[e.key]
  if(step){e.preventDefault();x+=step[0];y+=step[1];position()}
 }
 new ResizeObserver(position).observe(view)
 modal.showModal();choose(0)
}
