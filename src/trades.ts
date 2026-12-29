// Survey 26 in projected metres. March 1947, Commerce, Poydras, Record and Elm.
function* buildTradesLandmark(name,entries,level,study=false){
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
  const metal=name==='Dorsey'?sash:name==='Cullum'?'574437':name==='Kahn'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Cullum'||name==='Dorsey')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Kahn'?.084:name==='Dorsey'?.081:.048,spring-s))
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
 function cullum(w,j,b,t){
  if(j===1||j===3){
   strip(w,b,t,brick);trimTop(w,t,grey)
   if(j===3){
    // Painted panel on the west wall seen above its neighbor in the 1945 Elm view.
    const x=w-4.86
    rect(x,14.28,.031,9.62,2.89,oxide)
    for(const [q,k] of ['CULLUM','& BOREN'].entries())m.title(k,x,14.94-q*1.28,.061,8.4,1.026,cream,{'&':'653310011223053665 6455'})
   }
   return
  }
  const front=j===0,base=4.698
  if(front){
   retail(0,w,base,creamStone,.5,1.171)
   for(const x of [.298,w-.298,w/2-1.287,w/2+1.287]){
    ledge(x,.425,2.394,4.56,.182,creamStone)
    ledge(x,.507,.477,.72,.211,grey)
    if(mid)for(const y of [1.199,2.102,3.005,3.908])rect(x,y,.196,.425,.013,grey)
   }
  }else{
   service(0,w*.51,base,clay,3.535)
   retail(w*.51,w*.49,base,brick,.737,.728)
  }
  const a=w/3
  times(3,k=>{
   const y=base+k*(t-base)/3,h=y+(t-base)/3,c=front&&!k?creamStone:brick
   times(3,i=>{
    const x=a*(i+.5)
    bay(x,a,y,h,a*.746,y+.694,h-.674,c,.237,'sash',2)
    ledge(x,a*.81,y+.627,.137,.149,putty)
    if(mid){
     ledge(x,a*.814,h-.514,.234,.092,front&&!k?putty:clay)
     times(3,f=>trim(x+(f-1)*a*.248,h-1.212,-.164,a*.239,.053,.09,bronze))
    }
   })
  })
  for(const y of [base,base+(t-base)/3,t-.38])course(w,y,.337,.244,putty)
  course(w,t-.09,.18,.31,stone)
 }
 // Exterior stair runs appear in both the earlier trade photograph and the 1978 survey.
 function escapeRun(x,width,H){
  const z=1.03,a=width/2-.154
  times(5,i=>{
   const y=4.632+i*H
   trim(x,y,z,width,.098,z+.074,iron,1,true)
   trim(x,y+.968,z,width,.065,.064,iron,1,true)
   times(hi?14:mid?7:3,k=>{
    const n=hi?13:mid?6:2
    trim(x+(k/n-.5)*(width-.062),y+.495,z,.043,.948,.048,iron)
   })
   for(const q of [-1,1]){
    trim(x+q*(width/2-.033),y+.969,z-.018,.053,.054,z,iron,1,true)
    if(mid)trim(x+q*(width/2-.033),y+.462,z/2,.044,.949,.047,iron)
   }
   if(i<4){
    const sign=i%2?-1:1
    for(const d of [.282,.943]){
     line(x-a*sign,y,x+a*sign,y+H,d,.112,iron)
     line(x-a*sign,y+.922,x+a*sign,y+H+.922,d,.055,iron)
    }
    const n=hi?19:mid?13:7
    times(n,k=>{
     const u=x+sign*a*(2*(k+.5)/n-1),h=y+H*(k+.5)/n
     trim(u,h,.957,2*a/n+.026,.055,.698,iron,1,true)
     if(mid&&k%2===0)trim(u,h+.457,.953,.035,.916,.05,iron)
    })
   }
  })
  const top=4.632+H*4
  for(const u of [x-.39,x+.39])trim(u,(tTop()+top)/2,.365,.063,tTop()-top,.093,iron,1,true)
  function tTop(){return 26.43}
  times(hi?17:9,k=>trim(x,top+.26+k*(26-top)/(hi?17:9),.366,.79,.048,.058,iron,1,true))
  for(const y of [top+.63,25.09])for(const u of [x-.39,x+.39])trim(u,y,.347,.062,.054,.37,iron,1,true)
 }
 function dorsey(w,j,b,t){
  if(j===1){strip(w,b,t,clay);trimTop(w,t,grey);return}
  const west=j===3,front=j===2,n=west?13:3,a=w/n,base=4.65,H=(t-base-.92)/5
  times(n,i=>{
   const x=(i+.5)*a,stair=west&&(i===2||i===10),centre=west&&i===6
   if(front&&i===1||west&&(i===0||i===5))retail(i*a,a,base,clay,.5,.87)
   else if(!front&&(!west&&i!==1||west&&(i===7||i===11)))service(i*a,a,base,clay,a*.787)
   else if(!west||i<3)bay(x,a,.12,base,a-.693,.496,4.213,clay,.311,'shop',1)
   else bay(x,a,.12,base,a*.674,1.423,3.985,brick,.214,'sash',2)
   if(centre){
    stripCentre(x,a,base,t-.92)
   }else times(5,k=>{
    const y=base+H*k,top=y+H,arch=k===4
    const aw=a*.733
    if(arch){
     const dx=a/3
     times(3,q=>bay(x+(q-1)*dx,dx,y,top,dx*.602,y+.672,top-.719,clay,.233,'arch',0))
    }else bay(x,a,y,top,aw,y+(k?.751:.523),top-.636,clay,.219,'sash',k?2:1)
    ledge(x,arch?a*.905:aw+.125,y+(arch?.624:k?.716:.47),.138,.127,pale)
    if(mid&&!arch){
     const c=k?3:2
     for(let l=1;l<c;l++)trim(x+aw*(l/c-.5),y+H*.51,-.072,.116,H-1.147,.181,creamStone,1,true)
     trim(x,y+(k?H*.54:H*.674),-.088,aw,.064,.135,creamStone)
    }
    if(hi&&!stair){
     ledge(x,a*.777,top-.464,.186,.059,brick)
     times(15,f=>rect(x+(f-7)*a*.049,top-.465,.063,.016,.185,'ab7563'))
    }
   })
   if(stair)escapeRun(x,a*.799,H)
  })
  times(n+1,i=>{
   const x=i===0?.169:i===n?w-.169:i*a
   ledge(x,.338,(base+t-1.1)/2,t-base-1.1,.159,brick)
   if(mid)ledge(x,.516,2.369,4.499,.139,brick)
  })
  strip(w,t-.92,t,brick)
  course(w,4.621,.177,.257,stone);course(w,4.393,.138,.176,grey)
  course(w,t-1.017,.263,.24,clay);course(w,t-.072,.144,.229,grey)
  if(front){
   trim(w/2,t+.244,.137,w*.414,.542,.39,brick,1,true)
   m.title('THE DORSEY COMPANY',w/2,t-.482,.152,w-.43,.585,cream)
   if(mid&&study)for(const [i,s] of ['THE DORSEY COMPANY','OFFICE FURNITURE','PRINTERS LITHOGRAPHERS','BLANK BOOK MAKERS'].entries())m.title(s,w/2,base+(i+1)*H,.196,w-.684,.38,pale)
   // Dark transom strip and divided shop heads, before the later mirror cladding.
   for(const q of [0,1,2]){
    const u=(q+.5)*a
    trim(u,4.087,.157,a-.36,.487,.269,iron,1,true)
    if(mid)times(10,i=>rect(u+(i-4.5)*(a-.4)/10,4.088,.168,(a-.51)/10-.026,.389,'453c32'))
   }
   for(const u of [.206,w-.206]){
    ledge(u,.406,2.22,4.198,.21,clay)
    for(const y of [.421,3.687,4.079])ledge(u,.528,y,.225,.27,putty)
   }
   // Blade is normal to Commerce. Two rods return to the center pier.
   const x=a,y=8.13
   for(const hh of [y-.499,y+.525])trim(x,hh,3.566,.105,.108,3.65,iron,1,true)
   trim(x,y,3.654,.226,1.486,3.51,iron,1,true)
   const A=pos(x,0,.146),B=pos(x,0,3.654)
   for(const [u,v] of [[A,B],[B,A]]){
    wall([u[0],u[2]],[v[0],v[2]])
    m.title('DORSEY',1.754,y,.127,3.318,.613,pale)
    for(const [k,h] of [['THE',y+.474],['CO',y-.489]])m.title(k,1.754,h,.128,.84,.242,pale)
   }
  }
 }
 function stripCentre(x,a,base,h){
  panel(x,-a/2,a/2,base,h,0,brick)
  if(mid)times(5,i=>ledge(x,a-.54,base+(i+.5)*(h-base)/5,.163,.093,clay))
 }

 function college(w,j,b,t){
  if(j!==2&&j!==3){strip(w,b,t,clay);trimTop(w,t,grey);return}
  const com=j===2
  // East to west on Commerce. The 2006 stair is distinct from the shop doors.
  const divisions=com?[0,.263,.524,.71,1]:[0,.199,.399,.599,.799,1]
  times(divisions.length-1,i=>{
   const l=w*divisions[i],a=w*(divisions[i+1]-divisions[i]),x=l+a/2
   if(com&&i===0){
    retail(l,a,4.269,putty,.243,.926)
   }else if(com&&(i===1||i===3))retail(l,a,4.269,putty,.5,.734)
   else if(!com&&i===4)service(l,a,4.269,clay,3.595)
   else bay(x,a,.12,4.269,a-.564,.556,3.988,buff,.261,'shop',3)
   times(2,k=>{
    const u=l+(k+.5)*a*.5
    bay(u,a/2,4.269,t,a*.333,5.209,7.772,brick,.188,'sash',1)
    ledge(u,a*.367,5.129,.164,.148,putty)
    if(mid)ledge(u,a*.381,7.991,.351,.07,clay)
   })
   ledge(l+.167,.324,2.209,4.236,.141,putty)
   if(mid)for(const y of [.399,3.992])ledge(l+.181,.431,y,.423,.192,grey)
  })
  for(const y of [4.294,8.472,t-.106])course(w,y,.216,.219,putty)
  if(mid)course(w,8.671,.132,.286,stone)
 }
 function kahn(w,j,b,t){
  if(j!==2&&j!==3){strip(w,b,t,buff);trimTop(w,t,grey);return}
  const elm=j===2,n=elm?4:6,a=w/n
  // Four-sided transom grids with broad centre glass and narrow flanks.
  times(n,i=>{
   const x=(i+.5)*a,aw=a*.822
   if(elm&&i===1||!elm&&i===4)retail(i*a,a,4.79,creamStone,.5,1.116)
   else bay(x,a,.12,4.79,a-.559,.51,4.253,creamStone,.352,'shop',2)
   bay(x,a,4.79,t,aw,5.604,8.715,creamStone,.203,'sash',0)
   for(const q of [-1,1]){
    const u=x+q*aw*.272
    trim(u,7.142,-.045,.125,3.113,.188,charcoal,1,true)
    trim(x+q*aw*.389,6.893,-.086,aw*.221,.103,.15,charcoal)
    if(mid)trim(x+q*aw*.482,7.152,-.054,.089,3.094,.17,charcoal)
   }
   trim(x,8.012,-.052,aw,.122,.17,charcoal,1,true)
   if(mid){
    times(16,k=>rect(x+aw*((k+.5)/16-.5),8.377,-.126,.039,.609,charcoal))
    rect(x,8.383,-.122,aw,.044,charcoal)
    if(hi)times(3,k=>trim(x+(k-1)*aw*.154,6.8,-.152,.044,2.325,.078,charcoal))
   }
   if(hi)for(const y of [4.954,5.268,8.94])rect(x,y,.011,a,.012,'a89681')
  })
  for(const [y,h,d] of [[4.791,.124,.167],[5.469,.143,.145],[9.16,.118,.142],[t-.195,.192,.255],[t-.059,.118,.32]])course(w,y,h,d,putty)
  // The 1939 negative shows repeating reliefs, but does not resolve their motif.
  if(mid)times(6*n,k=>{
   const x=w*(k+.5)/(6*n),a=w/(6*n)
   for(const q of [-1,1]){
    ledge(x+q*.396*a,.046,9.662,.691,.056,buff)
    ledge(x,.675*a,9.661+q*.308,.046,.071,putty)
    if(hi){
     line(x,9.661+q*.253,x+a*.225,9.661,.103,.071,putty)
     line(x,9.661+q*.253,x-a*.225,9.661,.103,.071,putty)
    }
   }
   if(hi)loop(x,9.661,.151,.097,.122,.044,stone,0,2*PI,12,.158)
  })
  if(!elm){
   // A narrow double-faced panel projects from the northwest corner toward Lamar.
   const x=.336
   for(const y of [6.574,9.92])trim(x,y,1.741,.073,.108,1.834,iron,1,true)
   trim(x,7.59,2.554,.252,5.147,1.663,'47292a',1,true)
   trim(x,7.62,2.438,.267,6.158,1.43,'47292a',1,true)
   const A=pos(x,0,.887),B=pos(x,0,2.55)
   for(const [u,v] of [[A,B],[B,A]]){
    wall([u[0],u[2]],[v[0],v[2]])
    for(const q of [-1,1]){
     rect(.83+q*.656,7.575,.148,.03,5.967,ochre)
     rect(.83,7.575+q*2.976,.148,1.341,.035,ochre)
    }
    for(const [i,s]of ['E M','K','A','H','N','&','CO'].entries()){
     const y=10.153-i*.854
     m.title(s,.83,y,.161,s.length>1?1.154:.622,.568,cream,{'&':'653310011223053665 6455'})
     if(hi&&i>0&&i<5)for(const q of [-1,1])rect(.83-.226,y+.268*q,.179,.227,.041,cream)
    }
   }
  }
 }
 // The covered corner at Elm and Record is open at street level. The ramp behind is closed.
 function garage(w,j,b,t){
  if(j!==2&&j!==3){strip(w,b,t,brick);trimTop(w,t,grey);return}
  const elm=j===2,w0=elm?w-13.44:6.14,n=elm?6:8,H=4.721
  if(elm){
   const a=w0/3
   retail(0,a,H,clay,.52,.686)
   service(a,a,H,brick,a-.875,3.87);service(a*2,a,H,brick,a-.87,3.87)
  }else{
   const a=(w-w0)/6
   times(6,i=>{
    if(i===0||i===4)service(w0+i*a,a,H,brick,a-.787,3.881)
    else bay(w0+(i+.5)*a,a,.12,H,a*.731,1.247,4.071,brick,.228,'sash',3)
   })
  }
  times(n,i=>{
   const a=w/n,x=(i+.5)*a
   for(const k of [0,1]){
    const y=H+k*(t-H)/2
    bay(x,a,y,y+(t-H)/2,a*.785,y+1.157,y+3.893,brick,.263,'sash',3)
    ledge(x,a*.813,y+1.094,.164,.141,grey)
    if(mid){
     ledge(x,a*.859,y+4.143,.39,.114,clay)
     times(3,l=>trim(x+(l-1)*a*.197,y+2.525,-.09,.075,2.748,.189,iron))
     if(hi)for(const q of [-1,1])rect(x,y+2.525+q*.66,-.161,a*.785,.053,iron)
    }
   }
   ledge(x-a*.458,.346,(t+H)/2,t-H,.129,clay)
  })
  for(const y of [H,9.628,t-.35])course(w,y,.36,.21,grey)
  if(elm){
   const L=w0,W=13.44
   for(const h of [.124,H]){
    face(pos(L,h,0),pos(w,h,0),pos(w,h,-6.14),pos(L,h,-6.14),h===H?grey:'80776a',.86)
   }
   face(pos(L,.12,0),pos(L,H,0),pos(L,H,-6.14),pos(L,.12,-6.14),brick)
   for(const u of [L+.253,w-6.72,w-.322]){
    trim(u,2.372,-.067,.486,4.563,.505,grey,1,true)
    for(const y of [.527,4.177])trim(u,y,.011,.625,.797,.657,putty,1,true)
    trim(u,4.43,-.017,.469,.61,6.161,grey,1,true)
   }
   const A=pos(L,0,-6.14),B=pos(w,0,-6.14)
   wall([A[0],A[2]],[B[0],B[2]])
   retail(0,W*.5,H,brick,.32,.612)
   service(W*.5,W*.5,H,clay,4.295,3.686)
  }
 }
 for(const r of entries){
  const h=r.h
  mark(r.id)
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  if(name==='Kahn'){
   const P=r.p.map(pt),E=r.edges[1]
   const side=wall(pt([E[2],E[3]]),P[2])
   panel(0,0,side,.12,h,-.025,clay)
   const rear=wall(P[4],P[5])
   panel(0,0,rear,.12,h,-.025,clay)
  }
  for(const [j,[x,z,u,v,b,t]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   // Shared walls are cropped from the district edge list. Close their inside
   // faces 25 mm behind the boundary so isolated exports keep an intact shell.
   if(b>.13)panel(0,0,w,.12,b,-.025,clay)
   if(name==='Cullum')cullum(w,j,b,t)
   if(name==='Dorsey')dorsey(w,j,b,t)
   if(name==='College')college(w,j,b,t)
   if(name==='Kahn')kahn(w,j,b,t)
   if(name==='Garage')garage(w,j,b,t)
   if(mid)yield null
  }
 }
 return m.finish()
}
