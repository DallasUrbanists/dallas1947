// Magnolia 02. D08 sheet 8, block 77. D52, pp. 4-9. March 1947.
// Metric drawing primitives follow Adolphus 01. Explicitly isolate the
// eight C9 sections rendered here. Their original collisions stay in place.
function magnoliaPart(id){return /^C9-(P(17|18|19|20|21|22)|R19|R20)$/.test(id)}
function* buildMagnolia(level,modern=false){
 const hi=level===2, mid=level>=1
 const stone='d6c6b3',pale='eddfc8',edge='b4a18e',sand='c1aa8e',deep='756253',red='794835',
   rose='86594c',grape='4a2927',brick='673c31',mortar='8a6050',iron='382f2c',bronze='4e594d',
   patina='57796e',slate='53616a',gold='d3a766',shade='29252a',glass='3b4851',night='232c33'
 const {sin,cos,PI,sqrt}=Math
 const cache=new Map(), parts=[], rings={}
 let size=[8000,26000,72000][level]*9,n=0
 let p=new Float32Array(size),c=new Float32Array(size),uv=new Float32Array(size/3*2)
 function reserve(){
  if(n+18<=p.length)return
  function grow(a){let b=new Float32Array(a.length*2);b.set(a);return b}
  p=grow(p);c=grow(c);uv=grow(uv)
 }
 function mark(name){parts.push([name,n/9])}
 function point([x,z]){const a=metres({x,z});return [a.x,a.z]}
 for(const r of SECTIONS.C9)if(magnoliaPart(r.id))rings[r.id.slice(3)]={...r,p:r.p.map(point)}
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
  if(x===X&&y===Y)return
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
 function shell(id,h,col,base=0,roof='6c635c'){
  const r=rings[id],q=r.p
  for(let i=0;i<q.length;i++){
   const w=wall(q[i],q[(i+1)%q.length])
   rect(w/2,(base+h)/2,0,w,h-base,col,1,col===brick||col===red?-2:-1)
  }
  if(id==="P17"||id==="P21")return
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{let [x,z]=point([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,roof)
   if(base>0)face(...[0,2,4].map(j=>{let [x,,z]=at(j);return [x,base,z]}),null,deep)
  }
 }
 function blank(x,z,w,d,h,col,y=0){
  wall([x,z],[x+w,z]);trim(w/2,(h+y)/2,0,w,h-y,d,col,1,true)
 }
 function title(s,x,y,d,w,h,col){
  const glyph={M:'0600336066',A:'06306066 1454',B:'0600406123330363446606',C:'61100105166665',D:'06004062644606',E:'60000666 0353',F:'060060 0353',G:'6101000606666333',H:'0006 6066 0363',I:'0060 3036 0666',L:'000666',N:'06006660',O:'100105165665615010',P:'06005061625303',R:'06005061625303 3366',S:'61100102135364651605',T:'0060 3036',U:'000516566560',Y:'003360 3336'}
  let dx=w/s.length
  for(let i=0;i<s.length;i++)for(let stroke of (glyph[s[i]]||'').split(' ')){
   const px=k=>x-w/2+dx*(i+.128+.122*Number(stroke[k])),py=k=>y+h*(.5-Number(stroke[k+1])/6)
   for(let j=2;j<stroke.length;j+=2)line(px(j-2),py(j-2),px(j),py(j),d,Math.min(h*.13,dx*.14),col)
  }
 }
 // Retain the C9 floor polygons and heights including the low court and fan house.
 mark('Surveyed masses')
 for(let r of Object.values(rings))shell(r.id.slice(3),r.h===102.413?98.26:r.h,'cdb99e',0,'736e64')
 const L=715.25,A=726.76,B=735.18,R=746.78,F=11.89,N=41.81
 const green='547b71',chalk='ebdcc3',copper='477068',pitch=3.53,lip=92.29
 function ionic(x,y,d,r,h){
  lathe(x,y,d,[[0,r*1.27],[.36,r*1.27],[.49,r],[h-.54,r*.86],[h-.35,r*1.3],[h-.18,r*1.4]],stone,hi?14:mid?8:5)
  trim(x,y+h-.12,d+1.4*r,3.2*r,.26,2.8*r,pale,1,true)
  if(mid)for(let sign of [-1,1]){
   loop(x+sign*r,y+h-.42,d+r*1.32,.52*r,.52*r,.23*r,pale,0,2*PI,hi?12:6)
   if(hi)loop(x+sign*r,y+h-.42,d+r*1.34,.23*r,.23*r,0,deep,0,2*PI,8)
  }
 }
 function windowBay(x,y,w,h,small=false){
  let i=Math.floor(31*x+13*y)%7,col=[glass,'536474','3b4954','455967','655b4e','546370',night][i]
  if(mid)rect(x,y,.060,w+.16,h+.18,deep,.77)
  rect(x,y,.083,w,h,col,1,-3)
  if(!mid)return
  rect(x,y+.06,.107,w,.075,edge)
  if(hi){
   trim(x,y-h/2-.085,.205,w+.26,.14,.21,stone)
   rect(x-w*.5-.047,y,.106,.065,h+.05,stone)
   rect(x,y+h/2+.076,.11,w+.22,.09,edge)
   if(!small&&i===2)rect(x,y+.36*h,.097,w,.26*h,'988875')
  }
 }
 function facade(U,V,groups,low=4,last=25,top=true){
  const w=wall(U,V),unit=(w-.96)/groups.length
  for(let floor=low;floor<=last;floor++){
   let y=14.63+pitch*(floor-3.5)
   for(let j=0;j<groups.length;j++){
    let x=.48+unit*(j+.5),q=groups[j],space=unit*.824/q
    for(let k=0;k<q;k++)windowBay(x+space*(k-(q-1)/2),y,Math.min(space*.745,1.20),2.15)
    if(mid&&[10,18,25].includes(floor)){
     rect(x,y+1.39,.123,unit*.84,.31,edge,.75)
     if(hi)for(let k=-3;k<=3;k++)loop(x+k*unit*.106,y+1.26,.151,.145,.238,0,chalk,0,PI,6)
    }
   }
  }
  for(let j of [9,17,24])if(low<=j&&last>=j)course(w,14.63+(j-3)*pitch,.18,.24)
  if(top){
   course(w,lip-.24,.39,.34,pale);course(w,lip+.36,.52,.62,stone);course(w,lip+.88,.26,.91,chalk)
   if(mid)for(let i=0;i<Math.floor(w/.51);i++)trim((i+.5)*w/Math.floor(w/.51),lip+.06,.52,.23,.31,.24,stone)
  }
 }
 mark('Sash and shell bands')
 facade([L,F],[A,F],[2,1,2]);facade([B,F],[R,11.98],[2,1,2])
 yield
 facade([L,N],[L,F],[3,3,3,3,3]);yield
 facade([R,11.98],[746.6,35.96],[3,3,3,3]);yield
 facade([746.6,41.9],[L,N],[3,3,3,3,3]);yield
 facade([A,F],[726.67,23.97],[2,2,2])
 facade([735.09,23.97],[B,F],[2,2,2])
 facade([726.67,28.36],[735.09,28.36],[3,3],7)
 wall([726.67,23.97],[735.09,23.97])
 for(let i=0;i<3;i++)for(let j=0;j<5;j++)windowBay(.91+1.63*j,16.8+i*3.91,1.08,2.24)
 facade([752.31,35.96],[752.22,41.9],[2],4,25,false)
 facade([752.22,41.9],[746.6,41.9],[2],4,25,false)
 facade([746.6,35.96],[752.31,35.96],[2],4,25,false)
 yield
 mark('Commerce and Akard')
 function base(U,V,centres,main=false){
  const w=wall(U,V),k=w/centres
  rect(.5*w,7.31,.025,w,14.62,stone)
  // Same elevation as roundedWalk. D52 does not fix a historic threshold
  // height. Break the window plinth at both doors and assume a level entry.
  const grade=.15,doorBay=centres===7?3:-1
  const half=.36*k,center=(doorBay+.5)*k
  function plinth(start,end){
   trim((start+end)/2,.47,.25,end-start,.90,.265,'978878')
  }
  if(doorBay<0)plinth(-.035,w+.035)
  else{
   plinth(-.035,center-half);plinth(center+half,w+.035)
   trim(center,grade-.045,.26,2*half,.09,.28,'918579')
  }
  for(let y of [5.1,9.54,10,13.84,14.47])course(w,y,.27,y===14.47?.48:.25,pale)
  for(let j=0;j<centres;j++){
   let x=(j+.5)*k,gate=main&&j===3
   if(!gate){
    for(let side of [-1,1])windowBay(x+side*k*.174,11.95,k*.286,2.75)
    if(hi)for(let s of [-1,1])trim(x+s*k*.393,11.93,.194,.13,3.53,.18,chalk)
   }
   const door=j===doorBay,bottom=door?grade:1.04,top=4.89
   rect(x,(bottom+top)/2,.086,k*.72,top-bottom,night)
   for(let r=-1;r<=1;r++){
    let xx=x+r*.221*k
    rect(xx,7.31,.10,k*.19,3.46,glass,1,-3)
    if(mid)rect(xx,7.42,.122,k*.19,.082,edge)
    if(door){
     // Bronze-framed leaves, low kick plates and glazed transom.
     const width=k*.206
     rect(xx,1.395,.12,width,2.49,'634c35')
     rect(xx,1.492,.14,width-.145,2.05,'293635',1,-3)
     rect(xx,grade+.128,.16,width,.256,'826744')
     rect(xx,3.735,.12,width,2.006,'354549',1,-3)
     if(mid){
      rect(xx,2.68,.149,width+.068,.126,bronze)
      rect(xx,1.11,.15,width-.095,.092,bronze)
      trim(xx+.32*width,1.14,.202,.047,.42,.063,gold)
      for(let side of [-1,1])rect(xx+side*(width/2-.024),1.395,.17,.048,2.49,bronze)
     }
    }else{
     rect(xx,2.96,.105,k*.206,3.49,'455563',1,-3)
     if(mid)rect(xx,3.92,.134,k*.218,.088,bronze)
    }
   }
   if(modern&&!gate&&main){
    face(pos(x-k*.4,4.81,.18),pos(x+k*.4,4.81,.18),pos(x+k*.4,3.74,1.58),pos(x-k*.4,3.74,1.58),green)
    trim(x,3.65,1.6,k*.805,.29,.06,copper)
   }
   if(mid)for(let s of [-1,1])trim(x+s*k*.36,4.99,.23,.16,8.82,.21,edge)
  }
  for(let j=0;j<=centres;j++){
   let x=Math.max(.4,Math.min(w-.4,j*k))
   if(main&&(j===3||j===4))ionic(x,grade,.44,.416,9.34)
   else for(let s of [-1,1]){
    let xx=x+s*.229
    trim(xx,4.91,.28,.378,8.76,.27,chalk)
    for(let y of [.68,8.92,9.29])trim(xx,y,.394,.493,.22,.38,stone)
    if(hi)loop(xx,9.08,.414,.146,.15,.047,pale)
   }
  }
  if(main){
   let x=w/2
   rect(x,10.77,.10,4.09,1.49,night)
   loop(x,11.5,.116,2.04,2.03,0,glass,0,PI)
   loop(x,11.5,.52,2.42,2.36,.376,chalk,0,PI,hi?32:14,.41)
   rect(x,11.51,.182,4.07,.11,bronze);rect(x,11.78,.182,.13,3.15,bronze)
   for(let s of [-1,1])trim(x+s*2.22,10.82,.52,.38,1.42,.42,chalk)
   if(hi)for(let j=1;j<22;j++)line(x+2.055*cos(PI*j/22),11.5+2*sin(PI*j/22),x+2.42*cos(PI*j/22),11.5+2.36*sin(PI*j/22),.544,.033,sand)
   if(mid)title('MAGNOLIA BUILDING',x,14.157,.294,5.56,.329,deep)
   trim(x,14.81,.76,6.1,.28,1.03,stone,1,true)
   // Ulysses Ricci group. Paired figures and cartouche in low relief.
   bulb(x,14.84,.31,.98,2.41,edge);loop(x,15.92,1.21,.82,1.08,.18,pale)
   for(let s of [-1,1]){
    if(mid)for(let j=0;j<2;j++){
     let xx=x+s*(1.39+j*1.02),h=1.56-j*.47
     lathe(xx,14.94,.47,[[0,.49],[.57,.34],[h,.405],[h+.14,.148]],stone,hi?10:5)
     bulb(xx,15.04+h,.48,.238,.503,pale)
     line(xx,14.9+h,x+s*.68,16.24,.84,.21,chalk)
    }
    line(x,17,x+s*1.54,17.53,.64,.28,pale)
   }
  }
 }
 base([L,F],[R,11.98],7,true);base([L,N],[L,F],7)
 base([R,11.98],[752.58,11.98],1)
 yield
 mark('Open court bridge')
 const span=wall([A,F],[B,F]),r=span/2,steps=hi?36:mid?20:10
 for(let j=0;j<steps;j++){
  const pt=(i,t)=>pos(r-r*cos(i*PI/steps),56.52+2.34*sin(i*PI/steps),t)
  const a=pt(j,.05),b=pt(j+1,.05),raise=q=>[q[0],60.16,q[2]]
  face(a,b,raise(b),raise(a),stone)
  face(a,pt(j,-1.36),pt(j+1,-1.36),b,edge,.67)
  face(pt(j,-1.36),pt(j+1,-1.36),raise(pt(j+1,-1.36)),raise(pt(j,-1.36)),sand)
 }
 loop(r,56.52,.233,r+.43,2.77,.43,chalk,0,PI,steps,.19)
 for(let y of [59.93,63.43,64.14])trim(r,y,.44,span+.35,.37,2.08,pale,1,true)
 for(let j=0;j<6;j++){
  let x=(j+.5)*span/6
  if(modern)trim(x,61.68,.03,.41,3.19,.95,stone,1,true)
  else ionic(x,60.08,-.29,.222,3.24)
 }
 for(let i=0;i<17;i++)trim((i+.5)*span/17,63.8,.228,.153,.62,.49,stone,1,true)
 yield
 mark('Tiled belvedere and cupola')
 if(modern){
  for(let j=0;j<2;j++){
   let x=733.21+j*3
   blank(x,35,2.76,3.32,114.74,'899599',112.78)
   wall([x,35],[x+2.76,35])
   for(let k=0;k<8;k++)rect(1.38,113+k*.21,.02,2.63,.093,iron)
  }
 }
 wall([726.67,28.36],[735.09,28.36])
 for(let j=0;j<4;j++)windowBay(1.25+1.97*j,98,1.05,1.91)
 course(8.42,101.42,.38,.32)
 
 function rail(w,y){
  trim(w/2,y+.77,.27,w,.15,.31,pale,1,true)
  let n=Math.round(w/(mid?.47:1.47))
  for(let j=0;j<=n;j++){
   let x=w*j/n
   if(hi&&j%6)lathe(x,y,.12,[[0,.104],[.27,.131],[.49,.072],[.73,.1]],stone,6)
   else trim(x,y+.34,.199,j%6?.135:.326,.79,.22,stone,1,true)
  }
 }
 for(let [x,X] of [[L,A],[B,R]]){
  const z=F,Z=N
  let corners=[[x,z],[X,z],[X,Z],[x,Z]]
  for(let j=0;j<4;j++){
   let w=wall(corners[j],corners[(j+1)%4])

   trim(w/2,95.56,.35,w+.22,5.05,.51,stone)
   let n=j%2?9:3
   for(let i=0;i<n;i++){
    const t=(i+.5)*w/n
    rect(t,95.7,.369,1.32,2.16,glass,1,-3)
    if(mid){rect(t,95.7,.39,.084,2.24,pale);rect(t,95.7,.4,1.32,.101,pale)}
   }
   rail(w,93.26);course(w,98,.66,.68)
   // Hip slopes start at the eaves. The survey's full-height shell is
   // truncated here so the tiled slopes remain visible from below.
   const inset=Math.min(w/2,4.14)
   face(pos(-.47,98.27,.55),pos(w+.47,98.27,.55),pos(w-inset,102.413,-4.14),pos(inset,102.413,-4.14),green,.87+.038*j)
   if(mid)for(let k=1;k<19;k++){
    let f=k/19,t=-.47+(inset+.47)*f,h=98.27+4.143*f,o=.565-4.69*f
    face(pos(t,h,o),pos(w-t,h,o),pos(w-t,h+.054,o-.051),pos(t,h+.054,o-.051),k%3?copper:'769489')
   }
   if(hi)for(let k=0;k<n;k++){
    let xx=2.2+(w-4.4)*(k+.5)/n
    trim(xx,99.7,-.39,.96,.79,1.72,edge,1,true)
    rect(xx,99.7,-.37,.67,.53,night);trim(xx,100.16,-.28,1.26,.16,1.87,green,1,true)
   }
  }
  blank(x+4.14,z+4.14,X-x-8.28,Z-z-8.28,102.413,copper,102.28)
 }
 for(let [U,V] of [[[721.78,32.84],[739.9,32.84]],[[739.9,32.84],[739.8,N]],[[739.8,N],[721.78,N]],[[721.78,N],[721.78,32.84]]]){
  let w=wall(U,V)
  for(let j=0;j<Math.round(w/3);j++)windowBay((j+.5)*w/Math.round(w/3),108.42,1.48,1.41)
  course(w,106.07,.42,.34);course(w,110.71,.26,.34);course(w,111.48,.35,.48)
  rail(w,111.84)
 }
 blank(739.89,36.36,2.51,3.11,116.31,'b78c70',97.58)
 wall([739.89,36.36],[742.4,36.36])
 lathe(1.25,115.7,-1.56,[[0,1.59],[.64,1.71],[.83,1.24],[1.94,1.24],[2,1.81],[3.52,0]],green,8)
 for(let i=0;i<8;i++)lathe(1.25+1.25*cos(i*PI/4),116.43,-1.56+1.25*sin(i*PI/4),[[0,.12],[1.19,.11]],pale,5)
 return {p:p.slice(0,n),c:c.slice(0,n),uv:uv.slice(0,n/3*2),parts,surveyMetres:true}
}
// Magnolia 01. D52 pp. 8–9 gives the overall sizes, not a fabrication drawing.
// Original interpretive contours in a 1200 x 900 drawing field. The two outward
// faces read in opposite directions. Enamel and luminous tubing are separate.
function pegasus(level=2){
 const p=[],c=[],uv=[],s=.01016
 function tri(a,b,d,color,lit=false){
  const rgb=[color>>16,(color>>8)&255,color&255].map(x=>x/255)
  for(const v of [a,b,d]){p.push(...v);c.push(...rgb);uv.push(-1,lit?-10:-1)}
 }
 function quad(a,b,c,d,k,lit=false){tri(a,b,c,k,lit);tri(a,c,d,k,lit)}
 function bar(a,b,r,col){
  for(let j of (a[0]===b[0]&&a[2]===b[2]?[0]:[0,1])){
   const add=q=>q.map((v,i)=>v+(i===j||j===0&&i===2?r:0))
   quad(a,b,add(b),add(a),col)
  }
 }
 // Steel outriggers and triangular stays behind the enamel.
 for(let i of [-1,1]){
  let root=[0,-4.55,0],tip=(x,y)=>[x,y,i*2.09]
  for(let x of [-2.5,0,2.5]){
   bar(root,tip(x,.1),.092,0x502d29)
   bar(tip(x,.1),tip(-x,1.3),.049,0x5b302b)
  }
  for(let [x,y,u,v] of [[-5.8,-.6,-3,.7],[3.45,4.23,2,1],[5.7,2.55,2.5,.25],[4.3,-4,1,-.3],[5.72,-2.9,2.32,.25],[5.35,-.8,2.5,.13],[-4.1,3.8,-2,.3]]){
   bar(tip(x,y),tip(u,v),.058,0x64332c)
   bar(tip(x,y),tip(u*.45,.32),.038,0x59312d)
  }
 }
 for(let x of [-2.5,0,2.5])for(let y of [.12,1.25])bar([x,y,-2.12],[x,y,2.12],.085,0x4f2522)
 const path=str=>str.match(/\d+,\d+/g).map(q=>q.split(',').map(Number))
 function soft(pts,n,closed){
  for(let j=0;j<n;j++){
   const v=[]
   if(!closed)v.push(pts[0])
   for(let i=0;i<pts.length-(closed?0:1);i++){
    let a=pts[i],b=pts[(i+1)%pts.length]
    for(let t of [.19,.81])v.push(a.map((x,k)=>x*(1-t)+b[k]*t))
   }
   if(!closed)v.push(pts.at(-1))
   pts=v
  }
  return pts
 }
 const cross=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1])
 for(let side of [-1,1]){
  let layer=-3
  const at=([x,y],d=0)=>[(x-600)*s,(450-y)*s,side*(2.1336+d)]
  function tube(points,closed=false,w=level?4:7,tone=0xff5127){
   let k=closed?points.length:points.length-1
   for(let j=0;j<k;j++){
    const a=points[j],b=points[(j+1)%points.length],dx=b[0]-a[0],dy=b[1]-a[1],f=w/Math.hypot(dx,dy)
    const edge=(q,i,h)=>at([q[0]+f*(dy*i+dx*h),q[1]+f*(-dx*i+dy*h)],.004+layer*.008)
    quad(edge(a,1,-.48),edge(b,1,.48),edge(b,-1,.48),edge(a,-1,-.48),tone,true)
   }
  }
  function panel(str,col,round=1){
   const outline=soft(path(str),Math.min(round,level),true),q=outline.slice()
   if(q.reduce((a,b,i)=>a+cross([0,0],b,q[(i+1)%q.length]),0)<0)q.reverse()
   const pick=a=>at(a,layer*.008)
   while(q.length>2){
    const j=q.findIndex((b,i)=>{
     const a=q.at(i-1),d=q[(i+1)%q.length]
     return cross(a,b,d)>.00001&&!q.some(t=>t!==a&&t!==b&&t!==d&&cross(a,b,t)>=0&&cross(b,d,t)>=0&&cross(d,a,t)>=0)
    })
    if(j<0)throw Error('Crossed enamel outline')
    tri(pick(q.at(j-1)),pick(q[j]),pick(q[(j+1)%q.length]),col)
    q.splice(j,1)
   }
   tube(outline,true);layer++
  }
  panel('349,370 214,332 200,308 176,301 157,313 156,344 206,346 219,393 248,464 230,476 239,503 278,528 279,470 263,437 249,362 312,414',0x97111c)
  panel('663,406 798,418 859,540 918,602 1000,660 1117,736 1140,737 1167,777 1173,801 1124,785 1096,756 939,680 831,632 731,521',0xb31220)
  panel('796,329 875,303 965,345 1041,399 1121,420 1095,430 1166,460 1180,523 1153,560 1105,566 1083,546 1119,539 1074,503 1007,479 933,414 865,371 807,382',0xc8151d,2)
  panel('203,345 174,350 117,389 55,458 32,462 0,505 55,491 73,466 172,386 199,375 276,399 356,424 400,411 474,444 564,459 672,447 748,516 820,539 898,600 936,633 945,694 962,805 949,843 980,900 995,864 987,798 982,698 974,613 925,542 877,489 893,418 875,348 824,302 745,286 631,292 510,267 489,201 449,126 426,78 403,53 427,24 380,36 368,20 325,25 301,31 215,35 185,30 170,51 178,62 208,59 196,75 168,79 179,98 206,95 233,85 310,103 327,108 294,144 236,180 208,225 207,253 177,281 165,337',0xde0b18,2)
  panel('419,197 468,103 541,70 642,52 856,26 1043,0 1019,28 984,40 1030,42 986,67 909,77 958,84 922,100 846,110 891,117 850,132 778,140 807,148 764,167 664,178 682,192 593,206 471,229',0xb4091a)
  panel('408,241 474,167 555,135 659,126 836,148 1004,160 1200,148 1174,171 1110,186 1152,191 1104,212 1027,214 1071,225 1025,243 938,243 984,256 921,271 853,265 887,281 837,293 754,282 786,298 723,309 658,299 672,312 607,311 550,295 558,310 513,299 477,280 465,296 430,287 402,270 366,267',0xd31020)
  // Brow, muzzle, mouth, mane, shoulder, flight feathers, tail and fetlocks.
  const lines=['292,57 301,40 327,40 345,56 314,53 303,59','179,51 193,47 200,51','203,77 228,65 261,69 327,99 345,93','329,112 301,145 237,193','200,252 233,241','317,368 332,345 354,334','401,61 432,67 423,82 466,104 437,103 462,132 434,122 458,158 435,151 436,182','407,227 376,213 345,221 319,243','457,191 481,180 467,206 515,190 498,218 545,221 528,234 580,248 566,254 631,285','513,166 558,163 535,187 588,185 572,205 630,209 610,218 674,246 655,251 719,276','602,144 645,156 611,177 666,186 646,196 703,217 681,220 765,254','712,152 740,170 721,176 816,191 789,200 886,219 851,226 938,243','504,120 532,94 567,94 553,112 595,108 569,134','766,89 970,65','811,62 990,37','858,187 1109,187','881,207 1028,214','892,350 935,372 960,414','1029,454 1123,491 1149,519 1134,543 1107,547','1087,453 1150,473 1167,513 1157,540','908,533 941,586 973,614','58,459 65,469']
  layer=3;for(let l of lines.slice(0,level===0?8:level===1?17:lines.length))tube(soft(path(l),level,false),false,level?2.35:4,0xff733d)
 }
 return {p:new Float32Array(p),c:new Float32Array(c),uv:new Float32Array(uv)}
}
function akard(){
 // D52. A 20-foot trestle beneath a 30-foot sign. This batch and the
 // rotating sign use the same projected origin. Keep the drive wheel fixed.
 const {x,z}=metres({x:horseX,z:horseZ}),p=[],c=[],uv=[]
 const at=(i,j,h)=>[x+i,h+112.776,z+j]
 function quad(a,b,d,e,k){
  const col=[k>>16,(k>>8)&255,k&255].map(v=>v/255)
  for(const v of [a,b,d,a,d,e]){p.push(...v);c.push(...col);uv.push(-1,-5)}
 }
 function beam(a,b,w,k=0x443532){
  let len=Math.hypot(b[0]-a[0],b[2]-a[2])
  const offset=(q,s)=>len?[q[0]+s*w*(b[2]-a[2])/len,q[1],q[2]-s*w*(b[0]-a[0])/len]:[q[0]+s*w,q[1],q[2]]
  const lift=(a,s)=>[a[0],a[1]+s*w,a[2]+(len?0:s*w)]
  quad(offset(a,-1),offset(a,1),offset(b,1),offset(b,-1),k)
  quad(lift(a,-1),lift(a,1),lift(b,1),lift(b,-1),0x71574e)
 }
 for(let a of [-1,1])for(let b of [-1,1]){
  let post=(j,s=a,t=b)=>at(s*(3.11-.49*j),t*(3.11-.49*j),1.44*j)
  beam(post(0),post(4),.113)
  for(let j=0;j<4;j++){
   beam(post(j),post(j+1,-a),.053)
   beam(post(j),post(j+1,a,-b),.053)
   if(a===1)beam(post(j),post(j,-a),.084)
   if(b===1)beam(post(j),post(j,a,-b),.084)
  }
 }
 const wheel=(j,h,r)=>at(r*Math.cos(j*Math.PI/16),r*Math.sin(j*Math.PI/16),h)
 for(let j=0;j<32;j++){
  for(const [r,h,H] of [[1.97,5.61,5.87],[.86,5.84,6.18]]){
   quad(wheel(j,h,r),wheel(j+1,h,r),wheel(j+1,H,r),wheel(j,H,r),j%2?0x643d33:0x533a33)
  }
  if(j%2===0)beam(wheel(j,5.74,.72),wheel(j,5.74,1.96),.064)
 }
 return {p:new Float32Array(p),c:new Float32Array(c),uv:new Float32Array(uv),surveyMetres:true}
}
