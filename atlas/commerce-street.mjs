import fs from 'node:fs'
import {registeredTrace} from './main-street.mjs'
const read=name=>JSON.parse(fs.readFileSync(new URL('commerce-'+name+'.json',import.meta.url)))
const model=read('model'),city=read('dallas'),osm=read('osm')

export function commerceTraces(input,road){
 if(model.target!==input.manifest.target)throw Error('Commerce edition mismatch')
 const [pearl,good,second,fair]=model.east.map(id=>registeredTrace(input,id))
 const join=(a,b)=>{
  if(String(a.at(-1))!==String(b[0]))throw Error('Broken Commerce tie at '+b[0])
  return a.concat(b.slice(1))
 }
 // The car track turns south onto Exposition. The roadway continues toward Canton.
 if(second.at(-1)[0]!==7825||fair[0][0]!==8065)throw Error('Review Commerce turn')
 const east=join(join(pearl,good),second).concat(model.bend,fair)
 let path=model.west
 for(const s of road.segments){
  if(!s.reconstruction)continue
  if(s.from==='IN-035'){
   if(path.length!==1)throw Error('Incomplete West Commerce')
   path=east
  }
  const stop=path.findIndex(([x])=>x===s.endX)
  if(stop<=0)throw Error('Missing Commerce tie '+s.id)
  s.trace=path.slice(0,stop+1)
  s.evidence='Inferred'
  path=path.slice(stop)
 }
 if(path.length!==1)throw Error('Incomplete Commerce')
 road.spur=model.spur
 road.aliases.push('West Commerce','West Commerce Street','W Commerce St')
}
function choice(s,m,grid){
 const d=model.decisions[s.id],p=model.profiles[d.profile]
 if(!p||d.profile!==(s.reconstruction||'grid')||d.geometry!==(s.survey??s.endX))throw Error('Review Commerce decision '+s.id)
 const parts=grid?.block.parts.map(({from,to,curbs,walks,lanes,use})=>({from,to,curbs,walks,lanes,use}))
 if(JSON.stringify(d.pieces)!==JSON.stringify(parts))throw Error('Review Commerce cross section '+s.id)
 if(String(m.segments)!==String(d.pavement)||String(m.ways)!==String(d.ways))throw Error('Review Commerce comparison '+s.id)
 return {...p,claims:d.claims,note:[p.note,d.note].filter(Boolean).join(' ')}
}
export const commerceReference={city,osm,choice}
