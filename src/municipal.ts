// C12-P01. D08 survey outline, D209 pp. 5–6 and southwest photograph.
// Heights, setbacks within the bays and relief are fitted estimates in metres.
function municipalFrame(){
 const p=SECTIONS.C12.find(r=>r.id==='C12-P01').p.map(([x,z])=>metres({x,z}))
 return [5,0,10].map(i=>{
  const a=p[i],b=p[i+1],w=Math.hypot(b.x-a.x,b.z-a.z),main=i===5
  return {i,a,w,u:(b.x-a.x)/w,v:(b.z-a.z)/w,main,span:main?(w-1.98)/9:4.06,half:main?6.54:2.28}
 })
}
let cityHallPlan
// The low podium runs behind each stair cheek. Keep it solid beside the
// stairs and share the same walking surface between avatar and both cameras.
function municipalFoot(p){
 if(p.x<1066||p.x>1083||p.z<10||p.z>80)return 0
 const {x,z}=metres(p)
 cityHallPlan??=municipalFrame()
 for(const {a,u,v,w,main,span,half} of cityHallPlan){
  const dx=x-a.x,dz=z-a.z,d=dx*v-dz*u,t=Math.abs(dx*u+dz*v-w/2)
  if(d<-.15||d>6.84||t>w/2+.2)continue
  if(d<.61||t>=half-.23&&(t<=half+.77||d<2.37&&t<(main?w/2:3.6)))return -1
  if(t>half)continue
  if(d<2.19&&Math.abs(t-span/2)<.97)return -1
  return Math.min(2.4,Math.max(0,(6.6-d)*2.4/4.44))
 }
 return 0
}
function* buildMunicipal(level){
 const m=landmarkMesh(level,SECTIONS.C12,id=>id==='C12-P01',[9000,37000,120000][level])
 const {hi,mid,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,title,finish}=m
 const street=streetCarving(m),{flower,leaf,scroll,fan}=street,{PI,cos,sin}=Math
 const p=rings.P01.p,plan=cityHallPlan??=municipalFrame()
 const lime='d6cbbb',pale='eee3cf',shadow='938674',joint='ab9d8a',granite='99938a',base='777471',wood='463a32',iron='2c3132',glass='344756',ink='20262d',brass='af824b',gold='e1bd7b',copper='39635b',green='497263'
 const sides=[-1,1],circ=PI*2,steps=hi?18:mid?10:6
 function sash(x,y,b,h,n=3,rows=3,d=.09){
  rect(x,y,d-.042,b+.22,h+.24,ink)
  rect(x,y,d,b,h,glass,1,-3)
  if(!mid){
   line(x,y-h/2,x,y+h/2,d+.028,.087,wood)
   return
  }
  for(const s of sides){
   trim(x+s*(b/2+.083),y,d+.11,.158,h+.24,.22,lime)
   rect(x+s*(b/2+.018),y,d+.04,.057,h+.09,wood)
  }
  trim(x,y-h/2-.093,d+.195,b+.48,.144,.29,pale)
  for(let j=1;j<n;j++)rect(x+b*(j/n-.5),y,d+.036,.078,h,wood)
  for(let j=1;j<rows;j++)rect(x,y+h*(j/rows-.5),d+.043,b,j===rows-1?.087:.041,wood)
  if(hi){
   for(let j=0;j<n;j++)rect(x+b*((j+.5)/n-.5),y,d+.024,.025,h,wood)
   rect(x,y+h/2-.065,d+.013,b,.13,ink,.88)
   trim(x,y+h/2+.096,d+.105,b+.334,.18,.2,lime)
   rect(x,y-h/2-.212,.036,b+.33,.083,shadow)
  }
 }
 // Relief on the three street fronts. Oval bosses, curled brackets and
 // descending leaf sprays are inferred from the surviving carved panels.
 function shield(x,y,d,r){
  loop(x,y,d,r*.82,r,0,shadow,0,circ,steps)
  loop(x,y,d+.061,r*.79,r*.97,r*.16,pale,0,circ,steps,.084)
  if(!mid)return
  loop(x,y,d+.079,r*.535,r*.74,0,lime,0,circ,steps)
  for(const s of sides){
   scroll(x+s*r*.91,y+r*.55,d+.096,r*.406,s,pale,-1.7)
   if(hi){
    scroll(x+s*r*.62,y-r*.69,d+.11,r*.33,s,lime,.38)
    for(let j=0;j<6;j++)leaf(x+s*r*(1.03+.25*sin(j*.74)),y+r*(.38-j*.16),d+.058,-1.57+s*(.94-j*.29),.47*r,.25*r,.113,pale)
   }
  }
  fan(x,y+r*.79,d+.112,1.21*r,r*.61,7,pale)
  if(hi){
   flower(x,y,d+.097,r*.411,8,lime)
   for(const s of sides){
    scroll(x+s*r*1.07,y+r*.537,d+.146,r*.38,s,joint,-1.84,.27)
    for(let j=0;j<4;j++)leaf(x+s*(1.04+.238*j)*r,y+(.23-.21*sin(j*1.03))*r,d+.091,PI/2-s*(.451+.18*j),r*.53,r*.266,r*.157,pale)
   }
  }
 }
 function column(x){
  const d=1.111
  trim(x,2.697,d+.717,1.434,.294,1.434,lime,1,true)
  lathe(x,2.84,d,hi?[[0,.69],[.085,.695],[.137,.574],[.21,.555],[.268,.618],[.326,.598],[.36,.534],[.477,.511]]:[[0,.69],[.21,.61],[.46,.511]],pale,steps)
  lathe(x,3.29,d,[[0,.514],[3.3,.512],[10.83,.436]],lime,hi?32:mid?16:8)
  lathe(x,14.11,d,mid?[[0,.435],[.065,.5],[.139,.5],[.17,.439],[.61,.501],[1.05,.638],[1.124,.708],[1.197,.683]]:[[0,.445],[1.197,.703]],joint,steps)
  trim(x,15.395,d+.729,1.458,.2,1.458,pale,1,true)
  if(!mid)return
  // Two staggered ranks of folded acanthus wrap the bell. The tips turn
  // outward beneath paired volutes on all four faces of the abacus.
  for(let j=0;j<(hi?2:1);j++)for(let i=0;i<8;i++){
   const t=(i+j*.5)*PI/4
   const q=(a,y,r)=>pos(x+r*cos(t)-a*sin(t),14.24+y+.278*j,d+r*sin(t)+a*cos(t))
   const A=q(0,0,.46),B=q(0,.34,.655),C=q(0,.576,.712),D=q(0,.508,.746)
   for(const s of sides){
    const E=q(.181*s,.24,.52),F=q(.14*s,.45,.621)
    face(A,B,E,null,lime,s<0?.74:.92);face(E,B,F,null,lime)
    face(B,F,C,null,pale,.93);face(C,F,D,null,pale,.76)
    if(hi)for(let k=0;k<3;k++){
     const h=.12*k+.056
     face(q(s*.08,h,.55+k*.042),q(s*.229,h+.154,.6+k*.044),q(s*.105,h+.137,.626+k*.044),null,pale)
    }
   }
  }
  for(const s of sides){
   scroll(x+s*.548,15.108,d+.668,.187,s,pale,-1.88,.33)
   if(hi)for(const a of sides){
    const X=x+s*.546,Z=d+a*.548
    lathe(X,14.95,Z,[[0,.086],[.167,.203],[.256,.148],[.36,.135]],pale,8)
   }
  }
  if(hi)for(const s of sides){
   // Rolled corner stems and leaf veins stand clear of the capital core.
   for(const a of sides){
    const X=x+s*.527,Y=15.082,Z=d+a*.575
    const at=t=>[X+s*.184*(1-.124*t)*cos(t-1.32),Y+.178*(1-.124*t)*sin(t-1.32),Z+a*.189]
    for(let j=0;j<14;j++)street.segment(at(.477*j),at(.477*(j+1)),.046-.0016*j,.044-.0016*j,pale,5)
   }
   fan(x+s*.292,14.59,d+.582,.494,.484,7,pale)
   leaf(x+s*.268,14.426,d+.568,PI/2-s*.644,.516,.142,.129,lime)
  }
  if(hi)flower(x,15.164,d+.696,.158,8,pale)
 }
 function door(x){
  rect(x,4.37,.076,2.72,3.74,ink)
  trim(x,2.55,.485,2.78,.066,.49,granite)
  for(const s of sides){
   const X=x+s*.567
   trim(x+s*1.303,4.415,.352,.265,3.75,.366,lime)
   rect(X,4.361,.127,1.112,3.536,brass,1,-5)
   rect(X,4.368,.148,.857,1.987,glass,.72,-3)
   if(!mid)continue
   rect(X,3.007,.161,.848,.511,wood)
   rect(X,3.007,.176,.746,.434,brass)
   for(const a of sides){
    trim(X+a*.478,4.362,.19,.065,3.48,.07,gold)
    rect(X+a*.143,4.397,.176,.032,1.93,brass)
   }
   for(let j=0;j<4;j++)rect(X,3.71+.426*j,.184,.896,.036,gold)
   trim(X,3.55,.219,1.018,.078,.091,gold)
   trim(X,5.43,.203,1.067,.105,.078,gold)
   rect(X,5.763,.152,.893,.49,glass,.68,-3)
   trim(x+s*.148,3.84,.256,.053,.58,.088,gold)
   if(hi){
    for(let j=-2;j<=2;j++)flower(X+j*.168,5.77,.188,.086,5,gold)
    for(const a of sides)loop(x+s*.15,3.84+a*.29,.251,.085,.085,0,brass,0,circ,9)
    trim(x+s*1.139,4.4,.274,.069,3.687,.214,pale)
    trim(x+s*1.21,6.316,.496,.33,.418,.48,pale)
    scroll(x+s*1.207,6.307,.505,.142,s,shadow)
   }
  }
  trim(x,6.286,.362,2.87,.299,.396,lime)
  trim(x,6.6,.552,3.136,.174,.572,pale)
  shield(x,6.563,.563,.524)
 }

 function pediment(x,curve){
  trim(x,6.419,.284,2.777,.147,.31,pale)
  if(curve){
   loop(x,6.483,.163,1.31,.572,0,joint,0,PI,steps)
   loop(x,6.486,.376,1.395,.656,.126,pale,0,PI,steps,.31)
  }else{
   face(pos(x-1.34,6.48,.166),pos(x+1.34,6.48,.166),pos(x,7.094,.166),null,lime,.85)
   for(const s of sides){
    line(x+s*1.418,6.49,x,7.131,.396,.145,pale)
    face(pos(x+s*1.418,6.49,.395),pos(x,7.131,.395),pos(x,7.131,0),pos(x+s*1.418,6.49,0),lime)
   }
  }
  if(hi)for(const s of sides){
   trim(x+s*1.111,6.211,.35,.217,.306,.376,lime)
   scroll(x+s*1.111,6.235,.357,.093,s,shadow)
  }
 }
 function arch(x,r,entry=false){
  const y=9.012
  rect(x,y-1.073,.072,r*2,2.157,glass,.85,-3)
  loop(x,y,.076,r,r,0,glass,0,PI,steps)
  loop(x,y,.214,r+.306,r+.306,.312,lime,0,PI,steps,.218)
  for(const s of sides){
   trim(x+s*(r+.132),y-1.069,.185,.247,2.147,.194,lime)
   rect(x+s*r*.412,y-1.059,.109,.105,2.132,wood)
  }
  rect(x,y,.128,r*2,.108,wood)
  if(mid){
   loop(x,y,.146,r,r,.092,wood,0,PI,steps)
   for(let j=-2;j<=2;j++){
    const h=r*Math.sqrt(1-(j*.34)**2)
    rect(x+j*.34*r,y+h*.5-1.066,.117,.042,2.124+h,wood)
   }
   for(let j=1;j<12;j++){
    const t=j*PI/12
    line(x+r*cos(t),y+r*sin(t),x+(r+.35)*cos(t),y+(r+.35)*sin(t),.226,.024,joint)
   }
   trim(x,y+r+.155,.299,.319,.436,.319,pale)
  }
  if(entry){
   trim(x,7.277,.106,r*2,.998,.116,lime)
   return
  }
  trim(x,7.259,.213,r*2+.49,1.316,.24,lime)
  for(const h of [6.607,7.902])trim(x,h,.297,r*2+.65,.124,.328,pale)
  shield(x,7.223,.303,.481)
  sash(x,4.713,2*r,3.348,3,3)
  for(const s of sides){
   const X=x+s*(r-.173)
   lathe(X,2.886,.256,[[0,.212],[.226,.154],[3.243,.133],[3.457,.206]],lime,hi?12:7)
   trim(X,6.438,.504,.491,.19,.488,pale,1,true)
   if(hi)for(let j=0;j<5;j++)leaf(x+s*(.631+.171*j),7.282-.12*sin(.77*j),.252,s>0?.64:2.502,.285,.181,.109,pale)
  }
 }
 function stair(w,half,main){
  const x=w/2
  trim(x,1.344,2.151,main?w:6.738,2.41,2.164,lime,1,true)
  trim(x,2.397,2.172,main?w+.09:6.819,.306,2.193,pale,1,true)
  const size=main?w:6.738
  trim(x,.453,2.19,size+.094,.612,.217,base)
  trim(x,.754,2.212,size+.123,.106,.201,granite)
  if(hi){
   for(let k=0;k<3;k++){
    rect(x,.848+.466*k,2.155,size,.014,joint)
    for(let X=x-size*.5+1.14-.553*(k%2);X<x+size*.5;X+=1.19)rect(X,1.081+.466*k,2.156,.014,.466,joint)
   }
  }
  const n=15
  for(let j=0;j<n;j++){
   const d=6.6-4.44*j/n,h=.31+(2.4*j/n)
   rect(x,h-.082,d,half*2,.164,granite,.78)
   face(pos(x-half,h,d),pos(x+half,h,d),pos(x+half,h,d-.301),pos(x-half,h,d-.301),granite,1.18)
   if(hi)rect(x,h-.026,d+.006,half*2,.046,lime)
  }
  for(const s of sides){
   const a=x+s*(half+.277)
   trim(a,.606,6.669,.662,.924,.737,granite,1,true)
   trim(a,1.084,6.71,.736,.127,.824,lime,1,true)
   for(const t of sides){
    const X=a+t*.278
    face(pos(X,.15,6.423),pos(X,.15,1.9),pos(X,3.347,1.9),pos(X,.94,6.423),lime,t<0?.76:.9)
    const cap=(d,h)=>pos(a+t*.343,h,d)
    face(cap(6.423,.915),cap(1.9,3.315),cap(1.9,3.485),cap(6.423,1.085),pale)
   }
   face(pos(a-.343,1.085,6.423),pos(a+.343,1.085,6.423),pos(a+.343,3.485,1.9),pos(a-.343,3.485,1.9),pale)
   trim(a,1.726,2.217,.68,3.169,.68,lime,1,true)
   trim(a,3.33,2.24,.736,.166,.737,pale,1,true)
   if(main){
    // Cluster lamps at the top of the principal stair.
    lathe(a,3.39,1.886,[[0,.213],[.19,.148],[.34,.09],[1.551,.071],[1.707,.186],[1.883,.072],[2.051,.068]],iron,steps)
    for(const k of [-1,0,1]){
     const X=a+k*.307,H=k?5.267:5.573
     if(k)line(a,4.912,X,H-.117,1.894,.093,iron)
     lathe(X,H-.149,1.886,[[-.075,.054],[.027,.107],[.154,.157],[.245,.128],[.302,0]],pale,hi?10:6)
    }
   }
  }
 }
 mark('Indiana limestone and Texas granite')
 // Miter the belts at each return, including the small offsets at Main.
 const rim=(i,d,y)=>{
  const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length]
  const norm=(A,B)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]);return [(B[1]-A[1])/l,(A[0]-B[0])/l]}
  const [u,v]=norm(a,b),[U,V]=norm(b,c),s=d/(1+u*U+v*V)
  return [b[0]+s*(u+U),y,b[1]+s*(v+V)]
 }
 for(let i=0;i<p.length;i++){
  const j=(i+1)%p.length,w=wall(p[i],p[j]),rear=i>=13&&i<=15
  rect(w/2,10.42,0,w,20.84,lime,1,-6)
  if(rear)rect(w/2,5.504,.016,w,10.99,'955e44',1,-2)
  rect(w/2,.6,.024,w,1.2,base)
  if(hi&&w>3){
   for(let k=0;k<24;k++){
    const y=.491+.643*k
    if(rear&&y<11)continue
    rect(w/2,y,.029,w,.013,joint)
    for(let x=.774+.73*(k%2);x<w;x+=1.532)rect(x,y+.321,.03,.012,.639,joint)
   }
  }
  function belt(y,h,d,col){
   const l=y-h/2,r=y+h/2
   face(rim(i,d,l),rim(j,d,l),rim(j,d,r),rim(i,d,r),col)
   face(rim(i,0,l),rim(j,0,l),rim(j,d,l),rim(i,d,l),col,.59)
   face(rim(i,d,r),rim(j,d,r),rim(j,0,r),rim(i,0,r),col,1.07)
  }
  belt(2.442,.218,.253,granite)
  belt(15.728,.368,.347,lime)
  belt(17.637,.327,.818,pale)
  belt(20.709,.271,.369,pale)
  if(mid){
   belt(.322,.254,.116,granite)
   belt(16.972,.158,.451,pale)
   belt(17.407,.146,.684,lime)
   belt(17.944,.143,.49,shadow)
   belt(18.31,.24,.304,pale)
   belt(20.444,.107,.247,joint)
  }
 }
 yield
 for(const {i,w,span,main,half} of plan){
  const x=w/2,n=main?9:1
  wall(p[i],p[i+1])
  mark(main?'Harwood entrance court':i===0?'Main portal':'Commerce portal')
  stair(w,half,main)
  for(let j=0;j<n;j++){
   const X=x+(j-(n-1)/2)*span
   if(Math.abs(X-x)>span*1.7){
    // Recessed basement lights below the colonnade, behind the stair cheeks.
    rect(X,1.325,2.158,2.504,1.153,shadow)
    rect(X,1.281,2.171,2.252,.969,glass,.67,-3)
    if(mid){
     trim(X,1.95,2.266,2.694,.16,.127,granite)
     trim(X,.739,2.281,2.659,.176,.144,granite)
     for(let k=-4;k<=4;k++)rect(X+k*.224,1.282,2.194,k%3?.034:.065,.983,iron)
     rect(X,1.266,2.198,2.341,.063,iron)
    }
   }
   if(Math.abs(X-x)<span*1.4)door(X)
   else{sash(X,4.666,2.049,2.959);pediment(X,j%2===0)}
   if(main)sash(X,9.216,2.05,2.892)
   else arch(X,1.545,true)
   sash(X,13.569,2.148,2.562)
   if(hi)trim(X,11.418,.106,2.295,.465,.114,lime)
  }
  mark(main?'Ten Corinthian columns':'Paired Corinthian columns')
  for(let j=0;j<=n;j++)column(x+(j-n/2)*span)
  const W=main?w+.28:6.507
  trim(x,16.307,1.895,W,1.652,1.911,lime,1,true)
  trim(x,15.624,2.013,W+.124,.205,2.022,pale)
  trim(x,17.58,2.39,W+.584,.453,2.422,pale,1,true)
  trim(x,17.182,2.111,W+.28,.388,2.132,shadow)
  if(main){
   title('MUNICIPAL BUILDING',x,16.381,1.919,10.803,.569,shadow)
   if(hi)title('MUNICIPAL BUILDING',x-.017,16.402,1.927,10.803,.569,'716456')
  }
  for(const s of sides){
   if(!main){
    trim(x+s*2.14,8.973,.401,1.271,12.884,.408,lime)
    trim(x+s*2.14,15.187,.56,1.457,.641,.569,pale)
   }
   for(let k=0;k<(main?3:1);k++)loop(x+s*(main?7.674+3.75*k:2.383),16.36,1.961,.314,.314,.075,pale,0,circ,steps,.082)
  }
  yield
 }

 mark('Arched office windows and medallions')
 for(const i of [3,7,8,12,16,2]){
  const w=wall(p[i],p[i+1]),x=w/2
  arch(x,Math.min(1.736,w*.262))
  sash(x,13.511,3.264,2.116,4,2)
  sash(x,1.574,3.06,.941,4,2)
 }
 mark('East service elevation')
 for(const i of [13,14,15]){
  const w=wall(p[i],p[i+1]),n=i===14?3:5
  for(let j=0;j<n;j++)for(const y of [4.668,9.174,13.491,19.418]){
   if(i===13&&y<6)continue
   sash(w*(j+.5)/n,y,1.73,y>18?1.485:2.415,2,3)
  }
 }
 yield
 mark('Double dentils, modillions and balusters')
 for(const i of [3,5,7,8,10,12,16,0,2]){
  const w=wall(p[i],p[i+1]),west=i===5,side=i===10||i===0
  function teeth(x,W,d){
   if(!mid)return
   const n=Math.round(W/.72)
   for(let j=0;j<n;j++){
    const X=x+((j+.5)/n-.5)*W
    trim(X,17.248,d+.134,.266,.249,.412,lime)
    if(hi)for(const s of sides)trim(X+s*.162,16.91,d-.116,.119,.154,.221,pale)
   }
  }
  if(side){
   teeth(w/2,6.45,2.117)
   for(const s of sides)teeth(w/2+s*(w+6.48)/4,(w-6.48)/2,.524)
  }else teeth(w/2,w,west?2.117:.524)
  if(west){
   trim(w/2,18.276,1.938,w,.992,1.96,lime,1,true)
   trim(w/2,19.411,1.581,w,1.684,1.602,'615e56',1,true)
   for(const t of sides)trim(w/2+t*(w/2-.313),19.411,1.931,.651,1.784,1.946,lime,1,true)
   trim(w/2,20.337,1.989,w+.227,.237,1.375,pale,1,true)
   for(let j=0;j<10;j++){
    const x=.99+j*(w-1.98)/9
    trim(x,19.431,2.024,.859,1.697,.78,lime,1,true)
    if(j===9)continue
    for(let k=0;k<6;k++){
     const X=x+.689+k*.464
     if(hi)lathe(X,18.75,1.791,[[0,.177],[.127,.168],[.195,.105],[.398,.178],[.548,.167],[.957,.088],[1.084,.146],[1.202,.099],[1.406,.174],[1.478,.161]],lime,7)
     else trim(X,19.496,1.938,.225,1.486,.361,lime)
    }
   }
   trim(w/2,18.799,1.993,w,.219,1.44,pale)
  }else{
   for(const s of (side?sides:[0])){
    const x=w/2+s*w*.326
    sash(x,19.415,side?2.66:3.321,1.629,4,2,.145)
    for(const t of sides){
     const X=x+t*(side?1.693:2.131)
     trim(X,19.41,.284,.333,1.93,.296,lime)
     if(hi)for(let k=0;k<7;k++)leaf(X,18.784+.197*k,.291,1.57,.233,.203,.097,pale)
    }
   }
  }
  if(side||i===3||i===7){
   if(side)sash(w/2,19.4,3.139,1.624,4,2)
   trim(w/2,21.012,.415,5.523,.394,.435,lime)
   shield(w/2,21.625,.474,.928)
   for(const s of sides){
    loop(w/2+s*1.623,21.184,.323,1.076,.622,0,lime,0,PI,steps,.33)
    if(mid)scroll(w/2+s*1.639,21.406,.368,.396,s,shadow,-1.18)
    if(hi)fan(w/2+s*1.265,21.225,.417,1.36,.761,9,pale)
   }
  }
 }
 yield
 mark('Glazed tile mansard, round vents and copper coping')
 // Closed hip corners connect the stepped wall heads to a continuous roof.
 const lower=[[1250.93,67.131],[1250.93,18.59],[1275.85,18.59],[1275.85,67.131]]
 const upper=lower.map(([x,z],j)=>[x+(j<2?1.514:-1.514),z+(j===0||j===3?-1.514:1.514)])
 const at=([x,z],y)=>[x,y,z]
 face(...upper.map(q=>at(q,24.682)),'706e63')
 for(let i=0;i<p.length;i++)face(at(p[i],20.84),at(p[(i+1)%p.length],20.84),[1263,20.84,42],null,'7a7368')
 for(let i=0;i<4;i++){
  const w=wall(lower[i],lower[(i+1)%4])
  const bands=hi?19:mid?10:1
  for(let k=0;k<bands;k++){
   const a=k/bands,b=(k+1)/bands
   const q=(v,t,d=0)=>pos(v?w-t*1.514:t*1.514,20.767+3.773*t,d-t*1.514)
   face(q(0,a),q(1,a),q(1,b),q(0,b),green,k%2?.93:1)
   if(hi){
    face(q(0,a,.019),q(1,a,.019),q(1,a+.008,.019),q(0,a+.008,.019),copper,.75)
    for(let x=1.514*b+.396*(k%2);x<w-1.514*b-.06;x+=.773)
     face(pos(x,20.767+3.773*a,.01-1.514*a),pos(x+.024,20.767+3.773*a,.01-1.514*a),pos(x+.024,20.767+3.773*b,.01-1.514*b),pos(x,20.767+3.773*b,.01-1.514*b),copper)
   }
  }
  for(let j=0;j<(i%2?2:5);j++){
   const x=w*(j+.5)/(i%2?2:5)
   loop(x,22.555,-.394,.541,.541,0,ink,0,circ,steps)
   loop(x,22.555,-.344,.616,.616,.126,copper,0,circ,steps,.707)
   if(mid)for(let k=-2;k<=2;k++)rect(x,22.555+k*.153,-.363,.827-.078*Math.abs(k),.052,iron)
  }
  const W=wall(upper[i],upper[(i+1)%4])
  trim(W/2,24.54,.205,W+.41,.294,.434,copper,.91,true)
  const n=Math.round(W/.537)
  for(let j=0;j<n;j++){
   const x=W*(j+.5)/n
   loop(x,24.667,.094,.176,.327,0,copper,0,PI,hi?7:3)
   if(hi){
    loop(x,24.594,.235,.116,.117,.044,green,0,circ,8)
    leaf(x+.264,24.443,.224,PI/2,.222,.136,.049,green)
   }
  }
 }
 return finish()
}
