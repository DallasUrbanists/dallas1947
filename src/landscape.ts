// Survey space, in metres. The parcel mask and renderer use the same
// shapes. Index right-of-way fragments once, then grow blocks on demand.
const terrainSpan=112
const terrainKey=(x,z)=>Math.floor(x/terrainSpan)*10000+Math.floor(z/terrainSpan)
function inGround(q,ring){
 let hit=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [x,z]=ring[i],[a,b]=ring[j]
  if((z>q.z)!==(b>q.z)&&q.x<x+(q.z-z)*(a-x)/(b-z))hit=!hit
 }
 return hit
}
function terrainGap(p,q){
 const x=p.x-q.x,z=p.z-q.z
 return Math.hypot(x*q.c-z*q.u,Math.max(0,Math.abs(z*q.c+x*q.u)-q.len*.5))
}
function urbanCore(p,pad=0){
 return p.x>=-96-pad&&p.x<=1390+pad&&p.z>=-339-pad&&p.z<=270+pad||
  p.x< -96&&p.x> -240-pad&&p.z> -345-pad&&p.z< -30+pad
}
function terrainIndex(){
 const cells=new Map(),grounds=[],blocks=[],span=terrainSpan
 function cell(x,z){
  const k=terrainKey(x,z)
  let c=cells.get(k)
  if(!c){
   c={k,x:span*(Math.floor(x/span)+.5),z:span*(Math.floor(z/span)+.5),
    ways:[],channels:[],rails:[],areas:[],shells:[],sites:[],platforms:[],plots:null}
   cells.set(k,c)
  }
  return c
 }
 // Where the operating survey and a period outline disagree, trim
 // only the visible mass against the local roadway or platform edge.
 function setback(ring){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
  if(urbanCore({x,z},4))return ring
  const r=Math.hypot(Math.max(...xs)-x,Math.max(...zs)-z)+20
  for(const c of corridor.near({x,z}))for(const list of [c.roads,c.railway,c.electric])for(const q of list){
   if(Math.abs(q.x-x)>r||Math.abs(q.z-z)>r)continue
   const side=Math.sign(local(q,{x,z}).x)||1
   const w=list===c.roads?(q.main?11.85:4.7):3.25
   const origin=local(q,{x,z})
   if(Math.abs(origin.z)>q.len/2+r-20+w||Math.abs(origin.x)>r-20+w)continue
   const points=ring.map(([x,z])=>local(q,{x,z}))
   if(points.every(p=>p.x*side>=w)||points.every(p=>p.z>q.len/2+w)||points.every(p=>p.z< -q.len/2-w))continue
   const out=[]
   for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const d=points[j].x*side-w,e=points[i].x*side-w
    if((d<0)!==(e<0))out.push([0,1].map(k=>mix(ring[j][k],ring[i][k],d/(d-e))))
    if(e>=0)out.push(ring[i])
   }
   if(out.length<3)return []
   ring=out
  }
  return ring
 }
 function area(name,ring,wet=false,shell=0){
  if(shell===1||shell===2)ring=setback(ring)
  if(ring.length<3)return
  const xx=ring.map(p=>p[0]),zz=ring.map(p=>p[1])
  const l=Math.min(...xx),r=Math.max(...xx),b=Math.min(...zz),t=Math.max(...zz)
  const a={name,ring,wet,shell,x:(l+r)/2,z:(b+t)/2,w:(r-l)/2,d:(t-b)/2}
  if(shell){
   if(urbanCore(a,4)||r-l<1||t-b<1)return
   // A period outline can disagree with the operating survey. Keep
   // the source intact but suppress a mass that covers a running line.
   if(shell!==3&&corridor.near(a).some(c=>[c.roads,c.railway,c.electric].some(group=>group.some(q=>
     Math.abs(q.x-a.x)<a.w+4&&Math.abs(q.z-a.z)<a.d+4&&inGround(q,ring)))))return
   a.id=blocks.length
   blocks.push(a)
  }else grounds.push(a)
  for(let i=Math.floor(l/span);i<=Math.floor(r/span);i++)for(let j=Math.floor(b/span);j<=Math.floor(t/span);j++)
   cell((i+.5)*span,(j+.5)*span)[shell?'shells':'areas'].push(a)
 }
 for(const [name,path] of TERRAIN.parks)if(name!=='Ferris Plaza')area(name,path)
 for(const [name,path] of TERRAIN.water)area(name,path,true)
 for(const [type,path] of TERRAIN.buildings)area('',path,false,type+1)
 // Reserve the same rectangles for hangar collision and the rendered walls.
 for(const z of [8246,8300,8354]){
  area('Love Field',[[ -2080,z-21],[-2048,z-21],[-2048,z+21],[-2080,z+21]],false,4)
 }
 let order=0
 for(const line of cityLines)for(const stop of line.stops)if(stop.inside){
  const {x,z}=stop.platform
  cell(x,z).platforms.push({stop,line,order:order++})
 }
 function platformAt(p){
  let nearest=null,best=55*55
  around(p,c=>{
   for(const a of c.platforms){
    const q=a.stop.platform,d=(p.x-q.x)**2+(p.z-q.z)**2
    if(d<best||d===best&&(!nearest||a.order<nearest.order)){nearest=a;best=d}
   }
  },55)
  return nearest
 }
 const mapWays=[]
 function path(points,width,kind,id,name=''){
  let station=0,lot=11
  const phase=hash01(id+781)
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],len=Math.hypot(X-x,Z-z)
   if(len<.05)continue
   const u=(X-x)/len,c=(Z-z)/len,yaw=Math.atan2(u,c),n=Math.ceil(len/32)
   for(let j=0;j<n;j++){
    const s=(j+.5)*len/n,p={x:x+u*s,z:z+c*s,yaw,u,c,len:len/n,width,id,name,at:station+s}
    if(kind!=='channels'&&urbanCore(p))continue
    if(kind==='rails'&&corridor.nearTrack(p,16))continue
    cell(p.x,p.z)[kind].push(p)
   }
   if(kind==='ways'&&width>=6){
    while(lot<station+len){
     const offset=lot-station
     const mid={x:x+u*offset,z:z+c*offset,yaw}
     for(const side of [-1,1]){
      const tag=id*131071+Math.round(lot)*2+side,seed=hash01(tag)
      if(seed<.11)continue
      const q=world(mid,side*(width/2+13+seed*3),0)
      if(urbanCore(q,20))continue
      cell(q.x,q.z).sites.push({...q,yaw:yaw-side*PI/2,id:tag,seed,phase})
     }
     lot+=21
    }
   }
   station+=len
  }
 }
 for(const [i,[feet,points]] of TERRAIN.streets.entries()){
  path(points,clamp(feet*.3048,3,18),'ways',i)
  const line=points.map(([x,z])=>atlasFeet({x,z}).map(Math.round))
  const x=line.map(p=>p[0]),z=line.map(p=>p[1])
  mapWays.push([Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),line])
 }
 for(const [i,[name,w,points]] of TERRAIN.streams.entries())path(points,w,'channels',i,name)
 for(const [i,points] of TERRAIN.railways.entries())path(points,3.65,'rails',i)
 function around(p,fn,margin=42){
  for(let x=Math.floor((p.x-margin)/span);x<=Math.floor((p.x+margin)/span);x++)
   for(let z=Math.floor((p.z-margin)/span);z<=Math.floor((p.z+margin)/span);z++){
    const c=cells.get(x*10000+z)
    if(c&&fn(c))return true
   }
  return false
 }
 function cover(p,wet){
  const c=cells.get(terrainKey(p.x,p.z))
  return c?.areas.find(a=>a.wet===wet&&inGround(p,a.ring))
 }
 function close(p,key,d){
  return around(p,c=>c[key].some(q=>Math.abs(p.x-q.x)<d+q.width/2+17&&Math.abs(p.z-q.z)<d+q.width/2+17&&terrainGap(p,q)<q.width/2+d),d+(key==='channels'?38:26))
 }
 function wet(p){return !!cover(p,true)||close(p,'channels',0)}
 function rail(p,d){
  return close(p,'rails',d)||corridor.near(p).some(c=>[c.railway,c.electric].some(group=>group.some(q=>{
   if(Math.abs(q.x-p.x)>d+9||Math.abs(q.z-p.z)>d+9)return false
   const a=local(q,p)
   return Math.abs(a.x)<d+1.85&&Math.abs(a.z)<d+q.len/2
  })))
 }
 function reserved(p,d){
  return corridor.turning(p,d+4)||cover(p,false)||cover(p,true)||around(p,c=>c.areas.some(a=>a.ring.some(([x,z],i)=>{
   const [X,Z]=a.ring[(i+1)%a.ring.length],dx=X-x,dz=Z-z
   const t=clamp(((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1),0,1)
   return Math.hypot(x+dx*t-p.x,z+dz*t-p.z)<d
  })),d)||close(p,'channels',d)||close(p,'ways',d)||
   close(p,'rails',d)||around(p,c=>c.shells.some(a=>Math.abs(a.x-p.x)<a.w+d&&Math.abs(a.z-p.z)<a.d+d),d)
 }
 // Protect existing station entrances and road clearances. Only remove
 // provisional lots where another street, outline or open space intersects.
 for(const c of corridor.cells.values())c.lots=c.lots.filter(p=>!reserved(p,10)&&!obstructed(p,7.7,8.92))
 function free(p,d){
  if(urbanCore(p,d)||obstructed(p,7.7,8.92)||reserved(p,d)||rail(p,d)||corridor.gap(p)<d+12)return false
  return !corridor.near(p).some(c=>c.lots.some(q=>dist(p,q)<d+11)||c.stops.some(q=>dist(p,q)<d+6))
 }
 function plots(c){
  if(c.plots)return c.plots
  const out=c.plots=[]
  for(const p of c.sites){
   const radius=Math.hypot(p.x,p.z)
   if(radius>6700&&p.seed<.38||radius>9100&&p.seed<.68||!free(p,10.6))continue
   if(around(p,b=>b.sites.some(q=>q.id<p.id&&Math.abs(p.x-q.x)<21&&Math.abs(p.z-q.z)<21&&dist(p,q)<20.4),21))continue
   // Avoid speculative housing on the Trinity bottom. Leave a wider
   // bank for the floodway than the ordinary tributaries.
   if(around(p,b=>b.channels.some(v=>v.width>20&&terrainGap(p,v)<206),228))continue
   const industrial=rail(p,70)&&radius<5700||p.x>400&&p.x<2720&&p.z< -390&&p.z> -1780
   const shop=!industrial&&(radius<2600&&p.phase>.53||p.phase>.89&&radius<5900)
   out.push({...p,industrial,shop})
  }
  return out
 }
 function solid(p){
  if(around(p,c=>c.shells.some(a=>Math.abs(a.x-p.x)<a.w+.4&&Math.abs(a.z-p.z)<a.d+.4&&inGround(p,a.ring)),1))return true
  function collides(q){
   if(Math.abs(p.x-q.x)>13||Math.abs(p.z-q.z)>13)return false
   const a=local(q,p)
   if(q.industrial||q.shop)return Math.abs(a.x)<7.65&&Math.abs(a.z)<7.6
   return Math.abs(a.x)<5.5+q.seed&&Math.abs(a.z)<5.96||Math.abs(a.x)<4.9&&a.z>5&&a.z<8.86
  }
  return around(p,c=>plots(c).some(collides),14)||corridor.near(p).some(c=>c.lots.some(collides))
 }
 function land(p){
  if(p.x< -140&&p.x> -236&&p.z> -345&&p.z< -30)return false
  if(solid(p))return false
  if(corridor.gap(p)<11.65)return true
  if(wet(p)||rail(p,.59))return close(p,'ways',0)
  if(around(p,c=>vegetation(c).some(q=>Math.abs(q.x-p.x)<.57&&Math.abs(q.z-p.z)<.57),1))return false
  return true
 }
 return {cells,cell,blocks,grounds,platformAt,around,land,cover,solid,plots,free,wet,rail,close,reserved,mapWays}
}
const environment=terrainIndex()
function beyondSurvey(p){
 return p.x<extent.west||p.x>extent.east||p.z<extent.south||p.z>extent.north
}
function neighborhoodWalk(p){
 if(!beyondSurvey(p)||terminalDistrict(p))return false
 const q=metres(p)
 return relief.landing(q)||environment.land(q)
}
