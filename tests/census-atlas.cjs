const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const cityScans=require('../roadmap/census-city.json')
const code=fs.readFileSync('roadmap/census-atlas.js','utf8').trim()
assert(fs.readFileSync('roadmap/index.html','utf8').includes(code))
assert.equal(cityScans.length,16)
const plates=new Set(),seen=new Set()
for(const [index,g] of cityScans.entries()){
 assert.equal(g.sheet,index+1)
 assert(g.rows.length)
 const counts=[0,0,0,0]
 for(const r of g.rows){
  plates.add(r[0])
  assert.equal(r[0]===17?13:r[0],g.sheet)
  counts[r[1]]++
  assert(r[2]>=56&&r[2]<=100)
  const k=r.slice(3,7).join(',')
  assert(!seen.has(k));seen.add(k)
  assert.equal(r.length,r[1]===2?13:7)
  if(r[1]===2){
   assert(r[7]&&r[8])
   for(const j of [3,5])assert(Math.hypot(r[j]-r[j+6],r[j+1]-r[j+7])<=49)
  }
  if(r[1]===3)assert(r[2]>=85)
 }
 assert.deepEqual(counts,g.counts)
}
assert.equal(plates.size,17)
for(const [width,height] of [[375,380],[980,580]]){
 const nodes={}
 const $=id=>nodes[id]??={clientWidth:width,clientHeight:height,style:{},dataset:{},
  showModal(){this.open=true},close(){this.open=false},querySelector:$,
  setAttribute(k,v){this[k]=v},getContext(){return {setTransform(){},clearRect(){}}}}
 for(const k of ['Scan','Adjust',2,3])$('#sa'+k).checked=true
 const scope={cityScans,$,performance,window:{matchMedia:()=>({matches:true})},cancelAnimationFrame(){},
  requestAnimationFrame(fn){fn()},ResizeObserver:class{observe(){}},makeBasemap:()=>({ready(){},pilot(ctx,view,density){
   assert(density>0&&view.flat().every(Number.isFinite))
  }})}
 vm.runInNewContext(code+'\nopenStreetAtlas()',scope)
 for(let page=0;page<=16;page++){
  $('#saSheet').value=String(page);$('#saSheet').onchange()
  const lines=$('#saLines')
  const initial=lines.viewBox
  assert(initial.split(' ').map(Number).every(Number.isFinite))
  $('#saPlus').onclick();assert.notEqual(lines.viewBox,initial)
  $('#saFit').onclick();assert.equal(lines.viewBox,initial)
  for(const val of [false,true]){
   $('#saAdjust').checked=val;$('#saAdjust').onchange()
   assert(!/NaN|Infinity/.test($('#saGroup2').d))
  }
  if(page===13)assert.equal($('#saGroup0').style.opacity,1)
 }
 $('#saClose').onclick()
 assert(!$('#streetAtlas').open)
}
console.log('All sheets and both viewports passed.',seen.size,'distinct fragments')
