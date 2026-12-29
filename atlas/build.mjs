import fs from 'node:fs'
const here=name=>new URL(name,import.meta.url)
const read=name=>fs.readFileSync(here(name),'utf8').replaceAll('\r\n','\n')
const shared=name=>read('../roadmap/'+name)
const title=s=>(s||'').replace(/\s*\[\?\]|\?/g,'').trim()
const point=([x,y])=>[+x.toFixed(3),+y.toFixed(3)]
const paths=rings=>rings.map(p=>p.map(point))

// Positive list only. No development records, unserved streets, source
// descriptions, assessment colors or modern GIS aliases enter the Atlas.
export function playerData(model){
 const {features,allRoutes,places,locators,photos,cityDisplay,phaseStreetPaths,serviceFor}=model
 const sites=new Map(),tapers={},objects=[]
 for(const f of features){
  const lines=phaseStreetPaths(f,false)
  if(!lines.length||f.type==='crossing')continue
  const generic=/^(Plan outline|Building [A-Z]\d|Accessory structure |Open shelter |Street near )|\broof\b/i.test(f.name)
  const name=generic?(f.type==='street'?'Street':f.shelter?'Shelter':'Building'):title(f.name).replace(' · 1945 seating envelope','')
  const address=f.type==='building'&&f.sub.includes(' · Block ')&&!f.part?title(f.sub.split(' · Block ')[0]):''
  const id=String(objects.length)
  sites.set(f.id,objects.length)
  const {type,width,regional,shape,shelter,county,overview,channel,network}=f
  objects.push({type,id,name,address:address!==name?address:undefined,label:generic?'':f.label?name:'',
   width,regional,shape,shelter,county,overview,channel,network,paths:paths(lines)})
 }
 for(const [id,t] of Object.entries(model.tapers)){
  if(sites.has(id)&&sites.has(t.from))tapers[sites.get(id)]={from:String(sites.get(t.from)),feet:t.feet}
 }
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
  photos:photos.filter(p=>p.image).map(({site,subject,title,date,image,credit,url,license})=>
   ({site:sites.get(site),subject,title,date,image,credit,url,license}))}
}
export function buildAtlas(model){
 const payload=JSON.stringify(playerData(model)).replaceAll('<','\\u003c')
 const code='const city='+payload+';\n'+shared('map-layout.js')+'\n'+read('app.js').replace('/*:surface*/',()=>shared('map-surface.js'))
 const styles=shared('style.css')+shared('game-map.css')+read('style.css')
 const html=read('template.html').replace('<!--:styles-->',()=>styles).replace('/*:code*/',()=>code)
 fs.writeFileSync(here('index.html'),html)
 return html
}
