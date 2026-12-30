import fs from 'node:fs'
import {fileURLToPath} from 'node:url'

// Distance from a survey control to a continuous train path in Atlas feet.
// Comparing just vertices would count sampling intervals as discrepancies.
function separation([x,y],path){
 let nearest=Infinity
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],dx=path[i][0]-a,dy=path[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
  nearest=Math.min(nearest,Math.hypot(x-a-t*dx,y-b-t*dy))
 }
 return nearest
}
export function checkSouth(u,rail,reg,project){
 const approach=reg.lines.find(r=>r.id==='RR-004').parts[0]
 const paths=Object.entries(u.connections).filter(([,a])=>a.side==='South').map(([i])=>rail.arms[i].points.map(project))
 const controls=approach.path.map(point=>{
  const distances=paths.map(path=>separation(point,path))
  return {point,minFeet:Math.min(...distances),maxFeet:Math.max(...distances)}
 })
 return {approach:approach.id,arms:paths.length,controls}
}
export function facilityScope(u,query){
 const name=query.toLowerCase().trim().replace('/','-')
 if(['union','union terminal','dallas union terminal'].includes(name))throw Error('Choose ST-001 for station, YD-001 for yard, or Buildings/Union for architecture.')
 const f=u.facilities.find(f=>[f.tab,f.name,...f.aliases].some(k=>k.toLowerCase()===name)||name===f.id.toLowerCase()||name.startsWith(f.id.toLowerCase()+'-'))
 if(!f)throw Error('Unknown facility. Use ST-001 or YD-001.')
 const suffix=name.startsWith(f.id.toLowerCase()+'-')?name.slice(f.id.length+1).toUpperCase():null
 const yard=f.tab==='yards'
 const calls=u.calls.filter(c=>!yard||c.move)
 const tracks=u.tracks.filter(t=>(suffix===null||suffix===t.id)&&(!yard||calls.some(c=>c.track===t.number)))
 if(!tracks.length)throw Error('No such track in this scope.')
 const selected=calls.filter(c=>tracks.some(t=>t.number===c.track))
 const links=selected.flatMap(c=>yard?[c.move.arm]:[c.incoming,c.outgoing]).filter(i=>i!==null)
 return {revision:u.revision,facility:f.id,name:f.name,building:'Buildings/Union',
  reserved:u.limits,scope:yard?'Equipment movements only':'Station tracks and passenger access',
  records:tracks.map(t=>({id:t.record,platform:t.platform,responsible:t.responsible,
   northFeet:t.path[0],southFeet:t.path.at(-1)})),
  approaches:[...new Set(links.map(i=>u.connections[i].link))],
  outside:[yard?'ST-001':'YD-001','Buildings/Union','RR-003','RR-004',...u.tracks.filter(t=>!tracks.includes(t)).map(t=>t.record)],
  excludedFreight:u.freight,
  services:selected.map(c=>({id:c.id,direction:c.back?'return':'out',track:c.track,...(yard?{movement:c.move}:{times:c.times})}))}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const html=fs.readFileSync(new URL('index.html',import.meta.url),'utf8')
 const u=JSON.parse(html.split('const unionRegister=')[1].split(';\n')[0])
 const query=process.argv.slice(2).join(' ')
 console.log(JSON.stringify(query?facilityScope(u,query):u.facilities,null,2))
}
