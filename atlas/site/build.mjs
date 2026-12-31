// Standalone design preview. Run after node atlas/build.mjs.
import fs from 'node:fs'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../../',import.meta.url)))
const read=file=>fs.readFileSync(file,'utf8')
const page=read('atlas/index.html')
const extract=name=>JSON.parse(page.split('const '+name+'=')[1].split(';\n')[0])
const city=extract('city'),linesCatalog=extract('linesCatalog'),rail=extract('railRegister')
const buildings=extract('buildings'),terminal=extract('unionRegister'),bridges=extract('bridgeRegister')
const app=read('shared/map.js')
const api=vm.runInNewContext(read('shared/schedules.js')+'\n'+read('atlas/paper.js')+'\n'+app.split('const map=openMap()')[0]+
 '\n;({pamphletId,routes:atlasNetwork(city,linesCatalog.services,null,false)})',{city,linesCatalog})
const items={},images={...linesCatalog.plates}
function entry(id,title,sub,paths,facts,notes,art,links={}){
 if(items[id])throw Error(id)
 return items[id]={id,title,sub,paths,facts,notes,art,links}
}
const index=new Map(city.objects.map(o=>[o.id,o.paths]))
const pin=([lng,lat])=>[[(lng+96.7998)*93684/.3048,(32.7776-lat)*110906/.3048]]
const station='stations/ST-001',yard='yards/YD-001',bridge='bridges/BR-001'
const ids=list=>list.map(id=>'routes/'+id)
const calls=terminal.calls
const tracks=terminal.tracks.map(t=>t.path)
const house=buildings.find(b=>b.key==='Union')
for(const f of terminal.facilities){
 const isStation=f.tab==='stations'
 const links={'At the terminal':[isStation?yard:station,'buildings/Union',bridge],'Calls':ids([...new Set(calls.map(c=>c.id))]),'Approaches':['railroads/RR-003']}
 entry(f.tab+'/'+f.id,f.name,f.subtitle,isStation?[pin(house.pin)]:tracks,
  {'Tracks':tracks.length,'Platforms':terminal.platforms.length,'Train calls':calls.length,Services:new Set(calls.map(c=>c.id)).size},
  {'Register':terminal.revision,'Boundary':'The station covers passenger service. The yard covers equipment movements and tracks.'},isStation?'Union':null,links)
}
for(const r of api.routes){
 const key=api.pamphletId(r.service||r),art=r.service?.image||linesCatalog.localImages[r.line]
 const stops=calls.filter(c=>c.id===key)
 const paths=rail.lines.filter(l=>l.services.includes(key)).map(l=>'railroads/'+l.id)
 entry('routes/'+key,r.name,r.mode,r.paths,
  {From:r.from,To:r.to,...Object.fromEntries(stops.map(c=>['Track toward '+c.to,c.track]))},
  {'Record':key,'Geometry':'The line follows the Atlas service path. A service can share track with other trains.'},art,
  {...(stops.length?{'At Dallas':[station,yard]}:{}),'Railroads':paths})
}
for(const b of buildings){
 if(b.plate) images[b.key]='data:image/png;base64,'+b.plate
 const paths=b.objects.flatMap(id=>index.get(id)||[])
 const item=entry('buildings/'+b.key,b.name,b.address,paths.length?paths:[pin(b.pin)],
  {Address:b.address}, {'Footprint':b.footprints.map(f=>f.confidence).join(', ')||'Pin only'},b.key,b===house?{'At this address':[station,yard]}:{})
 item.refs=b.refs
 for(const [url,caption,src] of b.photos){
  if(!src?.startsWith('data:'))continue
  const key='photo-'+b.key+'-'+b.photos.findIndex(p=>p[2]===src)
  images[key]=src
  const photo=entry('photos/'+key,b.name,caption.split(' · ').slice(0,2).join(' · '),item.paths,{}, {},key,{Building:[item.id]})
  photo.caption=caption
  photo.credit=url
  ;(item.links.Photographs??=[]).push(photo.id)
  item.photo=key
 }
}
for(const r of rail.lines){
 const segments=r.parts.map(p=>'railroads/'+r.id+'/'+p.suffix)
 entry('railroads/'+r.id,r.name,r.owner,r.parts.map(p=>p.path),{From:r.from,To:r.to},
  {'Source register':r.sources.join(', ')},null,{Sections:segments,Services:ids(r.services),...(r.id==='RR-003'?{Connections:[bridge,station,yard]}:{})})
 r.parts.forEach((p,i)=>entry(segments[i],p.from+' – '+p.to,p.role,[p.path],{From:p.from,To:p.to},{Evidence:p.evidence},null,{Railroad:['railroads/'+r.id]}))
}
const {streets,junctions}=city.streetRegister
for(const road of streets){
 if(road.area)continue
 const full='streets/'+road.id
 const links=[],paths=[]
 for(const seg of road.segments){
  const shape=seg.block?.alignment?.model||index.get(seg.object)?.[0]
  if(!shape)continue
  paths.push(shape)
  const id=full+'/'+seg.id.split('-').at(-1)
  links.push(id)
  const piece=seg.pieces[0],a=seg.block?.alignment
  const block=entry(id,road.intersections[seg.from]+' – '+road.intersections[seg.to],road.name,[shape],
   {Pavement:piece.paving,Sidewalks:piece.walks,Lanes:piece.lanes},
   {'Existence':seg.existence,Alignment:piece.alignment,Dimensions:piece.dimensions,...seg.basis?{Basis:seg.basis}:{'Sanborn sheets':seg.plates.join(', ')}},null,
   {Intersections:[seg.from,seg.to].map(k=>'intersections/'+k)})
  if(a)block.compare=[a.span,a.surveyLength]
 }
 entry(full,road.name,road.intersections[road.segments[0].from]+' to '+road.intersections[road.segments.at(-1).to],paths,
  {Blocks:links.length,Intersections:Object.keys(road.intersections).length},
  {Coverage:'The mapped extent follows the street register. It need not cover the entire street.'},null,
  {Blocks:links,Intersections:Object.keys(road.intersections).map(k=>'intersections/'+k),Crossings:bridges.filter(b=>b.streets.some(s=>s.id===road.id)).map(b=>'bridges/'+b.id)})
}
for(const j of Object.values(junctions)){
 const links=j.links.map(id=>'streets/'+id.replace('-S','/S'))
 const block=items[links.find(id=>items[id])]
 if(!block)continue
 const segment=streets.flatMap(r=>r.segments).find(s=>block.id.endsWith(s.id.replace('-S','/S')))
 const pt=block.paths[0].at(segment.from===j.id?0:-1)
 entry('intersections/'+j.id,j.name,'Intersection',[[pt]],{Approaches:j.approaches.join(' · ')},{Record:j.id},null,
 {Blocks:links,Buildings:j.corners.map(c=>'buildings/'+c.key)})
}
for(const a of streets.filter(r=>r.area)){
 const paths=a.segments.map(s=>s.path)
 const blocks=(a.blocks||[]).map(id=>'streets/'+id.replace('-S','/S'))
 const id='streets/'+a.id
 const alley=entry(id,a.name,a.area,paths.length?paths:blocks.flatMap(k=>items[k]?.paths||[]),{},{Source:a.ref},null,{Blocks:blocks})
 alley.context=!paths.length
 for(const k of blocks)if(items[k])(items[k].links.Alleys??=[]).push(id)
}
for(const b of bridges)entry('bridges/'+b.id,b.name,b.area,[[b.center]],{Structure:b.type},
 {Record:b.id},null,{Streets:b.streets.map(s=>'streets/'+s.id),'Above the roadway':['railroads/RR-003',yard]})
const river=city.objects.find(o=>o.name==='Trinity River')
entry('terrain/TR-001',river.name,'River',river.paths,{}, {Record:'TR-001'},null,{'Nearby':['bridges/BR-001']})
for(const item of Object.values(items)){
 // Put structured data in page sections. Cards accept only simple facts.
 for(const [label,value] of Object.entries(item.facts)){
  if(value!=null&&!['string','number','boolean'].includes(typeof value))
   throw Error(item.id+' · '+label+' needs a page section or a scalar summary')
 }
 for(const [k,values] of Object.entries(item.links))item.links[k]=[...new Set(values.filter(id=>items[id]))]
 if(!images[item.art])delete item.art
 if(!item.paths.flat().every(p=>Number.isFinite(p[0]+p[1])))throw Error(item.id)
}
const visits=calls.map(({id,from,to,track})=>({route:'routes/'+id,from,to,track}))
for(const v of visits)if(!items[v.route])throw Error(v.route)
const objects=city.objects.map(({type,name,width,paths})=>({type,name,width,paths}))
const lib=app.slice(app.indexOf('let libertyReady'),app.indexOf('// Only geographic context'))
const script=['library','world','reader'].map(k=>read('atlas/site/'+k+'.js')).join('\n')
const coverage=extract('atlasCoverage')
const payload=JSON.stringify({items,objects,images,visits,coverage}).replaceAll('<','\\u003c')
const html=read('atlas/site/index.html').replace('/*css*/',()=>read('atlas/site/style.css'))
 .replace('/*js*/',()=> 'const data='+payload+';\n'+lib+'\n'+script)
fs.mkdirSync('reports',{recursive:true})
fs.writeFileSync('reports/atlas-website.html',html)
console.log(Object.keys(items).length,'entries · reports/atlas-website.html')
