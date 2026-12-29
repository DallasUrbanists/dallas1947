// Run against the same controller inputs as the standalone review map.
const assert=require('node:assert/strict')
const fs=require('node:fs')
module.exports=function streetcars(step){
 const {check,args}=step('streetcarFixture')
 const [original,index,graph,drive]=args
 const routes=original.map(r=>({...r}))
 const tests=check(routes,index,graph,drive)
 assert.equal(tests.length,10)
 const streets=new Map()
 let visits=0,turns=0,outside=0
 for(const t of tests){
  assert(!t.error,t.line+' '+t.error)
  let last=0,prev
  for(const l of t.links){
   const edges=graph.links[l.id]
   const a=l.reverse?edges.at(-1)[1]:edges[0][0]
   const b=l.reverse?edges[0][0]:edges.at(-1)[1]
   if(prev!=null)assert.equal(prev,a,l.id)
   assert.equal(l.start,last)
   assert(l.end>l.start)
   prev=b;last=l.end
   if(!streets.has(l.id))streets.set(l.id,{street:l.street,width:index.get(l.id).width,lines:[]})
   streets.get(l.id).lines.push(t.line)
  }
  assert.equal(last,t.feet)
  assert.equal(t.stops.length,index.get(t.id).stops.length)
  assert(t.stops.every((s,i)=>s.at>=0&&s.at<=last&&s.offset<=40&&(!i||s.at>t.stops[i-1].at)))
  visits+=t.stops.length
  turns+=t.turns.length
  outside+=t.stops.filter(s=>s.outsideRoad).length
  assert(t.stops.every(s=>s.outsideRoad===(Number(t.line)===16)))
 }
 assert.deepEqual([visits,turns,outside],[122,18,14])
 const affected=results=>results.filter(t=>t.error).map(t=>t.line).join(',')
 // Breaking one shared approach must fail only lines actually using it.
 const without={...graph.links}
 delete without['record-south-young']
 assert.equal(affected(check(routes,index,{...graph,links:without},drive)),'10,11,12,14,17,18')
 // A nearby line or alternative detour cannot cover a broken Market turn.
 const market='dt-market-commerce-main'
 const broken={...graph.links,[market]:graph.links[market].map(([a,b,d])=>[a,graph.links['return-houston'][0][0],d])}
 assert.equal(affected(check(routes,index,{...graph,links:broken},drive)),'16')
 const reversed=routes.map(r=>Number(r.line)===3?{...r,stops:r.stops.slice().reverse()}:r)
 assert.equal(affected(check(reversed,index,graph,drive)),'3')
 const shifted=routes.map(r=>Number(r.line)===1?{...r,stops:r.stops.map((s,i)=>i?s:{...s,center:[0,0]})}:r)
 assert.equal(affected(check(shifted,index,graph,drive)),'1')
 const blocked={...drive,streets:new Set(drive.streets)}
 blocked.streets.delete('dt-austin-commerce-main')
 assert.equal(affected(check(routes,index,graph,blocked)),'17,18')
 const exportPath=process.env.DALLAS_STREETCAR_EXPORT
 if(exportPath){
  const result={
   schema:'dallas1947/streetcar-streets/1',revision:step('snapshot.revision'),
   scope:'Modeled Downtown directions only. Geometry for testing. No track, platform, timetable or service approval.',
   scene:'1947-03-02',units:'ft',coordinates:'Game map survey frame, x east and y south. Distances follow the street from the modeled start.',
   transform:'Origin at Record and Commerce in survey feet. Use world() in roadmap/game-map.js for game-to-survey mapping.',
   rules:'Links use feature IDs in travel order. Reverse means opposite feature order. Points already run in travel order. Stop source is the model point, xy is the street projection. Outside road compares offset with provisional half width.',
   sources:['D35','D78','D80','D22','D36','D301 sheet 8','transport/local/services.json','model/trips.json','transport/streets/street.json'],
   operations:{'1947-02-28':null,'1947-03-01':null,'1947-03-02':null},
   streets:Object.fromEntries(streets),
   routes:tests.map(({segments,...t})=>({...t,name:index.get(t.id).name,original:index.get(t.id).paths}))
  }
  fs.writeFileSync(exportPath,JSON.stringify(result,(_,v)=>typeof v==='number'?Math.round(v*1000)/1000:v,2)+'\n')
 }
 console.log('Streetcar tests passed for '+streets.size+' street features, '+visits+' visits and '+turns+' turns')
}
