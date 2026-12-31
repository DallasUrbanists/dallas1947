const makers=new Map(streamedSites.map(s=>[s.name,s.build]))
for(const [k,v] of Object.entries({Union:buildUnion,Wilson:buildWilson,Majestic:buildMajestic,Merc:buildMerc,Adolphus:buildAdolphus,Magnolia:buildMagnolia,Southwestern:buildLife,Gulf:buildGulf,Kirby:buildKirby,Courthouse:buildCourthouse,Municipal:buildMunicipal}))makers.set(k,v)
const build=(key,level)=>finishAdolphus(makers.get(key)(level))
// Keep context in survey metres. Cache the static street layer once and
// assemble the nine cells independently of the camera or selected detail.
const tiles=new Map(),districts=new Map(),neighbors=new Map()
const cellOf=b=>b.block?PARCELS.cells[b.block]:[-2,-3] // Union Terminal
function context(m,structure=''){
 const p=Float32Array.from(m.p),c=Float32Array.from(m.c)
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 for(let i=0;i<p.length;i+=3){
  // Retain the game's material contrast but suppress color, emissive
  // windows and sign textures on every background object.
  const grey=.54+.32*(.25*c[i]+.6*c[i+1]+.15*c[i+2])
  for(let j=0;j<3;j++){
   c[i+j]=grey
   lo[j]=Math.min(lo[j],p[i+j]);hi[j]=Math.max(hi[j],p[i+j])
  }
 }
 return {p,c,uv:new Float32Array(p.length/3*2).fill(-1),lo,hi,structure}
}
// Cut long runs (including the station tracks) at grid lines. Each cut
// interpolates the projected vertices, preserving the original game mesh.
function sliceStreets(m){
 const p=m.p
 function split(a,b,verts,k){
  if(!verts.length)return
  if(k===2){
   const id=a+'/'+b
   let tile=tiles.get(id)
   if(!tile)tiles.set(id,tile={p:[],c:[]})
   for(let i=2;i<verts.length;i++)for(const v of [verts[0],verts[i-1],verts[i]]){
    tile.p.push(v[2],v[3],v[4]);tile.c.push(v[5],v[6],v[7])
   }
   return
  }
  let l=Infinity,h=-Infinity
  for(const v of verts){l=Math.min(l,v[k]);h=Math.max(h,v[k])}
  const first=Math.floor(l/88),last=Math.max(first,Math.ceil(h/88)-1)
  for(let n=first;n<=last;n++){
   let poly=verts
   if(first!==last)for(const sign of [1,-1]){
    const edge=(n+(sign<0?1:0))*88,next=[]
    let prev=poly.at(-1)
    for(const v of poly){
     const d=(v[k]-edge)*sign,e=(prev[k]-edge)*sign
     if(d*e<0)next.push(v.map((x,i)=>mix(x,prev[i],d/(d-e))))
     if(d>=0)next.push(v)
     prev=v
    }
    poly=next
   }
   split(k?a:n,k?n:b,poly,k+1)
  }
 }
 for(let i=0;i<p.length;i+=9){
  const tri=[]
  for(let j=i;j<i+9;j+=3){
   const x=p[j],z=p[j+2]
   tri.push([x,z,coord(0,x,z),p[j+1],coord(1,z,x),m.c[j],m.c[j+1],m.c[j+2]])
  }
  split(0,0,tri,0)
 }
}
function streetscape(){
 const furniture=new Batch(),rails=new Batch(),walls=new Batch()
 const ground=town(furniture,{front:walls,awning:walls,west:walls,back:walls,east:walls,upper:walls},rails)
 ground.set()
 for(let i=-3;i<=13;i++)for(let j=-4;j<=3;j++)ground.tile(88*i+44,88*j+44,88,88,-.002,'7a7974')
 sliceStreets(ground);sliceStreets(rails);sliceStreets(furniture);sliceStreets(terminal())
 for(const [id,m] of tiles)tiles.set(id,context(m))
 neighbors.set('store',context(projectBatch(walls),'store'))
}
function blockMeshes(cell){
 const id=cell.a+'/'+cell.b
 if(!districts.has(id)){
  const zones=byCell.get(id),parts=[]
  if(zones){
   const parcels=new Map()
   const base=finishAdolphus(districtSurvey(new Batch(),zones,false,null,r=>{
    const g=new Batch()
    parcels.set(r.id,g)
    return g
   }))
   if(base.p.length)parts.push(context(projectBatch(base)))
   for(const [name,g] of parcels)if(g.p.length)parts.push(context(projectBatch(g),name))
  }else{
   const m=districtBlock(cell,false)
   if(m.p.length)parts.push(context(projectBatch(m),id))
  }
  districts.set(id,parts)
 }
 return districts.get(id)
}
function surroundings(site,records){
 if(!tiles.size)streetscape()
 const [a,b]=cellOf(site),inside=(x,z)=>Math.abs(x-a)<=1&&Math.abs(z-b)<=1
 const parts=[]
 for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
  const m=tiles.get(i+'/'+j)
  if(m)parts.push(m)
 }
 for(const cell of blocks){
  const end=cell.a+(cell.triple?2:cell.joined?1:0)
  if(cell.a<=a+1&&end>=a-1&&Math.abs(cell.b-b)<=1)parts.push(...blockMeshes(cell))
 }
 if(inside(0,0))parts.push(neighbors.get('store'))
 for(const r of records){
  if(r.key===site.key||!inside(...cellOf(r)))continue
  if(!neighbors.has(r.key))neighbors.set(r.key,context(build(r.key,0),r.key))
  parts.push(neighbors.get(r.key))
 }
 return parts
}
// Common perspective and framing for WebGL and the offline plates.
function buildingFrame(p,yaw,pitch,aspect){
 const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),r=Math.cos(pitch)
 const f=[s*r,-t,c*r],u=[c,0,-s],v=[s*t,r,c*t]
 const lens=2.55,kx=aspect*.86/lens,ky=.77/lens
 let l=-Infinity,h=l,b=l,a=l,near=Infinity,far=-Infinity
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],z=p[i+2],d=x*f[0]+y*f[1]+z*f[2]
  near=Math.min(near,d);far=Math.max(far,d)
  const U=x*c-z*s,V=x*v[0]+y*r+z*v[2]
  l=Math.max(l,-U-kx*d);h=Math.max(h,U-kx*d)
  b=Math.max(b,-V-ky*d);a=Math.max(a,V-ky*d)
 }
 const distance=Math.max((l+h)/(2*kx),(a+b)/(2*ky))
 const mid=(near+far)/2
 return {center:f.map((q,i)=>u[i]*(h-l)/2+v[i]*(a-b)/2+q*mid),distance:distance+mid}
}
function buildingCamera(frame,yaw,pitch,aspect,zoom=1,shift=0){
 const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),r=Math.cos(pitch)
 const f=[s*r,-t,c*r],lens=2.55
 const eye=frame.center.map((x,i)=>x-f[i]*frame.distance*zoom+(i===1?shift:0))
 return {eye,f,u:[c*lens/aspect,0,-s*lens/aspect],v:[s*t*lens,r*lens,c*t*lens]}
}
// Visibility probes from actual model vertices. Keep only the nearest
// surface in each screen bin, so buildings behind the subject stay put.
function sightlines({eye,f,u,v},p){
 const bins=new Array(32*32)
 const stride=3*Math.max(1,Math.floor(p.length/24000))
 for(let i=0;i<p.length;i+=stride){
  const x=p[i]-eye[0],y=p[i+1]-eye[1],z=p[i+2]-eye[2]
  const d=x*f[0]+y*f[1]+z*f[2]
  if(d<=.07)continue
  const a=Math.floor(16+16*(x*u[0]+z*u[2])/d),b=Math.floor(16+16*(x*v[0]+y*v[1]+z*v[2])/d)
  if(a<0||a>=32||b<0||b>=32)continue
  const k=a+b*32
  if(!bins[k]||bins[k][3]>d)bins[k]=[x,y,z,d]
 }
 return bins.filter(Boolean)
}
function blocksView({lo,hi,structure},eye,rays){
 if(!structure||hi[1]<.4)return false
 if(eye.every((x,i)=>x>=lo[i]&&x<=hi[i]))return true
 for(const r of rays){
  let start=0,end=.998
  for(let i=0;i<3;i++){
   const a=(lo[i]-eye[i])/(r[i]||1e-10),b=(hi[i]-eye[i])/(r[i]||1e-10)
   start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b))
   if(end<=start)break
  }
  if(end>start)return true
 }
 return false
}
const blockPitch=.235
function blockYaw(b){
 if(b.blockYaw!=null)return b.blockYaw
 // Stay on the catalogued facade, turning enough to expose a second face.
 const quarter=PI/2,corner=Math.floor(b.yaw/quarter)*quarter
 return corner+clamp(b.yaw-corner,.46,quarter-.46)
}
return {build,atlas,Batch,terminal,railcar,locomotive,equipmentDistance,drawBridge,drawValley,surroundings,buildingFrame,buildingCamera,sightlines,blocksView,blockPitch,blockYaw,makers,PARCELS,SECTIONS,metres}
