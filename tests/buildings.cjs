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
 const yaw=kit.blockYaw(b),ratio=360/267
 const frame=kit.buildingFrame(m.p,yaw,kit.blockPitch,ratio)
 const camera=kit.buildingCamera(frame,yaw,kit.blockPitch,ratio)
 assert(frame.distance>0&&camera.eye.every(Number.isFinite),b.name)
 const rays=kit.sightlines(camera,m.p)
 assert(rays.length>0,b.name)
 assert(!street.some(o=>o.structure===b.key),b.name)
 assert(street.filter(o=>!o.structure).length>=9,b.name)
 assert(street.every(o=>o.c[0]===o.c[1]&&o.c[0]===o.c[2]&&o.uv[0]===-1),b.name)
 assert.match(b.plate,/^\/assets\/portrait-[a-f0-9]{20}\.png$/,b.name)
 const png=fs.readFileSync(b.plate.slice(1))
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',b.name)
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[360,267])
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
const obstacle={structure:'neighbor',lo:[-1,0,2],hi:[1,6,4]}
assert(kit.blocksView(obstacle,[0,3,0],[[0,0,8]]))
assert(kit.blocksView(obstacle,[0,3,3],[]))
assert(!kit.blocksView(obstacle,[0,3,0],[[0,0,1]]))
assert(!kit.blocksView(obstacle,[3,3,0],[[0,0,8]]))
console.log('Checked',buildings.length,'buildings across all three tiers and block meshes')
