// Stream only registered sites. The postal and Scottish Rite studies have
// their own local frames until their blocks are added to the street survey.
const nineParts=new Set<string>()
const nineSites=[
 ['Neiman',buildNeiman,neimanPart,0.33],
 ['Interurban',buildInterurban,interurbanPart,0.33],
 ['Baker',buildBaker,bakerPart,0.39],
 ['Davis',buildDavis,davisPart,0.88],
 ['Petroleum',buildPetroleum,petroleumPart,0.57],
 ['Power',buildPower,powerPart,0.57],
 ['Criminal',buildCriminal,criminalPart,0.65]
].map(([name,build,include,margin])=>{
 const points=[],edges=[]
 for(let section of Object.values(SECTIONS))for(let r of section){
  if(!include(r.id))continue
  nineParts.add(r.id)
  const p=r.p.map(([x,z])=>metres({x,z}))
  points.push(...p)
  if(r.y>1.7)continue
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],u=b.x-a.x,v=b.z-a.z,l=u*u+v*v
   if(l>.0001)edges.push({a,u,v,l})
  }
 }
 const X=points.map(p=>p.x),Z=points.map(p=>p.z)
 return {name,build,margin,edges,bounds:[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]}
})
function nineBlocks(p){
 const q=metres(p)
 for(const site of streamedSites){
  if(!site.margin)continue
  const [x0,x1,z0,z1]=site.bounds
  if(q.x<x0-1||q.x>x1+1||q.z<z0-1||q.z>z1+1)continue
  for(const {a,u,v,l} of site.edges){
   let x=q.x-a.x,z=q.z-a.z,t=clamp((x*u+z*v)/l,0,1)
   if((x-t*u)**2+(z-t*v)**2<site.margin**2)return true
  }
 }
 return false
}
