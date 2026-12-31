import fs from 'node:fs'
import assert from 'node:assert/strict'
const script=fs.readFileSync('dist/People_02.html','utf8').split('<script>')[1].split('</script>')[0]
const context={fillText(){},fillRect(){},createLinearGradient(){return {addColorStop(){}}},getImageData(){return {data:new Uint8ClampedArray(960*470*4).fill(229)}},putImageData(img){context.buffer=Buffer.from(img.data)}}
const nodes={}
function node(){return {style:{},getContext:()=>context,setAttribute(){},append(){},querySelector:()=>({}),clientWidth:960,clientHeight:470,children:[],value:100}}
const document={createElement:node,getElementById:id=>nodes[id]??=node(),querySelectorAll:()=>[]}
const probe=Function('document','assert','save',`
const window={},innerWidth=960,devicePixelRatio=.74/.999,requestAnimationFrame=()=>{},matchMedia=()=>({matches:true})
class ImageData{constructor(data){this.data=data}}
`+script+`
for(clip of ['idle','walk','sit']){
 for(let n=0;n<10;n++){
  time=n*.1
  assert.equal(figures(clip,time).length,6)
  for(const m of figures(clip,time)){
   assert(m.p.length===m.c.length && m.p.every(Number.isFinite)&&m.c.every(Number.isFinite))
   const ys=m.p.filter((v,i)=>i%3===1)
   assert(Math.min(...ys)>-.005 && Math.max(...ys)<2.1)
  }
 }
 for(angle of [0,35,90,180]){
  el('lineup').value='compare';time=.25;el('scene').value='studio';refresh();save(clip+angle)
 }
}
for(const set of ['all','compare','men','women','new']){
 el('lineup').value=set;clip='idle';angle=0;detail=true;refresh();save(set)
}
for(const mode of ['main','auto','tram']){el('scene').value=mode;refresh()}
console.log('Passed six meshes, 30 pose samples, four angles and four scenes')
`)
probe(document,assert,name=>{if(process.env.DRAW)fs.writeFileSync('dist/'+name+'.raw',context.buffer)})
