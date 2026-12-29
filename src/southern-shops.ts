// Survey 26 in projected metres. March 1947, Odd Fellows, Oriental Laundry, Padgitt, FilmRow Row and the Pioneer cabin.
function* buildSouthernShopsLandmark(name,entries,level,study=false){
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
  const metal=name==='Laundry'?sash:name==='Padgitt'?'574437':name==='FilmRow'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Padgitt'||name==='Laundry')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='FilmRow'?.084:name==='Laundry'?.081:.048,spring-s))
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
 const red='824635',umber='613928',linen='d4c59f',ivory='eee2c4',rafters='59483a',pine='7a5639',ash='958876'
 // Inset industrial sash. Recesses stay in the street wall at every tier.
 function casement(x,a,b,t,width,c,div=2,deepSill=.214){
  const s=b+(t-b)*.184,e=t-(t-b)*.156
  bay(x,a,b,t,width,s,e,c,deepSill,'sash',div)
  ledge(x,width+.188,s-.078,.142,.124,buff)
  if(mid){
   ledge(x,width+.173,e+.085,.152,.102,grey)
   for(const u of [-1,1])trim(x+u*(width/2+.054),(e+s)/2,.041,.094,e-s,.052,c)
   if(hi){
    for(const u of [-1,1])rect(x,(s+e)/2+u*(e-s)*.245,-deepSill+.036,width,.033,iron)
    for(const u of [-1,1])ledge(x+u*(width/2+.022),.138,e+.095,.23,.126,edge)
   }
  }
 }
 function hall(w,j,b,h){
  if(j>1){
   if(j===2)windowRow(w,4.5,h,5,clay,.41)
   strip(w,b,j===2?4.5:h,clay)
   trimTop(w,h,edge);return
  }
  const H=4.41,n=j?6:7,a=w/n
  if(!j){
   // The west half of the Young frontage is the repair floor.
   service(0,w*.245,H,red,w*.245-.697,3.541)
   service(w*.245,w*.245,H,red,w*.245-.697,3.541)
   bay(w*.55,w*.12,.12,H,1.76,.131,3.68,brick,.91,'door')
   retail(w*.61,w*.39,H,brick,.42,.764)
  }else{
   retail(0,w*.302,H,brick,.318,.746)
   service(w*.302,w*.376,H,red,4.311,3.501)
   retail(w*.678,w*.322,H,brick,.684,.808)
  }
  course(w,H-.15,.29,.164,stone)
  times(n,i=>{
   const x=a*(i+.5)
   casement(x,a,H,h-.728,a*.578,brick,1)
   if(mid)ledge(x,a*.708,h-1.253,.136,.11,red)
   if(hi)times(7,k=>ledge(x+(k-3)*a*.095,a*.085,h-1.424,.214,.072,k%2?red:clay))
  })
  strip(w,h-.728,h,brick)
  course(w,h-.654,.148,.159,buff)
  course(w,h-.1,.194,.187,stone)
  for(const u of [.212,w-.212])ledge(u,.415,H/2+.12,H-.12,.069,clay)
 }
 function escape(x,h){
  // The two survey symbols face the east passage. The flight stays parallel to the wall.
  const dx=x<10?1:-1
  for(const [i,y] of [4.643,8.967,13.358].entries()){
   const a=x+dx*.615
   trim(a,y,1.286,2.56,.104,1.304,iron,1,true)
   for(const e of [-1,1]){
    trim(a+1.236*e,y+.531,1.28,.065,1.082,.067,iron,1,true)
    trim(a+1.236*e,y+1.027,1.28,.073,.062,1.303,iron,1,true)
    segment([a+1.097*e,y-.899,0],[a+1.097*e,y,1.192],.062,.062,iron)
   }
   trim(a,y+1.028,1.28,2.532,.063,.078,iron,1,true)
   if(mid)times(9,k=>trim(a-1.04+k*.26,y+.52,1.266,.03,.969,.043,iron))
   if(i===2)continue
   const rise=i?4.391:4.324
   for(const s of [-1,1])line(a+.281*s,y,a+.281*s,y+rise,.274,.069,iron)
   times(14,k=>trim(a,y+.155+rise*k/14,.293,.596,.057,.065,iron,1,true))
  }
 }
 function laundry(w,j,b,h,id){
  const left=id==='F6-P05',right=id==='F6-P06',front=left&&j===1||right&&j===2
  if(!(left||right)){
   if(w<.42||b>1||w<4){strip(w,b,h,clay);return}
   const n=Math.max(1,Math.round(w/3.267)),a=w/n
   times(n,i=>{
    if(i===1)service(i*a,a,4.35,clay,a-.56,3.44)
    else casement((i+.5)*a,a,.12,4.35,a*.56,clay,1)
   })
   if(h>5)windowRow(w,4.35,h,n,clay,.54,2)
   else strip(w,4.35,h,clay)
   trimTop(w,h,grey);return
  }
  if(!j){strip(w,b,h,clay);return}
  const n=front?4:8,a=w/n,H=4.56
  if(front){
   const q=left?0:1
   for(let k=0;k<2;k++)if(k===q)retail(k*w/2,w/2,H,brick,left?.373:.627,.79)
   else service(k*w/2,w/2,H,brick,3.583,3.505)
   course(w,H-.052,.245,.181,buff)
  }else times(n,i=>casement((i+.5)*a,a,.12,H,a*.623,clay,2))
  for(let k=0;k<2;k++)times(n,i=>{
   const y=H+k*4.224
   casement(a*(i+.5),a,y,y+4.224,a*(front?.735:.578),front?brick:clay,front?3:2)
   if(mid&&front)for(const s of [-1,1])ledge(a*(i+.5)+s*(a/2-.096),.183,y+2.108,4.198,.087,red)
  })
  strip(w,H+8.448,h,brick)
  course(w,h-.69,.17,.125,buff)
  course(w,h-.125,.24,.22,grey)
  if(right&&!front)for(const q of [1.916,w-2.028])escape(q,h)
 }
 function padgitt(w,j,b,h){
  const front=j===2,back=j===6
  if(!front&&!back){
   if(j===3||j===5||j===7){strip(w,b,h,clay);return}
   const n=Math.max(1,Math.round(w/3.066))
   strip(w,b,Math.max(b,5.6),clay)
   for(let i=0;i<4;i++){
    const y=5.6+i*3.957
    windowRow(w,y,y+3.957,n,red,.53,1)
   }
   strip(w,21.428,h,clay)
   return
  }
  const a=w/3,H=4.994
  if(front){
   retail(.0,w*.825,H,putty,.581,1.175)
   bay(w*.9125,w*.175,.12,H,1.439,.131,3.979,putty,.781,'door')
  }else{
   service(0,a*2,H,brick,5.264,3.891)
   bay(2.5*a,a,.12,H,1.807,.131,3.779,brick,.673,'door')
  }
  course(w,H-.164,.304,.182,stone)
  for(let k=0;k<4;k++){
   const y=H+3.931*k
   times(3,i=>{
    const x=a*(i+.5)
    casement(x,a,y,y+3.931,a*(front?.731:.677),front?brick:clay,k>1?3:2,.274)
    for(const s of [-1,1]){
     const u=x+s*(a/2-.192)
     ledge(u,.371,y+1.967,3.928,.151,red)
     if(mid){
      ledge(u,.383,y+.192,.203,.198,buff)
      if(hi)times(6,l=>ledge(u,.34,y+.64+l*.536,.043,.163,clay))
     }
    }
   })
  }
  strip(w,20.718,h,brick)
  course(w,20.825,.203,.207,edge)
  if(front&&study){
   trim(w/2,21.299,.197,w-.477,.723,.225,iron,1,true)
   m.title('PADGITT BROS',w/2,21.296,.214,w-1.393,.493,cream)
  }
  if(mid)dentils(w,h-.389,24,.263)
  course(w,h-.129,.254,front?.377:.206,stone)
 }
 function awning(x,w,y,D){
  const n=hi?20:mid?10:2
  for(let i=0;i<n;i++){
   const l=x+w*(i/n-.5),r=l+w/n,c=mid&&i%2?'927451':'b6a37f'
   face(pos(l,y,0),pos(r,y,0),pos(r,y-.551,D),pos(l,y-.551,D),c)
   face(pos(l,y-.551,D),pos(r,y-.551,D),pos(r,y-.75,D),pos(l,y-.75,D),c,.81)
   if(hi)loop((l+r)/2,y-.749,D+.008,(r-l)/2,.084,0,c,PI,2*PI,8)
  }
  for(const a of [x-w/2,x+w/2]){
   face(pos(a,y,0),pos(a,y-.551,D),pos(a,y-.748,0),null,linen)
   segment([a,y-.982,.018],[a,y-.564,D],.042,.042,iron)
  }
 }
 function exchange(w,j,b,h,id){
  if(id==='F8-P02'){
   if(j===3){
    const a=w/3
    times(3,i=>bay((i+.5)*a,a,.12,3.566,i===0?1.581:2.131,i===0?.131:.814,3.206,putty,.369,i===0?'door':'shop',1))
    strip(w,3.566,h,putty)
    course(w,3.437,.167,.127,deep)
   }else if(j===4)bay(w/2,w,.12,h,w-.641,1.177,3.1,putty,.153,'sash',1)
   else strip(w,b,h,putty)
   trimTop(w,h,edge);return
  }
  if(id==='F8-P01'){
   if(j===0||j===1){
    strip(w,b,4.381,clay)
    if(!j)windowRow(w,4.381,h,6,red,.356)
    else strip(w,4.381,h,clay)
    return
   }
   const side=j===2,n=side?8:4,H=4.183,a=w/n
   if(side){
    times(n,i=>{
     if(i===1)service(a,a,H,brick,a-.454,3.302)
     else if(i===6)bay((i+.5)*a,a,.12,H,1.89,.131,3.46,buff,.658,'door')
     else if(i===0||i===2||i===3)panel(i*a,0,a,.12,H,0,brick)
     else casement((i+.5)*a,a,.12,H,a*.618,brick)
    })
   }else{
    retail(0,w*.486,H,buff,.403,.931)
    retail(w*.486,w*.514,H,buff,.587,.919)
    for(const u of [.255,.745])awning(w*u,w*.426,3.571,1.323)
   }
   times(n,i=>{
    casement((i+.5)*a,a,H,h-.763,a*(side?.57:.693),brick,2)
    if(mid){
     const x=(i+.5)*a
     ledge(x,a*.726,h-1.201,.178,.139,putty)
     if(hi)times(7,q=>ledge(x+(q-3)*a*.091,a*.082,h-1.01,.2,.082,q%2?red:clay))
    }
   })
   strip(w,h-.763,h,brick)
   course(w,H-.057,.232,.207,stone);trimTop(w,h,stone);return
  }
  // 408–10. The four north openings line up with the surviving brick wall.
  if(j===2||j===1){
   const n=j===2?4:3,a=j===2?w*.115:w/3
   const l=j===2?w-.032*w-n*a:0
   panel(0,0,l,b,h,0,red);panel(0,l+n*a,w,b,h,0,red)
   times(n,i=>{
    const x=l+(i+.5)*a
    bay(x,a,b,h,1.196,1.029,3.499,red,.183,'sash',0)
    ledge(x,1.349,.955,.139,.144,stone)
    if(mid)times(9,k=>{
     const u=(k-4)*.157
     ledge(x+u,.15,3.673-.209*u*u,.289,.079,k%2?red:brick)
    })
   })
   trimTop(w,h,edge);return
  }
  if(!j){strip(w,b,h,clay);return}
  // The north and south end lights flank a wider central storefront.
  const H=3.327,c=study?'d3bc89':sand,side=w*.222,a=w-2*side
  for(const x of [side/2,w-side/2]){
   bay(x,side,b,H,side-.991,.617,3.154,c,.228,'shop',1)
   ledge(x,side-.862,.517,.185,.14,edge)
  }
  retail(side,a,H,study?buff:bronze,.49,.591)
  strip(w,H,h,c)
  for(const x of [side,w-side]){
   ledge(x,.464,1.849,3.446,.123,c)
   if(mid)for(const q of [-1,1])ledge(x+q*.146,.053,1.892,3.421,.143,edge)
  }
  if(!study){
   for(const x of [side/2,w-side/2])awning(x,side-.604,3.155,1.043)
   awning(w/2,a-.285,3.18,1.215)
   ledge(w/2,a-.345,3.805,.672,.143,bronze)
  }
  course(w,h-.084,.165,.146,buff)
 }

 // Survey polygon traces the solid inner rectangle. The dashed outer line is a roof.
 function pioneer(){
  const p=rings.P03.p
  const bark=['775439','735038','614635','79583e','654532']
  for(let j=0;j<4;j++){
   const w=wall(p[j],p[(j+1)%4])
   const entry=j===1,door=w*.522
   const spans=entry?[[0,door-.616],[door+.616,w]]:[[0,w]]
   for(const [l,r] of spans)panel(0,l,r,.237,2.579,-.037,linen)
   if(entry)panel(door,-.616,.616,2.178,2.579,-.037,linen)
   times(10,i=>{
    const y=.377+.228*i,d=.073+.015*cos(i*6.82+j)
    const spans2=entry&&i<8?spans:[[0,w]]
    for(const [a,b]of spans2){
     const l=a===0?-.103-(i%2===j%2?.13:0):a,r=b===w?w+.102+(i%2===j%2?.13:0):b
     trim((l+r)/2,y,d,r-l,.173,.239,bark[(i+j)%5],1,true)
     if(mid)for(const s of [-1,1]){
      trim((l+r)/2,y+.069*s,d+.012,r-l-.024,.031,.059,bark[(i+j+1)%5],.88)
      if(hi)times(3,k=>{
       const t=l+(r-l)*(k+.18)/3
       line(t,y+.032*s,t+(r-l)*.177,y+.042*s+.009*sin(k+i),d+.016,.009,umber)
      })
     }
    }
   })
   for(const x of [.171,w*.52,w-.171])trim(x,.176,.121,.213,.177,.334,ash,1,true)
   if(entry){
    trim(door,.238,.188,1.374,.098,.461,ash,1,true)
    trim(door,1.235,-.067,1.281,1.945,.131,umber,1,true)
    for(const s of [-1,1])trim(door+s*.603,1.215,.123,.104,1.996,.235,pine,1,true)
    trim(door,2.199,.151,1.357,.14,.275,pine,1,true)
    times(7,k=>trim(door+(k-3)*.151,1.207,-.031,.144,1.819,.059,bark[k%5]))
    if(mid){
     for(const y of [.57,1.879])trim(door-.394,y,.008,.31,.052,.061,iron,1,true)
     trim(door+.414,1.193,.06,.054,.164,.12,iron,1,true)
    }
   }
   if(j%2===0){
    face(pos(0,2.567,0),pos(w,2.567,0),pos(w/2,3.897,0),null,pine)
    times(6,i=>trim(w/2,2.663+i*.213,.074,w*(1-(i+.43)/6.35),.162,.169,bark[i%5],1,true))
   }
  }
  const w=wall(p[1],p[2]),D=(Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])+Math.hypot(p[2][0]-p[3][0],p[2][1]-p[3][1]))/2
  trim(w/2,.244,.036,w,.083,D+.072,umber,1,true)
  function roof(half,l,y,r,cover){
   for(const s of [-1,1]){
    const at=(x,t,h=0)=>pos(x,y+(r-y)*t+h,-D/2+s*half*(1-t))
    for(const d of [0,-.094])face(at(-l,0,d),at(w+l,0,d),at(w+l,1,d),at(-l,1,d),d?umber:rafters)
    face(at(-l,0),at(w+l,0),at(w+l,0,-.094),at(-l,0,-.094),pine)
    for(const x of [-l,w+l])face(at(x,0),at(x,1),at(x,1,-.094),at(x,0,-.094),pine)
    if(mid){
     const count=cover?11:14,N=hi?(cover?26:29):1
     times(count,i=>times(N,k=>{
      const a=-l+(w+2*l)*k/N,b=a+(w+2*l)/N,t=i/count,u=(i+1)/count
      const v=.038+.009*cos(i*6+k)
      face(at(a,t,v),at(b,t,v),at(b,u,.012),at(a,u,.012),cover?'716251':bark[(k+i*2)%5])
      face(at(a,t,v),at(b,t,v),at(b,t),at(a,t),umber)
     }))
    }
   }
  }
  roof(D/2+.358,.162,2.551,3.947,false)
  // Sloped fieldstone shoulders taper to a narrow flue on the west gable.
  const stack=(y,W,T,H,i)=>{
   const z=-D/2+T/2
   trim(-W/2+.09,y,z,W,H,T,ash,1,true)
   if(!mid)return
   const count=hi?Math.ceil(T/.286):2
   for(let k=0;k<count;k++){
    const d=z-T*k/count-.009
    trim(.055-W,y,d,.088,H*.877,T/count-.018,k%2===i%2?buff:edge,1,true)
   }
   for(const s of [1,-1])times(3,k=>trim(.09-W*(k+.5)/3,y,-D/2+s*T/2+.033,W/3-.014,H*.869,.066,(i+k)%2?buff:stone,1,true))
  }
  times(24,i=>{
   const t=Math.max(0,Math.min(1,(i-9)/6))
   stack(.212+i*.178,.766-.258*t,1.636-1.008*t,.178,i)
  })
  trim(-.167,4.461,-D/2+.358,.621,.118,.716,buff,1,true)
  if(study)return
  // Support the interpreted shelter from the four corners inside the existing collision buffer.
  roof(3.892,1.544,4.508,5.526,true)
  for(const s of [-1,1]){
   const z=-D/2+s*(D/2+.129)
   trim(w/2,4.876,z+.077,w+3.013,.179,.154,rafters,1,true)
   for(const k of [-1,1]){
    const x=w/2+k*(w/2+.134)
    trim(x,2.478,z+.091,.175,4.708,.182,pine,1,true)
    trim(x,.274,z+.148,.303,.329,.296,deep,1,true)
    segment([x,3.722,z],[x+k*1.135,4.825,z],.101,.097,pine)
    segment([x,3.669,z],[x,4.472,z+s*1.382],.094,.094,pine)
    if(hi)for(const y of [3.698,4.726])rect(x,y,z+.096,.042,.041,iron)
   }
   for(let i=0;i<7;i++){
    const x=-1.439+(w+2.878)*i/6
    segment([x,5.413,-D/2],[x,4.396,-D/2+s*3.87],.11,.108,rafters)
   }
   trim(w/2,4.426,-D/2+s*3.821+.069,w+3.086,.16,.138,pine,1,true)
  }
 }


 // Sheet 60, I12 and I14–16. The two frame outlines persist on the early plan.
 // Read the 5-foot marks as low raised covers. Do not assume a glazing pattern or working hoist.
 function laundryRoof(){
  wall([1025.26,-190.56],[1039.34,-190.47])
  function monitor(x,d,W,D,h,H){
   const a=h+H/2
   trim(x,a,d,W,H,D,'776453',1,true)
   trim(x,h+H+.045,d+.067,W+.142,.097,D+.134,grey,1,true)
   if(mid){
    for(const t of [-1,1]){
     trim(x+t*(W/2-.045),a,d+.034,.108,H,D+.068,oxide,1,true)
     trim(x,h+.081+(t>0?H-.21:0),d+.047,W+.105,.107,D+.094,deep,1,true)
    }
    if(hi){
     const n=Math.ceil(W/.411),m=Math.ceil(D/.408)
     times(n,k=>trim(x+W*((k+.5)/n-.5),h+H+.108,d+.026,.043,.032,D+.064,edge,1,true))
     times(m,k=>{for(const s of [-1,1])trim(x+s*W/2,a,d-D*(k+.5)/m,.039,H,.053,deep,1,true)})
    }
   }
  }
  monitor(7.771,-3.53,2.578,12.644,13.716,1.428)
  monitor(20.908,-14.727,9.411,2.879,13.716,1.428)
  if(mid)for(const u of [-1,1])trim(20.908+u*1.069,14.403,-14.676,.127,1.462,2.949,oxide,1,true)
  if(study){
   monitor(21.109,5.714,2.522,2.753,10.668,1.428)
   monitor(20.986,9.936,2.803,4.009,10.668,1.427)
  }
 }

 for(const r of entries){
  mark(r.id)
  // C1-R01 is the elevated shed. Build it with the log house once, keeping the ground clear.
  if(!r.n||r.id==='C1-R01')continue
  if(name==='Cabin'){pioneer();continue}
  const h=r.h
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  for(const [j,[x,z,u,v,b]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(w<.004)continue
   if(b>.13)panel(0,0,w,.12,b,-.027,clay)
   if(name==='Hall')hall(w,j,b,h)
   if(name==='Laundry')laundry(w,j,b,h,r.id)
   if(name==='Padgitt')padgitt(w,j,b,h)
   if(name==='FilmRow')exchange(w,j,b,h,r.id)
   if(mid)yield null
  }
  if(name==='Padgitt'){
   const e=r.edges[5],w=wall(pt(e.slice(2,4)),pt(r.p[5]))
   strip(w,.12,h,clay)
  }
 }
 if(name==='Laundry')laundryRoof()
 return m.finish()
}
