// CPU geometry review of the packaged world. Exercise the actual
// projected bodies. The scenery recorder replaces only mesh emission.
module.exports=state=>{
 const result=state(`(()=>{
  const records=new Map(),counts={},hits={},examples=[],groups=[]
  let low=Infinity,wires=0,positions=0,roof=0,tallest
  const fleet=fleetMeshes()
  for(const key of fleet.keys()){
   const p=fleet.get(key).p
   for(let i=1;i<p.length;i+=3)if(p[i]>roof){roof=p[i];tallest=key}
   fleet.drop(key)
  }
  // Avoid broad-phase assumptions about the long axis of a wall.
  function overlaps(a,b){
   const x=b.x-a.x,z=b.z-a.z
   const c=Math.abs(cos(a.yaw-b.yaw)),u=Math.abs(sin(a.yaw-b.yaw))
   return Math.abs(x*cos(a.yaw)-z*sin(a.yaw))<=a.w+b.w*c+b.l*u+.12&&
    Math.abs(x*sin(a.yaw)+z*cos(a.yaw))<=a.l+b.l*c+b.w*u+.12&&
    Math.abs(x*cos(b.yaw)-z*sin(b.yaw))<=b.w+a.w*c+a.l*u+.12&&
    Math.abs(x*sin(b.yaw)+z*cos(b.yaw))<=b.l+a.l*c+a.w*u+.12
  }
  const bin=(x,z)=>Math.floor(x/48)*10000+Math.floor(z/48)
  function put(p,w,l,kind){
   const k=bin(p.x,p.z)
   if(!records.has(k))records.set(k,[])
   records.get(k).push({...p,w,l,kind})
   counts[kind]=(counts[kind]||0)+1
  }
  const proto=Batch.prototype,old={...Object.getOwnPropertyDescriptors(proto)}
  function record(x,z,w,l,kind){
   const p=this.origin
   put({...world(p,x,z),yaw:p.yaw},w,l,kind)
  }
  try{
   proto.quad=proto.sign=proto.tile=proto.front=()=>{}
   proto.block=function(x,y,z,w,h,d){
    if(y+h/2<.29||y-h/2>5.2||w>32||d>33)return
    record.call(this,x,z,w/2,d/2,'fixture')
   }
   proto.pole=function(x,y,z,r,h,paint,n,r2=r){
    if(y>5.2)return
    const width=Math.max(r,r2)
    record.call(this,x,z,width,width,width>.3?'tree':'pole')
   }
   proto.cable=function(a,b,width,material){
    // Garden trees also use the cable primitive for wooden branches.
    if(material==='66523b')return
    low=Math.min(low,a[1],b[1]);wires++
   }
   for(const c of corridor.cells.values())corridorBatch(c,true)
   for(const c of [...environment.cells.values()]){
    if(urbanCore(c,-90)||!obstructed(c,65))continue
    neighborhoodBatch(c,2)
   }
  }finally{Object.defineProperties(proto,old)}
  if(low<roof+.10||wires<1000)throw Error('overhead '+[low,roof,wires])
  for(const [id,list] of [cityLines,electricLines,COACHES.arms,RAIL.arms].entries()){
   let total=0
   for(const [arm,r] of list.entries()){
    const roster=id===2?coachRoutes.filter(q=>q.incoming===r||q.outgoing===r):[]
    const longest=roster.sort((a,b)=>b.half-a.half)[0]
    const v=id<2?{route:r.index,kind:r.kind,truck:r.truck}:
     {arm,kind:id===2?'bus':'rail',coach:true,mainline:id===3,truck:id===3?7.28:longest.truck}
    const w=id===3?1.64:1.23,l=id===3?10:longest?.half??r.half
    const from=r.points[0].s,to=r.points.at(-1).s
    for(let s=from;s<=to;s+=2){
     const p=localAlong(r.points,s)
     if(urbanCore(p)||!cityLimit(atlasFeet(p)).inside)continue
     v.s=s
     const body=articulatedM(v)
     if(!Number.isFinite(body.yaw)||Math.abs(dist(body.front,body.rear)-2*v.truck)>.006)throw Error('truck chord '+[id,arm,s])
     body.w=w;body.l=l+1
     total++;positions++
     for(let i=Math.floor((body.x-32)/48);i<=Math.floor((body.x+32)/48);i++)
     for(let j=Math.floor((body.z-32)/48);j<=Math.floor((body.z+32)/48);j++){
      const cells=records.get(i*10000+j)
      if(!cells)continue
      for(const b of cells){
       if(Math.abs(body.x-b.x)>l+b.w+b.l+2||Math.abs(body.z-b.z)>l+b.w+b.l+2)continue
       if(overlaps(body,b)){
        const key=id+' '+b.kind
        hits[key]=(hits[key]||0)+1
        if(hits[key]<4)examples.push([id,arm,Math.round(s),b.kind,Math.round(b.x),Math.round(b.z),+b.w.toFixed(2),+b.l.toFixed(2)])
       }
      }
     }
    }
   }
   groups.push(total)
  }
  return {counts,hits,examples,low,roof,tallest,wires,positions,groups}
 })()`)
 console.log('Body clearance',JSON.stringify(result))
 if(result.positions<500000||Object.keys(result.hits).length)throw Error('Review clearance results')
}
