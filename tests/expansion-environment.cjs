// Exercise the embedded production code. This is a recording renderer,
// not a GPU benchmark. Reject gaps even when no browser is available.
module.exports=state=>{
 const result=state(`(()=>{
  function check(ok,name){if(!ok)throw new Error('Neighborhood check: '+name)}
  const prior=uiPrefs.quality,cam=cameraSettings.mode
  let made=0,removed=0,vertices=0,starts=0,visits=0
  start(36000)
  const saved=sec
  check(DALLAS_RINGS.length===7&&TERRAIN.streets.length===environment.mapWays.length,'Atlas network')
  check(environment.blocks.filter(a=>a.shell===4).length===3,'airfield')
  let platforms=0
  for(const r of cityLines)for(const s of r.stops){
   const p=s.platform
   if(!p||!beyondSurvey(fromMetres(p)))continue
   check(!environment.solid(p)&&!environment.wet(p),r.line+' '+s.name+' platform')
   platforms++
  }
  const test=streamNeighborhoods({create(g){
   check(g.p.every(Number.isFinite)&&g.c.every(Number.isFinite)&&g.p.length===g.c.length,'finite vertices')
   vertices+=g.p.length/3;made++
   const draw=()=>{}
   draw.dispose=()=>removed++
   return draw
  }})
  uiPrefs.quality='low'
  for(const t of neighborhoodStops){
   const s=placeStart(t)
   check(s,'missing '+t[0])
   visitNeighborhood(t[0],s)
   const p=metres(s)
   check(mode==='foot'&&sec===saved&&cityStep(player)&&!environment.solid(p)&&!environment.wet(p)&&!environment.rail(p,1.5),t[0]+' start')
   const scene=atlasScene()
   check(scene.citywide&&scene.canVisit&&scene.ways.length===TERRAIN.streets.length&&dist(atlasSurvey(scene.center),p)<.25,t[0]+' map')
   for(const view of ['third','first']){
    setCameraMode(view)
    const q=camera(.04)
    check(Number.isFinite(q.x+q.y+q.z+q.yaw),t[0]+' camera')
   }
   savePosition()
   const restored=readPosition()
   check(restored&&dist(restored.p,s)<.01&&restored.sec===sec,t[0]+' save')
   keys.add('w');move(.05);keys.clear()
   check(dist(metres(player),p)>.001&&dist(metres(player),p)<.5,t[0]+' movement')
   starts++
   if([0,1,3,8,12,16,17].includes(starts-1)){
    test(p)
    const n=made
    test(p);check(made===n,t[0]+' cache')
    visits++
   }
  }
  for(const quality of ['medium','high']){
   uiPrefs.quality=quality
   test(metres(placeStart(neighborhoodStops[8])));visits++
  }
  check(removed>0&&vertices>0,'eviction')
  const lake=environment.grounds.find(q=>q.name==='Kidd Springs lake')
  check(environment.wet(lake)&&!environment.land(lake),'deep water')
  const bank=walkingArrival(lake)
  check(bank&&!environment.wet(metres(bank)),'bank destination')
  visitNeighborhood(lake.name,bank)
  check(dist(player,bank)<.01&&cityStep(bank),'bank access')
  check(!walkingArrival({x:80000,z:80000}),'outside Dallas')
  const hangar=environment.blocks.find(q=>q.shell===4)
  check(!environment.land(hangar),'hangar intrusion')
  const sample=environment.cell(3235,1384)
  const a=JSON.stringify(environment.plots(sample))
  sample.plots=null
  check(a===JSON.stringify(environment.plots(sample)),'stable lot order')
  uiPrefs.quality=prior;setCameraMode(cam)
  return {starts,platforms,visits,made,removed,vertices,streets:TERRAIN.streets.length,blocks:environment.blocks.length,
   grounds:environment.grounds.length,channels:TERRAIN.streams.length,rails:TERRAIN.railways.length}
 })()`)
 console.log('Citywide environment',result)
}
