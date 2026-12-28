// Survey 26. Work in projected metres so circular shafts remain round.
function* buildTradeLandmark(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,lathe,bulb,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334',terra='e2d6bf',sash='493e35'
 const {cos,sin,PI}=Math
 const times=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const panel=(x,l,r,b,t,d,c)=>{if(r>l+.001&&t>b+.001)rect(x+(r+l)/2,(b+t)/2,d,r-l,t-b,c,1,c===brick||c===clay?-2:-1)}
 function dentils(w,y,d,n,c){
  if(mid)times(n,i=>trim(w*(i+.5)/n,y,d,w*.52/n,.145,d+.02,c))
 }
 function surround(x,b,t,w,d,c){
  for(const s of [-1,1])trim(x+s*(w+.105)/2,(b+t)/2,d,.105,t-b,d+.01,c)
  trim(x,t+.055,d,w+.22,.11,d+.01,c)
 }
 // Wall cells stop at jambs. Intrados, head, threshold and glass share an edge.
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',spring=arched?e-r:e
  if(!mid&&kind==='sash'){
   panel(x,-w/2,w/2,b,t,0,color)
   windowState((Math.floor(x*17+s*13)%11+11)%11/11)
   rect(x,(s+e)/2,.018,2*r,e-s,glass)
   if(bars)rect(x,(s+e)/2,.032,.08,e-s,iron)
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
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+r*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.112,r+.15,r+.15,.135,pale,0,PI,n,.115)
   if(mid&&name!=='Bell')times(7,i=>line(x,spring,x+r*cos((i+1)*PI/8),spring+r*sin((i+1)*PI/8),z+.019,.036,bronze))
  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal=name!=='Bell'?sash:bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=name==='Bell'&&s>12
  if(mid&&!reduced||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,.048,spring-s))
   if(!study||name!=='Allen'||s<2)rail(x,door?Math.min(e-.18,s+2.34):kind==='shop'?e-.68:(spring+s)/2,2*r,.069)
  }
  if(door){
   surround(x,s,e,2*r,.11,stone)
   rail(x,s+.19,2*r,.38)
   if(mid)for(const u of [-1,1]){
    trim(x+u*.105,s+1.15,z+.095,.036,.49,.08,gold)
    trim(x+u*r*.5,s+1.88,z+.048,r-.08,.054,.05,metal)
   }
  }else if(reduced){
   if(mid)rect(x,(s+e)*.5,z+.02,2*r,.067,iron)
   if(hi)trim(x,s-.046,.086,2*r+.07,.092,depth+.09,stone)
  }else if(mid)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,stone)
  if(hi&&!reduced){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop'&&bars!==5)times(5,i=>rail(l+r*(i+1)/3,e-.33,.03,.66))
  }
 }
 // The study switch preserves later documented glazing and alterations in
 // the comparison model. Only the March 1947 state enters the renderer.
 function shaft(w,b,t,n,count,c,ratio=.54){
  const a=w/count,h=(t-b)/n
  times(n,k=>times(count,i=>bay((i+.5)*a,a,b+k*h,b+(k+1)*h,a*ratio,b+(k+.2)*h,b+(k+.81)*h,c,.15,'sash',0)))
 }
 function pair(x,y,s,e,d,w){
  if(mid){
   trim(x,(y+s)/2,d,w,s-y,d+.016,e)
   if(hi)for(const sign of [-1,1])rect(x+sign*(w-.077)/2,(s+y)/2,d+.007,.045,s-y,deep)
  }
 }
 function warehouse(id,j,w,t){
  const lamar=id==='P01'&&j===2,jackson=j>0&&!lamar&&!(id==='P03'&&j===1)
  const n=w>50?10:id==="P03"&&w>20?6:w>20?4:3,a=w/n,h=(t-4.25)/6
  times(n,i=>{
   const x=a*(i+.5),tower=id==='P01'&&(lamar?(i===0||i===n-1):jackson&&i===n-1)
   const freight=lamar&&i>=4,entry=jackson&&id==='P02'&&i===1
   const width=a*(tower?.39:id==="P02"?.827:id==="P03"?.587:.756)
   bay(x,a,0,4.25,entry?2.64:width,entry?.095:freight?.79:.62,3.68,brick,entry?.75:freight?.39:.21,entry?'door':'shop',entry?1:freight&&!study?0:5)
   if(freight&&!study){
    rect(x,2.235,-.32,width,2.89,'665644')
    if(mid)times(16,i=>rect(x,.88+i*.18,-.31,width,.026,iron))
    trim(x,.56,.32,width+.12,.38,.74,edge)
   }
   times(6,k=>{
    const y=4.25+k*h
    bay(x,a,y,y+h,width,y+.57,y+h-.43,brick,.183,'sash',tower?1:study?2:5)
    if(hi&&!study)rect(x,y+.57+(h-1)*.75,-.15,width,.042,sash)
    if(mid&&!tower)for(let u of [-1,1])trim(x+u*width/6,y+h/2+.07,-.068,.115,h-1,.12,clay)
    if(k===5&&mid)trim(x,y+h-.28,.102,a*.27,.32,.145,stone)
   })
   if(tower){
    for(const s of [-1,1]){
     trim(x+s*a*.354,14.48,.218,.63,28.75,.24,clay)
     trim(x+s*a*.31,15.17,.25,.127,26.65,.06,stone)
     if(mid)trim(x+s*a*.388,22.48,.275,.082,11.03,.069,pale)
    }
    trim(x,28.42,.32,a,.32,.37,pale)
    trim(x,28.842,.444,a+.045,.241,.56,stone,1,true)
    if(mid)for(let s of [-1,1])trim(x+s*a*.355,28.624,.379,.688,.51,.419,clay,1,true)
    trim(x,27.18,.121,2.62,.12,.19,stone)
    for(let s of [-1,1])trim(x+s*1.24,26,.125,.13,2.31,.21,stone)
    bayTower(x,25.91)
   }else if(i)trim(i*a,12.19,.119,.52,24.37,.14,brick)
  })
  function bayTower(x,y){
   rect(x,y,.07,1.22,1.4,glass)
   trim(x,y,.127,.15,1.45,.065,stone)
   trim(x,y-.73,.178,1.55,.115,.2,stone)
  }
  times(7,k=>course(w,4.13+k*h,k===6?.25:.152,k===6?(id==="P01"?.453:.257):.145,stone))
  if(jackson||lamar)course(w,23.77,.15,.19,edge)
  course(w,.23,.45,.092,edge)
 }
 function hall(x,a,y,t,width,h,c,d){
  bay(x,a,y,t,width,y+.087,h,c,d,'arch',1)
  const spring=h-width/2
  rect(x,2.56,-d+.042,width,.195,bronze)
  if(mid){
   for(const s of [-1,1]){
    trim(x+s*.112,1.18,-d+.132,.04,.48,.119,gold)
    trim(x+s*(width/2+.057),spring/2,.125,.114,spring,.15,pale)
   }
   times(2,k=>rect(x,3.02+k*1.28,-d+.049,width,.085,bronze))
   trim(x,.099,.084,width+.1,.122,d+.09,edge)
   loop(x,spring,.045,width/2+.05,width/2+.05,.05,deep,0,PI,24,.062)
  }
 }
 function office(j,w,t){
  const a=w/8,entry=j===3,h=(t-4.52)/17
  times(8,i=>{
   const x=(i+.5)*a,portal=entry&&(i===3||i===4)
   if(portal){
    hall(x,a,0,4.52+h,a*.666,7.11,terra,.72)
    trim(x,7.477,.142,.44,.6,.175,pale)
   }else{
    bay(x,a,0,4.52,a*.803,.25,4.05,terra,.26,'shop',study?2:3)
    trim(x,.21,.066,a,.32,.13,edge)
   }
   for(let k=portal?2:1;k<18;k++){
    const y=4.52+(k-1)*h,capital=k===17
    bay(x,a,y,y+h,a*.649,y+(capital?.3:.65),y+(capital?2.01:2.68),k<3||capital?terra:clay,.189,'sash',1)
   }
   const v=t-.683
   rect(x,v,.038,a*.64,.54,'36556c')
   if(mid){
    for(let u of [-1,1])trim(x+u*a*.325,v,.11,.086,.62,.12,stone)
    times(hi?16:7,k=>{
     const n=hi?16:7,q=k/n,r=(k+1)/n
     line(x+a*.59*(q-.5),v+.168-.31*sin(q*PI),x+a*.59*(r-.5),v+.168-.31*sin(r*PI),.078,.135,pale)
     if(hi)bulb(x+a*.59*(q-.5),v+.086-.31*sin(q*PI),.091,.058,.11,stone)
    })
   }
  })
  if(entry)for(let u of [-1,0,1]){
   const x=a*(4+u)
   trim(x,2.21,.13,u===0?.79:.658,4.42,.23,terra)
   trim(x,.22,.169,.78,.4,.21,edge)
   trim(x,4.37,.215,.88,.16,.25,pale)
   trim(x,4.532,.273,u===0?1.03:.911,.167,.302,stone)
   if(mid)for(let v of [-1,1])trim(x+v*.246,7.38,.244,.081,.29,.252,stone)
   if(mid){
    for(const s of [-1,1])trim(x+s*.24,2.32,.16,.061,3.67,.05,pale)
    const shield=[[-.34,.245],[-.182,.44],[.182,.44],[.34,.245],[.291,-.156],[0,-.472],[-.291,-.156]]
    shield.forEach(([u,v],i)=>{
     const [a,b]=shield[(i+1)%shield.length]
     face(pos(x+u,7.46+v,.194),pos(x+a,7.46+b,.194),pos(x,7.46,.209),null,stone)
     face(pos(x+u,7.46+v,.194),pos(x+a,7.46+b,.194),pos(x+a,7.46+b,-.008),pos(x+u,7.46+v,-.008),edge)
     line(x+u,7.46+v,x+a,7.46+b,.217,.064,pale)
    })
    for(const u of [-1,1])line(x,7.21,x+u*.224,7.52,.224,.071,pale)
   }
  }
  course(w,11.334,.243,.272,stone)
  course(w,11.53,.091,.316,pale)
  dentils(w,11.151,.155,Math.round(w/.28),terra)
  course(w,t-.135,.24,.203,terra)
 }
 function escape(x,a){
  // Iron stairs seen on Houston in D515. Earliest installation unresolved.
  times(5,k=>{
   const y=6.45+4.02*k
   trim(x,y,1.38,a,.118,1.396,iron,1,true)
   trim(x,y+1.03,1.38,a,.061,.065,iron)
   if(k===4)trim(x,y+4.02,1.38,a,.118,1.396,iron,1,true)
   if(mid){
    times(18,i=>trim(x+a*(i/17-.5),y+.53,1.375,.027,1.02,.032,iron))
    for(let s of [-1,1]){
     trim(x+s*a*.49,y+1.03,1.38,.056,.064,1.4,iron)
     if(s===-1)line(x+s*a*.37,y,x-s*a*.37,y+4.02,1.01,.12,iron)
     if(s===-1)line(x+s*a*.37,y+.9,x-s*a*.37,y+4.92,1.011,.047,iron)
    }
    if(hi)times(19,i=>trim(x+a*(i/18-.5)*.74,y+4.02*i/18,1,.32,.044,.91,iron,1,true))
   }
  })
 }
 function textile(w,t,j){
  const side=w*.222,a=(w-2*side)/3
  for(const u of [side/2,w-side/2]){
   const door=(j===0&&u<w/2)||(j===3&&u>w/2)
   const wid=Math.min(2.835,side*.546)
   bay(u,side,0,6.46,wid,door?.149:1.135,4.741,brick,door?.948:.459,door?'door':'shop',door?1:2)
   trim(u,4.827,.137,wid+.52,.214,.165,stone)
   for(let s of [-1,1])trim(u+s*(side+wid+.13)*.25,1,.125,(side-wid-.13)*.5,1.48,.16,stone)
   if(mid)for(const s of [-1,1]){
    trim(u+s*wid*.531,2.888,.143,.146,3.823,.163,stone)
    trim(u+s*wid*.538,4.646,.189,.312,.248,.208,pale)
   }

   panel(u,-side/2,side/2,6.46,t,0,brick)
   if(!door)trim(u,1.037,.168,wid+.09,.184,.184,stone)
   if(mid){
    for(const s of [-1,1]){
     trim(u+s*side*.272,28.36,.078,.125,1.98,.081,clay)
     trim(u,28.36+s*.97,.078,side*.55,.12,.081,clay)
    }
   }
  }
  times(3,i=>{
   const x=side+a*(i+.5),door=i===1&&j===0
   bay(x,a,0,6.46,a*.666,door?.73:1.56,4.66,brick,door?1.217:.457,door?'door':'shop',1)
   if(door){
    for(let k=0;k<4;k++)trim(x,.09+k*.18,.99-k*.25,3.48,.18,1.96-k*.25,stone)
    trim(x,4.94,.369,4.33,.55,.42,stone)
    if(mid)times(11,k=>{
     const u=x+(k-5)*.341
     loop(u,4.94,.41,.142,.142,.036,edge,0,2*PI,hi?16:8,.047)
     if(hi)times(4,j=>loop(u+.065*cos(j*PI/2),4.94+.065*sin(j*PI/2),.425,.049,.049,0,pale,0,2*PI,9,.06))
    })
    surround(x,.75,4.65,a*.596,.22,stone)
   }else trim(x,1.422,.114,3.31,.219,.152,stone)
   times(5,k=>{
    const y=6.46+k*4.02
    bay(x,a,y,y+4.02,a*.667,y+.625,y+3.56,brick,.489,'sash',1)
    for(let s of [-1,1])trim(x+s*a*.36,y+2.033,.188,.201,4.043,.209,clay)
    trim(x,y+.488,.218,a*.729,.144,.255,stone)
    if(mid)trim(x,y+3.643,.116,a*.696,.137,.166,clay)
    if(mid){
     trim(x,y+.488,.089,a*.618,.137,.11,clay)
     if(hi)for(let s of [-1,1])rect(x+s*a*.141,y+2.081,-.344,.031,2.9,stone)
    }
   })
   if(i){
    trim(x-a/2,16.775,.405,1.319,20.64,.44,brick)
    trim(x-a/2,26.23,.591,1.58,.36,.62,stone)
    trim(x-a/2,25.955,.48,1.316,.23,.49,edge)
   }
   bay(x,a,26.56,t,a*.64,27.11,29.65,brick,.32,'sash',1)
  })
  for(let y of [6.45,26.525,30.36])course(w,y,.21,.29,stone)
  course(w,30.879,.34,1.119,pale)
  course(w,30.621,.11,.714,edge)
  course(w,30.43,.095,.592,pale)
  course(w,30.127,.124,.477,edge)
  course(w,26.329,.13,.257,pale)
  for(let s of [-1,1]){
   const u=w/2+s*(w-side)/2
   for(const h of [27.263,29.494])trim(u,h,.123,side*.589,.123,.149,clay)
   trim(u,28.392,.078,side*.513,1.877,.099,'86533e')
  }
  if(mid)times(22,i=>trim((i+.5)*w/22,30.487,.602,.211,.229,.616,stone))
  dentils(w,30.542,.568,76,edge)
  for(let x of [side,w-side])trim(x,16.41,.28,.446,19.93,.302,brick)
  if(j===3&&!study)escape(w/2,a*.93)
 }
 function utility(j,w,t){
  const n=j===3?7:8,a=w/n,h=(t-4.52)/9
  times(n,i=>{
   const x=a*(i+.5),flank=i===0||i===n-1,narrow=flank||j===4&&(i===1||i===n-2)
   const door=j===3&&i===3
   bay(x,a,0,4.52,a*(flank?.431:.746),door?.076:.42,3.73,stone,door?.69:.28,door?'door':'shop',door||flank?1:3)
   if(door){
    surround(x,.09,4.03,a*.79,.201,pale)
    trim(x,4.115,.244,a*.816,.209,.26,edge)
   }
   times(9,k=>{
    const y=4.52+k*h,cap=k===8&&!flank
    bay(x,a,y,y+h,a*(narrow?.376:.669),y+.624,y+h-.52,(k<2&&!flank)||cap?stone:clay,.248,'sash',study?0:narrow?0:1)
    if(mid&&!flank&&k>0){
     trim(x,y+.026,.097,a*.68,.68,.108,k===8?terra:k===1?edge:brick)
     if(hi)for(let u of [-1,1])trim(x+u*a*.272,y+.037,.135,.08,.621,.047,k===8?stone:clay)
    }
   })
   if(flank){
    for(const side of [-1,1])trim(x+side*a*.449,21.82,.135,.22,21.36,.164,clay)
   }
   if(i){
    trim(a*i,21.9,.226,.47,21.01,.244,clay)
    pair(a*i,.35,11.32,pale,.242,.473)
    pair(a*i,32.08,35.8,stone,.276,.552)
    trim(a*i,35.47,.314,.74,.4,.332,pale)
   }
  })
  for(let y of [4.53,11.48,31.902,32.42,t-.124])course(w,y,.19,.26,stone)
  course(w,t-.42,.149,.429,edge)
  trim(w/2,t-.166,.525,w+.863,.127,.816,pale,1,true)
  if(mid)times(n,i=>{let x=(i+.5)*a;trim(x,t-.83,.181,a*.761,.26,.223,stone);for(let s of [-1,1])trim(x+s*a*.407,t-1.857,.175,.168,2.75,.227,terra)})
 }

 function chime(x,y,d,r){
  lathe(x,y,d,[[.012*r,r],[.16*r,r],[.39*r,.79*r],[1.15*r,.59*r],[1.42*r,.44*r],[1.51*r,.23*r],[1.53*r,0]],terra,hi?16:8)
  lathe(x,y,d,[[.012*r,r],[.012*r,0]],edge,hi?16:8)
  bulb(x,y-r*.23,d,.16*r,.28*r,deep)
 }
 function herald(x,y,d,s){
  // Atlantic Terra Cotta, 1929. Body and folded feather planes are a
  // simplified reading of the close-up in the booklet.
  trim(x,y-.18*s,d,.49*s,1.24*s,d+.023,stone)
  if(!hi)return
  bulb(x,y-.396*s,d,.23*s,.718*s,pale)
  for(let side of [-1,1]){
   const p=(u,v,z)=>pos(x+side*u*s,y+v*s,d+s*z)
   face(p(.049,.14,.16),p(.48,.49,.012),p(.335,-.14,.04),p(.126,-.37,.14),stone)
   if(hi)times(4,i=>line(x+side*s*(.148+i*.079),y+s*(.19+.071*i),x+side*s*(.082+i*.065),y-s*(.29-.026*i),d+.148*s,.028*s,edge))
  }
  bulb(x,y+.212*s,d+.12*s,.144*s,.25*s,pale)
  chime(x,y-1.03*s,d+.09*s,.201*s)
 }
 function lattice(x,y,width,h){
  rect(x,y,.027,width,h,edge)
  if(!mid)return
  const rows=hi?4:2
  times(rows,j=>times(hi?4:2,i=>{
   const a=width/(hi?4:2),u=x+a*(i-(hi?1.5:.5)),b=h/rows,v=y+b*(j-(rows-1)/2)
   face(pos(u-.33*a,v,.04),pos(u,v-.394*b,.04),pos(u+.33*a,v,.04),pos(u,v+.394*b,.04),deep)
   if(hi)line(u-.362*a,v,u,v+.41*b,.054,.046,pale)
  }))
 }
 function portal(x,w){
  const mouth=w*.54,r=mouth/2
  const hDoor=u=>7.36-r+Math.sqrt(r*r-u*u)
  hall(x,w,0,12.22,mouth,7.36,terra,.821)
  if(mid){
   times(13,i=>{
    const u=(i-6)*r/7
    const top=hDoor(u)
    rect(x+u,(top+2.68)/2,-.761,.053,top-2.68,bronze)
    if(hi)loop(x+u,top-.44,-.743,r/14,.27,.037,bronze,0,PI*2,10)
   })
   for(let side of [-1,1]){
    const u=x+side*w*.438
    trim(u,4.01,.312,.201,.569,.347,iron)
    trim(u,4.21,.707,.087,.126,.46,iron)
    lathe(u,3.76,.64,[[0,.034],[.112,.192],[.551,.169],[.682,0]],bronze)
    trim(u,4.074,.829,.203,.287,.081,'f5e6ba')
   }
  }
  const y=10.34
  loop(x,y,.124,1.037,1.037,0,edge,0,2*PI,hi?40:18,.147)
  loop(x,y,.213,1.07,1.07,.19,pale,0,2*PI,hi?40:18,.106)
  chime(x,y-.46,.21,.636)
  if(mid){
   loop(x,y,.255,.86,.86,.063,stone,0,PI*2,30,.157)
   for(let i of [-1,0,1]){
    const u=x+i*1.172
    trim(u,8.98,.105,.163,1.65,.129,stone)
    herald(u,11.74,.271,.642)
    times(3,j=>trim(u,8.41+j*.287,.177,.25,.104,.119,pale))
   }
  }
 }
 function telephone(id,j,w,t){
  const court=id==='P04',akard=id==='P03'&&j===1
  const groups=court?[2,3,2]:akard?[3,2,2,2,2,2,2]:[2,2,2,2,2]
  const a=w/groups.reduce((a,b)=>a+b),h=(t-4.78)/(court?4:13),toe='9f8f7d'
  let left=0
  groups.forEach((n,i)=>{
   const span=n*a,x=left+span/2,isDoor=akard&&i===0,base=isDoor?2:0
   if(isDoor)portal(x,span)
   else{
    bay(x,span,0,4.78,span*.663,.51,3.922,toe,.242,'shop',3)
    trim(x,3.946,.118,span*.74,.22,.164,edge)
    trim(x,.433,.157,span*.724,.17,.23,edge)
    if(hi)rect(x,2.145,-.194,span*.651,.112,iron)
   }
   const gap=span*.166,cell=(span-gap*2)/n
   for(let k=base;k<(court?4:13);k++){
    const y=isDoor&&k===2?12.22:4.78+k*h,Y=4.78+(k+1)*h
    const bottom=y+.62,top=Y-.743
    for(let side of [-1,1])panel(x+side*(span-gap)/2,-gap/2,gap/2,y,Y,0,terra)
    times(n,u=>{
     const q=left+gap+(u+.5)*cell
     bay(q,cell,y,Y,cell*.754,bottom,top,terra,.198,'sash',0)
     if(k>base&&(k<=4||court))lattice(q,y,cell*.736,1.144)
     if(mid&&(k<4||k===12))rect(q,top-.44,-.157,cell*.754,.066,iron)
    })
   }
   const end=left+span
   if(i){
    trim(left,(4.78+t)/2,.191,.524,t-4.78,.21,terra)
    pair(left,4.81,court?t:21.1,pale,.245,.319)
    if(mid)for(let s of [-1,1])trim(left+s*.274,12.893,.257,.059,16.27,.27,pale)
    if(!court&&(study||i%2===1))herald(left,20.67,.31,.828)
   }
   for(let u=0;u<n;u++){
    const v=left+gap+(u+.5)*cell
    trim(v,t-.211,.202,.196,.93,.216,pale)
    if(hi&&court)chime(v,t-.517,.251,.138)
   }
   herald(left+.16,t-.126,.293,1.039)
   left=end
  })
  course(w,t-.3,.257,.183,stone)
  if(!court){
   let u=0
   for(let l=0;l<=groups.length;l++){
    const cap=l===0||l===groups.length,h=cap?1.214:l===3||l===4?.947:.561
    const v=cap?Math.max(.306,Math.min(w-.306,u)):u
    trim(v,t-.15,.213,.615,.685,.569,terra,1,true)
    trim(v,t+.154,.297,.769,.137,.711,pale,1,true)
    lathe(v,t+.218,.041,[[0,.257],[.29*h,.241],[.77*h,.105],[h,0]],stone,mid?8:4)
    if(mid)for(let s of [-1,1])trim(v+s*.222,t-.51,.281,.066,1.314,.142,pale)
    u+=groups[l]*a
   }
  }
  if(!akard)course(w,4.66,.18,.14,stone)
  else trim(w*.6,4.66,.14,w*.8,.18,.16,stone)
 }
 for(const r of entries){
  mark(r.id)
  const id=r.id.split('-')[1]
  if(r.f==='roof'||r.f==='awning'){
   m.shell(id,r.h,r.f==='awning'?bronze:name==='Bailey'?brick:edge,r.y)
   if(name==='Bailey'&&r.f==='roof'){
    const q=rings[id].p
    for(let j=0;j<q.length;j++){
     const w=wall(q[j],q[(j+1)%q.length])
     if(w<2)continue
     course(w,r.h-.194,.22,.213,stone)
     if(id!=='I01'&&w>3.66){
      const n=Math.floor(w/3.16)
      times(n,k=>{
       const x=w*(k+.5)/n
       rect(x,r.h-1.7,.018,1.43,1.56,glass)
       if(mid){
        trim(x,r.h-2.48,.097,1.56,.08,.14,stone)
        rect(x,r.h-1.7,.032,.081,1.56,iron)
       }
      })
     }
    }
   }
   if(r.f==='awning'&&mid){
    const q=rings[id].p,w=wall(q[1],q[0])
    times(10,i=>{
     const u=w*(i+.5)/10
     trim(u,r.y-.077,2.81,.104,.171,2.94,iron,1,true)
     const A=pos(u-.043,r.h,2.71),B=pos(u+.043,r.h,2.71)
     face(A,B,pos(u+.043,r.h+1.36,-.013),pos(u-.043,r.h+1.36,-.013),iron)
    })
   }
   continue
  }
  for(let i=0;i<r.t.length;i+=6){
   const top=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,r.h,z]}
   face(top(0),top(2),top(4),null,'817768')
  }
  // These outer returns were absent from Survey 26's exposed edge list.
  if(name==='Bell'&&(id==='P05'||id==='P08')){
   const q=rings[id].p
   for(const j of id==='P05'?[7,8,9]:[1]){
    const w=wall(q[j],q[j+1])
    shaft(w,.12,56.083,14,Math.max(1,Math.round(w/3.47)),terra,.41)
   }
  }
  for(const [j,[x,z,u,v,b,t,pub]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(name==='Bailey')warehouse(id,j,w,t)
   else if(name==='Allen'&&pub)office(j,w,t)
   else if(name==='Elm'&&id==='P01'&&pub)textile(w,t,j)
   else if(name==='Elm'&&id==='P02'&&pub){
    const n=7,a=w/n
    times(n,i=>times(3,k=>{
     const y=t*k/3
     bay((i+.5)*a,a,y,y+t/3,a*(k?.542:.627),k===0&&i===1?.148:y+.69,y+3.361,brick,k===0&&i===1?.834:.346,k===0?(i===1?'door':'shop'):'sash',1)
     if(mid&&k)loop((i+.5)*a,y+3.331,.081,a*.295,.341,.112,clay,0,PI,14,.092)
     trim((i+.5)*a,y+(k?.62:.556),.152,a*.693,.142,.203,stone)
     if(mid)trim((i+.5)*a,y+3.422,.081,a*.688,.127,.118,clay)
    }))
    course(w,t-.16,.291,.222,brick)
    course(w,t-.373,.124,.362,clay);course(w,t-.092,.158,.425,stone)
   }
   else if(name==='Lone'&&pub)utility(j,w,t)
   else if(name==='Bell'&&pub&&w>3)telephone(id,j,w,t)
   else if(w>2.9&&t-b>5.5){
    const n=Math.max(1,Math.round((t-b)/(name==='Bell'?3.93:3.49)))
    shaft(w,b,t,n,Math.max(1,Math.round(w/3.92)),name==='Bell'?terra:brick,.426)
    if(name==='Bell'){
     course(w,t-.146,.22,.131,stone)
     if(t>60&&w>4)times(Math.round(w/2),k=>trim((k+.5)*w/Math.round(w/2),t-.271,.154,.294,1.39,.169,pale))
    }
   }else panel(0,0,w,b,t,0,name==='Bell'?terra:brick)
   if(mid)yield null
  }
 }
 if(name==='Elm'){
  const g=new Batch()
  g.set();roofTank(g,-65,207,31.09);projectBatch(g)
  const p=i=>[g.p[i],g.p[i+1],g.p[i+2]]
  for(let i=0;i<g.p.length;i+=9){
   // The legacy cap fans end in a repeated vertex. Reject only zero area.
   const [a,b,c]=[0,3,6].map(j=>p(i+j).map(Math.fround))
   const [u,v,w]=b.map((x,k)=>x-a[k]),[l,h,r]=c.map((x,k)=>x-a[k])
   if(Math.hypot(v*r-w*h,w*l-u*r,u*h-v*l)<1e-8)continue
   const color=g.c.slice(i,i+3).map(c=>Math.round(255*c).toString(16).padStart(2,'0')).join('')
   face(p(i),p(i+3),p(i+6),null,color)
  }
 }
 return m.finish()
}


// Four shallow risers on Elm. The common parcel guard stops the player
// before the closed doors, independently of the streamed visual detail.
const elmLanding=(()=>{
 const [a,b]=SECTIONS.A1.find(r=>r.id==='A1-P01').p.slice(0,2).map(([x,z])=>metres({x,z}))
 const w=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/w,v=(b.z-a.z)/w
 return p=>{
  if(p.x< -66||p.x> -55||p.z<184||p.z>191)return 0
  const q=metres(p),x=q.x-a.x,z=q.z-a.z,d=x*v-z*u
  if(Math.abs(x*u+z*v-w/2)>1.74||d<0||d>.99)return 0
  return .025+.18*Math.min(3,Math.floor((.99-d)/.25))
 }
})()
