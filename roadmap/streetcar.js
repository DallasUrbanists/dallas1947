// Ordered Downtown street tests. A line can only use its own named links.
// IDs survive graph rebuilds. Private node numbers never enter the handoff.
function streetcarTests(routes,index,graph,drive,road=false){
 const chain=(street,corners)=>{
  const ids=corners.split(' ')
  return ids.slice(1).map((b,i)=>'dt-'+street+'-'+ids[i]+'-'+b)
 }
 const east=chain('main','austin lamar poydras martin murphy field exchangeplace akardn stone ervay stpaul harwood pearl').concat('return-main')
 const commerce=chain('commerce','record market austin lamar poydras martin murphy kendall field akard akardn browder lane ervay prather stpaul harwood pearl').concat('return-commerce')
 const record=['record-south-young',...chain('record','young wood jackson commerce')]
 const north=chain('lamar','main elm pacific').concat('return-lamar')
 const main=north.slice().reverse().concat(east.slice(1))
 const across=record.concat(commerce)
 const viaAustin=record.concat(commerce.slice(0,2),'dt-austin-commerce-main',east)
 const elm=chain('elm','houston record market austin lamar poydras griffin murphy field exchangeplace akardn stone ervay stpaul harwood olive pearl pearln').concat('return-elm')
 const houston=['estimate-e59d5a30899e53',...chain('houston','young wood jackson commerce main elm'),...elm]
 const trolley=['return-lamar','dt-lamar-elm-pacific',...elm.slice(4,14),'dt-harwood-elm-pacific','trace-harwood']
 const plans={
  20:houston,22:houston.slice().reverse(),23:houston,
  24:trolley,34:trolley.slice().reverse(),
  27:['bus-elmWest-1',...elm],
  31:['bus-west-1','dt-commerce-houston-record',...commerce],
  35:['return-lamar','dt-lamar-elm-pacific','dt-lamar-main-elm','dt-lamar-commerce-main',
     ...commerce.slice(0,3).reverse(),'dt-commerce-houston-record','bus-west-1'],
  1:['trace-lamar-south',...chain('lamar','young wood jackson commerce main elm'),
     ...chain('elm','lamar poydras griffin murphy field exchangeplace akardn stone ervay stpaul'),
     'dt-stpaul-elm-pacific','trace-live-oak'],
  3:main,4:main.slice().reverse(),
  10:across.slice().reverse(),11:across.slice().reverse(),12:across,14:across,
  16:east.slice(0,-2).reverse().concat('dt-main-market-austin','dt-market-commerce-main',commerce[0],record.slice(1).reverse()),
  17:viaAustin,18:viaAustin
 }
 const evidence={
  1:'The Elm approach is provisional. Both routing keys support a turn from St. Paul onto Live Oak.',
  3:'The two routing keys agree on the Lamar and Main turn.',
  4:'The Lamar turn persists across both keys. The destination sign needs confirmation.',
  10:'Sunset also appears on Main. Its precise approach to Record remains open.',
  11:'The approach via Main and Market remains open.',
  12:'The later Austin turn needs earlier evidence.',
  14:'The later Austin turn needs earlier evidence.',
  16:'A May 1946 photo supports the turn onto Record. The approach via Market remains provisional.',
  17:'The Austin alignment is inferred. The later trolley coach routing is excluded.',
  18:'The Austin alignment is inferred. The later trolley coach routing is excluded.'
 }
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const point=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 function locate(p,segments){
  let best
  for(const [i,[a,b]] of segments.entries()){
   const len=distance(a,b)
   if(!len)continue
   const t=Math.min(1,Math.max(0,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(len*len)))
   const xy=point(a,b,t),gap=distance(xy,p)
   if(!best||gap<best.gap)best={i,t,xy,gap}
  }
  return best
 }
 // Probe each feature in travel order. Require shared graph nodes at
 // corners AND actual street contact, including the portions between cuts.
 function follow(id,reverse,last){
  const f=index.get(id),edges=graph.links[id]
  if(!edges?.length||!f||!drive.streets.has(id))throw Error('Missing vehicle access on '+id)
  const path=f.paths[0].slice()
  if(reverse)path.reverse()
  const ordered=reverse?edges.slice().reverse().map(([a,b,d])=>[b,a,d]):edges
  let feet=0
  for(const [a,b,d] of ordered){
   if(last!=null&&last!==a)throw Error('Broken junction at '+id)
   if(!drive.nodes[a]||!drive.nodes[b])throw Error('Isolated link at '+id)
   last=b
   feet+=d
  }
  if(distance(graph.nodes[ordered[0][0]],path[0])>1||distance(graph.nodes[last],path.at(-1))>1||
    Math.abs(feet-path.slice(1).reduce((n,p,i)=>n+distance(path[i],p),0))>1)throw Error('Incomplete geometry on '+id)
  return {last,path}
 }
 function check(r){
  const plan=plans[r.line]
  if(!plan)throw Error('Awaiting corridor review')
  const segments=[],links=[],turns=[]
  let prev,feet=0,lastStreet
  for(const [i,id] of plan.entries()){
   const first=i===0,final=i===plan.length-1
   const next=graph.links[plan[i+1]],edges=graph.links[id]
   if(!edges?.length||!final&&!next?.length)throw Error('Missing street '+(!edges?.length?id:plan[i+1]))
   const backwards=first?[next[0][0],next.at(-1)[1]].includes(edges[0][0]):edges.at(-1)[1]===prev
   let {last,path}=follow(id,backwards,prev)
   prev=last
   // Model limits are often mid-block. Never stretch a short approach
   // to the next intersection. Keep the original route and stops intact.
   if(first||final){
    const source=first?r.paths[0][0]:r.paths.at(-1)[1]
    const cut=locate(source,path.slice(1).map((p,k)=>[path[k],p]))
    if(id==='trace-live-oak'){
     // Spend the remaining length beyond Pacific on the documented bend.
     const part=r.paths.at(-1),remaining=distance(...part)-distance(...segments.at(-1).points)
     if(!(remaining>0&&remaining<distance(path[0],path[1])))throw Error('Review Live Oak limit')
     path=[path[0],point(path[0],path[1],remaining/distance(path[0],path[1]))]
    }else{
     if(cut.gap>(id==='return-lamar'?60:id==='trace-harwood'?140:id.startsWith('estimate-e59d5')?30:16))throw Error('Review model edge on '+id)
     // The two schematic Commerce cuts differ by three feet. Both
     // services change from Downtown to the same viaduct at this vertex.
     if(id==='bus-west-1'){
      if(distance(cut.xy,path[1])>4)throw Error('Review Commerce approach')
      cut.xy=path[1]
     }
     // Seventh's last curb point lies just past its schematic line end.
     // Include that station on the same block without extending the street.
     if(final&&Number(r.line)===16){
      const curb=locate(r.stops.at(-1).center,path.slice(1).map((p,k)=>[path[k],p]))
      if(curb.i===cut.i&&curb.t>cut.t&&distance(curb.xy,cut.xy)<=40)cut.xy=curb.xy
     }
     path=first?[cut.xy,...path.slice(cut.i+1)]:[...path.slice(0,cut.i+1),cut.xy]
    }
   }
   if(segments.length&&distance(segments.at(-1).points[1],path[0])>1)throw Error('Street gap at '+id)
   const street=index.get(id).name
   if(lastStreet&&lastStreet!==street)turns.push({from:lastStreet,to:street,at:feet,xy:path[0]})
   lastStreet=street
   const link={id,street,reverse:backwards,start:feet,points:[path[0]]}
   for(let k=1;k<path.length;k++){
    const a=path[k-1],b=path[k],length=distance(a,b)
    if(length<.001)continue
    const part=locate(point(a,b,.5),r.paths).i
    segments.push({id,street,points:[a,b],start:feet,length,part})
    link.points.push(b)
    feet+=length
   }
   if(feet<=link.start)throw Error('Check extent at '+id)
   link.end=feet
   links.push(link)
  }
  // Do not allow a nearby parallel street or the wrong arm of a corner
  // to substitute for a stop on the named approach.
  let prior=-1
  const stops=r.stops.map(stop=>{
   const street=stop.name.split(' & ')[0]
   const eligible=segments.filter(s=>s.street===street||(road&&street==='Houston'&&s.street==='Houston St Viaduct'))
   const hit=locate(stop.center,eligible.map(s=>s.points))
   if(!hit)throw Error('Check stop street at '+stop.name)
   const seg=eligible[hit.i],at=seg.start+seg.length*hit.t
   if(hit.gap>40||at<=prior)throw Error('Check stop order or distance at '+stop.name)
   prior=at
   const halfWidth=index.get(seg.id).width/2
   return {id:stop.id,name:stop.name,streetId:seg.id,at,xy:hit.xy,source:stop.center,
    offset:hit.gap,outsideRoad:hit.gap>halfWidth}
  })
  // Check every source leg against the fitted path in both directions.
  // Terminal adjustments are bounded and kept separate from street fixes.
  const fitted=segments.map(s=>s.points)
  for(const [p,q] of [[r.paths,fitted],[fitted,r.paths]]){
   for(const [a,b] of p){
    const n=Math.ceil(distance(a,b)/10)
    for(let i=0;i<=n;i++){
     const xy=point(a,b,i/n)
     const limit=Number(r.line)===1&&distance(xy,r.paths.at(-1)[1])<280?220:
       [24,34].includes(Number(r.line))&&distance(xy,[1552,-2240])<250?140:
       [3,4,24,34,35].includes(Number(r.line))&&distance(xy,index.get('return-lamar').paths[0][0])<240?60:40
     if(locate(xy,q).gap>limit)throw Error('Review route geometry on line '+r.line)
    }
   }
  }
  return {id:r.id,line:r.line,feet,turns,segments,links,stops,note:evidence[r.line]}
 }
 const results=[]
 for(const route of routes){
  if(Boolean(route.tram)===road)continue
  try{route.test=check(route)}
  catch(err){route.test={id:route.id,line:route.line,error:err.message}}
  results.push(route.test)
 }
 return results
}
