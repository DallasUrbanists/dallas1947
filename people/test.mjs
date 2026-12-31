import fs from 'node:fs'
import assert from 'node:assert/strict'
const script=fs.readFileSync('dist/People_05.html','utf8').split('<script>')[1].split('</script>')[0]
const context={fillText(){},fillRect(){},createLinearGradient(){return {addColorStop(){}}},getImageData(){return {data:new Uint8ClampedArray(960*470*4).fill(229)}},putImageData(img){context.buffer=Buffer.from(img.data)}}
const nodes={}
function node(){return {style:{},getContext:()=>context,setAttribute(){},append(){},querySelector:()=>node(),clientWidth:960,clientHeight:470,children:[],value:-1}}
const document={createElement:node,getElementById:id=>nodes[id]??=node(),querySelectorAll:()=>[]}
document.getElementById('zoom').value=100
document.getElementById('scene').value='studio'
const probe=Function('document','assert','save',`
const window={},innerWidth=960,devicePixelRatio=.8,requestAnimationFrame=()=>{},matchMedia=()=>({matches:true})
class ImageData{constructor(data){this.data=data}}
`+script+`
let count=0
for(let id=0;id<6;id++){
 for(let v=0;v<colorways[id].length;v++){
  count++
  for(const pose of ['idle','walk','run','sit','drive']){
   for(const t of [0,.28,.66]){
    const models=pair(id,v,pose,t)
    assert.equal(models.length,2)
    for(const m of models){
     assert(m.p.length===m.c.length&&m.p.every(Number.isFinite)&&m.c.every(Number.isFinite))
     const ys=m.p.filter((q,i)=>i%3===1)
     assert(Math.min(...ys)>-.006&&Math.max(...ys)<2.1)
    }
   }
  }
 }
 focus=id;clip='idle';angle=0;refresh();save('pair'+id)
 angle=35;clip='sit';refresh();save('chair'+id)
 angle=90;clip='walk';refresh();save('step'+id);clip='run';time=.14;refresh();save('run'+id)
 angle=0;clip='drive';time=1.5;refresh();save('drive'+id)
 angle=90;refresh();save('side'+id)
 for(const pose of ['walk','run','drive']){
  const p=pair(id,0,pose,0),q=pair(id,0,pose,.56)
  for(let k=0;k<2;k++)assert(p[k].p.some((x,i)=>Math.abs(x-q[k].p[i])>.01))
 }
 const driving=pair(id,0,'drive',0),seated=pair(id,0,'sit',0)
 for(let k=0;k<2;k++)assert(driving[k].p.some((v,i)=>Math.abs(v-seated[k].p[i])>.05))
 angle=180;detail=true;refresh();detail=false
}
assert.equal(count,26)
for(const mode of ['main','auto','tram']){el('scene').value=mode;refresh()}
console.log('Passed 6 pairs, 26 looks, 390 paired pose samples, four angles and four scenes')
`)
probe(document,assert,name=>{if(process.env.DRAW)fs.writeFileSync('dist/'+name+'.raw',context.buffer)})
