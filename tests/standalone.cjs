// Test the packaged module against a minimal DOM and a recording WebGL interface.
// This checks event wiring and draw submission. It cannot check browser support.
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const profile=process.argv.indexOf('--profile'),begin=performance.now()
const html=fs.readFileSync(profile>0&&process.argv[profile+1]||'dist/index.html','utf8')
// The dark HUD and cream Help sheet both use kbd. Require the Help
// keycaps to specify both colors so the HUD foreground cannot leak in.
function checkTextContrast(selector,background){
 const rule=html.split(selector+'{')[1]?.split('}')[0]
 assert(rule,selector)
 function luminance(css){
  const hex=css?.replace(/var\((--[\w-]+)\)/g,(_,key)=>html.split(key+':')[1]?.split(';')[0])
  assert.match(hex||'',/^#[a-f\d]{6}$/i,selector)
  return hex.slice(1).match(/../g).reduce((sum,v,i)=>{
   const x=parseInt(v,16)/255
   return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  },.05)
 }
 const colors=Object.fromEntries(rule.split(';').map(x=>x.split(':')))
 const ratio=luminance(colors.color)/luminance(background||colors.background)
 assert(Math.max(ratio,1/ratio)>=4.5,selector+' text contrast')
}
checkTextContrast('#dialog .keyRow kbd')
checkTextContrast('#hudActions kbd')
checkTextContrast('#hudActions #exit kbd')
checkTextContrast('#sheet[data-view=time] #go:disabled')
checkTextContrast('#dialog input::placeholder','#fffaf0')
const code=html.split('<script type="module">')[1].split('</script>')[0]
const handlers={},docs={},noop=()=>{}
const register=(obj,k,v)=>(obj[k]??=[]).push(v)
const listeners=new Proxy({},{get:(obj,k)=>e=>handlers[k]?.forEach(f=>f(e))})
let vertices=0,frame,calls=0,live=0,peak=0,released=0,uploads=0,bytes=0,peakBytes=0,bound
const buffers=new Map(),arrays=new WeakMap()
let position,atOrigin=false,submitted=null,alpha=1,blending=false,partialDraws=0
let vehicleFades=0,revealUniform=0,revealDraws=0,opaqueDraws=0,shaderSources=[]
let dialUpload
const gl=new Proxy({
 bufferSubData(_,offset,data){
  if(!offset&&data.length===288&&Math.abs(data[0]-978.6)<6&&data[1]>106)dialUpload=data.slice()
 },
 getExtension:name=>name==='EXT_frag_depth'?{}:null,
 BLEND:3042,
 enable(cap){if(cap===this.BLEND)blending=true},
 disable(cap){if(cap===this.BLEND)blending=false},
 uniform1f(name,value){assert.equal(name,'wallAlpha');assert(value>=0&&value<=1);alpha=value},
 createBuffer(){const b={};buffers.set(b,0);live++;peak=Math.max(peak,live);return b},
 bindBuffer(_,b){bound=b},
 getAttribLocation:(_,name)=>name,
 vertexAttribPointer(name,size,type,norm,stride,offset){
   if(name==='position')position=arrays.get(bound)
   else{
     const data=arrays.get(bound)
     assert.equal(offset,name==='uv'?position.length*4:0)
     assert.equal(data.length,position.length/3*5)
   }
 },
 bufferData(_,data){arrays.set(bound,data);assert(buffers.has(bound));bytes+=data.byteLength;buffers.set(bound,data.byteLength);uploads++;peakBytes=Math.max(peakBytes,bytes)},
 deleteBuffer(b){assert(buffers.has(b));live--;bytes-=buffers.get(b);buffers.delete(b);released++},
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 getUniformLocation:(_,name)=>name,
 shaderSource:(_,source)=>shaderSources.push(source),
 uniform4fv:(u,v)=>{assert(v.length===4&&v.every(Number.isFinite));if(u==='reveal')revealUniform=v[3];if(u==='place')atOrigin=v.every(x=>!x)},
 drawArrays:(mode,start,n)=>{assert(n>0);vertices+=n;if(alpha<1){assert(blending);if(atOrigin)partialDraws++;else vehicleFades++}if(submitted&&atOrigin&&!revealUniform)submitted.push(position);calls++;if(revealUniform)revealDraws++;else opaqueDraws++}
},{get:(obj,p)=>p in obj?obj[p]:noop})
const el=()=>({style:{},set innerHTML(value){this._html=value;for(const r of value.matchAll(/ id="(.*?)"/g))ids[r[1]]??=el()},get innerHTML(){return this._html},setAttribute(k,v){this[k]=v},append:child=>{ids[child.id]=child},focus:noop,getContext:s=>s==='2d'?{fillRect:noop,fillText:noop}:gl})
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(r=>[r[1],el()]))
// The mock retains dynamically generated IDs even when their panel is absent.
ids.mapChoices.hidden=true
// Populated panels create their own controls through the mock innerHTML setter.
let document={documentElement:el(),pointerLockElement:null,getElementById:k=>ids[k],createElement:el,querySelectorAll:()=>[],addEventListener:(k,v)=>register(docs,k,v)}
function changeLock(e){document.pointerLockElement=e;docs.pointerlockchange.forEach(f=>f())}
ids.view.requestPointerLock=()=>changeLock(ids.view)
document.exitPointerLock=()=>changeLock(null)
let tones=0,changes=0,masterGain
class AudioContext {
 constructor(){this.sampleRate=8000;this.currentTime=0;this.destination={}}
 createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
 node(){
   const param={value:0,setTargetAtTime(n,t,d){assert(Number.isFinite(n+t+d));this.value=n;changes++},setValueAtTime:noop,exponentialRampToValueAtTime:noop}
   return {pan:{...param},gain:{...param},frequency:{...param},connect:noop,start(){tones++},stop:noop}
 }
 createGain(){const n=this.node();masterGain??=n.gain;return n}
 createBiquadFilter(){return this.node()}
 createStereoPanner(){return this.node()}
 createDynamicsCompressor(){return this.node()}
 createOscillator(){return this.node()}
 createBufferSource(){return this.node()}
}
class ResizeObserver{
 constructor(fn){this.fn=fn}
 observe(node){assert(node);node.measure=this.fn}
 disconnect(){}
}
const storage=new Map()
const localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}
const env=Object.assign(vm.createContext(vm.constants.DONT_CONTEXTIFY),{localStorage,atob,console,document,ResizeObserver,Date:class extends Date{constructor(...args){super(...(args.length?args:['2026-12-26T19:43:00Z']))}},window:{devicePixelRatio:1,AudioContext},performance:{now:()=>t},navigator:{onLine:false},location:{hash:'',protocol:'file:',assign(url){this.destination=url}},addEventListener:(k,v)=>register(handlers,k,v),innerWidth:1280,innerHeight:720,requestAnimationFrame:f=>frame=f})
let t=performance.now()
// ES modules execute in strict mode in actual browsers, even without a directive.
// Track the initial button state so a boot rejection cannot masquerade as success.
assert.match(html,/<button class="primary" id="enter" disabled>/)
assert.match(html,/<div class="actions"><button/)
ids.enter.disabled=true
// The browser executes the standalone script as a strict ES module.
vm.runInContext('"use strict";\n'+(process.argv.includes('--elevation')?require('./crossing.cjs')(code):code),env)
assert.equal(ids.load.hidden,true,'Boot must hide loading/error status')
assert.equal(ids.enter.disabled,false,'Boot must enable Explore Dallas')
assert.equal(ids.enterLabel.textContent,'Explore Dallas')
assert.equal(ids.enterSpinner.hidden,true)
assert.equal(ids.enterArrow.hidden,false)
assert.equal(typeof frame,'function','Boot must schedule the first frame')
const state=expr=>vm.runInContext(expr,env)
if(process.argv.includes('--elm')){require('./elm-frontages.cjs')(state);process.exit(0)}
if(process.argv.includes('--movement')){require('./movement.cjs')(state,ids,listeners,ms=>frame(t+=ms));process.exit(0)}
if(process.argv.includes('--live')){require('./simulation.cjs')(state,ids,listeners,ms=>frame(t+=ms));process.exit(0)}
if(process.argv.includes('--crowd')){require('./crowd.cjs')(state,listeners);process.exit(0)}
if(process.argv.includes('--elevation')){require('./elevation.cjs')(state);process.exit(0)}
if(process.argv.includes('--union')){require('./union.cjs')(state);process.exit(0)}
if(process.argv.includes('--terrain')){require('./trinity.cjs')(state);process.exit(0)}
if(process.argv.includes('--bridges')){require('./bridges.cjs')(state);process.exit(0)}
if(process.argv.includes('--placement')){require('./placement.cjs')(state);process.exit(0)}
if(profile>0){
 const counters=()=>({calls,vertices,live,uploads,released,bytes,peakBytes,heap:process.memoryUsage().heapUsed})
 require(process.argv.includes('--trinity-profile')?'./trinity-profile.cjs':'./profile.cjs')(state,counters,performance.now()-begin)
 process.exit(0)
}
function gameCorridorTests(){
 state('gameReady=true')
 require('./belmont.cjs')(state)
 require('./denison.cjs')(state)
 require('./expansion-streetcars.cjs')(state)
 require('./expansion-streetcars.cjs')(state,true)
 require('./expansion-coaches.cjs')(state)
 require('./expansion-railroads.cjs')(state)
 require('./expansion-environment.cjs')(state)
 require('./integration.cjs')(state)
 require('./review.cjs')(state)
 state("mode='intro';resume();gameReady=false")
}
if(process.argv.includes('--clearance')){state('gameReady=true');require('./clearance.cjs')(state);process.exit(0)}
if(process.argv.includes('--review')){state('gameReady=true');require('./review.cjs')(state);process.exit(0)}
if(process.argv.includes('--census')){
 const stats=state(`(()=>{
  gameReady=true
  start(36000)
  const types=[0,0,0]
  let lots=0,sites=0,blocks=0,disabled=0
  for(const c of environment.cells.values()){
   if(!c.sites.length)continue
   sites+=c.sites.length
   for(const q of environment.plots(c))if(cityLimit(atlasFeet(q)).inside){
    types[q.industrial?2:q.shop?1:0]++
    if(!environment.solid(q)||environment.wet(q)||environment.rail(q,4)||environment.close(q,'ways',4))disabled++
   }
  }
  for(const c of corridor.cells.values())for(const q of c.lots)if(cityLimit(atlasFeet(q)).inside)lots++
  for(const q of environment.blocks)if(cityLimit(atlasFeet(q)).inside)blocks++
  return {sites,types,blocks,lots,disabled}
 })()`)
 console.log('Dallas procedural parcel census',stats)
 assert.equal(stats.disabled,0)
 assert(stats.types.every(n=>n>0))
 process.exit(0)
}
if(process.argv.includes('--integration')){state('gameReady=true');require('./integration.cjs')(state);process.exit(0)}
if(process.argv.includes('--environment')){state('gameReady=true');require('./expansion-environment.cjs')(state);process.exit(0)}
if(process.argv.includes('--railroads')){state('gameReady=true');require('./expansion-railroads.cjs')(state);process.exit(0)}
if(process.argv.includes('--coaches')){state('gameReady=true');require('./expansion-coaches.cjs')(state);process.exit(0)}
if(process.argv.includes('--buses')){state('gameReady=true');require('./expansion-streetcars.cjs')(state,true);process.exit(0)}
if(process.argv.includes('--cars')){state('gameReady=true');require('./expansion-streetcars.cjs')(state);process.exit(0)}
if(process.argv.includes('--denison')){state('gameReady=true');require('./denison.cjs')(state);process.exit(0)}
// Focused HUD regressions run against the packaged game and simulated DOM.
function testHudActions(){
 state("gameReady=true;start(36100);uiSetProfile('touch');setCameraMode('third')")
 const drawHud=()=>state("updateHud(camera())")
 state("show('hud-settings')")
 ids.travelNotices.onclick()
 state("resume();$('notify').hidden=true;travelNotice('Routine message')")
 assert(ids.notify.hidden)
 state("notify('Dallas city limits')")
 assert(!ids.notify.hidden)
 const deadline=state('noticeEnd')
 t+=30
 state("notify('Dallas city limits')")
 assert.equal(state('noticeEnd'),deadline)
 state("show('hud-settings')")
 ids.travelNotices.onclick()
 state("resume();travelNotice('Arrival')")
 assert.equal(ids.notify.textContent,'Arrival')
 console.log('Player Experience 07 · optional travel notices, required feedback and duplicate suppression passed')
 for(const i of [0,1]){
  state("sec=36100;localStreet(pairRoutes["+i+"].index,0,true)")
  drawHud()
  assert.match(ids.hint.textContent,/^Board /)
  assert.equal(ids.lineNo.textContent,state('openCar().line'))
  ids.prompt.onpointerdown()
  state('sec+=openCar().left+4;refresh()')
  drawHud()
  ids.prompt.onclick({detail:1})
  assert(state("!panel&&mode==='foot'"),'A departing car cannot turn a tap into a different action')
  state("sec=36100;localStreet(pairRoutes["+i+"].index,0,true)")
  drawHud()
  ids.prompt.onpointerdown()
  ids.prompt.onclick({detail:1})
  drawHud()
  assert.equal(ids.hud['data-context'],'ride')
  assert.equal(ids.exit.hidden,false)
  ids.prompt.onclick()
  drawHud()
  assert.equal(ids.hint.textContent,'Stand up')
  ids.exit.onclick()
  drawHud()
  assert.equal(ids.hud['data-context'],'walk')
  assert(ids.journey.hidden&&ids.exit.hidden)
 }
 for(const stop of state('neighborhoodStops')){
  state('visitNeighborhood('+JSON.stringify(stop[0])+',placeStart('+JSON.stringify(stop)+'))')
  drawHud()
  assert(ids.where.textContent)
  assert(!ids.route.textContent.includes('to stop  ·  '),'No distant shuttle countdown')
 }
 console.log('Touch HUD passed for Belmont and Myrtle, changed actions, door controls and '+state('neighborhoodStops.length')+' neighborhood starts')
}
if(process.argv.includes('--flows')){require('./player-flows.cjs')(state,ids);process.exit(0)}
if(process.argv.includes('--ui-profile')){require('./ui-profile.cjs')(state);process.exit(0)}
if(process.argv.includes('--keys')){require('./list-keys.cjs')(state);process.exit(0)}
if(process.argv.includes('--places')){require('./places.cjs')(state,ids);process.exit(0)}
if(process.argv.includes('--passenger')){require('./passenger.cjs')(state,ids);process.exit(0)}
if(process.argv.includes('--directory')){require('./transit-directory.cjs')(state,ids);process.exit(0)}
if(process.argv.includes('--map-nav')){require('./game-navigation.cjs')(state,ids,listeners);process.exit(0)}
if(process.argv.includes('--hud')){testHudActions();process.exit(0)}
if(process.argv.includes('--corridor')){gameCorridorTests();process.exit(0)}
// Idle movement must not repeatedly invert the survey projection.
assert(state(`(()=>{
 const saved={mode,player,walking}
 try{
   mode='foot';player={...mainAkardStart}
   for(let j=0;j<60;j++)move(.016)
   return player.x===mainAkardStart.x&&player.z===mainAkardStart.z
 }finally{({mode,player,walking}=saved)}
})()`),'Main & Akard remains stationary without input')
// A10 office front, auditorium and the canopy above the through sidewalk.
{
 const checks=state(`(()=>{
  const row=guideDestinations().find(e=>e.name==='Majestic Theatre')
  if(!row||row.key!=='A10'||!openPoint(row)||curb(row)<7.7)throw Error('Elm map arrival')
  const [left,right]=SECTIONS.A10.find(e=>e.id==='A10-P08').p.map(([x,z])=>metres({x,z}))
  const width=Math.hypot(right.x-left.x,right.z-left.z),ux=(right.x-left.x)/width,uz=(right.z-left.z)/width
  const point=(x,d)=>fromMetres({x:left.x+(width/2+x)*ux+d*uz,z:left.z+(width/2+x)*uz-d*ux})
  for(const [x,d] of [[-6.31,.54],[-4.34,.41],[4.34,.41],[8.21,.31],[-9.49,.3],[14.7,.3],[12.1,.28]]){
   if(openPoint(point(x,d))||cameraSolidPoint(point(x,d)))throw Error('Majestic case collision '+x)
  }
  for(let j=-60;j<=60;j++){
   const q=point(j/4,Math.abs(j)<=13?.32:1.1)
   if(!openPoint(q)||!cameraSolidPoint(q))throw Error('Majestic pedestrian clearance '+j)
  }
  for(let x=1015.75;x<=1030.6;x+=.21)if(!surveyWalk({x,z:185.93}))throw Error('Closed Elm sidewalk')
  if(surveyWalk({x:1023,z:193})||surveyWalk({x:1023,z:218}))throw Error('Missing house collision')
  return [0,1,2].map(i=>{
   const {p,c,uv}=finishAdolphus(buildMajestic(i))
   if(!p.every(Number.isFinite)||p.length!==c.length||p.length*2!==uv.length*3)throw Error('Majestic buffers')
   const arches=new Set(),urns=new Set(),doors=new Set()
   // F003. Count both edges of each light divider in wall coordinates.
   const mullions=[new Set(),new Set(),new Set()],rails=new Set(),lip=new Set()
   let high=0,lamps=0,east=0,west=0,min=10
   const [a,b]=SECTIONS.A10.find(e=>e.id==='A10-P08').p.map(([x,z])=>metres({x,z}))
   const len=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/len,v=(b.z-a.z)/len
   for(let j=0;j<p.length;j+=3){
    const X=p[j]-a.x,Z=p[j+2]-a.z,y=p[j+1],x=X*u+Z*v-len/2,d=X*v-Z*u
    // F004. Distinguish the front lip from side boards and soffit lights.
    if(Math.abs(d-4.099)<.001&&uv[j/3*2]===-7.25){
     const index=Math.round((x/22.82+.5)*50-.5),u=22.82*((index+.5)/50-.5)
     const crest=Math.abs(u)<2.94?.469*(1+Math.cos(u*Math.PI/2.94)):0
     if(index<0||index>=50||Math.abs(x-u)>.046||Math.abs(y-4.377-crest)>(i===0?.19:.09))
      throw Error('Majestic lamp off lower molding '+[i,x,y])
     lip.add(index)
    }
    if(Math.abs(d-.154)<.001){
     const floor=[5.16,9.49,14.13].findIndex(h=>Math.abs(y-h)<.001)
     if(floor>=0)for(const center of [-12,-7,-3.5,0,3.5,7,12]){
      const width=Math.abs(center)===12?2.13:1.98
      const delta=Math.abs(x-center)-width*.275
      if(Math.abs(Math.abs(delta)-.09)<.001)mullions[floor].add([center,Math.sign(x-center),Math.sign(delta)].join())
     }
    }
    if(Math.abs(d-.10)<.001&&Math.abs(y-15.073)<.001)rails.add(Math.round(x*100))
    if(uv[j/3*2]===-3&&![0,1].includes(uv[j/3*2+1]))throw Error('Missing office window lighting')
    if(d>1.5){
     min=Math.min(y,min)
     if(y>22.91){high++;if(x>.24)east++;if(x<-.24)west++}
     if(uv[j/3*2]===-7.25&&y>4.2&&d<3.92)lamps++
    }
    if(d>-.01&&d<.4&&y>16.71&&y<17.12)for(let k of [-12,-7,-3.5,0,3.5,7,12])if(Math.abs(x-k)<.23)arches.add(k)
    if(Math.abs(y-(i===2?22.898:22.891))<.001&&Math.abs(d-.013)<.001)urns.add(Math.round(x*10))
    if(y<.6&&d<-.72&&d>-.86)for(let k=0;k<8;k++)if(Math.abs(x-(k-3.5)*7.33/8)<.45)doors.add(k)
   }
   if(lip.size!==50)throw Error('Majestic canopy lip '+[i,lip.size])
   if(mullions.some(row=>row.size!==28)||rails.size!==14)throw Error('Majestic tripartite windows '+[i,...mullions.map(row=>row.size),rails.size])
   if(arches.size!==7||urns.size!==12||doors.size!==8||min<3.3||lamps<80||!east||!west||!high)throw Error('Majestic geometry '+[i,arches.size,urns.size,doors.size,min,lamps,east,west])
   if(p.length/9>[8500,34000,115000][i])throw Error('Majestic budget')
   return p.length/9
  })
 })()`)
 console.log('Majestic blade, canopy lamps, entry, arches, urns, street and map passed',checks)
}

// Old Red. Test the committed module in the projected C1 frame.
{
 const report=state(`(()=>{
  const plan=courthouseFrame(),counts=[]
  if(plan.towers.length!==8||plan.doors.length!==4)throw Error('C1 survey')
  for(let level=0;level<3;level++){
   const {p,c,uv,parts}=finishAdolphus(buildCourthouse(level))
   if(p.length!==c.length||p.length*2!==uv.length*3||![p,c,uv].every(a=>a.every(Number.isFinite)))throw Error('Old Red buffers')
   if(parts.filter(s=>s[0].startsWith('Wyvern')).length!==4||parts.filter(s=>s[0].startsWith('Turret')).length!==8)throw Error('Old Red skyline')
   let peak=0
   for(let i=0;i<p.length;i+=9){
    const a=p[i+3]-p[i],b=p[i+4]-p[i+1],c=p[i+5]-p[i+2],d=p[i+6]-p[i],e=p[i+7]-p[i+1],f=p[i+8]-p[i+2]
    if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-9)throw Error('Old Red degenerate face')
    peak=Math.max(peak,p[i+1],p[i+4],p[i+7])
   }
   if(peak<32||peak>34||p.length/9>[9000,37000,120000][level])throw Error('Old Red height or budget')
   counts.push(p.length/9)
  }
  for(const {a,w,u,v,span} of plan.doors){
   const q=(x,d)=>fromMetres({x:a.x+(w/2+x)*u+v*d,z:a.z+(w/2+x)*v-u*d})
   for(const x of [-span,0,span]){
    let prior=0
    for(let i=0;i<=96;i++){
     const pt=q(x,3-i*.05),rise=courthouseFoot(pt)
     if(!openPoint(pt)||rise<prior-.001||rise-prior>.04)throw Error('Courthouse stair approach '+[a.x,x,i,rise])
     prior=rise
    }
    if(prior<1.15||openPoint(q(x,-2.07)))throw Error('Courthouse door guard')
   }
   for(const s of [-1,1])if(openPoint(q(s*span/2,.21))||openPoint(q(s*(w*.5-.29),1.84)))throw Error('Stone or rail clearance')
  }
  const orig=uiPrefs.landmark,submits=[]
  const draw=landmarkRenderer({create:g=>{const f=()=>submits.push(counts.indexOf(g.p.length/9));f.dispose=()=>{};return f}},finishAdolphus(buildCourthouse(0)),buildCourthouse)
  uiPrefs.landmark='High';draw({x:-43,z:32},true)
  uiPrefs.landmark='Medium'
  for(let i=0;i<42;i++)draw({x:-43,z:32})
  uiPrefs.landmark=orig
  if(submits.length!==43||submits[0]!==2||submits.includes(0)||submits.at(-1)!==1)throw Error('Old Red transition')
  return counts
 })()`)
 console.log('Old Red footprint and 12 arcade approaches, posts, rails, cresting, budgets and downgrade passed',report)
}
// City Hall. Test the committed module in the projected C12 frame.
{
 const report=state(`(()=>{
  const plan=municipalFrame(),counts=[]
  if(plan.length!==3)throw Error('C12 survey')
  for(let level=0;level<3;level++){
   const {p,c,uv,parts}=finishAdolphus(buildMunicipal(level))
   if(p.length!==c.length||p.length*2!==uv.length*3||![p,c,uv].every(a=>a.every(Number.isFinite)))throw Error('City Hall buffers')
   if(!parts.some(([k])=>k.startsWith("Ten Corinthian"))||parts.filter(([k])=>k.startsWith("Paired Corinthian")).length!==2)throw Error("Porticoes")
   let peak=0
   for(let i=0;i<p.length;i+=9){
    const a=p[i+3]-p[i],b=p[i+4]-p[i+1],c=p[i+5]-p[i+2],d=p[i+6]-p[i],e=p[i+7]-p[i+1],f=p[i+8]-p[i+2]
    if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-9)throw Error('City Hall degenerate face')
    peak=Math.max(peak,p[i+1],p[i+4],p[i+7])
   }
   if(peak<24.9||peak>25||p.length/9>[9000,37000,120000][level])throw Error('City Hall height or budget')
   counts.push(p.length/9)
  }
  for(const {a,w,u,v,span,main,half} of plan){
   const q=(x,d)=>fromMetres({x:a.x+(w/2+x)*u+v*d,z:a.z+(w/2+x)*v-u*d})
   for(const x of main?[-span,0,span]:[0]){
    let prior=0
    for(let i=0;i<=124;i++){
     const pt=q(x,6.9-i*.05),rise=municipalFoot(pt)
     if(!openPoint(pt)||rise<prior-.001||rise-prior>.04)throw Error('Municipal stair approach '+[a.x,x,i,rise])
     prior=rise
    }
    if(prior<2.39||openPoint(q(x,.5)))throw Error('Municipal door guard')
   }
   for(const s of [-1,1])if(openPoint(q(s*span/2,1.22))||openPoint(q(s*(half+.29),4.1)))throw Error('Stone or rail clearance')
  }
  const orig=uiPrefs.landmark,submits=[]
  const draw=landmarkRenderer({create:g=>{const f=()=>submits.push(counts.indexOf(g.p.length/9));f.dispose=()=>{};return f}},finishAdolphus(buildMunicipal(0)),buildMunicipal)
  uiPrefs.landmark='High';draw({x:1241,z:41},true)
  uiPrefs.landmark='Medium'
  for(let i=0;i<42;i++)draw({x:1241,z:41})
  uiPrefs.landmark=orig
  if(submits.length!==43||submits[0]!==2||submits.includes(0)||submits.at(-1)!==1)throw Error('City Hall transition')
  return counts
 })()`)
 console.log('City Hall footprint and five stair approaches, columns, cheeks, cresting, budgets and downgrade passed',report)
}

// Regression walks at the projected frames and the curb outside City Hall.
{
 const report=state(`(()=>{
  const fixtures=[
   [665.74,12.366,0,-1],[668.4,72.014,0,1],[699.501,24.75,1,0],
   [746.02,97.005,0,-1],[749.92,97.036,0,-1],
   [728.71,11.657,0,-1],[733.31,11.657,0,-1],
   [714.49,60.109,-1,0],[699.248,124.175,1,0]
  ]
  for(const [x,z,nx,nz] of fixtures){
   const at=d=>fromMetres({x:x+nx*d,z:z+nz*d})
   if(openPoint(at(0))||cameraSolidPoint(at(0))||!openPoint(at(1.12)))throw Error('Entrance clearance '+[x,z])
  }
  const [,,,x,z,yaw,pitch]=visits.find(v=>v[1]==='City Hall')
  const point={x,z}
  if(!openPoint(point)||curb(point)<7.7)throw Error('Harwood arrival')
  const anchor={...metres(point),y:1.786}
  if(boomLimit(anchor,orbitOffset(yaw,pitch-.13,CAMERA_DEFAULT.distance,1,0))<.99)throw Error('City Hall sightline')
  for(const name of ['City Hall','Adolphus Hotel','Kirby Building','Mercantile National Bank','Magnolia Building']){
   const [,,,x,z,yaw,pitch]=visits.find(v=>v[1]===name)
   if(!openPoint({x,z})||curb({x,z})<7.7)throw Error(name+' sidewalk')
   const pose=chooseOrbit({...metres({x,z}),y:1.786},yaw,pitch-.13,CAMERA_DEFAULT.distance,cameraSolidPoint,fromMetres,'street')
   if(Math.abs(pose.a)>.01||pose.reach<1.55)throw Error(name+' turned away from destination')
  }
  return fixtures.length
 })()`)
 console.log('City Hall default camera and entrance clearances passed',report)
}

// B8E Wilson. Keep a walkable line past the columns on all three streets.
{
 const checks=state(`(()=>{
  const row=guideDestinations().find(r=>r.name==='Wilson Building')
  if(!openPoint(row)||curb(row)<7.7||SECTIONS.B8E.filter(r=>wilsonPart(r.id)).length!==9)throw Error('Wilson survey or arrival')
  for(let [x,z] of [[918.56,96.84],[910.3,96.8],[939.1,115],[937.97,97.92]]){
   let q=fromMetres({x,z})
   if(openPoint(q)||cameraSolidPoint(q))throw Error('Wilson projection '+x)
  }
  for(let [x,z] of [[918.56,95.8],[910.3,95.78],[923,158.7],...[110,117,128,138,145].map(z=>[939.96,z])]){
   let q=fromMetres({x,z})
   if(!openPoint(q)||!cameraSolidPoint(q))throw Error('Wilson sidewalk '+z)
  }
  const models=[0,1,2].map(i=>finishAdolphus(buildWilson(i)))
  const counts=models.map(({p,c,uv},i)=>{
   if(![p,c,uv].every(a=>a.every(Number.isFinite))||c.length!==p.length||uv.length*3!==p.length*2||p.length/9>[9200,39000,120000][i])throw Error('Wilson buffers '+i)
   const levels=new Set(),light=new Set()
   let crest=0,door=0
   for(let j=0;j<p.length;j+=3){
    let x=p[j],y=p[j+1],z=p[j+2]
    if(uv[j*2/3]===-3)light.add(uv[j*2/3+1])
    levels.add(Math.round(y*1000))
    if(x>909&&x<912&&z<96.73&&y>5.75&&y<6.3)door++
    if(x>936&&x<939.5&&z<99.5&&y>18.1&&y<19.9)crest++
   }
   if(![10363,11887,33528,37186,47549,51511].every(h=>levels.has(h))||!door||!light.has(1)||!light.has(0)||i===2&&crest<1200)throw Error('Wilson relief or roofs '+[i,door,crest])
   return p.length/9
  })
  let old=uiPrefs.landmark,seen=[]
  try{
   const draw=landmarkRenderer({create(m){let f=()=>seen.push(m.p.length/9);f.dispose=()=>{};return f}},models[0],buildWilson)
   for(let i of [0,2,1,2,0]){
    uiPrefs.landmark=landmarkNames[i]
    for(let j=0;j<17;j++)draw({x:955,z:75})
    if(seen.at(-1)!==counts[i])throw Error('Wilson detail '+i)
   }
   if(seen.length!==85)throw Error('Wilson missing or doubled frame')
  }finally{uiPrefs.landmark=old}
  return counts
 })()`)
 console.log('Wilson street clearance, courts, pediment, crest, windows and streaming passed',checks)
}

// Priority and R3 landmarks. Catch duplicate survey walls, missing transition
// levels, sign atlas entries first appearing after upload and blocked routes.
{
 const report=state(`(()=>{
  // Map arrivals opposite a wall must keep the target in view when the boom retracts.
  for(const name of ['County Records','Greyhound','Sanger Brothers','Titche-Goettinger','Ferris Plaza','Wholesale Merchants',...pendingVisits.map(v=>v[1])]){
   const [,,,x,z,yaw,pitch]=[...visits,...pendingVisits].find(v=>v[1]===name)
   if(name==='Construction Building'){
    const a=metres({x,z}),target=Math.atan2(691-a.x,-165-a.z)
    if(Math.cos(target-yaw)<.998)throw Error('Wood at Akard must face the surveyed northeast corner')
   }
   if(!openPoint({x,z})||curb({x,z})<7.7)throw Error(name+' arrival off sidewalk')
   for(const distance of [1.5,2,4,CAMERA_DEFAULT.distance,8]){
    const camera=chooseOrbit({...metres({x,z}),y:1.786},yaw,pitch-.13,distance,cameraSolidPoint,fromMetres,'street')
    if(Math.abs(camera.a)>.01||camera.reach<1.4)throw Error(name+' map arrival turned away at '+distance)
   }
  }
  const out={},prev=uiPrefs.landmark,keys=signs.size
  for(let z of [-222,-217.32]){
   let last=0
   for(let i=0;i<=124;i++){
    const p={x:-26.4+i*.1,z},y=ferrisRise(p)
    if(!openPoint(p)||Math.abs(y-last)>.04||y<0||y>.92)throw Error('Ferris passage '+JSON.stringify(p))
    if(i===49&&(Math.abs(y-.91)>.02||Math.abs(avatarFor(p).y-1.065)>.03))throw Error('Ferris landing')
    last=y
   }
  }
  if(new Set(prioritySites.map(s=>s.name)).size!==prioritySites.length)throw Error('Repeated priority site name')
  if(Object.keys(REVIEW56).length!==56||prioritySites.slice(5,61).some(s=>!REVIEW56[s.name]))throw Error('Incomplete R3 landmark coverage')
  for(const row of guideDestinations().slice(91)){
   if(!openPoint(row)||curb(row)<7.68)throw Error('Blocked landmark arrival '+row.name)
  }
  if(prioritySites.length!==115||prioritySections.size!==286||streamedSites.length!==122)throw Error('Priority coverage')
  if([...prioritySections].some(k=>nineParts.has(k)))throw Error('Repeated landmark')
  if(!['A3E-P01','A3E-P02','A3E-P03','A3W-P04','D7-P02','D7-P03','D7-P04','E3E-P02','F3E-P02','A1-P03','D5W-P07','D5W-P08','D5W-P09','D5W-P10','D5W-P11','D5W-P14','E5W-P01','A8-P06','D1-P06','D4W-P01','F7W-P08','E7-P01','B9-P09','B9-P10','B9-P11','B9-P12','A6-P15','D8-P06','C5-P09','D4W-P03','D6W-P07','A10-P04','A10-P05','A10-P09','A10-P10','A10-X01','A11E-P06','A11E-X03','A5-P09','A7-P13','A8-P03','A8-P05','A8-P08','A9S-P04','A9S-P06','A9S-P07','A9S-P08','B1-P04','B10-P02','B2-P01','B3E-P03','B4-P01','B8E-P02','B9-I01','B9-P01','C1-P02','C1-P03','C1-R01','C10-P21','C10-P22','C10-P23','C4-P08','C4-P12','D3E-P04','D4Ca-P01','D4Ca-P06','D5C-P06','D5C-P07','D5C-P08','D8-P01','E1-P02','E3E-P01','E3E-X01','F1-P01','F3E-P01','F4E-P03','F6-P05','F6-P06','F6-P07','F6-P08','F6-X01','F6-X02','F8-P01','F8-P02','F8-P03','F8-P09','F8-P10','F8-P11','F8-P13','B7E-P02', 'B7E-P03', 'B7E-R01', 'B7E-R02', 'B7E-X01', 'D3E-P01', 'D3E-P02', 'A6-P16', 'A8-P09', 'D8-P11','B1-P04','B10-P02','B3E-P03','F1-P01','D3E-P04'].every(k=>prioritySections.has(k)))throw Error('Missing section')
  try{
   for(const site of prioritySites){
    const low=finishAdolphus(site.build(0)),counts=[]
    for(let i=0;i<=2;i++){
     const {p,c,uv,surveyMetres}=i?finishAdolphus(site.build(i)):low
     const n=p.length/9
     if(!surveyMetres||![p,c,uv].every(a=>a.every(Number.isFinite))||p.length!==c.length||uv.length*3!==p.length*2||
        !Number.isInteger(n)||n<100||n>[11000,42000,84000][i]||n<=(counts[i-1]||0))throw Error(site.name+' invalid mesh '+i+' '+n)
     // Baker sight line: test the geometry itself at every streaming tier.
     if(['One','Bonnet','Southland','Sanger','Fidelity','Whitmore','RioGrande','TexasBank'].includes(site.name)){
      let top=0,dark=0,lit=0
      for(let j=0;j<p.length;j+=3){
       const x=p[j],y=p[j+1],z=p[j+2]
       top=Math.max(top,y)
       if(site.name==='One'&&x>481&&x<482&&z>-32&&z< -13&&y>10&&y<69&&uv[j*2/3]===-3){
        if(uv[j*2/3+1]===0)dark++
        if(uv[j*2/3+1]>=2)lit++
       }
      }
      // Mid and High retain the 128 mm barrel-roof ribs above the ridge.
      if(site.name==='One'&&(!dark||!lit||Math.abs(top-(i===0?87.173:87.301))>.01))throw Error('Santa Fe shaft lighting or crown '+[dark,lit,top])
      if(site.name==='Sanger'&&top<47)throw Error('Missing roof tanks')
      if(site.name==='Southland'&&Math.abs(top-34.912)>.01)throw Error('Lost Southland setback')
      if(site.name==='Bonnet'){
       const parcel=SECTIONS.D4K.find(r=>r.id==='D4K-P01')
       if(parcel.holes.length!==2)throw Error('Blue Bonnet survey changed')
       for(const hole of parcel.holes){
        const ring=hole.map(([x,z])=>metres({x,z}))
        const X=ring.map(a=>a.x),Z=ring.map(a=>a.z)
        // Test nine vertical rays inside each court. Ignore lower infill.
        for(const fx of [.1,.5,.9])for(const fz of [.1,.5,.9]){
         const x=mix(Math.min(...X),Math.max(...X),fx),z=mix(Math.min(...Z),Math.max(...Z),fz)
         for(let j=0;j<p.length;j+=9){
          if(Math.max(p[j+1],p[j+4],p[j+7])<parcel.h-.01)continue
          const cross=(a,b)=>(p[j+a]-x)*(p[j+b+2]-z)-(p[j+b]-x)*(p[j+a+2]-z)
          const a=cross(0,3),b=cross(3,6),c=cross(6,0)
          if(Math.abs(a+b+c)>1e-6&&(Math.min(a,b,c)>=0||Math.max(a,b,c)<=0))throw Error('Covered Blue Bonnet court at '+[x,z])
         }
        }
       }
      }
     }
     if(['Capitol', 'Queen', 'Construction', 'Crowdus', 'County'].includes(site.name)){
      if(n>[9000,37000,120000][i])throw Error('Landmark budget '+site.name+' '+n)
      for(let j=0;j<p.length;j+=9){
       const a=p[j+3]-p[j],b=p[j+4]-p[j+1],c=p[j+5]-p[j+2],d=p[j+6]-p[j],e=p[j+7]-p[j+1],f=p[j+8]-p[j+2]
       if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-8)throw Error(site.name+' degenerate triangle '+j/9)
      }
     }
     if(['Cullum', 'Dorsey', 'College', 'Kahn', 'Garage'].includes(site.name)){
      if(n>[9000,37000,120000][i])throw Error('Landmark budget '+site.name+' '+n)
      for(let j=0;j<p.length;j+=9){
       const a=p[j+3]-p[j],b=p[j+4]-p[j+1],c=p[j+5]-p[j+2],d=p[j+6]-p[j],e=p[j+7]-p[j+1],f=p[j+8]-p[j+2]
       if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-8)throw Error(site.name+' degenerate triangle '+j/9)
      }
     }
     if(['Life', 'Film', 'Fox', 'Graybar', 'Hart'].includes(site.name)){
      if(n>[9000,37000,120000][i])throw Error('Landmark budget '+site.name+' '+n)
      // Keep roof changes independent of detail and of neighboring survey meshes.
      const tops={Life:[32.918],Film:[4.267,5.486],Fox:[21.946],Graybar:[11.5],Hart:[7.925,16.86]}
      for(const h of tops[site.name]){
       let area=0
       for(let j=0;j<p.length;j+=9){
        if([1,4,7].some(k=>Math.abs(p[j+k]-h)>.001))continue
        area+=Math.abs((p[j+3]-p[j])*(p[j+8]-p[j+2])-(p[j+6]-p[j])*(p[j+5]-p[j+2]))/2
       }
       if(area<80)throw Error(site.name+' missing roof at '+h+' metres')
      }
      if(site.name==='Hart'){
       let sign=0,cloth=0
       for(let j=0;j<p.length;j+=3){
        const x=p[j],y=p[j+1],z=p[j+2]
        if(z<180.7&&x<1203&&y>4.5)sign++
        if(z<180.9&&y<3.5&&y>3.1)cloth++
        if(z<182.19&&y<3.09)throw Error('Hart shade in pedestrian space')
       }
       if(!sign||!cloth)throw Error('Hart blade or awning lost during detail change')
      }
      for(let j=0;j<p.length;j+=9){
       const a=p[j+3]-p[j],b=p[j+4]-p[j+1],c=p[j+5]-p[j+2],d=p[j+6]-p[j],e=p[j+7]-p[j+1],f=p[j+8]-p[j+2]
       if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-8)throw Error(site.name+' degenerate triangle '+j/9)
      }
     }
     if(['Warehouse', 'Hite', 'ElmGarage', 'Liggett', 'Lorch'].includes(site.name)){
      if(n>[9000,37000,120000][i])throw Error('Landmark budget '+site.name+' '+n)
      // Keep roof changes independent of detail and of neighboring survey meshes.
      const tops={Warehouse:[19.507],Hite:[12.802],ElmGarage:[12.192],Liggett:[16.459,18.897],Lorch:[15.24]}
      for(const h of tops[site.name]){
       let area=0
       for(let j=0;j<p.length;j+=9){
        if([1,4,7].some(k=>Math.abs(p[j+k]-h)>.001))continue
        area+=Math.abs((p[j+3]-p[j])*(p[j+8]-p[j+2])-(p[j+6]-p[j])*(p[j+5]-p[j+2]))/2
       }
       if(area<(h===18.897?19:80))throw Error(site.name+' missing roof at '+h+' metres')
      }


      if(site.name==='Warehouse'){
       let platform=0
       for(let j=0;j<p.length;j+=3)if(p[j]>1390.22){
        if(p[j+1]<4.65)throw Error('Pearl escape clearance')
        if(p[j+2]>224&&p[j+2]<228)platform++
       }
       if(!platform)throw Error('Missing Pearl escape')
      }
      for(let j=0;j<p.length;j+=9){
       const a=p[j+3]-p[j],b=p[j+4]-p[j+1],c=p[j+5]-p[j+2],d=p[j+6]-p[j],e=p[j+7]-p[j+1],f=p[j+8]-p[j+2]
       if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-8)throw Error(site.name+' degenerate triangle '+j/9)
      }
     }
     if(['Melba', 'MetroCollege', 'Donovan', 'Cinema', 'Bank'].includes(site.name)){
      if(n>[9000,37000,120000][i])throw Error('Landmark budget '+site.name+' '+n)
      // Keep roof changes independent of detail and of neighboring survey meshes.
      const tops={Melba:[17.069,25.603],MetroCollege:[15.24,15.85,16.459],Donovan:[18.288],Cinema:[9.144],Bank:[43.891,50.597,45.6,21.73]}
      for(const h of tops[site.name]){
       let area=0
       for(let j=0;j<p.length;j+=9){
        if([1,4,7].some(k=>Math.abs(p[j+k]-h)>.001))continue
        area+=Math.abs((p[j+3]-p[j])*(p[j+8]-p[j+2])-(p[j+6]-p[j])*(p[j+5]-p[j+2]))/2
       }
       if(area<80)throw Error(site.name+' missing roof at '+h+' metres')
      }



      for(let j=0;j<p.length;j+=9){
       const a=p[j+3]-p[j],b=p[j+4]-p[j+1],c=p[j+5]-p[j+2],d=p[j+6]-p[j],e=p[j+7]-p[j+1],f=p[j+8]-p[j+2]
       if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-8)throw Error(site.name+' degenerate triangle '+j/9)
      }
     }
     if(['Hall', 'Laundry', 'Padgitt', 'FilmRow', 'Cabin'].includes(site.name)){
      if(n>[9000,37000,120000][i])throw Error('Landmark budget '+site.name+' '+n)
      // Keep roof changes independent of detail and of neighboring survey meshes.
      const tops={Hall:[9.144],Laundry:[13.716,4.572,10.668],Padgitt:[21.946],FilmRow:[8.534,4.52],Cabin:[]}
      for(const h of tops[site.name]){
       let area=0
       for(let j=0;j<p.length;j+=9){
        if([1,4,7].some(k=>Math.abs(p[j+k]-h)>.001))continue
        area+=Math.abs((p[j+3]-p[j])*(p[j+8]-p[j+2])-(p[j+6]-p[j])*(p[j+5]-p[j+2]))/2
       }
       if(area<50)throw Error(site.name+' missing roof at '+h+' metres')
      }



      for(let j=0;j<p.length;j+=9){
       const a=p[j+3]-p[j],b=p[j+4]-p[j+1],c=p[j+5]-p[j+2],d=p[j+6]-p[j],e=p[j+7]-p[j+1],f=p[j+8]-p[j+2]
       if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-8)throw Error(site.name+' degenerate triangle '+j/9)
      }
     }
     counts.push(n)
     if((REVIEW56[site.name]&&site.name!=='Skillern')||['Purvin', 'Rialto', 'Life1947', 'Roos', 'Kress', 'Furniture', 'Motor', 'WoodStore', 'Savoy', 'Saddlery', 'Supply', 'SouthlandLife', 'Exchange', 'Telenews', 'Texan', 'Drug', 'Trezevant', 'FilmCo', 'Volk', 'Wade', 'Waters', 'Whitmore', 'Merchants', 'YWCA'].includes(site.name)){
      let lit=0
      for(let v=0;v<uv.length;v+=6)if(uv[v]===-3&&uv[v+1]>=2||uv[v]===-7.25)lit++
      if(!lit)throw Error(site.name+' missing R3 night lighting at tier '+i)
     }
     if(['Purvin', 'Rialto', 'Life1947', 'Roos', 'Kress', 'Furniture', 'Motor', 'WoodStore', 'Savoy', 'Saddlery', 'Supply', 'SouthlandLife', 'Exchange', 'Telenews', 'Texan', 'Drug', 'Trezevant', 'FilmCo', 'Volk', 'Wade', 'Waters', 'Whitmore', 'Merchants', 'YWCA'].includes(site.name)){
      if(n>[9000,37000,120000][i])throw Error(site.name+' geometry budget')
      for(let j=0;j<p.length;j+=9){
       const x=p[j+3]-p[j],y=p[j+4]-p[j+1],z=p[j+5]-p[j+2],a=p[j+6]-p[j],b=p[j+7]-p[j+1],c=p[j+8]-p[j+2]
       if(Math.hypot(y*c-z*b,z*a-x*c,x*b-y*a)<1e-8)throw Error(site.name+' collapsed face '+j/9)
      }
      if(['Waters','Whitmore','Merchants','YWCA'].includes(site.name)){
       if(![p,c,uv].every(a=>a.every(Number.isFinite)))throw Error(site.name+' nonfinite attribute')
       if(!uv.some((v,j)=>j%2===1&&uv[j-1]===-3&&v===2.25))throw Error(site.name+' missing doorway occupancy margin')
       // Sample the terraces individually so a single flat roof cannot pass.
       const slices={Merchants:[29.261,32.36],YWCA:[4.8,22.555]}
       for(const y of slices[site.name]||[]){
        let area=0
        for(let q=0;q<p.length;q+=9)if([1,4,7].every(k=>Math.abs(p[q+k]-y)<.002))
         area+=Math.abs((p[q+3]-p[q])*(p[q+8]-p[q+2])-(p[q+6]-p[q])*(p[q+5]-p[q+2]))/2
        if(area<12)throw Error(site.name+' missing terrace '+y+' at '+i)
       }
      }
      if(['Furniture','Motor','WoodStore','Savoy','Saddlery'].includes(site.name)){
       let panes=0,entry=0
       for(let j=0;j<uv.length;j+=6){
        if(uv[j]!==-3)continue
        const state=uv[j+1]
        if(![.125,.875,2.25].includes(state)||uv[j+3]!==state||uv[j+5]!==state)
         throw Error(site.name+' unstable pane state '+state+' at '+i)
        if(state===2.25)entry++
        panes++
       }
       if(!entry||entry===panes)throw Error(site.name+' light distribution '+i)
      }
      if(site.name==='Telenews'){
       const lights=uv.filter(v=>v===-7.25).length
       if(lights<120||!p.some((v,k)=>k%3===1&&v>12.3))throw Error('Telenews blade or canopy')
      }
      if(['Drug','Trezevant','FilmCo','Volk','Wade'].includes(site.name)){
       if(![p,c,uv].every(a=>a.every(Number.isFinite)))throw Error(site.name+' nonfinite attribute')
       // Sample the terraces individually so a single flat roof cannot pass.
       const slices={Wade:[10.363,12.192,18.288],Volk:[26.518,25.908,28.956,25.14,29.735]}
       for(const y of slices[site.name]||[]){
        let area=0
        for(let q=0;q<p.length;q+=9)if([1,4,7].every(k=>Math.abs(p[q+k]-y)<.002))
         area+=Math.abs((p[q+3]-p[q])*(p[q+8]-p[q+2])-(p[q+6]-p[q])*(p[q+5]-p[q+2]))/2
        if(area<18)throw Error(site.name+' missing terrace '+y+' at '+i)
       }
      }
      if(site.name==='Wade'){
       const lights=uv.filter(v=>v===-7.25).length
       if(lights<120||!p.some((v,k)=>k%3===1&&v>18.2))throw Error('Wade stage or canopy')
      }
      const top={Purvin:8.534,Rialto:15.85,Life1947:13.411,Roos:13.411,Kress:22.555,Furniture:21.336,Motor:16.34,WoodStore:9.754,Savoy:20.726,Saddlery:31.699,Supply:21.946,SouthlandLife:45.415,Exchange:18.288,Telenews:9.144,Texan:15.24,Drug:20.726,Trezevant:12.192,FilmCo:10.363,Volk:26.518,Wade:18.288,Waters:9.754,Whitmore:34.747,Merchants:29.261,YWCA:22.555}[site.name]
      let a=0
      for(let k=0;k<p.length;k+=9){
       if(site.name==='Life1947'&&p[k+1]>15)throw Error('Later Rio Grande tower in street scene')
       if([1,4,7].every(j=>Math.abs(p[k+j]-top)<.002))a+=Math.abs((p[k+3]-p[k])*(p[k+8]-p[k+2])-(p[k+6]-p[k])*(p[k+5]-p[k+2]))/2
      }
      if(a<45)throw Error(site.name+' roof coverage')
     }
     if(site.name==='Ferris'){
      const f=metres({x:-44.75,z:-219.85})
      let top=0
      for(let j=0;j<p.length;j+=3)if(Math.hypot(p[j]-f.x,p[j+2]-f.z)<3.5)top=Math.max(top,p[j+1])
      if(top<1.48||top>1.76)throw Error('Ferris basin height '+top)
     }
     if(site.name==='Greyhound'){
      const left=metres({x:222,z:-34}).x,right=metres({x:232,z:-34}).x
      for(let j=0;j<p.length;j+=3){
       if(p[j]>left&&p[j]<right&&p[j+1]<3.45&&p[j+2]<-16&&p[j+2]>-67)throw Error('Blocked coach drive')
      }
     }
    }
    out[site.name]=counts
    let seen=[],releases=0
    const draw=landmarkRenderer({create(m){const f=()=>seen.push(m.p.length/9);f.dispose=()=>releases++;return f}},low,site.build,site.bounds)
    for(const i of [0,2,1,0]){
     uiPrefs.landmark=landmarkNames[i]
     draw({x:site.bounds[0],z:site.bounds[2]},true)
     if(seen.at(-1)!==counts[i])throw Error(site.name+' failed swap '+i)
    }
    if(seen.length!==4||releases!==2)throw Error(site.name+' buffer retention')
    if(['Capitol', 'Queen', 'Construction', 'Crowdus', 'County', 'Cullum', 'Dorsey', 'College', 'Kahn', 'Garage', 'Life', 'Film', 'Fox', 'Graybar', 'Hart', 'Warehouse', 'Hite', 'ElmGarage', 'Liggett', 'Lorch', 'Melba', 'MetroCollege', 'Donovan', 'Cinema', 'Bank', 'Hall', 'Laundry', 'Padgitt', 'FilmRow', 'Cabin', 'Purvin', 'Rialto', 'Life1947', 'Roos', 'Kress', 'Furniture', 'Motor', 'WoodStore', 'Savoy', 'Saddlery', 'Supply', 'SouthlandLife', 'Exchange', 'Telenews', 'Texan', 'Drug', 'Trezevant', 'FilmCo', 'Volk', 'Wade', 'Waters', 'Whitmore', 'Merchants', 'YWCA'].includes(site.name)){
     uiPrefs.landmark=landmarkNames[2]
     uiPrefs.drawDistance=maxDistrictView
     for(const [d,tier] of [[119,2],[135,2],[139,1],[225,0],[210,1],[119,2],[140,1],[115,2],[230,0],[1450,0]]){
      const start=seen.length,eye={x:site.bounds[0]-d,z:site.bounds[2]}
      for(let j=0;j<40&&(!j||seen.at(-1)!==counts[tier]);j++)draw(eye)
      if(seen.at(-1)!==counts[tier]||tier===1&&seen[start-1]===counts[2]&&seen.slice(start).includes(counts[0]))throw Error(site.name+' distance '+d)
     }
     delete uiPrefs.drawDistance
    }
   }
  }finally{uiPrefs.landmark=prev}
  if(signs.size!==keys)throw Error('Missing signs in resident atlas '+keys+' to '+signs.size)
  for(const [x,z] of [[-21,-218],[-25,-219.6],[-20,-222],[-28,-219.6],[-11,132],[-23,99],[230,99],[253,-27],[989,99],[979,130],[989,164]]){
   if(!openPoint({x,z}))throw Error('Blocked approach '+x+'/'+z)
  }
  for(let z=-73;z<=-14;z+=.5)for(let x of [224,227.3,231])if(!surveyWalk({x,z}))throw Error('Drive contact '+x+'/'+z)
  for(let [x,z] of [[-44.75,-219.85],[-20,131],[985,129],[229,113],[240,-30]])if(openPoint({x,z}))throw Error('Missing collision '+x+'/'+z)
  return out
 })()`)
 console.log('Priority and R3 meshes, transitions, clearances and survey coverage',report)
}

// Follow actual survey edges, including faces split around party walls.
{
 const previous=state('uiPrefs.landmark')
 try{
 for(let detail=0;detail<3;detail++){
  state('uiPrefs.landmark=landmarkNames['+detail+']')
   const walks=state(`(()=>{
   const results={}
   for(const [zone,id,j,off] of [
    ['B7E', 'P02', 2, 1.45],
    ['B7E', 'P03', 0, 1.45],
    ['B7E', 'P03', 2, 1.45],
    ['D3E', 'P01', 0, 1.45],
    ['D3E', 'P01', 1, 1.45],
    ['D3E', 'P01', 3, 1.45],
    ['D3E', 'P02', 1, 1.45],
    ['D3E', 'P02', 3, 1.45],
    ['A6', 'P16', 0, 1.45],
    ['A6', 'P16', 1, 1.45],
    ['A6', 'P16', 2, 1.45],
    ['A8', 'P09', 0, 1.45],
    ['A8', 'P09', 2, 1.45],
    ['D8', 'P11', 1, 1.45],
    ['D8', 'P11', 2, 1.45],
    ['C1', 'P02', 0, 1.45],
    ['A8', 'P03', 0, 1.45],
    ['A8', 'P03', 3, 1.45],
    ['A8', 'P08', 0, 1.45],
    ['A8', 'P08', 2, 1.45],
    ['D5C', 'P06', 0, 1.45],
    ['D5C', 'P06', 1, 1.45],
    ['D5C', 'P07', 1, 1.45],
    ['D5C', 'P08', 1, 1.45],
    ['F4E', 'P03', 1, 1.45],
    ['F4E', 'P03', 2, 1.45],
    ['B4', 'P01', 2, 1.45],
    ['B4', 'P01', 3, 1.45],
    ['B2', 'P01', 2, 1.45],
    ['B2', 'P01', 3, 1.45],
    ['A8', 'P05', 0, 1.45],
    ['A8', 'P05', 2, 1.45],
    ['D4Ca', 'P01', 0, 1.45],
    ['D4Ca', 'P01', 2, 1.45],
    ['D4Ca', 'P01', 3, 1.15],
    ['D8', 'P01', 2, 1.45],
    ['D8', 'P01', 3, 1.45],
    ['C4', 'P12', 0, 1.45],
    ['C4', 'P12', 1, 1.45],
    ['C4', 'P12', 4, 1.45],
    ['A10', 'P09', 1, 1.45],
    ['A10', 'P09', 2, 1.45],
    ['A10', 'P10', 0, 1.45],
    ['A10', 'P10', 1, 1.45],
    ['A5', 'P09', 0, 1.45],
    ['A5', 'P09', 1, 1.45],
    ['A5', 'P09', 2, 1.45],
    ['F8', 'P09', 0, 1.45],
    ['F8', 'P10', 0, 1.45],
    ['F8', 'P11', 0, 1.45],
    ['F3E', 'P01', 1, 1.45],
    ['F3E', 'P01', 2, 1.45],
    ['F3E', 'P01', 3, 1.45],
    ['C4', 'P08', 0, 1.45],
    ['C4', 'P08', 3, 1.45],
    ['C4', 'P08', 4, 1.45],
    ['B8E', 'P02', 2, 1.45],
    ['B9', 'P01', 2, 1.45],
    ['B9', 'P01', 3, 1.45],
    ['A11E', 'P06', 1, 1.45],
    ['A11E', 'P06', 2, 3.45],
    ['E1', 'P02', 1, 1.45],
    ['E1', 'P02', 2, 1.45],
    ['C10', 'P21', 0, 1.45],
    ['C10', 'P21', 1, 1.45],
    ['C10', 'P22', 0, 1.45],
    ['C10', 'P23', 0, 1.45],
    ['A10', 'P04', 2, 1.45],
    ['A10', 'P05', 0, 1.45],
    ['A7', 'P13', 0, 1.45],
    ['A9S', 'P04', 0, 1.45],
    ['A9S', 'P04', 1, 1.45],
    ['A9S', 'P06', 2, 1.45],
    ['A9S', 'P07', 1, 1.45],
    ['E3E', 'P01', 3, 1.45],
    ['E3E', 'P01', 4, 1.45],
    ['A9S', 'P08', 0, 1.45],
    ['C1', 'P03', 0, 1.45],
    ['C1', 'P03', 1, 1.45],
    ['C1', 'P03', 2, 1.45],
    ['C1', 'P03', 3, 1.45],
    ['D4Ca', 'P06', 2, 1.45],
    ['D4Ca', 'P06', 6, 1.45],
    ['F6', 'P05', 1, 1.45],
    ['F6', 'P06', 2, 1.45],
    ['F8', 'P01', 2, 1.45],
    ['F8', 'P01', 3, 1.45],
    ['F8', 'P02', 0, 1.45],
    ['F8', 'P02', 3, 1.45],
    ['F8', 'P02', 4, 1.45],
    ['F8', 'P03', 3, 1.45],
    ['F8', 'P13', 0, 1.45],
    ['F8', 'P13', 1, 1.45],
    ['A3E', 'P01', 2, 1.45],
    ['A3E', 'P01', 3, 1.45],
    ['A3E', 'P02', 0, 1.45],
    ['A3E', 'P02', 3, 1.45],
    ['A3E', 'P03', 0, 1.45],
    ['A3W', 'P04', 0, 1.45],
    ['A3W', 'P04', 1, 1.45],
    ['D7', 'P02', 2, 1.45],
    ['D7', 'P04', 0, 1.45],
    ['E3E', 'P02', 0, 1.45],
    ['E3E', 'P02', 8, 1.45],
    ['F3E', 'P02', 1, 1.45],
    ['F3E', 'P02', 2, 1.45],
    ['A1', 'P03', 1, 1.45],
    ['A1', 'P03', 2, 1.45],
    ['D5W', 'P07', 0, 1.45],
    ['D5W', 'P09', 0, 1.45],
    ['D5W', 'P09', 1, 1.45],
    ['D5W', 'P11', 1, 1.45],
    ['D5W', 'P14', 2, 1.45],
    ['D5W', 'P14', 3, 1.45],
    ['E5W', 'P01', 3, 1.45],
    ['E5W', 'P01', 4, 1.45],
    ['A8', 'P06', 0, 1.45],
    ['A8', 'P06', 2, 1.45],
    ['D1', 'P06', 6, 1.45],
    ['D1', 'P06', 7, 1.45],
    ['D4W', 'P01', 1, 1.45],
    ['D4W', 'P01', 2, 1.45],
    ['D4W', 'P01', 3, 1.45],
    ['D4W', 'P01', 4, 1.45],
    ['D4W', 'P01', 5, 1.45],
    ['D4W', 'P01', 0, 1.45],
    ['F7W', 'P08', 0, 1.45],
    ['F7W', 'P08', 1, 1.45],
    ['E7', 'P01', 3, 1.45],
    ['E7', 'P01', 4, 1.45],
    ['B9', 'P09', 0, 1.45],
    ['B9', 'P09', 1, 1.45],
    ['B9', 'P09', 2, 1.45],
    ['A6', 'P15', 0, 1.45],
    ['A6', 'P15', 2, 1.45],
    ['D8', 'P06', 2, 1.45],
    ['C5', 'P09', 0, 1.45],
    ['C5', 'P09', 1, 1.45],
    ['D4W', 'P03', 1, 1.45],
    ['D4W', 'P03', 2, 1.45],
    ['D6W', 'P07', 0, 1.45],
    ['D6W', 'P07', 1, 1.45]
   ]){
    const r=SECTIONS[zone==='D4Ca'?'D4C':zone].find(r=>r.id===zone+'-'+id),[x,z,u,v]=r.edges[j]
    const A=metres({x,z}),B=metres({x:u,z:v}),dx=B.x-A.x,dz=B.z-A.z,w=Math.hypot(dx,dz)
    const sample=(u,d)=>{
     const q={x:A.x+dx*u+d*dz/w,z:A.z+dz*u-d*dx/w}
     const result=fromMetres(q),back=metres(result)
     if(Math.hypot(back.x-q.x,back.z-q.z)>.001)throw Error('Unstable coordinate at '+r.id+' '+j+' '+u+' '+d)
     return result
    }
    const closed=[]
    for(const side of [1,-1])for(let i=0;i<=80;i++){
     if(!openPoint(sample(side===1?i/80:1-i/80,off)))closed.push(i)
    }
    results[r.id+'/'+j+'@'+off]={closed,inside:openPoint(sample(.5,-.3))}
   }
    // Cross the covered drive from Elm to Record and back. Avoid the posts and the closed ramp.
    for(let i=0;i<=160;i++)for(const j of [i,160-i]){
     const q=j<=80?{x:16,z:166-j*.0625}:{x:16-(j-80)*.075,z:161}
     if(!openPoint(q)||!cameraSolidPoint(q,1.78))throw Error('Record forecourt path '+JSON.stringify(q))
    }
    for(const x of [12.33,19.025,25.8])if(openPoint({x,z:163.59})||cameraSolidPoint({x,z:163.59},1.78))throw Error('Record pier '+x)
    if(openPoint({x:16,z:157.65})||cameraSolidPoint({x:16,z:161},4.6))throw Error('Ramp or overhead clearance')
    return results
    })()`)
   assert.equal(Object.keys(walks).length,142)
   for(const [id,test] of Object.entries(walks)){
    assert.equal(test.closed.length,0,id+' approach')
    assert.equal(test.inside,false,id+' interior')
   }
 }
 }finally{state('uiPrefs.landmark='+JSON.stringify(previous))}
 console.log('142 two-way routes, 23004 samples per preset with 21 new map arrivals and one revised arrival')
}


// Nine studies. Only sites tied to registered survey sections stream in the city.
{
 const report=state(`(()=>{
  const list=nineSites.concat([{name:'Rite',build:buildRite},{name:'Postal',build:buildPostal}])
  const counts={},old=uiPrefs.landmark
  if(nineSites.length!==7||nineParts.size!==46)throw Error('Nine survey coverage')
  try{for(const site of list){
   let low=finishAdolphus(site.build(0)),prev=0
   const nums=counts[site.name]=[0,1,2].map(i=>{
    const {p,c,uv}=i?finishAdolphus(site.build(i)):low,n=p.length/9
    if(![p,c,uv].every(a=>a.every(Number.isFinite))||p.length!==c.length||p.length*2!==uv.length*3||n>[8500,42000,100000][i]||n<=prev)throw Error(site.name+' invalid tier '+i)
    return prev=n
   })
   if(!site.bounds)continue
   const seen=[],draw=landmarkRenderer({create(m){const f=()=>seen.push(m.p.length/9);f.dispose=()=>{};return f}},low,site.build,site.bounds)
   for(let i of [0,2,1,0]){
    uiPrefs.landmark=landmarkNames[i]
    draw({x:site.bounds[0],z:site.bounds[2]},true)
    if(seen.at(-1)!==nums[i])throw Error(site.name+' streaming tier '+i)
   }
   if(!site.edges.length||!nineBlocks(fromMetres(site.edges[0].a)))throw Error(site.name+' unprotected wall')
  }}finally{uiPrefs.landmark=old}
  return counts
 })()`)
 console.log('Nine landmark mesh and transition checks',report)
}
// Keep the concourse open at grade, with a continuous wall behind the seven
// upper window bays. Check final Float32 triangles so a change to ring order,
// wall direction or the shared trim helper cannot silently detach this wing.
for(let detail=0;detail<3;detail++){
 const {p,parts}=state('finishAdolphus(buildInterurban('+detail+'))')
 const range=title=>{
  const i=parts.findIndex(([name])=>name.startsWith(title))
  assert(i>=0,title)
  return [9*parts[i][1],parts[i+1]?9*parts[i+1][1]:p.length]
 }
 const skin=range('Continuous wings'),hall=range('Open concourse'),shops=range('Browder storefronts')
 // Project a triangle onto two axes, return depth along the remaining one.
 function depths([begin,end],a,b,x,y){
  const c=3-a-b,out=[]
  for(let i=begin;i<end;i+=9){
   const u=p[i+3+a]-p[i+a],v=p[i+3+b]-p[i+b],w=p[i+6+a]-p[i+a],z=p[i+6+b]-p[i+b],det=u*z-w*v
   if(Math.abs(det)<1e-7)continue
   const dx=x-p[i+a],dy=y-p[i+b],j=(dx*z-dy*w)/det,k=(dy*u-dx*v)/det
   if(j<-.00001||k<-.00001||j+k>1.00001)continue
   out.push(p[i+c]+j*(p[i+3+c]-p[i+c])+k*(p[i+6+c]-p[i+c]))
  }
  return out
 }
 for(let col=0;col<7;col++){
  const x=838.58+(col+.5)*26.853/7
  for(let y of [7.69,11.082,14.435,17.451,20.467,23.483,26.499,29.11]){
   let south=depths(skin,0,1,x,y)
   assert(south.some(z=>z>-104&&z<-103.6)&&south.every(z=>z>-104),'Back the recessed window wall')
  }
  assert(depths(hall,0,1,x,1.7).every(z=>z>-100),'Keep the concourse open')
  assert(depths(hall,0,2,x,-110).some(y=>Math.abs(y-5.78)<.01),'Continuous concourse soffit')
  assert(depths(skin,0,2,x,-101).some(y=>Math.abs(y-29.261)<.01),'Roof over waiting hall')
 }
 assert(depths(skin,2,1,-105,17.5).some(x=>Math.abs(x-878.355)<.1),'East wall on surveyed line')
 for(let bay of [0,1,3,4]){
  const z=-89.623-(bay+.5)*24.049/5,wall=821.515-(bay+.5)*.468/5
  const arm=depths(shops,2,1,z,4.94)
  assert(arm.some(x=>x>=wall)&&arm.some(x=>x<wall-.12),'Awning ledger runs into transom')
  assert(depths(shops,2,1,z,3.26).some(x=>x<wall-1.6),'Valance at leading edge')
 }
}
console.log('Interurban rear walls, open passage, soffit, east facade and four awning connections passed at every level')

// Sample the actual front surfaces in local facade coordinates. A continuous
// stone band across the doorway used to hide the bottom 77 cm of each leaf.
{
 const results=state(`(()=>{
  const checks=[]
  for(const level of [0,1,2]){
   const g=finishAdolphus(buildMagnolia(level)),p=g.p
   for(const [x,z,dx,dz] of [[715.25,11.89,31.53,.09],[715.25,41.81,0,-29.92]]){
    const w=Math.hypot(dx,dz),u=dx/w,v=dz/w
    function depth(X,Y){
     let best=-Infinity
     for(let i=0;i<p.length;i+=9){
      if(Math.min(p[i+1],p[i+4],p[i+7])>Y||Math.max(p[i+1],p[i+4],p[i+7])<Y)continue
      function pt(j){let a=p[i+j]-x,b=p[i+j+2]-z;return [a*u+b*v-w/2,p[i+j+1],a*v-b*u]}
      const [a,b,c]=pt(0),[d,e,f]=pt(3),[h,k,l]=pt(6)
      const det=(d-a)*(k-b)-(e-b)*(h-a)
      if(Math.abs(det)<1e-9)continue
      const r=((X-a)*(k-b)-(Y-b)*(h-a))/det,t=((Y-b)*(d-a)-(X-a)*(e-b))/det
      if(r>=-1e-6&&t>=-1e-6&&r+t<=1.000001)best=Math.max(best,c+r*(f-c)+t*(l-c))
     }
     return best
    }
    for(let i of [-1,0,1]){
     const X=i*.221*w/7
     checks.push(Math.abs(depth(X,.151)-.16)<.001&&Math.abs(depth(X,.78)-.14)<.001)
    }
    checks.push(Math.abs(depth(w/7,.78)-.25)<.001)
   }
  }
  return checks
 })()`)
 assert.equal(results.length,24)
 assert(results.every(Boolean),'Keep Magnolia thresholds at sidewalk height and stone below windows')
 console.log('Magnolia threshold and adjacent window checks passed on both streets in all three tiers')
}
// Pedestrian 01. Look for the threshold, glazing and projecting brass
// at all seven entrances, in projected metres from the packed game.
// The Magnolia depth probes above also guard against a continuous plinth.
{
 const result=state(`(()=>{
  const cases=[
   [buildKirby,[[748.02,97.25,0,-1],[730.9,97.08,0,-1]]],
   [buildMagnolia,[[731.01,11.934,0,-1],[715.25,26.85,-1,0]]],
   [buildAdolphus,[[699.35,26.35,1,0],[663.3,12.58,0,-1],[670,71.8,0,1]]]
  ]
  let checked=0
  for(const [build,doors] of cases)for(const level of [0,1,2]){
   const {p,c,uv}=finishAdolphus(build(level))
   if(p.length/9>[9000,37000,120000][level])throw Error(build.name+' street budget '+level)
   if(![p,c,uv].every(v=>v.every(Number.isFinite)))throw Error(build.name+' nonfinite')
   for(let i=0;i<p.length;i+=9){
    const a=p[i+3]-p[i],b=p[i+4]-p[i+1],c=p[i+5]-p[i+2]
    const d=p[i+6]-p[i],e=p[i+7]-p[i+1],f=p[i+8]-p[i+2]
    if(Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)<1e-9)throw Error(build.name+' degenerate triangle '+i/9)
   }
   for(const [x,z,nx,nz] of doors){
    let foot=false,glass=false,handle=false
    for(let i=0;i<p.length;i+=3){
     const y=p[i+1]
     if(y>2.8)continue
     const u=p[i]-x,v=p[i+2]-z,d=u*nx+v*nz
     if(d<.034||d>.53||Math.abs(u*nz-v*nx)>1.61)continue
     if(Math.abs(y-.15)<.001)foot=true
     if(uv[2*i/3]===-3)glass=true
     if(y>.9&&y<1.5&&d>.17&&c[i]>.51&&c[i+2]<.52)handle=true
    }
    if(!foot||!glass||(level===2&&!handle))throw Error([build.name,level,x,foot,glass,handle].join(' '))
    checked++
   }
  }
  return checked
 })()`)
 assert.equal(result,21)
 console.log('Seven pedestrian entrances, mesh quality and triangle budgets passed across all three tiers')
}
// Kirby 02. Exercise the packaged meshes in the same survey frame as the
// street. Keep the distinct Harris annex and leave the court open above R05.
{
 const checks=state(`(()=>{
  const selection=SECTIONS.B8W.filter(s=>kirbyPart(s.id))
  if(selection.length!==7||selection.some(r=>r.id==='B8W-P12'))throw Error('Kirby selection')
  const counts=[]
  for(const level of [0,1,2]){
   const mesh=finishAdolphus(buildKirby(level)),{p,c,uv}=mesh
   if(!mesh.surveyMetres||c.length!==p.length||uv.length*3!==p.length*2||
      ![p,c,uv].every(a=>a.every(Number.isFinite)))throw Error('Kirby buffers')
   counts.push(p.length/9)
   const heights=new Set(),doors=new Set()
   let main=0,akard=0,inside=0
   for(let i=0;i<p.length;i+=9){
    const x=(p[i]+p[i+3]+p[i+6])/3,y=p[i+1],z=(p[i+2]+p[i+5]+p[i+8])/3
    if(y===p[i+4]&&y===p[i+7])heights.add(y.toFixed(3))
    if(x>730&&x<739&&z>114&&z<121&&y>20)inside++
    if(uv[2*i/3]!==-3)continue
    if(y>10&&y<10.3&&p[i+4]===y&&p[i+7]>y+2){
     if(z<97.4&&x>715)main++
     if(x<714.9&&z>97.4)akard++
    }
   }
   for(let i=0;i<p.length;i+=3){
    if(p[i]>746&&p[i]<750&&p[i+2]<97.16&&Math.abs(p[i+1]-.15)<.001)doors.add(p[i])
   }
   // Use the final buffers so a reintroduced sign, flattened moulding or
   // omitted low-tier relief cannot pass on part labels alone.
   const soffit=mesh.parts.findIndex(part=>part[0].includes('carved soffit'))
   if(soffit<0)throw Error('Missing 1509 Main relief')
   const start=mesh.parts[soffit][1]*9,end=mesh.parts[soffit+1][1]*9
   const lobes=new Set()
   let nearest=0,furthest=1,lowest=5,highest=0
   for(let i=start;i<end;i+=3){
    const dx=p[i]-748.016,y=p[i+1],depth=97.254+dx*.00911-p[i+2]
    nearest=Math.max(nearest,depth);furthest=Math.min(furthest,depth)
    lowest=Math.min(lowest,y);highest=Math.max(highest,y)
    if(depth>.48&&depth<.69){
     const radius=Math.hypot(dx/1.814,(y-3.62)/.756)
     if(radius<.97)lobes.add((dx<0?-1:1)*(Math.abs(dx)<.77?1:Math.abs(dx)<1.425?2:3))
    }
   }
   if(lobes.size!==6||nearest-furthest<.33||highest-lowest<.32)
    throw Error('Kirby relief profile '+[level,lobes.size,nearest,furthest,lowest,highest])
   for(let i=0;i<p.length;i+=3){
    if(p[i]>746.42&&p[i]<749.61&&p[i+1]>2.9&&p[i+1]<3.46&&p[i+2]<97.12)
     throw Error('Kirby sign or panel across the lobby transom')
   }
   if(main!==22||akard!==17||inside||doors.size<8)throw Error('Kirby windows, court or threshold '+[main,akard,inside,doors.size])
   if(!selection.filter(r=>r.n).every(r=>heights.has(r.h.toFixed(3))))throw Error('Kirby survey roofs')
  }
  const prev=uiPrefs.landmark
  let live=0,drawn=0
  const draw=landmarkRenderer({create(mesh){
   live++
   const submit=()=>{drawn=mesh.p.length/9}
   submit.dispose=()=>live--
   return submit
  }},finishAdolphus(buildKirby(0)),buildKirby)
  try{
   const near={x:703,z:87}
   uiPrefs.landmark='High'
   draw(near)
   if(drawn!==counts[0])throw Error('Kirby fallback')
   draw(near,true)
   if(drawn!==counts[2])throw Error('Kirby high detail')
   uiPrefs.landmark='Medium'
   draw(near,true)
   if(drawn!==counts[1])throw Error('Kirby medium detail')
   draw({x:-maxDistrictView,z:0})
   if(live!==0)throw Error('Kirby eviction')
  }finally{uiPrefs.landmark=prev}
  return counts
 })()`)
 assert(checks[0]<10000&&checks[1]<35000&&checks[2]<100000&&checks[1]>2*checks[0]&&checks[2]>2*checks[1])
 console.log('Kirby survey, bays, clear transom, carved soffit, threshold, court and mesh switching passed',Array.from(checks))
}
// Southwestern Life • check the actual shipped tiers and the registered property edges.
{
 assert.deepEqual(Array.from(state('SECTIONS.C9.filter(r=>lifePart(r.id)).map(r=>r.id)')),['C9-P01','C9-P02','C9-P03','C9-R01','C9-R02'])
 const sizes=Array.from(state(`[0,1,2].map(level=>{
  const g=finishAdolphus(buildLife(level)),{p,c,uv,parts}=g
  if(![p,c,uv].every(a=>a.every(Number.isFinite))||p.length!==c.length||uv.length*3!==p.length*2)throw Error('SWL buffers')
  let n=0,high=0
  for(let i=parts[5][1]*9;i<p.length;i+=3){
   high=Math.max(high,p[i+1])
   if(p[i]>763.46||p[i]<742.33||p[i+2]>72.03||p[i+2]<42.28)throw Error('site edge')
  }
  if(high>13.4||high<13)throw Error('site stage')
  // One pair of sidewalk-height floor triangles per door, before the site.
  const floors=[]
  for(let i=0;i<parts[5][1]*9;i+=9){
   if([1,4,7].every(j=>Math.abs(p[i+j]-.15)<.0001))floors.push(i)
  }
  if(floors.length!==20)throw Error('ten thresholds')
  for(let k=0;k<10;k++){
   const axis=k<5?0:2,across=2-axis
   const points=floors.slice(k*2,k*2+2).flatMap(i=>[i,i+3,i+6])
   const span=j=>Math.max(...points.map(i=>p[i+j]))-Math.min(...points.map(i=>p[i+j]))
   const wide=k===0||k===6
   if(Math.abs(span(axis)-(wide?2.37:1.27))>.01||Math.abs(span(across)-(wide?.881:.631))>.012)throw Error('recess size')
   const center=points.reduce((a,i)=>a+p[i+axis],0)/6
   const edge=(k<5?Math.max:Math.min)(...points.map(i=>p[i+across]))
   for(let i=0;i<parts[5][1]*9;i+=9){
    const tri=[i,i+3,i+6]
    const depths=tri.map(j=>(p[j+across]-edge)*(k<5?-1:1))
    if(Math.min(...depths)>(wide?.69:.47)||Math.max(...depths)<-.3)continue
    if(tri.every(j=>p[j+1]<=.151)||tri.every(j=>p[j+1]>=2.5))continue
    const dx=tri.map(j=>p[j+axis]-center)
    if(Math.min(...dx)<.52&&Math.max(...dx)>-.52)throw Error('blocked opening '+k)
   }
  }
  for(let x=716;x<754;x+=.25)if(!surveyWalk({x,z:77.4}))throw Error('Main walk')
  for(let z=44;z<75;z+=.25)if(!surveyWalk({x:714.5,z}))throw Error('Akard walk')
  for(let x of [717,726,740,750])if(surveyWalk({x,z:70}))throw Error('site collision')
  if(!surveyWalk({x:693,z:98.3}))throw Error('visit point')
  return p.length/9
 })`))
 assert(sizes[0]<9000&&sizes[0]<sizes[1]&&sizes[1]<sizes[2])
 assert.equal(state('guideDestinations().findIndex(r=>r.name==="Southwestern Life")'),86)
 console.log('Southwestern Life geometry, annex, map destination, walks and collision passed',sizes)
}
// Dallas Union Terminal. Check the built vertices in physical metres.
{
 const sizes=state(`(()=>{
  const check=(v,label)=>{if(!v)throw Error('Union Terminal '+label)}
  const out=[]
  for(let i=0;i<3;i++){
   const {p,c,uv,parts}=finishAdolphus(buildUnion(i))
   out.push(p.length/9)
   check(out[i]<[9000,33000,115000][i]&&out[i]>(out[i-1]||5000),'detail budget')
   check(p.length===c.length&&2*p.length===3*uv.length&&[p,c,uv].every(a=>a.every(Number.isFinite)),'buffers')
   check(parts.length===7,'construction groups')
   const feet=new Set(),columns=new Set(),arches=new Set(),steps=new Set()
   for(let j=0;j<p.length;j+=3){
    const x=p[j],y=p[j+1],z=p[j+2],w=z-unionZ
    if(y>6.78&&y<7.03&&x>unionFront-1.88&&x<unionFront-.012)
     for(let a of [-10.5,0,10.5])for(let s of [-1,1]){
      const u=a+s*3.09
      if(Math.hypot(w-u,x-unionFront+.888)<.925)columns.add(u)
     }
    if(y>15.43&&y<15.55&&Math.abs(x-unionFront+4.785)<.01)
     for(let a of [-10.5,0,10.5])if(Math.abs(w-a)<.15)arches.add(a)
    for(let a of [-10.5,10.5,-27.67,27.67]){
     const d=unionFront-(Math.abs(a)>20?1.22:0),q=x-d
     if(Math.abs(w-a)<3.24&&q>-.35&&q<-.15&&Math.abs(y-.16)<.01)feet.add(a)
     if(Math.abs(w-a)<3.1&&q>.01&&q<.5)check(y<=.17||y>2.3,'raised threshold')
    }
    if(x< -144&&y<.33&&Math.abs(z-midwayZ)<2)steps.add(Math.round((-x-146.95)/12.4))
    if(x< -143&&y<6.59&&Math.abs(z-midwayZ)<11){
     for(let k=0;k<10;k++){
      const rail=trackX(z)+terminalRail(k)
      check(Math.abs(rail-x)>1.65,'rail clearance')
     }
    }
   }
   check(columns.size===6&&arches.size===3&&feet.size===4&&steps.size===5,'bays or stairs '+[columns.size,arches.size,feet.size,steps.size])
  }
  for(let k=0;k<10;k++){
   const x=trackX(-237)+terminalRail(k)
   if(!k)check(x===-151,'coach alignment')
   if(k)check(terminalRail(k-1)-terminalRail(k)>4.2,'adjacent tracks')
   for(let j=0;j<5;j++)check(Math.abs(x+146.95+12.4*j)>3.99,'platform or canopy center')
  }
  const walk=(x,z)=>stationWalk(fromMetres({x,z}))
  for(let z=-263;z< -160;z+=.5)check(walk(-103,z)&&walk(-138,z),'side aisles '+z)
  for(let x=-144;x< -101;x+=.5)check(walk(x,-262)&&walk(x,-159),'end walks '+x)
  for(let z=-253;z< -169;z++)check(!walk(-118,z),'shell '+z)
  check(stationWalk(berth)&&!walk(-146.95,midwayZ)&&walk(-145.37,midwayZ),'boarding')
  check(!walk(-122.91,-259.34),'canopy post')
  return out
 })()`)
 console.log('Union Terminal colonnade, arches, door groups, midway, platform clearance and walks passed',sizes)
}
// Mercantile. Check the actual hand vertices as seen from outside each wall.
// Include fractional minutes, noon, midnight, reverse seeks and a day roll.
{
 const result=state(`(()=>{
  const {seek,b}=mercMovement(),sizes=[],check=(q,msg)=>{if(!q)throw Error(msg)}
  const times=[0,3*3600,21600,33300,43199.75,43200,86399,86400,90061,36799.5,12600,0]
  for(const t of times){
   seek(t)
   for(let j=0;j<4;j++)for(let k=0;k<2;k++){
    const tip=(2*j+k)*36+24
    const x=b.p[tip]-mercX,z=b.p[tip+2]-mercZ
    const right=[x,-z,-x,z][j],out=[-z,-x,z,x][j],up=b.p[tip+1]-mercY
    const angle=(k?(t/60)%60*6:(t/3600)%12*30)*Math.PI/180
    const length=4.57*(k?.907:.614)
    check(Math.abs(right-length*Math.sin(angle))<.0001&&Math.abs(up-length*Math.cos(angle))<.0001,'dial orientation or time '+[t,j,k])
    check(Math.abs(out-(mercDepth+.28+.095*k))<.0001,'blade misses face')
   }
  }
  check(SECTIONS.C10.filter(r=>mercPart(r.id)).length===13,'survey coverage')
  for(const tier of [0,1,2]){
   const {p,c,uv}=finishAdolphus(buildMerc(tier))
   sizes.push(p.length/9)
   check(p.length===c.length&&uv.length*3===2*p.length&&[p,c,uv].every(a=>a.every(Number.isFinite)),'bad geometry')
   let h=0
   for(let i=1;i<p.length;i+=3)h=Math.max(h,p[i])
   // F020. Check the actual roof mesh, including the distant silhouette.
   const uprights=new Set(),stages=new Set()
   let deck=false,housing=false
   for(let i=0;i<p.length;i+=3){
    const x=p[i]-981.2,y=p[i+1],z=p[i+2]-mercZ
    if(y<119)continue
    if(Math.abs(y-129.36)<.002&&Math.abs(x+2.58)<.002&&Math.abs(z-4.49)<.002)housing=true
    if(Math.abs(y-149.26)<.002&&Math.abs(x-1.84)<.002)deck=true
    if(Math.abs(y-129.6)<.002&&Math.abs(x)<1.5&&Math.abs(z)<1.5){
     if(!tier)check(Math.abs(Math.abs(x)-1.15)>.28,'thin distant upright')
     uprights.add((x>0?2:0)+(z>0?1:0))
    }
    if(y>135&&y<149&&Math.abs(Math.abs(z)-1.269)<.002)
     stages.add(Math.round((y-129.6)*3/19.24))
   }
   check(uprights.size===4&&stages.size===3&&deck&&housing,'Mercantile rectangular housing and open mast')
   check(Math.abs(h-495*.3048)<.2,'1947 mast height')
   for(const sign of [-1,1])for(let k=-2;k<=2;k++){
    const x=973.735+k*1.612,z=sign===1?71.81:12.14
    let pavement=false
    for(let i=0;i<p.length;i+=9){
     const a=p[i]-x,d=p[i+3]-x,e=p[i+6]-x
     if(Math.min(a,d,e)>.51||Math.max(a,d,e)<-.51)continue
     const y=[p[i+1],p[i+4],p[i+7]],u=[p[i+2],p[i+5],p[i+8]].map(v=>(v-z)*sign)
     if(Math.max(...u)<.34||Math.min(...u)>1)continue
     if(y.every(v=>Math.abs(v-.15)<.001))pavement=true
     check(Math.max(...y)<.151||Math.min(...y)>2.1,'portal ledge')
    }
    check(pavement,'missing threshold')
   }
  }
  for(let x=893;x<909;x+=.25)check(surveyWalk({x,z:77})&&surveyWalk({x,z:11}),'street access')
  for(let z=13;z<75;z+=.25)check(surveyWalk({x:891,z}),'Ervay access')
  check(!surveyWalk({x:903,z:47}),'bank collision')
  return sizes
 })()`)
 assert(result[0]<9000&&result[1]<36000&&result[2]<120000&&result[0]<result[1]&&result[1]<result[2])
 console.log('Mercantile four dials, 96 hand readings, mast, portals, street walks and collision passed',result)
}

// Gulf States. Exercise the packaged meshes and the public walking routes.
{
 assert.deepEqual(Array.from(state('SECTIONS.B7E.filter(r=>gulfPart(r.id)).map(r=>r.id)')),['B7E-P09','B7E-P10','B7E-P11','B7E-X02','B7E-X03'])
 const counts=Array.from(state(`[0,1,2].map(level=>{
  const g=finishAdolphus(buildGulf(level)),{p,c,uv,parts}=g
  if(![p,c,uv].every(a=>a.every(Number.isFinite))||p.length!==c.length||uv.length*3!==p.length*2)throw Error('Gulf buffers')
  for(let roof of [50.292,53.34,56.388])if(!p.some((y,i)=>i%3===1&&Math.abs(y-roof)<.0001))throw Error('missing roof')
  const floors=[]
  for(let i=0;i<p.length;i+=9)if([1,4,7].every(j=>Math.abs(p[i+j]-.15)<.0001))floors.push(i)
  if(floors.length!==10)throw Error('threshold triangles '+floors.length)
  for(let k=0;k<5;k++){
   let axis=k<2?0:2,cross=2-axis,side=k<2?-1:1
   let pts=floors.slice(k*2,k*2+2).flatMap(j=>[j,j+3,j+6])
   let span=j=>Math.max(...pts.map(i=>p[i+j]))-Math.min(...pts.map(i=>p[i+j]))
   if(span(axis)<1.25||span(cross)<.41)throw Error('door dimensions')
   let center=pts.reduce((s,i)=>s+p[i+axis],0)/6
   let back=Math.min(...pts.map(i=>side*p[i+cross]))
   for(let i=0;i<p.length;i+=9){
    let v=[i,i+3,i+6]
    if(v.every(j=>p[j+1]<.151)||v.every(j=>p[j+1]>2.1))continue
    if(v.every(j=>side*p[j+cross]<back+.2)||v.every(j=>side*p[j+cross]>back+span(cross)+.35))continue
    let a=v.map(j=>p[j+axis]-center)
    if(Math.min(...a)<.48&&Math.max(...a)>-.48)throw Error('blocked entrance '+k)
   }
  }
  for(let x=681;x<695;x+=.2)if(!surveyWalk({x,z:98.1}))throw Error('Main blocked')
  for(let z=98;z<132;z+=.2)if(!surveyWalk({x:694,z}))throw Error('Akard blocked')
  for(let z of [105,118,127])if(surveyWalk({x:688,z}))throw Error('walk through building')
  if(!surveyWalk({x:713,z:76}))throw Error('map arrival')
  return p.length/9
 })`))
 assert(counts[0]<9500&&counts[0]<counts[1]&&counts[1]<counts[2]&&counts[2]<125000)
 assert.equal(state('guideDestinations().findIndex(r=>r.name==="Gulf States Building")'),87)
 console.log('Gulf States roof steps, five doors, street walks, collision and map passed',counts)
}


// Magnolia 01. Exercise the real packaged model and both rotating faces.
{
 assert.equal(state('SECTIONS.C9.filter(r=>magnoliaPart(r.id)).length'),8)
 const tiers=Array.from(state('[0,1,2].map(i=>{const g=finishAdolphus(buildMagnolia(i));if(!g.surveyMetres||!g.p.every(Number.isFinite)||g.p.length!==g.c.length||g.uv.length*3!==g.p.length*2)throw Error("Magnolia buffers");return g.p.length/9})'))
 assert(tiers[0]<11000&&tiers[1]>tiers[0]*2&&tiers[2]>tiers[1]*2)
 assert(state(`(()=>{
  let b=pegasus(),a=placement(mount(58802)),z=placement(mount(58882)),q=akard()
  if(!b.p.every(Number.isFinite)||!b.uv.includes(-10)||!q.surveyMetres||Math.abs(a[3]-z[3])>.0001)return false
  const bounds=[0,1,2].map(j=>{const t=b.p.filter((_,i)=>i%3===j);return Math.max(...t)-Math.min(...t)})
  return bounds.every((m,j)=>Math.abs(m-[40,30,14][j]*.3048)<.16)&&Math.abs(a[0]-730.835)<.01&&Math.abs(a[2]-37.365)<.01&&Math.abs(a[1]+4.572-112.776-15.24)<.001
 })()`))
 console.log('Magnolia masses, mesh tiers, sign dimensions and rotation passed',tiers)
}
// Adolphus 02. Check the crest against the actual slate perimeter and
// sample the recessed courts in the packaged mesh, at every detail level.
{
 const result=state(`[0,1,2].map(level=>{
  const {p,uv,parts}=finishAdolphus(buildAdolphus(level))
  const roof=parts.findIndex(([name])=>name.includes('slate roof'))
  const rim=[],slate=[],bays=new Set()
  for(let i=parts[roof][1]*9;i<parts[roof+1][1]*9;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2]
   if(Math.abs(y-66.42)<.001&&uv[i/3*2]===-1)slate.push([x,z])
   if(Math.abs(y-66.655)<.001)rim.push([x,z])
  }
  // Both ends of every run meet a corner, including the far return.
  const near=([x,z],points)=>points.some(([a,b])=>Math.hypot(a-x,b-z)<.6)
  const corners=new Set(slate.map(q=>q.join(',')))
  const attached=corners.size===4&&rim.length>0&&rim.every(q=>near(q,slate))&&slate.every(q=>near(q,rim))
  for(let i=0;i<parts[roof][1]*9;i+=9){
   if(uv[i/3*2]!==-3)continue
   const x=(p[i]+p[i+3]+p[i+6])/3,y=p[i+1],z=(p[i+2]+p[i+5]+p[i+8])/3
   if(x>678.1&&x<687.2&&z>24.49&&z<24.9&&y>14&&y<50)bays.add(Math.floor((x-678.05)/3.07))
   if(x>671.2&&x<687&&z>38.8&&z<39.3&&y>50&&y<57)bays.add(3+Math.floor((687.26-x)/3.22))
  }
  return {attached,bays:bays.size}
 })`)
 for(const tier of result){
  assert(tier.attached,'Adolphus cresting must follow the slate roof')
  assert.equal(tier.bays,8,'Keep the three inner and five upper bays facing Main')
 }
 console.log('Adolphus crest and Main Street court passed at all three detail levels')
}
// Adolphus 01. Exercise the actual packaged generator and renderer, including
// changing the preference while work is being streamed and leaving the scene.
{
 const counts=Array.from(state('[0,1,2].map(i=>{const b=finishAdolphus(buildAdolphus(i)); if(!b.surveyMetres||b.p.length!==b.c.length||b.p.length*2!==b.uv.length*3||!b.p.every(Number.isFinite)||!b.c.every(Number.isFinite))throw Error("hotel geometry");return b.p.length/9})'))
 assert(counts[0]>=6000&&counts[0]<11500&&counts[1]>counts[0]*2&&counts[1]<40000&&counts[2]>counts[1]*3&&counts[2]<145000)
 assert.equal(state('SECTIONS.C8.filter(r=>adolphusPart(r.id)).length'),21)
 assert.equal(state('landmarkBudget()'),state('landmarkNames.indexOf(gradeTitle(gradeName()))'))
 const hotelCheck=state(`(()=>{
  uiPrefs.drawDistance=320
  const low=finishAdolphus(buildAdolphus(0)),p={x:705,z:8}
  if(rideRoof(689,18)<55||!adolphusPost(fromMetres({x:615.48,z:8.63})))throw Error('roof or post')
  let live=0,draws=0
  const draw=landmarkRenderer({create(b){
   live++;const submit=()=>{draws++}
   submit.dispose=()=>{live--};return submit
  }},low)
  uiPrefs.landmark='High'
  draw(p);if(adolphusVisible!==0)throw Error('immediate fallback')
  for(let i=0;i<48;i++)draw(p)
  if(adolphusVisible!==2||live>2)throw Error('high')
  for(let i=0;i<42;i++){
   draw({x:850,z:8})
   if(adolphusVisible===0)throw Error('Low flash while streaming Medium')
  }
  if(adolphusVisible!==1)throw Error('medium in distance')
  draw({x:963,z:8})
  if(adolphusVisible!==0)throw Error('long view')
  draw(p);uiPrefs.landmark='Low';draw(p)
  if(adolphusVisible!==0||live!==1)throw Error('cancel pending')
  draw({x:1300,z:0})
  if(adolphusVisible!==-1||live!==0)throw Error('eviction')
  uiPrefs.drawDistance=2000;uiPrefs.landmark='High'
  draw(p,true)
  draw({x:-204,z:-255})
  if(adolphusVisible!==0||live!==1)throw Error('district view requires distant Low')
  delete uiPrefs.drawDistance
  delete uiPrefs.landmark
  return draws
 })()`)
 assert.equal(hotelCheck,96) // includes the cross-district jump and near view
 console.log('Adolphus meshes, posts, skyline, budget switching and eviction passed',counts)
}
function selectLine(id){
 ids.chooseLine.value=String(id);ids.chooseLine.onchange()
}
function shuttleStop(k){
 if(!/id="chooseLine"/.test(ids.contents.innerHTML))ids.navTransit.onclick()
 selectLine(-1);ids['marker'+k].onclick()
}
function visit(i,special=false){
 ids['marker'+i].onclick()
 ids[special?'specialVisit':'visitPlace'].onclick()
}
assert.match(html,/href="https:\/\/dallasurbanists\.org\/"[^>]*>A Dallas Urbanists project<\/a><span aria-hidden="true">·<\/span><button id="about">About Dallas 1947/)
assert.doesNotMatch(html,/id="navRoute"|id="captureLook"|id="menuGuide"|next boarding window/)
assert.match(html,/id="close">Close/)
function header(name){
 assert.equal(ids.panelTitle.textContent,name)
 assert.equal(ids.dialog['aria-label'],name)
 assert.equal(ids.back.hidden,state('!uiTrail.length'))
 assert.doesNotMatch(ids.contents.innerHTML,/<h2[ >]/)
}
assert.match(html,/id="back" hidden>‹  Back</)
assert.doesNotMatch(html,/← Back|class="dialogBrand"/)
// Title links navigate independently. The native map owns its own dialog.
ids.mapDialog.show=ids.mapDialog.showModal=()=>{ids.mapDialog.open=true}
ids.mapDialog.close=()=>{ids.mapDialog.open=false}
ids.atlas.onclick()
assert.equal(env.location.destination,'atlas/index.html')
assert(!ids.mapDialog.open)
env.location.destination=''
press('r')
assert.equal(env.location.destination,'')
assert(!ids.mapDialog.open)
assert(!handlers.message)
state('openGameMap()')
assert(ids.mapDialog.open)
state('onGameAction')('close-map')
assert(!ids.mapDialog.open)
assert.equal(state('mode'),'intro')
ids.about.onclick();header('About Dallas 1947');assert.match(ids.contents.innerHTML,/Dallas in motion[\s\S]+Richard H. Young/);ids.close.onclick()
const timeKey=state('gameTimeKey')
assert(!storage.has(timeKey))
assert.equal(state('startingGameTime()'),13*3600+43*60)
for(const bad of ['','NaN','-1','1440','24.2']){
 storage.set(timeKey,bad);assert.equal(state('startingGameTime()'),13*3600+43*60)
}
storage.set(timeKey,'0');assert.equal(state('startingGameTime()'),0)
storage.delete(timeKey)
const previewSec=state('sec')
ids.chooseExperience.onclick();ids.dates.onclick();header('Day & time')
assert.equal(state('mode'),'intro');assert.equal(ids.close.textContent,'Title screen')
assert.equal(document.pointerLockElement,null);assert.equal(state('sec'),previewSec)
assert(!storage.has(timeKey))
assert.equal(ids.picker.valueAsNumber,49380000)
assert.match(ids.today.textContent,/A repeating day with its own transit schedule and street activity\./)
assert.doesNotMatch(ids.contents.innerHTML,/A repeating day|typicalOption/)
assert.match(ids.contents.innerHTML,/id="day0".*id="day1".*id="day2".*id="day3".*id="today".*id="preset4".*id="go"/)
function loadButton(label,disabled=false){
 assert.equal(ids.go.textContent,label)
 assert.equal(ids.go.disabled,disabled)
}
loadButton('Choose a date/time',true);ids.go.onclick();assert.equal(state('mode'),'intro')
// Shared listings must never displace the day-specific introduction.
for(let h=0;h<24;h++){
 ids.picker.valueAsNumber=h*3600000;ids.picker.oninput()
 ids.day0.onclick();assert.match(ids.today.textContent,/Friday.*commuters/)
 if(h===12)assert.match(ids.timeActivity.textContent,/State Theatre/)
 ids.day1.onclick();assert.match(ids.today.textContent,/Saturday.*late shows/)
 if(h===12)assert.match(ids.timeActivity.textContent,/State Theatre/)
}
ids.day2.onclick();assert.match(ids.today.textContent,/Sunday.*Independence Day/)
ids.preset0.onclick()
ids.day0.onclick();loadButton('Load day')
assert.doesNotMatch(ids.today.textContent,/A repeating day/)
ids.preset1.onclick();loadButton('Load day and time')
ids.day3.onclick();loadButton('Load time')
ids.preset0.onclick();loadButton('Choose a date/time',true)
ids.picker.valueAsNumber=NaN;ids.picker.oninput();ids.day1.onclick();loadButton('Choose a date/time',true)
ids.preset2.onclick();loadButton('Load day and time')
ids.back.onclick();header('Start exploring');ids.dates.onclick();loadButton('Choose a date/time',true)
assert.equal(state('activeDay'),3);assert(!storage.has(timeKey))
ids.back.onclick();ids.close.onclick()
assert.equal(ids.sheet.hidden,true);assert.equal(state('mode'),'intro')
assert.equal(tones,0);assert(!storage.has(timeKey))
ids.enter.onclick();assert.equal(state('sec'),13*3600+43*60)
assert.equal(state('locationName(player)'), 'Main & Akard')
assert(state('openPoint(player)&&cameraSettings.distance===6.9&&avatarYaw===1.5*PI'))
state('player.x-=1;player.yaw+=.4')
listeners.pagehide({})
const savedWalker=state('JSON.stringify(player)')
state("mode='intro';player.x=0")
listeners.pagehide({})
ids.enter.onclick()
assert.equal(state('JSON.stringify(player)'),savedWalker)
for(const invalid of ['{','{"p":null}',state('JSON.stringify({...readPosition(),p:{...player,x:25000}})')]){
 storage.set(state('positionKey'),invalid)
 state("mode='intro';updateTitleAction()");assert.equal(ids.enterLabel.textContent,'Explore Dallas');assert(ids.saveSummary.hidden);ids.enter.onclick()
 assert.equal(state('player.x'),690.72)
}
console.log('Verified fresh Main & Akard position, pagehide, title protection, restore and invalid saves')
ids.mapBtn.onclick();assert(ids.mapDialog.open);ids.mapDialog.oncancel({preventDefault:noop})
ids.menuBtn.onclick();header('Game menu')
ids.menuTime.onclick();header('Day & time')
assert.match(ids.contents.innerHTML,/value="13:43"/)
ids.picker.valueAsNumber=16*3600000;ids.go.onclick()
listeners.pagehide({});assert.equal(storage.get(timeKey),'960')
ids.menuBtn.onclick();ids.menuHome.onclick();header('Return to title?');ids.confirmHome.onclick()
assert.equal(state('mode'),'intro');assert.equal(storage.get(timeKey),'960')
ids.chooseExperience.onclick();ids.dates.onclick()
assert.equal(ids.picker.valueAsNumber,16*3600000)
ids.day0.onclick();loadButton('Load day');ids.go.onclick()
assert.equal(state('mode'),'foot');assert.equal(state('sec'),16*3600);assert.equal(state('activeDay'),0)
state('sec+=32.5');press('t');loadButton('Choose a date/time',true)
assert.equal(ids.close.textContent,'Close')
ids.day3.onclick();loadButton('Load day');ids.go.onclick()
assert.equal(state('sec'),16*3600+32.5);assert.equal(state('activeDay'),3)
console.log('Verified title preview, discard, saved minute, active day, presets, invalid input and all three load actions')
press('h');header('How to play');press('h');assert.equal(state('panel'),'');ids.menuBtn.onclick();header('Game menu')
ids.menuSettings.onclick();header('Settings');ids.openControls.onclick();header('Controls');ids.controlsHelp.onclick();header('How to play');press('Escape');header('Controls');ids.back.onclick();header('Settings')
ids.back.onclick();header('Game menu')
ids.menuHome.onclick();ids.confirmHome.onclick()
assert.equal(state('mode'),'intro')
frame(t)
ids.chooseExperience.onclick()
header('Start exploring')
assert.equal(ids.enterLabel.textContent,'Continue')
assert(ids.saveSummary.textContent&&!ids.saveSummary.hidden)
assert.equal(ids.contents.innerHTML.match(/class="navItem"/g).length,4)
ids.transitStart.onclick();header('Transit')
ids.serviceGroup.value='streetcars';ids.serviceGroup.onchange()
ids['service'+state('pairRoutes[0].index')].onclick();header('Timetable')
ids.serviceMap.onclick();assert.equal(state('gamePage'),'game-map')
const mapMessage=data=>state('onGameAction')(data)
mapMessage('close-map');header('Timetable')
ids.back.onclick();header('Transit');assert.equal(ids.serviceGroup.value,'streetcars')
ids.serviceGroup.value='interurbans';ids.serviceGroup.onchange()
ids['service'+state('denisonRoutes[0].index')].onclick();header('Timetable')
ids.back.onclick();header('Transit');ids.back.onclick();header('Start exploring')
ids.suggestions.onclick();header('Suggested journeys')
assert.match(ids.contents.innerHTML,/16 Seventh/);assert.doesNotMatch(ids.contents.innerHTML,/620|shuttle/)
ids.quick.onclick()
assert(state('aboard()&&train.i===0&&train.dir===1&&seventhTour'))
assert.match(state('stops[0]'),/St. Paul/)
assert.match(state('stops[LAST]'),/Young/)
state('sec=originTime+service[CORNER].at+1;refresh();updateSeventhTour()')
assert.match(ids.notify.textContent,/Commerce & Record.*1946/)
state('sec=originTime+service[LAST].at+1;refresh();updateSeventhTour()')
assert(!state('seventhTour'));assert.match(ids.notify.textContent,/End of the downtown ride/)
state('rideSeventh()')
frame(t+=25)
if(process.argv.includes('--soak')){
 const seen=new Set(),durations=[]
 for(let i=0;i<75;i++)frame(t+=2)
 const initial=live
 for(let j=0;j<4800;j++){
  let began=performance.now()
  frame(t+=250);durations.push(performance.now()-began)
  assert.match(ids.where.textContent,/Seventh/);assert(ids.journey.hidden===false)
  if(ids.route.textContent.includes('Departs'))seen.add(ids.route.textContent.split('  ·')[0])
  if(j%480===0){console.log('Ride frame',j,'live',live,'peak',peak);assert(live<600)}
 }
 assert.equal(seen.size,14);assert(released>0);assert(peak<600)
 assert.equal(live,uploads-released)
 durations.sort((a,b)=>a-b)
 console.log('20 simulated minutes · 4 Hz mock draw submission ·',seen.size,'stops reached')
 console.log({initial,peak,live,released,uploads,peakGeometryMiB:(peakBytes/1048576).toFixed(1),p95CPU:durations[4560].toFixed(2),slowestCPU:durations.at(-1).toFixed(2)})
 for(let hr of [8,14,22,9,18,6]){
   press('t');ids.picker.valueAsNumber=hr*3600000;ids.go.onclick();frame(t+=20)
   assert.equal(ids.journey.hidden,true)
   ids.journey.onclick();shuttleStop(3);ids.take1.onclick();frame(t+=15)
   assert.match(ids.where.textContent,/Seventh/)
 }
 console.log('Day, evening and reverse clock seeks passed.')
 process.exit(0)
}
assert.equal(ids.hud.hidden,false)
assert.match(ids.where.textContent,/Seventh/)
assert(calls>10)
function press(key){listeners.keydown({key,preventDefault:noop});listeners.keyup({key})}
assert.match(ids.cameraBtn['aria-label'],/third person/)
assert.equal(ids.hint.textContent,'Sit by the window')
assert.equal(ids.exit.hidden,false)
assert.equal(ids.lineNo.textContent,'16')
assert.equal(ids.hud['data-context'],'ride')
assert.equal(ids.sight.hidden,true)
assert.equal(state("hudArrival({wait:120,arrival:45000})"),'Due in 2m 00s')
assert.equal(state("hudArrival({wait:21600,arrival:23400})"),'Due 6:30 AM')
assert.equal(state("hudArrival({wait:21600,arrival:109800})"),'Tomorrow 6:30 AM')
assert.match(html,/id="exit" hidden aria-keyshortcuts="X".*Step off/)
assert.equal(ids.exit.textContent,undefined,'Profile switch preserves the static Step off label and keycap')
const hudTime=state('sec')
ids.when.onclick();assert.equal(state('panel'),'time')
ids.close.onclick();assert.equal(state('sec'),hudTime)
assert(state('aboard()'))
assert.equal(document.pointerLockElement,null)
assert(ids.lookBtn.hidden&&ids.lookBtn.disabled)
press('l');ids.lookBtn.onclick();assert.equal(document.pointerLockElement,null)
press('q')
assert.equal(document.pointerLockElement,null)
assert.equal(ids.lookBtn['aria-pressed'],'false')
assert(!state('wantsLook||fallbackLook||capturing'))
ids.lookBtn.onclick()
assert.equal(document.pointerLockElement,ids.view)
assert(tones>=10&&changes>10)
press('p');frame(t+=1030);assert.match(ids.stats.textContent,/fps/);press('p');assert(ids.stats.hidden)
press('v');assert(masterGain.value===0);press('v');assert(masterGain.value>0)
press('m');assert.equal(document.pointerLockElement,null);assert(masterGain.value>0)
state("timeCommand('pause')");assert.equal(masterGain.value,0)
state("timeCommand('pause')");assert(masterGain.value>0)
ids.mapDialog.oncancel({preventDefault:noop});assert.equal(document.pointerLockElement,null);assert(masterGain.value>0)
press('l');assert.equal(document.pointerLockElement,ids.view)
press('l');assert.equal(document.pointerLockElement,null)
const doubleLook=()=>ids.view.ondblclick({button:0,pointerType:'mouse'})
doubleLook();assert.equal(document.pointerLockElement,ids.view)
doubleLook();assert.equal(document.pointerLockElement,null)
assert.equal(state('playerDistance(2000)'),'1.24 mi')
assert.equal(state('playerDistance(150)'),'492 ft')
press('h');ids.close.onclick();assert.equal(document.pointerLockElement,null)
press('l');assert.equal(document.pointerLockElement,ids.view)
press('Escape');assert.equal(document.pointerLockElement,null)
press('l');assert.equal(document.pointerLockElement,ids.view)
docs.mousemove.forEach(f=>f({movementX:20,movementY:2}))
press('e');frame(t+=30)
assert.equal(ids.hint.textContent,'Stand up')
frame(t+=27200)
assert.match(ids.route.textContent,/Ervay/)
frame(t+=16100)
assert.match(ids.hint.textContent,/Step off/)
assert.equal(ids.exit.hidden,true,'First-person step off replaces the secondary button')
press('e')
frame(t+=1800)
assert.match(ids.where.textContent,/Main/)
ids.journey.onclick();shuttleStop(11);ids['take-1'].onclick();frame(t+=14)
assert.match(ids.where.textContent,/St. Paul/)
assert.match(ids.route.textContent,/Jackson/)
ids.journey.onclick();shuttleStop(13);ids.land.onclick();frame(t+=18)
assert.match(ids.where.textContent,/Young/)
assert.equal(ids.exit.hidden,true)
assert.equal(ids.journey.hidden,true)
assert.equal(ids.hud['data-context'],'walk')
press('b');visit(84);frame(t+=16)
assert.match(ids.where.textContent,/Commerce/)

// During play a walking shortcut now previews the place before leaving.
function visitCorner(id){
 const before=state('JSON.stringify([player,mode,sec])')
 ids.menuBtn.onclick();ids.menuPlaces.onclick();ids[id].onclick()
 assert.equal(state('panel'),'location')
 assert.equal(state('JSON.stringify([player,mode,sec])'),before)
 ids.placeVisit.onclick()
}
visitCorner('stpaul');frame(t+=15)
assert.match(ids.route.textContent,/Titche/)
press('b');assert.match(ids.placeResults.innerHTML,/Ferris Plaza/);assert.match(ids.placeResults.innerHTML,/Hotel Southland/)
assert.match(ids.placeResults.innerHTML,/First Presbyterian/);assert.match(ids.placeResults.innerHTML,/Interurban yard/);assert.match(ids.placeResults.innerHTML,/Cokesbury/)
assert.equal(state('guideDestinations().length'),193)
ids.findPlace.value='republic';ids.findPlace.oninput();assert.match(ids.placeResults.innerHTML,/Republic National/)
ids.result23.onclick();assert.match(ids.placeCard.innerHTML,/Field guide/);ids.visitPlace.onclick();frame(t+=25);assert.equal(ids.sheet.hidden,true)
press('b');visit(19);frame(t+=25)
press('b');visit(0);frame(t+=25);assert.match(ids.route.textContent,/Titche/)
visitCorner('ervay');frame(t+=15)
assert.match(ids.where.textContent,/Ervay/)
press('c');frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('e');frame(t+=25);assert.match(ids.where.textContent,/Ervay/)
press('b');visit(3,true);frame(t+=25);assert.match(ids.windowName.textContent,/Spring/)
press('ArrowRight');frame(t+=22);assert.match(ids.windowName.textContent,/Travel/)
ids.windowNext.onclick();frame(t+=25);assert.match(ids.windowName.textContent,/Millinery/)
press('e');frame(t+=25)
press('b');visit(2,true);frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('c');frame(t+=20);assert.match(ids.hint.textContent,/clock/)
// Verify the in-game draw path sends the current simulation time to all hands.
assert(dialUpload)
assert.deepEqual(Array.from(dialUpload),Array.from(state('(()=>{let m=mercMovement();m.seek(sec);return m.b.p})()')))
console.log('Mercantile close view matches live simulation seconds')
visitCorner('akard');frame(t+=20)
assert.equal(ids.sight.hidden,false)
assert.equal(ids.sightLabel.textContent,'View Pegasus')
ids.sight.onclick();frame(t+=16);assert.match(ids.where.textContent,/Flying/)
assert.equal(ids.sight.hidden,true)
assert.equal(ids.hint.textContent,'Return to the street')
assert.equal(ids.hud['data-context'],'view')
assert.equal(ids.lineNo.textContent,'')
assert.doesNotMatch(ids.route.textContent,/G to return/)
press('t');ids.picker.valueAsNumber=19*3600000;ids.go.onclick();frame(t+=24)
assert.match(ids.where.textContent,/Flying/)
press('e');frame(t+=20);assert.match(ids.where.textContent,/Akard/)
press('b');ids.marker85.onclick();assert.equal(state('panel'),'departures')
assert.match(ids.terminalInfo.innerHTML,/Houston Street/)
ids.unionFront.onclick();frame(t+=25)
assert(state("mode==='foot'&&openPoint(player)&&Math.abs(player.yaw+Math.PI/2)<.01&&Math.abs(player.x+72.4)<.01"))
press('b');ids.marker85.onclick()
assert.equal(ids.scheduleTitle.textContent,'Union Terminal');ids.terminalVisit.onclick();frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
ids.prompt.onclick();frame(t+=32000);assert.match(ids.where.textContent,/Coach/)
assert.equal(ids.exit.hidden,true)
ids.exit.onclick();assert.equal(state('mode'),'coach','No alighting between stops')
press('e');frame(t+=16);assert.match(ids.hint.textContent,/Stand up/)
frame(t+=88000);press('x');frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
const prior=tones
ids.chooseExperience.onclick();ids.suggestions.onclick();ids.visit.onclick();frame(t+=25)
listeners.keydown({key:'w',preventDefault:noop})
for(let j=0;j<40;j++)frame(t+=150)
listeners.keyup({key:'w'});frame(t+=22)
assert.equal(ids.hint.textContent,'Talk to Ruth')
assert.equal(ids.lineNo.textContent,'')
assert.equal(ids.route.textContent,'Soda fountain')
console.log('Player Experience 03: contextual stops, seat and exit, paused clock, Pegasus, store and platform actions passed')
for(const key of ['route','shop','town','soda'])ids['say-'+key]=el()
press('e');assert.equal(document.pointerLockElement,null)
assert(masterGain.value>0&&masterGain.value<.57)
ids['say-soda'].onclick();assert(tones>=prior+4);ids.done.onclick()
assert.equal(document.pointerLockElement,null)
press('l');assert.equal(document.pointerLockElement,ids.view)
changeLock(null);assert.match(ids.view['aria-label'],/Double-click the scene/)
ids.view.requestPointerLock=undefined;press('l');assert.match(ids.view['aria-label'],/Mouse look active/)
ids.view.onpointermove({pointerType:'mouse',movementX:16,movementY:0})
press('l');assert.match(ids.view['aria-label'],/Double-click the scene/)
ids.menuBtn.onclick();header('Game menu')
assert.doesNotMatch(ids.contents.innerHTML,/Atlas|menuGuide/)
const menuSecond=state('sec')
ids.menuTransit.onclick();header('Transit')
ids.serviceGroup.value='coaches';ids.serviceGroup.onchange()
ids['service'+state('coachRoutes[0].index')].onclick();header('Timetable')
ids.serviceMap.onclick();assert.equal(state('gamePage'),'game-map')
mapMessage('play:neighborhoods');header('Places')
ids.back.onclick();assert.equal(state('gamePage'),'game-map');assert(ids.mapDialog.open)
mapMessage('close-map');header('Timetable')
ids.back.onclick();header('Transit');ids.back.onclick();header('Game menu')
assert.equal(state('sec'),menuSecond);assert.equal(state('uiTrail.length'),0)
console.log('Verified launch choices, game-only map, nested timetable and Back paths, time preservation and Continue')
ids.menuMap.onclick();assert.equal(state('gamePage'),'game-map');assert.equal(state('panel'),'game-map')
ids.mapDialog.oncancel({preventDefault:noop})
assert.equal(state('panel'),'game-menu')
header('Game menu');assert.match(ids.contents.innerHTML,/class="navItem" id="menuHome"/)
ids.menuHome.onclick();ids.cancelHome.onclick();header('Game menu')
assert.doesNotMatch(ids.contents.innerHTML,/fullSwitch|openCamera/)
ids.menuSettings.onclick();assert.match(ids.contents.innerHTML,/openControls/);assert.match(ids.contents.innerHTML,/role="switch"/)
assert.match(ids.contents.innerHTML,/fullSwitch/)
assert.doesNotMatch(ids.contents.innerHTML,/landmarkLabel/)
ids.openControls.onclick();header('Controls')
assert.match(ids.contents.innerHTML,/Input method/)
assert.doesNotMatch(ids.contents.innerHTML,/move-left|motionSwitch|hudOpacity/)
ids.back.onclick();ids.openCamera.onclick();header('Camera')
assert.doesNotMatch(ids.contents.innerHTML,/Look sensitivity|cameraDone|resetPrefs/)
ids.back.onclick();header('Settings')
ids.openGraphics.onclick();header('Graphics')
assert.match(ids.contents.innerHTML,/Landmark detail/)
assert.doesNotMatch(ids.contents.innerHTML,/hudOpacity|Graphics 09/)
assert.match(ids.contents.innerHTML,/id="gfx-shadows" role="switch"/)
ids.landmark2.onclick();assert.equal(state("landmarkBudget()"),2);assert.equal(ids.landmark2['aria-pressed'],'true')
assert.equal(JSON.parse(storage.get(state('uiPrefsKey'))).landmark,'High')
ids.landmark1.onclick();assert.equal(state('landmarkBudget()'),1)
ids.back.onclick();header('Settings')
ids.speaker.onclick();assert.equal(ids.speaker['aria-checked'],'false');assert.equal(state('panel'),'settings')
assert(state('uiReadPrefs().muted'));ids.speaker.onclick();assert.equal(ids.speaker['aria-checked'],'true');assert(!state('uiReadPrefs().muted'))
ids.back.onclick();header('Game menu')
ids.menuMap.onclick();assert(ids.mapDialog.open);ids.mapDialog.oncancel({preventDefault:noop})
ids.menuMap.onclick();state('onGameAction')('play:places');assert.match(ids.contents.innerHTML,/Find a place/)
const original=ids.mapArt.viewBox
// Every visible destination is represented once, either by a pin or a group.
const coords=state('guideDestinations().map(mapPoint)')
const overview=state('placeGroups(placeTree(guideDestinations().map(mapPoint),guideDestinations()),.5)')
const terminalIds=state('guideDestinations().flatMap((p,i)=>p.terminal?[i]:[])')
assert.equal(terminalIds.length,3)
const counts=overview.flatMap(n=>n.indices).concat(terminalIds)
assert.equal(counts.length,193);assert.equal(new Set(counts).size,193)
const cluster=overview.find(g=>g.indices.length>3)
const button=ids['cluster'+cluster.indices[0]]
assert.equal(button.hidden,false);assert.equal(Number(button.textContent),cluster.indices.length)
const gameLoop=frame
button.onclick({detail:1})
assert.notEqual(gameLoop,frame)
frame(t+180);const halfway=ids.mapArt.viewBox
frame(t+360);const [left,top,spanX,spanY]=ids.mapArt.viewBox.split(' ').map(Number)
assert.notEqual(halfway,original);assert.notEqual(halfway,ids.mapArt.viewBox)
assert(spanX<Number(original.split(' ')[2]))
cluster.indices.forEach(i=>{
 const p=coords[i]
 assert(p.x>left&&p.x<left+spanX&&p.y>top&&p.y<top+spanY,'cluster should fit all members')
})
assert.equal(button.hidden,true)
frame=gameLoop
ids.zoomFit.onclick()
env.window.matchMedia=q=>({matches:q.includes('reduced-motion')})
button.onclick({detail:0});assert.equal(gameLoop,frame);assert.notEqual(ids.mapArt.viewBox,original)
delete env.window.matchMedia
ids.zoomFit.onclick()
ids.zoomMore.onclick();assert.notEqual(ids.mapArt.viewBox,original)
ids.cityMap.onkeydown({key:'ArrowRight',preventDefault:noop});const panned=ids.mapArt.viewBox
ids.zoomFit.onclick();assert.notEqual(ids.mapArt.viewBox,panned);assert.equal(ids.mapArt.viewBox,original)
ids.cityMap.getBoundingClientRect=()=>({left:0,top:0})
const pointer=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,target:ids.cityMap})
ids.cityMap.onpointerdown(pointer(1,100,100));ids.cityMap.onpointerdown(pointer(2,200,100));ids.cityMap.onpointermove(pointer(2,280,100))
assert.notEqual(ids.mapArt.viewBox,original)
ids.cityMap.onpointercancel(pointer(2,280,100));ids.cityMap.onpointerup(pointer(1,100,100))
ids.cityMap.onwheel({clientX:140,clientY:95,deltaY:-100,preventDefault:noop})
assert(ids.mapArt.viewBox.split(' ').map(Number).every(Number.isFinite))
ids.navTransit.onclick();assert.match(ids.contents.innerHTML,/Seventh/);assert.match(ids.contents.innerHTML,/Sunset/)
// Compare the hit regions, service membership and strokes at two sizes.
const routes=state('mapServices()'),corridors=state('transitCorridors(mapServices())')
assert.equal(corridors.length,19)
const layoutAt=(width,height)=>{
 const scale=Math.min(width/1770,height/760)
 return state('transitLayout(transitCorridors(mapServices()),q=>({x:(q.x-635)*'+scale+'+'+width/2+',y:(q.y-32)*'+scale+'+'+height/2+'}),'+scale+')')
}
function testMapTap(width,height){
 ids.cityMap.clientWidth=width;ids.cityMap.clientHeight=height;ids.cityMap.measure()
 ids.zoomFit.onclick()
 const map=layoutAt(width,height),box=ids.mapArt.viewBox
 const onStreet=map.map(l=>l.strokes.find(s=>s.ids.length===9&&s.h)).filter(Boolean)
 assert.equal(onStreet.length,9)
 assert.equal(new Set(onStreet.map(s=>s.a.y)).size,9)
 assert.equal(new Set(onStreet.map(s=>String(s.ids))).size,1)
 const tap=seg=>{
  const e=pointer(5,(seg.a.x+seg.b.x)/2,(seg.a.y+seg.b.y)/2)
  ids.cityMap.onpointerdown(e);ids.cityMap.onpointerup(e);ids.cityMap.onclick(e)
 }
 ids.mapChoices.offsetWidth=244;ids.mapChoices.offsetHeight=190
 ids.lineTip.offsetWidth=102;ids.lineTip.offsetHeight=26
 const hover=seg=>ids.cityMap.onpointermove({...pointer(3,(seg.a.x+seg.b.x)/2,(seg.a.y+seg.b.y)/2),pointerType:'mouse'})
 hover(onStreet[2]);assert.equal(ids.lineTip.hidden,false);assert.equal(ids.lineTip.textContent,'9 lines')
 assert(parseFloat(ids.lineTip.style.left)+ids.lineTip.offsetWidth<=width)
 tap(onStreet[2]);assert.equal(ids.lineTip.hidden,true)
 assert.equal(ids.mapChoices.hidden,false)
 assert.equal(ids.mapChoices.innerHTML.match(/id="mapChoice/g).length,9)
 assert.match(ids.mapChoices.innerHTML,/Sunset/)
 assert.doesNotMatch(ids.mapChoices.innerHTML,/Belmont/)
 const before=state('chosenLine')
 assert.match(ids.transitArt.innerHTML,/id="linePreview" stroke="var\(--stop-highlight\)"/)
 for(const [i,id] of onStreet[2].ids.entries()){
  const option=ids['mapChoice'+i]
  option.onpointerenter()
  assert.equal(ids.linePreview.points,map.find(l=>l.id===id).coords)
  assert.equal(ids.linePreview.style.display,'')
  option.onpointerleave();assert.equal(ids.linePreview.style.display,'none')
  assert.equal(state('chosenLine'),before)
 }
 ids.mapChoice0.onpointerenter()
 press('Escape');assert.equal(ids.linePreview.style.display,'none');assert.equal(ids.mapChoices.hidden,true);assert.equal(state('panel'),'lines')
 tap(onStreet[2]);ids.mapChoice0.onclick()
 assert.equal(state('chosenLine'),onStreet[2].ids[0])
 assert.equal(ids.mapArt.viewBox,box)
 const single=map.find(r=>r.id===6).strokes.find(s=>s.ids.length===2&&s.ids.includes(17)&&Math.abs(s.a.y-s.b.y)>50)
 hover(single);assert.equal(ids.lineTip.hidden,false);assert.match(ids.lineTip.textContent,/2 lines/)
 ids.cityMap.onpointerleave();assert.equal(ids.lineTip.hidden,true)
 tap(single)
 assert.match(ids.mapChoices.innerHTML,/Belmont/)
 assert.match(ids.mapChoices.innerHTML,/Myrtle/)
 ids['mapChoice'+single.ids.indexOf(6)].onclick()
 assert.equal(state('chosenLine'),6)
 assert.equal(ids.mapChoices.hidden,true)
 assert.equal(ids.mapArt.viewBox,box)
 for(const line of map){
  assert(!/NaN|Infinity/.test(line.coords))
  assert(line.strokes.every((s,i)=>!i||s.a===line.strokes[i-1].b))
 }
}
testMapTap(900,380);testMapTap(340,252)
let totalStops=0
for(let i=-1;i<18;i++){
 selectLine(i)
 const svg=ids.transitArt.innerHTML
 assert.equal(svg.match(/stroke="#245775"/g).length,18)
 assert.equal(svg.match(/opacity="0.75"/g).length,18)
 assert.equal(svg.match(/stroke="#c52c21"/g).length,1)
 assert(!/NaN|Infinity/.test(svg))
 const count=state(i<0?'stops.length':'localRoutes['+i+'].stops.length')
 assert.equal(ids.mapPins.innerHTML.match(/class="mapPin stopPin"/g).length,count)
 totalStops+=count
 for(let k=0;k<count;k++){
  ids.chooseStop.value=String(k);ids.chooseStop.onchange()
  assert.match(ids.tripCard.innerHTML,/Explore on foot|Visit stop|Beyond Dallas city limits/)
 }
}
assert.equal(totalStops,878)
console.log('Verified direct and shared line selection at desktop and phone map sizes, 878 stops and animated cluster bounds')
selectLine(2);ids.marker0.onclick();ids.goCar.onclick();frame(t+=12);assert.equal(ids.sheet.hidden,true)
press('n');header('Nearby departures')
{
 state("timeCommand('pause')")
 const beforeResize=state("JSON.stringify([sec,player,activeDay,panel])")
 listeners.resize({})
 assert(state('pausedRedraw'))
 frame(t+=16)
 assert(!state('pausedRedraw'))
 assert.equal(state("JSON.stringify([sec,player,activeDay,panel])"),beforeResize)
 state("timeCommand('pause')")
}
ids.nearMap.onclick();assert.equal(state('mapRequest.view'),'nearby');mapMessage('play:departures');header('Stations & terminals');assert.match(ids.contents.innerHTML,/Union Terminal/)
ids.navPlaces.onclick();assert.equal(state('panel'),'places')
const names=['Union Terminal','Greyhound','Interurban']
const days=state('WEEKEND.calls')
let dated=0
for(const key of names){
 const board=(sec,day)=>state('regionalBoard('+JSON.stringify(key)+','+sec+','+day+')')
 const rows=board(0,0).calls
 const expected=days.slice(0,3).flat().filter(c=>c.terminal===key&&!(key==='Interurban'&&['Denison','Waco'].includes(c.dest))).concat(key==='Interurban'?state('[0,1,2].flatMap(d=>denisonCalls(d,electricLines))'):[]).sort((a,b)=>(a.day-b.day)*86400+a.sec-b.sec)
 assert.deepEqual(Array.from(rows),Array.from(expected))
 assert(rows.every((c,i)=>!i||c.day*86400+c.sec>=rows[i-1].day*86400+rows[i-1].sec))
 dated+=rows.length
 for(let day=0;day<3;day++)for(let hour=0;hour<24;hour++){
  const idx=expected.findIndex(c=>c.day*86400+c.sec>=day*86400+hour*3600)
  assert.equal(board(hour*3600,day).next,idx)
 }
 const afterFriday=board(86399,0)
 assert.equal(afterFriday.calls[afterFriday.next].day,1)
 assert.equal(board(86399,2).next,-1)
 const typical=board(86399,3)
 assert(typical.wraps);assert.equal(typical.next,0);assert.equal(typical.calls[0].day,3)
 assert.equal(typical.calls.filter(c=>c.day!==3).length,rows.length)
}
assert.equal(dated,381)
for(let i=0;i<193;i++){
 const marker=ids['marker'+i]
 if(terminalIds.includes(i)){
  assert.equal(marker.hidden,false)
  assert.match(marker.className,/terminalPin/)
  const key=state('guideDestinations()['+i+'].terminal')
  marker.onclick();assert.equal(state('panel'),'departures')
  assert.equal(ids.scheduleTitle.textContent,key)
  assert.equal(ids.navTerminals['aria-pressed'],'true')
  assert.equal(ids['dep'+names.indexOf(key)]['aria-pressed'],'true')
  ids.navPlaces.onclick()
 }else{marker.onclick();assert.match(ids.placeCard.innerHTML,/id="visitPlace"/)}
}
ids.findPlace.value='terminal';ids.findPlace.oninput()
for(const id of terminalIds)assert(ids.placeResults.innerHTML.includes('id="result'+id+'"'))
ids.result85.onclick()
assert.equal(state('panel'),'departures')
assert.doesNotMatch(ids.contents.innerHTML,/id="cal"|id="later"|Day &amp; time/)
assert.doesNotMatch(ids.connectionList.innerHTML,/Typical Dallas/)
assert.match(ids.connectionList.innerHTML,/Typical day/)
assert.equal(ids.mapPins.innerHTML.match(/id="marker/g).length,3)
assert.equal(ids.youAreHere.hidden,true)
for(const [width,height] of [[300,172],[450,245],[670,230]]){
 ids.cityMap.clientWidth=width;ids.cityMap.clientHeight=height;ids.cityMap.measure()
 ids.zoomFit.onclick()
 const fitted=ids.mapArt.viewBox
 assert(Number(fitted.split(' ')[2])<1770)
 for(const n of [0,1,2]){
  const m=ids['marker'+n]
  assert(!m.hidden)
  assert(parseFloat(m.style.left)>=22&&parseFloat(m.style.left)<=width-72)
  assert(parseFloat(m.style.top)>=22&&parseFloat(m.style.top)<=height-22)
  m.onclick();assert.equal(ids.scheduleTitle.textContent,names[n])
  assert.equal(ids['dep'+n]['aria-pressed'],'true')
  const fromMap=ids.connectionList.innerHTML
  ids['dep'+n].onclick();assert.equal(ids.connectionList.innerHTML,fromMap)
  assert.equal(ids.mapArt.viewBox,fitted)
 }
 ids.zoomMore.onclick();assert.notEqual(ids.mapArt.viewBox,fitted)
 ids.zoomFit.onclick();assert.equal(ids.mapArt.viewBox,fitted)
}
// Mock row offsets to verify scrolling affects only the timetable.
state('activeDay=0;sec=86399')
const weekend=state("regionalBoard('Greyhound',sec,activeDay)")
ids['call'+weekend.next].offsetTop=975;ids.date1.offsetHeight=32
ids.dep1.onclick();assert.equal(ids.connectionList.scrollTop,943)
assert.equal(ids.connectionList.innerHTML.match(/class="connection"/g).length,69)
assert.doesNotMatch(ids.connectionList.innerHTML,/Typical day/)
ids.connectionList.scrollTop=0;ids.nextConnection.onclick();assert.equal(ids.connectionList.scrollTop,943)
assert.equal(state('sec'),86399);assert.equal(state('activeDay'),0)
const sunday=weekend.calls.findIndex(c=>c.day===2&&c.action==='Depart')
ids['see'+sunday].onclick();assert.equal(state('activeDay'),2)
assert.equal(state('sec'),weekend.calls[sunday].sec-24)
state('sec=86399');press('n');ids.nearMap.onclick();mapMessage('play:departures')
assert(ids.nextConnection.disabled);assert.match(ids.connectionList.innerHTML,/No later connections/)
ids.see0.onclick();assert.equal(state('activeDay'),0)
assert.equal(state('sec'),weekend.calls[0].sec+4)
assert.equal(ids.sheet.hidden,true)
console.log('Verified terminal pins and map fitting, 381 dated calls, repeating-day isolation, midnight, date seeking, scroll and route previews')
for(const [i,seconds] of [13*3600+43*60,28800,43200,61200,68400].entries()){
 press('t');assert.match(ids.contents.innerHTML,/Typical day/);assert.doesNotMatch(ids.contents.innerHTML,/Meet the|boarding window|Typical Dallas/);ids.day1.onclick()
 ids['preset'+i].onclick();assert.equal(ids.sheet.hidden,false);assert.equal(ids.picker.valueAsNumber,seconds*1000);ids.go.onclick();assert.equal(state('sec'),seconds);assert.equal(state('activeDay'),1);assert.equal(ids.sheet.hidden,true)
}
assert.equal(state("dallasTime(new Date('2026-07-05T05:15:00Z'))"),900)
press('t');ids.picker.valueAsNumber=61320000;ids.go.onclick();assert.equal(state('sec'),61320)
// Model the natural panel height and an interrupted in-flight animation separately.
let measuredHeight=460,visibleHeight=null,reduced=false
const transitions=[]
env.window.matchMedia=q=>({matches:reduced&&q.includes('reduced-motion')})
ids.dialog.getBoundingClientRect=()=>({height:visibleHeight??measuredHeight,width:404,top:12,left:12,right:416})
ids.dialog.animate=(frames,options)=>{
 const motion={frames,options,cancel(){this.cancelled=true;visibleHeight=null}}
 transitions.push(motion)
 return motion
}
ids.menuBtn.onclick();assert.equal(transitions.length,0)
measuredHeight=360;ids.menuTime.onclick()
assert.deepEqual(Array.from(transitions[0].frames,f=>f.height),['460px','360px'])
assert(transitions[0].options.duration>0)
visibleHeight=412;measuredHeight=460;ids.back.onclick()
assert(transitions[0].cancelled)
assert.deepEqual(Array.from(transitions[1].frames,f=>f.height),['412px','460px'])
transitions[1].onfinish()
measuredHeight=515;ids.dialogBody.measure()
assert.deepEqual(Array.from(transitions[2].frames,f=>f.height),['460px','515px'])
transitions[2].onfinish()
reduced=true;measuredHeight=340;ids.menuHome.onclick()
assert.equal(transitions.length,3);ids.close.onclick()
assert.equal(state('dialogHeight'),0)
console.log('Verified menu height changes, interruption, inline resize and reduced motion with simulated measurements')
console.log('Verified the searchable map, all 193 destinations, pan/zoom/pinch, 18 lines, day/time presets, switch and direct project notes')
console.log('Verified look toggle, release, menus, fallback, fountain visit and audio event wiring')
console.log('Packaged offline module: launched, drew scene, boarded, seated and exited via controls.',calls,'draw calls across test frames.')
const menuMedia=env.window.matchMedia
// Exercise the complete 3P camera before the destructive WebGL-loss test.
ids.view.requestPointerLock=()=>changeLock(ids.view)
state("uiSetProfile('desktop');setCameraMode('third');releaseLook(true);wantsLook=true")
{

// Exercise the same launch path as a new tab with only storage retained.
for(const [setup,expected] of [
 ['start(38280);player={x:18.4,z:14,yaw:.62,pitch:0};resetCameraRig()', 'foot'],
 ['rideSeventh();interact()', 'seat'],
 ['start(38280);meetTrain();rideTrain();rideTrain()', 'coach'],
 ['start(38280);joinCar(services.find(v=>v.stop>=0&&!v.final));interact()', 'local']
]){
 state(setup)
 assert.equal(state('mode'),expected)
 const checkpoint=()=>state('JSON.stringify([sec,activeDay,mode,player,riding?.key,satDown,seatZ,coachSeat,cameraSettings.mode])')
 const beforeAtlas=checkpoint()
 let message
 state('view=>gameMap=view')({focus:noop,update:m=>{if(m.type==='clock')message=m}})
 press('m')
 assert(ids.mapDialog.open)
 const {scene}=message
 assert.equal(scene.vehicles.filter(v=>v.current).length,Number(expected!=='foot'))
 assert(scene.center.every(Number.isFinite)&&scene.vehicles.every(v=>Number.isFinite(v.angle)&&v.center.every(Number.isFinite)))
 assert.equal(message.seconds,state('sec'))
 const dest=point=>state('onGameAction')({type:'destination',point})
 dest({name:'Test',center:[NaN,0]})
 assert.equal(state('mapDestination'),null)
 dest({name:'Main',center:scene.center})
 assert.match(ids.waypoint.textContent,/Main · 0 ft/)
 ids.mapDialog.oncancel({preventDefault:noop})
 ids.waypoint.onclick()
 assert(ids.mapDialog.open)
 assert.equal(state('gamePage'),'game-map')
 assert.equal(checkpoint(),beforeAtlas)
 dest(null)
 assert(ids.waypoint.hidden)
 ids.mapDialog.oncancel({preventDefault:noop})
 assert.equal(checkpoint(),beforeAtlas)
 listeners.pagehide({})
 const saved=storage.get(state('positionKey'))
 state("mode='intro';riding=null;coachSeat=0;satDown=false;player.x=0;sec=0;activeDay=0")
 state('exploreDallas()')
 assert.equal(state('mode'),expected)
 listeners.pagehide({})
 assert.deepEqual(JSON.parse(storage.get(state('positionKey'))),JSON.parse(saved))
}
state("start()")
storage.delete(state('positionKey'))
console.log('Verified indoor, Line 16, passenger coach and city service resume')
// Camera prototype: settings, lens mapping, collision sweep, movement, draw and persistence.
const run=s=>vm.runInContext("'use strict';\n"+s,env)
ids.enter.onclick();frame(t+=25)
press('k');assert.equal(run('panel'),'camera')
ids.cameraThird.onclick();assert.equal(run('cameraSettings.mode'),'third')
ids.cameraDistance.value='6';ids.cameraDistance.oninput()
assert.equal(run('cameraSettings.distance'),6)
assert.equal(JSON.parse(storage.get('dallas1947.playerCamera.v1')).distance,6)
ids.close.onclick();assert.equal(run('panel'),'')
// Returning focus to a toolbar button must leave the arrow controls usable.
document.activeElement=ids.cameraBtn
ids.cameraBtn.matches=selector=>selector.includes('button')
listeners.keydown({key:'ArrowRight',preventDefault:noop})
assert(run("keys.has('arrowright')"))
listeners.keyup({key:'ArrowRight'})
document.activeElement=null
for(let i=0;i<8;i++)frame(t+=100)
assert(run('cameraBlend')>.98)
assert(run('avatarVisible'))
const old=run('camera().x');ids.view.onwheel({deltaY:100,deltaMode:0,preventDefault:noop})
assert(run('cameraSettings.distance')>6)
ids.view.setPointerCapture=noop
run('touchPoints.clear();pinchGap=0')
run('cameraTouchDown({pointerType:"touch",pointerId:1,clientX:100,clientY:100})')
run('cameraTouchDown({pointerType:"touch",pointerId:2,clientX:200,clientY:100})')
const beforePinch=run('cameraSettings.distance')
run('cameraTouchMove({pointerId:2,clientX:260,clientY:100})')
assert(run('cameraSettings.distance')<beforePinch)
run('cameraTouchEnd({pointerId:1});cameraTouchEnd({pointerId:2})')
assert.equal(run('touchPoints.size'),0)
assert.equal(run('drag'),null)

assert.equal(run('thirdAvailable()'),true)
run('player.yaw=PI/2; keys.add("w"); move(.1); keys.clear()')
assert(Number.isFinite(run('avatarYaw')))
assert(run('boomLimit({...metres(player),y:2},{x:0,y:0,z:3},()=>true)')>.99)
assert.equal(run('boomLimit({...metres(player),y:2},{x:0,y:0,z:3},()=>false)'),0)
assert(run('boomLimit({...metres(player),y:1},{x:0,y:-3,z:0},()=>true)')<.25)
press('q');for(let i=0;i<6;i++)frame(t+=100)
assert.equal(run('cameraSettings.mode'),'first')
{
 const scroll=(deltaY,deltaMode=0)=>ids.view.onwheel({deltaY,deltaMode,preventDefault:noop})
 const original=run('cameraSettings.fov'),distance=run('currentDistance()')
 scroll(-100);assert.equal(run('readCameraSettings().fov'),original-4)
 scroll(100);assert.equal(run('cameraSettings.fov'),original)
 scroll(-10,2);assert.equal(run('cameraSettings.fov'),45)
 scroll(150,1);assert.equal(run('cameraSettings.fov'),110)
 assert.equal(run('currentDistance()'),distance)
 reduced=false
 run('sceneCamera=camera(1)')
 scroll(100);assert(run("cameraSettings.mode==='third'&&currentDistance()===1.5"))
 assert(run('zoomView!==null'))
 assert(run('(()=>{const end=camera(.05),mid=blendZoomView(end,.18);return mid.zoom>sceneCamera.zoom&&mid.zoom<end.zoom})()'))
 run('sceneCamera=blendZoomView(camera(.05),.2)')
 assert(run('zoomView===null'))
 scroll(100);assert(run('currentDistance()>1.5'))
 scroll(-200);assert(run("cameraSettings.mode==='third'&&currentDistance()===1.5"))
 scroll(-100);assert(run("cameraSettings.mode==='first'&&cameraSettings.fov===110"))
 assert(run('zoomView!==null'))
 reduced=true
 run('changeCameraDistance('+distance+')')
 // Scene wheel input now works beside Camera, but stays blocked behind Help.
 press('h');scroll(-100);assert.equal(run('cameraSettings.fov'),110)
 ids.close.onclick();press('k');scroll(-100);assert.equal(run('cameraSettings.fov'),106)
 assert.equal(ids.cameraFov.value,'106')
}
ids.cameraFov.value='100';ids.cameraFov.oninput();ids.close.onclick()
for(let i=0;i<6;i++)frame(t+=100)
assert(Math.abs(run('camera().zoom-lensForFov(100)'))<.002)
assert.equal(run('readCameraSettings().fov'),100)
assert.equal(run('readCameraSettings().mode'),'third')
assert.equal(run(`(()=>{const old=localStorage.getItem(CAMERA_KEY);localStorage.setItem(CAMERA_KEY,JSON.stringify({mode:'first'}));const pref=readCameraSettings();localStorage.setItem(CAMERA_KEY,old);return pref.mode})()`),'third')
press('q');ids.chooseExperience.onclick();ids.suggestions.onclick();ids.quick.onclick();frame(t+=25)
assert.equal(run('thirdAvailable()'),true);assert.equal(run('activeCameraRig'),'vehicle interior');assert(run('avatarVisible'));assert.equal(run('cameraSettings.mode'),'third')
press('k');ids.cameraReset.onclick();assert.equal(run('cameraSettings.fov'),64);assert.equal(run('cameraSettings.distance'),6.9);assert.equal(run('cameraSettings.mode'),'third')
ids.close.onclick()
console.log('Camera mode, FOV, boom zoom, avatar draw, camera collision, transport third-person and persistence passed.')

// Regression: find an actual modeled street lamp that used to stop the third-person boom.
// Use the same physical-metres projection as player movement and camera placement.
ids.enter.onclick();frame(t+=25)
run(`cameraSettings.mode='third';cameraSettings.distance=3.5;
 const occlusionCase=lampSites.map(l=>{const m=metres(l),a={x:m.x-.34,z:m.z+1.75,y:1.8},offset={x:.68,z:-3.5,y:.33};return {l,m,a,offset}}).find(c=>!openPoint(c.l)&&cameraSolidPoint(c.l)&&openPoint(fromMetres(c.a))&&boomLimit(c.a,c.offset,openPoint)<.8&&boomLimit(c.a,c.offset)>.99)
`)
assert(run('!!occlusionCase'),'Expected a real lamp whose pedestrian collision used to retract the boom')
assert.equal(run('openPoint(occlusionCase.l)'),false,'Pedestrian collision is retained')
assert.equal(run('cameraSolidPoint(occlusionCase.l)'),true,'Camera ignores the soft lamp collider')
assert.equal(run('cameraSolidPoint({x:18,z:18})'),false,'Store building remains an architectural barrier')
assert.equal(run('cameraSolidPoint({x:extent.east+1,z:0})'),true,'Camera follows the streetcar corridor beyond Downtown')
assert.equal(run('cameraSolidPoint({x:extent.east+1,z:38})'),true,'Open land beyond the former Downtown edge admits the camera')
assert.equal(run('cameraSolidPoint(fromMetres(environment.blocks.find(q=>q.shell===4)))'),false,'The new hangar remains an architectural barrier')
run('player={...fromMetres(occlusionCase.a),yaw:0,pitch:.13};mode="foot";viewing=false;crossing=null;resetCameraRig()')
for(let i=0;i<12;i++)run('camera(.16)')
assert(run('avatarVisible'),'Third-person avatar stays visible through the post')
assert(run('boomFraction')>.99,'Configured camera distance survives real post obstruction')
assert.equal(run('cameraReveal()[3]'),1)
assert(run('cameraReveal()[2]')>.99)
const revealBefore=revealDraws,opaqueBefore=opaqueDraws
frame(t+=100)
assert(revealDraws>revealBefore,'Foreground-capable draw batches received the reveal')
assert(opaqueDraws>opaqueBefore,'Opaque buildings, ground, and player still drawn')
const frag=shaderSources.find(s=>s.includes('coverageThreshold'))
// F012. A constant tag can drift on a receding wall. Keep the two
// reflective finishes out of the lamp calculation after interpolation.
for(const tag of [5,6])assert(frag.includes('abs(letter.x+'+tag+'.)<.01'),'Non-luminous material tolerance')
assert(frag.startsWith('#extension GL_EXT_frag_depth : enable')&&frag.includes('#define CITY_DEPTH gl_FragDepthEXT'))
assert(frag.includes('CITY_DEPTH=paint.r>2. ? .999999 : (4.25-log2(gl_FragCoord.w))*.0625'))
assert.equal(state('cityDepth(true,false)').trim(),'#define CITY_DEPTH gl_FragDepth')
assert.equal(state('cityDepth(false,false)'),'','Legacy WebGL still uses clip depth')
// Exercise the effective label gap after survey projection and a finer
// facade layer. Depth must resolve both independently of slider position.
{
 const depth=m=>Math.round(Math.fround((4.25-Math.log2(Math.fround(1/m)))/16)*0xffffff)
 assert(depth(.058)>0&&depth(2220)<depth(3000)&&depth(3000)<0xffffff)
 for(const [metres,gap] of [[119.2,.0017],[130,.001],[500,.002],[2000,.01]]){
   for(let step=0;step<100;step++){
     const eye=metres-step*.05
     assert(depth(eye)<depth(eye+gap),'Resolve layers at '+eye+' m')
   }
 }
}
assert(frag&&frag.includes('u<1.')&&frag.includes('location.y>.17')&&frag.includes('discard'),'Reveal shader preserves depth and does not expose geometry behind the player')
run('cameraSettings.mode="first";resetCameraRig();camera(.2)')
assert.equal(run('cameraReveal()[3]'),0,'Reveal is disabled in first person')
const noRevealBefore=revealDraws
frame(t+=100)
assert.equal(revealDraws,noRevealBefore,'No translucent foreground draws in first person')
console.log('Real street-lamp regression: camera retains boom and avatar; pedestrian remains blocked, architecture remains opaque; foreground reveal uniform wired.')

// Hybrid camera checks: synthetic wall, actual surveyed street corner, indoors and every ride.
const advance=()=>{for(let i=0;i<8;i++)run('camera(.125)')}
const checkThird=(name,expected,visible=true)=>{
 advance()
 const result=run('({rig:activeCameraRig,visible:avatarVisible,blend:cameraBlend,mode:cameraSettings.mode,reach:boomFraction,angle:orbitAngle,cam:camera()})')
 console.log(name,JSON.stringify({rig:result.rig,visible:result.visible,reach:result.reach,angle:result.angle,cam:result.cam}))
 assert.equal(result.mode,'third',name+' preference preserved')
 assert.equal(result.blend,1,name+' external viewpoint preserved')
 assert.equal(result.rig,expected)
 if(visible)assert(result.visible,name+' avatar visible')
 assert(Number.isFinite(result.cam.x+result.cam.y+result.cam.z+result.cam.yaw+result.cam.pitch))
 frame(t+=25)
}
run(`cameraSettings={...CAMERA_DEFAULT,mode:'third',distance:3.5};mode='foot';viewing=false;crossing=null;
 const synthetic={x:0,y:1.8,z:0};const wall=(p,y)=>!(p.x>-.95&&p.x<1.2&&p.z<-.9)
 const avoided=chooseOrbit(synthetic,0,0,3.5,wall,p=>p,'street',null,'balanced')
`)
assert(run('avoided.fraction')>.99)
assert(Math.abs(run('avoided.a'))>.2)
assert(run('sweepOrbit(synthetic,orbitOffset(0,0,3.5,1,0),wall,.18,p=>p)')<.5)
run(`const realCorner=(()=>{for(let x of [8.5,9.2,10,11,11.2,76.5,77.5,78,79])for(let z of [8.5,9.2,10,11,11.2,13.2,14,15,17])for(let yaw of [0,PI/4,PI/2,PI,PI*1.5,PI*1.75]){
 const p={x,z,yaw,pitch:.13};if(!openPoint(p)||inStore(p))continue
 const a={...metres(p),y:1.8},raw=boomLimit(a,orbitOffset(yaw,0,3.5,1,0))
 if(raw>.70)continue
 const c=chooseOrbit(a,yaw,0,3.5,cameraSolidPoint,fromMetres,'street',null,'balanced')
 if(c.fraction>.99&&Math.abs(c.a)>.20)return {p,raw,c}
 }return null})()`)
assert(run('!!realCorner'),'actual corner has a clear orbit at preferred length')
run('player=realCorner.p;resetCameraRig()')
checkThird('Surveyed corner','street')
assert(run('boomFraction')>.9)
assert.equal(run('cameraSettings.distance'),3.5)
// Test the AVATAR sightline against opaque fixed triangles actually submitted
// by the standalone renderer. Ray and vertices are in projected metres.
function checkSightline(label){
 t+=400
 submitted=[]
 const [x,y,z,ax,ay,az]=run(`(()=>{
  const c=camera(),e=projectedCamera(c,train),a=cameraAvatar
  draw(sec,c,train,travelers,traffic)
  return [e.x,c.y,e.z,a.x,a.y+torsoHeight,a.z]
 })()`)
 assert(submitted.length>5)
 const dx=ax-x,dy=ay-y,dz=az-z
 for(const p of submitted)for(let i=0;i<p.length;i+=9){
  const a=p[i],b=p[i+1],c=p[i+2]
  if(Math.min(a,p[i+3],p[i+6])>Math.max(x,ax)||Math.max(a,p[i+3],p[i+6])<Math.min(x,ax)||
     Math.min(c,p[i+5],p[i+8])>Math.max(z,az)||Math.max(c,p[i+5],p[i+8])<Math.min(z,az))continue
  // Möller–Trumbore intersection, limited to the eye-to-torso segment.
  const u=p[i+3]-a,v=p[i+4]-b,w=p[i+5]-c,l=p[i+6]-a,m=p[i+7]-b,n=p[i+8]-c
  const h=dy*n-dz*m,j=dz*l-dx*n,k=dx*m-dy*l,det=u*h+v*j+w*k
  if(Math.abs(det)<1e-8)continue
  const s=x-a,t=y-b,r=z-c,alpha=(s*h+t*j+r*k)/det
  if(alpha<0||alpha>1)continue
  const q=t*w-r*v,o=r*u-s*w,f=s*v-t*u,beta=(dx*q+dy*o+dz*f)/det
  if(beta<0||alpha+beta>1)continue
  const hit=(l*q+m*o+n*f)/det
  assert(hit<=.001||hit>=.999,label+' obstructed at '+[x+hit*dx,y+hit*dy,z+hit*dz])
 }
 submitted=null
}
// Check both sides of the doorway, including the camera position relative to the
// moving avatar. Preserving just yaw, pitch and radius missed the Camera 04 jump.
const fade=run('storeWallFades()')
assert.equal(fade({front:true},t).front,1)
assert(Math.abs(fade({front:true},t+180).front-.5)<1e-6)
assert.equal(fade({front:true},t+360).front,0)
assert.equal(fade(null,t+540).front,.5)
assert(fade({front:true},t+630).front<.5)
assert.equal(fade(null,t+1030).front,1)
assert.equal(fade({front:true},t+1210).west,1)

ids.view.requestPointerLock=()=>changeLock(ids.view)
run("shopStart();player.z=11.99;player.pitch=-.33;resetCameraRig()")
press('l');assert.equal(document.pointerLockElement,null)
assert(ids.lookBtn.hidden&&/Drag/.test(ids.view['aria-label']))
const freeYaw=run('player.yaw')
ids.view.onpointermove({pointerType:'mouse',movementX:100,movementY:0})
ids.view.onpointerdown({pointerType:'mouse',pointerId:7,clientX:100,clientY:250})
ids.view.onpointerup({pointerType:'mouse',pointerId:7})
assert.equal(run('player.yaw'),freeYaw)
assert(!run('fallbackLook||capturing'))
// A coarse pointer even on desktop should require explicit L.
press('q');assert.equal(document.pointerLockElement,null);press('l')
assert.equal(document.pointerLockElement,ids.view)
press('q')
assert.equal(document.pointerLockElement,null)
assert(ids.lookBtn.hidden)
run('resetCameraRig()')
advance()
const pose=()=>run(`(()=>{
 const cam=camera(.12),eye=projectedCamera(cam,train),a=cameraAvatar
 const dx=a.x-eye.x,dz=a.z-eye.z,dy=a.y+torsoHeight-cam.y
 return {dx,dy,dz,yaw:cam.yaw,pitch:cam.pitch,radius:Math.hypot(dx,dz,dy),zoom:cam.zoom,
  lateral:dx*cos(cam.yaw)-dz*sin(cam.yaw),vertical:dy*cos(cam.pitch)-Math.hypot(dx,dz)*sin(cam.pitch)}
})()`)
const sameView=(a,b)=>{
 for(const k of ['yaw','pitch','radius','zoom','dx','dy','dz'])assert(Math.abs(a[k]-b[k])<.00005,k+': '+a[k]+' vs '+b[k])
 assert(Math.abs(b.lateral)+Math.abs(b.vertical)<.00001,'avatar centred')
}
// Compare a fixed sidewalk point at the same player position under each rig.
for(const distance of [1.5,3.5,8])for(const pitch of [-.62,0,.36]){
 run(`player.pitch=${pitch};cameraSettings.distance=${distance};resetCameraRig();walking=true;walkCycle=.88`)
 const before=pose()
 run('player.z=12.001;syncIndoorCamera()')
 sameView(before,pose())
 run('player.z=11.99;syncIndoorCamera()')
}
run('cameraSettings.distance=3.5;player.pitch=-.33;resetCameraRig()')
const entry=pose()
run('draw(sec,camera(),train,travelers,traffic)')
const partialBefore=partialDraws
run('keys.add("w");move(.025);keys.clear()')
assert(run('inStore(player)'))
sameView(entry,pose())
assert(run('storeCutaway(camera()).front && storeCutaway(camera()).upper'))
assert.equal(document.pointerLockElement,null)
assert.equal(ids.lookBtn.disabled,true)
press('l');ids.lookBtn.onclick();press('escape');assert.equal(run('panel'),'game-menu');ids.close.onclick()
changeLock(ids.view);docs.pointerlockerror.forEach(f=>f())
assert.equal(document.pointerLockElement,null)
assert(!run('fallbackLook||capturing'))
checkThird('Skillern doorway','building interior')
assert(partialDraws>partialBefore&&!blending&&alpha===1)
checkSightline('entrance')
run('player.x=18.4;player.z=16.8')
checkThird('Skillern counter','building interior')
sameView(entry,pose())
ids.view.onpointerdown({pointerType:'mouse',pointerId:8,clientX:500,clientY:300})
ids.view.onpointermove({pointerType:'mouse',pointerId:8,clientX:130,clientY:390})
ids.view.onpointerup({pointerType:'mouse',pointerId:8})
const rotated=pose()
assert(Math.abs(rotated.yaw-entry.yaw)>1.4 && rotated.pitch<entry.pitch)
ids.view.onwheel({deltaY:130,preventDefault:noop})
const adjusted=pose()
assert(adjusted.radius>rotated.radius)
run('player.z=18.4;handleStore("Talk to Ruth");resume();player.z=16.8')
assert.equal(document.pointerLockElement,null)
for(const [key,right,forward] of [['w',0,1],['s',0,-1],['d',1,0],['a',-1,0]]){
 const d=run(`(()=>{
  const before={...metres(player),yaw:camera().yaw}
  keys.add("${key}");move(.1);keys.clear()
  return local(before,metres(player))
 })()`)
 assert(Math.abs(d.x-right*.188)+Math.abs(d.z-forward*.188)<.00001,key+' follows screen axes')
 sameView(adjusted,pose())
}
assert(run('storeCutaway({x:11,z:11}).front&&storeCutaway({x:11,z:11}).west'))
assert(run('storeCutaway({x:26,z:26}).east&&storeCutaway({x:26,z:26}).back&&storeCutaway({x:26,z:26}).adjoining'))
assert(run('Object.values(storeCutaway({x:18,z:16,y:2})).every(v=>!v)'))
run('Object.assign(player,{x:13.4,z:13.4});Object.assign(indoorRig,{yaw:PI/4,pitch:-.65,radius:7})')
checkSightline('front and west')
run('Object.assign(player,{x:23,z:18});Object.assign(indoorRig,{yaw:-PI*.75,pitch:-.45,radius:8})')
checkSightline('adjoining building')
run('Object.assign(player,{x:18.4,z:18});Object.assign(indoorRig,{yaw:PI,pitch:-.55,radius:8})')
checkSightline('prescription wall')
run('player.x=18.4;player.z=12.3;handleStore("Step outside");for(let i=0;i<100;i++)move(.02)')
assert.equal(document.pointerLockElement,null)
assert.equal(ids.lookBtn.disabled,true)
assert.equal(run('storeCutaway(camera())'),null)
checkThird('Skillern exit','street')
press('l')
run("shopStart();player.z=10.69;player.yaw=.36;camera(.2)")
const actionEntry=pose()
const startZ=run('player.z')
run('handleStore(storeAction())')
assert.equal(run('player.z'),startZ,'E does not teleport')
let steps=0
while(run('storeRoute!==null')&&steps++<130){
 const step=run('(()=>{const p=metres(player);move(.02);return dist(p,metres(player))})()')
 assert(step<=.054)
 sameView(actionEntry,pose())
}
assert(steps>10&&steps<130&&run('inStore(player)'))
sameView(actionEntry,pose())
env.window.matchMedia=q=>({matches:q.includes('pointer:fine')})
press('q');assert.equal(ids.lookBtn.disabled,false);assert.equal(document.pointerLockElement,ids.view)
press('q');assert.equal(ids.lookBtn.disabled,true)
run('player.z=12.01;keys.add("s");move(.025);keys.clear()')
assert(!run('indoorRig||inStore(player)||capturing||fallbackLook'))
assert.equal(document.pointerLockElement,null)
console.log('Skillern walk and action entry, centred view, drag, zoom, WASD, smooth wall fades, dialogue, 3P drag-only controls and camera continuity passed.')
// Reproduce the Camera 05 failure with the Enter prompt still on screen.
// Exercise both sides of the opening, including the previous zero-boom strip.
const doorwayFrames=run(`(()=>{
 let frames=0
 function sample(){
  const c=camera(.025),a=cameraAvatar,e=projectedCamera(c,train)
  if(!avatarVisible||!a||!Number.isFinite(c.pitch+c.yaw)||Math.hypot(e.x-a.x,e.z-a.z)<1.05)
   throw Error('Lost 3P avatar at '+JSON.stringify({player,c,boomFraction}))
  if(!inStore(player)&&(boomFraction<.999||c.z>=12))
   throw Error('Storefront compressed boom '+JSON.stringify({player,c,boomFraction}))
  frames++
 }
 function completeDoorWalk(){
  interact()
  if(!storeRoute)throw Error('No door action at '+JSON.stringify(player))
  for(let i=0;storeRoute&&i<150;i++){move(.025);sample()}
  if(storeRoute)throw Error('Doorway route stalled')
 }
 shopStart();player.z=10.69;resetCameraRig();sample()
 completeDoorWalk()
 if(!indoorRig)throw Error('Failed to enter')
 keys.add('s')
 for(let i=0;i<11;i++){move(.025);sample()}
 keys.clear()
 completeDoorWalk()
 if(indoorRig||!storeAction().startsWith('Enter'))throw Error('Failed to step outside')
 for(const key of ['d','a','a','d']){
  keys.add(key)
  for(let i=0;i<42;i++){move(.025);sample()}
  keys.clear()
 }
 for(const side of [-1,1]){
  player.x=18.4+side*2.1;player.z=11.86;player.yaw=0
  sample()
  if(!openPoint(player)||!storeAction().startsWith('Enter'))throw Error('Unreachable window')
  completeDoorWalk()
  if(!indoorRig)throw Error('Side approach hit a post')
  player.z=12.35;completeDoorWalk()
 }
 for(const side of [-1,1]){
  const post={x:18.4+side*1.14,z:11.76}
  if(openPoint(post))throw Error('Player entered the doorpost buffer')
  for(const x of [post.x,18.4+side*.77,18.4+side*1.85]){
   Object.assign(player,{x,z:11.98,yaw:0})
   for(let i=0;i<=48;i++){
    player.yaw=side*i*PI/24
    manualLookAt=performance.now()
    sample()
   }
  }
 }
 return frames
})()`)
assert(doorwayFrames>500)
console.log('Doorway movement, window approaches, E round trips and full rotations passed:',doorwayFrames,'frames')
run('player={x:18.4,z:11.93,yaw:PI,pitch:-.6};resetCameraRig();camera(.1)')
assert(run('storeAction().startsWith("Enter")&&storeCutaway(camera())?.awning'))
checkSightline('outside under awning, looking away')
run('player.pitch=0;player.yaw=0;resetCameraRig();camera(.1)')
assert.equal(run('storeCutaway(camera())'),null)
checkSightline('outside under awning, looking in')
// Camera 06 dropped its storefront correction at x=12 in one frame.
// Sample the real corner in both directions, including the yaw wrap and
// a tight pass on each face. Measure the eye as well as its look direction.
const cornerReport=run(`(()=>{
 let frames=0,largest=0,checks=0,slides=0
 if(openPoint({x:12.1,z:11.95})||openPoint({x:11.92,z:12.1})||openPoint({x:11.8,z:11.8}))
  throw Error('Corner column is walkable')
 const savedDistance=cameraSettings.distance
 cameraSettings.distance=3.5
 const dt=1/60
 for(const reverse of [false,true])for(const gap of [.58,1.25]){
  player={x:0,z:0,yaw:reverse?-PI/2:PI,pitch:.049}
  let prev=null,turned=0
  for(let i=0;i<=180;i++){
   const n=reverse?180-i:i
   player.x=12-gap+Math.max(0,90-n)*.04
   player.z=12-gap+Math.max(0,n-90)*.04
   if(i===0)resetCameraRig()
   const c=camera(dt),eye=metres(c),a=metres(player)
   const bearing=Math.atan2(a.x-eye.x,a.z-eye.z)
   if(!avatarVisible||boomFraction<.999)throw Error('Corner lost full third-person view')
   if(prev){
    const step=Math.abs(angleToward(prev.yaw,c.yaw,1)-prev.yaw)
    largest=Math.max(largest,step,Math.abs(angleToward(prev.bearing,bearing,1)-prev.bearing))
    turned+=step
   }
   prev={yaw:c.yaw,bearing}
   frames++
   if(i%15===0)for(const [input,offset] of [['w',0],['s',PI],['a',-PI/2],['d',PI/2],['wd',PI/4]]){
    const before={...player}
    if(!openPoint(before))continue
    for(const key of input)keys.add(key)
    move(dt);keys.clear()
    const b=metres(player),target=world({...a,yaw:c.yaw+offset},0,1.88*dt)
    if(dist(b,target)>.0001)throw Error('Screen direction mismatch '+JSON.stringify({input,c,b,target,before}))
    Object.assign(player,before)
    checks++
   }
  }
  if(turned<.8)throw Error('Expected a substantial turn around the building')
 }
 // Continuous input, with no scripted repositioning between frames.
 for(const [distance,z] of [[3.5,10.8],[4.28,10.8],[3.5,11.5]]){
  cameraSettings.distance=distance
  player={x:16,z,yaw:-PI/2,pitch:.05}
  resetCameraRig();let c=camera(.025)
  keys.add('w')
  for(let i=0;i<200;i++){
   const a=metres(player),target=world({...a,yaw:c.yaw},0,1.88*.025)
   const next=fromMetres(target)
   // At a solid wall the blocked component stops, while the other still slides.
   if(!openPoint({x:next.x,z:player.z})){next.x=player.x;slides++}
   if(!openPoint(next)){next.z=player.z;slides++}
   move(.025)
   if(dist(metres(player),metres(next))>.0001)throw Error('Held W left the displayed heading at '+i)
   c=camera(.025)
   if(!avatarVisible||boomFraction<.999)throw Error('Held W lost camera')
   frames++
  }
  keys.clear()
  if(player.x>=12||player.z<=12)throw Error('W did not round the corner')
 }
 cameraSettings.distance=savedDistance
 return {frames,checks,slides,maxDegrees:largest*180/PI}
})()`)
assert(cornerReport.checks>=200)
assert(cornerReport.maxDegrees<3,JSON.stringify(cornerReport))
console.log('Commerce and Record continuous orbit and camera-relative WASD passed',cornerReport)

// Use the same player controls for all three passenger systems. Compare poses
// in the car frame so a turn or a moving timetable can't masquerade as a pan.
const carPose=()=>run(`(()=>{
 const c=camera(),v=vehicleCameraInfo(),car=ridePose(v),eye=projectedCamera(c,train)
 const q=local(car,eye)
 return [q.x,c.y,q.z,eye.yaw-car.yaw,c.pitch,c.zoom]
})()`)
function sameRide(a,b){
 for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<.00001,'Ride changed '+JSON.stringify({a,b}))
}
function rideChecks(label){
 checkThird(label+' aisle','vehicle interior')
 const before=carPose(),streetDistance=run('cameraSettings.distance')
 assert(run('Object.values(rideFrame.cut).some(x=>x===1)'),label+' opening')
 press('q');frame(t+=25)
 assert(run('!rideFrame&&!avatarVisible&&!!rideView'))
 run('turnPlayer(.93,.18)')
 press('q');frame(t+=25)
 sameRide(before,carPose())
 run('turnPlayer(.28,-.31);changeCameraDistance(6)')
 advance()
 const locked=carPose()
 run('keys.add("s");for(let j=0;j<12;j++)move(.025);keys.clear();camera(.05)')
 const moved=carPose()
 assert(Math.abs(moved[2]-locked[2])>.05,label+' walks')
 sameRide(locked.slice(3),moved.slice(3))
 const pose=run('({...rideView.aisleView})')
 assert(run('rideFrame.cut.roof===1||rideFrame.cut.left===1||rideFrame.cut.right===1'))
 const prior=vehicleFades
 press('e')
 frame(t+=110)
 assert(run('vehicleCameraInfo().seated&&rideFrame.t>0&&rideFrame.t<1'))
 assert(vehicleFades>prior,label+' shell blends back in')
 checkThird(label+' seated','vehicle exterior')
 assert(run('Object.values(rideFrame.cut).every(x=>x===0)&&rideFrame.t===1'))
 assert(run('cameraAvatar.clip==="sit"'))
 press('k')
 assert.equal(ids.cameraDistance.max,label==='Union Terminal'?'70':'40')
 assert(run('seatedView()&&rideFrame.axis.every(Number.isFinite)'))
 if(label==='Union Terminal'){
  assert(run(`(()=>{
   const parts=partitionCabin(railcar(false),vehicleCameraInfo())
   const hasRack=b=>b.p.some((y,i)=>i%3===1&&Math.abs(y-3.5885)<.001)
   return hasRack(parts.roof)&&!hasRack(parts.base)
  })()`))
  assert(run('currentDistance()===56&&Math.hypot(...rideFrame.axis.slice(0,3))>30'))
 }else if(label!=='PCC'){
  assert.equal(ids.journey.title,'Current journey')
  assert.equal(ids.routeDots.innerHTML.split('<i ').length-1,run('localRoutes[riding.route].stops.length'))
 }
 ids.cameraDistance.value='38';ids.cameraDistance.oninput()
 ids.close.onclick()
 const followYaw=run('rideView.follow.yaw')
 ids.view.onpointerdown({pointerType:'mouse',pointerId:31,button:0,clientX:500,clientY:300})
 ids.view.onpointermove({pointerType:'mouse',pointerId:31,clientX:340,clientY:347})
 ids.view.onpointerup({pointerType:'mouse',pointerId:31})
 assert(Math.abs(run('rideView.follow.yaw')-followYaw-.64)<1e-6)
 ids.view.onwheel({deltaY:100,deltaMode:0,preventDefault:noop})
 assert.equal(run('currentDistance()'),38.6)
 ids.view.onwheel({deltaY:-100,deltaMode:0,preventDefault:noop})
 advance()
 const exterior=carPose()
 assert(Math.abs(Math.hypot(exterior[0],exterior[2])-38*Math.cos(exterior[4]))<.00001)
 assert(Math.abs(exterior[0]*Math.cos(exterior[3])-exterior[2]*Math.sin(exterior[3]))<.00001,label+' aims at center')
 press('q');frame(t+=25);run('turnPlayer(-.91,.23)');press('q');frame(t+=25)
 sameRide(exterior,carPose())
 press('e');advance()
 assert(run('!vehicleCameraInfo().seated&&rideFrame.t===0'))
 assert.deepEqual(run('({...rideView.aisleView})'),pose)
 assert.equal(run('cameraSettings.distance'),streetDistance)
 assert(run('Object.values(rideFrame.cut).some(x=>x===1)'))
 press('e');advance()
}
const restoredDistance=run('cameraSettings.distance')
function exited(label){
 press('x');frame(t+=25)
 assert(run('mode==="foot"&&!rideView&&!rideFrame&&cameraSettings.mode==="third"&&avatarVisible'),label+' street')
 assert.equal(run('currentDistance()'),restoredDistance)
}
run('meetTrain();resetCameraRig()')
checkThird('Union Terminal platform','terminal')
press('e')
rideChecks('Union Terminal')
exited('Union Terminal')
ids.chooseExperience.onclick();ids.suggestions.onclick();ids.quick.onclick()
rideChecks('PCC')
press('j');checkThird('PCC cutaway override','vehicle interior')
press('j');checkThird('PCC exterior override','vehicle exterior')
press('j');checkThird('PCC cinematic','cinematic')
press('j')
exited('PCC')
for(const kind of ['tram','trolley','bus']){
 const entryPose=run(`(()=>{
  sec=originTime+1;refresh()
  const car=services.filter(v=>v.kind==='${kind}'&&!v.electricRail&&v.open&&!v.final).sort((a,b)=>b.left-a.left)[0]
  placePassenger(localRoutes[car.route].stops[car.stop])
  resetCameraRig();camera(.1)
  const pose={...entryView}
  joinCar(car);camera(.1)
  return pose
 })()`)
 assert(Math.abs(run('camera().cameraMetric.yaw')-entryPose.yaw)<1e-5)
 assert.equal(run('rideView.aisleView.radius'),entryPose.radius)
 assert.equal(run('rideView.aisleView.pitch'),entryPose.pitch)
 rideChecks(kind)
 const fix=run('atlasScene()')
 assert.equal(fix.vehicles.find(v=>v.current).line,run('riding.line'))
 assert.deepEqual(fix.vehicles.find(v=>v.current).center,run('atlasFeet(poseM(riding))'))
 const stopped=carPose()
 run('sec+=riding.left+5;refresh();camera(.05)')
 assert(run('!riding.open&&satDown&&rideFrame.t===1'))
 sameRide(stopped,carPose())
 press('x');assert(run('mode==="local"'))
 run('sec+=riding.left+1;refresh();camera(.05)')
 assert(run('riding.open'))
 exited(kind)
}
console.log('Vehicle entry, aisle walk, cutaways, seat fades, zoom, 1P restoration, exit and overrides passed')
run('bench=benches[0];player={...bench,pitch:0};mode="bench";resetCameraRig()')
checkThird('Bench seat','seated')
console.log('Hybrid camera: corner orbit, indoor, terminal, passenger and exterior modes passed.')

// Replay broadside requests in the actual downtown blocks and at the concourse.
const routes=run(`(()=>{
 const saved={mode,sec,train,riding,satDown,coachSeat,rideRoof}
 const results=[]
 try{
  for(const line of ['31','24','3','16','coach']){
   const r=localRoutes.find(a=>a.line==line),rail=line==='coach',pcc=line==='16'
   const time=rail?43200:pcc?originTime+service[CORNER-1].at:r.stops.find(q=>q.name===({'3':'Lamar & Main','31':'Main & Lamar','24':'Elm & Field'})[line]).arrival
   mode=rail?'coach':pcc?'seat':'local'
   coachSeat=1;satDown=true
   const angle=PI/2,radius=rail?56:23,dt=.05
   let prior=null,peak=0,blocked=0,faded=0,avoided=0
   for(let i=0;i<(rail?2300:pcc?2500:1500);i++){
    const at=time+i*dt
    if(rail)sec=at
    else if(pcc)train=transit(at)
    else riding={...localPose(r,at),key:line,kind:r.kind,route:r.index,half:r.half,width:r.width,floor:r.floor}
    const v=vehicleCameraInfo(),pose=ridePose(v)
    if(!i){
     beginRideCamera(v,null)
     Object.assign(rideView.follow,{yaw:angle,radius,pitch:-.42})
     rideView.blend=1
    }
    const cam=camera(dt),eye=cam.cameraMetric
    const distance=Math.hypot(eye.x-pose.x,eye.z-pose.z,cam.y-(v.floor+v.ceiling)/2)
    if(Math.abs(distance-radius)>1e-5||Math.abs(cam.pitch+.42)>1e-5||rideView.follow.yaw!==angle)
     throw Error('Orbit changed the selected view on '+line)
    if(prior!==null)peak=Math.max(peak,Math.abs(angleToward(prior,eye.yaw,1)-prior))
    prior=eye.yaw
    const reveal=cameraReveal()[3]>0
    if(reveal)faded++
    if(!rideSightline(pose,v,rideView.follow,pose.yaw+angle)){
     blocked++
     if(!reveal&&!rideFrame.obscured)avoided++
    }
   }
   results.push({line,peak,blocked,avoided,faded})
  }
  // Enclose the entire camera, then remove every wall. An impossible shot
  // must fade and recover without changing the user's requested orbit.
  rideRoof=()=>100
  for(let i=0;i<8;i++)camera(.05)
  if(!rideView.steering.blocked||rideFrame.fade!==1||!cameraReveal()[3])throw Error('Missing fallback')
  rideView.follow.yaw+=.8
  rideRoof=()=>0
  camera(.05)
  if(!(rideFrame.fade>0&&rideFrame.fade<1))throw Error('Instant fade recovery')
  for(let i=0;i<60;i++)camera(.05)
  const goal=ridePose(vehicleCameraInfo()).yaw+rideView.follow.yaw
  if(cameraReveal()[3]||Math.abs(angleToward(goal,rideView.steering.yaw,1)-goal)>.001)
   throw Error('Failed to restore requested orbit')
 }finally{
  ;({mode,sec,train,riding,satDown,coachSeat,rideRoof}=saved)
  resetCameraRig()
 }
 return results
})()`)
for(const r of routes){
 assert(r.peak<.12&&r.blocked>300,JSON.stringify(r))
 assert(r.avoided>r.blocked*(r.line==='coach' ? .4 : .95),JSON.stringify(r))
 if(r.line==='coach')assert(r.faded>0)
 console.log('Seated orbit',r.line,r.avoided+'/'+r.blocked,'blocked requests cleared without fade, peak rad/50ms',r.peak.toFixed(3))
}


}
env.window.matchMedia=menuMedia
state("setCameraMode('first');releaseLook()")

// Two independent thumb contacts and a controlled clock for sensor tests.
async function testTouchControls(){
 const pad=ids.walkPad,gyro=ids.gyroBtn
 const point=(pointerId,x,y)=>({pointerId,clientX:x,clientY:y,button:0,preventDefault:noop})
 for(const el of [pad]){
  el.setPointerCapture=id=>el.captured=id
  el.hasPointerCapture=id=>el.captured===id
  el.releasePointerCapture=()=>el.captured=null
  el.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100})
 }
 env.navigator.maxTouchPoints=5
 assert.equal(state("uiDetect()"),"touch")
 const media=env.window.matchMedia
 env.window.matchMedia=()=>({matches:true})
 assert.equal(state("uiDetect()"),"uncertain")
 env.window.matchMedia=media
 ids.menuBtn.onclick();ids.menuSettings.onclick();ids.openControls.onclick();ids['profile-touch'].onclick();ids.back.onclick()
 assert(html.includes('id="fullBtn" aria-label="Fullscreen"')&&!html.includes('id="aimPad"'))
 assert(ids.contents.innerHTML.includes('Heads-up display'))
 ids.openHud.onclick();header('Heads-up display')
 assert(ids.contents.innerHTML.includes('HUD opacity'))
 ids.labels.onclick();ids.infoBox.onclick()
 assert.equal(ids.hud['data-labels'],'false');assert.equal(ids.hud['data-info'],'false')
 ids.hudOpacity.value='1';ids.hudOpacity.oninput()
 assert.equal(ids.hudPercent.textContent,'10%')
 ids.idleHide.onclick()
 assert.equal(JSON.parse(storage.get(state('uiPrefsKey'))).idleHide,true)
 ids.close.onclick()
 state('wakeHud()');t+=1999;state('updateHudIdle()');assert(!state('hudIdle'))
 t++;state('updateHudIdle()');assert(state('hudIdle'))
 docs.pointermove.forEach(fn=>fn({}));assert(!state('hudIdle'))
 state("keys.add('w')");t+=2100;state('updateHudIdle()');assert(!state('hudIdle'))
 state("keys.delete('w')")
 ids.menuBtn.onclick();ids.menuSettings.onclick()
 assert(ids.contents.innerHTML.includes('Heads-up display'))
 ids.openHud.onclick();header('Heads-up display')
 assert(ids.contents.innerHTML.includes('HUD opacity'))
 ids.labels.onclick();ids.infoBox.onclick();ids.idleHide.onclick()
 ids.hudOpacity.value='100';ids.hudOpacity.oninput();ids.back.onclick();ids.openControls.onclick()
 ids.controlsHelp.onclick();assert.match(ids.contents.innerHTML,/Pinch/);assert.doesNotMatch(ids.contents.innerHTML,/W A S D/);ids.back.onclick()
 assert.equal(ids.motionSwitch['aria-checked'],'false')
 assert.equal(state('uiProfile'),'touch')
 function checkSides(side){
  const other=side==='left'?'right':'left'
  assert.equal(pad['data-side'],side);assert.equal(gyro['data-side'],other)
  assert.equal(ids['move-'+side]['aria-pressed'],'true')
  assert.equal(ids['move-'+other]['aria-pressed'],'false')
  assert(ids.view['aria-label'].includes(side+' stick to move'))
 }
 checkSides('right')
 ids['move-left'].onclick();checkSides('left')
 state("uiPrefs=uiReadPrefs();uiSetProfile(uiPrefs.profile)");checkSides('left')
 ids['profile-desktop'].onclick();assert.doesNotMatch(ids.contents.innerHTML,/id="move-left"/)
 ids['profile-touch'].onclick();checkSides('left')
 ids['move-right'].onclick();checkSides('right')
 assert.equal(state('uiReadPrefs().moveSide'),'right')
 ids.close.onclick()
 state("start(36000);player.yaw=0;player.pitch=0")
 assert.equal(document.pointerLockElement,null)
 // Switch perspective with a touch profile and preserve pad independence while pinching.
 press('q')
 assert(state("cameraSettings.mode==='third'&&!mouseLookAllowed()"))
 pad.onpointerdown(point(77,50,10))
 const finger=(id,x)=>({...point(id,x,110),pointerType:'touch'})
 const priorZoom=state('currentDistance()')
 ids.view.onpointerdown(finger(11,100));ids.view.onpointerdown(finger(12,200))
 ids.view.onpointermove(finger(12,260))
 assert(state('currentDistance()')<priorZoom)
 assert.equal(state('walkPad.pointer'),77)
 ids.view.onlostpointercapture(finger(11,100));ids.view.onpointerup(finger(12,260))
 assert(state('touchPoints.size===0&&!drag&&walkPad.y<0'))
 ids.cameraBtn.onclick()
 assert(state("panel==='camera'&&walkPad.pointer===null"))
 listeners.keydown({key:'k',repeat:true,preventDefault:noop})
 assert.equal(state('panel'),'camera')
 press('k');press('q')
 assert(state("cameraSettings.mode==='first'&&!mouseLookAllowed()"))
 pad.onpointerdown(point(1,52,50));assert.equal(state('walkPad.x'),0)
 pad.onpointermove(point(1,50,29))
 // A first-person pinch changes only the lens, even with the movement pad held.
 const oldLens=state('cameraSettings.fov'),oldDistance=state('currentDistance()')
 const pinchPose=state('JSON.stringify(player)')
 state('changeCameraFov(64)')
 ids.view.onpointerdown(finger(21,100));ids.view.onpointerdown(finger(22,200))
 ids.view.onpointermove(finger(22,225))
 assert(state('Math.abs(lensForFov(readCameraSettings().fov)/lensForFov(64)-1.25)<1e-8'))
 ids.view.onpointermove(finger(22,200))
 assert(Math.abs(state('cameraSettings.fov')-64)<1e-8)
 ids.view.onpointermove(finger(22,500))
 assert.equal(state('readCameraSettings().fov'),45)
 ids.view.onpointermove(finger(22,110))
 assert.equal(state('readCameraSettings().fov'),110)
 ids.view.onpointercancel(finger(21,100));ids.view.onpointermove(finger(22,250))
 ids.view.onpointerup(finger(22,250))
 assert(state('touchPoints.size===0&&!drag&&walkPad.pointer===1&&cameraSettings.fov===110'))
 assert.equal(state('currentDistance()'),oldDistance)
 assert.equal(state('JSON.stringify(player)'),pinchPose)
 ids.view.onpointerdown(finger(41,100));ids.view.onpointerdown(finger(42,300))
 const spread=x=>ids.view.onpointermove(finger(42,x))
 reduced=false
 state('sceneCamera=camera(1)')
 spread(280);assert(state("cameraSettings.mode==='third'&&currentDistance()===1.5"))
 assert(state('zoomView!==null'))
 spread(220);assert(state('currentDistance()>1.5&&touchPoints.size===2'))
 spread(310);spread(340);assert(state("cameraSettings.mode==='first'&&cameraSettings.fov===110"))
 reduced=true
 spread(380);assert(state('cameraSettings.fov<110&&walkPad.pointer===1'))
 ids.view.onpointerup(finger(41,100));ids.view.onpointerup(finger(42,380))
 state('changeCameraDistance('+oldDistance+');changeCameraFov('+oldLens+')')
 console.log('First-person touch FOV, persistence, limits, cancellation and independent movement passed')
 const walk=state('-walkPad.y')
 assert(walk>.45&&walk<.75)
 pad.onpointerdown(point(3,0,50));pad.onpointerup(point(3,0,50))
 assert.equal(state('walkPad.pointer'),1)
 assert.equal(state('touchRunSpeed()'),1.88)
 ids.view.onpointerdown(finger(2,200))
 const before=state('[player.x,player.z,player.yaw,player.pitch]')
 ids.view.onpointermove({...finger(2,170),clientY:90})
 state('move(.02)')
 assert(state('player.yaw')>before[2]&&state('player.pitch')>before[3])
 assert(state('player.z')>before[1])
 ids.view.onpointercancel(finger(2,170))
 assert(state('touchPoints.size===0&&walkPad.y<0'))
 pad.onpointermove(point(1,100,0))
 assert(Math.abs(state('Math.hypot(walkPad.x,walkPad.y)')-1)<1e-6)
 assert(Math.abs(state('touchRunSpeed()')-4.9)<1e-5)
 pad.onlostpointercapture(point(1,100,0))
 assert(state('walkPad.x===0&&walkPad.y===0'))
 for(const event of ['blur','resize','orientationchange']){
  pad.onpointerdown(point(1,50,0));ids.view.onpointerdown(finger(2,122))
  listeners[event]({})
  assert(state('walkPad.pointer===null&&touchPoints.size===0'))
 }
 pad.onpointerdown(point(1,50,0));ids.view.onpointerdown(finger(2,122))
 ids.menuBtn.onclick()
 assert(state('!walkPad.y&&!touchPoints.size'))
 ids.menuSettings.onclick();ids.openControls.onclick()
 const win=env.window
 let timer=0,readPose=null,sensor,permission=0,stopped=0
 const timers=new Map()
 win.setTimeout=fn=>{timers.set(++timer,fn);return timer}
 win.clearTimeout=id=>timers.delete(id)
 win.addEventListener=(type,fn)=>{assert.equal(type,'deviceorientation');readPose=fn}
 win.removeEventListener=(type,fn)=>{if(readPose===fn)readPose=null}
 win.screen={orientation:{angle:0}}
 const toggle=()=>gyro.onclick()
 const off=()=>{assert.equal(state('motionState'),'off');assert.equal(gyro['aria-pressed'],String(state("motionState!=='off'")));assert.equal(ids.motionSwitch['aria-checked'],'false')}
 win.isSecureContext=false;await toggle();off()
 win.isSecureContext=true;await toggle();off()
 win.DeviceOrientationEvent={requestPermission:async()=>{permission++;return 'denied'}}
 assert.equal(permission,0);await toggle();assert.equal(permission,1);off()
 assert.match(ids.motionStatus.textContent,/denied/)
 win.DeviceOrientationEvent.requestPermission=async()=>'granted'
 await toggle();assert.equal(gyro['aria-pressed'],String(state("motionState!=='off'")))
 readPose({alpha:null,beta:0,gamma:0})
 timers.get(timer)();off();assert.equal(readPose,null)
 await toggle()
 const pose=(a,b,g)=>{t+=16;readPose({alpha:a,beta:b,gamma:g})}
 pose(359,0,0);assert.equal(gyro['aria-pressed'],'true')
 ids['move-left'].onclick();checkSides('left')
 assert.equal(gyro['aria-pressed'],'true');assert.equal(state('motionState'),'active')
 const frozen=state('player.yaw')
 pose(1,0,-10);state('applyMotion(.04)');assert.equal(state('player.yaw'),frozen)
 ids.close.onclick()
 state('uiPrefs.idleHide=true;lastHudInput=performance.now()-2000')
 pose(359,0,0);pose(1,6,-7);state('applyMotion(.05);updateHudIdle()')
 assert(state('hudIdle'),'gyro motion must not keep the HUD awake')
 state('uiPrefs.idleHide=false;wakeHud()')
 assert(state('player.yaw')>frozen&&state('player.yaw')<frozen+.2)
 assert(state('player.pitch')>before[3])
 ids.menuBtn.onclick();ids.menuSettings.onclick();ids.openControls.onclick();await toggle();off()
 checkSides('left');assert.equal(gyro['aria-pressed'],String(state("motionState!=='off'")))
 ids['move-right'].onclick();checkSides('right')
 assert.equal(readPose,null)
 // Late permission results cannot reactivate motion after cancellation.
 let grant
 win.DeviceOrientationEvent.requestPermission=()=>new Promise(resolve=>grant=resolve)
 const pending=toggle();await toggle();grant('granted');await pending;off()
 delete win.DeviceOrientationEvent
 win.Gyroscope=class{constructor(){sensor=this}start(){}stop(){stopped++}}
 await toggle()
 sensor.x=0;sensor.y=0;sensor.onreading()
 assert.equal(gyro['aria-pressed'],'true');ids.close.onclick()
 for(const [angle,x,y] of [[0,1,-1],[90,-1,-1],[180,-1,1],[270,1,1]]){
  win.screen.orientation.angle=angle;listeners.orientationchange({})
  const yaw=state('player.yaw'),pitch=state('player.pitch')
  sensor.x=x;sensor.y=y;sensor.onreading();t+=16;sensor.onreading()
  state('applyMotion(.04)')
  assert(state('player.yaw')>yaw&&state('player.pitch')>pitch,'screen rotation '+angle)
 }
 t+=2100;timers.get(timer)();off();assert.equal(stopped,1)
 assert(!ids.aimPad)
 ids.menuBtn.onclick();ids.menuSettings.onclick();ids.openControls.onclick();await toggle()
 sensor.onerror({error:{name:'NotAllowedError'}});off()
 await toggle();ids['profile-desktop'].onclick();off()
 assert.equal(state('uiProfile'),'desktop');assert.equal(timers.size,0)
 pad.onpointerdown(point(1,0,0));assert.equal(state('walkPad.pointer'),null)
 // Touch startup requests no gated permission without an explicit gesture.
 state('delete uiPrefs.motion;uiSave()')
 win.DeviceOrientationEvent={requestPermission:async()=>{permission++;return 'denied'}}
 const count=permission
 ids['profile-touch'].onclick()
 assert.equal(permission,count);assert.equal(gyro['aria-description'],'Requires motion permission.')
 assert.equal(gyro['aria-pressed'],'false')
 assert(!ids.allowMotion)
 await gyro.onclick();off()
 assert.equal(permission,count+1)
 assert.equal(state('uiReadPrefs().motion'),false)
 delete win.DeviceOrientationEvent
 ids['profile-desktop'].onclick();ids['profile-touch'].onclick();off()
 ids.resetPrefs.onclick();ids.back.onclick()
 assert.equal(state('motionState'),'waiting')
 assert.equal(gyro['aria-pressed'],String(state("motionState!=='off'")))
 sensor.x=.05;sensor.y=0;sensor.onreading()
 assert.equal(gyro['aria-pressed'],'true')
 await toggle();off()
 ids.close.onclick()
 state("start(36000)");off()
 assert.equal(state("uiReadPrefs().motion"),false)
 ids.menuBtn.onclick();ids.menuSettings.onclick()
 assert.doesNotMatch(ids.contents.innerHTML,/Game controls|Look sensitivity|id="comfort"/)
 ids.openControls.onclick()
 assert.match(ids.contents.innerHTML,/Look sensitivity/)
 assert.doesNotMatch(ids.contents.innerHTML,/<details/)
 ids.gain.value='50';ids.gain.onchange();ids.invert.onclick()
 assert.equal(state('reduced()'),true) // system setting from the menu tests
 ids.back.onclick();ids.reduced.onclick();assert.equal(state('reduced()'),false)
 reduced=false
 ids.reduced.onclick();ids.openHud.onclick();ids.reticle.onclick();ids.back.onclick();ids.openControls.onclick()
 ids.size.value='large';ids.size.onchange()
 ids.dead.value='30';ids.dead.onchange()
 ids.run.onclick();ids.buttons.onclick();assert(ids.stickZone.hidden);ids.buttons.onclick();assert(!ids.stickZone.hidden);ids.buttons.onclick()
 assert(state('reduced()&&uiReadPrefs().size==="large"&&uiReadPrefs().dead===30&&touchRunSpeed()===4.9'))
 assert.equal(ids.hud['data-reticle'],'false')
 ids.close.onclick()
 state("player.yaw=0;player.pitch=0;look(10,10)")
 assert.equal(state('player.yaw'),.02);assert.equal(state('player.pitch'),.015)
 ids.walkPadup.onclick({detail:0});assert(!ids.aimPadleft)
 assert(state('walkPad.y===-1'))
 state('for(let n=0;n<10;n++)move(.02)')
 assert(state('!walkPad.y&&!touchPoints.size'))
 ids.walkPadup.setPointerCapture=noop
 ids.walkPadup.onpointerdown({button:0,pointerId:25,stopPropagation:noop})
 state('move(.02)');assert.equal(state('walkPad.y'),-1)
 listeners.blur({});assert.equal(state('walkPad.y'),0)
 state('crossDoor(camera(),camera(),1)');assert.equal(state('crossing'),null)
 ids.menuBtn.onclick()
 ids.menuSettings.onclick()
 assert.equal(ids.fullSwitch.disabled,true)
 document.documentElement.requestFullscreen=async()=>{document.fullscreenElement=document.documentElement}
 document.exitFullscreen=async()=>{document.fullscreenElement=null}
 state('syncFullscreen()')
 assert.equal(ids.fullSwitch.disabled,false)
 assert(!ids.training&&!ids.tutorialAgain)
 await ids.fullBtn.onclick();assert.equal(ids.fullSwitch['aria-checked'],'true')
 assert.equal(ids.fullBtn['aria-pressed'],'true')
 await ids.fullSwitch.onclick();assert.equal(ids.fullSwitch['aria-checked'],'false')
 await ids.fullSwitch.onclick();await document.exitFullscreen()
 docs.fullscreenchange.forEach(fn=>fn())
 assert.equal(ids.fullSwitch['aria-checked'],'false')
 document.documentElement.requestFullscreen=async()=>{throw Error('blocked')}
 await ids.fullSwitch.onclick();assert.match(ids.fullStatus.textContent,/blocked/)
 assert.equal(state('panel'),'settings')
 ids.openControls.onclick();ids.resetPrefs.onclick();ids.back.onclick()
 assert(state('sensitivity()===1&&!uiPrefs.buttons&&reduced()&&uiPrefs.reticle===false'))
 ids.openHud.onclick();ids.resetHud.onclick();assert.equal(ids.hud['data-reticle'],'true')
 assert(state('reduced()&&uiReadPrefs().reticle===undefined'))
 ids.back.onclick();ids.reduced.onclick();assert(!state('reduced()'))
 console.log('Player Experience 02: live profiles, HUD, scoped resets, sound, reduced motion and input-specific help passed')
 sensor.onerror({error:{name:'NotAllowedError'}})
 // Graphics 01–09 exercise the shipped controls, paused camera and renderer.
 {
 const kept=()=>state('JSON.stringify([sec,activeDay,mode,player,train,cameraSettings,rideFrame])')
 const before=kept()
 ids.openGraphics.onclick()
 ids.landmarkAuto.onclick()
 assert.equal(state('panel'),'graphics')
 ids['gfx-low'].onclick();ids.resetGraphics.onclick()
 assert(state('uiPrefs.quality===undefined&&uiReadPrefs().reduced===false'))
 assert.doesNotMatch(ids.contents.innerHTML,/Adolphus benchmark|Four fixed hotel views/)
 assert.match(ids.contents.innerHTML,/Draw distance/)
 ids.drawDistance.value='2000';ids.drawDistance.oninput()
 assert.equal(state('uiReadPrefs().drawDistance'),2000)
 assert.equal(state('districtView()'),2000)
 assert(state('Math.hypot(station(0,14)+204,station(1,4)-station(1,-4))+70<districtView()'))
 assert.deepEqual(Array.from(state('[5,160,320,1550,2001].map(d=>adolphusDetail(2,d,2))')),[2,1,0,0,-1])
 assert(state('adolphusDetail(0,5,0)===0&&adolphusDetail(1,5,0)===1'))
 ids['gfx-high'].onclick();assert.equal(state('districtView()'),2000)
 ids.drawDistance.value='150';ids.drawDistance.oninput()
 assert.equal(state('adolphusDetail(2,151,2)'),-1)
 ids.rangeAuto.onclick();assert.equal(ids.drawMetres.textContent,'0.75 mi')
 assert(state('districtView()===1207&&uiReadPrefs().drawDistance===undefined'))
 console.log('District range, saved override, preset reset and distance detail tiers passed')
 assert.equal(state('detectGrade({hardwareConcurrency:2},8192)'),'low')
 assert(state('Math.abs(Math.hypot(...solar(46800,2).slice(0,3))-1)<1e-8'))
 assert(state('solar(32400,0)[0]>0 && solar(61200,2)[0]<0 && solar(0,2)[1]<0'))
 assert(state('solar(43200,0)[1]<solar(43200,1)[1] && solar(43200,1)[1]<solar(43200,2)[1]'))
 assert(state('solar(45240,2)[0]<-.1 && solar(45240,2)[2]<-.5'))
 assert(state('summarizeTimes([10,10,10,70]).fps===40 && summarizeTimes([10,10,10,70]).p95===70'))
 assert(state('materialSheet().length===262144'))
 assert(state('urbanField([{p:[0,60,0,0,60,6,6,60,0]}])[(513*2048+257)*4]===60'))
 for(const key of ['low','medium','high']){
  ids['gfx-'+key].onclick()
  assert.equal(state('gradeName()'),key)
  assert.equal(state('uiReadPrefs().quality'),key)
  assert(state('renderSize(3840,2160,2)[0]<=grade().width'))
  ids.runHotel.onclick()
  for(let view=0;view<4;view++){
   for(const delta of [25,1000,1000,1000,1000,1000])frame(t+=delta)
   if(view<3)assert.equal(state('adolphusVisible'),['low','medium','high'].indexOf(key))
  }
  assert.equal(state('trial'),null)
  assert.equal(state('trialResult.rows.length'),4)
  assert.equal(state('landmarkBudget()'),['low','medium','high'].indexOf(key))
  assert.equal(state('trialResult.frames'),16)
  assert.equal(kept(),before)
 }
 ids['gfx-auto'].onclick()
 assert(state('gradeName()===suggested'))
 for(const name of ['shadows','materials','sky','wet']){
  ids['gfx-'+name].onclick()
  assert.equal(state('uiPrefs.'+name),name==='wet')
 }
 assert(state('lighting(43200,player,train,[],true).sun[2]===0 && lighting(43200,player,train,[],true).weather[0]===0'))
 state('uiPrefs.quality="medium"')
 assert(state('lighting(72000,player,train,[{x:player.x,z:player.z,yaw:0}],false).carA[0]>-4000'))
 const originalDay=state('activeDay')
 for(let i=0;i<4;i++){
  state('activeDay='+i)
  assert.equal(state('lighting(43200,player,train,[],false).weather[0]'),i===3?1:0)
 }
 state('activeDay='+originalDay)
 ids.runHotel.onclick();frame(t+=25);ids.stopHotel.onclick()
 assert.equal(state('trial'),null)
 ids.runHotel.onclick();frame(t+=25);listeners.keydown({key:'Escape'})
 assert.equal(state('panel'),'graphics');assert.equal(state('trial'),null)
 ids.runHotel.onclick();frame(t+=25);listeners.resize({})
 assert.equal(state('trial'),null)
 assert.equal(kept(),before)
 ids.back.onclick();assert.equal(state('panel'),'settings')
 console.log('Graphics 09: presets, solar alignment, roof field, time isolation, lights, benchmark and cancellation passed')
 }
 // Exercise a launch requested before graphics are ready.
 state("mode='intro';resume();gameReady=false;uiPrefs.profile='desktop'")
 ids.gameLoading.showModal=()=>{ids.gameLoading.open=true}
 ids.gameLoading.close=()=>{ids.gameLoading.open=false}
 ids.titleSettings.onclick();assert.equal(state('panel'),'settings');ids.close.onclick()
 ids.atlas.onclick();assert(!ids.mapDialog.open);assert.equal(env.location.destination,'atlas/index.html')
 ids.chooseExperience.onclick();ids.dates.onclick()
 assert.equal(state('panel'),'time')
 assert(!ids.gameLoading.open)
 ids['day'+((state('activeDay')+1)%4)].onclick()
 ids.go.onclick();assert(ids.gameLoading.open)
 press('escape');assert.equal(state('panel'),'time')
 assert.equal(state('mode'),'intro')
 await state('boot()')
 assert(!ids.gameLoading.open)
 assert.equal(state('mode'),'foot')

 state("mode='intro';resume();gameReady=false")
 gameCorridorTests()
 ids.chooseExperience.onclick();ids.outsideCity.onclick();ids.placeRecord.onclick();assert(ids.gameLoading.open)
 state('recoverGraphics()')
 assert(!ids.gameLoading.open)
 assert.equal(state('pendingGameLaunch'),null)
 assert.equal(ids.enter.disabled,false)
 assert.equal(ids.enter.textContent,'Browse city map')
 ids.enter.onclick();assert.equal(state('panel'),'places')
 ids.browsePlaces.onclick();assert.match(ids.placeResults.innerHTML,/button/)
 state("setLine(roadLines.find(r=>r.viaLakewood).index,0)")
 ids.navTransit.onclick();assert.equal(state('panel'),'lines')
 assert.equal(state('chosenLine'),0)
 ids.navTerminals.onclick();assert.equal(state('panel'),'departures')
 assert(ids.back.hidden);ids.close.onclick();ids.about.onclick();assert.match(ids.contents.innerHTML,/Dallas in motion/)
 assert.equal(state('mode'),'intro')
 console.log('Verified touch startup, saved opt-out, gated consent, directional buttons, accessibility, fullscreen and map-only recovery')
 console.log('Verified simultaneous analog movement and aim, sprint, release, input switching, rotation, permission and sensor fallbacks')
}
testTouchControls().catch(error=>{console.error(error);process.exitCode=1})
