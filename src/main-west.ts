// Survey 26 in projected metres. March 1947, Main Street stores and banks.
function* buildMainWestLandmark(name,entries,level,study=false){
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
  const metal=name==='Graham'?sash:name==='FirstBank'?'574437':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=name==='FirstBank'&&s>14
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
 // HABS TX-3125 pp. 3–4, south and west elevations, plates 12–13.
 function drape(w,t,west){
  const n=west?9:7,a=w/n,st='d4cebe',rose='b38478',wine='603530',glaze='719483',terr='91513c'
  const cover=west?9.43:10.21
  const left=(w-cover)/2
  for(const x of [0,w-left]){
   times(west?3:2,i=>{
    const p=left/(west?3:2),u=x+(i+.5)*p
    bay(u,p,.12,4.06,p-.235,.49,3.71,rose,.388,'shop',1)
    trim(u,.304,.07,p-.14,.339,.1,wine)
    trim(u,2.08,-.203,.061,3.12,.067,gold)
   })
   shade(x+left/2,left-.27,3.755,1.28)
  }
  retail(left,cover,4.06,wine,.5,1.36)
  const x=w/2
  for(const s of [-1,1]){
   trim(x+s*.919,1.925,.079,.132,3.67,.18,gold)
   trim(x+s*.089,1.458,-1.226,.047,2.53,.14,gold)
   if(hi)for(let j=0;j<4;j++)line(x+s*.879,2.65+j*.253,x+s*.055,2.883+j*.253,-1.298,.035,gold)
  }
  if(hi){
   // Narrow joints in the recessed threshold follow the documented herringbone.
   times(6,i=>times(6,j=>{
    const d=-.067-j*.203,u=x-.848+i*.286
    face(pos(u,.139,d),pos(u+.136,.139,d-.114),pos(u+.14,.139,d-.104),pos(u+.008,.139,d+.008),stone)
    face(pos(u+.136,.139,d-.114),pos(u+.286,.139,d),pos(u+.279,.139,d+.009),pos(u+.134,.139,d-.104),stone)
   }))
  }
  strip(w,4.06,4.31,iron);course(w,4.147,.237,.222,iron)
  mark(west?'B9-X01':'B9-X02')
  hood(x,cover,4.128,west?1.24:3.25,iron,4)
  times(5,i=>trim(x+(i-2)*cover/6,3.922,west?.87:2.61,.53,.072,.242,'ffe8a6',1,true))
  times(n,i=>{
   const u=a*(i+.5),outer=i===0||i===n-1
   bay(u,a,4.31,7.18,a*.429,4.629,6.58,st,.254,'sash',1)
   for(let j=0;j<3;j++){
    const b=7.18+j*4.02
    bay(u,a,b,b+4.02,a*(outer?.548:.733),b+.611,b+3.438,st,.236,'sash',outer?1:2)
    if(mid&&!outer)rect(u,b+2.91,-.18,a*.731,.043,bronze)
    if(j===1&&!outer){
     const y=b-.006
     trim(u,y,.077,a*.744,1.14,.098,glaze)
     if(mid){
      loop(u,y,.13,.498,.49,.068,bronze,PI/8,2*PI+PI/8,8,.057)
      // Simplified ram and paired curls in the central Bruges medallion.
      if(i===(n-1)/2){
       bulb(u,y-.321,.19,.184,.64,putty)
       for(const s of [-1,1])scroll(u+s*.229,y+.095,.251,.177,s,putty)
      }else for(const s of [-1,1])line(u+s*.16,y-.311,u-s*.16,y+.311,.172,.046,edge)
      if(hi)times(7,j=>{for(const s of [-1,1])rect(u+s*(.586+j*.083),y,.097,.04,.92,bronze)})
     }
    }
   }
   bay(u,a,19.24,22.83,a*.55,19.598,21.971,st,.21,'sash',1)
   if(!outer){
    trim(u,18.982,.117,a*.77,.504,.145,st)
    if(hi)times(9,j=>loop(u+(j-4)*.227,18.982,.143,.128,.177,.025,edge,0,2*PI,8,.03))
   }
  })
  for(let i=1;i<n;i++){
   const u=i*a
   trim(u,13.127,.222,.68,11.906,.27,st)
   trim(u,7.45,.321,.823,.58,.366,stone)
   trim(u,18.378,.34,.874,.66,.395,stone)
   if(mid)times(5,k=>trim(u+(k-2)*.125,13.02,.26,.072,10.55,.041,pale))
   if(hi)fan(u,18.172,.355,.784,.506,7,pale)
  }
  strip(w,22.83,t,st);course(w,22.848,.111,.161,terr);course(w,t-.221,.432,.353,terr)
  course(w,t-.501,.117,.247,edge)
  if(mid)times(n*8,i=>trim((i+.5)*a/8,t-.189,.399,.146,.193,.062,edge))
  // Five vessels along either street. Later survival is incomplete.
  times(5,i=>{
   if(study&&i===4)return
   const u=w*(i+1)/6
   trim(u,t+.057,.159,.683,.124,.735,terr,1,true)
   lathe(u,t+.112,-.19,[[0,.246],[.11,.26],[.18,.166],[.28,.274],[.552,.417],[.64,.436],[.691,.322],[.79,0]],terr,hi?16:mid?10:6)
   if(mid)times(5,j=>bulb(u+.202*cos(j*1.257),t+.78,-.19+.202*sin(j*1.257),.128,.241,terr))
  })
 }
 function shoes(w,t,j){
  if(!j){
   strip(w,.12,t,'c1ac8e')
   const paint='3d463f',ink='f4e4bc',L=w*.065,R=w*.254,X=(L+R)/2,F=w*.985
   trim(w/2,t-.182,.043,w,.338,.38,'927962',1,true)
   trim(X,t+.916,.045,R-L,1.931,.372,brick,1,true)
   trim(X,t+1.972,.046,R-L-.858,.57,.371,brick,1,true)
   trim(X,t+2.327,.099,R-L-.726,.176,.461,edge,1,true)
   const y=t-2.429,h=4.477
   rect((L+F)/2,y,.068,F-L,h,paint)
   rect(X,t+.72,.071,R-L,2.033,paint)
   rect(X,t+1.947,.073,R-L-.872,.588,paint)
   const ln=(x,a,u,b)=>line(x,a,u,b,.103,.084,ink)
   ln(L+.129,y-h/2+.151,F-.13,y-h/2+.151)
   ln(F-.13,y-h/2+.151,F-.13,t-.365)
   ln(R-.155,t-.365,F-.13,t-.365)
   for(const s of [-1,1]){
    const x=X+s*((R-L)/2-.155)
    ln(x,s<0?y-h/2+.151:t-.365,x,t+1.485)
    ln(x,t+1.485,x-s*.443,t+1.485)
    ln(x-s*.443,t+1.485,x-s*.443,t+2.072)
   }
   ln(L+.598,t+2.072,R-.598,t+2.072)
   const variants={'-':'0353',W:'0016335660','.':'4656',A:'060210506266 1454',B:'06004061624303 4364654606',G:'6110010516666333',M:'0600336066',R:'06005061625303 3366',S:'61100102135364651605'}
   let at=R+.381
   for(const [word,f] of [['GRAHAM-BROWN',.594],['SHOE',.218],['CO.',.132]]){
    const size=f*(F-R-.77)
    for(let k of [-1,0,1])m.title(word,at+size*.5+k*.048,y,.102+(k+1)*.009,size,2.368,ink,variants)
    at+=size+(F-R-.77)*.028
   }
   const cy=t+.096
   for(let k=0;k<28;k++){
    const pt=i=>pos(X+1.849*cos(i*PI/14),cy+1.838*sin(i*PI/14),.112)
    face(pos(X,cy,.112),pt(k),pt(k+1),null,ink)
   }
   const shoe=[[-1.379,.695],[-.823,1.303],[-.303,1.117],[.072,.45],[.534,.085],[1.213,-.263],[1.453,-.722],[1.297,-.891],[.586,-.921],[.024,-.716],[-.692,-.257],[-.885,-.447],[-1.213,-.163],[-.991,.135]]
   for(let i=0;i<shoe.length;i++){
    const p=i=>pos(X+shoe[i][0],cy+shoe[i][1],.123)
    face(pos(X-.295,cy+.172,.123),p(i),p((i+1)%shoe.length),null,'564638')
   }
   for(let i=0;i<5;i++)line(X-.576+i*.223,cy+.544-i*.144,X-.298+i*.223,cy+.829-i*.144,.14,.073,ink)
   line(X-.609,cy-.084,X+.646,cy-.71,.144,.083,ink)
   line(X+.646,cy-.71,X+1.292,cy-.732,.144,.084,ink)
   const words='THE AUSTIN'
   for(let k=0;k<3;k++){
    const x=X+(k-4.5)*.471
    if(k!==3)m.title(words[k],x,t-2.571+(x-X)*.143,.125,.401,k<3?.53:.78,ink)
   }
   const pen=(x,v)=>[X+x,t-2.916+v+x*.153]
   const draw=points=>{
    for(let i=1;i<points.length;i++){
     const [a,b]=pen(...points[i-1]),[u,v]=pen(...points[i])
     line(a,b,u,v,.138,.087,ink)
    }
   }
   draw([[-1.029,-.103],[-.733,.353],[-.187,1.122],[-.011,1.119],[-.332,.182],[-.27,.039],[-.147,.075],[.162,.668],[-.01,.174],[.035,.065],[.141,.079],[.467,.604],[.323,.177],[.366,.076],[.488,.109],[.914,.662],[.863,.337],[.873,.191],[.764,.052],[.577,.092],[.694,.159]])
   draw([[-.929,.25],[-.101,.433]])
   draw([[.752,.059],[1.049,.181],[1.422,1.011],[1.076,.211],[1.126,.081],[1.256,.104],[1.598,.651],[1.428,.192],[1.483,.096],[1.599,.142],[1.883,.652],[1.701,.07],[1.944,.509],[2.148,.646],[2.198,.573],[2.023,.147],[2.086,.061],[2.341,.091],[2.434,-.019],[2.356,-.121],[1.882,-.164],[-.576,-.179],[-.818,-.226]])
   draw([[1.025,.66],[1.538,.741]])
   draw([[1.68,.815],[1.718,.949]])
   if(mid){
    m.title('APPROVED',X+.055,t-3.524,.13,2.029,.268,ink,{V:'003660'})
    m.title('ARCH SHOE',X+.055,t-3.914,.13,2.049,.242,ink)
    loop(X+.055,t-3.721,.118,1.361,.549,.063,ink)
   }
   for(const v of [t-4.769,t-.068])trim(w-.31,v,.077,.602,.142,.151,edge)
   trim(w-.125,t-2.322,.074,.25,4.594,.112,'9e7459')













  }else{
   const n=j===1?8:6
   if(j===2){
    times(4,i=>retail(i*w/4,w/4,4.541,brick,i%2?.31:.69,.862))
   }else{
    times(n,i=>bay((i+.5)*w/n,w/n,.12,4.541,i===1?2.38:1.945,i===1?.148:.876,3.91,brick,i===1?.73:.197,i===1?'door':'arch',1))
   }
   course(w,4.499,.261,.22,buff)
   for(let r=0;r<3;r++){
    const b=4.541+3.58*r
    times(n,i=>{
     const a=w/n,u=a*(i+.5)
     if(j===2)for(const s of [-1,1])bay(u+s*a/4,a/2,b,b+3.58,a*.319,b+.578,b+3.04,brick,.263,'sash',1)
     else bay(u,a,b,b+3.58,a*.582,b+.499,b+3.097,brick,.222,r===2&&i>0?'arch':'sash',2)
     if(mid)trim(u,b+.426,.144,a*.824,.162,.197,buff)
    })
   }
   strip(w,15.281,t,brick)
   times(n+1,i=>trim(.215+(w-.43)*i/n,10.066,.154,.431,11.21,.21,brick))
   if(j===1)escape(w*.172,4.64,3.58,3,2.74)
   if(j===1){
    trim(.219,8.219,.224,.443,16.199,.27,clay)
    for(let j=0;j<3;j++){
     const h=4.541+3.58*j
     trim(w/16,h+1.83,-.134,.132,2.47,.104,brick)
     trim(w/16,h+3.232,.177,w*.099,.209,.222,clay)
    }
   }
   if(hi)times(n*7,k=>trim((k+.5)*w/(n*7),t-.637,.16,.193,.219,.18,clay))
   trimTop(w,t,brick)
  }
 }


 function cap(x,y,d,w,c){
  trim(x,y,d,w,.212,d+.016,c)
  trim(x,y-.182,d-.039,w*.91,.163,d-.022,edge)
  if(mid){
   fan(x,y-.763,d-.058,w*.734,.475,7,c)
   for(const s of [-1,1])scroll(x+s*w*.298,y-.344,d+.037,w*.116,s,c)
  }
 }
 function city(w,t,front){
  const a=front?w*.505:w,frieze=10.134
  function lights(x,width,count,ext){
   const bayW=width/count
   times(count,k=>{
    const u=x+bayW*(k+.5)
    const entrance=front&&!ext&&k===2
    bay(u,bayW,.12,5.443,entrance?2.324:bayW*.554,entrance?1.365:1.763,4.965,stone,entrance?.951:.234,entrance?'door':'sash',1)
    bay(u,bayW,5.443,frieze,bayW*.534,6.04,9.33,stone,.287,'sash',1)
    if(!entrance){
     trim(u,1.434,.22,bayW*.733,.177,.264,pale)
     if(mid)trim(u,.67,.248,bayW*.381,.406,.274,deep)
    }
    if(mid){
     trim(u,9.534,.282,bayW*.684,.204,.304,pale)
     trim(u,5.634,.16,bayW*.642,.137,.21,edge)
     for(const s of [-1,1])trim(u+s*bayW*.296,7.677,.109,.118,3.435,.132,pale)
    }
   })
   panel(x,0,width,frieze,t,0,stone)
  }
  if(front){
   // Keep the old portico within the projected lot, including its stairs.
   const A=pos(0,0,0),B=pos(w,0,0),depth=2.664
   const set=d=>wall([A[0]+(A[2]-B[2])*d/w,A[2]+(B[0]-A[0])*d/w],[B[0]+(A[2]-B[2])*d/w,B[2]+(B[0]-A[0])*d/w])
   set(depth)
   lights(0,a,5,false)
   trim(a/2,1.225,1.733,a,.29,1.74,pale,1,true)
   trim(a/2,.601,1.813,a,1.004,1.72,buff)
   trim(a/2,.188,1.916,a,.143,1.976,edge,1,true)
   times(8,k=>trim(a/2,.176+k*.155,depth-k*.124,5.878,.158,1.043-k*.122,pale,1,true))
   const stair=5.878,wing=(a-stair)/2
   for(const s of [-1,1]){
    const x=a/2+s*(stair+wing)/2,e=a/2+s*(stair/2+.188)
    for(const [y,h,d,c] of [[.262,.282,2.32,edge],[.837,.871,2.177,stone],[1.326,.136,2.249,pale],[1.47,.155,2.285,stone]])
     trim(x,y,d,wing,h,d-.169,c,1,true)
    trim(e,.807,depth,.374,1.39,1.214,stone,1,true)
    trim(e,1.532,depth+.026,.474,.112,1.301,pale,1,true)
    if(mid){
     trim(e,1.984,2.179,.054,.857,.055,iron,1,true)
     trim(e,1.983,1.402,.054,.857,.055,iron,1,true)
     trim(e,2.417,2.23,.059,.063,1.326,iron,1,true)
     for(let i=0;i<8;i++)trim(e,1.956,1.325+i*.099,.025,.852,.026,iron,1,true)
    }
   }
   const cols=[.79,3.762,4.966,a-4.966,a-3.762,a-.79]
   for(const u of cols){
    trim(u,1.68,2.014,1.164,.382,1.239,pale,1,true)
    trim(u,1.535,2.082,1.237,.159,1.301,pale,1,true)
    trim(u,1.842,2.046,1.195,.111,1.268,stone,1,true)
    lathe(u,1.856,1.395,[[0,.55],[.104,.551],[.208,.435],[.268,.492],[.371,.403],[6.928,.349],[7.046,.386],[7.194,.362],[7.636,.508],[7.817,.544]],stone,hi?28:mid?16:8)
    trim(u,9.887,2,1.172,.483,1.198,pale,1,true)
    if(mid){
     times(8,k=>{
      const q=PI*k/4
      const x=u+.394*cos(q),d=1.395+.394*sin(q)
      bulb(x,9.059,d,.118,.526,stone)
     })
     for(const s of [-1,1])scroll(u+s*.324,9.58,1.943,.166,s,pale)
     if(hi)times(16,k=>{
      const q=k*PI/8
      segment([u+.406*cos(q),2.224,1.395+.406*sin(q)],[u+.35*cos(q),8.784,1.395+.35*sin(q)],.017,.013,edge,4)
     })
    }
   }
   for(const [y,h,d,c] of [[10.187,.25,2.143,pale],[10.68,.81,2.097,stone],[11.177,.226,2.28,pale],[11.484,.419,2.37,stone]])trim(a/2,y,d,a+.1,h,d+.083,c,1,true)
   const l=2.778,r=a-l,m=a/2,y=11.693,h=13.424
   face(pos(l,y,2.18),pos(m,h,2.18),pos(r,y,2.18),null,buff)
   face(pos(l,y,-.11),pos(m,h,-.11),pos(r,y,-.11),null,stone)
   for(const u of [l,r]){
    face(pos(u,y,2.422),pos(m,h,2.422),pos(m,h,-.11),pos(u,y,-.11),pale)
    line(u,y,m,h,2.424,.244,pale)
    if(mid)times(13,k=>trim(m+(u-m)*(k+.5)/13,h-.224-(h-y)*(k+.5)/13,2.318,.128,.135,.148,pale))
   }
   if(mid){
    fan(m,11.8,2.198,2.44,.822,9,pale)
    for(const s of [-1,1]){
     scroll(m+s*1.136,12.052,2.258,.255,s,stone)
     if(hi)for(const v of [1.52,1.92,2.31])leaf(m+s*v,11.799,2.208,s>0?.27:PI-.27,.487,.137,.039,pale)
    }
   }
   set(0)
   if(!study)lights(a,w-a,5,true)
   else panel(a,0,w-a,.12,t,0,grey)
   trim((w+a)/2,1.342,.186,w-a,.204,.239,stone)
   trim((w+a)/2,11.504,.383,w-a,.347,.42,pale)
   trim((w+a)/2,10.284,.275,w-a,.237,.281,edge)
   // Original front and later return are offset by the portico depth.
   trim(a+.049,(t+.12)/2,.007,.098,t-.12,depth+.01,stone,1,true)
  }else{
   lights(0,w,8,false)
   course(w,1.292,.212,.214,buff)
   course(w,.432,.194,.261,edge)
   course(w,10.21,.238,.237,pale);course(w,11.483,.371,.402,pale)
   course(w,11.222,.118,.287,edge);course(w,11.715,.093,.459,buff)
   for(const u of [.566,w-.566]){
    trim(u,5.704,.218,.93,8.676,.25,stone)
    cap(u,10.081,.369,1.135,pale)
   }
   if(hi)times(74,k=>trim((k+.5)*w/74,11.172,.331,.191,.221,.35,stone))
  }
 }
 // Three paired window groups on Main. The longer side continues to Commerce.
 function fidelity(w,t,j,north){
  const isMain=north&&j===2,commercial=!north&&!j,side=j===3
  const painted='cdbd9d',c=north?putty:'b29272'
  if(!side&&!isMain&&!commercial){
   if((north&&j===0)||(!north&&j===2)){strip(w,.12,t,c);return}
   for(let k=0;k<(north?12:7);k++){
    const a=t/(north?12:7)
    windowRow(w,k?a*k:.12,a*(k+1),north?9:8,c,.486)
   }
   trimTop(w,t,c);return
  }
  const n=side?(north?4:5):3,p=w/n,top=north?8.726:4.625
  times(n,i=>{
   const x=(i+.5)*p
   if(isMain&&i===0||commercial&&i===1||side&&i===n-1)retail(i*p,p,4.527,painted,.5,1.186)
   else bay(x,p,.12,4.527,p-.793,.633,4.053,c,.37,'shop',3)
   if(north)bay(x,p,4.527,top,p-.832,5.454,7.825,c,.28,'shop',3)
   else panel(x,-p/2,p/2,4.527,top,0,c)
  })
  for(let i=0;i<=n;i++){
   const x=.274+(w-.548)*i/n
   trim(x,top/2,.178,.533,top-.242,.224,painted)
   trim(x,.391,.253,.637,.547,.303,edge)
   if(north)cap(x,8.489,.287,.774,pale)
  }
  if(isMain){
   mark('C5-X01')
   if(study)shade(w/2,w-.41,4.139,2.797)
   else hood(2.888,5.624,4.078,2.768,bronze)
  }
  if(side&&mid)for(let i=0;i<n-1;i++)shade((i+.5)*p,p-.872,4.286,1.469)
  const count=north?10:6,step=(t-top-.58)/count
  for(let k=0;k<count;k++){
   const b=top+step*k,end=b+step
   const per=north&&side?3:2
   times(n,i=>times(per,q=>{
    const pitch=p/per,x=i*p+pitch*(q+.5),d=side?.689:.738
    bay(x,pitch,b,end,pitch*d,b+.502,end-.458,c,.215,'sash',north&&side?1:0)
    if(mid&&k<2&&north)rect(x,end-.941,-.176,pitch*d,.052,bronze)
    if(study&&k<2&&isMain)loop(x,b+step*.61,-.154,.311,.334,.069,cream)
   }))
  }
  strip(w,t-.58,t,c);course(w,top,.295,.321,painted)
  const y=t-.58-3*step
  course(w,y,.349,.404,pale)
  for(let i=0;i<=n;i++){
   const x=.29+(w-.58)*i/n
   trim(x,t-3.279,.231,.561,7.153,.263,painted)
   cap(x,y-.158,.33,.706,stone)
   for(const s of [-1,1]){
    trim(x+s*.134,t-3.104,.294,.15,7.462,.311,pale,1,true)
    if(hi)times(4,z=>trim(x+s*.135,t-.126-z*.258,.346,.152,.088,.096,edge))
   }
   if(i<n){
    const a=x+.246,b=x+(w-.58)/n-.246,z=(a+b)/2
    for(const [l,r,h,H] of [[a,z,t+.294,t+.041],[z,b,t+.041,t+.294]]){
     face(pos(l,t-.192,.058),pos(r,t-.192,.058),pos(r,H,.058),pos(l,h,.058),painted)
     face(pos(l,h,.058),pos(r,H,.058),pos(r,H,-.224),pos(l,h,-.224),pale)
     face(pos(l,h,-.224),pos(r,H,-.224),pos(r,t-.033,-.224),pos(l,t-.033,-.224),painted)
     line(l,h,r,H,.094,.091,pale)
    }
   }
  }
  course(w,t-.316,.216,.231,painted)
  if(mid)times(n*9,i=>trim((i+.5)*w/(9*n),y-.229,.28,.189,.228,.304,pale))
 }


 // UTA 20005663 and 20005679. Single outer windows and five inner pairs.
 function national(w,t){
  const p=w/7,wallTone='d0bca5',metal='50483d'
  times(7,i=>{
   const x=p*(i+.5)
   if(i===5||i===1)retail(i*p,p,7.227,wallTone,.5,1.376)
   else bay(x,p,.12,7.227,p*(i===0||i===6?.412:.721),.815,6.608,wallTone,.642,'shop',i===0||i===6?1:3)
   trim(x,7.13,.131,p,.216,.166,pale)
   if(mid){
    for(const s of [-1,1])trim(x+s*p*.436,3.727,.204,.236,6.736,.27,stone)
    if(i>0&&i<6)times(6,k=>rect(x+(k-2.5)*.47,5.61,.044,.034,1.69,metal))
   }
   for(let k=0;k<12;k++){
    const b=7.227+k*3.427,q=i===0||i===6?1:2
    times(q,j=>{
     const u=x+p*((j+.5)/q-.5)
     bay(x+p*((j+.5)/q-.5),p/q,b,b+3.427,1.253,b+.569,b+2.799,wallTone,k<4?.388:.246,'sash',0)
     if(hi)trim(u,b+.417,.125,1.559,.152,.155,stone)
    })
   }
   const b=48.351
   for(let k=0;k<2;k++){
    const y=b+k*4.082
    bay(x,p,y,y+4.082,i===0||i===6?1.431:2.739,y+.35,y+3.55,stone,.332,'sash',i===0||i===6?0:1)
    if(mid)trim(x,y+.18,.233,2.98,.247,.318,edge)
   }
   panel(x,-p/2,p/2,56.515,t,0,stone)
   const q=i===0||i===6?1:2
   times(q,h=>rect(x+(h-(q-1)/2)*1.464,57.945,.021,.67,.614,iron))
   if(i===0||i===6){
    trim(x,52.979,.427,2.178,.422,.455,pale)
    if(mid)for(const s of [-1,1])scroll(x+s*.691,52.65,.465,.254,s,stone)
   }
  })
  course(w,7.203,.259,.288,stone)
  for(const y of [10.653,44.924,48.351,56.515,59.062]){
   course(w,y,.344,.489,stone)
   if(mid)course(w,y+.231,.124,.59,pale)
  }
  // Paired engaged shafts and the pronounced shadow line above the attic.
  for(let i=1;i<=6;i++){
   const x=i*p
   trim(x,52.391,.414,.832,8.156,.457,stone)
   trim(x,48.786,.558,1.116,.389,.615,pale)
   cap(x,56.017,.575,1.091,stone)
   if(mid)times(4,k=>trim(x+(k-1.5)*.202,52.203,.449,.069,6.413,.057,edge))
  }
  course(w,59.643,1.011,1.268,stone)
  course(w,60.263,.279,1.477,pale)
  times(44,i=>trim(w*(i+.5)/44,58.993,1.054,.263,.456,1.137,stone))
  times(28,i=>{
   const x=(i+.5)*w/28
   trim(x,60.687,.652,.922,.428,.816,stone,1,true)
   if(hi)loop(x,61.263,.499,.315,.309,.061,edge,0,2*PI,14,.082)
   if(mid)fan(x,60.868,.596,.94,1.128,5,pale)
   else face(pos(x-.434,60.89,.55),pos(x+.434,60.89,.55),pos(x,61.978,.55),null,pale)
  })
  if(study){
   const x=1.5*p
   trim(x,5.517,2.201,.802,3.856,2.24,metal,1,true)
   m.title('1st',x,5.712,2.222,.743,.687,cream,{'1':'213036',s:'61100102135364651605',t:'00603036'})
  }
 }
 function firstWall(id,j,w,b,t){
  if(id==='P06'&&j===2){national(w,t);return}
  if(id==='P08'){
   if(j===3||j===4){
    retail(0,w,4.944,stone,.5,.816)
    windowRow(w,4.944,9.396,2,stone,.779,1)
    windowRow(w,9.396,t,2,stone,.779,1)
    course(w,4.956,.322,.221)
   }else strip(w,b,t,grey)
   trimTop(w,t,stone)
   return
  }
  if(id==='P01'){
   const n=j===2?3:j===3?8:Math.round(w/2.744)
   if(b<1){
    if(j===2)retail(0,w,5.045,stone,.5,1.165)
    else windowRow(w,b,5.045,n,stone,.652,2)
   }
   if(b>1)strip(w,b,8.74,stone)
   else windowRow(w,5.045,8.74,n,stone,.58,1)
   times(4,i=>windowRow(w,8.74+i*3.836,8.74+(i+1)*3.836,n,stone,.635,1))
   strip(w,24.084,t,stone)
   course(w,8.742,.429,.343);trimTop(w,t,stone)
   return
  }
  if(id[0]==='R'){
   if(j===1&&id==='R04'){
    windowRow(w,b,4.16,4,stone,.637,2)
    windowRow(w,4.16,t,4,stone,.637,1)
   }else strip(w,b,t,grey)
   return
  }
  const count=Math.max(1,Math.round(w/2.77))
  if(b<1)windowRow(w,b,7.227,count,stone,.577,1)
  const start=Math.max(0,Math.ceil((b-7.227)/3.427))
  if(b>1&&b<48.351)strip(w,b,7.227+start*3.427,stone)
  for(let k=start;k<12;k++)windowRow(w,7.227+k*3.427,7.227+(k+1)*3.427,count,stone,.543,0)
  if(b<48.351){
   windowRow(w,48.351,52.433,count,stone,.546)
   windowRow(w,52.433,56.515,count,stone,.546)
   strip(w,56.515,62.179,buff)
   course(w,48.35,.315,.378);course(w,59.556,.651,.61)
  }
  if(id==='P07')strip(w,62.179,t,grey)
  trimTop(w,t,stone)
 }


 for(const r of entries){
  const id=r.id.split('-')[1]
  if(id[0]==='X')continue
  mark(r.id)
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,r.h,z]}
   face(at(0),at(2),at(4),null,'817768')
  }
  const points=rings[id].p
  // Preserve external party walls for standalone inspection.
  if(name==='Graham'){
   const w=wall(points[3],points[0])
   rect(w/2,(r.h+.12)/2,-.02,w,r.h-.12,brick,1,-2)
  }
  if(name==='FirstBank'&&id==='P08'){
   const w=wall(points[3],points[5])
   rect(w/2,(r.h+.12)/2,-.02,w,r.h-.12,grey)
  }
  if(name==='FirstBank'&&id==='R04'){
    for(let i=0;i<points.length;i++){
     const a=wall(points[i],points[(i+1)%points.length])
     if(a>.03)rect(a/2,(r.h+.12)/2,-1.54,a,r.h-.12,grey)
    }
  }
  for(const [j,[x,z,u,v,b,t]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(b>.121&&!(name==='FirstBank'&&(b===62.179||id[0]==='R')))
    rect(w/2,(b+.12)/2,-.02,w,b-.12,name==='FirstBank'?grey:brick,1,-2)
   if(name==='Dreyfuss'){
    if(j===3||j===6)drape(wall(points[j],points[j===3?6:1]),t,j===3)
    else if(j===1){
     windowRow(w,b,19.011,7,putty,.45,1)
     windowRow(w,19.011,t,7,putty,.45,1)
    }else if(j===2){
     strip(w,.12,4.379,brick)
     times(5,k=>windowRow(w,4.379+k*4.062,4.379+(k+1)*4.062,6,brick,.512))
     trimTop(w,t,brick)
    }
   }else if(name==='FirstBank')firstWall(id,j,w,b,t)
   else if(name==='Fidelity')fidelity(w,t,j,id==='P01')
   else if(name==='Graham')shoes(w,t,j)
   else if(j===3||j===4)city(w,t,j===4)
   else if(j===2||!j){
    strip(w,b,6.4,stone)
    windowRow(w,6.4,t,4,stone,.471)
   }else strip(w,b,t,stone)
   if(mid)yield null
  }
  if(name==='Dreyfuss'){
   m.blank(963.844,120.186,5.729,4.521,27.68,putty,r.h)
   m.blank(973.45,120.667,4.647,3.997,27.133,putty,r.h)
  }
  if(name==='Fidelity'&&id==='P01'){
   m.blank(350.145,48.34,5.47,7.04,46.244,buff,r.h)
   m.blank(349.982,48.238,5.788,7.317,46.493,stone,46.244)
  }
  if(name==='CityBank'){
   // D08 sheet 4. Dashed rectangle, 50 feet above grade.
   m.blank(513.039,108.099,17.734,12.537,15.24,buff,r.h)
   m.blank(512.93,107.989,17.952,12.757,15.386,stone,15.24)
  }
 }
 return m.finish()
}
