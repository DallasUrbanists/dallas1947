// Kirby 03 · Main & Akard. D08/D09 sheet 8 and D418 item 15.
// The 1913 tower, the west return, two court roofs and the iron canopy.
// P12 (the separate Harris annex) stays with the surrounding block.
function kirbyPart(id){return /^B8W-(P09|P10|P11|R03|R04|R05|X03)$/.test(id)}
function* buildKirby(level,laterArcade=false){
 const {hi,mid,stone,pale,edge,sand,deep,iron,bronze,patina,slate,gold,shade,glass,night,
  sin,cos,PI,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,course,shell,title,finish}=
  landmarkMesh(level,SECTIONS.B8W,kirbyPart,[9900,35000,99999][level])
 const ivory='e2d6c3',white='f4e7d1',shadow='a4927f',granite='a88c73',buff='ac876a',green='364d46'
 const corner=rings.P09.p,body=rings.P10.p,rear=rings.R03.p
 const lower=rings.P10.h,top=rings.P09.h,store=rings.R05.h
 const lobby=5,base=.15,ledge=9.52,lip=54.68,pitch=(lip-ledge)/13
 // Main starts at the corner. Akard runs south to meet it. The wider
 // corner bay on each side has two small windows among three large ones.
 const main=[corner[0],body[4],body[5],body[6],...([.352,.704].map(t=>
  body[6].map((a,i)=>a+t*(body[7][i]-a)))),body[7]]
 const akard=[rear[3],...([1/3,2/3].map(t=>rear[3].map((a,i)=>a+t*(corner[3][i]-a)))),corner[3],corner[0]]
 const faces=[[main,[5,3,4,3,4,3]],[akard,[4,4,4,5]]]
 mark('Survey • three roof levels and two court roofs')
 for(const id of ['P09','P10','P11','R03','R04','R05'])
  shell(id,rings[id].h,buff,laterArcade?4.12:0,'79716b')
 // The later arcade is a comparison study only. Close the rear and
 // side backing walls, including the return to the surviving granite portal.
 if(laterArcade){
  for(const [a,b] of [[rear[3],body[9]],[body[7],body[9]],[main[5],[main[5][0],100]],[rear[3],[718,rear[3][1]]]]){
   const w=wall(a,b)
   rect(w/2,2.06,0,w,4.12,buff)
  }
 }
 // A curved moulding with an exposed inner reveal.
 function arch(x,y,r,h,d,t,col=ivory){
  loop(x,y,d,r,h,t,col,0,PI,hi?16:mid?9:5,mid?.14:0)
  if(hi)loop(x,y,d+.033,r-.057,h-.057,.038,white,0,PI,16)
 }
 function quatrefoil(x,y,d,r){
  if(!mid)return
  if(!hi){rect(x,y,d,r*1.4,r*1.4,shadow);return}
  for(let i=0;i<4;i++)loop(x+.49*r*cos(i*PI/2),y+.49*r*sin(i*PI/2),d,r*.51,r*.51,.036,pale,0,2*PI,7)
 }
 function panes(x,y,w,h,seed,back=false){
  const tone=[glass,'44535d','53616b','3b4953','645f55',night,'485765','55606a'][seed%8]
  const d=back?.074:.125
  if(mid)rect(x,y,d-.018,w+.126,h+.139,shade)
  rect(x,y,d,w,h,tone,1,-3)
  if(mid){
   rect(x,y+.036,d+.015,w,.068,iron)
   if(back)rect(x,y,d+.022,.049,h,iron)
   if(seed%5===1)rect(x,y+.36*h,d+.012,w,.26*h,'bba88b',.85)
  }
  if(hi){
   trim(x,y-h/2-.07,d+.16,w+.22,.103,.185,stone)
   if(!back)for(let s of [-1,1])rect(x+s*(w/2+.07),y,d+.053,.065,h+.16,shadow)
  }
 }
 const {scroll,leaf,flower,fan,frame}=streetCarving({hi,mid,pos,face,trim,line,loop,rect,stone,pale,edge,deep})
 // D418 and D422. A cusped foil shares a centre with four lobes.
 // At facade scale the silhouette reads better than four overlapping circles.
 function cusp(t,y,d,r){
  const q=(i,k,z)=>{
   const a=i*PI/6,h=r*k*(i%3?.973:.594)
   return pos(t+cos(a)*h,y+sin(a)*h,d+z)
  }
  for(let i=0;i<12;i++)face(q(i,1,0),q(i+1,1,0),q(i+1,.556,.038),q(i,.556,.038),i%3===2?stone:pale)
 }
 function lobbyDepth(x,r){
  if(!mid)return
  for(let j=-2;j<2;j++){
   const u=x+(j+.5)*r*.49,w=r*.49-.055
   frame(u,1.633,.314,w-.081,2.217,.055,-.058,'a78e63')
   frame(u,.41,.299,w-.132,.229,.036,-.033,'aa946c')
   trim(u,2.751,.341,w+.036,.075,.115,bronze)
   if(hi){
    const k=u+(j%2?-.32:.32)*r*.49
    trim(k,1.18,.299,.102,.571,.041,bronze)
    for(let h of [.991,1.372])trim(k,h,.364,.056,.05,.091,gold)
    trim(k,1.178,.375,.036,.434,.037,gold)
    for(let h of [.695,2.38])rect(u,h,.264,w-.15,.033,bronze)
   }
  }
  for(let s of [-1,1]){
   const t=x+s*(r+.181)
   trim(t,.348,.702,.389,.393,.41,granite)
   trim(t,.571,.711,.411,.067,.41,stone)
   if(hi){
    frame(t,1.882,.626,.269,2.456,.046,-.012,edge)
    for(let j=0;j<5;j++)rect(t,.815+j*.556,.646,.341,.013,shadow)
    fan(t,2.922,.645,.224,.245,5)
    scroll(t,3.344,.799,.114,s,pale)
   }
  }
 }
 function shopFrame(t,b,door,d,hinge){
  if(!mid)return
  for(let y of [.607,2.949,3.714])rect(t,y,d+.062,b-.021,.058,bronze)
  if(hi){
   for(let i of [-1,1])rect(t+i*b*.164,3.34,d+.031,.024,.698,bronze)
   frame(t,3.349,d+.083,b-.051,.749,.037,-.052,'9a906e')
   for(let sign of [-1,1]){
    line(t,3.655,t+sign*b*.14,3.355,d+.056,.027,bronze)
    line(t,3.035,t+sign*b*.14,3.355,d+.056,.027,bronze)
   }
   if(door){
    const k=t+hinge*(b*.5-.18)
    for(const sign of [-1,1]){
     trim(t+sign*(b*.5-.086),1.537,d+.126,.104,2.765,.12,bronze)
     trim(k,1.182+sign*.222,d+.213,.074,.045,.117,gold)
    }
    trim(k,1.18,d+.218,.044,.49,.048,'d7b66f')
    trim(k,1.18,d+.114,.123,.676,.059,'79684d')
    for(const h of [.685,2.376])trim(t,h,d+.089,b-.235,.055,.041,bronze)
    trim(t,2.835,d+.137,b-.087,.099,.11,'947e59')
    frame(t,1.685,d+.105,b-.178,2.201,.052,-.045,'8f805f')
    trim(t,.408,d+.081,b-.136,.351,.096,bronze)
    frame(t,.41,d+.118,b-.181,.265,.047,-.026,'b1a689')
   }else{
    trim(t,.62,d+.119,b-.018,.078,.181,'9c855f')
    frame(t,.35,d+.118,b-.092,.371,.064,-.076,granite)
   }
  }
 }
 function hood(w,h){
  if(!mid)return
  // The X03 front edge defines the working plane. Negative depths run
  // towards the shop. Open-backed panels leave the walk free of posts.
  for(let j=0;j<4;j++){
   let u=(j+.5)*w/4
   for(let k=0;k<3;k++){
    const d=-.225-k*.92
    face(pos(u-w/8+.059,h-.083,d),pos(u+w/8-.059,h-.083,d),
     pos(u+w/8-.059,h-.083,d-.806),pos(u-w/8+.059,h-.083,d-.806),'78877a',.77)
    if(hi)trim(u,h-.147,d+.088,w/4,.073,.081,bronze)
   }
   trim(j*w/4+.027,h-.149,.037,.097,.117,2.964,iron)
   if(hi){
    const c=u+.005
    for(let sign of [-1,1]){
     scroll(c+sign*.229,h-.163,.162,.169,sign,'b99b68',PI/2)
     line(c,h+.053,c+sign*.391,h-.132,.165,.042,bronze)
    }
    flower(c,h-.158,.191,.139,6,gold)
    // Faceted opal glass beneath the cast-iron valance.
    lathe(c,h-.366,-1.478,[[0,.042],[.075,.144],[.203,.167],[.248,.119]],'e6d8b0',8)
    trim(c,h-.12,-1.306,.373,.046,.361,iron)
   }
  }
  trim(w/2,h+.026,.176,w,.044,.115,'ae9569')
  trim(w/2,h-.241,.144,w,.044,.109,bronze)
  if(hi)for(let s of [-1,1]){
   const u=s<0?.068:w-.068
   trim(u,h-.543,-2.692,.115,.933,.155,iron)
   trim(u,h-.16,-1.652,.111,.101,1.128,iron)
   for(let j=0;j<12;j++){
    const a=j*PI/24,b=(j+1)*PI/24
    const q=(t,f)=>pos(u,h-.132-.814*(1-cos(t))+f,-2.719+1.01*(1-sin(t)))
    face(q(a,0),q(a,.083),q(b,.083),q(b,0),bronze)
    if(j%3===2){
     const d=-2.719+1.01*(1-sin(a)),bottom=h-.132-.814*(1-cos(a))
     trim(u,(bottom+h-.132)/2,d,.055,h-.132-bottom,.049,bronze)
    }
   }
  }
 }
 function tracery(t,b,portal){
  // Small traceried gables, hood moulds and recessed panels above
  // the retail windows. Short colonnettes rise from the carved blocks.
  if(!mid)return
  const d=portal?.687:.467,y=portal?5.609:5.381
  for(let s of [-1,1]){
   line(t+s*b*.411,y-.112,t,y+.212,d,.052,pale)
   line(t+s*b*.326,y-.123,t,y+.136,d+.008,.034,edge)
   if(hi)line(t+s*b*.434,y-.129,t+s*b*.434,5.951,.499,.054,stone)
  }
  if(hi){
   flower(t,y-.024,d+.026,.106,5,stone)
   if(portal){
    const w=b*.724
    trim(t,5.573,.702,w,.273,.281,stone)
    frame(t,5.586,.738,w-.058,.242,.041,-.032,edge)
    for(let sign of [-1,1]){
     line(t+w*.5*sign,5.549,t,5.823,.751,.066,pale)
     line(t+w*.397*sign,5.539,t,5.742,.754,.041,edge)
     scroll(t+.127*sign,5.583,.777,.088,sign,pale)
    }
    fan(t,5.54,.751,.261,.179,5,white)
   }
   // Cut stone sill with a narrow shadow line and raised cusps.
   trim(t,5.677,.493,b*.81,.089,.342,ivory)
   trim(t,5.723,.51,b*.844,.041,.305,pale)
   for(let sign of [-1,1]){
    const q=t+sign*.355*b
    line(q,5.716,q,7.891,.311,.052,stone)
    line(q,7.847,t+sign*.258*b,8.083,.319,.053,stone)
    leaf(q,7.838,.327,PI/2-sign*.434,.241,.118,.057,white)
   }
   frame(t,8.615,.367,b*.648,.361,.055,-.056,edge)
   for(let s of [-1,1])line(t+s*b*.245,8.491,t,8.752,.385,.05,stone)
  }
 }
 function returnRibs(t,b,portal){
  if(!mid)return
  const y=portal?5.881:5.621
  trim(t,(y+8.326)/2,.472,.142,8.326-y,.418,stone)
  if(hi){
   for(let s of [-1,1])rect(t+s*.054,(y+8.215)/2,.482,.038,8.215-y,white)
   fan(t,7.934,.498,.262,.241,5)
   if(portal){
    // D422. The shaft projects well beyond the rear frame and carries
    // a broad, carved corbel with a returned top and a recessed panel.
    trim(t,6.976,.671,.174,2.165,.384,ivory)
    trim(t,6.984,.733,.093,2.159,.078,pale)
    for(let sign of [-1,1]){
     trim(t+sign*.082,6.988,.704,.033,2.168,.084,white)
     trim(t+sign*.081,5.733,.788,.052,.239,.217,stone)
     line(t+sign*.129,5.556,t,5.807,.805,.043,pale)
    }
    trim(t,5.892,.84,.317,.074,.489,white)
    trim(t,7.998,.748,.276,.114,.376,edge)
    trim(t,8.109,.786,.342,.172,.412,stone)
    trim(t,8.219,.851,.415,.082,.535,white)
    trim(t,8.282,.802,.397,.052,.426,stone)
    for(let i=-2;i<=2;i++){
     leaf(t+.058*i,8.024,.799,PI/2-.208*i,.174,.065,.056,pale)
     leaf(t+.064*i,8.172,.802,-PI/2-.141*i,.073,.063,.043,ivory)
    }
    for(let sign of [-1,1]){
     scroll(t+.126*sign,8.133,.825,.061,sign,white)
     leaf(t,8.315,.777,PI/2-.882*sign,.235,.123,.092,pale)
     line(t,8.564,t+sign*.265,8.36,.727,.048,stone)
    }
    flower(t,8.389,.781,.087,5,pale)
   }
   trim(t,8.206,.569,.311,.098,.281,pale)
   leaf(t,8.221,.525,PI/2,.348,.177,.086,stone)
   for(let s of [-1,1]){
    line(t+s*.139,8.036,t,7.729,.485,.037,pale)
    leaf(t+s*.021,7.965,.491,PI/2-s*.85,.238,.109,.062,white)
   }
  }
 }

 function entrance(w){
  // D418 item 15 and D422. The surviving portal is separate from the
  // shop canopy. Relief follows the elliptical soffit in survey metres.
  const x=w/2,r=w*.383,spring=3.62,rise=.756,front=.67,panesAt=.056
  const n=hi?60:mid?36:24, warm='e0cbb2',under='ceb69e',joint='846e60'
  rect(x,2.44,.026,w,4.88,granite)
  rect(x,1.89,panesAt,r*2,3.49,night)
  loop(x,spring,panesAt,r,rise-.118,0,'1f272c',0,PI,n)
  for(let side of [-1,1]){
   const k=x+side*(r+.18)
   trim(k,1.828,.601,.36,3.356,.568,stone)
   trim(k,3.53,.891,.52,.218,.854,edge)
   trim(k,3.604,.939,.559,.073,.893,pale)
   if(mid){
    for(let t of [-1,1])trim(k+t*.113,1.868,.637,.043,3.406,.092,pale)
    trim(k,3.445,.731,.506,.06,.122,stone)
    loop(k,3.332,.742,.14,.138,.044,stone,0,2*PI,hi?16:9,.149)
    loop(k,3.332,.706,.095,.093,0,deep)
    if(hi)loop(k,3.332,.751,.055,.054,0,edge)
   }
  }
  // Continuous bronze-framed glazing above the four leaves.
  for(let j=-4;j<=4;j++){
   const h=(rise-.13)*Math.sqrt(1-j*j/25)
   rect(x+r*j/5,(2.78+spring+h)/2,.071,.038,spring+h-2.78,iron)
   if(hi)rect(x+r*j/5,(2.78+spring+h)/2,.077,.012,spring+h-2.78,bronze)
  }
  for(let j=1;j<=3;j++){
   const y=2.78+.443*j
   rect(x,y,.078,r*2*Math.sqrt(1-Math.max(0,(y-spring)/(rise-.13))**2),.038,iron)
  }
  trim(x,2.814,.25,2*r,.088,.206,bronze)
  const stride=r*.49
  for(let j=-2;j<2;j++){
   const k=x+(j+.5)*stride
   rect(k,1.465,.229,stride-.05,2.63,bronze)
   rect(k,1.634,.25,stride-.154,2.076,glass,1,-3)
   if(mid){
    rect(k,.41,.26,stride-.172,.24,green)
    trim(k+(j%2?-.32:.32)*stride,1.18,.28,.048,.38,.05,gold)
   }
  }
  // Walk the section from glass to street. Offset down from the inner
  // curve for relief, up for the projecting mouldings on the front.
  mark('1509 Main - ribbed arch and recessed transom')
  // Splay the arch towards the street. The back edge meets the glass.
  const depth=d=>d+.185*Math.min(1,Math.max(0,(d-.056)/.574))
  // The last roll steps down to the transom, behind the leaf course.
  const pt=(a,h,d)=>{
   const recess=.131*Math.max(0,1-(d-.046)/.238)
   return pos(x+(r+h)*sin(a),spring+(rise+h-recess)*cos(a),depth(d))
  }
  const bay=j=>PI*(j/n-.5)
  const span=(a,b,h,d,H,D,col,k=1)=>face(pt(a,h,d),pt(b,h,d),pt(b,H,D),pt(a,H,D),col,k)
  const profile=hi?[
   [-.025,.046],[-.025,.105,pale,.68],[.005,.112,sand,.64],[.005,.234,deep,.79],
   [-.021,.243,under,.97],[-.021,.26,stone,.86],[0,.271,under,.77],
   [0,.619,warm,.78],[-.015,.634,edge,.87],[-.015,front,stone,.88],
   [.037,front,pale,.97],[.044,.618,edge,.9],[.124,.618,joint,.83],
   [.124,.684,pale,.83],[.141,.707,pale,1],[.164,.707,stone,.95],
   [.182,.663,stone,.84],[.196,.636,deep,.95],[.279,.636,joint,.76],
   [.293,.673,pale,.86],[.307,.685,pale,.99],[.324,.673,stone,.95],
   [.333,.61,edge,.96],[.348,.656,warm,.92],[.381,.681,stone],
   [.417,.663,pale,1],[.439,.62,stone,.91],[.439,.529,edge,.76]
  ]:[
   [-.021,.045],[-.021,.112,stone,.7],[0,.122,deep],[0,.244,edge,.72],
   [-.018,.26,stone,.86],[0,.278,edge,.95],[0,.625,warm,.78],
   [-.013,front,stone,.8],[.048,front,pale],[.048,.618,deep],[.137,.618,joint],
   [.137,.689,pale,.89],[.181,.689,stone],[.197,.636,edge],[.279,.636,deep],
   [.316,front,pale],[.427,.648,stone],[.439,.529,edge]
  ]
  for(let i=0;i<n;i++){
   const a=bay(i),b=bay(i+1)
   for(let j=1;j<profile.length;j++){
    const [h,d]=profile[j-1],[H,D,col,k=1]=profile[j]
    span(a,b,h,d,H,D,col,k*(1-.06*sin(a)))
   }
   const top=t=>pos(x+(r+.439)*sin(t),4.881,depth(.529))
   face(pt(a,.439,.529),pt(b,.439,.529),top(b),top(a),stone,.94)
  }
  // A bevelled, four-lobed surround with a recessed flower and raised boss.
  // Map the same relief onto the curved intrados and the flat spandrels.
  function carving(point,segments){
   const border=(a,t,z)=>{
    const radial=(Math.abs(cos(a))+Math.abs(sin(a)))*.342
    const scallop=radial+Math.sqrt(radial*radial+.033)
    return point(t*scallop*cos(a),t*scallop*sin(a),z)
   }
   const levels=hi?[[1,0],[.942,.024],[.852,.032],[.799,.017],[.737,.01]]:[[1,0],[.86,.026],[.68,.011]]
   const heart=point(0,0,.009)
   for(let j=0;j<segments;j++){
    const a=2*PI*j/segments,b=2*PI*(j+1)/segments
    let A=border(a,1,0),B=border(b,1,0)
    for(let k=1;k<levels.length;k++){
     const [t,z]=levels[k],C=border(b,t,z),D=border(a,t,z)
     face(A,B,C,D,k===1?edge:k===2?warm:k===3?joint:under,(k===2?.93:.75)+.13*sin(a-.6))
     A=D;B=C
    }
    face(A,B,heart,null,joint,1)
   }
   for(let j=0;j<4;j++){
    const t=PI*(j+.5)/2
    const q=(u,v,h)=>point(u*cos(t)-v*sin(t),u*sin(t)+v*cos(t),h)
    const A=q(.036,0,.022),B=q(.39,.226,.018),C=q(.692,0,.03),D=q(.39,-.226,.018),E=q(.352,0,.056)
    face(A,B,E,null,edge,.9);face(B,C,E,null,pale,.89)
    face(C,D,E,null,stone,.82);face(D,A,E,null,warm,.78)
    if(hi){
     for(let side of [-1,1]){
      const A=q(.116,side*.061,.051),B=q(.474,side*.172,.066),C=q(.665,side*.165,.043)
      face(A,B,C,null,stone,.87)
      face(A,B,q(.401,side*.074,.081),null,under,.96)
     }
     for(let h=0;h<8;h++){
      const a=h*PI/4,b=a+PI/4
      const l=t=>q(.456+.20*cos(t),.214*sin(t),.034)
      face(l(a),l(b),q(.371,0,.079),null,stone,.88+.16*cos(a))
     }
    }
    if(hi)for(let side of [-1,1]){
     const P=q(.093,side*.106,.017),Q=q(.37,side*.209,.032),R=q(.46,side*.216,.019)
     face(P,Q,R,null,stone,.89)
     face(P,Q,q(.256,side*.122,.03),null,warm,.71)
    }
   }
   for(let j=0;j<8;j++){
    const rim=t=>point(.153*cos(t),.153*sin(t),.041)
    face(rim(j*PI/4),rim((j+1)*PI/4),point(0,0,.069),null,pale,.9+.09*sin(j*PI/4))
   }
  }
  mark('1509 Main - carved soffit')
  // Space the blocks by distance along the ellipse, with the joints
  // halfway between flowers. Keep the inner carving clear of the glazing.
  const length=[0]
  for(let i=0;i<n;i++){
   const t=bay(i+.5)
   length.push(length[i]+PI/n*Math.hypot(r*cos(t),rise*sin(t)))
  }
  function angle(s){
   let i=0
   while(i<n-1&&length[i+1]<s)i++
   return bay(i+(s-length[i])/(length[i+1]-length[i]))
  }
  const arc=length[n],blocks=6
  for(let j=0;j<blocks;j++){
   const s=arc*(j+.5)/blocks
   const placement=s+.09*sin((s/arc-.5)*2*PI)
   carving((u,v,h)=>pt(angle(placement+u*.184),-h-.005,.446+v*.17),hi?48:mid?24:12)
   if(mid&&j){
    const a=angle(s-arc/(blocks*2)+.09*sin((j/blocks-.5)*2*PI))
    span(a-.002,a+.002,-.003,.268,-.003,.624,joint,.9)
    if(hi)for(const [h,H,d] of [[0,.038,.672],[.139,.162,.709],[.343,.414,.682]]){
     span(a-.002,a+.002,h,d,H,d,joint,.76)
    }
   }
  }
  // Two carved leaf bands, one facing the street and the other down
  // toward the threshold. The little teeth stand clear of the dark groove.
  mark('1509 Main - foliage, dentils and corner panels')
  const teeth=hi?32:mid?28:21
  for(let j=0;j<teeth;j++){
   const a=angle(arc*(j+.09)/teeth),b=angle(arc*(j+.53)/teeth)
   span(a,b,.04,.685,.124,.685,stone,.95)
   if(hi){
    const m=angle(arc*(j+.81)/teeth)
    for(let k=0;k<8;k++){
     const tip=t=>pt(m+.014*cos(t),.082+.032*sin(t),.666)
     face(tip(k*PI/4),tip((k+1)*PI/4),pt(m,.082,.696),null,warm,.86+.14*sin(k*PI/4))
    }
   }
   if(mid){
    span(a,b,.04,.617,.04,.685,edge,.7)
    for(let t of [a,b])face(pt(t,.04,.618),pt(t,.04,.685),pt(t,.124,.685),pt(t,.124,.618),edge,.79)
   }
  }
  const leaves=hi?36:mid?26:20
  for(let band=0;band<2;band++)for(let j=0;j<leaves;j++){
   const s=(j+.5)*arc/leaves
   function leaf(u,v,h){
    const a=angle(s+u*.495*arc/leaves)
    return band?pt(a,-.002-h,.173+v*.056):pt(a,.237+v*.042,.651+h)
   }
   if(!mid){
    for(let side of [-1,1]){
     const A=leaf(0,-1,.007),B=leaf(.27*side,.49,.032),E=leaf(.61*side,.03,.052)
     face(A,B,E,null,stone,.74);face(B,leaf(side,.8,.019),E,null,pale,.91)
    }
    continue
   }
   // A curved sprig with two turned leaves, alternating with small flowers.
   if(hi){
    // Each stem passes behind the next flower. A raised bead on the
    // fold of the leaf catches the sidelight from the street.
    for(let l=0;l<6;l++){
     const f=(t,h)=>leaf(t,.33*sin((t+1)*PI)+h,.019)
     const a=l/3-1,b=a+1/3
     face(f(a,-.103),f(b,-.103),f(b,.103),f(a,.103),sand,.93)
    }
   }
   if(j%2===0){
    for(let t of [-1,1]){
     const q=(v,y,z)=>leaf(v,t*y,z)
     const A=q(-1,0,.012),B=q(-.36,.76,.04),C=q(.48,.58,.031)
     const D=q(.92,.85,.013),E=q(.47,.02,.022),F=q(-.22,.28,.06)
     face(A,B,F,null,stone,.91);face(B,C,F,null,pale,.89)
     face(C,D,F,null,warm,.76);face(D,E,F,null,edge,.93);face(E,A,F,null,sand,.77)
     if(hi){
      const L=q(-.92,.06,.028),M=q(-.08,.51,.064),R=q(.72,.54,.035)
      face(L,M,q(-.16,.23,.042),null,pale,.88)
      face(M,R,q(-.16,.23,.042),null,under,.94)
      face(q(-.67,.51,.017),q(.18,1,.016),q(-.05,.75,.056),null,stone)
      const l=a=>q(.46+.29*cos(a),.61+.26*sin(a),.023)
      for(let h=0;h<8;h++)face(l(h*PI/4),l((h+1)*PI/4),q(.433,.53,.051),null,stone,.82+.16*cos(h*PI/4))
     }
    }
   }else{
    for(let k=0;k<6;k++){
     const t=k*PI/3
     const q=(u,v,h)=>leaf((u*cos(t)-v*sin(t))*.78,u*sin(t)+v*cos(t),h)
     const A=q(.04,0,.014),B=q(.57,.245,.029),C=q(.92,0,.021)
     const D=q(.57,-.245,.019),E=q(.42,0,.056)
     face(A,B,E,null,warm,.88);face(B,C,E,null,pale,.92)
     face(D,A,E,null,edge,.93);face(C,D,E,null,sand,.94)
     if(hi){
      face(q(.214,.12,.047),q(.214,-.12,.047),q(0,0,.068),null,stone)
      const l=a=>q(.564+.31*cos(a),.25*sin(a),.032)
      for(let i=0;i<6;i++)face(l(i*PI/3),l((i+1)*PI/3),q(.572,0,.062),null,stone,.91+.15*sin(i*PI/3))
     }
    }
   }
  }
  for(let side of [-1,1]){
   const k=x+side*r*.968
   carving((u,v,h)=>pos(k+u*.203,4.578+v*.204,depth(.536)+h),hi?32:mid?20:12)
   if(mid)for(let i=0;i<2;i++){
    const q=i?-.292:.217
    loop(k+side*q,4.568-i*.077,depth(.558),.096,.065,.023,pale,0,2*PI,10)
   }
  }
  // The five projecting flower blocks sit above the arch springers.
  trim(x,5.164,.748,w,.706,.742,stone)
  trim(x,4.865,.896,w,.077,.29,stone)
  trim(x,5.415,.875,w,.169,.24,stone)
  if(mid){
   for(let y of [4.821,4.935,5.269,5.508])trim(x,y,.847,w,.046,.206,pale)
   trim(x,5.342,.911,w,.047,.241,edge)
   for(let i=-2;i<=2;i++){
    const k=x+i*w*.192
    trim(k,5.099,.817,.338,.282,.174,edge)
    carving((u,v,h)=>pos(k+u*.168,5.105+v*.138,.821+h),hi?24:12)
   }
   for(let i=-3;i<4;i++)trim(x+i*w/7,5.113,.755,.008,.327,.009,edge)
  }
  mark('1509 Main - upper windows and adjoining shops')
  lobbyDepth(x,r)
 }

 // A shared edge of two straight bays owns one pier. Retain both faces
 // at turns and setbacks, where the adjoining normals differ.
 function sharedPier(path,j){
  if(!j)return false
  const [a,b,c]=path.slice(j-1,j+2)
  const bearing=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])
  return Math.abs(bearing(a,b)-bearing(b,c))<.00001
 }
 function shop(w,doors,shared){
  const d=laterArcade?-2.08:.108,x=w/2
  rect(x,2.2,d-.046,w,4.4,green)
  for(let i=0;i<4;i++){
   const k=(i+.5)*w/4,b=w/4,isDoor=doors&&(i===1||i===2)
   rect(k,isDoor?1.53:1.75,d,b-.08,isDoor?2.76:2.32,isDoor?night:glass,1,-3)
   shopFrame(k,b,isDoor,d,i===1?1:-1)
   if(mid){
    rect(k,3.34,d,b-.09,.665,'75878b',1,-3)
    trim(k-b/2,2.01,d+.057,.072,3.74,.084,bronze)
    if(!isDoor){
     rect(k,1.219,d+.011,b-.134,.243,'80786b')
     rect(k,.357,d+.03,b,.43,granite)
    }else{
     rect(k,1.684,d+.043,b-.24,2.04,glass,1,-3)
     if(!hi)rect(k+(i===1?1:-1)*(b*.5-.18),1.18,d+.064,.052,.436,gold)
    }
   }
  }
  if(laterArcade){
   trim(x,4.04,.32,w,.18,2.58,shadow,1,true)
   trim(x,.1,.08,w,.1,2.4,deep,1,true)
  }
  for(let i of shared?[w]:[0,w]){
   trim(i,2.25,.334,.5,4.2,.68,granite,1,true)
   trim(i,.441,.4,.635,.582,.79,deep)
   trim(i,3.924,.48,.741,.345,.866,stone)
  }
  trim(x,4.343,.39,w,.657,.61,granite)
  if(mid){
   trim(x,4.07,.424,w,.098,.458,edge)
   trim(x,4.594,.43,w,.094,.448,stone)
   for(let i=0;i<4;i++)rect((i+.5)*w/4,4.338,.405,w/4-.16,.316,deep)
  }
  if(!laterArcade&&doors){
   trim(x,3.566,.22,w*.85,.56,.135,green)
   title('A HARRIS',x,3.562,.241,w*.688,.34,pale)
   rect(x-w*.249,3.413,.244,.059,.058,pale)
  }
 }
 function second(w,num,special,portal){
  const x=w/2,b=(w-.54)/num
  rect(x,6.96,.053,w,4.67,ivory)
  for(let i=0;i<num;i++){
   const t=.27+b*(i+.5),group=special&&Math.abs(i-num/2+.5)<=1
   const width=b*(special?(i===num/2-.5?.91:group?.59:.74):.745)
   panes(t,6.848,width,2.197,8+i)
   if(!group){
    arch(t,7.86,width/2+.164,.46,.38,.119)
    loop(t,7.86,.147,width*.5,.334,0,glass,0,PI,hi?12:5)
   }
   tracery(t,b,portal)
   if(mid){
    trim(t,portal?5.61:5.46,portal?.584:.377,b*.86,portal?.19:.39,.363,edge)
    line(t-b*.36,portal?5.5:5.25,t,portal?5.77:5.59,portal?.638:.392,.064,pale)
    line(t,portal?5.77:5.59,t+b*.36,portal?5.5:5.25,portal?.638:.392,.064,pale)

   }
   if(i>0)trim(t-b/2,6.904,.418,.18,3.251,.419,stone)
  }
  if(special){
   arch(x,7.825,1.49*b,.755,.528,.213)
   if(mid){
    loop(x,7.825,.144,1.38*b,.487,0,glass,0,PI,12)
    trim(x,8.485,.609,.232,.566,.38,stone)
     if(hi){
      const inner=(a,d)=>pos(x+(1.49*b-.213)*cos(a),7.825+.541*sin(a),d)
      for(let j=0;j<24;j++){
       const a=j*PI/24,c=(j+1)*PI/24
       face(inner(a,.152),inner(c,.152),inner(c,.393),inner(a,.393),j%2?edge:stone,.78)
      }
      for(let sign of [-1,1]){
       const q=x+sign*.493*b
       trim(q,7.417,.378,.163,1.751,.285,pale)
       trim(q,8.163,.501,.266,.094,.345,stone)
       fan(q,7.885,.491,.302,.302,5,white)
       leaf(x+sign*.143,8.428,.532,sign===1?.319:2.82,.383,.145,.063,stone)
      }
      flower(x,8.487,.631,.112,6,pale)
     }
   }
  }
  // Pointed miniature gables, tracery and projecting consoles.
  if(mid)for(let i=0;i<=num;i++){
   const t=.27+b*i
   returnRibs(t,b,portal)
   trim(t,portal?5.69:5.282,portal?.695:.561,.206,portal?.36:.678,.336,ivory)
   trim(t,portal?5.876:5.598,portal?.761:.607,.278,.102,.378,white)
   for(const s of [-1,1])line(t+s*.234,8.596,t,8.895,.636,.053,pale)
   if(hi){
    trim(t,8.19,.498,.138,.586,.211,stone)
    lathe(t,8.424,.433,[[0,.096],[.161,.132],[.368,0]],pale,6)
    if(!portal)for(let s of [-1,1]){
     line(t+s*.268,5.48,t,5.12,.591,.081,stone)
     loop(t+s*.107,5.034,.61,.1,.11,.041,pale,0,2*PI,7)
    }
   }
  }
  for(let y of (portal?[8.963]:[5.01,8.963])){
   trim(x,y,.482,w,.397,.492,stone)
   if(mid)trim(x,y+.193,.593,w,.093,.601,pale)
   if(hi)for(let j=0;j<Math.ceil(w/.51);j++){
    const t=(j+.5)*w/Math.ceil(w/.51)
    rect(t,y,.489,.346,.244,shadow)
    cusp(t,y,.498,.127)
   }
  }
 }
 mark('A. Harris • retail windows and granite lobby')
 for(const [path,counts] of faces){
  for(let j=0;j<counts.length;j++){
   const w=wall(path[j],path[j+1]),door=path===main&&j===lobby
   if(door)entrance(w)
   else shop(w,path===main?j===2:j===1,sharedPier(path,j))
   second(w,counts[j],door||counts[j]===5,door)
   if(hi&&j%2)yield
  }
  yield
 }

 // The mapped glass and iron canopy at 1503–05 is separate from the
 // granite office arch at 1509. Its hanging braces leave the walk clear.
 if(!laterArcade){
  mark('X03 • iron and glass')
  const q=rings.X03.p,w=wall(q[3],q[0]),h=rings.X03.h
  hood(w,h)
  trim(w/2,h,.04,w,.15,3.106,'526564',1,true)
  trim(w/2,h-.088,.127,w+.17,.298,.256,green,1,true)
  trim(w/2,h+.099,.164,w+.23,.096,.287,bronze,1,true)
  for(let s of [.107,.893]){
   const t=w*s
   for(let i of [-1,1]){
    const A=pos(t+i*.041,h+.02,.015),B=pos(t+i*.041,h+.02,-.046)
    face(A,B,pos(t+i*.041,5.17,-2.94),pos(t+i*.041,5.22,-2.87),iron)
   }
   face(pos(t-.045,h,.01),pos(t+.045,h,.01),pos(t+.045,5.22,-2.87),pos(t-.045,5.22,-2.87),bronze)
  }
  if(mid)for(let i=0;i<12;i++){
   const x=w*(i+.5)/12
   trim(x,h-.094,.026,.05,.071,3.01,bronze)
   loop(x,h-.204,.139,.203,.16,.036,gold,PI,2*PI,hi?12:6)
   if(hi)trim(x,h+.102,-.08,w/12-.054,.036,2.685,'748682')
  }
 }
 // Tall ribs continue through the spandrels. The intermediate pilasters
 // divide the paired sash. Use narrow B lights at the southwest corner.
 function shaft(w,num,j,shared){
  const x=w/2,b=(w-.52)/num
  rect(x,(lip+ledge)/2,.041,w,lip-ledge+.72,ivory)
  for(let k=0;k<num;k++){
   const t=.26+b*(k+.5),width=b*(num===5&&k%2?.466:.715)
   if(k){
    trim(t-b/2,32.062,.204,.144,45.46,.188,pale)
    if(hi)for(let s of [-1,1])rect(t-b/2+s*.091,32.08,.198,.032,45.42,shadow)
   }
   for(let i=0;i<13;i++){
    const y=ledge+(i+.5)*pitch
    panes(t,y,width,2.263,7*j+3*i+k)
    if(!i&&mid){
     for(let s of [-1,1])rect(t+s*(width*.5+.062),y,.217,.058,2.417,stone)
     if(hi){
      frame(t,y,.201,width+.202,2.484,.071,-.057,stone)
      rect(t,y-1.292,.263,width+.24,.055,shadow)
     }
    }
    if(mid){
     rect(t,y-1.543,.072,width+.115,.591,i%3===2?stone:'d7c8b6')
     if(hi&&i%3===2)for(let l=-1;l<=1;l++)
      rect(t+l*width*.305,y-1.525,.082,width*.22,.488,shadow,.991)
    }
   }
  }
  for(let y of [ledge,ledge+3*pitch,ledge+6*pitch,ledge+9*pitch,ledge+12*pitch]){
   trim(x,y,.249,w,.168,.239,stone)
   if(mid)trim(x,y+.087,.32,w,.073,.337,pale)
  }
  for(let s of shared?[w]:[0,w]){
   trim(s,31.903,.393,.394,45.59,.391,ivory)
   if(mid)trim(s,31.903,.475,.222,45.598,.29,pale)
   if(hi)rect(s,31.903,.487,.057,45.598,stone)
   trim(s,8.942,.68,.425,1.043,.741,stone)
   if(mid)lathe(s,9.374,.54,[[0,.21],[.14,.176],[.23,.225],[.621,.076],[.763,0]],stone,6)
  }
 }
 function pin(t,y,large){
  const k=large?1:.59
  trim(t,y-.45,.455,.536*k,2.08,.85,ivory,1,true)
  lathe(t,y,.112,[[0,.452*k],[.42*k,.536*k],[.91*k,.279*k],[2.685*k,.205*k],[2.84*k,.295*k],[3.61*k,0]],stone,hi?8:4)
  if(hi){
   for(let j=0;j<4;j++){
    const angle=j*PI/2
    lathe(t+.317*k*cos(angle),y+.269*k,.112+.317*k*sin(angle),[[0,.109*k],[.156*k,.154*k],[.52*k,.102*k],[.758*k,0]],pale,5)
   }
  }
  if(mid)for(let side of [-1,1]){
   trim(t+side*.196*k,y+1.388*k,.357*k,.07*k,2.428*k,.326*k,pale)
   line(t,y+2.86*k,t+side*.377*k,y+3.173*k,.196,.089*k,stone)
  }
 }
 function crown(w,num,cornerBay,first,last,shared){
  const x=w/2,b=(w-.52)/num,H=cornerBay?top:lower
  rect(x,(lip+H)/2,.046,w,H-lip,ivory)
  trim(x,lip,.618,w,.583,.668,stone)
  trim(x,lip+.327,.784,w,.136,.793,pale)
  for(let k=0;k<num;k++){
   const t=.26+b*(k+.5),width=b*(num===5&&k%2?.482:.717)
   panes(t,56.48,width,1.976,k+2)
   arch(t,57.407,width/2+.156,.452,.341,.128)
   if(mid){
    trim(t,lip-.329,.523,.19,.62,.47,edge)
    trim(t,lip-.221,.672,.216,.209,.41,stone)
   }
   if(cornerBay){
    if(mid){
     arch(t,61.271,width/2+.128,.481,.333,.098)
     for(let y of [58.52,62.485]){
      trim(t,y,.272,b-.178,.619,.273,stone)
      rect(t,y,.28,width*.87,.485,shadow)
      quatrefoil(t,y,.29,.216)
     }
    }
    panes(t,60.22,width,2.244,4+k)
    rect(t,64.36,.15,width,2.37,deep)
    for(let j=0;j<(mid?6:3);j++)rect(t,63.44+j*(mid?.347:.698),.186,width,.108,shadow)
   }
   const y=H-1.378
   trim(t,y,.182,width,.977,.181,shadow)
   if(mid){
    arch(t,y+.29,width/2+.048,.5,.312,.117)
    quatrefoil(t,y,.213,.292)
    trim(t,y-1.001,.341,b-.055,.213,.35,stone)
    if(hi)for(let s of [-1,1])line(t+s*width*.41,y-.52,t,y+.272,.26,.058,pale)
   }
   trim(t,H-.043,.364,b*.75,.312,.595,stone,1,true)
   if(mid){
    const r=width*.421
    for(let s of [-1,1]){
     line(t+s*r,H-.12,t,H+.221,.415,.095,ivory)
     line(t+s*r,y-.523,t,y+.187,.261,.052,pale)
    }
    trim(t,H+.204,.434,.124,.229,.339,pale,1,true)
    trim(t,H-.407,.264,b-.04,.185,.325,pale)
   }
   if(k){
    const q=t-b/2
    trim(q,(lip+H)/2,.377,.22,H-lip,.395,ivory)
    if(hi)trim(q,(lip+H)/2,.469,.099,H-lip,.269,pale)
    if(cornerBay&&k!==2&&k!==3)pin(q,H-.33,false)
   }
  }
  for(const t of [0,w]){
   if(t||!shared)trim(t,(lip+H)/2,.481,.57,H-lip,.547,ivory)
   const inward=t===0?1:-1
   line(t+inward*.64,lip-.858,t,lip+.915,.811,.181,stone)
   if(mid)line(t+inward*.49,lip-.932,t,lip+.555,.822,.061,edge)
   if(mid){
    if(t||!shared)trim(t,(lip+H)/2,.577,.209,H-lip,.311,pale)
    if(t||!shared)trim(t,lip,.894,.283,.63,.49,stone)
   }
  }
  if(first)pin(0,H-.073,true)
  if(last)pin(w,H-.073,true)
 }
 for(const [path,counts] of faces){
  mark(path===main?'Main • six bays':'Akard • four bays')
  for(let j=0;j<counts.length;j++){
   const w=wall(path[j],path[j+1]),n=counts[j]
   const shared=sharedPier(path,j)
   shaft(w,n,j,shared)
   crown(w,n,n===5,path!==main||j!==1,path===main&&(j===0||j===counts.length-1),shared&&n!==5&&counts[j-1]!==5)
   if(hi||j%2===1)yield
  }
 }
 mark('Face brick • east, north and light court')
 function returnWall(A,B,n,start=store,H=lower){
  const w=wall(A,B)
  rect(w/2,(H+start)/2,.024,w,H-start,buff,.972,-2)
  for(let j=0;j<14;j++){
   const y=ledge+(j+.5)*pitch
   if(y-1.04<start||y+1.04>H)continue
   for(let i=0;i<n;i++)panes((i+.5)*w/n,y,1.076,1.994,j*2+i,true)
  }
  if(H>lip)course(w,lip,.297,.19)
  course(w,H-.126,.269,.166)
 }
 returnWall(body[7],body[9],12,18.288)
 returnWall(body[9],body[10],3,9.52)
 returnWall(rear[2],rear[3],6,9.52)
 yield
 returnWall(rear[0],rear[2],6)
 returnWall(rear[14],rear[0],5)
 returnWall(rear[13],rear[14],4)
 returnWall(rear[11],rear[12],1,9.52)
 returnWall(rear[12],rear[13],2,19.507)
 // Only a short edge of the six-storey return rises above the shop roof.
 const north=rings.R04.p
 for(const [i,j] of [[0,1],[1,3],[3,4],[4,0]])
  course(wall(north[i],north[j]),rings.R04.h-.117,.205)
 // The survey retains the low infill in the U, including its taller
 // northern edge. No new occupiable floor is inferred from the boiler note.
 const cap=rings.P11
 for(const [a,b,n] of [[0,1,8],[1,2,2],[2,3,8],[3,0,2]]){
  const w=wall(cap.p[a],cap.p[b])
  rect(w/2,(lower+cap.h)/2,.052,w,cap.h-lower,stone)
  for(let i=0;i<n;i++){
   let x=(i+.5)*w/n
   rect(x,62.466,.092,.841,1.369,shade)
   if(mid)for(let j=-3;j<=3;j++)rect(x,62.466+j*.164,.112,.793,.07,bronze)
  }
  course(w,cap.h-.091,.184)
 }
 for(const [a,b] of [[1,2],[2,3]]){
  const w=wall(corner[a],corner[b])
  rect(w/2,(lower+top)/2,.032,w,top-lower,ivory)
  for(let j=0;j<4;j++){
   const t=(j+.5)*w/4
   panes(t,64.36,1.037,2.44,j+3)
   trim(t,top-.149,.31,1.4,.38,.49,stone,1,true)
  }
  course(w,top-.49,.299)
  if(a===1)pin(w,top-.073,true)
 }
 return finish()
}
