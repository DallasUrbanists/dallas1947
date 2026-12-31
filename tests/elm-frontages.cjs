// Run with node tests/standalone.cjs --elm. Use the shipped renderer's
// survey frame, including the real camera and walking predicates.
const assert=require('node:assert/strict')
module.exports=state=>{
 const data=state(`(()=>{
  const tiers=[],sites=prioritySites.filter(s=>['Volk','Capitol','Rialto','Palace','Titche','Liggett','Melba'].includes(s.name))
  const {p,c,uv,surveyMetres}=elmFrontages()
  let lit=0
  for(let j=0;j<uv.length;j+=2)if(uv[j]===-7.25)lit++
  if(!surveyMetres||p.length!==c.length||p.length/3!==uv.length/2||
     ![p,c,uv].every(a=>a.every(Number.isFinite)))throw Error('Elm attribute mismatch')
  for(let i=0;i<3;i++){
   uiPrefs.quality=['low','medium','high'][i]
   const track=[],meshes={}
   for(const s of sites){
    const m=finishAdolphus(s.build(i))
    let n=0
    for(let k=0;k<m.uv.length;k+=2)if(m.uv[k]===-7.25)n++
    if(s.name==='Melba'){
     const peaks=[0,0]
     for(let k=0;k<m.p.length;k+=3){
      if(m.uv[k/3*2]!==-7.25||m.p[k+1]<17.65)continue
      peaks[Number(m.p[k]>1149.36)]++
     }
     if(Math.min(...peaks)<3)throw Error('Melba rays missing on a face '+peaks)
    }
    meshes[s.name]=[m.p.length/9,n/3]
   }
   for(const [a,b,z] of [[769,857,186],[905,934,186],[936,948,166],[982,1033,166]]){
    for(let x=a;x<=b;x+=.5)track.push([surveyWalk({x,z}),cameraSolidPoint({x,z})])
   }
   tiers.push({meshes,track})
  }
  return {tiers,triangles:p.length/9,lit:lit/3}
 })()`)
 assert(data.triangles<6000&&data.lit>100,'check Elm detail budget and light tags')
 for(const {meshes,track} of data.tiers){
  assert.equal(Object.keys(meshes).length,7)
  for(const name of ['Capitol','Rialto','Palace','Melba'])assert(meshes[name][1]>30,name+' lamps')
  assert.deepEqual(track,data.tiers[0].track)
  assert(track.every(([walk,cam])=>walk&&cam),'Elm street clearance')
  console.log(meshes)
 }
 console.log('Elm detail triangles',data.triangles,'lit',data.lit,'clear samples per tier',data.tiers[0].track.length)
}
