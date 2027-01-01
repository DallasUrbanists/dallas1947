// Sheet 49, block 65. The 4.57 m soffit extends beyond the ground-floor
// wall. Drop only its outer tip from pedestrian contact, without changing
// the survey polygon, the adjacent restaurant or the visual roof outline.
const driveMouth=SECTIONS.F4N.find(r=>r.id==='F4Na-P02'&&r.y).p[2]
function contactRings(zone,rings){
 if(zone!=='F4N')return rings
 return rings.map(pts=>pts.filter(([x,z])=>x!==driveMouth[0]||z!==driveMouth[1]))
}
// The drive is drawn on D08 sheet 49. Avoid adding a second full wall
// under the roof where the parcel doubles back along Wood Street.
const freezerSupports=(()=>{
 const q=SECTIONS.F4N.find(r=>r.id==='F4Na-P02'&&r.y).p
 return Array.from({length:6},(_,i)=>q[1].map((x,k)=>x+(q[2][k]-x)*(.028+i*.1884)+(k?0:-.48)))
})()
// Survey 26. Work in projected metres so circular shafts remain round.
function* buildRailLandmark(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,lathe,bulb,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334',terra='e2d6bf',sash='83715d'
 const {cos,sin,PI}=Math
 const times=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const panel=(x,l,r,b,t,d,c)=>{if(r>l+.001&&t>b+.001)rect(x+(r+l)/2,(b+t)/2,d,r-l,t-b,c,1,c===brick||c===clay?-2:-1)}
 function dentils(w,y,d,n,c){
  if(mid)times(n,i=>trim(w*(i+.5)/n,y,d,w*.52/n,.145,d+.02,c))
 }
 function surround(x,b,t,w,d,c){
  for(const s of [-1,1])trim(x+s*(w+.105)/2,(b+t)/2,d,.105,t-b,d+.01,c)
  trim(x,t+.055,d,w+.22,.11,d+.01,c)
 }
 // Wall cells stop at jambs. Intrados, head, threshold and glass share an edge.
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1,paired=false){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',rise=r*.34,spring=arched?e-rise:e
  if(!mid&&kind==='sash'){
   panel(x,-w/2,w/2,b,t,0,color)
   windowState((Math.floor(x*17+s*13)%11+11)%11/11)
   rect(x,(s+e)/2,.018,2*r,e-s,glass)
   if(bars)rect(x,(s+e)/2,.032,.08,e-s,iron)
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
  const metal=name==='Katy'?sash:bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=name==='Santa'&&s>14
  if(mid&&!reduced||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   // F085, Market face only. Two adjoining stiles meet on the axis.
   // Keep the same two strips and arch extensions for the indexed R3 review.
   const offset=i=>paired?(i-.5)*.082:r*(2*(i+1)/(bars+1)-1)
   const stile=paired?.082:.048
   times(bars,i=>rail(paired?x+offset(i):l+2*r*(i+1)/(bars+1),(s+spring)/2,stile,spring-s))
   if(arched)times(bars,i=>{
    const v=offset(i)/r,hh=rise*Math.sqrt(1-v*v)
    rail(x+v*r,spring+hh/2,stile,hh)
   })
   if(!study||name!=='Katy'||s<2)rail(x,door?Math.min(e-.18,s+(name==='Purse'?3.13:2.34)):kind==='shop'?e-.68:(spring+s)/2,2*r,.069)
  }
  if(door){
   surround(x,s,e,2*r,.11,stone)
   rail(x,s+.19,2*r,.38)
   if(mid)for(const u of [-1,1]){
    trim(x+u*.105,s+(name==='Purse'?1.53:1.15),z+.095,.036,.49,.08,gold)
    trim(x+u*r*.5,s+(name==='Purse'?2.61:1.88),z+.048,r-.08,.054,.05,metal)
   }
  }else if(reduced){
   if(mid)rect(x,(s+e)*.5,z+.02,2*r,.067,iron)
   if(hi)trim(x,s-.046,.086,2*r+.07,.092,depth+.09,stone)
  }else if(mid)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,stone)
  if(hi&&!reduced){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop'&&bars!==5)times(5,i=>rail(l+r*(i+1)/3,e-.33,.03,.66))
  }
 }
 // Comparison studies retain later details. Keep all deep openings in the wall grid.
 const {scroll,leaf,flower,frame,segment}=streetCarving(m)
 const buff='c99f74',cream='e3cfa5',granite='66504a',tawny='a46043'
 const word=(s,x,y,d,w,h,c)=>m.title(s,x,y,d,w,h,c,{X:'0066 6006',W:'000623436660',V:'003660',Z:'00600666','&':'6661120201036546460651'})
 function shaft(w,b,t,n,k,c,a=.51){
  const h=(t-b)/n,z=w/k
  times(n,l=>times(k,i=>{
   const y=b+l*h
   bay((i+.5)*z,z,y,y+h,z*a,y+h*.21,y+h*.84,c,.14,'sash',z>3?1:0)
  }))
 }
 function cornice(w,y,c,n){
  course(w,y-.39,.18,.22,c)
  course(w,y-.075,.15,.48,c)
  dentils(w,y-.232,.341,n,c)
  if(hi){
   trim(w/2,y-.31,.267,w,.055,.28,edge)
   trim(w/2,y-.063,.538,w,.06,.23,pale)
  }
 }
 // UNT metapth688136. Five bays on Commerce, six on Market. Low segmental heads, paired attic lights.
 function office(w,t,j){
  const n=j?6:5,p=w/n
  times(n,i=>{
   const x=(i+.5)*p,entry=j?i===0:i===4
   bay(x,p,.12,4.4,p*.76,entry?.145:1.21,3.79,granite,entry?.86:.24,entry?'door':'shop',entry?3:2)
   if(!entry){
    trim(x,.668,.038,p*.78,1.088,.055,stone)
    times(3,k=>rect(x+(k-1)*.942,.365,.052,.61,.238,iron))
    if(hi)for(const u of [-1,1])rect(x+u*.5,.828,.054,.024,.72,edge)
   }else{
    trim(x,.126,.16,p*.78,.043,1.04,edge)
    if(mid)for(const u of [-1,1])trim(x+u*p*.235,1.97,-.75,.135,3.64,.13,bronze)
    if(hi)times(8,q=>rect(x+(q-3.5)*.373,3.103,-.821,.035,1.29,bronze))
   }
   times(5,l=>{
    const b=4.4+l*3.49
    bay(x,p,b,b+3.49,p*.696,b+.192,b+(l===4?3.20:2.68),terra,.27,l===4?'arch':'sash',2,j===3)
    if(mid){
     for(const s of [-1,1])trim(x+s*p*.36,b+1.41,.08,.123,2.58,.1,pale)
     if(l<4){
      frame(x,b+3.08,.012,p*.686,.654,.075,.046,stone)
      if(hi)times(8,q=>rect(x+(q-3.5)*p*.078,b+3.083,.018,.014,.48,edge))
     }
    }
   })
   times(2,k=>bay(x+(k-.5)*.5*p,p/2,21.85,t,p*(j===3?.294:.251),j===3?22.36:22.17,j===3?24.37:24.63,terra,.21,'sash',0))
   if(mid){
    trim(x,21.37,.211,.274,.68,.26,pale)
    for(const s of [-1,1])trim(x+s*p*.139,23.38,.108,.095,2.51,.14,pale)
   }
  })
  times(n+1,i=>{
   const x=i*p+(i===0?.257:i===n?-.257:0),a=i&&i<n?1:.54
   trim(x,2.11,.101,.92*a,3.94,.12,granite)
   trim(x,3.78,.2,1.06*a,.37,.22,stone)
   trim(x,.29,.141,1.03*a,.345,.16,stone)
   trim(x,13.13,.12,1.09*a,17.2,.135,pale)
   trim(x,12.78,.157,.58*a,16.21,.06,granite)
   trim(x,5.027,.19,.81*a,.68,.11,pale)
   trim(x,23.61,.135,.97*a,1.96,.16,stone)
   trim(x,20.924,.27,1.17*a,.235,.297,stone)
   if(mid)for(let k of [-1,1]){
    trim(x+k*.288*a,13.036,.191,.077*a,15.23,.096,pale)
    trim(x+k*.303*a,20.715,.256,.229*a,.241,.235,edge)
    if(hi)flower(x+k*.303*a,20.714,.266,.086,6,pale)
   }
   if(mid){
    trim(x,3.56,.147,.99*a,.079,.166,edge)
    frame(x,23.63,.142,.74*a,1.57,.081,.04,terra)
    for(const u of [-1,1]){
     if((!i&&u<0)||(i===n&&u>0))continue
     const z=x+u*.405*a
     trim(z,12.93,.209,.107,16.89,.107,pale)
     loop(z,3.79,.213,.112,.106,.032,deep)
     if(hi){
      scroll(x+u*.337*a,21.23,.206,.205,u,stone)
      leaf(x+u*.206*a,21.219,.195,PI,.76,.135,.09,pale)
      flower(z,3.793,.231,.071,5,stone)
      leaf(x+u*.112*a,24.37,.21,PI,1.4,.117,.079,pale)
     }
    }
    if(hi){
     trim(x,21.21,.211,.259,.39,.159,edge)
     trim(x,23.18,.216,.244,.25,.071,pale)
     flower(x,21.201,.213,.163,6,pale)
     flower(x,23.18,.219,.122,5,stone)
     times(6,q=>rect(x,(q+1)*.431+.611,.108,.91*a,.017,deep))
    }
   }
   trim(x,25.67,.024,.65*a,.184,.39,stone,1,true)
   if(mid)for(const u of [-1,1])line(x,25.815,x+u*.34*a,25.679,.036,.09,pale)
  })
  course(w,4.158,.418,.182,stone)
  course(w,4.474,.19,.326,pale)
  if(!j&&mid)word('MISSOURI KANSAS & TEXAS RAILWAY CO OF TEXAS',w/2,4.161,.212,w*.746,.236,deep)
  course(w,21.93,.23,.237,stone)
  cornice(w,t,pale,n*7)
  trim(w/2,t-.108,.916,w+1.622,.19,1.162,pale,1,true)
  trim(w/2,t-.262,.671,w+1.216,.098,.715,edge,1,true)
  if(mid)times(n*4,i=>{let x=w*(i+.5)/(n*4);trim(x,t-.48,.614,.292,.363,.639,stone);trim(x,t-.58,.432,.231,.355,.447,pale)})
 }
 // Open iron stairs are attached to landings and wall plates. Their exact
 // section and intermediate treads are inferred from surviving silhouettes.
 function escape(x,b,h,n,w){
  times(n,l=>{
   const y=b+l*h
   trim(x,y,1.15,w,.126,1.19,iron,1,true)
   for(const u of [-1,1]){
    trim(x+u*(w-.08)/2,y+.478,1.117,.063,1,.083,iron,1,true)
    trim(x+u*(w-.08)/2,y+.952,1.12,.063,.057,1.14,iron,1,true)
    if(mid)for(const d of [.29,.71])trim(x+u*(w-.08)/2,y+.459,d,.04,.9,.05,iron,1,true)
    if(hi)segment([x+u*w*.435,y-.68,0],[x+u*w*.435,y,1.086],.038,.038,iron,5)
   }
   trim(x,y+.96,1.156,w,.062,.069,iron,1,true)
   if(mid)times(12,i=>rect(x+(i-5.5)*w/13,y+.5,1.146,.028,.895,iron))
   if(l===0)return
   for(const d of [.238,1.019]){
    for(const t of [0,.87])line(x-w*.474,y-h+t,x+w*.474,y+t,d,t?.052:.159,iron)
    if(mid)times(8,i=>rect(x+(i-3.5)*w*.103,y-h/2+.435+(i-3.5)*h*.103,d+.006,.035,.86,iron))
   }
   if(mid)times(15,i=>trim(x+(i-7.5)*w*.0632,y+(i-15)*h/15,1.054,w*.068,.044,.847,iron,1,true))
  })
 }
 function loft(w,t,j){
  const front=j===0,record=j===3
  if(j===1||j===2){
   const k=j===1?13:4
   shaft(w,.12,t,6,k,brick,.46)
   if(j===2)trim(w*.176,t/2,.229,2.9,t-.19,.247,clay)
   course(w,t-.284,.36,.159,clay);return
  }
  const h=(t-5.78)/5
  const n=front?3:14
  // Elm is 1 / 3 / 1. A single pale return turns the corner onto Record.
  let start=0
  times(n,i=>{
   const light=front||i===n-1,c=light?cream:brick
   const p=front?w*(i===1?.397:.3015):w/n,x=start+p/2
   const entry=front&&i===1,shop=front||i===n-1
   bay(x,p,.12,5.78,p*(shop?.85:.55),entry?.147:shop?.716:1.44,shop?4.55:4.16,c,entry?1.15:.283,entry?'door':shop?'shop':'sash',entry?3:2)
   if(shop){
    trim(x,5.085,.195,p,.981,.219,pale)
    if(mid)for(const s of [-1,1]){
     trim(x+s*p*.462,2.407,.103,p*.073,4.57,.126,granite)
     trim(x+s*p*.462,4.431,.175,p*.099,.284,.185,stone)
     trim(x+s*p*.462,4.627,.24,p*.122,.119,.263,cream)
     trim(x+s*p*.462,.358,.143,p*.095,.45,.155,granite)
    }
   }
   times(5,l=>{
    const b=5.78+l*h,a=entry&&l<4?p*.65:light?1.44:i%3===0?1.31:2.16
    bay(x,p,b,b+h,a,b+.552,b+3.84,c,.275,!light&&l===3?'arch':'sash',a>2.6?2:a>1.7?1:0)
    if(mid){
     if(light){
      surround(x,b+.529,b+3.9,a+.118,.146,stone)
      trim(x,b+.403,.226,a+.576,.151,.236,pale)
      if(entry&&l!==4)frame(x,b+4.496,.019,a+.29,.695,.097,.079,stone)
     }else{
      trim(x,b+3.999,.08,a+.478,.247,.096,clay)
      if(hi)times(13,k=>rect(x+(k-6)*(a+.31)/13,b+4.01,.092,.024,.202,deep))
     }
    }
   })
   if(light){
    for(const u of [-1,1])trim(x+u*(p/2-.131),16.12,.078,.247,20.61,.09,stone)
    if(mid&&(!front||i===0||i===2)){
     const u=front&&i===0?-1:1
     times(46,q=>trim(x+u*(p/2-.41),6.04+q*.442,.173,q%2?.752:.876,.389,.188,cream))
    }
   }else trim(start+.214,16.08,.128,.406,21,.143,clay)
   start+=p
  })
  course(w,5.671,.206,.337,stone)
  course(w,26.196,.268,.218,front?stone:clay)
  cornice(w,t,front?stone:clay,n*(front?6:3))
  trim(w/2,t-.013,.693,w+1.244,.155,.954,front?stone:clay,1,true)
  if(mid)times(n*4,i=>trim((i+.5)*w/n/4,t-.272,.376,.18,.18,.423,front?cream:clay))
  if(record){
   trim(w-2.161,26.199,.267,4.322,.246,.19,stone)
   trim(w-2.161,t-.22,.524,4.322,.441,.54,stone)
   if(!study)escape(w-6.486,5.97,h,5,2.83)
   if(hi)times(6,i=>{
    const x=w-2.161-i*4.33
    trim(x,.412,.145,3.578,.298,.154,clay)
   })
  }
  if(front){
   for(const u of [-1,1])trim(w/2+u*2.22,2.397,.16,.363,4.532,.208,iron)
   if(study)word('PURSE BUILDING',w/2,5.08,.208,8.4,.421,deep)
   else trim(w/2,3.416,1.38,9.98,.16,1.469,bronze,1,true)
   if(!study){
    for(const u of [-1,1]){
     const x=w/2+u*2.251
     face(pos(x-.041,3.466,1.352),pos(x+.041,3.466,1.352),pos(x+.041,4.71,.02),pos(x-.041,4.71,.02),iron)
     trim(x,4.734,.232,.184,.224,.276,iron,1,true)
    }
    trim(w/2,3.416,.389,4.666,.168,1.562,bronze,1,true)
    if(mid)times(6,i=>trim(w/2+(i-2.5)*1.693,3.325,1.394,.07,.088,1.49,iron,1,true))
   }
   if(hi)times(9,i=>rect(w/2+(i-4)*.471,3.715,-1.101,.031,1.388,iron))
  }
 }
 function hotel(w,t,j){
  if(j<2){shaft(w,.12,t,10,j?3:9,buff,.359);return}
  const n=j===2?9:4,p=w/n
  const c=study?'e4c295':'c29c76',h=(t-4.06)/9
  times(n,i=>{
   const x=(i+.5)*p
   const lobby=j===3&&(i===1||i===2)
   bay(x,p,.12,4.06,p*.836,lobby?.14:.631,3.63,granite,lobby?1.066:.288,lobby?'door':'shop',1)
   if(lobby){
    trim(x,.147,.176,p*.89,.054,1.12,stone)
    if(hi)times(7,u=>trim(x+(u-3)*.345,.18,.091,.013,.008,.99,deep))
   }
   trim(i*p+.131,2.104,.098,.26,3.95,.126,c)
   trim(i*p+.131,.387,.137,.32,.482,.165,granite)
   trim(i*p+.131,3.488,.173,.365,.261,.178,stone)
   if(mid){
    trim(x,3.678,.078,p*.86,.29,.09,deep)
    times(7,q=>rect(x+(q-3)*p*.116,3.687,.098,.036,.27,pale))
    if(lobby)for(const s of [-1,1])trim(x+s*.873,2.091,-.828,.068,3.036,.136,bronze)
   }
   times(9,l=>{
    const b=4.06+l*h,a=j===2&&i===0?1.118:1.26
    bay(x,p,b,b+h,a,b+.285,b+(l===8?2.308:2.45),c,.207,'sash',0)
    if(mid)trim(x,b+.197,.143,a+.206,.117,.16,stone)
   if(mid&&l===8)trim(x,b+2.455,.159,a+.28,.13,.177,stone)
    if(j===3&&l<8&&!(i%2)){
     if(l<7)trim(x,b+2.848,.067,a-.12,.576,.08,deep)
     if(mid)for(const u of [-1,1])trim(x+u*.808,b+1.46,.106,.133,2.959,.136,stone)
     if(l===0){
      trim(x,b+2.62,.224,1.93,.193,.236,pale)
      loop(x,b+2.58,.177,.768,.484,.131,stone,0,PI,18,.194)
      if(hi)for(const u of [-1,1])scroll(x+u*.514,b+2.76,.236,.131,u,stone)
     }
    }
   })
  })
  course(w,3.995,.162,.234,stone)
  course(w,27.671,.16,.193,stone)
  cornice(w,t,stone,n*5)
  if(j===3){
   // 300, 302 and 304 Houston. Drugstore corner, lobby and coffee shop.
   for(const x of [4.153,8.507]){
    face(pos(x-.04,3.986,3.044),pos(x+.04,3.986,3.044),pos(x+.04,5.536,0),pos(x-.04,5.536,0),bronze)
    trim(x,5.524,.148,.16,.209,.152,bronze)
    trim(x,4.025,3.164,.153,.24,.256,bronze,1,true)
   }
   if(mid)times(7,i=>trim(4.131+i*.739,3.89,3.05,.07,.107,3.113,bronze,1,true))
   if(hi)times(3,i=>trim(4.796+i*1.597,3.84,1.821,.422,.083,.412,pale,1,true))
  }
  if(j===2){
   escape(w*7.37/9,4.284,h,9,3.445)
   if(study){
    trim(w*.541,29.45,.296,12.55,1.477,.336,iron)
    word('HOTEL LAWRENCE',w*.541,29.45,.32,11.381,.796,pale)
   }
  }
 }

 // Looking west from Austin. The 1940s view shows a broad lower sign,
 // smaller upper field, pocket of paired sash and blank brick rear cheek.
 function railwayPaint(){
  const black='392c28',white='f6ead1'
  const stripe=(x,y,width,height)=>rect(x,y,.027,width,height,black)
  const ink=(s,x,y,width,height)=>word(s,x,y,.061,width,height,white)
  stripe(8.217,11.44,15.816,6.698)
  stripe(5.24,20.115,9.26,10.67)
  ink('TEXAS SPECIAL',8.126,12.73,14.647,1.721)
  ink('THE BLUEBONNET',8.174,10.01,14.47,1.41)
  ink('GENERAL',7.022,25.011,4.63,.535)
  ink('OFFICES',7.021,24.293,4.584,.548)
  ink('FREIGHT SERVICE',5.217,15.818,8.302,1.077)
  ink('DEPENDABLE',5.614,17.391,6.932,.827)
  ink('FAST',2.75,18.748,3.42,.852)
  ink('SERVES THE',7.422,19.988,4.133,.422)
  ink('SOUTHWEST',7.406,19.364,4.079,.408)
  ink('THE',2.386,20.911,2.168,.729)
  // Trace the diagonal K and descending y from the photograph.
  const stroke=(points,t=.196)=>{
   for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],.089,t,white)
  }
  stroke([[3.2,22.558],[3.47,22.941],[4.832,23.12],[4.193,20.922],[3.891,20.694],[3.559,20.856]],.314)
  stroke([[5.701,23.334],[5.345,22.567],[4.539,21.971],[5.101,22.043],[5.164,21.068],[5.432,20.983],[5.81,21.246]],.293)
  stroke([[6.62,22.391],[6.163,22.35],[5.764,21.726],[5.729,21.181],[6.122,21.137],[6.784,22.461],[6.495,21.248],[6.964,21.339]],.272)
  stroke([[7.645,23.288],[7.042,21.434],[7.219,21.214],[7.672,21.638]],.307)
  stroke([[6.856,22.636],[7.967,22.811]])
  stroke([[8.186,22.778],[7.795,21.609],[8.043,21.5],[8.56,21.882],[9.04,22.985],[8.438,21.239],[7.938,20.869],[6.789,20.734],[5.437,20.582],[4.923,20.251],[4.942,19.813],[5.261,19.684]],.285)
 }
 function eastOffice(r){
  const [a,b,c,d]=r.p.map(pt),w=wall(b,c),h=r.h,step=28.956
  const at=(x,z)=>{const [u,,v]=pos(x,0,z);return [u,v]}
  const flat=([x,z],y)=>[x,y,z]
  const A=at(10.45,0),B=at(10.45,-6.08),C=at(16.5,-6.08),D=at(16.5,0)
  const E=at(16.5,-13.21),F=c.map((q,i)=>q+(d[i]-q)*.59)
  panel(0,0,16.5,.12,14.797,0,clay)
  panel(0,0,10.45,14.797,h,0,clay)
  panel(0,16.5,w,.12,step,0,clay)
  if(!study)railwayPaint()
  if(mid)times(23,i=>rect(22.63,5.21+i*.971,.013,12.02,.012,deep))
  // Exposed roof with a cutout for the light court.
  const cap=(u,v,q,f,y)=>face(flat(u,y),flat(v,y),flat(q,y),flat(f,y),'817768')
  cap(A,D,C,B,14.797)
  cap(a,b,A,B,h)
  cap(a,B,E,d,h)
  face(flat(B,h),flat(C,h),flat(E,h),null,'817768')
  face(flat(d,h),flat(E,h),flat(F,h),null,'817768')
  cap(E,D,c,F,step)
  shaft(wall(A,B),14.797,h,3,2,clay,.614)
  shaft(wall(B,C),14.797,h,3,2,terra,.592)
  const rear=wall(C,D)
  shaft(rear,14.797,step,4,2,terra,.643)
  const ret=wall(E,C)
  shaft(ret,h,step,1,2,clay,.6)
  const back=wall(c,F)
  shaft(back,h,step,1,3,clay,.517)
  const cheek=wall(F,E)
  shaft(cheek,h,step,1,3,clay,.5)
  m.blank(111.21,18.011,4.168,4.873,31.325,clay,h)
  m.blank(111.116,17.917,4.357,5.061,31.504,deep,31.325)
  m.blank(100.2,37.586,1.113,1.292,29.211,clay,h)
  m.blank(100.105,37.5,1.31,1.453,29.386,stone,29.211)
 }


 function load(x,w,b,h,c,dep=.46){
  const u=w*.424,a=b+.397,t=h-.481
  const d=-dep
  panel(x,-w/2,-u,b,h,0,c);panel(x,u,w/2,b,h,0,c)
  panel(x,-u,u,b,a,0,c);panel(x,-u,u,t,h,0,c)
  for(const s of [-1,1]){
   const q=x+u*s
   face(pos(q,a,0),pos(q,t,0),pos(q,t,d),pos(q,a,d),deep,.75)
  }
  face(pos(x-u,a,0),pos(x+u,a,0),pos(x+u,a,d),pos(x-u,a,d),sand)
  face(pos(x-u,t,0),pos(x+u,t,0),pos(x+u,t,d),pos(x-u,t,d),iron)
  rect(x,(a+t)/2,d,2*u,t-a,'554c40')
  trim(x,a-.084,.207,2*u+.17,.168,.25,stone)
  if(mid){
   trim(x,t+.125,.135,2*u+.38,.234,.144,edge)
   times(hi?16:6,i=>rect(x,a+(i+.49)*(t-a)/(hi?16:6),d+.021,2*u,.032,iron))
   rect(x,(a+t)/2,d+.042,.081,t-a,bronze)
   if(hi)for(const s of [-1,1])trim(x+s*.156,a+1.11,d+.117,.045,.345,.134,gold,1,true)
  }
 }
 // D103 distinguishes actual sash from matching blind bays with changed brick bond.
 function freezer(w,b,t,j,under){
  if(t<5){
   panel(0,0,w,b,t,0,buff)
   if(w>9){
    const n=5
    times(n,i=>trim((i+.5)*w/n,2.332,.103,.541,4.41,.129,sand))
   }
   return
  }
  const n=under?(j?5:1):[8,0,0,3,9,4,2][j],p=w/n
  const y=4.57,h=(t-y)/7
  times(n,i=>{
   const x=p*(i+.5),dock=!under&&!j&&i>=5
   if(b<1&&!(j===3&&i===0)){
    if(dock){
     if(i===5){
      const a=5*p
      for(let k=0;k<2;k++)load(a+1.5*p*(k+.5),p*1.5,b,y,cream,.974)
     }
    }else if(!under&&(j===4&&i===3||!j&&i===1))bay(x,p,b,y,2.11,.147,3.427,cream,.782,'door')
    else if((j===4&&i%3!==0)||j===0&&i>1||j===5&&i===2)load(x,p,b,y,cream)
    else panel(x,-p/2,p/2,b,y,0,cream)
    if(mid)trim(x,.312,.115,p,.367,.124,edge)
   }
   times(7,l=>{
    const r=y+l*h
    const lit=dock?i>=6&&l<3:under?j===1&&i===1&&l<4:
     j===4?i===2||i===5&&l<3:j===3?i===2&&l<2:j===0?i===1&&l<5:j===5?i===1&&l<2:false
    const a=r+.423,e=r+2.986
    if(lit){
     times(2,u=>{
      const q=x+(u-.5)*1.429
      bay(q,p/2,r,r+h,1.102,a,e,cream,.201,'sash',0)
      if(mid)for(const d of [.245,.75])rect(q,a+d*(e-a),-.166,1.116,.063,iron)
      if(hi&&l<3){
       for(const s of [-1,1])trim(q+s*.563,(a+e)/2,.048,.083,e-a,.254,stone)
       if(dock&&l===0&&study){
        const f=a+(e-a)*.755
        face(pos(q-.541,f,-.126),pos(q+.541,f,-.126),pos(q+.541,f-.542,.258),pos(q-.541,f-.542,.258),glass,.81)
        trim(q,f-.526,.297,1.116,.063,.068,iron,1,true)
       }
      }
     })
    }else{
     panel(x,-p/2,p/2,r,r+h,0,cream)
     rect(x,(a+e)/2,.017,2.612,e-a,'d5bda1',1,-2)
     if(hi)times(12,k=>rect(x,a+(e-a)*(k+.5)/12,.026,2.562,.013,sand))
    }
    if(mid||lit){
     trim(x,a-.091,.103,2.898,.144,.115,stone)
     trim(x,e+.101,.081,2.931,.163,.092,stone)
    }
   })
   trim(i*p+.18,16.297,.094,.357,23.37,.108,'dac39b')
  })
  course(w,4.663,.162,.153,stone)
  course(w,t-.278,.452,.163,stone)
  if(!under&&j===0){
   const x=w-p*1.5
   trim(x,4.328,2.725,p*3,.884,.427,cream,1,true)
   trim(x,4.228,2.47,p*3,.207,2.499,cream,1,true)
   trim(x,2.116,2.708,.292,3.991,.34,cream,1,true)
   if(study){
    trim(x,4.336,2.756,4.233,.826,.078,bronze)
    word('WILSON & CO',x,4.346,2.784,3.872,.481,pale)
   }
  }
 }
 function freight(w,b,t,j,id){
  if(id!=='P01'){
   const n=Math.max(2,Math.round(w/5.7))
   times(n,i=>{
    const p=w/n,x=p*(i+.5)
    if(b<1){
     if(id==='P02'&&j===0&&i===0)bay(x,p,b,5.16,2.26,.139,3.87,brick,.625,'door')
     else load(x,p,b,5.16,brick)
    }
    bay(x,p,Math.max(5.16,b),t,p*.629,6.409,9.367,brick,.189,'sash',3)
    trim(x-p*.453,t/2+b/2,.128,p*.088,t-b,.161,clay)
    if(mid){
     trim(x,9.576,.129,p*.709,.318,.142,sand)
     if(hi)for(const y of [7.155,8.62])rect(x,y,-.149,p*.632,.048,bronze)
    }
   })
   course(w,t-.23,.281,.192,stone)
   return
  }
  if(t-b<2||w<1.2){panel(0,0,w,b,t,0,brick);return}
  if(j!==6){
   if(j===3){
    panel(0,0,w,b,t,0,clay)
    const x=w-2.145
    loop(x,3.538,.019,1.253,1.253,0,'392f28',0,PI*2,34)
    loop(x,3.538,.027,1.249,1.249,.052,cream,0,PI*2,34)
    ;['TEXAS','ELECTRIC','RAILWAY'].forEach((s,i)=>word(s,x,4.107-i*.579,.05,[1.384,2.279,1.846][i],[.368,.535,.361][i],pale))
   }else{
    const k=Math.round(w/5.41)
    times(k,i=>load((i+.5)*w/k,w/k,b,t,brick))
   }
   return
  }
  const p=w/7
  times(7,i=>{
   const x=(i+.5)*p
   if(!i){
    bay(x,p,b,3.66,2.14,.138,3.157,tawny,.487,'door')
    times(2,q=>bay(x+(q-.5)*2.171,p/2,3.66,5.392,1.611,3.762,4.973,tawny,.139,'sash',0))
   }else{
    load(x,p,b,3.677,tawny,.62)
    panel(x,-p/2,p/2,3.677,5.392,0,tawny)
   }
  })
  panel(0,0,w,5.392,t,0,clay)
  course(w,5.32,.133,.144,stone)
  course(w,6.061,.083,.125,stone)
  word('TEXAS ELECTRIC FREIGHT DEPOT',w*.497,5.702,.05,w*.878,.456,pale)
  const q=(x,d)=>pos(x,4.133-.229*d,d)
  face(q(4,0),q(w,0),q(w,1.888),q(4,1.888),bronze)
  trim(w/2+2,3.628,1.957,w-4,.168,.181,iron,1,true)
  trim(w/2+2,3.714,1.971,w-4,.04,.177,edge,1,true)
  if(mid)times(8,i=>segment([4+(w-4)*(i+.038)/8,4.104,.025],[4+(w-4)*(i+.038)/8,3.682,1.89],.052,.078,iron))
  times(8,i=>{
   const x=4+(w-4)*(i+.038)/8
   if(mid)segment([x,5.15,.01],[x,3.72,1.856],.035,.035,iron)
   trim(x,5.142,.19,.223,.224,.228,deep)
  })
  // Richardson, April 1946. The two painted panels are time-sensitive.
  const len=w*.376
  for(const s of [0,1]){
   const x=1.74+len*(s+.5)
   trim(x,8.571,-.438,len-.033,3.496,.217,iron,1,true)
   trim(x,8.576,-.411,len-.289,3.259,.06,study?stone:'b9a788')
  }
  times(7,i=>{
   const x=1.798+(len*2-.12)*i/6
   trim(x,6.594,-.415,.115,1.187,.145,iron,1,true)
   trim(x,6.192,-.519,.117,.209,3.039,iron,1,true)
   face(pos(x-.056,6.18,-3.418),pos(x+.056,6.18,-3.418),pos(x+.056,9.993,-.594),pos(x-.056,9.993,-.594),iron)
   if(hi)trim(x,6.183,-.359,.234,.179,.363,iron,1,true)
  })
 }
 for(const r of entries){
  mark(r.id)
  const id=r.id.split('-')[1]
  if(r.f==='awning'){
   m.shell(id,r.h,bronze,r.y)
   const q=rings[id].p
   for(let j=0;j<q.length;j++){
    const w=wall(q[j],q[(j+1)%q.length])
    trim(w/2,4.05,.049,w,.261,.079,bronze)
    if(mid)trim(w/2,3.937,.067,w,.051,.086,gold)
   }
   continue
  }
  if(name!=='Katy')for(let i=0;i<r.t.length;i+=6){
   const at=(j,h)=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0,r.h),at(2,r.h),at(4,r.h),null,'817768')
   if(r.y)face(at(4,r.y),at(2,r.y),at(0,r.y),null,deep)
  }
  for(const [j,[x,z,u,v,b,t]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   // Sheet 49 shows a drive below the east end. The footprint doubles
   // back at the mouth. Leave the first bay open to the overhead soffit.
   if(name==='Santa'&&!r.y&&j===2)continue
   if(name==='Santa'&&!r.y&&j===3){
    const a=pt(r.p[2]),e=pt(r.p[3]),l=pt(r.p[4]),f=w/3
    const p=pos(f,4.57,0)
    face([a[0],4.57,a[1]],[e[0],4.57,e[1]],p,null,deep)
    const c=wall(a,[p[0],p[2]])
    rect(c/2,2.345,0,c,4.45,buff)
    wall(e,l)
   }
   if(name==='Katy'){
    if(j===0||j===3)office(w,t,j)
    else if(j===1)eastOffice(r)
    else shaft(w,b,t,7,5,clay,.446)
   }else if(name==='Purse')loft(w,t,j)
   else if(name==='Scott')hotel(w,t,j)
   else if(name==='Santa')freezer(w,b,t,j,!!r.y)
   else if(id==='P04'){
    rect(w/2,4.95,0,w,.3,bronze)
    if(mid)trim(w/2,4.844,.056,w,.093,.126,iron)
   }else freight(w,b,t,j,id)
   if(mid)yield null
  }
  if(name==='Purse'){
   m.blank(22.139,237.927,5.23,4.852,35.212,clay,r.h)
   m.blank(22.001,237.787,5.506,5.132,35.39,deep,35.212)
   if(!study){
    wall([22.139,238.041],[27,238.041])
    for(const d of [-1.43,-3.43])for(const x of [1.61,3.61])trim(x,36.46,d,.124,2.26,.124,iron,1,true)
    trim(2.61,37.486,-1.069,2.944,.159,2.944,deep,1,true)
    lathe(2.61,37.47,-2.496,[[0,1.911],[.19,1.93],[3.42,1.93],[3.56,2.042],[4.332,0]],clay,hi?24:12)
    if(mid)for(const y of [.279,1.166,2.287,3.242])lathe(2.61,37.47+y,-2.496,[[0,1.941],[.093,1.941]],iron,hi?24:12)
   }
  }
  if(name==='Scott'){
   m.blank(-51.81,-99.64,6.593,4.932,34.21,buff,r.h)
   m.blank(-51.91,-99.74,6.793,5.132,34.39,stone,34.21)
  }
  if(name==='Santa'&&r.y){
   // Concrete frame supporting the drive. Location interpolated between
   // the survey corners. The same centre lines drive pedestrian clearance.
   const q=r.p.map(pt),w=wall(q[1],q[2])
   trim(w/2,4.425,-.013,w,.303,.67,cream,1,true)
   for(const point of freezerSupports){
    const [x,z]=pt(point)
    wall([x,z],[x+1,z])
    trim(0,2.309,.276,.55,4.378,.552,cream,1,true)
    trim(0,.455,.312,.624,.671,.624,edge,1,true)
    trim(0,4.268,.393,.786,.606,.786,stone,1,true)
    if(mid)trim(0,3.972,.356,.711,.097,.712,sand,1,true)
   }
  }
  if(r.f==='loadingCover'){
   for(const a of loadingPosts[r.id]){
    const [x,z]=pt(a)
    wall([x,z],[x+1,z])
    lathe(0,0,0,[[.12,.133],[.396,.133],[.447,.105],[4.608,.105],[4.774,.219]],iron,mid?8:5)
    trim(0,4.74,.248,.496,.135,.496,deep,1,true)
   }
  }
 }
 // Sheet 2 marks the main Purse roof 74 ft. Scale all loft levels about the curb.
 const mesh=m.finish()
 if(name==='Purse')for(let i=1;i<mesh.p.length;i+=3)mesh.p[i]=.12+(mesh.p[i]-.12)*(22.555-.12)/(31.09-.12)
 return mesh
}
