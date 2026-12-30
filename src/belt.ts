// Index surveyed rail stations independently of the Downtown parcel grid.
// Stable lot numbers let individual buildings be replaced as surveys arrive.
function corridorIndex(){
 const cells=new Map(),span=112
 const key=(x,z)=>Math.floor(x/span)*10000+Math.floor(z/span)
 // Cell membership is immutable after the last lot has been placed.
 let neighbors=null
 function put(p,kind){
  const k=key(p.x,p.z)
  if(!cells.has(k))cells.set(k,{x:(Math.floor(p.x/span)+.5)*span,z:(Math.floor(p.z/span)+.5)*span,roads:[],stops:[],lots:[],electric:[],railway:[]})
  cells.get(k)[kind].push(p)
 }
 function near(p){
  const k=key(p.x,p.z),cached=neighbors?.get(k)
  if(cached)return cached
  const rows=[]
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   const row=cells.get(k+x*10000+z)
   if(row)rows.push(row)
  }
  neighbors?.set(k,rows)
  return rows
 }
 // Terminal loops are not walkable extensions of the street grid,
 // but need the same building and tree exclusions as the main tracks.
 function turning(p,d){
  return near(p).some(c=>c.roads.some(q=>{
   if(!q.loop||Math.abs(q.x-p.x)>d+6||Math.abs(q.z-p.z)>d+6)return false
   const a=local(q,p)
   return Math.abs(a.x)<d&&Math.abs(a.z)<d+q.len/2
  }))
 }
 function gap(p){
  let best=Infinity
  for(const row of near(p))for(const q of row.roads){
   if(!q.main||Math.abs(q.x-p.x)>48||Math.abs(q.z-p.z)>48)continue
   const v=local(q,p)
   best=Math.min(best,Math.hypot(v.x,Math.max(0,Math.abs(v.z)-q.len/2)))
  }
  return best
 }
 const outer=p=>p.z>266||p.z< -336||p.x>1390||p.x< -96
 const laid=new Set()
 for(const r of [...cityLines,...coachRoads]){
  for(let i=1;i<r.points.length;i++){
   const a=r.points[i-1],b=r.points[i],n=Math.ceil((b.s-a.s)/12)
   for(let j=0;j<n;j++){
    const s=mix(a.s,b.s,(j+.5)/n),p=localAlong(r.points,s),len=(b.s-a.s)/n
    const main=s<r.length
    const q=main?world(p,-r.lateral,0):p
    const id=[p.x,p.z,len,p.yaw*10].map(x=>Math.round(x*20)).join('/')+'/'+r.kind
    if(laid.has(id))continue
    laid.add(id)
    const viaduct=q.x<0&&q.z< -570&&q.z> -1910&&Math.abs(q.x-q.z+620)<220
    const pole=main&&len>8&&Math.floor(s/12)%3===0&&!near(q).some(c=>c.roads.some(t=>t.pole&&Math.hypot(t.x-q.x,t.z-q.z)<23))
    const outside=outer(p)
    put({...q,yaw:p.yaw,len,main,kind:r.kind,outer:outside,s,loop:!main&&outside,pole,viaduct},'roads')
   }
  }
  for(const q of r.stops)if(outer(q.platform)){
   const prior=near(q.platform).flatMap(c=>c.stops).find(t=>Math.hypot(t.x-q.platform.x,t.z-q.platform.z)<4)
   if(prior){if(!prior.lines.includes(r.line))prior.lines.push(r.line)}
   else put({...q.platform,yaw:q.yaw,kind:r.kind,lines:[r.line],destination:r.destination,terminal:q===r.stops[0]},'stops')
  }
 }
 // Separate right-of-way. Never extend the pedestrian mask onto the tracks.
 for(const r of electricLines)for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],n=Math.ceil((b.s-a.s)/12),len=(b.s-a.s)/n
  for(let j=0;j<n;j++){
   const s=a.s+len*(j+.5),p=localAlong(r.points,s)
   put({...p,s,len,back:r.back,outer:outer(p)},'electric')
  }
 }
 for(const r of electricLines){
  for(const q of r.stops)if(q.localCall)put({...q.platform,yaw:q.yaw,electricStop:true,name:q.name,destination:r.destination},'stops')
  const p=r.back?r.points.at(-1):r.points[0]
  put({...world(p,0,r.back?4:-4),yaw:p.yaw,len:8},'electric')
 }
 // Share tangent sections across trains using the same running line.
 // The surveyed yard already includes the tracks under the canopies.
 const trackSegments=new Set()
 for(const a of RAIL.arms)for(let i=1;i<a.points.length;i++){
  const l=a.points[i-1],r=a.points[i],n=Math.ceil((r.s-l.s)/8),len=(r.s-l.s)/n
  for(let j=0;j<n;j++){
   const p=localAlong(a.points,l.s+(j+.5)*len)
   if(p.x< -138&&p.x> -240&&p.z> -344&&p.z< -34)continue
   const key=[p.x,p.z,len].map(v=>Math.round(v*10)).join(',')
   if(trackSegments.has(key))continue
   trackSegments.add(key)
   put({...p,len},'railway')
  }
 }
 const nearTrack=(p,d)=>near(p).some(c=>c.railway.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<d))
 for(const [routeIndex,r] of [...cityLines,...coachRoads].entries()){
 // Beckley uses a separate Marsalis approach on its final leg.
 if(!r.coach&&routeIndex%2&&(r.inbound||r.line!=='22'))continue
 for(let i=0;i*18<r.length;i++){
  const p=localAlong(r.points,i*18)
  if(!outer(p)||p.x<1460&&p.z<320&&p.z> -410)continue
  if(p.z< -565&&p.z> -1950&&p.x<10)continue
  for(const side of [-1,1]){
   const id=routeIndex*(r.coach?5000:3000)+i*2+Number(side===1),seed=Math.abs(Math.sin(739*id+.13)*4573)%1
   const shop=seed>.79||p.z>320&&p.z<880,industrial=p.z< -430&&p.z> -1890
   const q={...world(p,(shop?21:25)*side-r.lateral,0),yaw:p.yaw-side*PI/2,id,seed,shop,industrial}
   if(seed<.13||nearTrack(q,23)||gap(q)<19||near(q).some(c=>c.electric.some(t=>Math.hypot(t.x-q.x,t.z-q.z)<19)||c.stops.some(v=>Math.abs(local(v,q).z-22)<10&&local(v,q).x>0)||
     c.roads.some(v=>v.loop&&Math.hypot(v.x-q.x,v.z-q.z)<18)||c.lots.some(v=>Math.hypot(v.x-q.x,v.z-q.z)<16)))continue
   put(q,'lots')
  }
 }
 }
 // Provisional low-density verge with breaks for open ground.
 const north=denisonRoutes[0]
 for(let i=60;i*24<north.end;i++){
  const p=localAlong(north.points,i*24),seed=hash01(i),side=i%2?1:-1
  if(seed<.22||p.z<500)continue
  const q={...world(p,side*(28+seed*21),0),yaw:p.yaw-side*PI/2,id:i+10000,seed,shop:false,industrial:p.z<1250}
  if(gap(q)>34&&!nearTrack(q,23)&&!near(q).some(c=>c.electric.some(t=>Math.hypot(t.x-q.x,t.z-q.z)<23)||
    c.lots.some(t=>Math.hypot(t.x-q.x,t.z-q.z)<20)))put(q,'lots')
 }
 // Leave irregular gaps along freight sidings and the Trinity bottom.
 for(const c of cells.values()){
  if(!c.railway.length||Math.hypot(c.x,c.z)<740||c.x< -430&&c.x> -2600)continue
  const id=900000+Math.floor(c.x/span)*400+Math.floor(c.z/span),seed=hash01(id)
  if(seed<.27)continue
  const p=c.railway[0],side=seed>.67?1:-1
  const q={...world(p,side*(28+seed*16),0),yaw:p.yaw-side*PI/2,id,seed,industrial:true,shop:false}
  if(!nearTrack(q,24)&&gap(q)>30&&!near(q).some(row=>row.lots.some(t=>Math.hypot(t.x-q.x,t.z-q.z)<23)))put(q,'lots')
 }
 neighbors=new Map()
 return {cells,gap,near,nearTrack,turning}
}
const corridor=corridorIndex()
function corridorWalk(p){
 if(p.z<=extent.north&&p.z>=extent.south&&p.x<=extent.east&&p.x>=extent.west)return false
 return corridor.gap(metres(p))<11.65
}
function corridorBatch(cell,detail){
 const g=new Batch()
 for(const p of cell.railway){
  if(relief.deckAt(p))continue
  g.set(p.x,p.z,p.yaw)
  const l=p.len
  g.tile(0,0,4.19,l+.24,.032,'827565')
  if(detail)for(let i=-l/2;i<l/2;i+=.73)g.tile(0,i,2.61,.22,.046,'564336')
  for(const s of [-.718,.718]){
   g.tile(s,0,.144,l+.1,.06,'393434')
   g.tile(s,0,.069,l+.11,.074,'cec7b5')
  }
 }
 for(const p of cell.electric){
  g.set(p.x,p.z,p.yaw)
  const l=p.len
  if(p.outer){
   g.tile(0,0,4.4,l+.36,.002,'817566')
   if(detail)for(let i=-l/2;i<l/2;i+=.77)g.tile(0,i,2.62,.23,.009,'55483b')
   if(Math.floor((p.s+l/2)/35)>Math.floor((p.s-l/2)/35)&&propClear(p,3.7,0,.14)){
    g.pole(3.7,0,0,.112,6.36,'694e37',7)
    g.cable([3.7,6.26,0],[0,LOCAL_DATA.wire,0],.052,ink)
    // Keep the brace above the tallest modeled engine at shared crossings.
    g.cable([3.7,5.62,0],[1.04,5.93,0],.041,ink)
   }
  }
  for(const side of [-1,1]){
   const x=LOCAL_DATA.railCenters/2*side
   g.tile(x,0,.156,l+.086,.023,'352e2b')
   g.tile(x,0,.066,l+.08,.031,'d6cdbb')
  }
  g.cable([0,LOCAL_DATA.wire,-l/2],[0,LOCAL_DATA.wire,l/2],.049,ink)
 }
 for(const p of cell.roads){
  if(relief.bridgeAt(p))continue
  g.set(p.x,p.z,p.yaw)
  const l=p.len
  if(p.main&&p.outer){
   g.tile(0,0,15.6,l+.46,.002,'7a7974')
   for(const side of [-1,1]){
    // Break raised curbs where the intersecting carway crosses the verge.
    if([-l/2,0,l/2].some(z=>corridor.gap(world(p,side*9.71,z))<7.6))continue
    g.block(side*9.71,.066,0,3.94,.14,l+.65,'bcae97')
    g.block(side*7.79,.084,0,.22,.17,l+.46,'d6cbb4')
   }
   if(p.viaduct)for(const side of [-1,1]){
    if(!propClear(p,side*11.43,0,.28,l/2+.15))continue
    g.block(side*11.43,.58,0,.36,.92,l+.3,'ab9d85')
    g.block(side*11.43,1.07,0,.53,.14,l+.3,'e1cfaa')
   }
   if(p.pole&&[-1,1].every(side=>corridor.gap(world(p,side*10.6,0))>7.6&&propClear(p,side*10.6,0,.15))){
    for(const side of [-1,1])g.pole(side*10.6,0,0,.092,6.27,'655344',6)
    if(p.kind!=='bus')g.cable([-10.6,6.12,0],[10.6,6.12,0],.035,ink)
    if(p.kind==='tram')for(const side of [-1,1])g.cable([side*2.1,LOCAL_DATA.wire,0],[side*2.1,6.12,0],.032,ink)
    if(p.kind==='trolley')for(const lane of [-1,1])for(const side of [-1,1]){
     const x=lane*LOCAL_DATA.fleet.trolley.lateral+side*LOCAL_DATA.headGap/2
     g.cable([x,6.12,0],[x,LOCAL_DATA.wire,0],.03,ink)
    }
    g.block(9.93,5.97,0,1.43,.085,.09,ink)
    g.block(9.24,5.79,0,.5,.24,.46,cream)
   }
  }
  if(p.loop){
   g.tile(0,0,p.kind==='tram'?3.52:7.8,l+.3,.001,p.kind==='tram'?'716658':'7a7974')
   if(p.kind!=='bus'&&Math.floor(p.s/16)!==Math.floor((p.s-l)/16)&&propClear(p,5.6,0,.17)){
    g.pole(5.6,0,0,.12,6.42,'594232',6)
    g.cable([5.6,6.17,0],[0,LOCAL_DATA.wire,0],.047,ink)
   }
  }
  if(p.kind==='bus')continue
  const axis=p.main?LOCAL_DATA.fleet[p.kind].lateral:0
  if(p.kind==='trolley'){
   for(const side of [-1,1]){
    const x=axis+side*LOCAL_DATA.headGap/2
    g.cable([x,LOCAL_DATA.wire,-l/2],[x,LOCAL_DATA.wire,l/2],.045,ink)
   }
   continue
  }
  for(const side of [-1,1]){
   const x=axis+side*LOCAL_DATA.railCenters/2
   g.tile(x,0,.166,l+.082,.022,'343536')
   g.tile(x,0,.065,l+.075,.028,'ecdebf')
  }
  g.cable([axis,LOCAL_DATA.wire,-l/2],[axis,LOCAL_DATA.wire,l/2],.047,ink)
 }
 for(const p of cell.stops){
  g.set(p.x,p.z,p.yaw)
  if(p.electricStop){
   g.tile(.44,-3,3.32,16,.086,'bda984')
   g.block(-1.11,.068,-3,.22,.14,16,'e2d7bd')
   g.pole(1.45,.08,-2,.07,3.16,'594232',7)
   g.sign(1.45,2.92,-2.1,2.42,.54,streetcarLegend(p),cream,stopPaint(p),'bold 66px Arial')
   g.block(1.45,2.92,-2,2.5,.61,.12,stopPaint(p))
   const back=world(p,1.45,-1.9)
   g.set(back.x,back.z,p.yaw+PI)
   g.sign(0,2.92,0,2.42,.54,streetcarLegend(p),cream,stopPaint(p),'bold 66px Arial')
   g.set(p.x,p.z,p.yaw)
   g.block(1.26,.55,-5,.56,.14,2.8,'865837')
   for(const z of [-6,-4])g.block(1.26,.28,z,.35,.51,.13,ink)
   continue
  }
  g.tile(25,22,47,8.7,.01,'7a7974')
  for(const side of [-1,1])if([2,8,14,20,26,32,38,42].every(x=>corridor.gap(world(p,x,22+side*5.58))>7.6))g.tile(22,22+side*5.58,40,2.26,.029,'bfb399')
  // Keep the original boarding point. Move only the sign along
  // the verge where a crossing or turning vehicle fouls the panel.
  const signZ=[-1.34,-3,-5,6,8].find(z=>propClear(p,.62,z,.85,.18))
  if(signZ!=null){
   g.pole(.62,.15,signZ,.06,2.97,ink,6)
   const paint=stopPaint(p)
   g.sign(.62,2.87,signZ-.06,1.54,.41,streetcarLegend(p),cream,paint,'bold 66px Arial')
   g.block(.62,2.86,signZ,1.61,.48,.08,paint)
   const label=world(p,.62,signZ+.06)
   g.set(label.x,label.z,p.yaw+PI)
   g.sign(0,2.87,0,1.54,.41,streetcarLegend(p),cream,paint,'bold 66px Arial')
   g.set(p.x,p.z,p.yaw)
  }
  if(p.terminal&&propClear(p,1.34,3,1.1,2.9)){
   // Roofed waiting bench beside the boarding point, clear of the car.
   g.block(1.34,3.08,3,2.18,.19,5.77,'455d4d')
   g.block(1.35,2.87,3,2.1,.22,5.56,'e8d5ac')
   for(const end of [.55,5.45])for(const side of [.48,2.13])g.pole(side,.15,end,.08,2.73,'40594b',6)
   g.block(2.14,1.21,3,.1,1.78,4.96,'896544')
   for(let j=0;j<5;j++)g.block(2.07,.45+.23*j,3,.1,.14,4.92,'a97c50')
   for(let j=0;j<11;j++){
    const t=j*.58,d=74+12*sin(j*371),x=d*sin(t),z=d*cos(t)-34
    const spot=world(p,x,z)
    if(obstructed(spot,5.3)||corridor.gap(spot)<30||environment.reserved(spot,4)||environment.solid(spot))continue
    g.pole(x,0,z,.39,7,'574733',6)
    g.pole(x,3.2,z,5.2,5.4,j%2?'778346':'556842',8,2.5)
   }
  }
  if(detail&&propClear(p,1.53,3,.36,1.12)){
   g.block(1.53,.62,3,.61,.14,2.14,'71472e')
   for(const end of [2.2,3.8])g.block(1.53,.38,end,.48,.49,.08,ink)
  }
 }
 for(const q of cell.lots)if(!relief.valley?.contains(q))districtHouse(g,q,detail?2:1)
 return g
}
function streamCorridor(renderer){
 const live=new Map(),ground=new Batch()
 if(relief.active)groundTile(ground,0,0,60000,60000,-.036,'89905e')
 else ground.tile(0,0,5200,5200,-.036,'89905e')
 const grass=renderer.create(ground)
 return eye=>{
  grass(relief.active?[0,0,0,0]:[eye.x,0,eye.z,0])
  const range=Math.min(districtView(),grade().far*1.85)
  const rad=range+155
  for(const [k,mesh] of live){
   const c=corridor.cells.get(k)
   if(Math.hypot(eye.x-c.x,eye.z-c.z)>rad){mesh.draw.dispose();live.delete(k)}
  }
  for(let x=Math.floor((eye.x-rad)/112);x<=Math.floor((eye.x+rad)/112);x++)
  for(let z=Math.floor((eye.z-rad)/112);z<=Math.floor((eye.z+rad)/112);z++){
   const k=x*10000+z,c=corridor.cells.get(k)
   // A motor bus passing through a surveyed block needs no overlay mesh.
   if(!c||!c.lots.length&&!c.stops.length&&!c.electric.length&&!c.railway.length&&c.roads.every(p=>!p.outer&&p.kind==='bus'))continue
   const d=Math.hypot(eye.x-c.x,eye.z-c.z),previous=live.get(k)
   if(d>rad||d>225&&renderer.outside?.(c.x,c.z))continue
   const detail=d<grade().near+(previous?.detail?125:105)
   if(!previous||previous.detail!==detail){
    previous?.draw.dispose()
    const mesh=corridorBatch(c,detail)
    const draw=mesh.p.length?renderer.create(mesh):Object.assign(()=>{},{dispose(){}})
    live.set(k,{detail,draw})
   }
   live.get(k).draw([0,0,0,0],!!rideFrame)
  }
 }
}
function stopPaint(p){return p.kind==='bus'?'354d61':p.kind==='trolley'?'265d51':'822d22'}
function streetcarLegend(p){
 if(p.electricStop)return p.name.toUpperCase()
 return p.lines.length>1?p.lines.join(' · '):p.lines[0]+'   '+p.destination.toUpperCase()
}
function corridorSigns(){
 for(const cell of corridor.cells.values())for(const p of cell.stops)letters(streetcarLegend(p),cream,stopPaint(p),'bold 66px Arial')
}
function streetParcel(g,q,detail){
 const {x,z,yaw,seed:u,id}=q
 g.set(x,z,yaw)
 const brick=['974f39','9a6c51','b48a65','784b38'][id%4],wall=['e0c7a2','b1bfa9','e6d9b9','bcaa8f','c0b9a4'][id%5]
 if(q.shop||q.industrial){
  const h=q.industrial?6+id%4:q.id%3===1?8:4.7,w=14.6
  g.block(0,h/2,0,w,h,14,brick)
  g.block(0,h-.25,0,w+.24,.29,14.23,'dbba90')
  g.block(0,1.9,7.04,12.8,2.85,.09,'394958')
  if(detail){
   for(let k=-6;k<=6;k+=2){
    g.block(k,1.88,7.15,.22,2.9,.22,'e3cfa9')
    if(h>7)g.front(k,5.64,7.03,1.28,1.92,'465661')
   }
   if(!q.industrial){
    g.block(0,3.32,7.8,13.3,.2,1.7,id%2?'3f7060':'a54332')
    for(let i=-6;i<=6;i++)g.block(i,3.28,8,.32,.2,1.58,'e4cc99')
   }else g.block(0,1.63,7.26,5.4,3.26,.18,'775f49')
  }
 }else{
  const h=3.86,r='5e4e41',w=5+u
  g.block(0,h/2,0,w*2,h,11,wall)
  g.block(0,.32,0,w*2+.3,.64,11.4,'8c745d')
  for(const side of [-1,1]){
   g.quad([[0,6,-5.95],[0,6,5.95],[side*(w+.57),3.77,5.95],[side*(w+.57),3.77,-5.95]],r,side>0?.8:1)
   g.front(side*3,2.16,5.52,1.59,1.92,'394958')
   if(detail)g.block(side*3,2.16,5.57,.09,1.92,.14,cream)
   g.block(side*4.1,1.9,7.02,.2,3.32,.2,cream)
  }
  g.quad([[-w,3.82,5.51],[w,3.82,5.51],[0,6,5.51],[0,6,5.51]],wall)
  g.quad([[-w,3.82,-5.51],[w,3.82,-5.51],[0,6,-5.51],[0,6,-5.51]],wall)
   g.block(0,.34,6.5,9,.54,2.4,'877966')
  g.block(0,3.52,6.57,9.6,.22,2.5,r)
  g.front(0,1.79,5.55,1.19,2.45,'634934')
  if(detail){
   g.block(3.5,4.91,-2,1,3.4,.85,'8d4936')
   g.tile(0,10.6,1.4,6.1,.021,'b2a78a')
   g.block(0,.17,7.93,2.4,.34,.75,'baae94')
  }
 }
 if(!q.industrial){
  const x=id%2?-6.8:6.8
  if(!propClear(q,x,7,3.7,3.7))return
  g.pole(x,0,7,.22,5,'69503a',5)
  g.pole(x,3.5,7,2.96,3.7,id%3?'647447':'6d7845',7,1.35)
  if(detail)g.pole(x+.85,4.12,7.8,2.81,2.13,'879052',6,1.28)
 }
}
