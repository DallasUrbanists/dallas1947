// March 1947. Sanborn 3, 4, 11, 60. Archive LM-20261228-2221 records evidence and uncertainties.
function* buildYoungElm(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,loop,course,mark,windowState,title,line,lathe,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334'
 const {cos,sin,PI}=Math
 const times=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const panel=(x,l,r,b,t,d,c)=>{if(r>l+.001&&t>b+.001)rect(x+(r+l)/2,(b+t)/2,d,r-l,t-b,c,1,c===brick||c===clay?-2:-1)}
 function surround(x,b,t,w,d,c){
  for(const s of [-1,1])trim(x+s*(w+.105)/2,(b+t)/2,d,.105,t-b,d+.01,c)
  trim(x,t+.055,d,w+.22,.11,d+.01,c)
 }
 // Wall cells stop at jambs. Intrados, head, threshold and glass share an edge.
 function roomFor(x,s,door){
  if(s>1.2)return (Math.floor(x*17+s*13)%11+11)%11/11
  if(name==='Wade')return 4
  if(name==='Volk')return 2
  if(door)return 2
  return .24
 }
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',rise=r,spring=arched?e-rise:e
  if(!mid&&kind==='sash'&&s>4.9){
   panel(x,-w/2,w/2,b,t,0,color)
   windowState(roomFor(x,s,door))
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
   windowState(roomFor(x,s,door))
   const n=hi?22:mid?12:6
   times(n,i=>{
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+rise*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.105,r+.132,rise+.132,.122,clay,0,PI,n,.115)

  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal='53493b'
  windowState(roomFor(x,s,door))
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>{
   if(hi&&s<8)trim(u,y,z+.064,width,height,.076,metal,1,true)
   else rect(u,y,z+.024,width,height,metal)
  }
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
   trim(x,s+.015,.031,2*r,.03,depth+.041,deep,1,true)
   if(mid)for(const side of [-1,1]){
    trim(x+side*(r-.048),s+1.18,z+.075,.077,2.326,.095,bronze,1,true)
    if(hi)for(const v of [.326,1.081,2.094])trim(x+side*(r-.051),s+v,z+.103,.031,.119,.056,gold,1,true)
   }
   rail(x,s+.19,2*r,.38)
   if(mid&&name!=='Volk')for(const u of [-1,1]){
    trim(x+u*.136,s+1.15,z+.148,.042,.49,.052,gold,1,true)
    for(const dy of [-.214,.214])trim(x+u*.136,s+1.15+dy,z+.131,.057,.059,.146,bronze,1,true)
    trim(x+u*r*.5,s+1.88,z+.048,r-.08,.054,.05,metal)
   }
  }else if(reduced){
   if(mid&&!hi)rect(x,(s+e)*.5,z+.02,2*r,.067,iron)
   if(hi)trim(x,s-.046,.086,2*r+.07,.092,depth+.09,stone)
  }else if(mid)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,stone)
  if(hi&&!reduced){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop'){
    // Slender bronze stops and a fully returned display sill.
    const span=2*r
    trim(x,s+.04,.084,span,.08,depth+.092,bronze,1,true)
    for(const u of [l+.064,h-.064])trim(u,(s+e)/2,z+.087,.026,e-s,.103,gold,1,true)
    for(const y of [s+.154,e-.761,e-.599])trim(x,y,z+.073,span,.027,.088,bronze,1,true)
   }
   if(kind==='shop')times(6,i=>{if((i+1)*(bars+1)%7)rail(l+2*r*(i+1)/7,e-.33,.03,.66)})
  }
 }
 // The facade frame runs left to right when seen from the street.
 const buff='c9b69c',grey='928777'
 function strip(w,b,t,c){panel(0,0,w,b,t,0,c)}
 function windowRow(w,b,t,n,c,frac=.58,bars=0,kind='sash'){
  const a=w/n
  times(n,i=>bay((i+.5)*a,a,b,t,a*frac,b+.19*(t-b),t-.15*(t-b),c,.18,kind,bars))
 }
 function trimTop(w,t,c){
  course(w,t-.127,.254,.16,c)
  if(mid)course(w,t-.49,.106,.103,c)
 }
 // Bridges across the shallow ledges at the head of each window group.
 function ledge(x,w,y,h,d,c=stone){trim(x,y,d,w,h,d+.018,c)}
 function roof(r,h,col='887d70'){
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,col)
  }
 }
 // D08 3, D246 item 52. The name on the older plate is not a 1947 sign.
 const warm='fff1c4',cream='e7d9c7',plaster='ccbda9',lintel='a59887',slate='485358'
 function crown(w,t){
  // Projected folded-metal profile turns the narrow diagonal.
  for(const [y,h,d,c]of [[.76,.16,.096,lintel],[.495,.36,.153,buff],[.245,.14,.34,deep],[.097,.157,.39,stone]])trim(w/2,t-y,d,w+.006,h,d+.007,c,1,true)
  if(hi)for(const y of [.81,.35,.18,.036])ledge(w/2,w,t-y,.037,.43-y*.344,pale)
 }
 function pier(x,b,t,d,hue,wide=.28){
  trim(x,(b+t)/2,d,wide,t-b,d+.036,hue,1,true)
  if(!mid)return
  for(const [y,h,w]of [[b+.16,.32,.184],[b+.42,.16,.101],[t-.32,.21,.086],[t-.1,.17,.202]]){
   trim(x,y,d+.09,wide+w,h,d+.119,hue,1,true)
   if(hi)ledge(x,wide+w+.024,y+h/2,.042,d+.113,pale)
  }
 }
 function warehouse(j,w,h){
  const n=[4,1,6,4,6,4][j],a=w/n
  times(n,i=>{
   const x=(i+.5)*a,door=j===1||j===3&&i===1||j===5&&i===2||j===0&&i===0
   if(j===4&&i===3){
    panel(x,-a*.5,a*.5,.12,5.79,0,plaster)
    trim(x,2.212,.036,a-.42,4.17,.07,bronze)
    if(mid)times(18,r=>rect(x,.27+r*.22,.046,a-.46,.032,iron))
   }else bay(x,a,.12,5.79,door?Math.min(2.27,a-.32):a*.778,door?.125:.64,4.74,plaster,door?.715:.288,door?'door':'shop',door?1:2)
   for(const [b,t]of [[5.79,10.6],[10.6,15.28],[15.28,h]]){
    const win=j===1?1.02:a*(j===5?.511:.558)
    bay(x,a,b,t,win,b+.69,t-(t===h?1.34:.57),plaster,.204,'sash',1)
    if(mid){
     ledge(x,win+.27,b+.599,.144,.155,stone)
     ledge(x,win+.261,t-(t===h?1.217:.45),.19,.085,lintel)
    }
    if(hi)for(const s of [-1,1])trim(x+s*(win/2+.046),.5*(b+t)-(t===h?.327:0),.038,.087,t-b-(t===h?1.92:1.18),.104,buff)
   }
   if(i)pier(i*a,.12,5.214,.164,stone,.312)
   if(hi)for(const side of [-1,1]){
    const u=x+side*(a*.444)
    if(j!==1)times(8,k=>rect(u,.375+k*.634,.012,a*.089,.013,lintel))
   }
  })
  course(w,5.313,.28,.242,stone);course(w,5.65,.108,.167,lintel)
  if(mid)for(const y of [10.5,15.18])course(w,y,.099,.08,buff)
  crown(w,h)
 }
 // Young Street front and Park Avenue. The file room backs up to the alley.
 function offices(j,w,h){
  const n=[3,9,3,9][j],a=w/n
  if(j===3){
   strip(w,.12,h,clay);trimTop(w,h,stone);return
  }
  times(n,i=>{
   const x=(i+.5)*a,door=j===0&&i===1||j===1&&i===1||j===2&&i===0
   const file=(j===2||j===1&&i===8)&&!door
   bay(x,a,.12,4.61,door?2.08:a*(file?.399:.645),door?.124:file?2.34:.774,3.851,brick,door?.86:.256,door?'door':'sash',door?1:1)
   if(door){
    for(const s of [-1,1])pier(x+s*1.354,.12,4.076,.228,buff,.314)
    ledge(x,3.29,4.11,.21,.354,pale)
    if(hi)for(let a=0;a<4;a++)ledge(x,2.936+a*.09,3.976+a*.077,.051,.284+a*.03,stone)
   }
   for(const [b,t]of [[4.61,8.27],[8.27,h]]){
    const wide=(a*.599),y=b+.55,e=t-.842
    bay(x,a,b,t,wide,y,e,brick,.203,'sash',1)
    if(mid)ledge(x,wide+.392,e+.112,.204,.129,stone)
    if(hi){
     for(const s of [-1,1])trim(x+s*wide*.42,y-.17,.14,.154,.213,.155,buff)
     times(8,u=>rect(x+((u+.5)/8-.5)*(wide+.39),e+.109,.139,.012,.18,deep))
    }
   }
  })
  course(w,4.522,.219,.163,buff)
  course(w,11.59,.148,.104,sand)
  trimTop(w,h,stone)
 }
 // Fireproof 1931 film exchange. Seven vaults lie behind the rear inspection
 // band, so they generate no extraneous street doors or rooftop buildings.
 function exchange(j,w,h){
  if(j!==3&&j!==4){
   if(j===2){
    strip(w,3.18,h,clay)
    for(let i=0;i<3;i++)bay((i+.5)*w/3,w/3,.12,3.18,2.16,.125,2.954,clay,.266,'door',1)
   }else strip(w,.12,h,clay)
   return
  }
  const n=j===3?7:5,a=w/n
  times(n,i=>{
   const x=(i+.5)*a,door=j===4?i===2:i===4,vault=j===3&&i<3
   if(vault){
    stripCell(x,a,.12,5.078,brick)
    if(mid){
     ledge(x,1.7,3.768,.577,.062,iron)
     times(hi?8:4,r=>ledge(x,1.615,3.53+r*(hi?.066:.144),.038,.101,bronze))
    }
   }else bay(x,a,.12,5.078,a*.77,door?.123:.894,4.083,brick,door?.819:.232,door?'door':'shop',door?1:3)
   bay(x,a,5.078,h,a*.768,5.8,9.164,brick,.215,'sash',3)
   if(mid)for(const y of [5.751,9.244])ledge(x,a*.8,y,.132,.136,stone)
   if(door){
    surround(x,.12,4.33,a*.78+.236,.225,pale)
    ledge(x,a*.78+.55,4.484,.131,.439,stone)
   }
   if(i){
    trim(i*a,5.158,.135,.367,9.794,.151,brick,1,true)
    for(const y of [.49,9.926])ledge(i*a,.41,y,.329,.177,stone)
   }
   if(hi)for(let r=1;r<8;r+=2)rect(x-.384*a+r*a*.096,7.49,-.17,.019,3.309,iron)
  })
  course(w,5.06,.176,.148,buff);trimTop(w,h,pale)
 }
 function stripCell(x,a,b,t,c){panel(x,-a/2,a/2,b,t,0,c)}
 // The first three edges and the little closing edge form one Elm display front.
 // D08 11 shows the half storey. Only the easterly stair reaches 95 ft.
 function shopfront(r){
  const w=wall(pt(r.p[7]),pt(r.p[3])),n=5,a=w/n
  for(let i=0;i<n;i++){
   const x=a*(i+.5),door=i===2
   bay(x,a,.12,5.38,a-.512,door?.125:.397,4.651,stone,door?1.714:.382,door?'door':'shop',door?3:1)
   if(door){
    for(let j=0;j<4;j++){
     const l=x+(j-1.5)*(a-.512)/4
     trim(l,.33,-1.669,.887,.39,.046,bronze)
     if(mid){
      const pull=l+(j%2?-.287:.287)
      trim(pull,1.22,-1.562,.039,.49,.047,gold,1,true)
      for(const y of [.997,1.443])trim(pull,y,-1.58,.05,.048,.16,gold,1,true)
     }
    }
    if(hi)times(12,i=>times(5,j=>{
     const u=x-(a-.512)/2+i*(a-.512)/12,d=-j*.339
     if((i+j)%2===0)face(pos(u,.129,d),pos(u+(a-.512)/12,.129,d),pos(u+(a-.512)/12,.129,d-.339),pos(u,.129,d-.339),deep)
    }))
   }
   // mezzanine glazing and four full sales floors over grade
   for(const [b,t]of [[5.38,7.464],[7.464,12.012],[12.012,16.552],[16.552,21.092],[21.092,r.h]]){
    const top=t-(t===r.h?1.451:t<8?.308:.591)
    bay(x,a,b,t,a*.78,b+(b<6?.271:.719),top,stone,.252,'sash',2)
    if(mid)for(const y of [top+.031,b+(b<6?.223:.676)])ledge(x,a*.792,y,.082,.092,bronze)
    if(hi&&t<r.h&&t>8){
     trim(x,t,.036,a*.729,.822,.063,edge)
     for(const q of [-1,1])rect(x+q*.917,t,.048,.051,.788,stone)
    }
   }
   if(i){
    pier(a*i,.124,5.196,.198,bronze,.266)
    trim(a*i,15.482,.195,.426,20.17,.211,pale,1,true)
    if(mid)for(const s of [-1,1])trim(a*i+s*.163,15.52,.23,.069,20.068,.068,buff)
    if(hi)for(const s of [-1,0,1])ledge(a*i+s*.096,.046,15.53,19.988,.224,edge)
   }
  }
  course(w,5.29,.272,.228,bronze);course(w,25.721,.214,.28,stone);trimTop(w,r.h,pale)
 }
 function volk(r){
  const part=Number(r.id.split('P')[1])
  if(part===9)shopfront(r)
  for(const [j,[x,z,u,v,b,t]]of r.edges.entries()){
   if(part===9&&[0,1,2,7].includes(j))continue
   const w=wall(pt([x,z]),pt([u,v]))
   const start=b>24?b:.12
   if(part===12&&j===2||part===11&&j===0){
    const n=part===12?3:1
    times(n,i=>bay((i+.5)*w/n,w/n,.12,4.4,2.45,.123,3.715,clay,.35,'door',1))
    times(4,i=>windowRow(w,4.4+i*5.02,4.4+(i+1)*5.02,n,brick,.46,1))
    strip(w,24.48,t,brick)
   }else if(part===11&&j===1){
    strip(w,.12,10.49,clay)
    times(4,i=>windowRow(w,10.49+i*4.4,10.49+(i+1)*4.4,5,brick,.4,1))
    strip(w,28.09,t,brick)
   }else strip(w,start,t,brick)
   if(w>1)trimTop(w,t,buff)
  }
  if(part===12){
   const a=pt(r.p[5]),b=pt(r.p[6]);wall(a,b)
   // Compact fan enclosure, set back from the alley parapet.
   trim(6.12,27.365,-2.41,4.714,4.45,4.32,clay,1,true)
   trim(6.12,29.648,-2.275,4.989,.175,4.58,stone,1,true)
   for(let k=0;k<2;k++){
    const x=5.1+2.04*k
    trim(x,27.36,-2.361,1.496,1.74,.064,iron,1,true)
    times(hi?12:6,i=>trim(x,26.62+i*(hi?.132:.266),-2.279,1.456,.049,.128,bronze))
   }
  }
 }

 // D08 sheet 4 marks the 34 ft shop block, 40 ft auditorium and 60 ft stage.
 function theater(r){
  const [A,B,C,D]=r.p.map(pt)
  const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
  const cuts=[0,378/1233,1-201/1233,1],levels=[10.363,12.192,r.h]
  levels.forEach((y,i)=>{
   const a=lerp(A,D,cuts[i]),b=lerp(B,C,cuts[i]),c=lerp(B,C,cuts[i+1]),d=lerp(A,D,cuts[i+1])
   const p=([x,z])=>[x,y,z]
   face(p(a),p(b),p(c),p(d),'766d65')
   for(const [u,v]of [[b,c],[d,a]]){
    const w=wall(u,v)
    strip(w,.12,y,clay);trimTop(w,y,brick)
   }
   if(i)strip(wall(a,b),levels[i-1],y,brick)
  })
  let w=wall(C,D)
  for(let i=0;i<3;i++){
   if(i===1)bay(w*.5,w/3,.12,4.63,2.52,.13,4.22,brick,.212,'door',1)
   else stripCell((i+.5)*w/3,w/3,.12,4.63,brick)
  }
  strip(w,4.63,r.h,brick);trimTop(w,r.h,buff)
  // Wired glass appears on the fly roof. Exact curb section is uncertain.
  trim(w*.5,r.h+.144,-4.071,2.137,.294,2.871,iron,1,true)
  windowState(.14)
  trim(w*.5,r.h+.32,-4.14,1.996,.09,2.72,glass,1,true)
  if(mid)times(6,i=>trim(w*.5-.946+i*.38,r.h+.379,-4.113,.044,.051,2.77,bronze,1,true))
  w=wall(A,B)
  const l=w*.354,h=w*.67,z=-2.26,y=3.568,ink='2a3036',skin=study?cream:plaster
  // D08 shows stores on both sides of the central passage.
  for(const [a,b]of [[0,l],[h,w]]){
   bay((a+b)/2,b-a,.12,y,b-a-.417,.36,3.28,skin,.274,'shop',1)
   if(mid)ledge((a+b)/2,b-a-.342,.257,.243,.067,iron)
  }
  for(const x of [l,h])face(pos(x,.12,0),pos(x,y,0),pos(x,y,z),pos(x,.12,z),bronze)
  for(const Y of [.123,y])face(pos(l,Y,0),pos(h,Y,0),pos(h,Y,z),pos(l,Y,z),Y<1?deep:stone)
  if(hi)for(const x of [l+.038,h-.038]){
   trim(x,1.83,.017,.061,3.414,2.29,bronze,1,true)
   for(const Y of [.217,3.436])trim(x,Y,.072,.093,.091,2.337,gold,1,true)
  }
  if(hi)times(14,i=>{
   const t=i*(h-l)/14
   face(pos(l+t,.132,0),pos(l+t+.021,.132,0),pos(l+t+.021,.132,z),pos(l+t,.132,z),sand)
  })
  const e=(h-l)/4
  windowState(4)
  times(4,i=>{
   const x=l+e*(i+.5)
   rect(x,1.844,z,e,3.445,glass)
   trim(x-e/2+.019,1.85,z+.071,.047,3.443,.094,bronze)
   for(const v of [.314,2.52,3.467])trim(x,v,z+.094,e,v<1?.36:.082,.112,bronze)
   if(mid){
    const j=x+(i%2?-.223:.223)
    trim(j,1.206,z+.194,.043,.499,.054,gold,1,true)
    for(const y of [.996,1.414])trim(j,y,z+.159,.051,.062,.171,bronze,1,true)
   }
  })
  // Side cashier window leaves the middle path clear.
  if(mid){
   trim(l+.194,1.372,-.413,.428,2.48,.917,bronze,1,true)
   trim(l+.194,1.779,-.385,.397,1.138,.958,glass,1,true)
   for(const Y of [1.19,2.387])trim(l+.221,Y,-.334,.549,.074,1.054,gold,1,true)
  }
  strip(w,y,4.939,skin)
  const m=w/2
  // Three paired opening groups shared by the early and later photographs.
  for(const s of [-1,1])stripCell(m+s*w*.402,w*.196,4.939,10.363,skin)
  times(3,i=>{
   const a=w*.608/3,x=m+(i-1)*a
   bay(x,a,4.939,10.363,a*.804,5.199,7.065,skin,.148,'sash',1)
  })
  if(study){
   // Post-refit Joy circuit photograph only. Keep the concentric dark frames
   // and large blade out of the March version.
   for(const [d,b,t]of [[.344,4.66,9.89],[.164,4.67,8.33]]){
    for(const s of [-1,1])ledge(m+s*w*d,.538,(b+t)/2,t-b,.119,ink)
    ledge(m,d*w*2+.529,t,.566,.138,ink)
   }
  }else{
   for(const s of [-1,1])pier(m+s*w*.421,y,10.08,.105,stone,.54)
   for(const Y of [4.998,7.162,9.858])ledge(m,w*.696,Y,.146,.112,buff)
  }
  trimTop(w,10.363,stone)
  const dx=study?4.22:3.344,d=study?2.39:2.028
  trim(m,4.117,d,dx*2,1.086,d+.043,ink,1,true)
  rect(m,4.13,d+.019,dx*2-.238,.875,warm,1,-7.25)
  if(study)title('STRAND',m,4.14,d+.054,4.656,.612,ink)
  else times(2,i=>rect(m,3.982+i*.282,d+.029,dx*2-.259,.021,bronze))
  const O=pos(0,.12,0),U=pos(1,.12,0)
  const at=(x,d)=>[O[0]+x*(U[0]-O[0])+d*(U[2]-O[2]),O[2]+x*(U[2]-O[2])-d*(U[0]-O[0])]
  for(const s of [-1,1]){
   const count=hi?64:mid?38:18
   times(count,i=>rect(m-dx+(i+.5)*dx*2/count,4.116+s*.493,d+.029,.064,.062,warm,1,-7.25))
   const x=m+s*dx
   wall(at(x,s>0?d:0),at(x,s>0?0:d))
   rect(d*.5,4.13,.021,d-.18,.865,warm,1,-7.25)
   wall(A,B)
  }
  for(const a of [-1,0,1])trim(m+a*1.396,3.533,d*.912,.139,.084,d*.802,warm,1,true)
  if(hi){
   for(let i=-3;i<=3;i++)trim(m+i*.82,3.558,d-.083,.035,.024,d-.071,bronze,1,true)
   for(const offset of [.194,.408])trim(m,3.554,d-offset,dx*2-.18,.03,.038,gold,1,true)
  }
  if(mid)trim(m,3.553,d-.094,dx*2,.034,.162,iron,1,true)
  if(mid)times(hi?22:10,i=>{
   const x=m-dx+(i+.5)*2*dx/(hi?22:10),a=d-.191
   face(pos(x-.042,3.535,a),pos(x+.042,3.535,a),pos(x+.042,3.535,a+.078),pos(x-.042,3.535,a+.078),warm,1,-7.25)
  })
  if(study){
   trim(m,8.05,2.48,.39,6.81,2.511,ink,1,true)
   for(const s of [-1,1]){
    const x=m+s*.195
    wall(at(x,s>0?2.48:0),at(x,s>0?0:2.48))
    for(const [i,ch]of [...'STRAND'].entries())title(ch,1.256,10.771-i*1.08,.023,1.248,.852,stone)
    wall(A,B)
   }
  }
 }
 for(const r of entries){
  mark(r.id)
  if(name==='Wade')theater(r)
  else{
   roof(r,r.h)
   if(name==='Volk')volk(r)
   else{
    if(name==='Drug'){
     // Shared east wall is omitted from exposed edges by the district survey.
     strip(wall(pt(r.p[0]),pt(r.p[1])),.12,r.h,clay)
    }
    for(const [j,[x,z,u,v]]of r.edges.entries()){
     const a=pt([x,z]),b=pt([u,v])
     if(Math.hypot(a[0]-b[0],a[1]-b[1])<.0005)continue
     const w=wall(a,b)
     if(name==='Drug')warehouse(j,w,r.h)
     else if(name==='Trezevant')offices(j,w,r.h)
     else exchange(j,w,r.h)
    }
   }
  }
  yield null
 }
 return m.finish()
}
