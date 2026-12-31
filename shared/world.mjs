import {compileCrossing} from '../model/crossing.mjs'
import {landscape} from '../model/landscape.mjs'
import {railAccess,compileRail} from '../transport/railroad.mjs'
import {coachAccess,compileCoaches} from '../transport/coaches.mjs'
import {denisonSpine,wacoSpine,compileDenison,electricStops} from '../transport/denison.mjs'
import vm from 'node:vm'
import {compileRoad} from '../transport/local/road.mjs'
import {compileCars,registerHarwood} from '../transport/local/streetcars.mjs'
import {compileBelmont} from '../transport/local/belmont.mjs'
import {projectStreets} from '../atlas/street-inventory.mjs'
import fs from 'node:fs'
const here=name=>new URL(name,import.meta.url)
const read=name=>fs.readFileSync(here(name),'utf8').replaceAll('\r\n','\n')
const shared=name=>read('../roadmap/'+name)
const title=s=>(s||'').replace(/\s*\[\?\]|\?/g,'').trim()
const point=([x,y])=>[+x.toFixed(3),+y.toFixed(3)]
const paths=rings=>rings.map(p=>p.map(point))

// Positive list only. No development records, uncataloged unserved streets, source
// descriptions, assessment colors or modern GIS aliases enter the map.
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
 const registered=new Set(JSON.parse(read('../atlas/street-register.json')).streets.flatMap(r=>r.segments.map(s=>s.survey)))
 // Keep the original Jackson append positions before later grid additions.
 const pending=features.filter(f=>registered.has(f.id)&&!sites.has(f.id))
 pending.sort((a,b)=>Number(b.id.startsWith('dt-jackson-'))-Number(a.id.startsWith('dt-jackson-')))
 for(const f of pending){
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

export function compileWorld(model){
 const records=JSON.parse(read('../atlas/buildings.json'))
 const city=playerData(model,records)

 const spine=denisonSpine(city),south=wacoSpine(city)
 const atlasFeet=vm.runInNewContext(shared('registration.js')+';atlasFeet')
 registerHarwood(city,p=>point(atlasFeet(p)))
 city.electricStops={}
 city.denison=electricStops(spine,false,city.electricStops,p=>point(atlasFeet(p)))
 city.waco=electricStops(south,true,city.electricStops,p=>point(atlasFeet(p)))
 city.coachAccess=coachAccess(p=>point(atlasFeet(p)))
 const catalog=JSON.parse(read('../atlas/services.json'))
 const api=vm.runInNewContext(read('schedules.js')+'\n'+read('map.js').split('const map=openMap()')[0]+
  '\n;atlasNetwork(city,[],collect);({corridor,briBoard,returnLine,pamphletId,routes:atlasNetwork(city,linesCatalog.services,null,false)})',{city,linesCatalog:catalog,collect:roads=>{city.railAccess=railAccess(roads,p=>point(atlasFeet(p)))}})
 const electric=(name,path)=>compileDenison(path,{...api,route:api.routes.find(r=>r.name===name)})
 const interurban=[...electric('Denison line',spine),...electric('Waco line',south)]
 const terrain=landscape(model,city),rail=compileRail(api)
 terrain.bridges=[compileCrossing(terrain,rail,atlasFeet)]
 const through=[...compileBelmont(city),...compileCars(city,api.routes),...compileRoad(city,api.routes)],coaches=compileCoaches(api)
 const valley=JSON.parse(read('../model/elevations.json')).valley
 const reach=vm.runInNewContext(read('../src/valley.ts')+';valleyModel')(valley)
 const visits=Object.fromEntries(Object.entries({deck:[0,11.45],bank:[-43,40],below:[43,0],west:[-239,22],east:[570,22]}).map(([k,p])=>[k,atlasFeet(reach.point(...p))]))
 const trinity={...valley,center:atlasFeet(reach.origin),visits}
 return {trinity,records,city,atlasFeet,catalog,api,interurban,terrain,rail,through,coaches}
}
