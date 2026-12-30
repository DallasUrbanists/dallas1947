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
// A zero-height, relatively positioned host can still download tiles.
assert.match(html,/\.paperMap\s*>\s*\.todayMap\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;/)
assert(html.includes('>Split</button>'))
assert(html.includes('role="slider"'))
assert(html.includes('#game-map{background-color:#f8f4f0}'))
const code=read('atlas/paper.js')+'\n'+read('roadmap/map-layout.js')+'\n'+read('atlas/app.js').split('const map=openMap()')[0]
 .replace('/*:surface*/',()=>read('roadmap/map-surface.js')).replace('return {journeyView,resize','return {atlasLineStyle,cornerCandidates,sameCorner,transitPoints,transitStyle,testLayers(map,list,today){modern=map;layers=list;todayOn=today;syncLandscape();modern=null;todayOn=false},landscapeGroup,paperRuns,paperOverlay,draw,visible,allRoutes,pick,canvas,menu,chooser,info,clear,journeyView,resize')+'\nopenMap()'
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
 for(const id of ['park','landcover_grass','landcover_wood','landcover_wetland'])assert.equal(m.landscapeGroup(id),'park')
 for(const id of ['water','waterway_river','waterway_other'])assert.equal(m.landscapeGroup(id),'water')
 for(const id of ['road_motorway','building','place_city','unknown'])assert.equal(m.landscapeGroup(id),null)
 const list=['water','waterway_river','park','landcover_grass','road_motorway','building'].map(id=>({id,group:m.landscapeGroup(id),original:'visible'}))
 const state=new Map()
 const fake={getLayoutProperty:id=>state.get(id),setLayoutProperty:(id,k,v)=>state.set(id,v)}
 const checkLayers=(year,water,park)=>{
  m.visible.water=water;m.visible.park=park
  m.testLayers(fake,list,year)
  for(const {id,group} of list)assert.equal(state.get(id),year||group==='water'&&water||group==='park'&&park?'visible':'none',id)
 }
 checkLayers(false,true,true)
 checkLayers(false,true,false)
 checkLayers(false,false,true)
 checkLayers(true,false,false)
 checkLayers(false,true,true)
 m.resize()
 ok(m.allRoutes.length===81&&!m.visible.offset,'default')
 const check=()=>{m.draw();const svg=m.canvas.innerHTML;ok(!/NaN|undefined|Infinity/.test(svg),'svg');return svg}
 const off=check()
 for(const [z,smooth,offset,radius] of [[0,1,2,0],[6,1,2,0],[12,1,2,0],[14,.55,2,2.5],[16,.1,2,5],[18,.1,3,22.5],[20,.1,4,40],[21,.1,4,40]]){
  const style=m.atlasLineStyle(512*2**z/(360*307400))
  for(const [key,v] of Object.entries({smooth,offset,radius,thickness:4}))assert(Math.abs(style[key]-v)<1e-8,key+' zoom '+z)
 }
 Object.assign(m.transitStyle,{smooth:.65,thickness:6.5,radius:8})
 const tuned=check()
 for(const route of m.allRoutes)ok(tuned.includes('data-feature="'+route.n+'" stroke="'+route.color+'" stroke-width="6.5"')||new RegExp('data-feature="'+route.n+'" stroke="[^"]+" stroke-width="6.5"').test(tuned),'width '+route.name)
 for(const key of Object.keys(m.transitStyle))delete m.transitStyle[key]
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
 // Verify both directions including through services, without altering the
 // original vehicle geometry or replacing deliberately separate streets.
 const route=id=>m.allRoutes.find(r=>+r.line===id)
 for(const [x,y] of [[1,6],[2,16],[3,4],[5,15],[7,8],[10,12],[11,14],[19,30],[20,22]]){
  const [a,b]=[x,y].map(route)
  const [left,right]=[a,b].map(m.cornerCandidates)
  for(const c of left)for(const d of right){
   if(c.arc||d.arc)assert(!m.sameCorner(c,d),'baked turn '+x+'/'+y)
  }
  if([7,19].includes(x)){
   assert.equal(a.paths.length,b.paths.length)
   a.paths.forEach(([p],i)=>assert(Math.hypot(...p.map((v,j)=>v-b.paths.at(-1-i)[1][j]))<.001))
  }
 }
 for(const id of [2,5,15]){
  const raw=city.routes.find(r=>+r.line===id)
  const rendered=route(id)
  assert(rendered.paths.length<raw.paths.length/2)
  const retained=new Set(rendered.paths.map(([p])=>String(p)))
  const distinct=m.cornerCandidates(raw).filter(c=>c.arc&&Math.abs(c.arc.turn)>.3&&
   Math.abs(c.vertex[0]-({2:-1589,5:-1450,15:-2130})[id])<1)
  assert(distinct.length)
  for(const c of distinct)for(const [pt] of raw.paths.slice(c.arc.i,c.arc.i+c.arc.n+1))assert(retained.has(String(pt)))
 }
 for(const id of [3,4,10,12,11,14,16,20,22,23])assert.deepEqual(route(id).paths,city.routes.find(r=>+r.line===id).paths)
 const services=city.routes.map(r=>({...r,points:[r.from,r.to]})).concat(lines.services)
 for(const service of services){
  const other=service.line==1?services.find(s=>s.line==6):null
  const runs=m.paperRuns(m.allRoutes,service,other)
  if(other){
   const paths=options=>[...m.paperOverlay(runs,p=>p,pts=>'M'+pts.join('L'),1,options).matchAll(/<path d="([^"]+)" fill="none" stroke="[^"]+" stroke-width="([^"]+)"/g)]
   // Check visible displacement, not just a change in SVG path strings.
   for(const tuning of [{radius:24,smooth:0},{radius:0,smooth:1}]){
    for(const raw of [[[0,0],[100,0],[100,100]],[[100,100],[100,.01],[100,0],[99.99,0],[0,0]]]){
     const pts=m.transitPoints(raw,tuning)
     assert(Math.min(...pts.map(([x,y])=>Math.hypot(100-x,y)))>7)
    }
    for(const run of runs){
     const raw=run.nodes.map(([x,y])=>[x*.01,y*.01]),idx=[]
     const pts=m.transitPoints(raw,tuning,idx)
     const moved=raw.filter(([x,y],i)=>Math.hypot(x-pts[idx[i]][0],y-pts[idx[i]][1])>2)
     assert(moved.length>=3,run.name+' should visibly bend at route scale')
    }
   }
   const base=paths({})
   assert.equal(base.length,2)
   for(const option of [{radius:10},{smooth:.8}])paths({...option,thickness:7}).forEach((line,i)=>{
    assert.equal(line[2],'7')
    assert.notEqual(line[1],base[i][1])
   })
   // At Elm and Pacific no pre-rounded vehicle samples should survive.
   const scale=512*2**16.96324/(360*307400)
   for(const pair of [runs,m.paperRuns(m.allRoutes,other,service)]){
    const [a,b]=pair
    assert.deepEqual(a.nodes,b.nodes.slice().reverse())
    assert.equal(a.nodes.filter(([x,y])=>Math.hypot(x-1174,y+1817)<400).length,3)
    const project=([x,y])=>[(x-1174)*scale,(y+1817)*scale]
    const traces=[]
    m.paperOverlay(pair,project,pts=>{traces.push(pts);return 'M'+pts.join('L')},scale,{offset:4,radius:0,smooth:0,thickness:4})
    assert.equal(traces[1].length,a.nodes.length)
    traces[0].forEach(([x,y],i)=>{
     const [u,v]=traces[1].at(-1-i),[cx,cy]=project(a.nodes[i])
     assert(Math.hypot((x+u)/2-cx,(y+v)/2-cy)<.001)
    })
   }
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

// Exercise the same control bindings at narrow and wide map sizes.
for (const width of [320,1000]) {
 const src=read('atlas/app.js')
 const controls=src.slice(src.indexOf('  years[2].textContent='),src.indexOf("  const legend=root.querySelector('.paperLegend')",src.indexOf('  years[2].textContent=')))
 let state,position
 const years=[{},{},{}], divider={setAttribute(){},hasPointerCapture:id=>id===1}
 const root={querySelector:()=>divider,style:{setProperty:(k,v)=>position=v}}
 new Function('root','years','displayYear','canvas',controls)(root,years,(...args)=>state=args,{getBoundingClientRect:()=>({left:10,width})})
 years[1].onclick()
 assert.deepEqual(state,[false,true])
 divider.onpointermove({pointerId:1,clientX:10+width*.75})
 assert.equal(position,'75%')
 for(const [key,value] of [['ArrowLeft','73%'],['End','100%'],['Home','0%']]){
  divider.onkeydown({key,preventDefault(){},stopPropagation(){}})
  assert.equal(position,value)
 }
 years[2].onclick()
 assert.deepEqual(state,[true,false])
 years[0].onclick()
 assert.deepEqual(state,[false,false])
}
