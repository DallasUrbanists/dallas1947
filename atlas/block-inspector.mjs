// Join survey ties and projected game geometry at build time. Never turn
// matching street addresses into claims about parcel ownership or entry.
import fs from 'node:fs'
import vm from 'node:vm'
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8')
const json=p=>JSON.parse(read(p+'.json'))
const round=x=>Math.round(x*100)/100
const feet=m=>round(m/.3048)
const length=pts=>pts.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-pts[i][0],y-pts[i][1]),0)
function adapters(grid){
 const code=[read('roadmap/registration.js'),read('src/metric.ts').split('function poseM')[0],
  read('src/landscape.ts').split('function inGround')[0],read('src/valley.ts'),read('src/elevation.ts'),
  read('src/district.ts').split('const namesByRow')[0],
  read('src/motors.ts').split('const motorClock')[0],
  '({metres,relief,surveyFeet,atlasFeet,lampSites,motorJunctions})'].join('\n')
 return vm.runInNewContext(code,{STREET:grid,ELEVATION_DATA:json('model/elevations'),
  mix:(a,b,t)=>a+(b-a)*t,clamp:(x,l,h)=>Math.min(h,Math.max(l,x))})
}

function accessRecords(details,blocks){
 const plans=json('roadmap/plan-buildings'),clover=plans.updates['trace-canton-east']
 const [name,path,area]=plans.extras.find(([name])=>name==='Taylor Alley')
 const rows=[
  {id:'AL-001',name:clover.name,path:clover.points,area:clover.location,ref:'Deep Ellum street plans'},
  {id:'AL-002',name,path,area:'Deep Ellum · '+area.split(', ')[1],ref:'Sanborn · 23 and 24'},
  ...details.access
 ]
 const ids=new Set()
 for(const o of rows){
  if(ids.has(o.id)||o.blocks?.some(id=>!blocks[id])||!o.area||!o.ref||
    (o.kind==='Service road'?!/^SR-\d+$/.test(o.id)||!o.name||o.publicAccess!==true:!/^AL-\d+$/.test(o.id)))
   throw Error('Invalid access record '+o.id)
  ids.add(o.id)
 }
 return rows.map(o=>({kind:'Alley',name:'Unnamed alley',publicAccess:null,...o}))
}

export function inspectBlocks({grid,observations,network},register,review){
 const {metres,relief,surveyFeet,atlasFeet,lampSites,motorJunctions}=adapters(grid)
 const lamps=lampSites.filter(p=>!p.axis).map(p=>({...metres(p),sign:Math.abs(p.d)===10.6}))
 const parcels=json('model/parcels'),sections=json('model/sections')
 const sites=new Map(json('roadmap/survey').buildings.map(b=>[b.id,b]))
 const keys=new Map(json('atlas/buildings').flatMap(b=>b.sites.map(id=>[id,b.key])))
 const trips=json('model/trips'),local=json('transport/local/services')
 const samples=json('atlas/placement-samples')
 const details=json('atlas/street-details')
 const obs=new Map(observations.map(o=>[o.id,o]))
 const approaches=new Map(),blocks={},junctions={}
 for(const o of observations)for(const [a,b] of network.graph.links[o.id]||[]){
  for(const [n,m] of [[a,b],[b,a]]){
   const [x,y]=network.graph.nodes[n],[u,v]=network.graph.nodes[m]
   if(!approaches.has(n))approaches.set(n,new Set())
   const d=Math.abs(x-u)>Math.abs(y-v)?u>x?'East':'West':v<y?'North':'South'
   approaches.get(n).add(d+' · '+o.name)
  }
 }
 const projected=([x,z])=>metres({x,z})
 const toXY=p=>[feet(p.x),feet(p.z)]
 const first=arr=>arr[0],last=arr=>arr.at(-1)
 function frontage(face,pieces){
  const sign=face.side==='north'?1:-1,sitesOnFace=[],cells=[]
  for(const [cell,[,j]] of Object.entries(parcels.cells)){
   const piece=pieces[0]
   if(j!==piece.j-(sign===1?0:1))continue
   const [left,bottom,right,top]=parcels.frames[cell]
   const z=sign===1?bottom:top
   const min=Math.max(piece.a,projected([left,z]).x),max=Math.min(last(pieces).b,projected([right,z]).x)
   if(max<=min)continue
   cells.push({cell,interval:[min,max].map(x=>feet(x-pieces[0].a))})
   for(const item of sections[cell]||[]){
    const site=sites.get(item.id)??(item.id.includes('-ALT')?{address:'',confidence:'model only'}:null)
    if(!site||site.status==='excluded')continue
    const wall=item.p.map(projected)
    const delta=wall.map(p=>sign*(p.z-piece.z))
    const gap=Math.min(...delta)
    const edge=wall.filter((p,i)=>delta[i]<=gap+2)
    const x=edge.map(p=>p.x)
    if(item.id==='C2-P11'&&sign===1)x.push(projected([12,12]).x)
    const lo=Math.max(piece.a,Math.min(...x)),hi=Math.min(last(pieces).b,Math.max(...x))
    if(hi-lo<.35||gap>19||gap<0)continue
    const interval=[lo,hi].map(x=>feet(x-pieces[0].a))
    const doors=[]
    if(item.id==='C2-P11'&&sign===1){
     const p=metres({x:18.4,z:12})
     doors.push({at:feet(p.x-pieces[0].a),threshold:feet(.155),open:true,ref:'Corner shop interior'})
    }
    if(item.id==='C3W-P05'&&sign===-1){
     // Four bays in buildMainWestLandmark, east to west.
     const [a,b]=item.p.slice(2).map(projected)
     for(let i=0;i<4;i++){
      const t=(i+(i%2?.31:.69))/4
      doors.push({at:feet(a.x+(b.x-a.x)*t-pieces[0].a),threshold:null,sill:feet(.131),open:false,ref:'Graham-Brown façade'})
     }
    }
    sitesOnFace.push({site:item.id,key:keys.get(item.id),address:site.address,confidence:site.confidence,
     interval,offset:feet(doors[0]?.open?metres({x:18.4,z:12}).z-piece.z:gap),
     boundary:null,setback:null,driveways:null,doors})
   }
  }
  return {id:face.id,side:face.side,cells,sites:sitesOnFace.sort((a,b)=>a.interval[0]-b.interval[0])}
 }
 for(const road of register.streets){
  const rows=road.segments.filter(s=>!s.unresolved)
  const uses=new Map()
  for(const s of rows){
   const o=obs.get(s.survey)
   const trace=o.points.map(surveyFeet)
   if(s.vertices[0])trace.reverse()
   const parts=s.grid.map(key=>{
    const [,i,j]=key.split('/').map(Number)
    const p={key,i,j,a:grid.x[i],b:grid.x[i+1],z:grid.z[j]}
    if(!uses.has(key))uses.set(key,[])
    uses.get(key).push({p,weight:length(trace)/s.grid.length})
    return p
   })
   blocks[s.id]={trace,parts}
  }
  // Apportion a shared model run only once. A split is a display estimate.
  for(const list of uses.values()){
   const total=list.reduce((n,t)=>n+t.weight,0)
   let f=0
   for(const {p,weight} of list){
    const {a,b}=p
    p.a=a+(b-a)*f
    f+=weight/total
    p.b=a+(b-a)*f
   }
  }
  for(const s of rows){
   const block=blocks[s.id],{trace,parts}=block
   const start=first(parts),end=last(parts),span=end.b-start.a
   const tie=[first(trace),last(trace)]
   const bearing=([x,y],[u,v])=>round((Math.atan2(u-x,y-v)*180/Math.PI+360)%360)
   const model=[atlasFeet({x:start.a,z:start.z}),atlasFeet({x:end.b,z:end.z})]
   block.alignment={ties:tie.map(p=>p.map(round)),model:model.map(p=>p.map(round)),surveyLength:round(length(trace)),
    bearing:bearing(...tie),modelBearing:bearing(...model),vertices:trace.length,span:feet(span)}
   block.faces=s.faces.map(face=>frontage(face,parts))
   const links=network.graph.links[s.survey]
   const nodes=[first(links)[0],last(links)[1]].sort((a,b)=>network.graph.nodes[a][0]-network.graph.nodes[b][0])
   for(const [k,id] of [s.from,s.to].entries()){
    const x=k?end.b:start.a,z=start.z
    const ix=Object.keys(grid.x).find(n=>Math.abs(grid.x[n]-x)<1e-5)
    const cross=[start.j-1,start.j].map(j=>grid.segments['V/'+ix+'/'+j]).filter(v=>v?.active)
    const widths=cross.map(v=>Math.max(v.pl,v.pr))
    const junction=junctions[id]??={id,road:road.id,name:road.name+' & '+road.intersections[id],
     approaches:[...approaches.get(nodes[k])].sort(),at:toXY({x,z}),links:[],corners:[],
     limit:widths.length?feet(Math.max(...widths)):null,elevation:feet(relief.ground({x,z})),
     radii:[...new Set(cross.map(v=>feet(v.lanes>=4?2.48:1.94)))],
     returns:cross.length?'Quarter arcs':null,crossings:null,
     control:motorJunctions.some(m=>m.i===Number(ix)&&m.j===start.j)?'Traffic signals':null,trackJunction:null}
    junction.links.push(s.id)
    for(const face of block.faces){
     const site=(k?last:first)(face.sites)
     junction.corners.push({face:face.id,side:face.side+' '+(k?'west':'east'),site:site?.site,key:site?.key})
    }
   }
   block.parts=parts.map(p=>{
    const g=grid.segments[p.key],checks=review[p.key].checks
    return {from:feet(p.a-start.a),to:feet(p.b-start.a),curbs:[feet(g.cl),feet(g.cr)],
     walks:[feet(g.pl-g.cl),feet(g.pr-g.cr)],reading:[checks.paving.reading,...checks.walks.reading||[null,null]],
     clear:[null,null],legal:null,lanes:g.lanes,use:[g.parkL,g.parkR]}
   })
   const stops=trips.stations.filter(p=>!p.vertical&&p.name.startsWith(road.aliases[0]+' & ')).map(p=>{
    const m=metres(p)
    return {name:p.name,at:feet(m.x-start.a),offset:feet(m.z-start.z)}
   }).filter(p=>p.at>=0&&p.at<=feet(span))
   block.stops=stops
   block.poles=lamps.filter(p=>p.x>=start.a&&p.x<end.b&&Math.abs(p.z-start.z)<10)
    .map(p=>({at:feet(p.x-start.a),offset:feet(p.z-start.z),sign:p.sign}))
   const points=samples[s.id]||[]
   const readings=details.measurements.filter(m=>m.segment===s.id)
   block.stations=[...new Set([0,.25,.5,.75,1].map(f=>feet(f*span)).concat(points.map(q=>q.at),
    readings.filter(m=>m.at!=null).map(m=>m.at),
    block.parts.map(p=>p.from),stops.map(p=>p.at),block.faces.flatMap(f=>f.sites.flatMap(t=>t.doors.map(d=>d.at)))))]
    .sort((a,b)=>a-b).map(at=>{
     const x=start.a+at*.3048,z=start.z,y=relief.ground({x,z})
     const piece=block.parts.findLastIndex(p=>p.from<=at)
     const clear=points.find(p=>p.at===at)?.clear||block.parts[piece].clear
     if(at<0||at>feet(span)||clear.some((w,k)=>w!=null&&(!Number.isFinite(w)||w<0||w>block.parts[piece].walks[k])))
      throw Error('Invalid walking sample on '+s.id)
     const fields={}
     for(const m of readings)if(m.at==null||m.at===at){
      if(!m.ref||!m.field||(m.historical!=null&&!m.confidence)||Object.hasOwn(fields,m.field))
       throw Error('Invalid reading on '+s.id)
      fields[m.field]={historical:m.historical,model:m.model,confidence:m.confidence,ref:m.ref,unit:m.unit}
     }
     return {at,y:feet(y),piece,clear,fields}
    })
   // Draw only the reference line where its tangent actually follows Main.
   const a=projected(trips.rail[0]),b=projected(trips.rail[1])
   if(start.z===grid.z[1]&&start.a<a.x&&end.b>b.x)
    block.rail={start:feet(Math.max(0,b.x-start.a)),end:feet(Math.min(span,a.x-start.a)),offset:feet(a.z-start.z),spacing:feet(local.railCenters),wire:feet(local.wire)}
   delete block.trace
  }
 }
 for(const id of [...Object.keys(samples),...details.measurements.map(m=>m.segment)])if(!blocks[id])throw Error('Missing block '+id)
 for(const [id,info] of Object.entries(details.intersections)){
  if(!junctions[id])throw Error('Missing intersection '+id)
  for(const k of ['control','crossings','trackJunction'])if(info[k])junctions[id][k]=info[k]
 }
 for(const d of details.frontages){
  const face=blocks[d.face.slice(0,-3)]?.faces.find(t=>t.id===d.face)
  if(!face?.sites.some(t=>t.key===d.building))throw Error('Missing frontage '+d.face)
  face.access={building:d.building,driveways:d.driveways,loading:d.loading}
 }
 return {blocks,junctions,access:accessRecords(details,blocks)}
}
