// An orthographic study of the crossing. Use the game's mesh and divide it
// into draw ranges so selection and section cuts never rebuild the geometry.
function bridgeView(root,b){
 const canvas=root.querySelector('canvas'),cut=root.querySelector('[data-cut]')
 const {cx,cz,west,east,profile}=b
 const ranges=[],halfDepth=b.abutment+1,halfLength=(east-west)/2+b.wing.length+1
 const scene={
  center:{x:cx,y:-3,z:cz},
  vertex:`void main(){
   vec3 q=xyz-eye;
   gl_Position=vec4(dot(q,u),dot(q,v),dot(q,f)/240.,1.);
   col=rgb;pos=xyz;st=tex;
  }`,
  uniforms:'uniform vec4 bounds;uniform float deck,covered,highlight;',
  fragment:`vec2 p=abs(pos.xz-bounds.xy);
   if(any(greaterThan(p,bounds.zw)))discard;
   float shade=covered*(1.-smoothstep(deck-1.,deck+1.,p.x))*step(pos.y,-1.36);
   vec3 paint=day;
   if(highlight>0. && st.x<0. && max(base.r,max(base.g,base.b))<.78){
    vec3 ink=highlight>1.5?vec3(.93,.29,.095):vec3(.015,.55,.41);
    paint=ink*(.35+1.35*base.r);
   }
   paint*=1.-shade*.46;
   pixel=vec4(paint,1.);
  }`,
  mesh({Batch,drawBridge}){
   const g=new Batch()
   g.part=id=>{
    const first=g.p.length/3
    if(ranges.length)ranges.at(-1).count=first-ranges.at(-1).first
    ranges.push({id,first,count:0})
   }
   // The display slice ends at the outside faces of the two abutments.
   // All points within it are on the constant-width floor of the cut.
   function ground({x}){
    const i=profile.findIndex(a=>a[0]>=x)
    if(i<=0)return 0
    const [a,y]=profile[i-1],[d,h]=profile[i]
    return y+(h-y)*(x-a)/(d-a)
   }
   g.part('base')
   const z=cz-halfDepth,Z=cz+halfDepth
   const stations=[cx-halfLength,...profile.map(a=>a[0]).filter(x=>Math.abs(x-cx)<halfLength),cx+halfLength]
   for(let i=1;i<stations.length;i++){
    const x=stations[i-1],X=stations[i],y=ground({x}),Y=ground({x:X})
    g.quad([[x,y,z],[X,Y,z],[X,Y,Z],[x,y,Z]],'9da97b')
    for(const a of [z,Z])g.quad([[x,y,a],[X,Y,a],[X,-10,a],[x,-10,a]],'b3a184')
   }
   for(const x of [stations[0],stations.at(-1)]){
    const y=ground({x})
    g.quad([[x,y,z],[x,y,Z],[x,-10,Z],[x,-10,z]],'b3a184')
   }
   g.part('deck')
   g.block(cx,-b.thickness/2,cz,east-west,b.thickness,halfDepth*2,'a69982')
   drawBridge(g,{ground},b,t=>t.points)
   g.part('end')
   return g
  },
  draw({gl,loc,vao,w,h,yaw,pitch,zoom,shift}){
   const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),r=Math.cos(pitch)
   const {x,y,z}=scene.center
   // Fit both portal faces, even when the selected passage is off centre.
   const dx=halfLength+Math.abs(x-cx)+1,dz=halfDepth+Math.abs(z-cz)+1
   const across=Math.abs(c)*dx+Math.abs(s)*dz
   const vertical=t*(Math.abs(s)*dx+Math.abs(c)*dz)+r*7
   const scale=1/(zoom*Math.max(32,vertical,(across+2)*h/w,54*h/w))
   gl.uniform3f(loc('eye'),x,y+shift,z)
   gl.uniform3f(loc('u'),c*scale*h/w,0,-s*scale*h/w)
   gl.uniform3f(loc('v'),s*t*scale,r*scale,c*t*scale)
   gl.uniform3f(loc('f'),s*r,-t,c*r)
   gl.uniform4f(loc('bounds'),cx,cz,halfLength+.001,halfDepth+.001)
   gl.uniform1f(loc('covered'),scene.cut?0:1)
   gl.uniform1f(loc('deck'),(east-west)/2)
   gl.bindVertexArray(vao)
   for(const {id,first,count} of ranges){
    const track=id.startsWith('T')
    if(!count||scene.cut&&(track||id==='deck'))continue
    gl.uniform1f(loc('highlight'),scene.selected===id?(track?2:1):0)
    gl.drawArrays(gl.TRIANGLES,first,count)
   }
  }
 }
 const viewer=modelView(canvas,{yaw:1.15},scene)
 function focus(){
  const {street,track}=scene
  const angle=street?(street.z-cz)/15:0
  scene.target=street?{
   x:cx-(scene.cut?0:3),y:-3,z:cz+angle*4,
   yaw:scene.cut ? .29+angle*.08 : 1.19+angle*.16,pitch:scene.cut ? .85 : .35
  }:
   {x:cx+(track.x-cx)*.28,y:0,z:cz,yaw:Math.atan(b.rail.slope)+.18,pitch:.87}
  canvas.dataset.selection=scene.selected
  cut.disabled=!!track
  cut.setAttribute('aria-pressed',String(scene.cut))
  viewer.aim(scene.target)
 }
 cut.onclick=()=>{scene.cut=!scene.cut;focus()}
 for(const el of root.querySelectorAll('[data-view]'))el.onclick=()=>viewer.change(el.dataset.view)
 return {
  select(street,track){
   scene.street=street
   scene.track=track
   if(track)scene.cut=false
   scene.selected=street?street.id:'T'+track.track
   const name=street?street.name+' Street':'Track '+track.track
   root.querySelector('output').textContent=name
   root.dataset.level=street?'road':'rail'
   canvas.setAttribute('aria-label',b.name+' in 3D, '+name+' highlighted')
   focus()
  },
  dispose:viewer.dispose
 }
}
