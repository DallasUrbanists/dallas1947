// March 1947. Keep survey coordinates for contact, project each streamed batch once.
// F1-P01 is reused by the two pavilions, masonry return and passage roof.
const prioritySections=new Set<string>()
const prioritySites=[
 ['Greyhound','D3E',/^D3E-(P03|P04|X01)$/,0],
 ['Ferris','F1',/^F1-/,0],
 ['Records','B1',/^B1-P04$/, .49],
 ['Sanger','B3E',/^B3E-/, .49],
 ['Titche','B10',/^B10-(X01|I01|I02)$/, .49]
].map(([name,zone,pattern,margin])=>{
 const owns=(r)=>pattern.test(r.id)||(name==='Titche'&&r.f==='titche')
 const entries=SECTIONS[zone].filter(owns)
 const points=[],edges=[]
 for(const r of entries){
  prioritySections.add(r.id)
  const p=r.p.map(([x,z])=>metres({x,z}))
  points.push(...p)
  // Keep open drives, garden paths and overhead canopies out of wall tests.
  if(!margin||!r.n||r.y>1.7)continue
  for(let j=0;j<p.length;j++){
   const a=p[j],b=p[(j+1)%p.length],u=b.x-a.x,v=b.z-a.z,l=u*u+v*v
   if(l>.0001)edges.push({a,u,v,l})
  }
 }
 const X=points.map(p=>p.x),Z=points.map(p=>p.z)
 function* build(level){
  if(name==='Sanger')return yield* buildSanger(level)
  const g=new Batch()
  g.detail=level
  yield* districtSurvey(g,[zone],level>0,owns)
  projectBatch(g)
  return {p:Float32Array.from(g.p),c:Float32Array.from(g.c),uv:Float32Array.from(g.uv),surveyMetres:true}
 }
 return {name,edges,build,margin,bounds:[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]}
})
const streamedSites=[...nineSites,...prioritySites]
