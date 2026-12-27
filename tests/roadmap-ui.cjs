// Exercise the actual offline map code against a recording drawing interface.
// This checks interaction logic, not browser rendering or typography.
const vm=require('node:vm')
const assert=require('node:assert/strict')
module.exports=function checkMap(page){
 const noop=()=>{},nodes=new Map(),queue=[]
 const viewport={width:850,height:510,top:0,left:0}
 let strokes=[]
 class Path2D {
  moveTo(){this.starts=(this.starts||0)+1}
  lineTo(){}
  closePath(){}
 }
 const ctx=new Proxy({measureText:s=>({width:s.length*7}),stroke:p=>{if(p)strokes.push(p)}},
  {get:(t,k)=>t[k]??noop})
 function element(){
  return {style:{},classList:{toggle:noop,add:noop,remove:noop},offsetWidth:84,offsetHeight:40,
   dataset:{},value:'',textContent:'',innerHTML:'',focus:noop,scrollIntoView:noop,append:noop,
   setAttribute:noop,removeAttribute:noop,addEventListener:noop,getBoundingClientRect:()=>viewport,
   getContext:()=>ctx,querySelector:select,querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false}}
 }
 function select(key){
  if(!nodes.has(key))nodes.set(key,element())
  return nodes.get(key)
 }
 const env={location:{protocol:'http:'},document:{querySelector:select,querySelectorAll:()=>[],addEventListener:noop,createElement:element},
  requestAnimationFrame:cb=>queue.push(cb),ResizeObserver:class {observe(){}},devicePixelRatio:1,Path2D,console}
 env.window=env.parent=env
 const context=vm.createContext(env)
 const step=code=>{
  const v=vm.runInContext(code,context,{filename:'roadmap-standalone.js',displayErrors:false})
  while(queue.length)queue.shift()()
  return v
 }
 step(page.split('<script>')[1].split('</script>')[0])
 assert.match(select('#scale').textContent,/ mi$/)
 assert(strokes.filter(p=>p.starts===1).length>=557+31)
 for(const width of [850,360]){
  viewport.width=width
  step("actions.home();chart.selectRoad('dt-main-houston-record')")
  assert.match(select('#scale').textContent,/ ft$/)
  const card=select('#overview').innerHTML
  assert.equal((card.match(/data-attribute=/g)||[]).length,5)
  assert.match(card,/52 ft/)
  assert.match(card,/15 \/ 13 ft/)
  step("chart.roadFocus('paving')")
  assert.match(select('#article').innerHTML,/52 ft/)
  step("modal.close();chart.roadFocus()")
  assert.match(select('#scope').innerHTML,/5 checks/)
  step("page('neighborhoods');chart.findRoad()")
  select('#roadArea').value='outer'
  select('#siteQuery').value=''
  select('#roadArea').onchange()
  assert.match(select('#count').textContent,/363 of 557/)
  select('#siteQuery').value='Industrial'
  select('#siteQuery').oninput()
  assert.match(select('#count').textContent,/2 of 557/)
  step("modal.close();chart.selectRoad('R5-093')")
  assert.equal(step('district===regionalIndex'),true)
  assert.match(select('#overview').innerHTML,/1934/)
  assert.doesNotMatch(select('#overview').innerHTML,/\d+ ft/)
  step("chart.roadFocus();page('timeline');page('neighborhoods');actions.buildings()")
  assert.match(select('#overview').innerHTML,/C9-P17/)
 }
}
