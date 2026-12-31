// Baker roof study. Work in projected metres after the indexed R3 review.
// The photograph predates the target year. See docs/commerce-roofs.md for
// the difference between mapped fabric and inferred fittings.
function commerceRoofStudy(name,level,entries,base){
 if(!['One','Southland','Bonnet','Sanger','Fidelity','Whitmore','RioGrande','TexasBank'].includes(name))return base
 const m=landmarkMesh(level,entries,()=>true,1800)
 const {wall,rect,trim,line,loop,lathe,blank,rings,mid,hi,iron,deep,stone,pale,bronze,glass,PI}=m
 const zinc='686962',cap='c1b6a2',tar='544d47',clay='89563c',dark='322f2c'
 const edge=(r,j)=>wall(r.p[j],r.p[(j+1)%r.p.length])
 // All roof equipment is measured relative to the roof that supports it.
 function rim(r,rise,thick){
  for(let j=0;j<r.p.length;j++){
   const w=edge(r,j)
   trim(w/2,r.h+rise*.5,-.008,w,rise,thick,deep,1,true)
   trim(w/2,r.h+rise+.04,.024,w,.08,thick+.068,cap,1,true)
  }
 }
 function cowl(r,x,z,s){
  wall([x,z],[x+1,z])
  lathe(0,r.h,0,[[0,.34],[.14,.34],[.17,.176],[.67,.176],[.72,.43],[.79,.43],[.98,.06],[.98,0]].map(([y,a])=>[s*y,a*s]),zinc,hi?12:mid?8:5)
 }
 function house(r,x,z,w,d,h){
  const y=r.h+h
  blank(x,z,w,d,y,'8e7460',r.h)
  blank(x-.12,z-.12,w+.24,d+.24,y+.14,tar,y)
  wall([x+w,z],[x+w,z+d])
  rect(d/2,y-h*.5,.016,d*.58,.51*h,dark)
  if(mid)for(let j=-2;j<=2;j++)trim(d/2,y-h*.5+j*h*.092,.093,d*.61,.056,.1,zinc)
 }
 function flue(r,x,z,s){
  blank(x,z,s,s*.87,r.h+2.8*s,'794d39',r.h)
  blank(x-.09,z-.09,s+.18,s*.87+.18,r.h+2.97*s,cap,r.h+2.8*s)
  blank(x+.12,z+.12,s-.24,s*.87-.24,r.h+3.02*s,dark,r.h+2.97*s)
 }
 function tank(r,x,z,s){
  // Slender lattice staging underneath the two silhouettes in the view.
  const y=r.h
  wall([x,z],[x+1,z])
  for(const side of [-1,1]){
   for(const k of [-1,1]){
    trim(k*s,y+1.46*s,side*s+.061,.136,2.92*s,.136,iron,1,true)
    line(-k*s,y,k*s,y+2.86*s,side*s,.086,iron)
   }
  }
  lathe(0,y,0,[[2.86,1.44],[3.18,1.47],[6.9,1.47],[7,1.43]].map(([a,b])=>[a*s,b*s]),'685044',mid?16:10)
  lathe(0,y,0,[[6.96*s,1.62*s],[7.63*s,0]],zinc,mid?16:10)
  for(const b of [3.1,4.19,5.46,6.71])lathe(0,y+b*s,0,[[0,1.49*s],[.112,1.49*s]],iron,mid?16:10)
  if(mid)for(const k of [-1,1])trim(.29*k,y+3.68*s,1.62*s,.044,7.36*s,.056,iron,1,true)
  if(mid)for(let j=0;j<19;j++)rect(0,y+.35*s*(j+1),1.635*s,.63,.045,iron)
 }
 if(name==='One'){
  if(!base.eastOffice)throw Error('Santa Fe east return not found')
  const r=rings.P01,w=edge(r,1),pitch=(71.44-4.64)/15
  // Deep central shafts and paired outside lights. Preserve the five-bay
  // Commerce arcade, the freight wing and the surveyed crown elevation.
  for(const s of [-1,1]){
   const x=w*(.5+s*.087)
   rect(x,41.9,.039,w*.135,54.36,'343435')
   trim(w*(.5+s*.199),40.17,.252,.51,61.14,.29,'c8ae85')
   trim(w*(.5+s*.438),40.17,.213,.33,61.14,.24,'c8ae85')
   if(mid){
    rect(x,42.1,.056,w*.106,53.83,'294042')
    for(const k of [-1,1])trim(x+k*w*.067,42.08,.179,.116,54.1,.185,bronze)
   }
  }
  // Stable dark offices interspersed with subdued and brighter windows.
  const rooms=[0,0,3,0,2,0,0,0,4,0,0,3,0]
  for(let k=0;k<15;k++){
   const y=4.31+(k+.5)*pitch
   for(const s of [-1,1]){
    for(const j of [-1,1]){
     const x=w*(.5+s*.358+j*.034)
     m.windowState(rooms[(k*5+(s+1)*2+j+1)%rooms.length])
     rect(x,y,.057,w*.054,2.56,glass,.79)
     if(mid){
      rect(x,y+.26,.086,w*.055,.077,iron)
      trim(x,y-1.346,.151,w*.062,.112,.178,stone)
      if(hi)m.line(x,y-1.22,x,y+1.23,.092,.053,iron)
     }
    }
    const x=w*(.5+s*.087)
    m.windowState(rooms[(k*7+s+1)%rooms.length])
    rect(x,y,.079,w*.101,2.72,glass,.71)
    if(mid){
     trim(x,y-1.51,.154,w*.12,.182,.164,bronze)
     rect(x,y,.102,.108,2.76,iron)
     rect(x,y+.31,.113,w*.104,.072,iron)
    }
   }
  }
  trim(w/2,41.7,.238,.656,55.2,.246,'cdb58e')
  for(const side of [-1,1]){
   // Raised pier caps on the shoulder and edging of the two deep shafts.
   trim(w*(.5+side*.199),70.98,.321,.719,.84,.349,stone)
   trim(w*(.5+side*.199),71.424,.369,.87,.134,.396,pale)
   rect(w*(.5+side*.163),42,.114,.156,54.32,'887457')
  }
  // Recessed, round-headed light between the stepped shoulders.
  const a=w*.5
  rect(a,73.88,.235,2.12,2.66,dark)
  loop(a,75.21,.235,1.06,1.06,0,dark,0,PI,8)
  loop(a,75.21,.265,1.224,1.224,.164,stone,0,PI,8)
  rect(a,74.39,.279,.128,3.72,bronze)
  rect(a,75.21,.281,2.12,.139,bronze)
  if(mid){
   for(const k of [-1,1])trim(a+k*1.142,73.88,.27,.164,2.66,.293,stone)
   trim(a,72.5,.337,2.55,.134,.396,stone)
  }
  const rear=rings.P02
  if(mid){
   rim(rear,.36,.24)
   for(const t of [.2,.55,.86]){
    const [x,z]=rear.p[0],b=rear.p[1]
    cowl(rear,x+(b[0]-x)*t,z+6,1.34)
   }
  }
 }
 if(name==='Southland'){
  const r=rings.P01,h=r.h
  rim(r,.49,.28)
  for(let j=0;j<2;j++){
   const w=edge(r,j),count=j?11:7,dx=w/count
   for(let i=0;i<count;i++){
    const x=(i+.5)*dx
    for(let k=0;k<7;k++){
     const y=4.811+k*3.841
     trim(x,y+.685,.109,dx*.504,.116,.127,cap)
     if(mid){
      rect(x,y+2.035,.041,dx*.45,.067,iron)
      trim(x,y+3.338,.071,dx*.484,.128,.108,'875a40')
     }
    }
   }
   for(const u of [.32,w-.32])trim(u,h/2+2.43,.199,.612,h-4.86,.219,'be9773')
   trim(w/2,h-.397,.355,w,.216,.369,stone)
   trim(w/2,h-.823,.235,w,.24,.263,clay)
   for(let i=0;i<count*3;i++)trim((i+.5)*dx/3,h-.62,.314,.28,.248,.321,cap)
   if(j===0){
    // The documented name only. Rate copy and exact paint date unknown.
    const x=w*.551,y=h-1.74
    trim(x,y,.387,12.34,4.52,.403,dark,1,true)
    for(const s of [-1,1]){
     rect(x+s*6.036,y,.407,.092,4.3,pale)
     rect(x,y+s*2.102,.411,12.1,.094,pale)
    }
    m.title('HOTEL',x,y+.936,.433,5.42,1.263,pale)
    m.title('SOUTHLAND',x,y-.69,.436,11.11,1.416,pale,{A:'063066 1454'})
   }
  }
  // Front return over Commerce. A shadow course below the overhang.
  const w=edge(r,4)
  for(let i=0;i<24;i++)trim((i+.5)*w/24,h-.728,1.39,.257,.57,1.41,'a07a5b',1,true)
  flue(r,525.3,21.38,1.048)
  house(r,517.5,15.6,4.3,4.8,2.44)
  cowl(r,527,50,1.6)
 }
 if(name==='Bonnet'){
  const r=rings.P01,h=r.h
  rim(r,.68,.28)
  // The corrected survey's two light wells must stay open to the sky.
  for(const hole of r.holes){
   const p=hole.map(([x,z])=>{const a=metres({x,z});return [a.x,a.z]})
   rim({p,h},.277,.194)
  }
  const w=edge(r,3)
  for(const u of [.098,.211,.354,.443,.539,.61,.743,.925]){
   const x=w*u
   loop(x,h-1.458,.071,.644,.644,.145,'bb8966',0,PI,mid?12:6)
   trim(x,h-3.067,.123,1.28,.14,.154,cap)
  }
  trim(w/2,h-.409,.154,w,.132,.18,'ba825e')
  trim(w/2,h-.553,.118,w,.117,.149,'643d31')
  for(const [x,z,s] of [[545,-15.7,1.05],[544,-21.1,.96],[538,-24.6,1.21],[529,-35,1.1],[535,-46,1.32],[544,-49,1.16]])cowl(r,x,z,s)
  // The wall above the sixth floor is left unlettered. No assumption
  // that the older rate panel was repainted in the successor's name.
  house(r,514,-38,5.8,6.31,2.19)
  flue(r,521,-26,1.05)
 }
 if(name==='Sanger'){
  const r=rings.P03
  tank(r,r.p[0][0]+9,r.p[0][1]+10,1.11)
  tank(r,r.p[0][0]+14,r.p[0][1]+23,.93)
  house(r,r.p[0][0]+17,r.p[0][1]+13,5,6,2.84)
 }
 if(['Fidelity','Whitmore','RioGrande','TexasBank'].includes(name)){
  const r=name==='TexasBank'?rings.P04:name==='Whitmore'?rings.P09:rings.P01
  const [x,z]=r.p[0],width=r.p[1][0]-x
  rim(r,.317,.217)
  house(r,x+width*.23,z+7,width*.42,4.12,2.079)
  cowl(r,x+width*.74,z+4,1.12)
  flue(r,x+width*.3,z+15,.849)
 }
 const extra=m.finish()
 function append(a,b){
  const out=new Float32Array(a.length+b.length)
  out.set(a);out.set(b,a.length)
  return out
 }
 return {...base,p:append(base.p,extra.p),c:append(base.c,extra.c),uv:append(base.uv,extra.uv)}
}
