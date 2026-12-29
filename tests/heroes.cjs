const fs=require('fs'), assert=require('node:assert/strict')
const frames=require('../model/heroes.json')
const html=fs.readFileSync('dist/index.html','utf8')
const embedded=JSON.parse(html.split('id="titleData">')[1].split('</script>')[0])
assert.equal(embedded.length,114)
assert.equal(new Set(frames.map(f=>f.id)).size,114)
assert.equal(new Set(embedded.map(f=>f.data)).size,114)
for(const [n,f] of frames.entries()){
 const hour=[38,39,69,79,80,99,102,110,103].includes(f.i)?19:17
 assert.ok(f.open&&Math.abs(f.sec-hour*3600)<=150&&Math.abs(f.cam.zoom-1/Math.tan(Math.PI/8))<1e-6)
 assert.equal(embedded[n].name,f.name)
 const bytes=fs.readFileSync('model/heroes/'+f.i+'.webp')
 assert.equal(bytes.toString('base64'),embedded[n].data)
}
console.log('114 unique landmark frames, camera, times and embedded assets verified')
const children=[],ui={titleData:{textContent:JSON.stringify(embedded.map(({name})=>({name,data:'stub'})))},
 titleName:{},titlePause:{setAttribute(){}},titleCaption:{},titleReel:{
 get lastElementChild(){return children.at(-1)},
 append(i){children.push(i)},replaceChildren(i){children.splice(0,children.length,i)}
}}
let fades=0
class FrameImage{
 set src(v){this.onload()}
 animate(keys,options){assert.equal(options.duration,900);fades++}
}
const render=require('node:vm').runInNewContext(fs.readFileSync('src/title.ts','utf8')+'\ntitleFrame',{
 $:id=>ui[id],Image:FrameImage,matchMedia:()=>({matches:false}),performance:{now:()=>0}
})
for(let n=0;n<=114;n++){
 assert.ok(render(n*4000))
 assert.ok(children.length<=2)
 render(n*4000+3999)
 assert.equal(ui.titleName.textContent,frames[n%114].name)
}
assert.equal(fades,114)
ui.titlePause.onclick()
render(500000)
assert.equal(ui.titleName.textContent,frames[0].name)
console.log('Full four-second loop, crossfades, pause and wraparound passed')
