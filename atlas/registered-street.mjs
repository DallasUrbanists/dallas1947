import fs from 'node:fs'
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

// Grid blocks and hand-registered extensions use separate station systems.
export function registeredStreet(slug){
 const read=key=>JSON.parse(fs.readFileSync(new URL(slug+'-'+key+'.json',import.meta.url)))
 const model=read('model'),city=read('dallas'),osm=read('osm'),history=read('history')
 const ids=new Set(history.events.map(e=>e.id))
 function validate(input,road){
  if([model,history].some(o=>o.target!==input.manifest.target||o.street!==road.id))throw Error('Edition mismatch '+slug)
  const g=input.network.graph
  const has=(id,p)=>g.links[id]?.some(edge=>edge.slice(0,2).some(j=>same(g.nodes[j],p)))
  const east=road.segments.filter(s=>s.reconstruction)
  const start=east[0].trace[0],end=east.at(-1).trace.at(-1)
  if(slug==='young'){
   const [x,y]=east[0].trace.at(-1)
   const preston='estimate-20247409660867'
   if(!has('dt-pearl-young-wood',start)||!has('return-commerce',end)||
      !has(preston,[2760.433,-1339.574])||!has(preston,[2982.773,-1031.41])||
      Math.abs(y+1339.574-(x-2760.433)*308.164/222.34)>.01)throw Error('Review Young ties')
  }
  if(slug==='pacific'){
   const trace='trace-pacific-east',northern='estimate-578ce4515fc075'
   if(!has(trace,start)||!has(trace,east[2].trace.at(-1))||
      !has(northern,east[3].trace[0])||!has(northern,east[3].trace.at(-1))||
      !input.network.roads[input.network.ids.indexOf('estimate-604df11e2ed544')][5].some(p=>same(p,end)))
    throw Error('Review Pacific ties')
  }
  for(const s of east){
   if(s.trace.at(-1)[0]!==s.endX||!same(s.trace,model.decisions[s.id].controls))throw Error('Moved extension '+s.id)
   s.evidence='Inferred'
  }
 }
 function choice(s,m,grid){
  const d=model.decisions[s.id],p=model.profiles[d.profile]
  const parts=grid?.block.parts.map(({from,to,curbs,walks,lanes,use})=>({from,to,curbs,walks,lanes,use}))
  if(!p||d.geometry!==(s.survey??s.endX)||!same(d.pieces,parts)||!same(d.controls,grid?.block.alignment.ties??s.trace))
   throw Error('Review geometry '+s.id)
  if(!same(m.segments,d.pavement)||!same(m.ways,d.ways)||!same(m.cbd,d.cbd)||!d.claims.length||d.claims.some(id=>!ids.has(id)))
   throw Error('Review comparison '+s.id)
  return {...p,claims:d.claims,note:[p.note,d.note].filter(Boolean).join(' ')}
 }
 return {city,osm,choice,validate}
}
