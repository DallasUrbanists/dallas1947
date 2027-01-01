// Survey 26 in projected metres. March 1947, Pacific, Elm, Jackson and Commerce.
function* buildElmWorksLandmark(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334',terra='e2d6bf',sash='83715d'
 const {frame,leaf,scroll,segment}=streetCarving(m)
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
   windowState((Math.floor(x*17+s*13)%11+11)%11/11)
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
  const metal=name==='Warehouse'?sash:name==='ElmGarage'?'574437':name==='Liggett'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='ElmGarage'||name==='Warehouse')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Liggett'?.084:name==='Warehouse'?.081:.048,spring-s))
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
 // The Pearl fire escape is tagged separately in the survey. Its platforms sit
 // on the fifth window axis. Use solid treads even on the distant mesh.
 function escape(x,H){
  const step=H/4
  for(let k=1;k<=3;k++){
   const y=k*step
   trim(x,y-.092,.91,1.68,.18,.95,iron,1,true)
   for(const u of [x-.8,x+.8]){
    trim(u,y+.5,.89,.054,1.04,.06,iron,1,true)
    trim(u,y+1,.895,.056,.06,.91,iron,1,true)
    if(mid)trim(u,y-.46,.26,.085,.75,.27,iron)
   }
   for(const h of [.48,1])trim(x,y+h,.9,1.65,.057,.068,iron,1,true)
   if(hi)times(8,i=>trim(x-.64+i*.18,y+.49,.88,.022,.98,.028,iron,1,true))
   if(k===3)break
   for(const d of [.21,.77])line(x-.7,y,x+.7,y+step,d,.088,iron)
   times(16,i=>trim(x-.7+(i+.5)*1.4/16,y+(i+.5)*step/16,.81,.175,.052,.63,iron,1,true))
  }
 }
 function warehouse(w,j,b,t){
  if(j>=3){strip(w,b,t,clay);return}
  const n=[5,8,6][j],a=w/n,H=t/4
  times(n,i=>{
   const x=a*(i+.5)
   if(j===1&&(i===2||i===5)||j===0&&i===1)service(i*a,a,H,clay,a-.64,3.76)
   else if(j===2&&i===4)bay(x,a,.12,H,1.86,.131,3.81,brick,.76,'door')
   else if(j===2&&i===0)panel(x,-a/2,a/2,.12,H,0,clay)
   else bay(x,a,.12,H,a*.61,1.33,3.79,brick,.2,'sash',3)
   for(let f=1;f<4;f++){
    const y=f*H,e=j===1&&i===4
    bay(x,a,y,y+H,e?1.45:a*.61,y+(e?.09:1.05),y+3.76,brick,.19,'sash',e?1:3)
    ledge(x,a*.68,y+3.93,.24,.075,clay)
    if(hi&&!e)times(3,k=>rect(x,y+1.73+k*.677,-.157,a*.61,.032,iron))
   }
   if(i)ledge(i*a,.42,t*.49,t*.98-.24,.16,clay)
  })
  if(j===1)escape(4.5*a,t)
  course(w,H-.22,.29,.195,grey)
  trimTop(w,t,grey)
 }
 function hite(w,j,b,t){
  if(j!==2){
   strip(w,b,t,clay)
   // F010/F011. The exposed west wall starts above the roof of 1600 Elm.
   if(j===3){
    const x=5.19,y=(b+t)/2
    // F012 resolves the dark capitals against a lighter field.
    rect(x,y,.035,9.93,t-b-.16,oxide)
    rect(x,y,.064,9.6,t-b-.42,pale)
    m.title("GRANT'S",x,y+.22,.097,8.74,1.31,oxide,{"'":'304122'})
    if(mid)rect(x,y-.82,.097,7.34,.085,oxide)
   }
   return
  }
  times(2,i=>retail(i*w/2,w/2,3.93,creamStone,i?.44:.56,.98))
  strip(w,3.93,5.05,putty)
  ledge(w/2,w-.16,4.48,.97,.21,cream)
  if(study)m.title('GRANT',w/2,4.48,.233,6.75,.76,oxide)
  for(const y of [5.05,8.6]){
   times(3,i=>times(2,k=>{
    const a=w/6,x=(i*2+k+.5)*a
    bay(x,a,y,y+3.55,1.68,y+.61,y+2.89,brick,.245,'sash',0)
    ledge(x,1.98,y+.51,.18,.167,stone)
    ledge(x,2.09,y+3.03,.23,.139,buff)
    if(hi)frame(x,y+1.75,.007,1.97,2.48,.12,.056,putty)
   }))
   course(w,y+.082,.163,.219,stone)
  }
  strip(w,12.15,t,brick)
  for(const x of [.23,w/2,w-.23]){
   ledge(x,.34,2.05,3.83,.15,bronze)
   ledge(x,.421,.4,.534,.195,grey)
   ledge(x,.48,3.79,.21,.204,buff)
  }
  course(w,t-.36,.223,.316,buff)
  course(w,t-.103,.206,.4,stone)
  if(mid)course(w,t-.58,.084,.169,edge)
 }
 function garage(w,j,b,t){
  if(j!==1&&j!==2){strip(w,b,t,grey);return}
  const n=j===2?6:4,a=w/n,H=t/3
  times(n,i=>{
   const x=(i+.5)*a
   if(j===2&&(i===1||i===4))service(i*a,a,H,grey,a-.47,3.35)
   else if(j===1&&i===3)retail(i*a,a,4.064,grey,.44,.71)
   else bay(x,a,.12,H,a-.7,1.27,H-.48,brick,.18,'sash',5)
   for(let k=1;k<3;k++){
    const y=k*H
    bay(x,a,y,y+H,a-.7,y+1.15,y+H-.49,brick,.23,'sash',5)
    if(hi)for(const f of [.25,.75])rect(x,y+1.15+f*(H-1.64),-.19,a-.7,.036,iron)
   }
   for(const u of [x-a/2+.124,x+a/2-.124])ledge(u,.244,(t+.12)/2,t-.12,.08,grey)
  })
  for(const y of [H,H*2,t])course(w,y-.195,.385,.159,buff)
  if(mid)for(const y of [H,H*2])course(w,y-.37,.114,.202,deep)
 }
 function liggett(w,j,b,t){
  if(j!==2&&j!==3){strip(w,b,t,buff);return}
  const n=j===2?2:4
  times(n,i=>retail(i*w/n,w/n,3.96,stone,.5,.91))
  strip(w,3.96,5.06,terra)
  const span=j===2?w:w*.52
  // Extend the north canopy across the return, close its underside and edge.
  const left=0,right=j===2?w+1.225:span
  trim((left+right)/2,3.743,1.23,right-left,.215,1.25,deep,1,true)
  trim((left+right)/2,3.81,1.28,right-left,.224,.092,bronze,1,true)
  ledge(w/2,w-.21,4.47,.911,.158,cream)
  // Separate ca. 1948 sign and screening study. The directory does
  // not date the change from the drugstore to the clothing shop.
  if(study){
   if(j===2){
    trim(w/2,10.73,.464,w,10.86,.477,cream,1,true)
    trim(w/2,4.56,.265,w,.97,.168,deep,1,true)
    m.title('MANGELS',w/2,4.56,.295,w*.53,.765,pale)
    times(14,i=>trim((i+.5)*w/14,5.132,.287,.049,.411,.29,bronze))
    times(14,i=>trim((i+.5)*w/14,3.62,.95,.23,.04,.235,pale,1,true))
   }else{
    trim(span/2,10.73,.457,span,10.86,.471,cream,1,true)
    // Individual letters on a vertical cabinet, read from the west.
    for(const y of [6.94,10.7,14.6])trim(-.29,y,.592,1.05,.116,.61,iron,1,true)
    trim(-.245,12.03,.837,1.43,11.13,.411,oxide,1,true)
    for(const x of [-.942,.453])trim(x,12.03,.871,.041,11.11,.08,pale)
    times(7,i=>m.title('MANGELS'[i],-.245,16.655-i*1.538,.865,.945,1.126,cream))
    line(.146,9.31,.219,9.54,.873,.073,pale)
    ledge(3.194,4.78,4.53,.91,.243,deep)
    m.title('MANGELS',3.194,4.53,.26,4.4,.715,pale)
   }
  }
  const a=w/(2*n)
  times(n*2,i=>{
   const x=(i+.5)*a
   for(let k=0;k<3;k++){
    const y=5.06+k*3.59
    bay(x,a,y,y+3.59,a*.702,y+.588,y+2.992,buff,.224,'sash',2)
    ledge(x,a*.739,y+.506,.149,.141,stone)
    if(mid)ledge(x,a*.755,y+3.093,.19,.123,stone)
    if(hi)frame(x,y+1.79,.014,a*.702+.215,2.596,.102,.064,cream)
   }
   if(i)ledge(i*a,.312,10.44,10.73,.146,terra)
  })
  strip(w,15.83,t,buff)
  course(w,5.097,.173,.232,stone)
  trimTop(w,t,stone)
 }
 function lorch(w,j,b,t){
  if(j===1||j===2){strip(w,b,t,clay);return}
  const n=j===4?1:j===0?4:6,a=w/n
  if(j===4)retail(0,w,4.21,buff,.5,1.06)
  else times(n,i=>{
   if(j===3&&i===0)service(0,a,4.21,clay,a-.61,3.38)
   else bay((i+.5)*a,a,.12,4.21,a-.52,j===0?.69:1.09,3.85,brick,.246,j===0?'shop':'sash',3)
  })
  for(let k=0;k<3;k++){
   const y=4.21+k*3.47
   times(n,i=>{
    const x=(i+.5)*a
    bay(x,a,y,y+3.47,a*.706,y+.627,y+2.93,brick,.205,'sash',3)
    ledge(x,a*.76,y+.523,.176,.143,stone)
    if(mid)ledge(x,a*.788,y+3.088,.236,.081,clay)
    if(hi)for(const u of [-1,1])rect(x,y+1.78+.572*u,-.168,a*.706,.029,sash)
   })
  }
  strip(w,14.62,t,brick)
  course(w,4.283,.231,.204,stone)
  times(n+1,i=>{
   const x=i===0?.122:i===n?w-.122:i*a
   ledge(x,i===0||i===n?.24:.376,9.524,10.32,.136,clay)
  })
  course(w,t-.394,.167,.23,edge)
  course(w,t-.13,.26,.327,stone)
 }
 for(const r of entries){
  mark(r.id)
  if(r.f==='escape')continue
  const h=r.h
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  if(r.f==='roof'){
   for(let i=0;i<r.p.length;i++){
    const w=wall(pt(r.p[i]),pt(r.p[(i+1)%r.p.length]))
    strip(w,r.y,h,grey)
    course(w,h-.085,.17,.065,deep)
   }
   continue
  }
  for(const [j,[x,z,u,v,b]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(b>.13)panel(0,0,w,.12,b,-.025,clay)
   if(name==='Warehouse')warehouse(w,j,b,h)
   if(name==='Hite')hite(w,j,b,h)
   if(name==='ElmGarage')garage(w,j,b,h)
   if(name==='Liggett')liggett(w,j,b,h)
   if(name==='Lorch')lorch(w,j,b,h)
   if(mid)yield null
  }
 }
 return m.finish()
}
