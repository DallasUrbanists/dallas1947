// Partition the existing base tiles and channel quads against the four
// survey edges. Keep the exterior fragments, including straddling tiles.
function outsideValley(g,model,poly,y,color){
 const cuts=[model,...model.channel]
 let pieces=[poly]
 for(const v of cuts){
  const result=[]
  for(const piece of pieces){
   const q=piece.map(v.coords)
   if(q.every(p=>p.d<=v.left)||q.every(p=>p.d>=v.right)||q.every(p=>p.s<=v.start)||q.every(p=>p.s>=v.end)){
    result.push(piece);continue
   }
   result.push(...clipValley(v,piece))
  }
  pieces=result
 }
 for(const piece of pieces)for(let i=2;i<piece.length;i++){
  const c=vertex(piece[i])
  g.quad([vertex(piece[0]),vertex(piece[i-1]),c,c],color)
 }
 function vertex(p){return [p.x,y,p.z]}
}
function clipValley(v,poly){
 const pieces=[]
 for(const [key,edge,dir] of [['s',v.start,1],['s',v.end,-1],['d',v.left,1],['d',v.right,-1]]){
  if(!poly.length)break
  const keep=[],rest=[]
  let prev=poly.at(-1)
  for(const p of poly){
   const a=(v.coords(prev)[key]-edge)*dir,b=(v.coords(p)[key]-edge)*dir
   if((a<0)!==(b<0)){
    const t=a/(a-b),cross={x:mix(prev.x,p.x,t),z:mix(prev.z,p.z,t)}
    rest.push(cross);keep.push(cross)
   }
   if(b<0)rest.push(p)
   else keep.push(p)
   prev=p
  }
  if(rest.length>=3)pieces.push(rest)
  poly=keep
 }
 return pieces
}

function drawValley(g,v){
 const {start,end,origin,skew,offsets,profile,water,halfChannel,span,halfDeck:w}=v
 g.set(origin.x,origin.z,origin.yaw)
 const at=(s,y,j)=>[offsets[j],v.height(s,y,j),s+skew*offsets[j]]
 const strip=(a,y,b,h,j,color)=>g.quad([at(a,y,j),at(b,h,j),at(b,h,j+1),at(a,y,j+1)],color)
 for(let j=0;j<offsets.length-1;j++){
  for(let i=1;i<profile.length;i++){
   const [a,y]=profile[i-1],[b,h]=profile[i],mid=Math.abs((a+b)/2)
   const color=mid<halfChannel?'63553e':mid<32?'ac9565':y===h?(y===-4?'c2ac79':'929758'):h>y?'798740':'a4aa65'
   strip(a,y,b,h,j,color)
  }
  strip(-halfChannel,water,halfChannel,water,j,'537e78')
  for(const side of [-1,1]){
   const s=side*halfChannel
   strip(s,water+.02,s-side*.46,water+.02,j,'94af92')
  }
 }
 // Match the street surfaces at neighboring crossings. Only the
 // narrow waterway continues outside the detailed terrain patch.
 for(const c of v.channel){
  const tie=(s,d)=>[d,Math.abs(s)>halfChannel?0:c.level(d),s+c.center(d)+skew*d]
  const bed=profile.filter(([s])=>Math.abs(s)<=halfChannel)
  const bottom=([s,y],d)=>[d,y*c.level(d)/water,s+c.center(d)+skew*d]
  for(let i=1;i<bed.length;i++)g.quad([bottom(bed[i-1],c.left),bottom(bed[i],c.left),bottom(bed[i],c.right),bottom(bed[i-1],c.right)],'63553e')
  for(const [a,b,color] of [[-32,-halfChannel,'a29462'],[-halfChannel,halfChannel,'537e78'],[halfChannel,32,'a29462']])
   g.quad([tie(a,c.left),tie(b,c.left),tie(b,c.right),tie(a,c.right)],color)
 }
 for(const [d,slope,width] of [[-62.4,.0123,14],[169,-.065,24]]){
  const pt=(s,x,y)=>[d+x+s*slope,y,s+skew*(d+x+s*slope)]
  for(const side of [-1,1]){
   const x=side*width/2
   g.quad([pt(-32,x,0),pt(32,x,0),pt(32,x,-1.4),pt(-32,x,-1.4)],'9f967f')
   for(const s of [-22,0,22])g.block(d+x*.88+s*slope,-10,s+skew*d,1.6,19,2,'ac9d80')
  }
  g.quad([pt(-32,-width/2,-1.4),pt(32,-width/2,-1.4),pt(32,width/2,-1.4),pt(-32,width/2,-1.4)],'807765')
 }
 // Short glints follow the current within the level stretch of water.
 for(let i=1;i<=120;i++){
  const d=-13+72*((i*.618034)%1),s=17*Math.sin(i*41.45)
  g.tile(d,s+d*skew,.7+1.6*(i%5)/5,.09,water+.025,i%4?'678f84':'8fae99')
 }
 const len=end-start,mid=(start+end)/2
 g.block(0,-.47,mid,2*w,.94,len+1,'99917c')
 g.tile(0,mid,2*w-3.4,len+1,.006,'7a7974')
 for(const side of [-1,1]){
  g.block(side*(w-.85),.052,mid,1.7,.104,len,'cdbf9e')
  g.block(side*(w-.21),.43,mid,.29,.65,len,'b7a889')
  g.block(side*(w-.21),.87,mid,.42,.23,len,'e7d5ac')
 }
 const arch=(s,d)=>[d,v.arch(s),s],face=(s,d)=>[d,-.93,s]
 for(let i=Math.round(start/span);i<=Math.round(end/span);i++){
  const a=(i-.5)*span,b=a+span
  if(a>start&&a<end){
   g.block(0,-12,a,2*w-1.3,22,1.86,'ae9f83')
   g.block(0,-4.9,a,2*w-.6,.74,2.38,'ccbb9a')
   for(const side of [-1,1]){
    const d=side*(w-.21)
    g.block(d,.66,a,.64,1.22,.62,'d1c3a2')
    if(i%2)continue
    g.block(d,3.17,a,.14,4.1,.14,'414942')
    g.block(d,5.42,a,.42,.56,.42,'ffedbd')
    g.block(d,5.75,a,.56,.12,.56,'374842')
   }
  }
  for(let k=0;k<10;k++){
   const s=Math.max(start,a+k*span/10),t=Math.min(end,a+(k+1)*span/10)
   if(s>=t)continue
   const r=w-.45
   g.quad([arch(s,-r),arch(t,-r),arch(t,r),arch(s,r)],'817560')
   for(const d of [-r,r])g.quad([face(s,d),face(t,d),arch(t,d),arch(s,d)],'c5b799')
  }
 }
 return g.set()
}
