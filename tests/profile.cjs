// Recording WebGL only. No GPU or UI timing is inferred from this script.
const assert=require('node:assert/strict')
module.exports=(state,stats,boot)=>{
 const mib=n=>+(n/1048576).toFixed(1)
 const start=stats()
 console.log('Packaged boot',JSON.stringify({ms:Math.round(boot),heapMiB:mib(start.heap),buffersMiB:mib(start.bytes)}))
 state("gameReady=true;activeDay=0;start(30000);setCameraMode('third')")
 const run=state(`(dt)=>{
   changeClock(dt);refresh(true)
   const cam=camera(.033)
   draw(sec,cam,train,travelers,traffic)
   updateHud(cam)
   return blink||mode==='intro'?null:mode
 }`)
 const names=['Downtown','East Dallas','White Rock Lake','Fair Park','Sam Houston Zephyr']
 for(const [i,name] of names.entries()){
  state("uiPrefs.quality='"+['medium','medium','low','high','medium'][i]+"'")
  if(i===4)state(`(()=>{
   const r=railRoutes.find(q=>q.name==='Sam Houston Zephyr'&&q.outgoing)
   meetCoach(r,0,0);placePassenger(r.platform);joinCar(openCar());crossing=null
   changeClock(riding.exitIn-90);refresh()
  })()`)
  else state("visitNeighborhood('"+name+"',placeStart(neighborhoodStops.find(s=>s[0]==='"+name+"')))")
  const first=performance.now()
  run(0)
  const coldMs=Math.round(performance.now()-first)
  for(let n=0;n<6;n++)run(.033)
  const a=stats(),times=[],count=80
  for(let n=0;n<count;n++){
   const start=performance.now(),mode=run(i===4?1:.033)
   times.push(performance.now()-start)
   assert.equal(mode,i===4?'local':'foot')
  }
  const b=stats()
  assert.equal(b.uploads-b.released,b.live)
  times.sort((a,b)=>a-b)
  console.log(name,JSON.stringify({coldMs,medianMs:+times[40].toFixed(2),p95Ms:+times[75].toFixed(2),maxMs:+times.at(-1).toFixed(2),
   calls:Math.round((b.calls-a.calls)/count),vertices:Math.round((b.vertices-a.vertices)/count),uploads:b.uploads-a.uploads,
   buffersMiB:mib(b.bytes),peakMiB:mib(b.peakBytes),heapMiB:mib(b.heap)}))
 }
}
