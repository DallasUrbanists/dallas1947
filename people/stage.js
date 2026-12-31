const el=id=>document.getElementById(id)
let canvas,ctx,W,H,unit,ground,angle=0,clip='idle',time=0,focus=-1,run=false,back,drag
const roles=['Player · Suit','Beret','Scarf','Felt hat','Ruth','Motorman']
const notes=['Player & passenger','Pedestrian & rider','Pedestrian & rider','Pedestrian & rider','Skillern’s · standing','PCC 620 · seated']
const cards=roles.map((name,id)=>{
 const opt=document.createElement('option');opt.value=id;opt.textContent=name;el('lineup').append(opt)
 const card=document.createElement('div');card.className='card'
 card.innerHTML='<button class="name"><b>0'+(id+1)+'</b>'+name+'<span>'+notes[id]+'</span><em>↗</em></button><div class="stage"><canvas aria-label="'+name+' · Poly Molly on left, MakeHuman on right"></canvas></div><div class="legend"><b>Poly Molly</b><b>MakeHuman</b></div>'
 el('grid').append(card)
 const view=card.querySelector('canvas')
 card.querySelector('button').onclick=()=>{el('lineup').value=focus===id?-1:id;select()}
 view.onpointerdown=e=>{drag=[e.clientX,angle];view.setPointerCapture(e.pointerId)}
 view.onpointermove=e=>{if(drag){angle=mod(drag[1]+(e.clientX-drag[0])*.55,360);frame()}}
 view.onlostpointercapture=()=>{drag=null;refresh()}
 return {id,card,view}
})
const car=sedan(1),tram=buildTram()
function seat(height){
 const a=new Batch()
 for(let x of [-.192,.192])for(let z of [-.14,.14])a.block(x,height/2,z,.039,height,.039,'363f40')
 for(let j=0;j<5;j++)a.block(0,height-.018,j*.088-.175,.51,.036,.081,'865332')
 return a
}
const stools=new Map()
function stool(height){
 const key=Math.round(height*1000)
 if(!stools.has(key))stools.set(key,seat(height))
 return stools.get(key)
}
let pixels,depth,detail=false
// Orthographic depth buffer keeps scale fixed across the row, including on software-only browsers.
function draw(mesh,cx,yaw=0,off=0,haze=0,shadow=false){
 const {p,c}=mesh,s=sin(yaw),co=cos(yaw)
 for(let i=0;i<p.length;i+=9){
  let ax=p[i]*co+p[i+2]*s,ay=p[i+1]+off,az=p[i+2]*co-p[i]*s
  let bx=p[i+3]*co+p[i+5]*s,by=p[i+4]+off,bz=p[i+5]*co-p[i+3]*s
  let dx=p[i+6]*co+p[i+8]*s,dy=p[i+7]+off,dz=p[i+8]*co-p[i+6]*s
  if(shadow){ax+=ay*.21;bx+=by*.21;dx+=dy*.21;ay=-az*.12;by=-bz*.12;dy=-dz*.12;az=bz=dz=-.9}
  const u=bx-ax,v=by-ay,w=bz-az,r=dx-ax,t=dy-ay,h=dz-az
  const nx=v*h-w*t,ny=w*r-u*h,nz=u*t-v*r
  if(Math.abs(nz)<1e-9)continue
  const x=cx+unit*ax,y=ground-unit*ay
  const x0=Math.max(0,Math.ceil(Math.min(x,x+u*unit,x+r*unit))),x1=Math.min(W-1,Math.floor(Math.max(x,x+u*unit,x+r*unit)))
  const y0=Math.max(0,Math.ceil(Math.min(y,y-v*unit,y-t*unit))),y1=Math.min(H-1,Math.floor(Math.max(y,y-v*unit,y-t*unit)))
  if(x1<x0||y1<y0)continue
  const f=.72+.45*Math.max(0,(-.53*nx+.64*ny+.56*nz)*Math.sign(nz)/Math.sqrt(nx*nx+ny*ny+nz*nz))
  const col=j=>Math.min(255,Math.round(c[i+j]*f*255*(1-haze)+[232,224,203][j]*haze))
  const color=shadow?0xffa8b2b7:0xff000000|col(0)|col(1)<<8|col(2)<<16
  const inv=1/(unit*nz)
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){
   const a=((xx-x)*t+(yy-y)*r)*inv,b=(-(xx-x)*v-(yy-y)*u)*inv
   if(a<-.00001||b<-.00001||a+b>1.00001)continue
   const z=az+a*w+b*h,k=yy*W+xx
   if(z>=depth[k]){depth[k]=z;pixels[k]=color}
  }
 }
}
function background(action){
 W=canvas.width;H=canvas.height
 const d=W/canvas.clientWidth
 unit=Math.min(H/2.16,W/2.12)*el('zoom').value/100
 ground=H*.5+unit*(.98+(action==='sit'?-.12:0)+.46*(1-100/el('zoom').value))
 if(detail){
  unit=Math.min(H/1.15,W/1.74)
  ground=H*.5+unit*(action==='sit'?1.14:1.44)
 }
 const mode=el('scene').value
 const grad=ctx.createLinearGradient(0,0,0,H)
 grad.addColorStop(0,'#e6dfce');grad.addColorStop(.77,'#f6f1e7');grad.addColorStop(1,'#d2cabb')
 ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 const buf=ctx.getImageData(0,0,W,H);pixels=new Uint32Array(buf.data.buffer);depth=new Float32Array(W*H)
 if(mode!=='studio'){
  depth.fill(-100);draw(facade,W/2,0,0,.42)
  depth.fill(-100)
  if(mode==='auto')draw(car,W/2,PI/2,-.115,.33)
  if(mode==='tram')draw(tram,W/2+unit*5.55,PI/2,-.115,.35)
  ctx.putImageData(buf,0,0)
  ctx.fillStyle='#c4bba8';ctx.fillRect(0,ground-.014*unit,W,H)
  ctx.fillStyle='#f3e8d3';ctx.fillRect(0,ground-.014*unit,W,3*d)
 }else{
  ctx.font='bold '+Math.round(12*d)+'px system-ui';ctx.textBaseline='middle'
  for(let i=0;i<=16;i++){
   const y=ground-unit*i*.1524
   ctx.fillStyle=i===0?'#928771':i%2?'#57452314':'#57452332';ctx.fillRect(0,y,W,i?d:2*d)
   if(focus>=0&&!(i%2)){ctx.fillStyle='#655c4d';ctx.fillText(i/2+' ft',9*d,y-10*d)}
  }
 }
 back=ctx.getImageData(0,0,W,H);dirty=false
}

function frame(){
 const yaw=angle*PI/180
 for(const entry of cards){
  const {id,view,card}=entry
  if(card.hidden||!view.clientWidth||!view.clientHeight)continue
  canvas=view;ctx=canvas.getContext('2d')
  const action=id===5?'sit':id===4?'idle':clip
  const d=Math.min(focus>=0?1.7:1.35,devicePixelRatio*1.25,1700/view.clientWidth)
  const w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
  if(!entry.base||canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h;background(action);entry.base={back,unit,ground,depth}
  }
  W=w;H=h;({back,unit,ground,depth}=entry.base)
  const img=new ImageData(new Uint8ClampedArray(back.data),W,H)
  pixels=new Uint32Array(img.data.buffer);depth.fill(-100)
  const choice=+el('wardrobe').value
  const v=id>=4?0:choice<0?(id===0?2:0):choice
  const models=pair(id,v,action,time)
  const scale=id>=4?1:[1,.983,1.023,1.007,.971,1.016][v]
  models.forEach((m,k)=>{
   const x=W*(k?.75:.25)
   draw(m,x,yaw,0,0,true)
   if(action==='sit')draw(stool((k?.463*[1,.965,.993,.943,.947,1][id]:[.61,.56,.61,.55,0,.61][id])*scale),x,yaw)
   draw(m,x,yaw)
  })
  ctx.putImageData(img,0,0)
 }
 el('time').value=time*1000/duration()
}
function duration(){return focus===5?cast[5].clips.sit_desk.duration:focus===4?cast[4].clips.idle.duration:suit.clips[clip].duration}
function refresh(){
 for(const {id,card} of cards){
  card.hidden=focus>=0&&id!==focus
  card.querySelector('em').textContent=focus<0?'↗':'×'
 }
 cards.forEach(e=>e.base=null)
 el('grid').className=focus>=0?'single':''
 el('detail').setAttribute('aria-pressed',String(detail))
 const pose=focus===5?'sit':focus===4?'idle':clip
 for(const b of document.querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',String(b.dataset.v===pose||Number(b.dataset.v)===angle))
 for(const b of el('poses').children)b.disabled=focus>=4
 el('wardrobe').disabled=focus>=4
 el('help').textContent=focus>=4?notes[focus]+' · Fixed game pose':focus>=0?'Select the name to return · Drag to turn':'Select a name to enlarge · Drag to turn'
 el('play').textContent=run?'Pause':'Play'
 frame()
}
function select(){focus=+el('lineup').value;el('zoom').value=100;time=0;refresh()}
for(const b of el('poses').children)b.onclick=()=>{clip=b.dataset.v;time=0;run=clip==='walk'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;refresh()}
for(const b of el('views').children)b.onclick=()=>{angle=+b.dataset.v;refresh()}
el('play').onclick=()=>{run=!run;refresh()}
el('time').oninput=e=>{run=false;time=+e.target.value*duration()/1000;refresh()}
el('scene').onchange=el('wardrobe').onchange=refresh
el('zoom').oninput=()=>{detail=false;refresh()}
el('detail').onclick=()=>{detail=!detail;el('zoom').value=100;refresh()}
el('lineup').onchange=select
el('reset').onclick=()=>{angle=0;detail=false;run=false;clip='idle';el('lineup').value=el('wardrobe').value=-1;el('scene').value='studio';select()}
window.onresize=refresh
let last=0
function tick(now){
 if(now-last>=(focus<0?80:40)){
  if(run&&!drag&&!document.hidden){time=mod(time+Math.min(.2,(now-last)/1000),duration());frame()}
  last=now
 }
 requestAnimationFrame(tick)
}
refresh();requestAnimationFrame(tick)
