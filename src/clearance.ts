// Test new scenery against every physical running path, including
// opposing coach lanes that share a single visible highway. A segment
// has a conservative half-width allowing for overhang and side clearance.
// Use projected metres throughout. Display offsets never enter the index.
function runningReserve(){
 const bins=new Map(),size=56
 for(const group of [cityLines,electricLines,COACHES.arms,RAIL.arms]){
  const margin=group===RAIL.arms?3.1:group===electricLines?2.65:2.5
  for(const {points} of group)for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
   const len=Math.hypot(dx,dz)
   if(!len)continue
   const n=Math.ceil(len/32)
   for(let j=0;j<n;j++){
    const x=a.x+dx*(j+.5)/n,z=a.z+dz*(j+.5)/n
    const key=Math.floor(x/size)*10000+Math.floor(z/size)
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push({x,z,u:dx/len,c:dz/len,l:len/(2*n),margin})
   }
  }
 }
 // Separating axes of oriented prop and segment. All production queries
 // are smaller than 20 m in radius. Larger audit queries expand the bins.
 return function obstructed(p,w,d=w){
  const span=20+w+d,u=sin(p.yaw||0),c=cos(p.yaw||0)
  for(let i=Math.floor((p.x-span)/size);i<=Math.floor((p.x+span)/size);i++)
  for(let j=Math.floor((p.z-span)/size);j<=Math.floor((p.z+span)/size);j++){
   const list=bins.get(i*10000+j)
   if(!list)continue
   for(const a of list){
    const x=p.x-a.x,z=p.z-a.z
    if(Math.abs(x)>span||Math.abs(z)>span)continue
    const cosA=Math.abs(c*a.c+u*a.u),sinA=Math.abs(c*a.u-u*a.c)
    const l=a.l+a.margin
    if(Math.abs(x*a.c-z*a.u)>a.margin+w*cosA+d*sinA||
       Math.abs(x*a.u+z*a.c)>l+w*sinA+d*cosA||
       Math.abs(x*c-z*u)>w+a.margin*cosA+l*sinA||
       Math.abs(x*u+z*c)>d+a.margin*sinA+l*cosA)continue
    return true
   }
  }
  return false
 }
}
const obstructed=runningReserve()
function propClear(p,x,z,w,d=w){
 return !obstructed({...world(p,x,z),yaw:p.yaw},w,d)
}
