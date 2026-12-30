// Third-person passenger views live in the vehicle's rigid, physical frame.
// The first-person head and the pedestrian zoom never own either orbit.
let rideView=null,rideFrame=null
function vehicleCameraInfo(){
 if(aboard())return {car:train,half:7.2,width:1.22,floor:.84,seatFloor:1.355,ceiling:3,seated:mode==='seat',key:'pcc'}
 if(mode==='local'&&riding?.mainline)return {car:riding,half:riding.half,width:1.48,floor:1.242,seatFloor:1.691,ceiling:3.74,seated:satDown,key:'local:'+riding.key}
 if(mode==='local'&&riding)return {car:riding,half:riding.half,width:1.17,floor:riding.floor,seatFloor:1.396,ceiling:riding.kind==='tram'?3.19:2.97,seated:satDown,key:'local:'+riding.key}
 if(mode==='coach')return {car:consist(sec)[1],half:9.95,width:1.48,floor:1.242,seatFloor:1.691,ceiling:3.74,seated:!!coachSeat,key:'coach'}
 return null
}
function ridePose(v){return v.key==='coach'?v.car:poseM(v.car)}
function outsideRide(v){
 const pref=cameraSettings.vehicle
 return pref==='exterior'||pref==='cinematic'||(pref==='contextual'&&v.seated)
}
function ridePitch(pitch,radius){
 return clamp(pitch,-1.4,Math.asin(Math.min(.99,.84/radius)))
}
function beginRideCamera(v=vehicleCameraInfo(),view=entryView){
 if(!v)return
 const pose=ridePose(v),reverse=v.car.dir===-1?PI:0
 const lens=lensForFov(64)
 // Fit the length of the car on initial pullback, including portrait screens.
 const aspect=innerWidth/innerHeight
 const fit=Math.min(maxRideDistance,Math.max(11,v.half*(1+1.12*lens/aspect),v.half*1.85))
 const radius=view?.radius??cameraSettings.distance
 const aisleView={yaw:view?view.yaw-pose.yaw:reverse-.98,pitch:view?.pitch??-.38,radius}
 // Start over the street even when a narrow viewport requires a long pullback.
 // The Union Terminal consist spans three cars. Fit its near end below
 // the HUD, and keep its zoom preference separate from short city rides.
 const rail=v.key==='coach'||v.car.mainline
 const distance=rail?cameraSettings.trainDistance??56:
  Math.max(Math.ceil(v.half+1),cameraSettings.rideDistance??fit)
 const offset=rail?Math.min(.52,aspect*.42):Math.asin(Math.min(.63,6/(distance*cos(.42))))
 const follow={yaw:reverse-offset,pitch:rail?-.48:-.42,radius:distance}
 const outside=outsideRide(v)
 rideView={key:v.key,aisleView,follow,blend:Number(outside),stand:null,zoom:view?.zoom??lens,
  cut:{left:0,right:0,front:0,rear:0,roof:0},fresh:true}
 entryView=null
}
function activeRideOrbit(){
 if(!rideView||cameraSettings.mode!=='third')return null
 const v=vehicleCameraInfo()
 if(!v||v.key!==rideView.key)return null
 return outsideRide(v)?rideView.follow:rideView.aisleView
}
function currentDistance(){return activeRideOrbit()?.radius??cameraSettings.distance}
function rideDistanceMax(){
 return (rideView?.key==='coach'||riding?.mainline)&&activeRideOrbit()===rideView.follow?maxTrainDistance:maxRideDistance
}
function rideDistanceMin(){
 const v=vehicleCameraInfo()
 return v&&outsideRide(v)?Math.ceil(v.half+1):1.5
}
// Build a sparse one-metre roof map from the game's own architecture.
// The coarse blocks are in survey coordinates until their first upload. Only
// project the three corners of broad roof triangles, never mutate a batch.
function rideRoofMap(batches){
 const tiles=new Map()
 for(const b of batches){
  const p=b.p
  for(let i=0;i<p.length;i+=9){
   const y=p[i+1]
   if(y<2.6||Math.abs(y-p[i+4])>1||Math.abs(y-p[i+7])>1)continue
   let x=p[i],z=p[i+2],u=p[i+3],w=p[i+5],v=p[i+6],h=p[i+8]
   if(Math.abs((u-x)*(h-z)-(v-x)*(w-z))<2)continue
   if(!b.surveyMetres){
    const a=metres({x,z}),c=metres({x:u,z:w}),d=metres({x:v,z:h})
    x=a.x;z=a.z;u=c.x;w=c.z;v=d.x;h=d.z
   }
   const top=Math.ceil(Math.max(y,p[i+4],p[i+7])*10)
   const l=Math.floor(Math.min(x,u,v)),r=Math.ceil(Math.max(x,u,v))
   const s=Math.floor(Math.min(z,w,h)),n=Math.ceil(Math.max(z,w,h))
   const sign=Math.sign((u-x)*(h-z)-(v-x)*(w-z))
   if(!sign)continue
   for(let j=s;j<n;j++)for(let k=l;k<r;k++){
    const a=k+.5,b=j+.5
    if(sign*((u-x)*(b-z)-(w-z)*(a-x))<0||
       sign*((v-u)*(b-w)-(h-w)*(a-u))<0||
       sign*((x-v)*(b-h)-(z-h)*(a-v))<0)continue
    const id=(k>>5)*1024+(j>>5),cell=(j&31)*32+(k&31)
    let tile=tiles.get(id)
    if(!tile){tile=new Uint16Array(1024);tiles.set(id,tile)}
    if(tile[cell]<top)tile[cell]=top
   }
  }
 }
 return (x,z)=>{
  const i=Math.floor(x),j=Math.floor(z)
  return (tiles.get((i>>5)*1024+(j>>5))?.[(j&31)*32+(i&31)]??0)*.1
 }
}
let rideRoof=(x,z)=>0

// Test the centre and both ends of the car, allowing for its width. At
// Union Terminal the overhead concourse and platform shelters have air below.
// A bridge may cover the space between two cars without touching the
// centre or either end. Keep the samples closer than the concourse width.
const carSamples=[0,-1,1],trainSamples=[0,-1,1,-.5,.5,-.25,.25,-.75,.75,-.125,.125,-.375,.375,-.625,.625,-.875,.875]
function rideSightline(pose,v,orbit,yaw,dx=0,dz=0){
 const back=orbit.radius*cos(orbit.pitch),rise=-orbit.radius*sin(orbit.pitch)
 const ex=-back*sin(yaw),ez=-back*cos(yaw)
 const x=pose.x+dx,z=pose.z+dz,y=(v.floor+v.ceiling)/2
 const span=v.key==='coach'?30.7:v.half-.55
 const alongX=sin(pose.yaw)*span,alongZ=cos(pose.yaw)*span
 const steps=Math.ceil((back+span)/.75)
 const sideX=cos(yaw)*1.15,sideZ=-sin(yaw)*1.15
 for(const end of v.key==='coach'?trainSamples:carSamples){
  const ax=alongX*end,az=alongZ*end
  for(let i=steps;i>0;i--){
   const t=i/steps,rx=x+ax+(ex-ax)*t,rz=z+az+(ez-az)*t
   const height=y+rise*t
   const roof=Math.max(rideRoof(rx,rz),rideRoof(rx+sideX,rz+sideZ),rideRoof(rx-sideX,rz-sideZ))
   if(roof<height-.85)continue
   if((v.key==='coach'||v.car.mainline)&&rx< -125&&roof<12&&height<(roof>8?6:4.6))continue
   return false
  }
 }
 return true
}

function planRideYaw(pose,v,orbit,requested,actual,leadX,leadZ){
 const delta=(a,b)=>Math.abs(angleToward(a,b,1)-a)
 let best=null,score=Infinity
 const fromClear=rideSightline(pose,v,orbit,actual)
 const pathCost=yaw=>{
  // Avoid a seemingly clear endpoint that would sweep through a building.
  if(!fromClear)return 0
  const arc=angleToward(actual,yaw,1)-actual
  const steps=Math.ceil(Math.abs(arc)/.18)
  for(let i=1;i<steps;i++){
   if(!rideSightline(pose,v,orbit,actual+arc*i/steps))return 1.1
  }
  return 0
 }
 const test=yaw=>{
  const cost=delta(requested,yaw)+.48*delta(actual,yaw)
  if(cost>=score||!rideSightline(pose,v,orbit,yaw))return
  const penalty=(leadX||leadZ)&&!rideSightline(pose,v,orbit,yaw,leadX,leadZ) ? .95 : 0
  if(cost+penalty>=score)return
  const total=cost+penalty+pathCost(yaw)
  if(total<score){score=total;best=yaw}
 }
 test(requested)
 if(best!==null&&score<.95)return best
 // Retain a clear angle until the preferred side is comfortably reachable.
 test(actual)
 for(let i=1;i<=36&&i*PI/36<score;i++){
  test(requested+i*PI/36)
  test(requested-i*PI/36)
 }
 return best
}

function steerRideCamera(state,pose,v,orbit,requested,dt){
 const s=state.steering
 if(!s){
  const goal=planRideYaw(pose,v,orbit,requested,requested,0,0)
  // Acquire the clear endpoint during the ordinary sit-down blend.
  state.steering={yaw:goal??requested,target:goal??requested,x:pose.x,z:pose.z,
    vx:0,vz:0,age:0,request:requested,radius:orbit.radius,pitch:orbit.pitch,blocked:goal===null,fade:0,speed:0}
  return goal??requested
 }
 // Resume the saved car-relative angle before replanning. Travel in first
 // person is not a one-frame velocity sample.
 if(s.paused){
  s.paused=false;s.x=pose.x;s.z=pose.z;s.vx=s.vz=s.speed=0;s.age=Infinity
  s.yaw=pose.yaw+state.exitYaw
  return s.yaw
 }
 if(dt<=0)return s.yaw
 const dx=pose.x-s.x,dz=pose.z-s.z
 s.x=pose.x;s.z=pose.z
 const blend=1-Math.exp(-dt*6)
 if(Math.hypot(dx,dz)<dt*24){
  s.vx=mix(s.vx,dx/dt,blend);s.vz=mix(s.vz,dz/dt,blend)
 }else s.vx=s.vz=0
 s.age+=dt
 const safe=rideSightline(pose,v,orbit,s.yaw)
 const changed=Math.abs(angleToward(s.request,requested,1)-s.request)>.006||
   orbit.radius!==s.radius||orbit.pitch!==s.pitch
 if(changed||s.age>=.08||(!safe&&!s.blocked)){
  const goal=planRideYaw(pose,v,orbit,requested,s.yaw,s.vx*.68,s.vz*.68)
  s.blocked=goal===null
  s.target=goal??s.yaw
  s.age=0;s.request=requested;s.radius=orbit.radius;s.pitch=orbit.pitch
 }
 const error=angleToward(s.yaw,s.target,1)-s.yaw
 const rate=clamp(error*5,-2.25,2.25)
 s.speed=mix(s.speed,rate,1-Math.exp(-dt*14))
 const step=s.speed*Math.min(dt,.066)
 if(Math.abs(error)<.0001||step*error>0&&Math.abs(step)>=Math.abs(error)){
  s.yaw+=error;s.speed=0
 }else s.yaw+=step
 return s.yaw
}

function vehicleCamera(base,v,dt){
 const state=rideView,pose=ridePose(v),outside=outsideRide(v)
 const cinematic=cameraSettings.vehicle==='cinematic'
 const a=state.aisleView,b=state.follow
 // Reverse a seat change in place rather than restarting it from an endpoint.
 state.blend=clamp(state.blend+(outside?1:-1)*dt/.72,0,1)
 const t=state.blend**2*(3-2*state.blend)
 const passenger=local(v.car,base)
 if(!v.seated||!state.stand||!outside)state.stand=passenger
 const anchor={x:state.stand.x*(1-t),z:state.stand.z*(1-t),y:mix(v.floor+torsoHeight,(v.floor+v.ceiling)/2,t)}
 const requested=pose.yaw+b.yaw+(cinematic?.33*sin(sec*.12):0)
 if(outside){
  const guided=steerRideCamera(state,pose,v,b,requested,dt)-pose.yaw
  state.exitYaw=angleToward(state.exitYaw??a.yaw,guided,1)
 }else if(t===0){
  state.exitYaw=null;state.steering=null
 }else if(state.guiding){
  // After repeated revolutions, take the short way back into the aisle.
  state.exitYaw=angleToward(a.yaw,state.exitYaw,1)
 }
 state.guiding=outside
 const yaw=mix(a.yaw,state.exitYaw??a.yaw,t)
 const radius=mix(a.radius,b.radius,t),pitch=mix(a.pitch,b.pitch,t)
 const back=radius*cos(pitch)
 const eye={x:anchor.x-back*sin(yaw),z:anchor.z-back*cos(yaw),y:anchor.y-radius*sin(pitch)}
 const rise=surfaceRise(v.car,pose)
 if(relief.active){
  const reach=Math.ceil(radius/.10)
  for(let i=1;i<=reach;i++){
   const f=i/reach,y=rise+mix(anchor.y,eye.y,f)
   if(relief.free(world(pose,mix(anchor.x,eye.x,f),mix(anchor.z,eye.z,f)),y-.12,.24))continue
   for(const k of ['x','y','z'])eye[k]=mix(anchor[k],eye[k],(i-1)/reach)
   break
  }
 }
 const metric={...world(pose,eye.x,eye.z),yaw:pose.yaw+yaw}
 const cut=state.cut
 // Fade only the intervening faces. Keep the opposite wall and the floor.
 const mask={left:eye.x< -v.width+.18,right:eye.x>v.width-.18,front:eye.z>v.half-.45,
  rear:eye.z< -v.half+.45,roof:eye.y>v.ceiling-.18}
 for(const name in cut){
  const target=mask[name]&&!outside?1:0
  cut[name]=state.fresh?target:clamp(cut[name]+(target?1:-1)*dt/.36,0,1)
 }
 state.fresh=false
 // A vertical segment as we walk, a horizontal segment along the car
 // when seated. Projecting it in 3D keeps the street above the car intact.
 const span=t*(v.key==='coach'?30.7:v.half-.35)
 // A wall can still intercept the moving eye while rounding a corner.
 // Open a feathered sightline only while the actual shot remains blocked.
 const steering=state.steering
 const obscured=outside&&t===1&&!rideSightline(pose,v,b,metric.yaw)
 if(steering)steering.fade=clamp(steering.fade+(obscured?1:-1)*dt/.28,0,1)
 rideFrame={v,cut,focus:world(pose,anchor.x,anchor.z),t,
  obscured,fade:steering?.fade??0,radius,
  axis:[span*sin(pose.yaw),.59*(1-t),span*cos(pose.yaw),rise+anchor.y]}
 cameraAvatar={...world(pose,passenger.x,passenger.z),y:rise+(v.seated?v.seatFloor:v.floor),
  yaw:pose.yaw+(v.seated?0:player.yaw),clip:v.seated?'sit':walking?'walk':'idle',reference:base}
 avatarVisible=true
 cameraBlend=1;boomFraction=1;activeCameraRig=outside?(cinematic?'cinematic':'vehicle exterior'):'vehicle interior'
 return {...base,...world(v.car,eye.x,eye.z),y:rise+eye.y,yaw:v.car.yaw+yaw,pitch,zoom:state.zoom,cameraMetric:metric}
}

// Split only the occupied model, in its unrotated local coordinates. Body
// variants for the same route can be running beside each other. Leave the
// shared mesh and all the other instances intact.
function partitionCabin(batch,v){
 const parts={base:new Batch(),left:new Batch(),right:new Batch(),front:new Batch(),rear:new Batch(),roof:new Batch()}
 const p=batch.p
 for(let i=0;i<p.length;i+=9){
  const x=(p[i]+p[i+3]+p[i+6])/3,z=(p[i+2]+p[i+5]+p[i+8])/3
  const bottom=Math.min(p[i+1],p[i+4],p[i+7]),top=Math.max(p[i+1],p[i+4],p[i+7])
  const side=Math.min(Math.abs(p[i]),Math.abs(p[i+3]),Math.abs(p[i+6]))
  const end=Math.min(Math.abs(p[i+2]),Math.abs(p[i+5]),Math.abs(p[i+8]))
  let dest=parts.base
  // The suspended luggage racks run the length of the railway coach.
  // Hide them as a unit with the roof in an elevated aisle view.
  const rack=v.car.coach&&!v.car.mainline?bottom>2.59&&top<2.76&&side>.57&&end>2.3:
   (v.key==='coach'||v.car.mainline)&&bottom>3.48&&top<3.6&&side>.9&&end>8
  if(rack||bottom>=v.ceiling-.08)dest=parts.roof
  else if(top>v.floor+.04){
   if(Math.abs(z)>v.half-.53&&end>v.half-.53)dest=z>0?parts.front:parts.rear
   else if(Math.abs(x)>v.width-.14&&side>v.width-.14)dest=x>0?parts.right:parts.left
  }
  for(let j=i;j<i+9;j++)dest.p.push(p[j]),dest.c.push(batch.c[j])
  for(let j=i/3*2;j<i/3*2+6;j++)dest.uv.push(batch.uv[j])
 }
 return parts
}
function riderDraws(renderer){
 let source=null,draws=[]
 function release(){
  for(const part of draws)part.submit.dispose()
  source=null;draws=[]
 }
 function draw(batch,place){
  if(batch!==source){
   release()
   source=batch
   for(const [name,b] of Object.entries(partitionCabin(batch,rideFrame.v))){
    if(b.p.length)draws.push({name,submit:renderer.create(b)})
   }
  }
  for(const part of draws){
   const alpha=cabinOpacity(part.name)
   if(alpha>0)part.submit(place,part.name==='base'&&rideFrame.t<1,alpha)
  }
 }
 return {draw,release}
}
function cabinOpacity(name){
 const amount=rideFrame?.cut[name]??0
 return 1-amount*amount*(3-2*amount)
}
