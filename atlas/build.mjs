import {atlasStreetObjects} from './map-streets.mjs'
import {streetMaps} from './street-maps.mjs'
import {extendStreets} from './street-inventory.mjs'
import {coverage} from './coverage.mjs'
import {photoCollection} from './photo-build.mjs'
import {compileUnion} from './union-inventory.mjs'
import {compileRailInventory} from './rail-inventory.mjs'
import vm from 'node:vm'
import {vehicles} from './vehicles.mjs'
import {modelSource} from './models.mjs'
import {portraits} from './portraits.mjs'
import fs from 'node:fs'
const here=name=>new URL(name,import.meta.url)
const read=name=>fs.readFileSync(here(name),'utf8').replaceAll('\r\n','\n')
const shared=name=>read('../roadmap/'+name)
import {mapCode,mapTemplate,mapStyles} from '../shared/map-build.mjs'
export {playerData} from '../shared/world.mjs'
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
export function buildAtlas({trinity,city,records,through,coaches,terrain,api,rail,atlasFeet},files,people){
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
 const source=modelSource(files,through,coaches)
 const skyline=portraits(source,records)
 const directory=JSON.stringify(records).replaceAll('<','\\u003c')
 extendStreets(city)
 const priorities=priorityInventory()
 const payload=JSON.stringify({...city,objects:atlasStreetObjects(city.objects,priorities)}).replaceAll('<','\\u003c')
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
 const progress=coverage({city,inventory,union,crossings,valley:JSON.parse(read('../model/elevations.json')).valley,records,services})
 const photosData=JSON.stringify(photoCollection(records,survey)).replaceAll('<','\\u003c')
 function priorityInventory(){
  const inventory=JSON.parse(read('street-priorities.json'))
  const slugs=new Set()
  for(const row of inventory.streets){
   if(row.visitor){
    if(slugs.has(row.visitor.slug))throw Error('Duplicate visitor street '+row.street)
    if(row.visitor.directory && !row.visitor.directory.url.startsWith('https://texashistory.unt.edu/ark:/'))
     throw Error('Review directory link for '+row.street)
    slugs.add(row.visitor.slug)
   }
   if(row.roadId)continue
   if(['in-progress','blocked'].includes(row.status)&&!(/^[a-z0-9-]+$/.test(row.visitor?.slug||'')&&row.visitor.story&&row.visitor.limits&&row.visitor.name&&row.visitor.type))
    throw Error('Missing visitor progress for '+row.street)
   if(!row.draft)continue
   const draft=JSON.parse(read('drafts/'+row.draft+'-draft.json'))
   row.sections=draft.segments.filter(s=>s.section).map(s=>({
    block:s.section.block||s.id.split('-').slice(-2).map(n=>n[0].toUpperCase()+n.slice(1)).join(' to '),
    points:s.trace,
    ...s.section
   }))
  }
  return inventory
 }
 const code=source+'\n'+read('../src/valley.ts')+'\nconst trinity=valleyModel('+JSON.stringify(trinity)+');\n'+'\nconst bridgeRegister='+JSON.stringify(crossings)+';\nconst buildings='+directory+';\n'+read('viewer.js')+'\n'+read('directory.js')+'\nconst city='+payload+';\n'+shared('map-layout.js')+'\n'+'const linesCatalog='+routes+';\n'+read('../shared/schedules.js')+'\n'+read('paper.js')+'\n'+read('routes.js')+'\n'+read('thumbnails.js')+'\n'+read('audit.js')+'\n'+read('block-inspector.js')+'\n'+'const elmHistory='+JSON.stringify(JSON.parse(read('elm-history.json')).events).replaceAll('<','\\u003c')+';\n'+'const commerceHistory='+JSON.stringify(JSON.parse(read('commerce-history.json')).events).replaceAll('<','\\u003c')+';\n'+'const jacksonHistory='+JSON.stringify(JSON.parse(read('jackson-history.json')).events).replaceAll('<','\\u003c')+';\n'+'const woodHistory='+JSON.stringify(JSON.parse(read('wood-history.json')).events).replaceAll('<','\\u003c')+';\n'+'const youngHistory='+JSON.stringify(JSON.parse(read('young-history.json')).events).replaceAll('<','\\u003c')+';\n'+'const pacificHistory='+JSON.stringify(JSON.parse(read('pacific-history.json')).events).replaceAll('<','\\u003c')+';\n'+read('main-comparison.js')+'\n'+'const streetMaps='+JSON.stringify(streetMaps(read)).replaceAll('<','\\u003c')+';\n'+read('street-maps.js')+'\n'+read('streets.js')+'\n'+read('bridge-view.js')+'\n'+read('terrain.js')+'\n'+read('bridges.js')+'\nconst railRegister='+JSON.stringify(inventory).replaceAll('<','\\u003c')+';\n'+read('railroads.js')+'\nconst unionRegister='+JSON.stringify(union).replaceAll('<','\\u003c')+';\n'+read('terminal-view.js')+'\n'+read('facilities.js')+'\nconst atlasCoverage='+JSON.stringify(progress).replaceAll('<','\\u003c')+';\n'+read('progress.js')+'\nconst streetPriorities='+JSON.stringify(priorities).replaceAll('<','\\u003c')+';\n'+read('street-priorities.js')+'\n'+read('site/library.js')+'\n'+read('cards.js')+'\n'+read('world.js')+'\n'+'\nconst photoData='+photosData+';\n'+read('photographs.js')+'\n'+read('website.js')+'\n'+mapCode(false)+'\n'+read('app.js')
 const styles=mapStyles()+read('directory.css')+read('routes.css')+read('paper.css')+read('streets.css')+read('street-maps.css')+read('block-inspector.css')+read('audit.css')+read('bridges.css')+read('terrain.css')+read('railroads.css')+read('facilities.css')+read('progress.css')+read('street-priorities.css')+read('website.css')+read('cards.css')+read('world.css')+read('photographs.css')
 const html=mapTemplate(read('template.html'),false).replace('<!--:styles-->',()=>styles).replace('/*:code*/',()=>code)
 return html
}
