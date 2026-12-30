// Run after node build.mjs. Exercise actual SVG generation without a browser.
const fs=require('node:fs')
const read=path=>fs.readFileSync(path,'utf8')
const html=read('atlas/index.html')
const assert=require('node:assert/strict')
assert(html.includes('https://tiles.openfreemap.org/styles/liberty'))
assert(html.includes('new window.maplibregl.Map'))
assert(!html.includes('tile.openstreetmap.org/'))
assert(html.includes('https://www.openstreetmap.org/copyright'))
assert(!html.includes('basemaps.cartocdn.com'))
const code=read('atlas/paper.js')+'\n'+read('roadmap/map-layout.js')+'\n'+read('atlas/app.js').split('const map=openMap()')[0]
 .replace('/*:surface*/',()=>read('roadmap/map-surface.js')).replace('return {journeyView,resize','return {paperRuns,paperOverlay,draw,visible,allRoutes,pick,canvas,menu,chooser,info,clear,journeyView,resize')+'\nopenMap()'
const setup=(city,linesCatalog,width,code)=>{
const nodes={}
const el=()=>({getBoundingClientRect:()=>({left:0,right:0,top:0,bottom:0}),dataset:{},style:{},setAttribute(){},addEventListener(){},insertBefore(){},clientWidth:width,clientHeight:780,offsetHeight:180})
const document={createElement:el,querySelectorAll:()=>[],querySelector:q=>nodes[q]??=el()}
const ResizeObserver=class{observe(){}},matchMedia=()=>({matches:true}),requestAnimationFrame=()=>1
const performance={now:()=>0}
return eval(code)
}
const verify=(m,width)=>{
 const ok=(v,msg)=>{if(!v)throw Error(msg)}
 m.resize()
 ok(m.allRoutes.length===81&&!m.visible.offset,'default')
 const check=()=>{m.draw();const svg=m.canvas.innerHTML;ok(!/NaN|undefined|Infinity/.test(svg),'svg');return svg}
 const off=check()
 const toggle=(show,checked)=>m.menu.onchange({target:{dataset:{show},checked}})
 toggle('offset',true);ok(check()!==off,'fan')
 toggle('offset',false);ok(check()===off,'restore')
 let n=0
 for(const r of m.allRoutes){
  ok(r.paths.length===r.parts.length&&r.paths.every((pair,i)=>pair.flat().every(Number.isFinite)&&(!i||Math.hypot(...pair[0].map((x,j)=>x-r.paths[i-1][1][j]))<1)),r.name+' path')
  if(r.service){
   const p=r.paths.flat(),ids=r.towns.map(t=>p.findIndex(q=>String(q)===String(t.p)))
   ok(ids[0]===0&&ids.at(-1)===p.length-1&&ids.every((v,i)=>!i||v>ids[i-1]),r.name+' stops '+ids)
  }else ok(r.days.every(d=>d.calls.length===r.calls.length&&d.duration>d.calls.at(-1)),r.name+' times')
  m.chooser.value=String(r.n);m.chooser.onchange()
  ok(m.info.innerHTML.includes('data-schedule='),r.name+' panel')
  const attr='data-feature="'+r.n+'"'
  ok(check().includes(attr),r.name+' render')
  toggle('offset',true);ok(check().includes(attr),r.name+' offset')
  toggle('offset',false);n++
 }
 toggle('route',false);toggle('markers',false)
 const hidden=check()
 ok(m.allRoutes.every(r=>!hidden.includes('data-feature="'+r.n+'"')),'layer')
 return [width,n]
}
for(const width of [390,1366]){
 const city=JSON.parse(html.split('const city=')[1].split(';\n')[0])
 const lines=require('../atlas/services.json')
 const m=setup(city,lines,width,code)
 const services=city.routes.map(r=>({...r,points:[r.from,r.to]})).concat(lines.services)
 for(const service of services){
  const other=service.line==1?services.find(s=>s.line==6):null
  const runs=m.paperRuns(m.allRoutes,service,other)
  if(other){
   const keys=runs[0].pins.filter(p=>p.key).map(p=>p.name)
   const expected=['Myrtle at Lawrence','Forest & Latimer','Lamar & South Boulevard','Elm & Poydras','St. Paul & Pacific','Live Oak & Harwood','Cantegral & Bryan','Bryan & Washington','Matilda & Lindell','Matilda at Mockingbird']
   if(keys.join()!==expected.join())throw Error(keys.join())
   const render=k=>m.paperOverlay(runs,p=>p.map(x=>x*k),pts=>'M'+pts.join('L'),k)
   if(render(.005).includes('Forest &amp; Latimer')||render(.03).includes('Myrtle &amp; Southland')||!render(.1).includes('stroke="black"'))throw Error('zoom levels')
  }
  const svg=m.paperOverlay(runs,p=>p,pts=>'M'+pts.join('L'),1)
  if(!svg.includes('data-stop')||/NaN|undefined/.test(svg)||svg.includes('#175cb5')!==!!other)throw Error(service.name)
 }
 console.log(verify(m,width))
}
