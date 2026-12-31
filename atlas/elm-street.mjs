import fs from 'node:fs'
import {registeredTrace} from './main-street.mjs'
const read=name=>JSON.parse(fs.readFileSync(new URL('elm-'+name+'.json',import.meta.url)))
const model=read('model'),history=read('history'),city=read('dallas'),osm=read('osm')

export function elmTraces(input,road){
 const {network}=input
 if(model.target!==input.manifest.target||model.target!==history.target)throw Error('Elm edition mismatch')
 const lead=network.roads[network.ids.indexOf('estimate-be0b0086b40be0')][5].filter(([x])=>x>=-3393)
 const [pearl,good,second,turn,lane]=model.controls.map(id=>registeredTrace(input,id))
 const join=(a,b)=>{
  if(String(a.at(-1))!==String(b[0]))throw Error('Broken Elm tie at '+b[0])
  return a.concat(b.slice(1))
 }
 const west=join(lead,model.westCurve)
 // Replace the short, opposing island noses with a single through bend.
 // Both traces meet Carroll but do not meet one another.
 if(second.at(-1)[0]!==7498||turn[0][0]!==7540)throw Error('Review Exposition geometry')
 const east=join(join(pearl,good),second).filter(([x])=>x<=7445)
 east.push([7498,-3178],[7536,-3194],[7571,-3219],...turn.filter(([x])=>x>=7764))
 let path=west
 for(const s of road.segments){
  if(!s.reconstruction)continue
  if(s.from==='IN-053')path=east
  if(s.from==='IN-106'){
   if(path.length!==1||path[0][0]!==9700||lane[0][0]!==9667)throw Error('Review Carroll offset')
   path=lane
  }
  const end=path.findIndex(([x])=>x===s.endX)
  if(end<=0)throw Error('Missing Elm endpoint '+s.id)
  s.trace=path.slice(0,end+1)
  s.evidence='Inferred'
  path=path.slice(end)
 }
 if(path.length!==1)throw Error('Incomplete Elm trace')
 road.spur=model.spur
}

function choice(s,m,grid){
 const d=model.decisions[s.id],p=model.profiles[d.profile]
 if((s.reconstruction||'grid')!==d.profile||(s.survey||s.endX)!==d.geometry||
   !d.claims.every(id=>history.events.some(e=>e.id===id)))throw Error('Review Elm decision '+s.id)
 if(String(m.segments)!==String(d.pavement)||String(m.ways)!==String(d.ways))
  throw Error('Review changed Elm matches '+s.id)
 if(grid&&grid.block.parts.some(t=>String(t.curbs)!==String(d.curbs)||t.curbs[0]+t.curbs[1]!==p.width||t.lanes!==p.lanes||
   String(t.walks)!==String(d.walks)))throw Error('Changed Elm section '+s.id)
 return {...p,claims:d.claims,note:[p.note,d.note].filter(Boolean).join(' ')}
}
export const elmReference={city,osm,choice}
