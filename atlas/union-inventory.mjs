import {createHash} from 'node:crypto'
import vm from 'node:vm'

// The static track mesh and the running paths are two projections of the
// same terminal. Empty movements reference an arm, never another track.
export function compileUnion(read,rail,inventory,buildings,project){
 const {terminalPlan:g,trackX,terminalRail,terminalIsland,terminalFace,midwayZ,equipmentArm,terminalDwell,equipmentSeconds,equipmentDistance}=vm.runInNewContext(
  read('../src/union.ts')+'\n'+read('../src/terminal.ts')+'\n;({terminalPlan,trackX,terminalRail,terminalIsland,terminalFace,midwayZ,equipmentArm,terminalDwell,equipmentSeconds,equipmentDistance})',
  {clamp:(x,a,b)=>Math.max(a,Math.min(x,b))})
 const check=(ok,msg)=>{if(!ok)throw Error('Union Terminal · '+msg)}
 const station=inventory.limits.find(l=>l.id==='ST-001')
 const building=buildings.find(b=>b.key==='Union')
 check(building&&station,'missing building or station reservation')
 const north=inventory.lines.find(l=>l.id==='RR-003')
 const south=inventory.lines.find(l=>l.id==='RR-004')
 const ft=p=>project(p).map(n=>+n.toFixed(3))
 const platforms=Array.from({length:g.islands},(_,i)=>({
  number:i+1,x:terminalIsland(i),tracks:[1,-1].map(s=>terminalFace(i,s)).filter(Boolean)
 }))
 const tracks=Array.from({length:g.count},(_,i)=>{
  const n=i+1,id='T'+String(n).padStart(3,'0')
  const path=[]
  for(let z=g.north;z>=g.south;z-=2)path.push(ft({x:trackX(z)+terminalRail(i),z}))
  return {id,number:n,record:station.id+'-'+id,responsible:station.id,historicalNumber:null,
   platform:platforms.find(p=>p.tracks.includes(n))?.number||null,path}
 })
 const runs=rail.routes.map(r=>({...r,incoming:rail.arms[r.legs[r.k-1]?.arm],outgoing:rail.arms[r.legs[r.k]?.arm]}))
 const connections={}
 function connection(a,track){
  const i=rail.arms.indexOf(a)
  if(connections[i])return i
  const points=a.back?[...a.points].reverse():a.points
  const base=trackX(g.center)+terminalRail(track)
  check(points[0].z===g.center&&Math.abs(points[0].x-base)<.001,'berth '+i)
  const up=points[1].z>g.center
  const lead=north.parts.find(p=>p.track===track)
  const link=up?north.id+'/'+lead.suffix:south.id+'/M001'
  const z=up?g.north:g.south
  const j=points.findIndex(p=>up?p.z>=z:p.z<=z)
  check(j>0,'arm ends inside terminal '+i)
  const b=points[j-1],c=points[j],x=b.x+(c.x-b.x)*(z-b.z)/(c.z-b.z)
  const offset=Math.abs(x-trackX(z)-terminalRail(track))
  check(offset<.4,'track mismatch '+i+' · '+offset)
  if(up){
   const m=points.findIndex(p=>p.z>=35)
   const u=points[m-1],v=points[m],end=ft({x:u.x+(v.x-u.x)*(35-u.z)/(v.z-u.z),z:35})
   const target=lead.path.at(-1)
   check(Math.hypot(end[0]-target[0],end[1]-target[1])<.02,'north lead '+i)
  }
  connections[i]={track:track+1,link,offset,side:up?'North':'South',boundary:ft({x,z})}
  return i
 }
 // Clip the reference-car motion at the simulated 67-second limit.
 // Points are stored once per arm, in the actual direction of travel.
 const movements={},paths={},equipment={}
 function trace(a,i){
  if(movements[i])return
  const span=equipmentDistance(equipmentSeconds)
  const path=a.back?[...a.points].reverse():a.points
  const distance=p=>Math.abs(p.s-path[0].s)
  // Allow room beyond the reference car for its engine and trailing coach.
  const last=path.findIndex(p=>distance(p)>=span+52)
  check(last>0,'short replay path '+i)
  paths[i]=path.slice(0,last+1).map(p=>[p.x,p.z,distance(p)])
  const j=path.findIndex(p=>distance(p)>=span)
  check(j>0,'empty movement length '+i)
  const b=path[j-1],c=path[j],u=(span-distance(b))/(distance(c)-distance(b))
  const points=path.slice(0,j).concat({x:b.x+(c.x-b.x)*u,z:b.z+(c.z-b.z)*u})
  movements[i]=(a.back?points.reverse():points).map(ft)
 }
 const calls=runs.map(r=>{
  const {k,track,back,id,names,name,family}=r
  const arrive=!!r.incoming,depart=!!r.outgoing
  const incoming=arrive?connection(r.incoming,track):null
  const outgoing=depart?connection(r.outgoing,track):null
  const times=r.days.slice(0,3).map(d=>d.starts[0]+d.byTrip[0][k])
  const call={id,back,name,family,track:track+1,from:names[0],to:names.at(-1),incoming,outgoing,times}
  if(!arrive||!depart){
   const a=equipmentArm(runs,track,arrive)
   check(a,'missing equipment path '+name)
   const start=arrive?45:-terminalDwell(r)-equipmentSeconds
   const arm=connection(a,track)
   const {number,label,hull,trim,spec,paint}=r
   equipment[id]={name,family,number,label,hull,trim,spec,paint}
   trace(a,arm)
   call.move={kind:arrive?'Clear':'Position',arm,start,end:start+equipmentSeconds}
  }
  return call
 })
 const facilities=[
  {id:station.id,tab:'stations',name:building.name,subtitle:building.address,building:building.key,aliases:['Union Station','Union Depot','Ferris Plaza','midway','passenger platforms']},
  {id:'YD-001',tab:'yards',name:'Union Terminal yard',subtitle:'Passenger equipment',aliases:['switching','coach','empty cars','position','clear']}
 ]
 // ICC 2903, pp. 4–5. The two running tracks are freight, outside
 // the passenger numbering scheme. No additional surveyed geometry.
 const freight={source:'ICC 2903',from:'North Tower',to:'South Tower',miles:.57,
  tracks:[1,2].map(number=>({number,kind:'Through freight',geometry:null}))}
 const data={facilities,movements,freight,tracks,platforms,calls,connections,midwayZ,limits:station,geometry:g}
 const revision=createHash('sha256').update(inventory.revision+JSON.stringify(data)).digest('hex').slice(0,12)
 return {...data,revision,paths,equipment}
}
