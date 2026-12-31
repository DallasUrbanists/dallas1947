// Architectural drawing tools in projected survey metres. Each model owns its working frame and buffers.
function landmarkMesh(level,sections,include,budget,skipRoof=[]){
 const hi=level===2, mid=level>=1
 const stone='d6c6b3',pale='eddfc8',edge='b4a18e',sand='c1aa8e',deep='756253',red='794835',
   rose='86594c',grape='4a2927',brick='673c31',mortar='8a6050',iron='382f2c',bronze='4e594d',
   patina='57796e',slate='53616a',gold='d3a766',shade='29252a',glass='3b4851',night='232c33'
 const {sin,cos,PI,sqrt}=Math
 // Per-mesh palette. Keep emissive detail on the existing day/night material.
 const lamps=new Set()
 function illuminate(...colors){for(const color of colors)lamps.add(color)}
 const cache=new Map(), parts=[], rings={}
 let size=budget*9,n=0
 let p=new Float32Array(size),c=new Float32Array(size),uv=new Float32Array(size/3*2)
 function reserve(){
  if(n+18<=p.length)return
  function grow(a){let b=new Float32Array(a.length*2);b.set(a);return b}
  p=grow(p);c=grow(c);uv=grow(uv)
 }
 let room=-1
 function windowState(value){room=value}
 function mark(name){parts.push([name,n/9])}
 function point([x,z]){const a=metres({x,z});return [a.x,a.z]}
 for(const r of sections)if(include(r.id))rings[r.id.slice(r.id.indexOf('-')+1)]={...r,p:r.p.map(point)}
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
   if(lamps.has(col))tex=-7.25
   else if(col===bronze||col===gold)tex=-5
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
   uv[j]=tex;uv[j+1]=tex===-3?room:-1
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
  if(skipRoof.includes(id))return
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{let [x,z]=point([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,roof)
   if(base>0)face(...[0,2,4].map(j=>{let [x,,z]=at(j);return [x,base,z]}),null,deep)
  }
 }
 function blank(x,z,w,d,h,col,y=0){
  wall([x,z],[x+w,z]);trim(w/2,(h+y)/2,0,w,h-y,d,col,1,true)
 }
 function title(s,x,y,d,w,h,col,variants={}){
  const glyph={K:'0006 6003 0366',M:'0600336066',A:'06306066 1454',B:'0600406123330363446606',C:'61100105166665',D:'06004062644606',E:'60000666 0353',F:'060060 0353',G:'6101000606666333',H:'0006 6066 0363',I:'0060 3036 0666',L:'000666',N:'06006660',O:'100105165665615010',P:'06005061625303',R:'06005061625303 3366',S:'61100102135364651605',T:'0060 3036',U:'000516566560',Y:'003360 3336'}
  let dx=w/s.length
  for(let i=0;i<s.length;i++)for(let stroke of (variants[s[i]]||glyph[s[i]]||'').split(' ')){
   const px=k=>x-w/2+dx*(i+.128+.122*Number(stroke[k])),py=k=>y+h*(.5-Number(stroke[k+1])/6)
   for(let j=2;j<stroke.length;j+=2)line(px(j-2),py(j-2),px(j),py(j),d,Math.min(h*.13,dx*.14),col)
  }
 }
 function finish(){return {p:p.slice(0,n),c:c.slice(0,n),uv:uv.slice(0,n/3*2),parts,surveyMetres:true}}
 return {illuminate,windowState,hi,mid,stone,pale,edge,sand,deep,red,rose,grape,brick,mortar,iron,bronze,patina,slate,gold,shade,glass,night,sin,cos,PI,sqrt,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,bulb,course,shell,blank,title,finish}
}

// Close-range masonry in facade coordinates. The same tools work on the
// three surveyed wall frames. All lengths, including relief, are in metres.
function streetCarving({hi,mid,pos,face,trim,line,loop,rect,stone,pale,edge,deep}){
 const {PI,cos,sin}=Math
 // A continuous raised ribbon with decreasing width, for volutes and metalwork.
 function ribbon(fn,width,col,n=hi?14:7){
  let a,b
  for(let i=0;i<=n;i++){
   const t=i/n,[x,y,d,k=1]=fn(t),[u,v]=fn(t+.0001)
   const r=k*width*.5/(Math.hypot(u-x,v-y)||1)
   const l=pos(x+r*(v-y),y-r*(u-x),d),h=pos(x-r*(v-y),y+r*(u-x),d)
   if(i)face(a,b,h,l,col,.94+.06*cos(t*PI*3))
   a=l;b=h
  }
 }
 function scroll(x,y,d,r,sign=1,col=pale,rot=0,w=.18){
  ribbon(t=>{
   const a=rot+t*PI*2.43,b=r*(1-.845*t)
   return [x+sign*b*cos(a),y+b*sin(a),d+.013*t,1-.65*t]
  },w*r,col,hi?17:9)
 }
 // Raised leaves. The ridge is higher than either tip or edge.
 function leaf(x,y,d,a,l,w,h,col=stone){
  const point=(u,v,z)=>pos(x+l*u*cos(a)-w*v*sin(a),y+l*u*sin(a)+w*v*cos(a),d+h*z)
  const A=point(0,0,0),B=point(.58,.5,.09),C=point(1,0,.28),D=point(.58,-.5,.09),E=point(.48,0,1)
  face(A,B,E,null,col,.72);face(B,C,E,null,col,.91)
  face(C,D,E,null,col,1.04);face(D,A,E,null,col,.84)
 }
 function flower(x,y,d,r,n=6,col=stone){
  for(let i=0;i<n;i++)leaf(x,y,d,i*2*PI/n,r,3.76*r/n,r*.32,col)
  if(hi)loop(x,y,d+.29*r,.208*r,.208*r,0,pale,0,PI*2,6)
 }
 // Fan-shaped crest or palmette with an outward curling base.
 function fan(x,y,d,w,h,n=7,col=stone){
  for(let j=0;j<n;j++){
   const t=j/(n-1)*2-1,l=.5*w*sin(t*1.32),v=h*(1-.55*t*t)
   leaf(x+.054*w*t,y,d,Math.atan2(v,l),Math.hypot(l,v),.68*w/n,.095*w,col)
  }
 }
 // Solid tapered segment, oriented in local wall space. The elliptical
 // section allows projecting a figure from a stone backing.
 function segment(a,b,r,R,col,steps=hi?7:5,relief=.83){
  const u=b[1]-a[1],v=a[0]-b[0],len=Math.hypot(u,v)
  if(len<.00001)return
  const q=(center,r,t)=>pos(center[0]+r*u*cos(t)/len,center[1]+r*v*cos(t)/len,center[2]+relief*r*sin(t))
  for(let i=0;i<steps;i++){
   const t=2*PI*i/steps,T=2*PI*(i+1)/steps
   face(q(a,r,t),q(a,r,T),q(b,R,T),R?q(b,R,t):null,col,.83+.16*sin(t+.84))
  }
 }
 // Low relief, turned head and folded drapery. Limb and head proportions
 // are artistic interpretations of the stone figures.
 function statue(x,y,d,h,side,pose,child=false){
  const q=(a,b,z=0)=>[x+a*h*side,y+b*h,d+h*z]
  const seg=(A,B,r,R,col=stone,n=hi?7:4)=>segment(q(...A),q(...B),r*h,R*h,col,n)
  const head=child?.116:.082,hip=pose==='seated'?.235:.363
  const neck=.94-head,shoulder=neck-.095
  const lean=pose==='seated'?.118:.025
  seg([.01,hip,.018],[lean,shoulder,.016],.122,.159,stone)
  seg([lean,shoulder,.016],[lean,neck,.045],.159,.048,stone)
  seg([lean,neck-.011,.05],[lean,neck+.08,.056],.047,.069,pale)
  const skull=[lean-.02,1-head,.064]
  seg([lean-.043,1-1.74*head,.086],skull,head*.52,head,stone)
  seg(skull,[lean-.018,1,.045],head,head*.36,pale)
  // Close the head and carve the brow, cheeks and a gathered neckline.
  seg([lean-.018,1,.045],[lean-.018,1.009,.046],head*.36,0,pale)
  seg([lean-.043,1-1.74*head,.086],[lean-.035,1-1.91*head,.06],head*.52,0,stone)
  if(hi){
   for(const t of [-1,1]){
    seg([lean+t*.105,shoulder+.038,.094],[lean-.017,shoulder-.044,.142],.018,.016,pale,4)
    seg([lean-.047,1-.932*head,.124],[lean-.047+t*head*.557,1-.846*head,.108],.009,.014,pale,4)
    seg([lean-.043,1-1.43*head,.108],[lean-.045+t*.029,1-1.312*head,.106],.019,.018,stone,4)
   }
   seg([lean-.041,1-head,.118],[lean-.059,1-1.3*head,.139],.018,.009,pale,4)
   for(let i=0;i<5;i++){
    const t=PI*i/4
    const u=lean+head*cos(t),v=1-head+head*.67*sin(t)
    seg([u,v-.029,.076],[u,v+.032,.067],.031,.018,edge,4)
   }
  }
  for(let t of [-1,1]){
   const raised=pose==='torch'&&t===1||pose==='wing'&&t===-1
   const elbow=[lean+t*.209,shoulder-(raised?.052:.17),.058]
   const hand=raised?[lean+t*.31,.893,.116]:[lean+t*.123,shoulder-.24,.172]
   seg([lean+t*.121,shoulder-.009,.022],elbow,.056,.039,pale)
   seg(elbow,hand,.042,.028,stone)
   seg(hand,[hand[0]+t*.009,hand[1]+(raised?.067:-.063),.168],.033,.019,stone,5)
   if(pose==='seated'||child){
    const knee=[t*.149-.088,hip-.042,.164]
    seg([t*.056,hip+.045,.019],knee,.087,.062)
    seg(knee,[knee[0]+.054,.02,.118],.055,.031,pale)
   }
  }
  if(!child&&pose!=='seated'){
   seg([.01,hip,.018],[-.034,.014,.012],.121,.175,stone)
   for(let i=-2;i<=2;i++){
    const a=q(.037*i,hip+.107,.109),b=q(-.035+i*.075,.011,.125)
    segment(a,b,h*.016,h*.038,i%2?stone:pale,4)
   }
  }
  const a=q(-.111,hip+.134,.122),b=q(lean+.126,shoulder,.136)
  segment(a,b,h*.024,h*.027,pale,5)
  if(hi)for(let j=1;j<=3;j++){
   const e=q(-.104,hip+.105-j*.033,.114),f=q(lean+.123,shoulder-.04-j*.06,.111)
   segment(e,f,h*.011,h*.018,j%2?stone:pale,4)
  }
 }
 // Small moulded frame. Its bevel is real, even from an oblique viewpoint.
 function frame(x,y,d,w,h,t,z,col=stone){
  const p=(i,f)=>pos(x+(i===1||i===2?1:-1)*(w/2-f*t),y+(i<2?-1:1)*(h/2-f*t),d+f*z)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   face(p(j,0),p(k,0),p(k,1),p(j,1),col,[1.03,.78,.7,.95][j])
  }
 }
 return {scroll,leaf,flower,fan,statue,frame,ribbon,segment}
}
