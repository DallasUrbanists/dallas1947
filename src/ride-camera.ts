// Third-person passenger views live in the vehicle's rigid, physical frame.
// The first-person head and the pedestrian zoom never own either orbit.
let rideView=null,rideFrame=null
function vehicleCameraInfo(){
 if(aboard())return {car:train,half:7.2,width:1.22,floor:.84,seatFloor:1.355,ceiling:3,seated:mode==='seat',key:'pcc'}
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
 const rail=v.key==='coach'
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
 return rideView?.key==='coach'&&activeRideOrbit()===rideView.follow?maxTrainDistance:maxRideDistance
}
function rideDistanceMin(){
 const v=vehicleCameraInfo()
 return v&&outsideRide(v)?Math.ceil(v.half+1):1.5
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
 const yaw=angleToward(a.yaw,b.yaw+(cinematic?.33*sin(sec*.12):0),t)
 const radius=mix(a.radius,b.radius,t),pitch=mix(a.pitch,b.pitch,t)
 const back=radius*cos(pitch)
 const eye={x:anchor.x-back*sin(yaw),z:anchor.z-back*cos(yaw),y:anchor.y-radius*sin(pitch)}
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
 rideFrame={v,cut,focus:world(pose,anchor.x,anchor.z),t,
  axis:[span*sin(pose.yaw),.59*(1-t),span*cos(pose.yaw),anchor.y]}
 cameraAvatar={...world(pose,passenger.x,passenger.z),y:v.seated?v.seatFloor:v.floor,
  yaw:pose.yaw+(v.seated?0:player.yaw),clip:v.seated?'sit':walking?'walk':'idle',reference:base}
 avatarVisible=true
 cameraBlend=1;boomFraction=1;activeCameraRig=outside?(cinematic?'cinematic':'vehicle exterior'):'vehicle interior'
 return {...base,...world(v.car,eye.x,eye.z),y:eye.y,yaw:v.car.yaw+yaw,pitch,zoom:state.zoom,cameraMetric:metric}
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
  const rack=v.key==='coach'&&bottom>3.48&&top<3.6&&side>.9&&end>8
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
