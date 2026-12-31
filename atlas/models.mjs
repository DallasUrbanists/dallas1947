import vm from 'node:vm'
import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
// Reuse the game's geometry factories without starting the simulation.
export function modelSource(files,through,coaches){
 const modules=files.filter((n,i)=>i<=files.indexOf('priority')&&!['through','journeys','connections','calendar','cast'].includes(n)||['survey','union','terminal','locomotive','bridge','valley-mesh'].includes(n))
 const data={TRIPS:'model/trips',STREET:'transport/streets/street',PARCELS:'model/parcels',SECTIONS:'model/sections',REVIEW56:'model/review56',LOCAL_DATA:'transport/local/services'}
 const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n')
 const code=m=>stripTypeScriptTypes(read('src/'+m+'.ts'))
 // Run the same stop placement code as the game. Only fixed objects in the
 // downtown grid are needed here, never timetables or intercity paths.
 const placement=['motion','metric','network'].map(code).concat(
  code('through').split('const cityLines=')[0],
  'const coachRoutes='+code('coaches').split('const coachRoutes=')[1].split('const coachRoads=')[0],
  '({localRoutes,coachRoutes})').join('\n;')
 const {localRoutes,coachRoutes}=vm.runInNewContext(placement,{THROUGH:structuredClone(through),COACHES:coaches,
  ...Object.fromEntries(['TRIPS','STREET','LOCAL_DATA'].map(k=>[k,JSON.parse(read(data[k]+'.json'))]))})
 const stop=({name,sideX,sideZ,yaw,x,z})=>({name,sideX,sideZ,yaw,x,z})
 const routes=localRoutes.filter(r=>r.through).map(({index,kind,line,stops})=>({index,kind,line,through:true,
  stops:stops.filter(q=>q.x>=-91&&q.x<=1152&&q.z<=273&&q.z>=-338).map(stop)}))
 const buses=coachRoutes.filter(r=>r.outgoing).map(r=>({outgoing:true,line:r.line,platform:stop(r.platform)}))
 return ['function atlasModels(){',...Object.entries(data).map(([k,v])=>'const '+k+'='+read(v+'.json')+';'),...modules.map(code),
  'const MILESTONE=5,operatingLine=i=>localRoutes[i],coachRoutes='+JSON.stringify(buses)+';',
  'for(const r of '+JSON.stringify(routes)+')localRoutes[r.index]=r;',read('atlas/geometry.js'),'}'].join('\n')
}

