const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('atlas/index.html','utf8').split('<script>')[1].split('let activeView,')[0]
const ctx=new Proxy({},{get:()=>()=>{}})
const {kit,buildings}=vm.runInNewContext(source+';({kit:atlasModels(),buildings})',{document:{createElement:()=>({getContext:()=>ctx})},Math,Float32Array})
function bounds(m){
 const box=[Infinity,Infinity,-Infinity,-Infinity]
 for(let i=0;i<m.p.length;i+=3){
  const x=m.p[i],z=m.p[i+2]
  box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],z)
  box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],z)
 }
 return box
}
for(const b of buildings){
 const m=kit.build(b.key,2),street=kit.surroundings(b,buildings)
 const tiers=[kit.build(b.key,0),kit.build(b.key,1),m]
 for(const part of [...tiers,...street]){
  assert(part.p.length&&part.p.length%9===0&&part.p.every(Number.isFinite),b.name)
  assert.equal(part.c.length,part.p.length)
  assert.equal(part.uv.length*3,part.p.length*2)
 }
 const pts=kit.SECTIONS[b.block]?.filter(p=>b.sites.includes(p.id)).flatMap(p=>p.p.map(([x,z])=>kit.metres({x,z})))||[]
 for(const tier of tiers){
  const [l,t,r,d]=bounds(tier)
  assert(b.key==='Union'||pts.some(({x,z})=>x>l-3&&x<r+3&&z>t-3&&z<d+3),b.name)
 }
}
console.log('Checked',buildings.length,'buildings across all three tiers and block meshes')
