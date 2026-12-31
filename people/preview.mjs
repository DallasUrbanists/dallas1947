// Private Library preview. Keep the complete simulation, skip the embedded
// Atlas and title slideshow, and auto-start the sidewalk test without the CDN.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const html=fs.readFileSync('dist/index.html','utf8')
const [head,module]=html.split('<script type="module">')
const [code,tail]=module.split('</script>')
const body=head.replace(/id="titleData">.*?<\/script>/s,'id="titleData">[]</script>')
const source=code.slice(code.indexOf('const ELEVATION_DATA=')).replace('function titleFrame(now){','function titleFrame(now){return false;').replace('// REVIEW_LAUNCH','crowdStart()').replace('if(navigator.onLine&&','if(false&&')
// Delta code successive frames for the compressed preview only.
const cast=JSON.parse(source.split('/*CAST_BEGIN*/')[1].split('/*CAST_END*/')[0])
for(const g of cast){
 let prev
 g.samples=g.samples.map(s=>{
  const a=Buffer.from(s,'base64'),d=Buffer.from(a)
  if(prev)for(let i=0;i<a.length;i+=2)d.writeUInt16LE((a.readUInt16LE(i)-prev.readUInt16LE(i))&65535,i)
  prev=a
  return d.toString('base64')
 })
}
const packed=source.replace(/\/\*CAST_BEGIN\*\/.*?\/\*CAST_END\*\//s,()=>JSON.stringify(cast)).replace('const cast=PEOPLE',`for(const g of PEOPLE){
 let prev
 g.frames=g.samples.map(s=>{
  const a=new Int16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
  if(prev)for(let i=0;i<a.length;i++)a[i]+=prev[i]
  prev=a;return a
 })
}
const cast=PEOPLE`)
const encoded=gzipSync('const ATLAS_PAGE="";\n'+packed,{level:6}).toString('base64')
if(!source.includes('waveMeter'))throw Error('Build the game first')
const loader=`<script type="module">
document.getElementById('atlas').disabled=true
document.getElementById('atlas').title='Atlas available in the full download'
const bytes=Uint8Array.from(atob('${encoded}'),c=>c.charCodeAt(0))
const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
const module=document.createElement('script')
module.type='module'
module.textContent=await new Response(stream).text()
document.body.appendChild(module)
</script>`
console.log({total:html.length,head:head.length,body:body.length,code:code.length,source:source.length,encoded:encoded.length})
fs.writeFileSync('dist/Main_Akard_07.html',body+loader+tail)
