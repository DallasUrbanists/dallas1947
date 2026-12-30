const assert=require('node:assert/strict')
module.exports=state=>{
 const get=body=>JSON.parse(state('JSON.stringify((()=>{'+body+'})())'))
 const flat=get(`
  gameReady=true;start(36000)
  player={...mainAkardStart}
  const eye=eyeCamera()
  return [metres(player),eye.y,avatarFor(eye).y,openPoint(player),poseM(train)]
 `)
 assert.deepEqual(flat.slice(0,4),[{x:697.1448,z:94.05716744186047},1.7859999999999998,.155,true])
 assert.deepEqual(flat[4].front,{x:38.57267583665504,z:2.1,yaw:-Math.PI/2})
 const results=get(`
 const check=(pass,name)=>{if(!pass)throw Error(name)}
 const close=(a,b)=>Math.abs(a-b)<1e-5
 const center={x:3492,z:-4700}
 const point=(dx=0,dz=0)=>({x:center.x+dx,z:center.z+dz})
 const place=(id,dx=0,dz=0)=>({...fromMetres(point(dx,dz)),surface:id,yaw:0,pitch:0})
 const config=()=>JSON.parse(JSON.stringify(ELEVATION_DATA))
 const rejected=(fn,reason)=>{
  const d=config();fn(d)
  let caught=false
  try{elevationModel(d)}catch(e){caught=e.message.includes(reason)}
  check(caught,'Expected '+reason)
 }
 rejected(d=>d.surfaces[1].profile[0][1]=1,'Disconnected grade')
 rejected(d=>d.surfaces[0].profile[0][1]=1,'Ground seam')
 rejected(d=>d.surfaces[0].profile.reverse(),'Invalid elevation strip')
 rejected(d=>d.surfaces[0].observations=[{value:1,unit:'ft',source:'test',datum:'unknown',uncertainty:1}],'datum')
 rejected(d=>d.entrances[0].access='walk','threshold')
 const banked=config()
 banked.surfaces[1].crossfall=.02
 check(close(elevationModel(banked).at(point(4),'deck'),4.58),'crossfall')
 check(!relief.support(center,'cut'),'ground patch is not a second walking level')
 check(!relief.step(point(-7,30),point(7,30),'ground',6),'cannot skip obstruction')
 check(close(relief.entrances.get('door').rise,.15),'door step')
 check(relief.choices(center).length===2,'both surfaces at crossing')
 check(!relief.support(center,'ground',5.51)&&relief.support(center,'ground',5.49),'underside clearance')
 check(!relief.free(center,3.6,.4)&&relief.free(center,4.5,1.85),'solid deck')
 check(!relief.step(point(4.9,0),point(5.1,0),'deck'),'false turn')
 check(!relief.support(point(20,0),'deck'),'off deck')
 const base=new Batch();groundTile(base,3492,-4700,400,400,-.036,'89905e')
 check(base.p.length===4*18,'ground cutout')
 for(let i=0;i<base.p.length;i+=9){
  const xs=[0,3,6].map(j=>base.p[i+j]),zs=[0,3,6].map(j=>base.p[i+j+2])
  check(Math.max(...xs)<=3402||Math.min(...xs)>=3582||Math.max(...zs)<=-4718||Math.min(...zs)>=-4682,'plane overlaps excavation')
 }
 const mesh=reliefMesh(relief)
 check(mesh.p.every(Number.isFinite)&&mesh.p.length>100,'surface mesh')
 const flat=elevationModel({...config(),surfaces:[],entrances:[]})
 check(flat.at(center)===0&&flat.choices(center).length===1,'flat default')
 const car=sedan(0),tram=buildTram(),pose={...center,yaw:PI/2}
 const clearance=vehicleClearance(relief,pose,'ground',tram)
 check(close(clearance.margin,5.5-bodyEnvelope(tram).top),'mesh-derived clearance')
 const low=config();low.surfaces[1].thickness=4.2
 const short=elevationModel(low)
 const hit=vehicleClearance(short,{...point(9,0),yaw:PI/2},'ground',tram)
 check(!hit.clear&&hit.obstruction==='deck','front of car under low deck')
 check(vehicleClearance(short,pose,'ground',car).clear,'car should fit')
 check(vehiclePlacement({surface:'deck'},pose,car)[1]===4.5,'upper vehicle placement')
 check(vehiclePlacement({},pose,car)[1]===-2,'lower vehicle placement')
 const vehicle={...place('ground'),line:'fixture'}
 assignVehicleLevels([vehicle])
 check(vehicle.surface==='deck','assigned vehicle')
 // Traverse each complete profile in both directions, including its end joins.
 for(const upper of [false,true])for(const sign of [1,-1]){
  let prior=0,priorEye
  for(let i=-91;i<=91;i+=.25){
   const p=upper?point(0,i*sign):point(i*sign,0)
   if(i===-91)player={...fromMetres(p),yaw:0,pitch:0}
   else{
    const dest=fromMetres(p)
    check(cityStep(dest),'blocked at '+i+' upper='+upper+' sign='+sign)
    Object.assign(player,dest)
   }
   const y=surfaceRise(player)
   const eye=eyeCamera().y
   check(priorEye===undefined||Math.abs(eye-priorEye)<.04,'eye jump at '+i)
   priorEye=eye
   check(Math.abs(y-prior)<.04,'height jump')
   if(!i)check(close(y,upper?4.5:-2),'midpoint')
   prior=y
  }
  check(surfaceOf(player)==='ground','rejoin ground')
 }
 for(const id of ['ground','deck']){
  const y=id==='deck'?4.5:-2
  const spot=walkingArrival(center,0,id)
  check(spot&&dist(metres(spot),center)<.01,'map arrival '+id)
  player=spot;mode='foot';walking=false
  check(openPoint(player),'walkable '+id)
  check(close(eyeCamera().y,y+1.636),'eye '+id+' '+eyeCamera().y)
  for(const view of ['third','first']){
   cameraSettings.mode=view;resetCameraRig()
   const cam=camera(.016)
   check(relief.free(projectedCamera(cam,train),cam.y-.1,.2),'camera collision '+view)
   if(view==='third')check(close(cameraAvatar.y,y),'avatar')
  }
  savePosition()
  const saved=readPosition()
  player={...mainAkardStart}
  check(saved&&restorePosition(saved)&&surfaceOf(player)===id&&close(surfaceRise(player),y),'save '+id)
  check(!restorePosition({...saved,level:'missing'}),'reject missing surface')
  check(atlasScene().surface===id,'map level')
  const z=metres(player).z
  keys.add('w');move(.04);keys.clear()
  check(metres(player).z>z&&surfaceOf(player)===id,'walking level')
 }
 const v={...place('deck'),route:0,key:'test',kind:'tram',half:7,width:2.5,floor:.84,
  stop:operatingLine(0).stops.findIndex(s=>s.inside!==false),open:true,final:false,left:5,door:5,sideX:place('deck').x,sideZ:place('deck').z}
 services=[v];player=place('ground')
 check(!openCar(),'cannot board from below')
 player=place('deck')
 check(openCar()===v,'upper boarding')
 traffic=lastFleet=[];occupancy.clear()
 occupy({...center,yaw:0,l:7,w:1.2,surface:'deck'})
 check(blockedByTransport(player)&&!blockedByTransport(place('ground')),'occupancy levels')
 occupancy.clear()
 cameraSettings.mode='first';joinCar(v)
 check(mode==='local'&&close(eyeCamera().y,4.5+.84+1.6),'rider eye')
 crossing=null;savePosition()
 const saved=readPosition()
 check(saved&&restorePosition(saved)&&riding===v,'rider restore')
 // A seated vehicle and its first-person passenger cross the entire span.
 v.line='fixture';satDown=true
 let lastY=0
 for(let dz=-91;dz<=91;dz+=.5){
  Object.assign(v,fromMetres(point(0,dz)))
  assignVehicleLevels([v])
  const y=vehiclePlacement(v,poseM(v),tram)[1]
  check(close(eyeCamera().y,y+v.floor+1.15)&&Math.abs(y-lastY)<.055,'moving rider '+dz)
  if(!dz)check(close(y,4.5)&&surfaceOf(v)==='deck','riding above crossing')
  lastY=y
 }
 check(surfaceOf(v)==='ground','vehicle leaves deck')
 check(clearanceWarnings.size===0,'false obstruction on a connected ramp')
 Object.assign(v,place('deck'));satDown=false
 cameraSettings.mode='third';resetCameraRig()
 const eye=camera(.016)
 check(eye.y>4.5&&cameraAvatar.y>4.5,'rider orbit')
 v.platform={...v,name:'Upper platform'}
 stepDown()
 check(mode==='foot'&&surfaceOf(player)==='deck'&&close(surfaceRise(player),4.5),'step down')
 return {flat:flat.at(center),levels:relief.choices(center),tramHeight:bodyEnvelope(tram).top,
  margin:clearance.margin,lowDeckMargin:hit.margin,triangles:mesh.p.length/9}
 `)
 console.log('Elevation tests passed',results)
}



