// Test the packaged module against a minimal DOM and a recording WebGL interface.
// This checks event wiring and draw submission. It cannot check browser support.
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const html=fs.readFileSync('dist/index.html','utf8')
const code=html.split('<script type="module">')[1].split('</script>')[0]
const handlers={},docs={},noop=()=>{}
const register=(obj,k,v)=>(obj[k]??=[]).push(v)
const listeners=new Proxy({},{get:(obj,k)=>e=>handlers[k]?.forEach(f=>f(e))})
let frame,calls=0,live=0,peak=0,released=0,uploads=0,bytes=0,peakBytes=0,bound
const buffers=new Map(),arrays=new WeakMap()
let position,atOrigin=false,submitted=null,alpha=1,blending=false,partialDraws=0
let vehicleFades=0,revealUniform=0,revealDraws=0,opaqueDraws=0,shaderSources=[]
const gl=new Proxy({
 BLEND:3042,
 enable(cap){if(cap===this.BLEND)blending=true},
 disable(cap){if(cap===this.BLEND)blending=false},
 uniform1f(name,value){assert.equal(name,'wallAlpha');assert(value>=0&&value<=1);alpha=value},
 createBuffer(){const b={};buffers.set(b,0);live++;peak=Math.max(peak,live);return b},
 bindBuffer(_,b){bound=b},
 getAttribLocation:(_,name)=>name,
 vertexAttribPointer(name){if(name==='position')position=arrays.get(bound)},
 bufferData(_,data){arrays.set(bound,data);assert(buffers.has(bound));bytes+=data.byteLength;buffers.set(bound,data.byteLength);uploads++;peakBytes=Math.max(peakBytes,bytes)},
 deleteBuffer(b){assert(buffers.has(b));live--;bytes-=buffers.get(b);buffers.delete(b);released++},
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 getUniformLocation:(_,name)=>name,
 shaderSource:(_,source)=>shaderSources.push(source),
 uniform4fv:(u,v)=>{assert(v.length===4&&v.every(Number.isFinite));if(u==='reveal')revealUniform=v[3];if(u==='place')atOrigin=v.every(x=>!x)},
 drawArrays:(mode,start,n)=>{assert(n>0);if(alpha<1){assert(blending);if(atOrigin)partialDraws++;else vehicleFades++}if(submitted&&atOrigin&&!revealUniform)submitted.push(position);calls++;if(revealUniform)revealDraws++;else opaqueDraws++}
},{get:(obj,p)=>p in obj?obj[p]:noop})
const el=()=>({style:{},setAttribute(k,v){this[k]=v},append:child=>{ids[child.id]=child},focus:noop,getContext:s=>s==='2d'?{fillRect:noop,fillText:noop}:gl})
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(r=>[r[1],el()]))
for(let i=0;i<14;i++){ids['marker'+i]=el();ids['pick'+i]=el()}
for(let name of ['take1','take-1','land','gotoTitche','showGuide','gotoErvay','gotoBank','gotoStore','gotoHorse','gotoAkard','gotoRail'])ids[name]=el()
for(let i=0;i<4;i++)ids['day'+i]=el()
for(let i=0;i<8;i++)ids['chapter'+i]=el()
for(let i=0;i<84;i++)ids['view'+i]=el()
let document={pointerLockElement:null,getElementById:k=>ids[k],createElement:el,querySelectorAll:()=>[],addEventListener:(k,v)=>register(docs,k,v)}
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
assert.equal(ids.cameraMode.textContent,'3P')
assert.equal(document.pointerLockElement,null)
assert(ids.lookBtn.hidden&&ids.lookBtn.disabled)
press('l');ids.lookBtn.onclick();assert.equal(document.pointerLockElement,null)
press('q')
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
assert.equal(run('readCameraSettings().mode'),'third')
assert.equal(run(`(()=>{const old=localStorage.getItem(CAMERA_KEY);localStorage.setItem(CAMERA_KEY,JSON.stringify({mode:'first'}));const pref=readCameraSettings();localStorage.setItem(CAMERA_KEY,old);return pref.mode})()`),'third')
press('q');ids.quick.onclick();frame(t+=25)
assert.equal(run('thirdAvailable()'),true);assert.equal(run('activeCameraRig'),'vehicle interior');assert(run('avatarVisible'));assert.equal(run('cameraSettings.mode'),'third')
press('k');ids.cameraReset.onclick();assert.equal(run('cameraSettings.fov'),64);assert.equal(run('cameraSettings.distance'),3.5);assert.equal(run('cameraSettings.mode'),'third')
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
assert(ids.lookBtn.hidden&&!ids.dragHint.hidden)
const freeYaw=run('player.yaw')
ids.view.onpointermove({pointerType:'mouse',movementX:100,movementY:0})
ids.view.onpointerdown({pointerType:'mouse',pointerId:7,clientX:100,clientY:250})
ids.view.onpointerup({pointerType:'mouse',pointerId:7})
assert.equal(run('player.yaw'),freeYaw)
assert(!run('fallbackLook||capturing'))
press('q');press('l')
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
press('l');ids.lookBtn.onclick();press('escape')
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
  assert.equal(ids.routeKey.textContent,'Lines · N')
  assert.equal(ids.routeDots.innerHTML.split('<i ').length-1,run('localRoutes[riding.route].stops.length'))
 }
 ids.cameraDistance.value='38';ids.cameraDistance.oninput()
 ids.cameraDone.onclick()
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
ids.quick.onclick()
rideChecks('PCC')
press('j');checkThird('PCC cutaway override','vehicle interior')
press('j');checkThird('PCC exterior override','vehicle exterior')
press('j');checkThird('PCC cinematic','cinematic')
press('j')
exited('PCC')
for(const kind of ['tram','trolley','bus']){
 const entryPose=run(`(()=>{
  sec=originTime+1;refresh()
  const car=services.filter(v=>v.kind==='${kind}'&&v.open&&!v.final).sort((a,b)=>b.left-a.left)[0]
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
