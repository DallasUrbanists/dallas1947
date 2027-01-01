// 1925 Elm. Survey A10, D244, D245. The 1948 enclosure is deliberately absent.
// P08 is the office front, P07 the auditorium, X02 the small survey canopy.
// Preserve the two parcel rings. Replace the short awning with the photo span.
function majesticPart(id){return id==='A10-P08'||id==='A10-P07'||id==='A10-X02'}
function* buildMajestic(level,modern=false){
 const m=landmarkMesh(level,SECTIONS.A10,majesticPart,[8200,30000,100000][level])
 const {hi,mid,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,shell,title,finish,glass,night,iron,bronze,gold,stone,pale,edge,deep,PI,sin,cos}=m
 const {flower,leaf,scroll,ribbon,fan,frame,segment}=streetCarving(m)
 const A=rings.P08.p,B=rings.P07.p,front=()=>wall(A[0],A[1]),W=front(),C=W/2
 const cream='dfcfb3',clay='bc966f',band='967351',blue='305574',blue2='7295a0',wine='76232b',ink='2f2324',brass='bf9256',green='28554f',bulb='fff0bd'
 const bays=[-12,-7,-3.5,0,3.5,7,12].map(x=>C+x)
 const flanks=[-14.35,-9.53,9.53,14.35]
 function stripe(x,y,d,w,h,col){rect(x,y,d,w,h,col,1,-6)}
 function rail(x,y,w,d,t,col=stone){trim(x,y,d,w,t,d<0?.1:Math.min(.21,d+.01),col)}
 mark('Auditorium and stage house')
 shell('P07',20.726,'9e8067',0,'746c60')
 // Fire doors, framed service lights, vents and coping on the alley side.
 for(let i=0;i<B.length;i++){
  const w=wall(B[i],B[(i+1)%B.length])
  if(w<4||i===4)continue
  trim(w/2,20.75,.14,w,.23,.29,stone,1,true)
  for(let j=0;j<Math.floor(w/4);j++){
   let x=(j+.5)*w/Math.floor(w/4)
   if(i===2){
    trim(x,1.48,.053,2.36,2.64,.06,ink)
    for(let s of [-1,1]){
     rect(x+s*.55,1.48,.064,1.06,2.51,bronze)
     if(mid)trim(x+s*.55,1.27,.112,.81,.06,.055,iron)
    }
    if(mid)trim(x,2.98,.52,2.66,.14,.53,edge)
   }
   rect(x,17.87,.034,1.39,1.58,iron)
   if(mid){
    frame(x,17.87,.036,1.58,1.77,.11,.08,edge)
    for(let k=-4;k<=4;k++)rail(x,17.87+k*.16,1.33,.105,.055,bronze)
   }
  }
 }
 wall(B[2],B[3])
 for(let i=0;i<3;i++){
  let x=6+9*i
  trim(x,21.1,-6,3.4,.78,3.3,bronze,1,true)
  trim(x,21.52,-5.9,3.6,.16,3.5,edge,1,true)
 }
 yield
 mark('Interstate office block')
 // A recessed ground floor leaves a real reveal to the doors.
 shell('P08',21.946,stone,4.82,'756a5f')
 for(let i=1;i<4;i++){
  const w=wall(A[i],A[(i+1)%4])
  rect(w/2,2.47,0,w,4.82,stone)
  trim(w/2,21.91,.13,w,.24,.32,stone,1,true)
  if(mid)for(let j=0;j<Math.floor(w/3);j++){
   let x=(j+.5)*w/Math.floor(w/3)
   for(let y of [7,11,15,19.2]){
    rect(x,y,.018,1.42,2.07,glass)
    rail(x,y-1.08,1.56,.13,.12)
    if(hi){frame(x,y,.025,1.5,2.13,.085,.042,edge);rect(x,y,.08,.066,2,bronze)}
   }
  }
 }
 front()
 trim(C,2.48,-1.04,W-.16,4.71,.28,night,1,true)
 for(let s of [-1,1]){
  trim(C+s*(W/2-1.98),2.49,.02,3.96,4.7,1.21,stone)
  trim(C+s*10.35,2.49,.02,1.78,4.7,1.19,stone)
  trim(C+s*7.05,2.49,.02,4.49,4.7,1.19,stone)
  for(let x of [C+s*4.34,C+s*9.49,C+s*14.7]){
   const w=Math.abs(x-C)>14?.92:1.14
   trim(x,2.5,.25,w,4.7,1.37,stone)
   trim(x,.55,.32,w+.06,.79,1.5,deep)
   if(mid){
    for(let j=0;j<8;j++)stripe(x,1+j*.485,.255,w,.021,edge)
    rail(x,.96,w+.07,.345,.083,edge)
   }
  }
  // Broad street displays under slender leaded transoms.
  for(let off of [6.93,12.1]){
   let x=C+s*off,w=off>10?4.01:3.73
   if(off<10&&s===1){x=C+6.13;w=2.21}
   rect(x,2.21,.052,w,3.61,night)
   trim(x,.41,.146,w,.49,.15,deep)
   for(let j=-1;j<=1;j++){
    const u=x+j*w/3
    rect(u,1.9,.084,w/3-.058,2.39,glass)
    rect(u,3.56,.084,w/3-.058,.8,modern?'9fa8a1':'a59674')
    if(mid){
     trim(u,3.12,.137,w/3,.09,.12,bronze)
     if(hi)for(let a of [-1,1])line(u+a*.43,3.18,u,3.9,.118,.021,brass)
    }
   }
   if(mid)frame(x,2.21,.12,w+.23,3.78,.091,.05,bronze)
  }
 }
 yield
 mark('Recessed ticket lobby and office door')
 const timber=modern?'493632':'53332a'
 function entrance(x,w,pairs,d,office){
  let n=pairs*2,u=w/n
  trim(x,2.15,d,w+.18,3.98,.14,timber)
  for(let i=0;i<n;i++){
   let a=x-w/2+(i+.5)*u
   rect(a,1.58,d+.023,u-.075,2.42,night)
   rect(a,1.72,d+.035,u-.16,2.02,office?glass:'443936')
   rect(a,3.44,d+.033,u-.09,.88,modern?night:'b98b53')
   trim(a,.402,d+.078,u-.07,.32,.067,bronze)
   if(mid){
    for(let e of [-1,1])trim(a+e*(u*.5-.037),1.56,d+.102,.069,2.82,.117,timber)
    rail(a,2.88,u,d+.115,.145,timber)
    rail(a,1.22,u,d+.105,.117,timber)
    let q=a+(i%2?-1:1)*(u*.5-.154)
    trim(q,1.37,d+.176,.041,.52,.044,brass)
    for(let dy of [-.215,.215])trim(q,1.37+dy,d+.156,.053,.054,.119,brass)
    if(hi){
     for(let e of [-1,1])loop(q,1.37+e*.215,d+.182,.046,.046,0,brass,0,PI*2,9)
     frame(a,1.751,d+.05,u-.128,2.125,.044,.038,brass)
     for(let k=0;k<4;k++)trim(a,.97+.48*k,d+.072,u-.15,.03,.04,bronze)
     for(let j of [-1,1])trim(a+j*u*.132,1.73,d+.068,.022,2.05,.033,bronze)
     for(let j of [-1,1])line(a,j*.31+3.44,a+.32,3.44,d+.072,.026,brass)
     for(let j of [-1,1])line(a,j*.31+3.44,a-.32,3.44,d+.072,.026,brass)
    }
   }
  }
  trim(x,.193,d+.22,w+.03,.041,.32,edge)
  if(mid)frame(x,2.17,d+.126,w+.22,4.11,.11,.044,brass)
 }
 entrance(C,7.33,4,-.864,false)
 trim(C,.168,.25,7.63,.038,1.29,edge,1,true)
 if(hi)for(let i=0;i<16;i++)for(let j=0;j<2;j++){
  let u=C+(i-7.5)*.457,d=.146-j*.419
  face(pos(u-.227,.19,d),pos(u+.227,.19,d),pos(u+.227,.19,d-.414),pos(u-.227,.19,d-.414),(i+j)%2?deep:cream)
 }
 entrance(C+8.21,1.74,1,.11,true)
 if(mid)title('BUILDING',C+8.21,3.46,.208,1.55,.19,bulb)
 for(let s of [-1,1]){
  const x=C+s*4.34
  trim(x,2.08,.341,.98,1.93,.11,ink)
  rect(x,2.08,.369,.83,1.73,s===1?wine:blue)
  // Abstract printed inserts. No assumed film title or actors.
  if(mid){
   frame(x,2.08,.376,.946,1.883,.061,.055,brass)
   fan(x,1.61,.387,.71,.95,9,'d1ab65')
   for(let j=0;j<3;j++)rect(x,1.31+.071*j,.402,.63-j*.11,.03,cream)
   for(let j of [-1,1])scroll(x+j*.265,3.117,.372,.171,j,brass)
   flower(x,3.153,.384,.14,8,brass)
   if(hi)for(let j=0;j<15;j++)for(let e of [-1,1])loop(x+e*.439,1.258+j*.118,.439,.018,.018,0,bulb,0,2*PI,6)
  }
 }
 // Period booth in the deep return beside the lobby.
 if(!modern){
  const x=C-6.31
  trim(x,1.91,.321,2.17,3.49,.34,ink)
  trim(x,.655,.409,2.09,.98,.144,bronze)
  rect(x,2.061,.345,2,1.78,glass)
  trim(x,1.14,.554,2.29,.116,.446,brass)
  title('TICKETS',x,3.267,.367,1.75,.28,bulb)
  if(mid){
   for(let i of [-1,1])trim(x+i*.61,2.04,.406,.047,1.78,.067,brass)
   loop(x,1.87,.39,.206,.206,.032,brass)
   for(let i=-2;i<3;i++)line(x-.13,1.87+i*.052,x+.13,1.87+i*.052,.399,.021,brass)
   frame(x,.664,.411,1.87,.768,.056,.043,brass)
  }
 }
 yield
 mark('Seven bays of tripartite sash and arched heads')
 for(const [j,x] of bays.entries()){
  const end=j===0||j===6
  // F003. Five close bays between the broad piers, then an outer bay
  // on each side. Measure the glass separately from the arch surround.
  for(const [i,y] of [6.65,10.72,14.89,19.38].entries()){
   const w=i===3?1.48:end?2.13:1.98,h=[2.98,2.46,1.52,1.98][i]
   let r=w/2,b=y-h/2,t=y+h/2
   rect(x,y,.042,w+.18,h+.16,deep)
   rect(x,y,.055,w,h,glass)
   if(i===2){
    loop(x,t,.063,r,r,0,glass,0,PI,hi?28:12)
    loop(x,t,.207,r+.181,r+.181,.183,stone,0,PI,hi?30:12,.174)
    if(mid){
     loop(x,t,.233,r+.072,r+.072,.061,edge,0,PI,24,.06)
     trim(x,t+r+.099,.294,.24,.34,.19,cream)
     for(let s of [-1,1]){
      loop(x+s*1.193,t+.951,.137,.213,.213,0,clay,0,2*PI,12)
      loop(x+s*1.193,t+.951,.166,.225,.225,.054,edge,0,2*PI,12)
      if(hi)flower(x+s*1.193,t+.951,.171,.157,8,clay)
     }
    }
   }
   for(let s of [-1,1]){
    trim(x+s*(r+.101),y,.206,.184,h+.032,.203,stone)
    if(i!==3){
     const a=r*.55,hh=i===2?Math.sqrt(r*r-a*a):0
     trim(x+s*a,y+hh/2,.154,.18,h+hh,.103,stone)
     if(i===2&&mid){
      trim(x+s*(r+.101),t,.253,.303,.152,.167,cream)
      if(hi)trim(x+s*(r+.101),t+.085,.267,.348,.048,.144,edge)
     }
     if(hi)for(const side of [-1,1])trim(x+s*a+side*.083,y+hh/2,.169,.025,h+hh,.027,edge)
    }
   }
   // The cross rail sits below the spring of the arch. Recess it
   // behind the continuous light-colored mullions.
   if(i===3)rail(x,y+.176,w,.131,.089,bronze)
   else rail(x,i===2?y+.219:y+.056,w,.10,.072,bronze)
   if(i!==2)rail(x,t+.074,w+.414,.212,.151,stone)
   rail(x,b-.045,w+.425,.244,.146,pale)
   if(hi){
    for(let s of [-1,1])trim(x+s*(r+.039),y,.231,.042,h,.047,edge)
    rail(x,b-.154,w+.28,.171,.076,edge)
    for(let e of [-1,1]){
     let u=x+e*(r-.073)
     trim(u,y,.11,.053,h,.044,bronze)
    }
    if(i===3)frame(x,y,.224,w+.45,h+.396,.114,.104,stone)
   }
  }
  if(hi)yield
 }
 mark('Terra cotta swags, cartouches and scored piers')
 for(let x of bays){
  for(let y of [8.75,12.94]){
   trim(x,y,.127,2.68,.862,.13,edge)
   rect(x,y,.131,2.52,.712,'c5a887')
   loop(x,y,.208,.272,.311,0,blue,0,2*PI,mid?16:7)
   if(mid){
    frame(x,y,.144,2.63,.854,.077,.06,cream)
    loop(x,y,.237,.283,.326,.049,cream,0,2*PI,16,.089)
    fan(x,y-.119,.255,.263,.292,5,pale)
   }
   for(let s of [-1,1]){
    if(mid){
     ribbon(t=>[x+s*(.213+.89*t),y+.129-.206*sin(t*PI),.204+.031*sin(t*PI)],.075,stone)
     if(hi){
      for(let k=0;k<10;k++){
       let t=(k+.5)/10
       leaf(x+s*(.213+.89*t),y+.145-.2*sin(t*PI),.222,-PI/2+s*.65,.166,.079,.06,cream)
      }
      scroll(x+s*.943,y+.057,.262,.147,s,pale)
      flower(x+s*1.09,y+.148,.229,.101,7,pale)
     }
    }else line(x+s*.204,y-.076,x+s*1.07,y+.108,.204,.113,cream)
   }
  }
 }
 for(let off of [...flanks,-5.25,-1.75,1.75,5.25]){
  const x=C+off,wide=Math.abs(off)>8,w=wide?1.596:.573
  trim(x,11.158,.26,w,12.59,.282,stone)
  if(mid)for(let i=0;i<22;i++){
   let y=5.06+i*.553
   if(hi){
    trim(x,y,.302,w-.016,.521,.05,stone,i%2?.99:1)
    stripe(x,y+.26,.307,w,.023,edge)
    if(wide&&i%2)stripe(x+(i%4<2?.27:-.27),y,.31,.017,.491,edge)
   }else stripe(x,y,.266,w,.021,edge)
  }
  if(wide){
   trim(x,16.12,.344,.742,1.98,.104,cream)
   rect(x,16.107,.356,.516,1.77,blue2)
   if(mid){
    for(let s of [-1,1]){
     trim(x+s*.154,16.126,.409,.056,1.832,.061,pale)
     scroll(x+s*.277,16.98,.455,.272,s,stone)
     leaf(x+s*.12,15.69,.399,-PI/2+s*.44,.519,.13,.085,cream)
    }
    flower(x,15.129,.446,.245,8,cream)
    fan(x,16.817,.443,.532,.631,7,pale)
    if(hi)for(let s of [-1,1])for(let k=0;k<4;k++)leaf(x+s*.318,15.53+k*.282,.373,PI/2-s*.5,.337,.166,.082,stone)
   }
  }
 }
 yield
 mark('Bracketed cornice and twelve urns')
 for(let [y,t,d,col] of [[4.86,.21,.34,edge],[17.51,.236,.373,cream],[17.73,.112,.441,pale],[20.75,.18,.413,edge],[21.025,.247,.656,stone],[21.24,.194,.831,pale]]){
  trim(C,y,d,W+.27,t,d+.059,col,1,true)
 }
 for(let x of flanks){
  for(let s of [-1,1]){
   let u=C+x+s*.32
   trim(u,19.23,.31,.318,2.83,.342,cream)
   trim(u,20.26,.537,.351,.917,.465,stone)
   if(mid){
    scroll(u,20.497,.56,.163,s,stone)
    fan(u,19.702,.551,.35,.398,5,cream)
    for(let i=0;i<3;i++)rail(u,18.12+i*.174,.44,.422,.099,edge)
   }
  }
 }
 if(mid)for(let i=0;i<102;i++)trim((i+.5)*W/102,20.824,.57,.156,.209,.244,cream)
 trim(C,21.721,.266,W,.877,.588,stone,1,true)
 const urns=[-14.67,-13.91,-9.97,-9.11,-5.25,-1.75,1.75,5.25,9.11,9.97,13.91,14.67]
 for(let i=0;i<12;i++){
  let x=C+urns[i],span=urns[i]-urns[i-1]
  if(span>1){
   rect(x-span/2,21.711,.287,span-.33,.511,blue2)
   if(mid)for(let j=0;j<5;j++){
    let u=x-span+.31+(span-.62)*j/4
    line(u-.323,21.946,u,21.482,.313,.059,cream)
    line(u,21.482,u+.323,21.946,.313,.059,cream)
    if(hi){
     flower(u,21.673,.322,.126,6,clay)
     if(j<4)ribbon(t=>[u+t*(span-.62)/4,21.871-.297*sin(PI*t),.354],.049,cream)
    }
   }
  }
  trim(x,22.14,.402,.493,.333,.794,cream,1,true)
  lathe(x,22.292,.013,hi?[[0,.179],[.074,.174],[.102,.11],[.196,.112],[.299,.251],[.408,.273],[.509,.216],[.535,.29],[.602,.286],[.606,0]]:[[0,.135],[.191,.117],[.366,.271],[.591,.244],[.599,0]],stone,hi?14:mid?8:5)
  if(hi)for(let j=0;j<10;j++)leaf(x+.144*cos(j*PI/5),22.526,.013+.184*sin(j*PI/5),PI/2,.271,.069,.034,cream)
 }
 yield
 mark('Suspended eyebrow canopy and incandescent coffers')
 const D=4.04,span=modern?21.88:22.82,N=hi?72:mid?32:16
 const arc=u=>4.294+(Math.abs(u)<2.94?.469*(1+cos(u*PI/2.94)):0)
 const patina=modern?green:'444c42'
 function panel(x,X,y,Y,d,D,col,k=1,tag=-1){
  face(pos(C+x,y,d),pos(C+X,Y,d),pos(C+X,Y,D),pos(C+x,y,D),col,k,tag)
 }
 for(let i=0;i<N;i++){
  let a=-span/2+span*i/N,b=a+span/N,y=arc(a),v=arc(b)
  panel(a,b,y,v,-.05,D,modern?'907054':'a08b70',.75)
  panel(a,b,y+.297,v+.297,-.05,D,patina)
  face(pos(C+a,y,D),pos(C+b,v,D),pos(C+b,v+.297,D),pos(C+a,y+.297,D),patina)
  if(i===0||i===N-1){
   let u=i?b:a
   face(pos(C+u,4.294,-.04),pos(C+u,4.294,D),pos(C+u,4.591,D),pos(C+u,4.591,-.04),patina)
  }
  if(mid){
   for(let j of [.022,.228])line(C+a,y+j,C+b,v+j,D+.019,.037,modern?bronze:brass)
   for(let d of [.81,1.6,2.39,3.18,3.97])panel(a,b,y-.024,v-.024,d-.048,d+.027,patina)
   if(hi){
    ribbon(t=>[C+a+(b-a)*t,arc(a+(b-a)*t)+.22-.131*sin(PI*t),D+.043],.019,brass,6)
    panel(a,a+.047,y-.031,arc(a+.047)-.031,.08,D,patina)
    fan(C+a,y+.296,D+.015,.222,.141,5,bronze)
    if(modern)loop(C+a,y+.129,D+.031,.039,.039,0,bulb,0,PI*2,7)
   }
  }
 }
 // Each lamp is horizontal and faces the pavement. Tag warm lighting independently of the stone.
 for(let j=0,n=hi?56:mid?32:20;j<n;j++){
  const u=span*((j+.5)/n-.5)
  for(let k=0;k<(hi?10:mid?5:3);k++){
   const d=.145+(k+.5)*(D-.31)/(hi?10:mid?5:3)
   let y=arc(u)-.063,r=hi?.066:.095
   if(!hi)panel(u-r,u+r,y,y,d-r,d+r,bulb,1,-7.25)
   else for(let l=0;l<7;l++){
    let at=a=>pos(C+u+r*cos(a*PI*2/7),y,d+r*sin(a*PI*2/7))
    face(at(l),at(l+1),pos(C+u,y-.056,d),null,bulb,1,-7.25)
   }
  }
  if(j%10===9)yield
 }
 for(let u of [-9.51,-5.25,-1.75,1.75,5.25,9.51]){
  let x=C+u
  segment([x,6.89,.286],[x,arc(u)+.321,D-.211],.036,.036,bronze,6)
  trim(x,6.904,.424,.21,.358,.21,bronze)
  if(hi){
   loop(x,6.907,.446,.159,.159,.031,brass)
   segment([x,6.892,.351],[x,6.739,.55],.084,.062,iron,8)
  }
 }
 if(!modern){
  // F004. The front lamps follow the lower molding over the crest.
  // Sample the actual tier's chord so bulbs stay on the lip even at Low.
  const lamps=50
  for(let i=0;i<lamps;i++){
   const t=(i+.5)*N/lamps,j=Math.floor(t),a=span*(j/N-.5)
   const x=C+span*((i+.5)/lamps-.5),y=arc(a)*(1+j-t)+arc(a+span/N)*(t-j)+.083
   if(!hi)rect(x,y,D+.059,.085,.085,bulb,1,-7.25)
   else{
    const rim=k=>pos(x+.045*cos(k*PI/4),y+.045*sin(k*PI/4),D+.059)
    for(let k=0;k<8;k++)face(rim(k),rim(k+1),pos(x,y,D+.096),null,bulb,1,-7.25)
   }
  }
  // Low illuminated bill rails visible in the earlier night views. Film unknown.
  mark('Pre-enclosure attraction boards')
  for(let end of [-1,1]){
   const x=C+end*5.705
   trim(x,3.81,D,11.405,.918,.183,ink,1,true)
   rect(x,3.816,D+.012,11.3,.783,'f8dfa1',1,-7.25)
   if(mid)for(let j=0;j<3;j++)rect(x,3.57+.239*j,D+.025,11.24,.022,band)
   title(end<0?'THE MAJESTIC':'MOTION PICTURES',x,3.82,D+.047,5.04,.404,ink,{J:'0060 404536160504'})
  }
  for(let s of [-1,1]){
   const [a,,b]=pos(C+s*span/2,0,D/2)
   const [u,,v]=pos(C+s*span/2,0,D/2-s)
   wall([a,b],[u,v])
   trim(0,3.81,.024,D,.932,.142,bronze,1,true)
   rect(0,3.814,.049,D-.138,.786,'f8dfa1',1,-7.25)
   title('MAJESTIC',0,3.823,.077,3.147,.39,ink,{J:'0060 404536160504'})
   if(mid){
    for(let y of [3.388,4.244])for(let j=-12;j<=12;j++)loop(j*.151,y,.06,.034,.034,0,bulb,0,2*PI,7)
    for(let j=-1;j<=1;j++)trim(0,4.68+j*.118,.05,2.15-j*.421,.126,.143,brass,1,true)
   }
   front()
  }
 }
 yield
 mark('Blade steelwork and sign cabinet')
 const top=modern?20.87:24.07,bot=modern?5.984:7.313,depth=3.237,red=modern?'982634':'812934'
 for(let y of [bot+1.15,11.77,15.87,19.37,...(modern?[]:[21.83])]){
  trim(C,y,depth,.165,.183,depth,iron,1,true)
  if(mid)for(let s of [-1,1])segment([C+s*.819,y+(y>21?-.16:.57),.181],[C+s*.128,y,depth-.306],.044,.044,bronze,6)
 }
 const baseOfSign=bot+.23
 if(mid)for(let s of [-1,1]){
  trim(C+s*.16,(5.25+baseOfSign)/2,depth,.047,baseOfSign-5.25,.057,iron,1,true)
  segment([C+s*.16,5.22,depth],[C+s*.16,6.76,.103],.032,.032,bronze,5)
 }
 const [x,,z]=pos(C,0,depth),[a,,b]=pos(C,0,depth-1)
 wall([x,z],[a,b])
 const radius=modern?1.366:1.58,w=modern?1.677:1.834
 const base=bot+.764,cap=top-radius*.621
 trim(0,(cap+base)/2,.237,w,cap-base,.474,red,1,true)
 // Exposed returns on the arrow point and the circular drum.
 function join(u,y,v,Y){
  face(pos(u,y,.237),pos(v,Y,.237),pos(v,Y,-.237),pos(u,y,-.237),red,.76)
 }
 for(let s of [-1,1])join(s*w/2,base,0,bot)
 for(let j=0,n=hi?60:mid?32:16;j<n;j++){
  const t=j*2*PI/n,T=(j+1)*2*PI/n
  join(radius*cos(t),top+radius*sin(t),radius*cos(T),top+radius*sin(T))
 }
 for(let side of [1,-1]){
  wall([x,z],[x+side*(a-x),z+side*(b-z)])
  mark(side===1?'East face of blade':'West face of blade')
  face(pos(-w/2,base,.237),pos(w/2,base,.237),pos(0,bot,.237),null,red)
  for(let s of [-1,1]){
   let u=s*(w/2-.075)
   line(u,base,u,cap,.258,.054,bulb)
   line(u,base,0,bot+.086,.258,.054,bulb)
   if(hi)for(let j=0;j<83;j++)loop(u,base+(cap-base)*j/83,.278,.036,.036,0,'fff5db',0,2*PI,6)
  }
  loop(0,top,.269,radius,radius,0,red,0,2*PI,hi?60:mid?32:16)
  loop(0,top,.294,radius-.099,radius-.099,.058,bulb,0,2*PI,hi?60:mid?32:16)
  const chars={J:'0060 404536160504',I:'1060 3036 1666',S:'615010010213536465561605'}
  title('THE',0,top,.321,radius*1.5,radius*.657,bulb,chars)
  let step=(top-radius-base+.25)/8
  for(let j=0;j<8;j++){
   let y=top-radius+.039-step*(j+.5),c='MAJESTIC'[j]
   if(mid)title(c,.043,y-.053,.271,w*.749,step*.729,ink,chars)
   title(c,0,y,.297,w*.749,step*.729,bulb,chars)
   if(hi)title(c,.022,y+.028,.301,w*.749,step*.729,'fffad7',chars)
  }
 }
 // Carry the bulb and tube material through every detail level, including line lettering.
 const mesh=finish()
 for(let j=0;j<mesh.p.length;j+=9){
  let k=j/3*2
  // One room setting per bay, including the arch above the transom.
  if(mesh.uv[k]===-3){
   const x=(mesh.p[j]+mesh.p[j+3]+mesh.p[j+6])/3-A[0][0]
   const z=(mesh.p[j+2]+mesh.p[j+5]+mesh.p[j+8])/3-A[0][1]
   const y=(mesh.p[j+1]+mesh.p[j+4]+mesh.p[j+7])/3
   const bay=z<.8?bays.findIndex(u=>Math.abs(u-x)<1.55):Math.round(z/3)
   const storey=y<5?0:y<8.75?1:y<12.94?2:y<17.6?3:4
   mesh.uv[k+1]=mesh.uv[k+3]=mesh.uv[k+5]=storey>0&&(bay*3+storey*2)%7<3?1:0
  }
  if(mesh.uv[k]===-1&&mesh.c[j]>.92&&mesh.c[j+1]>.85&&mesh.c[j+2]<.86){
   mesh.uv[k]=mesh.uv[k+2]=mesh.uv[k+4]=-7.25
  }
 }
 return mesh
}
