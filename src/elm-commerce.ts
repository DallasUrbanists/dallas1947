// March 1947. Survey 26 shells. The 1949 tower is confined to the separate evidence study.
function* buildElmCommerceLandmark(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334',terra='e2d6bf',sash='83715d'
 const {title}=m
 const {cos,sin,PI}=Math
 const times=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const panel=(x,l,r,b,t,d,c)=>{if(r>l+.001&&t>b+.001)rect(x+(r+l)/2,(b+t)/2,d,r-l,t-b,c,1,c===brick||c===clay?-2:-1)}
 function surround(x,b,t,w,d,c){
  for(const s of [-1,1])trim(x+s*(w+.105)/2,(b+t)/2,d,.105,t-b,d+.01,c)
  trim(x,t+.055,d,w+.22,.11,d+.01,c)
 }
 // Wall cells stop at jambs. Intrados, head, threshold and glass share an edge.
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',rise=r,spring=arched?e-rise:e
  if(!mid&&kind==='sash'&&s>4.9){
   panel(x,-w/2,w/2,b,t,0,color)
   windowState(s<1?(name==='Rialto'?4:3):(Math.floor(x*17+s*13)%11+11)%11/11)
   rect(x,(s+e)/2,.018,2*r,e-s,glass)
   times(bars,i=>rect(l+2*r*(i+1)/(bars+1),(s+e)/2,.032,.078,e-s,iron))
   return
  }
  panel(x,-w/2,-r,b,t,0,color);panel(x,r,w/2,b,t,0,color)
  panel(x,-r,r,b,s,0,color);panel(x,-r,r,e,t,0,color)
  const quad=(A,B,C,D,k)=>face(pos(...A),pos(...B),pos(...C),pos(...D),color,k)
  for(const u of [l,h])quad([u,s,0],[u,s,z],[u,spring,z],[u,spring,0],.69)
  quad([l,s,0],[h,s,0],[h,s,z],[l,s,z],.8)
  if(arched){
   const n=hi?24:mid?14:8
   times(n,i=>{
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+rise*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.112,r+.15,rise+.15,.135,pale,0,PI,n,.115)

  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal=name==='Purvin'?'523728':name==='Rialto'?'393032':name==='Roos'?'83756a':'806e59'
  windowState(s<1?(name==='Rialto'?4:3):(Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,.048,spring-s))
   if(arched)times(bars,i=>{
    const v=2*(i+1)/(bars+1)-1,hh=rise*Math.sqrt(1-v*v)
    rail(x+v*r,spring+hh/2,.048,hh)
   })
   rail(x,door?Math.min(e-.18,s+2.34):kind==='shop'?e-.68:(spring+s)/2,2*r,.069)
  }
  if(door){
   surround(x,s,e,2*r,.11,stone)
   rail(x,s+.19,2*r,.38)
   if(mid)for(const u of [-1,1]){
    trim(x+u*.105,s+1.15,z+.095,.036,.49,.08,gold)
    trim(x+u*r*.5,s+1.88,z+.048,r-.08,.054,.05,metal)
   }
  }else if(reduced){
   if(mid&&!hi)rect(x,(s+e)*.5,z+.02,2*r,.067,iron)
   if(hi)trim(x,s-.046,.086,2*r+.07,.092,depth+.09,stone)
  }else if(mid)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,stone)
  if(hi&&!reduced){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop')times(6,i=>{if((i+1)*(bars+1)%7)rail(l+2*r*(i+1)/7,e-.33,.03,.66)})
  }
 }
 // The facade frame runs left to right when seen from the street.
 const buff='c9b69c',putty='d9ccb1',grey='928777',cream='ece2c8',blue='365260'
 function strip(w,b,t,c){panel(0,0,w,b,t,0,c)}
 function windowRow(w,b,t,n,c,frac=.58,bars=0,kind='sash'){
  const a=w/n
  times(n,i=>bay((i+.5)*a,a,b,t,a*frac,b+.19*(t-b),t-.15*(t-b),c,.18,kind,bars))
 }
 function retail(x,w,h,c,door=.5,depth=.76){
  const dw=Math.min(w*.43,2.08),l=w*door-dw/2,r=w-l-dw
  for(const [u,a] of [[x,l],[x+l+dw,r]])if(a>.03){
   if(a<.47)panel(u,0,a,.12,h,0,c)
   else{
    bay(u+a/2,a,.12,h,a-.19,.52,h-.2,c,.19,'shop',Math.floor(a/1.52))
    trim(u+a/2,.308,.045,a-.12,.361,.085,'403b39')
   }
  }
  bay(x+l+dw/2,dw,.12,h,dw-.16,.131,h-.2,c,depth,'door',1)
  if(mid){
   const p=x+l+dw/2
   for(let i=-2;i<=2;i++)rect(p+i*dw/6,h-.625,-depth+.03,.034,.79,bronze)
   rect(p,h-1.02,-depth+.037,dw-.15,.052,bronze)
   if(hi){
    times(4,i=>trim(p,.133,-depth*i/4,dw-.18,.004,.023,edge))
    for(const f of [-1,1])trim(p+f*dw*.189,.133,0,.018,.004,depth,edge)
   }
  }
 }
 function trimTop(w,t,c){
  course(w,t-.127,.254,.16,c)
  if(mid)course(w,t-.49,.106,.103,c)
 }
 // Bridges across the shallow ledges at the head of each window group.
 function ledge(x,w,y,h,d,c=stone){trim(x,y,d,w,h,d+.018,c)}
 function dentils(w,y,n,d=.41){
  if(mid)times(n,i=>trim(w*(i+.5)/n,y,d,Math.min(.23,w*.61/n),.196,d+.01,putty))
 }
 // Each outer face is split at its real opening. Returns carry the material to the glazing.
 const charcoal='2c302e', ochre='c1a575', oxide='773632', creamStone='ddd4be'
 function service(x,w,H,c,a,y=3.55){
  const b=(w-a)/2
  for(const u of [x,x+w-b])panel(u,0,b,.12,H,0,c)
  panel(x,b,w-b,y,H,0,c)
  const L=x+b,R=L+a
  for(const u of [L,R])face(pos(u,.12,0),pos(u,y,0),pos(u,y,-.57),pos(u,.12,-.57),c,.68)
  for(const h of [.123,y])face(pos(L,h,0),pos(R,h,0),pos(R,h,-.58),pos(L,h,-.58),grey,.72)
  rect(x+w/2,(y+.12)/2,-.57,a,y-.12,'524d43')
  if(mid)times(hi?23:11,i=>rect(x+w/2,.17+i*(y-.2)/(hi?23:11),-.55,a,.027,iron))
  ledge(x+w/2,a+.27,y+.135,.255,.094,grey)
 }

 function roof(r,h,col='887d70'){
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,col)
  }
 }
 // Openings are cut through the wall cells. Preserve the pane divisions in
 // the upper sash without carrying the muntins across the lower light.
 function pane(x,w,b,t,a,l,h,c,cols=3,rows=2,d=.19){
  const z=-d+.042
  bay(x,w,b,t,a,l,h,c,d,'sash',0)
  if(!mid){rect(x,(l+h)/2,l>4.9?.03:z,a,.057,bronze);return}
  const m=(l+h)/2
  times(cols-1,i=>rect(x+a*((i+1)/cols-.5),(m+h)/2,z,.044,h-m,'967d65'))
  if(rows>1)rect(x,(m+3*h)/4-(h-m)/4,z+.004,a,.044,'967d65')
  if(hi)times(Math.round(a/.11),i=>{
   const n=Math.round(a/.11)
   trim(x+a*((i+.5)/n-.5),h+.103,.046,a/n-.011,.202,.053,'75402f')
  })
 }
 // Commerce and Pearl. Six-light side transoms and eight-light front
 // panels have separate spacing from the display panes below.
 function lights(x,w,y,h,z,cols,rows,c='96816a'){
  for(let i=1;i<cols;i++)rect(x+w*(i/cols-.5),y,z,.044,h,c)
  for(let i=1;i<rows;i++)rect(x,y+h*(i/rows-.5),z+.004,w,.048,c)
 }
 function block(x,w,b,t,a,s,e,c,z=-.17,left=x-w/2){
  const u=x-a/2,v=x+a/2
  panel(0,left,x-a/2,b,t,0,c);panel(0,x+a/2,left+w,b,t,0,c)
  panel(x,-a/2,a/2,b,s,0,c);panel(x,-a/2,a/2,e,t,0,c)
  for(const q of [u,v])face(pos(q,s,0),pos(q,e,0),pos(q,e,z),pos(q,s,z),c,.72)
  for(const q of [s,e])face(pos(u,q,0),pos(v,q,0),pos(v,q,z),pos(u,q,z),stone,.74)
  windowState(s<1.1?3:0)
  rect(x,(s+e)/2,z,a,e-s,glass)
  if(mid)for(const q of [u+.036,v-.036])trim(q,(s+e)/2,z+.077,.072,e-s,.081,bronze)
 }
 function purvin(w,j,b,h){
  // The 28 ft map level is the roof. The front rises above it.
  const deck=h,ground=5.844
  if(j===1||j===2){
   h=10.13
   face(pos(0,deck,-.25),pos(w,deck,-.25),pos(w,h,-.25),pos(0,h,-.25),clay)
   for(const q of [0,w])face(pos(q,deck,0),pos(q,h,0),pos(q,h,-.25),pos(q,deck,-.25),brick)
  }
  if(j===3){strip(w,b,h,clay);return}
  if(j===2||j===1){
   const north=j===2
   if(north){
    const a=.548*w,q=.202*w,l=.125*w
    block(l+a/2,l+a+.08,b,ground,a,.34,4.217,brick,-.17,0)
    // Left cell has an unequal margin. Keep the adjacent door in its own cell.
    block((w+l+a+.08)/2,w-l-a-.08,b,ground,q,.134,4.217,brick,-.39)
    const door=(w+l+a+.08)/2
    rect(l+a/2,.25,.04,a,.15,bronze)
    lights(l+a/2,a,1.94,2.34,-.125,3,1)
    for(const [x,dx,n,cols,z] of [[l+a/2,a,3,4,-.17],[door,q,1,5,-.39]]){
     rect(x,3.131,z+.049,dx,.14,'917562')
     if(mid)times(n,i=>lights(x+dx*((i+.5)/n-.5),dx/n,3.721,.94,z+.05,cols,2))
     if(n===3)for(const q of [-1,1])trim(x+q*dx/6,3.721,z+.076,.092,.983,.082,'766053')
    }
    rect(door,.56,-.34,q,.85,bronze)
    rect(door+q*.225,1.608,-.314,q*.39,2.822,'5e5041')
    if(mid)trim(door+.013,1.28,-.231,.045,.42,.106,gold)
    times(3,i=>pane((i+.5)*w/3,w/3,ground,h,1.24,6.081,8.272,brick))
    // Stepped shoulders and very shallow raking centre, with closed coping.
    const a1=[[0,0],[.102,0],[.102,.19],[.495,.32],[.898,.19],[.898,0],[1,0]]
    for(let i=1;i<a1.length;i++){
     const [p,g]=a1[i-1],[q,k]=a1[i],u=p*w,v=q*w
     const at=(x,r,d=0)=>pos(x,h+r,d)
     if(v>u&&g&&k)for(const d of [0,-.25])face(at(u,0,d),at(v,0,d),at(v,k,d),at(u,g,d),brick)
     face(at(u,g),at(v,k),at(v,k,-.25),at(u,g,-.25),stone)
     if(v>u)line(u,h+g,v,h+k,.024,.055,stone)
    }
    loop(w/2,h-.168,.064,.18,.18,0,stone,0,2*PI,4,.072)
   }else{
    // Locate the side stair, high vents and paired showcases measured from the south.
    let last=0
    const cuts=[[.196,.161,.119,2.822,1.16],[.296,.258,1.44,3.43,1.05],[.39,.345,3.133,4.143,1.28],[.475,.433,3.133,4.143,1.28],[.561,.519,3.133,4.143,1.28],[.782,.678,.59,4.211,4.36],[1,.884,.59,4.211,4.41]]
    for(const [i,[r,q,l,u,a]] of cuts.entries()){
     const x=i===1?w*(r+last)/2:w*q,W=Math.min(a,2*w*Math.min(q-last,r-q)-.08)
     if(i===1)pane(x,w*(r-last),b,ground,W,l,u,brick)
     else{
      block(x,w*(r-last),b,ground,W,l,u,brick,i===0?-.32:-.16,w*last)
      if(!i){rect(x,1.237,-.295,W,2.24,'594235');trim(x+.35,1.22,-.19,.048,.31,.118,gold)}
      if(i>=2&&i<5)lights(x,W,(l+u)/2,u-l,-.12,3,2)
      if(i>=5){
       rect(x,.347,.039,W+.06,.45,stone)
       lights(x,W,1.854,2.524,-.124,4,1);rect(x,3.182,-.113,W,.143,'917562')
       lights(x,W,3.721,.942,-.095,3,1)
       if(mid)times(3,k=>lights(x+(k-1)*W/3,W/3,3.721,.94,-.114,3,2))
      }
     }
     last=r
    }
    times(6,i=>pane((i+.5)*w/6,w/6,ground,h,1.17,6.081,8.272,brick))
    ledge(w/2,w,h-.01,.083,.063)
   }
   course(w,5.996,.129,.094,stone);course(w,9.162,.108,.129,stone)
   times(north?2:4,i=>{
    const x=.49+i*(w-.98)/(north?1:3)
    trim(x,8.796,.136,.217,.617,.142,stone)
    if(mid){trim(x,9.046,.213,.276,.177,.226,pale);trim(x,8.507,.147,.28,.114,.164,stone)}
   })
   if(north)for(const x of [.38,w-.38])trim(x,.34,.055,.76,.435,.064,stone)
  }else{
   if(study){service(0,w*.48,4.34,oxide,2.63,2.8);service(w*.48,w*.52,4.34,oxide,2.7,4.0)}
   else{service(0,w*.55,4.34,oxide,2.51,3.25);panel(0,w*.55,w,.12,4.34,0,oxide)}
   for(let i=0;i<3;i++){
    const x=(i+.5)*w/3
    if(i===0)panel(x,-w/6,w/6,4.34,h,0,'9c5943')
    else pane(x,w/3,4.34,h,1.18,4.94,6.93,oxide,2,1)
    if(i&&mid)loop(x,5.67,.08,1.47,1.47,.175,oxide,1.08,PI-1.08,14,.1)
   }
   for(const q of [.33,.51])rect(w*q,h-.37,.023,.35,.153,charcoal)
  }
 }
 // A small enclosure above the southeast lift. Faces are built on all four sides.
 function pent(corners,b,h,c){
  for(const [i,A]of corners.entries()){
   const w=wall(A,corners[(i+1)%4])
   if(i===1&&name==='Purvin')pane(w/2,w,b,h,.92,b+.591,h-.51,c,2,1)
   else strip(w,b,h,c)
   if(mid)ledge(w/2,w,h-.04,.081,.064,stone)
  }
  face(...corners.map(([x,z])=>[x,h,z]),'786c60')
 }

 const between=(A,B,f)=>A.map((x,i)=>x+(B[i]-x)*f)
 function theater(r){
  const [A,B,C,D]=r.p.map(pt),at=(s,t)=>between(between(A,B,s),between(D,C,s),t)
  // The three roofs read 40, 52 and 40 feet from Elm to Pacific.
  for(const [u,v,y] of [[0,.094,12.192],[.094,.781,15.85],[.781,1,12.192]]){
   const p=[at(0,u),at(1,u),at(1,v),at(0,v)]
   face(...p.map(([x,z])=>[x,y,z]),'80796d')
   for(const j of [1,3])strip(wall(p[j],p[(j+1)%4]),.12,y,brick)
   if(y===15.85)for(const j of [0,2])strip(wall(p[j],p[(j+1)%4]),12.192,y,clay)
  }
  const rear=wall(C,D)
  service(0,rear*.6,4.78,brick,3.4,3.97)
  bay(rear*.8,rear*.4,.12,4.78,1.64,.13,2.66,brick,.32,'door',1)
  strip(rear,4.78,12.192,brick);trimTop(rear,12.192,stone)
  const w=wall(A,B),x=w/2
  // A recessed continuous lobby, with the booth free of both door banks.
  const y=3.43,L=.57,R=w-L,z=-2.31
  for(const u of [0,R]){panel(0,u,u+L,.12,y,0,putty);trim(u+L/2,.58,.05,L,.92,.081,charcoal)}
  for(const u of [L,R])face(pos(u,.12,0),pos(u,y,0),pos(u,y,z),pos(u,.12,z),putty)
  for(const t of [.124,y])face(pos(L,t,0),pos(R,t,0),pos(R,t,z),pos(L,t,z),t===y?cream:grey)
  const span=(R-L)/8
  windowState(4)
  for(let i=0;i<8;i++){
   const q=L+(i+.5)*span
   rect(q,1.78,z,span,3.32,glass)
   trim(q-span/2+.04,1.78,z+.072,.08,3.32,.076,bronze)
   rect(q,2.57,z+.065,span,.087,gold)
   rect(q,.34,z+.047,span,.41,bronze)
   if(mid)trim(q+span*(i%2?-.38:.38),1.14,z+.139,.046,.5,.11,gold)
  }
  if(hi)for(let i=0;i<22;i++)for(let j=0;j<4;j++)if((i+j)%2===0)trim(L+(i+.5)*(R-L)/22,.128,-.574*(j+.5),(R-L)/22,.005,.574,'bead92')
  // Paired poster frames to either side. No dated show copy.
  for(const u of [.212*w,.788*w]){
   trim(u,1.65,-.26,2.55,3.06,.37,charcoal,1,true)
   for(const s of [-1,1]){
    rect(u+s*.622,1.67,-.24,1.11,2.57,'664541')
    if(mid)for(const v of [-1,1])trim(u+s*.622+v*.548,1.67,-.155,.048,2.58,.119,gold)
   }
  }
  // F035. Keep the surveyed wall frame and booth axis. A wide
  // center pane sits between two posts above the curved, ribbed skirt.
  const sides=hi?24:mid?16:8
  const booth=(a,d,h)=>pos(x+Math.sin(a)*d,h,-.73+d*Math.cos(a))
  const section=[
   [.126,.495],[.28,.495],[.28,.51],[.34,.51],[.34,.50],
   [1.045,.50],[1.045,.526],[1.09,.526],[1.09,.48],
   [1.94,.48],[1.94,.55],[1.99,.55],[2.105,.39],[2.155,.39]
  ]
  const finish=[charcoal,stone,stone,stone,'734340',bronze,stone,bronze,glass,bronze,stone,bronze,cream]
  for(let i=0;i<sides;i++){
   const a=2*PI*(i-.5)/sides,f=a+2*PI/sides
   function wrap(l,q,t,r,c){
    face(booth(a,q,l),booth(f,q,l),booth(f,r,t),booth(a,r,t),c,.89+.1*cos(a))
   }
   finish.forEach((c,j)=>wrap(...section[j],...section[j+1],c))
   face(booth(a,.39,2.155),booth(f,.39,2.155),pos(x,2.155,-.73),null,bronze)
   for(const t of [.49,.69,.89])wrap(t,.508,t+.035,.508,stone)
  }
  // The four visible posts stay put as the cylinder changes detail.
  for(const a of [-1.2,-.415,.415,1.2]){
   const post=(angle,y)=>booth(angle,.495,y)
   face(post(a-.038,1.09),post(a+.038,1.09),post(a+.038,1.94),post(a-.038,1.94),stone)
  }
  // Photograph of the 1935 opening. Six narrow lights and a stepped centre.
  const corn=11.98
  times(6,i=>{
   const u=w*(i+.5)/6
   block(u,w/6,y,corn,.549,5.42,6.67,creamStone,-.204)
   lights(u,.55,6.045,1.25,-.163,2,3)
  })
  for(const [i,q]of [.205,.325,.417,.583,.675,.795].entries()){
   const h=i===2||i===3?12.61:corn
   trim(w*q,(h+5.13)/2,.071,.069,h-5.13,.082,'ef542c')
  }
  times(9,i=>{
   const u=(i+.5)*w/9,top=12.192+[0,.077,.17,.358,.588,.358,.17,.077,0][i]
   trim(u,(top+corn)/2,.012,w/9,top-corn,.263,creamStone,1,true)
   trim(u,top,.047,w/9,.063,.319,stone)
   // Shallow scallops above the six narrow lights. The backing
   // retains the surveyed auditorium height.
   loop(u,top,.061,w/18,.226,0,creamStone,0,Math.PI,mid?10:5)
  })
  const proj=2.65
  const tubing='ffce7b'
  m.illuminate(tubing,'ef542c')
  trim(x,4.195,proj,w-.19,1.51,proj+.025,charcoal,1,true)
  rect(x,4.345,proj+.033,w-.39,1.034,cream,1,-7.25)
  for(const t of [3.478,3.712,4.307,4.873])trim(x,t,proj+.077,w-.193,.055,.084,bronze)
  const bulbs=hi?64:mid?36:14
  for(const t of [3.57,4.955])times(bulbs,i=>rect(.26+(i+.5)*(w-.52)/bulbs,t,proj+.036,.071,.077,cream,1,-7.25))
  // F034 / F035. The lamp pitch survives the change of programme.
  // Continue it outside the crop. Six rows approximate the glare bands.
  for(let j=0;j<6;j++)times(68,i=>{
   const u=.22+(i+.5)*(w-.44)/68,d=.26+j*.45,r=.028
   if(hi)trim(u,3.414,d,2*r,.052,2*r,tubing,1,true)
   else{
    // One inclined facet at Low. Separate the lens and rim at Medium.
    if(mid)rect(u,3.414,d,2*r,.052,tubing)
    const h=mid?3.388:3.44
    face(pos(u-r,3.388,d-2*r),pos(u+r,3.388,d-2*r),pos(u+r,h,d),pos(u-r,h,d),tubing)
   }
  })
  // Anchor the double-sided blade and cap to the driving wall.
  trim(x,9.48,2.43,.52,9.11,2.454,'612f2d',1,true)
  const sidesOfSign=[[-1,0,2.43],[1,2.43,0]]
  for(const [side,l,h]of sidesOfSign){
   wall(at(.5+side*.26/w,-l/59.35),at(.5+side*.26/w,-h/59.35))
   rect(1.215,9.5,.036,2.254,8.975,'482929')
   for(const u of [.138,2.286])rect(u,9.5,.067,.055,8.92,cream,1,-7.25)
   for(const [i,ch]of [...'RIALTO'].entries())title(ch,1.215,13.17-i*1.465,.084,1.67,1.09,tubing)
  }
  wall(A,B)
  for(const q of [x-.19,x+.19])rect(q,9.5,2.47,.048,8.985,cream,1,-7.25)
  if(hi)for(const j of [-1,1])for(const t of [6.82,10.94,13.62])trim(x+j*.39,t,.48,.249,.085,.53,iron)
 }
 function field(r){
  const p=r.p.map(pt),[A,B,C,D]=p
  if(study){
   // The insurance tower appears in the corrected May 1950 survey.
   // Its printed construction year is 1949. This branch is audit-only.
   const a=t=>between(A,D,t),b=t=>between(B,C,t)
   for(const [l,h,y]of [[0,.219,61.57],[.219,.665,58.52],[.665,1,55.475]]){
    const corners=[a(l),b(l),b(h),a(h)]
    face(...corners.map(([x,z])=>[x,y,z]),'878271')
    if(h<1)strip(wall(b(h),a(h)),y-3.05,y,stone)
    for(let j=0;j<4;j++){
     if(j===0&&l!==0||j===2&&h!==1)continue
     const w=wall(corners[j],corners[(j+1)%4])
     if(j===3){strip(w,.12,y,stone);continue}
     const n=j===1?Math.round(w/2.85):3,levels=y>60?16:y>57?15:14
     if(j===1&&l===.219)retail(0,w,5.84,stone,.5,1.44)
     else windowRow(w,.12,5.84,n,stone,.663,1,'shop')
     for(let i=0;i<levels;i++){
      const y1=5.84+(y-5.84)*i/levels,y2=5.84+(y-5.84)*(i+1)/levels
      times(n,k=>{
       const x=w*(k+.5)/n
       block(x,w/n,y1,y2,w*.57/n,y1+.55,y2-.56,stone)
       rect(x,(y1+y2)/2,-.13,w*.57/n,.064,bronze)
      })
     }
     trimTop(w,y,stone)
    }
   }
   pent([a(.37),b(.37),b(.52),a(.52)],58.52,67.66,creamStone)
   return
  }
  // D09 shows three stories along both streets. The field corner had a
  // collective depth of about 200 ft. Keep the established walking boundary.
  roof(r,13.411)
  for(const [j,A]of p.entries()){
   const w=wall(A,p[(j+1)%4])
   if(j===3)strip(w,.12,13.411,clay)
   else{
    if(j===0){
     retail(0,w*.53,4.147,brick,.713,.88)
     retail(w*.53,w*.47,4.147,brick,.39,.82)
    }else if(j===2)service(0,w,4.147,clay,3.28)
    else{
     const q=w/11
     for(let k=0;k<11;k++){
      const x=q*(k+.5)
      if(k<2||k===9)block(x,q,.12,4.147,q-.78,.74,3.45,brick)
      else if(k===2||k===8)bay(x,q,.12,4.147,1.67,.135,3.319,brick,.468,'door',1)
      else pane(x,q,.12,4.147,1.63,1.73,3.38,brick,2,1)
     }
    }
    const n=j===1?15:4
    for(const y of [4.147,8.566])times(n,i=>pane(w*(i+.5)/n,w/n,y,y===4.147?8.566:13.411,j===1?1.36:1.217,y+.79,y+3.15,brick,2,1))
    course(w,4.17,.195,.156,stone)
    course(w,12.63,.155,.198,clay);trimTop(w,13.411,stone)
   }
  }
 }
 function industrial(r){
  const west=r.id==='D3E-P01',p=r.p.map(pt),h=r.h,c=west?clay:brick
  roof(r,h)
  for(const [j,A]of p.entries()){
   const w=wall(A,p[(j+1)%4])
   if(j===2||!west&&j===0){strip(w,.12,h,c);continue}
   const n=j===0?12:4,a=w/n
   const y=west?4.642:4.841
   for(let i=0;i<n;i++){
    const x=a*(i+.5)
    if(j===1&&i===1)service(x-a/2,a,y,c,a*.81,3.66)
    else if((j===3&&i===(west?3:0))||(j===1&&i===3)||(j===0&&i===1)){
     bay(x,a,.12,y,1.98,.131,3.92,c,.786,'door',1)
     if(mid)lights(x,1.91,3.21,1.4,-.735,3,2)
    }else{
     block(x,a,.12,y,a*.733,j===3?.61:1.06,3.87,c,-.204)
     lights(x,a*.733,j===3?2.24:2.465,j===3?3.26:2.81,-.154,mid?4:2,mid?4:2)
     if(mid)ledge(x,a*.762,j===3?.552:1,.104,.137)
    }
    for(let k=0;k<(west?2:1);k++){
     const b=y+(h-y)*k/(west?2:1),t=y+(h-y)*(k+1)/(west?2:1)
     const width=a*(west?.684:.764)
     block(x,a,b,t,width,b+.652,t-.758,c,-.183)
     lights(x,width,(b+t-.106)/2,t-b-1.41,-.134,mid?4:2,mid?3:2)
     if(mid)ledge(x,width+.113,b+.59,.119,.117)
     if(hi)trim(x,t-.62,.057,width+.24,.233,.092,oxide)
    }
    if(mid)trim(i*a+.136,(h-.21)/2,.088,.27,h-.45,.099,c)
   }
   course(w,y,.24,.17,stone);trimTop(w,h,stone)
  }
 }
 function variety(r){
  if(!r.n){
   roof(r,r.h,'765d42');roof(r,r.y,putty)
   const p=r.p.map(pt)
   for(const [i,A]of p.entries()){
    const w=wall(A,p[(i+1)%p.length])
    strip(w,r.y,r.h,'523f37')
    if(mid)ledge(w/2,w,r.h-.04,.066,.032,ochre)
   }
   return
  }
  const west=r.id==='B7E-P02',rear=r.id.startsWith('B7E-R'),h=r.h
  roof(r,h)
  if(rear){
   // Map records three wire-glass skylights without individual outlines.
   const p=r.p.map(pt),n=west?2:1
   const w=wall(p[0],p[1])
   times(n,i=>{
    const x=(i+.5)*w/n,a=w*.618/n
    trim(x,4.647,-.53,a,.27,1.747,bronze,1,true)
    trim(x,4.801,-.558,a-.124,.049,1.699,'526871',1,true)
    if(mid)times(7,k=>trim(x+(k-3)*a/7,4.852,-.541,.048,.062,1.728,iron))
   })
   for(const [i,A]of p.entries()){
    if(i===(west?1:3)||i===2)continue
    strip(wall(A,p[(i+1)%p.length]),.12,h,clay)
   }
   return
  }
  for(const [i,[x,z,u,v,b,t,s]]of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(!s){
    if(!west&&i===1){strip(w,b,t,stone);continue}
    if(b>4.6||b<4.4){strip(w,b,t,brick);continue}
    const n=west?5:2
    for(let j=0;j<4;j++)windowRow(w,4.52+j*(h-4.52)/4,4.52+(j+1)*(h-4.52)/4,n,clay,.48,1)
    continue
   }
   const main=west,n=main?3:1,y=4.72
   if(main)times(n,j=>retail(j*w/n,w/n,3.856,stone,j===1?.5:j===0?.688:.312,1.01))
   else{block(w/2,w,.12,3.856,w-.262,.467,3.676,stone);lights(w/2,w-.262,2.07,3.18,-.121,Math.max(2,Math.round(w/1.1)),2)}
   strip(w,3.856,y,stone)
   if(main)title('KRESS',w/2,4.448,.076,5.42,.51,'694833')
   // The early photograph shows wide paired sash, a diamond below the sill
   // and a projecting cornice. Carry this rhythm up the two added floors.
   const dy=(h-y-.948)/4
   for(let k=0;k<4;k++){
    const base=y+k*dy
    times(n,j=>{
     const a=w/n,q=(j+.5)*a,d=a*.697
     block(q,a,base,base+dy,d,base+dy*.18,base+dy*.854,buff,-.243)
     lights(q,d,base+dy*.517,dy*.674,-.19,d<2?2:3,2)
     ledge(q,d+.245,base+.18*dy-.052,.112,.135,creamStone)
     if(mid){
      trim(q,base+.854*dy+.065,.111,d+.254,.119,.134,stone)
      if(main||i===2)loop(q,base+.204,.064,.194,.198,0,pale,0,2*PI,4,.07)
      for(const s of [-1,1])trim(q+s*(d/2+.133),base+dy*.51,.093,.139,.683*dy,.126,stone)
     }
    })
   }
   course(w,h-.791,.193,.191,putty)
   if(hi)dentils(w,h-.566,Math.ceil(w/.338),.313)
   ledge(w/2,w+.038,h-.337,.24,.39,creamStone)
   ledge(w/2,w,h-.103,.204,.226,stone)
  }
 }


 for(const r of entries){
  mark(r.id)
  if(name==='Purvin'){
   roof(r,r.h)
   for(const [j,[x,z,u,v,b,t]]of r.edges.entries())purvin(wall(pt([x,z]),pt([u,v])),j,b,t)
   const [A,B,C,D]=r.p.map(pt),P=between(B,A,.315),Q=between(B,C,.131)
   pent([P,B,Q,between(Q,between(A,D,.131),.315)],r.h,11.476,brick)
  }else if(name==='Rialto')theater(r)
  else if(name==='Life1947')field(r)
  else if(name==='Roos')industrial(r)
  else if(name==='Kress')variety(r)
  if(mid)yield null
 }
 return m.finish()
}
