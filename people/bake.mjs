// Build once per source revision. Only MakeHuman geometry enters the game renderer.
import fs from 'node:fs'
import {stripTypeScriptTypes as strip} from 'node:module'
const read=f=>fs.readFileSync(f,'utf8')
const motion=strip(read('src/motion.ts')),world=strip(read('src/world.ts'))
const pre=motion.split('function sample')[0]+motion.match(/function world[^\n]+/)[0]+'\n'+world.slice(world.indexOf('const V='),world.indexOf('const atlas='))+world.slice(world.indexOf('class Batch'),world.indexOf('function town'))
const make=Function('MH','PEOPLE',pre+'\n'+strip(read('people/original.ts'))+'\n'+read('people/motion.js')+'\n'+read('people/figures.js')+'\nreturn tailor')(JSON.parse(read('model/hm08.json')),JSON.parse(read('model/people.cache')))
const pack=a=>Buffer.from(a.buffer).toString('base64')
const result=[]
for(let id=0;id<6;id++){
 const poses={},frames=[]
 for(const [name,n,dur] of [['idle',4,4],['walk',14,1],['run',16,.68],['sit',1,1],['drive',6,6]]){
  poses[name]=[frames.length,n,dur]
  for(let i=0;i<n;i++)frames.push(make(id,0,name,i*dur/n).p)
 }
 const colors=Array.from({length:id<4?6:1},(_,i)=>make(id,i,'idle',0).c)
 const ref=frames[0],groups=new Map(),indices=[],unique=[],paints=[],palette=new Map()
 if(frames.some(p=>p.length!==ref.length||!p.every(Number.isFinite)))throw Error('topology '+id)
 for(let i=0;i<ref.length;i+=3){
  const key=[0,5,20,34,36].map(j=>frames[j].slice(i,i+3).map(v=>Math.round(8192*v))).join('/')
  if(!groups.has(key)){groups.set(key,unique.length);unique.push(i)}
  indices.push(groups.get(key))
  const c=colors.map(p=>p.slice(i,i+3).map(v=>Math.round(255*v)))
  if(!palette.has(String(c)))palette.set(String(c),[palette.size,c])
  paints.push(palette.get(String(c))[0])
 }
 if(unique.length>65535||palette.size>255)throw Error('packing')
 const samples=frames.map(p=>pack(Int16Array.from(unique.flatMap(i=>p.slice(i,i+3)),v=>Math.round(v*8192))))
 // Collapse a common rest mesh in spatial cells. Keep the same source vertex
 // for each cell through every pose so the reduced silhouettes remain articulated.
 function lod(size){
  const cells=new Map(),out=[],tints=[],seen=new Set()
  const map=unique.map((i,j)=>{
   const key=ref.slice(i,i+3).map(v=>Math.floor(v/size)).join(',')
   if(!cells.has(key))cells.set(key,j)
   return cells.get(key)
  })
  for(let i=0;i<indices.length;i+=3){
   const tri=indices.slice(i,i+3).map(k=>map[k])
   if(new Set(tri).size<3||seen.has(String(tri)))continue
   seen.add(String(tri));out.push(...tri);tints.push(...paints.slice(i,i+3))
  }
  return [pack(Uint16Array.from(out)),pack(Uint8Array.from(tints))]
 }
 console.log('HM08',id,ref.length/9,unique.length)
 result.push({poses,samples,colors:[...palette.values()].map(p=>p[1]),levels:[[pack(Uint16Array.from(indices)),pack(Uint8Array.from(paints))],lod(.044),lod(.089),lod(.145)]})
}
fs.writeFileSync('dist/cast5.json',JSON.stringify(result))
