// Sheet 52, key 79. D55, D258, D259 and the Jackson photograph.
// P01 and I25 each have two polygons. I25 begins above the open passage.
function interurbanPart(id){return /^E5E-(P01|P02|I25)$/.test(id)}
function* buildInterurban(level){
 const parts=SECTIONS.E5E.filter(r=>interurbanPart(r.id)).map((r,i)=>({...r,id:'E5E-T'+i}))
 const m=landmarkMesh(level,parts,()=>true,[7800,32000,79000][level])
 const {hi,mid,wall,pos,face,mark,rect,trim,course,loop,lathe,rings,glass,title}=m
 const {frame,flower,scroll,segment,fan}=streetCarving(m)
 const dark='322d2c',tile='e4d8c3',white='f2e8d1',cream='d0bfa4',brick='8e4f3a',deep='60372b',bone='b89b7c',green='294440',metal='926d40'
 // P01 and I25 include a sliver where the two mapped outlines meet.
 // Use the surveyed external corners, never the sliver as a facade.
 // D55 Item 12 p.2: seven bays set back two bays over the concourse.
 const west=rings.T2.p,east=rings.T4.p,hall=rings.T0.p
 const h=rings.T2.h,soffit=rings.T0.y
 const L=west[2],R=hall[1],l=hall[6],r=hall[0]
 const A=west[10],B=east[6],C=east[7]
 function slab(q,y,col){
  const v=i=>[q[i][0],y,q[i][1]]
  for(let i=1;i+1<q.length;i++)face(v(0),v(i),v(i+1),null,col)
 }
 function skin(a,b,base=0,top=h,col=brick){
  const w=wall(a,b)
  rect(w/2,(base+top)*.5,0,w,top-base,col)
  return w
 }
 mark('Continuous wings and recessed brick court')
 for(const [a,b] of [[A,L],[L,l],[l,r],[r,R],[R,B],[B,C],[C,west[6]],[west[6],west[7]],[west[7],west[8]],[west[8],west[9]],[west[9],A]]){
  // The east wing overhangs part of the passenger way at grade.
  skin(a,b,a===l||a===r||a===R?soffit:0)
 }
 // Four strips follow the broken line of the Jackson frontage.
 for(const ring of [[A,L,l,west[8],west[9]],[l,r,west[7],west[8]],[r,west[6],west[7]],[r,R,B,C,west[6]]])
  slab(ring,h,'74675c')
 // At grade the waiting room faces the sheds. Leave the mapped path clear.
 const lobby=[l,west[3],west[4],east[1],east[2],east[3],east[4],east[5],B]
 for(let i=1;i<lobby.length;i++)skin(lobby[i-1],lobby[i],0,soffit,deep)
 mark('Open concourse, roof and transfer beams')
 for(const q of [[L,R,r,l],[l,r,east[1],west[4],west[3]],[R,east[5],east[4],east[3]],[R,east[3],east[2],east[1]]]){
  slab(q,soffit,'504033')
 }
 slab([L,R,r,l],soffit+.095,'766c61')
 let span=wall(L,R)
 trim(span/2,soffit-.153,.038,span,.508,.527,brick,1,true)
 trim(span/2,soffit+.119,.101,span+.052,.113,.55,cream)
 trim(span/2,soffit-.392,.081,span,.092,.577,bone)
 if(mid)for(let k=0;k<7;k++){
  let x=(k+.5)*span/7
  trim(x,soffit-.092,.016,.175,.228,9.45,'654e3d',1,true)
  if(hi)for(let j=1;j<=3;j++)trim(x,soffit-.238,-j*2.58,.202,.089,.466,'f4db9d')
 }
 // Finish the undercroft, not the open edge of the passenger apron.
 let lobbyWidth=wall(west[3],west[4])
 for(let k=0;k<7;k++)store((k+.5)*lobbyWidth/7,lobbyWidth/7,k!==0&&k!==6,false,k)
 for(let [a,b,n] of [[A,L,4],[east[2],east[3],2],[east[5],B,1]] as const){
  const w=wall(a,b)
  for(let j=0;j<n;j++){
   let x=(j+.5)*w/n
   light(x,3.235,1.849,2.636,j)
   if(mid)for(let t=-1;t<=1;t++)rect(x+t*.508,3.235,.152,.047,2.619,cream)
  }
  course(w,5.748,.206,.185,bone)
 }
 function light(x,y,w,h,k,front=false){
  m.windowState((k*7+Math.floor(y/3)*3)%9<4?1:0)
  rect(x,y,.074,w,h,glass)
  if(!mid)return
  frame(x,y,.169,w+.14,h+.173,.087,-.096,front?white:deep)
  rect(x,y+.056,.156,w,.069,cream)
  if(hi){
   for(let t of [-1,1])rect(x+t*(w*.5-.037),y,.146,.048,h,cream)
   trim(x,y-h/2-.096,.222,w+.218,.102,.205,tile)
   if(front)for(let s of [-1,1]){
    rect(x+s*w*.167,y+.449,.15,.027,h*.413,cream)
    rect(x,y+s*.529,.151,w,.025,cream)
   }
   if(!front)for(let j=-2;j<=2;j++)rect(x+w*j*.204,y+h/2+.091,.107,w*.183,.146,'aa6548')
  }
 }
 function bay(x,b,i,edge,back=false){
  for(let k=0;k<5;k++){
   let y=14.435+k*3.016
   if(edge)light(x,y,1.215,1.994,i)
   else for(let s of [-1,1])light(x+s*b*.169,y,b*.275,1.994,i*2+s)
  }
  if(back){
   for(let k of [7.69,11.082])for(let s of [-1,1])light(x+s*b*.172,k,b*.28,2.078,i*2+s)
   return
  }
  const n=edge?1:3
  for(let j=0;j<n;j++){
   let a=x+b*(j-(n-1)/2)*.254
   light(a,11.32,edge?1.347:b*.212,1.779,i,true)
   light(a,7.854,edge?1.433:b*.224,2.072,i+1,true)
  }
  if(!mid)return
  for(let s of [-1,1]){
   let u=x+s*b*.434
   trim(u,7.795,.252,b*.123,2.754,.245,tile)
   trim(u,9.086,.331,b*.146,.194,.29,white)
   if(hi){
    frame(u,7.824,.26,b*.094,2.09,.047,-.063,bone)
    flower(u,8.719,.277,.129,8,white)
   }
  }
 }
 function store(x,b,doors,side,i){
  const w=b-.73
  m.windowState(0)
  rect(x,3.049,.081,w,5.56,dark)
  rect(x,2.011,.112,w-.218,doors?3.612:2.94,glass)
  rect(x,4.721,.126,w-.184,1.733,glass)
  trim(x,doors?.156:.369,.174,w+.14,doors?.072:.419,.191,cream)
  if(mid){
   for(let k=1;k<6;k++)rect(x+(k/6-.5)*(w-.12),4.721,.153,.047,1.766,tile)
   for(let y of [3.729,4.696,5.641])rect(x,y,.166,w,.08,tile)
   for(let k=-1;k<=1;k++)rect(x+k*w*.25,1.967,.131,.048,3.481,dark)
   if(doors)for(let s of [-1,1]){
    let a=x+s*.546
    trim(a,1.687,.191,1.074,3.08,.135,green)
    rect(a,1.914,.21,.898,2.368,glass)
    trim(a-s*.377,1.433,.257,.038,.593,.056,metal)
    if(hi){
     frame(a,1.912,.216,.953,2.436,.043,.026,metal)
     frame(a,.446,.214,.952,.424,.041,.019,metal)
    }
   }
  }
  for(let s of [-1,1]){
   let a=x+s*(b*.5-.174)
   trim(a,3.144,.243,.344,5.975,.261,tile)
   if(!mid)continue
   trim(a,.402,.31,.361,.548,.291,cream)
   if(hi){
    for(let j=0;j<9;j++)rect(a,.722+.562*j,.248,.343,.018,bone)
    trim(a,5.837,.308,.377,.263,.334,cream)
    frame(a,5.831,.318,.294,.222,.039,.021,white)
   }
  }
  if(side&&!doors){
   // Ledger against the transom, boxed drop and wall-mounted folding arms.
   const a=x-w/2,b=x+w/2
   trim(x,4.928,.217,w+.088,.154,.241,green,1,true)
   face(pos(a,4.947,.142),pos(b,4.947,.142),pos(b,3.336,1.637),pos(a,3.336,1.637),tile)
   trim(x,3.259,1.65,w,.17,.087,cream,1,true)
   for(const side of [-1,1]){
    const u=x+side*(w/2-.037)
    face(pos(x+side*w/2,4.94,.148),pos(x+side*w/2,3.33,1.635),pos(x+side*w/2,3.33,.149),null,cream,.87)
    trim(u,3.142,.225,.093,.262,.234,green,1,true)
    segment([u,3.126,.193],[u,3.291,1.602],.032,.032,dark)
    if(mid){
     segment([u,4.862,.168],[u,3.32,1.61],.025,.025,green)
     segment([u,3.97,.176],[u,3.207,.887],.021,.021,metal)
    }
   }
   if(hi)for(let j=1;j<8;j++){
    const u=a+w*j/8
    segment([u,4.952,.147],[u,3.339,1.64],.009,.011,bone)
   }
  }
 }
 function crown(w,side=false){
  course(w,28.506,.292,.514,cream)
  course(w,28.855,.362,.79,white)
  course(w,29.19,.126,.456,tile)
  if(mid){
   course(w,28.134,.121,.248,tile)
   const n=Math.round(w/.533)
   for(let i=0;i<n;i++){
    let x=(i+.5)*w/n
    trim(x,28.337,.482,.212,.287,.417,tile)
    if(hi){
     trim(x,28.252,.523,.249,.106,.271,bone)
     if(!side)for(let s of [-1,1])rect(x+s*.047,28.382,.507,.017,.096,cream)
    }
   }
  }
 }
 function canopy(x,b){
  let w=2.824*b
  trim(x,4.017,3.618,w,.422,3.66,green,1,true)
  trim(x,4.231,3.684,w+.216,.119,3.72,metal)
  trim(x,3.776,3.686,w+.102,.087,3.704,metal)
  title('INTERURBAN',x,4.015,3.633,w*.582,.247,white)
  trim(x,4.035,.333,w+.35,.654,.361,green,1,true)
  for(let i=-2;i<=2;i++){
   let a=x+w*.228*i
   segment([a,6.176,.331],[a,4.274,3.548],.041,.041,dark)
   trim(a,6.203,.431,.351,.247,.365,green)
   trim(a,3.712,3.57,.123,.207,3.59,green,1,true)
   if(hi){
    flower(a,6.223,.437,.123,7,metal)
    for(let s of [-1,1])scroll(a+s*.285,4.244,3.59,.163,s,metal)
   }
  }
  if(!mid)return
  for(let i=-8;i<=8;i++){
   let a=x+i*w/17
   trim(a,3.766,3.512,.125,.097,.155,'ffe6b4')
   if(hi){
    trim(a,3.766,1.101,.128,.091,.145,'ffe6b4')
    fan(a,4.312,3.603,.31,.173,5,green)
   }
  }
 }
 function* street(a,B,n,side=false,addition=false,offset=0){
  let w=wall(a,B),b=w/n
  rect(w/2,4.685,.037,w,9.406,tile)
  for(let [y,h,d] of [[5.969,.317,.277],[6.3,.164,.214],[9.364,.343,.522],[9.707,.18,.35],[12.794,.343,.338]])course(w,y,h,d,y===9.364?white:tile)
  crown(w)
  for(let j=0;j<n;j++){
   let x=(j+.5)*b
   const entry=!side&&!addition&&Math.abs(j+offset-5)<=1
   bay(x,b,j,side?j===0||j===n-1:addition?j===0:j+offset===10)
   store(x,b,entry||side&&j===2||addition&&j===1,side,j)
   if(hi){
    trim(x,9.039,.355,b-.479,.126,.367,cream)
    for(let t=-4;t<=4;t++)trim(x+t*b/9,9.134,.435,.164,.149,.313,tile)
    if(entry)for(let s of [-1,1]){
     let a=x+s*b*.383
     frame(a,2.662,.28,.353,3.893,.068,.058,white)
     flower(a,4.976,.34,.139,7,white)
    }
   }
   if(j%3===2)yield
  }
  if(offset===2)canopy(b*3.5,b)
 }
 mark('Jackson headhouse, entrance and transoms')
 yield* street(west[6],west[7],2)
 yield* street(west[7],west[8],4,false,false,2)
 yield* street(west[8],west[9],5,false,false,6)
 yield* street(C,east[0],3,false,true)
 mark('Browder storefronts')
 yield* street(west[9],west[10],5,true)
 mark('Seven recessed bays above the train concourse')
 for(let [a,b,n] of [[l,r,7],[A,L,4],[L,l,2],[r,R,2],[R,B,3]] as const){
  const w=wall(a,b),step=w/n
  for(let i=0;i<n;i++)bay(step*(i+.5),step,i,false,true)
  trim(w/2,h-.065,.151,w,.158,.173,cream,1,true)
  if(mid)course(w,28.785,.105,.086,bone)
  yield
 }
 mark('East addition, three window bays and enclosed stair')
 const ew=wall(B,C),eb=ew/5
 for(let j=0;j<3;j++)for(let k=0;k<8;k++){
  const y=k<3?[3.195,7.69,11.082][k]:14.435+(k-3)*3.016
  light((j+.5)*eb,y,1.479,k===0?2.883:2.037,j)
 }
 trim(ew/2,h-.059,.144,ew,.15,.17,cream,1,true)
 if(mid){
  course(ew,5.744,.21,.19,bone)
  trim(3*eb,14.55,.104,.311,29.1,.118,deep)
 }
 mark('Southwest service penthouse and chimney')
 m.blank(824,-110,5.32,4.67,32.134,brick,29.25)
 m.blank(823.85,-110.14,5.62,4.98,32.338,cream,32.131)
 wall([824,-110],[829,-110])
 lathe(2.62,32.33,-2.356,[[0,.674],[2.412,.531],[2.427,.61],[2.678,.61],[2.699,.453]],deep,mid?12:6)
 m.blank(846,-96.34,9.3,5.05,31.961,brick,29.239)
 m.blank(845.84,-96.515,9.63,5.35,32.169,cream,31.947)
 return m.finish()
}
