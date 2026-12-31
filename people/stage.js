const el=id=>document.getElementById(id),canvas=el('sheet'),ctx=canvas.getContext('2d')
let W,H,unit,ground,angle=0,clip='idle',time=0,focus=-1,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,dirty=true,back
const names=['Original player','Adjusted player','Tailored suit','Skirt suit','Tailored suit','Skirt suit']
const lineup=()=>({all:[0,1,2,3,4,5],men:[2,4],women:[3,5],new:[4,5],compare:[2,4,3,5]})[el('lineup').value]||[0,1,2,3,4,5]
const labels=names.map((name,i)=>{
 const n=document.createElement('button')
 n.innerHTML='<b>'+['A · Current','B · Modified','C · Original','D · Original','E · MakeHuman','F · MakeHuman'][i]+'</b>'+name+'<span></span>'
 n.onclick=()=>{focus=focus===i?-1:i;refresh()}
 el('labels').append(n);return n
})
const car=sedan(1),tram=buildTram()
function seat(height){
 const a=new Batch()
 for(let x of [-.192,.192])for(let z of [-.14,.14])a.block(x,height/2,z,.039,height,.039,'363f40')
 for(let j=0;j<5;j++)a.block(0,height-.018,j*.088-.175,.51,.036,.081,'865332')
 return a
}
const benches=[.624,.624,.463,.438,.463,.438].map(seat)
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
function background(){
 const d=Math.min(2,devicePixelRatio*1.35,1900/canvas.clientWidth)
 W=canvas.width=Math.round(canvas.clientWidth*d);H=canvas.height=Math.round(canvas.clientHeight*d)
 unit=Math.min(H/2.32,W/(focus<0?Math.max(2.4,lineup().length*1.09):1.52))*el('zoom').value/100
 ground=H*.5+unit*(clip==='sit'?.91:.974)+(unit-H/2.32>0?Math.max(0,unit-H/2.32)*(clip==='sit'?.43:.59):0)
 if(detail){
  unit=Math.min(H/.95,W/((focus>=0?1:lineup().length)*.84))
  ground=H*.5+unit*(clip==='sit'?1.025:1.39)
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
   if(!(i%2)){ctx.fillStyle='#655c4d';ctx.fillText(i/2+' ft',9*d,y-10*d)}
  }
 }
 back=ctx.getImageData(0,0,W,H);dirty=false
}
function frame(){
 if(dirty)background()
 const img=new ImageData(new Uint8ClampedArray(back.data),W,H)
 pixels=new Uint32Array(img.data.buffer);depth.fill(-100)
 const models=figures(clip,time),yaw=angle*PI/180
 models.forEach((m,i)=>{
  if(!lineup().includes(i)||focus>=0&&focus!==i)return
  const x=W*(focus>=0?.5:.5+((lineup().indexOf(i)+.5)/lineup().length-.5)*(innerWidth<=860?1:.92))
  draw(m,x,yaw,0,0,true)
  if(clip==='sit')draw(benches[i],x,yaw)
  draw(m,x,yaw)
 })
 ctx.putImageData(img,0,0)
 el('time').value=time*1000/suit.clips[clip].duration
}
function refresh(){
 dirty=true
 labels.forEach((n,i)=>{n.hidden=!lineup().includes(i);n.style.order=lineup().indexOf(i)})
 el('labels').setAttribute('data-six',lineup().length===6?'yes':'no')
 el('detail').setAttribute('aria-pressed',String(detail))
 el('labels').style.gridTemplateColumns='repeat('+lineup().length+',1fr)'
 for(const b of document.querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',String(b.dataset.v===clip||Number(b.dataset.v)===angle))
 labels.forEach((n,i)=>n.setAttribute('aria-pressed',String(focus===i)))
 el('help').textContent=clip==='sit'?'Seats fitted to each pose · Feet on floor':'Drag to turn · Select a name to isolate'
 el('play').textContent=run?'Pause':'Play'
 frame()
}
figures('idle',0).forEach((m,i)=>{
 let h=0;for(let j=1;j<m.p.length;j+=3)h=Math.max(h,m.p[j])
 const inches=Math.round(h/.0254)
 labels[i].querySelector('span').textContent=Math.floor(inches/12)+'′ '+inches%12+'″ incl. hat'
})
for(const b of el('poses').children)b.onclick=()=>{clip=b.dataset.v;time=0;refresh()}
for(const b of el('views').children)b.onclick=()=>{angle=+b.dataset.v;refresh()}
el('play').onclick=()=>{run=!run;refresh()}
el('time').oninput=e=>{run=false;time=+e.target.value*suit.clips[clip].duration/1000;refresh()}
el('scene').onchange=refresh
el('zoom').oninput=()=>{detail=false;refresh()}
el('detail').onclick=()=>{detail=!detail;el('zoom').value=100;refresh()}
el('lineup').onchange=()=>{focus=-1;el('zoom').value=100;refresh()}
el('reset').onclick=()=>{angle=0;focus=-1;detail=false;el('zoom').value=100;refresh()}
let drag
canvas.onpointerdown=e=>{drag=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){angle=mod(drag[1]+(e.clientX-drag[0])*.55,360);frame()}}
canvas.onlostpointercapture=()=>{drag=null;refresh()}
window.onresize=refresh
let last=0
function tick(now){
 if(now-last>=40){
  if(run){time=mod(time+Math.min(.1,(now-last)/1000),suit.clips[clip].duration);frame()}
  last=now
 }
 requestAnimationFrame(tick)
}
refresh();requestAnimationFrame(tick)
