import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
// Reuse the game's geometry factories without starting the simulation.
export function modelSource(files){
 const modules=files.filter((n,i)=>i<=files.indexOf('priority')&&!['through','weekend','fleet','activity','motors','journeys','connections','calendar','store','cast'].includes(n)||['survey','union','terminal','locomotive','bridge','valley-mesh'].includes(n))
 const data={TRIPS:'model/trips',STREET:'transport/streets/street',PARCELS:'model/parcels',SECTIONS:'model/sections',REVIEW56:'model/review56',LOCAL_DATA:'transport/local/services'}
 const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n')
 return ['function atlasModels(){',...Object.entries(data).map(([k,v])=>'const '+k+'='+read(v+'.json')+';'),...modules.map(m=>stripTypeScriptTypes(read('src/'+m+'.ts'))),read('atlas/geometry.js'),'}'].join('\n')
}

