// Offline simulation checks. Exercise static clearances first, then traffic
// independently so a passing car can't change a sidewalk measurement.
module.exports=state=>{
 const result=JSON.parse(state(`(()=>{
 const assert=(test,reason)=>{if(!test)throw Error(reason)}
 gameReady=true;start(36000)
 occupancy.clear();traffic=lastFleet=[];services=[];regional=[]
 train=transit(originTime+1)
 // The longest continuous band clear of walls, player collisions and
 // fixture envelopes. Sample at one-inch intervals on each full sidewalk.
 const readings={}
 for(const [id,j] of [['RD-001-S003',1],['RD-002-S003',0],['RD-003-S003',2]]){
  const g=STREET.segments['H/1/'+j],origin=STREET.x[1],z=STREET.z[j]
  const stations=[.25,.5,.75].map(t=>origin+(STREET.x[2]-origin)*t)
  for(const d of [29,59])stations.push(metres({x:88+d,z:z===0?8.34:j*88+8.34}).x)
  readings[id]=stations.sort((a,b)=>a-b).map(x=>{
   const clear=[1,-1].map(sign=>{
    const c=sign===1?g.cl:g.cr,w=(sign===1?g.pl:g.pr)-c
    let best=0,run=0
    for(let n=0;n<Math.round(w/.0254);n++){
     const m={x,z:z+sign*(c+(n+.5)*.0254)}
     const blocked=obstacleBuckets.get(spotKey(m.x,m.z))?.some(p=>Math.abs(p.x-x)<p.r&&Math.abs(p.z-m.z)<p.r)
     run=!blocked&&openPoint(fromMetres(m))?run+1:0
     best=Math.max(best,run)
    }
    assert(best>0,'No walking band at '+id)
    return Math.round(best/12*100)/100
   })
   return {at:Math.round((x-origin)/.3048*100)/100,clear}
  })
 }
 let samples=0
 function walk(x,z,u,v){
  const steps=Math.ceil(Math.hypot(u-x,v-z)/.125)
  player={x,z,yaw:Math.atan2(u-x,v-z),pitch:0}
  for(let i=0;i<=steps;i++){
   const dest={x:mix(x,u,i/steps),z:mix(z,v,i/steps)}
   assert(cityStep(dest),'Blocked path at '+JSON.stringify(dest))
   Object.assign(player,dest)
   assert(Number.isFinite(eyeCamera().y),'Invalid camera')
   samples++
  }
 }
 // Main, Commerce and Elm. Follow both sidewalk corridors between the
 // inside corners and cross each end, clear of the through vehicle lanes.
 for(const z of [88,0,176]){
  walk(98,z+9.7,166,z+9.7)
  walk(166,z+9.7,166,z-9.7)
  walk(166,z-9.7,98,z-9.7)
  walk(98,z-9.7,98,z+9.7)
 }
 // Phase 09. Walk Jackson continuously in both directions, including
 // the cross streets. Test the actual through motor paths in metre space.
 walk(-88,-88+9.7,13*88,-88+9.7)
 walk(13*88,-88-9.7,-88,-88-9.7)
 let jackson=0
 for(const sign of [-1,1]){
  const route=motorWays.find(r=>r.name==='H-1/'+sign)
  const covered=new Set()
  for(let s=0;s<route.length;s+=.5){
   const p=motorPoint(route,s)
   if(p.x< -88||p.x>=13*88)continue
   const i=Math.floor(p.x/88),g=STREET.segments['H/'+i+'/-1']
   assert(g.active,'Inactive Jackson piece '+i)
   const m=metres(p)
   const clearance=(sign===1?g.cr:g.cl)-Math.abs(m.z-STREET.z[-1])-1
   assert(clearance>0,'Jackson vehicle outside pavement '+i)
   covered.add(i)
   jackson++
  }
  assert(covered.size===14,'Incomplete Jackson traversal '+sign)
 }
 walk(18.4,10,18.4,14)
 assert(inStore(player),'Skillern entrance')
 walk(18.4,14,18.4,10)
 assert(!inStore(player),'Skillern exit')
 // Actual floor and wall geometry at the accessible threshold.
 const room=new Batch()
 buildStore(room,Object.fromEntries(['front','awning','west','back','east','upper'].map(k=>[k,new Batch()])))
 let floor=false
 for(let i=0;i<room.p.length;i+=3){
  if(room.p[i+1]===.155&&Math.abs(room.p[i]-12)<.001&&Math.abs(room.p[i+2]-12)<.001)floor=true
 }
 assert(floor,'Missing or buried shop floor')
 for(const cell of ['B3W','C3W']){
  const [l,b,r,t]=PARCELS.frames[cell]
  const [i,j]=PARCELS.cells[cell]
  for(const site of SECTIONS[cell]){
   for(const [x,z] of site.p)assert(x>=l-.001&&x<=r+.001&&z>=b-.001&&z<=t+.001,'Outside parcel '+site.id)
   if(site.id.includes('-P')){
    assert(site.edges.some(e=>e[4]<=.15),'Floating wall '+site.id)
    for(const [x,z] of site.p)assert(Math.abs(metres({x,z}).z-STREET.z[1])>7.93,'Intruding wall '+site.id)
   }
  }
  // Check shell interiors, excluding coincident edges shared by tenants.
  function inside([x,z],ring){
   let ok=false
   for(let k=0,h=ring.length-1;k<ring.length;h=k++){
    const [a,c]=ring[k],[u,v]=ring[h]
    if((c>z)!==(v>z)&&x<a+(u-a)*(z-c)/(v-c))ok=!ok
   }
   return ok
  }
  const rings=SECTIONS[cell].filter(s=>s.id.includes('-P')).map(s=>s.p)
  for(let x=l+.07;x<r;x+=.25)for(let z=b+.07;z<t;z+=.25)
   assert(rings.filter(r=>inside([x,z],r)).length<2,'Overlap in '+cell+' at '+x+','+z)
 }
 const turn=motorWays.find(t=>t.name==='Market to Main')
 assert(turn.turn&&turn.gates.some(g=>g.junction.join()==='1,1'),'Market turn or signal missing')
 let turns=0
 for(let s=0;s<turn.length;s+=.2){
  const p=motorPoint(turn,s)
  if(p.z<70||p.x>110)continue
  for(const d of [-1,1])for(const u of [-2,2])assert(curb(world(p,d,u))<7.7,'Cab crosses curb')
  turns++
 }
 assert(turns>40,'Cab turn missing')
 const id=stops.indexOf('Main & Market')
 let tracks=0
 for(const e of service.filter(e=>e.i===id)){
  train=transit(originTime+e.at+2)
  player={...platforms[id],yaw:0,pitch:0}
  assert(train.open&&canBoard(),'Missed Market stop')
  const profile=fleetProfile(-1)
  for(let s=830;s<875;s+=.25){
   const ref=localAlong(profile,fleetStation(profile,s))
   const pose=poseM({...train,s})
   assert(Math.abs(pose.z-ref.z)<.02&&Math.abs(pose.z-STREET.z[1]-2.1)<.02,'Displaced 620 track')
   tracks++
  }
 }
 assert(tracks===360,'Both directions required')
 return JSON.stringify({samples,turns,tracks,jackson,readings})
})()`))
 const file='atlas/placement-samples.json'
 if(process.argv.includes('--write-samples'))require('node:fs').writeFileSync(file,JSON.stringify(result.readings,null,2)+'\n')
 else require('node:assert/strict').deepEqual(result.readings,require('../'+file))
 delete result.readings
 console.log('Placement pilot passed',result)
}
