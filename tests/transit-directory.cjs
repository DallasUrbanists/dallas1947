// Exercise the packaged menu, including native selection callbacks. Layout
// and browser Back/scroll behavior are checked separately in the review tab.
const assert=require('node:assert/strict')
module.exports=function directory(state,ids){
 ids.atlasDialog.showModal=()=>{ids.atlasDialog.open=true}
 ids.atlasDialog.close=()=>{ids.atlasDialog.open=false}
 state("gameReady=true;show('transit')")
 assert.equal(ids.serviceCount.textContent,'81 services')
 const search=(q,group='')=>{
  ids.serviceGroup.value=group
  ids.serviceSearch.value=q
  ids.serviceSearch.oninput()
  return ids.serviceList.innerHTML
 }
 for(const [group,n] of Object.entries({streetcars:18,buses:17,interurbans:2,coaches:22,railroads:22})){
  assert.equal(search('',group).match(/class="serviceRow"/g).length,n,group)
 }
 assert.match(search('nonsense'),/No services/)
 assert.match(search('zephyr','railroads'),/Sam Houston Zephyr/)
 assert.equal(ids.serviceCount.textContent,'2 services')
 assert.match(search('Texas Electric'),/Waco/)
 assert.match(search('Commerce Ervay'),/serviceRow/)
 assert.match(search('1 Belmont'),/Belmont/)
 assert.equal(ids.serviceCount.textContent,'1 service')
 const snapshot=()=>state('JSON.stringify([mode,player,sec,activeDay,chosenLine,chosenStop])')
 const before=snapshot()
 ids['service'+state("gamePlans().find(p=>p.id==='drt-1').key")].onclick()
 assert.equal(state('panel'),'timetable')
 ids.reverseService.onclick()
 assert.equal(state('transitChoice.p.id'),'drt-6')
 ids.serviceDay.value='1';ids.serviceDay.onchange()
 ids.serviceTrip.value='1';ids.serviceTrip.onchange()
 ids.serviceStop.value='2';ids.serviceStop.onchange()
 assert.equal(state('transitChoice.stop'),2)
 assert.equal(state('transitChoice.trip'),1)
 ids.serviceMap.onclick()
 assert.equal(state('gamePage'),'game-map')
 assert.deepEqual({...state('mapRequest')},{key:state('transitChoice.p.key'),stop:2,day:1,trip:1})
 state('closeAtlas()')
 ids.back.onclick()
 assert.equal(ids.serviceSearch.value,'1 Belmont')
 assert.equal(ids.serviceCount.textContent,'1 service')
 ids.clearService.onclick()
 assert.equal(ids.serviceCount.textContent,'81 services')
 assert.equal(snapshot(),before)
 let boards=0,overnight=0
 for(const p of state('gamePlans()')){
  for(let d=0;d<4;d++){
   const j=p.starts[d].length-1
   state('selectTransit(gamePlans().find(p=>p.key==='+p.key+'),'+p.first+','+d+','+j+');timetablePage()')
   const html=ids.contents.innerHTML
   assert.doesNotMatch(html,/undefined|NaN|Infinity|[Aa]tlas|[Rr]oadmap/)
   if(j<0){assert.match(html,/No trips/);continue}
   const calls=[...html.matchAll(/<time>([^<]+)<\/time>/g)].map(m=>m[1])
   const offsets=p.rows?.[d]?.[j]||p.daily?.[d]||p.offsets
   const expected=Array.from(offsets,offset=>{
    const t=p.starts[d][j]+offset,h=Math.floor(t/3600)%24
    return (h%12||12)+':'+String(Math.floor(t/60)%60).padStart(2,'0')+(h<12?' AM':' PM')+(t>=86400?' +'+Math.floor(t/86400):'')
   })
   assert.deepEqual(calls,expected,p.id)
   assert.equal(html.match(/id="callStop/g).length,p.points.filter(Boolean).length)
   assert.equal(html.includes('id="serviceExit"'),!!(p.kind==='rail'&&p.incoming&&p.outgoing))
   assert.equal(html.includes('id="serviceRide"'),!!p.rows)
   if(calls.at(-1).includes('+'))overnight++
   if(p.mate!=null){ids.reverseService.onclick();assert.equal(state('transitChoice.p.key'),p.mate)}
   boards++
  }
 }
 assert.equal(boards,572);assert(overnight>0)
 assert.equal(snapshot(),before)
 console.log('Player Experience 05 · 81 services, 5 filters, search, direction, day, trip, stop, map, Back and browse preservation passed.',boards,'timetables,',overnight,'with overnight calls.')
}
