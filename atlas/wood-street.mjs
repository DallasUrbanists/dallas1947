import fs from 'node:fs'
const read=key=>JSON.parse(fs.readFileSync(new URL('wood-'+key+'.json',import.meta.url)))
const model=read('model'),city=read('dallas'),osm=read('osm')
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

function choice(s,m,grid){
 if(!grid||!s.survey)throw Error("Missing Wood grid "+s.id)
 const d=model.decisions[s.id],p=model.profiles[d.profile]
 const parts=grid.block.parts.map(({from,to,curbs,walks,lanes,use})=>({from,to,curbs,walks,lanes,use}))
 if(!p||d.geometry!==(s.survey)||!same(d.pieces,parts)||!same(d.controls,grid.block.alignment.ties))
  throw Error('Review Wood geometry '+s.id)
 if(!same(m.segments,d.pavement)||!same(m.ways,d.ways)||!same(m.cbd,d.cbd))
  throw Error('Review Wood comparison '+s.id)
 return {...p,claims:d.claims,note:[p.note,d.note].filter(Boolean).join(' ')}
}
function validate(input,road){
 if(model.target!==input.manifest.target||road.id!==model.street)throw Error('Wood edition mismatch')
}
export const woodReference={city,osm,choice,validate}
