// One oblique survey grid shared by the mesh, map and pedestrian solver.
// s runs toward downtown, d downstream. The river is slightly skew to the deck.
function valleyModel(spec){
 const {origin,skew,profile,offsets,weights,water,halfChannel,halfDeck,span}=spec
 const start=profile[0][0],end=profile.at(-1)[0],left=offsets[0],right=offsets.at(-1)
 if(profile.some(([s,y],i)=>!Number.isFinite(s+y)||i&&s<=profile[i-1][0])||
    profile[0][1]||profile.at(-1)[1]||weights[0]||weights.at(-1)||offsets.length!==weights.length||
    ![-halfChannel,halfChannel].every(edge=>profile.some(([s,y])=>s===edge&&y===water))||
    !(span>0&&halfDeck>0&&water<0))throw Error('Invalid terrain section '+spec.id)
 const u=Math.sin(origin.yaw),v=Math.cos(origin.yaw)
 const point=(s,d=0)=>({x:origin.x+v*d+u*(s+skew*d),z:origin.z-u*d+v*(s+skew*d)})
 const coords=p=>{
  const x=p.x-origin.x,z=p.z-origin.z,d=v*x-u*z
  return {s:u*x+v*z-skew*d,d}
 }
 const ring=w=>[point(start,-w),point(end,-w),point(end,w),point(start,w)]
 const corners=[point(start,left),point(end,left),point(end,right),point(start,right)]
 const low=Math.min(...corners.map(p=>p.x)),high=Math.max(...corners.map(p=>p.x))
 const south=Math.min(...corners.map(p=>p.z)),north=Math.max(...corners.map(p=>p.z))
 const near=(p,r=0)=>p.x+r>=low&&p.x-r<=high&&p.z+r>=south&&p.z-r<=north
 function contains(p){
  if(!near(p,.001))return false
  const {s,d}=coords(p)
  return s>=start-1e-6&&s<=end+1e-6&&d>=left&&d<=right
 }
 // Continue the narrow channel past the two adjacent crossings before
 // easing into the flat city. The main valley still ends at left/right.
 const channel=[]
 const bank=32
 for(let i=1;i<spec.channelTies.length;i++){
  const [l,x,w]=spec.channelTies[i-1],[r,z,t]=spec.channelTies[i]
  if(l===left&&r===right)continue
  const center=d=>x+(z-x)*(d-l)/(r-l)
  const level=d=>water*(w+(t-w)*(d-l)/(r-l))
  channel.push({start:-bank,end:bank,left:l,right:r,center,level,
   coords(p){const {s,d}=coords(p);return {s:s-center(d),d}}})
 }
 function bankHeight(p){
  if(!near(p))return null
  const {s,d}=coords(p)
  if(d>=left&&d<=right||Math.abs(s)>bank+32)return null
  const c=channel.find(q=>d>=q.left&&d<=q.right)
  if(!c)return null
  const a=Math.abs(s-c.center(d))
  if(a>bank)return null
  // Existing road and carway surfaces remain at local zero.
  if(Math.abs(d+62.4-s*.0123)<7||Math.abs(d-169+s*.065)<12)return 0
  const level=c.level(d)
  if(a>=halfChannel)return level*(bank-a)/(bank-halfChannel)
  const bed=profile.find(([s])=>Math.abs(s)<halfChannel)[1]
  return level*(1+(bed/water-1)*Math.min(1,(halfChannel-a)/(halfChannel-12)))
 }
 const height=(s,y,j)=>Math.abs(s)<=halfChannel?y:y*weights[j]
 const onDeck=p=>contains(p)&&Math.abs(coords(p).d)<=halfDeck
 // Same diagonal as Batch.quad, including the return to flat scenery.
 function ground(p){
  const {s,d}=coords(p)
  let i=1,j=1
  while(i<profile.length-1&&profile[i][0]<s)i++
  while(offsets[j]<d)j++
  const [a,y]=profile[i-1],[b,h]=profile[i],f=(s-a)/(b-a),t=(d-offsets[j-1])/(offsets[j]-offsets[j-1])
  const A=height(a,y,j-1),B=height(b,h,j-1),C=height(b,h,j),D=height(a,y,j)
  return f>t?A*(1-f)+B*(f-t)+C*t:A*(1-t)+D*(t-f)+C*f
 }
 const arch=s=>-1.35-3.8*(2*(s/span-Math.round(s/span)))**2
 function free(p,y,h){
  const {s,d}=coords(p)
  if(Math.abs(s)<halfChannel&&y<-.001&&y<=ground(p)+.05)return false
  if(Math.abs(d)>halfDeck+.15)return true
  if(y>=-.001)return y>1.1||Math.abs(d)<halfDeck-.52
  // Piers are perpendicular to the deck, independent of channel skew.
  const z=s+skew*d
  if(y+h>arch(z))return false
  return Math.abs(d)>halfDeck-.4||Math.abs(z-span*(Math.floor(z/span)+.5))>1.22
 }
 function arrival(p,id){
  const {s,d}=coords(p)
  if(id===spec.deck)return {yaw:origin.yaw-.12,pitch:-.045}
  if(Math.abs(d)<halfDeck)return {yaw:origin.yaw+1.34,pitch:.38}
  const angle=Math.abs(s)<80?1.04:.42
  return {yaw:origin.yaw+(s>0?Math.PI:0)+(s>0?1:-1)*Math.sign(d)*angle,pitch:Math.abs(s)<80?.08:-.09}
 }
 function transfer(a,b,id){
  if(id===spec.deck)return contains(b)?id:'ground'
  if(id==='ground'&&!contains(a)&&onDeck(b))return spec.deck
  return id
 }
 return {...spec,start,end,left,right,point,coords,ring:ring(halfDeck),near,contains,channel,height,bankHeight,onDeck,ground,arch,free,arrival,transfer}
}
