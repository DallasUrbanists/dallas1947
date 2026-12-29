// March 1947, sheets 1, 8, 9 and 52. D262 historic exchange and D527 newsreel photos.
function* buildPacificJackson(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,loop,course,mark,windowState,title,line,lathe,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334'
 const {cos,sin,PI}=Math
 const times=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const panel=(x,l,r,b,t,d,c)=>{if(r>l+.001&&t>b+.001)rect(x+(r+l)/2,(b+t)/2,d,r-l,t-b,c,1,c===brick||c===clay?-2:-1)}
 function surround(x,b,t,w,d,c){
  for(const s of [-1,1])trim(x+s*(w+.105)/2,(b+t)/2,d,.105,t-b,d+.01,c)
  trim(x,t+.055,d,w+.22,.11,d+.01,c)
 }
 // Wall cells stop at jambs. Intrados, head, threshold and glass share an edge.
 function roomFor(x,s,door){
  if(s>1.2)return (Math.floor(x*17+s*13)%11+11)%11/11
  if(name==='Telenews')return 4
  if(name==='Supply')return x>8&&x<10?2:.24
  if(name==='SouthlandLife'&&!door||name==='Exchange'&&!door)return .24
  return 3
 }
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',rise=r,spring=arched?e-rise:e
  if(!mid&&kind==='sash'&&s>4.9){
   panel(x,-w/2,w/2,b,t,0,color)
   windowState(roomFor(x,s,door))
   rect(x,(s+e)/2,.018,2*r,e-s,glass)
   times(bars,i=>rect(l+2*r*(i+1)/(bars+1),(s+e)/2,.032,.078,e-s,iron))
   return
  }
  panel(x,-w/2,-r,b,t,0,color);panel(x,r,w/2,b,t,0,color)
  panel(x,-r,r,b,s,0,color);panel(x,-r,r,e,t,0,color)
  const quad=(A,B,C,D,k)=>face(pos(...A),pos(...B),pos(...C),pos(...D),color,k)
  for(const u of [l,h])quad([u,s,0],[u,s,z],[u,spring,z],[u,spring,0],.69)
  quad([l,s,0],[h,s,0],[h,s,z],[l,s,z],.8)
  if(arched){
   windowState(roomFor(x,s,door))
   const n=hi?22:mid?12:6
   times(n,i=>{
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+rise*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.105,r+.132,rise+.132,.122,clay,0,PI,n,.115)

  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal='53493b'
  windowState(roomFor(x,s,door))
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,.048,spring-s))
   if(arched)times(bars,i=>{
    const v=2*(i+1)/(bars+1)-1,hh=rise*Math.sqrt(1-v*v)
    rail(x+v*r,spring+hh/2,.048,hh)
   })
   rail(x,door?Math.min(e-.18,s+2.34):kind==='shop'?e-.68:(spring+s)/2,2*r,.069)
  }
  if(door){
   surround(x,s,e,2*r,.11,stone)
   rail(x,s+.19,2*r,.38)
   if(mid)for(const u of [-1,1]){
    trim(x+u*.105,s+1.15,z+.095,.036,.49,.08,gold)
    trim(x+u*r*.5,s+1.88,z+.048,r-.08,.054,.05,metal)
   }
  }else if(reduced){
   if(mid&&!hi)rect(x,(s+e)*.5,z+.02,2*r,.067,iron)
   if(hi)trim(x,s-.046,.086,2*r+.07,.092,depth+.09,stone)
  }else if(mid)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,stone)
  if(hi&&!reduced){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop')times(6,i=>{if((i+1)*(bars+1)%7)rail(l+2*r*(i+1)/7,e-.33,.03,.66)})
  }
 }
 // The facade frame runs left to right when seen from the street.
 const buff='c9b69c',grey='928777'
 function strip(w,b,t,c){panel(0,0,w,b,t,0,c)}
 function windowRow(w,b,t,n,c,frac=.58,bars=0,kind='sash'){
  const a=w/n
  times(n,i=>bay((i+.5)*a,a,b,t,a*frac,b+.19*(t-b),t-.15*(t-b),c,.18,kind,bars))
 }
 function trimTop(w,t,c){
  course(w,t-.127,.254,.16,c)
  if(mid)course(w,t-.49,.106,.103,c)
 }
 // Bridges across the shallow ledges at the head of each window group.
 function ledge(x,w,y,h,d,c=stone){trim(x,y,d,w,h,d+.018,c)}
 function roof(r,h,col='887d70'){
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,col)
  }
 }
 const cream='ece1cb',warm='fff3c4',red='792e28',mortar='a16a4a'
 // Projecting triangular cap with a modeled pitched back and underside.
 function pediment(x,y,w){
  const p=(u,h,t)=>pos(x+u*w,y+h*w,t)
  face(p(-.5,0,.19),p(.5,0,.19),p(0,.21,.19),null,stone)
  for(const i of [-.5,.5]){
   face(p(i,0,.19),p(i,0,-.015),p(0,.21,-.015),p(0,.21,.19),sand)
   if(mid)line(x+i*w,y,x,y+.21*w,.205,.071,pale)
  }
  ledge(x,w+.12,y,.12,.248)
 }
 // Texas Historical Commission, Record Street and Pacific, March 1978.
 // One tall arch spans three loft stories. The short attic arches form separate groups.
 function loft(j,w,t){
  const east=j===1,n=east?5:7,div=east?[.205,.197,.197,.197,.204]:[.11,.156,.156,.156,.156,.156,.11]
  let a=0
  times(n,i=>{
   const span=div[i]*w,x=a+span/2,wide=span*(east?.674:.74)
   const mouth=span*(east?.68:.73)
   bay(x,span,.12,4.98,mouth,.135,4.33,brick,.63,'arch',1)
   if(study&&(!east||i>1)){
    const spring=4.33-mouth/2
    rect(x,(spring+.135)/2,-.53,mouth,spring-.135,clay)
    loop(x,spring,-.53,mouth/2,mouth/2,0,clay,0,PI)
   }else{
    trim(x,2.48,-.557,mouth,.12,.096,iron,1,true)
    if(east&&i===1)for(const s of [-1,1])trim(x+s*.11,1.18,-.49,.046,.47,.153,gold)
   }
   bay(x,span,4.98,17.42,wide,5.19,16.76,brick,.31,'arch',mid?3:1)
   for(const y of [9.05,13]){
    trim(x,y,-.128,wide,1.31,.187,brick,1,true)
    ledge(x,wide+.09,y+.66,.117,.031,deep)
    if(mid)trim(x,y-.638,-.088,wide,.093,.05,clay)
   }
   if(mid)for(const y of [6.21,7.32,10.59,11.51,14.52])rect(x,y,-.237,wide,.051,iron)
   const end=i===0||i===n-1,count=east?(end?2:3):(end?1:2)
   const unit=span/count
   times(count,k=>bay(a+unit*(k+.5),unit,17.42,t,Math.min(unit*.72,1.25),17.66,20.55,brick,.265,'arch',0))
   a+=span
  })
  for(const y of [4.98,17.43])course(w,y,.146,.154,deep)
  course(w,20.99,.2,.28,clay);trimTop(w,t,brick)
  if(east){
   // The 1978 escape is on the south end. Ladders and stringers are a working interpretation.
   const x=.098*w,ys=[5.16,9.72,13.69,17.68]
   for(const y of ys){
    trim(x,y,1.21,3.41,.103,1.25,iron,1,true)
    trim(x,y+1,1.22,3.41,.055,.046,iron,1,true)
    for(const a of [-1,1]){
     trim(x+a*1.68,y+1,1.22,.043,.05,1.25,iron,1,true)
     trim(x+a*1.66,y+.5,1.23,.065,1,.075,iron,1,true)
     if(mid)trim(x+a*1.3,y-.16,1.05,.103,.27,1.08,iron)
    }
    if(mid)times(hi?19:8,i=>trim(x-1.67+3.34*(i+1)/(hi?20:9),y+.5,1.219,.025,.98,.037,iron,1,true))
   }
   for(let i=0;i<3;i++){
    const y=ys[i],dy=ys[i+1]-y
    for(const d of [.13,.87]){
     line(x-1.5,y,x+1.5,y+dy,d,.114,iron)
     line(x-1.5,y+.94,x+1.5,y+.94+dy,d,.053,iron)
    }
    if(mid)times(19,k=>trim(x-1.5+(k+.5)*3/19,y+(k+1)*dy/19,.9,.18,.057,.8,iron,1,true))
   }
   for(const s of [-1,1])trim(x+s*.33,19.96,.39,.065,4.56,.088,iron,1,true)
   times(12,i=>rect(x,17.93+i*.357,.411,.7,.049,iron))
   for(const y of [18,21.8])trim(x,y,.38,.7,.069,.4,iron,1,true)
  }
 }
 function exchange(j,w,t){
  // D262. The circa 1905 image shows a five-bay front, a side return and a raised basement.
  const front=j===3,n=5,u=w/n
  times(n,i=>{
   const x=(i+.5)*u,entry=front&&i===3
   if(entry){
    // Set the stair back into the bay so no step projects into the continuous walk.
    panel(x,-u/2,-1.68,.12,5.45,0,clay);panel(x,1.68,u/2,.12,5.45,0,clay)
    panel(x,-1.68,1.68,4.98,5.45,0,clay)
    for(const i of [-1.68,1.68])face(pos(x+i,.12,0),pos(x+i,.12,-2.04),pos(x+i,4.98,-2.04),pos(x+i,4.98,0),deep)
    face(pos(x-1.68,4.98,0),pos(x+1.68,4.98,0),pos(x+1.68,4.98,-2.04),pos(x-1.68,4.98,-2.04),sand)
    windowState(2);rect(x,3.205,-2.04,3.36,3.55,glass)
    for(const i of [-1.61,0,1.61])trim(x+i,3.205,-1.98,.108,3.55,.075,bronze)
    trim(x,3.995,-1.98,3.36,.104,.077,bronze)
    for(const i of [-.1,.1])trim(x+i,2.56,-1.888,.046,.66,.178,gold)
    trim(x,1.36,-1.757,3.36,.142,.3,edge,1,true)
    times(8,k=>trim(x,.12+(k+1)*.655/8,.16-k*.24,3.36,(k+1)*1.31/8,.24,edge))
    for(const a of [-1,1]){
     trim(x+a*1.66,3.16,.41,.36,3.56,.46,stone,1,true)
     for(const y of [1.54,4.84])ledge(x+a*1.66,.507,y,.23,.54)
     trim(x+a*1.66,.8,.47,.36,1.34,.5,stone,1,true)
    }
    ledge(x,3.97,5.17,.367,.64)
   }else{
    for(const q of [-.5,.5])bay(x+q*u*.5,u*.5,.12,1.53,.83,.35,1.22,sand,.19,'sash',0)
    bay(x,u,1.53,5.45,u*.52,2.05,4.49,clay,.23,'sash',1)
    if(hi)for(const s of [-1,1])times(6,k=>trim(x+s*u*.38,2.11+k*.417,.038,u*.22,.034,.049,deep))
   }
   bay(x,u,5.45,9.93,u*.56,5.81,8.93,brick,.32,'sash',1)
   for(const s of [-1,1])ledge(x+s*(u*.28+.084),.16,7.37,3.14,.147)
   if(i!==0||front)pediment(x,9.03,u*.715)
   else ledge(x,u*.726,9.03,.23,.24)
   bay(x,u,9.93,13.72,u*.544,10.37,13,brick,.27,'sash',1)
   ledge(x,.36,13.184,.37,.14)
   const m=i%2===0?3:2
   times(m,k=>bay(x+(k-(m-1)/2)*u*.81/m,u/m,13.72,t,u*.175,14.11,16.98,brick,.245,'arch',0))
   if(mid)times(6,k=>ledge(i*u+(k+.5)*u/6,.16,17.37,.219,.32,stone))
  })
  for(const y of [1.52,5.43,9.98,13.78,17.22])course(w,y,.18,y===5.43?.285:.163,stone)
  course(w,17.7,.26,.55,clay);course(w,t-.126,.25,.71,stone)
 }
 function insurance(r,j,w,t){
  const annex=r.id==='D5W-P14',entrance=r.id==='D5W-P07',core=r.id==='D5W-P11'
  const n=entrance||core?2:annex&&j===3?8:5,u=w/n
  if(entrance){
   bay(w/2,w,.12,5.16,3.58,.125,4.57,buff,.93,'door',3)
   for(const d of [-1,1])for(let k=0;k<3;k++)ledge(w/2+d*(1.89+.227*k),.207,2.36,4.48,.29-k*.064)
   ledge(w/2,5.06,4.87,.42,.4)
  }else times(n,i=>{
   const door=(j===1&&i===2)||(annex&&i===1)
   bay((i+.5)*u,u,.12,5.16,u*(door?.58:annex?.715:.665),door?.124:.42,4.65,buff,door?.78:.39,door?'door':'shop',door?1:2)
  })
  const top=core?t-4.13:t-.83,num=annex||entrance?9:10,h=(top-5.16)/num
  times(num,k=>{
   windowRow(w,5.16+k*h,5.16+(k+1)*h,n,k?brick:buff,k===0?.69:.52,1)
   if(k===0||k===num-2)course(w,5.16+(k+1)*h,.243,.31,stone)
  })
  times(n+1,i=>{
   ledge(Math.max(.19,Math.min(w-.19,i*u)),.359,(.13+5.14)/2,.01+5,.239)
   if(mid)ledge(Math.max(.158,Math.min(w-.158,i*u)),.304,(5.16+h+top)*.5,top-5.16-h,.089,mortar)
  })
  if(core)windowRow(w,top,t,2,clay,.49)
  else strip(w,top,t,brick)
  course(w,5.13,.22,.3);trimTop(w,t,stone)
 }
 function hotel(j,w,t){
  const n=j===6?7:4,u=w/n
  times(n,i=>{
   const lobby=j===6&&i===2,door=lobby||i===(j===6?5:1)
   bay((i+.5)*u,u,.12,4.21,u*(door?.572:.808),door?.125:.43,3.82,brick,door?.72:.321,door?'door':'shop',door?1:2)
   if(lobby)ledge((i+.5)*u,u*.902,4.05,.257,.422)
  })
  const h=(t-4.21)/3
  times(3,i=>windowRow(w,4.21+i*h,4.21+(i+1)*h,n*2,brick,.537,0))
  for(const y of [4.21,t-h])course(w,y,.19,.205,buff)
  trimTop(w,t,buff)
 }

 function news(r){
  const [A,B,C,D]=r.p.map(pt),w=wall(A,B),H=r.h+2.24
  // Conversion plan, D08. The conversion cuts into the first two shops only.
  const fascia='e6dac6',blue='243743',box=w*.247
  const U=pos(1,.12,0),O=pos(0,.12,0)
  const at=(x,d)=>[O[0]+x*(U[0]-O[0])+d*(U[2]-O[2]),O[2]+x*(U[2]-O[2])-d*(U[0]-O[0])]
  for(const [a,b]of [[B,C],[D,A]])strip(wall(a,b),.12,r.h,clay)
  const rw=wall(C,D)
  strip(rw,3.14,r.h,brick)
  times(3,i=>bay((i+.5)*rw/3,rw/3,.12,3.14,1.89,.125,2.78,brick,.37,'door',1))
  trimTop(rw,r.h,clay)
  wall(A,B)
  for(let i=0;i<4;i++){
   const d=-14-i*10
   trim(w*.5,9.306,d,3.18,.331,2.27,grey,1,true)
   trim(w*.5,9.559,d-.06,3,.18,2.15,glass,1,true)
   if(mid)for(let j=-3;j<=3;j++)trim(w*.5+j*.419,9.67,d-.053,.067,.067,2.18,iron)
  }
  const l=.55,R=6.41,z=-2.62
  panel(0,0,l,.12,3.52,0,blue);panel(0,R,w,.12,3.52,0,cream)
  for(const i of [l,R])face(pos(i,.12,0),pos(i,3.52,0),pos(i,3.52,z),pos(i,.12,z),blue)
  for(const y of [.122,3.52])face(pos(l,y,0),pos(R,y,0),pos(R,y,z),pos(l,y,z),y<1?deep:cream)
  windowState(4)
  times(6,i=>{
   const b=(R-l)/6,x=l+(i+.5)*b
   rect(x,1.82,z,b,3.4,glass)
   trim(x-b/2+.034,1.82,z+.083,.068,3.4,.091,bronze)
   trim(x,2.64,z+.083,b,.094,.089,gold)
   trim(x,.35,z+.085,b,.44,.102,bronze)
   if(mid)trim(x+(i%2?-.36:.36),1.26,z+.18,.038,.481,.124,gold)
  })
  if(hi)times(21,i=>times(9,j=>{if((i+j)%2===0)rectTile(i,j)}))
  function rectTile(i,j){
   const a=l+i*(R-l)/21,b=a+(R-l)/21,c=z*j/9,d=z*(j+1)/9
   face(pos(a,.129,c),pos(b,.129,c),pos(b,.129,d),pos(a,.129,d),buff)
  }
  // Rounded cashier's window on the left, a pair of display cases opposite.
  const b=l+.673
  for(const [bottom,top,t,c] of [[.125,.45,.638,iron],[.45,1.26,.66,red],[1.26,1.33,.72,gold],[1.33,2.63,.631,glass],[2.63,2.79,.69,gold],[2.79,3.51,.668,red]]){
   lathe(b,0,-.69,[[bottom,t],[top,t]],c,hi?24:12)
  }
  for(const y of [.45,1.26,1.33,2.63,2.79])lathe(b,0,-.69,[[y,.62],[y,y===1.26||y===1.33?.72:.69]],bronze,hi?24:12)
  for(const i of [-1,0,1])trim(b+i*.48,1.99,i?-.24:-.031,.047,1.31,.071,bronze)
  for(const x of [6.98,8.27]){
   ledge(x,1.243,1.705,2.81,.12,blue);rect(x,1.696,.145,1.139,2.686,deep)
   if(mid)for(const y of [.27,3.16])ledge(x,1.24,y,.071,.172,gold)
  }
  strip(w,3.52,r.h,fascia)
  trim(w/2,(H+r.h)/2,0,w,H-r.h,.279,fascia,1,true)
  trim(w/2,H,.062,w+.04,.108,.38,stone)
  trim(w*.765,5.31,.049,4.9,1.03,.057,blue)
  times(8,i=>rect(w*.765-2.1+i*.6,5.31,.074,.523,.91,glass))
  trim(w*.765,4.755,.561,5.1,.09,.591,bronze,1,true)
  if(mid)times(5,i=>trim(w*.765-2.23+i*1.115,5.33,.511,.041,1.099,.511,bronze,1,true))
  // Protective narrow ledge above the slot in the 1940s photograph.
  trim(w*.765,5.915,.36,5.29,.097,.393,deep,1,true)
  // Photo 85360. The globe is relief on the wall. Avoid an invented political boundary map.
  const gx=3.36,gy=7.63
  loop(gx,gy,.067,1.94,1.94,0,'678482',0,2*PI,hi?52:24,.076)
  loop(gx,gy,.11,1.98,1.98,.103,gold,0,2*PI,hi?52:24,.119)
  for(const a of [.68,1.39])loop(gx,gy,.118,a,1.88,.034,cream,0,2*PI,hi?42:20)
  for(const y of [-1.21,-.642,0,.642,1.21])rect(gx,gy+y,.121,2*Math.sqrt(1.88**2-y*y),.033,cream)
  const midX=(l+R)/2,depth=3.04
  // Two sloping arrays of letter tracks meet at the nose. Keep programs blank.
  const verts=[[.06,-.012],[.06,1.93],[midX-.29,depth],[midX+.29,depth],[7.11,1.93],[7.11,-.012]]
  for(let i=0;i<5;i++){
   const p=verts[i],q=verts[i+1]
   const a=pos(p[0],3.48,p[1]),c=pos(q[0],3.48,q[1])
   face(a,c,pos(midX,3.48,0),null,deep)
   face(pos(p[0],5.13,p[1]),pos(q[0],5.13,q[1]),pos(midX,5.13,0),null,iron)
  }
  for(let i=0;i<5;i++){
   const side=wall(at(...verts[i]),at(...verts[i+1]))
   strip(side,3.48,5.13,blue);rect(side/2,4.307,.012,side,1.27,warm,1,-7.25)
   for(let j=1;j<8;j++)rect(side/2,3.672+j*.158,.035,side,.019,iron)
   for(const y of [3.582,5.035]){
    const n=Math.ceil(side/(hi?.126:mid?.22:.395))
    times(n,k=>rect((k+.5)*side/n,y,.032,.062,.062,warm,1,-7.25))
   }
  }
  wall(A,B)
  times(mid?8:3,i=>trim(.66+i*(mid? .81:2.72),3.437,1.895,.061,.09,1.97,warm,1,true))
  if(mid)for(const x of [1.6,3.54,5.48]){
   times(hi?5:3,i=>{
    const z=.34+i*(hi?.361:.584)
    for(const sign of [-1,1])face(pos(x,3.468,z),pos(x+.07*sign,3.468,z),pos(x+.47*sign,3.468,z+.26),pos(x+.391*sign,3.468,z+.26),warm,1,-7.25)
   })
  }
  // Projecting eight-panel blade. Both faces carry their own metal edging.
  const sx=1.59
  trim(sx,8.73,2.28,.47,7.24,2.32,blue,1,true)
  for(const s of [-1,1]){
   const x=sx+s*.235
   wall(at(x,s<0?0:2.28),at(x,s<0?2.28:0))
   for(const [i,ch]of [...'TELENEWS'].entries()){
    const y=11.832-i*.892
    rect(1.14,y,.02,1.837,.867,gold)
    rect(1.14,y,.035,1.741,.79,red)
    title(ch,1.14,y,.059,1.13,.603,'fff4d7',{W:'0016335660'})
   }
   for(const u of [.102,2.178]){
    rect(u,8.73,.024,.044,7.04,warm,1,-7.25)
    if(hi)times(64,j=>rect(u,5.25+j*.11,.042,.079,.062,warm,1,-7.25))
   }
  }
  wall(A,B)
  for(const u of [-1,1])rect(sx+u*.144,8.73,2.3,.053,7.06,warm,1,-7.25)
  // Blade brackets extend to the backing above the canopy.
  for(const y of [5.38,10.64])for(const u of [-1,1])trim(sx+u*.29,y,.42,.166,.105,.451,iron,1,true)
 }
 for(const r of entries){
  mark(r.id)
  roof(r,r.h)
  if(name==='Telenews')news(r)
  else for(const [j,[x,z,u,v,b,t,street]]of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(!street||w<.35){
    const start=name==='SouthlandLife'&&b>5?b:.12
    if(name==='SouthlandLife'&&r.id==='D5W-P09'&&j===3)times(8,i=>windowRow(w,b+i*(t-b)/8,b+(i+1)*(t-b)/8,4,brick,.46))
    else if(name==='SouthlandLife'&&r.id==='D5W-P14'&&j===1)times(9,i=>windowRow(w,.12+i*(t-.12)/9,.12+(i+1)*(t-.12)/9,7,clay,.45))
    else if(name==='Texan'&&[1,10].includes(j))times(3,i=>windowRow(w,4.52+i*(t-4.52)/3,4.52+(i+1)*(t-4.52)/3,3,brick,.53))
    else if(name==='Exchange'&&j===1)times(4,i=>windowRow(w,.12+i*(t-.12)/4,.12+(i+1)*(t-.12)/4,5,clay,.41))
    else strip(w,start,t,clay)
    if(name==='Texan'&&[1,10].includes(j))strip(w,.12,4.52,brick)
   }else if(name==='Supply')loft(j,w,t)
   else if(name==='Exchange')exchange(j,w,t)
   else if(name==='SouthlandLife')insurance(r,j,w,t)
   else hotel(j,w,t)
  }
  yield null
 }
 return m.finish()
}

