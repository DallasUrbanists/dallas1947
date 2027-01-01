// D08 D09 D145 D252. Keep both P03 geometries and all eight tower steps.
// The western street (Browder) and Jackson portals are separate from the
// public hall on Commerce. The Continental and the diner remain independent.
function powerPart(id){return /^D5C-(P0[2345]|I0[1-8])$/.test(id)}
function petroleumPart(id){return id==='A10-P03'}

// Sheet-metal sash, terracotta, bronze shop doors and fluted dressings.
// Each sheet of glass inherits the state of its whole window.
function decoOffice(m){
 const {hi,mid,wall,pos,face,rect,line,loop,trim,glass,title,PI,sin,cos}=m
 const {fan,leaf,scroll,flower,frame,segment}=streetCarving(m)
 const black='302f32',lead='565353',brass='bc925a',buff='e2cda8',steel='413d39',pale='f1dfbd'
 const words=(s,x,y,d,w,h,c)=>title(s,x,y,d,w,h,c,{W:'0026324660','&':'2030413213040516365463 2011125666'})
 function pane(x,y,d,w,h){
  const [u,,v]=pos(x,y,0)
  m.windowState?.(y>5&&Math.floor(3*u+5*v+y*2.35)%7<3?1:0)
  rect(x,y,d,w,h,glass)
 }
 function sash(x,y,w,h,d=.062,split=false){
  pane(x,y,d,w,h)
  if(!mid)return
  rect(x,y+.07,d+.019,w,.066,steel)
  if(split)rect(x,y,d+.023,.057,h,steel)
  if(hi){
   frame(x,y,d+.002,w+.092,h+.11,.072,.057,steel)
   trim(x,y-h/2-.071,d+.105,w+.161,.088,.164,buff)
  }
 }
 function flute(x,y,d,w,h,c,b,n=5){
  trim(x,y,d,w,h,d+.012,c)
  if(!mid)return
  for(let i=0;i<n;i++){
   let a=x+((i+.5)/n-.5)*w
   if(hi)trim(a,y,d+.049,.41*w/n,h-.037,.056,b)
   else rect(a,y,d+.02,.36*w/n,h,b)
  }
 }
 function relief(x,y,d,w,h,c,metal=false){
  if(!mid)return
  let a=metal?lead:pale
  frame(x,y,d,w,h,.057,.066,c)
  fan(x,y-.347*h,d+.031,w*.791,h*.694,hi?7:3,a)
  if(!hi)return
  for(let s of [-1,1]){
   const u=x+s*w*.227,r=Math.min(w*.172,h*.152)
   scroll(u,y-h*.214,d+.099,r,s,a,-.34,.245)
   loop(u,y+h*.148,d+.102,r*.836,r*1.29,r*.212,a,0,PI,9)
   rect(u+s*r*.84,y+.054*h,d+.108,r*.22,h*.206,a)
  }
 }
 function doors(x,n,w,h,d=.12){
  const b=w/n
  rect(x,h/2+.164,d,w+.064,h,brass)
  for(let j=0;j<n;j++){
   let u=x+b*(j+.5-n/2)
   pane(u,h/2+.234,d+.017,b-.135,h-.56)
   if(!mid)continue
   trim(u+b*.34,1.35,d+.128,.042,.553,.059,brass)
   for(let y of [1.116,1.596])trim(u+b*.34,y,d+.112,.058,.052,.127,brass)
   if(hi){
    frame(u,h/2+.234,d+.024,b-.093,h-.523,.038,.019,'88643c')
    rect(u,.312,d+.021,b-.057,.243,'896335')
    rect(u+b*.44,h/2+.164,d+.039,.024,h-.036,'f3c888')
   }
  }
 }
 return {sash,pane,flute,relief,doors,words,black,lead,brass,steel,buff,pale}
}
function* buildPower(level){
 // Two different D5C-P03 sections describe the upper box and the podium.
 const rows=SECTIONS.D5C.filter(r=>powerPart(r.id)).map(r=>r.id==='D5C-P03'&&r.h>70?{...r,id:'D5C-Top'}:r)
 const m=landmarkMesh(level,rows,()=>true,[7500,33000,90000][level])
 const {hi,mid,mark,rings,shell,rect,trim,line,loop,face,wall,pos,lathe,PI,sin,cos}=m
 const {sash,pane,flute,relief,doors,words,black,lead,brass,steel,buff,pale}=decoOffice(m)
 const {scroll,leaf,flower,fan,frame,segment}=streetCarving(m)
 const brick='c7a16e',ocher='b89260',celadon='727359',green='565d47',plinth='26262a'
 const edge=(id,i)=>{let a=rings[id].p;return wall(a[i],a[(i+1)%a.length])}
 mark('Power station, low hall and nested tower')
 for(const id in rings){
  const base=id==='Top'?rings.I01.h:id[0]==='I'?rings.P03.h:0
  if(id==='P03'){
   shell(id,rings[id].h,brick,4)
   for(let i=2;i<rings[id].p.length;i++){
    const w=edge(id,i)
    rect(w/2,2,0,w,4,brick)
   }
  }else if(rings[id].h>base)shell(id,rings[id].h,id==='P02'?buff:brick,base)
 }
 // I07 and I08 are the same height as the podium, inside its footprint.
 // The edge of the fourth storey is drawn once at the enclosing P03.
 // D480. Match the later Browder photograph where the earlier finish is
 // unknown. The second entry borrows its profiles. Model the returns, floor
 // and ceiling in a cut through the podium, behind the surveyed wall.
 function portal(x,browder){
  const jet='27262a',edge='585554',grit='494443',groove='1a1b1e',nickel='a18c71',burnish='c4a575'
  const dark='533d2b',bronze='916b41',hinge='d7b476',oak='876342'
  const p=(u,y,z)=>pos(x+u,y,z),inner=1.19
  const course=(u,v,y,d,c)=>face(p(-inner,y,u),p(inner,y,u),p(inner,y,v),p(-inner,y,v),c,d)
  course(-1.156,.018,.135,1,'c8ae8b')
  course(.018,.33,.134,1,'9c9388')
  course(-1.16,.188,3.765,.65,'ac8965')
  trim(x,4.784,.11,4.014,2.038,.145,jet)
  trim(x,5.667,.187,3.928,.277,.114,grit)
  trim(x,4.852,.211,2.804,.127,.156,grit)
  trim(x,4.253,.285,2.811,.978,.222,black)
  rect(x,1.956,-1.145,2.412,3.669,groove)
  // Three bronze leaves with kickplates, inset glazing and raised hardware.
  const pitch=.774
  for(let j=-1;j<=1;j++){
   let a=x+j*pitch
   trim(a,1.147,-1.086,pitch-.009,2.025,.087,bronze)
   pane(a,1.178,-1.063,.513,1.471)
   pane(a,2.763,-1.099,.716,.769)
   if(mid){
    trim(a,.282,-1.062,.723,.245,.044,oak)
    frame(a,1.178,-1.057,.559,1.535,.041,.031,dark)
    frame(a,2.763,-1.091,.753,.825,.038,.052,bronze)
    const b=a+.322
    trim(b,1.012,-1.051,.074,.399,.05,dark)
    trim(b,1.015,-.971,.027,.262,.037,hinge)
    for(let t of [-1,1])trim(b,1.015+.12*t,-.983,.041,.022,.086,burnish)
    if(hi){
     frame(a,1.178,-1.036,.609,1.588,.021,.024,burnish)
     for(let t of [-1,1]){
      trim(a+.354*t,1.147,-1.068,.018,1.971,.022,nickel)
      for(let y of [.22,.33,1.981,2.107])loop(a+t*.311,y,-1.045,.013,.013,0,burnish,0,2*PI,7,.027)
     }
    }
   }
  }
  if(hi&&browder){
   loop(x,2.551,-1.042,.215,.099,0,dark,0,2*PI,24,.076)
   loop(x,2.551,-1.035,.216,.101,.012,burnish,0,2*PI,24)
   m.title('222',x,2.551,-1.031,.242,.096,hinge,{'2':'01105061620666'})
  }
  trim(x,2.263,-1.037,2.379,.167,.123,dark)
  trim(x,3.258,-1.095,2.379,.212,.072,jet)
  trim(x,3.57,-1.047,2.38,.395,.129,oak)
  if(mid){
   for(let i=-24;i<=24;i++)trim(x+i*.046,2.263,-1.013,.012,.124,.033,nickel)
   for(let a of [2.188,2.345])trim(x,a,-.999,2.378,.027,.052,hinge)
   // Return lights and recessed brass door head.
   for(let s of [-1,1]){
    trim(x+s*.654,3.728,-.37,.259,.041,.226,grit)
    for(let k=0;k<10;k++){
     const l=a=>p(s*.654+.096*cos(a),3.703,-.492+.096*sin(a))
     face(l(k*PI/5),l((k+1)*PI/5),p(s*.654,3.703,-.492),null,'ffe3a6',1,-7.25)
    }
   }
  }
  for(let s of [-1,1]){
   const a=x+s*1.766
   trim(x+s*1.744,2.454,.125,1.108,4.684,.147,jet)
   trim(x+s*1.308,1.974,.291,.238,3.583,.219,black)
   face(p(s*inner,.134,.296),p(s*inner,3.767,.296),p(s*inner,3.767,-1.154),p(s*inner,.134,-1.154),dark,.83)
   trim(a,.609,.528,.868,.958,.421,black)
   trim(a,2.621,.426,.79,3.074,.345,jet)
   trim(a,4.559,.514,.817,.815,.421,black)
   // A rolled inner corner, continuous across the throat of the opening.
   const q=(t,d)=>p(s*(inner-.248*sin(t)),3.519+.246*(1-cos(t)),d)
   let N=hi?12:5
   for(let k=0;k<N;k++){
    const t=k*.5*PI/N,T=(k+1)*.5*PI/N
    face(q(t,.286),q(T,.286),p(s*inner,3.765,.286),null,black)
    face(q(t,.286),q(T,.286),q(T,-.118),q(t,-.118),jet,.55+.38*cos(t))
    face(q(T,-.118),q(t,-.118),p(s*inner,3.765,-.118),null,black)
   }
   if(!mid)continue
   trim(x+s*1.199,1.871,-.919,.098,3.507,.252,'866e54')
   trim(x+s*1.206,1.876,.287,.06,3.51,.4,grit)
   for(let y of [1.093,1.927,2.767,3.55])rect(x+s*1.273,y,.292,.157,.007,edge)
   for(let k=-2;k<=2;k++){
    let b=a+k*.129
    if(!hi){trim(b,2.622,.488,.061,3.03,.089,edge);continue}
    // Half-round reeding with a dark channel between the polished tips.
    for(let [y,h] of [[1.508,.831],[2.346,.831],[3.159,.785],[3.845,.573]]){
     let P=(j,v)=>pos(b+.054*cos(j*PI/8),y+v*h,.422+.094*sin(j*PI/8))
     for(let i=0;i<8;i++){
      face(P(i,-.5),P(i,.5),P(i+1,.5),P(i+1,-.5),i===2?'aea293':edge,[.33,.69,.96,.99,.76,.53,.38,.28][i])
      for(let t of [-.5,.5])face(P(i,t),P(i+1,t),pos(b,y+t*h,.422),null,t>0?edge:groove)
     }
    }
   }
   // Crown panel. Three botanical stalks and two opposed, sweeping fans.
   trim(a,4.56,.524,.651,.634,.062,groove)
   frame(a,4.56,.53,.67,.654,.046,.055,grit)
   for(let k=-1;k<=1;k++){
    let b=a+.172*k
    trim(b,4.655,.546,.043,.276,.04,grit)
    for(let t of [-1,1]){
     leaf(b,4.64,.533,PI/2+t*.406,.202,.073,.036,edge)
     if(hi)leaf(b,4.562,.539,PI/2+t*.558,.122,.065,.031,grit)
    }
   }
   for(let t of [-1,1])for(let j=0;j<3;j++)loop(a+t*.249,4.304,.55,.246-j*.079,.286-j*.084,.039,grit,t===1?PI*.444:0,t===1?PI:PI*.556,10,.033)
   for(let k of [-1,1])trim(a,4.56+k*.356,.541,.708,.026,.055,edge)
  }
  for(let [label,y,w,h] of [['DALLAS',4.435,1.245,.153],['POWER & LIGHT',4.19,2.313,.155]] as const){
   if(mid)words(label,x+.01,y-.012,.289,w,h,groove)
   words(label,x,y,.294,w,h,nickel)
   if(hi)words(label,x-.009,y+.002,.296,w,h,'b49e7b')
  }
  // Continuous band above the inscription with a cut diamond pattern.
  trim(x,4.71,.309,2.725,.143,.136,edge)
  trim(x,4.785,.34,2.738,.029,.114,grit)
  if(mid)for(let j=-8;j<=8;j++)for(let t of [-1,1]){
   let b=x+j*.157
   line(b-.079,4.71,b,4.71+t*.041,.321,.017,nickel)
   line(b,4.71+t*.041,b+.079,4.71,.321,.017,nickel)
   if(hi)leaf(b,4.71,.318,t*PI*.5,.035,.062,.02,burnish)
  }
  for(let t of [-1,1]){
   trim(x+t*1.59,5.198,.193,.813,.749,.106,jet)
   trim(x+t*1.826,5.656,.194,.273,.302,.118,'464344')
  }
  trim(x,5.206,.171,2.29,.807,.092,groove)
  if(!mid)return
  frame(x,5.206,.181,2.334,.844,.04,.036,grit)
  // Asymmetric industrial bas-relief. A wheel, working figures on the
  // left and a draped figure with a seated group on the right.
  for(let i=-13;i<=13;i++)trim(x+i*.081,5.204,.191,.062,.762,.035,grit)
  loop(x,5.064,.236,.244,.244,.046,'887d6e',0,2*PI,22,.061)
  loop(x,5.064,.247,.112,.112,.031,edge,0,2*PI,18,.072)
  for(let k=0;k<14;k++){
   const t=k*PI/7,b=cos(t),c=sin(t)
   line(x+.1*b,5.064+.1*c,x+.217*b,5.064+.217*c,.234,.023,edge)
   if(hi)leaf(x+.11*b,5.064+.11*c,.225,t,.108,.042,.038,nickel)
  }
  const tend=(a,b,r,R,c)=>segment([x+a[0],4.832+a[1],.183+a[2]],[x+b[0],4.832+b[1],.183+b[2]],r,R,c,hi?7:4,.72)
  for(let [u,h,lean,s,sit] of [[-1.026,.721,-.04,1,0],[-.776,.732,.047,1,0],[-.526,.628,.045,-1,1],[-.284,.719,-.043,1,0],[.36,.73,-.034,-1,0],[.501,.707,.022,1,0],[.711,.511,-.045,1,1],[.958,.69,.009,-1,0]]){
   let body=u+lean,waist=[u,.414*h,.048],shoulder=[body,h*.769,.034]
   tend(waist,shoulder,.074,.107,'615d56')
   tend(shoulder,[body,h*.875,.047],.107,.037,grit)
   tend([body,h*.84,.048],[body,h*.934,.062],.04,.059,edge)
   tend([body,h*.934,.062],[body,h,.045],.059,0,'817569')
   if(hi){
    // Deep ankle blocks and a flaring robe on the figure over the wheel.
    if(u===.36)for(let k=-3;k<=3;k++)tend([u+k*.016,.366,.063],[u+k*.036,.004,.076],.016,.025,k%2?'766a5f':'5e564e')
    tend([body+s*.027,h*.94,.094],[body+s*.048,h*.889,.099],.019,.007,nickel)
    tend([body-s*.04,h*.97,.058],[body-s*.038,h*.837,.061],.025,.012,grit)
   }
   for(let t of [-1,1]){
    let knee=[u+t*.075+s*(sit?.124:0),h*(sit?.368:.218),.064+t*.017]
    tend([u+t*.033,.438*h,.044],knee,.058,.044,edge)
    tend(knee,[knee[0]+t*.023-s*.032,.011,.043],.044,.025,grit)
    let reach=u===-.284||u===.36,elbow=[body+t*.135,h*(reach&&s===t?.769:.543),.07]
    tend([body+t*.077,.746*h,.039],elbow,.043,.028,grit)
    tend(elbow,[elbow[0]+(reach&&s===t?.143*s:-t*.114),h*(reach&&s===t?.832:.459),.114],.029,.017,'867968')
    if(hi)tend([knee[0]+t*.023-s*.032,.022,.047],[knee[0]+t*.02+s*.019,.013,.065],.027,.016,'796e5e')
    if(hi)for(let k=1;k<4;k++)tend([u+t*.016*k,h*.42,.109],[body+t*.024*k,h*.744,.117],.008,.011,edge)
   }
  }
 }

 function tablet(u,y,w,h){
  trim(u,y,.204,w,h,.219,buff)
  relief(u,y,.212,w*.904,h*.915,buff)
  if(hi)trim(u,y-h*.545,.158,w*.342,.122,.18,pale)
 }
 function podium(i,n,door){
  const w=edge('P03',i),b=w/n
  function flank(left,right){
   rect((left+right)/2,.738,.032,right-left,1.207,black)
   if(door!==-1)rect((left+right)/2,2,0,right-left,4,brick)
  }
  if(door!==-1){
   let c=b*(door+.5)
   flank(0,c-1.19)
   flank(c+1.19,w)
  }else flank(0,w)
  for(let j=0;j<n;j++){
   let x=(j+.5)*b
   if(j===door)portal(x,i===0)
   else{
    trim(x,3.241,.077,b*.701,5.63,.087,black)
    pane(x,3.423,.093,b*.623,4.15)
    if(mid){
     frame(x,3.423,.105,b*.659,4.27,.086,.058,lead)
     rect(x,3.423,.133,.074,4.19,lead)
     rect(x,4.448,.145,b*.63,.088,lead)
    }
   }
   const pitch=b*.33
   for(let s of [-1,1]){
    let t=x+pitch*s*.51
    rect(t,9.647,.031,pitch*.831,6.431,green)
    sash(t,7.981,pitch*.816,1.984)
    sash(t,10.91,pitch*.816,1.967)
    if(j===door&&mid){
     // Carved urns in the first pair of upright panels, above the lintel.
     trim(t,6.425,.19,pitch*.73,1.116,.222,buff)
     trim(t,6.416,.228,pitch*.527,.837,.084,'ac916b')
     frame(t,6.416,.233,pitch*.58,.914,.043,.056,pale)
     for(let r of [-1,1]){
      for(let k=0;k<3;k++){
       let a=t+r*(.033+k*.083)
       trim(a,6.401,.266,.026,.577,.047,pale)
       loop(t+r*.127,6.606,.274,.097+.033*k,.065+.033*k,.024,pale,0,PI,10,.053)
      }
      if(hi){
       for(let k=0;k<3;k++)leaf(t+r*.028,6.172+k*.152,.278,PI/2-r*.91,.268,.061,.033,pale)
       scroll(t+r*.172,6.147,.283,.069,r,pale)
      }
     }
     trim(t,6.124,.273,.238,.092,.069,pale)
     trim(t,6.915,.275,pitch*.744,.193,.261,buff)
    }else tablet(t,6.492,pitch*.9,.903)
    tablet(t,12.845,pitch*.98,1.71)
    if(hi)for(let k=-3;k<=3;k++)rect(t+k*pitch*.103,9.446,.072,.041,.889,celadon)
   }
  }
 }
 mark('Jackson and Browder black granite portals')
 podium(1,7,3);yield
 podium(0,8,2);yield
 podium(2,8,-1);yield
 mark('Setbacks and paired upper arches')
 function run(id,i,n,blind=false,core=false){
  const w=edge(id,i),b=w/n,H=rings[id].h
  const cap=core?54.608:H-1.443
  const rows=core?12:H<36?6:8
  for(let j=0;j<n;j++){
   let u=(j+.5)*b,z=b*.317
   for(let s of [-1,1]){
    const x=u+s*z*.532
    rect(x,(cap+13.716)/2,.029,z*.948,cap-13.716,blind?ocher:celadon)
    if(!blind)for(let k=0;k<rows;k++){
     let h=(cap-13.716)/rows,y=13.716+(k+.5)*h
     sash(x,y,z*.903,h*.597)
     if(hi&&k){
      for(let t=-3;t<=3;t++)rect(x+t*z*.106,y-h*.5,.062,.031,h*.34,green)
     }
    }
    tablet(x,cap+.552,z*.988,1.104)
    if(core&&mid)trim(x,cap-.172,.197,z*.651,.194,.204,buff)
   }
   if(mid)for(let s of [-1,1])trim(u+s*b*.379,(13.716+cap)/2,.154,b*.081,cap-13.716,.163,brick)
   if(!core)continue
   let R=b*.321
   rect(u,57.53,.037,2*R,3.55,blind?ocher:celadon)
   if(!blind){
    sash(u,56.658,2*R,1.568,.065,true)
    sash(u,58.446,2*R,1.703,.065,true)
   }
   loop(u,59.298,.065,R,1.321,0,blind?ocher:m.glass,0,PI,hi?18:7)
   loop(u,59.298,.23,R+.207,1.53,.211,pale,0,PI,hi?21:9,.24)
   for(let s of [-1,1])trim(u+s*(R+.101),57.547,.23,.202,3.51,.236,buff)
   tablet(u,61.677,b*.573,1.512)
   if(mid){
    for(let t=-3;t<=3;t++){
     let a=PI*(.5+t/8)
     line(u+R*cos(a),59.298+1.321*sin(a),u+(R+.28)*cos(a),59.298+1.611*sin(a),.248,.084,buff)
    }
    for(let s of [-1,1])if(!blind)line(u,59.298,u+s*R*.713,60.19,.122,.051,steel)
   }
   for(let k=-1;k<=1;k++){
    let x=u+k*b*.218
    sash(x,63.407,b*.184,1.291)
    trim(x,65.317,.177,b*.206,2.289,.198,buff)
    if(hi)relief(x,65.197,.187,b*.199,1.804,buff)
   }
   trim(u,66.005,.229,b*.168,1.472,.319,pale)
  }
 }
 // Only the exposed edges of each shoulder are dressed.
 for(let [id,i,n] of [['I02',3,1],['I02',2,1],['I03',1,4],['I04',1,1],['I04',2,1],['I05',2,5],['I05',3,1],['I06',1,1],['I06',2,1]] as const){
  run(id,i,n,i===2&&id==='I02'||i===3&&id==='I05')
  yield
 }
 for(let j=0;j<4;j++){
  run('I01',j,j%2?6:4,j===2,true)
  const w=edge('Top',j)
  for(let k=0;k<3;k++){
   let u=w*(k+.5)/3
   rect(u,69.725,.061,w*.222,3.893,green)
   if(mid)for(let t=-5;t<=5;t++)rect(u,69.725+t*.328,.088,w*.221,.113,steel)
  }
  trim(w/2,72.634,.142,w,.238,.148,buff)
  yield
 }
 mark('Commerce customer hall, three brass leaves and Thor transom')
 const c=edge('P02',2)/2
 rect(c,.749,.023,c*2,1.213,black)
 rect(c,2.913,.062,4.934,5.576,plinth)
 doors(c,3,3.183,2.61)
 rect(c,4.153,.104,3.154,2.621,'203c54')
 if(mid){
  // Abbreviated leaded-glass figure, storm cloud and radiating wires.
  for(let i=-4;i<=4;i++)rect(c+i*.249,3.177,.126,.209,.477-.044*Math.abs(i),'d69f3b')
  for(let s of [-1,1]){
   for(let i=0;i<3;i++)loop(c+s*(.219+i*.161),3.726+i*.183,.146+i*.009,.351,.231,0,i%2?'95c9b6':'e8ce85',0,PI*2,10)
   line(c+s*.228,4.93,c+s*.86,4.969,.17,.104,'ecc56d')
   line(c+s*.86,4.969,c-s*.319,3.047,.195,.035,pale)
   fan(c+s*1.254,3.291,.16,.474,1.571,7,'efd991')
   line(c+s*.846,5.333,c+s*1.44,4.626,.164,.07,'bb5940')
  }
  loop(c,5.061,.19,.145,.182,0,'c45e42',0,2*PI,12)
  face(pos(c-.268,4.936,.184),pos(c+.268,4.936,.184),pos(c+.129,4.342,.184),pos(c-.131,4.342,.184),'e9a63a')
  frame(c,4.153,.181,3.282,2.776,.083,.041,brass)
 }
 for(let s of [-1,1]){
  const x=c+s*4.778
  trim(x,3.23,.136,4.642,4.911,.147,black)
  pane(x,3.196,.161,4.247,4.373)
  for(let t of [-1,1])rect(x+t*.711,3.196,.208,.068,4.401,brass)
  for(let r of [1.991,7.376]){
   const a=c+s*r
   flute(a,4.851,.271,.703,8.96,buff,pale)
   tablet(a,8.858,.89,1.393)
   if(mid&&r<3)lathe(a,5.227,.41,[[0,.184],[.16,.138],[.37,.287],[.56,.271],[.61,.199],[.67,.285],[.708,0]],black,hi?16:8)
   if(hi&&r>3){
    segment([a,8.336,.401],[a,8.654,.398],.111,.342,buff,10)
    segment([a,8.654,.398],[a,8.816,.386],.342,.114,pale,10)
    segment([a,8.801,.482],[a,9.135,.493],.148,.177,buff,10)
    segment([a,9.135,.493],[a,9.268,.48],.177,.082,pale,10)
    segment([a,9.106,.625],[a+s*.022,8.972,.674],.047,.027,pale,7)
    if(s>0)segment([a,8.916,.592],[a,8.721,.596],.105,.032,buff,8)
   }
  }
 }
 for(let j=-2;j<=2;j++){
  let x=c+j*2.649
  rect(x,6.243,.094,2.441,.985,black)
  sash(x,7.921,2.337,2.282,.111,true)
  if(mid){
   for(let t of [-1,1])rect(x+t*.557,7.921,.149,.049,2.301,steel)
   relief(x,6.224,.137,2.279,.821,black,true)
  }
 }
 trim(c,9.611,.167,c*2,.155,.189,buff)
 yield
 mark('Rear service return and substation')
 let width=edge('P05',4)
 for(let i=0;i<3;i++){
  let u=(i+.5)*width/3
  trim(u,2.226,.087,width*.244,3.999,.116,steel)
  if(mid)for(let j=0;j<17;j++)rect(u,.537+j*.212,.123,width*.232,.043,lead)
 }
 for(let i=0;i<6;i++)trim(2.98+i%2*5.122,5.042,-3.247-Math.floor(i/2)*6.1,2.876,.47,2.17,green,1,true)
 return m.finish()
}
// The original A10-P03 record covers the whole base. Keep that ring on
// Elm. Narrow the upper silhouette twice in the last five floors. The
// 1907 Elm theatre entrance serves the separately mapped rear auditorium.
function* buildPetroleum(level){
 const m=landmarkMesh(level,SECTIONS.A10,petroleumPart,[8500,33000,100000][level])
 const {hi,mid,mark,rings,rect,trim,line,loop,face,wall,pos,PI,cos,sin}=m
 const {sash,pane,flute,relief,doors,words,black,lead,brass,steel,buff,pale}=decoOffice(m)
 const {scroll,leaf,flower,fan,frame,segment}=streetCarving(m)
 const ivory='e0d3bb',bone='eee3cb',clay='c6b79e',sage='556961',patina='63796e',ink='292833',trimGold='edc879',ruby='81283a'
 const A=rings.P03.p,H=rings.P03.h
 const width=wall(A[0],A[1]),depth=wall(A[1],A[2])
 // Bilinear interpolation retains the small divergence in street and alley.
 function offset(a,b){
  return A.map((_,j)=>{
   const u=(j===1||j===2)?1-a/width:a/width,v=j>1?1-b/depth:b/depth
   return [0,1].map(t=>(1-v)*((1-u)*A[0][t]+u*A[1][t])+v*((1-u)*A[3][t]+u*A[2][t]))
  })
 }
 const foot=[A,offset(2.437,1.993),offset(4.401,3.443)]
 function sunflower(x,y,w,h,d){
  trim(x,y,d,w,h,d+.017,clay)
  if(!mid)return
  frame(x,y,d+.013,w*.973,h*.969,.087,.086,ivory)
  const r=Math.min(.396*h,.217*w)
  loop(x,y+h*.278,d+.111,r,.73*r,.083,bone,PI,PI*2,15)
  fan(x,y-h*.236,d+.115,r*.952,h*.266,5,bone)
  if(!hi)return
  // A half sun and stepped side rays below the base of each outer pier.
  for(let j=-10;j<=10;j++){
   let t=j/10,a=PI*(1.5+t*.456)
   let u=cos(a)*w*.402,v=sin(a)*h*.628
   leaf(x+r*.693*cos(a),y+h*.273+.49*r*sin(a),d+.112,Math.atan2(v,u),Math.hypot(u,v)*.816,.102,.095,bone)
  }
  for(let s of [-1,1]){
   scroll(x+s*w*.363,y-.14*h,d+.113,r*.396,s,bone)
   for(let k=1;k<=3;k++)line(x+s*w*(.275+k*.043),y+.326*h,x+s*w*(.275+k*.043),y-(.14+.053*k)*h,d+.096,.039,ivory)
  }
 }
 function center(x,b,base,top,n,j,first,roof){
  let w=b*.586
  rect(x,(base+top)/2,.039,w,top-base,sage)
  for(let k=0;k<n;k++){
   let h=(top-base)/n,y=base+h*(k+.442)
   sash(x,y,w*.93,h*.609,.078,true)
   if(mid)rect(x,y+h*.48,.055,w*.906,h*.271,patina)
   if(hi){
    for(let t=-4;t<=4;t++)rect(x+w*.091*t,y+h*.48,.096,.031,h*.27,t%2?'91a18d':sage)
    for(let t of [-1,1])rect(x+t*w*.479,y,.131,.038,h*.714,steel)
   }
  }
  for(let s of [-1,1]){
   trim(x+s*b*.365,(base+top)/2,.19,b*.126,top-base,.205,ivory)
   if(mid)rect(x+s*b*.336,(base+top)/2,.208,b*.04,top-base,bone)
  }
  if(first&&mid){
   frame(x,base-.568,.166,b*.849,.953,.135,.071,ivory)
   rect(x,base-.568,.146,b*.782,.731,clay)
  }
  if(mid){
   const y=top+.39
   trim(x,y,.173,w+.281,.814,.191,ivory)
   for(let k=-2;k<=2;k++){
    let u=x+k*w*.188
    trim(u,y,.224,.112,.78-Math.abs(k)*.091,.072,bone)
    if(hi)leaf(u,y-.067,.255,PI*.5,.346,.099,.066,clay)
   }
   if(roof)for(let s of [-1,1])flute(x+s*b*.394,y-.091,.231,b*.156,1.001,ivory,bone,3)
  }
 }
 function baseOffices(w,b,n){
  rect(w/2,8.168,.043,w,7.144,ivory)
  for(let j=0;j<n;j++){
   let u=w/2+(j-(n-1)/2)*b
   rect(u,7.797,.063,b*.552,5.818,clay)
   for(let y of [6.228,9.25])sash(u,y,b*.554,2.096,.102,true)
   if(mid){
    let k=u-b*.49
    flute(k,7.763,.187,b*.186,5.769,ivory,bone,4)
    relief(k,10.277,.224,b*.297,.821,ivory)
    if(hi)for(let t=-3;t<=3;t++)rect(u+t*b*.069,7.74,.137,.062,.812,ivory)
   }
  }
  flute(w/2+b*n*.5,7.763,.187,b*.186,5.769,ivory,bone,4)
 }
 function* tier(stage){
  let a=foot[stage],base=[0,54.79,63.93][stage],top=[54.79,63.93,H][stage]
  const pt=i=>[a[i][0],top,a[i][1]]
  face(pt(0),pt(1),pt(2),pt(3),'766d66')
  for(let j=0;j<4;j++){
   let w=wall(a[j],a[(j+1)%4]),n=j%2?3:7
   const b=w/(n+[4.256,2.817,1.186][stage]),lo=stage?base:11.742
   if(!stage&&!j){
    const t=w/7
    rect(w/2,(top+4.63)/2,0,w,top-4.63,ivory)
    rect(t*2,2.315,0,4*t,4.63,ivory)
    rect(t*6,2.315,0,2*t,4.63,ivory)
   }else rect(w/2,(base+top)/2,0,w,top-base,ivory)
   trim(w/2,top-.093,.243,w+.12,.167,.296,bone)
   if(!stage)baseOffices(w,b,n)
   // F009 and Rothstein 024576-D. The east return above the
   // theatre roofs is plain except for a narrow stack toward Elm
   // and five small openings across the crown. Keep the surveyed
   // shell and the separate street elevations on their own frames.
   if(j===1){
    const rows=[14,3,1][stage],step=(top-.967-lo)/[14,3,2][stage]
    for(let k=0;k<rows;k++){
     const y=lo+step*(k+.442)
     if(stage===2)sash(w*.106,y,.91,step*.59)
     else for(const u of [.132,.244])sash(w*u,y,.91,step*.59)
    }
    if(stage===2)for(let k=0;k<5;k++)
     sash(w*(.1+.2*k),top-1.77,.94,.94)
    yield
    continue
   }
   for(let k=0;k<n;k++)center(w/2+(k-(n-1)/2)*b,b,lo,top-.967,[14,3,2][stage],j,!stage,stage===2)
   for(let s of [-1,1]){
    if(stage===2){
     flute(w/2+s*(w/2-.497),top-2.659,.329,.728,5.217,ivory,bone,6)
     if(hi)sunflower(w/2+s*(w/2-.497),top-.789,.832,1.076,.39)
     continue
    }
    const u=w/2+s*(n*b/2+(w-n*b)*.246),count=stage?1:2
    const span=stage?b*.519:b*.431
    for(let t=0;t<count;t++){
     let x=u+(t-(count-1)/2)*b*.606
     for(let k=0;k<(stage?3:14);k++){
      const h=(top-.967-lo)/(stage?3:14)
      sash(x,lo+h*(k+.442),span,h*.611)
     }
     if(!stage)for(let y of [6.228,9.25])sash(x,y,span,2.096,.107)
    }
    for(let r of [-1,1]){
     const x=u+r*b*(stage?.394:.751)
     trim(x,(lo+top)/2,.135,.158,top-lo,.151,ivory)
     if(!stage){
      flute(x,7.691,.171,.524,5.804,ivory,clay,5)
      if(hi)fan(x,10.168,.257,.491,.503,5,bone)
      relief(x,11.224,.162,.758,.866,ivory)
     }
    }
    sunflower(u,top-.552,stage?b*.739:b*1.343,.879,.143)
    if(!stage)sunflower(u,11.188,b*1.244,1.035,.171)
   }
   yield
  }
 }
 mark('Elm and St. Paul, fan panels and vertical green spandrels')
 yield* tier(0)
 mark('Paired setbacks and fluted cap')
 yield* tier(1)
 yield* tier(2)
 mark('Lobby and shop windows below the greystone frieze')
 // 1937 photographs of the 1907 Elm entrance. The box office sits to
 // the right inside the arcade. Keep the approach clear of the sidewalk.
 function boxOffice(x,b){
  const chrome='cec9ba',tile='c2ad92',red='77372e',coal='26232b',glow='fae9bc'
  const g=b/2,z=-5.323
  const pt=(u,y,v)=>pos(x+u,y,v),plan=(u,v)=>{let [X,,Z]=pt(u,0,v);return [X,Z]}
  const base=(l,r,a,c,y,color,light=-1)=>face(pt(l,y,a),pt(r,y,a),pt(r,y,c),pt(l,y,c),color,1,light)
  function circle(u,v,y,r,color,steps=10,tex=-1){
   const q=t=>pt(u+r*cos(2*PI*t/steps),y,v+r*sin(2*PI*t/steps))
   for(let j=0;j<steps;j++)face(q(j),q(j+1),pt(u,y,v),null,color,1,tex)
  }
  base(-g,g,z,.052,.135,tile)
  base(-g,g,z,.041,3.705,coal)
  for(let t of [-1,1]){
   base(t*g-.013,t*g+.013,z,.026,.142,coal)
   trim(x+t*(g-.103),2.001,.206,.209,3.756,.389,steel)
   if(mid)flute(x+t*(g-.104),1.955,.235,.207,3.599,lead,chrome,3)
  }
  trim(x,4.159,.143,b,.93,.254,red)
  if(mid){
   for(let u of [-1.61,-1.51,1.51,1.61])base(u-.023,u+.023,z,.05,.142,red)
   for(let v of [-1.56,-1.10,-.62])base(-g,g,v-.027,v+.027,.144,red)
   for(let u of [-.87,0,.87])circle(u,-1.094,.149,.303,u===0?red:coal,hi?24:10)
   base(-.172,.172,z,.058,3.681,glow,-7.25)
   if(hi)for(let j=0;j<15;j++)base(-.181,.181,z+j*.357,z+j*.357+.027,3.675,chrome)
   // Lamps under the soffit stop at the showcase line.
   for(let t of [-1,1])for(let j=0;j<(hi?8:3);j++)for(let k=0;k<(hi?20:7);k++){
    const u=t*(.326+j*(hi?.224:.662)),v=-.117-k*(hi?.253:.761)
    if(hi){
     circle(u,v,3.676,.054,lead,6)
     circle(u,v,3.639,.036,glow,6,-7.25)
     let a=pt(u-.029,3.68,v),b=pt(u+.029,3.68,v)
     face(a,b,pt(u+.029,3.64,v),pt(u-.029,3.64,v),glow,1,-7.25)
    }else base(u-.051,u+.051,v-.057,v+.057,3.656,glow,-7.25)
   }
  }
  // Recessed doors. The circular lights follow the photographed inner
  // lobby doors. The exact separation between the thresholds is unknown.
  rect(x,1.872,z,b,3.789,ink)
  for(let i of [-1,1])for(let j of [-1,1]){
   let u=x+i*.985+j*.449
   trim(u,1.455,z+.081,.888,2.618,.105,steel)
   pane(u,1.602,z+.105,.81,2.266)
   trim(u,.304,z+.132,.88,.317,.061,chrome)
   if(!mid)continue
   frame(u,1.6,z+.116,.844,2.284,.028,.033,chrome)
   trim(u,1.181,z+.241,.702,.044,.057,brass)
   for(let s of [-1,1])trim(u+s*.32,1.181,z+.217,.035,.036,.119,chrome)
   loop(x+i*.985,1.908,z+.147,.225,.225,.027,chrome,j===1?-PI/2:PI/2,j===1?PI/2:3*PI/2,14,.048)
  }
  trim(x,2.843,z+.167,b,.16,.193,chrome)
  for(let k=-3;k<=3;k++)trim(x+k*.581,3.322,z+.167,.085,.766,.187,lead)
  const sides=[-1,1].map(t=>[plan(t*g,t>0?z:0),plan(t*g,t>0?0:z)])
  const points=[plan(.655,-1.638),plan(.655,-.457),plan(.988,-.124),plan(1.807,-.124),plan(2.156,-.452),plan(2.156,-1.638),plan(.655,-1.638)]
  // Map side walls into facade space to give the poster cases a deep
  // shadow box, reflected rail and continuous toe kick.
  for(let j=0;j<2;j++){
   let w=wall(sides[j][0],sides[j][1])
   rect(w*.5,1.868,0,w,3.743,coal)
   trim(w*.5,.364,.11,w,.45,.123,lead)
   trim(w*.5,.571,.171,w,.069,.199,chrome)
   if(mid)for(let r=0;r<3;r++){
    if(j===1&&r===2)continue
    let u=(r+.5)*w/3
    trim(u,1.81,.118,1.305,2.29,.147,steel)
    frame(u,1.81,.138,1.378,2.338,.06,.061,chrome)
    rect(u,1.805,.129,1.129,2.079,r===0?red:'42404a')
    // Generic display proportions, without inventing a dated playbill.
    if(hi){
     for(let t of [1.02,1.156,2.644])rect(u,t,.141,.86,.04,chrome)
     for(let t=-3;t<=3;t++)line(u-.428,1.329,u+.115*t,2.463,.153,.028,brass)
    }
   }
  }
  for(let k=0;k<6;k++){
   let w=wall(points[k],points[k+1]),u=w/2
   rect(u,1.892,0,w,3.517,coal)
   trim(u,.254,.037,w,.243,.056,coal)
   trim(u,.529,.027,w,.298,.051,chrome)
   trim(u,.887,.019,w,.409,.03,red)
   pane(u,1.875,.027,w-.039,1.583)
   trim(u,1.146,.104,w,.079,.118,chrome)
   trim(u,2.724,.084,w,.135,.119,chrome)
   trim(u,3.144,.078,w,.78,.102,steel)
   trim(u,3.223,.115,w,.149,.077,glow,1,true)
   trim(u,3.599,.131,w,.244,.152,black)
   if(mid){
    for(let t of [u*.108,u*1.892])trim(t,1.887,.062,.039,1.548,.053,chrome)
    for(let v of [.712,2.621,2.844,3.128,3.319,3.526])trim(u,v,.144,w,.039,.083,brass)
    if(k===2){
     loop(u,1.608,.065,.117,.117,.021,chrome,0,2*PI,18,.045)
     for(let j=-2;j<=2;j++)rect(u+j*.034,1.608,.07,.008,.112,chrome)
     words('TICKETS',u,.934,.046,w*.914,.104,trimGold)
    }
    if(hi){
     for(let j=0;j<8;j++)rect((j+.5)*w/8,.536,.054,w/22,.262,lead)
     for(let j=0;j<4;j++){
      line(j*w/4,2.855,(j+.5)*w/4,3.073,.149,.029,trimGold)
      line((j+.5)*w/4,3.073,(j+1)*w/4,2.855,.149,.029,trimGold)
     }
    }
   }
  }
  wall(A[0],A[1])
 }

 function shops(w,n,main){
  if(main){
   rect(w*2/7,2.382,.044,w*4/7,4.536,black)
   rect(w*6/7,2.382,.044,w*2/7,4.536,black)
  }else rect(w/2,2.382,.044,w,4.536,black)
  let b=w/n
  for(let i=0;i<n;i++){
   const x=(i+.5)*b
   if(main&&i===4){boxOffice(x,b);continue}
   if(main&&i===2){
    rect(x,2.319,.075,b*.939,4.293,steel)
    doors(x,3,b*.724,2.504,.099)
    pane(x,3.162,.11,b*.718,.92)
    trim(x,4.053,.201,b*.91,.782,.221,ink)
    words('TOWER PETROLEUM',x,4.09,.232,b*.822,.222,trimGold)
    for(let s of [-1,1]){
     const u=x+s*b*.419
     flute(u,2.024,.247,.431,3.67,black,brass)
     relief(u,3.837,.276,.492,.67,brass,true)
    }
    if(hi)for(let k=-5;k<=5;k++)rect(x+k*b*.059,3.162,.137,.023,.912,brass)
   }else{
    rect(x,2.411,.076,b*.868,3.914,brass)
    pane(x,2.411,.112,b*.828,3.77)
    rect(x,3.304,.14,b*.842,.091,black)
    for(let s of [-1,1])rect(x+s*b*.139,2.411,.143,.054,3.794,steel)
    if(mid){
     trim(x,.437,.192,b*.884,.513,.221,lead)
     frame(x,2.411,.117,b*.886,3.949,.068,.062,brass)
    }
   }
   if(hi){
    for(let t=-4;t<=4;t++)line(x+t*.342-.134,4.351,x+t*.342+.134,4.541,.157,.043,brass)
    relief(x-b*.452,4.137,.12,.304,.718,brass,true)
   }
  }
  trim(w/2,4.663,.287,w,.174,.316,buff)
 }
 for(let j=0;j<4;j++){
  const w=wall(A[j],A[(j+1)%4])
  if(j===0||j===3)shops(w,j?4:7,j===0)
  else{
   rect(w/2,2.323,.032,w,4.54,clay)
   for(let k=0;k<4;k++)sash((k+.5)*w/4,2.428,w*.103,2.424)
  }
 }
 yield
 mark('Tower Theatre blade, lamp borders and marquise')
 wall(A[0],A[1])
 const X=width*4.5/7
 trim(X,4.604,2.861,6.949,1.274,2.903,ruby,1,true)
 trim(X,4.535,2.89,6.732,.824,.124,'ead7ac')
 for(let y of [3.947,5.231])trim(X,y,2.958,7.112,.133,2.982,brass,1,true)
 // No inferred show title. Permit a future dated playbill.
 words('TOWER',X,4.519,2.931,3.539,.503,ruby)
 if(mid)for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){
  const x=X+i*.864,d=.642+j*1.549
  trim(x,3.896,d,.21,.091,.228,brass)
  face(pos(x-.081,3.846,d),pos(x+.081,3.846,d),pos(x+.081,3.846,d-.181),pos(x-.081,3.846,d-.181),'fff2be',1,-7.25)
 }
 const q=(x,d)=>{let [u,,v]=pos(x,0,d);return [u,v]}
 const front=[q(X-.291,2.519),q(X+.291,2.519)]
 const back=[q(X-.291,.388),q(X+.291,.388)]
 for(let y of [5.53,10.413,14.522])trim(X,y,.7,.505,.159,.72,lead)
 trim(X,10.194,2.513,.582,9.899,2.118,ruby,1,true)
 trim(X,15.238,2.293,.442,.309,1.755,brass,1,true)
 // F026 and the 1948 premiere. The tall stroke curls toward the
 // building. Keep it on the same physical end when the panel reverses.
 const tube='ffe7a4'
 m.illuminate(tube)
 for(let s=0;s<2;s++){
  let w=s?wall(front[1],back[1]):wall(back[0],front[0])
  const end=s?w:0
  loop(end,15.323,.119,.872,.872,.096,tube,s?PI/2:0,s?PI:PI/2,hi?16:8)
  for(let i=0;i<(mid?3:1);i++){
   const edge=s?.08+i*.117:w-.08-i*.117
   rect(edge,10.302,.128,.056,9.632,tube)
   rect(w/2,15.099-i*.146,.131,w,.06,tube)
  }
  for(let j=0;j<4;j++)rect(w/2,12.88-j*1.739,.114,1.434,.062,tube)
  if(mid){
   frame(w/2,10.183,.027,w-.056,9.712,.098,.105,brass)
   if(hi)for(let x of [.133,w-.133])for(let k=0;k<37;k++)loop(x,5.557+k*.254,.159,.041,.041,0,'ffe29d',0,2*PI,6)
  }
  for(let j=0;j<5;j++){
   const y=13.749-j*1.739
   words('TOWER'[j],w/2,y,.049,1.627,1.294,trimGold)
   if(mid)words('TOWER'[j],w/2,y,.088,1.502,1.198,'fff2bc')
  }
 }
 return m.finish()
}
