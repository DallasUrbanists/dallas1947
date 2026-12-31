// Survey 26 in projected metres. March 1947, Main Street retail, offices and hotels.
function* buildMainHotelsLandmark(name,entries,level,study=false){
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
  const metal=name==='Maurice'?sash:name==='Southland'?'574437':name==='Praetorian'?'94846e':name==='LaMode'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Southland'||name==='Praetorian')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='LaMode'?.084:name==='Praetorian'?.081:.048,spring-s))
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
 // Surveyed widths, including splits at frontage projections.
 function hood(x,w,y,d,c,rods=3){
  trim(x,y,d,w,.24,d+.05,c,1,true)
  for(const s of [-1,1])trim(x,y+s*.135,d+.038,w+.08,.053,d+.041,iron,1,true)
  times(rods,i=>{
   const u=x+(i/(rods-1)-.5)*(w-.55)
   segment([u,y+1.564,.012],[u,y+.125,d-.11],.032,.032,iron,hi?8:4)
   trim(u,y+1.564,.129,.22,.226,.147,iron)
   if(hi)loop(u,y+1.564,.164,.079,.079,.024,gold)
  })
  if(mid)times(Math.floor(w/.4),i=>{
   const u=x-w/2+.22+i*.4
   rect(u,y,d+.015,.334,.174,bronze)
   if(hi)loop(u,y,d+.038,.085,.078,.023,edge,0,2*PI,9,.022)
  })
 }
 function shade(x,w,y,d){
  face(pos(x-w/2,y,0),pos(x+w/2,y,0),pos(x+w/2,y-.71,d),pos(x-w/2,y-.71,d),cream)
  rect(x,y-.795,d,w,.18,cream)
  for(const s of [-1,1])segment([x+s*w/2,y-.96,.01],[x+s*w/2,y-.71,d],.019,.019,iron,4)
  if(hi)times(Math.round(w/.32),i=>loop(x-w/2+(i+.5)*w/Math.round(w/.32),y-.881,d+.002,w/Math.round(w/.32)/2,.079,0,cream,PI,2*PI,6))
 }


 // Bridges across the shallow ledges at the head of each window group.
 function ledge(x,w,y,h,d,c=stone){trim(x,y,d,w,h,d+.018,c)}
 function dentils(w,y,n,d=.41){
  if(mid)times(n,i=>trim(w*(i+.5)/n,y,d,Math.min(.23,w*.61/n),.196,d+.01,putty))
 }
 function cornice(w,y,d,n){
  course(w,y-.45,.16,d*.56,edge)
  course(w,y-.145,.24,d,pale)
  course(w,y+.029,.108,d+.056,stone)
  if(mid)times(n,i=>{
   const x=(i+.5)*w/n
   ledge(x,.368,y-.754,.86,d*.49)
   ledge(x,.507,y-.373,.234,d*.87,cream)
   if(hi){
    for(const s of [-1,1])scroll(x+s*.085,y-.681,d*.5,.119,s,edge)
    leaf(x,y-1.1,d*.49,PI/2,.334,.17,.115,pale)
   }
  })
  if(hi)dentils(w,y-.324,n*5,d*.73)
 }
 function stair(x,width,b,h,n){
  const rail='514e46'
  times(n,k=>{
   const y=b+k*h
   trim(x,y,1.024,width,.12,1.05,rail,1,true)
   const rod=(X,Y,U,V,D,r)=>mid?segment([X,Y,D],[U,V,D],r,r,rail,hi?6:4):line(X,Y,U,V,D,r*2,rail)
   for(const s of [-1,1]){
    const u=x+s*(width/2-.065)
    rod(u,y,u,y+.93,1,.037)
    rod(u,y-.767,u,y,.017,.05)
    trim(u,y+.916,1,.056,.062,1,rail)
    if(mid)face(pos(u,y,.02),pos(u,y-.76,.02),pos(u,y,.96),null,rail)
   }
   rod(x-width/2,y+.93,x+width/2,y+.93,1,.033)
   if(mid)times(hi?15:7,j=>{
    const u=x-width/2+(j+1)*width/(hi?16:8)
    rect(u,y+.458,1.004,.03,.916,rail)
   })
   if(k){
    for(const d of [.26,.921])rod(x-width*.409,y-h,x+width*.409,y,d,.071)
    rod(x-width*.409,y-h+.905,x+width*.409,y+.905,.951,.04)
    if(mid)times(hi?16:9,j=>{
     const f=(j+.5)/(hi?16:9)
     trim(x+(f-.5)*width*.818,y-h+f*h,.94,.24,.048,.68,rail)
    })
   }
  })
 }
 // Signs face both directions. The panel returns to the façade on steel brackets.
 function blade(x,y,width,height,word,col){
  const bar=.26,near=.42
  for(const s of [-1,1])trim(x,y+s*height*.42,near+.15,.122,.14,near+.18,iron)
  trim(x,y,width+near,bar,height,width,col,1,true)
  const a=pos(x,y,near),b=pos(x,y,near+width)
  for(const s of [-1,1]){
   const q=(p)=>[p[0],p[2]]
   wall(q(s===1?a:b),q(s===1?b:a))
   for(const X of [.055,width-.055])rect(X,y,bar/2+.011,.046,height-.1,gold)
   for(const Y of [y-height/2+.07,y+height/2-.07])rect(width/2,Y,bar/2+.011,width-.083,.055,gold)
   const step=(height-1.516)/word.length
   for(let j=0;j<word.length;j++)for(let k of [-1,0,1])m.title(word[j],width/2+k*.042,y+.561+((word.length-1)/2-j)*step,bar/2+.024+k*.002,width*.727,step*.758,cream,{A:'06204066 1454',B:'06004061624303 4364654606'})
   if(word==='PRAETORIAN'){
    m.title('BLDG',width/2,y-height/2+.728,.158,width*.805,.632,cream)
    rect(width/2,y-height/2+1.256,.159,width-.21,.049,gold)
   }
   if(hi)for(const X of [.055,width-.055])times(Math.floor(height/.19),i=>rect(X,y-height/2+.2+i*.19,.154,.047,.048,pale,1.21))
  }
 }
 // UTA 20024271 and 1947 streetcar view. The two fire escapes bracket the high lobby.
 function maurice(w,t,j){
  if(j===4){
   const red='6c2926',a=w/9,c=a*5.5
   times(3,i=>retail(i*5.023,5.023,4.18,putty,.5,.71))
   retail(15.069,6.18,4.18,putty,.52,1.493)
   retail(21.249,w-21.249,4.18,putty,.421,.759)
   course(w,4.31,.33,.31)
   strip(w,4.18,4.56,stone)
   times(9,i=>{
    const x=(i+.5)*a,center=i===5,fac=center?buff:putty
    const floor=[4.56,8.95,13.36,17.75,22.03,26.22]
    for(let k=0;k<5;k++){
     const arch=k===2&&!center||k===4&&center
     bay(x,a,floor[k],floor[k+1],a*(center?.812:.705),floor[k]+.61,floor[k+1]-.51,fac,arch?.33:.232,arch?'arch':'sash',1)
     if(mid&&k<3&&!center)trim(x,floor[k]+.203,.044,a*.695,.445,.052,stone,1,-2)
    }
    if(mid&&i&&i!==5&&i!==6){
     const X=i*a
     ledge(X,.313,21.93,8.33,.227)
     ledge(X,.418,26.017,.32,.306,pale)
     if(hi)times(13,k=>ledge(X,.472,4.71+k*.668,.047,.07,edge))
    }
    if(hi&&!center){
     frame(x,27.011,.067,a-.37,.727,.088,.071,stone)
     for(let g=0;g<5;g++)leaf(x-.94+g*.44,26.836,.087,.63,.42,.167,.13,pale)
    }
   })
   strip(w,26.22,27.9,putty)
   course(w,26.283,.251,.26);course(w,27.765,.271,.441)
   course(w,27.536,.113,.32,edge)
   // Raised center uses the local 98-foot mark. The return walls on both ends are closed by the shell.
   trim(c,28.872,-.01,a+.733,2.006,4.36,stone,1,true)
   times(3,i=>{const X=c+(i-1)*1.04;rect(X,28.79,.023,.853,1.304,deep);if(mid)surround(X,28.115,29.438,.872,.135,pale)})
   ledge(c,a+.954,29.764,.229,.375)
   ledge(c,a+.54,27.604,.258,.466,cream)
   if(mid)times(10,i=>ledge(c-1.76+i*.391,.214,27.323,.442,.301,pale))
   for(const s of [-1,1]){
    const X=c+s*a*.53
    ledge(X,.466,18.18,18.511,.293,stone)
    ledge(X,.713,9.343,1.337,.427,edge)
    ledge(X,.879,13.24,.366,.514,pale)
    if(mid){
     lathe(X,9.152,.252,[[0,.39],[.22,.407],[.454,.284],[3.6,.274],[3.781,.359],[3.99,.382]],stone)
     if(hi)fan(X,12.545,.495,.714,.542,7,pale)
    }
   }
   ledge(c,4.38,13.522,.31,.551)
   ledge(c,4.29,18.058,.377,.353)
   stair(a*.64,2.731,4.73,4.36,5)
   stair(w-a*.64,2.731,4.73,4.36,5)
   mark('B4-X03');hood(18.21,6.225,4.024,3.32,iron,4)
   rect(18.21,4.014,3.362,6.225,.433,red)
   m.title('HOTEL MAURICE',18.21,4.03,3.379,5.83,.34,cream)
   blade(16.246,7.99,1.328,6.54,'MAURICE',red)
  }else if(j===5){
   strip(w,.12,t,brick)
   const a=10.713,b=6.417
   trim(a/2,24.252,.049,a,b,.065,'524036')
   m.title('HOTEL MAURICE',a/2,26.474,.066,a-.373,1.17,cream)
   m.title('FIREPROOF',2.318,27.988,.069,4.562,.711,cream)
   if(mid){
    m.title('PRIVATE BATHS',2.949,24.217,.077,5.407,.622,cream,{'V':'003660'})
    m.title('STEAM HEAT',2.865,23.289,.078,4.707,.674,cream)
    if(study)m.title('RATES',2.687,25.332,.074,4.216,.68,cream)
   }
   trimTop(w,t,brick)
  }else{
   if(j===6||j===2)times(5,k=>windowRow(w,4.32+k*4.62,8.94+k*4.62,j===6?7:2,brick,.48))
   else strip(w,4.32,t,brick)
   strip(w,.12,4.32,brick)
   if(j===6||j===2)strip(w,27.42,t,brick)
   trimTop(w,t,brick)
  }
 }


 // 1938 Carrier plate, three shop widths. Keep the interior party walls intact.
 function mode(w,i){
  const center=i===1,x=w/2,top=center?10.239:9.144
  const charcoal='383b3d',tile='ded8c9'
  if(center)retail(0,w,3.688,charcoal,.5,1.492)
  else{
   bay(x,w,.12,3.688,w-.571,.473,3.602,charcoal,.411,'shop',3)
   trim(x,.305,.014,w-.217,.372,.08,'353732')
  }
  strip(w,3.688,4.805,tile)
  trim(x,4.257,.382,w,1.114,.414,'493c37')
  for(const y of [3.717,4.813])ledge(x,w,y,.086,.439,pale)
  if(center){
   // The advertisement shows widely spaced capitals on one fascia.
   m.title('LA MODE',x,4.259,.408,w-.712,.759,cream,{A:'06204066 1454'})
   for(const s of [-1,1]){
     rect(x+s*.523,1.734,-1.438,.977,2.921,glass)
     for(const u of [.055,1.016])trim(x+s*u,1.735,-1.372,.084,3.18,.132,bronze,1,true)
     trim(x+s*.165,1.448,-1.29,.056,.639,.123,gold,1,true)
   }
   for(const v of [.318,2.744,3.263])trim(x,v,-1.35,2.114,.105,.145,bronze,1,true)
   if(hi)for(const a of [-1,1])times(4,k=>ledge(x+a*(1.289+k*.193),.048,2.079,3.073,.094,'b5a377'))
  }else times(3,k=>ledge(x,w,3.939+.31*k,.066,.445,cream))
  const a=center?4.202:3.148,b=center?5.55:6.191,e=center?9.036:8.274
  bay(x,w,4.805,top,a,b,e,tile,.298,'sash',center?5:3)
  if(mid)for(const g of [.25,.75])rect(x,b+(e-b)*g,-.269,a,.046,iron)
  if(hi)frame(x,(b+e)/2,.01,a+.138,e-b+.138,.072,.079,'c4bdab')
  if(center){
   trim(x,9.688,.167,w+1.637,1.102,.493,tile,1,true)
   for(const s of [-1,1]){
    const u=x+s*(w/2+.389)
    trim(u,6.991,.165,.862,4.372,.276,tile,1,true)
    trim(u+s*.411,7.523,.212,.096,5.436,.241,tile,1,true)
    trim(u,10.192,.206,.916,.091,.437,tile,1,true)

   }
  }
  ledge(x,center?w+1.675:w,top-.03,.098,.228,tile)
  if(study&&i===2)blade(w-.527,5.241,.965,1.132,'','5b5041')
 }
 // Main and Martin. The eighth-floor part is a separate mapped volume at 1104.
 function linz(w,t,j,id){
  const main=id==='P01'&&j===3,side=id==='P01'&&j===4,annex=id==='R01'&&j===2
  const warm='be9670',light='e6caa3',base='735c49',p=main?3:side?6:1
  if(!main&&!side&&!annex){
   if(w<7||id==='R01'){strip(w,.12,t,clay);trimTop(w,t,brick);return}
   strip(w,.12,6.02,clay)
   times(6,i=>windowRow(w,6.02+i*3.79,9.81+i*3.79,4,brick,.521))
   strip(w,28.76,t,clay)
   trimTop(w,t,brick)
   return
  }
  if(annex){
   retail(0,w,4.99,base,.5,1.227)
   strip(w,4.99,6,light)
   const c=w/2
   loop(c,2.97,.223,1.978,1.978,.226,light,0,PI,hi?32:12,.275)
   for(const s of [-1,1])ledge(c+s*1.871,.266,1.553,2.88,.222)
   // Faceted projecting oriel over the lobby.
   const q=[0,.132,.271,.729,.868,1].map((f,i)=>pos(f*w,0,[0,.355,.681,.681,.355,0][i]))
   for(let i=0;i<5;i++){
    const a=q[i],b=q[i+1],u=wall([a[0],a[2]],[b[0],b[2]])
    times(3,k=>{
     const y=6+3.911*k
     bay(u/2,u,y,y+3.911,u*.838,y+.721,y+3.239,warm,.175,'sash',i===2?1:0)
     course(u,y+.41,.173,.163,light)
     if(hi&&i===2)frame(u/2,y+.283,.025,u-.22,.435,.065,.057,light)
    })
    for(const y of [6,17.733])face(pos(0,y,0),pos(u,y,0),[q[0][0]+(q[5][0]-q[0][0])*.5,y,q[0][2]+(q[5][2]-q[0][2])*.5],null,base)
   }
   wall([q[0][0],q[0][2]],[q[5][0],q[5][2]])
   ledge(c,w,17.651,.286,.877,light)
   bay(c,w,17.733,21.6,w*.749,18.001,21.189,warm,.312,'arch',2)
   windowRow(w,21.6,24.781,3,warm,.62)
   windowRow(w,24.781,28.537,3,warm,.692,0,'arch')
   strip(w,28.537,t,warm)
   for(const y of [5.243,5.647,6])course(w,y,.159,.701,light)
   for(const u of [.191,w-.191])ledge(u,.364,14.943,29.616,.222,light)
   cornice(w,24.868,.938,3);cornice(w,29.601,.785,3)
   course(w,24.322,.153,.571,edge)
   course(w,t-.126,.242,.361,light)
   for(let j=0;j<4;j++)trim((j+.5)*w/4,t+.21,.121,.128,.726,.329,bronze,1,true)
   trim(c,t+.549,.113,w*.792,.058,.129,bronze,1,true)


   return
  }
  const a=w/p
  times(p,i=>{
   const x=a*(i+.5)
   if(main){
    if(i===1)retail(i*a,a,5.04,base,.5,.997)
    else bay(x,a,.12,5.04,a-.558,.505,4.84,base,.291,'shop',2)
    for(const s of [-1,1])if(s===1||!i){
     const u=x+s*(a-.28)/2
     ledge(u,.466,2.758,5.29,.285,base)
     ledge(u,.733,4.961,.463,.439,light)
     ledge(u,.711,.557,.851,.361,base)
     if(hi)fan(u,4.799,.453,.554,.301,5,stone)
    }
    stripSection(x,a,5.04,6,warm)
   }else{
    if(i===0||i===p-1)retail(i*a,a,4.977,base,.485,.643)
    else{
     panel(x,-a/2,a/2,.12,4.977,0,warm)
     for(const s of [-1,1]){
      const X=x+s*a/4
      trim(X,2.927,.021,a*.323,1.802,.029,'a58b70')
      loop(X,3.817,.079,a*.166,.684,.081,light,0,PI,14,.093)
     }
    }
    stripSection(x,a,4.977,6,warm)
   }
   times(3,l=>{
    const y=6+l*3.911,step=(a-.447)/3
    times(3,j=>{
     const u=x+(j-1)*step
     bay(u,step,y,y+3.911,step*.694,y+.685,y+3.247,warm,.256,'sash',0)
     if(hi&&l===2)ledge(u,step*.87,y+3.34,.198,.185,light)
    })
    for(const s of [-1,1])panel(x+s*(a/2-.11175),-.11175,.11175,y,y+3.911,0,warm)
   })
   if(main||i===0||i===p-1)bay(x,a,17.733,21.6,a*.783,17.978,21.132,warm,.367,'arch',2)
   else times(3,k=>bay(x+(k-1)*a/3,a/3,17.733,21.6,a*.218,18.152,21.001,warm,.236,'arch',0))
   for(const y of [21.6,24.781])times(3,k=>bay(x+(k-1)*a/3,a/3,y,y===21.6?24.781:28.42,a*.239,y+.533,y+2.864,warm,.204,'sash',0))
   if(i){
    ledge(a*i,.418,13.81,15.63,.192,warm)
    ledge(a*i,.682,18.212,.447,.297,light)
    if(hi)fan(a*i,18.098,.306,.614,.273,6,stone)
   }
   if(hi)times(3,k=>loop(x+(k-1)*a/3,28.803,.152,.153,.153,.064,light,0,2*PI,16,.157))
  })
  strip(w,28.42,t,warm)
  course(w,5.425,.389,.681,light);course(w,17.871,.235,.213,light)
  course(w,21.64,.179,.222,light);cornice(w,24.868,.938,p*2);cornice(w,29.601,.785,p+1)
  course(w,24.322,.153,.571,edge);for(const u of [.251,w-.251])ledge(u,.491,23.132,2.313,.271,light)
  for(const [y,h,d,C] of [[4.963,.11,.507,edge],[5.129,.132,.61,light],[5.716,.109,.793,light],[5.942,.176,.88,light],[6.087,.138,.464,warm]])
   course(w,y,h,d,C)
  for(const u of [.267,w-.267]){
    ledge(u,.596,14.993,29.742,.287,warm)
    for(const [y,h,d] of [[.474,.703,.482],[1.016,.381,.416],[5.673,.676,.844],[17.707,.416,.544],[18.155,.451,.43],[21.586,.371,.419],[24.331,.524,.622],[29.315,.516,.638]])
      ledge(u,.743,y,h,d,light)
    if(mid)for(let j=0;j<6;j++)ledge(u,.692,1.592+j*.56,.052,.313,base)
  }
  if(mid)times(p*4,i=>ledge((i+.5)*w/(p*4),.189,5.827,.19,.791,warm))
  if(main){
   trim(w/2,3.21,1.138,w,.231,1.168,bronze,1,true)
   times(4,i=>{
    const x=.232+i*(w-.464)/3
    trim(x,3.461,1.16,.321,.762,.322,bronze,1,true)
    if(mid)lathe(x,3.823,.978,[[0,.085],[.09,.171],[.227,.17],[.35,.03],[.38,0]],cream)
    segment([x,5.12,0],[x,3.329,.935],.029,.029,iron)
   })
   if(study){
    trim(w/2,4.286,1.145,4.4,1.937,.177,iron,1,true)
    m.title('LINZ BROS',w/2,4.654,1.161,4.003,.766,cream,{Z:'00600666'})
    m.title('DIAMONDS',w/2,3.821,1.161,4.119,.557,cream)
   }
  }
 }
 function stripSection(x,w,b,t,c){panel(x,-w/2,w/2,b,t,0,c)}

 // Grouped office windows visible in UTA 10006721 and 20005794.
 function tower(w,t,main){
  const n=main?3:7,a=w/n,granite='8e8984',tile='d9c09c',creamstone='e7d3ab'
  times(n,i=>{
   const x=a*(i+.5),shop=main||i===0||i===6
   if(main&&i===1||!main&&i===3)retail(i*a,a,4.61,granite,.5,1.553)
   else bay(x,a,.12,4.61,a-.834,shop?.558:1.238,4.211,granite,.496,'shop',2)
   bay(x,a,4.61,8.954,a*.754,5.106,8.128,granite,.483,'sash',2)
   for(const s of [-1,1]){
    if(s===-1&&i)continue
    const u=i||s===1?(i+1)*a-.198:.194
    ledge(u,.586,4.565,8.893,.342,granite)
    ledge(u,.789,.536,.822,.525,deep)
    ledge(u,.698,1.072,.282,.444,granite)
    ledge(u,.746,4.432,.439,.44,granite)
    ledge(u,.82,8.279,.59,.512,creamstone)
    ledge(u,.895,.221,.184,.559,granite)
    ledge(u,.841,4.206,.091,.527,creamstone)
    ledge(u,.884,8.621,.116,.636,stone)
    if(hi)for(const f of [-1,1]){
      lathe(u+f*.181,7.748,.431,[[0,.087],[.094,.092],[.143,.058],[.296,.103],[.341,.089]],creamstone,9)
      ledge(u+f*.181,.112,6.168,3.231,.458,tile)
    }
    if(mid){
     times(8,k=>ledge(u,.594,1.526+.316*k,.049,.362,deep))
     for(const f of [-1,1])ledge(u+.221*f,.081,6.13,3.216,.419,edge)
     frame(u,4.416,.448,.504,.382,.074,.047,stone)
    }
    if(hi){
     for(const f of [-1,1])scroll(u+f*.201,8.395,.529,.135,f,gold)
     fan(u,8.044,.518,.514,.321,7,pale)
     for(let j=0;j<4;j++)leaf(u-.163+.109*j,4.31,.5,PI/2,.209,.095,.065,pale)
    }
   }
   // Ten shaft floors, two under the frieze and the short attic lights.
   times(12,k=>{
    const b=8.954+k*3.516
    bay(x,a,b,b+3.516,a*.81,b+.735,b+2.93,tile,.342,'sash',2)
    if(mid)ledge(x,a*.879,b+3.039,.097,.164,creamstone)
    if(hi)for(const f of [-1,1])ledge(x+f*a*.401,.078,b+1.833,2.276,.134,creamstone)
    if(mid&&k>9){
     ledge(x,a*.863,b+.621,.193,.223,creamstone)
     for(const f of [-1,1])ledge(x+f*a*.425,.12,b+1.852,2.327,.091,stone)
    }
    if(hi&&k>9)times(3,j=>{
     const u=x+(j-1)*a*.269
     ledge(u,a*.241,b+3.04,.207,.201,pale)
     frame(u,b+.304,.026,a*.204,.419,.074,.093,stone)
    })
   })
   times(2,k=>{
    const u=x+(k-.5)*a*.39
    bay(u,a*.39,51.146,54.992,a*.231,51.882,53.939,creamstone,.215,'sash',0)
    if(mid)ledge(u,a*.285,54.044,.177,.191,pale)
   })
   for(const f of [-1,1])panel(x+f*a*.445,-a*.055,a*.055,51.146,54.992,0,creamstone)
   bay(x,a,54.992,t,.923,55.775,56.877,tile,.202,'sash',0)
   if(hi){
    frame(x,56.332,.081,1.317,1.595,.107,.134,pale)
    for(const f of [-1,1]){
     const u=x+f*a*.431
     ledge(u,.448,52.745,3.02,.436,stone)
     ledge(u,.751,53.913,.353,.684,pale)
     fan(u,53.282,.451,.517,.45,6,creamstone)
    }
   }
  })
  course(w,4.568,.194,.42,granite);course(w,8.817,.286,.624,stone)
  course(w,44.179,.162,.194,stone);course(w,51.113,.289,.461,creamstone)
  cornice(w,54.816,1.811,n*2)
  if(mid)times(n*6,j=>{const u=(j+.5)*w/(n*6)
    ledge(u,.254,54.376,.353,.82,stone)
    if(hi)ledge(u,.337,54.523,.105,.958,creamstone)
  })
  trimTop(w,t,tile)
  course(w,54.896,.212,1.936,creamstone)
  course(w,55.115,.227,1.657,stone)
  course(w,55.36,.225,.917,tile)
  course(w,t-.217,.164,.617,creamstone)
  times(n,i=>{
    const u=(i+.5)*a
    ledge(u,a*.937,56.552,1.248,.059,'bfa17f')
    if(mid)for(const v of [55.951,57.154])ledge(u,a*.939,v,.093,.132,creamstone)
    for(let f of [-1,1]){
     const x=u+f*.371*a
     ledge(x,.431,54.213,.568,1.321,stone)
     ledge(x,.349,53.857,.394,.792,creamstone)
     if(hi)scroll(x,54.168,1.364,.157,f,edge)
    }
  })
  if(main){
   mark('B8E-X01');hood(w/2,w-.241,4.059,2.412,bronze,5)
   for(const s of [-1,1]){
    const u=w/2+s*(w/2-.467)
    lathe(u,.12,2.139,[[0,.157],[.38,.164],[.499,.092],[3.49,.068],[3.623,.143],[3.829,.155]],bronze,mid?10:6)
   }
   if(mid)times(8,k=>{
    const u=1.01+k*(w-2.02)/7
    trim(u,3.865,2.118,.372,.127,.359,cream,1,true)
   })
   // First located in the September 1952 photo. The entry retains a plain cover in 1947.
   blade(w*.546,19.104,2.276,23.79,'PRAETORIAN','463938')
  }else stair(a*1.185,2.993,5.095,3.516,14)
 }
 // The long west face repeats pairs of regular windows alternating with narrow twin lights.
 function south(w,t,j){
  const long=j===3,front=j===2,wallColor='c4ad89',corn='985e41'
  if(j===0||j===1){
   strip(w,.12,4.811,clay)
   for(let k=0;k<7;k++)windowRow(w,4.811+k*3.841,8.652+k*3.841,j?11:7,'a47c5c',.435)
   trimTop(w,t,wallColor)
   return
  }
  const widths=long?[1,1,1,.68,1,1,.68,1,1,.68,1,1,.68,1,1,.68,1,1,.68,1,1,1]:[1,1,.68,1,1,.68,1,1]
  const a=w/widths.reduce((x,y)=>x+y),axis=front?w-10.227:long?23.18:w*.501
  const door=long?3.513:front?7.334:5.4
  const storefront=(x,l,n)=>{
   for(let i=0;i<n;i++){
    const u=x+l*(i+.5)/n
    bay(u,l/n,.12,4.703,l/n-.532,.469,4.412,putty,.916,'shop',1)
    if(mid)ledge(u,l/n-.361,3.696,.149,.079,bronze)
    if(hi)times(5,k=>trim(u+(k-2)*(l/n-.345)/5,4.032,-.732,.041,.551,.1,gold))
    const X=x+l*i/n+.208
    ledge(X,.441,2.412,4.526,.232,wallColor)
    ledge(X,.552,.542,.844,.419,edge)
    ledge(X,.523,4.241,.402,.411,putty)
    if(mid)ledge(X,.578,4.466,.102,.455,cream)
   }
  }
  storefront(0,axis-door/2,long?5:2)
  retail(axis-door/2,door,4.703,edge,.5,1.514)
  for(const f of [-1,1]){
   ledge(axis+f*(door*.5-.139),.486,.38,.497,.47,edge)
   ledge(axis+f*(door*.5-.139),.521,4.349,.226,.484,putty)
  }
  storefront(axis+door/2,w-axis-door/2,long?8:2)
  course(w,4.685,.32,.39,putty)
  let offset=0
  widths.forEach((v,i)=>{
   const p=v*a,x=offset+p/2,narrow=v<1
   for(let k=0;k<7;k++){
    const y=4.703+k*3.759,h=k===6?t-y:3.759,b=y+(k===6?.844:.709),e=y+(k===6?3.198:3.043)
    if(narrow){
     for(const f of [-1,1])bay(x+f*p*.212,p*.424,y,y+h,p*.232,b,e,wallColor,.19,'sash',0)
     for(const f of [-1,1])panel(x+f*p*.462,-p*.038,p*.038,y,y+h,0,wallColor)
     if(mid)for(const f of [-1,1])ledge(x+f*p*.464,.098,y+h*.5,h-.043,.112,stone)
    }else bay(x,p,y,y+h,p*(long?.615:.561),b,e,wallColor,.245,'sash',0)
    if(k===6&&!narrow){
     ledge(x,p*.756,e+.12,.243,.273,cream)
     if(hi)for(const s of [-1,1]){
      const u=x+s*p*.362
      ledge(u,.167,b+.977,2.357,.219,corn)
      scroll(u,e+.113,.342,.136,s,stone)
     }
    }
    if(hi&&!narrow&&k<2){
     frame(x,(e+b)/2,.031,p*.68,e-b+.281,.088,.095,cream)
     ledge(x,.259,e+.155,.3,.208,stone)
    }
   }
   if(narrow){
    ledge(x,p*.86,8.404,.348,.312,cream)
    if(mid)for(const f of [-1,1]){
     ledge(x+f*.212,.227,27.024,.691,.283,stone)
     if(hi)fan(x+f*.212,26.828,.29,.21,.312,4,pale)
    }
   }
   if(i%3===1)trim(x,t+.192,-.01,.974,.408,.55,putty,1,true)
   offset+=p
  })
  course(w,8.424,.246,.407,cream)
  course(w,27.093,.261,.312,putty)
  cornice(w,t-.457,1.814,long?22:8)
  trimTop(w,t,corn)
  for(const [y,h,d,C] of [[4.933,.122,.512,cream],[7.909,.153,.401,putty],[8.136,.179,.539,cream],[8.572,.134,.57,cream],[26.899,.123,.474,stone],[t-.32,.142,1.917,cream],[t-.121,.187,1.667,corn]])
    course(w,y,h,d,C)
  for(const u of [.403,w-.403]){
    ledge(u,.823,15.289,30.319,.256,wallColor)
    ledge(u,.949,2.413,4.513,.422,edge)
    for(const v of [.486,4.228,4.698,8.421,27.071,t-1.096])ledge(u,1.044,v,.493,.586,putty)
    if(mid)for(let j=0;j<28;j++)ledge(u,.859,8.932+j*.647,.04,.274,putty)
  }
  times(widths.length,i=>{
    const x=(i+.5)*w/widths.length
    if(mid)for(const f of [-1,1]){
     ledge(x+f*.318,.228,t-1.084,.59,1.264,corn)
     ledge(x+f*.318,.291,t-.887,.129,1.566,cream)
    }
  })
  if(front||long){
   mark(front?'C7-X01':'C7-X02')
   hood(axis,door,4.039,front?3.119:1.508,bronze,front?4:2)
   if(study||front){
    const d=front?3.166:1.55
    trim(axis,4.394,d,door*.911,.559,.123,'5e432e',1,true)
    m.title(front?'SOUTHLAND':'HOTEL',axis,4.41,d+.012,door*.823,.374,cream)
   }
   if(hi)for(const f of [-1,1]){
    const u=axis+f*(door*.5+.119)
    trim(u,3.11,.449,.254,.213,.453,bronze)
    lathe(u,3.211,.288,[[0,.089],[.113,.193],[.34,.158],[.41,0]],cream)
   }
  }
 }

 for(const r of entries){
  const id=r.id.split('-')[1]
  if(id[0]==='X')continue
  mark(r.id)
  const pts=rings[id].p,h=name==='Maurice'?27.9:name==='RioGrande'&&id==='R01'?30.339:r.h
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'807462')
  }
  if(name==='LaMode'){
   const idx=id==='P18'?4:0
   for(let i=0;i<pts.length;i++){
    const w=wall(pts[i],pts[(i+1)%pts.length])
    if(i===idx)mode(w,Number(id.slice(1))-17)
    else if(id==='P17'&&[2,3].includes(i)||id==='P18'&&[0,1,2].includes(i)||id==='P19'&&[1,2].includes(i)){
     if(i===2){
      strip(w,.12,4.477,brick);windowRow(w,4.477,h,3,brick,.435)
     }else strip(w,.12,h,brick)
    }else if(id==='P17'&&i===4||id==='P17'&&i===5)strip(w,.12,h,brick)
   }
   if(id==='P18')m.blank(1005.065,107.84,4.866,4.128,9.66,grey,h)
   yield null
   continue
  }
  for(const [j,[x,z,u,v,b]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(name==='Maurice')maurice(w,h,j)
   if(name==='RioGrande')linz(w,h,j,id)
   if(name==='Southland')south(w,h,j)
   if(name==='Praetorian'){
    if(id==='P11'&&j===7)tower(w,h,true)
    else if(id==='P11'&&j===2)tower(wall(pts[3],pts[8]),h,false)
    else if(id==='P11'&&j>=3&&j<=6)continue
    else if(b>55)strip(w,b,h,putty)
    else{
     strip(w,.12,9.23,clay)
     for(let k=0;k<13;k++)windowRow(w,9.23+(h-9.23)*k/13,9.23+(h-9.23)*(k+1)/13,Math.max(1,Math.round(w/3.25)),brick,.437)
     trimTop(w,h,putty)
    }
   }
   if(mid)yield null
  }
  if(name==='Southland'){
   // The dashed ninth story on sheet 7 is set back from the street parapet.
   const sum=[[513.42,25.52],[524.046,25.52],[524.046,47.296],[513.42,47.296]]
   for(let k=0;k<4;k++)windowRow(wall(sum[k],sum[(k+1)%4]),h,34.747,k%2?7:3,putty,.43)
   m.blank(513.261,25.367,10.938,22.081,34.912,stone,34.747)
  }
 }
 return m.finish()
}
