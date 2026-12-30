import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync(new URL('./elevations.json',import.meta.url)))
const spec=data.bridges.find(b=>b.id==='BR-001')
const deck=data.surfaces.find(s=>s.id===spec.upper),cut=data.surfaces.find(s=>s.id===spec.lower)
const cx=deck.origin.x,cz=cut.origin.z,half=deck.width/2
const {slope,spacing,count}=spec.rail
const axisX=(track,z)=>cx+((count+1)/2-track)*spacing+slope*(z-cz)
const blend=(a,b,t)=>a+(b-a)*t
// Keep the platform and remote route controls. Separate the paired yard
// leads across the entire bridge before bending toward the two north exits.
export function plazaLead(path,track,back){
 const points=back?[...path].reverse():path
 const start=points.findLastIndex((p,i)=>i<100&&p.z<=-34)
 const a=points[start],prior=points[start-1]
 const west=points.some(p=>p.x< -420&&p.x> -700&&Math.abs(p.z-226)<6)
 const end=points.findIndex((p,i)=>i>start&&(west?p.x< -423:p.z>=300))
 if(!prior||end<=start)throw Error('Missing lead controls '+track)
 const out=points.slice(0,start+1)
 const hermite=(p,q,m,n)=>{
  const h=q.z-p.z,k=Math.ceil(h/5)
  for(let i=1;i<=k;i++){
   const t=i/k
   out.push({x:blend(p.x,q.x,t*t*(3-2*t))+h*t*(1-t)*(m*(1-t)-n*t),z:blend(p.z,q.z,t)})
  }
 }
 const on=z=>({x:axisX(track,z),z})
 hermite(a,on(55),(a.x-prior.x)/(a.z-prior.z),slope)
 for(let z=60;z<114;z+=5)out.push(on(z))
 const b=on(114),c=points[end],d=points[end+1]
 out.push(b)
 if(west){
  const x=b.x+slope*(c.z-b.z)
  for(let i=1;i<=48;i++){
   const t=i/48
   out.push({x:blend(blend(b.x,x,t),blend(x,c.x,t),t),z:blend(blend(b.z,c.z,t),c.z,t)})
  }
 }else hermite(b,c,slope,(d.x-c.x)/(d.z-c.z))
 out.push(...points.slice(end+1))
 return back?out.reverse():out
}
export function compileCrossing(terrain,rail,project){
 const [west,east]=[cx-half,cx+half]
 const [south,north]=[deck.origin.z,deck.origin.z+deck.profile.at(-1)[0]]
 const at=x=>{
  const s=x-cut.origin.x
  const i=cut.profile.findIndex(([t])=>t>=s)
  if(i<=0)return 0
  const [l,a]=cut.profile[i-1],[r,b]=cut.profile[i]
  return blend(a,b,(s-l)/(r-l))
 }
 const supports=[-spec.abutment,-7.5,7.5,spec.abutment].map((v,i)=>({z:cz+v,width:i===0||i===3?2:spec.pier}))
 const {divider,setback,soffit}=spec.walkPortal
 const curb=spec.roadFt*.1524,walkWidth=spec.walkFt*.3048
 const walkStart=curb+divider+2*setback
 const streets=spec.streets.map(st=>{
  const z=cz+st.offset
  // Join the Phase 0 street fragments by their shared survey endpoints.
  const paths=terrain.streets.filter(([w,p])=>w===spec.roadFt&&p.some(([x,y])=>x>west&&x<east&&Math.abs(y-z)<5)).map(([,p])=>p)
  const joins=new Set(paths.flatMap(p=>[String(p[0]),String(p.at(-1))]))
  for(const [w,p] of terrain.streets){
   if(w!==spec.roadFt||paths.includes(p))continue
   if([p[0],p.at(-1)].some(([x,y])=>x>east&&joins.has(String([x,y]))))paths.push(p)
  }
  const ordered=paths.flat().sort(([x],[y])=>x-y).filter(([x],i,a)=>!i||a[i-1][0]!==x)
  if(!ordered.length||ordered[0][0]>west||ordered.at(-1)[0]<east)throw Error('Incomplete passage '+st.name)
  const [lo,hi]=[...supports].filter(s=>s.z<z).slice(-1).concat(supports.find(s=>s.z>z))
  const left=z-lo.z-lo.width/2,right=hi.z-z-hi.width/2
  const partition=st.walk?z+st.walk*(curb+setback+divider/2):null
  const outer=st.walk>0?right:left
  const lateral=st.walk?Math.min(setback,outer-walkStart-walkWidth,(st.walk>0?left:right)-curb):Math.min(left,right)-curb
  const span=st.walk?(st.walk>0?left:right)+curb+setback:left+right
  const walkOffset=st.walk*(walkStart+walkWidth/2)
  const points=ordered.map(([x,y])=>[x,blend(y,z,Math.max(0,Math.min(1,(half+45-Math.abs(x-cx))/45)))])
  for(const path of paths)for(const p of path)p[1]=points.find(([x])=>x===p[0])[1]
  for(const x of [west,east])points.push([x,z])
  points.sort(([x],[y])=>x-y)
  const high=Math.max(...[west,east,...cut.profile.map(([t])=>t+cut.origin.x).filter(x=>x>west&&x<east)].map(at))
  // At the portals include ceiling fixtures and the pavement surface.
  const gap=-deck.thickness-spec.lampDepth-high-.035
  const walkGap=st.walk?soffit-high-.145:null
  const checks={roof:gap-spec.roof,walk:st.walk?walkGap-1.905:null,overhead:gap-spec.overhead,lateral}
  if(Object.values(checks).some(v=>v!=null&&v<0))throw Error('Clearance conflict '+st.name+' (m) '+JSON.stringify(checks))
  return {...st,z,points,span,gap,walkGap,walkOffset,partition,checks,visit:project({x:cx,z:z+walkOffset})}
 })
 const tracks=Array.from({length:count},(_,i)=>{
  const track=i+1
  const arms=[...new Set(rail.routes.filter(r=>r.track===track).flatMap(r=>r.legs.map(l=>l.arm)).filter(j=>rail.arms[j]?.points.some(p=>p.z>65&&p.z<100&&Math.abs(p.x-cx)<half)))]
  if(!arms.length)throw Error('No rail lead '+track)
  const x=axisX(track,cz)
  const margin=half-Math.max(...[south,north].map(z=>Math.abs(axisX(track,z)-cx)))-1.75
  if(margin<0||spacing/Math.hypot(1,slope)<3.5)throw Error('Rail clearance '+track)
  return {track,x,arms,margin,visit:project({x,z:cz})}
 })
 return {...spec,streets,tracks,cx,cz,west,east,south,north,supports,thickness:deck.thickness,
  profile:cut.profile.map(([s,y])=>[s+cut.origin.x,y]),center:project({x:cx,z:cz})}
}
