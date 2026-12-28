// Survey 26 in projected metres. March 1947, Main Street.
function* buildMainStreetLandmark(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,lathe,bulb,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334',terra='e2d6bf',sash='83715d'
 const {frame,leaf,fan,scroll,segment}=streetCarving(m)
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
  if(!mid&&kind==='sash'&&s>11.5){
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
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+rise*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.112,r+.15,rise+.15,.135,pale,0,PI,n,.115)

  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal=name==='Andrews'?sash:name==='DallasBank'?'574437':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=name==='DallasBank'&&s>14
  if(mid&&!reduced||door||kind==='shop'){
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
   if(mid)rect(x,(s+e)*.5,z+.02,2*r,.067,iron)
   if(hi)trim(x,s-.046,.086,2*r+.07,.092,depth+.09,stone)
  }else if(mid)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,stone)
  if(hi&&!reduced){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop')times(6,i=>{if((i+1)*(bars+1)%7)rail(l+2*r*(i+1)/7,e-.33,.03,.66)})
  }
 }
 function escape(x,b,h,n,w){
  times(n,l=>{
   const y=b+l*h
   trim(x,y,1.15,w,.126,1.19,iron,1,true)
   for(const u of [-1,1]){
    trim(x+u*(w-.08)/2,y+.478,1.117,.063,1,.083,iron,1,true)
    trim(x+u*(w-.08)/2,y+.952,1.12,.063,.057,1.14,iron,1,true)
    if(mid)for(const d of [.29,.71])trim(x+u*(w-.08)/2,y+.459,d,.04,.9,.05,iron,1,true)
    if(hi)segment([x+u*w*.435,y-.68,0],[x+u*w*.435,y,1.086],.038,.038,iron,5)
   }
   trim(x,y+.96,1.156,w,.062,.069,iron,1,true)
   if(mid)times(12,i=>rect(x+(i-5.5)*w/13,y+.5,1.146,.028,.895,iron))
   if(l===0)return
   for(const d of [.238,1.019]){
    for(const t of [0,.87])line(x-w*.474,y-h+t,x+w*.474,y+t,d,t?.052:.159,iron)
    if(mid)times(8,i=>rect(x+(i-3.5)*w*.103,y-h/2+.435+(i-3.5)*h*.103,d+.006,.035,.86,iron))
   }
   if(mid)times(15,i=>trim(x+(i-7.5)*w*.0632,y+(i-15)*h/15,1.054,w*.068,.044,.847,iron,1,true))
  })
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
 function harris(w,t,elm){
  // NR 96001015 pp 6–7. Do not interpolate a bridge across the alley.
  const c=elm?buff:stone,a=(w-1.28)/3,base=elm?4.35:4.66,top=elm?16.89:17.41
  if(study){
   retail(0,w,3.36,grey,.5,.36)
   strip(w,3.36,base,grey)
   if(!elm)face(pos(.14,3.61,0),pos(w-.14,3.61,0),pos(w-.14,2.89,1.29),pos(.14,2.89,1.29),bronze)
  }else{
   retail(0,w,3.64,c,.5,1.02)
   strip(w,3.64,base,c)
  }
  course(w,3.77,.19,.19,c)
  const dy=(top-base)/4
  for(const x of [0,w-.64])panel(x,0,.64,base,top,0,c)
  times(4,k=>{
   const b=base+k*dy,h=b+dy,s=b+(elm?.45:k===0||k===2?.76:.48),e=h-.33
   times(3,i=>{
    const x=.64+a*(i+.5),g=a-(elm?.502:.564)
    bay(x,a,b,h,g,s,e,c,.298,'sash',elm?2:3)
    if(mid)for(let j of [1,3])rect(x,s+(e-s)*j/4,-.177,g,.036,bronze)
    if(elm&&k>0){
     trim(x,b+.07,.096,g,.601,.12,edge)
     if(mid)for(const d of [-1,1]){
      const u=x+d*.315
      loop(u,b+.074,.16,.286,.218,.058,pale,0,2*PI,12,.063)
      if(hi)scroll(u,b+.064,.175,.157,d,pale)
     }
    }
    if(!elm&&(k===1||k===3)){
     trim(x,b+.074,.009,g,.792,.04,'57514b')
     if(mid){
      times(3,j=>rect(x+(j-1)*g/4,b+.074,.029,.034,.791,bronze))
      for(const d of [-1,1])rect(x,b+.074+d*.132,.031,g,.036,bronze)
     }
    }
   })
  })
  times(4,i=>{
   const x=.64+i*a,outer=!i||i===3
   if(elm){
    const u=x+(outer?(i?.189:-.189):0)
    trim(u,(base+top)/2,.173,outer?.65:.242,top-base,.191,c)
    trim(u,base,.268,outer?.749:.332,.4,.28,stone)
    if(mid){
     trim(u,base+.269,.326,outer?.831:.4,.126,.33,pale)
     if(!outer)loop(u,base-.178,.32,.19,.281,.065,pale,0,PI*2,14,.082)
    }
   }else{
    const b=base-.11,e=base+dy*2+.09
    trim(x,(b+e)/2,.146,.303,e-b,.163,c)
    if(mid)times(4,j=>trim(x+(j-1.5)*.072,(b+e)/2,.185,.038,e-b-.11,.05,edge))
   }
  })
  strip(w,top,t,c)
  if(elm){
   times(10,j=>{
    const x=.53+(j+.5)*(w-1.06)/10
    if(mid)loop(x,17.07,.168,.29,.32,.087,pale,0,PI,10,.18)
    trim(x,17.65,.285,.21,.244,.297,c)
   })
   course(w,17.86,.188,.349,pale)
  course(w,17.648,.088,.212,edge)
   face(pos(0,17.96,.35),pos(w,17.96,.35),pos(w,t,-.22),pos(0,t,-.22),deep)
   for(const x of [.295,w-.295])lathe(x,16.71,.11,[[0,.16],[.39,.352],[1.469,.352],[1.55,.4],[1.65,.4],[1.74,.29],[2.08,.13],[2.19,0]],c,hi?12:7)
  }else{
   for(const y of [4.176,base+dy*2+.245]){
    trim(w/2,y,.112,w-.65,.58,.12,c)
    times(3,i=>{
     const x=.64+(i+.5)*a
     if(mid)fan(x,y-.23,.169,.64,.47,7,pale)
     if(hi)for(const d of [-1,1]){leaf(x+d*.2,y-.17,.205,d*.98,.55,.12,.078,c);scroll(x+d*.574,y+.004,.208,.158,d,pale)}
    })
   }
   times(13,i=>loop(.39+(i+.5)*(w-.78)/13,4.408,.196,.222,.205,.055,pale,0,PI,hi?12:6,.088))
   for(const x of [.366,w-.366]){
    trim(x,4.096,.21,.647,.62,.226,stone)
    if(mid){
     for(const d of [-1,1]){
      face(pos(x,4.132,.33),pos(x+d*.3,4.34,.225),pos(x+d*.266,4.015,.236),pos(x,3.92,.31),pale)
      if(hi)times(3,k=>line(x+d*.078,4.136-k*.071,x+d*.244,4.276-k*.109,.304,.028,edge))
     }
     bulb(x,4.06,.3,.101,.232,c)
    }
   }
   course(w,t-.15,.165,.145,pale)
   times(mid?32:16,i=>{const v=w/(mid?32:16);for(const d of [-1,1])line((i+.5)*v,t-.269,(i+.5+d*.5)*v,t-.429,.084,.052,edge)})
   if(hi)for(let y=4.82;y<17.8;y+=.54)for(const x of [.32,w-.32])rect(x,y,.013,.636,.014,edge)
  }
 }
 function andrews(w,t,front){
  // Bell c.1946 and DPL PA76-1/11219.1 (1952). Shops occupy unequal bays.
  const c='ac8464',n=front?10:13,a=w/n
  const shops=front?[.301,.264,.104,.331]:[.225,.214,.191,.37]
  let off=0
  shops.forEach((f,i)=>{
   const width=f*w,x=off+width/2
   if(width<2.6)bay(x,width,.12,3.19,width-.21,.135,3.06,iron,1.046,'door',1)
   else retail(off,width,3.19,bronze,i%2?.44:.53,.989)
   if(width<2.6)trim(x,.142,.061,width-.225,.047,1.128,stone,1,true)
   trim(x,3.65,.175,width-.012,.916,.225,i%2?'474241':blue)
   if(front&&i===3)m.title('ELKO',x,3.762,.206,width*.646,.464,pale)
   if(front&&i===1)m.title('RAGIR',x,3.69,.205,width*.73,.46,pale)
   if(!study&&front&&i===2)m.title('C C',x,3.66,.215,width*.72,.398,pale)
   if(study&&front&&!i)m.title('TRAVIS CLUB',x,3.68,.213,width*.69,.4,pale,{V:'003660'})
   if(front&&i===3){
    m.title('CAMERA STORES',x,3.31,.217,width*.712,.131,cream)
    if(hi)for(const f of [-1,1])times(3,j=>rect(x+f*width*.409,3.488+j*.14,.204,width*.139,.034,cream))
   }
   if(mid){
    trim(off+.079,1.65,.103,.158,3.06,.157,iron)
    trim(off+.079,2.994,.176,.246,.178,.183,bronze)
   }
   off+=width
  })
  course(w,4.146,.128,.235,stone)
  for(let k=0;k<3;k++){
   const b=4.11+k*3.026
   times(n,i=>{
    const x=(i+.5)*a
    bay(x,a,b,b+3.026,a*.582,b+.51,b+2.506,c,.216,'sash',0)
    if(mid){
     trim(x,b+.403,.121,a*.66,.145,.153,stone)
     trim(x,b+2.597,.088,a*.67,.165,.108,buff)
     if(hi)times(3,j=>rect(x,b+2.74+j*.121,.014,a*.67,.016,edge))
    }
   })
  }
  strip(w,13.188,t,c)
  for(let i=0;i<=n;i++){
   const x=i*a
   trim(x,9.12,.206,.276,9.74,.233,c)
   if(mid){
    trim(x,13.878,.256,.369,.289,.275,buff)
    trim(x,4.408,.25,.41,.338,.259,buff)
    trim(x,9.14,.259,.128,9.102,.063,c)
   }
  }
  course(w,13.29,.118,.223,stone);trimTop(w,t,stone)
  course(w,13.163,.095,.138,edge)
  if(hi)times(n,i=>frame((i+.5)*a,13.814,.022,a*.785,.68,.058,.052,putty))
 }


 function carson(w,t){
  // D08, sheet 12, block 125. Two pairs of retail spaces flank 2013.
  // Use the plan's relative widths for the tile partitions.
  const unit=w/310,l=117*unit,door=73*unit,r=w-l-door
  retail(0,l*.62,3.737,clay,.37,.71)
  retail(l*.62,l*.38,3.737,clay,.58,.62)
  retail(l+door,r*.404,3.737,brick,.39,.67)
  retail(l+door+r*.404,r*.596,3.737,brick,.62,.66)
  bay(l+door/2,door,.12,3.737,door-.78,.129,3.5,stone,1.391,'door',3)
  trim(l+door/2,3.542,.093,door-.711,.121,1.49,edge,1,true)
  for(const s of [-1,1]){
   const a=l+door/2+s*(door/2-.238)
   trim(a,1.96,.164,.349,3.68,.18,stone)
   trim(a,.476,.239,.469,.709,.267,edge)
   trim(a,3.512,.213,.44,.295,.22,buff)
  }
  strip(w,3.737,4.34,brick)
  course(w,4.292,.187,.162,buff)
  course(w,4.166,.065,.127,edge)
  for(let i=1;i<4;i++){
   const b=4.34+(i-1)*3.174
   windowRow(w,b,b+3.174,12,brick,.512,0)
   if(mid)times(12,j=>{
    const x=(j+.5)*w/12
    trim(x,b+2.79,.081,w/18,.167,.091,clay)
    if(hi)times(9,k=>rect(x+(k-4)*.133,b+2.79,.091,.019,.163,grey))
   })
  }
  strip(w,13.862,t,brick);trimTop(w,t,buff)
 }
 function awning(x,y,w){
  const n=hi?13:7
  times(n,i=>{
   const u=x-w*.5+i*w/n,v=u+w/n,c=i%2?'715d49':cream
   face(pos(u,y,.016),pos(v,y,.016),pos(v,y-.814,.773),pos(u,y-.814,.773),c)
   rect((u+v)/2,y-.892,.774,w/n,.156,c)
  })
  for(const d of [-1,1]){
   const a=x+d*w/2
   face(pos(a,y,.012),pos(a,y-.812,.772),pos(a,y-.812,.012),null,cream,.69)
   if(mid)segment([a,y-1.03,0],[a,y-.83,.77],.019,.019,iron,4)
  }
 }
 function books(w,t,j,base,id){
  if(id==='P04'&&j===2){
   retail(0,w,4.03,bronze,.5,1.211)
   strip(w,4.03,5.05,putty)
   trim(w/2,4.06,.49,w,.14,.52,bronze,1,true)
   for(let i=0;i<4;i++){
    const b=5.05+i*3.213
    windowRow(w,b,b+3.213,5,putty,.613,1)
    times(5,k=>trim(w*(k+.5)/5,b+.305,.021,w*.121,.57,.053,grey))
   }
   times(6,k=>trim(.18+(w-.36)*k/5,11.488,.186,k===0||k===5?.36:.508,12.914,.196,cream))
   strip(w,17.902,t,putty)
   course(w,t-.147,.25,.126,cream)
  }else if(id==='P04'&&j===4){
   // Main Street cars obscure the lower openings. D81 fixes the awning row.
   strip(w,base,5.2,putty)
   for(let i=0;i<4;i++){
    const b=5.2+i*3.19
    let a=w/9
    times(9,k=>{
     const x=a*(k+.5)
     if(i===3&&k!==1||i===2&&[0,3,6,8].includes(k)||i===1&&k===3){
      bay(x,a,b,b+3.19,1.279,b+.674,b+2.253,putty,.16,'sash',1)
      if(!study||i>1)awning(x,b+2.3,1.445)
     }else panel(x,-a/2,a/2,b,b+3.19,0,putty)
    })
   }
   strip(w,17.96,t,putty)
   wall([1129.62,69.47],[1129.71,53.89])
   const n=4,x=5.04,a=2.37
   for(let k=0;k<n+1;k++){
    const u=x+(k-2)*a
    trim(u,22.17,.031,.094,6,.12,iron,1,true)
    trim(u,19.293,.131,.394,.255,.39,iron,1,true)
    if(mid)segment([u,19.214,-2.61],[u,23.91,0],.048,.047,iron,5)
    if(k<n)line(u,19.28,u+a,22.05,.018,.056,iron)
    if(mid&&k<n)line(u,22.05,u+a,19.28,-.048,.052,iron)
   }
   for(const y of [21.91,23.26,23.68,25.11])trim(x,y,.086,9.58,.074,.129,iron,1,true)
   for(const [word,y,h,v] of [['COKESBURY',24.38,1.028,9.28],['BOOKS',22.59,.888,5.69]]){
    trim(x,y,.136,9.48,h+.306,.084,cream,1,true)
    m.title(word,x,y,.153,v,h,iron)
   }
  }else if(id==='P04'&&j===5||id==='P05'&&!j){
   strip(w,base,4.12,grey)
   for(let i=0;i<rCount(id);i++){
    const b=4.12+i*(t-4.12)/rCount(id)
    windowRow(w,b,b+(t-4.12)/rCount(id),id==='P04'?3:2,putty,.51,1)
   }
  }else strip(w,base,t,putty)
  function rCount(part){return part==='P04'?4:5}
 }

 // D201 pp 3–7 and plate 22. Main tower only. The Commerce annex
 // belongs to another inventory record. Retain the pre-stripping surround.
 function tracery(x,y,w,h,d){
  const a=w*.365
  if(mid){
   trim(x,y,d,w-.048,h,.09,edge,.82)
   for(const s of [-1,1]){
    const u=x+s*a*.54
    trim(u,y-h*.19,d+.05,.064,h*.58,.068,pale)
    loop(u,y+.083*h,d+.059,a*.48,.16*h,.056,stone,0,PI,hi?12:6,.06)
   }
   for(const s of [0,1,2,3]){
    const f=s*PI/2
    loop(x+.122*cos(f),y+h*.31+.108*sin(f),d+.063,.119,.124,.039,pale,0,PI*2,hi?10:5,.062)
   }
  }else rect(x,y,d,w*.78,h*.81,edge)
 }
 function spire(x,y,d,r,h){
  lathe(x,y,d,[[0,r],[.24*h,r],[.27*h,r*1.32],[.34*h,r*1.32],[.38*h,r*.78],[.8*h,r*.189],[h,0]],stone,hi?8:5)
  if(hi){
   for(const f of [-1,1])for(let j=0;j<3;j++)bulb(x+f*r*(.72-.14*j),y+h*(.425+.12*j),d,r*.274,h*.117,pale)
  }
 }
 function bank(w,t){
  const x=w/2,r=2.069,s=5.448,a=w*.217,side=(w-2*a)/2
  for(const sign of [-1,1]){
   const u=x+sign*(a+side/2)
   if(sign===-1)bay(u,side,.12,4.419,side*.718,.49,3.895,stone,.512,'shop',1)
   else bay(u,side,.12,4.419,side*.649,.132,3.775,stone,1.114,'door',1)
   for(const j of [-1,1])bay(u+j*side*.25,side/2,4.419,8.94,1.084,5.05,7.695,stone,.229,'shop',1)
   trim(u,4.219,.193,side*.783,.289,.231,pale)
   for(const j of [-1,1]){
    trim(u+j*side*.436,.587,.104,.485,.95,.125,grey)
    if(mid&&!study)trim(u+j*side*.403,2.334,.066,.154,3.538,.114,edge)
   }
   if(hi)for(let j=1;j<14;j++)for(const f of [-1,1])rect(u+f*side*.446,.161+j*.596,.012,.393,.014,edge)
  }
  bay(x,a*2,.12,8.94,2*r,.135,s+r,stone,1.422,'arch',3)
  if(mid){
    loop(x,s,-1.22,r-.077,r-.077,.093,bronze,0,PI,hi?36:16,.189)
    for(const f of [-1,1])trim(x+f*(r-.077),s*.5+.077,-1.22,.093,s-.146,.193,bronze,1,true)
  }
  const bronzeTone='53483c'
  for(const u of [-1,1]){
   trim(x+u*(r+.17),s*.5+.073,.19,.294,s-.125,.235,stone)
   trim(x+u*(r+.17),.608,.257,.434,.975,.305,grey)
   if(!study)trim(x+u*(r+.41),s*.5+.073,.11,.158,s-.125,.123,pale)
   trim(x+u*(r+.247),s-.091,.292,.606,.25,.32,pale)
   trim(x+u*1.197,1.45,-1.17,.071,2.618,.09,bronzeTone)
   trim(x+u*.102,1.281,-1.043,.048,.611,.149,gold)
   trim(x+u*1.553,.384,-1.159,.779,.48,.11,bronzeTone)
   trim(x+u*.598,.325,-1.131,1.147,.364,.115,bronzeTone)
  }
  for(const [v,b] of [[2.745,.17],[3.414,.59],[5.439,.18]])trim(x,v,-1.068,2*r,b,.174,bronzeTone)
  if(mid){
   times(10,i=>{const u=x+(i-4.5)*.405;frame(u,3.409,-1.047,.345,.477,.037,.039,gold)})
   for(const sign of [-1,1])for(const h of [1.25,1.61])trim(x+sign*.602,h,-1.119,1.17,.045,.094,bronzeTone)
   times(9,i=>line(x,s,x+r*cos((i+1)*PI/10),s+r*sin((i+1)*PI/10),-1.157,.049,bronzeTone))
   if(!study){
    for(const [rad,d] of [[r+.327,.18],[r+.567,.106],[r+.695,.066]])loop(x,s,d,rad,rad,.111,pale,0,PI,hi?36:16,d+.008)
    times(21,i=>{
     const f=PI*(i+.5)/21
     line(x+(r+.156)*cos(f),s+(r+.156)*sin(f),x+(r+.649)*cos(f),s+(r+.649)*sin(f),.199,.023,edge)
     if(hi)loop(x+(r+.399)*cos(f),s+(r+.399)*sin(f),.201,.081,.084,.04,stone,0,2*PI,9,.045)
    })
   }
  }
  if(!study){
   if(mid){
    for(const u of [-1,1]){
     const z=x+u*(r+.169)
     trim(z,5.31,.321,.598,.128,.364,pale)
     for(let j=0;j<7;j++)rect(z,1.421+j*.555,.203,.306,.019,deep)
     if(hi)for(const f of [-1,1]){
      trim(z+f*.078,3.184,.231,.045,3.986,.066,stone)
      for(let k=0;k<6;k++)line(x+u*(k+.21)*.33,3.779,x+u*(k+.21)*.33+f*.103,4.966,-1.176,.019,bronzeTone)
     }
     // Narrow iron railing over each secondary opening.
     const v=x+u*(a+side/2)
     trim(v,5.063,.258,side*.77,.103,.268,bronzeTone,1,true)
     trim(v,5.711,.246,side*.771,.061,.053,bronzeTone,1,true)
     times(11,i=>trim(v+(i-5)*side*.074,5.392,.241,.033,.637,.039,bronzeTone,1,true))
    }
    times(5,j=>loop(x,s,-.165-j*.216,r+.004,r+.004,.037,bronzeTone,0,PI,hi?28:12,.037))
    if(hi)for(let j=0;j<14;j++){
     const ang=(j+.5)*PI/14
     trim(x+r*.901*cos(ang),s+r*.901*sin(ang),-1.17,.078,.078,.082,gold)
    }
   }
  }
  // Four central lights between two outer pairs. Retain the 15th-floor arches.
  const groups=[[0,side,2],[side,a*2,4],[w-side,side,2]]
  for(const [start,width,n] of groups){
   const pitch=(width-.748)/n
   for(const q of [start,start+width-.374])panel(q,0,.374,8.94,t,0,stone)
   times(n,i=>{
    const u=start+.374+pitch*(i+.5)
    stripCell(8.94,10.18)
    function stripCell(b,h){panel(u,-pitch/2,pitch/2,b,h,0,stone)}
    if(!study)tracery(u,9.524,pitch,1.089,.15)
    bay(u,pitch,10.18,13.394,pitch*.768,10.58,12.823,stone,.312,n===4&&!study?'arch':'shop',1)
    const step=(44.95-13.394)/11
    times(11,k=>{
     const b=13.394+k*step
     bay(u,pitch,b,b+step,pitch*.729,b+.289,b+step-.428,putty,.188,'sash',0)
     if(mid)trim(u,b+.012,.039,pitch*.761,.522,.053,edge)
    })
    bay(u,pitch,44.95,48.348,pitch*.718,45.217,47.931,stone,.373,'arch',0)
    if(mid){
     const rad=pitch*.359
     loop(u,47.931-rad,.181,rad+.037,rad+.037,.068,edge,0,PI,hi?22:10,.195)
     for(const f of [-1,1])trim(u+f*(rad+.037),(45.217+47.931-rad)/2,.181,.068,2.714-rad,.194,edge)
    }
    stripCell(48.348,t)
    for(const y of [49.389,51.21,53.118])tracery(u,y,pitch,1.666,.242)
    if(n===4){
     bay(u,pitch,t,57.912,pitch*.744,54.793,57.151,stone,.195,'arch',0)
     if(mid)loop(u,56.749,.172,pitch*.525,.622,.104,pale,0,PI,12,.155)
    }
   })
   for(let i=1;i<n;i++)trim(start+.374+pitch*i,30.41,.122,.186,34.056,.134,stone)
  }
  course(w,8.997,.254,study?.186:.612,stone)
  course(w,13.341,.236,.326,pale)
  course(w,44.925,.218,.241,stone)
  course(w,t-.172,.288,.548,stone)
  if(!study){
   trim(x,10.056,.644,w,.161,.653,pale)
   times(28,i=>{
    const u=w*(i+.5)/28
    trim(u,9.565,.602,.081,.916,.123,stone)
    if(mid)lathe(u,8.45,.44,[[0,.043],[.29,.149],[.371,.188],[.485,.188]],buff,6)
   })
  }
  for(const [v,h,T,C] of [[8.897,.236,.786,edge],[9.096,.163,.911,stone],[9.613,.885,.734,stone],[10.086,.149,1.017,pale],[13.105,.185,.534,edge],[13.262,.195,.685,pale]])
    trim(x,v,T,2*a+.421,h,T+.025,C,1,true)
  times(5,i=>{
    const u=x+(i-2)*(2*a-.768)/4
    lathe(u,8.041,.554,[[0,.051],[.283,.127],[.371,.183],[.549,.204],[.719,.307],[.864,.309]],stone,hi?10:6)
    trim(u,8.726,.869,.567,.293,.859,pale)
    trim(u,11.621,.485,.242,2.959,.499,stone)
    trim(u,12.856,.552,.429,.271,.57,pale)
    if(mid){
     trim(u,11.516,.568,.097,2.739,.17,pale)
     spire(u,12.935,.328,.163,.923)
     trim(u,9.57,.91,.252,.921,.199,pale)
    }
    if(i<4){
      const cx=u+(2*a-.768)/8
      if(mid)tracery(cx,9.577,(2*a-.768)/4,.778,.824)
      for(let v of [9.281,9.845])trim(cx,v,.813,(2*a-.76)/4,.058,.101,edge)
    }
  })
  for(const y of [48.407,53.994])course(w,y,.144,.442,pale)
  if(mid)times(5,i=>{
    const u=x+(i-2)*(2*a-.737)/4
    trim(u,51.178,.367,.144,5.277,.378,stone)
    trim(u,53.809,.434,.336,.247,.453,pale)
    spire(u,53.928,.182,.137,.847)
  })
  for(const [u,inner] of [[.278,false],[side,true],[w-side,true],[w-.278,false]]){
   const end=inner?58.26:t
   trim(u,(end+10.367)/2,.283,.51,end-10.367,.298,stone)
   if(mid){
    trim(u,(end+10.282)/2,.383,.177,end-10.282,.115,pale)
    trim(u,13.045,.43,.677,.366,.441,stone)
    lathe(u,9.604,.192,[[0,.052],[.412,.176],[.604,.311],[.831,.311]],stone,7)
   }
   spire(u,end-.155,.115,.285,inner?1.878:1.498)
   if(mid)for(const f of [-1,1])spire(u+f*.261,end-.096,.113,.093,.765)
  }
  for(const sign of [-1,1])panel(x+sign*(a-.187),-.187,.187,t,57.912,0,stone)
  // Gable has a rear, pitched returns and two moulded rakes.
  const tip=61.764,g=57.912
  for(const d of [0,-.619])face(pos(x-a,g,d),pos(x+a,g,d),pos(x,tip,d),null,stone)
  for(const f of [-1,1]){
   face(pos(x+f*a,g,0),pos(x,tip,0),pos(x,tip,-.619),pos(x+f*a,g,-.619),pale)
   line(x+f*a,g,x,tip,.163,.225,pale)
   if(mid){
    times(6,k=>{const u=(k+.51)/6;trim(x+f*a*u,g+(tip-g)*(1-u)*.47,.079,.132,(tip-g)*(1-u)*.94,.09,edge)})
    spire(x+f*a*.56,g+(tip-g)*.44-.216,.012,.122,1.202)
   }
  }
  spire(x,tip-.16,0,.242,1.543)
  // Covered equipment room sits behind the relief on the back of the gable.
  trim(x,(t+g)/2,-.071,2*a,g-t,5.704,grey,1,true)
  trim(x,g+.065,-.021,2*a+.134,.138,5.87,stone,1,true)
 }

 for(const r of entries){
  const id=r.id.split('-')[1]
  if(id==='I82'||id==='X03')continue
  mark(r.id)
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,r.h,z]}
   face(at(0),at(2),at(4),null,'817768')
  }
  // Exports must retain covered party walls. Inset the hidden surface
  // two centimetres where the survey culled it against another structure.
  if(id==='P12'&&name==='Harris'||id==='R06'){
   const q=rings[id].p,w=wall(q[3],q[0])
   rect(w/2,(r.h+.12)/2,-.02,w,r.h-.12,brick,1,-2)
  }
  for(const [j,[x,z,u,v,b,t]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(b>.121&&!(id==='P05'&&j>1)&&!(id==='R06'&&!j)&&!(id==='R09'&&j===2)){
    rect(w/2,(b+.12)/2,-.02,w,b-.12,name==='DallasBank'?grey:brick,1,-2)
   }
   if(name==='Harris'){
    if(id==='P02'&&j===1||id==='P12'&&!j)harris(w,t,id==='P02')
    else if(id==='P12'||id==='R06'&&j===1){
     strip(w,b,15.1,brick)
     windowRow(w,15.1,t,Math.round(w/3.2),brick,.454,1)
    }else strip(w,b,t,brick)
   }else if(name==='Andrews'){
    if(j===1||j===2)andrews(w,t,j===2)
    else if(!j||j===4){
     strip(w,b,4.11,brick)
     times(3,k=>windowRow(w,4.11+k*3.18,7.29+k*3.18,Math.round(w/2.6),brick))
     strip(w,13.65,t,brick)
    }else strip(w,b,t,brick)
   }else if(name==='Carson'){
    if(!j)carson(w,t)
    else if(j===2){
     times(4,k=>windowRow(w,.12+k*3.6275,.12+(k+1)*3.6275,10,brick,.481,0))
     const A=rings.X03.p
     const f=Math.hypot(A[3][0]-pt([x,z])[0],A[3][1]-pt([x,z])[1])+.75
     mark('B11-X03')
     escape(f,3.581,3.585,3,1.578)
     for(const d of [-1,1])trim(f+d*.248,12.363,.31,.045,3.741,.054,iron,1,true)
     times(11,k=>trim(f,10.706+.314*k,.326,.55,.033,.037,iron,1,true))
    }else strip(w,b,t,brick)
   }else if(name==='Cokesbury')books(w,t,j,b,id)
   else if(j===2)bank(w,t)
   else if(j&&w>8){
    // Neighbouring roofs conceal parts of the flank. Lower walls stay solid.
    const start=13.394,count=Math.round(w/2.411),step=(48.348-start)/12
    strip(w,b,start,grey)
    times(12,k=>windowRow(w,start+step*k,start+step*(k+1),count,grey,.491,study?0:1))
    strip(w,48.348,t,grey);trimTop(w,t,stone)
   }else strip(w,b,t,grey)
   // Low coping around the flat roofs. Retain stepped party-wall heights.
   if(w>1.1&&t===r.h&&name!=='DallasBank'&&name!=='Andrews'&&!(name==='Carson'&&!j)&&!(name==='Harris'&&(id==='P12'&&!j||id==='P02'&&j===1))){
    wall(pt([x,z]),pt([u,v]))
    trim(w/2,t-.091,.052,w,.182,.268,name==='Carson'?buff:edge,1,true)
   }
   if(mid)yield null
  }
  if(name==='Andrews'){
   m.blank(679.71,58.16,3.741,4.576,r.h+2.52,grey,r.h)
   m.blank(679.59,58.027,3.98,4.824,r.h+2.668,buff,r.h+2.52)
   wall([684,55],[685,55])
   trim(5,14.82,-2.155,2.317,.401,3.181,edge,1,true)
   for(const f of [-1,1]){
    face(pos(5,15.614,-2.155),pos(5+f*1.156,15.017,-2.155),pos(5+f*1.156,15.017,-5.335),pos(5,15.614,-5.335),glass)
    if(mid)times(6,j=>segment([5,15.645,-2.16-j*.627],[5+f*1.155,15.031,-2.16-j*.627],.04,.04,bronze,4))
   }
   for(const d of [-2.155,-5.335])face(pos(3.845,15.017,d),pos(6.155,15.017,d),pos(5,15.614,d),null,edge)
   for(const [x,d] of [[1,-12],[1,-4],[8,-14],[11,-6],[10,3]])lathe(x,r.h,d,[[0,.16],[.528,.16],[.528,.35],[.61,.35],[.761,0]],grey,hi?12:6)
  }
  if(name==='Harris'&&id==='R09')m.blank(730.114,129.73,4.251,4.193,24.778,grey,r.h)
 }
 return m.finish()
}
