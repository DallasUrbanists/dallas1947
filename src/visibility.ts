// The shader transforms positions with the place uniform. Engine world
// matrices therefore cannot cull these meshes correctly. Use the same
// camera basis and horizontal range on both rendering paths.
function sightVolume(eye,lens){
 const [x,y,z,yaw]=eye,[pitch,zoom,aspect,range]=lens
 const sy=sin(yaw),cy=cos(yaw),sp=sin(pitch),cp=cos(pitch)
 const fx=sy*cp,fy=sp,fz=cy*cp
 const planes=[[fx,fy,fz]]
 for(const sign of [-1,1]){
  const k=sign*zoom/aspect,j=sign*zoom
  planes.push([fx+k*cy,fy,fz-k*sy],[fx-j*sy*sp,fy+j*cp,fz-j*cy*sp])
 }
 // Conservative world AABB of the yawed local box. Keep the clipping
 // planes themselves and a metre of slack for single-precision rounding.
 return (b,p)=>{
  const c=p[3]?cos(p[3]):1,s=p[3]?sin(p[3]):0
  const dx=p[0]+b.x*c+b.z*s-x,dy=p[1]+b.y-y,dz=p[2]-b.x*s+b.z*c-z
  const w=Math.abs(c)*b.w+Math.abs(s)*b.d+1,d=Math.abs(c)*b.d+Math.abs(s)*b.w+1,h=b.h+1
  const rx=Math.max(0,Math.abs(dx)-w),rz=Math.max(0,Math.abs(dz)-d)
  if(rx*rx+rz*rz>range*range)return false
  for(const [a,b,c] of planes)if(a*dx+b*dy+c*dz+Math.abs(a)*w+Math.abs(b)*h+Math.abs(c)*d<0)return false
  return true
 }
}
function meshBox(p){
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,n=Infinity,f=-Infinity
 for(let j=0;j<p.length;j+=3){
  const x=p[j],y=p[j+1],z=p[j+2]
  if(x<l)l=x
  if(x>r)r=x
  if(y<b)b=y
  if(y>t)t=y
  if(z<n)n=z
  if(z>f)f=z
 }
 return {x:(l+r)/2,y:(b+t)/2,z:(n+f)/2,w:(r-l)/2,h:(t-b)/2,d:(f-n)/2}
}
function visibleRenderer(raw){
 let visible=null
 const origin=[0,0,0,0]
 return {...raw,
  outside(x,z){
   // 56 m half-cell plus a channel end, road verge, roof, or canopy.
   return visible&&!visible({x,y:10,z,w:106,h:18,d:106},origin)
  },
  start(eye,lens,light,reveal){
   visible=sightVolume(eye,lens)
   raw.start(eye,lens,light,reveal)
  },
  create(mesh,fadeable=false){
   // Skydome depth and deforming meshes have independent visibility.
   if(mesh.dynamic||mesh.c[0]>2||!mesh.p.length)return raw.create(mesh,fadeable)
   const bounds=meshBox(mesh.p)
   let draw=null
   const submit=(p,eligible=fadeable,alpha=1)=>{
    if(alpha<=0||visible&&!visible(bounds,p))return
    if(!draw){
     draw=raw.create(mesh,fadeable)
     mesh=null
    }
    draw(p,eligible,alpha)
   }
   submit.dispose=()=>{draw?.dispose();draw=null;mesh=null}
   return submit
  }
 }
}

// Signs must be on the canvas before either renderer uploads it. Only
// allocate vertices when the corresponding body is actually required.
function reserveVehicleSigns(r){
 const paint=r.paint??(r.electricRail?'762539':r.kind==='tram'?'9d3425':r.kind==='trolley'?'265d51':'354d61')
 letters(r.line+'  '+r.destination.toUpperCase(),cream,'151e20','bold 75px Arial')
 letters(r.label||(r.electricRail?'TEXAS  ELECTRIC  RAILWAY':'DALLAS  RAILWAY  &  TERMINAL'),r.ivory||'eedcb4',paint,'bold 65px Georgia')
}
function fleetMeshes(){
 const factories=new Map(),live=new Map()
 function define(key,factory){factories.set(key,factory)}
 for(const r of [...localRoutes,...electricLines,...coachRoutes]){
  reserveVehicleSigns(r)
  for(const open of [true,false])define(r.index*2+Number(open),()=>{
   const b=new Batch()
   drawLocalVehicle(b,{route:r.index,open})
   return b
  })
 }
 for(const r of railRoutes){
  if(r.back)continue
  letters(r.label,r.trim||'dcb266',r.hull||'214041','bold 70px Georgia')
  letters(r.name.toUpperCase(),cream,r.hull||'214041','bold 75px Georgia')
  for(const open of [true,false])define('coach'+r.name+Number(open),()=>railcar(false,r,open))
  if(r.family!=='motor'){
   if(r.spec&&r.number)letters(r.number,r.trim,r.paint,'bold 75px Georgia')
   letters(r.label,r.trim,r.paint,'bold 75px Georgia')
   define('engine'+r.name,()=>locomotive(r))
  }
  if(r.spec)define('tender'+r.name,()=>locomotive(r,true))
 }
 function get(key){
  let b=live.get(key)
  if(!b){
   b=factories.get(key)()
   for(const field of ['p','c','uv'])b[field]=Float32Array.from(b[field])
   live.set(key,b)
  }
  return b
 }
 return {get,define,drop:key=>live.delete(key),keys:()=>factories.keys(),size:()=>live.size}
}
