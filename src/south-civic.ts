// Survey 26 in projected metres. March 1947, Library, film exchange, Labor Temple, Jefferson and filling station.
function* buildSouthCivicLandmark(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334',terra='e2d6bf',sash='83715d'
 const {leaf,scroll,segment}=streetCarving(m)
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
  const metal=name==='Labor'?sash:name==='Jefferson'?'574437':name==='Carnegie'?'94846e':name==='Columbia'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Jefferson'||name==='Carnegie')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Columbia'?.084:name==='Carnegie'?.081:.048,spring-s))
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
 // The Commerce Street steps and portico are within the library setback.
 function library(w,j,h){
  const front=j===2,corner=j===1,side=j===9
  if(!front&&!corner&&!side){
   if(j===5||j===7||j===8){
    const n=j===5?2:5
    windowRow(w,.12,6.5,n,buff,.5,1,'arch')
    windowRow(w,6.5,h,n,buff,.52,1)
   }else strip(w,.12,h,stone)
   trimTop(w,h,stone);return
  }
  const width=front?(w-9.25)/2:w,n=side?5:2,a=width/n
  for(const start of front?[0,w-width]:[0])times(n,i=>{
   const u=start+a*(i+.5),v=Math.min(2.71,a*.615)
   if(front)panel(u,-a/2,a/2,.12,1.84,0,buff)
   else bay(u,a,.12,1.84,1.92,.22,1.21,buff,.2,'sash',1)
   bay(u,a,1.84,6.9,v,1.91,6.04,stone,.33,'arch',1)
   bay(u,a,6.9,10.27,v+.06,7.3,9.91,stone,.24,'sash',1)
   if(mid){
    const R=v/2
    loop(u,6.04-R,.166,R+.32,R+.32,.103,buff,0,PI,22,.176)
    for(const sign of [-1,1])ledge(u+sign*(R+.26),.109,(7.95-R)/2,4.13-R,.167,buff)
    ledge(u,v+.49,7.13,.138,.194,pale)
    if(hi)times(15,k=>{
     const q=PI*(k+.5)/15
     line(u+(R+.16)*cos(q),6.04-R+(R+.16)*sin(q),u+(R+.325)*cos(q),6.04-R+(R+.325)*sin(q),.18,.029,edge)
    })
   }
  })
  function ionic(x,d,y){
   trim(x,(y+.12)/2,d+.6,1.29,y-.12,1.28,buff,1,true)
   trim(x,y-.123,d+.66,1.4,.246,1.38,pale,1,true)
   const H=10.22-y
   m.lathe(x,y,d,mid?[[0,.581],[.17,.581],[.213,.49],[.281,.517],[.375,.461],[H*.43,.437],[H-.58,.386],[H-.53,.455],[H-.431,.424],[H-.3,.544],[H-.159,.543]]:[[0,.52],[H-.16,.408]],pale,hi?24:mid?14:9)
   trim(x,10.157,d+.591,1.247,.192,1.18,stone,1,true)
   if(mid)for(const k of [-1,1]){
    const X=x+k*.493
    m.lathe(X,9.674,d+.314,[[0,.134],[.167,.211],[.372,.17]],buff,8)
    loop(X,9.87,d+.551,.226,.22,.068,pale,0,2*PI,14,.18)
    if(hi)scroll(X,9.859,d+.551,.144,k,edge)
   }
   if(hi)times(12,i=>leaf(x-.405+i*.074,9.74,d+.47,PI/2,.224,.079,.066,stone))
  }
  if(side){
   for(let i=0;i<=n;i++)ledge(Math.max(.36,Math.min(w-.36,i*a)),.67,3.55,6.86,.169)
  }else for(const start of front?[0,w-width]:[0]){
   for(const u of [.94,a,width-.94])ionic(start+u,.25,2.04)
  }
  if(front){
   const c=w/2
   bay(c,9.25,.12,10.27,5.42,1.512,9.53,buff,.8,'arch',1)
   trim(c,3.876,-.344,3.49,4.728,.48,edge,1,true)
   rect(c,3.71,-.322,3.06,4.26,glass)
   for(const t of [-1,1]){
    for(const u of [1.52,.053])trim(c+u*t,3.71,-.214,.097,4.26,.137,bronze)
    trim(c+.18*t,2.61,-.13,.062,.62,.11,gold)
    trim(c+3.69*t,.824,4.755,1.28,1.411,4.776,buff,1,true)
    trim(c+3.69*t,1.578,4.81,1.37,.143,4.835,pale,1,true)
    for(const u of [2.93,4.18])ionic(c+u*t,1.312,2.04)
    for(let v of [.238,1.349])trim(c+3.69*t,v,4.819,1.356,.168,4.821,stone,1,true)
    if(mid)trim(c+3.69*t,.824,4.787,.973,.838,.053,stone,1,true)
   }
   for(const y of [1.7,4.52,5.81])trim(c,y,-.205,3.09,.174,.152,bronze)
   trim(c,6.12,-.064,3.91,.265,.712,stone,1,true)
   trim(c,.813,1.781,6.12,1.396,1.791,stone,1,true)
   times(8,i=>{
    const d=4.884-i*.385
    trim(c,.206+i*.174,d,6.108,.174,3.103-i*.385,stone,1,true)
    if(mid)trim(c,.272+i*.174,d+.049,6.106,.046,.059,pale,1,true)
   })
   if(mid)times(13,i=>{
    const t=(i+.5)*PI/13
    loop(c+3.062*cos(t),6.82+3.062*sin(t),.133,.239,.229,.071,pale,0,2*PI,14,.143)
   })
  }
  strip(w,10.27,h,stone)
  if(front&&mid){
   for(const x of [width/2,w-width/2])times(2,i=>{
    const u=x+(i-.5)*a
    ledge(u,2.811,6.649,.456,.138,buff)
    if(hi)for(let k=-4;k<=4;k++){
     const v=u+k*.294
     loop(v,6.65,.161,.131,.133,.029,pale,0,2*PI,9,.034)
    }
   })
  }
  for(const [x,v,d] of front?[[width/2,width,.515],[w/2,9.25,2.05],[w-width/2,width,.515]]:[[w/2,w,side?.265:.56]]){
   ledge(x,v,10.42,.427,d)
   ledge(x,v,10.98,.711,d-.058,buff)
   ledge(x,v,11.389,.128,d+.103,pale)
   ledge(x,v*.941,11.281,.078,d+.067,edge)
   ledge(x,v,11.885,.329,d+.369)
   if(mid)times(Math.round(v/.41),i=>ledge(x-v/2+(i+.5)*v/Math.round(v/.41),.214,11.583,.26,d+.264,pale))
   const rise=d>1?2.106:1.22
   trim(x,h+rise-.102,d+.123,v,.204,.51,pale,1,true)
   trim(x,h+.029,d+.117,v,.311,.51,buff,1,true)
   if(d>1){
    trim(x,h+.981,d,v,1.898,.533,stone,1,true)
    trim(x,h+1.037,d+.022,v-1.657,1.118,.068,buff,1,true)
    for(const s of [-1,1]){
     const u=x+s*(v/2-.468)
     trim(u,h+1.061,d+.279,.937,2.159,.877,stone,1,true)
     trim(u,h+.234,d+.318,1.066,.353,.934,pale,1,true)
     trim(u,h+2.1,d+.366,1.131,.264,.985,pale,1,true)
     trim(u,h+2.307,d+.285,.853,.162,.822,stone,1,true)
     trim(x+s*(v/2-1.119),h+1.05,d+.139,.116,1.341,.173,pale)
     if(mid)trim(u,h+1.113,d+.343,.389,1.081,.1,pale)
     face(pos(u,h,d-.262),pos(u,h+1.971,d-.262),pos(u,h+1.971,0),pos(u,h,0),stone)
    }
    for(const y of [.393,1.692,1.85,2.109])trim(x,h+y,d+.198,v-1.11,.113,.379,pale,1,true)
    trim(x,h+2.149,d+.279,v,.111,.911,pale,1,true)
    trim(x,h+2.345,d-.043,.843,.362,.711,buff,1,true)
    m.lathe(x,h+2.504,d-.399,[[0,.329],[.118,.337],[.22,.136],[.386,.298],[.641,.423],[.767,.424],[.902,.291],[1.054,.074]],stone,hi?20:10)
   }
   const k=Math.ceil(v/4)
   if(d<1)times(k+1,i=>trim(x+(v-.51)*(i/k-.5),h+rise/2,d+.16,.536,rise,.641,buff,1,true))
   if(d<1)times(k*6,i=>{
    const u=x-v/2+(i+.5)*v/(k*6)
    if(mid)m.lathe(u,h+.167,d-.151,[[0,.104],[.091,.145],[.44,.084],[.595,.123],[.893,.098]],stone,hi?9:5)
    else rect(u,h+.595,d-.079,.19,.9,stone)
   })
  }
  if(hi)for(const x of [.426,w-.426])times(17,i=>rect(x,.35+i*.596,.018,.83,.029,edge))
 }
 // F7W, sheet 60. The six film vaults are interior, not street openings.
 function exchange(w,j,h){
  if(j===2){
   const a=w*.335
   bay(a/2,a,.12,h,2.537,.131,3.65,brick,1.029,'door',1)
   for(const u of [.25,.75])bay(a+(w-a)*u,(w-a)/2,.12,h,2.44,1.013,3.65,brick,.378,'shop',2)
   for(const u of [.232,a,w-.232]){
    ledge(u,.464,2.43,4.62,.139,brick)
    ledge(u,.489,.393,.548,.181,grey)
   }
   for(const [y,l,d] of [[3.816,.168,.107],[4.34,.102,.139],[5.1,.146,.23]])course(w,y,l,d,buff)
   if(mid)times(3,i=>ledge((i+.5)*w/3,2.838,4.726,.503,.047,clay))
   if(hi)times(70,i=>rect((i+.5)*w/70,3.943,.026,.126,.227,clay))
  }else if(j===4){
   bay(w/2,w,.12,h,2.46,.137,3.43,clay,.276,'door',1)
   if(mid)for(const u of [1.55,w-1.55]){
    ledge(u,1.186,3.19,.938,.042,iron)
    times(7,i=>ledge(u,1.074,2.828+i*.119,.044,.119,grey))
   }
  }else strip(w,.12,h,clay)
  trimTop(w,h,edge)
 }
 function temple(w,j,h){
  if(j===0||j===2){
   const n=j?5:3,a=w/n
   if(j)windowRow(w,.12,4.24,n,clay,.495,1)
   else{
    times(3,i=>bay((i+.5)*a,a,.12,4.24,i===1?2.58:3.291,i===1?.13:.637,3.739,brick,i===1?1.112:.341,i===1?'door':'shop',i===1?1:2))
    times(4,i=>{
     const u=.433+(w-.866)*i/3
     ledge(u,.865,6.02,11.8,.187,brick)
     for(const [y,b,d] of [[.479,.717,.227],[4.237,.213,.236],[11.88,.38,.279]])ledge(u,.882,y,b,d,stone)
     if(hi)times(31,k=>rect(u,4.536+.228*k,.205,.857,.019,clay))
    })
   }
   for(const b of [4.24,8.034]){
    if(j)windowRow(w,b,b+3.794,n,clay,.506,1)
    else times(3,i=>{
     const x=(i+.5)*a
     times(3,k=>bay(x+(k-1)*a/3,a/3,b,b+3.794,k===1?1.302:.889,b+.619,b+3.194,brick,.187,'sash',0))
     ledge(x,4.056,b+.538,.159,.213,pale)
     if(mid)ledge(x,3.78,b+3.273,.145,.153,edge)
    })
   }
   strip(w,11.828,h,brick)
   course(w,12.114,.214,.35,buff)
   if(!j)dentils(w,11.95,33,.282)
  }else strip(w,.12,h,clay)
  trimTop(w,h,stone)
 }

 // Wood Street, looking northeast from Ferris Plaza. Two separate roof signs.
 function signDeck(w,y,hotel){
  if(hotel){
    const a=pos(w*.277,0,-.372),b=pos(w*.277,0,-15.726)
    w=wall([a[0],a[2]],[b[0],b[2]])
  }
  const size=hotel?15.12:21,c=hotel?w*.5:w*.412,l=c-size/2,d=-1.127
  for(let i=0;i<=8;i++){
   const u=l+size*i/8
   trim(u,y+2.68,d-.165,.094,5.36,.12,iron,1,true)
   if(mid){

    face(pos(u,y,d-3.2),pos(u,y+.168,d-3.2),pos(u,y+4.69,d-.194),pos(u,y+4.53,d-.194),iron)
    if(i<8)line(u,y+.11,u+size/8,y+5.21,d-.157,.051,iron)
   }
  }
  for(const h of [.67,2.28,3.05,4.73])trim(c,y+h,d-.091,size,.075,.076,iron,1,true)
  if(hotel){
   m.title('HOTEL',c,y+4.34,d,13.25,1.87,iron)
   m.title('JEFFERSON',c,y+1.937,d,15.068,1.61,iron,{J:'0060 40452505'})
  }else{
   // Sloping open script and the long hooked underline. The fine copy is less certain.
   const strokes=[
    '08132040517275674808 1831','081445233345','0807','180C 1830 0130517274553626',
    '16545231131627485876','0C2332466584734224','0C2332466584734224','16545231131627485876','081445233345']
   let x=l-.021
   for(const [i,g] of strokes.entries()){
    for(const s of g.split(' ')){
     const xy=k=>[x+parseInt(s[k],16)*.286+(8-parseInt(s[k+1],16))*.106,y+1.967+(8-parseInt(s[k+1],16))*.334]
     for(let k=2;k<s.length;k+=2){
      const [a,b]=xy(k-2),[A,B]=xy(k)
      line(a,b,A,B,d,.346,iron)
      line(a,b,A,B,d+.022,.146,'ff4739')
     }
    }
    x+=[2.82,1.41,.721,2.94,2.31,2.33,2.33,2.31,1.68][i]
   }
   line(l+5.52,y+.694,l+18.86,y+.694,d,.825,iron)
   loop(l+18.86,y+1.58,d,1.291,1.291,.827,iron,-PI/2,PI/2,14)
   if(mid){
    m.title('FOR LIFE',l+12.89,y+.699,d+.029,6.89,.55,cream)
    m.title('DRINK',l+15.85,y+5.22,d+.051,4.56,.759,iron)
   }
  }
 }
 function escape(x,start,end,floors,depth){
  const step=(end-start)/floors,width=2.85
  for(const s of [-1,1])trim(x+s*1.33,(start+end)/2,depth,.077,end-start,.078,iron,1,true)
  times(floors,i=>{
   const y=start+step*i
   trim(x,y,depth,width,.118,depth+.037,iron,1,true)
   for(const s of [-1,1])trim(x+s*1.381,y+.917,depth,.071,.081,depth,iron,1,true)
   line(x-1.38,y+.917,x+1.38,y+.917,depth,.082,iron)
   if(mid)times(13,k=>line(x-1.24+k*.203,y,x-1.24+k*.203,y+.917,depth,.033,iron))
   if(i===floors-1)return
   const sign=i%2?1:-1
   for(const delta of [0,.896])line(x-sign*1.122,y+delta,x+sign*1.122,y+step+delta,depth-.036,delta?.061:.19,iron)
   if(mid)times(17,k=>{
    const u=x+sign*(k/17*2-1)*1.122
    if(hi)trim(u,y+step*k/17,depth-.073,.17,.059,Math.min(1.04,depth-.11),iron,1,true)
    else line(u-.078,y+step*k/17,u+.078,y+step*k/17,depth-.063,.064,iron)
    if(k%2===1)line(u,y+step*k/17,u,y+step*k/17+.896,depth-.06,.039,iron)
   })
  })
 }
 function jefferson(w,b,h,j,id){
  const west=id==='P07',east=id==='P11',wood=(west||east)&&j===0,houston=west&&j===3
  if(id==='P08'||id==='P09'||west&&j===1||east&&j===3||id==='P10'&&j===0){
   strip(w,b,h,id==='P08'?buff:clay)
   if(id==='P09'&&j===2)for(let i=1;i<=12;i++)rect(2.13,2+i*3.311,.037,1.04,1.76,glass)
   if(east&&j===3||id==='P09'&&(j===1||j===3)){
    const n=5,a=w/n,sill=h-2.485
    times(n,i=>{
      const x=(i+.5)*a
      trim(x,sill+.831,.057,1.362,1.854,.082,buff)
      rect(x,sill+.834,.066,1.154,1.676,glass)
      if(mid)rect(x,sill+.913,.08,1.151,.075,iron)
      ledge(x,1.551,sill-.062,.134,.152,pale)
    })
   }
   return
  }
  const side=j===1||houston,garden=east||id==='P10',n=wood?12:side?4:w>22?10:4
  const col=wood||side?brick:clay
  if(wood){
   const ww=w-10.68,u=west?0:10.68,v=west?ww:0
   times(3,i=>bay(u+ww*(i+.5)/3,ww/3,b,4.52,ww/3-1.243,.754,3.606,stone,.263,'shop',3))
   retail(v,10.68,4.52,buff,west?.753:.247,1.151)
   times(4,i=>{
    const x=v+.407+3.278*i
    ledge(x,.648,2.042,3.811,.312,pale)
    ledge(x,.776,.384,.511,.387,grey)
    ledge(x,.779,3.586,.391,.395,pale)
   })
   if(west){
    trim(w,4.534,3.951,16.048,.932,.139,iron,1,true)
    m.title('HOTEL JEFFERSON',w,4.571,4.017,15.461,.762,cream,{J:'0060 40452505'})
    for(const u of [-7.11,-4,-1,1,4,7.11])trim(w+u,4.511,3.988,.053,.893,.135,iron,1,true)
    trim(w,4.118,4.019,21.38,.174,.263,bronze,1,true)
   }
  }else if(houston)retail(0,w,4.52,putty,.5,.881)
  else windowRow(w,b,4.52,n,stone,.626,1,'shop')
  course(w,4.567,.236,.226,stone)
  const spacing=(39.624-4.52)/10
  times(west?10:11,k=>{
   const lo=4.52+spacing*k,top=k===10?42.19:lo+spacing
   const spans=wood?[0, .092,.151,.206,.28,.369,.445,.519,.598,.688,.758,.824,.897,1]:null
   times(spans?13:n,i=>{
    const a=spans?w*(spans[i+1]-spans[i]):w/n,x=spans?w*spans[i]+a/2:(i+.5)*a
    const narrow=wood&&(i===1||i===10),onTop=k===9&&west
    if(onTop&&narrow){panel(x,-a/2,a/2,lo,top,0,col);return}
    const r=narrow?.665:Math.min(1.31,a*.596)
    bay(x,a,lo,top,r,lo+(narrow?.998:.641),top-(narrow?.928:.647),col,.162,'sash',0)
    if(wood&&hi&&!narrow){
     for(const s of [-1,1])trim(x+s*(r+.056)*.5,(lo+top)/2,.047,.057,top-lo-1.166,.063,buff)
     trim(x,top-.612,.064,r+.15,.089,.072,edge)
    }
    if(wood&&k===0){
     ledge(x,r+.09,top-.596,.104,.093)
     if(mid&&!narrow)loop(x,top-.643,.109,r*.54,.38,0,buff,0,PI,12)
    }
    if((k===8||k===10)&&mid){
     for(const s of [-1,1])rect(x+s*(r+.157)/2,(lo+top)/2,.052,.073,top-lo,stone)
     if(hi)rect(x+a*.42,top-.506,.069,.159,.159,pale)
    }
    if(houston&&k<9&&mid){
     const y=top-.606
     face(pos(x-.779,y,.03),pos(x+.779,y,.03),pos(x+.779,y-.77,1.013),pos(x-.779,y-.77,1.013),'b09f8c')
     rect(x,y-.869,1.013,1.558,.199,buff)
    }
   })
  })
  if(garden)windowRow(w,42.19,h,wood?18:side?7:w>22?15:6,pale,.739,1)
  for(const y of garden?[32.602,36.113,42.19]:[32.602,36.113]){
   course(w,y,.134,.153,stone)
   if(y>33){
    course(w,y+.235,.278,.69,pale)
    course(w,y+.519,.105,.823,buff)
    dentils(w,y-.122,Math.ceil(w/.672),.472)
   }
  }
  trimTop(w,h,grey)
  if(wood)signDeck(w,h,east)
  if(west&&wood)escape(w*.253,4.141,36.116,10,1.723)
  if(east&&j===1)escape(7.102,3.27,45.32,13,4.312)
 }
 function station(r){
  const p=r.p.map(pt)
  // The inset ring follows the office. Keep the entire underside open.
  for(let i=0;i<p.length;i++){
   const w=wall(p[i],p[(i+1)%p.length])
   strip(w,r.y,r.h,cream)
   if(i<=3||i>=12){
    ledge(w/2,w,4.273,.106,.087,brick)
    if(mid)ledge(w/2,w,4.492,.071,.092,edge)
    if(hi)times(Math.floor(w/.982),k=>rect(k*.982+.321,4.36,.024,.015,.107,grey))
   }
  }
  for(const P of loadingPosts[r.id]){
   const [x,z]=pt(P)
   wall([x,z],[x+1,z])
   m.lathe(0,.126,0,[[0,.203],[.134,.203],[.178,.165],[.31,.165],[.374,.112],[3.83,.112],[3.939,.199],[4.094,.199]],iron,hi?18:mid?10:6)
   trim(.395,3.978,.173,.489,.122,.349,'ffe8a6',1,true);trim(.395,4.092,.194,.498,.123,.394,bronze,1,true);trim(.395,4.18,.039,.087,.097,.082,iron,1,true)
   if(mid)for(const s of [-1,1]){
    segment([0,3.29,0],[s*.741,4.216,0],.049,.07,iron)
    if(s===1)trim(0,4.136,.143,.479,.167,.286,iron,1,true)
    if(hi&&s===1)loop(0,3.99,.205,.049,.049,0,grey)
   }
  }
 }
 for(const r of entries){
  const id=r.id.split('-')[1],h=r.h
  mark(r.id)
  if(id==='X04')continue // Record fire escape attaches directly to P11
  if(id[0]==='X'){
   m.shell(id,h,bronze,r.y,grey)
   const q=rings[id].p
   const i=name==='Labor'?3:id==='X02'?2:4
   const w=wall(q[i],q[(i+1)%q.length]),d=name==='Labor'?2.785:3.975
   for(const s of [-1,1]){
    const u=w/2+s*(w/2-.543)
    segment([u,4.063,.008],[u,5.461,-d],.057,.057,iron)
    if(mid)ledge(u,.284,4.013,.171,.134,iron)
   }
   if(mid){
    ledge(w/2,w,4.09,.084,.084,edge)
    ledge(w/2,w,3.92,.095,.094,iron)
    times(Math.floor(w/1.05),k=>trim((k+.5)*w/Math.floor(w/1.05),3.885,.03,.056,.09,d,iron,1,true))
   }
   continue
  }
  if(name==='Columbia'){
   // I04 group extent, six bays presumed. Cut away the roof in the study.
   wall([1129.18,-184.88],[1129.18,-195.54])
   times(6,i=>{
    const u=.898+i*1.772
    trim(u,1.833,.006,1.743,3.42,4.061,grey,1,true)
    rect(u,1.284,.031,1.114,2.289,iron)
    if(mid){
     trim(u,1.279,.108,.994,2.142,.096,bronze)
     trim(u-.324,1.364,.168,.086,.357,.068,edge)
    }
   })
   if(!study){
    wall([1125,-162.27],[1135.5,-162.61])
    for(const [x,d,l] of [[4.967,9.432,2.65],[5.196,20.603,2.102],[4.724,28.126,1.776]]){
     trim(x,h+.119,d,.873,.244,l,bronze,1,true)
     face(pos(x-.342,h+.252,d-.086),pos(x+.342,h+.252,d-.086),pos(x+.342,h+.252,d-l+.086),pos(x-.342,h+.252,d-l+.086),glass)
     if(mid)times(4,k=>trim(x,h+.266,d-l*(k+.5)/4,.767,.052,.039,iron))
    }
   }
  }
  for(let i=0;i<r.t.length&&!(study&&name==='Columbia');i+=6){
   const at=(j,y=h)=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,y,z]}
   face(at(0),at(2),at(4),null,'827a6c')
   if(r.y)face(at(0,r.y),at(4,r.y),at(2,r.y),null,buff)
  }
  if(r.f==='loadingCover'){station(r);continue}
  for(const [j,[x,z,u,v,b,t]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(name==='Carnegie')library(w,j,t)
   if(name==='Labor')temple(w,j,t)
   if(name==='Columbia')exchange(w,j,t)
   if(name==='Jefferson')jefferson(w,b,t,j,id)
   if(name==='Sharp'){
    if(j===3)bay(w/2,w,b,t,1.467,.133,3.161,stone,.342,'door',1)
    else if(j===1||j===4||j===5)windowRow(w,b,t,j===1?2:1,stone,.759,2,'shop')
    else if(j===2)bay(w/2,w,b,t,1.172,.134,2.729,stone,.138,'door',0)
    else strip(w,b,t,buff)
    if(j!==2&&j!==3)course(w,.377,.489,.053,grey)
    if(mid)course(w,3.937,.097,.087,brick)
   }
   if(mid)yield null
  }
 }
 return m.finish()
}
