// Survey 26 in projected metres. March 1947, Wood, Theatre Row, Harwood, Jackson and Commerce.
function* buildExchangeRowLandmark(name,entries,level,study=false){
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
  const metal=name==='Thomas'?sash:name==='Perkins'?'574437':name==='Paramount'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Perkins'||name==='Thomas')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Paramount'?.084:name==='Thomas'?.081:.048,spring-s))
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
 // Wood Street. Narrow concrete frame with brick curtain walls and a slot beside 1316.
 function thomas(w,j,h){
  if(j===0){strip(w,.12,h,clay);return}
  const front=j===2,a=front?4.65:4.41
  if(front){
   retail(0,w*.632,a,buff,.48,.956)
   retail(w*.632,w*.368,a,putty,.5,1.237)
   for(const x of [.25,w*.632,w-.25]){
    ledge(x,.44,2.34,4.36,.173,stone)
    ledge(x,.53,.53,.79,.207,grey)
    ledge(x,.57,4.28,.22,.241,pale)
    if(hi)times(8,i=>rect(x,.95+i*.401,.179,.443,.017,edge))
   }
   course(w,a-.09,.27,.255,terra)
  }else if(j===4){
   bay(w*.25,w*.5,.12,a,2.61,.128,3.45,clay,.31,'door')
   panel(w*.5,0,w*.5,.12,a,0,clay)
  }else strip(w,.12,a,brick)
  const top=h-.693,dy=(top-a)/7
  times(7,k=>{
   const b=a+dy*k
   if(front){
    times(3,i=>{
     const span=w/3
     for(const side of [-1,1]){
      const x=(i+.5)*span+side*.85
      bay(x,1.7,b,b+dy,1.43,b+.68,b+dy-.44,brick,.218,'sash',0)
      if(hi)rect(x,b+dy-.877,-.181,1.416,.047,sash)
     }
     for(const s of [-1,1])panel((i+.5)*span+s*(1.7+span/2)/2,-(span/2-1.7)/2,(span/2-1.7)/2,b,b+dy,0,brick)
     if(mid)ledge((i+.5)*span,3.37,b+.518,.143,.15,buff)
    })
   }else if(j===3&&k===0)strip(w,b,b+dy,brick)
   else windowRow(w,b,b+dy,[0,11,0,14,4,3][j],brick,j===4?.5:.39,0)
  })
  strip(w,top,h,brick)
  if(front){
   times(4,i=>ledge(.29+i*(w-.58)/3,.578,(a+h-.49)/2,h-.49-a,.106,brick))
   course(w,a+dy,.141,.151,stone)
   course(w,top,.219,.186,stone)
   course(w,top-.183,.088,.135,edge)
  }
  trimTop(w,h,putty)
 }
 // 412 Harwood. The pale concrete grid divides three groups of three steel windows.
 function paramount(w,j,id,b,t){
  const front=id==='P04'&&j===3,concrete=study?'c6c4c0':'d3c8b4'
  if(front){
   const pier=.597,a=(w-pier)/3
   times(3,i=>{
    const l=pier/2+a*i,x=l+a/2
    if(i===0)retail(l,a,3.63,clay,.263,1.147)
    else bay(x,a,.12,3.63,a-.56,.463,3.441,brick,.431,'shop',3)
    ledge(x,a-.366,3.544,.146,.119,stone)
    for(const y of [3.63,6.89]){
     const s=y+(y<6?.813:1.12),e=s+1.91
     times(3,k=>{
      const X=x+(k-1)*(a-pier-1.034)/2,width=1.034
      bay(X,width,y,y+3.26,width-.082,s,e,brick,.114,'sash',2)
      if(mid)for(const f of [.25,.75])rect(X,s+1.91*f,-.083,width-.082,.033,iron)
      if(hi)for(const f of [-1,1])trim(X+f*.474,s+.955,-.049,.042,1.938,.072,iron)
     })
     const gap=(a-pier-3*1.034)/2
     for(const f of [-1,1]){
      panel(x+f*(.517+gap/2),-gap/2,gap/2,y,y+3.26,0,brick)
      panel(x+f*(a/2-pier/4),-pier/4,pier/4,y,y+3.26,0,concrete)
     }
    }
    panel(l,0,a,10.15,t,0,brick)
   })
   for(const side of [0,w-pier/2])panel(side,0,pier/2,.12,t,0,concrete)
   times(4,i=>ledge(pier/2+a*i,pier,(t+.12)/2,t-.12,.145,concrete))
   for(const y of [3.63,6.89,10.15])course(w,y,.415,.128,concrete)
   course(w,t-.061,.122,.167,concrete)
   if(mid)times(3,i=>ledge(pier/2+a*(i+.5),a-pier-.025,.292,.312,.063,clay))
   return
  }
  if(id==='P04'&&j===0){
   strip(w,b,t,study?'e4ddd2':brick)
   for(const x of [.27,w-.27])ledge(x,.532,(t+b)/2,t-b,.124,concrete)
   if(mid)for(const y of [3.63,6.89])course(w,y,.169,.096,concrete)
  }else if(id==='P05'&&j===0){
   bay(1.6,3.2,b,3.8,1.763,.13,2.991,brick,.398,'door')
   panel(3.2,0,w-3.2,b,3.8,0,brick)
   strip(w,3.8,t,brick)
   times(3,i=>ledge(3.32+i*2.17,.33,3.822,7.392,.126,clay))
   course(w,3.89,.21,.118,concrete)
  }else if(id==='P06'&&j===0){
   for(let k=0;k<3;k++)windowRow(w,b+k*(t-b)/3,b+(k+1)*(t-b)/3,2,brick,.485,1)
  }else strip(w,b,t,clay)
  trimTop(w,t,concrete)
 }
 // Jackson loading canopies and roof structures remain separate survey entries.
 function perkins(w,j,h){
  const long=!(j%2),n=long?6:5,span=w/n,base=4.505
  times(n,i=>{
   const x=span*(i+.5)
   if(j===2&&i===2)retail(i*span,span,base,stone,.177+.5,1.182)
   else if(j===2||j===1&&i>=3)bay(x,span,.12,base,span-.749,.627,3.67,brick,.367,'shop',3)
   else {
    bay(x,span,.12,base,span-1.012,.787,3.662,clay,.36,'shop',2)
    ledge(x,span-.815,.733,.138,.267,grey)
   }
   if(mid)ledge(x,span-.155,3.758,.172,.168,grey)
  })
  const dy=(h-.521-base)/9
  times(9,k=>{
   const b=base+k*dy
   times(n,i=>{
    const x=(i+.5)*span
    if(j===0){
     if(i===2||i===4&&k%3===1)bay(x,span,b,b+dy,i===2?2.65:1.1,b+.78,b+dy-.51,clay,.169,'sash',i===2?1:0)
     else panel(x,-span/2,span/2,b,b+dy,0,clay)
    }else{
     bay(x,span,b,b+dy,span-1.11,b+.715,b+dy-.37,brick,.205,'sash',3)
     if(hi)for(const y of [b+1.296,b+dy-.862])rect(x,y,-.168,span-1.11,.037,iron)
    }
   })
   if(j===0||k<2||k===8)course(w,b,.181,.142,buff)
   else if(mid)course(w,b,.092,.081,clay)
  })
  strip(w,h-.521,h,clay)
  times(n+1,i=>{
   const x=.255+(w-.51)*i/n
   ledge(x,.558,h/2,h-.261,.139,j===0?clay:brick)
   ledge(x,.526,2.046,3.76,.164,grey)
   if(hi)for(const s of [-1,1])ledge(x+s*.166, .066,2.157,3.14,.187,edge)
  })
  trimTop(w,h,buff)
  if(j===2){
   // Facing Jackson. Period lettering is confined to the separate photographic study.
   const x=w/2
   times(7,i=>{
    const X=x-12+i*4
    trim(X,h+1.033,-.329,.119,2.143,.12,iron,1,true)
    if(mid)segment([X,h+1.794,-.378],[X+.009,h,-1.76],.044,.044,iron)
   })
   for(const y of [h+.302,h+1.996])trim(x,y,-.269,24.23,.117,.117,iron,1,true)
   if(study){
    trim(x,h+1.154,-.203,24,1.72,.079,iron,1,true)
    m.title('PERKINS DRY GOODS COMPANY',x,h+1.154,-.171,23.18,1.079,cream,{Y:'003360 3336'})
   }
  }
 }
 // The playable shop occupies the inside corner of this L. Keep its cutaway independent.
 function record(w,j,h){
  if(j===1){
   bay(w*.212,w*.424,.12,h,w*.424-.36,.584,3.396,putty,.349,'shop',4)
   retail(w*.424,w*.576,h,putty,.67,.94)
   ledge(w*.212,w*.424-.135,.355,.415,.089,bronze)
   course(w,3.64,.198,.128,stone)
   course(w,3.509,.061,.151,edge)
  }else if(j===4)retail(0,w,h,buff,.491,.943)
  else strip(w,.12,h,clay)
  if(j>0&&j<5)trimTop(w,h,stone)
  if(j!==4)return
  const [a,,,b,c,d]=rings.P11.p
  const corners=[c,d,a,[a[0],c[1]+(b[1]-c[1])*(a[0]-c[0])/(b[0]-c[0])]],top=8.534
  for(let k=0;k<4;k++){
   const a=wall(corners[k],corners[(k+1)%4])
   if(k===0)windowRow(a,h,top,2,brick,.618,0)
   else strip(a,h,top,brick)
   trimTop(a,top,buff)
  }
  face(...corners.map(([x,z])=>[x,top,z]),grey)
 }

 // The marquee returns, blade and tower each need an independent drawing plane.
 function palace(w,j,id,h){
  const finish='e8dac4',red='662432',letters='ffe8a6',roof='854634'
  m.illuminate(letters,'fff0c7','fc9963')
  if(id==='P16'){
   if(j===2){
    const n=7,span=w/n
    times(n,i=>{
     const x=(i+.5)*span
     if(i===6||i===0||i===1)retail(i*span,span,4.069,buff,.5,.627)
     else bay(x,span,.12,4.069,2.049,.132,3.158,brick,.227,'door')
     ledge(x,span-.332,4.21,.36,.171,buff)
     if(mid)ledge(x,span-.371,4.559,.077,.089,pale)
    })
    strip(w,4.069,h,brick)
    times(n+1,i=>ledge(.331+i*(w-.662)/n,.634,7.15,14.01,.137,clay))
   }else strip(w,.12,h,clay)
   trimTop(w,h,stone)
   return
  }
  if(j!==0){
   strip(w,.12,h,j===2?clay:buff)
   trimTop(w,h,stone)
   if(j===2)trim(w/2,6.763,.49,w,13.292,.504,clay,1,true)
   return
  }
  const c=w/2,origin=pos(0,0,0),axis=pos(w,0,0)
  const pt2=([x,y,z])=>[x,z],reset=()=>wall(pt2(origin),pt2(axis))
  const change=(x,d,u,v)=>wall(pt2(pos(x,0,d)),pt2(pos(u,0,v)))
  const porch=2.94,head=4.153
  for(const side of [-1,1]){
   const x=c+side*(c-1.146)
   bay(x,2.292,.12,head,1.626,.137,3.519,finish,.582,'arch',1)
   for(const t of [-1,1])ledge(x+.907*t,.176,1.391,2.51,.12,stone)
   if(mid)for(const s of [-1,1])ledge(x+s*.91,.224,2.692,.19,.17,pale)
   const u=side<0?2.292:w-2.292
   change(u,side<0?0:-porch,u,side<0?-porch:0)
   const center=porch/2
   bay(center,porch,.12,head,2.239,.481,3.824,finish,.174,'arch',1)
   for(const s of [-1,1]){
    const x=center+s*1.179
    trim(x,1.752,.119,.184,2.67,.136,bronze,1,true)
    trim(x,.456,.154,.27,.563,.178,stone,1,true)
    trim(x,2.723,.167,.291,.127,.193,gold,1,true)
    if(mid)trim(x,1.744,.159,.074,1.947,.056,gold,1,true)
   }
   trim(center,.669,-.073,2.196,.313,.103,bronze,1,true)
   trim(center,1.63,-.083,1.43,1.941,.101,'632f31',1,true)
   trim(center,1.633,-.069,1.211,1.738,.042,'b29567',1,true)
   if(mid)for(const rad of [1.162,1.271])loop(center,2.705,.084,rad,rad,.074,gold,0,PI,22,.12)
   trim(center,2.611,.056,1.578,.071,.238,letters,1,true)
   reset()
  }
  const q=w-4.584
  for(const [y,col] of [[.142,grey],[head,cream]]){
   face(pos(2.292,y,0),pos(w-2.292,y,0),pos(w-2.292,y,-porch),pos(2.292,y,-porch),col)
  }
  if(hi)times(15,i=>trim(2.39+.635*i,.145,0,.018,.005,porch,iron))
  if(mid)for(let k=0;k<5;k++){
    trim(c,.148,-.105-k*.611,q,.008,.016,stone,1,true)
    times(15,j=>{
     const u=2.588+.63*j,z=-.329-k*.589
     face(pos(u,.149,z-.159),pos(u+.155,.149,z),pos(u,.149,z+.159),pos(u-.155,.149,z),j%2?red:finish)
    })
  }
  change(2.292,-porch,w-2.292,-porch)
  times(4,i=>bay((i+.5)*q/4,q/4,.142,head,q/4-.186,.152,3.251,bronze,.555,'door'))
  times(4,i=>{
    const x=(i+.5)*q/4
    trim(x,3.526,.114,q/4-.125,.439,.123,red)
    for(let s of [-1,1])trim(x+s*.491,3.527,.132,.831,.201,.13,gold)
    trim(x,3.841,.161,q/4-.036,.107,.176,bronze)
    if(mid)times(6,j=>m.bulb(x+(j-2.5)*.319,3.85,.226,.048,.067,letters))
  })
  reset()
  // Kiosk fits inside the protected porch, clear of the sidewalk collision line.
  trim(c,.696,-.424,1.381,1.1,1.134,bronze,1,true)
  trim(c,1.921,-.453,1.282,1.417,1.051,glass,1,true)
  for(const y of [1.196,2.67])trim(c,y,-.311,1.59,.151,1.341,gold,1,true)
  if(mid)for(const t of [-1,1])trim(c+t*.646,1.917,-.405,.076,1.388,1.16,bronze,1,true)
  for(const f of [-1,1])trim(c+f*2.497,3.932,-1.216,1.334,.09,.388,letters,1,true)
  trim(c,2.553,-.403,1.298,.057,1.155,letters,1,true)
  for(const [y,h,r,col] of [[.226,.165,.795,bronze],[.391,.154,.727,gold],[1.125,.181,.766,bronze],[1.238,.062,.824,stone],[2.632,.15,.774,bronze],[2.768,.144,.871,red],[2.859,.058,.89,gold]]){
    m.lathe(c,y-h/2,-1.031,[[0,r],[h,r]],col,hi?24:12)
  }
  for(const s of [-1,1]){
   trim(c+s*.678,1.553,-.348,.07,2.294,.275,gold,1,true)
   trim(c+s*.655,2.945,-.435,.069,.618,.141,bronze,1,true)
  }
  trim(c,3.066,-.297,1.441,.413,.21,red,1,true)
  m.title('TICKETS',c,3.067,-.267,1.223,.21,letters,{K:'0006 0360 0366'})
  if(mid)for(let i=0;i<9;i++)m.bulb(c+(i-4)*.164,3.336,-.332,.042,.055,letters)
  for(const s of [-1,1])trim(c+s*2.497,4.073,-1.278,.661,.241,.183,bronze,1,true)
  if(hi){
   loop(c,1.552,-.407,.163,.19,.024,gold)
   times(8,i=>trim(c+(i-3.5)*.161,.669,-.411,.023,.805,.026,gold))
   for(const f of [-1,1]){
    trim(c+f*3.352,.146,-.021,.023,.008,2.816,stone)
   }
  }
  strip(w,head,5.996,finish)
  const step=w/8
  // F017 and F001. A wide divided light between singles west of the blade.
  // Keep the eastern bays separate and the total surveyed frontage fixed.
  let left=0
  times(8,i=>{
   const span=step*([.84,1.32,.84][i]??1),x=left+span/2
   left+=span
   if(i===3||i===4)return panel(x,-span/2,span/2,5.996,11.434,0,finish)
   const a=i<3?(i===1?1.82:.86):step*.658
   bay(x,span,5.996,7.868,a,6.204,7.535,finish,.29,'sash',1)
   bay(x,span,7.868,11.434,a,8.819,11.263,finish,.3,'sash',1)
   const width=a+.13,cols=4
   ledge(x,width,8.161,1.067,.057,buff)
   if(mid)times(cols,k=>times(4,l=>rect(x+(k-(cols-1)/2)*width*.8/cols,8.173+(l-1.5)*.226,.068,.123,.122,deep)))
  })
  strip(w,11.434,h,finish)
  for(const y of [11.812,12.926,h-.096])course(w,y,.124,.122,putty)
  // Keep reviewed face ordering. The west rosettes flank the grille
  // in elm-lights.ts. The larger east roundels are above the windows.
  for(const x of [2.55*step,.45*step,c+2.47,c+4.09]){
   const scale=x<c?.52:1
   loop(x,12.38,.047,.299*scale,.301*scale,0,iron)
   loop(x,12.38,.087,.354*scale,.356*scale,.069*scale,stone)
   if(mid)times(6,i=>leaf(x,12.38,.069,i*PI/3,.245*scale,.089*scale,.023,pale))
  }
  for(const u of [.38,.84*step,2.16*step,3*step-.15])m.lathe(u,h+.243,0,[[0,.144],[.144,.162],[.187,.086],[.285,.141],[.803,0]],stone)
  for(const f of [-1,1]){
   const inner=c+f*1.935,outer=c+f*(c-.014),ridge=-2.316,depth=4.687
   const e=h+.243,T=h+2.047
   for(const z of [0,-depth])face(pos(inner,h,z),pos(outer,h,z),pos(outer,e,z),pos(inner,e,z),finish)
   for(const x of [inner,outer]){
    face(pos(x,h,0),pos(x,h,-depth),pos(x,e,-depth),pos(x,e,0),finish)
    face(pos(x,e,0),pos(x,e,-depth),pos(x,T,ridge),null,finish)
   }
   const inside=outer-f*.267
   for(const z of [0,-depth]){
    face(pos(inner,e,z),pos(inside,e,z),pos(inside,T-.171,ridge),pos(inner,T-.171,ridge),roof)
    face(pos(inside,e,z),pos(outer,e,z),pos(outer,T,ridge),pos(inside,T,ridge),pale)
    face(pos(inside,e,z),pos(inside,T,ridge),pos(inside,T-.171,ridge),null,buff)
    segment([outer,e,z],[outer,T,ridge],.084,.084,stone)
   }
   ledge((inner+outer)/2,Math.abs(inner-outer),h+.089,.157,.089,stone)
   for(const u of [outer,inside])trim(u,h-.009,.073,.142,.602,.166,buff,1,true)
  }














  trim(c,14.641,0,3.87,2.49,3.855,finish,1,true)
  for(const [x,z,u,v] of [[c-1.935,0,c+1.935,0],[c+1.935,0,c+1.935,-3.855],[c-1.935,-3.855,c-1.935,0],[c+1.935,-3.855,c-1.935,-3.855]]){
   change(x,z,u,v)
   loop(1.93,14.015,.115,.935,1.053,.132,edge,0,PI,hi?22:10,.111)
   for(const s of [-1,1])ledge(1.93+s*.876,.132,13.69,.65,.121,edge)
   ledge(1.93,3.889,15.511,.554,.093,buff)
   if(mid)times(14,i=>loop(.164+i*.271,15.511,.119,.121,.171,.032,pale,0,2*PI,8))
   reset()
  }
  trim(c,15.925,.19,4.25,.224,4.235,stone,1,true)
  trim(c,16.103,.268,4.406,.152,4.399,roof,1,true)
  // Broad soffit and reader boards. Program copy belongs only to the 1946 study.
  const projection=4.36,L=1.121,R=w-L
  trim(c,3.977,projection,R-L,.322,projection+.09,bronze,1,true)
  times(hi?9:4,i=>times(hi?37:18,k=>m.bulb(L+.19+k*(R-L-.38)/(hi?36:17),3.753,.24+i*(projection-.424)/(hi?8:3),.061,.085,letters)))
  const board=(a,side)=>{
   const x=a/2,y=4.904
   trim(x,y,.094,a,1.692,.205,red,1,true)
   rect(x,y,.112,a-.348,1.345,'fff0c7')
   for(const f of [-1,1]){
    trim(x,y+f*.759,.152,a,.093,.128,gold)
    trim(x+f*(x-.141),y,.153,.083,1.447,.116,gold)
    for(const h of [.204,.613])rect(x,y+f*h,.133,a-.372,.038,bronze)
   }
   for(const f of [-1,1]){
    const path=[[0,7.042],[.061,6.97],[.112,6.788],[.181,6.707],[.247,6.652],[.288,6.484],[.307,6.342],[.383,6.318],[.456,6.208],[.548,6.165],[.606,6.198],[.685,6.225],[.744,6.154],[.799,6.038],[.896,6.012],[.98,5.791],[1,5.742]]
    for(let k=1;k<path.length;k++){
     const a=x+path[k-1][0]*x*f,b=x+path[k][0]*x*f,v=path[k-1][1],u=path[k][1]
     face(pos(a,5.713,.056),pos(b,5.713,.056),pos(b,u,.056),pos(a,v,.056),red)
     face(pos(a,5.713,-.093),pos(b,5.713,-.093),pos(b,u,-.093),pos(a,v,-.093),bronze)
     face(pos(a,v,.056),pos(b,u,.056),pos(b,u,-.093),pos(a,v,-.093),bronze)
     line(a,v,b,u,.104,.123,'fc9963')
     if(mid)line(a,v-.058,b,u-.058,.133,.037,letters)
    }
    for(const [k,v,r,g] of [[.371,6.053,.202,-f],[.676,5.97,.174,f],[.825,5.89,.09,-f]])if(mid)scroll(x+f*x*k,v,.124,r,g,gold)
    if(mid)times(hi?32:13,i=>m.bulb(x+f*(i+.5)*x/(hi?32:13),4.102,.169,.043,.061,letters))
    trim(x+f*(x-.058),4.875,.183,.052,1.645,.093,letters,1,true)
   }








   loop(x,6.433,.097,.362,.362,0,stone)
   loop(x,6.433,.121,.407,.407,.087,gold)
   m.title('P',x,6.433,.144,.413,.535,letters)
   if(!side)m.title('PALACE',x,5.881,.182,3.262,.235,letters)
   if(study&&side)for(const [k,label] of ['JOE ALLEN','DWIGHT BROWN','SONGTIME'].entries())m.title(label,x,y+.4-k*.4,.155,a-.638,.273,iron,{J:'00606055160605',W:'0006336660'})
  }
  board(change(L,projection,R,projection),false);reset()
  board(change(L,0,L,projection),true);reset()
  board(change(R,projection,R,0),true);reset()
  for(const y of [7.032,10.963,13.254,15.41])trim(c,y,2.263,.174,.156,2.29,bronze,1,true)
  for(const f of [-1,1]){
   segment([c+f*3.669,5.761,projection-.034],[c+f*3.668,9.576,.038],.033,.033,bronze)
   segment([c+f*2.47,5.747,2.468],[c+f*.162,7.008,2.468],.046,.046,bronze)
  }
  trim(c,7.27,4.056,.513,1.249,4.068,bronze,1,true)
  const profile=[[7.862,1.294],[8.096,1.31],[9.38,1.265],[13.81,1.152],[14.863,1.139],[15.24,1.23],[15.603,1.464],[15.925,1.633],[16.314,1.588],[16.621,1.441],[16.852,1.065],[17.032,.964],[17.085,.794],[17.339,.572],[17.473,.302],[17.91,.023]]
  for(let k=1;k<profile.length;k++){
   const [a,b]=profile[k-1],[v,r]=profile[k]
   for(const f of [-1,1]){
    face(pos(c+f*.215,a,2.229-b),pos(c+f*.215,a,2.229+b),pos(c+f*.215,v,2.229+r),pos(c+f*.215,v,2.229-r),red)
    face(pos(c-.215,a,2.229+b*f),pos(c+.215,a,2.229+b*f),pos(c+.215,v,2.229+r*f),pos(c-.215,v,2.229+r*f),bronze)
    segment([c,a,2.229+b*f],[c,v,2.229+r*f],.067,.067,letters)
   }
  }
  for(const f of [-1,1]){
   const u=c+f*.256
   change(u,f<0?0:4.056,u,f<0?4.056:0)
   rect(2.028,7.279,.029,3.702,1.112,iron)
   for(const s of [-1,1])rect(2.028,7.279+s*.555,.061,3.72,.052,gold)
   if(study)for(const [idx,str] of ['SENTIMENTAL','JOURNEY'].entries())m.title(str,2.028,7.493-idx*.41,.077,3.501,.299,cream,{J:'00606055160605'})
   reset()
   change(c+f*.215,f<0?.946:3.512,c+f*.215,f<0?3.512:.946)
   const x=1.283
    for(const s of [-1,1]){
      for(let k=1;k<profile.length;k++){
        const [a,b]=profile[k-1],[v,r]=profile[k]
        line(x+s*b,a,x+s*r,v,.024,.124,'fc9963')
        line(x+s*b*.964,a,x+s*r*.964,v,.066,.048,letters)
        if(mid&&a<17.452)times(Math.ceil((v-a)*4),j=>{
         const t=(j+.5)/Math.ceil((v-a)*4)
         m.bulb(x+s*(b+(r-b)*t)*.91,a+(v-a)*t,.061,.041,.055,letters)
        })
      }
      if(mid)scroll(x+s*.73,16.77,.057,.306,s,gold)
      if(mid){
        scroll(x+s*.568,17.111,.067,.175,-s,gold)
        for(const v of [8.227,14.712])loop(x+s*.929,v,.09,.121,.173,.042,gold)
      }
    }




   times(6,i=>{
    const y=16.012-i*1.452
    m.title('PALACE'[i],x+.04,y-.036,.05,i?1.163:1.274,i?1.042:1.103,iron)
    for(let s of [-1,0,1])m.title('PALACE'[i],x+s*.043,y+s*.021,.083+.002*s,i?1.202:1.309,i?1.048:1.126,letters,{A:'06204066 1454'})
   })
   reset()
  }
  trim(c,17.869,2.33,.398,.098,.202,gold,1,true)











 }
 for(const r of entries){
  const id=r.id.split('-')[1],h=name==='Skillern'?4.267:r.h
  mark(r.id)
  if(id[0]==='X'||id[0]==='I'){
   m.shell(id,h,id[0]==='X'?bronze:clay,r.y,grey)
   const q=rings[id].p
   if(id[0]==='X'){
    const j=({X01:2,X02:2,X03:2,X04:1})[id]
    const a=wall(q[j],q[(j+1)%q.length]),d=id==='X04'?2.638:id==='X03'?3.72:4.001
    times(Math.ceil(a/4.6),i=>{
     const x=a*(i+.5)/Math.ceil(a/4.6)
     segment([x,4.018,.001],[x,5.692,-d-.318],.055,.055,iron)
     if(mid)trim(x,3.837,0,.133,.223,d,bronze,1,true)
    })
   }else{
    for(let i=0;i<q.length;i++){
     const w=wall(q[i],q[(i+1)%q.length])
     if(w>2)trimTop(w,h,grey)
    }
   }
   continue
  }
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  for(const [j,[x,z,u,v,b,t]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(name==='Thomas')thomas(w,j,t)
   if(name==='Paramount')paramount(w,j,id,b,t)
   if(name==='Palace')palace(w,j,id,t)
   if(name==='Perkins')perkins(w,j,t)
   if(name==='Skillern')record(w,j,h)
   if(mid)yield null
  }
 }
 return m.finish()
}

// The public porch on Elm is open to the inner door line, around the central box.
function palacePorch(p){
 if(p.x<848||p.x>857||p.z<187||p.z>194)return false
 const [x,z,u,v]=SECTIONS.A8.find(r=>r.id==='A8-P15').edges[0]
 const a=metres({x,z}),b=metres({x:u,z:v}),q=metres(p)
 const dx=b.x-a.x,dz=b.z-a.z,w=Math.hypot(dx,dz)
 const lateral=Math.abs(((q.x-a.x)*dx+(q.z-a.z)*dz)/w-w/2)
 const depth=((q.z-a.z)*dx-(q.x-a.x)*dz)/w
 return lateral<w/2-2.642&&depth>-.44&&depth<2.58&&(lateral>1.123||depth>1.992)
}
