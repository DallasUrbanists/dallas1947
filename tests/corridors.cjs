// Audit the controller's actual inputs, including the single-line view.
const assert=require('node:assert/strict')
module.exports=function checkCorridors(step){
 const [routes,index]=step('streetcarFixture.args')
 const paths=step('phaseStreetPaths'),scope=step('phaseScope')
 const active=new Set([...scope.whole,...Object.keys(scope.parts)])
 assert.equal(active.size,scope.whole.length+Object.keys(scope.parts).length)
 assert.equal([...active].filter(k=>k.startsWith('dt-')).length,194)
 for(const k of active)assert(index.has(k)&&paths(index.get(k),false).length,k)
 for(const id of ['east-junius','bus-west-18','R11-052','bus-capitol-11']){
  assert.equal(paths(index.get(id),false).length,0)
  assert(paths(index.get(id),true).length)
 }
 assert.equal(paths(index.get('R11-051'),true).length,0)
 const fleet=step('fleetNetwork')(routes)
 const near=(pts,[x,y])=>pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<.1)
 for(const r of routes){
  const t=r.trip,n=+r.line
  for(const l of t.links)assert(active.has(l.id),l.id)
  if(![24,34,35].includes(n))continue
  assert.equal(fleet[n-1].trip,t,'both views must use the same trip')
  assert(fleet[n-1].holds)
  const ids=t.links.map(l=>l.id)
  const [a,b]=[t.returning.track[0],t.returning.track.at(-1)]
  assert(near([a],t.track.at(-1))&&near([b],t.track[0]))
  assert(step('corridorSections')(t.links).length<ids.length)
  if(n===24){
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
 console.log('Scoped streets and shared runs passed for 24, 34 and 35')
}
