// Subtract replacement rectangles before drawing the base plane. Works on
// unrotated ground tiles in survey space, independent of scenery detail.
function groundTile(g,x,z,w,d,y,color,model=relief){
 if(!model.active)return g.tile(x,z,w,d,y,color)
 let regions=[[x-w/2,z-d/2,x+w/2,z+d/2]]
 for(const {lo,hi} of model.cuts){
  regions=regions.flatMap(([l,b,r,t])=>{
   const a=Math.max(l,lo.x),c=Math.min(r,hi.x),u=Math.max(b,lo.z),v=Math.min(t,hi.z)
   if(a>=c||u>=v)return [[l,b,r,t]]
   return [[l,b,a,t],[c,b,r,t],[a,b,c,u],[a,v,c,t]]
  })
 }
 for(const [l,b,r,t] of regions)if(l<r&&b<t){
  const v=model.valley
  if(v?.near({x:(l+r)/2,z:(b+t)/2},Math.max(r-l,t-b)/2))
   outsideValley(g,v,[{x:l,z:b},{x:r,z:b},{x:r,z:t},{x:l,z:t}],y,color)
  else g.tile((l+r)/2,(b+t)/2,r-l,t-b,y,color)
 }
}
function reliefMesh(model){
 const g=new Batch()
 for(const c of model.all){
  const lower=([x,y,z])=>[x,y-(c.thickness||.04),z]
  const side=(a,b)=>g.quad([a,b,lower(b),lower(a)],c.thickness?'8b8370':'89905e')
  const {rows,offsets}=c
  for(let i=1;i<rows.length;i++)for(let j=1;j<offsets.length;j++){
   const a=rows[i-1][j-1],b=rows[i][j-1],d=rows[i-1][j],e=rows[i][j]
   const shoulder=!c.linear&&Math.abs((offsets[j-1]+offsets[j])/2)>c.half
   g.quad([a,b,e,d],shoulder?'89905e':c.color||'7a7974')
   if(c.thickness)g.quad([a,d,e,b].map(lower),'645f58')
   if(i===1)side(d,a)
   if(i===rows.length-1)side(b,e)
   if(j===1)side(a,b)
   if(j===offsets.length-1)side(e,d)
  }
 }
 for(const b of model.bridges)drawBridge(g,model,b)
 return g
}

// Use the rendered model's local box, including overhangs and roof fittings.
const bodyEnvelopes=new WeakMap()
function bodyEnvelope(batch){
 if(bodyEnvelopes.has(batch))return bodyEnvelopes.get(batch)
 const p=batch.p,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 for(let i=0;i<p.length;i++){
  const k=i%3
  lo[k]=Math.min(lo[k],p[i]);hi[k]=Math.max(hi[k],p[i])
 }
 if(!p.length||![...lo,...hi].every(Number.isFinite))throw Error('Invalid vehicle mesh')
 const box={left:lo[0],right:hi[0],back:lo[2],front:hi[2],top:hi[1]}
 bodyEnvelopes.set(batch,box)
 return box
}
// Clip each underside triangle to the oriented vehicle footprint. A linear
// triangle attains its minimum at a vertex of the clipped polygon.
function vehicleClearance(model,pose,id,batch,line=undefined){
 const y=model.at(pose,id),box=bodyEnvelope(batch)
 if(y===null)throw Error('Vehicle off profile: '+id)
 const radius=Math.hypot(Math.max(-box.left,box.right),Math.max(-box.back,box.front))
 let margin=Infinity,obstruction=null
 function check(tri,c){
  let poly=tri.map(([x,y,z])=>({...local(pose,{x,z}),y}))
  for(const [key,edge,sign] of [['x',box.left,1],['x',box.right,-1],['z',box.back,1],['z',box.front,-1]]){
   if(!poly.length)return
   const out=[]
   let prev=poly.at(-1)
   for(const p of poly){
    const u=sign*(prev[key]-edge),v=sign*(p[key]-edge)
    if((u<0)!==(v<0)){
     const t=u/(u-v)
     out.push({x:mix(prev.x,p.x,t),z:mix(prev.z,p.z,t),y:mix(prev.y,p.y,t)})
    }
    if(v>=0)out.push(p)
    prev=p
   }
   poly=out
  }
  if(!poly.length||poly.every(p=>p.y<=y))return
  const gap=Math.min(...poly.map(p=>p.y))-c.thickness-y-box.top
  if(gap<margin){margin=gap;obstruction=c.id}
 }
 for(const c of model.all){
  if(!c.thickness||c.id===id||pose.x+radius<c.lo.x||pose.x-radius>c.hi.x||pose.z+radius<c.lo.z||pose.z-radius>c.hi.z)continue
  // The nose or tail can be on the connecting ramp before the pivot arrives.
  // Only a vehicle explicitly routed onto that ramp may treat it as support.
  const end=pose[c.axis]<c.lo[c.axis]?'start':pose[c.axis]>c.hi[c.axis]?'end':null
  if(end&&c.links?.[end]===id&&c.lines?.includes(line)&&
     Math.abs(pose[c.across]-c.origin[c.across])<=c.half)continue
  const {rows,stations}=c
  for(let i=1;i<rows.length;i++){
   const s=pose[c.axis]-c.origin[c.axis]
   if(s+radius<stations[i-1]||s-radius>stations[i])continue
   const [a,d]=rows[i-1],[b,e]=rows[i]
   check([a,b,e],c);check([a,e,d],c)
  }
 }
 return {margin,obstruction,clear:margin>=0}
}
const clearanceWarnings=new Set()
function vehiclePlacement(v,p,batch){
 if(!relief.active)return [p.x,0,p.z,p.yaw]
 const y=surfaceRise(v,p)
 const result=vehicleClearance(relief,p,surfaceOf(v),batch,v.line)
 if(!result.clear){
  const key=(v.key??v.kind??'vehicle')+' under '+result.obstruction
  if(!clearanceWarnings.has(key))console.warn('Insufficient clearance',key,result.margin,'m')
  clearanceWarnings.add(key)
 }
 return [p.x,y,p.z,p.yaw]
}
