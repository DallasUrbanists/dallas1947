// Background vehicles are counter-seeded by trip, not accumulated frame to frame.
let occupancy=new Map(),lastFleet=null
const spotKey=(x,z)=>Math.floor(x/18)*10000+Math.floor(z/18)
function boxesOverlap(a,b,pad=.08){
 if(!sameLevel(a,b))return false
 if(Math.abs(a.x-b.x)>a.l+b.l+pad+2||Math.abs(a.z-b.z)>a.l+b.l+pad+2)return false
 for(const e of [a,b]){
   let n=e===a?b:a,delta=local(e,n),u=Math.abs(cos(e.yaw-n.yaw)),v=Math.abs(sin(e.yaw-n.yaw))
   if(Math.abs(delta.x)>e.w+u*n.w+v*n.l+pad||Math.abs(delta.z)>e.l+v*n.w+u*n.l+pad)return false
 }
 return true
}
function occupy(a,force=false){
 let k=spotKey(a.x,a.z)
 if(!force&&occupancy.get(k)?.some(b=>boxesOverlap(a,b)))return false
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   let id=k+10000*i+j,b=occupancy.get(id)
   if(b)b.push(a);else occupancy.set(id,[a])
 }
 return true
}
function blockedByTransport(p){
 if(traffic!==lastFleet)return false
 let q=metres(p),l=occupancy.get(spotKey(q.x,q.z))
 if(!l)return false
 for(let b of l){
  if(b.boarding||!sameLevel(b,p))continue
  if(Math.abs(q.x-b.x)+Math.abs(q.z-b.z)>b.w+b.l+5)continue
  let pt=local(b,q)
  if(Math.abs(pt.x)<b.w+.21&&Math.abs(pt.z)<b.l+.24)return true
 }
 return false
}
const hash01=k=>mod(Math.imul((k+43193)^((k+999)<<11),1597334677)>>>0,10007)/10007
const bays=[]
function curbFurniture(g){
 bays.length=0;fixtures.length=0;obstacleBuckets.clear()
 lampSites.forEach(a=>registerFixture(a,.49))
 for(let b of benches)for(let i of [-.82,0,.82])registerFixture(world(b,i,0),.66)
 if(typeof motorFixtures==='function')motorFixtures(g)
 g.set()
 let serial=0
 for(let [id,a] of Object.entries(STREET.segments) as any){
   if(!a.active)continue
   let [dir,i,j]=id.split('/'),h=dir==='H',k=serial++
   if(j<-3||j>3||i>13)continue
   for(let side of [-1,1]){
     const left=side<0,c=left?a.cl:a.cr,use=left?a.parkL:a.parkR
     const origin={x:i*88,z:j*88,yaw:h?PI/2:0}
     if(k%3===0&&side<0){
      let u=world(origin,-8.32,21)
      registerFixture(u,.46);g.set(u.x,u.z,origin.yaw);g.pole(0,.15,0,.153,.65,'913b28',7);g.pole(0,.8,0,.19,.14,'6c3726',7,.08)
      g.block(0,.574,0,.48,.16,.145,'af7550')
     }
     if(use==='none'||use==='transit'||c<6.52)continue
     for(let d of [19,40,48,66]){
       let p=world(origin,side*(3+4.7*(c-4.23)/(c-3)),d)
       if(platforms.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<12)||localRoutes.some(r=>r.stops.some(q=>Math.hypot(p.x-q.sideX,p.z-q.sideZ)<16)))continue
       const key=bays.length+1
       const bay={...p,yaw:origin.yaw+(left?PI:0),use,key,offset:Math.floor(1170*hash01(key))}
       bays.push({...bay,pose:poseM(bay)})
     }
   }
 }
 g.set()
}
// A frame outside Downtown still advances *all* scheduled services. Only
// local collision bodies and Downtown-only extras depend on proximity.
// Explicit seeks and placement queries use the complete reference pass.
function streetFlow(t,focus=null){
 const outside=focus&&(focus.x< -540||focus.x>1480||focus.z< -670||focus.z>610)
 occupancy.clear();traffic=[];lastFleet=traffic
 for(let a of [train,...services,...regional])if(a.kind!=='person'){
   if(focus&&(Math.abs(a.x-focus.x)>275||Math.abs(a.z-focus.z)>275)&&
      (outside||a.x< -270||a.x>1290||a.z>407||a.z< -470))continue
   if(!focus&&a.kind==='tram'&&dist(a,player)>150&&dist(a,riding||player)>150&&(a.x< -170||a.x>1210||a.z>340||a.z< -400))continue
   for(const unit of powerUnits(a))occupy({...poseM(unit),...surfaceTag(unit),w:1.55,l:unit.half},true)
   const b=poseM(a)
   occupy({...b,...surfaceTag(a),w:a.width/2||a.halfW||1.26,l:a.half||a.halfL||7.25},true)
   if(a.open){
    const p=world(b,3.9,a.door===undefined?5.7:a.door)
    occupy({...p,...surfaceTag(a),yaw:b.yaw,w:2.48,l:1.64,boarding:true},true)
   }
 }
 if(outside){travelers=[];return}
 for(let b of bays){
  let wave=mod(t+b.offset,1170),d=weekendDemand(t,activeDay,b.x,b.z)
  const loading=b.use==='loading',duration=loading?320:879
  if(wave>=duration||hash01(b.key+Math.floor((t+b.offset)/1170)*777)>(loading?d.freight:d.car)*.72+.18)continue
  let turn=Math.max(0,1-Math.min(wave,duration-wave)/6),m=b.pose,p=world(m,-1.9*turn,turn*(wave<50?-5:5))
  m={...p,yaw:m.yaw+Math.sin(turn*PI)*.39*(wave<50?1:-1)}
  if(occupy({...m,w:1.018,l:loading?2.73:2.34})){
    traffic.push({...fromMetres(m),yaw:m.yaw,key:loading?6:b.use==='taxi'?5:b.key%5,parked:true,bayKey:b.key,parkedAge:wave,parkedDuration:duration})
  }
 }
 function offer(p){
   const a=poseM(p),w=p.key===7?.38:p.key===6?1.07:1.02,l=p.key===7?.99:p.key===6?2.74:2.35
   if(!occupy({...a,w,l}))return false
   traffic.push(p);return true
 }
 if(typeof streetMotors==='function')streetMotors(t,activeDay,offer)
 else for(let p of automobiles(t))offer(p)
 plazaWalk(t,focus)
}
