import fs from 'node:fs'
import {registeredTrace} from './main-street.mjs'
const read=key=>JSON.parse(fs.readFileSync(new URL('jackson-'+key+'.json',import.meta.url)))
const model=read('model'),city=read('dallas'),osm=read('osm')
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

export function jacksonTraces(input,road){
 if(model.target!==input.manifest.target||road.id!==model.street)throw Error('Jackson edition mismatch')
 const {link,start,end,points}=model.east
 const path=registeredTrace(input,link)
 const trace=path.slice(path.findIndex(p=>same(p,start)),path.findIndex(p=>same(p,end))+1)
 const joins=id=>input.network.graph.links[id].some(edge=>edge.slice(0,2).some(j=>same(input.network.graph.nodes[j],id===model.east.pearl?start:end)))
 const s=road.segments.at(-1)
 if(!same(trace,points)||s.endX!==end[0]||![model.east.pearl,model.east.preston].every(joins))
  throw Error('Check Jackson ties on Pearl and Preston')
 s.trace=trace
 s.evidence='Inferred'
}
function choice(s,m,grid){
 const d=model.decisions[s.id],p=model.profiles[d.profile]
 const parts=grid?.block.parts.map(({from,to,curbs,walks,lanes,use})=>({from,to,curbs,walks,lanes,use}))
 if(!p||d.geometry!==(s.survey??s.endX)||!same(d.pieces,parts)||!same(d.controls,grid?.block.alignment.ties??s.trace))
  throw Error('Review Jackson geometry '+s.id)
 if(!same(m.segments,d.pavement)||!same(m.ways,d.ways)||!same(m.cbd,d.cbd))
  throw Error('Review Jackson comparison '+s.id)
 return {...p,claims:d.claims,note:[p.note,d.note].filter(Boolean).join(' ')}
}
export const jacksonReference={city,osm,choice}
