// A single context per open record. Geometry stays in the game's metric frame.
let buildingKit
function modelView(canvas,b,scene=null){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!gl)throw Error('WebGL 2 unavailable')
 const pg=gl.createProgram()
 function shader(type,lines){
  const s=gl.createShader(type)
  gl.shaderSource(s,['#version 300 es',...lines].join('\n'));gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(pg,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,[
 'layout(location=0) in vec3 xyz;layout(location=1) in vec3 rgb;layout(location=2) in vec2 tex;',
 'uniform vec3 eye,u,v,f;out vec2 st;out vec3 col,pos;',
 scene?scene.vertex:'void main(){vec3 q=xyz-eye;float w=dot(q,f);gl_Position=vec4(dot(q,u),dot(q,v),w*1.00006-.14,w);col=rgb;pos=xyz;st=tex;}'])
 shader(gl.FRAGMENT_SHADER,[
 'precision highp float;in vec2 st;uniform sampler2D letters;uniform float night,onBlock;in vec3 col,pos;out vec4 pixel;',
 scene?.uniforms||'',
 'void main(){vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));if(onBlock>.5)n=-n;float sun=max(dot(n,normalize(vec3(-.52,.75,-.4))),0.);',
 'vec3 base=st.x>=0.?texture(letters,st).rgb:col;',
 'vec3 day=base*(.81+.13*n.y+.32*sun);',
 'vec3 dark=day*vec3(.38,.46,.65)+vec3(.025,.035,.065);',
 'float lit=step(.34,fract(sin(dot(floor(pos/vec3(3.1,3.3,3.1)),vec3(1.71,7.89,4.13)))*436.1));',
 'if(abs(st.x+3.)<.1)dark=mix(dark,vec3(1.,.75,.37),lit*.84);',
 'if(st.x>=0.||abs(st.x+5.)<.1)dark=base*1.3;',
 'dark+=vec3(.34,.18,.065)*exp(-max(pos.y,0.)*.22)*base;',
 scene?.fragment||'pixel=vec4(mix(day,dark,night),1.);}'])
 gl.linkProgram(pg)
 if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg))
 gl.useProgram(pg);gl.enable(gl.DEPTH_TEST)
 const kit=scene?.kit||(scene?atlasModels():buildingKit??=atlasModels()),{build,atlas,surroundings}=kit
 const main=scene?scene.mesh(kit):build(b.key,2)
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 function labels(){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)}
 const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
 for(let i=0;i<main.p.length;i++){
  const j=i%3,x=main.p[i];min[j]=Math.min(min[j],x);max[j]=Math.max(max[j],x)
 }
 const center=min.map((x,i)=>(x+max[i])/2)
 const size=Math.hypot(...max.map((x,i)=>x-min[i]))
 function upload(m){
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  const buffers=[m.p,m.c,m.uv].map((a,i)=>{
   const buf=gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   gl.bufferData(gl.ARRAY_BUFFER,a instanceof Float32Array?a:Float32Array.from(a),gl.STATIC_DRAW)
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,0,0)
   return buf
  })
  return {vao,buffers,count:m.p.length/3}
 }
 const levels=['low','medium','high']
 const tiers=[null,null,upload(main)]
 let focus=tiers[2]
 canvas.dataset.detail='high'
 canvas.dataset.triangles=String(focus.count/3)
 let framing,ratio
 const street=scene?[]:surroundings(b,buildings).map(part=>({...upload(part),part}))
 labels()
 let block=!scene,night=false,yaw=b.yaw,pitch=.29,zoom=1,shift=0
 const loc=n=>gl.getUniformLocation(pg,n)
 function draw(){
  const d=Math.min(devicePixelRatio||1,2),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),r=Math.cos(pitch)
  const F=[s*r,-t,c*r],f=2.55,D=zoom*1.52*Math.max(1,h/w)*size
  if(scene)return scene.draw({gl,loc,vao:focus.vao,w,h,yaw,pitch,zoom,shift})
  let camera,rays
  if(block){
   if(ratio!==w/h){
    ratio=w/h
    framing=kit.buildingFrame(main.p,kit.blockYaw(b),kit.blockPitch,ratio)
   }
   camera=kit.buildingCamera(framing,yaw,pitch,ratio,zoom,shift)
   rays=kit.sightlines(camera,main.p)
  }else camera={eye:center.map((x,i)=>x-F[i]*D+(i===1?shift:0)),u:[c*f*h/w,0,-s*f*h/w],v:[s*t*f,r*f,c*t*f],f:F}
  for(const key of ['eye','u','v','f'])gl.uniform3fv(loc(key),camera[key])
  // This camera looks along +Z. The screen derivative normal faces away.
  gl.uniform1f(loc('onBlock'),+block)
  gl.uniform1f(loc('night'),+night)
  for(const m of block?[focus,...street]:[focus]){
   if(m.part&&kit.blocksView(m.part,camera.eye,rays))continue
   gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)
  }
 }
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
 const move=(x,y,pan)=>{if(pan)shift+=y*(scene?65:size)*zoom/400;else{yaw-=x*.009;pitch=limit(pitch+y*.007,scene ? .015 : -.08,1.53)}}
 const scale=f=>zoom=limit(zoom*f,.08,3)
 let frame=0
 function stop(){cancelAnimationFrame(frame);frame=0}
 function aim(target){
  stop()
  const start=performance.now(),from={yaw,pitch,zoom,shift,...scene.center}
  const angle=target.yaw-yaw,turn=Math.atan2(Math.sin(angle),Math.cos(angle))
  const instant=!scene.ready||document.documentElement.classList.contains('lessMotion')||matchMedia('(prefers-reduced-motion: reduce)').matches
  scene.ready=true
  function tick(){
   const t=instant?1:Math.min(1,(performance.now()-start)/460)
   const u=t*t*(3-2*t),between=(a,b)=>a+(b-a)*u
   yaw=from.yaw+turn*u
   pitch=between(from.pitch,target.pitch)
   zoom=between(from.zoom,1)
   shift=from.shift*(1-u)
   for(const k of ['x','y','z'])scene.center[k]=between(from[k],target[k])
   draw()
   frame=t<1?requestAnimationFrame(tick):0
  }
  tick()
 }
 const pointers=new Map(),span=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId)
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dist=pointers.size===2?span():0
  pointers.set(e.pointerId,e)
  if(dist)scale(dist/Math.max(1,span()))
  else move(e.clientX-p.clientX,e.clientY-p.clientY,e.shiftKey)
  draw()
 }
 canvas.onwheel=e=>{stop();e.preventDefault();scale(Math.exp(e.deltaY*.001));draw()}
 canvas.onkeydown=e=>{
  const k=e.key
  if(!['+','=','-','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(k))return
  e.preventDefault()
  stop()
  if(k==='Home')reset()
  else if(k.startsWith('Arrow'))move(14*((k==='ArrowRight')-(k==='ArrowLeft')),14*((k==='ArrowDown')-(k==='ArrowUp')),e.shiftKey)
  else scale(k==='-'?1.18:.85)
  draw()
 }
 function reset(){if(scene)return aim(scene.target);yaw=block?kit.blockYaw(b):b.yaw;pitch=block?kit.blockPitch:.29;zoom=1;shift=0}
 if(block)reset()
 const ro=new ResizeObserver(draw);ro.observe(canvas);draw()
 return {
  aim,draw,
  pan({x,y,z}){stop();Object.assign(scene.center,{x,y,z});draw()},
  change(value){
   stop()
   const level=levels.indexOf(value)
   if(level>=0){
    if(!tiers[level]){
     tiers[level]=upload(build(b.key,level))
     labels()
    }
    focus=tiers[level]
    canvas.dataset.detail=value
    canvas.dataset.triangles=String(focus.count/3)
   }else if(value==='block'||value==='solo'){
    block=value==='block'
    reset()
   }else if(value==='reset')reset()
   else if(value==='in'||value==='out')scale(value==='in'?.8:1.25)
   else night=value==='night'
   draw()
  },
  dispose(){
   stop();ro.disconnect()
   for(const m of [...tiers.filter(Boolean),...street]){gl.deleteVertexArray(m.vao);m.buffers.forEach(x=>gl.deleteBuffer(x))}
   gl.deleteTexture(tex);gl.deleteProgram(pg);gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
 }
}
