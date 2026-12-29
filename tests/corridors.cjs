// Audit the controller's actual inputs, including the single-line view.
const assert=require('node:assert/strict')
module.exports=function checkCorridors(step){
 const [routes,index]=step('streetcarFixture.args')
 const paths=step('phaseStreetPaths'),scope=step('phaseScope')
 const active=new Set([...scope.whole,...Object.keys(scope.parts)])
 assert.equal(active.size,scope.whole.length+Object.keys(scope.parts).length)
 assert.equal([...active].filter(k=>k.startsWith('dt-')).length,140)
 assert.deepEqual(Object.keys(scope.service).sort(),[...active].sort())
 for(const signs of Object.values(scope.service))assert(signs.length&&signs.every(n=>Number.isInteger(n)&&n>=1&&n<=35))
 assert.deepEqual(Array.from(scope.service['dt-harwood-jackson-commerce']),[7])
 assert(!active.has('dt-exchangeplace-main-elm'))
 assert(active.has('p52-forest'))
 const forest=step('fleetGeometry.paths[13]')
 assert(Math.hypot(forest.at(-1)[0]-9280,forest.at(-1)[1]-3461)<1)
 for(const [x,y] of [[11846,775],[11626,962]])assert(forest.some(p=>Math.hypot(p[0]-x,p[1]-y)<50))
 for(const k of active)assert(index.has(k)&&paths(index.get(k),false).length,k)
 for(const id of ['east-junius','bus-west-18','R11-052','bus-capitol-11']){
  assert.equal(paths(index.get(id),false).length,0)
  assert(paths(index.get(id),true).length)
 }
 assert.equal(paths(index.get('R11-051'),true).length,0)
 const fleet=step('fleetNetwork')(step('streetcarFixture.all'))
 const near=(pts,[x,y])=>pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<.1)
 for(const r of routes){
  const t=r.trip,n=+r.line
  for(const l of t.links)assert(active.has(l.id),l.id)
  if([3,4,10,11,12,14,16,17,18,20,22,23].includes(n)){
   assert.equal(fleet[n-1].trip,t)
   const ids=new Set(t.links.map(l=>l.id))
   assert(!r.calls.some(s=>s.retired))
   if(n===3||n===10||n===11){
    const reverse=fleet[n===3?3:n===10?11:13].trip.track
    assert.equal(reverse.length,t.track.length)
    t.track.forEach(([x,y],i)=>{
     const p=reverse.at(-1-i)
     assert(Math.hypot(x-p[0],y-p[1])<.01)
    })
   }
   if(n===3||n===4){
    const streets=step('corridorSections')(t.links).map(s=>s.name)
    if(n===4)streets.reverse()
    for(const id of ['p48-bowen','p48-columbia','east-beacon','east-tremont-east'])assert(ids.has(id))
    assert(!ids.has('east-henderson')&&!ids.has('car-park-9'))
    assert(near(t.track,[3927,-24621])&&near(t.track,[13871,-12632]))
    assert(!r.calls.some(s=>/Abrams|Henderson & Tremont|University/.test(s.name)))
    assert(r.calls.some(s=>/Beacon/.test(s.name)))
    for(const street of ['McKinney','Bowen','Cole','Lamar','Main','Beacon','Tremont'])assert(streets.includes(street),street)
   }
   if(n===16)assert(ids.has('trace-ervay-south')&&ids.has('p47-seventh')&&near(t.track,[-13446,9001]))
   if(n===17||n===18){
    assert(!ids.has('car-viaduct-1')&&near(t.track,[-1837.246,924.089]))
    assert(near(t.track,n===17?[17913,-9855]:[16089,-4526]))
   }
   if(n>=20){
    for(const id of ['trace-preston-north','p47-pacific','estimate-7d2ac1c2028145'])assert(ids.has(id))
    assert(!ids.has('trace-good'))
    assert.equal(ids.has('p47-beacon'),n!==23)
    assert.equal(ids.has('p47-llano'),n===23)
   }
  }
  if(![1,24,27,31,34,35].includes(n))continue
  assert.equal(fleet[n-1].trip,t,'both views must use the same trip')
  assert(fleet[n-1].holds)
  const ids=t.links.map(l=>l.id)
  const names=step('corridorSections')(t.links).map(s=>s.name)
  assert(!r.calls.some(s=>s.retired))
  if(n===1){
   assert(names.join('/').includes('Myrtle/Exline/Myrtle/Forest/Lamar/Elm/St. Paul/Live Oak/Cantegral/Bryan/Matilda'))
   assert(near(t.track,[14143,8519])&&near(t.track,[9851,-21482]))
   assert(!r.calls.some(s=>s.name==='Live Oak & Peak'))
   continue
  }
  const [a,b]=[t.returning.track[0],t.returning.track.at(-1)]
  assert(near([a],t.track.at(-1))&&near([b],t.track[0]))
  assert(step('corridorSections')(t.links).length<ids.length)
  if(n===27){
   assert.equal(names.join('/'),'Griffin/Elm/Good/Swiss/Peak')
   assert(near(t.returning.raw,[6959,-4571]))
   assert(!r.calls.some(s=>/Collett|Elm & (Market|Record|Lamar)/.test(s.name)))
  }else if(n===31){
   assert.equal(names.join('/'),'Main/Hawkins/Canton/Latimer/Logan/Oakland')
   assert(near(t.returning.raw,[5854,1086]))
   assert(near(t.returning.raw,[-2400.0,-177.0])||t.returning.raw.some(p=>Math.hypot(p[0]+2400,p[1]+177)<1))
   assert(r.downtown.length===10&&r.downtown.every(s=>s.name.startsWith('Main & ')))
  }else if(n===24){
   assert(ids.includes('p45-vickery'))
   assert(near(t.returning.raw,[5365,-16683]))
  }else if(n===34){
   assert(ids.includes('p45-diagonal'))
   assert(near(t.returning.raw,[7708,-17779]))
  }else{
   const i=ids.indexOf('dt-commerce-houston-record')
   assert.equal(ids.slice(i,i+7).join(' '),'dt-commerce-houston-record dt-houston-commerce-main plaza-main estimate-787f535c532fd1 estimate-be0b0086b40be0 plaza-west bus-west-3')
   assert(!ids.some(id=>['bus-west-1','R11-051','plaza-in','plaza-commerce'].includes(id)))
   assert(near(t.returning.raw,[-18080,1735]))
   assert(near(t.returning.raw,[-3025,-309]))
  }
 }
 console.log('Scoped streets and shared runs passed for 18 reviewed destinations')
}
