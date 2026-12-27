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
let revealUniform=0,revealDraws=0,opaqueDraws=0,shaderSources=[]
const gl=new Proxy({
 createBuffer(){const b={};buffers.set(b,0);live++;peak=Math.max(peak,live);return b},
 bindBuffer(_,b){bound=b},
 bufferData(_,data){assert(buffers.has(bound));bytes+=data.byteLength;buffers.set(bound,data.byteLength);uploads++;peakBytes=Math.max(peakBytes,bytes)},
 deleteBuffer(b){assert(buffers.has(b));live--;bytes-=buffers.get(b);buffers.delete(b);released++},
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 getUniformLocation:(_,name)=>name,
 shaderSource:(_,source)=>shaderSources.push(source),
 uniform4fv:(u,v)=>{assert(v.length===4&&v.every(Number.isFinite));if(u==='reveal')revealUniform=v[3]},
 drawArrays:(mode,start,n)=>{assert(n>0);calls++;if(revealUniform)revealDraws++;else opaqueDraws++}
},{get:(obj,p)=>p in obj?obj[p]:noop})
const el=()=>({style:{},setAttribute(k,v){this[k]=v},append:child=>{ids[child.id]=child},focus:noop,getContext:s=>s==='2d'?{fillRect:noop,fillText:noop}:gl})
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(r=>[r[1],el()]))
for(let i=0;i<14;i++){ids['marker'+i]=el();ids['pick'+i]=el()}
for(let name of ['take1','take-1','land','gotoTitche','showGuide','gotoErvay','gotoBank','gotoStore','gotoHorse','gotoAkard','gotoRail'])ids[name]=el()
for(let i=0;i<4;i++)ids['day'+i]=el()
for(let i=0;i<8;i++)ids['chapter'+i]=el()
for(let i=0;i<84;i++)ids['view'+i]=el()
let document={getElementById:k=>ids[k],createElement:el,querySelectorAll:()=>[],addEventListener:(k,v)=>register(docs,k,v)}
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
const persisted=new Map(); const env={atob,console,document,localStorage:{getItem:k=>persisted.get(k),setItem:(k,v)=>persisted.set(k,v)},window:{devicePixelRatio:1,AudioContext},performance:{now:()=>t},navigator:{onLine:false},location:{hash:''},addEventListener:(k,v)=>register(handlers,k,v),innerWidth:1280,innerHeight:720,requestAnimationFrame:f=>frame=f}
let t=performance.now()
// ES modules execute in strict mode in actual browsers, even without a directive.
// Track the real initial loading state so an async boot rejection cannot masquerade as success.
ids.actions.hidden=true;ids.load.hidden=false
vm.runInNewContext("'use strict';\n"+code,env)
assert.equal(ids.load.hidden,true,'Boot must hide loading/error status')
assert.equal(ids.actions.hidden,false,'Boot must reveal playable title actions')
assert.equal(typeof frame,'function','Boot must schedule the first frame')
frame(t)
ids.quick.onclick()
frame(t+=25)
if(process.argv.includes('--soak')){
 const seen=new Set(),durations=[]
 for(let i=0;i<75;i++)frame(t+=2)
 const initial=live
 for(let j=0;j<4800;j++){
  let began=performance.now()
  frame(t+=250);durations.push(performance.now()-began)
  assert.match(ids.where.textContent,/620/);assert(ids.journey.hidden===false)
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
   press('m');ids.pick3.onclick();ids.take1.onclick();frame(t+=15)
   assert.match(ids.where.textContent,/620/)
 }
 console.log('Day, evening and reverse clock seeks passed.')
 process.exit(0)
}
assert.equal(ids.hud.hidden,false)
assert.match(ids.where.textContent,/620/)
assert(calls>10)
function press(key){listeners.keydown({key,preventDefault:noop});listeners.keyup({key})}
assert.equal(document.pointerLockElement,ids.view)
assert(tones>=10&&changes>10)
press('p');frame(t+=1030);assert.match(ids.stats.textContent,/fps/);press('p');assert(ids.stats.hidden)
press('v');assert(masterGain.value===0);press('v');assert(masterGain.value>0)
press('m');assert.equal(document.pointerLockElement,null);assert(masterGain.value===0)
ids.close.onclick();assert.equal(document.pointerLockElement,ids.view);assert(masterGain.value>0)
press('l');assert.equal(document.pointerLockElement,null)
press('h');ids.close.onclick();assert.equal(document.pointerLockElement,null)
press('l');assert.equal(document.pointerLockElement,ids.view)
press('Escape');assert.equal(document.pointerLockElement,null)
ids.lookBtn.onclick();assert.equal(document.pointerLockElement,ids.view)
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
press('m');ids.pick11.onclick();ids['take-1'].onclick();frame(t+=14)
assert.match(ids.where.textContent,/St. Paul/)
assert.match(ids.route.textContent,/Jackson/)
press('m');ids.pick13.onclick();ids.land.onclick();frame(t+=18)
assert.match(ids.storeGuide.textContent,/Young/)
press('m');ids.gotoStore.onclick();frame(t+=16)
assert.match(ids.where.textContent,/Commerce/)

ids.stpaul.onclick();frame(t+=15)
assert.match(ids.storeGuide.textContent,/Titche/)
press('b');ids.chapter7.onclick();assert.match(ids.contents.innerHTML,/Ferris Plaza/);ids.chapter2.onclick();assert.match(ids.contents.innerHTML,/Hotel Southland/)
ids.chapter6.onclick();assert.match(ids.contents.innerHTML,/First Presbyterian/);ids.chapter5.onclick();assert.match(ids.contents.innerHTML,/Interurban yard/);ids.chapter3.onclick();assert.match(ids.contents.innerHTML,/Cokesbury/);ids.chapter2.onclick();ids.view23.onclick();frame(t+=25);assert.equal(ids.sheet.hidden,true)
press('m');ids.showGuide.onclick();ids.chapter1.onclick();ids.view19.onclick();frame(t+=25)
press('m');ids.gotoTitche.onclick();frame(t+=25);assert.match(ids.storeGuide.textContent,/Titche/)
ids.ervay.onclick();frame(t+=15)
assert.match(ids.where.textContent,/Ervay/)
press('c');frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('e');frame(t+=25);assert.match(ids.where.textContent,/Ervay/)
press('m');ids.gotoErvay.onclick();frame(t+=25);assert.match(ids.hint.textContent,/Browse/)
press('e');frame(t+=25);assert.match(ids.windowName.textContent,/Spring/)
press('ArrowRight');frame(t+=22);assert.match(ids.windowName.textContent,/Travel/)
ids.windowNext.onclick();frame(t+=25);assert.match(ids.windowName.textContent,/Millinery/)
press('e');frame(t+=25)
press('m');ids.gotoBank.onclick();frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('c');frame(t+=20);assert.match(ids.hint.textContent,/clock/)
ids.akard.onclick();frame(t+=20)
press('g');frame(t+=16);assert.match(ids.where.textContent,/Flying/)
press('t');ids.picker.valueAsNumber=19*3600000;ids.go.onclick();frame(t+=24)
assert.match(ids.where.textContent,/Flying/)
press('e');frame(t+=20);assert.match(ids.where.textContent,/Akard/)
press('m');ids.gotoRail.onclick();frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
press('e');frame(t+=32000);assert.match(ids.where.textContent,/Coach/)
press('e');frame(t+=16);assert.match(ids.hint.textContent,/Stand up/)
frame(t+=88000);press('x');frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
const prior=tones
ids.visit.onclick();frame(t+=25)
listeners.keydown({key:'w',preventDefault:noop})
for(let j=0;j<40;j++)frame(t+=150)
listeners.keyup({key:'w'});frame(t+=22)
assert.equal(ids.hint.textContent,'Talk to Ruth')
for(const key of ['route','shop','town','soda'])ids['say-'+key]=el()
press('e');assert.equal(document.pointerLockElement,null)
assert(masterGain.value>0&&masterGain.value<.57)
ids['say-soda'].onclick();assert(tones>=prior+4);ids.done.onclick()
assert.equal(document.pointerLockElement,ids.view)
changeLock(null);assert.equal(ids.lookBtn['aria-pressed'],'false')
ids.view.requestPointerLock=undefined;press('l');assert.equal(ids.lookState.textContent,'Hover look')
ids.view.onpointermove({pointerType:'mouse',movementX:16,movementY:0})
press('l');assert.equal(ids.lookBtn['aria-pressed'],'false')
console.log('Verified look toggle, release, menus, fallback, fountain visit and audio event wiring')
console.log('Packaged offline module: launched, drew scene, boarded, seated and exited via controls.',calls,'draw calls across test frames.')

// Camera prototype: settings, lens mapping, collision sweep, movement, draw and persistence.
const run=s=>vm.runInContext("'use strict';\n"+s,env)
ids.enter.onclick();frame(t+=25)
press('k');assert.equal(run('panel'),'camera')
ids.cameraThird.onclick();assert.equal(run('cameraSettings.mode'),'third')
ids.cameraDistance.value='6';ids.cameraDistance.oninput()
assert.equal(run('cameraSettings.distance'),6)
assert.equal(JSON.parse(persisted.get('dallas1947.playerCamera.v1')).distance,6)
ids.cameraDone.onclick();assert.equal(run('panel'),'')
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
press('k');ids.cameraFov.value='100';ids.cameraFov.oninput();ids.cameraDone.onclick()
for(let i=0;i<6;i++)frame(t+=100)
assert(Math.abs(run('camera().zoom-lensForFov(100)'))<.002)
assert.equal(run('readCameraSettings().fov'),100)
press('q');ids.quick.onclick();frame(t+=25)
assert.equal(run('thirdAvailable()'),true);assert.equal(run('activeCameraRig'),'vehicle interior');assert(run('avatarVisible'));assert.equal(run('cameraSettings.mode'),'third')
press('k');ids.cameraReset.onclick();assert.equal(run('cameraSettings.fov'),64);assert.equal(run('cameraSettings.distance'),3.5);assert.equal(run('cameraSettings.mode'),'first')
ids.cameraDone.onclick()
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
assert.equal(run('cameraSolidPoint({x:extent.east+1,z:0})'),false,'World extent remains an architectural barrier')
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
run(`cameraSettings={...CAMERA_DEFAULT,mode:'third'};mode='foot';viewing=false;crossing=null;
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
run("shopStart();player.z=10.69;handleStore(storeAction());resetCameraRig()")
checkThird('Skillern doorway','building interior')
run('player={x:18.4,z:16.8,yaw:0,pitch:0}')
checkThird('Skillern counter','building interior')
run('handleStore("Step outside")')
checkThird('Skillern exit','building interior')
run('atTerminal();resetCameraRig()')
checkThird('Union Terminal platform','terminal')
run('rideTrain()')
checkThird('Union Terminal coach aisle','vehicle interior')
run('rideTrain()')
checkThird('Union Terminal seat','vehicle interior')
run('cameraSettings.vehicle="exterior";cameraContext=""')
checkThird('Coach exterior','vehicle exterior',false)
run('cameraSettings.vehicle="cinematic";cameraContext=""')
checkThird('Coach cinematic','cinematic',false)
ids.quick.onclick()
run('cameraSettings.vehicle="contextual";cameraContext=""')
checkThird('PCC aisle','vehicle interior')
run('mode="seat";seatSide=1;seatZ=0;player.yaw=PI/2;player.pitch=0')
checkThird('PCC seated','vehicle interior')
run('cameraSettings.vehicle="exterior";cameraContext=""')
checkThird('PCC exterior','vehicle exterior',false)
run('exitRide()')
checkThird('Alight PCC','street')
run('cameraSettings.vehicle="contextual";const example=services.find(v=>v.open)||services[0];joinCar(example)')
checkThird('Local transit aisle','vehicle interior')
run('satDown=true;player.yaw=-1.19;player.pitch=-.035')
checkThird('Local transit seated','vehicle interior')
run('cameraSettings.vehicle="exterior";cameraContext=""')
checkThird('Local transit exterior','vehicle exterior',false)
run('stepDown();cameraSettings.vehicle="contextual"')
checkThird('Alight local transit','street')
run('bench=benches[0];player={...bench,pitch:0};mode="bench";resetCameraRig()')
checkThird('Bench seat','seated')
console.log('Hybrid camera: corner orbit, indoor, terminal, passenger and exterior modes passed.')
