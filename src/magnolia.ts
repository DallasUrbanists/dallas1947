// Magnolia 03. D08 sheet 8, block 77. D52, pp. 4-9. March 1947.
// Metric drawing primitives follow Adolphus 01. Explicitly isolate the
// eight C9 sections rendered here. Their original collisions stay in place.
function magnoliaPart(id){return /^C9-(P(17|18|19|20|21|22)|R19|R20)$/.test(id)}
function* buildMagnolia(level,modern=false){
 const {hi,mid,stone,pale,edge,sand,deep,red,rose,grape,brick,mortar,iron,bronze,patina,slate,gold,shade,glass,night,sin,cos,PI,sqrt,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,bulb,course,shell,blank,title,finish}=landmarkMesh(level,SECTIONS.C9,magnoliaPart,[8900,36000,104000][level],['P17','P21'])
 // Retain the C9 floor polygons and heights including the low court and fan house.
 mark('Surveyed masses')
 for(let r of Object.values(rings))shell(r.id.slice(3),r.h===102.413?98.26:r.h,'cdb99e',0,'736e64')
 const L=715.25,A=726.76,B=735.18,R=746.78,F=11.89,N=41.81
 const green='547b71',chalk='ebdcc3',copper='477068',pitch=3.53,lip=92.29
 function ionic(x,y,d,r,h){
  lathe(x,y,d,[[0,r*1.27],[.36,r*1.27],[.49,r],[h-.54,r*.86],[h-.35,r*1.3],[h-.18,r*1.4]],stone,hi?14:mid?8:5)
  trim(x,y+h-.12,d+1.4*r,3.2*r,.26,2.8*r,pale,1,true)
  if(mid)for(let sign of [-1,1]){
   loop(x+sign*r,y+h-.42,d+r*1.32,.52*r,.52*r,.23*r,pale,0,2*PI,hi?12:6)
   if(hi)loop(x+sign*r,y+h-.42,d+r*1.34,.23*r,.23*r,0,deep,0,2*PI,8)
  }
 }
 function windowBay(x,y,w,h,small=false){
  let i=Math.floor(31*x+13*y)%7,col=[glass,'536474','3b4954','455967','655b4e','546370',night][i]
  if(mid)rect(x,y,.060,w+.16,h+.18,deep,.77)
  rect(x,y,.083,w,h,col,1,-3)
  if(!mid)return
  rect(x,y+.06,.107,w,.075,edge)
  if(hi){
   trim(x,y-h/2-.085,.205,w+.26,.14,.21,stone)
   rect(x-w*.5-.047,y,.106,.065,h+.05,stone)
   rect(x,y+h/2+.076,.11,w+.22,.09,edge)
   if(!small&&i===2)rect(x,y+.36*h,.097,w,.26*h,'988875')
  }
 }
 function facade(U,V,groups,low=4,last=25,top=true){
  const w=wall(U,V),unit=(w-.96)/groups.length
  for(let floor=low;floor<=last;floor++){
   let y=14.63+pitch*(floor-3.5)
   for(let j=0;j<groups.length;j++){
    let x=.48+unit*(j+.5),q=groups[j],space=unit*.824/q
    for(let k=0;k<q;k++)windowBay(x+space*(k-(q-1)/2),y,Math.min(space*.745,1.20),2.15)
    if(mid&&[10,18,25].includes(floor)){
     rect(x,y+1.39,.123,unit*.84,.31,edge,.75)
     if(hi)for(let k=-3;k<=3;k++)loop(x+k*unit*.106,y+1.26,.151,.145,.238,0,chalk,0,PI,6)
    }
   }
  }
  for(let j of [9,17,24])if(low<=j&&last>=j)course(w,14.63+(j-3)*pitch,.18,.24)
  if(top){
   course(w,lip-.24,.39,.34,pale);course(w,lip+.36,.52,.62,stone);course(w,lip+.88,.26,.91,chalk)
   if(mid)for(let i=0;i<Math.floor(w/.51);i++)trim((i+.5)*w/Math.floor(w/.51),lip+.06,.52,.23,.31,.24,stone)
  }
 }
 mark('Sash and shell bands')
 facade([L,F],[A,F],[2,1,2]);facade([B,F],[R,11.98],[2,1,2])
 yield
 facade([L,N],[L,F],[3,3,3,3,3]);yield
 facade([R,11.98],[746.6,35.96],[3,3,3,3]);yield
 facade([746.6,41.9],[L,N],[3,3,3,3,3]);yield
 facade([A,F],[726.67,23.97],[2,2,2])
 facade([735.09,23.97],[B,F],[2,2,2])
 facade([726.67,28.36],[735.09,28.36],[3,3],7)
 wall([726.67,23.97],[735.09,23.97])
 for(let i=0;i<3;i++)for(let j=0;j<5;j++)windowBay(.91+1.63*j,16.8+i*3.91,1.08,2.24)
 facade([752.31,35.96],[752.22,41.9],[2],4,25,false)
 facade([752.22,41.9],[746.6,41.9],[2],4,25,false)
 facade([746.6,35.96],[752.31,35.96],[2],4,25,false)
 yield
 mark('Commerce and Akard')
 const {scroll,leaf,flower,fan,statue,frame}=streetCarving({hi,mid,pos,face,trim,line,loop,rect,stone,pale,edge,deep})
 // D52, pages 5-6. Unfluted Ionic order before the 1948 alterations.
 function capital(X,y,d,R,round){
  const depth=round?R:.124,D=d+depth
  if(!mid)return
  trim(X,y-.066,D+.073,3.16*R,.122,depth*2+.093,stone)
  trim(X,y-.171,D+.02,2.90*R,.092,depth*2+.046,edge)
  for(const sign of [-1,1]){
   const u=X+sign*R*1.09
   loop(u,y-.334,D+.074,R*.567,R*.567,0,edge,0,2*PI,hi?18:8)
   loop(u,y-.334,D+.09,R*.559,R*.559,.104*R,pale,0,2*PI,hi?18:8,hi?.111:0)
   if(hi){
    scroll(u,y-.334,D+.096,R*.46,sign,pale,0,.224)
    loop(u,y-.334,D+.122,.058*R,.058*R,0,deep,0,2*PI,6)
   }
  }
  if(hi){
   for(let i=-2;i<=2;i++){
    let u=X+.26*R*i
    loop(u,y-.29,D+.045,.11*R,.163*R,0,sand,0,2*PI,7)
    leaf(u,y-.396,D+.049,PI/2,.177,.181*R,.049,pale)
   }
   trim(X,y-.417,D+.022,1.76*R,.058,depth*2+.042,pale)
   if(round){
    for(let sign of [-1,1]){
     const u=X+sign*R*1.09
     // Returned scroll blocks read from along Commerce, beyond the shafts.
     trim(u,y-.32,D+.028,.393,.316,.914,edge)
     for(let k=0;k<7;k++){
      let a=k*PI/7,b=(k+1)*PI/7
      const q=(t,z)=>pos(u+sign*.217*cos(t),y-.334-.219*sin(t),z)
      face(q(a,D+.068),q(b,D+.068),q(b,D-.826),q(a,D-.826),stone,.88+.1*cos(a))
     }
     for(let i=0;i<3;i++)leaf(X+sign*.214,y-.514,D-.048,PI/2+sign*(i-1)*.525,.236,.086,.071,pale)
    }
    trim(X,y-.224,D+.076,1.86*R,.036,.128,pale)
   }
  }
 }
 function entranceColumn(x,grade){
  if(!mid){ionic(x,grade,.44,.416,9.34);return}
  const d=.455
  // Square plinth, two tori and a scotia. The shaft has a slight entasis.
  trim(x,grade+.227,d+.506,1.024,.454,1.015,stone,1,true)
  trim(x,.585,d+.529,1.066,.095,1.056,edge)
  lathe(x,.62,d,hi?[[0,.518],[.084,.527],[.132,.494],[.164,.445],[.225,.428],[.262,.46],[.312,.474],[.36,.448],[.391,.393],[2.93,.389],[7.95,.334],[7.983,.36],[8.043,.361],[8.069,.333],[8.212,.339],[8.253,.394],[8.331,.414],[8.392,.484],[8.61,.508]]:[[0,.519],[.16,.519],[.38,.391],[8.1,.34],[8.36,.455],[8.61,.49]],stone,hi?24:10)
  capital(x,9.413,d,.408,true)
  trim(x,9.43,d+.65,1.4,.109,1.28,pale)
  if(hi)for(let i=1;i<=5;i++){
   let r=.392-i*.0098
   lathe(x,1+i*1.24,d,[[0,r],[.009,r]],edge,24)
  }
 }
 function shopDetail(x,k,door){
  if(!mid)return
  const bronzeDark='574736',brass='b89762'
  for(let s of [-1,1]){
   trim(x+s*.346*k,2.56,.201,.069,4.65,.164,bronzeDark)
   trim(x+s*.346*k,7.344,.25,.108,3.669,.207,chalk)
   if(hi)for(let a of [-1,1]){
    const f=x+s*k*.174+a*.143*k
    trim(f,11.95,.197,.077,2.925,.147,edge)
   }
  }
  for(let i=-1;i<=1;i++){
   const u=x+i*.221*k
   frame(u,7.31,.195,k*.212,3.642,.059,-.08,edge)
   if(hi){
    for(let h of [6.606,8.233])rect(u,h,.14,k*.187,.032,bronzeDark)
    rect(u,7.31,.137,.052,3.422,bronzeDark)
    frame(u,door?3.744:3.98,.188,k*.21,door?1.94:1.566,.047,-.055,brass)
    for(let a of [-1,1])rect(u+a*k*.033,door?3.767:4.314,.167,.032,door?1.924:.76,bronzeDark)
   }
   if(door){
    for(const s of [-1,1])trim(u+s*k*.098,1.45,.194,.053,2.585,.094,bronzeDark)
    if(hi){
     const handle=u+.066*k
     frame(u,1.493,.169,k*.204-.062,2.136,.034,-.026,brass)
     frame(u,.278,.175,k*.206-.119,.174,.023,-.013,'b0905c')
     trim(handle,1.225,.193,.105,.581,.041,brass)
     for(let h of [1.02,1.43])trim(handle,h,.247,.053,.051,.064,gold)
     trim(handle,1.223,.255,.033,.46,.033,brass)
     for(let h of [2.951,4.528])rect(u,h,.183,k*.2,.033,brass)
     rect(u,4.262,.182,.024,.541,brass)
     rect(u,3.194,.182,.024,.502,brass)
     for(let a of [-1,1])line(u+a*.19,3.718,u,3.995,.197,.024,brass)
     for(let a of [-1,1])line(u+a*.19,3.718,u,3.441,.197,.024,brass)
    }
   }
  }
  if(door){
   trim(x,2.713,.275,.71*k,.146,.19,bronzeDark)
   trim(x,2.747,.298,.708*k,.035,.06,brass)
  }
  // Recessed stone spandrels and a brass rosette over each shop bay.
  if(hi){
   for(let sign of [-1,1]){
    const q=x+sign*.349*k
    trim(q,.512,.307,.19,.724,.242,bronzeDark)
    trim(q,4.662,.324,.218,.219,.256,bronzeDark)
    for(let h of [.861,4.538,4.766])trim(q,h,.343,.242,.056,.262,brass)
    scroll(q,4.67,.341,.09,sign,brass)
   }
  }
  trim(x,5.292,.266,.708*k,.235,.23,sand)
  if(hi){
   frame(x,5.288,.298,.648*k,.199,.042,-.024,pale)
   flower(x,5.289,.301,.093,6,stone)
  }
 }
 function arcade(w,k,main){
  if(!mid)return
  for(const [h,d,t] of [[9.337,.351,.088],[9.784,.384,.061],[10.164,.434,.078],[13.569,.332,.076],[14.263,.388,.091],[14.599,.593,.062]])
   trim(w/2,h,d,w,t,d-.014,stone)
  for(let j=0;j<7;j++){
   const u=(j+.5)*k
   if(hi){
    const n=Math.round(k/.256)
    for(let i=0;i<n;i++)trim(j*k+(i+.5)*k/n,14.351,.445,.127,.138,.158,pale)
    for(let i=-3;i<=3;i++)rect(u+.441*i,9.667,.157,.277,.174,'aa947e')
   }
   if(main&&j===3)continue
   for(let s of [-1,1]){
    frame(u+s*.174*k,11.95,.236,.314*k,2.972,.087,-.119,stone)
    if(hi)rect(u+s*.174*k,11.943,.118,.044,2.761,bronze)
   }
   if(hi){
    trim(u,11.943,.235,.134,3.248,.192,stone)
    trim(u,13.461,.314,.239,.211,.304,pale)
    flower(u,13.463,.32,.095,6,stone)
   }
  }
 }
 function mosaic(x){
  // Deeper archivolt, three concentric ribs and a real coffered return.
  for(let j=-3;j<=3;j++){
   const a=PI*(j+4)/8
   line(x+.411*cos(a),11.501+.411*sin(a),x+2.018*cos(a),11.501+2.008*sin(a),.196,.052,bronze)
   rect(x+j*.545,10.841,.188,.044,1.292,bronze)
  }
  loop(x,11.505,.219,.451,.451,.067,bronze,0,PI,15)
  for(const [r,d,t] of [[2.046,.571,.062],[2.17,.592,.072],[2.418,.636,.096]])
   loop(x,11.5,d,r,r-.044,t,pale,0,PI,hi?36:16,.139)
  if(hi)for(let i=0;i<23;i++){
   let a=PI*i/23,b=PI*(i+1)/23
   const q=(t,d,r)=>pos(x+r*cos(t),11.5+(r-.032)*sin(t),d)
   const panel=(t,T,d,D,r,col)=>face(q(t,d,r),q(T,d,r),q(T,D,r),q(t,D,r),col,.89)
   panel(a,b,.14,.553,2.028,edge)
   panel(a+.012,b-.012,.198,.46,2.011,deep)
   panel(a+.023,b-.023,.236,.423,1.992,stone)
   const t=(a+b)/2
   flower(x+2.25*cos(t),11.5+2.211*sin(t),.553,.077,5,pale)
  }
  for(let s of [-1,1]){
   trim(x+s*2.238,11.483,.69,.628,.146,.54,pale)
   trim(x+s*2.238,11.336,.62,.517,.129,.541,stone)
   if(hi){
    flower(x+s*2.238,11.337,.63,.082,6,stone)
    const u=x+s*2.077
    leaf(u,13.481,.39,-1.57+s*.57,.862,.206,.146,stone)
    fan(u,13.085,.395,.584,.471)
   }
  }
  trim(x,13.763,.659,.335,.531,.306,stone)
  if(hi)fan(x,13.592,.668,.291,.34)
 }
 function ricci(x){
  // D52. An interpretation of Ricci's Commerce and Industry group.
  // The left figure and child share the winged globe. A lamp and two gear
  // wheels distinguish the industrial group. Preserve the central flower.
  trim(x,14.966,.777,5.837,.138,.883,edge)
  trim(x,15.171,.641,5.385,.346,.777,stone)
  // Solid back and shaped shoulders support the raised central composition.
  trim(x,15.93,.733,1.296,1.847,.851,stone)
  trim(x,15.068,1.014,5.691,.145,1.159,pale)
  for(let sign of [-1,1]){
   trim(x+1.186*sign,15.663,.542,1.195,1.158,.641,edge)
   trim(x+2.161*sign,15.312,.692,.934,.318,.779,stone)
  }
  loop(x,15.977,.844,.8,1.035,0,sand,0,2*PI,24)
  for(let j=0;j<2;j++)loop(x,15.977,.91+j*.075,.787-j*.141,1.025-j*.155,.092,pale,0,2*PI,hi?30:16,.233)
  loop(x,15.977,.946,.569,.783,0,edge,0,2*PI,hi?22:12,.153)
  for(let i=0;i<8;i++)leaf(x,15.971,.949,(i+.5)*PI/4,.526,.327,.148,stone)
  flower(x,16.012,1.003,.46,8,pale)
  bulb(x,15.871,1.135,.121,.273,stone)
  for(let s of [-1,1]){
   statue(x+1.315*s,15.055,.665,1.939,s,s===1?'torch':'wing')
   if(s===-1){
    statue(x-2.213,15.027,.815,1.19,-1,'seated',true)
    bulb(x-2.172,15.805,1.099,.211,.437,pale)
    lathe(x-1.324,16.832,.759,[[0,.201],[.067,.224],[.139,.15],[.201,0]],pale,12)
    for(let t of [-1,1]){
     for(let i=0;i<4;i++)leaf(x-2.171+t*.178,16.016-i*.041,1.088,t<0?2.537:.604,.312-i*.034,.089,.086,stone)
     leaf(x-1.339+t*.109,16.917,.789,t<0?2.355:.786,.259,.14,.088,pale)
    }
   }else{
    const u=x+2.075
    for(let j=0;j<2;j++){
     let k=u+.373*j,y=15.566-.181*j,r=.358-.099*j
     loop(k,y,.914+.113*j,r,r,.091,stone,0,2*PI,18,.191)
     for(let i=0;i<12;i++){
      const a=i*PI/6
      line(k+r*.944*cos(a),y+r*.944*sin(a),k+r*1.119*cos(a),y+r*1.119*sin(a),.933+.113*j,.073,pale)
      if(i%2===0)line(k,y,k+r*cos(a),y+r*sin(a),.887+.113*j,.058,stone)
     }
    }
    lathe(x+1.972,16.592,.963,[[0,.059],[.22,.076]],stone,9)
    lathe(x+1.972,16.667,.963,[[0,.086],[.139,.098],[.239,.264],[.331,.276]],stone,10)
    bulb(x+1.976,16.995,.967,.094,.236,pale)
   }
   for(let i=0;i<12;i++){
    const t=.82+i*.181
    leaf(x+s*.811*sin(t),15.992+1.046*cos(t),1.012,s*(t<PI/2?.557:-.604)+(s<0?PI:0),.209,.138,.084,stone)
   }
   scroll(x+s*.737,15.329,1.042,.272,s,pale)
   leaf(x,16.951,.9,s<0?2.857:.285,1.384,.258,.139,stone)
  }
  fan(x,16.783,1.043,.907,.57)
 }

 function base(U,V,centres,main=false){
  const w=wall(U,V),k=w/centres
  rect(.5*w,7.31,.025,w,14.62,stone)
  // Same elevation as roundedWalk. D52 does not fix a historic threshold
  // height. Break the window plinth at both doors and assume a level entry.
  const grade=.15,doorBay=centres===7?3:-1
  const half=.36*k,center=(doorBay+.5)*k
  function plinth(start,end){
   trim((start+end)/2,.47,.25,end-start,.90,.265,'978878')
  }
  if(doorBay<0)plinth(-.035,w+.035)
  else{
   plinth(-.035,center-half);plinth(center+half,w+.035)
   trim(center,grade-.045,.26,2*half,.09,.28,'918579')
  }
  for(let y of [5.1,9.54,10,13.84,14.47])course(w,y,.27,y===14.47?.48:.25,pale)
  for(let j=0;j<centres;j++){
   let x=(j+.5)*k,gate=main&&j===3
   if(!gate){
    for(let side of [-1,1])windowBay(x+side*k*.174,11.95,k*.286,2.75)
    if(hi)for(let s of [-1,1])trim(x+s*k*.393,11.93,.194,.13,3.53,.18,chalk)
   }
   const door=j===doorBay,bottom=door?grade:1.04,top=4.89
   rect(x,(bottom+top)/2,.086,k*.72,top-bottom,night)
   for(let r=-1;r<=1;r++){
    let xx=x+r*.221*k
    rect(xx,7.31,.10,k*.19,3.46,glass,1,-3)
    if(mid)rect(xx,7.42,.122,k*.19,.082,edge)
    if(door){
     // Bronze-framed leaves, low kick plates and glazed transom.
     const width=k*.206
     rect(xx,1.395,.12,width,2.49,'634c35')
     rect(xx,1.492,.14,width-.145,2.05,'293635',1,-3)
     rect(xx,grade+.128,.16,width,.256,'826744')
     rect(xx,3.735,.12,width,2.006,'354549',1,-3)
     if(mid){
      rect(xx,2.68,.149,width+.068,.126,bronze)
      rect(xx,1.11,.15,width-.095,.092,bronze)
      trim(xx+.32*width,1.14,.202,.047,.42,.063,gold)
      for(let side of [-1,1])rect(xx+side*(width/2-.024),1.395,.17,.048,2.49,bronze)
     }
    }else{
     rect(xx,2.96,.105,k*.206,3.49,'455563',1,-3)
     if(mid)rect(xx,3.92,.134,k*.218,.088,bronze)
    }
   }
   shopDetail(x,k,door)
   if(modern&&!gate&&main){
    face(pos(x-k*.4,4.81,.18),pos(x+k*.4,4.81,.18),pos(x+k*.4,3.74,1.58),pos(x-k*.4,3.74,1.58),green)
    trim(x,3.65,1.6,k*.805,.29,.06,copper)
   }
   if(mid)for(let s of [-1,1])trim(x+s*k*.36,4.99,.23,.16,8.82,.21,edge)
  }
  for(let j=0;j<=centres;j++){
   let x=Math.max(.4,Math.min(w-.4,j*k))
   if(main&&(j===3||j===4))entranceColumn(x,grade)
   else for(let s of [-1,1]){
    let xx=x+s*.229
    trim(xx,4.91,.28,.378,8.76,.27,chalk)
    for(let y of [.68,8.92,9.29])trim(xx,y,.394,.493,.22,.38,stone)
    if(mid){
     if(hi)capital(xx,9.297,.259,.165,false)
     else for(let t of [-1,1])loop(xx+t*.122,9.016,.43,.088,.088,0,edge,0,PI*2,7)
     trim(xx,.987,.346,.407,.111,.251,stone)
     rect(xx,4.995,.295,.314,7.772,stone)
     if(hi)for(let y=1.67;y<8.88;y+=.817)rect(xx,y,.3,.344,.014,edge)
    }
   }
  }
  if(centres===7)arcade(w,k,main)
  if(main){
   let x=w/2
   rect(x,10.77,.10,4.09,1.49,night)
   loop(x,11.5,.116,2.04,2.03,0,glass,0,PI)
   loop(x,11.5,.52,2.42,2.36,.376,chalk,0,PI,hi?32:14,.41)
   rect(x,11.51,.182,4.07,.11,bronze);rect(x,11.78,.182,.13,3.15,bronze)
   for(let s of [-1,1])trim(x+s*2.22,10.82,.52,.38,1.42,.42,chalk)
   if(hi)for(let j=1;j<22;j++)line(x+2.055*cos(PI*j/22),11.5+2*sin(PI*j/22),x+2.42*cos(PI*j/22),11.5+2.36*sin(PI*j/22),.544,.033,sand)
   if(mid)mosaic(x)
   if(mid){
    trim(x,14.23,.598,5.912,.428,.606,stone)
    trim(x,14.466,.632,6.03,.063,.641,pale)
    trim(x,14.01,.621,5.969,.037,.62,edge)
    title('MAGNOLIA BUILDING',x,14.23,.615,5.333,.304,deep)
   }
   trim(x,14.81,.76,6.1,.28,1.03,stone,1,true)
   // Ulysses Ricci group. Paired figures and cartouche in low relief.
   if(mid)ricci(x)
   else{
   bulb(x,14.84,.31,.98,2.41,edge);loop(x,15.92,1.21,.82,1.08,.18,pale)
   for(let s of [-1,1]){
    if(mid)for(let j=0;j<2;j++){
     let xx=x+s*(1.39+j*1.02),h=1.56-j*.47
     lathe(xx,14.94,.47,[[0,.49],[.57,.34],[h,.405],[h+.14,.148]],stone,hi?10:5)
     bulb(xx,15.04+h,.48,.238,.503,pale)
     line(xx,14.9+h,x+s*.68,16.24,.84,.21,chalk)
    }
    line(x,17,x+s*1.54,17.53,.64,.28,pale)
   }
   }
  }
 }
 base([L,F],[R,11.98],7,true);base([L,N],[L,F],7)
 base([R,11.98],[752.58,11.98],1)
 yield
 mark('Open court bridge')
 const span=wall([A,F],[B,F]),r=span/2,steps=hi?36:mid?20:10
 for(let j=0;j<steps;j++){
  const pt=(i,t)=>pos(r-r*cos(i*PI/steps),56.52+2.34*sin(i*PI/steps),t)
  const a=pt(j,.05),b=pt(j+1,.05),raise=q=>[q[0],60.16,q[2]]
  face(a,b,raise(b),raise(a),stone)
  face(a,pt(j,-1.36),pt(j+1,-1.36),b,edge,.67)
  face(pt(j,-1.36),pt(j+1,-1.36),raise(pt(j+1,-1.36)),raise(pt(j,-1.36)),sand)
 }
 loop(r,56.52,.233,r+.43,2.77,.43,chalk,0,PI,steps,.19)
 for(let y of [59.93,63.43,64.14])trim(r,y,.44,span+.35,.37,2.08,pale,1,true)
 for(let j=0;j<6;j++){
  let x=(j+.5)*span/6
  if(modern)trim(x,61.68,.03,.41,3.19,.95,stone,1,true)
  else ionic(x,60.08,-.29,.222,3.24)
 }
 for(let i=0;i<17;i++)trim((i+.5)*span/17,63.8,.228,.153,.62,.49,stone,1,true)
 yield
 mark('Tiled belvedere and cupola')
 if(modern){
  for(let j=0;j<2;j++){
   let x=733.21+j*3
   blank(x,35,2.76,3.32,114.74,'899599',112.78)
   wall([x,35],[x+2.76,35])
   for(let k=0;k<8;k++)rect(1.38,113+k*.21,.02,2.63,.093,iron)
  }
 }
 wall([726.67,28.36],[735.09,28.36])
 for(let j=0;j<4;j++)windowBay(1.25+1.97*j,98,1.05,1.91)
 course(8.42,101.42,.38,.32)
 
 function rail(w,y){
  trim(w/2,y+.77,.27,w,.15,.31,pale,1,true)
  let n=Math.round(w/(mid?.47:1.47))
  for(let j=0;j<=n;j++){
   let x=w*j/n
   if(hi&&j%6)lathe(x,y,.12,[[0,.104],[.27,.131],[.49,.072],[.73,.1]],stone,6)
   else trim(x,y+.34,.199,j%6?.135:.326,.79,.22,stone,1,true)
  }
 }
 for(let [x,X] of [[L,A],[B,R]]){
  const z=F,Z=N
  let corners=[[x,z],[X,z],[X,Z],[x,Z]]
  for(let j=0;j<4;j++){
   let w=wall(corners[j],corners[(j+1)%4])

   trim(w/2,95.56,.35,w+.22,5.05,.51,stone)
   let n=j%2?9:3
   for(let i=0;i<n;i++){
    const t=(i+.5)*w/n
    rect(t,95.7,.369,1.32,2.16,glass,1,-3)
    if(mid){rect(t,95.7,.39,.084,2.24,pale);rect(t,95.7,.4,1.32,.101,pale)}
   }
   rail(w,93.26);course(w,98,.66,.68)
   // Hip slopes start at the eaves. The survey's full-height shell is
   // truncated here so the tiled slopes remain visible from below.
   const inset=Math.min(w/2,4.14)
   face(pos(-.47,98.27,.55),pos(w+.47,98.27,.55),pos(w-inset,102.413,-4.14),pos(inset,102.413,-4.14),green,.87+.038*j)
   if(mid)for(let k=1;k<19;k++){
    let f=k/19,t=-.47+(inset+.47)*f,h=98.27+4.143*f,o=.565-4.69*f
    face(pos(t,h,o),pos(w-t,h,o),pos(w-t,h+.054,o-.051),pos(t,h+.054,o-.051),k%3?copper:'769489')
   }
   if(hi)for(let k=0;k<n;k++){
    let xx=2.2+(w-4.4)*(k+.5)/n
    trim(xx,99.7,-.39,.96,.79,1.72,edge,1,true)
    rect(xx,99.7,-.37,.67,.53,night);trim(xx,100.16,-.28,1.26,.16,1.87,green,1,true)
   }
  }
  blank(x+4.14,z+4.14,X-x-8.28,Z-z-8.28,102.413,copper,102.28)
 }
 for(let [U,V] of [[[721.78,32.84],[739.9,32.84]],[[739.9,32.84],[739.8,N]],[[739.8,N],[721.78,N]],[[721.78,N],[721.78,32.84]]]){
  let w=wall(U,V)
  for(let j=0;j<Math.round(w/3);j++)windowBay((j+.5)*w/Math.round(w/3),108.42,1.48,1.41)
  course(w,106.07,.42,.34);course(w,110.71,.26,.34);course(w,111.48,.35,.48)
  rail(w,111.84)
 }
 blank(739.89,36.36,2.51,3.11,116.31,'b78c70',97.58)
 wall([739.89,36.36],[742.4,36.36])
 lathe(1.25,115.7,-1.56,[[0,1.59],[.64,1.71],[.83,1.24],[1.94,1.24],[2,1.81],[3.52,0]],green,8)
 for(let i=0;i<8;i++)lathe(1.25+1.25*cos(i*PI/4),116.43,-1.56+1.25*sin(i*PI/4),[[0,.12],[1.19,.11]],pale,5)
 return finish()
}
// Magnolia 01. D52 pp. 8–9 gives the overall sizes, not a fabrication drawing.
// Original interpretive contours in a 1200 x 900 drawing field. The two outward
// faces read in opposite directions. Enamel and luminous tubing are separate.
function pegasus(level=2){
 const p=[],c=[],uv=[],s=.01016
 function tri(a,b,d,color,lit=false){
  const rgb=[color>>16,(color>>8)&255,color&255].map(x=>x/255)
  for(const v of [a,b,d]){p.push(...v);c.push(...rgb);uv.push(-1,lit?-10:-1)}
 }
 function quad(a,b,c,d,k,lit=false){tri(a,b,c,k,lit);tri(a,c,d,k,lit)}
 function bar(a,b,r,col){
  for(let j of (a[0]===b[0]&&a[2]===b[2]?[0]:[0,1])){
   const add=q=>q.map((v,i)=>v+(i===j||j===0&&i===2?r:0))
   quad(a,b,add(b),add(a),col)
  }
 }
 // Steel outriggers and triangular stays behind the enamel.
 for(let i of [-1,1]){
  let root=[0,-4.55,0],tip=(x,y)=>[x,y,i*2.09]
  for(let x of [-2.5,0,2.5]){
   bar(root,tip(x,.1),.092,0x502d29)
   bar(tip(x,.1),tip(-x,1.3),.049,0x5b302b)
  }
  for(let [x,y,u,v] of [[-5.8,-.6,-3,.7],[3.45,4.23,2,1],[5.7,2.55,2.5,.25],[4.3,-4,1,-.3],[5.72,-2.9,2.32,.25],[5.35,-.8,2.5,.13],[-4.1,3.8,-2,.3]]){
   bar(tip(x,y),tip(u,v),.058,0x64332c)
   bar(tip(x,y),tip(u*.45,.32),.038,0x59312d)
  }
 }
 for(let x of [-2.5,0,2.5])for(let y of [.12,1.25])bar([x,y,-2.12],[x,y,2.12],.085,0x4f2522)
 const path=str=>str.match(/\d+,\d+/g).map(q=>q.split(',').map(Number))
 function soft(pts,n,closed){
  for(let j=0;j<n;j++){
   const v=[]
   if(!closed)v.push(pts[0])
   for(let i=0;i<pts.length-(closed?0:1);i++){
    let a=pts[i],b=pts[(i+1)%pts.length]
    for(let t of [.19,.81])v.push(a.map((x,k)=>x*(1-t)+b[k]*t))
   }
   if(!closed)v.push(pts.at(-1))
   pts=v
  }
  return pts
 }
 const cross=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1])
 for(let side of [-1,1]){
  let layer=-3
  const at=([x,y],d=0)=>[(x-600)*s,(450-y)*s,side*(2.1336+d)]
  function tube(points,closed=false,w=level?4:7,tone=0xff5127){
   let k=closed?points.length:points.length-1
   for(let j=0;j<k;j++){
    const a=points[j],b=points[(j+1)%points.length],dx=b[0]-a[0],dy=b[1]-a[1],f=w/Math.hypot(dx,dy)
    const edge=(q,i,h)=>at([q[0]+f*(dy*i+dx*h),q[1]+f*(-dx*i+dy*h)],.004+layer*.008)
    quad(edge(a,1,-.48),edge(b,1,.48),edge(b,-1,.48),edge(a,-1,-.48),tone,true)
   }
  }
  function panel(str,col,round=1){
   const outline=soft(path(str),Math.min(round,level),true),q=outline.slice()
   if(q.reduce((a,b,i)=>a+cross([0,0],b,q[(i+1)%q.length]),0)<0)q.reverse()
   const pick=a=>at(a,layer*.008)
   while(q.length>2){
    const j=q.findIndex((b,i)=>{
     const a=q.at(i-1),d=q[(i+1)%q.length]
     return cross(a,b,d)>.00001&&!q.some(t=>t!==a&&t!==b&&t!==d&&cross(a,b,t)>=0&&cross(b,d,t)>=0&&cross(d,a,t)>=0)
    })
    if(j<0)throw Error('Crossed enamel outline')
    tri(pick(q.at(j-1)),pick(q[j]),pick(q[(j+1)%q.length]),col)
    q.splice(j,1)
   }
   tube(outline,true);layer++
  }
  panel('349,370 214,332 200,308 176,301 157,313 156,344 206,346 219,393 248,464 230,476 239,503 278,528 279,470 263,437 249,362 312,414',0x97111c)
  panel('663,406 798,418 859,540 918,602 1000,660 1117,736 1140,737 1167,777 1173,801 1124,785 1096,756 939,680 831,632 731,521',0xb31220)
  panel('796,329 875,303 965,345 1041,399 1121,420 1095,430 1166,460 1180,523 1153,560 1105,566 1083,546 1119,539 1074,503 1007,479 933,414 865,371 807,382',0xc8151d,2)
  panel('203,345 174,350 117,389 55,458 32,462 0,505 55,491 73,466 172,386 199,375 276,399 356,424 400,411 474,444 564,459 672,447 748,516 820,539 898,600 936,633 945,694 962,805 949,843 980,900 995,864 987,798 982,698 974,613 925,542 877,489 893,418 875,348 824,302 745,286 631,292 510,267 489,201 449,126 426,78 403,53 427,24 380,36 368,20 325,25 301,31 215,35 185,30 170,51 178,62 208,59 196,75 168,79 179,98 206,95 233,85 310,103 327,108 294,144 236,180 208,225 207,253 177,281 165,337',0xde0b18,2)
  panel('419,197 468,103 541,70 642,52 856,26 1043,0 1019,28 984,40 1030,42 986,67 909,77 958,84 922,100 846,110 891,117 850,132 778,140 807,148 764,167 664,178 682,192 593,206 471,229',0xb4091a)
  panel('408,241 474,167 555,135 659,126 836,148 1004,160 1200,148 1174,171 1110,186 1152,191 1104,212 1027,214 1071,225 1025,243 938,243 984,256 921,271 853,265 887,281 837,293 754,282 786,298 723,309 658,299 672,312 607,311 550,295 558,310 513,299 477,280 465,296 430,287 402,270 366,267',0xd31020)
  // Brow, muzzle, mouth, mane, shoulder, flight feathers, tail and fetlocks.
  const lines=['292,57 301,40 327,40 345,56 314,53 303,59','179,51 193,47 200,51','203,77 228,65 261,69 327,99 345,93','329,112 301,145 237,193','200,252 233,241','317,368 332,345 354,334','401,61 432,67 423,82 466,104 437,103 462,132 434,122 458,158 435,151 436,182','407,227 376,213 345,221 319,243','457,191 481,180 467,206 515,190 498,218 545,221 528,234 580,248 566,254 631,285','513,166 558,163 535,187 588,185 572,205 630,209 610,218 674,246 655,251 719,276','602,144 645,156 611,177 666,186 646,196 703,217 681,220 765,254','712,152 740,170 721,176 816,191 789,200 886,219 851,226 938,243','504,120 532,94 567,94 553,112 595,108 569,134','766,89 970,65','811,62 990,37','858,187 1109,187','881,207 1028,214','892,350 935,372 960,414','1029,454 1123,491 1149,519 1134,543 1107,547','1087,453 1150,473 1167,513 1157,540','908,533 941,586 973,614','58,459 65,469']
  layer=3;for(let l of lines.slice(0,level===0?8:level===1?17:lines.length))tube(soft(path(l),level,false),false,level?2.35:4,0xff733d)
 }
 return {p:new Float32Array(p),c:new Float32Array(c),uv:new Float32Array(uv)}
}
function akard(){
 // D52. A 20-foot trestle beneath a 30-foot sign. This batch and the
 // rotating sign use the same projected origin. Keep the drive wheel fixed.
 const {x,z}=metres({x:horseX,z:horseZ}),p=[],c=[],uv=[]
 const at=(i,j,h)=>[x+i,h+112.776,z+j]
 function quad(a,b,d,e,k){
  const col=[k>>16,(k>>8)&255,k&255].map(v=>v/255)
  for(const v of [a,b,d,a,d,e]){p.push(...v);c.push(...col);uv.push(-1,-5)}
 }
 function beam(a,b,w,k=0x443532){
  let len=Math.hypot(b[0]-a[0],b[2]-a[2])
  const offset=(q,s)=>len?[q[0]+s*w*(b[2]-a[2])/len,q[1],q[2]-s*w*(b[0]-a[0])/len]:[q[0]+s*w,q[1],q[2]]
  const lift=(a,s)=>[a[0],a[1]+s*w,a[2]+(len?0:s*w)]
  quad(offset(a,-1),offset(a,1),offset(b,1),offset(b,-1),k)
  quad(lift(a,-1),lift(a,1),lift(b,1),lift(b,-1),0x71574e)
 }
 for(let a of [-1,1])for(let b of [-1,1]){
  let post=(j,s=a,t=b)=>at(s*(3.11-.49*j),t*(3.11-.49*j),1.44*j)
  beam(post(0),post(4),.113)
  for(let j=0;j<4;j++){
   beam(post(j),post(j+1,-a),.053)
   beam(post(j),post(j+1,a,-b),.053)
   if(a===1)beam(post(j),post(j,-a),.084)
   if(b===1)beam(post(j),post(j,a,-b),.084)
  }
 }
 const wheel=(j,h,r)=>at(r*Math.cos(j*Math.PI/16),r*Math.sin(j*Math.PI/16),h)
 for(let j=0;j<32;j++){
  for(const [r,h,H] of [[1.97,5.61,5.87],[.86,5.84,6.18]]){
   quad(wheel(j,h,r),wheel(j+1,h,r),wheel(j+1,H,r),wheel(j,H,r),j%2?0x643d33:0x533a33)
  }
  if(j%2===0)beam(wheel(j,5.74,.72),wheel(j,5.74,1.96),.064)
 }
 return {p:new Float32Array(p),c:new Float32Array(c),uv:new Float32Array(uv),surveyMetres:true}
}
