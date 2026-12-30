// One service identity and map marker per consist. Passenger cars have
// independent doors, seats, rider keys and municipal crossing instants.
const railRoutes=RAIL.routes.map((data,i)=>{
 const {k,names,legs,track}=data
 const incoming=RAIL.arms[legs[k-1]?.arm],outgoing=RAIL.arms[legs[k]?.arm]
 const points=(outgoing||incoming).points
 const p=localAlong(points,outgoing?0:incoming.end)
 const stops=names.map((name,j)=>({name,s:j,inside:j===k}))
 function berthAt(z){
  const platform=world(p,2.94,z+8.8),side=fromMetres(platform)
  return {...stops[k],name:'Union Terminal · Track '+(track+1),platform,yaw:p.yaw,sideX:side.x,sideZ:side.z}
 }
 stops[k]=berthAt(0)
 return {...data,stops,incoming,outgoing,points,platform:stops[k],rear:berthAt(-20.8),
  index:localRoutes.length+2+coachRoutes.length+i,line:data.op.toUpperCase(),destination:names.at(-1),
  kind:'rail',coach:true,mainline:true,through:true,inbound:data.back,
  half:9.96,truck:7.28,width:3.14,door:8.8,floor:1.242,capacity:20}
})
// Follow a matching lead for empty equipment entering or clearing the
// station. Keep the public distance and time origins at the platform.
for(const r of railRoutes)for(const a of [r.incoming,r.outgoing]){
 if(!a||a.travel)continue
 const opposite=equipmentArm(railRoutes,r.track,a.back)
 if(!opposite)continue
 const extension=opposite.points.flatMap(p=>{
  const delta=a.back?p.s:p.s-opposite.end
  if(!delta||Math.abs(delta)>800)return []
  const s=delta+(a.back?a.end:0)
  return [{...p,s,ref:s}]
 })
 a.travel=a.back?a.points.concat(extension):extension.concat(a.points)
}
const scheduledRoutes=[...coachRoutes,...railRoutes]
function appendTrain(out,r,a,elapsed,scale){
 const forward=out.at(-1)
 forward.platform=r.platform
 if(r.family==='motor')return
 const s=forward.s-20.8,p=localAlong(a.travel||a.points,s),door=fromMetres(world(p,1.57,r.door))
 const edge=!forward.empty&&a.crossings.find(c=>c.exit&&c.s>=s)
 if(edge&&edge.rearTime==null){
  let lo=edge.time,hi=a.duration
  for(let i=0;i<32;i++){
   const t=(lo+hi)/2
   if(coachStation(a,t)<edge.s+20.8)lo=t
   else hi=t
  }
  edge.rearTime=hi
 }
 out.push({...forward,...fromMetres(p),yaw:p.yaw,s,key:forward.key+'-2',rearCar:true,
  edge,exitIn:edge?(edge.rearTime-elapsed)*scale:Infinity,platform:r.rear,
  sideX:r.rear.sideX,sideZ:r.rear.sideZ,doorX:door.x,doorZ:door.z})
}
function powerUnits(v){
 if(!v.mainline||v.rearCar)return []
 const r=operatingLine(v.route)
 if(r.family==='motor')return []
 const unit=(part,z,truck,half)=>{
  const vehicle={...v,s:v.s+z,truck,half,part:part+r.name}
  if(relief.active)assignVehicleLevels([vehicle])
  return vehicle
 }
 if(!r.spec)return [unit('engine',20.8,7.28,10)]
 const length=r.spec[5]
 return [unit('tender',10.55+length/2,length*.32,length/2),unit('engine',19+length,5.42,8.1)]
}
function island(p){
 const i=Math.round((-146.95-p.x)/12.4)
 if(i<0||i>4||p.z< -282.5||p.z> -191.5)return -1
 const x=Math.abs(p.x+146.95+i*12.4)
 if(x>1.88||x<1.2&&p.z>midwayZ-2.05&&p.z<midwayZ+10.12)return -1
 if(x<.5&&Math.abs(p.z+237)<=40.5&&Math.abs(mod(p.z+241,8)-4)<.5)return -1
 return i
}
function platformBoard(){
 const day=activeDay
 const list=railRoutes.map(r=>{
  const d=r.days[day],time=mod(d.starts[0]+d.byTrip[0][r.k],86400)
  return {r,time,wait:mod(time-sec,86400)}
 }).sort((a,b)=>a.wait-b.wait)
 $('contents').innerHTML='<div class="uiSub">Union Terminal · '+clock(sec,false)+' · '+dayLabel[day]+'</div><p>Take the midway to a platform. The clock keeps its current time.</p>'+
  '<button class="chip" id="railSchedule">Choose train and time</button><div class="railGates">'+
  Array.from({length:9},(_,i)=>{
   const next=list.find(x=>x.r.track===i)
   return '<button class="chip" id="gate'+i+'"><strong>Track '+(i+1)+'</strong><span>'+(next?next.r.name+' · '+(next.r.outgoing?'To '+next.r.destination:'From '+next.r.names[0])+' · '+clock(next.time,false):'Terminal ride')+'</span></button>'
  }).join('')+'</div>'
 $('railSchedule').onclick=()=>show('railroads')
 for(let i=0;i<9;i++)$('gate'+i).onclick=()=>{
  if(i)placePassenger(railRoutes.find(r=>r.track===i).platform)
  else atTerminal()
  resetCameraRig();resume()
 }
}
