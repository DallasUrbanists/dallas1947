// Test the packaged module against a minimal DOM and a recording WebGL interface.
// This checks event wiring and draw submission. It cannot check browser support.
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const html=fs.readFileSync('dist/index.html','utf8')
const code=html.split('<script type="module">')[1].split('</script>')[0]
const handlers={},docs={},noop=()=>{}
const register=(obj,k,v)=>(obj[k]??=[]).push(v)
const listeners=new Proxy({},{get:(obj,k)=>e=>handlers[k]?.forEach(f=>f(e))})
let frame,calls=0,live=0,peak=0,released=0,uploads=0,bytes=0,peakBytes=0,bound
const buffers=new Map()
const gl=new Proxy({
 createBuffer(){const b={};buffers.set(b,0);live++;peak=Math.max(peak,live);return b},
 bindBuffer(_,b){bound=b},
 bufferData(_,data){assert(buffers.has(bound));bytes+=data.byteLength;buffers.set(bound,data.byteLength);uploads++;peakBytes=Math.max(peakBytes,bytes)},
 deleteBuffer(b){assert(buffers.has(b));live--;bytes-=buffers.get(b);buffers.delete(b);released++},
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 uniform4fv:(u,v)=>assert(v.length===4&&v.every(Number.isFinite)),
 drawArrays:(mode,start,n)=>{assert(n>0);calls++}
},{get:(obj,p)=>p in obj?obj[p]:noop})
const el=()=>({style:{},set innerHTML(value){this._html=value;for(const r of value.matchAll(/ id="(.*?)"/g))ids[r[1]]??=el()},get innerHTML(){return this._html},setAttribute(k,v){this[k]=v},append:child=>{ids[child.id]=child},focus:noop,getContext:s=>s==='2d'?{fillRect:noop,fillText:noop}:gl})
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(r=>[r[1],el()]))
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
const env={localStorage,atob,console,document,ResizeObserver,Date:class extends Date{constructor(...args){super(...(args.length?args:['2026-12-26T19:43:00Z']))}},window:{devicePixelRatio:1,AudioContext},performance:{now:()=>t},navigator:{onLine:false},location:{hash:''},addEventListener:(k,v)=>register(handlers,k,v),innerWidth:1280,innerHeight:720,requestAnimationFrame:f=>frame=f}
let t=performance.now()
vm.createContext(env)
// The browser executes the standalone script as a strict ES module.
vm.runInContext('"use strict";\n'+code,env)
const state=expr=>vm.runInContext(expr,env)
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
assert.match(html,/href="https:\/\/dallasurbanists\.org\/"[^>]*>A Dallas Urbanists project<\/a><span aria-hidden="true">·<\/span><button id="about">About the project/)
assert.doesNotMatch(html,/id="navRoute"|id="captureLook"|id="menuGuide"|next boarding window/)
assert.match(html,/id="close">Resume game/)
function header(name){
 assert.equal(ids.panelTitle.textContent,name)
 assert.equal(ids.dialog['aria-label'],name)
 assert.equal(ids.back.hidden,name==='Game menu')
 assert.doesNotMatch(ids.contents.innerHTML,/<h2[ >]/)
}
assert.match(html,/id="back" hidden>Game menu</)
assert.doesNotMatch(html,/← Back|class="dialogBrand"/)
// A roadmap visit preserves the title or menu beneath the native dialog.
ids.roadmapDialog.showModal=()=>{ids.roadmapDialog.open=true}
ids.roadmapDialog.close=()=>{ids.roadmapDialog.open=false}
ids.roadmapFrame.contentWindow={}
ids.roadmap.onclick()
assert.equal(state('panel'),'roadmap')
assert.equal(ids.roadmapFrame.srcdoc,fs.readFileSync('roadmap/index.html','utf8'))
listeners.message({source:{},data:'dallas1947:close-roadmap'})
assert(ids.roadmapDialog.open)
listeners.message({source:ids.roadmapFrame.contentWindow,data:'dallas1947:close-roadmap'})
assert(!ids.roadmapDialog.open)
assert.equal(state('panel'),'')
press('r')
assert(ids.roadmapDialog.open)
ids.roadmapDialog.oncancel({preventDefault:noop})
assert.equal(state('mode'),'intro')
ids.about.onclick();header('About the project');assert.match(ids.contents.innerHTML,/Dallas in motion[\s\S]+Richard H. Young/);ids.close.onclick()
assert.equal(ids.actions.hidden,false)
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
ids.back.onclick();header('Game menu');ids.menuTime.onclick();loadButton('Choose a date/time',true)
assert.equal(state('activeDay'),3);assert(!storage.has(timeKey))
ids.back.onclick();ids.menuHome.onclick()
assert.equal(ids.sheet.hidden,true);assert.equal(state('mode'),'intro')
assert.equal(tones,0);assert(!storage.has(timeKey))
ids.enter.onclick();assert.equal(state('sec'),13*3600+43*60)
ids.mapBtn.onclick();header('City map')
ids.back.onclick();header('Game menu')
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
assert.equal(ids.close.textContent,'Resume game')
ids.day3.onclick();loadButton('Load day');ids.go.onclick()
assert.equal(state('sec'),16*3600+32.5);assert.equal(state('activeDay'),3)
console.log('Verified title preview, discard, saved minute, active day, presets, invalid input and all three load actions')
press('h');header('How to play');ids.back.onclick();header('Game menu')
ids.menuSettings.onclick();header('Settings & controls');ids.controlsHelp.onclick();header('How to play')
ids.back.onclick();header('Game menu')
ids.menuHome.onclick();ids.confirmHome.onclick()
assert.equal(state('mode'),'intro')
frame(t)
ids.chooseExperience.onclick()
header('Choose an experience')
assert.match(ids.contents.innerHTML,/Ride Line 16 · Seventh/);assert.doesNotMatch(ids.contents.innerHTML,/620|shuttle/)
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
  if(j%480===0)assert(live<600)
 }
 assert.equal(seen.size,14);assert(released>0);assert(peak<600)
 assert.equal(live,uploads-released)
 durations.sort((a,b)=>a-b)
 console.log('20 simulated minutes · 4 Hz mock draw submission ·',seen.size,'stops reached')
 console.log({initial,peak,live,released,uploads,peakGeometryMiB:(peakBytes/1048576).toFixed(1),p95CPU:durations[4560].toFixed(2),slowestCPU:durations.at(-1).toFixed(2)})
 for(let hr of [8,14,22,9,18,6]){
   press('t');ids.picker.valueAsNumber=hr*3600000;ids.go.onclick();frame(t+=20)
   assert.equal(ids.journey.hidden,true)
   press('m');shuttleStop(3);ids.take1.onclick();frame(t+=15)
   assert.match(ids.where.textContent,/Seventh/)
 }
 console.log('Day, evening and reverse clock seeks passed.')
 process.exit(0)
}
assert.equal(ids.hud.hidden,false)
assert.match(ids.where.textContent,/Seventh/)
assert(calls>10)
function press(key){listeners.keydown({key,preventDefault:noop});listeners.keyup({key})}
assert.equal(document.pointerLockElement,ids.view)
assert(tones>=10&&changes>10)
press('p');frame(t+=1030);assert.match(ids.stats.textContent,/fps/);press('p');assert(ids.stats.hidden)
press('v');assert(masterGain.value===0);press('v');assert(masterGain.value>0)
press('m');assert.equal(document.pointerLockElement,null);assert(masterGain.value===0)
ids.close.onclick();assert.equal(document.pointerLockElement,null);assert(masterGain.value>0)
press('l');assert.equal(document.pointerLockElement,ids.view)
press('l');assert.equal(document.pointerLockElement,null)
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
press('e')
frame(t+=1800)
assert.match(ids.where.textContent,/Main/)
press('m');shuttleStop(11);ids['take-1'].onclick();frame(t+=14)
assert.match(ids.where.textContent,/St. Paul/)
assert.match(ids.route.textContent,/Jackson/)
press('m');shuttleStop(13);ids.land.onclick();frame(t+=18)
assert.match(ids.storeGuide.textContent,/Young/)
press('m');visit(84);frame(t+=16)
assert.match(ids.where.textContent,/Commerce/)

ids.chooseExperience.onclick();ids.stpaul.onclick();frame(t+=15)
assert.match(ids.storeGuide.textContent,/Titche/)
press('b');assert.match(ids.placeResults.innerHTML,/Ferris Plaza/);assert.match(ids.placeResults.innerHTML,/Hotel Southland/)
assert.match(ids.placeResults.innerHTML,/First Presbyterian/);assert.match(ids.placeResults.innerHTML,/Interurban yard/);assert.match(ids.placeResults.innerHTML,/Cokesbury/)
assert.equal(state('guideDestinations().length'),86)
ids.findPlace.value='republic';ids.findPlace.oninput();assert.match(ids.placeResults.innerHTML,/Republic National/)
ids.result23.onclick();assert.match(ids.placeCard.innerHTML,/Field guide/);ids.visitPlace.onclick();frame(t+=25);assert.equal(ids.sheet.hidden,true)
press('m');visit(19);frame(t+=25)
press('m');visit(0);frame(t+=25);assert.match(ids.storeGuide.textContent,/Titche/)
ids.chooseExperience.onclick();ids.ervay.onclick();frame(t+=15)
assert.match(ids.where.textContent,/Ervay/)
press('c');frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('e');frame(t+=25);assert.match(ids.where.textContent,/Ervay/)
press('m');visit(3,true);frame(t+=25);assert.match(ids.windowName.textContent,/Spring/)
press('ArrowRight');frame(t+=22);assert.match(ids.windowName.textContent,/Travel/)
ids.windowNext.onclick();frame(t+=25);assert.match(ids.windowName.textContent,/Millinery/)
press('e');frame(t+=25)
press('m');visit(2,true);frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('c');frame(t+=20);assert.match(ids.hint.textContent,/clock/)
ids.chooseExperience.onclick();ids.akard.onclick();frame(t+=20)
press('g');frame(t+=16);assert.match(ids.where.textContent,/Flying/)
press('t');ids.picker.valueAsNumber=19*3600000;ids.go.onclick();frame(t+=24)
assert.match(ids.where.textContent,/Flying/)
press('e');frame(t+=20);assert.match(ids.where.textContent,/Akard/)
press('m');ids.marker85.onclick();assert.equal(state('panel'),'departures')
assert.equal(ids.scheduleTitle.textContent,'Union Terminal');ids.terminalVisit.onclick();frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
press('e');frame(t+=32000);assert.match(ids.where.textContent,/Coach/)
press('e');frame(t+=16);assert.match(ids.hint.textContent,/Stand up/)
frame(t+=88000);press('x');frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
const prior=tones
ids.chooseExperience.onclick();ids.visit.onclick();frame(t+=25)
listeners.keydown({key:'w',preventDefault:noop})
for(let j=0;j<40;j++)frame(t+=150)
listeners.keyup({key:'w'});frame(t+=22)
assert.equal(ids.hint.textContent,'Talk to Ruth')
for(const key of ['route','shop','town','soda'])ids['say-'+key]=el()
press('e');assert.equal(document.pointerLockElement,null)
assert(masterGain.value>0&&masterGain.value<.57)
ids['say-soda'].onclick();assert(tones>=prior+4);ids.done.onclick()
assert.equal(document.pointerLockElement,null)
press('l');assert.equal(document.pointerLockElement,ids.view)
changeLock(null);assert.match(ids.view['aria-label'],/Click the scene/)
ids.view.requestPointerLock=undefined;press('l');assert.match(ids.view['aria-label'],/Mouse look active/)
ids.view.onpointermove({pointerType:'mouse',movementX:16,movementY:0})
press('l');assert.match(ids.view['aria-label'],/Click the scene/)
ids.menuBtn.onclick();header('Game menu')
ids.roadmapBtn.onclick();assert.equal(state('panel'),'roadmap')
ids.roadmapDialog.oncancel({preventDefault:noop})
assert.equal(state('panel'),'game-menu')
header('Game menu');assert.match(ids.contents.innerHTML,/class="navItem" id="menuHome"/)
ids.menuHome.onclick();ids.cancelHome.onclick();header('Game menu')
ids.menuSettings.onclick();assert.match(ids.contents.innerHTML,/Input method/);assert.match(ids.contents.innerHTML,/role="switch"/)
ids.speaker.onclick();assert.equal(ids.speaker['aria-checked'],'false');assert.equal(state('panel'),'settings')
ids.speaker.onclick();assert.equal(ids.speaker['aria-checked'],'true')
ids.back.onclick();header('Game menu')
ids.menuMap.onclick();assert.match(ids.contents.innerHTML,/Find a place/)
const original=ids.mapArt.viewBox
// Every visible destination is represented once, either by a pin or a group.
const coords=state('guideDestinations().map(mapPoint)')
const overview=state('placeGroups(placeTree(guideDestinations().map(mapPoint),guideDestinations()),.5)')
const terminalIds=state('guideDestinations().flatMap((p,i)=>p.terminal?[i]:[])')
assert.equal(terminalIds.length,3)
const counts=overview.flatMap(n=>n.indices).concat(terminalIds)
assert.equal(counts.length,86);assert.equal(new Set(counts).size,86)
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
assert.equal(corridors.length,18)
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
 const single=map.find(r=>r.id===6).strokes.find(s=>s.ids.length===1&&Math.abs(s.a.y-s.b.y)>50)
 hover(single);assert.equal(ids.lineTip.hidden,false);assert.match(ids.lineTip.textContent,/1 · Belmont/)
 ids.cityMap.onpointerleave();assert.equal(ids.lineTip.hidden,true)
 tap(single)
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
for(let i=-1;i<17;i++){
 selectLine(i)
 const svg=ids.transitArt.innerHTML
 assert.equal(svg.match(/stroke="#245775"/g).length,17)
 assert.equal(svg.match(/opacity="0.75"/g).length,17)
 assert.equal(svg.match(/stroke="#c52c21"/g).length,1)
 assert(!/NaN|Infinity/.test(svg))
 const count=state(i<0?'stops.length':'localRoutes['+i+'].stops.length')
 assert.equal(ids.mapPins.innerHTML.match(/class="mapPin stopPin"/g).length,count)
 totalStops+=count
 for(let k=0;k<count;k++){
  ids.chooseStop.value=String(k);ids.chooseStop.onchange()
  assert.match(ids.tripCard.innerHTML,/Explore on foot|Visit stop/)
 }
}
assert.equal(totalStops,200)
console.log('Verified direct and shared line selection at desktop and phone map sizes, 200 stops and animated cluster bounds')
selectLine(2);ids.marker0.onclick();ids.goCar.onclick();frame(t+=12);assert.equal(ids.sheet.hidden,true)
press('n');ids.navTerminals.onclick();header('City map');assert.match(ids.contents.innerHTML,/Union Terminal/)
ids.navPlaces.onclick();assert.equal(state('panel'),'places')
const names=['Union Terminal','Greyhound','Interurban']
const days=state('WEEKEND.calls')
let dated=0
for(const key of names){
 const board=(sec,day)=>state('regionalBoard('+JSON.stringify(key)+','+sec+','+day+')')
 const rows=board(0,0).calls
 const expected=days.slice(0,3).flat().filter(c=>c.terminal===key).sort((a,b)=>(a.day-b.day)*86400+a.sec-b.sec)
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
assert.equal(dated,345)
for(let i=0;i<86;i++){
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
state('sec=86399');press('n');ids.navTerminals.onclick()
assert(ids.nextConnection.disabled);assert.match(ids.connectionList.innerHTML,/No later connections/)
ids.see0.onclick();assert.equal(state('activeDay'),0)
assert.equal(state('sec'),weekend.calls[0].sec+4)
assert.equal(ids.sheet.hidden,true)
console.log('Verified terminal pins and map fitting, 345 dated calls, repeating-day isolation, midnight, date seeking, scroll and route previews')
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
ids.dialog.getBoundingClientRect=()=>({height:visibleHeight??measuredHeight})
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
console.log('Verified the searchable map, all 86 destinations, pan/zoom/pinch, 18 lines, day/time presets, switch and direct project notes')
console.log('Verified look toggle, release, menus, fallback, fountain visit and audio event wiring')
console.log('Packaged offline module: launched, drew scene, boarded, seated and exited via controls.',calls,'draw calls across test frames.')

// Two independent thumb contacts and a controlled clock for sensor tests.
async function testTouchControls(){
 const pad=ids.walkPad,aim=ids.aimPad
 const point=(pointerId,x,y)=>({pointerId,clientX:x,clientY:y,button:0,preventDefault:noop})
 for(const el of [pad,aim]){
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
 ids.menuBtn.onclick();ids.menuSettings.onclick();ids['profile-touch'].onclick()
 assert.equal(ids.motionSwitch['aria-checked'],'false')
 assert.equal(state('uiProfile'),'touch')
 function checkSides(side){
  const other=side==='left'?'right':'left'
  assert.equal(pad['data-side'],side);assert.equal(aim['data-side'],other)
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
 pad.onpointerdown(point(1,52,50));assert.equal(state('walkPad.x'),0)
 pad.onpointermove(point(1,50,29))
 const walk=state('-walkPad.y')
 assert(walk>.45&&walk<.75)
 pad.onpointerdown(point(3,0,50));pad.onpointerup(point(3,0,50))
 assert.equal(state('walkPad.pointer'),1)
 assert.equal(state('touchRunSpeed()'),1.88)
 aim.onpointerdown(point(2,82,31))
 const before=state('[player.x,player.z,player.yaw,player.pitch]')
 state('move(.02)')
 assert(state('player.yaw')>before[2]&&state('player.pitch')>before[3])
 assert(state('player.z')>before[1])
 aim.onpointercancel(point(2,80,50))
 assert(state('aimPad.x===0&&walkPad.y<0'))
 pad.onpointermove(point(1,100,0))
 assert(Math.abs(state('Math.hypot(walkPad.x,walkPad.y)')-1)<1e-6)
 assert(Math.abs(state('touchRunSpeed()')-4.9)<1e-5)
 pad.onlostpointercapture(point(1,100,0))
 assert(state('walkPad.x===0&&walkPad.y===0'))
 for(const event of ['blur','resize','orientationchange']){
  pad.onpointerdown(point(1,50,0));aim.onpointerdown(point(2,0,50))
  listeners[event]({})
  assert(state('walkPad.pointer===null&&aimPad.pointer===null'))
 }
 pad.onpointerdown(point(1,50,0));aim.onpointerdown(point(2,0,50))
 ids.menuBtn.onclick()
 assert(state('!walkPad.y&&!aimPad.x'))
 ids.menuSettings.onclick()
 const win=env.window
 let timer=0,readPose=null,sensor,permission=0,stopped=0
 const timers=new Map()
 win.setTimeout=fn=>{timers.set(++timer,fn);return timer}
 win.clearTimeout=id=>timers.delete(id)
 win.addEventListener=(type,fn)=>{assert.equal(type,'deviceorientation');readPose=fn}
 win.removeEventListener=(type,fn)=>{if(readPose===fn)readPose=null}
 win.screen={orientation:{angle:0}}
 const toggle=()=>ids.motionSwitch.onclick()
 const off=()=>{assert.equal(state('motionState'),'off');assert.equal(aim.hidden,false);assert.equal(ids.motionSwitch['aria-checked'],'false')}
 win.isSecureContext=false;await toggle();off()
 win.isSecureContext=true;await toggle();off()
 win.DeviceOrientationEvent={requestPermission:async()=>{permission++;return 'denied'}}
 assert.equal(permission,0);await toggle();assert.equal(permission,1);off()
 assert.match(ids.motionStatus.textContent,/denied/)
 win.DeviceOrientationEvent.requestPermission=async()=>'granted'
 await toggle();assert.equal(aim.hidden,false)
 readPose({alpha:null,beta:0,gamma:0})
 timers.get(timer)();off();assert.equal(readPose,null)
 await toggle()
 const pose=(a,b,g)=>{t+=16;readPose({alpha:a,beta:b,gamma:g})}
 pose(359,0,0);assert.equal(aim.hidden,true)
 ids['move-left'].onclick();checkSides('left')
 assert.equal(aim.hidden,true);assert.equal(state('motionState'),'active')
 const frozen=state('player.yaw')
 pose(1,0,-10);state('applyMotion(.04)');assert.equal(state('player.yaw'),frozen)
 ids.close.onclick()
 pose(359,0,0);pose(1,6,-7);state('applyMotion(.05)')
 assert(state('player.yaw')>frozen&&state('player.yaw')<frozen+.2)
 assert(state('player.pitch')>before[3])
 ids.menuBtn.onclick();ids.menuSettings.onclick();await toggle();off()
 checkSides('left');assert.equal(aim.hidden,false)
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
 assert.equal(aim.hidden,true);ids.close.onclick()
 for(const [angle,x,y] of [[0,1,-1],[90,-1,-1],[180,-1,1],[270,1,1]]){
  win.screen.orientation.angle=angle;listeners.orientationchange({})
  const yaw=state('player.yaw'),pitch=state('player.pitch')
  sensor.x=x;sensor.y=y;sensor.onreading();t+=16;sensor.onreading()
  state('applyMotion(.04)')
  assert(state('player.yaw')>yaw&&state('player.pitch')>pitch,'screen rotation '+angle)
 }
 t+=2100;timers.get(timer)();off();assert.equal(stopped,1)
 aim.onpointerdown(point(8,94,50));assert(state('aimPad.x===1'))
 ids.menuBtn.onclick();ids.menuSettings.onclick();await toggle()
 sensor.onerror({error:{name:'NotAllowedError'}});off()
 await toggle();ids['profile-desktop'].onclick();off()
 assert.equal(state('uiProfile'),'desktop');assert.equal(timers.size,0)
 pad.onpointerdown(point(1,0,0));assert.equal(state('walkPad.pointer'),null)
 // Touch startup requests no gated permission without an explicit gesture.
 state('delete uiPrefs.motion;uiSave()')
 win.DeviceOrientationEvent={requestPermission:async()=>{permission++;return 'denied'}}
 const count=permission
 ids['profile-touch'].onclick()
 assert.equal(permission,count);assert.equal(ids.allowMotion.hidden,false)
 await ids.allowMotion.onclick();off()
 assert.equal(permission,count+1)
 assert.equal(state('uiReadPrefs().motion'),false)
 delete win.DeviceOrientationEvent
 ids['profile-desktop'].onclick();ids['profile-touch'].onclick();off()
 ids.resetPrefs.onclick()
 assert.equal(state('motionState'),'waiting')
 assert.equal(aim.hidden,false)
 sensor.x=.05;sensor.y=0;sensor.onreading()
 assert.equal(aim.hidden,true)
 await toggle();off()
 ids.close.onclick()
 state("start(36000)");off()
 assert.equal(state("uiReadPrefs().motion"),false)
 ids.menuBtn.onclick();ids.menuSettings.onclick()
 ids.gain.value='50';ids.gain.onchange();ids.invert.onclick()
 assert.equal(state('reduced()'),true) // system setting from the menu tests
 ids.reduced.onclick();assert.equal(state('reduced()'),false)
 reduced=false
 ids.reduced.onclick();ids.reticle.onclick()
 ids.size.value='large';ids.size.onchange()
 ids.dead.value='30';ids.dead.onchange()
 ids.run.onclick();ids.buttons.onclick()
 assert(state('reduced()&&uiReadPrefs().size==="large"&&uiReadPrefs().dead===30&&touchRunSpeed()===4.9'))
 assert.equal(ids.hud['data-reticle'],'false')
 ids.close.onclick()
 state("player.yaw=0;player.pitch=0;look(10,10)")
 assert.equal(state('player.yaw'),.02);assert.equal(state('player.pitch'),.015)
 ids.walkPadup.onclick({detail:0});ids.aimPadleft.onclick({detail:0})
 assert(state('walkPad.y===-1&&aimPad.x===-1'))
 state('for(let n=0;n<10;n++)move(.02)')
 assert(state('!walkPad.y&&!aimPad.x&&player.yaw<0'))
 ids.walkPadup.setPointerCapture=noop
 ids.walkPadup.onpointerdown({button:0,pointerId:25,stopPropagation:noop})
 state('move(.02)');assert.equal(state('walkPad.y'),-1)
 listeners.blur({});assert.equal(state('walkPad.y'),0)
 state('crossDoor(camera(),camera(),1)');assert.equal(state('crossing'),null)
 ids.menuBtn.onclick()
 assert.equal(ids.fullSwitch.disabled,true)
 document.documentElement.requestFullscreen=async()=>{document.fullscreenElement=document.documentElement}
 document.exitFullscreen=async()=>{document.fullscreenElement=null}
 state('syncFullscreen()')
 assert.equal(ids.fullSwitch.disabled,false)
 await ids.fullSwitch.onclick();assert.equal(ids.fullSwitch['aria-checked'],'true')
 await ids.fullSwitch.onclick();assert.equal(ids.fullSwitch['aria-checked'],'false')
 await ids.fullSwitch.onclick();await document.exitFullscreen()
 docs.fullscreenchange.forEach(fn=>fn())
 assert.equal(ids.fullSwitch['aria-checked'],'false')
 document.documentElement.requestFullscreen=async()=>{throw Error('blocked')}
 await ids.fullSwitch.onclick();assert.match(ids.fullStatus.textContent,/blocked/)
 assert.equal(state('panel'),'game-menu')
 ids.menuSettings.onclick();ids.resetPrefs.onclick()
 assert(state('sensitivity()===1&&!uiPrefs.buttons&&!reduced()'))
 sensor.onerror({error:{name:'NotAllowedError'}})
 state('recoverGraphics()')
 assert.equal(ids.enter.textContent,'Browse city map')
 ids.enter.onclick();assert.equal(state('panel'),'places')
 ids.browsePlaces.onclick();assert.match(ids.placeResults.innerHTML,/button/)
 ids.navTransit.onclick();assert.equal(state('panel'),'lines')
 ids.navTerminals.onclick();assert.equal(state('panel'),'departures')
 ids.back.onclick();assert(ids.menuTime.hidden&&ids.menuSettings.hidden)
 ids.menuProject.onclick();assert.match(ids.contents.innerHTML,/Dallas in motion/)
 assert.equal(state('mode'),'intro')
 console.log('Verified touch startup, saved opt-out, gated consent, directional buttons, accessibility, fullscreen and map-only recovery')
 console.log('Verified simultaneous analog movement and aim, sprint, release, input switching, rotation, permission and sensor fallbacks')
}
testTouchControls().catch(error=>{console.error(error);process.exitCode=1})
