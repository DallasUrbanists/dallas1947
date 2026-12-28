// B1 uses the site survey. The two study models are in independent local
// metre frames and must not be treated as parcel measurements.
function criminalPart(id){return /^B1-P0[123]$/.test(id)}
function civicNineTools(m){
 const {hi,mid,wall,rect,trim,lathe,pos,face,line,loop,glass,iron,pale,stone,edge,bronze,deep,PI,sin,cos}=m
 const {frame,scroll,leaf,flower,fan,segment}=streetCarving(m)
 function light(x,y,d,w,h,n=2,bars=1,paint=stone,t=.09){
  const [X,,Z]=pos(x,y,d)
  m.windowState((Math.abs(Math.floor(X*7)+Math.floor(Z*3)+Math.floor(y*3))%9<4&&y>3)?1:0)
  rect(x,y,d,w,h,glass)
  if(!mid){
   if(n>1)rect(x,y,d+.091,.093,h,paint)
   if(bars)rect(x,y,d+.065,w,.094,paint)
   return
  }
  if(hi){
   const reveal=d+.065
   for(let side of [-1,1]){
    const u=x+side*w*.5
    trim(u+side*.046,y,reveal,.097,h+.055,.071,edge)
    rect(u-side*.059,y,d+.016,.062,h,paint)
   }
   rect(x,y+h*.5-.056,d+.031,w,.068,paint)
  }
  frame(x,y,d+.074,w+.156,h+.156,.098,-.064,paint)
  for(let j=1;j<n;j++)rect(x+w*(j/n-.5),y,d+.119,t,h,paint)
  for(let j=1;j<=bars;j++)rect(x,y+h*(j/(bars+1)-.5),d+.09,w,t*.72,paint)
  if(hi)trim(x,y-h/2-.061,d+.179,w+.249,.125,.184,paint)
 }
 function keystone(x,y,d,r){
  const p=(s,k)=>pos(x+s*r*(k?.47:.28),y+r*(k-.5),d)
  face(p(-1,0),p(1,0),p(1,1),p(-1,1),stone)
  if(!hi)return
  for(let s of [-1,1]){
   scroll(x+s*.177*r,y+.208*r,d+.026,.17*r,s,pale)
   leaf(x,y-.425*r,d+.029,PI/2+s*.209,.588*r,.263*r,.183*r,pale)
  }
 }
 function head(x,y,d,r,h,fanlight=true){
  const n=hi?18:mid?9:5
  loop(x,y,d,r,h,0,fanlight?glass:stone,0,PI,n)
  loop(x,y,d+.146,r+.193,h+.193,.198,stone,0,PI,n,.132)
  if(!mid)return
  loop(x,y,d+.225,r+.255,h+.255,.075,pale,0,PI,n)
  for(let s of [-1,1])trim(x+s*(r+.12),y-.049,d+.258,.461,.132,.247,pale)
  if(hi){
   loop(x,y,d+.203,r+.074,h+.074,.045,pale,0,PI,21)
   if(fanlight)for(let j=1;j<=5;j++){
    const a=PI*j/6
    line(x,y,x+r*cos(a),y+h*sin(a),d+.055,.048,bronze)
   }
   else fan(x,y+.032,d+.052,r*.99,h*.78,7,pale)
  }
  keystone(x,y+h+.113,d+.271,.442)
 }
 function entry(x,y,d,w,h,wood){
  const color=wood?'523225':iron
  rect(x,y+h/2,d,w,h,'221e1d')
  for(let s of [-1,1]){
   const X=x+s*w*.247
   rect(X,y+h/2,d+.026,w*.476,h-.05,color)
   if(!mid){
    rect(X,y+h*.59,d+.058,w*.37,h*.638,wood?'733e29':glass)
    continue
   }
   for(let [Y,H] of [[.215,.308],[.681,.498]]){
    rect(X,y+h*Y,d+.056,w*.342,h*H,wood?'733e29':Y>.5?glass:bronze)
    frame(X,y+h*Y,d+.071,w*.383,h*H+.064,.064,.039,wood?'9a6846':bronze)
    if(hi&&wood)frame(X,y+h*Y,d+.115,w*.287,h*H-.17,.043,.025,'60351f')
   }
   trim(x+s*.118,y+1.152,d+.191,.046,.449,.059,'d5a246')
   if(hi)for(let t of [-1,1])trim(x+s*.118,y+1.152+t*.201,d+.15,.057,.057,.13,bronze)
  }
  if(mid)frame(x,y+h/2,d+.062,w+.326,h+.215,.127,.08,wood?'9a6846':stone)
 }
 function steps(x,w,y,n,run,start=0){
  for(let i=0;i<n;i++){
   let d=start+run*(n-i)/n
   trim(x,y*(i+1)/(2*n),d,w,y*(i+1)/n,run/n+.002,stone)
   if(hi)rect(x,y*(i+1)/n-.025,d+.013,w,.038,pale)
  }
 }
 // A feathered bird in wall coordinates. The Harwood emblem has two heads.
 function eagle(x,y,d,r,twin){
  const c=twin?'b28743':edge,g=twin?'e4c074':pale
  const q=(u,v,z)=>[x+r*u,y+r*v,d+r*z]
  for(const s of [-1,1]){
   for(let j=0;j<(hi?16:7);j++){
    let f=j/(hi?15:6),a=-1.14+f*1.38
    const X=x+s*(.106+f*.215)*r,Y=y+r*(.334+f*.37)
    leaf(X,Y,d+r*(.078+.047*f),s>0?a:PI-a,r*(.709-.288*f),r*(hi?.117:.201),r*.133,j%2?c:g)
    if(hi)leaf(X,Y,d+r*.188,s>0?a:PI-a,r*.32,.106*r,.082*r,g)
   }
   if(twin||s===1){
    segment(q(0,.526,.226),q(s*.147,.905,.215),r*.133,r*.086,g)
    segment(q(s*.147,.905,.215),q(s*.262,.939,.212),r*.101,r*.073,g)
    segment(q(s*.255,.941,.225),q(s*.375,.891,.235),r*.066,0,c)
    if(hi)loop(x+s*.206*r,y+.948*r,d+.317*r,.018*r,.018*r,0,iron,0,2*PI,6)
   }
  }
  segment(q(0,.022,.192),q(0,.543,.211),r*.107,r*.246,c)
  segment(q(0,.543,.211),q(0,.72,.219),r*.248,r*.091,g)
  for(let i=-3;i<=3;i++)leaf(x,y+.152*r,d+.12*r,-PI/2+i*.224,.531*r,.147*r,.068*r,g)
  if(hi)for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)leaf(x+j*.084*r,y+(.581-.106*i)*r,d+(.458-.026*i)*r,-PI/2+j*.293,.138*r,.074*r,.038*r,g)
 }
 return {light,head,entry,steps,eagle}
}

function* buildCriminal(level){
 const m=landmarkMesh(level,SECTIONS.B1,criminalPart,[9000,38000,100000][level])
 const {hi,mid,wall,rect,trim,loop,line,mark,rings,shell,title,pale,stone,edge,deep,bronze,slate,glass,PI}=m
 const {fan,leaf,flower,scroll,frame}=streetCarving(m)
 const {light,head,entry,eagle}=civicNineTools(m)
 const red='794638',shadow='58362b',cream='e1c6a1',base='968675'
 mark('B1, two 120-foot wings and the low 36-foot link')
 for(let id in rings)shell(id,rings[id].h,red)
 const A=rings.P01.p,B=rings.P03.p
 // Wings and attic. The three-part window grouping follows the Main photograph.
 function bracket(x){
  trim(x,29.925,.314,.768,1.136,.329,edge)
  if(!mid)return
  trim(x,30.526,.395,.924,.186,.395,cream)
  if(hi){
   for(let s of [-1,1]){
    scroll(x+s*.239,30.19,.441,.221,s,stone,-.85,.271)
    leaf(x+s*.185,29.513,.332,PI/2+s*.479,.493,.164,.158,cream)
   }
   fan(x,29.268,.391,.602,.712,7,stone)
   flower(x,30.144,.548,.179,8,pale)
  }
 }
 function cornice(w){
  for(let [y,h,d] of [[30.68,.241,.406],[33.82,.219,.434],[34.47,.374,.846],[35.183,.356,1.066],[36.373,.307,.292]]){
   trim(w/2,y,d,w+.19,h,d+.022,y===36.373?edge:cream)
   if(mid)rect(w/2,y-h*.5-.098,d*.49,w,.18,shadow)
  }
  if(hi){
   let n=Math.round(w/.461)
   for(let j=0;j<n;j++){
    let x=w*(j+.5)/n
    trim(x,34.098,.644,.278,.281,.31,stone)
    trim(x,34.821,.823,.181,.319,.277,edge)
    if(j%4===2)fan(x,36.493,.168,.447,.304,5,cream)
   }
  }
 }
 function wing(a,b,n,grouped=false,court=false){
  const w=wall(a,b),v=w/n
  cornice(w)
  if(!court){
   for(let [y,h,d] of [[1.865,3.719,.039],[4.814,2.13,.037],[10.075,1.68,.046]])rect(w/2,y,d,w,h,y<2?base:stone)
   for(let [y,h,d] of [[1.436,.124,.24],[4.738,.284,.291],[10.631,.324,.345]])trim(w/2,y,d,w+.113,h,d+.01,cream)
   if(mid)for(let j=0;j<6;j++)rect(w/2,1.72+j*.541,.065,w,.044,deep)
  }
  for(let j=0;j<n;j++){
   const x=v*(j+.5),middle=grouped&&j===1,width=v*(middle?1.01:grouped?.526:.566)
   if(!court){
    light(x,.778,.091,width*.779,.738,middle?4:2,0,slate)
    light(x,3.097,.11,width,2.199,middle?4:2,1,stone)
    light(x,6.897,.1,width,3.464,middle?4:2,2,cream,.105)
    if(mid){
     for(let s of [-1,1]){
      trim(x+s*(width/2+.115),6.962,.232,.194,3.786,.173,cream)
      if(hi)for(let l=0;l<5;l++)trim(x+s*(width/2+.247),1.875+l*.536,.153,.407,.475,.116,stone)
     }
     if(!grouped&&hi)for(let u=-3;u<=3;u++)rect(x+u*width/8,3.115,.241,.025,2.184,bronze)
    }
    if(!grouped||(a===A[0]?j===0:j===n-1))head(x,8.721,.084,width/2,.916,false)
    if(hi&&!grouped&&j)flower(x-v*.5,9.292,.218,.249,9,stone)
   }
   if(mid){
    for(let side of [-1,1]){
     const u=x+side*(width/2+.233)
     trim(u,20.73,.061,.26,19.288,.095,'844c3c')
     if(hi){
      for(let k=0;k<5;k++)trim(u,11.356+k*3.86,.164,.299,.251,.179,edge)
      for(let k=0;k<21;k++)rect(u,11.121+k*.913,.091,.261,.026,'60352a')
     }
    }
    if(!court){
     for(let side of [-1,1])trim(x+side*(width/2+.182),5.146,.322,.404,.213,.218,cream)
     if(hi){
      trim(x,5.035,.245,width+.518,.13,.218,deep)
      for(let k=-3;k<=3;k++)trim(x+k*width/7,4.595,.224,.116,.179,.149,cream)
     }
    }
   }
   if(middle)rect(x,20.714,.052,width+.317,19.28,shadow)
   for(let i=0;i<5;i++){
    let y=12.797+3.86*i
    light(x,y,.112,width,2.886,middle?4:2,1,stone)
    if(mid&&middle&&i<4){
     trim(x,y+1.846,.232,width,.157,.16,cream)
     if(hi)for(let k=-1;k<=1;k++)rect(x+k*width*.258,y+1.829,.244,.136,.767,stone)
    }
   }
   light(x,32.232,.113,width,2.395,middle?4:2,1,cream)
   if(j||grouped){
    const c=j*v+(grouped?(j===0?.532:j===1?-.427:.427):0)
    bracket(c)
    if(mid)trim(c,32.234,.134,.438,2.685,.126,cream)
    if(hi)for(let s of [-1,1])scroll(c+s*.141,33.286,.225,.141,s,pale)
   }
  }
  if(grouped)bracket(w-.532)
 }
 for(let i=0;i<2;i++){
  const p=i?B:A
  mark(i?'507 Main, east wing':'501 Main, west wing')
  wing(p[0],p[1],3,true)
  yield
  wing(p[1],p[2],7,false,!i)
  yield
  wing(p[2],p[3],4)
  wing(p[3],p[0],7,false,!!i)
  yield
 }
 mark('Low central doorway, carved lintel and eagle')
 wall(A[0],B[1])
 const x=Math.hypot(A[1][0]-A[0][0],A[1][1]-A[0][1])+3.045
 trim(x,5.311,.178,6.073,10.604,.216,stone)
 trim(x,9.782,.428,23.685,1.247,.422,cream)
 if(mid){
  title('DALLAS COUNTY CRIMINAL COURTS',x,9.815,.484,22.822,.568,deep)
  frame(x,9.795,.446,23.874,1.446,.13,.115,pale)
 }
 entry(x,.164,.197,3.507,3.648,false)
 light(x,5.812,.211,3.698,2.599,3,2,bronze)
 for(let s of [-1,1]){
  trim(x+s*2.105,4.126,.364,.48,8.163,.265,cream)
  if(mid){
   trim(x+s*2.105,4.268,.488,.671,.266,.372,pale)
   if(hi){
    for(let j=-2;j<=2;j++)rect(x+s*2.106+j*.068,2.197,.388,.034,3.406,edge)
    scroll(x+s*1.489,7.663,.525,.481,s,pale)
    fan(x+s*1.81,7.295,.419,.554,1.003,7,pale)
    for(let j=0;j<8;j++)leaf(x+s*2.428,1.174+j*.723,.231,PI/2+s*.469,.672,.293,.139,edge)
   }
  }
 }
 for(let y of [4.295,7.233])trim(x,y,.574,4.846,.414,.478,cream)
 if(mid){
  trim(x,7.545,.544,1.614,.393,.46,edge)
  eagle(x,7.793,.576,1.302,false)
  for(let s of [-1,1]){
   trim(x+s*1.666,7.484,.468,.659,.315,.323,cream)
   if(hi){
    for(let j=0;j<9;j++)trim(x+s*2.129,1.093+j*.748,.432,.523,.092,.159,pale)
    for(let j=0;j<3;j++)scroll(x+s*(1.076+j*.383),7.729+j*.106,.606,.156,s,stone)
    for(let j=0;j<17;j++){
     const u=x+s*(j+.5)*.113
     rect(u,4.009,.218,.056,.18,bronze)
    }
   }
  }
 }
 if(hi){
  for(let i=-6;i<=6;i++)m.lathe(x+i*.414,10.96,.097,[[0,.144],[.103,.111],[.192,.124],[.419,.071],[.481,.143]],stone,7)
  trim(x,11.483,.192,5.982,.138,.27,cream)
 }
 return m.finish()
}

function* buildPostal(level){
 // Approximate local frame. Negative Z faces Bryan. The setback starts
 // above the first story, keeping the long arcade unbroken at grade.
 const m=landmarkMesh(level,[],()=>false,[9200,39000,110000][level])
 const {hi,mid,pos,face,wall,rect,trim,loop,line,mark,blank,title,lathe,edge,pale,stone,deep,bronze,iron,PI,cos,sin}=m
 const {fan,leaf,flower,frame,scroll}=streetCarving(m)
 const {light,entry,steps,head,eagle}=civicNineTools(m)
 const cream='ddcdb2',buff='cfbda4',blue='46636c',salmon='ca906d',gold='d3ac6d',plinth='a49a8e'
 mark('Five stories with three projecting wings on Bryan')
 blank(-38,-31,76,62,6.16,cream)
 blank(-38,-14.98,76,45.98,25.26,cream,6.16)
 for(let X of [-38,-9,20])blank(X,-31,18,16.02,25.26,cream,6.16)
 wall([-38,-14.98],[38,-14.98])
 face(pos(.34,25.288,-.27),pos(75.66,25.288,-.27),pos(75.66,25.288,-45.69),pos(.34,25.288,-45.69),'776e63')
 for(let x of [0,29,58])face(pos(x+.342,25.288,15.716),pos(x+17.658,25.288,15.716),pos(x+17.658,25.288,-.269),pos(x+.342,25.288,-.269),'776e63')
 function mural(x,y,w,motif){
  rect(x,y,.126,w,.932,blue)
  if(!mid)return
  frame(x,y,.167,w+.112,1.086,.101,.036,gold)
  // Horse and rider, rail and air are miniature low relief silhouettes.
  const draw=(a,b,c,d,t=.072)=>line(x+a*w,y+b,x+c*w,y+d,.192,t,salmon)
  const wheel=(a,b,r)=>loop(x+a*w,y+b,.196,r,r,.044,salmon,0,2*PI,hi?10:6)
  if(motif===0){
   draw(-.32,-.043,.173,-.043,.217)
   draw(.16,-.044,.239,.238,.132)
   draw(.205,.212,.331,.177,.108)
   draw(-.31,-.059,-.423,-.206,.057)
   for(let s of [-1,1]){
    draw(.121*s,-.061,.29*s,-.279,.068)
    draw(.095*s,-.093,.152*s,-.334,.065)
   }
   draw(-.088,.019,-.011,.266,.122)
   loop(x,y+.308,.198,.079,.068,0,salmon,0,2*PI,6)
  }else if(motif===1){
   draw(-.36,-.044,.341,-.044,.22)
   draw(-.24,.048,-.24,.18,.245)
   draw(.202,-.024,.202,.248,.091)
   draw(.159,.213,.247,.213)
   for(let j=-2;j<=2;j++)wheel(j*.134,-.226,.087)
   if(hi)for(let j=0;j<4;j++)draw(.113-j*.099,.289,.036-j*.099,.298,.041)
  }else{
   draw(-.374,0,.333,0,.133)
   draw(.066,.032,-.14,.334,.095)
   draw(.063,-.035,-.118,-.33,.096)
   draw(-.298,.02,-.366,.166)
   draw(.362,-.176,.362,.181,.046)
  }
  if(hi)for(let s of [-1,1])for(let j of [-1,1])leaf(x+s*w*.443,y+j*.399,.182,(s>0?PI:0)+j*s*.545,.354,.109,.052,gold)
 }
 // Period street view. A balcony over three windows spans the entrance.
 // The narrower pilasters sit behind the free shafts and transfer the
 // upper entablature back to the rusticated wall. Keep the later canvas out.
 function balcony(x,y,w,depth,h){
  trim(x,y-.16,depth,w,.32,depth+.031,cream)
  trim(x,y-.074,depth+.066,w+.156,.102,depth+.085,pale)
  if(!mid)return
  const z=depth-.095,ink='373534'
  for(const t of [.052,h]){
   trim(x,y+t,z+.025,w-.211,.052,.051,ink)
   for(let s of [-1,1])trim(x+s*(w/2-.126),y+t,z+.012,.047,.054,z+.012,ink)
  }
  let n=Math.ceil(w/(hi?.147:.294))
  for(let i=0;i<=n;i++){
   let u=x+(i/n-.5)*(w-.254)
   trim(u,y+h*.5,z+.021,i%8?.022:.044,h,.043,ink)
   if(hi&&i%8===0){
    trim(u,y+h-.13,z+.048,.081,.056,.086,bronze)
    trim(u,y+.14,z+.046,.079,.054,.093,bronze)
   }
  }
  for(let s of [-1,1])for(let j=1;j<6;j++)trim(x+s*(w/2-.126),y+h*.5,j*z/6,.022,h,.035,ink)
  for(let j=-5;j<=5;j++){
   let u=x+j*(w-.54)/10
   trim(u,y-.412,depth-.091,.295,.218,depth-.062,stone)
   trim(u,y-.551,depth-.25,.178,.135,depth-.229,pale)
  }
 }
 function portal(x){
  const y=1.36,pedestal=1.292
  steps(x,5.212,y,8,2.706,pedestal)
  trim(x,y/2,pedestal,7.376,y,pedestal+.087,plinth)
  trim(x,y-.041,pedestal+.071,7.511,.085,pedestal+.082,stone)
  rect(x,3.466,.085,3.254,4.225,'302b27')
  entry(x,y,.141,2.676,2.74,false)
  light(x,4.777,.129,2.66,1.213,4,1,bronze)
  trim(x,5.547,.875,6.206,.154,.909,stone)
  trim(x,5.878,.743,6.364,.514,.755,cream)
  trim(x,6.142,.817,6.754,.116,.83,pale)
  balcony(x,6.643,9.605,1.444,.912)
  if(mid){
   trim(x,4.123,.348,3.108,.119,.252,bronze)
   title('UNITED STATES POST OFFICE AND COURT HOUSE',x,10.603,.172,19.419,.364,deep)
   frame(x,5.876,.765,3.631,.433,.078,.055,stone)
   trim(x,5.362,.5,3.589,.222,.479,edge)
   trim(x,5.441,.533,3.597,.07,.537,pale)
  }
  for(let s of [-1,1]){
   const u=x+s*2.079
   // Recessed jambs and the stepped responds behind the columns.
   trim(x+s*2.069,3.256,.372,1.425,4.006,.403,stone)
   trim(x+s*2.692,3.337,.436,.492,3.99,.447,cream)
   trim(u,1.572,1.074,1.022,.424,1.098,stone)
   lathe(u,1.784,.633,hi?[[0,.421],[.082,.421],[.119,.366],[.182,.399],[.232,.332],[3.239,.303],[3.269,.328],[3.345,.356],[3.428,.417],[3.536,.472]]:[[0,.416],[.226,.332],[3.249,.303],[3.526,.46]],cream,hi?24:10)
   trim(u,5.339,1.121,1.024,.148,1.148,pale)
   trim(u,5.434,1.173,1.089,.092,1.192,stone)
   const a=x+s*2.81,d=pedestal+2.702
   trim(a,.259,d,.426,.518,2.72,plinth)
   // Stone cheek wall follows the slope of the stair, with a mitred cap.
   for(let [a0,a1,col,t] of [[.497,1.738,stone,.419],[.559,1.8,pale,.484]] as const){
    let A=pos(a-t/2,a0,d),B=pos(a+t/2,a0,d),C=pos(a+t/2,a1,pedestal),D=pos(a-t/2,a1,pedestal)
    face(A,B,C,D,col)
    let y0=col===stone?.413:a0-.086,y1=col===stone?.431:a1-.086
    face(A,D,pos(a-t/2,y1,pedestal),pos(a-t/2,y0,d),col,.77)
    face(C,B,pos(a+t/2,y0,d),pos(a+t/2,y1,pedestal),col,.86)
    face(A,pos(a-t/2,y0,d),pos(a+t/2,y0,d),B,col)
   }
   trim(a,.371,d+.086,.522,.742,.486,stone)
   trim(a,.762,d+.128,.59,.085,.547,pale)
   trim(a,1.56,pedestal+.123,.534,.58,.46,cream)
   if(mid){
    trim(x+s*1.466,3.369,.505,.237,4.05,.461,edge)
    trim(x+s*1.466,5.185,.547,.327,.117,.449,pale)
    const post=x+s*2.282
    for(let j=0;j<=4;j++){
     const t=j/4
     lathe(post,1.352-t*1.25,pedestal+t*2.546,[[0,.051],[.129,.035],[.915,.031],[.967,.042]],bronze,7)
    }
    // Solid hexagonal handrail inclined toward the street.
    for(let j=0;j<6;j++){
     const p=(k,t)=>pos(post+.039*cos(k*PI/3),2.302-t*1.25+.042*sin(k*PI/3),pedestal+t*2.546)
     face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),bronze,.82+.14*sin(j))
    }
    trim(x+s*3.232,1.793,pedestal-.072,.879,.052,.046,iron)
    for(let k=0;k<8;k++)trim(x+s*(2.836+k*.116),1.572,pedestal-.073,.024,.452,.034,iron)
   }
   if(hi){
    for(let j=-1;j<=1;j++)trim(x+s*1.466+j*.064,3.358,.535,.039,3.517,.045,pale)
    // Five articulated drums and tapered flutes with a shadowed return.
    for(let k=1;k<=4;k++){
     let r=.337-.006*k
     lathe(u,2.017+.598*k,.633,[[0,r],[.022,r],[.034,r+.007],[.06,r+.007]],buff,24)
    }
    for(let j=-10;j<=10;j++){
     let a=j*PI/12
     const pt=(i,b,t)=>pos(u+(.333-.029*t+i)*sin(a+b),2.032+2.971*t,.633+(.333-.029*t+i)*cos(a+b))
     for(let dir of [-1,1])face(pt(0,0,0),pt(.012,.069*dir,0),pt(.012,.069*dir,1),pt(0,0,1),dir>0?stone:buff)
    }
    for(let j=-2;j<=2;j++)fan(u+j*.139,5.107,.987,.192,.165,5,pale)
    for(let j of [-1,1])scroll(u+j*.283,5.234,1.025,.077,j,pale)
    for(let j=0;j<6;j++)flower(x+s*(j+.5)*.219,4.117,.363,.074,7,gold)
    for(let j=0;j<3;j++){
     let p=x+s*(j*.399+.212)
     trim(p,2.945,.279,.039,2.096,.088,'987242')
     frame(p+s*.188,2.026,.242,.344,.636,.047,.031,'b48948')
    }
    for(let j of [2.107,2.304,3.599,3.929])trim(x+s*.659,j,.249,1.129,.042,.083,'a27b44')
    for(let j=0;j<3;j++)flower(x+s*(2.019+j*.392),5.893,.778,.166,9,stone)
   }
  }
  if(hi){
   for(let j=-7;j<=7;j++)trim(x+j*.164,4.785,.247,.032,1.022,.091,gold)
   for(let j of [4.404,4.964])trim(x,j,.265,2.596,.029,.068,'947650')
   for(let j=-11;j<=11;j++)trim(x+j*.261,6.211,.854,.137,.125,.173,edge)
  }
 }
 // The west and east wings rise above the continuous cornice where
 // the early oblique shows a short crown studded with small anthemia.
 function crest(w){
  trim(w/2,25.698,.249,w+.51,.916,.54,cream,1,true)
  trim(w/2,26.141,.323,w+.657,.151,.68,pale,1,true)
  trim(w/2,25.41,.309,w+.632,.133,.624,edge,1,true)
  if(!mid)return
  const n=Math.round(w/1.095)
  for(let j=0;j<n;j++){
   const x=w*(j+.5)/n
   trim(x,26.276,.296,.37,.137,.457,stone)
   lathe(x,26.312,.122,[[0,.163],[.086,.147],[.342,0]],buff,7)
   if(hi)fan(x,26.333,.268,.243,.225,5,cream)
  }
 }
 function roofHouse(x,z){
  const h=28.567,w=8.266,d=5.847
  blank(x,z,w,d,h,buff,25.265)
  blank(x-.162,z-.162,w+.324,d+.324,h+.164,stone,h-.109)
  blank(x+.085,z+.085,w-.17,d-.17,h+.177,'7d7769',h+.147)
  for(let [a,b,n] of [[[x,z],[x+w,z],4],[[x+w,z],[x+w,z+d],3],[[x+w,z+d],[x,z+d],4],[[x,z+d],[x,z],3]] as const){
   let W=wall(a,b)
   trim(W/2,25.615,.091,W,.22,.135,edge)
   for(let j=0;j<n;j++){
    let u=W*(j+.5)/n
    rect(u,27.104,.051,1.139,1.546,iron)
    if(mid){
     frame(u,27.104,.125,1.36,1.762,.128,-.029,cream)
     trim(u,26.257,.181,1.377,.103,.189,stone)
     for(let i=0;i<8;i++)rect(u,26.434+.189*i,.089,1.118,.084,bronze)
    }
   }
  }
 }
 // Flat roof is recessed behind actual parapet returns. Two service
 // houses are a provisional reading of the later pre-conversion survey.
 function roof(){
  for(let x of [-26,17.734])roofHouse(x,6.87)
  wall([-38,-31],[38,-31])
  if(mid){
   for(let i=1;i<38;i++){
    let u=-.16+2*i,z=(u<18||u>29&&u<47||u>58)?0:16.02
    face(pos(u,25.301,-z-.36),pos(u+.039,25.301,-z-.36),pos(u+.039,25.301,-61.64),pos(u,25.301,-61.64),'918576')
   }
   for(let z of [21.66,34.21,48.45,56.8]){
    face(pos(.36,25.31,-z),pos(75.64,25.31,-z),pos(75.64,25.31,-z-.057),pos(.36,25.31,-z-.057),'594f45')
   }
   for(let x of [8.651,31.529,44.471,67.349]){
    lathe(x,25.28,-50.386,[[0,.387],[.208,.374],[.29,.239],[.923,.238],[.99,.378],[1.154,0]],bronze,10)
   }
  }
  // Each lower court has its own roof over the first-floor arcade.
  for(let x of [18,47]){
   const p=(u,t)=>pos(x+u,6.181,-t)
   face(p(.034,.144),p(10.966,.144),p(10.966,15.923),p(.034,15.923),'887b6d')
   if(hi)for(let i=1;i<7;i++){
    let q=i*1.571
    face(pos(x+q,6.193,-.21),pos(x+q+.064,6.193,-.21),pos(x+q+.064,6.193,-15.96),pos(x+q,6.193,-15.96),'746759')
   }
  }
 }
 function upper(w,n,emblem=false,panels=true){
  const b=w/n
  trim(w/2,25.47,.099,w+.213,.541,.48,cream,1,true)
  trim(w/2,25.728,.161,w+.342,.125,.637,pale,1,true)
  trim(w/2,24.498,.413,w+.848,.374,.444,deep)
  trim(w/2,24.822,.811,w+1.63,.109,.844,stone)
  if(mid)trim(w/2,24.079,.347,w+.697,.105,.395,buff)
  for(let [y,h,d] of [[6.296,.259,.188],[15.061,.298,.251],[23.818,.196,.311],[24.292,.414,.661],[24.947,.411,.833],[25.252,.18,.324]]){
   trim(w/2,y,d,w+2*d+.013,h,d+.028,y===15.061?gold:cream)
   if(mid)rect(w/2,y-h*.5-.031,d*.755,w,.063,y===15.061||y===24.947?blue:edge)
  }
  for(let j=0;j<n;j++){
   let x=b*(j+.5),v=b*.481
   for(let y of [8.426,12.894])light(x,y,.057,v,2.923,2,1,bronze,.072)
   light(x,17.433,.061,v,3.434,2,2,bronze,.079)
   light(x,21.944,.062,v,3.095,2,2,bronze,.079)
   if(panels)mural(x,19.742,v,j%3)
   if(mid){
    for(let s of [-1,1])rect(x+s*(v*.5+.102),19.597,.193,.146,7.913,stone)
    rect(x,23.55,.153,v+.318,.094,edge)
    if(mid&&panels){
     for(let k=-2;k<=2;k++){
      let u=x+k*b*.197
      trim(u,24.508,.574,.288,.334,.458,cream)
      trim(u,24.628,.674,.354,.111,.429,pale)
      if(!hi)continue
      rect(u,15.057,.261,.251,.176,blue)
      for(let k=-1;k<=1;k++)trim(u+k*.201,23.982,.409,.109,.129,.334,edge)
      trim(u,24.451,.72,.186,.212,.301,stone)
      for(let s of [-1,1])leaf(u,15.065,.286,s<0?PI+.113:.113,.326,.142,.04,pale)
      rect(u,24.82,.729,.422,.138,blue)
      leaf(u,24.754,.756,PI/2,.166,.084,.027,salmon)
      if(Math.abs(k)===1)flower(u,15.068,.278,.094,5,gold)
     }
    }
   }
  }
  if(emblem&&mid){
   trim(w/2,14.877,.396,1.448,1.471,.372,stone)
   eagle(w/2,14.538,.462,.989,false)
  }
 }
 function base(w,n,door=-1,arcade=false,center=false){
  const b=w/n
  rect(w/2,.657,.026,w,1.31,plinth)
  if(mid)for(let j=0;j<9;j++)rect(w/2,1.311+j*.562,.035,w,.034,edge)
  if(hi)for(let i=0;i<9;i++)for(let j=0;j<n*2;j++){
   let u=(j+(i%2?.064:.319))*b/2
   rect(u,1.585+i*.562,.033,.02,.521,edge)
  }
  for(let j=0;j<n;j++){
   let x=b*(j+.5),v=b*.483
   if(door>=0&&j===door){portal(x);continue}
   if(!center||j!==2){
    light(x,arcade?2.962:3.591,.062,v,arcade?2.892:3.672,2,3,bronze,.088)
    if(arcade)head(x,4.418,.067,v*.5,.922)
    if(hi){
     for(let col=0;col<6;col++)rect(x+(col-2.5)*v/6,arcade?2.962:3.591,.141,.023,arcade?2.892:3.672,iron)
     for(let s of [-1,1]){
      trim(x+s*(v/2+.103),arcade?2.993:3.612,.214,.147,arcade?2.941:3.795,.226,stone)
      for(let i=0;i<6;i++)rect(x+s*(v*.5+.16),1.853+i*.584,.23,.116,.035,edge)
     }
    }
   }else{
    steps(x,4.299,.93,6,1.803,.48)
    trim(x,.455,.509,4.325,.91,.514,stone)
    entry(x,.93,.133,2.251,3.016,false)
    light(x,4.785,.117,2.33,1.304,4,1,bronze)
    balcony(x,6.504,8.674,1.372,.812)
    trim(x,5.722,.773,4.753,.389,.782,cream)
    trim(x,5.941,.871,4.98,.091,.883,pale)
    for(let s of [-1,1]){
     trim(x+s*1.718,3.184,.512,.617,4.689,.551,stone)
     trim(x+s*1.718,5.289,.697,.82,.397,.725,cream)
     trim(x+s*2.192,.554,2.327,.379,1.108,2.331,plinth)
     if(hi){
      for(let i=-2;i<=2;i++)trim(x+s*1.718+i*.094,3.173,.556,.061,3.533,.079,cream)
      frame(x+s*1.718,5.284,.726,.679,.295,.04,.037,stone)
      flower(x+s*1.718,5.277,.762,.113,8,pale)
     }
    }
   }
  }
 }
 mark('Columned doorways on Ervay and St Paul')
 for(const s of [-1,1]){
  const w=wall([s*38,-s*31],[s*38,s*31])
  upper(w,17);base(w,17,s<0?12:4)
  wall([s*38,s>0?-31:-14.98],[s*38,s>0?-14.98:-31]);crest(16.02)
  yield
 }
 mark('Bryan, arches and recessed upper courts')
 for(let j=0;j<3;j++){
  const X=j*29-38
  const w=wall([X,-31],[X+18,-31])
  upper(w,5,true);base(w,5,-1,false,j===1)
  if(j!==1)crest(w)
  if(j<2){
   const u=wall([X+18,-31],[X+29,-31])
   base(u,3,-1,true)
   trim(u/2,6.148,.371,u,.202,.392,stone)
   trim(u/2,6.517,.128,u,.619,.326,cream,1,true)
   trim(u/2,6.865,.207,u,.147,.471,pale)
   for(let k=0;k<=3;k++)trim(k*u/3,6.563,.272,.472,.879,.569,cream)
   for(let [a,b,n] of [[[X+18,-31],[X+18,-14.98],4],[[X+18,-14.98],[X+29,-14.98],3],[[X+29,-14.98],[X+29,-31],4]] as const){
    upper(wall(a,b),n,false,false)
   }
  }
  yield
 }
 mark('Service elevation and roof')
 const w=wall([38,31],[-38,31])
 upper(w,21,false,false);base(w,21)
 roof()
 return m.finish()
}

function* buildRite(level){
 // Independent frame. The front faces local -Z, toward Harwood.
 const m=landmarkMesh(level,[],()=>false,[9200,39000,115000][level])
 const {hi,mid,wall,rect,trim,loop,line,mark,blank,title,lathe,pos,face,stone,pale,edge,deep,bronze,iron,PI,cos,sin}=m
 const {fan,leaf,flower,frame,scroll,segment}=streetCarving(m)
 const {light,entry,steps,head,eagle}=civicNineTools(m)
 const red='714637',dark='503429',cream='d9c4a5',cream2='ecdcc8'
 const H=14.341
 mark('T-shaped mass, raised basement and high auditorium')
 blank(-19.5,-14,39,11,H,red)
 blank(-14,-3,28,25,17.242,red)
 wall([-19.5,-14],[19.5,-14])
 face(pos(.33,H+.011,-.31),pos(38.67,H+.011,-.31),pos(38.67,H+.011,-10.692),pos(.33,H+.011,-10.692),'71635b')
 face(pos(5.84,17.26,-11.34),pos(33.16,17.26,-11.34),pos(33.16,17.26,-35.67),pos(5.84,17.26,-35.67),'71635b')
 blank(-12.7,21.97,25.4,.252,17.19,cream)
 blank(-1.166,21.181,2.332,1.33,19.413,cream,13.559)
 blank(-1.303,21.031,2.606,1.627,19.641,edge,19.369)
 // Pierced diagonal tracery. Each panel sits proud of the sash.
 function rail(x,y,d,w,h){
  const n=Math.ceil(w/.536),b=w/n
  for(let Y of [y,y+h])trim(x,Y,d+.021,w+.082,.108,d+.039,cream)
  for(let j=0;j<=n;j++){
   const u=x-w*.5+j*b
   rect(u,y+h/2,d,.069,h,cream)
   if(j<n&&mid){
    line(u,y,u+b,y+h,d+.008,.066,stone)
    line(u,y+h,u+b,y,d+.009,.066,stone)
    if(hi){
     loop(u+b/2,y+h/2,d+.039,.089,.089,.035,pale,0,2*PI,8)
     for(let s of [-1,1])leaf(u+b/2,y+h/2,d+.031,s*PI/2,.205,.094,.047,cream)
    }
   }
  }
 }
 function balcony(x,w,d=.674){
  rail(x,7.306,d,w,.685)
  for(let s of [-1,1]){
   let u=x+s*(w*.5-.092)
   trim(u,7.63,d+.084,.275,.888,d+.087,cream2)
   trim(u,7.223,d+.125,.399,.154,d+.147,pale)
   trim(u,7.997,d+.125,.365,.117,d+.148,pale)
   trim(u,6.964,d-.11,.268,.349,d-.085,edge)
   if(hi){
    scroll(u,6.958,d-.077,.124,s,pale)
    leaf(u,6.517,.084,PI/2,.441,.241,.168,cream)
   }
  }
 }
 function archBay(x,b,door=false,open=false,depth=true){
  const w=door?1.876:Math.min(1.985,b*.51)
  if(door)entry(x,1.623,.083,w,2.438,true)
  else light(x,3.024,.074,w,2.71,2,0,cream)
  head(x,door?4.158:4.397,.099,w*.521,1.018,door)
  for(let s of [-1,1]){
   let u=x+s*(w/2+.175)
   trim(u,2.956,.247,.242,2.642,.254,stone)
   if(mid){
    trim(u,1.811,.285,.351,.316,.256,cream2)
    trim(u,4.141,.288,.354,.163,.217,cream2)
    if(hi)for(let j=-1;j<=1;j++)rect(u+j*.062,3.018,.256,.029,2.053,edge)
   }
  }
  if(open)return
  light(x,9.374,.083,w,3.029,2,0,cream)
  if(mid){
   frame(x,9.392,.097,w+.651,3.657,.212,.136,pale)
   trim(x,11.234,.288,w+.856,.149,.288,cream)
   trim(x,11.368,.342,w+.932,.119,.345,stone)
  }
  if(depth)balcony(x,w+.32)
 }
 function pier(x,b,little=false){
  rect(x,6.883,.03,b,10.691,cream)
  if(!mid)return
  if(little){
   for(let j=0;j<10;j++)rect(x,2.119+j*1.048,.038,.457,.444,red)
  }else{
   for(let j=0;j<19;j++)rect(x,1.819+j*.549,.042,b*(j%2?.703:.477),.552,red)
   for(let s of [-1,1])rect(x+s*(b*.5-.037),6.879,.063,.063,10.663,stone)
  }
 }
 function entablature(w,deco=true){
  for(let [y,h,d] of [[12.058,.51,.223],[12.632,.749,.195],[13.139,.198,.401],[13.627,.294,.746],[13.853,.165,.813],[14.254,.179,.191]]){
   trim(w/2,y,d,w+.141,h,d+.016,y===13.627?cream2:cream)
  }
  if(!mid)return
  for(let [y,d] of [[11.884,.285],[12.023,.322],[12.184,.357],[12.325,.412],[13.047,.453],[13.728,.794]])trim(w/2,y,d,w+.168,.069,d+.018,stone)
  let N=Math.round(w/.655)
  for(let j=0;j<N;j++){
   let x=(j+.5)*w/N
   trim(x,13.356,.617,.317,.255,.528,edge)
   if(hi){
    trim(x,13.412,.672,.373,.116,.502,cream2)
    for(let i=0;i<3;i++)trim((j+(i+.5)/3)*w/N,13.197,.421,.11,.128,.151,pale)
    if(deco)leaf(x,13.218,.619,PI/2,.159,.193,.047,cream)
   }
  }
  let n=Math.round(w/3.481)
  for(let j=0;j<=n;j++)loop((j+.5)*w/(n+1),12.717,.232,.181,.181,.034,edge,0,2*PI,hi?16:8)
 }
 function side(a,b,n,short=false,doors=false){
  const w=wall(a,b),v=w/n
  rect(w/2,6.878,.012,w,10.681,cream)
  trim(w/2,.117,.142,w,.233,.149,edge)
  trim(w/2,1.491,.31,w,.233,.331,cream2)
  entablature(w)
  for(let j=0;j<n;j++){
   let x=v*(j+.5),door=doors&&(j===0||j===n-1)
   pier(j*v+(j===0?.529:0),1.021,j%3===2)
   if(j===n-1)pier(w-.534,1.056)
   archBay(x,v,door)
   if(!door){
    light(x,.74,.082,v*.435,.594,2,0,edge)
    if(hi)for(let s of [-1,1])trim(x+s*v*.29,.752,.138,.259,1.147,.156,cream)
   }else steps(x,2.576,1.602,10,2.796,.291)
   if(!short)light(x,15.533,.061,v*.474,1.668,2,0,cream)
  }
  if(!short)trim(w/2,17.078,.334,w+.172,.299,.345,cream)
 }
 for(let s of [-1,1]){
  mark(s===1?'Upper wing and corner returns':'Lower wing and corner returns')
  side([19.5*s,-8.5-s*5.5],[19.5*s,-8.5+s*5.5],2,true)
  yield
  side([s*14,9.5-12.5*s],[s*14,9.5+12.5*s],6,false,true)
  const w=wall([s===1?19.5:-14,-3],[s===1?14:-19.5,-3])
  pier(w/2,1.4)
  entablature(w,false)
  yield
 }
 mark('Stone rear, central chimney and loft')
 const w=wall([14,22],[-14,22])
 trim(w/2,16.998,.369,w,.356,.371,stone)
 for(let s of [-1,1])for(let j=0;j<3;j++){
  let x=14+s*(2.88+j*4.38)
  for(let y of [3.252,9.47,15.325])light(x,y,.293,1.695,y>13?1.531:2.561,2,1,edge)
 }
 wall([-14,-3],[14,-3])
 for(let j=0;j<7;j++)light(2+j*4,15.538,.083,2.09,1.636,2,1,cream)
 trim(14,17.079,.315,28,.284,.336,cream)
 yield
 mark('Oak portals, bronze globes and open tracery')
 wall([-19.5,-14],[19.5,-14])
 rect(19.5,6.851,.021,39,10.807,cream)
 trim(19.5,1.493,.248,39,.219,.251,stone)
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   const x=19.5+s*(12.764+j*3.976)
   archBay(x,3.976)
   pier(x+s*1.911,1.36)
   light(x,.717,.082,1.683,.541,2,0,cream)
  }
  archBay(19.5+s*7.404,3.67)
  pier(19.5+s*5.557,1.034,true)
  pier(19.5+s*10.466,1.057)
  for(let k=0;k<2;k++){
   const x=19.5+s*(1.85+k*3.72)
   lathe(x,3.326,.32,[[0,.115],[.399,.094],[.421,.155]],bronze,8)
   m.bulb(x,3.747,.338,.207,.439,'ffedc6')
  }
 }
 for(let k=-1;k<=1;k++)archBay(19.5+3.706*k,3.706,true,true)
 rect(19.5,9.622,.062,9.856,3.952,dark)
 frame(19.5,9.544,.102,10.335,4.577,.259,.18,stone)
 for(let j=-1;j<=1;j++)light(19.5+j*3.156,9.462,.094,2.094,2.735,2,0,cream)
 balcony(19.5,9.831,1.104)
 entablature(39)
 yield
 mark('Six fluted columns with two tiers of acanthus')
 const pitch=3.704
 const order=(x,d)=>{
  trim(x,1.809,d+.764,1.534,.419,1.537,stone)
  lathe(x,2.011,d,mid?[[0,.735],[.106,.731],[.15,.653],[.199,.711],[.257,.684],[.29,.624],[.384,.649],[.427,.57],[8.261,.512],[8.323,.557],[8.393,.512],[8.996,.653],[9.345,.778],[9.472,.75]]:[[0,.722],[.433,.563],[8.312,.519],[9.412,.766]],cream,hi?28:12)
  trim(x,11.623,d+.797,1.613,.292,1.61,cream2)
  if(!mid)return
  // Stopped flutes follow the entasis of the shaft.
  const u=(a,y,r)=>pos(x+cos(a)*r,y,d+sin(a)*r)
  for(let j=0;j<(hi?24:16);j++){
   const a=j*2*PI/(hi?24:16)
   const edgeA=(v,l)=>u(a+v,l?10.178:2.546,(l?.519:.581)+(Math.abs(v)>.083?.018:0))
   face(edgeA(-.092,0),edgeA(0,0),edgeA(0,1),edgeA(-.092,1),edge)
   face(edgeA(0,0),edgeA(.092,0),edgeA(.092,1),edgeA(0,1),stone)
   if(hi){
    face(edgeA(-.092,0),edgeA(.092,0),u(a,2.443,.588),null,edge)
    face(edgeA(-.092,1),edgeA(.092,1),u(a,10.263,.534),null,edge)
   }
  }
  for(let j=0;j<(hi?16:8);j++){
   const a=j*2*PI/(hi?16:8)
   for(let k=0;k<(hi?2:1);k++){
    const A=a+k*PI/16,b=10.425+k*.351
    const U=u(A,b,.552+.066*k),V=u(A-.151,b+.26,.639+.091*k),W=u(A+.151,b+.26,.639+.091*k),T=u(A,b+.532,.796+.099*k),F=u(A,b+.325,.775+.087*k)
    face(U,V,F,null,edge);face(U,F,W,null,pale);face(V,T,F,null,stone);face(W,F,T,null,cream2)
   }
  }
  if(hi){
   for(let s of [-1,1]){
    scroll(x+s*.601,11.332,d+.752,.216,s,stone,.329,.264)
    fan(x+s*.328,10.584,d+.588,.426,.623,7,pale)
   }
   flower(x,11.321,d+.833,.193,8,pale)
   for(let i=-2;i<=2;i++){
    const u=x+i*.238
    scroll(u,11.133,d+.846,.108,i<0?-1:1,cream2)
    fan(u,10.615,d+.637,.296,.483,5,stone)
   }
  }
 }
 for(let j=0;j<6;j++)order(19.5+(j-2.5)*pitch,4.764)
 for(let s of [-1,1])order(19.5+s*2.5*pitch,.113)
 yield
 mark('Temple steps, portico, cornice and double eagle')
 trim(19.5,.81,6.062,20.712,1.62,6.071,cream)
 steps(19.5,20.691,1.62,10,3.367,6.062)
 for(let s of [-1,1]){
  const x=19.5+s*10.581
  trim(x,1.062,9.489,.749,2.124,8.763,red)
  trim(x,2.216,9.554,.846,.192,8.831,cream)
  lathe(x,2.3,6.037,[[0,.294],[.257,.237],[.446,.113],[1.757,.09],[1.839,.233]],bronze,10)
  for(let j=-1;j<=1;j++){
   const h=j?4.164:4.546
   line(x,3.836,x+j*.466,h,6.05,.112,bronze)
   m.bulb(x+j*.466,h,6.037,.225,.461,'fff2cd')
  }
 }
 trim(19.5,12.933,5.941,20.765,2.291,5.958,cream)
 if(mid)for(let j=0;j<5;j++){
  const x=19.5+(j-2)*pitch
  lathe(x,10.536,3.371,[[0,.193],[.104,.193],[.222,.048],[1.346,.042]],bronze,8)
  m.bulb(x,10.294,3.371,.163,.296,'ffedca')
  if(hi)for(let k=0;k<5;k++)trim(x,11.77,.584+k*1.071,3.545,.066,.979,cream2)
 }
 wall([-10.381,-19.941],[10.381,-19.941])
 entablature(20.762)
 for(let j=0;j<6;j++){
  let x=10.381+(j-2.5)*pitch
  trim(x,14.524,.163,.922,1.135,.937,red)
  trim(x,15.084,.251,1.061,.131,1.072,pale)
  if(j===5)continue
  trim(x+pitch/2,15.011,.213,pitch-.819,.151,.653,cream2)
  if(mid)for(let k=-3;k<=3;k++)lathe(x+pitch/2+k*.384,14.277,-.119,[[0,.145],[.072,.145],[.184,.086],[.311,.141],[.527,.073],[.602,.125],[.681,.125]],stone,hi?10:6)
 }
 eagle(10.381,14.884,.396,1.572,true)
 for(let s of [-1,1]){
  const w=wall([s*10.38,-16.97-s*2.97],[s*10.38,-16.97+s*2.97])
  entablature(w)
 }
 return m.finish()
}
