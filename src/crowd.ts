// Private development scenario. Reference coordinates use 88-unit blocks.
// Four arms, both sidewalks, two bidirectional loops per sidewalk.
const waveSizes=[10,50,100,250,500,1000,2000]
let wavePeople=[],waveTime=0,waveShown=0,waveFrames=[],waveElapsed=0
function setWave(count){
 if(count!==0&&!waveSizes.includes(count))throw Error('Unsupported wave')
 waveTime=waveShown=0;resetStats()
 wavePeople=Array.from({length:count},(_,i)=>{
  const arm=i%4,rank=Math.floor(i/16),track=Math.floor(i/4)%4
  const hash=k=>mod(Math.sin((i+1)*k)*43758.5453,1)
  const n=Math.ceil((count-i%16)/16)
  // Near-end starts keep the smallest waves in sight. Larger waves
  // occupy the entire block with stratified phase offsets.
  const offset=mod((rank+.04+.13*hash(11))/n+(i%2?.5:0),1)
  return {key:'wave'+i,id:Math.floor(hash(23)*4),v:Math.floor(hash(37)*6),
   arm,side:track%2?-1:1,lane:track<2?8.86:10.57,
   speed:1.13+.49*hash(17),radius:.34+.10*hash(19),drift:hash(29)*6.28,
   offset,phase:hash(43),x:0,z:0,yaw:0,anim:0}
 })
 advanceWave(0)
 for(const n of waveSizes)$('wave'+n).setAttribute('aria-pressed',String(n===count))
 $('waveMeter').textContent='Sampling…'
}
function advanceWave(dt){
 waveTime+=dt
 for(const p of wavePeople){
  const r=p.radius,arc=PI*r,L=62,total=2*(L+arc)
  const s=mod(p.offset*total+p.speed*waveTime,total)
  let along,lateral,angle
  if(s<L){along=s;lateral=-r;angle=0}
  else if(s<L+arc){angle=(s-L)/r;along=L+r*sin(angle);lateral=-r*cos(angle)}
  else if(s<2*L+arc){along=2*L+arc-s;lateral=r;angle=PI}
  else{angle=PI+(s-2*L-arc)/r;along=r*sin(angle);lateral=-r*cos(angle)}
  const sign=p.arm<2?1:-1,axis=sign*(13+along),cross=p.side*(p.lane+lateral+.095*sin(p.drift+.17*along))
  const a=sign*cos(angle),b=p.side*sin(angle)
  p.x=704+(p.arm%2?cross:axis);p.z=88+(p.arm%2?axis:cross)
  p.yaw=p.arm%2?Math.atan2(b,a):Math.atan2(a,b)
  p.anim=p.phase+waveTime*p.speed/1.57
 }
}
let crowdActive=false
function crowdStart(){
 crowdActive=true;chooseRoad(2)
 start(12*3600)
 crowdHome()
 $('waveLab').hidden=false
 toggleWaveGraphics(false)
 setWave(1000)
}
function crowdHome(){
 if(mode!=='foot')start(sec)
 player={...mainAkardStart};resetCameraRig();avatarYaw=player.yaw
 camera(0);cvs.focus()
}
function toggleWaveGraphics(enabled){
 waveMaxGraphics=enabled
 resizeScene()
 resetStats()
 $('waveMax').setAttribute('aria-pressed',String(enabled))
 $('waveRange').textContent=gradeTitle(gradeName())+' / '+(districtView()/1609.344).toFixed(2)+' mi'
}
$('waveMax').onclick=()=>{toggleWaveGraphics(!waveMaxGraphics);cvs.focus()}
function crowdStop(){
 toggleWaveGraphics(false)
 setWave(0);crowdActive=false;refresh(true);$('waveLab').hidden=true
}
function waveReport(dt){
 if(dt<=0)return
 waveFrames.push(dt);waveElapsed+=dt
 if(waveElapsed<3)return
 const fps=waveFrames.length/waveElapsed
 waveFrames.sort((a,b)=>a-b)
 $('waveMeter').textContent=wavePeople.length.toLocaleString('en-US')+' walking · '+waveShown+' drawn · '+roadCars.length+' cars\n'+fps.toFixed(1)+' fps · p95 '+Math.round(waveFrames[Math.floor(waveFrames.length*.95)]*1000)+' ms · '+waveFrames.filter(d=>d>.036).length+' slow frames / 3s'
 waveFrames=[];waveElapsed=0
}
for(const n of waveSizes)$('wave'+n).onclick=()=>{setWave(n);cvs.focus()}
$('waveClear').onclick=()=>{setWave(0);cvs.focus()}
$('waveHome').onclick=crowdHome
$('waveClose').onclick=()=>{crowdStop();cvs.focus()}
// Synthetic load only. The six through lanes use the surveyed segment counts.
// A stop line at either end of the crossing keeps the red phase clear.
// A platoon rolls forward during its green. Cars traverse the gap at speed.
const loadModes=['None','Little','Medium','Full']
let roadLoad=2,roadClock=0,roadCars=[]
function chooseRoad(n){
 roadLoad=n;roadClock=0;roadCars=[]
 const spacing=[0,39,15,5.9][n]
 if(spacing)for(const horizontal of [true,false])for(const dir of [-1,1]){
  const lanes=STREET.segments[horizontal?'H/8/1':'V/8/1'].lanes/2
  for(let k=0;k<lanes;k++){
   const across=dir*(horizontal?-1:1)*(horizontal?1.52+3.04*k:2.1)
   const extent=horizontal?99:68
   const count=Math.floor((2*extent-22)/spacing)
   for(let j=0;j<count;j++){
    const seed=roadCars.length
    roadCars.push({horizontal,dir,across,extent,count,j,key:(seed*7+k)%5,
     yaw:horizontal?dir*PI/2:dir>0?0:PI,halfL:2.3,halfW:.93,x:0,z:0})
   }
  }
 }
 for(let i=0;i<4;i++)$('road'+i).setAttribute('aria-pressed',String(n===i))
 resetStats();roadFrame()
}
function roadFrame(){
 traffic=roadCars;lastFleet=traffic;occupancy.clear()
 for(const car of roadCars){
  const {horizontal,dir,across,extent,count,j}=car
  const time=roadClock+(horizontal?0:9),cycle=Math.floor(time/18),green=Math.min(1,mod(time,18)/8.6)
  const pitch=(2*extent-22)/count
  const step=Math.max(1,Math.round(34/pitch))
  const f=mod(j+.5+(cycle+green)*step+count/2,count)-count/2
  // Stretch one slot over the intersection while maintaining order.
  const along=dir*(pitch*f+11*clamp(f*2,-1,1))
  const x=707+(horizontal?along:across),z=85+(horizontal?across:along)
  const q=fromMetres({x,z})
  car.x=q.x;car.z=q.z
  occupy({x,z,w:1.02,l:2.34,yaw:car.yaw},true)
 }
}
function resetStats(){
 waveElapsed=0;waveFrames.length=0
 $('waveMeter').textContent='Sampling…'
}
for(let i=0;i<4;i++)$('road'+i).onclick=()=>{chooseRoad(i);cvs.focus()}
const secretKeys=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a']
let secretIndex=0
function crowdKey(e){
 if(e.ctrlKey||e.metaKey||e.altKey||panel||e.target?.matches?.('input,textarea,select,[contenteditable=true]')){secretIndex=0;return}
 if(e.repeat)return
 const key=e.key.toLowerCase()
 secretIndex=key===secretKeys[secretIndex]?secretIndex+1:key===secretKeys[0]?1:0
 // B normally opens the field guide. Consume it only after the full arrow sequence.
 if(secretIndex===9){e.preventDefault();return true}
 if(secretIndex===secretKeys.length){
  secretIndex=0
  if(gameReady&&!mapOnly&&!trial&&!crowdActive){e.preventDefault();releaseLook();crowdStart();return true}
 }
}
