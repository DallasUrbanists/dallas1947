// Identical absolute camera poses above the deck on both builds. Recording
// WebGL records submitted geometry and allocations, not GPU execution.
const spec=require('../model/elevations.json').valley
module.exports=(state,stats)=>{
 state("gameReady=true;activeDay=0;start(43200);setCameraMode('first')")
 const run=state(`(q)=>{
  player={...fromMetres(q),surface:typeof relief.valley==='object'&&relief.valley?.onDeck(q)?relief.valley.deck:'ground',yaw:q.yaw,pitch:-.16}
  avatarYaw=q.yaw
  const cam={...camera(.033),y:1.8}
  draw(sec,cam,train,travelers,traffic)
 }`)
 const {x,z,yaw}=spec.origin
 const path=Array.from({length:80},(_,i)=>{
  const s=-310+i*12.25
  return {x:x+Math.sin(yaw)*s+Math.cos(yaw)*8,z:z+Math.cos(yaw)*s-Math.sin(yaw)*8,yaw}
 })
 path.forEach(run)
 const start=stats(),times=[]
 for(let j=0;j<3;j++)for(const pose of path){
  const t=performance.now()
  run(pose)
  times.push(performance.now()-t)
 }
 times.sort((a,b)=>a-b)
 const end=stats(),mib=n=>+(n/1048576).toFixed(2)
 console.log('Trinity recording WebGL',JSON.stringify({frames:times.length,medianMs:+times[120].toFixed(3),p95Ms:+times[227].toFixed(3),peakMiB:mib(end.peakBytes),buffersMiB:mib(end.bytes),vertices:Math.round((end.vertices-start.vertices)/times.length)}))
}
