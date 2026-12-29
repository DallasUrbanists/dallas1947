// Survey 26 in projected metres. March 1947, Young, Commerce, Wood and Elm.
function* buildCommerceFiveLandmark(name,entries,level,study=false){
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
  const metal=name==='Life'?sash:name==='Graybar'?'574437':name==='Hart'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Graybar'||name==='Life')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Hart'?.084:name==='Life'?.081:.048,spring-s))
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
 const limestone='cbbb9e', russet='824532', biscuit='cfb693', ash='aba394'
 // Upper courts are deliberately omitted where the fire plans show an unbroken roof.
 function office(w,j,b,t){
  if(j===3){strip(w,b,t,clay);trimTop(w,t,stone);return}
  const n=j===1?16:9,a=w/n,h=4.96,F=(t-h-1.06)/9
  if(j===0){
   retail(0,2*a,h,limestone,.58)
   retail(2*a,3*a,h,limestone,.38,.98)
   times(4,i=>bay((5.5+i)*a,a,b,h,a-.55,.59,h-.38,limestone,.26,'shop',2))
  }else if(j===2){
   times(3,i=>retail(i*w/3,w/3,h,buff,.5))
  }else{
   times(n,i=>bay((i+.5)*a,a,b,h,a-.78,.81,h-.39,limestone,.26,'shop',2))
  }
  course(w,h,.36,.26,stone)
  times(9,f=>{
   const y=h+f*F
   times(n,i=>{
    const x=(i+.5)*a
    bay(x,a,y,y+F,a*.658,y+.54,y+F-.4,f===0||f===8?limestone:buff,.226,'sash',1)
    if(mid)trim(x,y+.49,.13,a*.705,.098,.147,stone)
    if(hi&&f>0&&f<8)trim(x,y+.03,.056,a*.61,.525,.069,biscuit)
   })
  })
  for(const y of [h+F,t-1.06-F])course(w,y,.26,.197,stone)
  strip(w,t-1.06,t,limestone)
  course(w,t-.62,.26,.46,stone)
  course(w,t-.12,.22,.32,pale)
  if(mid)times(n+1,i=>{
   const x=Math.min(w-.216,Math.max(.216,i*a))
   trim(x,(t+h)/2-.54,.118,.421,t-h-1.08,.138,limestone)
   trim(x,h+.39,.181,.526,.372,.19,stone)
   trim(x,t-1.31,.184,.575,.288,.21,stone)
  })
 }
 function transfer(id,w,j,b,t){
  const hall=id.endsWith('09'),link=id.endsWith('10'),c=link?'a1947f':hall?brick:'8b5341'
  if(j!==0){
   if(j===2&&!link){windowRow(w,b,t,hall?5:3,c,.56,2);trimTop(w,t,stone)}
   else strip(w,b,t,c)
   return
  }
  if(hall){
   const a=w/5
   times(5,i=>{
    if(i===1||i===3)service(i*a,a,t,c,a-.58,3.36)
    else bay((i+.5)*a,a,b,t,a-.83,i===0?.134:1.51,3.52,c,.321,i===0?'door':'shop',2)
   })
   times(6,i=>trim(.176+i*(w-.352)/5,2.09,.147,.352,3.95,.16,c))
  }else if(link){
   service(0,w,t,c,3.36,3.29)
   if(hi)for(const x of [.91,w-.91])times(18,i=>rect(x,.301+i*.21,.011,1.78,.014,grey))
  }else{
   service(0,w*.39,3.02,c,w*.39-.75,2.686)
   retail(w*.39,w*.61,3.02,c,.32,.59)
   windowRow(w,3.02,t,5,c,.69,1)
   course(w,3.03,.167,.134,stone)
  }
  trimTop(w,t,ash)
 }
 function fox(w,j,b,t){
  const main=j===4
  if(j===3||j===2){if(j===2)windowRow(w,b,t,5,clay,.48,1);else strip(w,b,t,clay);return}
  const h=4.12,F=(t-.568-h)/5,n=main?5:j===1?9:1,a=w/n
  if(j===0)bay(w/2,w,b,h,w-.4,.594,3.58,biscuit,.24,'shop')
  else if(main){
   times(3,i=>retail(i*w/3,w/3,h,biscuit,i===1?.52:.394,.619))
  }else{
   // D30 points to 113 S Poydras for the office entrance near the Commerce corner.
   retail(0,a*2,h,biscuit,.56)
   bay(2.5*a,a,b,h,a-.72,.135,3.73,biscuit,.947,'door')
   times(5,i=>bay((3.5+i)*a,a,b,h,a-.63,i===3?.136:.86,3.66,biscuit,.38,i===3?'door':'shop',2))
   service(w-a,a,h,biscuit,a-.51,3.343)
  }
  course(w,h,.275,.198,stone)
  times(5,f=>{
   const y=h+f*F
   times(n,i=>{
    const x=(i+.5)*a,ap=j===0?a-.63:a*.72
    bay(x,a,y,y+F,ap,y+.68,y+F-.411,russet,.24,'sash',j===0?0:1)
    if(mid)trim(x,y+.5,.144,ap+.16,.132,.162,limestone)
    if(hi&&f>0)trim(x,y+.066,.065,ap*.91,.499,.074,brick)
   })
  })
  strip(w,t-.568,t,russet)
  trimTop(w,t,limestone)
 }
 function electric(w,j,b,t){
  if(j===0||j===4){strip(w,b,t,clay);return}
  const n=j===1?5:j===2?1:9,a=w/n,h=4.25
  times(n,i=>{
   const x=i*a
   if((j===3&&(i===2||i===6))||j===2)service(x,a,h,brick,a*.753,3.48)
   else if(j===1&&i===3)retail(x,a,h,brick,.54,.68)
   else bay(x+a/2,a,b,h,a-.75,1.012,3.816,brick,.242,'shop',4)
   times(2,f=>{
    const y=h+f*(t-h)/2
    bay(x+a/2,a,y,y+(t-h)/2,a-.81,y+.68,y+2.964,brick,.23,'sash',4)
    if(hi)rect(x+a/2,y+2.434,-.18,a-.81,.046,iron)
   })
  })
  for(const y of [h,(h+t)*.5])course(w,y,.375,.148,ash)
  times(n+1,i=>trim(.203+(w-.406)*i/n,t/2,.186,.399,t-.49,.199,russet))
  trimTop(w,t,stone)
 }
 function hart(w,j,b,t,rear){
  if(rear){
   if(j===2){
    service(0,w*.51,t,russet,4.2,4.54)
    service(w*.51,w*.49,t,russet,4.01,4.54)
   }else if(j===1){
    times(8,i=>bay(w*(i+.5)/8,w/8,b,t,w/8-.91,i===6?.13:2.95,6.15,brick,.213,i===6?'door':'shop',2))
   }else strip(w,b,t,clay)
   if(w>4&&j!==0)trimTop(w,t,ash)
   return
  }
  if(j===2||j===3){
   strip(w,b,t,clay)
   return
  }
  const elm=j===0,n=elm?10:8,a=w/n,h=6.29,F=(t-1.33-h)/2
  if(elm){
   times(5,i=>{
    const x=i*a*2
    if(i===1||i===2)retail(x,2*a,h,russet,i===1?.685:.315,.826)
    else bay(x+a,2*a,b,h,2*a-.5,.47,5.156,russet,.241,'shop',2)
    if(hi)trim(x+a,5.49,.096,2*a-.55,.224,.117,brick)
   })
   if(mid){
    for(let i=0;i<=5;i++){
     const x=.227+(w-.454)*i/5
     trim(x,2.77,.175,.451,5.24,.188,russet)
     trim(x,.349,.209,.52,.41,.235,stone)
     trim(x,5.05,.243,.595,.256,.27,stone)
    }
   }
   if(study){
    // The nomination describes a double heart. Test its placement only in Reference.
    const p=w*.401
    trim(p,5.126,.237,2.896,1.547,.264,iron)
    for(const cx of [p-.614,p+.614]){
     const curve=t=>[cx+.594*sin(t)**3,5.17+.035*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))]
     times(48,i=>line(...curve(i*PI/24),...curve((i+1)*PI/24),.26,.053,'ed6c52'))
    }
   }
  }else{
   retail(0,3*a,h,russet,.5)
   times(5,i=>bay((i+3.5)*a,a,b,h,a-.5,.79,5.012,russet,.22,'shop',1))
  }
  for(let f=0;f<2;f++){
   const y=h+f*F
   times(n,i=>{
    const west=elm&&i<4,x=(i+.5)*a,r=a*(west?.269:.284),s=y+.21,e=y+F-.476
    bay(x,a,y,y+F,r*2,s,e,russet,.228,'sash',1)
    if(mid){
     for(const k of [-1,1])trim(x+k*r,(s+e)/2,.066,.092,e-s,.086,stone)
     trim(x,e+.084,.173,2*r+.263,.168,.191,limestone)
     if(!west){
      const W=r+.133,v=e+.164,u=v+.157
      face(pos(x-W,v,.17),pos(x+W,v,.17),pos(x,u,.17),null,stone)
      face(pos(x-W,v,.17),pos(x,u,.17),pos(x,u,-.01),pos(x-W,v,-.01),stone)
      face(pos(x+W,v,.17),pos(x,u,.17),pos(x,u,-.01),pos(x+W,v,-.01),stone)
     }
    }
   })
   course(w,y+.079,.136,.163,stone)
  }
  strip(w,t-1.33,t,russet)
  course(w,t-1.119,.166,.228,cream)
  course(w,t-.419,.258,.47,stone)
  course(w,t-.123,.205,.571,cream)
  for(let i=0;i<=n;i++){
   const x=.151+(w-.302)*i/n
   trim(x,t-.912,.444,.281,.973,.464,putty)
   if(mid){
    trim(x,t-.61,.53,.353,.193,.55,cream)
    trim(x,t-1.337,.303,.247,.208,.323,biscuit)
    if(hi){
     for(const q of [-1,1])trim(x+q*.079,t-.943,.461,.035,.36,.05,grey)
     trim(x,t-1.174,.493,.232,.14,.109,stone)
    }
   }
  }
  if(mid)dentils(w,t-.97,6*n,.313)
  if(elm&&!study){
   // 1942 looking west on Elm. Raised roller at the head, separate apron and rods.
   const pitch=w/3,shades=hi?23:13
   times(3,k=>{
    const left=k*pitch+.06,span=pitch-.12
    const point=(u,y,d)=>pos(left+u*span,y,d)
    times(shades,i=>{
     const l=i/shades,r=(i+1)/shades,c=i%2?'544536':'ded0b4'
     face(point(l,4.76,.24),point(r,4.76,.24),point(r,3.39,2.113),point(l,3.39,2.113),c)
     face(point(l,3.39,2.113),point(r,3.39,2.113),point(r,3.12,2.113),point(l,3.12,2.113),c,.83)
    })
    trim(left+span*.5,4.768,.279,span,.105,.301,iron,1,true)
    trim(left+span*.5,3.375,2.107,span,.078,.08,iron,1,true)
    for(const u of [.02,.98])trim(left+span*u,3.366,2.069,.057,.062,2.08,iron,1,true)
   })
   const x=.27,y=5.925
   for(const h of [y-.41,y+.435])trim(x,h,1.981,.101,.116,2.006,iron,1,true)
   const A=pos(x,0,.461),B=pos(x,0,3.059),n=hi?64:mid?40:24
   for(const [U,V] of [[A,B],[B,A]]){
    wall([U[0],U[2]],[V[0],V[2]])
    const curve=t=>[1.299+1.229*sin(t)**3,y+.076*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))]
    times(n,i=>{
     const a=curve(i*2*PI/n),b=curve((i+1)*2*PI/n)
     face(pos(...a,.102),pos(...b,.102),pos(1.299,y,.102),null,iron)
     if(U===A)face(pos(...a,.102),pos(...b,.102),pos(...b,-.102),pos(...a,-.102),bronze)
     line(...a,...b,.117,.074,'ffb076',1.45)
    })
    m.title('HART',1.299,y+.056,.122,1.615,.47,cream)
   }
  }


 }
 for(const r of entries){
  const rear=r.id==='A10-P09'
  const h=name==='Hart'?(rear?7.925:16.86):r.h
  mark(r.id)
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  for(const [j,[x,z,u,v,b]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(b>.13)panel(0,0,w,.12,b,-.025,clay)
   if(name==='Life')office(w,j,b,h)
   if(name==='Film')transfer(r.id,w,j,b,h)
   if(name==='Fox')fox(w,j,b,h)
   if(name==='Graybar')electric(w,j,b,h)
   if(name==='Hart')hart(w,j,b,h,rear)
   if(mid)yield null
  }
 }
 return m.finish()
}
