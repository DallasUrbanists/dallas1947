// Export the live topology at build time, without importing the game into the map.
import vm from 'node:vm'
import {stripTypeScriptTypes} from 'node:module'

export function gameData(read){
 const load=f=>JSON.parse(read(f))
 const context={TRIPS:load('model/trips.json'),STREET:load('transport/streets/street.json'),
  LOCAL_DATA:load('transport/local/services.json')}
 const source=['motion','metric','network','transit-map'].map(f=>stripTypeScriptTypes(read('src/'+f+'.ts'))).join('\n')
 vm.runInNewContext(source+`
 function mapPoint(p){const q=metres(p);return {x:q.x,y:-q.z}}
 const lines=mapServices()
 const lanes=transitCorridors(lines)
 this.services=lines.map(({id,line,name},i)=>{
   const r=localRoutes[id]
   const stops=(r?.stops||TRIPS.stations).map(s=>({name:s.name,...mapPoint(s)}))
   return {line,name,kind:r?.kind||'tram',sources:r?.ids||'D35 D78',stops,
     parts:lanes[i].parts.map(({a,b,h,lane})=>({a,b,h,lane}))}
 })
 `,context)
 const photos=load('roadmap/photos.json')
 for(const photo of photos){
  if(!/^D[0-9]+$/.test(photo.id)||new URL(photo.url).protocol!=='https:')throw Error('Invalid photo reference')
  if(photo.license){
   if(!['by','by-sa'].includes(photo.license))throw Error('Missing license')
   photo.image=read('roadmap/'+photo.id+'.b64').trim()
   if(!photo.image.startsWith('/9j/'))throw Error('Missing photo')
  }
 }
 return {services:context.services,photos,review:load('roadmap/game-review.json')}
}
