// Survey 26 in projected metres. March 1947, Young, Elm, Pacific and Jackson.
function* buildMarketRowLandmark(name,entries,level,study=false){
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
  const metal=name==='Wyatt'?sash:name==='Avery'?'574437':name==='Anderson'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Avery'||name==='Wyatt')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Anderson'?.084:name==='Wyatt'?.081:.048,spring-s))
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
 // Sheet 48. The inset is glazing over the truss rather than another storey.
 function truss(r){
  const p=r.p,t=r.h,b=r.y
  for(let j=0;j<4;j++){
   const w=wall(p[j],p[(j+1)%4])
   rect(w/2,(b+t)/2,0,w,t-b,glass)
   for(const y of [b+.06,t-.06])trim(w/2,y,.034,w,.159,.139,iron,1,true)
   times(j%2?8:6,i=>{const a=w/(j%2?8:6)
    trim(i*a+.04,(t+b)/2,.037,.08,t-b,.09,iron)
    if(hi)line(i*a,b+.12,(i+1)*a,t-.12,.02,.044,iron)
   })
  }
  const P=(u,v,y)=>[p[0][0]+u*(p[1][0]-p[0][0])+v*(p[3][0]-p[0][0]),y,p[0][1]+u*(p[1][1]-p[0][1])+v*(p[3][1]-p[0][1])]
  face(P(0,0,t),P(0,1,t),P(1,1,t),P(1,0,t),glass)
  for(const j of [0,1]){
   const n=j?8:6
   times(n+1,i=>{
    const a=(j?P(0,i/n,0):P(i/n,0,0)),d=(j?P(1,i/n,0):P(i/n,1,0))
    const w=wall([a[0],a[2]],[d[0],d[2]])
    trim(w/2,t+(j?.015:.061),.06,w,j?.046:.072,.12,iron,1,true)
    if(hi&&!j)times(8,k=>trim(w*(k+.5)/8,t+.104,.036,.1,.024,.072,edge))
   })
  }
 }
 // The first and last short wall runs of Wood meet at the mapped jog.
 function warehouse(w,j,b,t){
  if(w<2){strip(w,b,t,clay);trimTop(w,t,stone);return}
  const n=Math.round(w/5.85),a=w/n,young=j===4,market=j===3
  times(n,i=>{
   const x=(i+.5)*a,entry=young&&[0,1,2,4].includes(i)||market&&i===n-2||j===7&&i===1
   const freight=young?i>=6&&i<=8:market?i<4||i===7:j===7||j===8||j===0
   if(entry)retail(i*a,a,4.48,brick,i===1?.39:.5,1.144)
   else if(freight){
    const s=young?.18:1.03
    bay(x,a,b,4.553,a-.92,s,4.02,clay,.553,'freight',0)
    trim(x,(4.02+s)/2,-.43,a-.94,4.02-s,.062,'645c50')
    times(mid?7:3,k=>rect(x,s+(4.02-s)*(k+1)/(mid?8:4),-.42,a-.94,.037,iron))
    if(mid)times(5,k=>rect(x+(k-2)*(a-.98)/5,3.41,-.393,(a-1.27)/5,.38,glass))
    if(!young)ledge(x,a-.63,.94,.18,.31,grey)
    if(hi)for(const f of [-1,1])trim(x+f*(a-.83)/2,2.19,.116,.125,3.87,.133,iron)
   }else bay(x,a,b,4.48,a*.74,1.27,3.89,brick,.212,'sash',4)
   bay(x,a,4.48,t,a*.783,5.55,8.44,brick,.224,'sash',mid?5:2)
   if(mid){
    for(const y of [6.26,7.73])rect(x,y,-.185,a*.783,.041,bronze)
    ledge(x,a*.81,8.54,.2,.087,buff)
    if(hi)times(6,k=>trim(x+(k-2.5)*a*.783/6,8.518,.104,.038,.147,.044,grey))
   }
   for(const u of i===0?[.176,a]:[(i+1)*a-(i===n-1?.176:0)]){
    ledge(u,.35,(b+t)/2,t-b,.107,putty)
    if(mid){ledge(u,.424,.546,.85,.171,grey);ledge(u,.44,8.93,.39,.166,putty)}
   }
  })
  course(w,4.622,.284,.158,buff);trimTop(w,t,stone)
 }
 // Three garage sections. Ground-floor passage axes read from the Elm partitions.
 function garage(id,j,w,b,t,street){
  if(!street){
   const c=id==='P03'?clay:grey
   strip(w,b,t,c)
   if(b>1)rect(w/2,(.12+b)/2,-.033,w,b-.12,c)
   return
  }
  const west=id==='P03',east=id==='P05',elm=j===(east?0:1)
  const color=west?brick:!east?'baa98c':'b9b5a5',n=east?3:west?3:4
  const H=west?4.36:4.48
  function drive(x,a){
   const l=x-a/2,r=x+a/2,h=3.84,d=4.134
   panel(x,-a/2,a/2,h,H,0,color)
   for(const u of [l,r])face(pos(u,b,0),pos(u,b,-d),pos(u,h,-d),pos(u,h,0),grey,.62)
   face(pos(l,h,0),pos(r,h,0),pos(r,h,-d),pos(l,h,-d),deep,.56)
   face(pos(l,b,0),pos(r,b,0),pos(r,b+.22,-d),pos(l,b+.22,-d),grey,.76)
   rect(x,(b+h+.22)/2,-d,a,h-b-.22,'292a27')
   trim(x,h-.088,-1.338,a*.383,.079,.326,'ffe8a6',1,true)
   trim(x,h+.086,.143,a+.426,.191,.159,stone,1,true)
   for(const u of [l-.079,r+.079]){
    ledge(u,.158,1.98,3.72,.12,grey)
    if(mid)ledge(u,.201,.62,1,.166,iron)
   }
   ledge(x,a+.32,h+.156,.31,.175,stone)
   if(mid)for(let i=0;i<3;i++)trim(x,h-.098,-.7-i*1.19,a,.196,.18,iron,1,true)
   if(hi)times(11,i=>trim(x,.454+i*.297,-d+.03,a,.026,.09,grey))
  }
  if(elm){
   const l=w*(west?.618:east?.377:.276),a=w*(west?.135:east?.198:.147)
   const stores=(x,w,count)=>times(count,i=>retail(x+i*w/count,w/count,H,color,i%2?.65:.42,.69))
   stores(0,l,west?2:1);drive(l+a/2,a);stores(l+a,w-l-a,west||east?1:2)
  }else{
   const a=west?4.17:east?4.9:6.22,l=(w-a)/2
   drive(w/2,a)
   for(const u of [0,w-l]){
    if(u===0)retail(0,l,H,color,.48,.58)
    else bay(u+l/2,l,b,H,l-.8,1.02,3.75,color,.28,'shop',3)
   }
  }
  const levels=west?1:2,span=(t-H)/levels
  times(levels,k=>{
   const y=H+k*span
   times(n,i=>{
    const x=w*(i+.5)/n,a=w/n
    bay(x,a,y,y+span,a-.78,y+1.02,y+span-.75,color,.34,'vent',west?4:2)
    if(mid)for(const h of [1.21,1.43,1.66])trim(x,y+h,-.08,a-.77,.042,.055,iron,1,true)
    if(hi)times(12,l=>trim(x+(l-5.5)*(a-.78)/12,y+1.35,-.115,.024,.664,.046,iron,1,true))
   })
   course(w,y+.216,.43,.161,stone)
  })
  times(n+1,i=>{
   const u=i===0?.14:i===n?w-.14:i*w/n
   ledge(u,.28,(t+H)/2,t-H,.187,west?clay:putty)
   if(mid)ledge(u,.377,t-.55,.43,.238,stone)
  })
  trimTop(w,t,putty)
 }

 // The 1957 print records two groups of six lights. The stepped blade is a later study.
 function furniture(j,w,b,t){
  if(j===1){rect(w/2,(t+.12)/2,-.043,w,t-.12,brick,1,-2);return}
  if(j===2){
   const a=w/5
   times(5,i=>{
    if(i===0||i===4)retail(i*a,a,4.68,buff,.54,.68)
    else if(i===1)stripRange(i*a,a,b,4.68,clay)
    else bay((i+.5)*a,a,b,4.68,a-.84,.61,3.91,buff,.22,'shop',2)
   })
   windowRow(w,4.68,t,10,buff,.57,1);course(w,4.68,.22,.18,grey);trimTop(w,t,cream);return
  }
  const w2=w/2
  times(2,k=>{
   const c=(k+.5)*w2
   if(!k)retail(0,w2,4.61,cream,.67,1.31)
   else bay(c,w2,b,4.61,w2-.68,.588,4.17,cream,.381,'shop',3)
   const a=(w2-.69)/6
   panel(c,-w2/2,-w2/2+.345,4.61,t,0,cream)
   panel(c,w2/2-.345,w2/2,4.61,t,0,cream)
   times(6,i=>{
    const x=c+(i-2.5)*a
    bay(x,a,4.61,t,a-.268,5.063,7.327,cream,.218,'sash',0)
    if(mid)rect(x,6.97,-.174,a-.222,.049,iron)
   })
   for(const y of [4.53,7.482])ledge(c,w2-.66,y,.133,.092,iron)
   for(const y of [7.65,8.83])ledge(c,w2-.61,y,.054,.021,buff)
   for(const [a,d] of [[2.52,.046],[1.91,.15],[1.03,.234]]){
    for(const s of [-1,1])ledge(c+s*(a+.25)/4,(a-.25)/2,8.216,d,.039,iron)
   }
   for(const s of [-1,1]){
    ledge(c+s*.088,.066,8.216,1.025,.06,iron)
    ledge(c,.104,8.216+s*.499,.177,.068,iron)
   }
   ledge(c,w2-.64,3.37,.073,.061,iron)
   if(mid){
    times(18,i=>trim(c+(i-8.5)*(w2-.73)/18,3.779,.024,.026,.81,.075,buff,1,true))
    ledge(c,w2-.64,4.161,.073,.061,iron)
   }
   if(hi){
    times(6,i=>rect(c,7.795+i*.177,.009,w2-.7,.014,edge))
   }
  })
  for(const x of [.22,w2,w-.22]){
   ledge(x,.532,(t+b)/2,t-b,.132,stone)
   ledge(x,.51,.554,.87,.166,grey)
   ledge(x,.627,4.62,.214,.228,buff);ledge(x,.593,t-.244,.115,.195,stone)
   for(const y of [4.334,8.89]){
    ledge(x,.122,y,.483,.153,iron)
    if(mid)for(const s of [-1,1])ledge(x+s*.135,.057,y+.053,.257,.153,iron)
   }
  }
  course(w,t-.081,.162,.187,cream)
  course(w,t-.21,.055,.132,edge)
  if(true){
   for(const y of [5.23,8.306])trim(.31,y,1.8,.14,.128,1.88,iron,1,true)
   trim(.31,7.55,2.02,.278,7.04,1.12,'20201e',1,true)
   trim(.31,3.882,2.47,.306,.72,2.08,'20201e',1,true)
   trim(.31,11.126,1.936,.261,.256,.952,'20201e',1,true)
   const ends=[pos(.31,0,.9),pos(.31,0,2.02)]
   for(const f of [0,1]){
    const A=ends[f],B=ends[1-f]
    wall([A[0],A[2]],[B[0],B[2]])
    const white='ffe8a6'
    Array.from('ANDERSONS').forEach((c,i)=>m.title(c,.56,10.721-i*.772,.169,.667,.514,white))
    line(.861,5.11,.813,4.954,.178,.073,white)
    loop(.56,10.651,.166,.544,.58,.034,white,0,PI,18)
    for(const s of [-1,1]){
     const u=.56+s*.527
     line(u,10.655,u,4.483,.166,.028,white)
     line(u,4.483,.56+s*.79,4.239,.166,.034,white)
     line(.56+s*.79,4.239,.56+s*1.004,4.138,.166,.034,white)
     line(.56+s*1.004,4.138,.56+s*1.004,3.569,.166,.034,white)
    }
    line(-.451,3.569,1.565,3.569,.166,.036,white)
    m.title('59 YEARS',.56,4.002,.177,1.337,.219,white,{'5':'600003635606','9':'63030060661606',Y:'003360 3336'})
    m.title('AT THIS LOCATION',.56,3.742,.177,1.884,.159,white)
   }
  }
 }
 function stripRange(x,w,b,t,c){panel(x,0,w,b,t,0,c)}
 // Market and Pacific. Three round-headed lights crown each pier bay.
 function mill(j,w,b,t){
  if(j<2){
   strip(w,b,t,clay)
   if(mid)for(const y of [11.94,19.29,22.238,t-.12])ledge(w/2,w,y,.21,.074,clay)
   return
  }
  const pacific=j===2,n=6,a=w/n,c='c7a984',green='36534e'
  times(n,i=>{
   const x=(i+.5)*a
   if(i===(pacific?4:5))retail(i*a,a,4.45,c,.5,.87)
   else{
    const loading=!pacific&&i>0
    bay(x,a,b,4.45,a-1.411,loading?.87:1.2,3.892,c,.371,'shop',3)
    if(loading){
     for(const q of [-1,1])trim(x+q*(a-1.423)/2,2.38,.061,.097,3.081,.351,green)
     if(hi)times(4,k=>trim(x+(k-1.5)*(a-1.411)/4,1.292,-.183,(a-1.411)/4-.082,.737,.115,green))
     ledge(x,a-.73,.794,.152,.278,grey)
     for(const q of [-1,1])trim(x+q*.069,1.9,-.177,.042,.45,.119,gold)
     if(mid)times(5,k=>rect(x,1.13+k*.385,-.239,a-.974,.037,green))
    }
    ledge(x,a-.596,3.934,.122,.194,green)
   }
   times(4,k=>{
    const y=4.45+k*3.741
    bay(x,a,y,y+3.741,a-1.492,y+.645,y+3.11,c,.21,'sash',3)
    ledge(x,a-1.317,y+3.133,.139,.122,green)
    if(mid){
     ledge(x,a-1.321,y+.574,.131,.129,putty)
     times(3,i=>trim(x+(i-1)*(a-1.492)/4,y+1.878,-.112,.089,2.463,.108,green,1,true))
     trim(x,y+2.389,-.097,a-1.492,.087,.123,green,1,true)
     rect(x,y+2.687,-.163,a-1.492,.051,green)
     if(hi)times(4,q=>trim(x+(q-1.5)*(a-1.492)/4,y+3.162,.141,.094,.137,.177,iron))
    }
   })
   const d=(a-1.217)/3
   for(const s of [-1,1])stripRange(x+s*(a/2-.30425)-.30425,.6085,19.414,t,c)
   times(3,k=>bay(x+(k-1)*d,d,19.414,t,d-.374,19.804,21.998,c,.215,'arch',0))
   times(7,q=>{
    const u=x+(q-3)*(a-.54)/7
    ledge(u,.232,22.544,.282,.031,clay)
    if(hi)loop(u,22.683,.068,.116,.116,.039,putty,0,PI,8,.065)
   })
   if(hi)for(const y of [22.278,22.84])ledge(x,a-.18,y,.049,.065,stone)
  })
  times(n+1,i=>{
   const x=i===0?.45:i===n?w-.45:i*a
   ledge(x,i===0||i===n?.96:1.065,11.66,23.08,.246,c)
   ledge(x,1.078,.546,.842,.324,grey)
   for(const y of [4.318,11.94,19.27,22.475])ledge(x,1.115,y,.251,.296,putty)
   if(mid)for(const q of [-1,1]){
    ledge(x+q*.394,.056,15.49,6.71,.272,stone)
    ledge(x+q*.394,.056,21.012,2.69,.273,stone)
    ledge(x+q*.394,.091,22.524,.584,.308,buff)
   }
  })
  for(const y of [11.94,19.29,22.238,t-.12])course(w,y,.162,.183,stone)
  course(w,t-.311,.126,.34,putty);course(w,19.088,.082,.177,grey)
  const end=pacific?w-a/2:a/2
  trim(end,t+.297,.214,a,.594,.497,c,1,true)
  trim(end,t+.654,.279,a+.09,.127,.62,stone,1,true)
  for(const k of [0,1,n-1,n]){
   const u=k===0?.431:k===n?w-.431:k*a
   trim(u,t+.297,.321,.887,1.137,.771,c,1,true)
   trim(u,t+.876,.372,.963,.123,.854,stone,1,true)
   trim(u,t-.149,.399,.949,.186,.858,putty,1,true)
   if(mid)for(const s of [-1,1])trim(u+s*.303,t+.398,.355,.072,.807,.115,pale)
  }
  if(mid)times(n,i=>{
   const x=(i+.5)*a
   for(const y of [4.438,8.179,11.92,15.661,19.402])ledge(x,a-1.055,y,.094,.092,putty)
  })
 }
 // D246 #54. A continuous stringcourse binds the three wholesale suites.
 function wholesale(j,w,b,t){
  if(j>1){
   strip(w,b,t,clay)
   if(mid)ledge(w/2,w,t-.292,.36,.121,buff)
   return
  }
  const n=j?7:8,a=w/n
  times(n,i=>{
   const x=(i+.5)*a
   if(!j&&[0,2,5].includes(i)||j&&i===1)retail(i*a,a,4.447,brick,i===0?.425:.51,1.169)

   else if(j&&i>=4){
    bay(x,a,b,4.447,a-.72,.875,3.973,brick,.399,'shop',3)
    ledge(x,a-.512,.807,.136,.272,grey)
    if(mid)times(6,k=>rect(x,1.081+k*.36,-.343,a-.72,.064,iron))
   }else bay(x,a,b,4.447,a-.668,.56,3.962,brick,.351,'shop',2)
   for(let k=0;k<3;k++){
    const h=4.447+k*3.801
    bay(x,a,h,h+3.801,a-.966,h+.686,h+3.137,brick,.214,'sash',2)
    ledge(x,a-.765,h+.616,.14,.115,stone)
    if(mid){
     ledge(x,a-.76,h+3.27,.271,.029,clay)
     if(hi)times(28,q=>rect(x+(q-13.5)*(a-.781)/28,h+3.27,.033,.016,.248,'b49379'))
    }
   }
   ledge(x,a-.545,4.104,.153,.129,iron)
  })
  times(n+1,i=>{
   const u=i===0?.196:i===n?w-.196:a*i
   ledge(u,.39,7.46,14.68,.086,clay)
   ledge(u,.468,.576,.91,.146,grey)
   if(mid)ledge(u,.561,4.267,.19,.192,putty)
  })
  course(w,4.508,.308,.236,stone);course(w,t-.694,.27,.148,buff)
  course(w,t-.292,.36,.319,stone);course(w,t-.056,.112,.36,pale)
 }
 for(const r of entries){
  const id=r.id.split('-')[1],h=r.h
  mark(r.id)
  if(id[0]==='I'){truss(rings[id]);continue}
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  // The survey suppresses internal party faces. Seal exposed backs in isolated views.
  if(name==='Anderson'||name==='Akard'&&id!=='P03'){
   const p=rings[id].p,j=name==='Anderson'?1:id==='P04'?2:3
   const w=wall(p[j],p[(j+1)%4])
   rect(w/2,(h+.12)/2,-.044,w,h-.12,name==='Anderson'?brick:grey)
  }
  for(const [j,[x,z,u,v,b,t,street]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(street&&w>1){
    trim(w/2,h-.083,-.02,w,.18,.296,grey,1,true)
   }
   if(name==='Wyatt')warehouse(w,j,b,t)
   if(name==='Akard')garage(id,j,w,b,t,street)
   if(name==='Anderson')furniture(j,w,b,t)
   if(name==='Avery')mill(j,w,b,t)
   if(name==='Baron')wholesale(j,w,b,t)
   if(mid)yield null
  }
 }
 return m.finish()
}
