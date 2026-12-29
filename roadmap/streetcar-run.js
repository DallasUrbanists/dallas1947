// A destination number is not a timetable. The two arms here are a
// provisional through movement. The city road graph stays clipped, whereas
// a streetcar may use its own viaduct and extend beyond the boundary.
const tramFeet=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const tramMix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))

function streetcarRuns(routes,index,phase){
 const reviewed=corridorPlan(phase,index)
 const excluded=new Set(phase.reach.restricted)
 const shared=new Map()
 function follow([id,start,end],x,graph,road){
  const f=index.get(id)
  if(!f||!['rail','street'].includes(f.type)||excluded.has(id))throw Error('Missing street or track · '+id)
  const path=f.paths[0]
  const edge=graph?.links[id]
  if(road&&f.type!=='street')throw Error('Road vehicle requires a street · '+id)
  if(f.type==='rail'){
   if(edge||!x.roads.some(r=>r.id===id&&r.rail))throw Error('Check exclusive track · '+id)
  }else if(graph&&!x.outside.includes(id)){
   if(!edge?.length)throw Error('Missing street links · '+id)
   const expected=x.clipped[id]
   let total=0
   for(const [i,[a,b,d]] of edge.entries()){
    if(!graph.nodes[a]||!graph.nodes[b]||!(d>0)||(!expected&&i&&a!==edge[i-1][1]))throw Error('Broken street · '+id)
    total+=d
   }
   // The city's statutory limit can cut a street in several pieces.
   const feet=expected??path.slice(1).reduce((n,p,i)=>n+tramFeet(p,path[i]),0)
   if(Math.abs(feet-total)>1)throw Error('Incomplete street · '+id)
  }
  function position(p){
   let best=Infinity,at
   path.slice(1).forEach((b,i)=>{
    const a=path[i],dx=b[0]-a[0],dy=b[1]-a[1]
    const t=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)))
    const gap=tramFeet(p,tramMix(a,b,t))
    if(gap<best){best=gap;at=i+t}
   })
   if(!(best<.01))throw Error('Review station · '+id)
   return at
  }
  const a=position(start),b=position(end)
  const via=path.slice(Math.floor(Math.min(a,b))+1,Math.ceil(Math.max(a,b)))
  const points=[start,...(a>b?via.reverse():via),end].filter((p,i,pts)=>!i||tramFeet(pts[i-1],p)>.0001)
  if(points.length<2)throw Error('Empty segment · '+id)
  return {id,street:f.name==='Unnamed street'?(road?'West Commerce':'McKinney'):f.name,points,rail:f.type==='rail',reverse:a>b}
 }
 function trip(r){
  if(r.test.error)throw Error(r.test.error)
  const road=!r.tram
  const plan=streetItineraries[r.line]
  const audited=!plan&&!!corridorNotes[r.line]
  let links,from,to,note,returning=null
  if(plan){
   ;[from,to]=plan.terminals
   note=corridorNotes[r.line]
   // These approved cuts are a separate directed graph. They may lie
   // between archived city nodes. Reject missing, restricted or moved roads.
   const spans=rows=>rows.map(row=>follow(row,phase.extensions,null,road))
   // 3/4, 10/12 and 11/14 share physical alignments. Keep sign-specific
   // timings and visits, without maintaining two sets of street cuts.
   links=spans(plan.reverseOf?streetItineraries[plan.reverseOf].out.slice().reverse().map(([k,a,b])=>[k,b,a]):plan.out)
   if(plan.back){
    const raw=[links.at(-1).points.at(-1)]
    for(const l of spans(plan.back)){
     if(tramFeet(raw.at(-1),l.points[0])>.1)throw Error('Broken return turn at '+l.id)
     raw.push(...l.points.slice(1))
    }
    if(tramFeet(raw.at(-1),links[0].points[0])>.1)throw Error('Return misses departure')
    returning={...roundStreetcarPath(raw,34),raw}
   }
  }else{
   const x=audited?reviewed.bus:road?phase.bus:phase.extensions
   const graph=audited?reviewed.graph:road?phase.graph.coaches:phase.graph
   const keys=x.runs[r.line]
   ;[from,to]=keys.map(k=>x.terminals[k])
   const arms=keys.map((k,i)=>{
    const ids=[x.adapters[r.line]?.[i],...x.wings[k].split(' ')].filter(Boolean)
    return ids.flatMap(key=>x.spans[key].map(span=>follow(span,x,graph,road)))
   })
   const core=r.test.links.map(link=>({...link,core:true}))
   // The source Downtown model ends on the old local stub. Leave its
   // stops intact and branch from Commerce at Houston for through travel.
   if(+r.line===35&&core.pop()?.id!=='bus-west-1')throw Error('Review Houston junction')
   links=[...arms[0].reverse().map(l=>({...l,reverse:!l.reverse,points:l.points.slice().reverse()})),...core,...arms[1]]
   // Test road vehicles on an unclipped graph with the same grade rules.
   // A geometric crossing alone does not grant a turn.
   if(road){
    const nodes=id=>new Set(graph.links[id]?.flatMap(([a,b])=>[a,b]))
    for(const [i,l] of links.entries()){
     if(!i||l.id===links[i-1].id)continue
     const prior=nodes(links[i-1].id)
     if(![...nodes(l.id)].some(n=>prior.has(n)&&tramFeet(graph.nodes[n],l.points[0])<=1))
      throw Error('Road turn unavailable · '+l.id)
    }
   }
   note=x.notes[r.line]
   if(audited)returning=corridorReturn(r.line,links,index)
  }
  const segments=[],path=[]
  let feet=0,coreIndex=0,offset
  for(const l of links){
   // Keep the original offsets where a surveyed street still matches.
   const j=plan?r.test.links.findIndex(k=>k.id===l.id&&tramFeet(k.points[0],l.points[0])<.1&&tramFeet(k.points.at(-1),l.points.at(-1))<.1):-1
   if(j>=0){
    l.core=true
    coreIndex=r.test.links.slice(0,j).reduce((v,k)=>v+k.points.length-1,0)
    offset??=feet-r.test.links[j].start
   }
   if(l.core)offset??=feet
   l.start=feet
   if(!path.length)path.push(l.points[0])
   if(tramFeet(path.at(-1),l.points[0])>1)throw Error('Gap at '+l.street+' · '+l.id)
   // Resolve the same sub-foot rounding accepted by the road compiler.
   l.points=[path.at(-1),...l.points.slice(1)]
   for(const p of l.points.slice(1)){
    const a=path.at(-1),d=tramFeet(a,p)
    if(!Number.isFinite(d)||d<.00001)throw Error('Degenerate part · '+l.id)
    const part=l.core?r.parts[r.test.segments[coreIndex++].part]:null
    segments.push({points:[a,p],part,id:l.id,reverse:l.reverse})
    feet+=d;path.push(p)
   }
   l.end=feet
  }
  // Curve each physical pair in one order. Simplifying from opposite
  // ends can otherwise move tangencies even on the same street cuts.
  const run=roundStreetcarPath(plan?.reverseOf?path.slice().reverse():path,road?34:42)
  const length=run.length
  const track=plan?.reverseOf?run.track.reverse().map(([x,y,d])=>[x,y,length-d]):run.track
  return {mode:r.mode,from,to,returning,links,feet,segments,track,length,offset:offset??0,note}
 }
 for(const r of routes){
  try{
   const t=trip(r)
   r.trip=t
   for(const l of t.links)if(!l.core){
    if(!shared.has(l.id))shared.set(l.id,new Set())
    shared.get(l.id).add(r.line)
   }
   const extent=t.returning?t.track.concat(t.returning.track):t.track
   const xs=extent.map(p=>p[0]),ys=extent.map(p=>p[1])
   r.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
   r.center=[(r.box[0]+r.box[2])/2,(r.box[1]+r.box[3])/2]
   r.sub=r.mode+' · Estimated run'
   r.terms+=' '+[...t.from,...t.to].join(' ').toLowerCase()
   r.note=t.from.join(' · ')+' → '+t.to.join(' · ')+'. D35 · Estimated from the May 1942 map. '+t.note+' Stops beyond the Downtown model are estimates.'
  }catch(err){r.trip={error:err.message}}
 }
 for(const r of routes)for(const seg of r.trip.segments||[]){
  if(seg.part)continue
  const [a,b]=seg.points,u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v)
  const ids=[...shared.get(seg.id)],lane=(ids.indexOf(r.line)-(ids.length-1)/2)*(seg.reverse?-1:1)
  seg.part={lane,h:Math.abs(u)>Math.abs(v),normal:[-v/d,u/d]}
 }
}

// Replace angular intersections with tangent arcs on a separate running
// path. Never move a surveyed street. Distances are cumulative survey feet.
function roundStreetcarPath(path,radiusFt=42){
 const pts=[]
 for(const p of path){
  while(pts.length>=2){
   const [a,b]=pts.slice(-2),d=tramFeet(a,p)
   if(!d)throw Error('Reversal on approach')
   const t=((b[0]-a[0])*(p[0]-a[0])+(b[1]-a[1])*(p[1]-a[1]))/(d*d)
   if(t<0||t>1||tramFeet(tramMix(a,p,t),b)>1)break
   pts.pop()
  }
  pts.push(p)
 }
 const track=[]
 let length=0
 function add([x,y]){
  if(track.length){
   const d=tramFeet(track.at(-1),[x,y])
   if(d<.0001)return
   length+=d
  }
  track.push([x,y,length])
 }
 add(pts[0])
 for(let i=1;i<pts.length-1;i++){
  const [a,b,c]=pts.slice(i-1,i+2),u=tramFeet(a,b),v=tramFeet(b,c)
  const h=Math.atan2(b[1]-a[1],b[0]-a[0])
  const angle=Math.atan2(c[1]-b[1],c[0]-b[0])-h
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
  if(Math.abs(turn)>2.4)throw Error('Review reversal near '+b.map(Math.round))
  if(Math.abs(turn)<.005){add(b);continue}
  const tan=Math.tan(Math.abs(turn)/2)
  // Cap the tangent at acute approaches, including the Colorado fork.
  // These are provisional fits for the preview, not engineering minima.
  const cut=Math.min((Math.abs(turn)>2?28:radiusFt)*tan,.49*u,.49*v)
  const radius=cut/tan*Math.sign(turn)
  const p=tramMix(b,a,cut/u)
  const n=Math.ceil(Math.abs(turn)/.06)
  for(let j=0;j<=n;j++){
   const theta=h+turn*j/n
   add([p[0]+radius*(Math.sin(theta)-Math.sin(h)),p[1]-radius*(Math.cos(theta)-Math.cos(h))])
  }
 }
 add(pts.at(-1))
 return {track,length}
}

// Arc-length interpolation is independent of the viewport and the frame rate.
function streetcarPose({track,length},station){
 function at(d){
  if(d<=0)return track[0].slice(0,2)
  if(d>=length)return track.at(-1).slice(0,2)
  let i=0,j=track.length-1
  while(i+1<j){
   const k=(i+j)>>1
   if(track[k][2]<=d)i=k
   else j=k
  }
  const a=track[i],b=track[j]
  return tramMix(a.slice(0,2),b,(d-a[2])/(b[2]-a[2]))
 }
 const front=at(station+13),rear=at(station-13)
 return {xy:at(station),heading:Math.atan2(front[1]-rear[1],front[0]-rear[0])*180/Math.PI}
}
