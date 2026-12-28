// Survey 26 in projected metres. March 1947, Hotels, bank, printing works and freight house.
function* buildHotelFreightLandmark(name,entries,level,study=false){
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
  if(!mid&&kind==='sash'&&s>11.5){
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
  const metal=name==='George'?sash:name==='Bonnet'?'574437':name==='TexasBank'?'94846e':name==='Campbell'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Bonnet'||name==='TexasBank')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Campbell'?.084:name==='TexasBank'?.081:.048,spring-s))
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
 // Surveyed widths, including splits at frontage projections.
 function hood(x,w,y,d,c,rods=3){
  trim(x,y,d,w,.24,d+.05,c,1,true)
  for(const s of [-1,1])trim(x,y+s*.135,d+.038,w+.08,.053,d+.041,iron,1,true)
  times(rods,i=>{
   const u=x+(i/(rods-1)-.5)*(w-.55)
   segment([u,y+1.564,.012],[u,y+.125,d-.11],.032,.032,iron,hi?8:4)
   trim(u,y+1.564,.129,.22,.226,.147,iron)
   if(hi)loop(u,y+1.564,.164,.079,.079,.024,gold)
  })
  if(mid)times(Math.floor(w/.4),i=>{
   const u=x-w/2+.22+i*.4
   rect(u,y,d+.015,.334,.174,bronze)
   if(hi)loop(u,y,d+.038,.085,.078,.023,edge,0,2*PI,9,.022)
  })
 }
 // Bridges across the shallow ledges at the head of each window group.
 function ledge(x,w,y,h,d,c=stone){trim(x,y,d,w,h,d+.018,c)}
 function dentils(w,y,n,d=.41){
  if(mid)times(n,i=>trim(w*(i+.5)/n,y,d,Math.min(.23,w*.61/n),.196,d+.01,putty))
 }
 function cornice(w,y,d,n){
  course(w,y-.45,.16,d*.56,edge)
  course(w,y-.145,.24,d,pale)
  course(w,y+.029,.108,d+.056,stone)
  if(mid)times(n,i=>{
   const x=(i+.5)*w/n
   ledge(x,.368,y-.754,.86,d*.49)
   ledge(x,.507,y-.373,.234,d*.87,cream)
   if(hi){
    for(const s of [-1,1])scroll(x+s*.085,y-.681,d*.5,.119,s,edge)
    leaf(x,y-1.1,d*.49,PI/2,.334,.17,.115,pale)
   }
  })
  if(hi)dentils(w,y-.324,n*5,d*.73)
 }
 // Signs face both directions. The panel returns to the façade on steel brackets.
 function blade(x,y,width,height,word,col){
  const bar=.26,near=.42
  for(const s of [-1,1])trim(x,y+s*height*.42,near+.15,.122,.14,near+.18,iron)
  trim(x,y,width+near,bar,height,width,col,1,true)
  const a=pos(x,y,near),b=pos(x,y,near+width)
  for(const s of [-1,1]){
   const q=(p)=>[p[0],p[2]]
   wall(q(s===1?a:b),q(s===1?b:a))
   for(const X of [.055,width-.055])rect(X,y,bar/2+.011,.046,height-.1,gold)
   for(const Y of [y-height/2+.07,y+height/2-.07])rect(width/2,Y,bar/2+.011,width-.083,.055,gold)
   const step=(height-.39)/word.length
   for(let j=0;j<word.length;j++)m.title(word[j],width/2,y+((word.length-1)/2-j)*step,bar/2+.024,width*.79,step*.768,cream)
   if(hi)for(const X of [.055,width-.055])times(Math.floor(height/.19),i=>rect(X,y-height/2+.2+i*.19,.154,.047,.048,pale,1.21))
  }
 }
 // D08 sheet 3. Keep both mapped projections and the narrow 1018 opening.
 function george(w,h,j){
  const t=4.414
  if(j===1){
   const a=w*.4
   retail(0,a,t,putty,.42,1.09)
   retail(w-a,a,t,putty,.57,1.09)
   bay(w/2,w-2*a,.12,t,2.19,.14,3.62,putty,1.252,'door')
   times(6,i=>bay((i+.5)*w/6,w/6,t,h,1.31,5.094,7.428,brick,.253,'sash',0))
  }else if(j===0){
   for(const [l,r] of [[0,4.55],[9.31,13.35],[26.64,w]])retail(l,r-l,t,putty,.5,1.062)
   bay(6.93,4.76,.12,t,2.47,.143,3.702,stone,1.43,'door',1)
   times(5,i=>bay(13.35+2.658*(i+.5),2.658,.12,t,1.406,1.47,3.611,brick,.194,'sash',2))
   times(13,i=>bay((i+.5)*w/13,w/13,t,h,1.26,5.094,7.428,brick,.202,'sash',0))
  }else{
   strip(w,.12,t,clay)
   windowRow(w,t,h,11,clay,.36,2)
   return
  }
  course(w,t,.258,.164,stone)
  course(w,t-.203,.087,.143,edge)
  course(w,5.013,.157,.106,sand)
  course(w,7.779,.118,.088,sand)
  trimTop(w,h,putty)
  if(mid)times(j===1?6:13,i=>{
   const x=(i+.5)*w/(j===1?6:13)
   ledge(x,1.57,7.54,.18,.058,clay)
   if(hi)times(11,k=>rect(x+(k-5)*.137,7.54,.068,.011,.168,sand))
  })
 }
 // A ribbed steel sash for the printing works and the dispatch offices.
 function mill(x,a,b,t,c,n,frac=.8){
  const l=b+.215*(t-b),r=t-.174*(t-b)
  bay(x,a,b,t,frac*a,l,r,c,.226,'sash',n-1)
  if(mid)for(const s of [.25,.75])rect(x,l+(r-l)*s,-.191,frac*a,.037,iron)
  if(hi)frame(x,(l+r)/2,.005,frac*a+.24,r-l+.23,.096,.07,edge)
 }
 function loadDoor(x,w,h){
  const r=(w-.932)/2,s=.765,e=Math.min(3.61,h-.345),d=.475
  panel(x,-w/2,-r,.12,h,0,brick);panel(x,r,w/2,.12,h,0,brick)
  panel(x,-r,r,e,h,0,brick)
  for(const f of [-1,1]){
   const a=x+f*r
   face(pos(a,s,0),pos(a,e,0),pos(a,e,-d),pos(a,s,-d),edge,.69)
  }
  face(pos(x-r,e,0),pos(x+r,e,0),pos(x+r,e,-d),pos(x-r,e,-d),iron,.73)
  trim(x,(s+.12)/2,.168,r*2,s-.12,d+.18,grey,1,true)
  ledge(x,2*r+.364,e+.135,.239,.095,stone)
  rect(x,(s+e)/2,-d,r*2,e-s,'50584f')
  for(const f of [-1,1]){
   const a=x+f*r*.5
   rect(a,e-.413,.02-d,r-.145,.61,glass)
   times(3,i=>rect(a+(i-1)*r/4,e-.413,.045-d,.049,.629,bronze))
   if(mid){
    times(3,i=>frame(a,s+.357+i*.66,.02-d,r-.147,.602,.091,.065,bronze))
    for(const y of [s+.386,e-.96]){
     trim(a+f*r*.391,y,.103-d,.312,.078,.091,iron)
     if(hi)for(const g of [-1,1])loop(a+f*r*.391+g*.073,y,.11-d,.023,.023,0,edge)
    }
    trim(x+f*.129,1.72,.143-d,.048,.268,.15,iron)
   }
  }
  rect(x,(s+e)/2,.035-d,.082,e-s,iron)
  if(hi)times(9,i=>rect(x+2*r*((i+.5)/9-.5),.465,.176,.046,.536,iron))
 }
 function warehouse(w,h,j,id){
  if(id==='P06'){
   if(j===1){strip(w,.12,h,clay);return}
   const n=j===3?4:9,a=w/n
   times(n,i=>{
    const x=a*(i+.5)
    if(j!==3&&i%2===1)loadDoor(x,a,h)
    else mill(x,a,.12,h,brick,6,.718)
    ledge(a*i+.159,.318,2.014,3.787,.091,grey)
    const d=j===3?1.21:1.821
    segment([x-a*.397,2.91,.01],[x-a*.397,3.932,d],.048,.048,bronze,mid?8:4)
   })
   trimTop(w,h,grey)
  }else{
   if(j===3){strip(w,.12,5.51,clay);windowRow(w,5.51,h,5,brick,.59,3);return}
   const n=j===0?5:4,a=w/n
   times(n,i=>{
    const x=(i+.5)*a
    if(j===1&&i===1){
     bay(x,a,.12,4.79,2.69,.14,3.871,stone,1.165,'door',3)
     if(mid)frame(x,2.12,.12,3.357,3.98,.22,.1,putty)
    }else if(j===0&&i<2)loadDoor(x,a,4.79)
    else mill(x,a,.12,4.79,brick,4,.677)
    mill(x,a,4.79,h,brick,4,.664)
   })
   course(w,4.79,.32,.209,grey)
   course(w,h-.595,.16,.102,edge)
   trimTop(w,h,stone)
  }
 }
 // Four individual wired-glass roof lights, including their upstands.
 function lights(){
  const h=5.486
  for(const x of [21.82,30.63,40.38,48.01]){
   wall([x-1.46,-137.33],[x+1.46,-137.33])
   trim(1.46,h+.17,.05,2.92,.37,2.94,grey,1,true)
   trim(1.46,h+.383,.076,3.01,.112,2.992,blue,1,true)
   times(mid?7:3,i=>trim(.055+i*2.81/(mid?6:2),h+.462,.073,.054,.074,2.988,iron,1,true))
   if(hi)times(7,i=>trim(1.46,h+.45,-i*.463,2.99,.042,.03,bronze))
  }
 }
 // Sheet 2. The map joins the vaults to the tower around a low court.
 function works(w,b,h,id,j){
  if(id[0]==='R'){
   if(id==='R01'&&j===1)retail(0,w,h,stone,.332)
   else strip(w,b,h,clay)
   return
  }
  const print=id==='P05',front=print?j===3||j===4:j===5||j===6
  if(!front&&b<1){strip(w,b,h,clay);return}
  const n=Math.max(1,Math.round(w/(print?4.294:4.847))),a=w/n
  times(n,i=>{
   const x=(i+.5)*a
   if(front&&(print?j===4&&i===0:j===5&&i===n-2)){
    bay(x,a,b,5.087,2.34,.153,4.063,stone,.914,'door',1)
    ledge(x,2.98,4.394,.266,.334)
    if(hi)frame(x,2.224,.127,2.86,4.185,.147,.089,stone)
   }else if(print&&j===3&&i===1)loadDoor(x,a,5.087)
   else mill(x,a,b,5.087,print?brick:sand,print?6:3,print?.798:.561)
   for(const k of [0,1])mill(x,a,5.087+(h-5.087)*k/2,5.087+(h-5.087)*(k+1)/2,print?brick:putty,print?6:3,print?.776:.553)
   if(front)ledge(x-a/2+.144,.287,(h+.139)/2,h-.139,.113,print?clay:stone)
  })
  course(w,5.041,.25,.163,stone)
  trimTop(w,h,stone)
 }
 // 1952 Haskins close view. Tall triplets flank the main shaft.
 function bank(w,h,j,base){
  if(j!==1&&j!==2){
   strip(w,base,14.63,brick)
   times(8,k=>windowRow(w,14.63+k*(h-14.63)/8,14.63+(k+1)*(h-14.63)/8,9,brick,.481))
   trimTop(w,h,edge)
   return
  }
  const t=8.771,a=w/12,p=(h-t-1.439)/10
  times(12,i=>{
   const x=(i+.5)*a,r=i<3||i>8,pair=i===1||i===10
   if(i===5||i===6){
    bay(x,a,.12,5.172,a-.512,.166,4.53,stone,1.18,'door',1)
    if(hi)frame(x,2.46,.135,a-.16,4.514,.119,.076,putty)
   }else bay(x,a,.12,5.172,a*(pair?.781:.63),.767,4.534,putty,.436,'shop',pair?2:1)
   bay(x,a,5.172,t,a*(pair?.772:.568),5.681,8.063,stone,.339,'sash',pair?2:1)
   times(10,k=>{
    const l=t+k*p
    bay(x,a,l,l+p,a*(pair?.799:r?.52:.659),l+.563,l+p-.412,brick,.235,'sash',pair||!r?1:0)
    if(r){
     ledge(x,l===t?a*.85:a*.821,l+.275,.44,.072,sand)
     if(mid)ledge(x,a*.682,l+p-.169,.257,.123,stone)
     if(hi)frame(x,l+.25,.078,a*.693,.318,.067,.055,edge)
    }else if(mid)ledge(x,a*.788,l+.436,.162,.163,stone)
   })
  })
  for(const i of [0,1,2,3,9,10,11,12]){
   const x=i===0?.248:i===12?w-.248:i*a
   ledge(x,.472,(t+h-1.34)/2,h-1.34-t,.317,stone)
   if(mid){
    ledge(x,.286,(t+h-1.34)/2,h-1.34-t,.365,putty)
    ledge(x,.636,h-1.701,.527,.442,pale)
    if(hi)for(const s of [-1,1])ledge(x+s*.162,.052,(t+h-1.87)/2,h-1.87-t,.39,edge)
   }
  }
  for(const x of [5*a,7*a]){
   ledge(x,.562,2.55,4.838,.384,edge)
   ledge(x,.732,.485,.68,.515,stone)
   ledge(x,.831,4.618,.342,.494,stone)
   if(hi)times(5,k=>ledge(x+(k-2)*.093,.04,2.535,3.198,.41,stone))
  }
  course(w,5.07,.202,.239,edge)
  course(w,t-.103,.562,.405,stone)
  course(w,t+.237,.143,.483,pale)
  course(w,t-.491,.081,.249,edge)
  cornice(w,h-.42,.891,25)
  course(w,h-.132,.243,.41,edge)
  if(study&&j===1){
   const x=w-.731
   trim(x,6.06,1.16,.22,.36,1.19,iron,1,true)
   trim(x,6.06,2.68,.469,1.479,1.573,iron,1,true)
   const A=pos(x,0,1.131),B=pos(x,0,2.681)
   for(const s of [-1,1]){
    const pt=q=>[q[0],q[2]]
    wall(pt(s===1?A:B),pt(s===1?B:A))
    rect(.775,6.06,.241,1.359,1.272,cream)
    times(12,k=>{const r=k*PI/6;rect(.775+.55*sin(r),6.06+.537*cos(r),.253,.046,.084,iron)})
    line(.775,6.06,.511,6.259,.266,.036,iron)
    line(.775,6.06,.81,6.54,.271,.046,iron)
   }

  }
 }
 // D584, 1923. The east wall has irregular rows of small round heads.
 function bonnet(w,h,j,b){
  const outer=j<3,party=j===3,a=(h-5.02)/5
  if(outer){
   const n=[6,9,7][j],d=w/n
   times(n,i=>{
    const x=(i+.5)*d
    if(j===2&&[1,5].includes(i))loadDoor(x,d,5.02)
    else if(j===1&&i>1&&i<8)mill(x,d,.12,5.02,brick,5,.685)
    else if(!j&&i===2){
     bay(x,d,.12,5.02,d-.942,.163,4.31,stone,1.463,'door',3)
     if(mid)frame(x,2.34,.133,d-.491,4.492,.184,.081,putty)
    }else retail(d*i,d,5.02,j===2?brick:stone,i%2?.398:.58,1.038)
    ledge(i*d+.22,.44,2.546,4.818,.129,edge)
   })
   if(!j)hood(d*2.5,d*2.7,4.402,1.833,bronze,6)
   course(w,4.948,.336,.215,putty)
  }else strip(w,b,5.02,clay)
  for(let k=0;k<5;k++){
   const l=5.02+k*a,t=l+a
   if(party){
    let start=0
    const xs=[.098,.211,.354,.443,.539,.61,.743,.795,.925]
    xs.forEach((r,i)=>{
     const u=w*r
     if(k===4&&i===7) return
     panel(0,start,u-1,l,t,0,brick)
     bay(u,2,l,t,.993,l+.604,t-(k===4?.961:.631),brick,.362,'arch',0)
     start=u+1
    })
    panel(0,start,w,l,t,0,brick)
   }else{
    const n=outer?[14,19,13][j]:Math.max(2,Math.floor(w/3.18)),d=w/n
    times(n,i=>{
     const x=(i+.5)*d
     bay(x,d,l,t,outer?1.416:1.014,l+.695,t-(k===4?.918:.619),outer?brick:clay,.206,'sash',0)
     if(outer&&mid){
      ledge(x,1.732,t-(k===4?.815:.516),.172,.074,clay)
      if(hi)times(9,r=>rect(x+(r-4)*.174,t-(k===4?.815:.516),.083,.014,.142,edge))
     }
    })
   }
  }
  if(outer){
   course(w,h-.648,.214,.26,edge)
   course(w,h-.814,.079,.21,stone)
   course(w,8.49,.153,.117,putty)
  }
  trimTop(w,h,stone)
  if(study&&party){
   rect(w*.812,h-.986,.013,w*.326,1.59,deep)
   m.title('WALDORF HOTEL',w*.812,h-.99,.023,w*.309,1.24,cream,{W:'0016365660'})
  }
 }
 // D26 Elm looking west. Offset silhouette in the plane of the hotel blade.
 function camel(x){
  const q=a=>[a[0],a[2]],A=q(pos(x,0,.235)),B=q(pos(x,0,3.495))
  for(const y of [5.43,8.907,13.419,17.125])trim(x,y,3.074,.13,.105,3.107,iron,1,true)
  for(const y of [8.887,12.96,16.096])segment([x,y-1.056,.039],[x,y,2.127],.032,.032,iron,6)
  trim(x,12.943,3.51,.294,8.231,1.152,'492e29',1,true)
  trim(x,8.681,3.057,.109,.976,.113,iron,1,true)
  // Profile bands go from rump to muzzle, followed by the four legs.
  const body=[[0,1.39,1.874],[.105,1.169,2.202],[.33,1.295,2.496],[.689,1.475,2.592],[.821,1.465,2.625],[1.002,1.372,2.88],[1.265,1.307,3.017],[1.53,1.312,3.016],[1.752,1.4,2.861],[2.037,1.527,2.564],[2.285,1.42,2.463],[2.415,1.724,2.612],[2.586,2.027,3.095],[2.671,2.27,3.223],[2.801,2.503,3.263],[2.976,2.614,3.19],[3.134,2.552,3.04],[3.273,2.611,2.927],[3.293,2.736,2.819]]
  for(const s of [1,-1]){
   wall(s===1?A:B,s===1?B:A)
   const map=x=>s===1?x:3.26-x
   const side=map(2.699)
   for(const d of [-.486,.486])rect(side+d,12.943,.158,.044,8.132,gold)
   times(5,k=>m.title('HOTEL'[k],side,15.994-k*1.528,.173,.844,1.088,'ffe8a6'))
   const y=5.469,c='d9ad65',p=(a,b,d)=>pos(map(a),b+y,d)
   for(let i=1;i<body.length;i++){
    const [a,b,t]=body[i-1],[u,v,r]=body[i]
    face(p(a,b,.069),p(u,v,.069),p(u,r,.069),p(a,t,.069),c)
    for(const [l,h] of [[b,v],[t,r]]){
     if(s===1)face(p(a,l,.069),p(u,h,.069),p(u,h,-.069),p(a,l,-.069),bronze)
     line(map(a),y+l,map(u),y+h,.082,.084,'ffe8a6')
    }
   }
   if(s===1)for(const [a,b,t] of [body[0],body.at(-1)])face(p(a,b,.069),p(a,t,.069),p(a,t,-.069),p(a,b,-.069),bronze)
   for(const [a,b,u,v] of [[.257,.072,.101,.174],[.589,.688,.731,.836],[1.789,1.796,1.705,1.896],[2.126,2.267,2.304,2.383]]){
    const d=.093
    for(const [l,r,h,H] of [[a,b,1.736,.776],[b,u,.776,.136]]){
     face(p(l-.112,h,d),p(l+.112,h,d),p(r+.112,H,d),p(r-.112,H,d),c)
     for(const g of [-.112,.112]){
      line(map(l+g),y+h,map(r+g),y+H,d+.004,.084,'ffe8a6')
      if(s===1)face(p(l+g,h,d),p(r+g,H,d),p(r+g,H,-d),p(l+g,h,-d),c,.77)
     }
    }
    if(s===1)trim(map(v),y+.088,.122,.392,.176,.244,c,1,true)
    line(map(v-.191),y+.014,map(v+.192),y+.014,.128,.084,'ffe8a6')
   }
   if(mid){
    loop(map(2.883),y+2.961,.096,.051,.051,0,iron)
    line(map(3.02),y+2.704,map(3.217),y+2.753,.091,.034,iron)
    line(map(.104),y+1.861,map(.021),y+.84,.087,.084,'ffe8a6')
    for(const d of [1.73,1.92])rect(map(d),12.95,.037,.035,8.763,iron)
    times(25,k=>line(map(1.73),8.61+.35*k,map(1.92),8.61+.35*k,.046,.027,iron))
   }
  }
 }
 function campbell(w,h,j){
  if(j<2){
   strip(w,.12,5.72,clay)
   times(4,i=>windowRow(w,5.72+i*(h-5.72)/4,5.72+(i+1)*(h-5.72)/4,j===1?2:6,brick,j===1?.116:.382,1))
   trimTop(w,h,stone)
   return
  }
  const elm=j===2,n=elm?4:5,a=w/n,b=5.754,d=(h-b)/4
  times(n,i=>{
   const x=(i+.5)*a
   if(elm&&i===2)bay(x,a,.12,b,a-.914,.143,4.929,putty,1.13,'door',3)
   else if(!elm&&i>=1&&i<4)mill(x,a,.12,b,brick,4,.662)
   else retail(i*a,a,b-.719,putty,.479,.842)
   if(!(elm&&i===2)&&!(!elm&&i>=1&&i<4))panel(x,-a/2,a/2,b-.719,b,0,buff)
   for(let k=0;k<4;k++){
    const l=b+d*k
    for(const s of [-1,1]){
     const u=x+s*.223*a
     bay(u,a*.446,l,l+d,.357*a,l+.662,l+d-1.116,buff,.301,'sash',1)
     if(mid)ledge(u,.377*a,l+.527,.146,.118,stone)
    }
    for(const s of [-1,1])panel(x+s*.473*a,-.027*a,.027*a,l,l+d,0,buff)
    if(k!==3)times(mid?6:3,r=>{
     for(const s of [-1,1]){
      const X=x+s*.154,Y=l+d-.984+r*(mid?.242:.467)
      rect(X,Y,.017,.117,.117,clay)
      if(hi)frame(X,Y,.021,.21,.21,.046,.041,sand)
     }
    })
   }
  })
  for(let i=0;i<=n;i++){
   const x=i===0?.189:i===n?w-.189:i*a
   ledge(x,.37,h/2+.082,h-.164,.189,buff)
   ledge(x,.467,1.904,3.581,.261,edge)
   if(mid){
    ledge(x,.504,5.68,.245,.264,stone)
    if(hi)times(82,k=>rect(x,5.84+k*.23,.202,.369,.012,edge))
   }
  }
  course(w,5.687,.212,.23,stone)
  course(w,h-.67,.169,.264,putty)
  trimTop(w,h,putty)
  if(elm){
   hood(a*2.65,1.347*a,4.27,2.711,bronze,4)
   camel(a*3.018)
  }
 }
 for(const r of entries){
  const id=r.id.split('-')[1],h=r.h
  mark(r.id)
  if(id[0]==='X'){
   m.shell(id,h,bronze,r.y,grey)
   if(name==='George'){
    const points=rings.P08.p,i=id==='X03'?2:1
    wall(points[i],points[i+1])
    const [x,w,d]=i===2?[7.24,3.045,2.431]:[6.934,4.91,1.01]
    for(const s of [-1,1]){
     const u=x+s*(w/2-.245)
     segment([u,5.021,-.011],[u,4.01,d-.153],.034,.034,iron,mid?8:5)
     ledge(u,.142,5.016,.157,.104,bronze)
    }
   }
   continue
  }
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  if(name==='George'){
   const [A,B]=rings[id].p
   strip(wall(A,B),.12,h,clay)
  }
  if(id[0]==='I')continue
  for(const [j,[x,z,u,v,b]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(name==='George')george(w,h,j)
   if(name==='TexasBank'){
    if(id==='P04'){
     bank(w,h,j,b)
     if(study&&j===1){
      wall(pt([x,z]),pt([u,v]))
      blade(w-.646,19.666,3.452,19.4,'TEXAS','8c4438')
     }
    }else works(w,b,h,id,j)
   }
   if(name==='WoodFreight')warehouse(w,h,j,id)
   if(name==='Bonnet')bonnet(w,h,j,b)
   if(name==='Campbell')campbell(w,h,j)
   if(mid)yield null
  }
  if(name==='WoodFreight'&&id==='P06')lights()
 }
 return m.finish()
}
