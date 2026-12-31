const $=(q,el=document)=>el.querySelector(q), all=(q,el=document)=>Array.from(el.querySelectorAll(q))
const {items,objects,images}=data
const world=$('#world'),scene=$('.scene'),yearRange=$('.mapTools input')
const colors={paper:'#ece7d7',park:'#bccba9',water:'#8aafb7',street:'#fffdf3',rail:'#66726d',building:'#d5cab4',label:'#324941'}
const layers={park:'Parks',water:'Water',building:'Buildings',street:'Streets',rail:'Railroads',label:'Names'}
const enabled=new Set(Object.keys(layers))
const zoomFor=s=>Math.log2(360*307400*s/512)
const defaults={x:-1100,y:-200,s:.105}
const camera={...defaults}
let target,mode='closed',year='1947',vector,aux
function extent(paths){
 let x=Infinity,y=Infinity,r=-Infinity,b=-Infinity
 for(const path of paths)for(const [u,v] of path){x=Math.min(x,u);r=Math.max(r,u);y=Math.min(y,v);b=Math.max(b,v)}
 return {x:(x+r)/2,y:(y+b)/2,w:r-x,h:b-y}
}
for(const o of objects)o.box=extent(o.paths)
objects.sort((a,b)=>Object.keys(layers).indexOf(a.type)-Object.keys(layers).indexOf(b.type))
function frame(item,w,h,close=false){
 if(!item?.paths.length)return {...defaults}
 const {x,y,w:a,h:b}=extent(item.paths)
 return {x,y,s:Math.min(w/Math.max(520,a*1.25),h/Math.max(400,b*1.4))*(close?1.85:1)}
}
function draw(canvas,item,cam,thumb=false){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d')
 const {x,y,s}=cam,z=zoomFor(s)
 const show=k=>thumb||enabled.has(k)
 const xy=([u,v])=>[w/2+(u-x)*s,h/2+(v-y)*s]
 ctx.clearRect(0,0,w,h)
 ctx.save()
 if(!thumb&&year!=='1947'){
  ctx.beginPath();ctx.rect(0,0,year==='both'?w*yearRange.value/100:0,h);ctx.clip()
 }
 ctx.fillStyle=colors.paper
 ctx.fillRect(0,0,w,h)
 ctx.lineJoin=ctx.lineCap='round'
 const labels=[]
 function line(path,color,width,fill){
  ctx.beginPath()
  for(const p of path)ctx.lineTo(...xy(p))
  if(fill){ctx.fillStyle=color;ctx.fill()}
  else{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 }
 for(const o of objects){
  const {box,type,name}=o
  if(!show(type)||Math.abs(box.x-x)>(box.w+w/s)/2||Math.abs(box.y-y)>(box.h+h/s)/2)continue
  if(type==='building'&&z<14)continue
  for(const path of o.paths){
   const width=type==='rail'?Math.max(.8,s*5):Math.max(1,s*(+o.width||28))
   line(path,colors[type],width,['park','building'].includes(type))
   if(!thumb&&z>=14&&type==='street'&&name&&path.length>1)labels.push([name,path])
  }
 }
 if(show('label')){
  ctx.font='12px Arial';ctx.textAlign='center'
  const used=[]
  for(const [name,path] of labels){
   const a=xy(path[0]),b=xy(path.at(-1)),l=(a[0]+b[0])/2,t=(a[1]+b[1])/2
   if(l<18||t<0||l>w||t>h||Math.hypot(a[0]-b[0],a[1]-b[1])<75||used.some(([u,v])=>Math.abs(l-u)<100&&Math.abs(t-v)<40))continue
   used.push([l,t]);ctx.save();ctx.translate(l,t);ctx.rotate(Math.atan((b[1]-a[1])/(b[0]-a[0])))
   ctx.strokeStyle=colors.street;ctx.lineWidth=3;ctx.strokeText(name,0,4);ctx.fillStyle=colors.label;ctx.fillText(name,0,4);ctx.restore()
  }
 }
 ctx.restore()
 if(item&&!item.context){
  const paths=item.paths
  for(const path of paths){
   line(path,'#fff8eb',6,false);line(path,'#ae4027',3,false)
  }
  for(const pt of [paths[0]?.[0],paths.at(-1)?.at(-1)])if(pt){
   ctx.beginPath();ctx.arc(...xy(pt),5,0,Math.PI*2);ctx.fillStyle='#ae4027';ctx.fill()
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
  }
 }
}
function paint(){
 if(world.hidden)return
 const c=$('.scene>canvas',scene)
 const w=scene.clientWidth,h=scene.clientHeight
 if(!w||!h)return
 c.width=w;c.height=h
 if(vector&&year!=='1947'){
  vector.resize()
  vector.jumpTo({center:[camera.x*.3048/93684-96.7998,32.7776-camera.y*.3048/110906],zoom:zoomFor(camera.s)})
 }
 draw(c,target,camera)
 $('.divider',scene).style.left=yearRange.value+'%'
}
function fit(){Object.assign(camera,frame(target,scene.clientWidth,scene.clientHeight));paint()}
function displayMap(next,item=target){
 const changed=target!==item||mode==='closed'&&item!==undefined
 target=item
 if(aux&&next!=='pop')popIn()
 mode=next
 world.className=next
 world.hidden=next==='closed'
 const host=next==='pop'?aux.document.body:next==='float'||world.hidden?document.body:$('#slot')
 if(world.parentElement!==host)host.append(world)
 $('#pop',world).textContent=next==='pop'?'↙ Pop in':next==='float'?'Pop out ↗':'Float ↗'
 $('#mapClose',world).hidden=next==='page'
 if(changed||!world.dataset.ready){fit();world.dataset.ready='yes'}else paint()
 if(next==='pop')aux.focus()
}
function popIn(){
 if(!aux)return
 const win=aux;aux=null
 displayMap('float')
 if(!win.closed)win.close()
}
$('#pop').onclick=()=>{
 if(aux)return popIn()
 if(mode!=='float')return displayMap('float')
 aux=window.open('','atlasMap','popup,width=720,height=540')
 if(!aux){$('small',scene).textContent='Allow pop-ups to open a separate map.';return}
 const doc=aux.document
 doc.title='World Map · Dallas 1947'
 doc.head.append($('style').cloneNode(true))
 for(const css of all('link[rel=stylesheet]'))doc.head.append(css.cloneNode())
 doc.documentElement.dataset.theme=document.documentElement.dataset.theme
 aux.onpagehide=()=>{if(aux){aux=null;displayMap('float')}}
 displayMap('pop')
}
$('#mapClose').onclick=()=>displayMap($('#slot')&&current==='world-map'?'page':'closed')
new ResizeObserver(paint).observe(scene)
function drag(el,start){
 el.onpointerdown=e=>{
  if(e.button||e.target.closest('button,a,input')||el===scene&&e.target.matches('.divider'))return
  el.setPointerCapture(e.pointerId)
  const move=start()
  el.onpointermove=v=>{if(el.hasPointerCapture(v.pointerId))move(v.clientX-e.clientX,v.clientY-e.clientY)}
 }
}
drag($('.divider',scene),()=>{const start=+yearRange.value;return dx=>{yearRange.value=start+dx*100/scene.clientWidth;paint()}})
drag(scene,()=>{const {x,y,s}=camera;return (dx,dy)=>{camera.x=x-dx/s;camera.y=y-dy/s;paint()}})
for(const corner of ['nw','ne','sw','se','move']){
 const el=corner==='move'?$('.handle'):document.createElement('i')
 if(corner!=='move'){el.className='corner '+corner;world.append(el)}
 drag(el,()=>{
  const {left,top,right,bottom,width,height}=world.getBoundingClientRect()
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  return (dx,dy)=>{
   if(mode!=='float'||innerWidth<=720)return
   const x=corner==='move'?clamp(left+dx,0,innerWidth-width):corner.includes('w')?clamp(left+dx,0,right-360):left
   const y=corner==='move'?clamp(top+dy,0,innerHeight-height):corner.includes('n')?clamp(top+dy,0,bottom-260):top
   const w=corner==='move'?width:corner.includes('w')?right-x:clamp(width+dx,360,innerWidth-x)
   const h=corner==='move'?height:corner.includes('n')?bottom-y:clamp(height+dy,260,innerHeight-y)
   world.style.cssText=`--x:${x}px;--y:${y}px;--w:${w}px;--h:${h}px`
  }
 })
}
function zoom(n){camera.s=Math.max(.002,Math.min(2,camera.s*n));paint()}
scene.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.25:.8)}
all('.zoom button').forEach((b,i)=>b.onclick=i===2?fit:()=>zoom(i?0.65:1.54))
const panel=$('.mapTools details div')
panel.innerHTML=Object.entries(layers).map(([k,v])=>`<label><input type="checkbox" value="${k}" checked> ${v}</label>`).join('')
panel.onchange=e=>{
 const k=e.target.value
 if(e.target.checked)enabled.add(k);else enabled.delete(k)
 if(vector?.getLayer(k))vector.setLayoutProperty(k,'visibility',enabled.has(k)?'visible':'none')
 paint()
}
function mapStyle(base){
 const style={version:8,sources:base.sources,glyphs:base.glyphs,layers:[{id:'paper',type:'background',paint:{'background-color':colors.paper}}]}
 for(const [id,source,type] of [['park','park','fill'],['water','water','fill'],['building','building','fill'],['street','transportation','line'],['rail','transportation','line'],['label','transportation_name','symbol']]){
  const layer={id,type,source:'openmaptiles','source-layer':source,minzoom:['building','label'].includes(id)?14:0,layout:{visibility:enabled.has(id)?'visible':'none'}}
  if(type==='symbol'){
   Object.assign(layer.layout,{'symbol-placement':'line','text-field':['get','name'],'text-size':12,'text-font':['Noto Sans Regular']})
   layer.paint={'text-color':colors.label,'text-halo-color':colors.street,'text-halo-width':1.5}
  }else if(type==='line'){
   layer.filter=[id==='rail'?'in':'!in','class','rail','transit']
   layer.paint={'line-color':colors[id],'line-width':['interpolate',['exponential',2],['zoom'],13,1,19,id==='rail'?12:68]}
  }else layer.paint={'fill-color':colors[id]}
  style.layers.push(layer)
 }
 return style
}
let requested
async function selectYear(value){
 requested=value
 const msg=$('small',scene)
 if(value!=='1947'&&!vector){
  msg.textContent='Loading comparison…'
  try{
   const [,base]=await Promise.all([loadMapLibre(),fetch('https://tiles.openfreemap.org/styles/liberty',{signal:AbortSignal.timeout(9000)}).then(r=>r.json())])
   if(requested!==value)return
   if(aux)aux.document.head.append($('link[rel=stylesheet]').cloneNode())
   vector=new maplibregl.Map({container:$('#tiles',scene),style:mapStyle(base),interactive:false,attributionControl:false,center:[-96.8,32.7776],zoom:14})
   vector.on('error',()=>{if(year!=='1947')msg.textContent='Some comparison layers could not load.'})
  }catch{
   if(requested!==value)return
   selectYear('1947');msg.textContent='2026 map unavailable. Showing 1947.';return
  }
 }
 year=value
 scene.classList.toggle('compare',value==='both')
 msg.textContent=''
 yearRange.hidden=$('.divider',scene).hidden=value!=='both'
 for(const b of all('[data-year]',world))b.setAttribute('aria-pressed',b.dataset.year===value)
 for(const el of all('a,#tiles',scene))el.hidden=value==='1947'
 paint()
}
for(const b of all('[data-year]'))b.onclick=()=>selectYear(b.dataset.year)
yearRange.oninput=paint
selectYear('1947')
