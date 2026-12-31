// Wilson, sheet 8 key 76½. D08, D09, D132, D133 and D137.
// Heights are survey feet converted by the existing parcel pipeline.
// Historic shop layouts and middle-wing elevation are interpretations.
function wilsonPart(id){return /^B8E-(P0[6-9]|P10|P17|R0[456])$/.test(id)}
function* buildWilson(level){
 const m=landmarkMesh(level,SECTIONS.B8E,wilsonPart,[9200,39000,120000][level])
 const {hi,mid,rings,wall,rect,trim,loop,line,lathe,mark,shell,face,pos,title,glass,PI,sin,cos}=m
 const {scroll,leaf,flower,fan,frame,segment}=streetCarving(m)
 const buff='b4987c',sand='c9b193',lime='e3cfb1',shadow='917559',carve='c7a884',shade='665548'
 const metal='3b413d',iron='53554b',bronze='ac8650',dark='242926',sash='786553'
 const mono=(x,y,d,w,h,col)=>title('W',x,y,d,w,h,col,{W:'002640 204660'})
 const tau=PI*2
 const band=(x,y,d,w,h,c)=>rect(x,y,d,w,h,c)
 const ring=(x,y,d,r,t,c,n=12)=>loop(x,y,d,r,r,t,c,0,tau,n)

 mark('Survey shells, light courts and ninth-storey step')
 for(const id in rings)shell(id,rings[id].h,id==='P07'||id==='P06'?'b8a183':buff)
 // All the glazing of one opening shares a night state.

 function room(x,y){
  const [u,,v]=pos(x,y,0)
  m.windowState(y<5?0:(Math.round(u*1.3)+Math.round(v*1.7)+Math.floor(y/3.8)*5)%9<4?1:0)
 }
 function pane(x,y,d,w,h){
  room(x,y);rect(x,y,d,w,h,glass,1,-3)
 }
 function sashWindow(x,y,w,h,d=.035){
  pane(x,y,d,w,h)
  if(mid){
   frame(x,y,d+.005,w+.17,h+.12,.087,.087,sand)
   band(x,y+.13,d+.034,w,.068,sash)
   if(hi)trim(x,y-h/2-.061,d+.172,w+.23,.122,.165,lime)
  }
 }
 function swag(x,y,d,w,h,col,n=7){
  for(let i=0;i<n;i++){
   let t=i/n,T=(i+1)/n,a=x+w*(t-.5),b=x+w*(T-.5),v=y-h*4*t*(1-t),V=y-h*4*T*(1-T)
   line(a,v,b,V,d,.048*w,col)
   if(hi)leaf(a,v,d+.005,Math.atan2(V-v,b-a)-.57,w*.145,w*.077,.048,col)
  }
 }
 function shield(x,y,d,r,eagle=false){
  loop(x,y,d,.37*r,.48*r,0,shadow,0,tau,mid?12:5)
  if(!mid)return
  loop(x,y,d+.04,.34*r,.44*r,.082*r,lime,0,tau,hi?18:8)
  loop(x,y,d+.06,.22*r,.29*r,0,carve,0,tau,9)
  if(!hi)mono(x,y,d+.095,.32*r,.25*r,lime)
  if(!hi)return
  for(let s of [-1,1]){
   scroll(x+s*.158*r,y+.151*r,d+.118,r*.197,s,lime,-1.39,.27)
   scroll(x+s*.074*r,y-.056*r,d+.116,r*.129,-s,sand,.58,.26)
   leaf(x+s*.08*r,y-.42*r,d+.07,s>0?.602:2.54,.42*r,.121*r,.126*r,lime)
   leaf(x+s*.24*r,y-.27*r,d+.07,s>0?1.06:2.08,.51*r,.19*r,.139*r,sand)
  }
  fan(x,y+.31*r,d+.084,.58*r,.27*r,7,lime)
  leaf(x,y-.28*r,d+.07,-PI/2,.34*r,.16*r,.14*r,lime)
  if(!eagle)return
  // Head in profile, breast and raised wings with overlapping primaries.
  const q=(a,b,z)=>[x+a*r,y+b*r,d+z*r]
  segment(q(0,.48,.22),q(0,.88,.32),.085*r,.189*r,sand,9)
  segment(q(0,.88,.32),q(.035,1.142,.37),.19*r,.085*r,lime,9)
  segment(q(.03,1.13,.37),q(.139,1.235,.39),.105*r,.084*r,lime,8)
  segment(q(.14,1.231,.39),q(.29,1.18,.42),.063*r,0,carve)
  ring(x+.128*r,y+1.232*r,d+.485*r,.022*r,0,shade,6)
  for(let s of [-1,1]){
   for(let j=0;j<10;j++){
    const a=.28+j*.099
    leaf(x+s*.12*r,y+(.61+.035*j)*r,d+(.147+.011*j)*r,s===1?a:PI-a,(.39+.052*j)*r,.219*r,.14*r,j%2?lime:sand)
   }
   for(let i=0;i<4;i++)leaf(x+s*.046*r,y+(.724+.066*i)*r,d+.462*r,-PI/2+s*.39,.129*r,.087*r,.033*r,carve)
   for(let j=0;j<6;j++)leaf(x+s*.1*r,y+(.67+.043*j)*r,d+.263*r,s===1?.4+j*.126:PI-.4-j*.126,.365*r,.108*r,.084*r,lime)
  }
 }
 function wheel(x,y,d,r){
  ring(x,y,d,r,0,carve,22);ring(x,y,d+.015,r,.063,lime,22)
  for(let i=0;i<36;i++){
   let a=tau*i/36
   leaf(x+cos(a)*r*.33,y+sin(a)*r*.33,d+.024,a,.59*r,.071*r,.051,lime)
  }
  ring(x,y,d+.05,r*.42,.05,lime,16)
  flower(x,y,d+.09,r*.345,10,sand)
 }
 function arch(x,y,r,h,large,round=false){
  const n=hi?22:mid?12:6
  room(x,y>25?25.958:y>18?17.994:y);loop(x,y,.035,r,h,0,glass,0,PI,n)
  if(large)for(let s of [-1,1])band(x+s*r*.36,y+h*.455,.071,.113,h*.925,lime)
  if(!mid)return
  loop(x,y,.173,r+.149,h+.149,.162,sand,0,PI,n,.14)
  loop(x,y,.216,r+.235,h+.235,.072,lime,0,PI,n)
  if(large)trim(x,y+h+.114,.331,.276,.448,.247,sand)
  if(!hi)return
  loop(x,y,.246,r+.37,h+.37,.124,lime,0,PI,22)
  const count=round?17:large?22:10
  for(let i=0;i<count;i++){
   let a=PI*(i+.5)/count
   loop(x+(r+.297)*cos(a),y+(h+.297)*sin(a),.266,.049,.062,0,carve,0,tau,5)
  }
  if(large){
   for(let s of [-1,1])scroll(x+s*.093,y+h+.143,.356,.092,s,carve)
   fan(x,y+h+.07,.374,.241,.216,7,lime)
   loop(x,y,.193,r+.081,h+.083,.042,lime,0,PI,20)
  }else if(round){
   for(let s of [-1,1]){
    let u=x+s*(r+.259)
    scroll(u,y+.82,.346,.221,s,lime,.63,.278)
    fan(u,y+.131,.302,.437,.486,7,lime)
    for(let j=1;j<5;j++)leaf(u,y+.843,.313,PI/2+j*.21*s,.384,.086,.07,lime)
   }
  }
 }
 function column(x){
  if(!mid){rect(x,2.62,.201,.389,5.01,metal);return}
  lathe(x,.14,.041,hi?[[0,.34],[.21,.34],[.26,.276],[.41,.224],[4.21,.204],[4.29,.252],[4.34,.214],[4.48,.284],[4.57,.304]]:[[0,.284],[.29,.218],[4.36,.207],[4.57,.29]],metal,hi?10:6)
  trim(x,4.844,.357,.756,.288,.548,iron)
  if(!hi)return
  for(const y of [.453,4.285,4.65])lathe(x,y,.04,[[0,.24],[.038,.249]],iron,10)
  for(let s of [-1,1]){
   ring(x+s*.237,4.85,.37,.099,.018,sand,10)
   line(x+s*.381,4.95,x+s*.28,4.716,.374,.027,sand)
  }
  mono(x,4.853,.379,.245,.166,lime)
  trim(x,4.681,.39,.558,.036,.162,sand)
  for(let s of [-1,1])band(x+s*.141,4.851,.389,.014,.247,sand)
  swag(x,4.284,.273,.386,.131,sand,8)
  swag(x,4.257,.277,.312,.058,carve,6)
 }
 function retail(x,b,doors=false,awning=false){
  room(x,2);rect(x,2.598,.022,b-.05,4.93,dark)
  rect(x,2,.042,b-.32,3.03,glass)
  if(!mid)return
  rect(x,4.206,.06,b-.32,1.175,'515444')
  for(let i=1;i<8;i++)band(x+b*(i/8-.5),4.206,.085,.029,1.176,iron)
  for(let y of [3.605,4.199,4.795])band(x,y,.09,b-.24,.049,metal)
  if(!doors)trim(x,.326,.154,b-.15,.35,.17,metal)
  else for(let s of [-1,1])if(b>2.48)trim(x+s*(b/4+.513),.326,.154,b/2-1.15,.35,.17,metal)
  if(doors){
   for(let s of [-1,1]){
    let u=x+s*.536
    rect(u,1.614,.081,1.07,2.904,metal)
    rect(u,1.786,.109,.927,2.187,glass)
    trim(u-s*.363,1.36,.178,.038,.527,.069,bronze)
    if(hi)frame(u,1.786,.114,1,2.23,.033,.024,bronze)
   }
   trim(x,.166,.19,2.29,.067,.198,sand)
  }else for(let s of [-1,1])band(x+s*b*.163,2,.093,.048,3.04,metal)
  if(awning){
   const a=b*.471
   face(pos(x-a,3.107,1.351),pos(x+a,3.107,1.351),pos(x+a,3.86,.111),pos(x-a,3.86,.111),'36584b')
   rect(x,3.013,1.351,2*a,.19,'29483f')
   if(hi)for(let j=-4;j<=4;j++){
    let t=x+a*j/5
    face(pos(t-.055,3.114,1.36),pos(t+.055,3.114,1.36),pos(t+.055,3.864,.113),pos(t-.055,3.864,.113),sand)
   }
  }
 }
 function portal(x,b){
  const text=(y,d,w,h)=>title('WILSON',x,y,d,w,h,shade,{W:'0026324660'})
  rect(x,2.573,.11,b,4.8,sand)
  rect(x,2.058,.136,b*.642,3.792,dark)
  sashWindow(x,7.889,b*.661,3.42)
  if(mid)for(let s of [-1,1]){
   for(let j=0;j<8;j++)trim(x+s*b*.433,5.61+j*.539,.188,.646,.485,.178,sand)
   band(x+s*b*.178,7.948,.091,.089,3.304,lime)
  }
  if(mid){
   for(let s of [-1,1]){
    room(x,2)
    const u=x+s*.532
    rect(u,1.645,.155,1.044,2.93,bronze)
    rect(u,1.748,.167,.917,2.52,glass)
    trim(u-s*.376,1.41,.232,.042,.559,.076,bronze)
    const c=x+s*b*.342
    trim(c,2.102,.296,.563,3.78,.193,lime)
    if(hi){
     for(let j=-3;j<=3;j++)band(c+j*.059,2.08,.31,.027,3.363,carve)
     for(let sign of [-1,1])scroll(c+sign*.165,3.88,.381,.163,sign,lime)
     flower(c,3.956,.394,.132,7,carve)
     for(let j=0;j<2;j++)swag(x+s*(.415+.824*j),4.568,.391,.794,.239,carve)
    }
   }
   trim(x,4.302,.361,b*.77,.519,.217,lime)
   trim(x,4.718,.493,b*.938,.205,.412,lime)
   trim(x,4.193,.482,.214,.833,.254,sand)
   if(hi){
    for(let s of [-1,1]){
     trim(x+s*.565,3.561,.22,1.07,.626,.068,iron)
     rect(x+s*.565,3.561,.232,.975,.527,glass)
     for(let j=1;j<=3;j++)band(x+s*(1.155+j*.109),2.01,.177,.045,3.503,bronze)
     scroll(x+s*.071,4.442,.509,.119,s,lime)
     trim(x+s*b*.342,3.697,.436,.629,.074,.342,sand)
    }
    fan(x,3.881,.498,.243,.382,5,carve)
   }
  }
  const r=b*.479
  loop(x,4.782,.252,r,1.31,0,sand,0,PI,mid?22:9)
  loop(x,4.782,.488,r,1.31,.157,lime,0,PI,mid?24:9,.26)
  if(mid){
   loop(x,4.782,.427,r-.241,1.082,.096,carve,0,PI,26)
   loop(x,5.214,.344,.514,.29,0,lime)
   text(5.21,.367,.727,.139)
   if(hi){
    for(let s of [-1,1]){
     scroll(x+s*.493,5.27,.38,.262,s,lime)
     swag(x+s*1.023,5.29,.315,.665,.298,carve)
     flower(x+s*1.385,5.179,.32,.139,6,lime)
    }
    fan(x,5.495,.363,.634,.244,7,lime)
    loop(x,5.214,.402,.554,.298,.052,carve)
    for(let i=1;i<40;i++){
     let a=PI*i/40
     leaf(x+(r-.314)*cos(a),4.79+.946*sin(a),.428,a,.108,.073,.066,lime)
    }
    for(let s of [-1,1]){
     scroll(x+1.044*s,5.121,.382,.195,s,lime)
     for(let j=0;j<4;j++)leaf(x+.536*s,5.12,.391,s===1?j*.16:PI-j*.16,.522,.089,.058,lime)
    }
    for(let j=-12;j<=12;j++)trim(x+j*b/28,4.633,.521,.092,.124,.14,carve)
   }
  }
  // Faceted two-storey oriel above the entrance.
  rect(x,13.77,.061,b*.804,7.593,sand)
  if(hi)for(let s of [-1,1])for(let j=0;j<13;j++)trim(x+s*.391*b,10.522+j*.55,.232,.427,.465,.204,lime)
  for(const y of [12.043,15.688]){
   sashWindow(x,y,1.54,2.842,.451)
   for(let s of [-1,1]){
    const q=(a,h)=>pos(x+s*a,h,(a>.9?.157:.472)+(h>y&&h<y+.2?.018:0))
    face(q(.816,y-1.4),q(1.543,y-1.4),q(1.543,y+1.4),q(.816,y+1.4),glass,1,-3)
    if(mid){
     trim(x+s*.816,y,.578,.118,2.95,.55,lime)
     if(hi){
      trim(x+s*1.566,y,.247,.115,2.95,.25,sand)
      for(let h of [y-1.345,y+1.345])trim(x+s*.817,h,.607,.183,.138,.238,carve)
      face(q(.816,y+.081),q(1.543,y+.081),q(1.543,y+.155),q(.816,y+.155),sash)
     }
    }
   }
  }
  for(const y of [10.404,13.838,17.469])trim(x,y,.549,3.21,.572,.54,lime)
  if(mid){
   text(17.46,.559,1.477,.211)
   fan(x,13.676,.56,1.26,.332,9,carve)
   for(let s of [-1,1])scroll(x+s*.798,13.81,.574,.18,s,carve)
  }
  arch(x,17.824,b*.347,1.396,true)
  if(hi){
   for(let j=0;j<17;j++)loop(x,17.824,.292,b*.347+.403,1.799,.318,lime,(j+.06)*PI/17,(j+.94)*PI/17,3,.136)
   for(let s of [-1,1]){
    flower(x+s*1.211,13.839,.586,.192,8,carve)
    for(let y of [10.668,13.589,14.088,17.217,17.716])trim(x+s*.786,y,.592,1.586,.066,.232,carve)
   }
  }
 }
 function courses(w,curve=false,base=false,portalWidth=0){
  for(let [y,h,d] of [[5.17,.374,.401],[9.921,.255,.34],[17.408,.224,.255],[20.15,.415,.476],[29.616,.576,.936],[33.248,.358,.473]]){
   if(base&&y>10)continue
   const shift=y===5.17?portalWidth:0,center=(w+shift)/2,span=w-shift+(curve?d*.57:.012)
   trim(center,y,d,span,h,d+.025,lime,1,true)
   if(mid){
    trim(center,y-h*.5-.082,d*.69,span,.15,d*.69,sand)
    trim(center,y+h*.5+.028,d+.051,span,.072,d+.038,lime)
   }
   if(hi&&(y===20.15||y===29.616||y===5.17)){
    let n=Math.round((w-shift)/(y>10?.47:.32))
    for(let j=0;j<n;j++){
     let step=(w-shift)/n,x=shift+(j+.5)*step
     trim(x,y-h*.5-.219,d*.812,step*.61,.187,d*.78,carve)
     if(y===29.616){
      trim(x,y-.657,.538,step*.249,.133,.38,sand)
      if(curve)flower(x,y-.662,.55,.074,5,carve)
     }
     if(y>10)band(x,y-h*.5-.344,d*.52,step*.498,.064,lime)
    }
   }
  }
 }
 function rustication(x,b,corner){
  sashWindow(x,7.507,b*.674,corner?2.88:2.809)
  if(!mid)return
  for(let s of [-1,1]){
   for(let j=0;j<7;j++)trim(x+s*b*.422,5.616+j*.538,.188,b*.154,.493,.176,sand)
   band(x+s*b*.488,7.306,.214,b*.014,3.821,carve)
  }
  for(let j=-3;j<=3;j++){
   const p=(t,y,k)=>pos(x+b*t*k,y,.192)
   face(p(j-.478,9.07,.108),p(j+.478,9.07,.108),p(j+.478,9.68,.14),p(j-.478,9.68,.14),lime,j%2?.94:1)
  }
 }
 function upper(x,b,round=false){
  for(let y of [11.974,15.581,22.437,31.479])sashWindow(x,y,b*.637,y>30?1.82:2.637)
  const r=b*.321
  sashWindow(x,25.958,r*2,2.406)
  arch(x,27.16,r,.99,false,round)
  if(mid){
   trim(x,28.331,.236,.214,.308,.18,sand)
   trim(x,30.209,.16,b*.8,.134,.165,carve)
   if(hi){
    let a=x-b*.416
    fan(a,27.903,.24,.468,.459,5,sand)
    flower(a,28.379,.244,.144,6,lime)
    if(round){scroll(a,27.94,.261,.2,-1,lime);swag(x,28.705,.179,b*.63,.232,lime)}
   }
  }
 }
 function lower(x,b){
  retail(x,b,false,true)
  rustication(x,b,false)
  column(x-b*.5)
 }
 function front(a,B,n,main=false,base=false){
  const w=wall(a,B),b=w/n
  courses(w,false,base,main?b:0)
  for(let j=0;j<n;j++){
   const x=(j+.5)*b
   if(main&&j===0)portal(x,b)
   else {
    lower(x,b)
    if(!base){
     arch(x,17.606,b*.404,1.75,true)
     if(mid){
      trim(x,16.958,.173,.258,.348,.175,sand)
      if(hi){
       scroll(x,16.783,.213,.127,1,lime)
       fan(x,16.846,.212,.399,.291,5,lime)
       for(let g=0;g<10;g++)loop(x+b*(g-4.5)*.087,17.21,.238,.079,.093,0,lime,0,tau,6)
      }
     }
    }
   }
   if(base)continue
   for(let s of [-1,1]){
    const u=x+s*b*.207
    if(main&&!j){
     sashWindow(u,22.437,b*.284,2.59);sashWindow(u,26.102,b*.284,2.08);sashWindow(u,31.479,b*.284,1.82)
     arch(u,27.16,b*.142,.99,false)
    }else upper(u,b*.441)
   }
   if(mid){
    let c=j*b
    trim(c,13.594,.116,.631,6.58,.15,buff)
    shield(c,17.492,.271,1.08)
    trim(c,31.57,.136,.56,2.756,.137,sand)
    if(hi){
     shield(c,32.571,.174,.635)
     fan(c,33.451,.125,.581,.328,5,lime)
    }
   }
  }
 }
 // Three straight chords outside the surveyed rounded masonry.
 function corner(points){
  for(let j=0;j<3;j++){
   const w=wall(points[j],points[j+1]),x=w/2
   rect(x,16.764,-.009,w,33.528,buff)
   face(pos(0,33.528,0),pos(w,33.528,0),pos(w,33.528,-.438),pos(0,33.528,-.438),shade)
   courses(w,true)
   retail(x,w,j===1)
   column(0)
   rustication(x,w,true)
   upper(x,w,true)
   pane(x,17.994,.049,w*.695,.775)
   arch(x,18.383,w*.35,1.022,false,true)
   if(mid){
    // Each eagle faces out along the bisector of its two adjoining bays.
    if(j>0){
     let [u,v]=points[j],prev=points[j-1],next=points[j+1]
     wall(points[j],[u+next[0]-prev[0],v+next[1]-prev[1]])
     trim(0,18.384,.153,.323,2.507,.313,sand)
     if(hi)for(let s of [-1,1])leaf(s*.074,17.708,.365,PI/2+s*.32,.414,.137,.096,carve)
    }
    shield(0,17.495,.262,1.063,j>0)
    if(j>0){
     if(hi)wheel(0,19.349,.276,.534)
     else ring(0,19.349,.276,.46,.128,sand,9)
    }
    if(hi){
     wall(points[j],points[j+1])
     trim(x,27.134,.113,w*.833,.105,.125,lime)
     trim(x,28.934,.338,w+.141,.083,.372,carve)
     for(let side of [-1,1]){
      let u=x+side*w*.415
      scroll(u,31.864,.284,.173,side,lime)
      fan(u,31.274,.25,.342,.407,5,carve)
      flower(u,32.194,.281,.14,7,lime)
     }
     swag(x,19.737,.193,.749,.211,lime)
     for(let k=0;k<7;k++)loop((k+.5)*w/7,17.203,.254,.106,.116,0,lime,0,tau,8)
     shield(.12,32.375,.247,.62)
    }
   }
  }
 }
 mark('Main, entrance pediment and oriel')
 const A=rings.P10.p,B=rings.P08.p,D=rings.P09.p
 front(A[5],A[6],5,true)
 yield
 mark('Main and Ervay, paired eagles and iron arcade')
 corner([A[6],[936.986,97.286],[938.61,98.804],A[12]])
 yield
 mark('Ervay wings and through storefronts')
 front(A[12],A[13],3)
 front(rings.R06.p[1],rings.R06.p[2],1,false,true)
 yield
 front(D[1],D[2],3)
 front(rings.R05.p[1],rings.R05.p[2],1,false,true)
 yield
 front(B[9],B[10],3)
 corner([B[10],[938.62,155.558],[936.982,157.158],B[2]])
 yield
 mark('Elm frontage')
 front(B[2],B[3],5)
 yield
 mark('Court returns, west return and Elm annex')
 function returnWall(id,i,n,ys,w=.56){
  const a=rings[id].p,b=wall(a[i],a[(i+1)%a.length])/n
  for(let y of ys)for(let j=0;j<n;j++){
   const x=b*(j+.5)
   pane(x,y,.029,b*w,2.164)
   if(mid)band(x,y,.049,b*w,.062,sash)
   if(hi)band(x,y-1.12,.059,b*w+.217,.104,lime)
  }
 }
 for(const [id,i] of [['P10',13],['P09',0],['P09',2],['P08',8]] as const){
  returnWall(id,i,8,[13.8,17.38,21.1,24.49,27.84,31.36])
  const length=wall(rings[id].p[i],rings[id].p[(i+1)%rings[id].p.length])
  for(const y of [20.15,29.61,33.24])trim(length/2,y,.278,length,.314,.301,sand)
  yield
 }
 returnWall('P10',4,6,[14.24,17.93,21.6,25.6,29.95])
 returnWall('P10',3,2,[14.24,17.93,21.6,25.6,29.95])
 returnWall('P08',4,3,[16.64,20.41,24.23,28.13,31.52])
 returnWall('R04',3,2,[34.99])
 const west=rings.P17.p,ww=wall(west[4],west[0])
 for(let i=0;i<2;i++)lower((i+.5)*ww/2,ww/2)
 courses(ww,false,true)
 trim(ww/2,12.01,.348,ww,.27,.35,lime)
 yield
 const block=rings.P06.p,L=wall(block[2],block[3])
 for(let j=0;j<4;j++)lower((j+.5)*L/4,L/4)
 courses(L,false,true)
 for(let j=0;j<4;j++){
  const x=j*L/4
  trim(x+.169,27.34,.152,.39,34,.18,sand)
  for(let i=0;i<10;i++)for(let side of [.314,.718])sashWindow(x+side*L/4,11.968+i*3.628,1.388,2.32)
 }
 trim(L/2,46.898,.6,L,.45,.645,lime)
 trim(L/2,44.394,.276,L,.25,.31,sand)
 for(let j=0;j<2;j++)returnWall('P07',j,j?3:1,[35.6,39.22,42.84,46.46,49.82])
 returnWall('P06',1,4,[35.6,39.22,42.84,46.46])
 // F084 and F010. The west row crosses the roof step. Only the
 // uppermost three lights continue over the F010 paint at the Elm end.
 mark('Annex west sash and courses')
 function westLights(depth,centers,front){
  for(const [i,u] of centers.entries()){
   const rows=front&&i<3?1:6
   for(let j=0;j<rows;j++)sashWindow(depth*u,45.326-j*3.628,1.294,2.126)
  }
  for(const y of [42.852,46.898])trim(depth/2,y,.21,depth,.203,.23,sand)
  if(mid)trim(depth/2,46.64,.125,depth,.095,.146,shadow)
 }
 const rear=rings.P07.p
 westLights(wall(rear[3],rear[4]),[.175,.439,.657,.854],false)
 const depth=wall(block[3],block[0])
 westLights(depth,[.098,.244,.39,.561,.718,.898],true)
 mark('W. A. Green west wall paint')
 const cx=depth*.25,ink='52473e',paint=m.pale
 rect(cx,30,.03,7.16,24,paint)
 rect(cx,30,.055,6.58,23.31,ink)
 if(mid){
  rect(cx,30,.08,6.11,22.73,paint)
  rect(cx,30,.105,5.85,22.42,ink)
 }
 title('W A',cx,38.1,.14,4.84,1.69,paint,{W:'0016335660'})
 for(const [i,ch] of [...'GREEN'].entries())title(ch,cx,35.1-i*2.68,.14,2.69,1.91,paint)
 title('CO',cx,21,.14,4.25,1.7,paint)
 if(mid)for(const [x,y] of [[.03,37.42],[2.65,37.42],[2.52,20.32]])rect(cx+x,y,.14,.33,.33,paint)
 returnWall('P07',2,5,[49.82])
 for(let i=4;i<8;i++)returnWall('P07',i,Math.max(1,Math.round((rings.P07.p[i+1][0]-rings.P07.p[i][0])/3)),[17,21,25,29,33,37,41,45,49])
 const mesh=m.finish()
 return mesh
}

// Buffer the iron shafts and projecting entrance surrounds in survey metres.
const wilsonEdges=SECTIONS.B8E.filter(r=>wilsonPart(r.id)).flatMap(r=>r.p.map(([x,z],i)=>{
 const [X,Z]=r.p[(i+1)%r.p.length],a=metres({x,z}),b=metres({x:X,z:Z}),u=b.x-a.x,v=b.z-a.z
 return {a,u,v,l:u*u+v*v}
}))
function wilsonFront(p){
 const {x,z}=metres(p)
 if(x<898||x>940||z<96||z>159)return false
 for(const {a,u,v,l} of wilsonEdges){
  const dx=x-a.x,dz=z-a.z,t=clamp((dx*u+dz*v)/l,0,1)
  if((dx-t*u)**2+(dz-t*v)**2<.58**2)return true
 }
 return false
}
