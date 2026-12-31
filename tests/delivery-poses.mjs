import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {encodePoses,decodePoses} from '../delivery/poses.mjs'
const cast=JSON.parse(fs.readFileSync('dist/index.html','utf8').split('/*CAST_BEGIN*/')[1].split('/*CAST_END*/')[0])
const encoded=cast.map(p=>({...p,samples:encodePoses(p.samples)}))
const start=performance.now()
const restored=encoded.map(p=>decodePoses(p.samples))
const elapsed=performance.now()-start
let total=0
restored.forEach((a,i)=>a.forEach((frame,j)=>{
 total+=frame.length
 assert.deepEqual(Buffer.from(frame.buffer),Buffer.from(cast[i].samples[j],'base64'))
}))
const edge=[[-32768,32767,0],[32767,-32768,-1]].map(list=>Buffer.from(Int16Array.from(list).buffer).toString('base64'))
assert.deepEqual(decodePoses(encodePoses(edge)).map(v=>Array.from(v)),[[-32768,32767,0],[32767,-32768,-1]])
assert.throws(()=>decodePoses(['AA==']))
const size=data=>gzipSync(JSON.stringify(data)).length
assert(size(encoded)<size(cast)*0.4)
console.log('Lossless poses',{actors:cast.length,coordinates:total,original:size(cast),encoded:size(encoded),nodeDecodeMs:Math.round(elapsed)})
