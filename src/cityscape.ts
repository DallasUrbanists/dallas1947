// Split concave shorelines and footprints into horizontal trapezoids.
// Each pair of intercepts spans one filled interval, including in coves.
function fillGround(g,ring,y,color){
 const levels=[...new Set(ring.map(v=>v[1]))].sort((a,b)=>a-b)
 for(let j=1;j<levels.length;j++){
  const a=levels[j-1],b=levels[j],z=(a+b)/2,edges=[]
  for(let i=0,k=ring.length-1;i<ring.length;k=i++){
   const [x,t]=ring[k],[u,v]=ring[i]
   if((t>z)===(v>z))continue
   const cut=h=>x+(u-x)*(h-t)/(v-t)
   edges.push([cut(z),cut(a),cut(b)])
  }
  edges.sort((a,b)=>a[0]-b[0])
  for(let i=1;i<edges.length;i+=2){
   const [,x,X]=edges[i-1],[,u,U]=edges[i]
   g.quad([[x,y,a],[u,y,a],[U,y,b],[X,y,b]],color)
  }
 }
}
function parkMesh(area){
 const g=new Batch(),{ring,wet,name}=area
 const lake=name.includes('Lake'),air=name==='Love Field'
 const color=wet?(lake?'568388':'517a78'):air?'989863':name==='Fair Park'?'9a9d62':'768950'
 fillGround(g,ring,wet?-.006:-.017,color)
 if(air){
  // Schematic crossed strips within the airfield reserve.
  for(const angle of [-.61,.98]){
   g.set(area.x,area.z,angle)
   g.tile(0,0,42,1190,-.013,'a49e74')
   g.tile(0,0,33,1180,-.012,'807b6e')
   for(let i=-550;i<=550;i+=50)g.tile(0,i,1,22,-.009,'ddd4b4')
  }
  g.set(-2101,8300)
  g.tile(0,0,49,175,-.008,'aa9e83')
 }
 if(wet){
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],l=Math.hypot(X-x,Z-z)
   g.set((x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z))
   g.tile(0,0,2.8,l+.4,-.003,'b6a57a')
   g.tile(0,0,.73,l+.2,-.002,'89965d')
   for(let t=-l/2;t<l/2;t+=18){
    const p=world(g.origin,7,t),side=inGround(p,ring)?1:-1
    g.tile(side*4.5,t,.32,9,-.004,'82a49b')
    g.tile(side*7,t+5,.15,5,-.004,'b1c5ae')
   }
  }
  // Short glints give a surface reference without suggesting a road grid.
  for(let i=1;i<=Math.min(1800,area.w*area.d/44);i++){
   const x=area.x+area.w*(hash01(i*3)*2-1),z=area.z+area.d*(hash01(i*3+1)*2-1)
   if(inGround({x,z},ring))g.set(x,z,.12).tile(0,0,2+9*hash01(i*3+2),.19,-.003,'92b2aa')
  }
 }
 return g
}
function bowlMesh(g,a,detail){
 if(a.w<65)return
 const pt=(p,f,y)=>[a.x+(p[0]-a.x)*f,y,a.z+(p[1]-a.z)*f]
 for(let i=0;i<a.ring.length;i++){
  const p=a.ring[i],q=a.ring[(i+1)%a.ring.length]
  const wall=(s,t,y,h,paint)=>g.quad([pt(p,s,y),pt(q,s,y),pt(q,t,h),pt(p,t,h)],paint)
  wall(.955,.955,0,12.4,'b69f7f')
  wall(.959,.959,10.9,11.66,'efe2ba')
  wall(.955,.47,12.5,.45,'a58b6c')
  wall(.955,.955,11.6,13,'e7d6b0')
  if(detail)for(let j=0;j<19;j++)wall(.95-j*.025,.95-j*.025,11.96-j*.62,12.6-j*.62,'e1d3b8')
  const [x,,z]=pt(p,.98,0),[X,,Z]=pt(q,.98,0),len=Math.hypot(x-X,z-Z)
  g.set((x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z))
  for(let k=-len/2+2;k<len/2;k+=6){
   g.block(0,6.3,k,4.42,12.6,1.06,'d8c49d')
   if(detail){
    g.block(0,3.45,k+2.43,4.48,6.9,3.13,'594f42')
    g.block(0,7.16,k+2.43,4.64,.56,3.66,'eedeb9')
   }
  }
  g.block(0,12.58,0,4.88,.55,len+.46,'ecddba')
 }
 g.set(a.x,a.z,-.49)
 g.tile(0,0,47,98,.09,'6d8948')
 for(let j=-5;j<=5;j++)g.tile(0,j*9.14,46,.21,.12,'e7e1c2')
}
function footprintMesh(g,a,detail){
 if(a.shell===4){
  g.set(a.x,a.z,-PI/2)
  g.block(0,5,0,42,10,32,'c1b699')
  for(let i=0;i<12;i++){
   const corner=(j,z)=>[21.2*cos(j*PI/12),10+4*sin(j*PI/12),z]
   g.quad([corner(i,-16.3),corner(i,16.3),corner(i+1,16.3),corner(i+1,-16.3)],'716e62')
   for(const z of [-16,16])g.quad([corner(i,z),corner(i+1,z),[0,10,z],[0,10,z]],'d8c9a9')
  }
  for(let j=-3;j<=3;j++){
   g.block(j*5.5,4.6,16.1,5.38,9.2,.2,'697270')
   g.block(j*5.5,7.46,16.25,5.1,1.92,.12,'394958')
   if(detail)for(const u of [-1.3,0,1.3])g.block(j*5.5+u,7.46,16.36,.09,1.96,.09,'ddd5bc')
  }
  if(a.z===8300){
   g.block(0,14,0,7,7,7,'d4c4a3')
   g.block(0,18.4,0,9,2.85,9,'394958')
   g.block(0,19.89,0,9.8,.48,9.8,'ded1b0')
   for(let j=-4;j<=4;j+=2)g.block(j,18.41,4.55,.12,2.88,.14,'e4dac1')
   g.pole(0,20,0,.11,4,'8b6950')
  }
  return
 }
 if(a.shell===3){bowlMesh(g,a,detail);return}
 const {ring,id}=a,fair=dist(a,{x:4210,z:-906})<480
 const stories=a.shell===2?1:fair?3:Math.max(a.w,a.d)>15?2+id%3:1+id%2
 const h=3.64*stories,paint=fair?'dfcda3':['a96f52','bb926e','9b5943','c7ad8c','8a5540'][id%5]
 g.set()
 fillGround(g,ring,h,'695f55')
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],len=Math.hypot(x-X,z-Z)
  if(len<.06)continue
  g.set((x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z))
  g.block(0,h/2,0,.12,h,len,paint)
  g.block(0,h,0,.43,.34,len+.12,'d7c3a1')
  if(!detail||len<2.3)continue
  const bays=Math.max(1,Math.min(24,Math.floor(len/3.12)))
  for(let j=0;j<bays;j++){
   const v=((j+.5)/bays-.5)*len
   for(let k=0;k<stories;k++){
    const door=!k&&j===0
    g.block(0,3.64*k+(door?1.35:2.02),v,.17,door?2.7:1.78,Math.min(1.6,len/bays*.68),door?'5c4637':'394958')
    g.block(0,3.64*k+3,v,.26,.17,1.91,'e1cda7')
   }
   if(fair)g.block(0,h/2,v+1.28,.5,h+.52,.47,'ebddbd')
  }
 }
}
function gardenTree(g,x,z,k,near){
 const h=4.8+hash01(k)*5,paint=['627844','70884c','526d47','80874a','697b3b'][k%5]
 g.set(x,z,k)
 g.pole(0,0,0,.16+h*.016,h*.73,'695236',5,.15)
 g.pole(0,h*.44,0,h*.43,h*.58,paint,7,h*.22)
 if(near){
  for(const s of [-1,1]){
   g.cable([0,h*.32,0],[s*h*.27,h*.58,s],.145,'66523b')
   g.pole(s*h*.21,h*.37,s*.6,h*.247,h*.43,s<0?'637646':paint,7,h*.17)
  }
  g.pole(.3,h*.88,0,h*.29,h*.26,'849054',7,.37)
 }
}
function districtHouse(g,q,tier){
 if(tier===0){
  g.set(q.x,q.z,q.yaw)
  const h=q.industrial?7:q.shop?5:3.8,w=q.industrial||q.shop?14:11
  g.block(0,h/2,0,w,h,w,q.shop||q.industrial?'ad7350':'c5ae8e')
  g.block(0,h,0,w+.51,.64,w+.45,'6c5444')
  return
 }
 streetParcel(g,q,tier===2)
 if(q.industrial||q.shop){
  if(tier===2)for(const s of [-1,1])for(const z of [-4,0,4])g.block(7.32*s,2.54,z,.1,1.82,2.2,'394958')
  return
 }
 const w=5+q.seed
 for(const x of [-w,w])for(const z of [-3,0,3]){
  g.block(x,2.21,z,.1,1.45,1.21,'394958')
  if(tier===2)g.block(x,1.43,z,.24,.14,1.48,'eee0c5')
 }
 g.block(0,1.85,-5.53,1.42,3.15,.1,'6c5340')
 if(tier===1)g.tile(0,10.7,1.21,6.6,.018,'c8b899')
 if(tier===2){
  for(const s of [-1,1]){
   g.block(3*s,1.32,5.67,2.06,.16,.29,'f2dfb5')
   g.block(3*s,2.13,5.68,1.85,.07,.08,cream)
   g.block(2.88*s,.96,7.77,3.01,.1,.14,cream)
   for(let j=-4;j<=4;j++)g.block(2.88*s+j*.35,.62,7.77,.062,.63,.065,'ece0c3')
  }

 }
}
function neighborhoodBatch(cell,tier){
 const g=new Batch(),{x,z}=cell,detailed=tier===2
 const tag=Math.abs(cell.k)+1,rad=Math.hypot(x,z)
 const air=Math.hypot(x+2190,z-8430)<815
 const rural=rad>6950&&cell.ways.length<6
 if(!urbanCore(cell)){
  const palette=rural?['989351','a69760','93905e','858d50','ad9b62']:['919760','879058','909761','8e965d','8b9359']
  groundTile(g,x,z,112.1,112.1,-.029,palette[hash01(tag)*5|0])
  if(rural&&!air&&tag%3===1&&!relief.cuts.some(a=>x+57>a.lo.x&&x-57<a.hi.x&&z+57>a.lo.z&&z-57<a.hi.z)&&!cell.channels.length&&!cell.areas.length){
   for(let j=-46;j<=46;j+=6)g.tile(x+j,z,2.3,99,-.024,'a38b53')
  }
 }
 for(const q of cell.channels){
  const v=relief.valley
  if(v?.near(q,q.width+q.len)){
   g.set()
   for(const [w,d,y,c] of [[q.width+8,q.len+4,-.012,'a79a62'],[q.width,q.len+10,-.005,'577b75']]){
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>world(q,x*w/2,z*d/2))
    outsideValley(g,v,ring,y,c)
   }
   continue
  }
  g.set(q.x,q.z,q.yaw)
  const w=q.width
  g.tile(0,0,w+8,q.len+4,-.012,'a79a62')
  g.tile(0,0,w,q.len+Math.min(w*.45,10),-.005,w>18?'577b75':'63877c')
  for(const side of [-1,1]){
   g.tile(side*(w/2+.75),0,1.52,q.len+.8,-.008,'78834a')
   if(detailed)g.tile(side*w*.32,0,.19,q.len*.67,-.003,'96ad94')
  }
 }
 for(const q of cell.ways){
  if(relief.bridgeAt(q))continue
  const half=q.width/2,l=q.len
  // Survey alignments, water and curb openings are shared by every
  // level of detail. Remember decisions when a moving train changes tier.
  if(q.onCorridor??=corridor.gap(q)<4.5)continue
  const crossing=q.crossing??=environment.wet(q),lane=half<3.5
  g.set(q.x,q.z,q.yaw)
  g.tile(0,0,2*half,l+.39,.006,lane?'a68d6a':rural?'a99879':'827e75')
  for(const s of [-1,1]){
   const side=s*(half+1.27)
   if(crossing){
    g.block(0,.026,0,2*half+3.1,.1,l+.24,'aaa18e')
    if(!propClear(q,side,0,.2,l/2+.12))continue
    g.block(side,.53,0,.24,.91,l+.2,'b5a88b')
    g.block(side,1.02,0,.36,.15,l+.23,'d7c7aa')
   }else if(!lane&&!rural){
    // Leave intersecting pavements flush.
    const openings=q.openings??=[]
    const blocked=openings[(s+1)/2]??=[-l*.34,0,l*.34].some(z=>{
     const p=world(q,side,z)
     return corridor.gap(p)<8||environment.around(p,c=>c.ways.some(a=>a.id!==q.id&&terrainGap(p,a)<a.width/2),26)
    })
    if(!blocked){
     g.tile(side,0,2.49,l+.18,.082,'b8ac92')
     if(tier)g.block(s*half,.06,0,.18,.12,l+.1,'d6c5a8')
    }
   }
  }
  if(tier&&q.len>12&&q.id%3!==1&&!crossing&&!lane&&!air){
   const sx=half+1.8
   if(!propClear(q,sx-.69,0,1.12,.32))continue
   g.pole(sx,0,0,.096,6.49,'75533c',6,.075)
   g.block(sx,6.11,0,1.94,.127,.12,'73513c')
   if(detailed){
    for(const d of [-.72,.72])g.cable([sx+d,6.26,-l/2],[sx+d,6.26,l/2],.034,ink)
    g.block(sx-.75,5,0,1.6,.085,.12,ink)
    g.pole(sx-1.48,4.7,0,.26,.25,'ffebbb',6,.13)
   }
  }
 }
 for(const q of cell.rails){
  if(relief.bridgeAt(q))continue
  g.set(q.x,q.z,q.yaw)
  g.tile(0,0,3.38,q.len+.53,.037,'7d705b')
  if(detailed)for(let k=-q.len/2;k<q.len/2;k+=.87)g.tile(0,k,2.43,.23,.046,'524437')
  for(const d of [-.718,.718])g.tile(d,0,.103,q.len+.37,.069,'c4bfb3')
 }
 for(const a of cell.shells)if(terrainKey(a.x,a.z)===cell.k)footprintMesh(g,a,tier>0)
 for(const q of environment.plots(cell))if(!relief.bridgeAt(q))districtHouse(g,q,tier)
 // Independent of mesh detail and visit order. Use the same seeded
 // locations for clearings, shade trees, field margins and creek banks.
 for(const p of vegetation(cell))gardenTree(g,p.x,p.z,p.id,detailed)
 return g
}
function vegetation(c){
 if(c.trees)return c.trees
 const trees=c.trees=[],key=Math.abs(c.k)*61
 for(let i=0;i<28;i++){
  const id=key+i+1,p={x:c.x+104*hash01(id)-52,z:c.z+104*hash01(id+31)-52,id}
  if(urbanCore(p,7)||relief.authored(p))continue
  const park=environment.cover(p,false)
  if(park?.name==='Love Field'||!park&&i>=(c.channels.length?21:c.ways.length?11:6))continue
  if(obstructed(p,4.6)||environment.wet(p)||environment.rail(p,4)||environment.close(p,'ways',2.6)||corridor.gap(p)<14||corridor.turning(p,6)||environment.solid(p))continue
  if(environment.around(p,a=>a.shells.some(b=>Math.abs(p.x-b.x)<b.w+2&&Math.abs(p.z-b.z)<b.d+2),4))continue
  trees.push(p)
 }
 return trees
}
function streamNeighborhoods(renderer){
 const live=new Map(),areas=new Map()
 return eye=>{
  const range=Math.min(districtView(),grade().far*1.96),span=terrainSpan
  for(const [key,m] of live)if(dist(eye,m.cell)>range+160){m.draw.dispose();live.delete(key)}
  for(const a of environment.grounds){
   const active=Math.abs(a.x-eye.x)<range+a.w+115&&Math.abs(a.z-eye.z)<range+a.d+115
   if(active){
    if(!areas.has(a))areas.set(a,renderer.create(parkMesh(a)))
    areas.get(a)([0,0,0,0])
   }else if(areas.has(a)){areas.get(a).dispose();areas.delete(a)}
  }
  const rad=range+90
  for(let i=Math.floor((eye.x-rad)/span);i<=Math.floor((eye.x+rad)/span);i++)
   for(let j=Math.floor((eye.z-rad)/span);j<=Math.floor((eye.z+rad)/span);j++){
    const x=(i+.5)*span,z=(j+.5)*span,d=Math.hypot(eye.x-x,eye.z-z)
    if(d>rad)continue
    const cell=environment.cell(x,z),old=live.get(cell.k)
    // Keep an all-around cushion for turning and rapid transit. Only
    // defer distant, unseen cells. The unusually large Atlas roofs are
    // excluded from this shortcut because they extend across cells.
    if(d>225&&!cell.shells.length&&renderer.outside?.(x,z))continue
    const tier=d<grade().near+(old?.tier===2?117:94)?2:d<grade().far+(old?.tier?89:65)?1:0
    if(!old||old.tier!==tier){
     old?.draw.dispose()
     const mesh=neighborhoodBatch(cell,tier)
     const draw=mesh.p.length?renderer.create(mesh):Object.assign(()=>{},{dispose(){}})
     live.set(cell.k,{cell,tier,draw})
    }
    live.get(cell.k).draw([0,0,0,0],true)
   }
 }
}
