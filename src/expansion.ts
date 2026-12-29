// March 1947. Use even-odd parity just like the Atlas shade, including
// detached polygons and holes. Index edges by northing for walking substeps.
function municipalBoundary(rings){
 const bands=new Map(),band=y=>Math.floor(y/256)
 for(const r of rings)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
  const ax=r[j],ay=r[j+1],bx=r[i],by=r[i+1],dx=bx-ax,dy=by-ay
  if(!dx&&!dy)continue
  const edge={ax,ay,by,dx,dy}
  for(let k=band(Math.min(ay,by)-64);k<=band(Math.max(ay,by)+64);k++){
   if(!bands.has(k))bands.set(k,[])
   bands.get(k).push(edge)
  }
 }
 return ([x,y])=>{
  let inside=false,near=false
  for(const {ax,ay,by,dx,dy} of bands.get(band(y))||[]){
   if((ay>y)!==(by>y)&&x<ax+(y-ay)*dx/dy)inside=!inside
   const t=Math.min(1,Math.max(0,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
   if((x-ax-t*dx)**2+(y-ay-t*dy)**2<=64**2)near=true
  }
  return {inside,near}
 }
}
const cityLimit=municipalBoundary(DALLAS_RINGS)
function cityStep(p){
 const {inside,near}=cityLimit(atlasFeet(metres(p)))
 if(near&&performance.now()>noticeEnd)notify('Dallas city limits  ·  M opens the map')
 return inside&&openPoint(p)
}

// Render-space AABBs can span several chunks. Retain stable draw order and
// keep recently visible cells in the update set until their meshes are evicted.
function districtChunks(bounds,size=256){
 const bins=new Map(),cell=n=>Math.floor(n/size)
 function visit(x0,z0,x1,z1,fn){
  for(let x=cell(x0);x<=cell(x1);x++)for(let z=cell(z0);z<=cell(z1);z++)fn(x+','+z)
 }
 bounds.forEach(({x0,z0,x1,z1},id)=>{
  if(![x0,z0,x1,z1].every(Number.isFinite))return
  visit(x0,z0,x1,z1,key=>{
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(id)
  })
 })
 let previous='',current=[]
 return ({x,z},range)=>{
  const key=[cell(x-range),cell(z-range),cell(x+range),cell(z+range)].join('/')
  if(key!==previous){
   previous=key
   const ids=new Set()
   visit(x-range,z-range,x+range,z+range,k=>{
    for(const id of bins.get(k)||[])ids.add(id)
   })
   current=[...ids].sort((a,b)=>a-b)
  }
  return current
 }
}
