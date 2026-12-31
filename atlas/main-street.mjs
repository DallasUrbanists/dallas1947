import fs from 'node:fs'
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'))
const city=read('main-dallas.json'),osm=read('main-osm.json')
const round=n=>Math.round(n*100)/100
const dist=([a,b],[x,y])=>Math.hypot(x-a,y-b)
const length=p=>p.slice(1).reduce((n,q,i)=>n+dist(p[i],q),0)
const median=values=>{
 const v=values.filter(x=>x>0).sort((a,b)=>a-b)
 return v.length?Math.round((v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2):null
}

// Reuse the registered graph and retain intermediate bends between graph ties.
// Cut by stable coordinates, never by mutable node numbers or display object IDs.
export function registeredTrace(input,id){
 const {graph}=input.network
  const edges=graph.links[id]
  const nodes=[...edges.map(([a])=>graph.nodes[a]),graph.nodes[edges.at(-1)[1]]]
  const points=input.names.find(o=>o.id===id)?.points||input.network.roads[input.network.ids.indexOf(id)][5]
  return [...nodes,...points.filter(([x])=>x>nodes[0][0]+1&&x<nodes.at(-1)[0]-1&&!nodes.some(([u])=>Math.abs(x-u)<1))]
   .sort((a,b)=>a[0]-b[0])
}
export function mainTraces(input,road,surveyFeet){
 const source=id=>registeredTrace(input,id)
 const end=(id,i)=>surveyFeet(input.observations.find(o=>o.id===id).points.toSorted((a,b)=>a[0]-b[0]).at(i)).map(v=>+v.toFixed(3))
 const west=source('estimate-787f535c532fd1')
 const east=[]
 for(const id of ['return-main','trace-main-east','estimate-604df11e2ed544','car-junius-1','estimate-2436f8afacc1e6']){
  const run=source(id)
  if(east.length&&dist(east.at(-1),run[0])>.01)throw Error('Main trace gap at '+id)
  east.push(...run.slice(east.length?1:0))
 }
 const houston=end('dt-main-houston-record',0)
 west.push([-2971,-321],houston)
 if(dist(east[0],end('dt-main-harwood-pearl',-1))>.01)throw Error('Main trace gap at Pearl')
 let start=0
 for(const s of road.segments.filter(s=>s.reconstruction)){
  const path=s.reconstruction==='plaza'?west:east
  const stop=path.findIndex(([x])=>x===s.endX)
  if(stop<=start)throw Error('Missing Main tie '+s.id)
  s.trace=path.slice(start,stop+1)
  s.evidence='Inferred'
  if(path===east)start=stop
 }
 if(start!==east.length-1)throw Error('Incomplete Main trace')
}

// The comparison is a spatial crosswalk, not an assertion of matching curbs.
// Use projected station, so both carriageways and the bend at Canton survive.
function project([x,y],points){
 let best=Infinity,at=0,offset=0
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],dx=points[i][0]-a,dy=points[i][1]-b,L=Math.hypot(dx,dy)
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(L*L)))
  const d=Math.hypot(x-a-t*dx,y-b-t*dy)
  if(d<best){best=d;at=offset+t*L}
  offset+=L
 }
 return {at,d:best}
}

export function compareStreet(road,observations,surveyFeet,city,osm){
 const obs=new Map(observations.map(o=>[o.id,o]))
 let path=[],offset=0
 const runs=[]
 const ranges=road.segments.map(s=>{
  const pts=s.trace||obs.get(s.survey)?.points.map(surveyFeet)
  if(pts&&s.vertices?.[0]&&!s.trace)pts.reverse()
  if(!pts)return null
  if(!path.length||road.gaps?.some(g=>g.to===s.from)){
   offset+=length(path)
   path=[]
   runs.push({path,offset})
  }else if(dist(pts[0],path.at(-1))>.01)throw Error("Broken street tie "+s.id)
  const start=offset+length(path)
  path.push(...pts.slice(path.length?1:0))
  return {s,start,end:offset+length(path)}
 }).filter(Boolean)
 const pin=p=>{
  const q=surveyFeet(p)
  return runs.map(({path,offset})=>{
   const {at,d}=project(q,path)
   return {at:at+offset,d}
  }).sort((a,b)=>a.d-b.d)[0]
 }
 const line=rows=>rows.map(row=>{
  const points=row.geometry.map(pin)
  const a=points.map(p=>p.at)
  return {row,lo:Math.min(...a),hi:Math.max(...a),near:points.some(p=>p.d<=100)}
 }).filter(o=>road.id==='RD-001'||o.near)
 const pav=line(city.pavement.filter(p=>p.sb_id!==road.spur?.pavement)),ways=line(osm.ways),plan=line(city.cbd)
 const points=Object.fromEntries(['terrain','signals','lights','signs'].map(key=>[key,city[key].map(r=>({...r,...pin(r.geometry)}))]))
 const plans=line(city.plan)
 const results={}
 for(const {s,start,end} of ranges){
  const overlap=rows=>rows.filter(({lo,hi})=>
   Math.min(hi,end)-Math.max(lo,start)>Math.min(15,(hi-lo)*.5)).map(o=>o.row)
  const sections=overlap(pav),osmRows=overlap(ways)
  // The junction polygon has both endpoints on Good. Keep it on the approach.
  if(s.id==='RD-007-S018'){
   const i=sections.findIndex(p=>p.sb_id===44588)
   if(i>=0)sections.splice(i,1)
  }
  // Pearl moved. The westbound turn ends at Pearl, short of the lost 2100 block.
  if(s.id==='RD-006-S015'){
   for(const [rows,key,id] of [[sections,'sb_id',110122],[osmRows,'way',49857878]]){
    const i=rows.findIndex(o=>o[key]===id)
    if(i>=0)rows.splice(i,1)
   }
  }
  // The two modern Carroll leads continue beyond the 1947 Columbia tie.
  if(road.id==='RD-001'&&s.to==='IN-089')for(const p of city.pavement.filter(p=>[31059,63883,31058].includes(p.sb_id)))
   if(!sections.includes(p))sections.push(p)
  if(road.id==='RD-003'&&s.reconstruction==='plaza'){
   for(const o of osm.ways.filter(o=>o.way===9991197))if(!osmRows.includes(o))osmRows.push(o)
  }
  const linked=rows=>rows.filter(w=>sections.some(r=>r.sb_id===w.SB_ID))
  const nearby=key=>points[key].filter(o=>o.at>=start&&o.at<end&&o.d<100)
  const walks=linked(city.walks),ramps=linked(city.ramps)
  const sidewalks=['Left','Right'].map(side=>walks.filter(w=>w.SIDE_OF_RD===side&&w.WIDTH>0).map(w=>w.WIDTH))
  const unique=a=>[...new Set(a.filter(Boolean))]
  const detail=road.id!=='RD-001'?{
   roads:sections.map(p=>p.Dalroads_ID),cbd:overlap(plan).map(p=>p.CBD_ID),
   plan:overlap(plans).map(p=>p.UNIQUEID),
   walkIDs:walks.map(w=>w.ID),rampIDs:ramps.map(w=>w.ID),missingIDs:linked(city.missing).map(w=>w.ID),
   lightIDs:nearby('lights').map(o=>o.OBJECTID),signIDs:nearby('signs').map(o=>o.OBJECTID),terrainIDs:nearby('terrain').map(o=>o.OBJECTID),
   speeds:unique(city.city.filter(r=>sections.some(p=>p.Dalroads_ID===r.SEGMENT_ID)).map(r=>r.SPEED)),
   cbdWidths:unique(overlap(plan).map(p=>p.EX_PAV)),proposals:unique(overlap(plan).map(p=>p.PR_PAV))
  }:{}
  if(['RD-002','RD-004','RD-005','RD-006','RD-007'].includes(road.id)){
   detail.planSections=overlap(plans).map(p=>({id:p.UNIQUEID,text:p.DESCRIPTION}))
   detail.signalIDs=points.signals.filter(o=>o.at>=start-70&&o.at<=end+70&&o.d<130).map(o=>o.id)
   detail.terrainTies=nearby('terrain').map(o=>o.OBJECTID+'@'+o.geometry)
  }
  if(['RD-004','RD-005','RD-006','RD-007'].includes(road.id)){
   detail.operations=overlap(plan).map(o=>({id:o.CBD_ID,operation:o.OPERAT,ordinance:o.ORDNC_NO}))
   detail.access=osmRows.map(o=>({id:o.way,kind:o.tags.highway,oneway:o.tags.oneway||null,bicycle:o.tags.bicycle||null}))
  }
  results[s.id]={...detail,start:round(start),end:round(end),widths:unique(sections.map(p=>p.width_ft)),
   surfaces:unique(sections.map(p=>p.pave_type)),sidewalks,walkRecords:walks.length,missing:linked(city.missing).length,
   ramps:ramps.filter(r=>r.MISSING==='N').length,lights:nearby('lights').length,signs:nearby('signs').length,
   signals:points.signals.filter(o=>o.at>=start-70&&o.at<=end+70&&o.d<130).map(o=>o.name),
   contours:nearby('terrain').map(o=>o.Elevation),row:unique(overlap(plan).map(p=>p.EX_ROW)),
   laneTags:unique(osmRows.map(o=>o.tags.lanes)),ways:osmRows.map(o=>o.way),
   sections:sections.map(p=>({id:p.sb_id,block:p.Block,length:p.length_ft,width:p.width_ft||null,flow:p.travel_dir,
    year:p.insp_year,condition:p.blend_cond,material:p.pave_type})),
   segments:sections.map(p=>p.sb_id),construction:unique(sections.map(p=>p.cons_year)),
   inspections:unique(sections.map(p=>p.insp_year)),divided:road.id==='RD-007'?sections.some(p=>[83078,105696,104794].includes(p.sb_id)):road.id==='RD-006'?sections.some(p=>[22,30].includes(p.width_ft)):['RD-004','RD-005'].includes(road.id)?false:road.id==='RD-003'?sections.some(p=>p.width_ft===20&&p.Block===3700):sections.some(p=>/Bound/.test(p.travel_dir))}
 }
 return results
}

const profiles={
 plaza:['BR-001 · Triple Underpass','The central roadway drops below the tracks. The pedestrian passages run outside Elm and Commerce.'],
 approach:['Pearl–Good · Dallas maps, plates 8 and 14','Continue the downtown section across the later expressway site. The Hawkins tie and the next crossing are approximate.'],
 ellum:['Deep Ellum · 1945 aerial and district maps','Use the recorded pavement width and available sidewalk readings as working dimensions. The city dates the pavement to 1989.'],
 east:['East Dallas · Junius route and street grid','Carry the Atlas road section through the later divided approaches. The turn near Canton and the Columbia junction are approximate.']
}
function mainBlock(s,modern,junctions,road,choice){
 const {trace,reconstruction:key}=s
 const [source,note]=choice?[choice.basis,choice.note]:profiles[key]
 const plaza=key==='plaza',approach=key==='approach',ellum=key==='ellum'
 const width=choice?.width??(plaza?40:approach?52:ellum?median(modern.widths)||40:44)
 const walks=choice?.walks??modern.sidewalks.map(values=>plaza?0:approach?14:median(values)||(ellum?12:6))
 const span=round(length(trace)),ties=[trace[0],trace.at(-1)]
 const [[x,y],[u,v]]=ties,bearing=round(Math.atan2(u-x,y-v)*180/Math.PI)
 const profile=plaza?read('../model/elevations.json').surfaces.find(o=>o.id==='plaza-road').profile:null
 // Register the road cut to the shared rail centre, then to Houston.
 const low=plaza?project(choice?.railCentre??(choice?[-2963.961,-403.84]:[-2945.174,-328.692]),trace).at:0
 const lead=choice?.railCentre?Math.max(0,low-160/.3048):0
 const stations=(profile?profile.filter(([t])=>t>=10).map(([t,h])=>[t<=170?lead+(low-lead)*(t-10)/160:low+(span-low)*(t-170)/139,h/.3048]):
  [0,.25,.5,.75,1].map(f=>[span*f,0])).map(([at,h])=>({at:round(at),y:round(h),piece:0,clear:[null,null],fields:{}}))
 if(lead)stations.unshift({at:0,y:0,piece:0,clear:[null,null],fields:{}})
 const block={alignment:{ties,model:ties,surveyLength:span,span,bearing,modelBearing:bearing,vertices:trace.length},
  parts:[{from:0,to:span,curbs:[width/2,width/2],walks,reading:[null,null,null],clear:[null,null],legal:null,
   lanes:choice?.lanes??(ellum?2:4),use:[null,null]}],stations,faces:s.faces.map(f=>({...f,cells:[],sites:[]})),poles:[],stops:[]}
 for(const [i,id] of [s.from,s.to].entries()){
  const j=junctions[id]??={id,road:road.id,name:road.name+' & '+road.intersections[id],approaches:[],at:ties[i],
   links:[],corners:[],limit:null,elevation:stations.at(i?-1:0).y,radii:[],returns:null,crossings:null,control:null,trackJunction:null,reconstruction:true}
  if(j.reconstruction&&dist(j.at,ties[i])>.01)throw Error('Moved junction '+id)
  j.links.push(s.id)
  j.approaches.push((i?'West':'East')+' · '+road.aliases[0])
  if(j.reconstruction&&!road.sharedJunctions?.[id]&&!j.approaches.includes(road.intersections[id]))j.approaches.push(road.intersections[id])
 }
 return {block,basis:source,note,pieces:[{built:false,paving:width+' ft',walks:walks.join(' / ')+' ft',
  lanes:block.parts[0].lanes,curbs:[],alignment:'Inferred',dimensions:'Inferred'}]}
}

// Append individual Atlas map targets after the simulation and terrain compile.
// Do not replace the parent network edges used by through routes.
export function attachStreet(cityMap,main,observations,surveyFeet,reference={city,osm}){
 const {streets,junctions}=cityMap.streetRegister
 const road=streets.find(r=>r.id===main.id)
 const grid=new Map(road.segments.map(s=>[s.id,s]))
 const comparison=compareStreet(main,observations,surveyFeet,reference.city,reference.osm)
 if(main.gaps)road.gaps=main.gaps
 if(main.sharedJunctions)road.sharedJunctions=main.sharedJunctions
 if(main.spur)road.spur=main.spur
 road.aliases=main.aliases
 road.intersections=main.intersections
 road.district=main.district
 road.referenceDate=reference.city.retrieved
 road.currentPaths=reference.city.pavement.filter(p=>main.id!=="RD-007"||p.name==="PACIFIC AVE").map(p=>p.geometry)
 if(main.id==='RD-004')road.pedestrianPaths=reference.osm.ways.filter(o=>o.tags.highway==='pedestrian').map(o=>o.geometry)
 if(main.id==='RD-003')road.currentPaths.push(...reference.osm.ways.filter(o=>o.way===9991197).map(o=>o.geometry))
 road.segments=main.segments.map(s=>{
  const {id,from,to,faces,trace,vertices,reconstruction,sharedWith,evidence}=s
  const modern=comparison[id]
  const choice=reference.choice?.(s,modern,grid.get(id))
  const context=choice?{claims:choice.claims,flow:choice.flow,note:choice.note}:{}
  if(!reconstruction)return {...grid.get(id),modern,...context}
  const section=mainBlock(s,modern,junctions,road,choice)
  const object=String(cityMap.objects.length)
  cityMap.objects.push({type:'street',id:object,name:road.aliases[0],label:'',width:parseFloat(section.pieces[0].paving),paths:[trace]})
  return {id,from,to,faces,object,vertices,reconstruction,sharedWith,existence:evidence,modern,...section,...context}
 })
}
