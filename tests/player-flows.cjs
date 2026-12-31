// Cumulative UI regression. Exercise the packaged event handlers without a
// physical browser. Focus geometry and animation are covered in manual review.
const assert=require('node:assert/strict')
module.exports=(state,ids)=>{
 ids.atlasDialog.show=ids.atlasDialog.showModal=()=>{ids.atlasDialog.open=true}
 ids.atlasDialog.close=()=>{ids.atlasDialog.open=false}
 const same=()=>state('JSON.stringify([player,mode,activeDay,sec,cameraSettings.mode,uiProfile,uiPrefs])')
 state("gameReady=true;start(36000);activeDay=0;refresh()")
 const routes=state('gamePlans().filter(p=>!p.reverse)')
 const points=state('placeIndex()')
 const check=()=>{
  assert.doesNotMatch(ids.contents.innerHTML,/NaN|undefined|Infinity|[Rr]oadmap|[Aa]tlas|Player Interface|D22 ·/)
  const idsUsed=Array.from(ids.contents.innerHTML.matchAll(/ id="([^"]+)"/g),m=>m[1])
  assert.equal(new Set(idsUsed).size,idsUsed.length)
 }
 const openMap=()=>{
  assert.equal(state("gamePage"),'game-map')
  assert.equal(ids.atlasFrame.title,'Map and transit')
  assert.equal(ids.atlasDialog.open,true)
  state('closeAtlas()')
 }
 for(const profile of ['touch','desktop']){
  state("uiSetProfile('"+profile+"');show('game-menu')")
  const before=same()
  ids.menuTransit.onclick();check()
  for(const p of routes){
   ids['service'+p.key].onclick()
   check()
   ids.serviceMap.onclick()
   assert.equal(state('mapRequest.key'),p.key)
   openMap()
   assert.equal(state('panel'),'timetable')
   ids.back.onclick()
   assert.equal(state('panel'),'transit')
   assert.equal(same(),before)
  }
  ids.back.onclick();ids.menuPlaces.onclick()
  for(let i=0;i<points.length;i++){
   state('placeChoice=placeIndex()['+i+'];show("location")')
   check()
   ids.placeMap.onclick()
   assert.equal(state('mapRequest.point.name'),points[i].name)
   openMap()
   assert.equal(state('panel'),'location')
   ids.back.onclick()
   assert.equal(same(),before)
  }
  ids.back.onclick()
  assert.equal(state('uiTrail.length'),0)
  ids.close.onclick()
 }
 console.log('Player Experience 10 · Touch and desktop ·',routes.length,'service and',points.length,'place cards each. Map return, clock, position, preferences, unique IDs and navigation passed.')
}
