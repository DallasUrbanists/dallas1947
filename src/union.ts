// Dallas Union Terminal. D64 sections 7-8, Freeman (1968), Houston St photographs.
// Use the same rigid metric frame for the mesh, walk guards and the coach view.
// The survey warp varies along this western edge. Applying it to each column
// would turn the north elevation into a diagonal across the carriage drive.
const unionFront=-104.6,unionZ=-211.5,unionHalf=43,unionDepth=31.4,midwayZ=-208
function* buildUnion(level,modern=false){
 const m=landmarkMesh(level,[],()=>false,[8900,34000,105000][level])
 const {hi,mid,mark,pos,wall,rect,face,loop,line,trim,lathe,bulb,cos,sin,PI,sqrt}=m
 const {leaf,flower,ribbon,frame,scroll,fan,segment}=streetCarving(m)
 const enamel=modern?'ebeae4':'dfdbcf',limestone=modern?'e3dfd5':'d9cebc'
 const ivory='f1e8d8',shadow='9d9284',dark='494849',granite=modern?'7d7977':'90847d'
 const mullion=modern?'c4b698':'928575',glass='32404b',metal='3c4544',copper='66503d',brass='c99d55'
 const front=()=>wall([unionFront,unionZ],[unionFront,unionZ+1])
 const back=()=>wall([unionFront-unionDepth,unionZ],[unionFront-unionDepth,unionZ-1])
 const block=(x,a,b,d,w,t,c,k=1)=>trim(x,(a+b)/2,d,w,b-a,t,c,k,true)
 const brick=(x,a,b,d,w,k=1)=>rect(x,(a+b)/2,d,w,b-a,enamel,k,-2)
 function lintel(x,y,d,w){
  trim(x,y,d+.22,w,.21,.24,limestone)
  if(mid){
   trim(x,y+.14,d+.31,w+.21,.09,.335,ivory)
   trim(x,y-.16,d+.09,w-.18,.13,.115,shadow)
   for(const s of [-1,1]){
    const f=x+s*(w/2-.35)
    trim(f,y-.52,d+.15,.32,.84,.18,limestone)
    trim(f,y-.28,d+.23,.43,.25,.25,ivory)
    if(hi){scroll(f,y-.35,d+.246,.17,s,shadow);fan(f,y-.92,d+.161,.32,.43,5,ivory)}
   }
  }
 }
 // Deep jambs, separate transom and meeting rails. Heights are given from
 // the forecourt paving. A door never inherits the adjacent granite sill.
 function opening(x,a,b,d,w,n,door=false,small=false){
  const h=b-a,y=(a+b)/2,t=w/n,u=door?.34:.18
  const z=d-u,c=door?(modern?'986843':'574638'):mullion
  rect(x,y,z,w,h,glass,door?.71:.92,-3)
  for(const s of [-1,1]){
   const l=x+s*w/2
   face(pos(l,a,z),pos(l,a,d),pos(l,b,d),pos(l,b,z),limestone,s>0?.55:.73)
   if(mid)trim(l+s*.073,y,d+.048,.148,h+.04,.074,limestone)
  }
  face(pos(x-w/2,b,z),pos(x+w/2,b,z),pos(x+w/2,b,d),pos(x-w/2,b,d),shadow,.52)
  if(!door)trim(x,a-.032,d+.122,w+.33,.138,u+.18,limestone)
  else block(x,a-.055,a+.006,d+.05,w,u+.07,'afa397')
  const bar=(X,Y,W,H,D=.054,K=c)=>hi?trim(X,Y,z+D,W,H,D+.01,K):rect(X,Y,z+D,W,H,K)
  const split=door?a+2.89:a+h*.5
  for(let j=0;j<=n;j++)bar(x-w/2+t*j,y,door?.132:.112,h,.078)
  for(const Y of [a+.045,b-.068,split])bar(x,Y,w,.119)
  if(!mid)return
  for(let j=0;j<n;j++){
   let f=x-w/2+t*(j+.5)
   if(door){
    let H=split-a,F=f+(j%2?-1:1)*(t*.5-.205)
    bar(f,a+.21,t-.092,.4,.063)
    bar(f,a+2.47,t-.09,.107,.062)
    bar(f,a+1.034,t-.09,.09,.067)
    if(hi){
     frame(f,a+1.75,z+.07,t-.204,1.34,.058,.034,'877258')
     bar(f,a+.102,t-.2,.14,.084,'9a8061')
     bar(f,(split+b)/2,.035,b-split,.034,mullion)
     bar(f,(split+b)/2,t-.1,.037,.042,mullion)
     trim(F,a+1.22,z+.135,.112,.57,.082,copper)
     for(const h of [.98,1.46])trim(F,a+h,z+.213,.067,.06,.095,brass)
     trim(F,a+1.22,z+.24,.05,.52,.053,brass,true)
     for(let s of [-1,1])bar(f+s*(t/2-.115),a+H*.5,.046,H-.13,.08,'9f8766')
    }else bar(F,a+1.2,.061,.47,.09,brass)
   }else{
    for(const s of [-1,1])bar(f+s*t/6,y,.032,h,.032)
    if(hi||!small)for(const i of [1,2,4,5])bar(f,a+h*i/6,t,.035,.038)
   }
  }
 }
 function garland(x,y,d,w,r){
  const pt=t=>[x+w*(t-.5),y-r*sin(t*PI),d+.03*sin(t*PI)]
  if(hi){
   ribbon(pt,.107,limestone,16)
   for(let i=1;i<16;i++){
    const [X,Y,D]=pt(i/16)
    leaf(X,Y,D+.02,(i<8?-.6:PI+.6)+(i%2?.47:-.35),.18,.11,.046,ivory)
   }
  }else for(let i=0;i<5;i++){let [u,v]=pt(i/5),[a,b]=pt((i+1)/5);line(u,v,a,b,d,.094,limestone)}
 }
 function crest(x,y,d,w,iron=false){
  const ground=iron?'6d675e':limestone,mark=iron?'aba192':ivory
  rect(x,y,d,w,1.38,ground,.84)
  if(!mid)return
  frame(x,y,d+.01,w,1.41,.095,.094,mark)
  loop(x,y,d+.117,.5,.59,.092,mark,0,PI*2,hi?20:10,.07)
  for(let s of [-1,1]){
   garland(x+s*(w/4+.18),y+.31,d+.083,w*.5-.65,.52)
   if(hi){
    scroll(x+s*.56,y+.22,d+.112,.193,s,mark)
    fan(x+s*(w/2-.34),y+.1,d+.094,.4,.46,6,mark)
    leaf(x+s*.18,y-.53,d+.12,s===1?.16:PI-.16,.65,.23,.072,mark)
   }
  }
  if(hi){flower(x,y,d+.093,.36,8,mark);fan(x,y+.4,d+.13,.56,.29,6,mark)}
 }
 function rail(x,y,d,w,n){
  const step=w/n
  rect(x,y,d-.29,w,1.14,'615e56')
  for(let i=0;i<n;i++){
   const X=x-w/2+step*(i+.5)
   if(hi)lathe(X,y-.53,d-.14,[[0,.151],[.095,.152],[.17,.105],[.39,.16],[.52,.148],[.88,.074],[.96,.144],[1.06,.141]],ivory,6)
   else rect(X,y,d-.065,.182,1.06,limestone)
  }
  for(let s of [-1,1])trim(x,y+s*.587,d+.086,w+.33,.13,.46,limestone)
 }
 function parapet(x,d,w,n=11){
  const a=20.14,b=22.7
  block(x,a,b,d-.335,w,.51,shadow)
  block(x,a,a+.58,d,w,.36,enamel)
  block(x,a+1.72,b,d,w,.36,enamel)
  const span=n*.403
  for(const s of [-1,1]){
   block(x+s*(w+span)/4,a+.58,a+1.72,d,(w-span)/2,.36,enamel)
   if(mid)frame(x+s*(span*.5+.67),a+1.14,d+.007,1.15,1.17,.122,.056,limestone)
  }
  rail(x,a+1.15,d,span,n)
  trim(x,b,d+.09,w+.012,.164,.95,limestone)
 }
 function band(x,d,w){
  for(const [y,h,t,c] of [[5.84,.34,.22,limestone],[6.18,.21,.37,ivory],[19.62,.72,.32,limestone],[20.09,.26,.46,ivory]])trim(x,y,d+t,w,h,t+.08,c)
  if(!mid)return
  for(const [y,h,t,c] of [[5.57,.1,.104,shadow],[6.037,.069,.31,shadow],[6.371,.17,.125,limestone],[19.14,.235,.136,shadow],[19.3,.138,.343,ivory],[19.92,.073,.41,shadow]])trim(x,y,d+t,w,h,t+.064,c)
  if(hi){
   const N=Math.floor(w/.185)
   for(let i=0;i<N;i++)rect(x-w/2+(i+.5)*w/N,19.625,d+.327,.032,.455,shadow,.76)
  }
  for(let j=-1;j<=1;j++){
   const u=x+j*w*.333
   loop(u,19.6,d+.364,.31,.31,0,limestone)
   if(hi)flower(u,19.6,d+.372,.234,8,ivory)
  }
 }

 // Flutes follow the taper and finish against a narrow uncut collar.
 function doric(x,d){
  block(x,6.32,6.56,d+.985,2.06,2.02,limestone)
  const r=.876
  lathe(x,6.5,d,hi?[[0,1],[.12,1],[.18,.955],[.23,.876],[.36,.878]]:[[0,.98],[.36,.88]],ivory)
  const N=hi?24:mid?16:10,S=hi?5:1
  const point=(i,j,t)=>{
   const f=(i+j/S)*2*PI/N,R=r-.126*t-(hi?.061*sin(PI*j/S):0)
   return pos(x+R*cos(f),6.84+11.27*t,d+R*sin(f))
  }
  for(let i=0;i<N;i++)for(let j=0;j<S;j++){
   const a=(i+(j+.5)/S)*PI*2/N
   const k=(.81+.16*sin(a+.37))*(hi?[.74,.83,1,1.12,1.08][j]:1)
   const p=t=>point(i,j,t),q=t=>point(i,j+1,t)
   face(p(0),q(0),q(1),p(1),ivory,k)
   if(hi)for(let t of [.2,.4,.6,.8]){
    const lip=P=>[P[0]+.004*sin(a),P[1],P[2]+.004*cos(a)]
    face(lip(p(t)),lip(q(t)),lip(q(t+.002)),lip(p(t+.002)),shadow,.8)
   }
  }
  lathe(x,18.1,d,mid?[[0,.75],[.13,.77],[.16,.823],[.21,.837],[.27,.765],[.46,.79],[.57,.92],[.71,1.01],[.79,1.01]]:[[0,.75],[.79,1.01]],ivory,hi?40:14)
  if(hi)for(let j=0;j<28;j++){
   let a=j*2*PI/28
   bulb(x+.827*cos(a),18.49,d+.827*sin(a),.064,.158,limestone)
  }
  block(x,18.87,19.16,d+1.06,2.135,2.12,limestone)
 }
 function arch(x,d){
  const y=12.12,R=3.39,a=6.49,b=hi?42:mid?24:12
  rect(x,(y+a)/2,d,2*R,y-a,'202d38',1,-3)
  loop(x,y,d,R,R,0,'24313d',0,PI,b)
  for(let s of [-1,1]){
   trim(x+s*(R+.23),(a+y)/2,d+.097,.47,y-a,.19,limestone,.84)
   trim(x+s*2.08,(a+y)/2,d+.067,.29,y-a,.13,mullion)
  }
  loop(x,y,d+.098,R+.47,R+.47,.462,limestone,0,PI,b,.135)
  loop(x,y,d+.076,2.196,2.196,.265,mullion,0,PI,b,.104)
  trim(x,y,d+.102,2*R,.31,.182,mullion)
  for(let u of [-1,1])rect(x+u*1.12,(a+y)/2,d+.053,.059,y-a,mullion)
  if(mid){
   for(let r of [1.02,2.86])loop(x,y,d+.049,r,r,.049,mullion,0,PI,b)
   for(let j=1;j<12;j++){
    let f=j*PI/12,q=j%2?2.12:0
    line(x+q*cos(f),y+q*sin(f),x+R*cos(f),y+R*sin(f),d+.055,j%3?.055:.106,mullion)
   }
   loop(x,y,d+.171,R+.54,R+.54,.1,ivory,0,PI,b,.12)
   for(let j=-5;j<=5;j++)rect(x+j*.56,(a+y)/2,d+.039,.027,y-a,'91877c')
   for(let j=1;j<5;j++)rect(x,a+(y-a)*j/5,d+.056,6.78,j===3?.105:.042,mullion)
   if(hi){
    for(let j=1;j<25;j++){
     const t=PI*j/25
     line(x+3.4*cos(t),y+3.4*sin(t),x+3.85*cos(t),y+3.85*sin(t),d+.104,.026,shadow)
    }
    for(let j=-1;j<=1;j++)frame(x+j*2.19,7.19,d+.116,2.08,1.27,.052,.022,mullion)
   }
  }
 }
 function urn(x){
  const d=.3
  block(x,6.26,6.54,d+.57,1.14,1.14,limestone)
  lathe(x,6.54,d,mid?[[0,.422],[.16,.422],[.23,.272],[.38,.214],[.51,.433],[.7,.61],[1.11,.64],[1.28,.536],[1.56,.694],[1.605,.76],[1.72,.76],[1.74,.622],[1.64,.58],[1.51,0]]:[[0,.4],[.32,.233],[.72,.61],[1.23,.59],[1.73,.76],[1.74,0]],limestone)
  if(!mid)return
  for(let s of [-1,1]){
   loop(x+s*.619,7.515,d+.064,.229,.238,.092,ivory,0,2*PI,hi?18:8,.163)
   garland(x+s*.29,7.664,d+.631,.576,.232)
  }
  if(hi){
   for(let j=0;j<14;j++){
    const f=j*2*PI/14
    segment([x+.334*cos(f),6.958,d+.334*sin(f)],[x+.573*cos(f),7.26,d+.573*sin(f)],.047,.088,ivory,5)
   }
   flower(x,7.56,d+.66,.185,8,ivory)
   lathe(x,7.895,d,[[0,.603],[.06,.649],[.099,.64]],ivory,24)
  }
 }
 function wainscot(x,d,w){
  const f=x-w/2,N=Math.ceil(w/2.05)
  rect(x,1.068,d+.012,w,1.84,granite)
  if(mid){
   for(let i=1;i<N;i++)rect(f+w*i/N,1.052,d+.021,.021,1.77,dark)
   trim(x,1.956,d+.058,w,.109,.08,'ab9f92')
  }
 }
 function baseBay(x,d,w,n,width){
  const a=.16,b=4.86
  for(let s of [-1,1]){
   let f=x+s*(w+width)/4,l=(w-width)*.5
   block(f,.02,b,d,l,.62,enamel)
   wainscot(f,d,l)
  }
  block(x,b,6.33,d,w,.62,enamel)
  opening(x,a,b,d,width,n,true)
  trim(x,b+.144,d+.079,width+.46,.287,.128,limestone)
  if(hi){
   for(let s of [-1,1]){
    const i=x+s*(width/2+.161)
    frame(i,3.36,d+.075,.22,2.89,.046,.037,limestone)
   }
   for(let j=0;j<6;j++)rect(x,5.07+j*.096,d+.092,width+.35,.017,shadow)
  }
 }
 front()
 mark('01   Brick shell and upper hall')
 // The station-side curb aligns with the original platform paving.
 block(0,.026,.16,4.31,110,35.71,'c8b8a0')
 block(0,.027,.148,11.36,110,7.05,'a69a85')
 block(0,.025,.224,-31.4,110,8.68,'b8aa94')
 if(mid)for(let j=-17;j<=17;j++){
  rect(j*3, .101,4.312,.028,.115,shadow)
  const q=j*3
  face(pos(q,.162,-1.4),pos(q+.019,.162,-1.4),pos(q+.019,.162,4.32),pos(q,.162,4.32),shadow)
 }
 // Lower support stops behind the door reveals. Full-depth shadow walls
 // are interrupted at the upper portico and the paired entrances.
 block(0,.016,20.16,-4.82,86,26.58,enamel)
 block(0,.017,6.33,-1.873,86,2.96,enamel)
 block(0,20.16,21.33,-5.33,84.38,25.19,'817970')
 block(0,21.32,24.32,-6.14,40.24,21.34,enamel)
 block(0,24.32,24.58,-6.01,40.56,21.63,'897f71')
 block(0,24.57,24.7,-6.2,40.13,21.24,'665f58')
 for(let s of [-1,1]){
  block(s*28.99,6.3,20.16,-1.537,28.02,3.31,enamel)
  block(s*32.35,.016,6.33,-1.754,21.3,.145,enamel)
 }
 // Slim returns at each side of the entrance blocks.
 for(const s of [-1,1])block(s*10.5,.02,6.32,-.365,10.5,1.513,'423f3d')
 mark('02   Granite base and paired ticket entrances')
 for(let s of [-1,1]){
  baseBay(s*10.5,0,10.5,6,7.34)
  baseBay(s*27.67,-1.22,11.94,6,6.54)
  block(s*18.725,.016,6.36,.095,5.95,2.03,enamel)
  wainscot(s*18.725,.096,5.95)
 }
 block(0,.016,6.35,-.36,10.5,1.6,enamel)
 block(0,.016,2.21,.021,10.5,.42,enamel)
 block(0,4.85,6.34,.021,10.5,.42,enamel)
 wainscot(0,.021,10.5)
 for(let s of [-1,1])block(s*4.163,2.21,4.85,.021,2.174,.42,enamel)
 opening(0,2.21,4.85,.021,6.15,3)
 if(!modern&&mid)for(let j=-18;j<=18;j++)rect(j*.162,3.53,-.064,.043,2.6,metal)
 if(modern){trim(0,1.135,.116,5.92,.84,.084,limestone);frame(0,1.135,.118,5.63,.67,.056,.012,shadow)}
 yield
 mark('03   Vault, fanlights and fluted columns')
 block(0,6.15,6.45,.05,31.5,4.94,limestone)
 block(0,19.09,20.18,.037,31.5,4.92,enamel)
 for(let j=-1;j<=1;j++){
  const x=j*10.5
  arch(x,-4.785)
  const N=mid?18:6
  for(let l=0;l<N;l++){
   const vault=(k,d)=>{let u=k*2/N-1;return pos(x+5.25*u,17.35+1.7*sqrt(Math.max(0,1-u*u)),d)}
   face(vault(l,-4.86),vault(l+1,-4.86),vault(l+1,-.2),vault(l,-.2),'928678',.69+.12*cos(PI*l/N))
  }
  for(let s of [-1,1]){
   doric(x+s*3.09,-.888)
   if(mid){
    let X=x+s*4.37
    trim(X,10.02,-4.628,.34,.79,.21,metal)
    bulb(X,9.93,-4.432,.233,.62,'f2dba7')
    lathe(X,9.82,-4.432,[[0,.064],[.118,.198]],metal,8)
   }
  }
  for(let h of [6.69,7.053])trim(x,h,-.45,4.68,.059,.073,metal,1,true)
  if(mid)for(let k=-7;k<=7;k++)rect(x+k*.307,6.789,-.41,.035,.68,metal)
  parapet(x,0,10.5)
  yield
 }
 for(let s of [-1,1]){
  block(s*5.25,6.4,19.13,.018,2.07,1.94,enamel)
  brick(s*5.25,6.4,19.13,.023,2.07)
  urn(s*4.04)
 }
 band(0,.04,31.5)

 mark('04   Pavilions, cast iron and pilasters')
 for(let s of [-1,1]){
  const x=s*18.725,f=s*27.67,e=s*38.32
  block(x,6.32,23.54,.093,5.95,1.73,enamel)
  brick(x,6.34,19.15,.099,5.95)
  if(mid)frame(x,12.81,.104,3.25,10.89,.145,.111,limestone)
  rect(x,11.62,.121,.71,4.03,dark)
  if(mid)for(let i=-1;i<=1;i++)rect(x+i*.188,11.62,.142,.053,4.04,mullion)
  loop(x,16.37,.13,.884,.884,.137,limestone,0,PI*2,hi?32:12,.038)
  if(mid){
   loop(x,16.37,.132,.738,.738,0,shadow)
   flower(x,16.37,.151,.729,14,ivory)
   if(hi)for(let k=0;k<14;k++){
    let a=k*PI/7
    leaf(x,16.37,.23,a+.22,.52,.19,.136,limestone)
   }
  }
  crest(x,21.867,.103,3.46)
  trim(x,23.54,.208,6.05,.224,1.95,limestone)
  band(x,.096,5.95)
  // The flanking walls sit four feet back, with tripartite lights and consoles.
  for(const [u,W] of [[f,11.94],[e,9.36]]){
   block(u,6.31,20.16,-1.448,W,.24,enamel)
   brick(u,6.33,19.18,-1.442,W)
   band(u,-1.22,W)
   parapet(u,-1.22,W,u===e?9:11)
  }
  opening(f,6.99,14.07,-1.223,6.21,3)
  for(let h of [-1,1]){
   const X=f+h*2.014
   trim(X,10.575,-1.034,.411,7.28,.44,limestone)
   trim(X,14.16,-.96,.684,.31,.53,ivory)
   if(mid){
    trim(X,13.866,-.981,.56,.29,.481,shadow)
    fan(X,13.722,-.973,.527,.324,6,ivory)
   }
  }
  lintel(f,14.53,-1.22,7.46)
  opening(f,15.97,18.39,-1.221,3.67,2,false,true)
  block(e,.016,6.32,-1.484,9.36,.38,enamel)
  block(e,.02,2.12,-1.22,9.36,.32,enamel)
  block(e,5.02,6.32,-1.22,9.36,.32,enamel)
  for(const side of [-1,1]){
   let X=e+side*3.4
   block(X,2.12,5.02,-1.22,2.56,.29,enamel)
   trim(X,12.78,-.984,1.3,12.85,.49,limestone)
   if(mid)for(let j=-3;j<=3;j++){
    rect(X+j*.16,12.764,-.977,.084,11.64,shadow)
    if(hi)rect(X+j*.16+.036,12.764,-.966,.017,11.66,ivory)
   }
   for(let y of [6.63,18.86])trim(X,y,-.812,1.636,.504,.66,limestone)
  }
  wainscot(e,-1.22,9.36)
  opening(e,2.12,5.02,-1.22,4.24,2)
  for(const [a,b] of [[8.79,13.53],[15.49,18.84]])opening(e,a,b,-1.22,4.24,2)
  for(let y of [7.648,14.52])crest(e,y,-1.258,4.25,true)
  yield
 }
 mark('05   End walls and carriage marquee')
 for(let s of [-1,1]){
  wall([unionFront-16.31,unionZ+s*43],[unionFront-16.31-s,unionZ+s*43])
  // Close both short returns of the recessed wings.
  block(0,.017,20.16,.019,30.18,.28,enamel)
  brick(0,1.96,19.1,.026,30.18)
  band(0,.036,30.18)
  for(let j=-2;j<=2;j++){
   let x=j*5.89
   parapet(j*6.036,0,6.036,7)
   opening(x,8.7,13.57,.243,2.93,2)
   lintel(x,13.88,.222,3.62)
   opening(x,15.86,18.54,.243,2.94,2,false,true)
   if(s===1&&Math.abs(j)<=1||s===-1&&j===1&&!modern){
    // Inset the backing behind the doors, even at low detail.
    opening(x,.16,4.63,.416,4.27,4,true)
   }else{
    wainscot(x,.03,5.89)
    opening(x,2.09,4.78,.24,2.97,2)
   }
   if(mid){
    frame(x,7.42,.039,2.78,1.31,.097,.071,limestone)
    if(hi){flower(x,7.42,.062,.414,9,limestone);garland(x,7.76,.081,1.93,.676)}
   }
  }
  if(s===-1&&!modern){
   // Broad low canopy visible in the early south end photograph. Exact
   // extent and survival on the game date are uncertain.
   block(6.17,4.89,5.12,5.26,17.46,5.34,metal)
   trim(6.17,5.08,5.34,17.57,.18,.24,'757768',1,true)
   for(let x of [-2,3.8,9.67,14.55]){
    trim(x,4.73,5.3,.139,.24,5.35,metal,1,true)
    if(mid)lathe(x,.162,4.84,[[0,.132],[.38,.132],[.57,.084],[4.24,.084],[4.53,.155]],metal,10)
    else block(x,.15,4.71,4.91,.166,.16,metal)
   }
  }
  if(s===1&&!modern){
   block(0,4.84,5.078,5.94,21.33,6.02,metal)
   for(let y of [4.79,5.164])trim(0,y,6.028,21.49,.116,.23,'777566',1,true)
   for(let j=-10;j<=10;j+=2){
    trim(j,4.687,5.98,.102,.236,5.96,metal,1,true)
    if(mid){
     for(let k=0;k<4;k++)loop(j-.71+k*.47,5.333,5.97,.229,.231,.039,metal,0,PI,hi?10:5,.053)
     if(hi)fan(j,5.164,6.013,.45,.46,7,metal)
    }
   }
   for(let i=-2;i<=2;i++){
    const X=i*4.8
    trim(X,4.21,.29,.23,1.36,.285,metal)
    for(let j=0;j<10;j++){
     const q=t=>pos(X,3.52+1.25*sqrt(t),.15+5.48*t)
     const a=q(j/10),b=q((j+1)/10),u=p=>[p[0]+.128,p[1],p[2]]
     face(a,b,u(b),u(a),metal)
     for(let s of [0,.128]){const p=t=>{let v=q(t);v[0]+=s;return v}
      const A=p(j/10),B=p((j+1)/10),up=a=>[a[0],a[1]+.117,a[2]]
      face(A,B,up(B),up(A),metal)}
    }
    bulb(X,4.292,3.5,.17,.48,'f6db9f')
   }
  }
  yield
 }
 back()
 mark('06   West concourse and baggage side')
 const d=.231
 for(let i=-4;i<=4;i++){
  let x=i*9.55
  parapet(x,0,9.55,9)
  const many=i%3!==0
  for(let h of [8.72,15.65]){
   const shift=!modern&&h<10&&(i===-1||i===0)
   const X=shift?x+(i===-1?-1.62:2.67):x
   opening(X,h,h+(h>15?2.83:4.95),d,many&&!shift?6.22:3.56,many&&!shift?4:2,false,true)
  }
  lintel(x,13.99,d,many?6.83:4.21)
  if(i%2)opening(x,.224,4.76,.397,5.12,4,true)
  else{wainscot(x,.016,9.55);opening(x,2.16,4.62,d,4.1,2)}
  if(i===0)yield
 }
 band(0,.07,86)
 if(!modern){
  mark('07   Enclosed passenger midway and platform stairs')
  // Retain the playable midway alignment. The historic southern stair
  // reached a west-side concourse. Its exact gate positions are unresolved.
  // Passage height leaves clearance above the entire operating consist.
  const B=midwayZ,L=67.68,C=-136-L/2
  wall([C,B-3],[C+1,B-3])
  block(0,6.63,7.23,0,L,6,shadow)
  block(0,7.23,11.37,-.17,L,5.66,'b5aa93')
  block(0,11.37,11.64,.29,L+.47,6.58,metal)
  for(let s of [-1,1]){
   wall([C,B+s*3],[C-s,B+s*3])
   for(let j=-10;j<=10;j++){
    let x=j*3.15
    rect(x,9.35,-.122,2.63,2.58,glass,.85,-3)
    if(mid){
     trim(x,10.72,-.024,2.82,.135,.166,limestone)
     trim(x,8.026,-.049,2.77,.12,.173,limestone)
     for(let a of [-1,0,1])rect(x+a*.64,9.35,-.094,.071,2.61,mullion)
     for(let y of [9.16,10.09])rect(x,y,-.083,2.64,.07,mullion)
    }
   }
   trim(0,7.368,.01,L,.21,.25,limestone)
  }
  for(let j=0;j<5;j++){
   const X=-146.95-12.4*j
   wall([X,B],[X+1,B])
   block(0,.19,6.66,1.65,1.49,3.3,'a99a80')
   // Enclosed stairs run toward the north along the raised island.
   const W=.845
   for(let s of [-1,1]){
    let pt=(z,y)=>pos(s*W,y,-z)
    face(pt(1.53,.24),pt(1.53,6.89),pt(9.7,.57),pt(9.7,.24),'b7aa96',s===1?.93:.72)
    if(mid)for(let i=0;i<14;i++){
     let z=1.62+.55*i
     face(pt(z,.28),pt(z+.06,.28),pt(z+.06,6.67-.767*(z-1.56)),pt(z,6.67-.767*(z-1.56)),shadow)
    }
   }
   face(pos(-W,6.89,-1.53),pos(W,6.89,-1.53),pos(W,.57,-9.7),pos(-W,.57,-9.7),metal)
   block(0,.24,5.08,-3.87,1.69,5.88,'ac9d87')
   wall([X,B+9.71],[X-1,B+9.71])
   rect(0,2.634,.062,1.69,4.8,metal)
   if(mid){
    for(let s of [-1,1])rect(s*.387,2.06,.08,.69,3.38,glass)
    for(let i=-4;i<=4;i++)rect(i*.179,2.64,.107,.044,4.69,mullion)
    rect(0,3.8,.116,1.69,.107,mullion)
   }
   block(0,4.97,5.19,.253,1.98,.86,metal)
  }
 }
 return m.finish()
}
