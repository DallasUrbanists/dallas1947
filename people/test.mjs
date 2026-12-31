import fs from 'node:fs'
import assert from 'node:assert/strict'
const script=fs.readFileSync('dist/People_03.html','utf8').split('<script>')[1].split('</script>')[0]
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
  for(const pose of id===5?['sit']:id===4?['idle']:['idle','walk','sit']){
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
 angle=90;clip='walk';refresh()
 angle=180;detail=true;refresh();detail=false
}
assert.equal(count,26)
for(const mode of ['main','auto','tram']){el('scene').value=mode;refresh()}
console.log('Passed 6 pairs, 26 looks, 222 paired pose samples, four angles and four scenes')
`)
probe(document,assert,name=>{if(process.env.DRAW)fs.writeFileSync('dist/'+name+'.raw',context.buffer)})
