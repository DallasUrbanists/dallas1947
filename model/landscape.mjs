// Keep the working map's feature IDs, locator names and review notes private.
// Only geometry and nominal widths cross into the neighborhood layer.
import fs from 'node:fs'
import {survey} from '../transport/local/belmont.mjs'
const read=name=>JSON.parse(fs.readFileSync(new URL('../roadmap/'+name+'.json',import.meta.url)))
const xy=p=>{const {x,z}=survey(p);return [+x.toFixed(2),+z.toFixed(2)]}
const line=p=>p.map(xy)
function oval([x,z],w,d){
 return Array.from({length:24},(_,i)=>[Math.round(x+w*Math.cos(i*Math.PI/12)),Math.round(z+d*Math.sin(i*Math.PI/12))])
}
export function landscape(model,city){
 const streets=[],parks=[],water=[],streams=[],railways=[],buildings=[]
 const districts=city.locators.map(p=>[p.name,...xy(p.center)])
 const edges=city.outline.map(r=>r.flatMap((x,j)=>j%2?[]:[xy([x,r[j+1]])]))
 const all=edges.flat(),xs=all.map(p=>p[0]),zs=all.map(p=>p[1])
 // Broad-phase rejection only. Actual walk tests use every municipal ring.
 const west=Math.min(...xs)-950,east=Math.max(...xs)+950,north=Math.max(...zs)+950,south=Math.min(...zs)-950
 function context(points){
  let l=Infinity,r=-Infinity,t=-Infinity,b=Infinity
  for(const [x,z] of points){l=Math.min(x,l);r=Math.max(x,r);b=Math.min(z,b);t=Math.max(z,t)}
  return r>west&&l<east&&t>south&&b<north
 }
 for(const f of model.features){
  if(f.type!=='street')continue
  const width=f.width||32
  for(const p of model.phaseStreetPaths(f,true)){
   const path=line(p)
   if(path.length>1&&context(path))streets.push([width,path])
  }
 }
 for(const f of city.objects){
  const p=line(f.paths[0])
  if(!context(p))continue
  if(f.type==='park'){
   const name=f.name
   const size=/Golf|Country Club|Kiest|Cemetery|Marsalis|Stevens/.test(name)?285:135
   const shape=name==='Fair Park'?oval([4200,-855],535,443):p.length===1?oval(p[0],size,size*.81):p
   parks.push([name,shape])
  }
  if(f.type==='building')for(const ring of f.paths){
   const pts=line(ring)
   if(pts.length>=3)buildings.push([f.name.startsWith('Cotton Bowl')?2:f.shelter?1:0,pts])
  }
  if(f.type==='rail'&&f.county&&!/Electric|Interurban/.test(f.name)){
   // The Rock Island trace owns the common edge at the northwest throat.
   if(f.name.startsWith('Katy · Union')){
    const i=f.paths[0].findIndex(q=>String(q)==='-6290,-9438')
    if(i<1||String(f.paths[0][i+1])!=='-6090,-9242')throw Error('Review shared rail boundary')
    railways.push(p.slice(0,i+1),p.slice(i+1))
   }else railways.push(p)
  }
  // Use the registered main river course as a continuous approximation.
  // Smaller lakes and creek controls below come from the period studies.
  if(f.type==='water'&&f.shape==='line'&&/^(Trinity River|West Fork Trinity River|Elm Fork Trinity River|Turtle Creek)$/.test(f.name))
   streams.push([f.name,(f.channel||19)*.3048,p])
 }
 for(const f of read('geo-study').features){
  if(f.kind==='water'&&f.shape==='polygon')water.push([f.name,line(f.points)])
 }
 for(const [name,type,path] of read('landscape')){
  if(type==='water')water.push([name,line(path)])
  if(type==='stream'&&!/Trinity/.test(name))streams.push([name,/White Rock/.test(name)?13:/Five Mile/.test(name)?8:4,line(path)])
 }
 // Inferred open airfield reserve around the Atlas locator. Keep it distinct
 // from residential lots and the adjoining lake. No contemporary taxiway grid.
 parks.push(['Love Field',oval([-2190,8430],787,744)])
 return {streets,parks,water,streams,railways,buildings,districts}
}
