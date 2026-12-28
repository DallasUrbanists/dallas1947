// Each edge follows its original feature in local survey feet. Node indices
// are internal to one build. Save routes and decisions against feature IDs.
function streetNetwork({graph,edits},index){
 const {nodes,links,stats}=graph
 const at=new Map()
 for(const [id,edges] of Object.entries(links)){
  for(const [a,b] of edges)for(const node of [a,b]){
   if(!at.has(node))at.set(node,new Set())
   at.get(node).add(id)
  }
 }
 function connections(id){
  const found=new Map()
  for(const [a,b] of links[id]||[])for(const node of [a,b]){
   for(const k of at.get(node))if(k!==id&&index.has(k))found.set(k,index.get(k))
  }
  return [...found.values()]
 }
 function trace(legs){
  const runs=[],corners=[]
  let length=0,first,last
  for(const [id,start,end] of legs){
   const pts=index.get(id).paths[0],from=start<0?pts.length+start:start,to=end<0?pts.length+end:end
   const part=pts.slice(Math.min(from,to),Math.max(from,to)+1)
   if(from>to)part.reverse()
   let cursor=last,started=false
   const near=(n,p)=>Math.hypot(nodes[n][0]-p[0],nodes[n][1]-p[1])<=1
   for(const edge of from<to?links[id]:links[id].slice().reverse()){
    const [a,b,d]=from<to?edge:[edge[1],edge[0],edge[2]]
    if(!started){
     if(!near(a,part[0]))continue
     started=true
     first??=a
     corners.push(nodes[a])
    }
    if(cursor!=null&&cursor!==a)throw Error('Disconnected turn on '+id)
    cursor=b
    length+=d
    if(near(b,part.at(-1)))break
   }
   if(!started||!near(cursor,part.at(-1)))throw Error('Missing street section '+id)
   last=cursor
   runs.push(part)
  }
  return {runs,corners,length:Math.round(length),closed:first===last}
 }
 // A conservative, bidirectional routing trial, independent of the game.
 // A road centerline tests continuity only. It cannot certify a sidewalk.
 const trials=new Map()
 function test(mode){
  if(trials.has(mode))return trials.get(mode)
  const adj=nodes.map(()=>[]),streets=new Set()
  const restricted=new Set()
  let total=0
  if(mode==='drive'){
   for(const key of Object.keys(links)){
    const f=index.get(key)
    if(!f)throw Error('Missing graph source '+key)
    if(f.width<16||/walkway|pedestrian|footpath|stairs|passage/i.test(f.name))restricted.add(key)
   }
  }
  for(const [id,edges] of Object.entries(links)){
   if(restricted.has(id))continue
   for(const [i,[a,b,d]] of edges.entries()){
    const rule=mode==='drive'?graph.direction?.[id]:0
    const dir=Array.isArray(rule)?rule[i]:rule
    if(dir!==-1)adj[a].push([b,d,id])
    if(dir!==1)adj[b].push([a,d,id])
    total+=d
   }
  }
  // Relax to stable distances. Node numbers never leave the current build.
  function from(origin){
   const dist=new Float64Array(nodes.length).fill(Infinity)
   const pending=new Set([origin])
   dist[origin]=0
   for(const u of pending){
    pending.delete(u)
    for(const [v,d] of adj[u]){
     if(dist[v]<=dist[u]+d)continue
     dist[v]=dist[u]+d
     pending.add(v)
    }
   }
   return dist
  }
  const origin=links['return-houston'][0][0]
  const target=links['estimate-a02d411ad153bf'].at(-1)[1]
  const outward=from(origin),inward=from(target)
  let feet=0
  for(const id of Object.keys(links)){
   if(restricted.has(id))continue
   for(const [a,b,d] of links[id])if(Number.isFinite(outward[a])){
    streets.add(id)
    feet+=d
   }
  }
  const result={out:Math.round(outward[target]),back:Math.round(inward[origin]),feet,total,
    nodes:Array.from(outward,Number.isFinite),share:(100*feet/total).toFixed(2),streets,restricted,
    districts:coverage.districts.map(([name,cell,inside,x,y])=>{
     let nearest=Infinity
     if(inside)for(let i=0;i<nodes.length;i++)if(Number.isFinite(outward[i]))nearest=Math.min(nearest,Math.hypot(nodes[i][0]-x,nodes[i][1]-y))
     return {name,cell,inside,near:nearest<=1320}
    })}
  trials.set(mode,result)
  return result
 }
 return {connections,trace,stats,test}
}

// Blend provisional widths into retained survey widths at their common node.
// The central stroke remains the hit target and retains its progress color.
function streetTaper(pts,start,end,run){
 const [[x,y],[u,v]]=pts,d=Math.hypot(u-x,v-y)
 if(!d||start<=end)return
 const dx=(u-x)/d,dy=(v-y)/d
 const point=(l,w)=>[x+dx*l-dy*w/2,y+dy*l+dx*w/2]
 return [point(0,start),point(Math.min(run,d),end),point(Math.min(run,d),-end),point(0,-start)]
}

// The original mileage benchmark and single-line stop tests remain reproducible.
// For current routing, replace the straight west shortcut with three portals.
// Join only specified street ends. The railway is on a different level.
function plazaNetwork(graph,index){
 const nodes=graph.nodes.slice(),links={...graph.links}
 const north='estimate-be0b0086b40be0',middle='estimate-787f535c532fd1',south='estimate-5c72ef783534a3'
 const end=(id,last=false)=>last?links[id].at(-1)[1]:links[id][0][0]
 const at=point=>{
  const i=nodes.findIndex(p=>tramFeet(p,point)<.1)
  if(i<0)throw Error('Missing plaza node '+point)
  return i
 }
 const direction={}
 const len=pts=>pts.slice(1).reduce((d,p,i)=>d+tramFeet(pts[i],p),0)
 const fork=index.get('plaza-in').paths[0][0]
 const pts=index.get(north).paths[0]
 if(tramFeet(pts[0],fork)>.01)throw Error('Missing West Commerce fork')
 const u=nodes.push(fork)-1,b=links[north][0][1]
 const cut=pts.findIndex(p=>tramFeet(p,nodes[b])<.1)
 if(cut<1)throw Error('Elm and Main must converge west of the tracks')
 links[north]=[[u,b,len(pts.slice(0,cut+1))],...links[north].slice(1)]
 const west=end('R11-051')
 delete links['R11-051']
 const local=index.get('bus-west-1').paths[0].slice(0,2)
 links['bus-west-1']=[[at(local[0]),nodes.push(local[1])-1,len(local)]]
 for(const {id,points,flow} of fleetGeometry.plaza){
  links[id]=[[at(points[0]),at(points.at(-1)),len(points)]]
  if(flow!=='both')direction[id]=1
 }
 const approach=index.get('plaza-west').paths[0]
 // Retain the two modeled junctions with Rock Island and Industrial.
 links['plaza-west']=[[west,at(approach[2]),len(approach.slice(0,3))],
  [at(approach[2]),at(approach[3]),len(approach.slice(2,4))],
  [at(approach[3]),u,len(approach.slice(3))]]
 direction[south]=1
 // Elm continues west only until the merge with two-way Main.
 direction[north]=[0,-1]
 if(west!==end('plaza-west')||end(middle,true)!==end('plaza-main',true))throw Error('Check western gateway')
 return {...graph,links,nodes,direction}
}
