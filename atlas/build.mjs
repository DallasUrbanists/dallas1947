import {coverage} from './coverage.mjs'
import {compileUnion} from './union-inventory.mjs'
import {compileRailInventory} from './rail-inventory.mjs'
import {compileCrossing} from '../model/crossing.mjs'
import {landscape} from '../model/landscape.mjs'
import {railAccess,compileRail} from '../transport/railroad.mjs'
import {coachAccess,compileCoaches} from '../transport/coaches.mjs'
import {denisonSpine,wacoSpine,compileDenison,electricStops} from '../transport/denison.mjs'
import vm from 'node:vm'
import {compileRoad} from '../transport/local/road.mjs'
import {compileCars,registerHarwood} from '../transport/local/streetcars.mjs'
import {compileBelmont} from '../transport/local/belmont.mjs'
import {vehicles} from './vehicles.mjs'
import {modelSource} from './models.mjs'
import {projectStreets} from './street-inventory.mjs'
import {portraits} from './portraits.mjs'
import fs from 'node:fs'
const here=name=>new URL(name,import.meta.url)
const read=name=>fs.readFileSync(here(name),'utf8').replaceAll('\r\n','\n')
const shared=name=>read('../roadmap/'+name)
const title=s=>(s||'').replace(/\s*\[\?\]|\?/g,'').trim()
const point=([x,y])=>[+x.toFixed(3),+y.toFixed(3)]
const paths=rings=>rings.map(p=>p.map(point))

// Positive list only. No development records, uncataloged unserved streets, source
// descriptions, assessment colors or modern GIS aliases enter the Atlas.
export function playerData(model,records=[]){
 const {features,allRoutes,places,locators,cityDisplay,phaseStreetPaths,serviceFor}=model
 const sites=new Map(),tapers={},objects=[]
 for(const f of features){
  const lines=phaseStreetPaths(f,false)
  if(!lines.length||f.type==='crossing')continue
  const generic=/^(Plan outline|Building [A-Z]\d|Accessory structure |Open shelter |Street near )|\broof\b/i.test(f.name)
  const name=generic?(f.type==='street'?'Street':f.shelter?'Shelter':'Building'):title(f.name).replace(' Ã‚Â· 1945 seating envelope','')
  const address=f.type==='building'&&f.sub.includes(' Ã‚Â· Block ')&&!f.part?title(f.sub.split(' Ã‚Â· Block ')[0]):''
  const id=String(objects.length)
  sites.set(f.id,objects.length)
  const {type,width,regional,shape,shelter,county,overview,channel,network}=f
  objects.push({type,id,name,address:address!==name?address:undefined,label:generic?'':f.label?name:'',
   width,regional,shape,shelter,county,overview,channel,network,paths:paths(lines)})
 }
 // The base map clips streets to transit corridors. Append explicitly
 // registered non-transit blocks without renumbering existing map objects.
 const registered=new Set(JSON.parse(read('street-register.json')).streets.flatMap(r=>r.segments.map(s=>s.survey)))
 for(const f of features){
  if(f.type!=='street'||sites.has(f.id)||!registered.has(f.id)||!f.paths[0]?.length)continue
  const id=String(objects.length),name=title(f.name)
  sites.set(f.id,objects.length)
  objects.push({type:'street',id,name,label:name,width:f.width,paths:paths(f.paths)})
 }
 for(const [id,t] of Object.entries(model.tapers)){
  if(sites.has(id)&&sites.has(t.from))tapers[sites.get(id)]={from:String(sites.get(t.from)),feet:t.feet}
 }
 for(const b of records)b.objects=b.sites.filter(id=>sites.has(id)).map(id=>String(sites.get(id)))
 const platforms=new Map()
 const routes=allRoutes.map(r=>{
  const {from,to,segments,length}=r.trip
  const calls=r.calls.map(s=>{
   const p=s.platform
   if(!platforms.has(p))platforms.set(p,platforms.size)
   return {name:title(s.name),center:point(s.center),group:platforms.get(p),h:p.h,angle:p.angle}
  })
  const days=['fri','sat','sun'].map(key=>{
   const {starts,calls,duration}=serviceFor(r,key)
   return {starts,calls,duration}
  })
  return {type:'route',line:r.line,name:title(r.name),color:r.color,mode:r.mode,
   from:title(from[1]),to:title(to[1]),feet:Math.round(length),days,calls,
   paths:paths(segments.map(s=>s.points)),parts:segments.map(({part:{lane,normal,h}})=>({lane,normal,h}))}
 })
 const pin=({name,center,district})=>({name,center,district})
 return {objects,tapers,routes,places:places.map(pin),locators:locators.map(pin),outline:cityDisplay.outline,
  streetRegister:projectStreets(sites)}
}
import {stripTypeScriptTypes} from 'node:module'
export function walkingCast(people){
 const source=read('../src/cast.ts').split('const riders=')[0]
 const actor=vm.runInNewContext(stripTypeScriptTypes(source)+'\nactor',{
  PEOPLE:JSON.parse(people),atob,mod:(n,d)=>n%d,mix:(a,b,t)=>a+(b-a)*t,
  rgb:hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255)
 })
 return [0,1,2,3,1,0,3].map((id,i)=>{
  const {p,c}=actor(id,i%5,1).pose('walk',.17*i+.08)
  const dir=i%2?1:-1,faces=[]
  for(let k=0;k<p.length;k+=9){
   const points=[k,k+3,k+6].map(j=>[dir*p[j],p[j+1],dir*p[j+2]])
   const light=(c[k]+c[k+1]+c[k+2])/3
   const tone=Math.min(218,Math.round(126+light*103))
   faces.push([points,tone.toString(16).repeat(3)])
  }
  return faces
 })
}
// The original caption is retained in the fourth field for Photo evidence.
// Keep author credits, dates and license text on the public plate.
const galleryCaptions=JSON.parse(read('photo-captions.json'))
export function buildAtlas(model,files,people,receive=()=>{}){
 const records=JSON.parse(read('buildings.json'))
 const survey=JSON.parse(read('../roadmap/survey.json')).buildings
 const photos=JSON.parse(read('../roadmap/photos.json'))
 const stories=JSON.parse(read('building-stories.json'))
 for(const b of records){
  if(!stories[b.key])throw Error('Missing 1947 description for '+b.key)
  b.story=stories[b.key]
  // Keep the complete chronology for the evidence drawer.
  b.displayYears=(b.years||'').replace(/(?: · )?demolished.*/i,'').replace(/–(\d{4})$/, (range,end)=>Number(end)>1947?'':range)
  const set=new Set(b.sites)
  const footprints=survey.filter(f=>set.has(f.id))
  b.footprints=footprints.map(({id,sheet,confidence})=>({id,sheet,confidence}))
  const pts=footprints.flatMap(f=>f.rings.flat())
  if(!pts.length&&b.key!=='Union')throw Error('No footprint '+b.name)
  b.pin=pts.length?[0,1].map(i=>{
   const values=pts.map(p=>p[i])
   return (Math.min(...values)+Math.max(...values))/2
  }):[-96.80743,32.77617]
  for(const p of photos.filter(p=>set.has(p.site))){
   if(b.photos.some(([url])=>url===p.url))continue
   const src=p.license?'data:image/jpeg;base64,'+read('../roadmap/'+p.id+'.b64').trim():''
   b.photos.unshift([p.url,[p.title,p.date,p.credit,p.license?'CC '+p.license.toUpperCase():''].filter(Boolean).join(' · '),src])
   b.refs[p.url]=p.subject+' · '+p.credit
  }
  for(const photo of b.photos){
   const caption=galleryCaptions[photo[1]]
   if(caption){photo[3]=photo[1];photo[1]=caption}
  }
 }
 const city=playerData(model,records)

 const spine=denisonSpine(city),south=wacoSpine(city)
 const atlasFeet=vm.runInNewContext(shared('registration.js')+';atlasFeet')
 registerHarwood(city,p=>point(atlasFeet(p)))
 city.electricStops={}
 city.denison=electricStops(spine,false,city.electricStops,p=>point(atlasFeet(p)))
 city.waco=electricStops(south,true,city.electricStops,p=>point(atlasFeet(p)))
 city.coachAccess=coachAccess(p=>point(atlasFeet(p)))
 const catalog=JSON.parse(read('services.json'))
 const api=vm.runInNewContext(read('paper.js')+'\n'+read('app.js').split('const map=openMap()')[0]+
  '\n;atlasNetwork(city,[],collect);({corridor,briBoard,returnLine,pamphletId,routes:atlasNetwork(city,linesCatalog.services,null,false)})',{city,linesCatalog:catalog,collect:roads=>{city.railAccess=railAccess(roads,p=>point(atlasFeet(p)))}})
 const electric=(name,path)=>compileDenison(path,{...api,route:api.routes.find(r=>r.name===name)})
 const interurban=[...electric('Denison line',spine),...electric('Waco line',south)]
 const terrain=landscape(model,city),rail=compileRail(api)
 terrain.bridges=[compileCrossing(terrain,rail,atlasFeet)]
 const through=[...compileBelmont(city),...compileCars(city,api.routes),...compileRoad(city,api.routes)],coaches=compileCoaches(api)
 receive(through,interurban,coaches,rail,terrain)
 const source=modelSource(files,through,coaches)
 const skyline=portraits(source,records)
 const directory=JSON.stringify(records).replaceAll('<','\\u003c')
 const payload=JSON.stringify(city).replaceAll('<','\\u003c')
 const {carriers,services}=JSON.parse(read('services.json'))
 const local=JSON.parse(payload).routes
 const pairs=vm.runInNewContext(shared('fleet.js')+'\n;fleetPairs')
 const plates=vehicles(local,services,pairs,skyline,walkingCast(people))
 const localImages=Object.fromEntries(local.map(r=>[r.line,r.image]))
 for(const r of services){
  if(!plates[r.image]||!r.companies.length||r.companies.some(k=>!carriers[k])||r.points.length<2||!r.references.length)throw Error('Incomplete service: '+r.name)
 }
 const routes=JSON.stringify({carriers,plates,localImages,services:services.map(({references,...record})=>record)})
 // Export only the segments needed by the bridge viewer.
 const crossings=terrain.bridges.map(b=>({...b,tracks:b.tracks.map(t=>({...t,
  points:rail.arms[t.arms[0]].points.filter(p=>p.z>=b.south-6&&p.z<=b.north+6&&Math.abs(p.x-b.cx)<42).map(({x,z})=>({x,z}))
 }))}))
 const inventory=compileRailInventory(city,api,rail,crossings[0],atlasFeet)
 const union=compileUnion(read,rail,inventory,records,atlasFeet)
 const leads=inventory.lines.find(r=>r.id==='RR-003').parts
 for(const t of crossings[0].tracks)t.margin=leads.find(p=>p.track===t.track).margin
 const valley=JSON.parse(read('../model/elevations.json')).valley
 const reach=vm.runInNewContext(read('../src/valley.ts')+';valleyModel')(valley)
 const visits=Object.fromEntries(Object.entries({deck:[0,11.45],bank:[-43,40],below:[43,0],west:[-239,22],east:[570,22]}).map(([k,p])=>[k,atlasFeet(reach.point(...p))]))
 const progress=coverage({city,inventory,union,crossings,valley,records,services})
 const code=source+'\n'+read('../src/valley.ts')+'\nconst trinity=valleyModel('+JSON.stringify({...valley,center:atlasFeet(reach.origin),visits})+');\n'+'\nconst bridgeRegister='+JSON.stringify(crossings)+';\nconst buildings='+directory+';\n'+read('viewer.js')+'\n'+read('directory.js')+'\nconst city='+payload+';\n'+shared('map-layout.js')+'\n'+'const linesCatalog='+routes+';\n'+read('paper.js')+'\n'+read('routes.js')+'\n'+read('thumbnails.js')+'\n'+read('audit.js')+'\n'+read('block-inspector.js')+'\n'+read('streets.js')+'\n'+read('bridge-view.js')+'\n'+read('terrain.js')+'\n'+read('bridges.js')+'\nconst railRegister='+JSON.stringify(inventory).replaceAll('<','\\u003c')+';\n'+read('railroads.js')+'\nconst unionRegister='+JSON.stringify(union).replaceAll('<','\\u003c')+';\n'+read('terminal-view.js')+'\n'+read('facilities.js')+'\nconst atlasCoverage='+JSON.stringify(progress).replaceAll('<','\\u003c')+';\n'+read('progress.js')+'\n'+read('site/library.js')+'\n'+read('cards.js')+'\n'+read('world.js')+'\n'+read('website.js')+'\n'+read('app.js').replace('/*:surface*/',()=>shared('map-surface.js')).replace('/*:play-guide*/',()=>read('../src/service-list.ts')+'\n'+read('play-map.js'))
 const styles=shared('style.css')+shared('game-map.css')+read('style.css')+read('directory.css')+read('routes.css')+read('paper.css')+read('streets.css')+read('block-inspector.css')+read('audit.css')+read('bridges.css')+read('terrain.css')+read('railroads.css')+read('facilities.css')+read('progress.css')+read('play-map.css')+read('website.css')+read('cards.css')+read('world.css')
 const html=read('template.html').replace('<!--:styles-->',()=>styles).replace('/*:code*/',()=>code)
 fs.writeFileSync(here('index.html'),html)
 return html
}
