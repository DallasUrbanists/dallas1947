// The plan compresses the approaches. The train in both views uses the same
// reference coach, distance from the platform and direction of travel.
const yardMarker=`<g class="utMarker" pointer-events="none" visibility="hidden">
 <g class="utConsist"><path d="M-20 0H15" stroke="#fffbed" stroke-width="12" stroke-linecap="round"/>
 <g stroke="#153f39" fill="#f3ba57"><rect x="-22" y="-4" width="13" height="8" rx="2"/>
 <rect x="-7" y="-4" width="13" height="8" rx="2"/><path d="M8 -4H16L21 0L16 4H8Z" fill="#17614e"/></g>
 <path stroke="#153f39" stroke-width="3" stroke-dasharray="2 1" d="M-20 0h10M-5 0h10"/><circle cx="16" r="1.6" fill="#fff9df"/></g>
 <g class="utMotor"><path d="M-9 -5H6L11 0L6 5H-9Z" fill="#17614e" stroke="#fffbed" stroke-width="2"/>
 <path stroke="#f3ba57" stroke-width="3" stroke-dasharray="2 1" d="M-6 0H5"/></g>
</g>`
const yardControls=`<div class="utReplay">
 <select aria-label="Preview equipment move"></select>
 <div><button type="button">Play</button><input type="range" min="0" step=".1" aria-label="Seconds into move"><output aria-live="off"></output></div>
</div>`

function yardReplay(){
 const {paths,connections,calls}=unionRegister
 const panel=document.createElement('section')
 panel.className='rdRead utModel'
 panel.innerHTML=`<h2>Yard in 3D</h2><p></p>
  <canvas tabindex="0" aria-label="Union Terminal yard in 3D"></canvas>
  <div class="rdLines"><button data-view="in" aria-label="Zoom in">+</button><button data-view="out" aria-label="Zoom out">−</button><button data-view="reset">Reset view</button><button data-cut aria-pressed="true">Cutaway</button>
  <small>Drag to orbit · Pinch or scroll to zoom</small></div>`
 const canvas=panel.querySelector('canvas'),caption=panel.querySelector('p')
 const kit=atlasModels(),scene=yardScene(kit)
 let viewer,root,plan,marker,picker,play,slider,output,track,arm,sign,duration,elapsed
 const visible=new Set()
 const speed=8
 let frame=0,last=0,playing=!document.documentElement.classList.contains('lessMotion')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 function pause(){playing=false;playState()}
 document.addEventListener('atlasreduce',pause)
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.isIntersecting)visible.add(e.target)
   else visible.delete(e.target)
  }
  schedule()
 })
 function schedule(){
  cancelAnimationFrame(frame)
  last=0
  if(playing&&visible.size&&track)frame=requestAnimationFrame(tick)
 }
 function tick(now){
  if(last)elapsed+=Math.min(100,now-last)*speed/1000
  last=now
  if(elapsed>duration+8)elapsed=0
  render()
  frame=requestAnimationFrame(tick)
 }
 function render(){
  const t=Math.min(elapsed,duration)
  slider.value=t
  const reading=Math.round(t)+' / '+duration+' s · '+speed+'×'
  if(output.textContent!==reading)output.textContent=reading
  scene.distance=kit.equipmentDistance(sign<0?duration-t:t)
  const fraction=scene.distance/kit.equipmentDistance(duration)
  const at=track.getPointAtLength(track.getTotalLength()*(.5-arm*.44*fraction))
  marker.setAttribute('transform',`translate(${at.x} ${at.y}) scale(${-arm*sign} 1)`)
  viewer?.draw()
 }
 function playState(){
  play.textContent=playing?'Pause':'Play'
  schedule()
 }
 function pointArrow(arrow,move){
  arrow.setAttribute('visibility',move?'visible':'hidden')
  if(!move)return
  const north=connections[move.arm].side==='North'
  const right=north===(move.kind==='Position')
  arrow.setAttribute('transform',`translate(${north?88:332} ${arrow.dataset.y}) scale(${right?1:-1} 1)`)
 }
 function choose(){
  const c=calls[picker.value],move=c.move
  duration=move.end-move.start
  slider.max=duration
  sign=move.kind==='Position'?-1:1
  arm=connections[move.arm].side==='North'?1:-1
  track=plan.querySelector(`[data-rail="${c.track}"]`)
  pointArrow(plan.querySelector(`[data-arrow="${c.track}"]`),move)
  marker.classList.toggle('motor',c.family==='motor')
  for(const el of plan.querySelectorAll('[data-rail]'))el.classList.toggle('utLive',el===track)
  marker.setAttribute('visibility','visible')
  for(const b of root.querySelectorAll('[data-preview]'))b.setAttribute('aria-pressed',b.dataset.preview===picker.value)
  caption.textContent=c.name+' · '+(sign<0?connections[move.arm].side+' → Track '+c.track:'Track '+c.track+' → '+connections[move.arm].side)
  canvas.setAttribute('aria-label','Yard in 3D · '+caption.textContent)
  canvas.dataset.selection='T'+String(c.track).padStart(3,'0')
  scene.path=paths[move.arm]
  scene.move=move
  scene.service=c.id
  scene.sign=sign
  elapsed=playing?0:sign<0?duration-14:14
  render()
  playState()
 }
 return {
  attach(el){
   root=el
   root.querySelector('[data-model-slot]').replaceWith(panel)
   plan=root.querySelector('.utPlan')
   marker=plan.querySelector('.utMarker')
   const controls=root.querySelector('.utReplay')
   ;[picker,play,slider,output]=controls.querySelectorAll('select,button,input,output')
   picker.onchange=choose
   play.onclick=()=>{playing=!playing;if(playing&&elapsed>=duration)elapsed=0;playState()}
   slider.oninput=()=>{playing=false;elapsed=+slider.value;playState();render()}
   observer.disconnect()
   visible.clear()
   observer.observe(plan)
   observer.observe(canvas)
  },
  update(rows,clock){
   for(const arrow of plan.querySelectorAll('[data-arrow]')){
    const row=rows.find(({c})=>c.track===+arrow.dataset.arrow)
    pointArrow(arrow,row?.c.move)
   }
   const previous=picker.value
   picker.innerHTML=rows.map(({c,s})=>`<option value="${calls.indexOf(c)}">${clock(s)} · ${esc(c.name)} · ${c.move.kind} · Track ${c.track}</option>`).join('')
   picker.parentElement.hidden=panel.hidden=!rows.length
   if(!rows.length){
    marker.setAttribute('visibility','hidden')
    track?.classList.remove('utLive')
    track=null
    schedule()
    return
   }
   if(rows.some(({c})=>c===calls[previous]))picker.value=previous
   choose()
   if(viewer===undefined){
    try{
     viewer=modelView(canvas,{yaw:scene.target.yaw},scene)
     viewer.aim(scene.target)
     const cut=panel.querySelector('[data-cut]')
     cut.onclick=()=>{
      scene.cut=!scene.cut
      cut.setAttribute('aria-pressed',String(scene.cut))
      viewer.draw()
     }
     for(const b of panel.querySelectorAll('[data-view]'))b.onclick=()=>viewer.change(b.dataset.view)
    }catch(error){
     console.warn(error)
     viewer=null
     canvas.hidden=true
     panel.querySelector('.rdLines').textContent='3D unavailable. Follow the move on the track plan.'
    }
   }
  },
  preview(id){
   picker.value=id
   choose()
   root.querySelector('.utLayout').scrollIntoView({block:'start'})
   picker.focus({preventScroll:true})
  },
  dispose(){
   document.removeEventListener('atlasreduce',pause)
   playing=false
   cancelAnimationFrame(frame)
   observer.disconnect()
   viewer?.dispose()
   picker.onchange=play.onclick=slider.oninput=null
   panel.remove()
  }
 }
}

// Sample each car independently so the consist follows curves. Negative
// distances extend the straight platform alignment behind the reference car.
function yardPoint(path,d){
 let lo=0,hi=path.length-1
 while(hi-lo>1){
  const mid=(hi+lo)>>1
  if(path[mid][2]<d)lo=mid
  else hi=mid
 }
 const a=path[lo],b=path[hi],t=(d-a[2])/(b[2]-a[2])
 return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
}
function yardScene(kit){
 const {paths,equipment,geometry}=unionRegister
 const trains={},rails={}
 let base
 const scene={kit,cut:true,center:{x:0,y:0,z:0},target:{x:0,y:3,z:0,yaw:1.22,pitch:.79},
  vertex:`uniform vec4 pose;
   void main(){
    pos=vec3(pose.z*xyz.x+pose.w*xyz.z,xyz.y,pose.z*xyz.z-pose.w*xyz.x)+vec3(pose.x,0.,pose.y);
    vec3 q=pos-eye;
    gl_Position=vec4(dot(q,u),dot(q,v),dot(q,f)/900.,1.);
    col=rgb;st=tex;
   }`,
  uniforms:'uniform float cut,vehicle;',
  fragment:`if(cut>.5 && pos.x < -137. && pos.y>4.65)discard;
   pixel=vec4(day*(1.+.24*vehicle),1.); }`,
  mesh(){
   const all=kit.terminal()
   function append(g,offset=0){
    const first=all.p.length/3
    for(const k of ['p','c','uv'])for(const v of g[k])all[k].push(v)
    return {first,count:g.p.length/3,offset}
   }
   append(kit.build('Union',1))
   // The north leads are distinct. South arms merge, so only draw the
   // selected south approach beyond the end of the terminal.
   function approach(g,path,north){
    const end=path.at(-1)[2]
    for(let d=0;d+2<=end;d+=2){
     const [x,z]=yardPoint(path,d),[u,v]=yardPoint(path,d+2)
     if(north?v<=geometry.north:v>=geometry.south)continue
     g.set((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z))
     g.tile(0,0,4.2,2.22,.02,'887c66')
     for(const at of [-.5,.5])g.tile(0,at,2.52,.32,.043,'514032')
     for(const side of [-1,1])g.tile(side*.718,0,.12,2.12,.068,'bbb2a4')
    }
   }
   for(const path of Object.values(paths))if(path.at(-1)[1]>geometry.north)approach(all,path,true)
   base={first:0,count:all.p.length/3}
   for(const [id,path] of Object.entries(paths)){
    const g=new kit.Batch()
    if(path.at(-1)[1]<geometry.south)approach(g,path,false)
    for(let i=1;i<path.length;i++){
     const [x,z]=path[i-1],[u,v]=path[i],length=Math.hypot(u-x,v-z)
     g.set((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z))
     for(const side of [-1,1])g.tile(side*1.43,0,.54,length+.04,.074,'ffb937')
    }
    rails[id]=append(g)
   }
   for(const [id,r] of Object.entries(equipment)){
    const coach=append(kit.railcar(false,r))
    const parts=trains[id]=[coach]
    if(r.family==='motor')continue
    parts.push({...coach,offset:-20.8})
    const length=r.spec?.[5]
    if(length)parts.push(append(kit.locomotive(r,true),10.55+length/2))
    parts.push(append(kit.locomotive(r),length?19+length:20.8))
   }
   return all
  },
  draw({gl,loc,vao,w,h,yaw,pitch,zoom,shift}){
   const {distance,path,sign,center}=scene
   const [x,z]=yardPoint(path,distance)
   const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),r=Math.cos(pitch)
   const scale=1/(zoom*Math.max(35,57*h/w))
   gl.uniform3f(loc('eye'),x+center.x,center.y+shift,z+center.z)
   gl.uniform3f(loc('u'),c*scale*h/w,0,-s*scale*h/w)
   gl.uniform3f(loc('v'),s*t*scale,r*scale,c*t*scale)
   gl.uniform3f(loc('f'),s*r,-t,c*r)
   gl.bindVertexArray(vao)
   const pose=loc('pose')
   const draw=part=>gl.drawArrays(gl.TRIANGLES,part.first,part.count)
   gl.uniform1f(loc('cut'),+scene.cut)
   gl.uniform1f(loc('vehicle'),0)
   gl.uniform4f(pose,0,0,1,0)
   draw(base)
   gl.uniform1f(loc('cut'),0)
   draw(rails[scene.move.arm])
   gl.uniform1f(loc('vehicle'),1)
   for(const part of trains[scene.service]){
    const d=distance+sign*part.offset
    const [a,b]=yardPoint(path,d-5*sign),[u,v]=yardPoint(path,d+5*sign)
    const len=Math.hypot(u-a,v-b)
    gl.uniform4f(pose,(a+u)/2,(b+v)/2,(v-b)/len,(u-a)/len)
    draw(part)
   }
  }
 }
 return scene
}
