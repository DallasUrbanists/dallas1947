// Exercise the actual offline map code against a recording drawing interface.
// This checks interaction logic, not browser rendering or typography.
const vm=require('node:vm')
const assert=require('node:assert/strict')
module.exports=async function checkMap(page){
 const noop=()=>{},nodes=new Map(),queue=[]
 const viewport={width:850,height:510,top:0,left:0}
 let strokes=[],images=[],click
 class Image{
  set src(value){
   this.inline=value.startsWith('data:image/webp;base64,UklGR')
   assert(this.inline||/^tiles\/(?:[124]-\d-\d|p\d+(?:-\d+)?)\.webp$/.test(value))
   this.onload()
  }
 }
 class Path2D {
  moveTo(){this.starts=(this.starts||0)+1}
  lineTo(){}
  closePath(){}
 }
 const ctx=new Proxy({drawImage:(img,x,y,w,h)=>images.push(h),measureText:s=>({width:s.length*7}),stroke:p=>{if(p)strokes.push(p)}},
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
 const env={Image,URL,location:{protocol:'http:'},document:{querySelector:select,querySelectorAll:()=>[],addEventListener:(kind,fn)=>{if(kind==='click')click=fn},createElement:element},
  requestAnimationFrame:cb=>queue.push(cb),ResizeObserver:class {observe(){}},devicePixelRatio:1,Path2D,console}
 env.window=env.parent=env
 const context=vm.createContext(env)
 const step=code=>{
  const v=vm.runInContext(code,context,{filename:'roadmap-standalone.js',displayErrors:false})
  while(queue.length)queue.shift()()
  return v
 }
 select('#opacity').value='85'
 select('#printMode').value='auto'
 step(page.split('<script>')[1].split('</script>')[0])
 await new Promise(resolve=>setImmediate(resolve))
 const activate=dataset=>click({target:{closest:()=>({dataset})},detail:1})
 step("paintMap()")
 assert(images.length&&images.every(n=>n>0))
 assert.equal(select('#opacityValue').textContent,'85%')
 assert.match(select('#scale').textContent,/ mi$/)
 assert(strokes.filter(p=>p.starts===1).length>=557+31)
 for(const width of [850,360]){
  viewport.width=width
  step('actions.home()')
  for(const mask of [0,1,2,3,4,5,6,7]){
   for(const [i,layer] of ['history','research','build'].entries()){
    if(step('layers.'+layer)!==!!(mask&(1<<i)))activate({layer})
   }
   strokes=[];images=[];step('paintMap()')
   assert.equal(!!images.length,!!(mask&1))
   assert.equal(select('#opacity').disabled,!(mask&1))
   assert.equal(select('#emptyMap').hidden,!!mask)
   const paths=strokes.filter(p=>p.starts)
   if(!(mask&6))assert.equal(paths.length,0)
   if(mask&2)assert(paths.length>=588)
   if((mask&6)===4)assert(paths.length>=848&&paths.length<848+2*194+20)
   assert.equal(step('tasks.length'),5653)
  }
  activate({action:'sheets'})
  assert.match(select('#mapDate').textContent,/1950/)
  step('actions.home()')
  activate({action:'places'})
  const lookup=term=>{select('#placeQuery').value=term;select('#placeQuery').oninput();return select('#placeHits').innerHTML}
  assert.match(lookup('Uptown'),/North Dallas/)
  assert.match(lookup('Uptown'),/Little Mexico/)
  assert.match(lookup('Old East Dallas'),/East Dallas/)
  assert.match(lookup("Freedman's Town"),/North Dallas/)
  assert.match(lookup('block C9'),/Block C9/)
  activate({geo:'0'})
  assert.match(select('#article').innerHTML,/D6E/)
  assert.match(select('#article').innerHTML,/West End/)
  const block=step("blockIndex.find(n=>n.name==='Block C9')")
  activate({block:block.id})
  assert.match(select('#geoPath').innerHTML,/Block C9/)
  step("page('timeline')")
  assert.match(select('#milestones').innerHTML,/Block C9/)
  step("page('progress')")
  assert.match(select('#grid').innerHTML,/Block C9/)
  activate({action:'unblock'})
  for(let i=0;i<16;i++){
   activate({area:String(i)})
   assert.equal(step('district'),i)
   assert(select('#grid').innerHTML.includes(step('areas[district].name')))
   step("page('timeline')")
   assert.equal(select('#timelineDistrict').value,String(i))
   assert(select('#milestones').innerHTML.includes(step('areas[district].name')))
   step("page('neighborhoods')")
   assert(select('#overview').innerHTML.includes(step('areas[district].name')))
   step("page('progress')")
  }
  step("page('neighborhoods')")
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
  activate({layer:'research'});activate({layer:'build'})
  strokes=[];images=[];step('paintMap()')
  assert.equal(strokes.length,0)
  assert(images.includes(1360))
  assert.match(select('#mapDate').textContent,/sheet 8/)
  select('#printMode').value='vicinity'
  images=[];select('#printMode').onchange();step('paintMap()')
  assert(images.length&&!images.includes(1360))
  select('#opacity').value='0'
  images=[];select('#opacity').oninput();step('paintMap()')
  assert.equal(images.length,0)
  assert.equal(select('#opacityValue').textContent,'0%')
  select('#opacity').value='85';select('#printMode').value='auto'
  step('paintMap()')
  assert.match(select('#mapDate').textContent,/Selection hidden/)
  activate({layer:'research'});activate({layer:'build'})
  activate({action:'cityBook'})
  assert.equal((select('#directory').innerHTML.match(/data-district=/g)||[]).length,16)
  activate({district:'0'})
  assert.equal((select('#directory').innerHTML.match(/data-local=/g)||[]).length,9)
  activate({list:'open'})
  assert.match(select('#directory').innerHTML,/A9N/)
  activate({code:'D6E'})
  assert.match(select('#directory').innerHTML,/excluded/)
  activate({local:'market'})
  assert.match(select('#directory').innerHTML,/No surveyed blocks/)
  activate({local:'theater'})
  activate({code:'A8'})
  assert.match(select('#directory').innerHTML,/Palace Theatre/)
  activate({property:'A8-P15'})
  assert.match(select('#directory').innerHTML,/A8-P16/)
  activate({view:'progress'})
  assert.match(select('#grid').innerHTML,/Palace Theatre/)
  activate({tab:'timeline'})
  assert.match(select('#milestones').innerHTML,/Palace Theatre/)
  activate({local:'film'})
  activate({code:'F8'})
  activate({property:'F8-P04'})
  assert.match(select('#directory').innerHTML,/F8-P06/)
  activate({view:'neighborhoods'})
  assert.match(select('#overview').innerHTML,/F8-P04/)
  activate({code:'C9'})
  assert.match(select('#directory').innerHTML,/Financial District/)
  assert.match(select('#directory').innerHTML,/Shopping District/)
  activate({action:'places'})
  for(const [s,re] of [['Palace Theatre',/A8/],['412 Harwood',/Paramount/],['Stone Street',/B8W/],['Midtown Dallas',/C10/],['Scene Shop Row',/F8/],['Elm Street',/data-road/]])assert.match(lookup(s),re)
  activate({action:'dismiss'})
  activate({action:'census'})
  activate({sheet:'16'})
  assert.match(select('#article').innerHTML,/Sheet 16 of 16/)
  for(let i=0;i<16;i++){
   step('chart.centerDistrict('+i+');paintMap()')
   assert.match(select('#mapDate').textContent,/1950 census/)
  }
  for(let id=1;id<=17;id++){
   const sheet=id===17?13:id
   activate({sheet:String(sheet)})
   assert(select('#article').innerHTML.includes('data-locate="'+id+'"'))
   activate({locate:String(id)})
   step('paintMap()')
   assert.match(select('#mapDate').textContent,/1950 census/)
   assert.equal(select('#printMode').value,'auto')
   step('chart.zoom(6);paintMap()')
   select('#printMode').value='vicinity'
   step('paintMap()')
   assert.match(select('#mapDate').textContent,/Vicinity/)
   select('#printMode').value='auto'
  }
  step('actions.home()')
 }
 // Simulate asynchronous tile delivery and a missing optional file. The
 // embedded game resolves relative to the parent, not the roadmap page.
 const requests=[]
 env.parent={}
 env.Image=class {set src(url){requests.push([url,this])}}
 const map=step('makeBasemap()')
 const view={cx:0,cy:0,k:1,w:420,h:360,s:.02,opacity:1,auto:true}
 images=[];map.paint(ctx,view)
 assert.equal(requests.length,1)
 assert(requests[0][0].startsWith('data:image/webp;'))
 requests.shift()[1].onload()
 assert.match(map.paint(ctx,view),/Dallas Vicinity/)
 assert.equal(requests.length,0)
 view.s=.08
 assert.match(map.paint(ctx,view),/Loading detail/)
 assert.deepEqual(requests.map(r=>r[0]),['roadmap/tiles/4-0-1.webp','roadmap/tiles/4-1-1.webp'])
 requests.shift()[1].onerror()
 requests.shift()[1].onload()
 images=[]
 assert.match(map.paint(ctx,view),/Some detail unavailable/)
 assert.equal(images.length,2)
 assert.equal(requests.length,0)
 view.s=1
 map.paint(ctx,view)
 assert.equal(requests.filter(([url])=>url.startsWith('data:image/webp;')).length,2)
 assert(requests.length<=4)
 assert(requests.some(([url])=>url==='roadmap/tiles/p8.webp'))
 for(const [,img] of requests)img.onload()
 assert.match(map.paint(ctx,view),/sheet 8/)
 require('./game-map.cjs')(step,select)
}
