// Exercise the built game with the exact records distributed to the Atlas.
const assert=require('node:assert/strict'),fs=require('node:fs')
module.exports=state=>{
 const html=fs.readFileSync('atlas/index.html','utf8')
 const get=key=>JSON.parse(html.split('const '+key+'=')[1].split(';\n')[0])
 const u=get('unionRegister'),reg=get('railRegister')
 assert.deepEqual(reg.limits.find(x=>x.id==='ST-001'),u.limits)
 assert.deepEqual(reg.ledger['geo-union'].slice(132,142),[...Array(5).fill('RR-003'),...Array(4).fill('ST-001'),'RR-004-M001'])
 assert.equal(get('buildings').filter(b=>b.key===u.facilities[0].building).length,1)
 assert.equal(u.tracks.length,10)
 assert.equal(u.platforms.length,5)
 assert.equal(u.calls.length,43)
 assert.equal(new Set(u.calls.map(c=>c.id)).size,22)
 assert.equal(Object.keys(u.connections).length,54)
 const links=new Set(reg.lines.flatMap(r=>r.parts.map(p=>r.id+'/'+p.suffix)))
 for(const a of Object.values(u.connections))assert(links.has(a.link)&&a.offset<.05,a.link)
 const {facilityScope,checkSouth}=require('../atlas/facility-audit.mjs')
 assert.throws(()=>facilityScope(u,'Union Terminal'),/Choose/)
 assert.throws(()=>facilityScope(u,'YD-001-T010'),/No such track/)
 assert.equal(facilityScope(u,'ST-001/T008').records[0].platform,5)
 const yard=facilityScope(u,'YD-001')
 assert.equal(yard.services.length,22)
 assert(yard.records.every(t=>t.responsible==='ST-001'))
 assert.equal(u.freight.tracks.length,2)
 const south=checkSouth(u,state('RAIL'),reg,state('atlasFeet'))
 assert.equal(south.arms,32)
 // The southern reference line is generalized. Guard the measured
 // spread at its first control and where the train paths converge.
 assert(south.controls[0].maxFeet<143&&south.controls[4].maxFeet<13)
 console.log('South approach (ft)',south.controls[0],south.controls[4])
 const edges=new Set()
 for(const r of reg.lines)for(const p of r.parts)for(let i=1;i<p.path.length;i++){
  edges.add([String(p.path[i-1]),String(p.path[i])].sort().join('|'))
 }
 const baseline=edges.size
 for(const t of u.tracks){
  assert.equal(t.responsible,'ST-001')
  assert.equal(t.record,'ST-001-'+t.id)
  for(let i=1;i<t.path.length;i++){
   const key=[String(t.path[i-1]),String(t.path[i])].sort().join('|')
   assert(!edges.has(key))
   edges.add(key)
  }
 }
 assert.equal(edges.size-baseline,1550)
 const result=state(`(()=>{
  gameReady=true
  start(36000)
  const u=${JSON.stringify(u)}
  const check=(ok,...msg)=>{if(!ok)throw Error(msg.join(' '))}
  const count={transfers:0,berths:0,position:0,clear:0,through:0}
  for(const t of u.tracks){
   for(const [i,p] of t.path.entries()){
    const z=terminalPlan.north-i*2,xy=atlasFeet({x:trackX(z)+terminalRail(t.number-1),z})
    check(Math.hypot(xy[0]-p[0],xy[1]-p[1])<.001,'plan drift',t.id)
   }
  }
  for(const p of u.platforms){
   for(const track of p.tracks)check(u.tracks[track-1].platform===p.number,'face',track)
   for(let i=0;i<9;i++){
    player={x:p.x+1.55,z:midwayZ,yaw:0,pitch:0}
    check(openPoint(player)&&action()==='Change platforms','midway',p.number,action())
    const before=sec
    platformBoard()
    $('gate'+i).onclick()
    check(sec===before&&openPoint(player)&&island(player)+1===u.tracks[i].platform,'transfer',p.number,i)
    count.transfers++
   }
  }
  for(const [i,r] of railRoutes.entries()){
   const c=u.calls[i],d=r.days[2],at=d.starts[0]+d.byTrip[0][r.k]
   check(c.id===r.id&&c.track===r.track+1&&c.back===r.back&&c.times[2]===at,'run',i)
   for(const q of r.family==='motor'?[r.platform]:[r.platform,r.rear]){
    placePassenger(q)
    check(island(player)+1===u.tracks[r.track].platform&&openPoint(player),'boarding',r.name)
    count.berths++
   }
   if(!c.move){check(r.incoming&&r.outgoing,'through');count.through++;continue}
   const m=c.move,enter=m.kind==='Position'
   check(RAIL.arms[m.arm]===equipmentArm(railRoutes,r.track,!enter),'equipment arm',i)
   const trace=u.movements[m.arm]
   check(trace.length>1,'missing trace')
   const end=trace[enter?trace.length-1:0]
   const berthPoint=atlasFeet({x:trackX(-237)+terminalRail(r.track),z:-237})
   check(Math.hypot(end[0]-berthPoint[0],end[1]-berthPoint[1])<.001,'trace end')
   let previous
   for(let t=m.start+1;t<m.end;t++){
    const v=coachTraffic(mod(at+t,86400),2,[r]).find(v=>!v.rearCar)
    check(v?.empty&&!v.open&&v.load===0,'empty',r.name,t)
    const point=poseM(v)
    if(previous)check(dist(point,previous)<6.5,'movement gap',r.name,t)
    previous=point
   }
   if(enter)count.position++
   else count.clear++
  }
  return count
 })()`)
 assert.deepEqual({...result},{transfers:45,berths:84,position:11,clear:11,through:21})
 console.log('Union Terminal',u.revision,result)
}
