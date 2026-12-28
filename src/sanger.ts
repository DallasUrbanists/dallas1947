// Sanger Brothers. D08 B3E, D54 west along Main, D522 corner photograph.
// Separate the older Elm stores and Main oriel from the Commercial Style frame.
// Door furniture, shades, colors and relief profiles are interpretive.
function sangerPart(id){return id.startsWith('B3E-')}
function* buildSanger(level){
 const m=landmarkMesh(level,SECTIONS.B3E,sangerPart,[10000,35000,84000][level])
 const {mark,wall,rect,pos,face,trim,line,loop,lathe,title,shell,rings,glass,stone,brick,iron,shade,pale,PI,hi,mid}=m
 const {flower,scroll,fan,frame}=streetCarving(m)
 const white='e5dccd',clay='b77759',sandstone='a4614e',lintel='ca946a',sash='aea396',metal='3d4642',gilt='c19863',cloth='476761',edge='9d9384'
 mark('Three survey masses, returns and three suspended canopies')
 for(let k in rings){
  const r=rings[k]
  shell(k,r.h,r.y?metal:k==='P03'?stone:brick,r.y||0)
 }
 // Close narrow party-wall registration seams below the lower cornice.
 for(let [A,B,h] of [[rings.P02.p[1],rings.P03.p[0],37.795],[rings.P03.p[3],rings.P01.p[2],25.603]]){
  const w=wall(A,B)
  trim(w/2,h*.5,.027,w+.04,h,1.1,edge,1,true)
 }
 yield
 function escape(x,h,floors){
  const gap=(h-5.9)/floors
  for(let i=0;i<floors;i++){
   const y=5.3+i*gap
   trim(x,y,1.19,4.58,.135,1.21,metal,1,true)
   rect(x,y+.81,1.206,4.59,.065,metal)
   if(mid)for(let s of [-1,1]){
    trim(x+s*2.268,y+.81,1.19,.057,.065,1.2,metal,1,true)
    trim(x+s*2.268,y+.408,.157,.067,.817,.077,metal,1,true)
    if(hi){
     // Under-platform triangular corbels, between the wall and front rail.
     const t=x+s*1.94
     for(let f of [-1,1])face(pos(t+f*.044,y,1.11),pos(t+f*.044,y,0),pos(t+f*.044,y-.77,0),null,metal)
    }
   }
   for(let u=-2;u<=2;u++)rect(x+u*1.13,y+.42,1.207,.054,.79,metal)
   if(hi)for(let u=-9;u<=9;u++)if(u%5)rect(x+u*.224,y+.43,1.208,.026,.77,metal)
   if(i===floors-1)break
   let a=i%2?1.82:-1.82
   line(x+a,y,x-a,y+gap,.95,.14,metal)
   if(mid){
    line(x+a,y+.82,x-a,y+gap+.82,.94,.065,metal)
    for(let j=1;j<16;j++){
     let u=x+a-2*a*j/16,v=y+gap*j/16
     if(hi)trim(u,v,.91,.255,.053,.67,metal,1,true)
     if(!(j%3))rect(u,v+.4,.943,.044,.81,metal)
    }
   }
  }
 }
 // D537 and D538 show different stair layouts. Elm crosses two bays,
 // while the Austin flights return to the same end of each landing.
 function stair(x,span,count,gap,elm=false){
  const frame='4f5148',light='988f7f',d=1.328
  for(let k=0;k<count;k++){
   const y=5.011+gap*k,start=elm&&k%2===0?1:-1
   const a=x+start*span*.5,b=x-start*span*.5
   const width=elm?2.246:span+1.43,u=elm?a:x
   trim(u,y,d,width,.117,d+.032,frame,1,true)
   rect(u,y+.872,d+.011,width,.063,frame)
   for(let sign of [-1,1]){
    const v=u+sign*(width*.5-.09)
    if(mid)trim(v,y+.45,d,.046,.891,d+.01,frame)
    if(hi){
     face(pos(v,y-.07,d),pos(v,y-.922,0),pos(v,y-.067,0),null,frame,.78)
     line(v,y+.09,v-sign*.715,y+.848,d+.022,.051,light)
     line(v,y+.848,v-sign*.715,y+.09,d+.021,.051,light)
    }
   }
   if(mid)for(let j=0;j<11;j++)rect(u+width*(j/10-.5),y+.459,d+.016,.036,.832,frame)
   if(k===count-1)continue
   line(a,y,b,y+gap,d-.082,.141,frame)
   if(mid){
    line(a,y+.89,b,y+gap+.89,d-.068,.054,light)
    line(a,y,b,y+gap,.38,.125,frame)
    for(let j=1;j<17;j++){
     const t=j/17,v=a+(b-a)*t,Y=y+t*gap
     if(hi){
      face(pos(v-.146,Y,.342),pos(v+.146,Y,.342),pos(v+.146,Y,d-.043),pos(v-.146,Y,d-.043),light)
      rect(v,Y-.028,d-.043,.299,.061,frame)
     }
     if(j%2===0)rect(v,Y+.416,d-.062,.042,.889,frame)
    }
   }
  }
 }
 // Ground floor glazing sits well back from the pilaster noses. Layered
 // returns and individual astragals frame the door leaves and fanlights.
 function shop(x,w,entry,c){
  const a=w/2-.25
  rect(x,2.52,.022,w,5.04,shade)
  rect(x,2.07,.046,w-.43,3.67,glass)
  for(let s of [-1,1]){
   const u=x+s*(w/2-.116)
   trim(u,2.58,.274,.229,4.87,.29,c)
   trim(u,.45,.319,.232,.58,.33,metal)
   if(mid){
    trim(u,3.6,.363,.23,.19,.38,edge)
    trim(u+s*.043,2.12,.295,.045,2.68,.065,gilt)
    trim(u,4.68,.365,.23,.31,.37,c)
    if(hi){flower(u,3.62,.367,.094,6,gilt);fan(u,4.54,.37,.22,.285,5,pale)}
   }
  }
  for(let y of [2.83,3.65])trim(x,y,.172,w-.46,.093,.17,metal)
  if(mid){
   rect(x,3.24,.079,w-.49,.695,'728586')
   for(let i=-4;i<=4;i++)rect(x+a*i/4.5,3.25,.094,.045,.72,metal)
   if(hi){
    for(let i=-3;i<=3;i++){
     line(x+(i-.5)*a/4.5,3.53,x+i*a/4.5,2.91,.11,.023,gilt)
     line(x+(i+.5)*a/4.5,3.53,x+i*a/4.5,2.91,.11,.023,gilt)
    }
   }
  }
  if(entry){
   const b=Math.min(1.12,a-.11)
   trim(x,1.5,.081,b*2+.12,2.65,.074,metal)
   for(let s of [-1,1]){
    const u=x+s*b*.5
    rect(u,1.63,.094,b-.104,2.14,glass)
    rect(u,.38,.11,b-.092,.245,gilt,.67)
    if(mid){
     frame(u,1.63,.097,b-.078,2.16,.045,.044,gilt)
     trim(u,1.16,.157,b-.092,.081,.09,gilt)
     trim(x+s*b,1.5,.233,.127,2.68,.228,c)
     if(hi){
      trim(x+s*.12,1.31,.226,.043,.512,.063,gilt,1,true)
      for(let y of [1.09,1.53])trim(x+s*.12,y,.21,.07,.063,.154,gilt)
     }
    }
   }
   trim(x,.18,.275,b*2,.052,.27,edge)
  }else{
   trim(x,.36,.194,w-.48,.424,.2,metal)
   trim(x,.58,.234,w-.45,.058,.233,gilt)
   if(mid){
    for(let s of [-1,1])trim(x+s*a*.54,1.702,.107,.057,2.22,.099,metal)
    // Turned hat stands and merchandise inside the shadow box.
    if(hi&&w>3.2)for(let s of [-1,0,1]){
     const u=x+s*a*.277,y=1.32+.18*(1-s*s)
     const dye=['b49464','874744','7e978d','d6c6a9'][(Math.floor(x*.26)+s+1)%4]
     rect(u,(y+.55)/2,.057,.043,y-.55,gilt)
     if((x%11)<4.3){
      // Waist, hem, neck and sleeves of a dress on a display stand.
      const P=(i,j)=>pos(u+i,y+j,.065)
      face(P(-.146,.49),P(.146,.49),P(.085,.133),P(-.085,.133),dye)
      face(P(-.085,.131),P(.085,.131),P(.21,-.389),P(-.21,-.389),dye)
      for(let e of [-1,1])line(u+e*.122,y+.458,u+e*.228,y+.27,.066,.098,dye)
      rect(u,y+.13,.067,.174,.039,gilt)
     }else if((x%11)<7.1){
      rect(u,y-.074,.064,.413,.318,dye)
      loop(u,y+.082,.069,.119,.153,.022,gilt,0,PI,8)
      rect(u,y+.008,.07,.411,.023,gilt)
     }else{
      rect(u,y,.064,.51,.044,dye)
      rect(u,y+.094,.062,.305,.169,dye,.86)
      rect(u,y+.039,.066,.301,.035,gilt)
     }
    }
   }
  }
 }
 // Make a physical attachment from the back edge of each independently
 // surveyed canopy to the store, including a coffered underside and stays.
 function canopy(W,key){
  const q=rings[key].p
  const O=pos(0,0,0),U=pos(1,0,0),V=pos(0,0,1)
  let pts=q.map(([x,z])=>[U,V].map(p=>(x-O[0])*(p[0]-O[0])+(z-O[2])*(p[2]-O[2])))
  const l=Math.min(...pts.map(t=>t[0])),r=Math.max(...pts.map(t=>t[0])),d=Math.max(...pts.map(t=>t[1])),c=(l+r)/2,w=r-l
  trim(c,4.01,.67,w,.144,.7,metal,1,true)
  trim(c,3.98,d+.058,w+.06,.35,.29,metal,1,true)
  trim(c,4.151,d+.097,w+.117,.071,.314,gilt)
  for(let i=-2;i<=2;i++){
   let x=c+i*(w-.34)*.25
   trim(x,3.867,d-.081,.154,.165,d-.055,metal,1,true)
   if(mid){
    const p=(v,a,b)=>pos(x+v,4.07+2.41*a,(d-.28)*(1-a)+b)
    for(let j of [-1,1])face(p(.031*j,0,0),p(.031*j,1,0),p(0,1,.061*j),p(0,0,.061*j),metal)
    trim(x,6.48,.315,.21,.24,.33,metal)
    if(hi)for(let k=1;k<=3;k++)trim(x,3.758,d*k/4,.179,.07,.174,'ffe3a6',1,true)
   }
  }
  if(mid){
   for(let i=0;i<3;i++)trim(c,3.895,d*(i+1)/4,w,.061,.061,metal,1,true)
   title('SANGERS',c,3.98,d+.073,3.32,.235,pale)
   line(c+1.204,4.09,c+1.182,4.017,d+.08,.032,pale)
  }
  return [l,r]
 }
 // Perpendicular, double-faced signs are visible from both ends of the street.
 function bladeSign(x){
  const y=21.08
  trim(x,y,2.72,.39,29.4,2.04,'302e2a',1,true)
  for(let Y of [7.9,15.8,24,34.51])trim(x,Y,1,.19,.2,1.02,iron,1,true)
  let a=pos(x,0,.68),b=pos(x,0,2.72)
  for(let [l,r] of [[a,b],[b,a]]){
   wall([l[0],l[2]],[r[0],r[2]])
   ;[...'SANGERS'].forEach((ch,k)=>title(ch,1.02,33.15-k*4.02,.216,1.88,2.88,'fff1cb'))
   line(1.734,10.064,1.596,9.669,.218,.111,pale)
   if(mid)for(let x of [.07,1.97]){
    rect(x,y,.203,.047,29.39,gilt)
    if(hi)for(let i=-32;i<=32;i++)rect(x,y+i*.443,.22,.064,.076,'f8deb0')
   }
  }
 }
 mark('Lamar store, blades, shopfronts and hung canopies')
 const P=rings.P03.p
 for(let j=0;j<=2;j++){
  const W=wall(P[j],P[j+1]),bays=j===1?8:4,step=W/bays
  const [l,r]=canopy(W,['X04','X03','X02'][j])
  for(let i=0;i<bays;i++){
   const x=step*(i+.5)
   for(let s of [-1,1]){
    const u=x+s*step*.25
    shop(u,step*.5,Math.abs(u-W*.5)<step*.5,stone)
    if(u<l||u>r){
     // Fixed comparison pose for the folding canvas sunshades.
     const p=(a,v)=>pos(u+.249*step*a,4.99-1.92*v,.103+1.62*v)
     face(p(-1,0),p(1,0),p(1,1),p(-1,1),cloth,1.21)
     trim(u,3.002,1.725,.498*step,.162,.055,cloth,1,true)
     if(mid)for(let a of [-1,1]){
      face(p(a,0),p(a,1),pos(u+.249*step*a,3.05,.103),null,cloth,.76)
      if(hi)rect(u+.225*step*a,3,1.728,.043,.156,gilt)
     }
    }
   }
   const ht=4.643
   for(let f=0;f<7;f++){
    const y=7.13+ht*f
    m.windowState((j*24+f*7+i)%9)
    rect(x,y,.054,step-.59,3.39,glass)
    for(let a of [-1,1])rect(x+a*step*.15,y,.072,.15,3.42,sash)
    if(mid){
     rect(x,y+.45,.079,step-.61,.104,sash)
     trim(x,y-1.74,.276,step-.478,.18,.302,white)
     if(hi){
      frame(x,y,.081,step-.52,3.51,.122,.086,white)
      for(let a of [-1,1])trim(x+a*step*.15,y,.127,.124,3.36,.078,sash)
      if(f<2)for(let k=0;k<5;k++)rect(x+(k-2)*step*.179,y-.14,.086,.056,2.94,edge)
     }
    }
   }
  }
  for(let i=0;i<=bays;i++){
   const x=.242+(W-.484)*i/bays
   trim(x,21.26,.273,i&&i!==bays?.553:.474,32.41,.277,white)
   if(mid){
    for(let y of [5.41,37.14])trim(x,y,.392,.697,.335,.397,stone)
    if(hi){
     for(let s of [-1,1])rect(x+s*.18,21.29,.276,.044,30.47,edge)
     fan(x,4.94,.282,.555,.344,7,white)
     flower(x,37.15,.407,.141)
    }
   }
  }
  for(let y of [5.158,37.11,37.59,39.5])m.course(W,y,.217,y===37.59?.72:.38,white)
  for(let i=0;i<bays*4;i++){
   const x=W*(i+.5)/(bays*4)
   trim(x,39.58,.423,.49,.529,.461,white)
   if(mid){
    loop(x,38.593,.114,.262,.264,.126,edge,0,2*PI,10)
    trim(x,37.344,.659,.308,.257,.675,stone)
    if(hi)flower(x,38.593,.062,.166,6,clay)
   }
  }
  if(hi){
   for(let i=0;i<=bays;i++){
    const x=.242+(W-.484)*i/bays
    // Corner quoins and fluted pilasters catch the low sun.
    for(let s of [-1,1])trim(x+s*.144,21.29,.307,.048,30.5,.047,white)
    trim(x,5.728,.389,.623,.411,.417,stone)
    fan(x,5.555,.395,.576,.361,7,pale)
   }
  }
  if(j===1){
   escape(step,39.624,8)
   escape(W-step,39.624,8)
  }
  if(j===0)bladeSign(W/2)
  if(j===1)bladeSign(W-step*1.56)
  yield
 }
 // Upper-level carved surrounds on the three older elevations. Fanlights
 // follow the larger opening rather than a repeated rectangular inset.
 function round(x,y,w,h,cap,c){
  const a=w/2,b=cap?w*.5:0
  rect(x,y+(h-b)*.5,.064,w,h-b,glass)
  if(cap){
   const spring=y+h-b
   loop(x,spring,.065,a,a,0,glass,0,PI,12)
   loop(x,spring,.143,a+.138,a+.138,.15,c,0,PI,12,.147)
   rect(x,spring,.104,w,.084,sash)
   if(hi){
    trim(x,y+h,.184,.21,.315,.19,c)
    for(let j=1;j<=3;j++)line(x,spring,x+Math.cos(j*PI/4)*a,spring+Math.sin(j*PI/4)*a,.096,.043,sash)
   }
  }
  for(let s of [-1,1])rect(x+s*(a+.059),y+(h-b)*.5,.104,.131,h-b,c)
  if(mid){
   rect(x,y+(h-b)*.5,.101,.062,h-b,sash)
   rect(x,y+(h-b)*.55,.102,w,.068,sash)
   trim(x,y,.215,w+.321,.127,.23,c)
  }
 }
 // Security Mortgage and Trust. Octagonal projecting bays span two floors.
 mark('Main and Austin oriel and sandstone base')
 const Q=rings.P02.p
 for(let j of [0,3]){
  const w=wall(Q[j],Q[(j+1)%4]),step=w/6
  for(let k=0;k<6;k++){
   let x=(k+.5)*step
   shop(x,step,j===0&&k===2,sandstone)
   if(j===0&&k===2){
    const a=step*.5-.37
    loop(x,3.36,.312,a,1.35,.226,lintel,0,PI,hi?24:12,.325)
    for(let s of [-1,1]){
     trim(x+s*(a-.112),1.72,.314,.228,3.34,.321,lintel)
     trim(x+s*(a-.112),3.36,.395,.435,.215,.399,stone)
    }
    if(hi){
     for(let i=1;i<12;i++){
      const t=i*PI/12
      line(x+(a-.227)*Math.cos(t),3.36+1.124*Math.sin(t),x+a*Math.cos(t),3.36+1.352*Math.sin(t),.324,.028,clay)
     }
     trim(x,4.596,.412,.331,.334,.433,stone)
     flower(x,4.59,.417,.146,6,sandstone)
    }
   }
   if(mid)for(let s of [-1,1])for(let i=0;i<8;i++)
    trim(x+s*(step/2-.165),.44+i*.574,.353,.315,.54,.366,i%2?clay:sandstone)
   const adjacent=j===3?k===5:k===0
   if(adjacent){
    for(let f=0;f<3;f++)round(x,5.56+f*4.253,step*.415,3.265,false,lintel)
   }else{
   // Flanking masonry is proud of the glass, including the deep soffit.
   const rad=step*.35
   round(x,5.37,rad*2,12.73,true,clay)
   for(let side of [-1,1]){
    trim(x+side*(step*.5+rad)/2,11.853,.445,step*.5-rad,13.52,.465,sandstone)
    if(mid)trim(x+side*(rad+.076),11.11,.509,.129,11.884,.493,clay)
   }
   loop(x,18.10-rad,.454,rad+.251,rad+.251,.257,clay,0,PI,hi?18:8,.426)
   if(mid)loop(x,18.10-rad,.519,rad+.094,rad+.094,.107,lintel,0,PI,14,.305)
   for(let i=0;i<12;i++){
    const pt=(k,top)=>pos(x+rad*Math.cos(k*PI/12),top?18.613:18.10-rad+rad*Math.sin(k*PI/12),.441)
    face(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),sandstone)
   }
   const a=step*.35
   const A=[pos(x-a,0,.125),pos(x-.68*a,0,.229),pos(x+.68*a,0,.229),pos(x+a,0,.125)]
   for(let u=0;u<3;u++){
    const b=A[u],c=A[u+1],W=wall([b[0],b[2]],[c[0],c[2]])
    trim(W/2,9.74,.086,W,8.51,.159,lintel)
    for(let y of [7.67,11.96]){
     rect(W/2,y,.11,W*.86,3.31,glass)
     if(mid)rect(W/2,y+.31,.121,W*.86,.064,sash)
    }
    if(hi&&u===1){
     flower(W/2,9.82,.13,.246,6,lintel)
     for(let s of [-1,1])scroll(W/2+s*.59,9.84,.14,.282,s,lintel)
    }
   }
   wall(Q[j],Q[(j+1)%4])
   trim(x,5.46,.411,a*2,.207,.427,lintel,1,true)
   trim(x,14.035,.389,a*2,.184,.395,lintel,1,true)
   }
   if(mid){
    trim(x,18.61,.476,step,.157,.495,lintel)
    trim(x,18.433,.452,step,.122,.475,sandstone)
   }
   for(let s of [-1,1])for(let i=0;i<4;i++)round(x+step*.207*s,19.04+i*4.53,step*.298,3.56,i%2===1,clay)
  }
  for(let y of [4.95,18.67,27.69,37.58])m.course(w,y,.304,.355,lintel)
  if(mid)for(let i=0;i<48;i++)trim(w*(i+.5)/48,37.24,.218,.32,.36,.23,clay)
  stair(j===3?w*.442:w*.872,4.084,8,4.134)
  yield
 }
 const [ox,oz]=Q[0]
 wall([ox,oz],[ox+1,oz])
 // Faceted oriel. Retain the wider chamfered panes up to the
 // arcade above the third spandrel. D538 does not establish a door.
 lathe(0,.12,0,[[0,.63],[.57,.63],[.823,.481],[3.656,.481],[3.76,.574],[3.98,.63],[4.124,.88],[4.426,1.212],[4.586,1.46],[4.756,1.46],[4.914,1.659],[5.08,1.659]],sandstone,12)
 if(hi)for(let i=0;i<12;i++){
  lathe(.483*Math.cos(i*PI/6),.94,.483*Math.sin(i*PI/6),[[0,.059],[2.864,.059]],lintel,5)
 }
 const pts=Array.from({length:7},(_,i)=>[ox-1.603*Math.sin(i*PI/4),oz+1.603*Math.cos(i*PI/4)])
 for(let k=0;k<6;k++){
  const w=wall(pts[k],pts[k+1]),u=w/2
  trim(u,14.12,.006,w,18.18,.14,sandstone)
  for(let i=0;i<4;i++){
   const y=5.217+i*4.443,top=i===3
   const width=w*(top?.728:.803)
   round(u,y,width,top?3.63:3.282,top,lintel)
   if(mid){
    trim(.021,y+1.716,.193,.155,3.597,.197,lintel)
    trim(u,y-.042,.213,w+.083,.172,.211,stone)
    trim(u,y+3.407,.206,w+.068,.147,.21,lintel)
    if(top){
     loop(u,y+3.63-width/2,.237,width/2+.115,width/2+.115,.116,stone,0,PI,10,.19)
     for(let side of [-1,1])trim(u+side*(width/2+.043),y+1.582,.249,.084,3.19,.218,stone)
    }else{
     trim(u,y+3.851,.149,w+.033,.703,.163,clay)
     if(hi){
      flower(u,y+3.84,.156,.214,6,pale)
      for(let side of [-1,1]){
       line(u,y+3.535,u+side*.446,y+3.841,.159,.06,lintel)
       line(u,y+4.139,u+side*.446,y+3.841,.159,.06,lintel)
      }
     }
    }
   }
  }
  for(let [y,d,h] of [[5.141,.231,.137],[22.514,.205,.313],[22.848,.319,.31],[23.073,.392,.159]])
   trim(u,y,d,w+d*.93,h,d+.055,lintel)
 }
 // Windows in the exposed north wall and the lighter party wall above Elm.
 for(const [P,j,columns] of [[Q,2,8],[rings.P03.p,3,9]] as any){
  const w=wall(P[j],P[(j+1)%4])
  for(let i=0;i<columns;i++)for(let k=0;k<3;k++){
   const u=(i+.5)*w/columns,y=26.131+k*3.903
   rect(u,y+1.371,.035,1.147,2.693,j===2?glass:'9e9588')
   if(mid){
    rect(u,y+1.568,.059,1.11,.076,sash)
    rect(u,y,.091,1.383,.127,stone)
   }
  }
 }
 yield
 mark('Elm and Austin. Brick arches and cast iron shop bays')
 const R=rings.P01.p
 for(let j of [2,3]){
  const w=wall(R[j],R[j+1])
  const start=j===2?w*.479:0,span=w-start,n=j===2?4:6
  if(j===2)rect(start/2,15.29,.023,start,20.59,'dfd1b7')
  rect(start+span/2,15.29,.021,span,20.59,'a7735a')
  for(let k=0;k<n;k++){
   const step=span/n,x=start+(k+.5)*step
   shop(x,step,j===3&&k===0,brick)
   round(x,5.64,.67*step,3.81,false,lintel)
   round(x,10.51,.67*step,3.91,false,lintel)
   const corner=k===(j===2?n-1:0)
   round(x,15.05,.695*step,4.39,!corner,clay)
   if(mid){
    for(let [y,h] of [[7.55,3.78],[12.46,3.884],[16.75,3.31]]){
     rect(x,y,.134,.096,h,sash)
     rect(x,y+.749,.135,step*.656,.086,sash)
    }
    if(!corner)loop(x,19.44-step*.3475,.26,.3475*step+.141,.3475*step+.141,.133,lintel,0,PI,10,.208)
   }
   for(let s of [-1,1])round(x+s*step*.165,20.21,.263*step,3.583,k===(j===2?n-1:0),clay)
   if(mid){
    for(let s of [-1,1])trim(x+s*step*.387,12.359,.173,.198,14.412,.19,clay)
    if(hi)for(let i=0;i<7;i++)trim(x-step*(i-3)*.107,24.33,.177,.233,.287,.19,lintel)
   }
  }
  if(j===2){
   // 1884 storefront. Pair the central windows beneath a single bowed head.
   const step=start/6
   for(let i=0;i<6;i++){
    const x=step*(i+.5)
    shop(x,step,i===3,metal)
    for(let f=0;f<4;f++){
     const y=5.28+f*4.74
     round(x,y,.623*step,3.48,false,stone)
     if(mid&&f<3){
      if(i===2)loop(start/2,y+3.492,.218,step*.87,.52,.145,pale,0,PI,12,.18)
      if(i!==2&&i!==3)trim(x,y+3.54,.234,step*.811,.152,.25,stone)
      if(hi)fan(x,y+3.57,.218,.506,.273,7,pale)
     }
    }
   }
   for(let i=0;i<5;i++)trim(start*.5,4.87+4.74*i,.198,start,.177,.208,stone)
   if(hi)for(let k=0;k<14;k++)trim((k+.5)*start/14,24.63,.197,.41,.422,.207,stone)
   stair(w-span*.353,5.426,5,3.888,true)
  }
  const x=j===2?w-span/n/2:span/n/2
  trim(x,25.721,.27,span/n+.25,.77,.393,brick,1,true)
  if(mid){
   trim(x,25.942,.43,span/n+.371,.175,.63,lintel,1,true)
   trim(x,9.637,.325,span/n,.262,.352,clay)
   trim(x,4.84,.365,span/n,.255,.39,lintel)
   for(let i=-3;i<=3;i++)trim(x+i*span/(n*8),25.762,.385,.173,.189,.13,clay)
   if(hi)for(let s of [-1,1]){
    const u=x+s*span/n*.408
    lathe(u,19.76,.211,[[0,.15],[.276,.12],[4.14,.118],[4.44,.19]],lintel,8)
    fan(u,24.08,.302,.429,.354,7,stone)
   }
  }
  for(let s of [-1,1]){
   trim(x+s*span/n*.467,22.58,.309,.385,7.56,.42,clay)
   if(mid)trim(x+s*span/n*.467,26.158,.371,.491,.408,.51,lintel)
  }
  // The two street faces of the tower step above the warehouse parapet.
  const bw=span/n
  if(mid){
   trim(x,19.55,.398,bw+.136,.271,.419,lintel)
   trim(x,14.813,.396,bw+.11,.237,.421,lintel)
   for(let t of [-1,1]){
    trim(x+t*bw*.383,12.218,.296,.133,14.192,.318,lintel)
    loop(x+t*bw*.165,23.255,.339,bw*.144,bw*.144,.098,lintel,0,PI,10,.241)
   }
   if(hi)for(let i=-2;i<=2;i++)flower(x+i*bw*.158,26.82,.237,.207,6,lintel)
  }
  trim(x,26.482,.219,bw+.238,2.771,.713,'995f4b',1,true)
  for(let t of [-1,1])trim(x+t*bw*.455,25.81,.441,.291,5.616,.717,lintel,1,true)
  for(let y of [26.318,27.37,27.998])trim(x,y,.512,bw+.597,.209,.971,lintel,1,true)
  if(mid)for(let i=-3;i<=3;i++)trim(x+i*bw*.112,27.681,.466,.107,.46,.331,clay)
  for(let y of [5.148,19.74,24.903,25.49]){
   trim(start+span/2,y,.267,span,.234,.288,clay)
   if(j===2)trim(start/2,y,.291,start,.221,.317,stone)
  }
  yield
 }
 // Cover both inner returns of the raised corner.
 const rw=wall(R[2],R[3]),bw=rw*.521/4,bh=Math.hypot(R[4][0]-R[3][0],R[4][1]-R[3][1])/6
 // The return extends inward from the north wall. Cap all six sides.
 trim(rw-bw/2,26.621,-.013,bw-.035,2.619,bh-.065,'985e48',1,true)
 // The exposed court separates the two Austin wings.
 const len=wall(Q[3],R[4])
 for(let i=0;i<4;i++){
  rect(len/2,7.4+4.611*i,.025,len,4.61,'755044')
  round(len/2,5.83+4.611*i,len*.61,3.228,false,clay)
 }
 return m.finish()
}
