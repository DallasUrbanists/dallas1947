// BR-001. The same control points feed the register, the grade query and
// the mesh. Model coordinates below are local survey metres.
function drawBridge(g,model,b,trackPoints=t=>RAIL.arms[t.arms[0]].points){
 const {west,east,south,north,cx,cz,thickness}=b
 const stone='cbbfa5',cap='e2d5b7',shadow='827964',trim='ada189'
 const box=(x,y,z,w,h,d,color)=>g.block(x,y,z,w,h,d,color)
 const h=(x,z)=>model.ground({x,z})
 g.set()
 // Sweep the pavement and the two continuous outer walks. Sample the
 // actual cut across the whole section, including the flared approaches.
 for(const st of b.streets){
  g.part?.(st.id)
  const R=b.roadFt*.1524,W=b.walkFt*.3048,A=Math.abs(st.walkOffset)-W/2,points=st.points
  const tangent=points.map(([x,z],i)=>{
   const [a,c]=points[Math.max(i-1,0)],[d,e]=points[Math.min(i+1,points.length-1)]
   return Math.atan2(e-c,d-a)
  })
  let last,run=0
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],l=Math.hypot(X-x,Z-z)
   const n=Math.ceil(l/.9)
   for(let k=i===1?0:1;k<=n;k++){
    const u=k/n,a=mix(tangent[i-1],tangent[i],u)
    const point=(d,rise)=>{
     const px=mix(x,X,u)-sin(a)*d,pz=mix(z,Z,u)+cos(a)*d
     return [px,h(px,pz)+rise,pz]
    }
    if(last&&mix(x,X,u)>b.profile[0][0]-12&&mix(x,X,u)<b.profile.at(-1)[0]+10){
     const strip=(d,e,y,color,Y=y)=>g.quad([last(d,y),point(d,y),point(e,Y),last(e,Y)],color)
     const station=mix(x,X,u),under=station>west&&station<east
     for(let j=-4;j<4;j++)strip(j*R/4,(j+1)*R/4,.023,under?'605e59':'807c73')
     for(const sign of [-1,1]){
      strip(sign*(R-.34),sign*R,.031,under?'716e65':'a0927e')
      if(sign===st.walk){
       strip(sign*R,sign*A,.021,trim)
       strip(sign*A,sign*A,.023,trim,.145)
       strip(sign*A,sign*(A+.22),.145,cap)
       strip(sign*(A+.22),sign*(A+W),.14,under?'998e78':'c8bba1')
       strip(sign*(A+W),sign*(A+W),.14,stone,.01)
      }
      if(under&&Math.abs(station-cx)<1.5)strip(sign*(R-.32),sign*(R-.03),.038,'353932')
     }
     if(st.flow==='Two-way'||Math.floor(run/3)%2===0)strip(-.054,.054,.035,under?'ccc4a8':'f5edd0')
    }
    last=point;run+=l/n
   }
  }
 }
 g.part?.('structure')
 // Narrow pedestrian portals flank the three full-height roads.
 const {divider,soffit}=b.walkPortal
 for(const st of b.streets)if(st.walk){
  const z=st.partition,span=b.abutment-Math.abs(z-cz)
  box(cx,-4.35,z,east-west,6.03,divider,'958b75')
  box(cx,(soffit-thickness)/2,z+st.walk*span/2,east-west,-thickness-soffit,span,trim)
  for(const x of [west,east]){
   box(x,-3,z,.76,8.95,divider,stone)
   box(x,1.48,z,.84,.2,divider+.15,cap)
   box(x,(soffit-thickness)/2,z+st.walk*span/2,.55,-thickness-soffit,span,stone)
  }
 }
 // The west and east elevations repeat the three portal heads. Continuous
 // pier walls carry a recessed fascia and pairs of square end pilasters.
 for(const s of b.supports){
  const z=s.z
  box(cx,-4.35,z,east-west,6.03,s.width,'958b75')
  for(const side of [-1,1]){
   const x=side<0?west:east
   box(x,-3.62,z,.8,7.6,s.width,stone)
   box(x,-6.58,z,1.12,1.63,s.width+.22,trim)
   box(x,-.67,z,1.19,1.46,s.width+.56,stone)
   box(x,-1.34,z,1.24,.16,s.width+.68,cap)
   for(const f of [-1,0,1])box(x+side*.414,-3.56,z+f*.24,.055,3.89,.09,trim)
  }
 }
 for(const side of [-1,1]){
  const x=side<0?west:east
  g.part?.('deck')
  const length=b.abutment*2+2
  box(x,-thickness/2,cz,.48,thickness,length,stone)
  box(x,.14,cz,.62,.32,length+.25,cap)
  box(x,-1.24,cz,.62,.19,length+.25,trim)
  box(x,b.parapet-.1,cz,.51,.2,length+.32,cap)
  for(let j=-36;j<=36;j++)box(x,.68,cz+j*length/72,.31,.86,j%9?.17:.41,stone)
  for(const s of b.supports){
   box(x,.75,s.z,.68,1.5,s.width+.23,stone)
   box(x,1.53,s.z,.85,.17,s.width+.41,cap)
  }
  for(const st of b.streets){
   box(x+side*.245,-.6,st.z,.06,.7,5.1,shadow)
   g.set(x+side*.281,st.z,-side*PI/2)
   g.sign(0,-.60,0,4.84,.63,st.name.toUpperCase()+'  STREET','f2e6c8','555546','bold 68px Georgia')
   g.set()
  }
  g.part?.('structure')
  for(const dir of [-1,1]){
   const z=cz+dir*b.abutment
   // Close the ends of the fill behind the retaining walls.
   box(x,-3.75,z+dir*11.85,.23,7.36,23.7,'898858')
   const run=b.wing.length/16
   for(let j=0;j<16;j++){
    const d=(j+.5)*run,u=x+side*d,v=z+dir*d*b.wing.slope,y=h(u,v),height=(1-j/16)*6.8+.4
    box(u,y+height/2-.1,v,run+.04,height+.2,.78,trim)
    box(u,y+height,v,run+.09,.18,.92,cap)
   }
  }
 }
 g.part?.('deck')
 for(const st of b.streets)for(let x=west+5;x<east;x+=10){
  for(const sign of [-1,1]){
   box(x,-thickness-.045,st.z+sign*4.9,1.15,.09,.46,'464136')
   box(x,-thickness-b.lampDepth+.015,st.z+sign*4.9,.93,.06,.29,'ffebbb')
  }
 }
 // Use the operating axes even at the curved ends of the lead fan.
 for(const t of b.tracks){
  g.part?.('T'+t.track)
  const points=trackPoints(t)
  for(let i=1;i<points.length;i++){
   const a=points[i-1],d=points[i],mid=(a.z+d.z)/2
   if(mid<south||mid>north||Math.abs(a.x-cx)>40)continue
   const len=Math.hypot(d.x-a.x,d.z-a.z)
   g.set((a.x+d.x)/2,mid,Math.atan2(d.x-a.x,d.z-a.z))
   g.tile(0,0,3.46,len+.12,.025,'786e60')
   for(let j=-len/2+.18;j<len/2;j+=.7)g.tile(0,j,2.6,.23,.042,'504234')
   for(const sign of [-1,1]){
    g.tile(sign*.718,0,.153,len+.15,.057,'433c34')
    g.tile(sign*.718,0,.074,len+.16,.075,'d2ccbd')
   }
  }
 }
 g.set()
}
