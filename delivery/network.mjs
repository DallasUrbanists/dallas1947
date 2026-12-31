// Only encode columns already exactly representable at the given scale.
// Keep other floating-point values as their original JSON numbers.
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'

function differences(values,scale){
 const bytes=[]
 let prev=0
 for(const value of values){
  const n=Math.round(value*scale),diff=n-prev
  if(!Number.isSafeInteger(n)||!Object.is(n/scale,value)||Math.abs(diff)>0x3fffffff)return values
  let x=diff<0?-diff*2-1:diff*2
  while(x>=128){bytes.push((x&127)|128);x>>>=7}
  bytes.push(x)
  prev=n
 }
 return Buffer.from(bytes).toString('base64')
}
function pack(value){
 const dict=[],seen=new Map()
 function column(nums,scale=1e5){
  const d=differences(nums,scale)
  if(typeof d!=='string')return nums
  if(!seen.has(d)){seen.set(d,dict.length);dict.push(d)}
  return seen.get(d)
 }
 function table(points){
  const keys=Object.keys(points[0]||{})
  if(!keys.length||!points.every(p=>Object.keys(p).join()===keys.join()))return points
  return {keys,tuple:Array.isArray(points[0]),data:keys.map(k=>column(points.map(p=>p[k])))}
 }
 if(value.streets){
  const all=value.streets.flatMap(([,points])=>points)
  if(all.every(p=>p.length===2)&&value.streets.every(s=>s.length===2)){
   value.streets={rows:value.streets.map(([w,p])=>[w,p.length]),x:column(all.map(p=>p[0]),100),z:column(all.map(p=>p[1]),100)}
  }
 }else for(const route of value.arms||value){
  route.points=table(route.points)
  if(route.knots)route.knots=table(route.knots)
  for(const leg of route.legs||route.motion?.legs||[]){
   leg.clock=column(leg.clock)
   leg.speed=column(leg.speed)
  }
 }
 return [dict,value]
}
// This same decoder is serialized into the web module and used in build checks.
export function restoreNetwork([dict,value]){
 function column(index,scale=1e5){
  if(Array.isArray(index))return index
  const bytes=atob(dict[index]),nums=[]
  let prev=0,n=0,shift=0
  for(let i=0;i<bytes.length;i++){
   const b=bytes.charCodeAt(i)
   n|=(b&127)<<shift
   if(b&128){shift+=7;continue}
   prev+=(n>>>1)^-(n&1)
   nums.push(prev/scale)
   n=shift=0
  }
  if(shift)throw Error('Incomplete coordinate')
  return nums
 }
 function table(t){
  if(Array.isArray(t))return t
  const cols=t.data.map(i=>column(i))
  return cols[0].map((_,i)=>{
   const row=t.tuple?[]:{}
   for(let j=0;j<cols.length;j++)row[t.keys[j]]=cols[j][i]
   return row
  })
 }
 if(value.streets){
  if(!Array.isArray(value.streets)){
   const {x,z,rows}=value.streets,xs=column(x,100),zs=column(z,100)
   let i=0
   value.streets=rows.map(([w,n])=>[w,Array.from({length:n},()=>[xs[i],zs[i++]])])
  }
 }else for(const route of value.arms||value){
  route.points=table(route.points)
  if(route.knots)route.knots=table(route.knots)
  for(const leg of route.legs||route.motion?.legs||[]){
   leg.clock=column(leg.clock)
   leg.speed=column(leg.speed)
  }
 }
 return value
}
export function networkModule(key,value){
 const original='export default '+JSON.stringify(value)
 const encoded=JSON.stringify(pack(structuredClone(value)))
 const compact=restoreNetwork.toString()+'\nexport default restoreNetwork('+encoded+')'
 const before=gzipSync(original).length,after=gzipSync(compact).length
 assert.deepStrictEqual(restoreNetwork(JSON.parse(encoded)),value,key+' changed during packing')
 console.log(key,'gzip',before,'=>',Math.min(before,after))
 return after<before?compact:original
}
