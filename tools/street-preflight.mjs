// Fast, offline review of a candidate extract. Run before rebuilding either app.
// node tools/street-preflight.mjs elm reports/elm-review RD-003
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const [slug,folder='atlas',roadID]=process.argv.slice(2)
assert.match(slug||'',/^[a-z0-9-]+$/,'Supply the lowercase street slug')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const layers=dir=>{
 const city=read(dir+'/'+slug+'-dallas.json'),osm=read(dir+'/'+slug+'-osm.json')
 return {...city,ways:osm.ways,contextWays:osm.contextWays}
}
const current=layers(folder)
const baseline=folder!=='atlas'&&fs.existsSync('atlas/'+slug+'-dallas.json')?layers('atlas'):null
const result={slug,folder,retrieved:current.retrieved,layers:{},unmatched:{}}
const key={city:'SEGMENT_ID',pavement:'sb_id',cbd:'CBD_ID',plan:'UNIQUEID',ways:'way',
 walks:'ID',missing:'ID',ramps:'ID',lights:'OBJECTID',signs:'OBJECTID',signals:'id',terrain:'OBJECTID'}
const identity=layer=>r=>layer==='terrain'?r.OBJECTID+'@'+r.geometry:r[key[layer]]??r.name
for(const layer of Object.keys(key)){
 const index=data=>new Map(data[layer].map(r=>[identity(layer)(r),JSON.stringify(r)]))
 const ids=index(current)
 const stats=result.layers[layer]={count:ids.size}
 assert.equal(ids.size,current[layer].length,'Duplicate IDs in '+layer)
 if(baseline){
  const old=index(baseline)
  stats.added=[...ids.keys()].filter(id=>!old.has(id))
  stats.removed=[...old.keys()].filter(id=>!ids.has(id))
  stats.changed=[...ids.keys()].filter(id=>old.has(id)&&old.get(id)!==ids.get(id))
 }
}
const {city,pavement,ways}=current
// Name matches include parking aisles, footways and closed segments. Flag
// these before deciding whether a line is part of the public through road.
result.emptyLayers=Object.keys(key).filter(k=>!current[k].length)
result.accessReview=ways.filter(({tags:t})=>
 ['pedestrian','path','footway','cycleway','steps','service','construction'].includes(t.highway)||
 [t.access,t.vehicle,t.motor_vehicle].some(v=>v&&v!=='yes'&&v!=='permissive')
).map(({way,tags:t})=>({way,highway:t.highway,service:t.service,access:t.access,vehicle:t.vehicle,motor_vehicle:t.motor_vehicle,bicycle:t.bicycle}))
if(result.emptyLayers.length)console.log('Empty layers',result.emptyLayers.join(', '))
if(result.accessReview.length)console.log('Review access on OSM ways',result.accessReview.map(o=>o.way).join(', '))
const surroundings=[]
if(slug==='martin'&&!roadID){
 assert.equal(city.length+ways.length,0)
 assert.deepEqual(pavement.map(p=>[p.sb_id,p.FromName]),[[35894,'CHEYENNE RD']])
 assert(pavement[0].geometry.every(([lon])=>lon>-96.65))
 result.excludedPavement=[35894]
 for(const rows of [current.context,current.contextWays]){
  for(const name of ['MAIN','COMMERCE','GRIFFIN','MURPHY'])assert(rows.some(r=>r.name?.toUpperCase().includes(name)))
  assert(!rows.some(r=>/martin/i.test(r.name)))
  surroundings.push(...rows)
 }
 result.contextOnly=surroundings.length
}else if(['kendall','poydras'].includes(slug)&&!roadID){
 // A lost street requires two populated area searches, not just empty name searches.
 assert.equal(pavement.length+city.length+ways.length,0,'Review new named matches for '+slug)
 for(const rows of [current.context,current.contextWays]){
  for(const name of slug==='poydras'?['LAMAR','GRIFFIN']:['JACKSON','COMMERCE'])assert(rows.some(r=>r.name?.toUpperCase().includes(name)))
  assert(!rows.some(r=>r.name?.toLowerCase().includes(slug)))
  surroundings.push(...rows)
 }
 result.contextOnly=surroundings.length
}else assert.ok(pavement.length&&ways.length,'Missing street data')
result.missingRoadIDs=pavement.filter(p=>!city.some(o=>o.SEGMENT_ID===p.Dalroads_ID)).map(p=>p.Dalroads_ID)
result.noWidth=pavement.filter(p=>!(p.width_ft>0)).map(p=>p.sb_id)
const toFeet=vm.runInNewContext(fs.readFileSync('roadmap/registration.js','utf8')+';surveyFeet')
const draw=(rows,stroke,width)=>rows.map(r=>'<polyline vector-effect="non-scaling-stroke" stroke="'+stroke+'" stroke-width="'+width+
 '" points="'+r.geometry.map(p=>toFeet(p).map(Math.round).join(',')).join(' ')+'"><title>'+Number(r.sb_id??r.SEGMENT_ID??r.way)+'</title></polyline>').join('')
const local=pavement.filter(p=>!result.excludedPavement?.includes(p.sb_id))
const pts=local.concat(ways,city,surroundings).flatMap(r=>r.geometry.map(toFeet))
const range=i=>{
 const values=pts.map(p=>p[i]),lo=Math.min(...values)-100
 return [lo,Math.max(...values)-lo+100]
}
const [x,w]=range(0),[y,h]=range(1)
const svg='<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="'+[x,y-250,w,h+500].join(' ')+'" width="2600">'+
 '<rect x="'+x+'" y="'+(y-250)+'" width="'+w+'" height="'+(h+500)+'" fill="white"/>'+
 draw(surroundings,'#999',2)+draw(local,'#b84a22',8)+draw(city,'#18844a',4)+draw(ways,'#173890',2)+
 '<text x="'+x+'" y="'+(y+h+180)+'" font-size="'+(w/110)+'" fill="#173830">City of Dallas · nearby roads in gray · pavement (red) and roads (green) · © OpenStreetMap contributors (blue) · openstreetmap.org/copyright</text></svg>'
fs.mkdirSync('reports',{recursive:true})
fs.writeFileSync('reports/'+slug+'-modern.svg',svg)
if(roadID){
 const {streetInputs,compileStreets}=await import('../atlas/street-inventory.mjs')
 const {compareStreet}=await import('../atlas/main-street.mjs')
 const input=streetInputs(),r=compileStreets(input).register.streets.find(r=>r.id===roadID)
 assert.ok(r?.segments.length,'Missing street')
 const matches=result.matches=compareStreet(r,input.observations,toFeet,current,current)
 const blocks=Object.values(matches)
 for(const row of result.accessReview)row.blocks=Object.keys(matches).filter(id=>matches[id].ways.includes(row.way))
 result.transfers=[]
 for(const [i,s] of r.segments.entries()){
  if(!i||r.segments[i-1].to===s.from)continue
  const prev=r.segments[i-1]
  const path=t=>{
   if(t.trace)return t.trace
   const points=input.observations.find(o=>o.id===t.survey).points.map(toFeet)
   return t.vertices[0]?points.reverse():points
  }
  const [x,y]=path(prev).at(-1),[u,v]=path(s)[0]
  result.transfers.push({from:prev.to,to:s.from,feet:+Math.hypot(u-x,v-y).toFixed(2),at:matches[s.id].start})
 }
 if(result.transfers.length)console.log('Transfers outside station totals',result.transfers)
 // A changed record can keep its ID and overlap while its attributes change.
 // Also check both sides of a move so a lost match gets reviewed.
 const previous=baseline&&compareStreet(r,input.observations,toFeet,baseline,baseline)
 const review=result.reviewBlocks={}
 if(previous)for(const [id,block] of Object.entries(matches)){
  const fields=Object.keys(block).filter(k=>JSON.stringify(previous[id][k])!==JSON.stringify(block[k]))
  if(fields.length)review[id]={fields,layers:[]}
 }
 result.empty=r.segments.filter(s=>!matches[s.id]?.segments.length||!matches[s.id]?.ways.length).map(s=>s.id)
 for(const [layer,k] of [['city','roads'],['pavement','segments'],['ways','ways'],['cbd','cbd'],['plan','plan'],['lights','lightIDs'],
  ['signs','signIDs'],['walks','walkIDs'],['missing','missingIDs'],['ramps','rampIDs'],['signals',blocks[0]?.signalIDs?'signalIDs':'signals'],['terrain','terrainTies']]){
  if(!blocks[0]?.[k])continue
  const ids=new Set(blocks.flatMap(s=>s[k]))
  if(r.spur){
   if(layer==='pavement')ids.add(r.spur.pavement)
   if(layer==='city')ids.add(pavement.find(p=>p.sb_id===r.spur.pavement)?.Dalroads_ID)
  }
  if(previous){
   const changed=new Set(result.layers[layer].changed)
   // Older editions store signal names instead of unique IDs.
   const affected=k==='signals'?new Set([...current.signals,...baseline.signals].filter(o=>changed.has(identity(layer)(o))).map(o=>o.name)):changed
   for(const [id,block] of Object.entries(matches)){
    if([...block[k],...previous[id][k]].some(v=>affected.has(v)))
     (review[id]??={fields:[],layers:[]}).layers.push(layer)
   }
  }
  result.unmatched[layer]=current[layer].filter(o=>!ids.has(k==='signals'?o.name:identity(layer)(o))).map(identity(layer))
 }
 if(previous)console.log('Blocks affected by candidate',Object.keys(review).length)
 console.log(blocks.length,'comparisons. Empty blocks',result.empty,'Unmatched counts',Object.fromEntries(Object.entries(result.unmatched).map(([k,a])=>[k,a.length])))
}
fs.writeFileSync('reports/'+slug+'-review.json',JSON.stringify(result,null,2)+'\n')
console.log('Missing Dallas road IDs',result.missingRoadIDs.length,'No width',result.noWidth)
