// Adolphus 03 • Dallas block 70. D08 sheet 7, D48 item 12, D19.
// The building has a separate draw call. Survey coordinates are projected ONCE.
// Styling uses real metres including relief depths. All three budgets share the
// same surveyed rings, setbacks, floors and collision layer.
function adolphusPart(id){
 return /^C8-(P(09|10|11|1[6-9]|2[0-3])|R(10|2[0-4]|27)|X0[2-4])$/.test(id)
}
function* buildAdolphus(level,comparison=null){
 const hi=level===2, mid=level>=1
 const stone='d6c6b3',pale='eddfc8',edge='b4a18e',sand='c1aa8e',deep='756253',red='794835',
   rose='86594c',grape='4a2927',brick='673c31',mortar='8a6050',iron='382f2c',bronze='4e594d',
   patina='57796e',slate='53616a',gold='d3a766',shade='29252a',glass='3b4851',night='232c33'
 const {sin,cos,PI,sqrt}=Math
 const cache=new Map(), parts=[], rings={}
 let size=[12500,38000,160000][level]*9,n=0
 let p=new Float32Array(size),c=new Float32Array(size),uv=new Float32Array(size/3*2)
 function reserve(){
  if(n+18<=p.length)return
  function grow(a){let b=new Float32Array(a.length*2);b.set(a);return b}
  p=grow(p);c=grow(c);uv=grow(uv)
 }
 function mark(name){parts.push([name,n/9])}
 function point([x,z]){const a=metres({x,z});return [a.x,a.z]}
 for(const r of SECTIONS.C8)if(adolphusPart(r.id))rings[r.id.slice(3)]={...r,p:r.p.map(point)}
 let a=0,b=0,u=1,v=0,key=1
 function wall(A,B){
  a=A[0];b=A[1]
  let w=Math.hypot(B[0]-a,B[1]-b)
  u=(B[0]-a)/w;v=(B[1]-b)/w;key=.97+.02*u-.012*v
  return w
 }
 const pos=(x,y,d)=>[a+x*u+d*v,y,b+x*v-d*u]
 function face(A,B,C,D,col,k=1,tex=-1){
  if(tex===-1){
   if(col===bronze||col===gold)tex=-5
   if(col===stone||col===pale||col===sand)tex=-6
   if(col===glass)tex=-3
  }
  reserve()
  let t=cache.get(col)
  if(!t){let h=parseInt(col,16);t=[(h>>16)/255,((h>>8)&255)/255,(h&255)/255];cache.set(col,t)}
  const r=t[0]*k,g=t[1]*k,l=t[2]*k
  function add(pt){
   let j=n/3*2
   p[n]=pt[0];c[n++]=r;p[n]=pt[1];c[n++]=g;p[n]=pt[2];c[n++]=l
   uv[j]=tex;uv[j+1]=-1
  }
  add(A);add(B);add(C)
  if(D){add(A);add(C);add(D)}
 }
 function rect(x,y,d,w,h,color,k=1,tex=-1){
  const x0=x-w*.5,x1=x+w*.5,y0=y-h*.5,y1=y+h*.5
  face(pos(x0,y0,d),pos(x1,y0,d),pos(x1,y1,d),pos(x0,y1,d),color,k*key,tex)
 }
 // Open-backed architectural trim, capped where exposed.
 function trim(x,y,d,w,h,t,color,k=1,back=false){
  if(!mid&&!back&&t<.43){rect(x,y,d,w,h,color,k);return}
  const l=x-w/2,r=x+w/2,f=y-h/2,e=y+h/2,s=d-t
  const A=pos(l,f,d),B=pos(r,f,d),C=pos(r,e,d),D=pos(l,e,d),E=pos(l,f,s),F=pos(r,f,s),G=pos(r,e,s),H=pos(l,e,s)
  face(A,B,C,D,color,k*key);face(B,F,G,C,color,k*.73);face(E,A,D,H,color,k*.88)
  face(D,C,G,H,color,k*1.065);face(E,F,B,A,color,k*.55)
  if(back)face(F,E,H,G,color,k*.74)
 }
 function line(x,y,X,Y,d,t,col,k=1){
  const s=t*.5/(Math.hypot(X-x,Y-y)||1),i=(Y-y)*s,j=(x-X)*s
  face(pos(x+i,y+j,d),pos(X+i,Y+j,d),pos(X-i,Y-j,d),pos(x-i,y-j,d),col,key*k)
 }
 function loop(x,y,d,w,h,r,col,lo=0,up=2*PI,steps=(hi?24:mid?12:6),z=0){
  const pt=(f,t,q)=>pos(x+(w-t)*cos(f),y+(h-t)*sin(f),d-q)
  for(let i=0;i<steps;i++){
   const l=lo+(up-lo)*i/steps,m=lo+(up-lo)*(i+1)/steps
   const A=pt(l,0,0),B=pt(m,0,0),k=.88+.12*sin(l-.6)
   if(r>0){
    const C=pt(m,r,0),D=pt(l,r,0)
    face(A,B,C,D,col,key*k)
    if(hi&&z)face(D,C,pt(m,r,z),pt(l,r,z),col,.51)
   }else face(A,B,pos(x,y,d),null,col,key)
   if(z&&mid)face(A,B,pt(m,0,z),pt(l,0,z),col,.71*k)
  }
 }
 function lathe(x,y,d,profile,col,N=hi?20:mid?12:8){
  for(let j=1;j<profile.length;j++){
   const [h,r]=profile[j-1],[H,R]=profile[j]
   const q=(i,t,w)=>pos(x+w*cos(i*2*PI/N),y+t,d+w*sin(i*2*PI/N))
   for(let i=0;i<N;i++){
    const k=(.83+.17*sin((i+.5)*2*PI/N+1))*(h===H?(R<r?1.11:.64):1)
    if(!R)face(q(i,h,r),q(i+1,h,r),q(i,H,R),null,col,k)
    else face(q(i,h,r),q(i+1,h,r),q(i+1,H,R),q(i,H,R),col,k)
   }
  }
 }
 function bulb(x,y,d,r,h,col){
  lathe(x,y,d,[[0,r*.44],[.28*h,r*.92],[.57*h,r],[.84*h,r*.72],[h,0]],col,hi?10:6)
 }
 function course(W,y,h,d=.24,color=stone){
  if(mid)rect(W/2,y-h*.62,.052,W,.16,deep,.8)
  trim(W/2,y,d,W+.07,h,d+.015,color)
 }
 function ped(x,y,w,h,d){
  face(pos(x-w/2,y,d),pos(x+w/2,y,d),pos(x,y+h,d),null,edge,key)
  for(let s of [-1,1]){
   line(x,y+h,x+w*s/2,y,d+.06,.16,pale)
   if(hi)line(x,y+h-.2,x+(w/2-.28)*s,y,d+.07,.06,deep)
  }
  trim(x,y,d+.12,w+.12,.16,.23,stone)
 }
 function grille(x,y,d,w,h,rich=false,col=sand){
  rect(x,y+h,d,w,.06,col);rect(x,y,d,w,.055,col)
  if(!mid)return
  const m=Math.max(3,Math.round(w/(rich?.18:.29)))
  for(let i=0;i<=m;i++){
   let t=x-w/2+i*w/m
   rect(t,y+h/2,d+.005,.035,h,col)
   if(rich&&hi&&i<m){
    let q=t+w/m*.5
    line(t,y,q,y+h*.52,d+.012,.029,col);line(q,y+h*.52,t+w/m,y+h,d+.012,.03,col)
    line(t,y+h,q,y+.52*h,d+.017,.027,col);line(q,y+.52*h,t+w/m,y,d+.017,.027,col)
   }
  }
  if(hi&&rich){
   loop(x,y+h*.52,d+.03,h*.27,h*.31,.04,pale,0,2*PI,12)
   for(let s of [-1,1])line(x,y+h*.71,x+s*.105,y+h*.32,d+.04,.032,pale)
  }
 }
 function pane(x,y,w,h,type=0,d=.08,rail=false){
  const i=Math.abs(Math.floor(41*x+17*y))%7
  const tint=[glass,'4f5a60','46525a','615a50','3a424c',night,'50535a'][i]
  if(!mid){rect(x,y,d,w,h,tint,.87,-3);if(type)rect(x,y-h/2,d+.02,w+.09,.085,sand);return}
  rect(x,y,d,w+.14,h+.17,shade)
  rect(x,y-.04,d+.018,w,h,tint,1,-3)
  if(type||hi){
   const l=d+.044
   rect(x,y+.03,l,w,.055,iron)
   rect(x,y,l,.052,h,iron)
   if(hi&&type){
    for(const j of [-1,1]){
     rect(x,y+j*h*.26,l,w,.036,mortar)
     trim(x+j*(w/2+.045),y,d+.16,.09,h+.16,.18,grape)
    }
    if(i===3||i===5)rect(x,y+h*.318,d+.04,w*.97,h*.29,i===3?'998471':'847d72')
    trim(x,y+h*.5+.034,d+.17,w+.19,.113,.19,brick)
   }
   if(type)trim(x,y-h/2-.058,d+.19,w+.25,.114,.2,type===2?stone:edge)
   if(rail)grille(x,y-h/2,d+.25,w+.08,.79,hi)
  }
 }
 // Faceted relief and a small patera. All sculptural forms here are interpretations.
 function shield(x,y,d,s){
  loop(x,y,d,.4*s,.52*s,0,edge,0,2*PI,mid?10:5)
  if(!mid)return
  for(let t of [-1,1]){
   line(x+t*.37*s,y+.24*s,x,y-.72*s,d+.01,.105*s,pale)
   if(hi){
    loop(x+t*.34*s,y+.19*s,d+.055,.18*s,.225*s,.065*s,pale,0,2*PI,10)
    line(x+t*.05*s,y-.33*s,x+t*.15*s,y+.35*s,d+.02,.09*s,stone)
   }
  }
  if(hi)bulb(x,y+.19*s,d+.03,.17*s,.37*s,pale)
 }
 const {leaf,scroll,fan,statue,frame,flower}=streetCarving({hi,mid,pos,face,trim,line,loop,rect,stone,pale,edge,deep})
 // D48, item 12. The original Akard entrance and the later Commerce
 // lobby occupy different bays. No retail plinth crosses either doorway.
 function entry(x,w,d,large=false){
  const h=large?3.798:3.61,brass='c09a60',oak='554034',base=.15
  const opening=w*.84,n=large?4:2,step=opening/n
  rect(x,(h+base)/2,d,w,h-base,oak)
  for(let i=0;i<n;i++){
   const t=x+(i-(n-1)*.5)*step
   rect(t,1.451,d+.029,step-.057,2.602,bronze)
   rect(t,1.554,d+.045,step-.171,2.023,'29383e',1,-3)
   rect(t,.312,d+.053,step-.084,.324,'855d3e')
   rect(t,(h+2.826)/2,d+.026,step-.068,h-2.826,'344045',1,-3)
   if(mid){
    const k=t+(i%2?-.322:.322)*step
    if(hi)frame(t,1.552,d+.089,step-.092,2.187,.051,-.038,brass)
    else rect(k,1.24,d+.138,.045,.462,gold)
    if(hi){
     trim(k,1.253,d+.094,.116,.638,.042,brass)
     for(let y of [1.031,1.466])trim(k,y,d+.17,.064,.041,.094,gold)
     trim(k,1.249,d+.182,.041,.497,.045,brass)
     frame(t,.311,d+.081,step-.158,.218,.032,-.019,brass)
     for(let s of [-1,1])rect(t+s*.37*step,1.52,d+.062,.029,1.91,bronze)
     for(let y of [.75,2.332])rect(t,y,d+.069,step-.16,.033,bronze)
     loop(t,(h+2.826)/2,d+.069,.305*step,.256,.034,brass,0,2*PI,14)
     rect(t,(h+2.826)/2,d+.072,.04,h-2.855,brass)
    }
   }
  }
  trim(x,2.782,d+.157,opening+.05,.115,.153,bronze)
  for(let s of [-1,1]){
   const t=x+s*w*.47
   trim(t,(h+base)/2,d+.208,.132*w,h-base,.296,rose)
   trim(t,.393,d+.284,.147*w,.486,.322,'773f36')
   trim(t,h-.14,d+.31,.159*w,.241,.34,edge)
   if(mid){
    trim(t-s*w*.053,1.969,d+.233,.052,2.675,.199,sand)
    if(hi){
     trim(t,h-.319,d+.324,.154*w,.061,.332,stone)
     trim(t,.69,d+.313,.151*w,.097,.309,edge)
     frame(t,1.996,d+.249,w*.08,2.296,.056,-.031,'b37e59')
    }
   }
  }
  trim(x,h+.047,d+.347,w+.22,.127,.388,rose)
 }
 function crest(x,y,d,k){
  loop(x,y,d,.352*k,.426*k,0,edge,0,2*PI,12)
  loop(x,y,d+.04,.316*k,.386*k,.059*k,pale,0,2*PI,15)
  if(!hi)return
  for(let s of [-1,1]){
   scroll(x+.326*s*k,y+.194*k,d+.068,.163*k,s,stone,PI*.38,.26)
   leaf(x+s*.045*k,y-.403*k,d+.048,s===1?.783:2.359,.425*k,.139*k,.114*k,pale)
  }
  fan(x,y+.301*k,d+.058,.54*k,.264*k,5)
  flower(x,y,d+.061,.171*k,7)
 }
 function forged(x,y,w,d){
  // Wrought bronze, with a letter A inside a pierced central oval.
  const c='5d4937'
  for(let h of [0,.609,.696])rect(x,y+h,d,w,.047,c)
  for(let i of [-2,-1,1,2]){
   const q=x+w*.218*i
   rect(q,y+.337,d,.034,.68,bronze)
   if(hi)for(let j of [-1,1])scroll(q-.079*Math.sign(i),y+.343+.142*j,d+.026,.124,j,bronze,.44*j,.237)
  }
  loop(x,y+.344,d+.039,.253,.318,.042,c,0,2*PI,hi?14:8)
  for(let s of [-1,1])line(x+s*.126,y+.174,x,y+.542,d+.046,.039,gold)
  rect(x,y+.289,d+.051,.166,.036,gold)
 }
 function balconyCarving(x,w,base,y,top,ornament){
  const r=w/2
  // The circular muntin crosses the spring line. A ribbed classical
  // surround follows the arch back toward the fanlight.
  if(mid){
   loop(x,y,.249,.346,.349,.041,bronze,0,PI*2,hi?20:8)
   for(let s of [-1,1]){
    const a=x+s*.365*w
    if(!hi){
     rect(a,base+.13,.532,.415,.146,stone)
     rect(a,ornament-.237,.528,.373,.073,edge)
    }else{
     trim(a,base+.13,.747,.415,.146,.379,stone)
     trim(a,ornament-.237,.759,.373,.073,.36,edge)
     for(let Y of [base+.249,ornament-.357])trim(a,Y,.701,.333,.052,.347,pale)
     trim(x+s*.142*w,base+(ornament-base)*.42,.232,.044,(ornament-base)*.77,.065,bronze)
    }
   }
   if(!hi)return
  }else return
  for(let i=0;i<17;i++){
   const t=PI*(i+.5)/17
   line(x+(r+.083)*cos(t),y+(r+.083)*sin(t),x+(r+.221)*cos(t),y+(r+.221)*sin(t),.392,.016,deep)
  }
  for(let i=-6;i<=6;i++)rect(x+w*.074*i,ornament-.062,.678,w*.041,.12,pale)
  trim(x,ornament+.234,.783,w+.12,.054,.145,edge)
  trim(x,top+.214,.557,.337,.472,.383,stone)
  for(let s of [-1,1]){
   const u=x+s*(r+.48)
   trim(u,y-1.26,.337,.298,3.214,.336,edge)
   frame(u,y-1.26,.369,.318,3.214,.046,-.062,stone)
   trim(u,y+.301,.558,.336,.105,.337,stone)
   // Beaded spine joining the two rows of overlapping stone leaves.
   for(let j=0;j<5;j++){
    const sy=y-2.465+.428*j
    line(u-.064,sy-.116,u+.064,sy+.116,.424,.028,stone)
    loop(u,sy,.447,.042,.058,0,pale,0,PI*2,7)
   }
   for(let i=0;i<6;i++){
    const dir=i%2===0?1:-1
    leaf(u-.044*dir,y-2.73+i*.428,.391,PI*.5-dir*.332,.446,.216,.084,pale)
    leaf(u+.039*dir,y-2.682+i*.428,.389,PI*.5+dir*.542,.272,.132,.053,stone)
   }
   // Shoulders, head and projecting shell above each console.
   lathe(u,y+.312,.416,[[0,.101],[.124,.217],[.221,.185],[.262,.068],[.312,.076],[.365,.128],[.512,.146],[.601,.076],[.618,0]],stone,8)
   leaf(u,y+.716,.543,PI/2,.121,.061,.052,stone)
   for(let t of [-1,1])leaf(u,y+.808,.536,PI/2+t*.989,.151,.102,.088,pale)
   scroll(x+.175*s,top+.257,.613,.121,s,pale)
  }
  fan(x,top+.418,.612,.741,.396,9)
  for(let sign of [-1,1]){
   scroll(x+.236*sign,top+.437,.641,.124,sign,stone)
   leaf(x+.045*sign,top+.403,.669,PI/2-sign*.496,.253,.095,.051,pale)
  }
  trim(x,top+.419,.644,.537,.057,.217,pale)
 }
 // The arched Akard composition, the two relief panels, and the
 // paired figures above are specific to this elevation.
 function akardPortal(x){
  const y=9.632
  rect(x,7.18,.063,4.212,5.912,stone)
  rect(x,7.142,.124,3.528,4.991,glass,1,-3)
  loop(x,y,.132,1.774,1.137,0,glass,0,PI,mid?21:9)
  loop(x,y,.493,2.135,1.486,.362,stone,0,PI,hi?24:12,.367)
  trim(x,4.559,.697,4.547,.245,.766,stone)
  for(let s of [-1,1])trim(x+1.948*s,7.115,.491,.347,5.038,.423,pale)
  if(!mid)return
  for(let j=-3;j<=3;j++)rect(x+j*.445,7.14,.177,.061,4.951,bronze)
  for(let h of [5.617,6.814,8.134,9.621])rect(x,h,.192,3.494,.061,bronze)
  for(let i=1;i<=7;i++){
   const t=PI*i/8
   line(x,y,x+1.753*cos(t),y+1.132*sin(t),.176,.039,bronze)
  }
  forged(x,4.705,3.523,.658)
  for(let s of [-1,1]){
   const u=x+s*2.308
   trim(u,7.982,.438,.585,4.171,.434,stone)
   frame(u,8.011,.496,.628,4.059,.066,-.081,pale)
   trim(u,5.819,.517,.729,.157,.494,edge)
   trim(u,10.117,.557,.701,.144,.516,stone)
   if(hi){
    trim(u,6.996,.707,.621,.115,.343,stone)
    statue(u,7.041,.482,1.946,s,s===1?'wing':'torch')
    for(const sign of [-1,1]){
     scroll(u+sign*.145,6.84,.551,.145,sign,pale)
     leaf(u+sign*.021,8.997,.51,PI/2-sign*.687,.339,.152,.054,pale)
    }
    fan(u,6.337,.531,.522,.698,5)
    leaf(u,9.226,.49,PI/2,.573,.321,.101,stone)
    statue(x+s*.836,11.215,.669,1.335,s,s===1?'torch':'wing')
   }
  }
  trim(x,11.209,.974,3.167,.17,1.024,stone)
  crest(x,11.801,.82,1.241)
 }
 function marquee(w){
  // X04 is the copper canopy above the 1926 lobby, suspended on chains.
  const copper='956643',verdigris='47736b'
  trim(w/2,4.134,.076,w+.1,.231,.266,copper)
  for(const h of [3.913,4.278])trim(w/2,h,.116,w+.147,.064,.195,bronze)
  if(!mid)return
  for(let i of [0,1,2,3]){
   const u=w*(i+.5)/4
   trim(u,3.934,-.23,w*.233,.058,3.081,verdigris)
   if(hi){
    for(let j=0;j<4;j++){
     const d=-.321-j*.731
     face(pos(u-.583,3.892,d),pos(u+.583,3.892,d),pos(u+.583,3.892,d-.631),pos(u-.583,3.892,d-.631),'aa7c50')
     lathe(u,3.768,d-.275,[[0,.058],[.039,.091],[.121,.11]],'efd4a1',7)
    }
   }
  }
  for(let t of [.086,.914]){
   const u=w*t
   for(let i=0;i<2;i++){
    const x=u+i*.034
    face(pos(x,4.133,-.066),pos(x+.039,4.133,-.066),pos(x+.039,6.82,-3.297),pos(x,6.82,-3.297),bronze)
   }
   if(hi)for(let i=0;i<18;i++){
    const k=(i+.5)/18
    trim(u+.031,4.164+2.631*k,-.066-3.191*k,.086,.072,.093,'a4784f')
   }
  }
  for(let i=0;i<11;i++){
   const u=(i+.5)*w/11
   fan(u,4.257,.118,.496,.327,hi?7:3,'cc9b66')
   if(hi){
    for(let s of [-1,1])scroll(u+.165*s,4.135,.156,.101,s,'d6a164')
    leaf(u,4.062,.133,PI/2,.177,.131,.074,gold)
   }
  }
 }

 function archBay(x,w,base,top,rich=true,figures=false){
  const r=w*.5,y=top-r,h=y-base,m=x
  rect(m,base+h/2,.091,w,h,shade)
  loop(x,y,.091,r,r,0,glass,0,PI)
  const border=(D,R,b,t,col)=>{
   for(let s of [-1,1])trim(x+s*(R-t*.5),y-h*.5,D,t,h,D-.02,col)
   loop(x,y,D,R,R,t,col,0,PI,hi?28:mid?11:6,hi||D<.4?b:0)
  }
  border(.35,r+.29,.29,.30,edge)
  if(mid)border(.46,r+.32,.12,.091,pale)
  if(hi)border(.37,r+.08,.25,.075,stone)
  if(!rich)return
  let rail=base+.14,H=h*.485
  rect(x,y-h*.23,.124,w*.94,h*.49,glass,1,-3)
  pane(x,rail+H/2,w*.66,H,1,.16)
  for(let s of [-1,1]){
   trim(x+s*w*.365,rail+H/2,.49,.19,H,.32,stone)
   if(hi){
    let q=x+s*w*.365
    lathe(q,rail,.51,[[0,.185],[.22,.185],[.33,.124],[H-.26,.097],[H-.19,.174],[H,.174]],pale,9)
    trim(q,rail+H-.116,.7,.4,.16,.34,edge)
   }
  }
  if(mid){
   for(let i=0;i<=8;i++){
    let a=i*PI/8
    line(x+.42*cos(a),y+.42*sin(a),x+(r-.04)*cos(a),y+(r-.04)*sin(a),.19,.045,red)
   }
   loop(x,y,.21,.48,.49,.076,red)
   rect(m,y,.19,w,.077,red)
   for(let j=-2;j<=2;j++)rect(x+j*w*.16,y-.227*h,.19,.045,.45*h,red)
   rect(m,y-h*.238,.194,w,.05,red)
   grille(m,base,.67,w*.93,.8,hi,edge)
  }
  trim(x,rail+H,.65,w,.21,.54,stone)
  trim(x,rail+H+.16,.76,w+.18,.105,.6,pale)
  if(hi&&figures){
   for(let s of [-1,1])statue(x+s*.312,rail+H+.225,.668,.701,s,'seated',true)
   fan(x,rail+H+.218,.804,.319,.283,5)
  }else if(mid)crest(x,rail+H+.58,.753,.83)
  else shield(x,rail+H+.47,.77,.9)
  balconyCarving(x,w,rail,y,top,rail+H)
 }
 // Survey rings keep the courtyards and service notches. Upper P23 is replaced
 // above the granite cornice by the sloping roof and central crown.
 function shell(id,h,col,base=0,roof='6c635c'){
  const r=rings[id],q=r.p
  for(let i=0;i<q.length;i++){
   const w=wall(q[i],q[(i+1)%q.length])
   rect(w/2,(base+h)/2,0,w,h-base,col,1,col===brick||col===red?-2:-1)
  }
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{let [x,z]=point([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,roof)
   if(base>0)face(...[0,2,4].map(j=>{let [x,,z]=at(j);return [x,base,z]}),null,deep)
  }
 }
 function blank(x,z,w,d,h,col,y=0){
  wall([x,z],[x+w,z]);trim(w/2,(h+y)/2,0,w,h-y,d,col,1,true)
 }
 function rows(w,n,bottom,count,dy,size=1.12,high=1.76,style=0,sill=false){
  for(let j=0;j<count;j++)for(let i=0;i<n;i++){
   const x=w*(i+.5)/n,y=bottom+dy*(j+.5)
   pane(x,y,size,high,style)
   if(mid&&sill)rect(x,y-high/2-.12,.15,size+.24,.13,edge)
  }
 }
 // Ornament and sash pattern on the 1912 tower. Facade lengths come from
 // the two public edges, including the slight recorded change in alignment.
 const original=rings.P22.p, sw=original[4],se=original[6],ne=original[7]
 const A=wall(sw,se),B=wall(se,ne)
 const facade=(east)=>east?wall(se,ne):wall(sw,se)
 const spandrel=13.3, belt=42.22,balcony=45.84,attic=55.8
 function baseFront(W,east){
  rect(W/2,2.16,.031,W,4.34,rose)
  rect(W/2,8.72,.035,W,8.96,stone)
  for(let y of (east?[3.82,4.17,12.82,13.18]:[.38,3.82,4.17,12.82,13.18]))course(W,y,y===4.17?.31:.195,y===4.17?.56:.31,y<4?rose:stone)
  if(hi){
   for(let j=0;j<17;j++)rect(W/2,4.45+j*.496,.046,W,.018,edge)
   for(let j=0;j<8;j++)rect(W/2,.2+j*.47,.044,W,.015,'694337')
  }
  let bays=east?[.085,.215,.346,.5,.654,.785,.915]:[.069,.222,.361,.5,.639,.778,.931]
  for(let [j,t] of bays.entries()){
   let x=t*W,w=east?2.4:2.67
   if(east&&j===3){
    entry(x,3.334,.121)
    akardPortal(x)
    continue
   }
   if(!comparison||east||j!==1&&j!==3&&j!==5){
    pane(x,1.97,w,3.21,1,.11)
    rect(x,3.19,.238,w,.071,rose)
    if(hi){rect(x,2.09,.15,w,1.96,'33383c');for(let t of [-1,0,1])rect(x+t*w*.35,2.02,.206,.065,2.27,iron)}
    if(hi){
     frame(x,1.94,.317,w+.192,3.361,.081,-.088,'aa6c54')
     for(let l=-1;l<=1;l++)rect(x+l*.316*w,3.359,.221,.046,.384,bronze)
     for(let h of [.612,3.116])rect(x,h,.255,w,.049,'b59867')
    }
    if(mid)for(let s of [-1,1]){
     trim(x+s*(w/2+.136),2.11,.32,.245,3.77,.33,rose)
     trim(x+s*(w/2+.136),.54,.39,.34,.62,.36,'754436')
     trim(x+s*(w/2+.136),3.59,.44,.41,.37,.43,sand)
    }
   }
   if(!east&&j>0&&j<6){archBay(x,W*.103,4.72,11.51,true,j%2===0);continue}
   pane(x,6.49,1.48,3.43,2,.12,!east)
   pane(x,10.73,1.39,2.42,2,.13,!east)
   if(east&&mid){
    forged(x,4.834,1.543,.416);forged(x,9.523,1.473,.481)
    if(hi){
     frame(x,10.712,.296,1.698,2.636,.105,-.116,stone)
     for(let s of [-1,1])scroll(x+s*.982,8.125,.609,.138,s,stone)
    }
   }
   if(j%2===0)ped(x,8.35,2.68,.69,.44)
   else loop(x,7.93,.43,1.37,.97,.18,stone,0,PI,mid?15:6,.28)
   if(mid)for(let s of [-1,1]){
    trim(x+s*.89,6.51,.35,.16,3.59,.32,stone)
    trim(x+s*.89,8.01,.47,.28,.38,.29,edge)
   }
  }
  if(!east){
   const w=W*.713
   trim(W/2,4.36,1.015,w,.29,1.05,stone,1,true)
   grille(W/2,4.51,1,w,.94,true,pale)
   if(mid){
    for(let i=0;i<=10;i++)trim(W/2+w*(i/10-.5),4.91,1.06,.27,1,.28,stone)
    for(let i=0;i<5;i++){
     let x=(.222+.139*i)*W
     loop(x,4.946,1.083,.385,.335,.075,stone)
     shield(x,4.943,1.08,.38)
    }
   }
  }else{
   for(let s of [-1,1]){
    const length=W/2-2.631,u=W/2+s*(W/2-length/2)
    trim(u,9.213,.348,length,.247,.326,edge)
    trim(u,9.348,.426,length,.059,.422,pale)
    if(hi)for(let i=0;i<18;i++){
     let t=u-length/2+(i+.5)*length/18
     leaf(t-.214,9.145,.362,.306,.451,.15,.046,pale)
     leaf(t+.034,9.247,.362,3.526,.211,.115,.061,stone)
    }
   }
  }
  for(let x of [.61,W-.61])shield(x,4.93,.46,1.46)
 }
 function* shaft(W){
  const grid=[.08,.20,.35,.5,.65,.80,.92]
  for(let j=0;j<9;j++){
   const delta=(belt-spandrel)/9,y=spandrel+delta*j
   course(W,y,.207,.217)
   for(let x of grid)pane(x*W,y+1.43,1.21,2.35,1,.087,true)
   for(let t of [.402,.447,.553,.598])pane(t*W,y+1.9,.534,1.42,hi?1:0)
   for(let s of [0,W]){
    let m=s===0?1:-1
    trim(s+m*.524,y+delta/2,.191,1.05,delta,.23,stone)
    if(mid)for(let k=0;k<5;k++){
     const w=k%2?.86:1.345
     rect(s+m*w/2,y+(k+.5)*delta/5,.212,w,delta/5-.036,k%2?pale:stone)
    }
   }
   if(hi&&j%3===2)yield
  }
  rect(W/2,44.01,.06,W,3.62,stone)
  course(W,belt,.31,.35)
  for(let x of grid)pane(x*W,43.81,1.21,2.17,2,.157,true)
  for(let t of [.402,.447,.553,.598])pane(t*W,44.13,.54,1.33,0,.16)
  for(let j=0;j<8;j++){
   let x=W*(.017+j*.966/7)
   trim(x,44.55,.62,.72,2.56,.61,edge)
   if(mid){
    for(let i=0;i<5;i++)trim(x,43.35+i*.51,.49+.037*i*i,.62+i*.059,.54,.42+i*i*.04,stone)
    for(let s of [-1,1])loop(x+s*.21,44.94,1.082,.24,.33,.09,pale,0,2*PI,hi?14:6)
    trim(x,45.45,1.13,1.03,.19,.92,pale)
   }
   trim(x,46.55,1.046,.58,1.18,.48,stone)
  }
  course(W,45.74,.543,1.17,edge);course(W,45.98,.25,1.273,pale)
  grille(W/2,46.08,1.06,W,1.03,false,stone);course(W,47.16,.16,1.123)
  for(let j=0;j<3;j++){
   const y=balcony+3.32*j
   if(j)course(W,y,.26,.32)
   for(let x of grid)pane(x*W,y+1.62,1.36,2.04,2)
  }
  for(let t of [.274,.424,.576,.726]){
   let x=W*t
   trim(x,52.48,.38,1.28,6.51,.41,stone)
   loop(x,49.33,.394,.635,.653,0,stone,PI,2*PI,mid?12:5)
   if(mid){
    trim(x,52.26,.394,.93,5.66,.05,edge)
    for(let i=0;i<4;i++)shield(x,49.87+i*1.29,.42,.78)
    bulb(x,54.16,.48,.477,1.038,sand)
    trim(x,55.11,1.05,1.085,.16,.75,pale)
   }
  }
  for(let x of [.62,W-.62])trim(x,51.48,.29,1.25,8.78,.39,stone)
  course(W,55.52,.39,.71,edge);course(W,55.862,.289,.96,pale)
 }
 function crown(W,east){
  trim(W/2,57.37,.102,W,3.02,4.27,stone,1,true)
  for(let t of [.151,.849]){
   const x=t*W
   trim(x,58.226,.44,5.02,4.75,3.38,stone,1,true)
   loop(x,60.58,.449,2.52,2.67,0,stone,0,PI,hi?26:10,2.88)
   loop(x,60.58,.729,2.7,2.87,.285,pale,0,PI,hi?28:10,.43)
   loop(x,60.58,.521,2.29,2.46,.161,edge,0,PI)
   loop(x,60.72,.543,.87,.836,0,glass)
   loop(x,60.72,.72,1.055,1.046,.232,stone,0,2*PI,hi?26:10,.19)
   pane(x,57.48,1.69,2.02,2,.505,true)
   trim(x,58.79,.86,3.09,.25,.62,pale)
   if(mid){
    for(let s of [-1,1]){
     trim(x+s*1.126,57.52,.84,.28,2.4,.53,edge)
     line(x+s*1.32,59.08,x+s*.85,60.48,.855,.185,pale)
    }
    shield(x,59.36,.75,.93)
   }
  }
  const center=W*.5
  pane(center,57.64,1.79,2.67,2,.31,true)
  for(let s of [-1,1]){
   const x=center+s*1.33
   trim(x,57.54,.67,.43,3.35,1,stone)
   const l=s>0?.12:1.84
   loop(center,56.08,.74,3.73,2.78,.436,stone,l,l+1.18,mid?16:5,.77)
   if(mid){
    // Abstract seated patinated bronze figures. Masses, not portraits.
    bulb(center+s*3.16,56.63,1.15,.698,.865,bronze)
    bulb(center+s*2.74,57.01,1.14,.435,1.066,bronze)
    bulb(center+s*2.59,57.98,1.17,.255,.52,patina)
    line(center+s*2.6,57.72,center+s*1.95,57.14,1.52,.24,bronze)
    line(center+s*3.19,57.06,center+s*4.13,56.44,1.56,.34,bronze)
   }
  }
  ped(center,59.03,4.58,1.61,.932)
  shield(center,59.63,1.08,.79)
  if(!east)for(let t of [.32,.5,.68]){
   let x=t*W
   trim(x,60.27,-.466,4.18,3.79,2.4,slate,1,true)
   rect(x,60.19,-.399,3.56,3.57,'75909e',1,-3)
   if(mid)for(let i=-2;i<=2;i++)rect(x+.727*i,60.23,-.355,.069,3.74,bronze)
   trim(x,62.2,-.29,4.29,.32,.77,bronze)
  }
  else for(let t of [.33,.5,.67]){
   let x=W*t
   trim(x,60.26,-.42,2.01,3.48,3.76,stone,1,true)
   pane(x,60.45,1.36,2.24,2,-.375)
   ped(x,61.79,2.94,1.92,-.23)
  }
  for(let t of [.291,.43,.57,.709]){
   let x=W*t
   loop(x,63.9,-1.55,.72,.79,0,night,0,2*PI,mid?16:6,1.55)
   loop(x,63.9,-1.46,.915,.948,.214,bronze,0,2*PI,mid?22:8,1.58)
  }
 }
 function mansard(){
  wall(sw,se)
  const corner=(j,i)=>{
   const [y,x,z]=[[57.88,.88,.43],[59.93,1.52,1.06],[66.42,3.89,3.62]][j]
   return pos(i===0||i===3?x:A-x,y,i<2?-z:z-B)
  }
  // wall() rotates the working frame. Freeze every corner in the original
  // Commerce frame before the four separate runs of cresting change it.
  const tiers=[0,1,2].map(j=>[0,1,2,3].map(i=>corner(j,i)))
  const roof=(j,i)=>tiers[j][i]
  face(roof(0,3),roof(0,2),roof(0,1),roof(0,0),deep,.78)
  for(let i=0;i<4;i++){
   let j=(i+1)%4
   for(let k=0;k<2;k++){
    const L=roof(k,i),R=roof(k,j),T=roof(k+1,i),U=roof(k+1,j)
    face(L,R,U,T,slate,[.94,.72,.81,.91][i])
    if(hi){
     const at=(q,t)=>L.map((val,b)=>((1-t)*(val+(R[b]-val)*q)+t*(T[b]+(U[b]-T[b])*q))+(b===1?.012:0))
     for(let l=0;l<50;l++){
      let q=l/50
      face(at(q,0),at(q+.00165,0),at(q+.00165,1),at(q,1),'35444d')
     }
    }
   }
  }
  face(roof(2,0),roof(2,1),roof(2,2),roof(2,3),slate)
  for(let i=0;i<4;i++){
   let [x,,z]=roof(2,i),[X,,Z]=roof(2,(i+1)%4)
   const w=wall([x,z],[X,Z])
   trim(w/2,66.47,.47,w+.57,.37,.91,bronze,1,true)
   trim(w/2,67.04,.27,w+.3,.101,.38,patina,1,true)
   if(mid)for(let j=0;j<22;j++){
    let m=w*j/22
    loop(m,66.78,.184,.356,.44,.094,bronze,0,2*PI,hi?12:6)
    if(hi)line(m,66.62,m+.4,67.52,.19,.072,patina)
    if(j%2===0)lathe(m,66.63,.13,[[0,.11],[.72,.133],[1.11,0]],bronze,6)
   }
  }
  wall(sw,se)
  trim(2.68,65.16,-8.5,2.22,14.65,2.38,'5d5149',1,true)
  for(let h of [67.47,71.99,72.61])trim(2.68,h,-8.35,2.54,.245,2.68,bronze,1,true)
  for(let [x,z] of [[1.33,-1.13],[A-1.22,-B+1.29]]){
   lathe(x,55.93,z,[[0,1.42],[.51,1.42],[.94,1.19],[4.21,1.19],[4.57,1.38],[4.88,.76]],stone)
   bulb(x,60.76,z,1.047,2.18,patina)
  }
  const x=A-1.09,z=-1.09
  lathe(x,55.84,z,[[0,1.72],[.47,1.72],[.94,1.37],[4.04,1.37],[4.31,1.55],[4.58,1.55],[4.83,1.21],[7.42,1.22],[7.73,1.56],[8.14,1.56],[8.37,1.33]],stone)
  lathe(x,64.21,z,[[0,1.377],[.52,1.32],[1,.999],[1.48,.579],[1.81,.556],[1.91,.765],[2.07,.765],[2.22,.51]],bronze)
  lathe(x,66.42,z,[[0,.492],[1.31,.492],[1.48,.58],[1.78,.61],[2.31,.18],[2.81,.082],[6.23,.027],[6.25,0]],bronze)
  if(mid){
   for(let j=0;j<10;j++){
    const X=x+cos(j*PI/5)*.54,Z=z+sin(j*PI/5)*.54
    lathe(X,66.34,Z,[[0,.079],[1.49,.079]],patina,6)
   }
   for(let [y,r] of [[60.27,1.575],[63.9,1.63],[65.94,.843],[67.89,.71]])
    lathe(x,y,z,[[0,r],[.16,r]],edge)
  }
 }
 function connector(){
  let W=wall(rings.P20.p[4],sw)
  rect(W/2,2.09,.081,W,4.19,rose)
  rect(W/2,8.76,.091,W,9.22,stone)
  for(let y of [4.14,12.84,13.14])course(W,y,.235,.38)
  for(let s of [-1,1]){
   let x=W*(.5+s*.349)
   if(!comparison)pane(x,1.94,2.54,3.22,1,.111)
   pane(x,6.46,1.71,3.25,2,.15,true);ped(x,8.23,3.11,1.09,.521)
   pane(x,10.43,1.52,1.53,2,.13)
   loop(x,12.09,.28,.761,.736,0,grape)
   loop(x,12.09,.41,.96,.97,.167,pale)
  }
  archBay(W*.5,4.056,4.61,11.33)
  entry(W*.5,4.533,.159,true)
  const [x,z]=rings.X04.p[3]
  wall([x,z],rings.X04.p[0])
  let span=Math.hypot(rings.X04.p[0][0]-x,rings.X04.p[0][1]-z)
  trim(span/2,4.09,0,span,.245,3.69,'aa704b',1,true)
  marquee(span)
  if(hi)for(let i=0;i<13;i++){
   loop((i+.5)*span/13,4.19,.042,.149,.25,0,'b68255',0,PI,8)
   if(hi&&i%2===0)bulb((i+.5)*span/13,3.72,-.15,.096,.215,'ffe0a2')
  }
 }
 mark('1912 · granite base and guest rooms')
 shell('P22',57.912,brick);shell('P23',57.907,brick)
 // Preserve the P23 light court below the existing upper return. Its
 // sash spacing, sill courses and soffit are inferred, not surveyed.
 const court=rings.P23.p, join=original[8], west=[671.18,join[1]-.16]
 blank(west[0],16.46,24.54,19.76,57.9,brick,50.23)
 blank(671.17,20.00,.38,11.56,50.24,brick,14.02)
 const span=wall(join,west)
 trim(span/2,54.065,-.56,span+.04,7.67,3.08,brick,1,true)
 rect(span/2,54.065,-.54,span,7.66,brick,1,-2)
 for(let i=0;i<5;i++){
  let x=span*(i+.5)/5
  for(let y of [51.95,55.18])pane(x,y,1.15,1.71,1,-.47)
  // Each beam meets its own step in the back wall of the court.
  const depth=join[1]-(i<3?court[0]:court[2])[1]
  trim(x,50.16,-.6,.26,.25,depth-.42,edge,.82,true)
 }
 for(let y of [50.37,56.64,57.74])trim(span/2,y,-.22,span+.22,.26,.5,stone,1,true)
 for(let t of [0,1])for(let i=0;i<3;i++){
  const w=.38+i*.24
  trim(t?span-w/2:w/2,49.59+i*.26,-.62,w,.29,2.76,edge,1,true)
 }
 yield
 for(let east of [false,true]){
  let w=facade(east)
  baseFront(w,east);yield
  yield* shaft(w);crown(w,east);yield
 }
 wall([671.15,20.05],sw);rows(7.39,3,14,13,3.27,1.04,1.59)
 const side=wall([west[0],west[1]-.56],[west[0],20.05])
 rows(side,6,50.31,2,3.27,1.1,1.61)
 course(side,57.74,.26)
 wall([671.17,31.53],[671.17,20.0]);rows(11.53,4,14.08,11,3.27,1.04,1.59)
 for(const [start,end,bays] of [
  [join,court[0],5],[court[0],court[1],3],[court[1],court[2],2],
  [court[2],court[3],2],[[671.55,20.05],[671.55,31.56],4]
 ]){
  const w=wall(start,end)
  rows(w,bays,14.1,11,3.27,1.07,1.61,0,true)
  for(let y of [14.22,43.53,49.97])course(w,y,.18,.18,edge)
 }
 const back=wall(ne,join)
 rows(back,4,4,16,3.28,1.12,1.76,0,true)
 for(let y of [13.23,43.36,46.64,56.64,57.74])course(back,y,.21)
 mark('1912 · slate roof and lantern')
 mansard();yield
 mark('1926 · Commerce lobby')
 shell('P20',14.021,stone);shell('R27',12.802,stone)
 connector()
 shell('R10',5.486,red)
 yield
 // Stroke lettering is actual geometry for consistent GLB and game views.
 function title(s,x,y,d,w,h,col){
  const glyph={A:'06306066 1454',B:'0600406123330363446606',C:'61100105166665',D:'06004062644606',E:'60000666 0353',F:'060060 0353',G:'6101000606666333',H:'0006 6066 0363',I:'0060 3036 0666',L:'000666',N:'06006660',O:'100105165665615010',P:'06005061625303',R:'06005061625303 3366',S:'61100102135364651605',T:'0060 3036',U:'000516566560',Y:'003360 3336'}
  let dx=w/s.length
  for(let i=0;i<s.length;i++)for(let stroke of (glyph[s[i]]||'').split(' ')){
   const px=k=>x-w/2+dx*(i+.128+.122*Number(stroke[k])),py=k=>y+h*(.5-Number(stroke[k+1])/6)
   for(let j=2;j<stroke.length;j+=2)line(px(j-2),py(j-2),px(j),py(j),d,Math.min(h*.13,dx*.14),col)
  }
 }
 const kit={title,wall,rows,blank,trim,rect,pane,course,grille,loop,lathe,bulb,shield,mark,archBay,rings,shell,stone,pale,glass,bronze,iron,slate,gold,night,PI,edge,deep,sand,shade,line}
 if(comparison)comparison(kit)
 else {
  mark('1917 · iron terrace, U court and annex')
  for(let id of ['P16','P17','P18','P19','R20'])shell(id,rings[id].h,red)
  const low=rings.P16.p[4],high=rings.P18.p[9]
  let W=wall(low,high)
  // Terrace and ten posts follow X03. Lamps are positioned by symmetry.
  for(let i=0;i<10;i++){
   const x=.36+(W-.72)*i/9
   lathe(x,.15,3.46,mid?[[0,.181],[.25,.181],[.33,.131],[3.33,.098],[3.52,.2],[3.78,.231]]:[[0,.14],[3.78,.14]],iron,hi?12:6)
   if(mid){
    for(let s of [-1,1])line(x,3.08,x+s*.82,3.82,3.47,.078,iron)
    trim(x,4.61,3.74,.11,1.06,.17,iron)
    if(hi){
     for(let s of [-1,1])scroll(x+s*.273,3.582,3.502,.231,s,bronze,PI*.5,.206)
     for(let y of [.459,3.229,3.685])lathe(x,y,3.46,[[0,.157],[.083,.157]],bronze,9)
    }
   }
   if(i===0||i===3||i===6||i===9){
    lathe(x,4.92,3.54,[[0,.062],[1.01,.062],[1.14,.185]],iron,8)
    bulb(x,6.01,3.54,.228,.497,'f8ddae')
   }
  }
  for(let j=0;j<9;j++){
   let x=W*(j+.5)/9
   pane(x,2.04,3.61,3.34,1,.146)
   pane(x,6.273,2.204,3.41,2)
   pane(x,10.49,1.53,2.18,2)
   trim(x,8.23,.374,2.95,.284,.39,pale)
   if(mid){
    for(let s of [-1,1])trim(x+s*1.26,6.43,.27,.166,3.4,.27,stone)
    rect(x,12.01,.13,2.52,.37,edge)
    for(let s of [-1,1])rect(x+s*1.77,10.48,.09,.49,1.19,deep)
   }
   if(hi){
    for(let j=-2;j<=2;j++)rect(x+j*.37,6.27,.173,.044,3.3,iron)
    frame(x,6.289,.326,2.394,3.706,.095,-.135,stone)
    for(let t of [-1,1])scroll(x+t*1.132,7.966,.432,.161,t,stone)
    frame(x,12.026,.158,2.494,.382,.073,-.034,stone)
   }
  }
  course(W,8.88,.178);course(W,11.66,.168);course(W,12.55,.4,.62)
  shell('X03',4.09,iron,3.92,'4a4341');wall(low,high)
  trim(W/2,4.02,3.803,W,.265,.33,iron,1,true)
  grille(W/2,4.165,3.767,W,.967,hi,bronze)
  trim(W/2,5.14,3.812,W,.062,.086,sand,1,true)
  trim(W/2,8.29,3.873,6.215,.407,3.98,iron,1,true)
  trim(W/2,8.46,3.994,6.55,.099,4.11,edge,1,true)
  for(let s of [-1,1])lathe(W/2+s*2.81,4.09,3.53,[[0,.094],[4.14,.094]],iron,8)
  if(hi){
   for(let i=0;i<26;i++)trim(W/2+(i-12.5)*.244,8.534,3.989,.142,.147,.196,stone)
   for(let i=-2;i<=2;i++){
    const x=W/2+i*1.183
    trim(x-.578,8.036,3.836,.079,.117,3.784,bronze)
    for(let j=0;j<3;j++){
     const d=.18+j*1.242
     face(pos(x-.494,8.053,d),pos(x+.494,8.053,d),pos(x+.494,8.053,d+1.138),pos(x-.494,8.053,d+1.138),'99785a')
    }
   }
   for(let s of [-1,1]){
    const x=W/2+s*2.81
    for(let h of [4.27,7.753])lathe(x,h,3.53,[[0,.167],[.126,.167],[.179,.139]],bronze,9)
    for(let t of [-1,1])scroll(x+t*.16,7.873,3.597,.153,t,gold)
   }
  }
  if(mid)title('ADOLPHUS',W/2,8.295,3.88,4.22,.31,gold)
  for(let id of ['P16','P18']){
   const arm=rings[id]
   const west=id==='P16',i=west?4:8
   const w=wall(arm.p[i],arm.p[i+1])
   for(let k=0;k<8;k++){
    const y=14.35+k*3.231
    for(let t=0;t<6;t++){
     const short=t%3===1,x=w*(t+.5)/6
     pane(x,y+(short?.304:0),short?.767:1.32,short?1.57:2.18,1)
    }
   }
   course(w,35.71,.204);course(w,38.73,.419,.632);course(w,39.06,.132,.764,pale)
   for(let x of [.442,w-.442])loop(x,37.41,.224,.347,.361,.103,stone)
   if(mid)for(let k=0;k<16;k++)trim(w*(k+.5)/16,38.32,.494,.23,.51,.49,stone)
   rect(w/2,(arm.h+39.29)/2,.078,w,arm.h-39.29,sand)
   rows(w,8,39.58,1,2.03,1.471,1.48)
   course(w,arm.h-.117,.246,.38)
   yield
  }
  // Side and courtyard fenestration inferred from D48 and the wall lengths.
  for(const [start,end,n] of [[[631.80,12.08],[631.8,25.46],4],[[640.15,28.79],[640.15,12.27],5],[[655.53,12.47],[655.63,26.09],4],[[615.09,25.31],[615.09,12.08],4],[[651.36,42.12],[619.22,41.64],11],[[631.8,28.70],[640.15,28.79],3]]){
   const w=wall(start,end)
   rows(w,n,12.83,9,3.208,1.21,1.998)
   course(w,38.65,.21)
  }
  yield
  mark('1926 · setback shaft and overrun')
  for(let id of ['P21','R21','R22','R23','R24'])shell(id,rings[id].h,red)
  let w=wall(rings.R24.p[4],rings.R24.p[5])
  for(let j=0;j<18;j++){
   let y=15.02+j*3.156
   for(let i=0;i<7;i++){
    const small=i===2||i===4
    pane(w*(i+.5)/7,y+(small?.27:0),small?.782:1.14,small?1.417:1.96,1)
   }
   if(hi&&j%6===5)yield
  }
  for(let h of [35.71,38.73,55.84,67.18,70.51])course(w,h,h===70.51?.397:.211,h===70.51?.76:.266)
  rect(w/2,72.21,.061,w,2.96,sand)
  rows(w,7,70.92,1,2.417,1.28,1.65)
  if(mid)for(let j=0;j<15;j++)trim(w*(j+.5)/15,70.175,.631,.236,.498,.648,stone)
  for(let [s,e,n] of [[[671.15,33.04],[671.15,39.37],2],[[671.15,39.37],[651.36,39.18],7],[[651.36,39.18],[651.36,34.54],2]]){
   let w=wall(s,e)
   rows(w,n,14.1,18,3.085,1.22,1.95,0,true)
   for(let h of [35.71,38.73,54.21,66.55,70.51])course(w,h,.182)
  }
  // R21 and R22 rise to different service roof heights on D08. Keep
  // the seven-bay shaft below, with smaller inferred vents above it.
  const lower=rings.R21,upper=rings.R22
  for(const [ring,first,last,bays] of [
   [upper,5,0,2],[upper,0,3,3],[lower,1,3,4],[lower,3,4,2]
  ]){
   const w=wall(ring.p[first],ring.p[last]), h=ring.h
   rows(w,bays,70.92,1,2.417,1.12,1.65,1)
   course(w,73.56,.23,.31)
   for(let i=0;i<bays;i++){
    const x=w*(i+.5)/bays,y=h-1.78
    rect(x,y,.083,.93,1.21,shade)
    if(mid)for(let j=-3;j<=3;j++)rect(x,y+.14*j,.108,.87,.049,bronze)
    trim(x,y-.66,.18,1.09,.115,.21,edge)
    if(ring===upper)pane(x,y-3.06,.8,1.34,1)
   }
   course(w,h-.47,.19,.17,grape)
   course(w,h-.109,.22,.29,stone)
  }
  // Continue the coping around the exposed step and southern edges.
  for(const [r,i,j] of [[upper,3,4],[upper,4,5],[lower,4,0]])
   course(wall(r.p[i],r.p[j]),r.h-.109,.22,.29,stone)
  yield
  mark('1926 · Main Street arcade')
  for(let id of ['P09','P10','P11'])shell(id,rings[id].h,stone)
  W=wall(rings.P11.p[2],rings.P09.p[3])
  // Shallow independent parapet, not a full-height slab through the passage.
  trim(W/2,9.14,.07,W,2.23,1.62,stone,1,true)
  let center=W/2
  course(W,9.58,.182,.36);course(W,10.39,.211,.253,pale)
  if(mid){
   for(let j=0;j<17;j++)rect(W/2,.36+j*.559,.083,W,.021,edge)
   grille(center,10.52,.161,W,.565,false,edge)
  }
  for(let x of [W*.171,W*.829]){
   pane(x,1.963,3.83,3.344,1,.181);pane(x,6.393,2.516,3,2,.175,true)
   trim(x,8.214,.347,3.212,.209,.339,stone)
   if(mid)for(let s of [-1,1])trim(x+1.501*s,6.34,.31,.203,3.72,.29,edge)
  }
  entry(center,3.284,.132,true)
  archBay(center,3.09,4.07,9.265,false)
  rect(center,6.18,.141,2.988,4.15,night)
  if(mid){
   shield(center,9.55,.556,.983)
   for(let s of [-1,1])for(let j=0;j<6;j++){
    const t=center+1.983*s,y=5.16+.442*j
    if(hi)shield(t,y,.444,.482)
    else rect(t,y,.444,.299,.296,pale)
   }
   if(hi){
    for(let j=-2;j<=2;j++)rect(center+j*.492,6.136,.174,.059,4.008,bronze)
    for(let y of [5.739,6.913,7.815])rect(center,y,.192,2.966,.066,bronze)
    for(let j=1;j<8;j++)line(center,7.72,center+1.51*cos(j*PI/8),7.72+1.51*sin(j*PI/8),.209,.053,bronze)
    loop(center,7.721,.218,.423,.422,.058,bronze,0,PI,13)
   }
  }
  shell('X02',4.09,edge,3.92);wall(rings.P11.p[2],rings.P09.p[3])
  trim(center,4.611,1.54,5.707,.77,1.756,'d7c49f',1,true)
  trim(center,4.071,1.61,5.94,.119,1.74,iron,1,true)
  title('ADOLPHUS HOTEL',center,4.625,1.568,5.476,.437,grape)
  if(hi){
   // Opal pendants hung inside the polygonal X02 projection.
   const [ax,az]=rings.P11.p[2],[bx,bz]=rings.P09.p[3]
   for(let j of [0,4,5,6,7]){
    const p=rings.X02.p[j],q=rings.X02.p[(j+1)%8]
    const X=(p[0]+q[0])/2-ax,Z=(p[1]+q[1])/2-az
    const u=(X*(bx-ax)+Z*(bz-az))/W,d=(X*(bz-az)-Z*(bx-ax))/W
    lathe(u,3.733,d-.211,[[0,.044],[.052,.101],[.192,.112]],'f4d89a',7)
    lathe(u,3.861,d-.211,[[0,.11],[.064,.144]],bronze,8)
   }
   trim(center,4.969,1.634,5.841,.064,1.706,bronze)
   trim(center,4.243,1.636,5.841,.044,1.706,bronze)
   trim(center,4.153,1.53,5.76,.154,1.66,edge)
   frame(center,4.603,1.587,5.608,.627,.047,-.041,edge)
  }
  const x=center-1.637
  trim(x,6.996,1.756,1.113,4.58,1.626,'ba9c68',1,true)
  loop(x,9.249,1.777,.557,.489,0,'bd9e69',0,PI,mid?16:6,1.8)
  rect(x,7.05,1.79,.882,4.29,'69342d')
  for(let i=0;i<7;i++)title('CENTURY'[i],x,8.94-i*.609,1.80,.626,.488,pale)
  trim(W*.836,3.823,.79,4.49,.963,.914,'834339',1,true)
  if(mid)title('ADOLPHUS BAR',W*.836,3.839,.804,4.09,.41,pale)
  for(let j=0;j<(mid?11:4);j++){
   let angle=(j+.49)/(mid?11:4)*PI/2
   trim(W*.826,2.835+.641*cos(angle),.16+1.49*sin(angle),3.997,.229,mid?.25:.64,j%2?'b8a077':'61423b',1,true)
  }
 }
 return {p:p.slice(0,n),c:c.slice(0,n),uv:uv.slice(0,n/3*2),parts,surveyMetres:true}
}
function finishAdolphus(iterator){
 let t=iterator.next()
 while(!t.done)t=iterator.next()
 return t.value
}
// A landmark owns one active draw at any distance. Retain the inexpensive
// silhouette for immediate fallback, evict detailed buffers on departure.
const landmarkNames=['Low','Medium','High']
let adolphusVisible=-1
function landmarkBudget(){
 if(typeof waveMaxGraphics!=='undefined'&&waveMaxGraphics)return landmarkNames.length-1
 const setting=landmarkNames.indexOf(uiPrefs.landmark)
 return setting<0?landmarkNames.indexOf(gradeTitle(gradeName())):setting
}
function adolphusDetail(budget,d,prev){
 if(d>districtView())return -1
 if(budget===2&&d<(prev===2?138:120))return 2
 if(budget>=1&&d<((budget===2?211:87)+(prev>0?13:0)))return 1
 return 0
}
function landmarkRenderer(renderer,coarse,build=buildAdolphus,bounds=null){
 const hotel=build===buildAdolphus
 const [x0,x1,z0,z1]=bounds?bounds:hotel?[615,699.4,12,72]:build===buildWilson?[889,939,97,158]:build===buildMajestic?[1015,1033,184,252]:build===buildMunicipal?[1244,1277,11,75]:build===buildCourthouse?[-72,-14,34,71]:build===buildUnion?[-204,-104,-255,-162]:build===buildMerc?[956,995,12,72]:build===buildLife?[714,764,42,73]:build===buildGulf?[686,700,97,128]:build===buildKirby?[714,751,94,128]:[715,753,12,42]
 let far=null,detail=null,current=0,pending=null,next=0
 const zero=[0,0,0,0]
 return (eye,benchmark=false,opacity=1)=>{
  const d=Math.hypot(Math.max(0,x0-eye.x,eye.x-x1),Math.max(0,z0-eye.z,eye.z-z1))
  const target=adolphusDetail(landmarkBudget(),d,current)
  if(next!==target){next=target;pending=null}
  // Low is resident. Keep High drawing once per frame until Medium is
  // ready, even if a quality change is cancelled halfway through a build.
  if(target<current&&target<=0){
   detail?.dispose();detail=null;current=0
  }
  if(target<0){
   if(far&&d>districtView()+32){far.dispose();far=null}
   if(hotel)adolphusVisible=-1;return
  }
  if(current!==target){
   // A map jump always has coverage. Build fine surfaces over several frames.
   pending??=build(target)
   let step=pending.next()
    // Finish streaming before the timed camera sample, even on slow devices.
    if(benchmark)while(!step.done)step=pending.next()
   if(step.done){
    const draw=renderer.create(step.value)
    detail?.dispose();detail=draw;current=target;pending=null
   }
  }
  if(hotel)adolphusVisible=current
  const draw=detail??(far??=renderer.create(coarse))
  if(opacity>0)draw(zero,!!rideFrame,opacity)
  return true
 }
}
// Guard only the ten iron supports under the terrace. Keep the through path
// and all existing parcel, curb and street data unchanged.
function adolphusAnchor(id,i){
 const [x,z]=SECTIONS.C8.find(r=>r.id===id).p[i]
 return metres({x,z})
}
const terraceWest=adolphusAnchor('C8-P16',4),terraceEast=adolphusAnchor('C8-P18',9)
function adolphusPost(p){
 if(p.x<643||p.x>668||p.z<7||p.z>10)return false
 const m=metres(p),a=terraceWest,b=terraceEast
 const w=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/w,v=(b.z-a.z)/w
 const along=(m.x-a.x)*u+(m.z-a.z)*v,back=(m.x-a.x)*v-(m.z-a.z)*u
 const dx=(w-.72)/9,k=Math.round((along-.36)/dx)
 return k>=0&&k<10&&(along-.36-k*dx)**2+(back-3.46)**2<.405**2
}
