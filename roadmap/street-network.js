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
 return {connections,trace,stats}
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
