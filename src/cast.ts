// Shared HM08 samples baked from the same tailoring and gait as the catalog.
// Static topology and tint buffers stay resident. Only the pose stream changes.
const cast=PEOPLE
function actor(id,v,level=0){
 const g=cast[id],bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 if(!g.frames)g.frames=g.samples.map(s=>new Int16Array(bytes(s).buffer))
 const lod=g.levels[level]
 if(!lod.I){lod.I=new Uint16Array(bytes(lod[0]).buffer);lod.C=bytes(lod[1])}
 const {I,C}=lod,variant=id>=4?0:mod(v,6)
 const p=new Float32Array(I.length*3),c=new Float32Array(p.length),uv=new Float32Array(I.length*2).fill(-1)
 for(let j=0;j<I.length;j++){
  const color=g.colors[C[j]][variant]
  for(let k=0;k<3;k++)c[3*j+k]=color[k]/255
  uv[2*j+1]=-8
 }
 const b={p,c,uv,dynamic:true,dirty:true}
 const scale=(id>=4?1:[1,.983,1.023,1.007,.971,1.016][variant])/8192
 let lastClip='',lastSample=-1
 function pose(clip,time,range=0){
  if(clip==='sit_desk')clip='drive'
  const [start,count,duration]=g.poses[clip]
  const fps=level===2?7:level===1?14:48
  const sample=count===1?0:mod(Math.floor(time*fps)/fps,duration)*count/duration
  if(clip===lastClip&&sample===lastSample)return b
  lastClip=clip;lastSample=sample
  const n=Math.floor(sample),a=g.frames[start+n%count],d=g.frames[start+(n+1)%count]
  const u=(sample-n)*scale,w=scale-u
  for(let j=0,k=0;j<I.length;j++){
   const i=3*I[j]
   p[k++]=a[i]*w+d[i]*u;p[k++]=a[i+1]*w+d[i+1]*u;p[k++]=a[i+2]*w+d[i+2]*u
  }
  b.dirty=true
  return b
 }
 return {pose,b}
}
// Window seats face the fixed positive end of car 620. The operator changes cabs.
const riders=[
 {side:-1,row:2.5,id:1,v:0},{side:1,row:1.5,id:2,v:2},
 {side:1,row:-2.5,id:3,v:1},{side:-1,row:-1.5,id:0,v:2},
 {side:1,row:-.5,id:1,v:3},{side:-1,row:4.5,id:2,v:4}
]
function hasPassenger(side,row,t){
 return riders.some((r,k)=>r.side===side&&r.row===row&&(k<2||phase(t)>=.45))
}
function vacantWindow(side,z,t){
 let best=0,closest=Infinity
 for(let row=-3.5;row<=3.5;row++){
  const gap=Math.abs(row*.975-z)
  if(gap<closest&&!hasPassenger(side,row,t)){best=row*.975;closest=gap}
 }
 return best
}
function contact(){
 const b=new Batch()
 for(let j=0;j<18;j++){
  const rim=(i,r)=>[.332*r*cos(i*PI/9),0,.25*r*sin(i*PI/9)]
  for(const [i,r] of [[j,1],[j+1,1],[j,0]])b.vert(rim(i,r),rgb(r?'c9baa0':'654a3b'),[-1,-1])
 }
 return b
}
function population(){
 const pool=new Map(),shade=contact(),avatar=actor(0,2)
 function renderPeople(t,cam,tr,persons,submit,stream,eye=projectedCamera(cam,tr)){
  const visible=sightVolume([eye.x,cam.y,eye.z,eye.yaw],[cam.pitch,cam.zoom,innerWidth/innerHeight,districtView()])
  const box={x:0,y:.94,z:0,w:.48,h:1.09,d:.68}
  const sy=sin(cam.yaw),cy=cos(cam.yaw),spread=Math.min(1.53,Math.atan(innerWidth/innerHeight/cam.zoom)+Math.abs(cam.pitch)*.66+.16)
  const cosView=cos(spread),slots=new Map()
  function show(key,id,v,clip,time,x,y,z,yaw,shadow=false,metric=null){
   let dx=x-cam.x,dz=z-cam.z,d=Math.hypot(dx,dz)
   if(d>83||d>.9&&dx*sy+dz*cy<cosView*d-1.65)return
   if(shadow&&d<.42)return
   // Reuse the same pose buffers across city blocks, even after a map jump.
   let level=d>24?2:d>8?1:0
   if(shadow){
    const q=placement([x,y,z,yaw])
    if(!visible(box,q))return
    metric=[...q,1]
    const range=Math.hypot(q[0]-eye.x,q[2]-eye.z)
    level=range<=8||d<=8?0:range>39?3:range>23?2:1
    if(level&&stream&&clip==='walk'&&!rideFrame&&Math.abs(y-.155)<.001){
     stream.queue(id,v,level,q[0],y,q[2],q[3],time)
     if(range<20)submit(shade,[q[0],.159,q[2],q[3],1])
     return true
    }
   }
   let style=level*36+id*6+v,slot=slots.get(style)||0
   slots.set(style,slot+1);key=style+144*slot
   if(!pool.has(key))pool.set(key,actor(id,v,level))
   let a=pool.get(key)
   submit(a.pose(clip,time,d),metric||[x,y,z,yaw],shadow||!!rideFrame&&rideFrame.t<1)
   if(shadow&&y>.1&&d<26)submit(shade,[x,.159,z,yaw])
   return true
  }
  if(avatarVisible&&cameraAvatar&&!viewing){
   const a=cameraAvatar
   submit(avatar.pose(a.clip,a.clip==='run'?walkCycle/22.05:a.clip==='walk'?walkCycle/8:t),[a.x,a.y,a.z,a.yaw,1])
   if(mode==='foot'&&relief.authored(a))submit(shade,[a.x,a.y+.004,a.z,a.yaw,1])
   else if(mode==='foot'&&a.y>.1)submit(shade,[a.x,.159,a.z,a.yaw,1])
  }
  waveShown=0
  for(const p of crowdActive?wavePeople:persons){
   if(Math.abs(p.x-cam.x)>83||Math.abs(p.z-cam.z)>83)continue
   // Keep the narrow strip between the display camera and glass clear.
   if(viewing==='windows' && dist(p,cam)<4)continue
   let id=p.id, ground=curb(p)<7.7?.013:.155+ferrisRise(p)
   if(show('street'+p.key,id,p.v,p.idle?'idle':'walk',p.anim,p.x,ground,p.z,p.yaw,true)&&crowdActive)waveShown++
  }
  if(crowdActive)return
  // Sample the modeled load on fixed seats. Keep the player's seat and aisle free.
  // Culling uses reference coordinates, placement follows the rigid truck chord in metres.
  const localSeats=[[1,2],[-1,4],[-1,-2],[1,0],[-1,1],[1,4],[1,-2],[-1,3],[1,1],[-1,-1]]
  for(const vehicle of services){
   if(vehicle.empty||dist(cam,vehicle)>45)continue
   const p=poseM(vehicle),rise=surfaceRise(vehicle,p),seed=vehicle.route+(vehicle.coach?vehicle.trip:Math.floor(Number(vehicle.key.split('@')[1])/5))
   if(vehicle.mainline){
    for(const [side,z,id,v] of coachRiders){
     const q=world(p,side*.939,z)
     show('coach',id,mod(v+seed,6),'sit',t+z,q.x,1.691,q.z,p.yaw,false,[q.x,rise+1.691,q.z,p.yaw,1])
    }
    continue
   }
   const count=Math.min(localSeats.length,Math.max(1,Math.round(vehicle.load/vehicle.capacity*12)))
   for(let j=0;j<count;j++){
    const [s,i]=localSeats[j],x=s*.72,z=-1.9+i*.888
    if(mode==='local'&&riding?.key===vehicle.key&&satDown&&Math.abs(x+.72)<.15&&Math.abs(z+1.9)<.45)continue
    const q=world(vehicle,x,z),actual=world(p,x,z)
    show('local'+j,mod(seed+3*j,4),mod(seed+j,6),'sit',t+1.317*j,q.x,1.396,q.z,vehicle.yaw,false,
      [actual.x,rise+1.396,actual.z,p.yaw,1])
   }
  }
  const ruth=clerkPose(t,cam)
  show('ruth',4,0,'idle',t,ruth.x,.169,ruth.z,ruth.yaw)
  const carRise=relief.active?surfaceRise(tr,poseM(tr)):0
  riders.forEach(({side,row,id,v},j)=>{
    if(j>=2&&phase(t)<.45 || mode==='seat'&&seatSide===side&&Math.abs(seatZ-row*.975)<.1)return
    const pt=world(tr,side*.79,row*.975)
    show('rider'+j,id,v,'sit',t+j*1.31,pt.x,carRise+1.355,pt.z,tr.yaw)
  })
  if(cam.x< -60){
   const cars=consist(t)
   for(let j=1;j<=2;j++)for(let [side,row,id,v] of coachRiders){
    if(mode==='coach'&&j===1&&coachSeat===side&&Math.abs(coachZ-row)<.1)continue
    const p=world(cars[j],side*.925,row)
    show('coach',id,(v+j-1)%6,'sit',t+row+j*.9,p.x,surfaceRise(cars[j],cars[j])+1.691,p.z,cars[j].yaw)
   }
  }
  const end=tr.dir,pt=world(tr,-.51*end,5.921*end)
  show('operator',5,0,'sit_desk',t,pt.x,carRise+1.355,pt.z,tr.yaw+(end<0?PI:0))
 }
 return renderPeople
}
