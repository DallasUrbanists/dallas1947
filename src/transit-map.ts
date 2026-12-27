// Display lanes only. Like Idea Map's shared corridors (issue 96 and the
// improvement-map railDisplayCorridors catalogue), determine membership before
// clipping and use a fixed order independent of direction, pan and selection.
// The model already supplies axis-aligned local street runs in an 88-unit grid.
function mapServices(){
 const lines=localRoutes.map(r=>({id:r.index,line:r.line,name:r.destination,path:r.path}))
 // Recover the shuttle's straight runs between sampled bends, clipping the
 // approach and departure beyond its two termini.
 const runs=[]
 for(let k=1;k<route.length;k++){
  const [x,z]=route[k-1],[u,v]=route[k]
  if(z===v||x===u)runs.push({horizontal:z===v,x,z})
 }
 const path=[rail(0),...runs.slice(1).map((r,k)=>r.horizontal?
  {x:runs[k].x,z:r.z}:{x:r.x,z:runs[k].z}),rail(TRIPS.span)].map(p=>[p.x,p.z])
 lines.push({id:-1,line:'16',name:'Seventh · Illustrative shuttle',path})
 return lines.sort((a,b)=>Number(a.line)-Number(b.line))
}

function transitCorridors(lines){
 const groups=new Map(),routes=[]
 // Center lane variants on their street. Preserve non-grid endpoints.
 const axis=n=>Math.abs(n-Math.round(n/88)*88)<6?Math.round(n/88)*88:n
 for(const line of lines){
  const legs=[]
  for(let k=1;k<line.path.length;k++){
   const [x,z]=line.path[k-1].map(axis),[u,v]=line.path[k].map(axis)
   const h=z===v,a=h?x:z,b=h?u:v,at=h?z:x
   if(a===b)continue
   const key=(h?'H':'V')+at
   if(!groups.has(key))groups.set(key,[])
   const group=groups.get(key),leg={h,at,a,b,group,id:line.id}
   group.push(leg);legs.push(leg)
  }
  routes.push({id:line.id,legs})
 }
 return routes.map(({id,legs})=>{
  const parts=[]
  for(const {h,at,a,b,group} of legs){
   const cuts=[...new Set<number>(group.flatMap(r=>[r.a,r.b]))]
    .filter(t=>t>=Math.min(a,b)&&t<=Math.max(a,b)).sort((x,y)=>a<b?x-y:y-x)
   for(let k=1;k<cuts.length;k++){
    const start=cuts[k-1],end=cuts[k],mid=(start+end)/2
    const ids=[...new Set(group.filter(r=>(r.a-mid)*(r.b-mid)<0).map(r=>r.id))]
    const point=t=>mapPoint(h?{x:t,z:at}:{x:at,z:t})
    parts.push({h,ids,lane:ids.indexOf(id)-(ids.length-1)/2,a:point(start),b:point(end)})
   }
  }
  return {id,parts}
 })
}

function transitLayout(corridors,project,scale){
 // A collective pale casing separates the bundle from the streets. Narrow
 // the strokes at overview scale so adjacent streets still have a gap.
 const gap=clamp(scale*9,1.45,5.5),weight=gap*.73
 return corridors.map(({id,parts})=>{
  const lanes=parts.map(({h,ids,lane,a,b})=>{
   function shift(q){const p=project(q);return {x:p.x+(h?0:lane*gap),y:p.y+(h?lane*gap:0)}}
   return {h,ids,a:shift(a),b:shift(b)}
  })
  // Meet at the intersection of offset runs. Where the number of services
  // changes, taper to the new lane over at most a quarter of either run.
  for(let k=1;k<lanes.length;k++){
   const p=lanes[k-1],q=lanes[k]
   if(p.h!==q.h){
    const corner=p.h?{x:q.a.x,y:p.b.y}:{x:p.b.x,y:q.a.y}
    p.b=q.a=corner
   }else{
    const back=(v,w)=>mix(v,w,Math.min(.25,40/Math.max(1,Math.abs(v-w))))
    const dir=p.h?'x':'y'
    p.b[dir]=back(p.b[dir],p.a[dir]);q.a[dir]=back(q.a[dir],q.b[dir])
   }
  }
  const strokes=[]
  for(const part of lanes){
   const prev=strokes.at(-1)
   if(prev&&prev.b!==part.a){
    const m={x:(prev.b.x+part.a.x)/2,y:(prev.b.y+part.a.y)/2}
    strokes.push({a:prev.b,b:m,ids:prev.ids},{a:m,b:part.a,ids:part.ids})
   }
   strokes.push(part)
  }
  const coords=[strokes[0].a,...strokes.map(s=>s.b)].map(p=>p.x.toFixed(2)+','+p.y.toFixed(2)).join(' ')
  return {id,strokes,coords,weight}
 })
}

function nearestStroke(lines,point){
 let best=null,distance=Infinity
 for(const line of lines)for(const {a,b,ids} of line.strokes){
  const x=b.x-a.x,y=b.y-a.y
  const t=clamp(((point.x-a.x)*x+(point.y-a.y)*y)/(x*x+y*y||1),0,1)
  const q={x:a.x+t*x,y:a.y+t*y}
  const d=Math.hypot(point.x-q.x,point.y-q.y)
  if(d<distance){distance=d;best={...q,distance,ids,id:line.id}}
 }
 return best
}

function drawTransit(svg,layout,selected,cars,project){
 const current=layout.find(line=>line.id===selected)
 const snap=p=>nearestStroke([current],project(p))
 const stroke=(line,color,width,opacity)=>'<polyline points="'+line.coords+'" stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'"/>'
 const weight=current.weight
 svg.innerHTML='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
   layout.map(l=>stroke(l,'#fff8e7',weight+2,1)).join('')+
   layout.filter(l=>l!==current).map(l=>stroke(l,'#245775',weight,.75)).join('')+
   stroke(current,'#c52c21',Math.max(2.3,weight+.65),1)+
   '<polyline id="linePreview" stroke="var(--stop-highlight)" stroke-width="'+Math.max(3,weight+1)+'" style="display:none"/></g>'+
   cars.map(v=>{const p=snap(mapPoint(v));return '<circle cx="'+p.x+'" cy="'+p.y+'" r="4" fill="#942520" stroke="#fff" stroke-width="1.5"/>'}).join('')
 return snap
}
