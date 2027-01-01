// Survey 26 in projected metres. March 1947, Melba, Metropolitan, Donovan, Fox and the Dallas Athletic Club.
function* buildElmStagesLandmark(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334',terra='e2d6bf',sash='83715d'
 const {frame,leaf,scroll,segment}=streetCarving(m)
 const {cos,sin,PI}=Math
 const times=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const panel=(x,l,r,b,t,d,c)=>{if(r>l+.001&&t>b+.001)rect(x+(r+l)/2,(b+t)/2,d,r-l,t-b,c,1,c===brick||c===clay?-2:-1)}
 function surround(x,b,t,w,d,c){
  for(const s of [-1,1])trim(x+s*(w+.105)/2,(b+t)/2,d,.105,t-b,d+.01,c)
  trim(x,t+.055,d,w+.22,.11,d+.01,c)
 }
 // Wall cells stop at jambs. Intrados, head, threshold and glass share an edge.
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',rise=r,spring=arched?e-rise:e
  if(!mid&&kind==='sash'&&s>4.9){
   panel(x,-w/2,w/2,b,t,0,color)
   windowState((Math.floor(x*17+s*13)%11+11)%11/11)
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
   const n=hi?24:mid?14:8
   times(n,i=>{
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+rise*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.112,r+.15,rise+.15,.135,pale,0,PI,n,.115)

  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal=name==='Donovan'?sash:name==='Bank'?'574437':name==='Cinema'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Bank'||name==='Donovan')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Cinema'?.084:name==='Donovan'?.081:.048,spring-s))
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
 const buff='c9b69c',putty='d9ccb1',grey='928777',cream='ece2c8',blue='365260'
 function strip(w,b,t,c){panel(0,0,w,b,t,0,c)}
 function windowRow(w,b,t,n,c,frac=.58,bars=0,kind='sash'){
  const a=w/n
  times(n,i=>bay((i+.5)*a,a,b,t,a*frac,b+.19*(t-b),t-.15*(t-b),c,.18,kind,bars))
 }
 function retail(x,w,h,c,door=.5,depth=.76){
  const dw=Math.min(w*.43,2.08),l=w*door-dw/2,r=w-l-dw
  for(const [u,a] of [[x,l],[x+l+dw,r]])if(a>.03){
   if(a<.47)panel(u,0,a,.12,h,0,c)
   else{
    bay(u+a/2,a,.12,h,a-.19,.52,h-.2,c,.19,'shop',Math.floor(a/1.52))
    trim(u+a/2,.308,.045,a-.12,.361,.085,'403b39')
   }
  }
  bay(x+l+dw/2,dw,.12,h,dw-.16,.131,h-.2,c,depth,'door',1)
  if(mid){
   const p=x+l+dw/2
   for(let i=-2;i<=2;i++)rect(p+i*dw/6,h-.625,-depth+.03,.034,.79,bronze)
   rect(p,h-1.02,-depth+.037,dw-.15,.052,bronze)
   if(hi){
    times(4,i=>trim(p,.133,-depth*i/4,dw-.18,.004,.023,edge))
    for(const f of [-1,1])trim(p+f*dw*.189,.133,0,.018,.004,depth,edge)
   }
  }
 }
 function trimTop(w,t,c){
  course(w,t-.127,.254,.16,c)
  if(mid)course(w,t-.49,.106,.103,c)
 }
 // Bridges across the shallow ledges at the head of each window group.
 function ledge(x,w,y,h,d,c=stone){trim(x,y,d,w,h,d+.018,c)}
 function dentils(w,y,n,d=.41){
  if(mid)times(n,i=>trim(w*(i+.5)/n,y,d,Math.min(.23,w*.61/n),.196,d+.01,putty))
 }
 // Each outer face is split at its real opening. Returns carry the material to the glazing.
 const charcoal='2c302e', ochre='c1a575', oxide='773632', creamStone='ddd4be'
 function service(x,w,H,c,a,y=3.55){
  const b=(w-a)/2
  for(const u of [x,x+w-b])panel(u,0,b,.12,H,0,c)
  panel(x,b,w-b,y,H,0,c)
  const L=x+b,R=L+a
  for(const u of [L,R])face(pos(u,.12,0),pos(u,y,0),pos(u,y,-.57),pos(u,.12,-.57),c,.68)
  for(const h of [.123,y])face(pos(L,h,0),pos(R,h,0),pos(R,h,-.58),pos(L,h,-.58),grey,.72)
  rect(x+w/2,(y+.12)/2,-.57,a,y-.12,'524d43')
  if(mid)times(hi?23:11,i=>rect(x+w/2,.17+i*(y-.2)/(hi?23:11),-.55,a,.027,iron))
  ledge(x+w/2,a+.27,y+.135,.255,.094,grey)
 }
 const ink='262728',wine='70222b',ruby='9e3431',lamp='ffe4a2',ivory='f2ebd5',tile='715f4d'
 // All lettering is stroke geometry. The marquee message panels stay empty.
 // F007, F008 and the reverse side in F016. The marquee and blade are
 // separate structures. Keep both returns on the same surveyed wall.
 function melbaBlade(x){
  const ink='48222b',tube='fff1bf',rim='ffd498'
  m.illuminate(tube,rim,lamp)
  const b=6.08,h=10.17,cy=b+h,d=2.46,r=1.08
  const L=pos(0,0,0),R=pos(1,0,0)
  for(const y of [b+.44,b+4.92,cy-.36]){
   trim(x,y,d,.155,.136,d+.05,iron,1,true)
   if(mid)segment([x,y+1.06,.03],[x,y,d-.54],.044,.044,iron,6)
  }
  trim(x,b+h/2,d+r,.4,h,2*r,ink,1,true)
  for(const s of [-1,1]){
   const p=pos(x+s*.2,0,d),q=pos(x+s*.2,0,d-s)
   wall([p[0],p[2]],[q[0],q[2]])
   const n=hi?28:mid?18:10
   // Two half-depth shells meet along the central seam.
   loop(0,cy,.013,1.31,1.31,0,ink,0,PI,n,.213)
   loop(0,cy,.04,1.082,1.082,.109,tube,0,PI,n)
   if(mid)loop(0,cy,.053,1.286,1.286,.069,rim,0,PI,n)
   for(let i=0;i<=n;i++){
    const t=PI*i/n,a=cos(t),v=sin(t)
    line(1.22*a,cy+1.22*v,1.64*a,cy+1.64*v,.029,hi?.074:mid?.102:.137,rim)
   }
   for(const u of [-1,1]){
    line(u*1.008,b,u*1.008,cy,.041,.067,rim)
    if(mid)for(let k=0;k<5;k++){
     const y=b+k*h/5
     line(u*1.015,y,u*1.205,y+.44,.027,.057,gold)
     line(u*1.205,y+.44,u*1.015,y+h/5,.027,.057,gold)
     if(hi)times(8,i=>rect(u*.903,y+(i+.5)*h/40,.035,.057,.065,lamp))
    }
   }
   times(5,i=>m.title('MELBA'[i],0,cy-(i+.5)*h/5,.062,1.80,1.44,tube))
   wall([L[0],L[2]],[R[0],R[2]])
  }
 }
 function blade(x,b,H,d,W,text,c,bead=false){
  for(const y of [b+.52,b+H-.58])trim(x,y,d-W*.42,.169,.14,d-W*.42+.07,iron,1,true)
  trim(x,b+H/2,d,.386,H,W,c,1,true)
  const letter=H/(text.length+.38)
  for(const side of [-1,1]){
   const p=pos(x+side*.194,0,d-W/2)
   const dir=pos(x+side*.194,0,d-W/2-side*.1)
   // Reorient for the two sides of the blade and restore the street line.
   const L=pos(0,0,0),R=pos(1,0,0)
   wall([p[0],p[2]],[dir[0],dir[2]])
   m.title(text[0],0,b+H-letter*.69,.012,W*.817,letter*.725,ivory,{X:'0066 6006'})
   for(let i=1;i<text.length;i++)m.title(text[i],0,b+H-letter*(i+.69),.012,W*.817,letter*.725,ivory,{X:'0066 6006'})
   for(const s of [-1,1])trim(s*(W/2-.048),b+H/2,.031,.07,H,.045,gold)
   if(mid&&bead)for(const s of [-1,1])times(hi?39:20,i=>rect(s*(W/2-.05),b+.125+(H-.25)*i/(hi?38:19),.04,.056,.066,lamp))
   wall([L[0],L[2]],[R[0],R[2]])
  }
 }
 function under(x,y,d,w,D,n){
  trim(x,y,d,w,.195,D,deep,.88,true)
  for(const side of [-1,1])trim(x+side*(w/2-.058),y-.07,d,.122,.208,D,bronze,1,true)
  if(mid)times(n,i=>{
   const a=x+w*((i+.5)/n-.5)
   trim(a,y-.117,d-.03,.039,.045,D-.055,bronze,1,true)
   for(const z of [.28,.73])trim(a+.09,y-.137,d-D*z,.087,.094,.094,lamp,1,true)
  })
 }
 function poster(x,y,w,h,d){
  trim(x,y,d,w,h,.083,bronze,1,true)
  rect(x,y,d+.007,w-.102,h-.101,cream)
  if(mid)frame(x,y,d+.012,w-.072,h-.069,.058,.053,gold)
 }
 // Open vestibule with a continuous floor, return walls, lintel and soffit.
 function theatre(x,w,H,D,n,booth){
  for(const a of [x-w/2,x+w/2]){
   face(pos(a,.12,0),pos(a,H,0),pos(a,H,-D),pos(a,.12,-D),putty,.76)
   if(mid)for(let i=0;i<3;i++){
    const s=a<x?1:-1,z=-D*(i+.5)/3
    trim(a+.038*s,1.77,z+.393,.069,1.56,.786,bronze,1,true)
    trim(a+.076*s,1.77,z+.33,.014,1.4,.66,stone,1,true)
   }
  }
  for(const y of [.126,H])face(pos(x-w/2,y,0),pos(x+w/2,y,0),pos(x+w/2,y,-D),pos(x-w/2,y,-D),y===H?stone:buff,.74)
  if(mid){
   times(hi?17:6,i=>trim(x,.13,-D*(i+.12)/(hi?17:6),w,.006,.024,tile))
   times(hi?24:10,i=>trim(x+w*((i+.5)/(hi?24:10)-.5),.131,0,.017,.006,D,tile))
   times(n*2,i=>trim(x+w*((i+.5)/(2*n)-.5),H-.051,-.81,.136,.103,.145,lamp,1,true))
  }
  const a=w/n
  times(n,i=>{
   const q=x-w*.5+a*(i+.5)
   rect(q,(H+.12)/2,-D,a,H-.12,bronze)
   for(const s of [-1,1]){
    const u=q+s*a/4
    rect(u,1.439,-D+.029,a/2-.13,2.1,glass)
    trim(u,1.239,-D+.106,a/2-.101,.066,.098,gold)
    if(mid){
     trim(q+s*.145,1.198,-D+.16,.041,.455,.16,gold)
     rect(u,2.68,-D+.027,a/2-.109,.28,glass)
     if(hi)times(3,j=>rect(u,.9+.507*j,-D+.046,a/2-.13,.027,bronze))
    }
   }
   if(H>3.11)rect(q,(H+3)/2,-D+.023,a-.142,H-3,glass)
  })
  if(booth){
   const w=1.96,z=-1.32
   trim(x,1.445,z,w,2.637,1.49,putty,1,true)
   trim(x,.624,z+.066,w+.094,.97,1.56,deep,1,true)
   trim(x,1.135,z+.204,w+.25,.096,1.72,bronze,1,true)
   rect(x,1.729,z+.024,w-.139,1.096,glass)
   for(const s of [-1,1]){
    trim(x+s*.991,1.729,z-.069,.026,1.098,1.33,glass,1,true)
    if(mid)trim(x+s*.237,1.729,z+.075,.044,1.096,.082,bronze)
   }
   trim(x,2.734,z+.116,w+.18,.134,1.64,bronze,1,true)
   if(mid)loop(x,1.661,z+.116,.113,.113,.026,gold)
  }
 }
 function melba(w,j,b,h,id){
  if(id==='A10-P04'){
   if(j===0)return
   if(j!==2){strip(w,b,h,clay);return}
   const a=w/5
   times(5,i=>{
    if(i===0||i===4)bay((i+.5)*a,a,b,4,1.84,.13,2.73,clay,.36,'door')
    else if(i===2)service(i*a,a,4,clay,a-.56,3.37)
    else panel(i*a,0,a,b,4,0,clay)
   })
   strip(w,4,h,brick)
   trimTop(w,h,edge);return
  }
  if(j!==0){
   if(j===2){
    // Shared wall over the auditorium link.
    windowRow(w,17.069,21.25,7,brick,.47)
    windowRow(w,21.25,h,7,brick,.47)
   }else strip(w,b,h,clay)
   return
  }
  const x=w/2,a=(w-13.76)/2
  retail(0,a,4.21,stone,.54,.59)
  bay(w-a/2,a,b,4.21,a-.45,.131,3.44,stone,.95,'door')
  theatre(x,11.48,3.715,3.96,6,true)
  for(const s of [-1,1]){
   const q=x+s*6.31
   ledge(q,1.14,2.165,4.09,.121,putty)
   ledge(q,1.157,.411,.573,.167,deep)
   poster(q,1.768,.874,1.703,.206)
   for(const [y,d,t]of [[2.81,.209,.15],[3.023,.32,.28],[3.245,.474,.162],[3.543,.607,.43],[3.806,.811,.106]])ledge(q,.96,y,t,d,stone)
   if(hi)for(const k of [-1,1])scroll(q+.222*k,3.04,.36,.174,k,bronze)
  }
  panel(x,-5.74,5.74,3.715,4.21,0,deep)
  strip(w,4.21,4.64,terra)
  // Five round heads with continuous brick reveals and fanlights.
  const pitch=2.342,l=x-2.5*pitch
  for(const s of [-1,1]){
   const q=s<0?l/2:w-l/2
   bay(q,l,4.64,8.763,1.388,5.201,7.432,terra,.238,'sash',0)
   surround(q,5.201,7.432,1.388,.144,stone)
   ledge(q,1.96,7.618,.198,.245,stone)
   if(mid){
    loop(q,7.943,.268,.236,.335,.091,stone,0,2*PI,16,.16)
    for(const k of [-1,1])line(q+.168*k,8.105,q+.68*k,7.69,.26,.114,stone)
   }
  }
  times(5,i=>{
   const q=l+pitch*(i+.5)
   bay(q,pitch,4.64,8.763,1.88,4.921,7.867,terra,.255,'arch',1)
   const cy=7.867-.94
   ledge(q,.221,8.039,.344,.295,stone)
   if(mid){
    for(const u of [-1,1])line(q,cy,q+.66*u,cy+.657,-.215,.036,bronze)
    loop(q,cy,.204,1.14,1.14,.073,stone,0,PI,hi?28:16,.2)
    loop(q,cy,.191,1.025,1.025,.053,edge,0,PI,hi?28:16,.15)
    if(hi)times(15,k=>{
     const t=(k+.5)*PI/15
     loop(q+1.051*cos(t),cy+1.051*sin(t),.238,.054,.054,.021,buff,0,2*PI,8,.06)
    })
   }
  })
  times(6,i=>{
   const q=l+i*pitch
   ledge(q,.303,5.825,2.355,.191,stone)
   ledge(q,.434,6.914,.191,.25,edge)
   if(hi)times(7,k=>loop(q,4.953+k*.261,.231,.084,.11,.041,buff,0,2*PI,8,.062))
  })
  for(let i=0;i<4;i++){
   const y=8.763+i*3.925
   times(7,k=>{
    const a=w/7,q=(k+.5)*a
    bay(q,a,y,y+3.925,k===0||k===6?1.36:2.062,y+.556,y+3.066,terra,.224,'sash',k===0||k===6?0:1)
    ledge(q,k===0||k===6?1.634:2.22,y+.475,.145,.116,stone)
   })
  }
  strip(w,24.463,h,terra)
  course(w,8.735,.217,.188,stone)
  course(w,24.722,.32,.227,buff)
  if(mid)dentils(w,25.05,44,.278)
  course(w,25.381,.398,.457,stone)
  // A10-X01 footprint. Three changeable copy lanes, stepped crown and crest.
  under(x,4.02,3.293,15.34,3.349,16)
  trim(x,4.814,3.359,15.33,1.589,3.439,bronze,1,true)
  rect(x,4.793,3.375,15.11,1.372,ivory)
  for(const y of [4.523,5.004])trim(x,y,3.404,15.132,.058,.063,ink)
  for(const y of [4.001,5.582]){
   trim(x,y,3.475,15.505,.121,.257,gold)
   if(mid)times(hi?76:37,k=>rect(x-7.566+k*15.132/(hi?75:36),y,3.482,.047,.048,lamp))
  }
  const profile=[[-7.62,5.62],[-7.13,5.748],[-6.63,5.616],[-6.1,5.756],[-5.47,5.631],[-4.64,5.775],[-4.029,6.097],[-3.469,6.804],[-2.818,6.715],[-1.63,6.706],[-.97,6.901],[-.563,7.28],[0,7.423]]
  for(const side of [-1,1])for(let i=1;i<profile.length;i++){
   const [a,y]=profile[i-1],[b,t]=profile[i],u=x+a*side,v=x+b*side
   face(pos(u,5.536,3.327),pos(v,5.536,3.327),pos(v,t,3.327),pos(u,y,3.327),wine)
   face(pos(u,y,3.327),pos(v,t,3.327),pos(v,t,3.152),pos(u,y,3.152),gold)
   face(pos(u,5.536,3.152),pos(v,5.536,3.152),pos(v,t,3.152),pos(u,y,3.152),wine)
   line(u,y,v,t,3.389,.077,gold)
   if(hi)times(4,k=>rect(u+(v-u)*(k+.5)/4,y+(t-y)*(k+.5)/4,3.401,.041,.044,lamp))
  }
  // F030 and the 1948 Homecoming view. The name spans about six
  // crest diameters, including the gaps. Keep the board and copy lanes.
  m.title('MELBA',x,6.19,3.379,5.03,.58,cream)
  loop(x,7.014,3.424,.418,.416,0,cream)
  m.title('M',x,7.025,3.451,.503,.384,wine)
  for(const s of [-1,1])for(const k of [1.2,6.87])segment([x+s*k,7.866,0],[x+s*k,5.593,3.161],.027,.027,iron)
  // F016 shows the west end of the suspended board. Mirror the return,
  // leaving all three copy lanes blank. Stay over the existing canopy.
  const left=pos(0,0,0),right=pos(1,0,0)
  for(const side of [-1,1]){
   const a=pos(x+side*7.665,0,1.69),e=pos(x+side*7.665,0,1.69-side)
   wall([a[0],a[2]],[e[0],e[2]])
   rect(0,4.79,.018,3.18,1.47,wine)
   rect(0,4.78,.036,2.55,1.17,ink)
   for(const y of [4.57,4.98])rect(0,y,.051,2.55,.036,gold)
   for(const u of [-1,1]){
    line(u*1.59,5.44,u*.44,5.92,.049,.094,gold)
    face(pos(u*1.59,5.39,.012),pos(u*1.59,5.44,.012),pos(u*.44,5.92,.012),pos(u*.44,5.39,.012),wine)
    if(mid){
     rect(u*1.418,4.78,.062,.153,1.19,bronze)
     times(hi?9:5,k=>rect(u*1.418,4.26+k*1.04/(hi?8:4),.084,.071,.069,lamp))
    }
   }
   loop(0,5.94,.014,.54,.54,0,wine,0,PI,hi?20:10,.115)
   rect(0,5.7,.025,1.08,.48,wine)
   loop(0,5.961,.063,.348,.348,0,pale,0,2*PI,mid?18:10)
   if(mid)loop(0,5.961,.085,.394,.394,.054,gold,0,2*PI,hi?28:14)
   wall([left[0],left[2]],[right[0],right[2]])
  }
  melbaBlade(x+7.414)
 }

 function fox(w,j,b,h){
  if(j!==0){strip(w,b,h,clay);return}
  const x=w/2
  theatre(x,w-1.308,3.308,2.879,3,false)
  for(const u of [.327,w-.327]){
   ledge(u,.654,1.792,3.345,.084,putty)
   ledge(u,.638,.462,.68,.106,deep)
   poster(u,1.769,.497,1.284,.166)
  }
  strip(w,3.308,4.05,stone)
  times(3,i=>{
   const a=w/3,u=a*(i+.5)
   bay(u,a,4.05,8.36,a*.443,4.681,7.817,terra,.244,'sash',0)
   ledge(u,1.196,4.599,.143,.126,stone)
   ledge(u,1.151,7.892,.144,.092,stone)
   ledge(u,.264,7.982,.291,.157,stone)
   if(mid)for(const k of [-1,1])trim(u+k*.539,6.239,.064,.065,3.18,.07,buff)
  })
  strip(w,8.36,h,terra)
  for(const [y,d,r] of [[8.49,.24,.199],[8.687,.313,.214],[8.91,.473,.24],[9.089,.503,.103]])course(w,y,r,d,stone)
  if(mid)times(18,i=>ledge(w*(i+.5)/18,.121,8.375,.164,.22,buff))
  under(x,3.413,2.743,w-.275,2.81,8)
  trim(x,3.842,2.795,w-.237,.743,2.848,ruby,1,true)
  for(const y of [3.49,4.198])trim(x,y,2.835,w-.21,.065,2.908,ink,1,true)
  for(const u of [1.099,w-1.099])segment([u,5.169,0],[u,4.227,2.636],.026,.026,iron)
  // F015. A short repeat of the name faces along Elm at the foot
  // of the vertical letters, above the red marquee.
  blade(x,4.96,3.16,2.95,1.39,'FOX',ink)
  trim(x,4.61,3.204,.414,.79,1.898,ink,1,true)
  const left=pos(0,0,0),right=pos(1,0,0)
  for(const side of [-1,1]){
   const a=pos(x+side*.207,0,2.255),b=pos(x+side*.207,0,2.255-side)
   wall([a[0],a[2]],[b[0],b[2]])
   loop(0,4.61,.017,.46,.49,0,ink)
   if(mid)for(const k of [-1,1])times(3,i=>rect(k*.827,4.67+i*.082,.033,.162,.027,gold))
   m.title('FOX',0,4.61,.037,1.67,.485,pale,{X:'0066 6006'})
   wall([left[0],left[2]],[right[0],right[2]])
  }
 }
 function college(w,j,b,h,id){
  const corner=id==='C10-P21'
  if(j!==0&&!(corner&&j===1)){strip(w,b,h,clay);return}
  const n=corner?(j===0?5:9):3,a=w/n,H=corner?4.382:3.974
  if(corner&&j===1){
   times(n,i=>{
    const x=a*(i+.5)
    if(i===3)bay(x,a,.12,H,2.135,.13,3.583,buff,.973,'door')
    else bay(x,a,.12,H,1.599,.832,3.517,buff,.232,'sash',1)
    if(i===3)ledge(x,2.698,3.924,.246,.31,stone)
   })
  }else if(corner){
   times(2,i=>retail(i*w/2,w/2,H,buff,i?.43:.57,.87))
  }else retail(0,w,H,putty,id==='C10-P22'?.61:.39,.817)
  // West shops project above the classroom roof in two distinct steps.
  const top=h-(corner?1.794:1.013),f=corner?2:3
  for(let i=0;i<f;i++){
   const y=H+(top-H)*i/f,t=H+(top-H)*(i+1)/f
   times(n,k=>{
    const x=a*(k+.5),r=a*(corner?.48:.6)
    bay(x,a,y,t,r,y+.657,t-.403,buff,.235,i===f-1&&corner?'arch':'sash',0)
    ledge(x,r+.252,y+.556,.147,.142,stone)
    if(mid&&!(corner&&i===f-1))ledge(x,r+.168,t-.289,.166,.094,ochre)
    if(hi)for(const s of [-1,1])trim(x+s*(r/2+.045),(y+t)/2,.037,.076,t-y-.94,.046,putty)
   })
  }
  strip(w,top,h,buff)
  if(corner){
   for(let i=1;i<n;i++)ledge(i*a,.336,(H+top)/2,top-H,.094,ochre)
   // Keep the pilasters on the masonry between openings.
   ledge(w/2,w-.767,h-1.083,.868,.107,deep)
   if(study)m.title('METROPOLITAN BUSINESS COLLEGE',w/2,h-1.072,.128,w-1.52,.508,cream)
  }
  course(w,H+.024,.211,.239,stone)
  course(w,h-.448,.151,.24,buff)
  course(w,h-.192,.284,.411,stone)
 }
 function donovan(w,j,b,h){
  if(j<3){strip(w,b,h,clay);return}
  const n=5,a=w/n,H=4.351
  times(n,i=>{
   const x=a*(i+.5)
   if(j===3&&i===2)retail(i*a,a,H,grey,.5,.913)
   else if(j===4&&i===4)service(i*a,a,H,clay,a-.633,3.412)
   else bay(x,a,.12,H,a-.632,.825,3.782,brick,.206,'sash',4)
   for(let k=0;k<4;k++){
    const y=H+3.347*k
    bay(x,a,y,y+3.347,a-.729,y+.667,y+2.981,brick,.214,'sash',4)
    ledge(x,a-.576,y+.585,.152,.122,grey)
    if(hi)for(const s of [-1,1])rect(x,y+1.824+s*.562,-.172,a-.729,.032,iron)
   }
   for(const s of [-1,1])ledge(x+s*(a/2-.118),.231,(h+.12)/2,h-.12,.116,clay)
  })
  strip(w,H+4*3.347,h,deep)
  for(let i=0;i<5;i++)course(w,H+3.347*i-.097,.19,.161,grey)
  course(w,h-.1,.158,.201,deep)
  if(j===3){
   // E3E-X01 centered over 802 Jackson. The wood roof stops above floor five.
   const x=w*.538
   under(x,4.002,3.696,5.08,3.73,7)
   for(const s of [-1,1])segment([x+s*2.293,5.538,0],[x+s*2.293,4.073,3.594],.032,.032,iron)
  }
 }


 // Three principal survey masses and their six-storey connection.
 function bank(w,j,b,h,id){
  const main=id==='A9S-P04',connector=id==='A9S-P08',rear=id==='A9S-P06'
  if(connector&&j===1)return
  if(!main&&!connector&&j===0){strip(w,21.73,h,clay);return}
  const elm=main&&j===0,side=main&&j===1,link=connector&&j===0,wing=id==='A9S-P07'&&j===1
  const back=rear&&j===2
  const red='803e32'
  if(!elm&&!side&&!link&&!wing&&!back){
   if(connector||b>18||j===0){strip(w,b,h,clay);return}
   const n=Math.max(2,Math.round(w/3.497)),y=Math.max(b,9.27),levels=Math.floor((h-y)/3.258)
   strip(w,b,y,clay)
   for(let i=0;i<levels;i++)windowRow(w,y+(h-y)*i/levels,y+(h-y)*(i+1)/levels,n,clay,.373)
   return
  }
  // Pale base continues around St. Paul. Paired lights and alternating surrounds.
  const n=elm?15:side?6:wing?8:link?2:5,a=w/n
  if(link){
   retail(0,w,4.097,stone,.5,1.187)
   under(w/2,3.694,1.875,w-.328,1.922,6)
   for(const u of [.32,w-.32])segment([u,4.868,0],[u,3.76,1.671],.028,.028,bronze)
  }else if(elm){
   times(5,i=>{
    if(i===2)retail(i*w/5,w/5,4.097,stone,.5,1.048)
    else times(2,k=>bay(w*i/5+(k+.5)*w/10,w/10,.12,4.097,w/10-.512,.576,3.704,stone,.266,'shop',2))
   })
  }else if(wing){
   retail(0,w*.42,4.097,stone,.5,.796)
   times(4,k=>bay(w*(.42+(k+.5)*.145),w*.145,.12,4.097,w*.145-.427,.522,3.658,stone,.223,'shop',1))
  }else{
   times(n,i=>bay((i+.5)*a,a,.12,4.097,1.966,.55,3.772,stone,.241,'shop',1))
  }
  for(let i=0;i<n;i++){
   const x=a*(i+.5)
   for(let k=0;k<2;k++){
    const y=4.097+k*3.226
    bay(x,a,y,y+3.226,1.542,y+.544,y+2.75,terra,.194,'sash',0)
    ledge(x,1.714,y+.47,.134,.143,stone)
    if(elm&&i>=5&&i<=9&&k===0){
     surround(x,y+.544,y+2.75,1.544,.128,stone)
     ledge(x,1.984,y+2.954,.198,.212,stone)
     if(hi)for(const s of [-1,1])scroll(x+s*.731,y+2.942,.24,.137,s,edge)
    }
   }
  }
  course(w,4.079,.161,.19,putty)
  course(w,10.438,.221,.327,stone)
  if(mid)course(w,10.293,.08,.218,buff)
  if(elm){
   const W=w/7
   times(7,i=>{
    const x=(i+.5)*W,arch=i>0&&i<6
    bay(x,W,10.549,17.352,arch?2.816:1.466,11.482,arch?16.375:15.597,red,.321,arch?'arch':'sash',arch?2:0)
    ledge(x,arch?3.14:1.72,11.33,.248,.212,stone)
    if(arch){
     ledge(x,.41,16.51,.405,.236,stone)
     for(const s of [-1,1]){
      ledge(x+s*1.517,.194,13.196,3.565,.102,stone)
      ledge(x+s*1.513,.322,14.932,.176,.202,stone)
     }
     if(hi)times(13,k=>{
      const t=(k+.5)*PI/13
      line(x+1.432*cos(t),14.967+1.432*sin(t),x+1.555*cos(t),14.967+1.555*sin(t),.119,.027,deep)
     })
    }
   })
  }else{
   const n=side?3:link?2:wing?6:4
   windowRow(w,10.549,17.352,n,red,side?.41:.524,1)
   if(link||wing)for(let i=0;i<n;i++)ledge((i+.5)*w/n,w/n*.613,11.695,.19,.131,buff)
  }
  const floors=connector?1:rear?10:8,step=(h-1.065-17.352)/floors
  for(let k=0;k<floors;k++){
   const y=17.352+step*k
   const spans=elm?9:side?3:link?2:wing?6:5
   times(spans,i=>{
    const a=w/spans,l=i*a
    const single=elm?(i===0||i===8||i===3||i===5):side||i%3!==1
    const p=single?1:2
    times(p,u=>{
     const x=l+a/2+(p===1?0:(u-.5)*1.664)
     const left=u===0?l:l+a/2,right=u===p-1?l+a:l+a/2
     const half=Math.min(x-left,right-x)
     panel(0,left,x-half,y,y+step,0,red)
     panel(0,x+half,right,y,y+step,0,red)
     bay(x,half*2,y,y+step,1.299,y+.581,y+step-.494,red,.185,'sash',0)
     if(hi)ledge(x,1.458,y+.484,.154,.093,buff)
    })
   })
  }
  strip(w,h-1.065,h,red)
  course(w,h-.17,.321,.354,stone)
  if(mid)dentils(w,h-.448,Math.ceil(w/.614),.229)
  course(w,h-.746,.159,.163,edge)
  if(side){
   const x=w*.504
   times(9,k=>{
    const y=10.664+(k?6.688+(k-1)*step:0)
    trim(x,y,.991,3.76,.132,1.016,iron,1,true)
    for(const h of [.51,1.007])trim(x,y+h,.99,3.74,.058,.069,iron,1,true)
    for(const s of [-1,1]){
     trim(x+s*1.842,y+.508,.978,.058,1.045,.065,iron,1,true)
     trim(x+s*1.842,y+1.014,.989,.069,.057,1.014,iron,1,true)
    }
    if(mid)times(11,i=>rect(x-1.6+i*.32,y+.525,.996,.029,.93,iron))
    if(k===8)return
    const rise=k?step:6.688
    for(const d of [.251,.893])line(x-1.49,y,x+1.49,y+rise,d,.119,iron)
    times(k?13:21,i=>{
     const t=(i+.5)/(k?13:21)
     trim(x-1.49+2.98*t,y+rise*t,.904,.273,.054,.703,iron,1,true)
    })
   })
  }
 }




 for(const r of entries){
  mark(r.id)
  if(!r.n)continue
  const h=r.h
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  for(const [j,[x,z,u,v,b]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(b>.13)panel(0,0,w,.12,b,-.027,clay)
   if(name==='Melba')melba(w,j,b,h,r.id)
   if(name==='MetroCollege')college(w,j,b,h,r.id)
   if(name==='Cinema')fox(w,j,b,h)
   if(name==='Donovan')donovan(w,j,b,h)
   if(name==='Bank')bank(w,j,b,h,r.id)
   if(mid)yield null
  }
  if(name==='Cinema'||name==='Donovan'){
   for(const i of name==='Cinema'?[0,2]:[1]){
    const w=wall(pt(r.p[i]),pt(r.p[(i+1)%r.p.length]))
    strip(w,.12,h,clay)
   }
  }
 }
 if(name==='Bank'){
  // Carry the roof out to the shared kink of the two Live Oak wings.
  const top=([x,z])=>[x,21.73,z]
  face(top(rings.P08.p[2]),top(rings.P07.p[0]),top(rings.P08.p[3]),null,'827a6c')
 }
 if(name==='Melba'){
  const [A,B,C,D]=[rings.P05.p[3],rings.P05.p[2],rings.P04.p[1],rings.P04.p[0]]
  const cap=([x,z],y=17.069)=>[x,y,z]
  face(cap(A),cap(B),cap(C),cap(D),'827a6c')
  for(const [a,b] of [[D,A],[B,C]])face(cap(a,.12),cap(b,.12),cap(b),cap(a),clay)
 }
 return m.finish()
}
