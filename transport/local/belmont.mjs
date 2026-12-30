// Build the two operating tracks from the reviewed street cuts. No display
// lanes, cartographic offsets or SVG geometry are inputs to the vehicle model.
import fs from 'node:fs'
const fleet=JSON.parse(fs.readFileSync(new URL('services.json',import.meta.url))).fleet.tram
const {sin,cos,atan2,hypot,PI}=Math
const d=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const angle=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const shift=(p,x,z)=>({x:p.x+x*cos(p.yaw)+z*sin(p.yaw),z:p.z-x*sin(p.yaw)+z*cos(p.yaw)})
const round=n=>+n.toFixed(5)
function survey([a,b]){
 const x=a*.3048+.0069298*93684,y=b*.3048+.0006781*110906
 const k=.97014**2+.24254**2
 return {x:(.97014*x-.24254*y)/k,z:(-.24254*x-.97014*y)/k}
}
function project(a,b,p){
 const t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(d(a,b)**2||1)))
 return {t,gap:hypot(a.x+t*(b.x-a.x)-p.x,a.z+t*(b.z-a.z)-p.z)}
}
function reduce(pts,tolerance=3){
 let max=tolerance,j=0
 for(let i=1;i<pts.length-1;i++){
  const {gap}=project(pts[0],pts.at(-1),pts[i])
  if(gap>max){max=gap;j=i}
 }
 return j?[...reduce(pts.slice(0,j+1),tolerance).slice(0,-1),...reduce(pts.slice(j),tolerance)]:[pts[0],pts.at(-1)]
}
function spine(route){
 const raw=[route.paths[0][0],...route.paths.map(s=>s[1])].map(survey)
 // Match the game survey at Young, Elm and Pacific. Keep the recovered
 // Exline and Cantegral doglegs. Remove digitizing noise before fitting arcs.
 const young=raw.findIndex(p=>Math.abs(p.z+341)<6&&Math.abs(p.x-257.5)<8)
 const pacific=raw.findIndex(p=>Math.abs(p.z-255)<5&&Math.abs(p.x-1091)<6)
 if(young<0||pacific<young)throw Error('Check Lamar / St. Paul control points')
 return [...reduce(raw.slice(0,young+1)).slice(0,-1),{x:257.5,z:-341},{x:257.5,z:170},
  {x:1091,z:170},{x:1091,z:255},...reduce(raw.slice(pacific)).slice(1)]
}
export {survey,reduce,rail,leg}
function rail(path,lateral=fleet.lateral,loop=true,road=false){
 const points=[]
 function add(p,yaw,radius=0){
  const q=shift({...p,yaw},lateral,0),a=points.at(-1)
  const s=a?a.s+d(a,q):0
  if(!a||s>a.s+.0001)points.push({...q,yaw,s,radius})
 }
 add(path[0],angle(...path))
 for(let i=1;i<path.length-1;i++){
  const [a,b,c]=path.slice(i-1,i+2),h=angle(a,b),delta=angle(b,c)-h,turn=atan2(sin(delta),cos(delta))
  if(Math.abs(turn)<.001)continue
  const r=Math.sign(turn)*Math.min(road&&turn>0?(b.x===337.5||b.x===501?12:13.5):19,.49*Math.min(d(a,b),d(b,c))/Math.tan(Math.abs(turn)/2))
  if(Math.abs(r)<(road?12:17))throw Error('Review bend '+JSON.stringify([a,b,c,r]))
  const p=shift({...b,yaw:h},0,-r*Math.tan(turn/2))
  const n=Math.ceil(Math.abs(turn)/.045)
  for(let j=0;j<=n;j++){
   const yaw=h+turn*j/n
   add({x:p.x+r*(cos(h)-cos(yaw)),z:p.z+r*(sin(yaw)-sin(h))},yaw,Math.abs(r-lateral))
  }
 }
 add(path.at(-1),angle(...path.slice(-2)))
 const end=points.at(-1).s
 if(!loop)return {points,end}
 // Tangent balloon beyond each platform. Two reverse curves join parallel
 // tracks smoothly. Neither platform changes sides during a direction change.
 const R=19,alpha=Math.acos((1+lateral/R)/2)
 for(const turn of [alpha,-PI-2*alpha,alpha]){
  const a=points.at(-1),r=Math.sign(turn)*R,n=Math.ceil(Math.abs(turn)/.045)
  for(let i=1;i<=n;i++){
   const yaw=a.yaw+turn*i/n
   points.push({x:a.x+r*(cos(a.yaw)-cos(yaw)),z:a.z+r*(sin(yaw)-sin(a.yaw)),yaw,s:a.s+Math.abs(r*turn)*i/n,radius:R})
  }
 }
 return {points,end}
}
function stoppingPoint(points,end,call){
 const p=survey(call.center)
 let best=Infinity,s=0
 for(let i=1;i<points.length&&points[i].s<=end;i++){
  const a=points[i-1],b=points[i],{t,gap}=project(a,b,p)
  if(gap<best){best=gap;s=a.s+t*(b.s-a.s)}
 }
 if(best>35)throw Error(call.name+' leaves the alignment by '+best)
 // Keep the two trucks and front door off the turn.
 const curve=points.filter(q=>q.radius&&Math.abs(q.s-s)<9)
 if(curve.length)s=curve[0].s-10
 return s
}
// Forward and backward speed envelopes. Stretch slack uniformly. A slow leg
// can never be rescued by exceeding the existing streetcar limits.
function leg(points,s0,s1,seconds,limits=fleet){
 const n=Math.ceil((s1-s0)/2),ds=(s1-s0)/n,v=[0],t=[0]
 if(n<4)throw Error('Short stop interval '+[s0,s1])
 let j=1
 for(let i=1;i<n;i++){
  const s=s0+i*ds
  while(points[j].s<s)j++
  const a=points[j-1],b=points[j]
  const radius=(b.s-s<4&&b.radius)||(s-a.s<4&&a.radius)
  v[i]=Math.min(Math.sqrt(v[i-1]**2+2*limits.a*ds),radius?Math.sqrt(.96*radius):limits.limit?.(s)??limits.v)
 }
 v[n]=0
 for(let i=n-1;i>0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*limits.a*ds))
 for(let i=1;i<=n;i++)t[i]=t[i-1]+2*ds/(v[i-1]+v[i])
 const duration=Math.max(seconds,Math.ceil(t[n])),scale=duration/t[n]
 return {s0,ds,duration,clock:t.map(x=>round(x*scale)),speed:v.map(x=>round(x/scale))}
}
export function compileBelmont(city){
 const cards=['1','6'].map(id=>city.routes.find(r=>r.line===id))
 const path=spine(cards[0])
 return cards.map((r,k)=>{
  const {points,end}=rail(k?path.slice().reverse():path)
  const d=r.days[0],times=[0,...d.calls,d.duration]
  const names=[r.from,...r.calls.map(s=>s.name),r.to]
  const stations=[0,...r.calls.map(s=>stoppingPoint(points,end,s)),end]
  const stops=[],legs=[]
  let departure=0
  for(const [i,s] of stations.entries()){
   const dwell=i===0?30:i===stations.length-1?20:15
   if(i){
    const a=leg(points,stations[i-1],s,times[i]-times[i-1]-(i===stations.length-1?0:dwell))
    legs.push({...a,from:departure})
    departure+=a.duration+dwell
   }
   stops.push({name:names[i],s,arrival:departure-dwell,departure,dwell})
  }
  const turn=leg(points,end,points.at(-1).s,65)
  legs.push({...turn,from:departure})
  for(const day of r.days){
   day.calls=stops.slice(1,-1).map(s=>s.departure)
   day.duration=stops.at(-1).arrival
  }
  r.feet=Math.round(end/.3048)
  return {line:r.line,destination:k?'Myrtle':'Belmont',days:r.days.map(d=>d.starts),stops,legs,length:end,
   duration:departure+turn.duration,points:points.map(({x,z,yaw,s})=>({x,z,yaw,s,ref:s}))}
 })
}
