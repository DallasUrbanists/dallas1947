// C1-P01, county courthouse. D08/D09 footprint, D142 clock removal.
// The short parapet and four ridge animals are a reconstruction. No modern cupola.
const redPortals=[40,81,122,162]
function courthouseFrame(){
 const r=SECTIONS.C1.find(r=>r.id==='C1-P01')
 const p=r.p.map(([x,z])=>metres({x,z}))
 const doors=redPortals.map(i=>{
  const a=p[i],b=p[(i+1)%p.length],w=Math.hypot(b.x-a.x,b.z-a.z)
  return {i,a,w,u:(b.x-a.x)/w,v:(b.z-a.z)/w,span:(w-.64)/3}
 })
 const towers=r.turrets.map(([x,z,r])=>{
  const a=metres({x,z})
  return {...a,r:Math.abs(metres({x:x+r,z}).x-a.x)}
 })
 return {doors,towers}
}
let redPlan
// Keep the actual parcel test. Only the projecting stair cheeks, rail and
// outer masonry need extra clearance. Rise is shared by all three meshes.
function courthouseFoot(p){
 if(p.x< -79||p.x> -9||p.z<30||p.z>78)return 0
 const {x,z}=metres(p)
 redPlan??=courthouseFrame()
 for(const t of redPlan.towers)if((x-t.x)**2+(z-t.z)**2<(t.r+.32)**2)return -1
 for(const {a,w,u,v,span} of redPlan.doors){
  const dx=x-a.x,dz=z-a.z,d=dx*v-dz*u,h=Math.abs(dx*u+dz*v-w*.5)
  if(d< -2.5||d>2.95||h>w*.5+.23)continue
  if(h>w*.5-.69||d< -1.94||Math.abs(h-.5*span)<.56&&d<.72)return -1
  return Math.min(1.16,Math.max(0,(2.83-d)*1.16/2.21))
 }
 return 0
}
function* buildCourthouse(level){
 const m=landmarkMesh(level,SECTIONS.C1,id=>id==='C1-P01',[9000,37000,120000][level])
 const {hi,mid,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,bulb,finish}=m
 const {PI,cos,sin}=Math
 const {flower,leaf,scroll,fan,segment}=streetCarving(m)
 const plan=redPlan??=courthouseFrame(),p=rings.P01.p
 const clay='ad543b',rock='9a4936',russet='793a2b',terra='bf684a',base='726e67',stone='a49b8b',ash='c3b59f',light='e3ceb1',blue='36424e',dark='392725',oak='633c28',ink='1c2226',metal='a5824e'
 const n=hi?10:mid?7:3
 function band(w,y,h,d,col){
  if(mid)rect(w/2,y-h*.53,.062,w,.082,dark,.68)
  trim(w/2,y,d,w,h,d+.016,col)
 }
 function masonry(w,lo,top,granite=false){
  const color=granite?base:rock
  rect(w/2,(lo+top)/2,0,w,top-lo,color,.95,-6)
  if(!mid)return
  const count=Math.round((top-lo)/(granite?.439:.345)),h=(top-lo)/count
  for(let i=0;i<count;i++){
   let y=lo+h*(i+.5)
   rect(w/2,y,.008,w,h-.023,granite?'8f897f':clay,.875+.049*((i*7)%4),-6)
   if(hi){
    let L=0
    for(let j=0;L<w-.031;j++){
     const d=Math.min(w-L,(j===0 && i%2) ? .558:1.211+.213*sin(i*47+j))
     const k=sin(i*193+j*83)
     rect(L+d*.5,y,.015+.003*k,d-.024,h-.03,granite?'938d83':'b95a3e',.881+.043*k,-6)
     if(granite)line(L+.041,y+h*.379,L+d-.049,y+h*.408,.024,.025,stone)
     L+=d
    }
   }
  }
 }
 // Continuous outer ring with individually keyed voussoirs and a deep reveal.
 function arch(x,y,d,r,b,t,rich=false){
  const steps=rich?(hi?23:mid?13:7):n
  for(let i=0;i<steps;i++){
   const l=PI*i/steps,h=PI*(i+1)/steps
   const at=(a,R,D)=>pos(x+R*cos(a),y+R*sin(a),D)
   const k=rich&&i===steps>>1?.052:0
   const D=d+k,E=r+b+k
   face(at(l,r,D),at(h,r,D),at(h,E,D),at(l,E,D),i%3===0?stone:ash,.89+.08*sin(i*9),-6)
   if(rich||hi)face(at(l,r,D),at(h,r,D),at(h,r,D-t-k),at(l,r,D-t-k),base,.63+.23*cos(l))
   if(hi||rich&&mid)line(x+r*cos(l),y+r*sin(l),x+E*cos(l),y+E*sin(l),D+.004,rich?.025:.016,base)
   if(rich&&hi){
    face(at(l,E,D),at(h,E,D),at(h,E,0),at(l,E,0),base)
    const a=(l+h)/2
    if(i%2===1)flower(x+(r+b*.52)*cos(a),y+(r+b*.52)*sin(a),D+.014,.093,5,light)
   }
  }
  if(rich&&mid){
   loop(x,y,d+.018,r+.067,r+.067,.05,light,0,PI,steps)
   loop(x,y,d+.023,r+b+.047,r+b+.047,.069,stone,0,PI,steps)
  }
 }
 function pane(x,y,w,h,d=.076,round=true,decor=true){
  const r=w/2,top=y+h-(round?r:0),H=top-y
  rect(x,y+H/2,d,w,H,blue,.85,-3)
  if(round)loop(x,top,d,r,r,0,'293537',0,PI,n)
  if(round&&(mid||decor))arch(x,top,d+.103,r,.211,.11)
  if(mid){
   for(const s of [-1,1]){
    rect(x+s*(r-.042),y+H/2,d+.024,.085,H,dark)
    if(hi&&decor)trim(x+s*(r+.049),y+H/2,d+.115,.09,H,.136,terra)
   }
   rect(x,y+H*.51,d+.032,w,.077,oak)
   if(round)rect(x,top,d+.036,w,.113,dark)
   if(hi){
    rect(x,y+H*.5,d+.029,.041,H,oak)
    if(round)for(const a of [PI/3,PI*.66])line(x,top,x+r*cos(a),top+r*sin(a),d+.02,.032,oak)
   }
  }
  if(hi)trim(x,y-.061,d+.12,w+.29,.122,.179,stone)
  else rect(x,y-.061,d+.12,w+.29,.122,stone)
 }
 function shaft(x,y,d,h,r,rich=false){
  const count=rich?hi?16:8:hi?7:5
  const profile=rich&&mid?[[0,1.43],[.07,1.43],[.105,1.02],[.138,1.17],[.174,1],[.79,.84],[.81,1.05],[.84,.89],[.93,1.36],[1,1.42]]:[[0,1],[.85,.92],[1,1.31]]
  lathe(x,y,d,profile.map(([v,t])=>[v*h,t*r]),rich?'ba7760':terra,count)
  trim(x,y+.955*h,d+1.55*r,3.2*r,.103*h,3.1*r,rich?ash:stone,1,true)
  if(hi&&rich){
   for(let s of [-1,1])scroll(x+s*r*.86,y+h*.876,d+r*1.28,r*.42,s,light,PI)
   fan(x,y+.8*h,d+1.41*r,1.43*r,h*.13,5,light)
   for(let i=0;i<10;i++){
    const a=2*PI*i/10
    segment([x+cos(a)*r,y+h*.17,d+sin(a)*r],[x+.84*cos(a)*r,y+h*.79,d+.84*sin(a)*r],.022,.018,'cd8970',4)
   }
  }
 }
 function entrance(w){
  const step=(w-.64)/3,r=step*.5-.287,spring=3.39,top=5.77
  const stair=2.83
  for(let j=0;j<7;j++)trim(w/2,.15+(j+.5)*1.16/7,stair-j*.332,w-.47,1.16/7,.44,stone,.96-.034*(j%2))
  trim(w/2,1.208,.88,w-.47,.204,3.37,base,1,true)
  for(let s of [-1,1]){
   const x=w/2+s*(w/2-.16)
   for(let j=0;j<7;j++)trim(x,.42+j*.083,stair-j*.332,.315,.54+j*.166,.35,base)
   if(mid){
    const q=x-.26*s
    segment([q,1.14,2.71],[q,2.31,.51],.04,.04,dark)
    for(let i=0;i<3;i++)lathe(q,.31+.5*i,2.67-i*1.03,[[0,.033],[.84+.055*i,.033]],dark,6)
   }
  }
  for(let i=0;i<3;i++){
   const x=w/2+(i-1)*step,l=x-r,H=spring-1.31
   const back=-2.42
   rect(x,3.45,back,r*2,4.28,dark,.43)
   for(let s of [-1,1]){
    const a=x+s*r
    face(pos(a,1.31,.057),pos(a,spring,.057),pos(a,spring,back),pos(a,1.31,back),base,.44)
    const u=x+s*.459
    trim(u,2.36,back+.09,.908,2.1,.102,oak)
    rect(u,2.66,back+.12,.71,1.24,'25353a',1,-3)
    if(mid){
     trim(u,1.723,back+.131,.66,.49,.055,'89523b')
     trim(u-s*.36,2.26,back+.2,.052,.38,.1,metal)
     rect(u,2.61,back+.145,.7,.053,oak)
    }
   }
   if(hi){
    const ceiling=spring+r+.05
    trim(x,(ceiling+4.0)*.5,-1.387,.048,ceiling-4.0,.054,metal)
    lathe(x,ceiling-.127,-1.397,[[0,.081],[.061,.158],[.148,.158]],metal,8)
    lathe(x,3.826,-1.397,[[0,.238],[.07,.29],[.153,.237],[.208,.153]],metal,10)
    bulb(x,3.536,-1.397,.192,.324,'f9d9a2')
    for(const sign of [-1,1]){
     trim(x+sign*1.01,2.47,back+.178,.144,2.312,.19,terra)
     trim(x+sign*.958,3.515,back+.209,.254,.164,.211,ash)
    }
    loop(x,3.46,back+.154,1.017,.885,.088,terra,0,PI,14)
    for(let j=1;j<8;j++)line(x,3.46,x+.921*cos(PI*j/8),3.46+.776*sin(PI*j/8),back+.166,.034,metal)
    for(let j=0;j<7;j++){
     const h=1.49+j*.295
     for(const s of [-1,1])face(pos(x+s*(r-.013),h,-.011),pos(x+s*(r-.013),h,back),pos(x+s*(r-.013),h+.022,back),pos(x+s*(r-.013),h+.022,-.011),dark)
    }
   }
   if(mid)loop(x,3.46,back+.13,.91,.76,0,blue,0,PI,n)
   for(let j=0;j<n;j++){
    const pt=a=>[x+r*cos(a),spring+r*sin(a)],a=j*PI/n,b=(j+1)*PI/n
    const [X,Y]=pt(a),[U,V]=pt(b)
    face(pos(X,Y,.062),pos(U,V,.062),pos(U,top,.062),pos(X,top,.062),base,.99,-6)
    face(pos(X,Y,.062),pos(U,V,.062),pos(U,V,back),pos(X,Y,back),'63574d',.63)
    if(hi)for(const D of [-.34,-1.98]){
     const R=r-.052
     face(pos(x+R*cos(a),spring+R*sin(a),D),pos(x+R*cos(b),spring+R*sin(b),D),pos(x+R*cos(b),spring+R*sin(b),D-.079),pos(x+R*cos(a),spring+R*sin(a),D-.079),ash,.68)
    }
   }
   arch(x,spring,.29,r,.301,.24,true)
   if(hi)for(const s of [-1,1])leaf(x+s*r*.82,spring+.84*r,.12,s===1?.75:2.39,.315,.159,.086,ash)
  }
  for(let j=0;j<=3;j++){
   const x=.32+j*step
   if(j===0||j===3)trim(x,top/2,.086,.642,top,.231,base)
   else{
    rect(x,(top+spring)/2,.065,.58,top-spring,base)
    shaft(x,1.31,.036,spring-1.31,.277,true)
   }
   trim(x,spring-.065,.399,.878,.182,.71,ash,1,true)
  }
  if(mid)for(let i=0;i<2;i++)rect(w/2,5.403+i*.177,.092,w,.022,'49433f')
  if(hi)for(let i=0;i<4;i++){
   const x=.325+step*i
   fan(x,3.664,.129,.67,.81,7,stone)
   flower(x,4.614,.115,.232,8,stone)
   for(let s of [-1,1])scroll(x+s*.19,4.956,.136,.144,s,ash)
  }
 }

 function pediment(x,w,baseY,h,big){
  const d=.149,R=w*.5
  const L=pos(x-R,baseY,d),A=pos(x,baseY+h,d),B=pos(x+R,baseY,d)
  face(L,A,B,null,rock)
  // Return the gable into the roof, including the triangular cheeks.
  const length=big?15.94:8.61
  for(let s of [-1,1]){
   const q=x+s*R
   face(pos(q,baseY,d),A,pos(x,baseY+h,-length),pos(q,baseY,-length),blue)
   if(mid)segment([q,baseY+.07,d],[x,baseY+h+.07,d],.079,.079,ash,5)
   face(pos(q,baseY,d),pos(q,baseY,-length),pos(q,baseY-1,-length),pos(q,baseY-1,d),rock)
   line(q,baseY,x,baseY+h,.244,.242,stone)
   if(mid){
    line(q-s*.22,baseY,x,baseY+h-.32,.239,.124,terra)
    for(let j=1;j<=12;j++)trim(x+s*R*j/14,baseY+h*(1-j/14)-.42,.253,.157,.177,.124,clay,.82)
   }
   lathe(q,baseY-(big?7:1),.094,[[0,.23],[big?7:1,.27],[big?7.32:1.26,.38],[big?7.79:1.65,0]],stone,mid?10:6)
  }
  const count=big?5:3,t=w/(big?8.9:5.74)
  for(let j=0;j<count;j++)pane(x+(j-(count-1)*.5)*t,baseY+.1,t*.69,h*.41,.216,true,false)
  if(big){
   for(let j=-1;j<=1;j++)rect(x+j*.619,baseY+h*.623,.251,.354,.968,dark)
   trim(x,baseY+h*.498,.277,w*.371,.156,.145,terra)
   if(mid)flower(x,baseY+h*.789,.251,.362,8,terra)
  }
  bulb(x,baseY+h-.12,.129,.192,.581,stone)
 }
 // Main and Commerce have longer wings and paired dormers. The ends
 // have a single tall projecting gable with two-storey arched bays.
 for(const i of [15,38,39,40,41,42,65,81,97,120,121,122,123,124,147,162]){
  const w=wall(p[i],p[(i+1)%p.length]),center=redPortals.includes(i),end=i===40||i===122,wing=[15,65,97,147].includes(i)
  mark('Wall '+i+(center?' / recessed arcade':' / return'))
  if(center)entrance(w)
  else masonry(w,0,5.77,true)
  masonry(w,5.77,20.42)
  for(let [y,h,d,col] of [[5.77,.26,.218,stone],[10.02,.207,.158,stone],[14.16,.147,.133,terra],[19.78,.221,.204,russet],[20.21,.414,.349,terra]])band(w,y,h,d,col)
  if(hi)for(let x=.19;x<w;x+=.386)rect(x,19.948,.273,.195,.245,clay)
  if(i===81){
   // A photograph labelled 1939 shows two glazed ribbons behind the cabin.
   // Their survival and sash divisions on March 2 remain inferred.
   for(const y of [6.02,10.22]){
    trim(w/2,y+1.771,.372,w,3.51,.388,'a3967e')
    for(let a=0;a<11;a++){
     const x=w*(a+.5)/11
     rect(x,y+1.81,.398,w/11-.14,2.695,blue,.83,-3)
     if(mid){
      rect(x,y+2.62,.422,w/11,.076,ash)
      rect(x,y+1.81,.418,.039,2.69,stone)
     }
    }
    trim(w/2,y+3.42,.558,w+.19,.282,.514,ash)
   }
   for(let a=-2;a<=2;a++)pane(w/2+a*w*.186,14.61,1.615,4.61)
   for(let j=-1;j<=1;j++)pediment(w*(.5+j*.296),w*.272,20.31,j?3.11:3.78,false)
  }else if(center){
   for(let j=0;j<6;j++)pane(w*(j+.5)/6,6.37,w*.102,2.91)
   if(end){
    for(let j=-1;j<=1;j++){
     const x=w/2+j*w*.302,R=w*.133
     for(let s of [-1,1]){
      pane(x+s*.49*R,10.42,R*.76,3.37,.093,false)
      pane(x+s*.49*R,14.53,R*.76,3.04,.093,false)
     }
     loop(x,17.67,.085,R,R,0,russet,0,PI,n)
     arch(x,17.67,.236,R,.295,.17)
     if(mid){
      trim(x,17.59,.21,R*2,.11,.139,terra)
      fan(x,17.72,.107,R*1.42,R*.78,9,clay)
     }
    }
    for(let j of [-1.5,-.5,.5,1.5])shaft(w*(.5+j*.302),10.21,.174,7.45,.188,hi)
    pediment(w/2,w*.947,20.39,6.46,true)
   }else{
    for(let j=-2;j<=2;j++)pane(w/2+j*w*.19,10.42,w*.141,3.16)
    for(let j=-1;j<=1;j++){
     const x=w*(.5+j*.296)
     pane(x,14.51,w*.25,4.61)
     if(mid)trim(x,16.27,.178,.161,3.58,.155,terra)
     pediment(x,w*.272,20.31,j?3.11:3.78,false)
    }
   }
  }else if(w>3.1){
   const N=wing?4:2
   for(let j=0;j<N;j++){
    const x=w*(j+.5)/N,W=Math.min(1.47,w/N*.64)
    pane(x,1.61,W*.855,2.98,.051,false)
    pane(x,6.29,W,3.143)
    pane(x,10.41,W,3.218)
    pane(x,14.58,W,4.742)
    if(hi&&j)shaft(w*j/N,14.36,.077,4.08,.152)
   }
   if(wing)pediment(w/2,w*.651,20.35,4.42,false)
  }
  yield
 }
 // The eight survey circles are joined to the straight tangent runs.
 // Skin only exposed arcs with windows. The cone drums are complete rings.
 for(let j=0;j<8;j++){
  mark('Turret '+(j+1))
  const {x,z,r}=plan.towers[j],corner=j%4===0||j%4===3
  wall([x,z],[x+1,z])
  const center=(j<4?PI:0)+(corner?(j%4===0?1:-1)*(j<4?1:-1)*PI*.25:0)
  const count=hi?32:mid?20:10
  const ring=(a,b,R,S,col,N=count)=>lathe(0,a,0,[[0,R],[b-a,S]],col,N)
  ring(0,5.77,r,r,'89837a')
  ring(5.77,20.41,r,r,clay)
  ring(20.41,23.23,r*.971,r*.971,rock)
  if(hi)for(let i=0;i<36;i++){
   const y=.566*i,granite=y<5.7
   for(let k=0;k<32;k++){
    const a=k*PI/16,b=(k+1)*PI/16
    if(sin(center+(a+b)*.5)<(corner?-.735:-.054))continue
    const v=sin(i*147+Math.floor((k+i%2)/2)*131)
    const q=(angle,H)=>pos((r+.018)*cos(angle),H,(r+.018)*sin(angle))
    face(q(a,y),q(b,y),q(b,y+.534),q(a,y+.534),granite?'928b81':clay,.908+.049*v+.092*sin(a+.6),-6)
   }
  }
  for(const y of (mid?[5.77,10.03,14.15,19.82,20.28,23.19]:[5.77,14.15,20.28,23.19])){
   const R=y>20?r*.98:r
   lathe(0,y-.145,0,hi?[[0,R-.021],[.08,R+.13],[.22,R+.154],[.29,R+.04]]:[[0,R+.13],[.29,R+.13]],y<12?stone:terra,count)
  }
  const H=23.48,top=H+5.523
  // Alternating courses of fish-scale tile and a turned metal terminal.
  const rows=hi?19:mid?9:1
  const rad=t=>(r+.314)*(1-t)+.083*t
  for(let i=0;i<rows;i++){
   const a=i/rows,b=(i+1)/rows
   ring(H+5.523*a,H+5.523*b,rad(a),rad(b),['753f37','82483b','884d41','784139'][i%4])
  }
  ring(23.23,H,r-.04,r+.314,russet)
  lathe(0,top-.12,0,[[0,.164],[.19,.113],[.29,.165],[.42,.062],[1,0]],blue,mid?8:5)
  const N=corner?7:5
  if(hi)for(let k=0;k<24;k++){
   const a=k*PI/12
   if(sin(center+a)<(corner?-.78:-.12))continue
   lathe((r+.044)*cos(a),19.908,(r+.044)*sin(a),[[0,.108],[.31,.138]],terra,4)
  }
  for(let i=0;i<N;i++){
   const a=center+(i-(N-1)*.5)*2*PI/11
   const X=x+r*sin(a),Z=z-r*cos(a)
   wall([X,Z],[X+cos(a),Z+sin(a)])
   if(i%2===0){
    pane(0,6.35,1.057,2.893,.027,false,false)
    pane(0,20.71,.821,1.985,.015,false,false)
   }
   if(i%2===1)pane(0,1.686,.783,2.859,.039,false,false)
   pane(0,14.597,1.179,4.73,.069,true,false)
   if(hi){
    shaft(.859,14.33,-.027,4.393,.115)
    for(let h=0;h<13;h++){
     const d=h%2?.46:-.36
     rect(d,1.182+h*.78,.024,.024,.73,h<6?'574e47':russet)
    }
   }
  }
  yield
 }

 mark('Hipped slate roof and low balustrade')
 const X=-42.65,Z=52.13
 wall([X,Z],[X+1,Z])
 const outline=t=>[[-26,-15.16],[26,-15.16],[26,15.16],[-26,15.16]].map(([a,b])=>[X+a*(1-t*.594),20.29+t*6.98,Z+b*(1-t*.725)])
 const upper=outline(1),N=hi?32:mid?12:1
 for(let j=0;j<N;j++){
  const v=outline(j/N),u=outline((j+1)/N)
  for(let k=0;k<4;k++){
   const i=(k+1)%4
   face(v[k],v[i],u[i],u[k],['46515a','4f5760','48535e','525961'][j%4],.91+.034*k)
  }
 }
 face(upper[0],upper[1],upper[2],upper[3],blue)
 for(let i=0;i<4;i++){
  const A=upper[i],B=upper[(i+1)%4]
  const w=wall([A[0],A[2]],[B[0],B[2]])
  trim(w/2,27.325,.083,w,.165,.187,clay,1,true)
  if(hi)for(let j=.21;j<w-.12;j+=.431)loop(j,27.435,.021,.128,.121,.057,terra,0,PI,5)
  const s=i%2?7.76:8.46
  wall([X-s/2,Z-3.88],[X+s/2,Z-3.88])
  if(i===1)wall([X+4.23,Z-3.88],[X+4.23,Z+3.88])
  if(i===2)wall([X+4.23,Z+3.88],[X-4.23,Z+3.88])
  if(i===3)wall([X-4.23,Z+3.88],[X-4.23,Z-3.88])
  rect(s/2,29.825,0,s,5.23,rock)
  for(let j=0;j<3;j++){
   const x=s*(j+.5)/3
   rect(x,28.889,.057,1.526,3.21,dark)
   loop(x,30.495,.056,.763,.763,0,dark,0,PI,n)
   loop(x,30.495,.137,1.037,1.037,.274,clay,0,PI,n)
   if(mid)for(let k=-2;k<=2;k++)rect(x+k*.299,29.033,.101,.078,3.49,russet)
  }
  band(s,31.66,.159,.199,terra)
  for(let j=.34;j<s;j+=.766)trim(j,32.006,.206,.43,.684,.23,clay)
  trim(s/2,32.46,.34,s+.34,.28,.391,terra,1,true)
  trim(s/2,32.756,.162,s,.365,.22,blue)
  if(mid)for(let j=.19;j<s;j+=.441)trim(j,32.78,.231,.194,.406,.16,clay)
  trim(s/2,33.03,.236,s+.441,.147,.446,terra,1,true)
 }
 wall([X,Z],[X+1,Z])
 trim(0,32.97,3.887,8.462,.16,7.774,blue,1,true)
 yield
 // Folded legs, curved spine, two swept wings and a downturned open jaw.
 // Profile follows Old Red Museum, Building Highlights, Acroteria.
 for(const [i,P] of upper.entries()){
  mark('Wyvern '+(i+1))
  const u=i===1||i===2?1:-1,v=i<2?-1:1
  wall([P[0],P[2]],[P[0]+u*.87,P[2]+v*.5])
  lathe(0,27.12,0,[[0,.426],[.189,.386],[.663,.343],[.724,.421],[.817,.4]],rock,mid?10:6)
  const Y=27.92,scale=1.123
  const pt=([a,b,c=0])=>[scale*a,Y+scale*b,c*scale]
  const part=(a,b,r,s,col=clay,N=hi?8:mid?5:3)=>segment(pt(a),pt(b),scale*r,scale*s,col,N)
  const path=[[-.22,.052],[-.286,.31],[-.249,.621],[-.116,.891],[.116,1.022],[.365,.957],[.551,.771],[.67,.601],[.766,.444]]
  for(let j=1;j<path.length;j++){
   part(path[j-1],path[j],.143,.151)
   if(mid&&j<6){
    const [a,b]=path[j],t=j*.46
    part([a-.082*cos(t*.69),b+.081*sin(t)],[a-.236*cos(t*.69),b+.218*sin(t)],.079,0,terra,4)
   }
  }
  part([.76,.588],[.964,.309],.128,.062,terra)
  part([.697,.479],[.826,.225],.086,.028,rock)
  part([.59,.693],[.611,.984],.086,0,terra)
  for(let side of [-1,1]){
   const e=side*.119
   part([-.167,.107,e],[.317,.687,e],.103,.129,terra)
   part([.317,.687,e],[.093,.112,e],.074,.058)
   part([.073,.103,e],[.32,.061,e],.079,.029,terra)
   const anchor=[.3,1.013,e],tip=[-.729,1.481,e*2.47]
   const fanPts=[tip,[-.556,1.301,e*2.44],[-.498,1.214,e*2.32],[-.352,1.156,e*2.21],[-.289,1.03,e*2],[-.142,.904,e*1.96]]
   const panel=(a,b,c,col)=>face(pos(...pt(a)),pos(...pt(b)),pos(...pt(c)),null,col)
   panel(anchor,tip,[-.383,1.47,e*2.18],terra)
   panel(anchor,[-.383,1.47,e*2.18],[-.04,1.368,e*1.68],clay)
   for(let j=1;j<fanPts.length;j++)panel(anchor,fanPts[j-1],fanPts[j],j%2?rock:clay)
   if(hi){
    for(const [a,b,r] of [[-.171,.137,.103],[.299,.669,.125],[.731,.581,.093],[.405,.896,.112]]){
     lathe(scale*a,Y+scale*(b-r),e,[[0,r*.38],[r*.61,r],[r*1.61,r*.87],[r*2.11,0]],terra,7)
    }
    const rim=[tip,[-.578,1.51,e*2.371],[-.383,1.47,e*2.18],[-.04,1.368,e*1.68],anchor]
    for(let j=1;j<rim.length;j++)part(rim[j-1],rim[j],.028,.031,terra,6)
    panel(tip,rim[1],rim[2],terra)
    for(let j=1;j<6;j++){
     const y=.154*j
     part([-.329,y,e*.52],[-.186+.023*j,y-.068,e*1.13],.036,.022,terra,5)
    }
    part([.047,.859,e],[.382,.671,e],.102,.136,clay)
    part([.213,.135,e],[.373,.103,e],.06,.032,terra)
    part([.534,.707,e],[.784,.576,e],.081,.074,terra)
    part([.689,.664,e],[.834,.6,e],.042,.039,terra)
    part([.822,.402,e*.61],[.938,.34,e*.33],.05,.054,terra)
    part([.111,.568,e*1.92],[.317,.685,e*1.91],.037,.023,rock)
   }
   if(mid){
    for(let j=0;j<fanPts.length;j+=2)part(anchor,fanPts[j],.041,.012,terra,4)
    part([.564,.692,e],[.456,.924,e*1.63],.064,0,terra)
    if(hi){
     for(let j=0;j<3;j++){
      part([.23,.092,e+j*.039*side],[.371,.016,e+j*.061*side],.027,.009,terra,5)
      part([.65-j*.054,.667+j*.047,e],[.795-j*.066,.878+j*.034,e*1.61],.057,0,clay,5)
     }
     part([.741,.59,e],[.779,.56,1.28*e],.031,.027,dark,6)
     part([.84,.384,e*.33],[.831,.31,e*.33],.022,0,ash,4)
    }
   }
  }
  yield
 }
 return finish()
}

