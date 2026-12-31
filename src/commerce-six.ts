// Priority 1, second group. The survey supplies all wall endpoints, shared
// edges, roof outlines and soffit levels. Local positive Z is inside the lot.
function sixFacade(g,r){
 const one=r.id==='D4Cb-P01',rear=r.id==='D4Cb-P02',two=r.f==='santatwo',four=r.f==='terminal4'
 const hotel=r.f==='plaza',life=r.id==='C9-P11',shop=r.id==='C9-P12'
 if(!(one||rear||two||four||hotel||life||shop))return false
 const mid=g.detail>0,hi=g.detail===2,H=one?71.44:r.h
 const cream='eddfc3',ivory='fff0d2',shadow='978268',iron='344142',bronze='98764d',brass='d3ad6d'
 const glass='394958',reflect='66797b',copper='49726b',base='66554b',clay='bf9465'
 const stone=hotel?'dfc6a1':one?'d6b98b':life?'e4d9be':shop?'e1d3b7':four?'d2b583':two?'dbc497':'c4a274'
 const face=(x,y,d,w,h,c)=>g.front(x,y,-d,w,h,c)
 const box=(x,y,d,w,h,t,c)=>g.block(x,y,-d,w,h,t,c)
 const bar=(x,y,d,w,h,t,c)=>mid?box(x,y,d,w,h,t,c):face(x,y,d,w,h,c)
 const row=(x,w,n,fn)=>{for(let j=0;j<n;j++)fn(x+w*((j+.5)/n-.5),w/n,j)}
 const band=(w,y,d=.22,c=cream)=>{box(0,y,d*.4,w,.22,d,c)
  if(mid)box(0,y-.18,d*.24,w,.14,d*.68,shadow)
  if(hi)box(0,y+.14,d*.49,w,.06,d*1.2,ivory)
 }
 function blockLetters(s,x,y,d,w,h,t,col){
  const alphabet={A:'06204066 1454',B:'06004061624303 4364654606',C:'6150100105165665',D:'06004061654606',E:'60000666 0353',F:'600006 0353',G:'61501001051656656333',I:'0060 3036 0666',L:'000666',N:'06006660',S:'615010010213536465561605',T:'0060 3036',U:'000516566560'}
  const a=w/s.length
  Array.from(s).forEach((c,i)=>{
   for(let path of (alphabet[c]||'').split(' ')){
    const at=k=>[x-w/2+a*(i+.12+.126*Number(path[k])),y+h*(.5-Number(path[k+1])/6)]
    for(let j=2;j<path.length;j+=2)oblique(g,at(j-2),at(j),t,col,-d)
   }
  })
 }
 if(two||four){
  if(r.y)return true
  const H=two?37.186:30.785,G=two?4.45:4.57
  // Clockwise perimeter, treating the loading aprons as recesses below the upper floors.
  const corners=two?[[468.28,-164],[501.54,-164],[501.28,-100.1],[468,-100]]:[[489.4,-250.2],[527.8,-250.6],[536.7,-236],[502.4,-220.4]]
  const mat=two?'bc9468':'ceb991'
  g.set()
  for(let [y,c] of [[H,'8b8175'],[.121,'75695c']])g.quad(corners.map(([x,z])=>[x,y,z]),c)
  function panel3(x,y,d,w,h,t,c){
   face(x,y,d+t/2,w,h,c)
   if(!mid||w<.12)return
   for(let s of [-1,1]){let a=x+s*w*.5
    g.quad([[a,y-h/2,-d-t*.5],[a,y+h/2,-d-t*.5],[a,y+h/2,-d+t*.5],[a,y-h/2,-d+t*.5]],c,.81)
   }
  }
  function lights(x,y,width,height,cols,rows,depth=.178){
   if(!mid)depth=.003
   face(x,y,-depth,width,height,glass)
   if(!mid)return
   for(let s of [-1,1]){
    panel3(x+s*(width/2+.036),y,-depth/2,.072,height,depth+.031,shadow)
    face(x+s*(width/2-.033),y,.011,.058,height,iron)
   }
   face(x,y-height/2-.045,.114,width+.192,.113,cream)
   if(mid){
    for(let j=1;j<cols;j++)face(x+(j/cols-.5)*width,y,-depth+.047,.059,height,iron)
    for(let j=1;j<rows;j++)face(x,y+(j/rows-.5)*height,-depth+.069,width,.061,iron)
    if(hi)face(x,y+height/2,.056,width+.089,.106,stone)
   }
  }
  for(let j=0;j<4;j++){
   const w=trimEdge(g,...corners[j],...corners[(j+1)%4])
   const front=two?j===2:j===0,west=j===3
   const groups=two?((j%2)?[1,3,3,3,3,3,3,3,3,1]:[2,3,3,3,3,3,2]):front?[3,2,3,3,2,3]:west?[1,2,3,3,3,3,3]:j===1?[2,3,3,2]:[2,3,3,3,3,2]
   const left=two?(west?.86:1.43):front?3.83:1.48,right=two?(west?.86:1.43):west?4.21:1.48
   const dx=(w-left-right)/groups.reduce((a,n)=>a+n+(two?.58:1.01),0)
   let u=-w/2+left
   const span=two?(H-G-2.336)/8:(H-G-.835)/7
   for(const [i,n] of groups.entries()){
    const pitch=dx*(n+(two?.58:1.01)), x=u+pitch/2,bw=n*dx
    for(let k=0;k<(two?9:7);k++){
     const b=G+k*span,ht=two&&k===8?2.336:span,y=b+ht*.5,wh=ht*(two?(k===8?.511:.789):.675)
     for(const s of [-1,1])panel3(x,y+s*(wh+ht)*.25,-.082,pitch,(ht-wh)*.5,.164,mat)
     row(x,bw,n,(a,p)=>{
      const ww=p*(two?.874:.756)
      lights(a,y,ww,wh,two?2:3,k===8?1:hi?(two?4:5):2)
      for(const s of [-1,1])panel3(a+s*(p+ww)*.25,y,-.099,(p-ww)*.5,wh,.198,mat)
     })
     for(let s of [-1,1])panel3(x+s*(pitch+bw)*.25,y,-.001,(pitch-bw)*.5,ht,.262,mat)
    }
    if(mid)for(const side of [-1,1])bar(x+side*(bw/2+.041),(G+H)/2,.13,.123,H-G-.43,.194,stone)
    u+=pitch
   }
   for(const s of [-1,1]){
    const t=s<0?left:right,x=s*(w-t)/2
    box(x,(H+G)/2,-.172,t,H-G,.344,mat)
    if(hi)for(let k=1;k<Math.floor((H-G)/.49);k++)face(x,G+.49*k,.023,t,.022,'937752')
   }
   if(four)box(0,H-.415,-.082,w,.83,.164,mat)
   for(const [y,reach] of [[G+.018,.317],[H-.207,.451],[H-.54,.258]])band(w,y,reach)
   if(two)band(w,H-2.297,.22)
   const n=two?(j%2?10:7):front?6:west?7:5
   const offsets=four&&front?[0,5.83,12.49,19.1,25.72,32.16,w]:Array.from({length:n+1},(_,k)=>w*k/n)
   for(let i=0;i<n;i++){
    const a=offsets[i+1]-offsets[i],x=(offsets[i+1]+offsets[i]-w)/2
    const dock=two?(front?i===3:j===0?(i===1||i===4):i===3||i===6):front&&i>=4
    const door=front&&(four?i===0:i===1||i===5)
    const arch=four&&front&&i>0,solid=four&&west&&i===n-1
    let ww=arch?a*.703:door?a*.558:dock?a*.77:a*.66
    if(i===0||i===n-1)ww*=.866
    const baseY=dock||door?.151:four&&west?2.815:arch?.971:.835
    const head=arch?2.403:3.681,depth=dock?1.525:door?.854:.259
    if(solid){box(x,(G+.12)/2,-.076,a,G-.12,.152,mat);continue}
    for(const s of [-1,1])box(x+s*(a+ww)*.25,(G+.12)/2,-.092,(a-ww)*.5,G-.12,.184,mat)
    if(baseY>.2)box(x,(baseY+.12)/2,-.09,ww,baseY-.12,.18,mat)
    let top=head
    if(arch){
     const rise=.88,m=hi?18:10
     for(let k=0;k<m;k++){
      const at=(q,d)=>[x+ww/2*cos(q*PI/m),head+rise*sin(q*PI/m),d]
      const A=at(k,0),B=at(k+1,0)
      g.quad([A,B,[B[0],G,0],[A[0],G,0]],mat)
      g.quad([A,B,at(k+1,depth),at(k,depth)],shadow)
      g.quad([at(k,depth),at(k+1,depth),[x,head,depth],[x,head,depth]],dock?'564a41':glass)
      if(mid)oblique(g,A,B,.126,cream,-.02)
     }
    }else box(x,(head+G)/2,-.07,ww,G-head,.14,mat)
    if(dock){
     for(let s of [-1,1])box(x+s*ww/2,(head+.12)/2,-depth/2,.097,head-.12,depth,stone)
     box(x,.124,-depth/2,ww,.052,depth,shadow)
     if(!arch)box(x,head-.031,-depth/2,ww,.068,depth,shadow)
     face(x,(head+.12)/2,-depth,ww,head-.12,'554b3f')
     if(mid)for(let k=1;k<13;k++)face(x,.134+(head-.144)*k/13,-depth+.04,ww,.043,iron)
    }else if(door)portal(x,ww,baseY,head-baseY,depth,true,bronze)
    else lights(x,(head+baseY)/2,ww,head-baseY,four?5:4,four&&west?1:3,depth)
   }
   if(two&&front){
    box(0,3.916,1.031,7.731,.171,2.209,iron)
    if(mid)for(const s of [-1,1])g.cable([s*3.38,4.977,0],[s*3.38,3.982,-2.06],.062,iron)
   }
  }
  g.set()
  return true
 }


 function garland(x,y,d,w){
  if(!hi)return
  for(let s of [-1,1]){
   let a=[x,y-w*.16]
   for(let j=1;j<=6;j++){
    const b=[x+s*j*w/12,y-w*.16*(1-(j/6)**2)]
    oblique(g,a,b,.058,ivory,-d)
    fan(g,b[0],b[1]-.05,-d-.012,.042,.064,cream,6)
    a=b
   }
  }
  rosette(g,x,y-.017,-d-.02,.115)
 }
 // The sill and all four returns meet the glazing, including deep door reveals.
 function portal(x,w,b,h,inset,door,frame=bronze){
  const y=b+h/2,z=-inset,d=door?Math.min(w*.84,2.34):w
  face(x,y,z,w,h,glass)
  for(let s of [-1,1]){
   box(x+s*(w/2+.035),y,z/2+.016,.08,h,inset+.05,shadow)
   if(mid)box(x+s*(w/2+.076),y,.046,.113,h,.13,frame)
  }
  box(x,b+.022,z/2,w,.044,inset+.03,base)
  box(x,b+h-.028,z/2,w,.056,inset+.04,shadow)
  const cut=door?2.36:h*.74
  face(x,b+(cut+h)/2,z+.01,w-.08,h-cut-.06,reflect)
  bar(x,b+cut,z+.038,w,.094,.088,frame)
  if(door){
   for(let s of [-1,1]){
    face(x+s*d*.25,b+1.19,z+.027,d*.49,2.34,'263838')
    bar(x+s*d*.5,b+1.18,z+.055,.095,2.36,.113,frame)
    if(mid){
     box(x+s*d*.25,b+.204,z+.055,d*.49,.397,.07,frame)
     box(x+s*d*.25,b+1.04,z+.079,d*.49,.064,.092,brass)
     if(hi){
      box(x+s*.104,b+1.16,z+.145,.038,.43,.062,brass)
      for(let v of [.979,1.34])box(x+s*.104,b+v,z+.111,.046,.045,.105,bronze)
      face(x+s*d*.25,b+.212,z+.097,d*.39,.269,base)
     }
    }
   }
   bar(x,b+1.18,z+.072,.079,2.36,.1,frame)
  }else if(mid){
   row(x,w,Math.ceil(w/1.35),(a,l,k)=>{if(k)box(a-l/2,b+cut/2,z+.038,.051,cut,.082,frame)})
   box(x,b+.094,z+.047,w,.17,.106,frame)
  }
  if(mid)row(x,w,Math.ceil(w/.64),(a,l,k)=>{if(k)face(a-l/2,b+(cut+h)/2,z+.051,.044,h-cut,frame)})
  if(hi)row(x,w,Math.ceil(w/.24),(a,l,k)=>{if(k)face(a-l/2,b+(cut+h)/2,z+.027,.016,h-cut,bronze)})
 }
 // Curved stone soffit, smooth backing above the arch and radiating fanlight.
 function archway(x,y,r,t,inset,frame,door=true){
  const n=hi?24:mid?16:10
  portal(x,2*r,.16,y-.16,inset,door,frame)
  fan(g,x,y,inset,r,r,glass,n,0,PI)
  for(let k=0;k<n;k++){
   const p=i=>[x+r*cos(i*PI/n),y+r*sin(i*PI/n),0],a=p(k),b=p(k+1)
   g.quad([a,[a[0],y+r,0],[b[0],y+r,0],b],stone)
   if(mid&&k%2===0)oblique(g,[x,y],a,.049,frame,inset-.037)
  }
  titcheArch(g,x,y,r,r+t,.109,-inset,cream,n)
  if(mid){
   titcheArch(g,x,y,r-.064,r,.147,.071,bronze,n)
   titcheArch(g,x,y,r+t-.058,r+t+.071,.193,.107,ivory,n)
   titcheArch(g,x,y,r*.46,r*.46+.056,.062-inset,-inset,frame,n)
   box(x,y+r+t*.48,.148,.32,t+.24,.269,cream)
  }
  if(hi){
   titcheArch(g,x,y,r+.062,r+t-.067,.159,.103,stone,n,.047)
   rosette(g,x,y+r+.088,-.29,.124)
   for(let s of [-1,1])rosette(g,x+s*r*.84,y+r*.834,-.024,.184)
  }
 }
 function sash(x,y,w,h,panes=2,rows=2,detail=true){
  face(x,y,.017,w,h,mid?iron:glass)
  if(!mid)return
  face(x,y,.026,w-.113,h-.117,glass)
  for(let a=1;a<panes;a++)face(x+w*(a/panes-.5),y,.04,a*2===panes?.067:.04,h,iron)
  for(let j=1;j<rows;j++)face(x,y+h*(j/rows-.5),.044,w,j*2===rows?.068:.033,iron)
  if(!hi||!detail)return
  box(x,y-h/2-.05,.084,w+.19,.106,.197,cream)
  for(let s of [-1,1])box(x+s*(w/2+.038),y,.037,.083,h,.122,shadow)
  box(x,y+h/2+.04,.049,w+.21,.107,.135,stone)
 }
 function service(w,lo,top,east){
  if(one)top=Math.min(top,H)
  face(0,(lo+top)/2,0,w,top-lo,hotel?'b38b6c':life?'c2b49c':shop?'af8167':stone)
  if(w<1.84||top-lo<1.52)return
  if(top<6){
   if(w>4){
    const d=w*.716
    face(0,2.29,.014,d,4.216,'564d43')
    if(mid)for(let j=1;j<17;j++)face(0,.186+j*.246,.038,d,.031,iron)
    if(hi)for(let s of [-1,1])box(s*d/2,2.29,.081,.131,4.22,.195,iron)
   }
   return
  }
  if(lo<.2&&w>4.8){
   row(0,w,Math.ceil(w/5.47),(x,d)=>{
    sash(x,2.329,d*.722,2.764,5,4)
    bar(x,4.265,.07,d,.242,.187,cream)
   })
  }
if((two&&w>49&&w<60)||(four&&w>27&&w<38)){
   const groups=two?[1,3,3,3,3,3,3,3,3,1]:[1,2,3,3,3,3,3]
   const dx=w/(groups.reduce((a,b)=>a+b,0)+groups.length*.71)
   let cx=-w/2
   for(let count of groups){
    let span=(count+.71)*dx
    for(let i=1;i<r.n;i++){
     let pitch=(H-(two?1.72:1.067)-(two?4.45:4.57))/(r.n-1)
     let y=(two?4.45:4.57)+(i-.49)*pitch
     if(y-1>lo&&y+1<top)row(cx+span/2,count*dx,count,(a,p)=>sash(a,y,p*.89,pitch*.64,four?3:2,four?5:3,i<3))
    }
    if(two)row(cx+span/2,count*dx,count,(a,p)=>sash(a,H-1.01,p*.72,.76,2,1,false))
    cx+=span
   }
   band(w,H-.23,.23);return
  }
  // Keep the original face numbering for the reviewed lighting runs.
  // Only the upper office windows on the east return are replaced.
  const first=g.p.length/9
  const pitch=(H-4.64)/Math.max(1,one?15:r.n-1)
  for(let i=1;i<(one?16:r.n);i++){
   const y=4.31+(i-.5)*pitch
   if(y-1<lo||y+1>top)continue
   row(0,w,Math.max(1,Math.round(w/(hotel?2.91:life?3.01:3.72))),(x,s,k)=>{
    if(four||two)row(x,s*.726,four?3:2,(u,p)=>sash(u,y,p*.704,pitch*.58,2,3,i<3))
    else sash(x,y,s*(rear?.69:.48),pitch*.562,rear?5:2,rear?4:2,i<3||hotel)
   })
  }
  if(east)g.eastOffice=[first,g.p.length/9]
  if(top===H)band(w,H-.26,.16)
 }
 // Commerce. Five large lights and narrow end piers. The high parapet is
 // constrained by D08, not by choosing one of the published storey counts.
 function commerce(w){
  const span=w*.82,step=span/5,r=step*.388
  for(let s of [-1,1]){
   const edge=(w-span)*.5
   box(s*(span+edge)/2,7.11,-.09,edge,14.04,.18,stone)
   for(let y of [3.6,8.92,12.84])sash(s*(span+edge)/2,y,.71,1.99,1)
  }
  row(0,span,5,(x,d,k)=>{
   const pier=d*.5-r
   for(let s of [-1,1]){
    box(x+s*(r+pier/2),4.44,-.21,pier,8.64,.42,stone)
    box(x+s*(r+pier/2),8.76+r*.5,-.077,pier,r,.154,stone)
    bar(x+s*(r+.105),4.46,.048,.21,8.57,.138,cream)
    if(hi)for(let a=1;a<14;a++)face(x+s*(r+pier*.5),.19+a*.605,.012,pier,.019,shadow)
   }
   archway(x,8.76,r,.32,k===2?1.02:.49,iron,k===2)
   for(let v of [3.53,6.29]){
    bar(x,v,.013,r*2,.507,.195,copper)
    if(mid)row(x,r*2,5,(a,p)=>face(a,v,.116,p-.092,.34,'395958'))
    if(hi)row(x,r*2,5,(a,p)=>rosette(g,a,v,-.128,.126))
   }
   for(let q of [-1,0,1])bar(x+q*r*.52,6.145,k===2?-.916:-.383,.075,5.107,.134,iron)





   box(x,(14.1+8.76+r)/2,-.152,d,14.1-8.76-r,.304,stone)
   row(x,d*.8,4,(a,p)=>sash(a,12.579,p*.807,1.724,1))
   if(mid){
    for(const f of [-1,1])box(x+f*d*.404,12.533,.071,.14,2.073,.223,cream)
    box(x,11.665,.093,d*.847,.118,.275,cream)
    if(k===2){
     box(x,3.643,.264,1.483,.448,.75,cream)
     if(hi)rosette(g,x,3.691,-.653,.221)
    }
   }
   face(x,42.724,-.193,d,57.432,stone)
   for(let s of [-1,1])box(x+s*d*.459,42.724,.012,d*.084,57.432,.442,stone)
   for(let i=0;i<13;i++){
    const y=16.51+i*4.4
    row(x,d*.831,2,(a,p)=>{
     face(a,y,-.173,p-.117,2.601,glass)
     bar(a,y-1.361,-.045,p-.084,.158,.346,cream)
     bar(a,y+1.356,-.091,p-.073,.139,.261,stone)
     if(i<12){
      bar(a,y+2.2,-.115,p-.147,1.367,.173,'6c9381')
      if(hi)for(let f of [-1,1])box(a+f*(p*.5-.155),y+2.2,-.008,.061,1.286,.079,'9db19a')
     }
     if(mid){
      face(a,y,-.157,p-.117,.083,iron)
      face(a,y,-.15,.069,2.601,iron)
      if(i<12)face(a,y+2.18,-.012,p-.17,1.07,'3d625f')
     }
     if(hi){
      box(a-p/2,y,-.071,.153,4.395,.264,cream)
      if(i<12)face(a,y+2.18,.009,p-.362,.835,'779789')
     }
    })
   }
   if(mid)garland(x,11.69,.086,d*.57)
   if(mid)for(let s of [-1,1]){
    const u=x+s*(r+.212)
    box(u,10.122,.12,.295,1.364,.44,cream)
    box(u,10.79,.211,.528,.154,.611,ivory)
    if(hi) {g.pole(u,10.86,-.21,.11,.36,stone,10,.202);g.pole(u,11.22,-.21,.225,.15,cream,10,.151)}
   }

  })
  for(let k=0;k<=5;k++){
   const x=step*(k-2.5)
   for(let [y,h] of [[.57,.89],[8.66,.37]])box(x,y,.074,1.22,h,.334,y<1?base:cream)
   if(mid){
    box(x,8.42,.127,1.33,.133,.341,ivory)
    if(hi)rosette(g,x,8.624,-.26,.175)
   }
   box(x,70.978,.296,.865,1.894,.776,stone)
   box(x,71.883,.29,1.153,.245,1.01,cream)
   box(x,72.103,.152,.792,.216,.811,stone)
   if(mid){
    for(const s of [-1,1])box(x+s*.298,71.016,.714,.101,1.579,.219,cream)
    if(hi)rosette(g,x,71.292,-.741,.184)
   }
  }
  for(let s of [-1,1]){
   const d=(w-span)/2,x=s*(span+d)/2
   box(x,42.724,-.148,d,57.432,.296,stone)
   for(let i=0;i<13;i++)sash(x,16.51+i*4.4,.67,1.92,1,2,false)
  }
  for(const y of [3.552,11.34,14.09,71.26])band(w,y,y>70?.73:.31)
  // Continuous glazed base with a deeper central recess.
  const W=w+.026
  for(const [y,th,reach,c] of [[3.443,.227,1.937,shadow],[3.646,.257,2.024,stone],[3.82,.121,2.162,cream],[3.952,.153,2.06,stone]]){
   box(0,y,(reach-.032)/2,W+.22,th,reach+.032,c)
   for(const s of [-1,1])box(s*(W/2+.423),y,-1.664,.963,th,3.41,c)
  }
  for(const s of [-1,1]){
   box(s*w/2,1.775,.734,.336,3.32,1.696,stone)
   box(s*(w/2+.15),1.865,-1.657,.229,2.705,3.327,glass)
   for(let j=0;j<3;j++)box(s*(w/2+.229),1.849,-j*1.631,.404,3.358,.273,stone)
   box(s*(w/2+.151),.303,-1.667,.391,.456,3.355,base)
   box(s*(w/2+.267),3.136,-1.667,.296,.416,3.355,bronze)
  }
  row(0,span,5,(x,d,k)=>{
   const c=k===2,b=c?.146:.559
   if(!c){
    box(x,.345,.709,d-.369,.471,1.437,base)
    box(x,.584,1.423,d-.351,.086,.242,cream)
   }
   for(const s of [-1,1]){
    let u=x+s*(d/2-.09)
    box(u,1.757,.667,.238,3.332,1.658,stone)
    box(u,3.041,1.48,.411,.492,.24,cream)
    if(c)box(x+s*d*.32,1.71,.594,.228,3.199,1.182,bronze)
   }
   if(!c){
    face(x,1.968,1.237,d-.413,2.721,glass)
    for(let m=-1;m<=1;m++)bar(x+m*d*.221,1.984,1.278,.058,2.694,.077,bronze)
    bar(x,2.852,1.289,d-.294,.081,.124,bronze)
   }else{
    box(x,3.423,2.12,d+.45,.266,1.829,iron)
    box(x,3.516,2.993,d+.505,.123,.15,brass)
    if(mid)for(const s of [-1,1])g.cable([s*1.887,4.755,0],[s*1.887,3.46,-2.818],.055,bronze)
   }
  })
  for(let s of [-1,1]){
    const u=s*(span+w)/4
    box(u,1.744,.608,(w-span)/2,3.286,1.368,stone)
    face(u,1.907,1.308,(w-span)*.306,2.517,glass)
    bar(u,2.862,1.362,(w-span)*.327,.091,.126,bronze)
  }
  for(let s of [-1,1]){
    let u=s*(w/2-1.186)
    box(u,73.385,-1.08,2.361,5.821,2.245,stone)
    for(let j=0;j<4;j++)box(u,76.224+j*.466,-1.391-.39*j,2.387-j*.199,.594,2.338,cream)
    if(mid)for(let y of [72.877,75.004])sash(u,y,.49,1.486,1)
  }
  const Z=10.37
  // New receding office tiers and shorter end walls. The ridge runs east-west.
  function crown(width,depth,b,t,n){
   const f=-Z+depth/2
   box(0,(b+t)/2,-Z,width,t-b,depth,stone)
   for(let side of [-1,1]){
    let d=side===1?f:-Z-depth/2
    const trim1=(x,y,z,w,h,t,col)=>box(x,y,d+side*z,w,h,t,col)
    trim1(0,b+.12,.08,width+.19,.235,.332,cream)
    trim1(0,t-.178,.12,width+.57,.315,.45,cream)
    row(0,span,5,(x,p)=>{
     for(let l=0;l<(n===4?1:2);l++){
      let y=b+(l+.5)*(t-b)/(n===4?1:2)
      trim1(x,y,.022,p*.856,(n===4?2.54:3.019),.055,'655d51')
      trim1(x,y-1.487,.101,p*.854,.159,.257,cream)
      if(n===2)trim1(x,y,.122,.219,4.347,.254,stone)
      if(n===4)for(const i of [-1,0,1])trim1(x+i*p*.2025,y,.111,.124,2.42,.205,stone)
      if(n===2)for(const i of [-1,1])trim1(x+i*p*.201,y,.143,.085,2.97,.204,bronze)
      trim1(x,y+1.291,.179,p*.893,.132,.352,cream)
      row(x,p*.81,n,(xx,dx)=>{
       trim1(xx,y,.073,dx*.795,n===4?2.26:2.81,.072,glass)
       if(mid){trim1(xx,y,.115,dx*.815,.079,.066,iron);trim1(xx,y-1.41,.148,dx*.91,.148,.295,cream)}
      })
     }
     if(n===4&&hi&&side===1)garland(x,t-.716,d+.092,p*.62)
    })
    for(let j=0;j<6;j++){
     const x=(j-2.5)*step
     trim1(x,(b+t)/2,.16,.483,t-b,.492,cream)
     trim1(x,b+.65,.37,.704,1.291,.839,stone)
     trim1(x,b+1.312,.32,.755,.18,.944,cream)
     if(mid)trim1(x,t-.4,.231,.71,.462,.614,ivory)
     if(hi&&side===1)rosette(g,x,t-.419,-d-.552,.164)
    }
    for(let j=0;j<3;j++)for(let i=0;i<(n===4?1:2);i++){
     const y=b+(i+.51)*(t-b)/(n===4?1:2)
     box(side*(width/2+.035),y,-Z+(j-1)*2.78,.1,2.15,1.25,glass)
     if(mid)box(side*(width/2+.085),y-1.145,-Z+(j-1)*2.78,.252,.14,1.43,cream)
    }
    box(side*(width/2+.074),t-.178,-Z,.38,.315,depth+.67,cream)
   }
  }
  crown(w-.44,16.86,71.426,80.29,2)
  crown(w-1.43,12.76,80.285,85.063,4)

  for(const side of [-1,1]){
    const x=side*(w/2-.19)
    box(x,78.232,-Z,.64,13.63,3.397,stone)
    for(let t of [-1,1])box(x+side*.231,78.143,-Z+t*1.612,.335,13.559,.303,cream)
    for(const y of [73.561,78.044,82.745]){
     for(let j=-1;j<2;j++)box(x+side*.342,y,-Z+j*.836,.089,1.704,.557,glass)
     if(mid)box(x+side*.429,y-.927,-Z,.277,.165,2.909,cream)
    }
    for(let i=0;i<14;i++){
     const p=(i,k)=>[x+side*k,85.013+1.532*sin(PI*i/14),Z+1.69*cos(PI*i/14)]
     g.quad([p(i,.322),p(i+1,.322),[x+side*.322,85,Z],[x+side*.322,85,Z]],stone)
     g.quad([p(i,.322),p(i+1,.322),p(i+1,-.842),p(i,-.842)],cream)
     if(mid)g.cable(p(i,.354),p(i+1,.354),.129,cream)
    }
  }
  let a=w/2-1.01
  const arc=(i,x)=>[x,85.056+2.117*sin(PI*i/20),Z+5.48*cos(PI*i/20)]
  for(let i=0;i<20;i++){
   g.quad([arc(i,-a),arc(i,a),arc(i+1,a),arc(i+1,-a)],i%2?'517677':'496f70')
   for(let s of [-1,1])g.quad([arc(i,s*a),arc(i+1,s*a),[s*a,85.03,Z],[s*a,85.03,Z]],stone)
   if(mid)for(let s of [-1,1])g.cable(arc(i,s*a),arc(i+1,s*a),.128,cream)
   if(hi)row(0,2*a,26,x=>g.cable(arc(i,x),arc(i+1,x),.038,'7b9180'))
  }
  // Authorized 1947 assumption based on the Commerce postcard.
  box(0,85.576,-3.037,w*.853,1.857,.373,'3d514e')
  for(let j=-6;j<=6;j++)box(w*.067*j,84.987,-3.856,.113,2.762,1.663,iron)
  blockLetters('SANTA FE BUILDING',0,85.583,-2.789,w*.819,1.208,.164,ivory)
  for(let v of [84.634,86.513])box(0,v,-3.058,w*.865,.084,.501,bronze)














 }
 // No. 2 has separate suspended panels over the Jackson entrance and
 // Wood docks. No. 4 has two open east drives. Never close an edge below lo.
 function freight(w,lo,north,xRoot){
  const floor=four?4.57:two?4.45:4.52,attic=four?1.067:two?1.72:1.06
  const n=four?(w>24?4:1):two?(north?(lo>4?2:3):Math.round(w/4.13)):7
  const upper=H-attic,step=(upper-floor)/(r.n-1)
  if(w<2){
   face(0,(H+lo)/2,0,w,H-lo,stone)
   if(mid)box(0,(upper+lo)/2,.034,w*.55,upper-lo,.105,cream)
   band(w,H-.156,.15)
   return
  }
  face(0,(floor+H)/2,0,w,H-floor,stone)
  row(0,w,n,(x,d,k)=>{
   if(lo<.25){
    const a=d*(four?.68:.762),pier=(d-a)/2,entry=four&&k===0
    for(let s of [-1,1]){
     const u=x+s*(a+pier)*.5
     box(u,(floor+.12)/2,-.184,pier,floor-.12,.368,stone)
     box(u,.462,.019,pier,.647,.115,base)
     if(hi)for(let j=0;j<19;j++)face(u,.968+j*.183,.009,pier,.018,'b29979')
    }
    if(four&&!entry){
     archway(x,2.264,a/2,.222,.55,iron,false)
     box(x,2.264+a/2+(floor-2.264-a/2)*.5,-.071,a,floor-2.264-a/2,.142,stone)
     if(mid)for(let j=1;j<10;j++)face(x,.182+.218*j,-.488,a-.112,.022,iron)
    }else{
     const sill=entry?.153:two?.817:.92
     if(!entry)box(x,(sill+.13)/2,-.043,a,sill-.13,.086,stone)
     portal(x,a,sill,floor-sill,entry?.731:.252,entry,iron)
     if(mid&&!entry)for(let y of [1.78,2.409,3.036])face(x,y,-.187,a,.041,iron)
     if(entry){
      box(x,3.188,.061,a+.27,.31,.368,cream)
      for(let s of [-1,1])box(x+s*(a/2+.18),1.596,.052,.31,2.87,.287,cream)
     }
    }
   }
   const light=d*(four?.67:two?.818:.759)
   for(let i=0;i<r.n-1;i++){
    let y=floor+(i+.51)*step,h=step*(four?.619:.725)
    if(four||two){
     let ct=four?(n===4?(k===1?2:3):(xRoot<520?2:3)):north&&n===3&&((xRoot<481&&k===2)||(xRoot>489.9&&k===0))?2:3
     row(x,light,ct,(t,p)=>sash(t,y,p*.811,h,four?3:2,four?5:3,i<2||i===6))
     if(mid)box(x,y-h/2-.139,.072,light+.15,.143,.178,cream)
    }else{
     sash(x,y,light,h,mid?6:1,4,i<3)
     if(mid)for(let s of [-1,1])box(x+s*light/6,y,.063,.109,h,.129,stone)
     if(hi)box(x,y+h/2+.108,.088,light+.21,.174,.238,cream)
    }
   }
   for(let s of [-1,1]){
    let u=x+s*d*.461
    bar(u,(upper+floor)/2,.061,d*.078,upper-floor,.164,stone)
    if(mid)box(u,upper-.218,.102,d*.078,.457,.246,cream)
    if(hi){
     box(u,upper-.6,.142,.128,.276,.319,clay)
     for(let j=0;j<2;j++)face(u+s*.07*(2*j-1),upper-.258,.236,.048,.258,shadow)
    }
   }
   if(two)row(x,d*.836,north&&n===3&&((xRoot<481&&k===2)||(xRoot>489.9&&k===0))?2:3,(u,p)=>sash(u,H-1.01,p*.704,.759,2,1,false))
   if(hi)row(x,d*.814,4,(u,p)=>box(u,upper-.015,.157,p*.39,.196,.354,cream))
  })
  band(w,H-.143,.19)
  band(w,upper+.119,.26)
  if(two&&north&&lo>4){
   // Retain the full 4.45 m opening, with a return above the recessed lobby.
   box(0,4.714,.66,w+.17,.254,1.523,iron)
   if(mid)for(let i of [-1,1])g.cable([i*w*.36,5.612,-.093],[i*w*.36,4.838,-1.376],.052,iron)
  }else if(lo<.2)band(w,floor+.108,.265)
 }
 function mainStreet(w){
  const rise=life?4.454:4.343,wall=life?'ded3b9':'d8c9ae'
  const door=2.17,width=(w-door)/2
  face(0,(rise+H)/2,0,w,H-rise,wall)
  if(life){
   // D15 section 8, p.62. Gray granite, four separate shop windows
   // and a central door. Restrained 1937 profile replaces early cornice.
   const granite='817e75',jamb=.292,step=w/5
   row(0,w,5,(x,d,k)=>{
    for(let s of [-1,1]){
     const u=x+s*(d-jamb)/2
     box(u,(rise+.14)/2,-.102,jamb,rise-.14,.204,granite)
     if(hi)for(let j=1;j<5;j++)face(u,j*.87,.012,jamb,.017,'55544d')
    }
    const a=d-2*jamb,b=k===2?.157:.538
    if(k!==2)box(x,.338,-.093,a,.404,.186,base)
    portal(x,a,b,3.522-b,k===2?1.031:.264,k===2,bronze)
    box(x,(rise+3.522)/2,-.081,a,rise-3.522,.162,granite)
   box(x,3.581,.073,d-.022,.144,.217,shadow)
   if(mid)for(const s of [-1,1])box(x+s*(a*.5+.024),1.829,.081,.127,3.381,.339,bronze)
   if(k===2){
    box(x,3.479,.687,a+.242,.169,1.494,bronze)
    box(x,3.573,1.424,a+.312,.107,.169,cream)
   }
    if(mid)box(x,3.54,.039,a+.092,.089,.127,brass)
   })
   const pitch=(H-5.53)/7
   for(let j=0;j<7;j++){
    const y=rise+(j+.5)*pitch
    if(mid)for(let yy of [y-pitch*.497,y-1.074,y+1.074])face(0,yy,.009,w,.016,'b8ab94')
    row(0,w,5,(x,d)=>{
     for(let side of [-1,1]){
      const a=x+side*.557
      sash(a,y,.943,2.031,1,2,false)
       for(let s of [-1,1])box(a+s*.554,y,.107,.109,2.104,.232,stone)
       box(a,y+1.127,.108,1.173,.153,.264,stone)
       if(mid)box(a,y-1.107,.161,1.17,.084,.342,shadow)
      if(mid){
       for(let m of [-1,1])box(a+m*.492,y,.076,.064,2.104,.176,stone)
       box(a,y-1.047,.088,1.111,.094,.205,cream)
       if(hi){
        box(a,y+1.043,.065,1.077,.065,.16,stone)
        box(a,y,.068,.925,.067,.095,base)
       }
      }
     }
     if(hi)for(let m of [-1,1])face(x+m*d*.387,y,.013,.013,pitch,shadow)
    })
   }
   box(0,3.582,.43,step+.161,.161,1.061,base)
   box(0,3.618,.946,step+.184,.068,.065,brass)
   band(w,H-.119,.292)
   band(w,H-.537,.384)
   box(0,H-.325,.199,w+.073,.181,.287,stone)
   if(mid)row(0,w,5,(x,d)=>{
    face(x,H-.694,.013,d*.662,.371,'bcae94')
    face(x,H-.695,.024,d*.626,.321,stone)
    if(hi)for(let j=-2;j<=2;j++)face(x+j*.181,H-.712,.037,.05,.218-.045*Math.abs(j),shadow)
   })
   return
  }
  portal(0,door,.16,3.227,1.335,true)
  box(0,(rise+3.387)/2,-.108,door,rise-3.387,.216,wall)
  for(let s of [-1,1]){
   const x=s*(door+width)*.5
   for(let a of [-1,1]){
    const p=x+a*(width-.517)/2
    box(p,(rise+.14)/2,-.16,.517,rise-.14,.32,wall)
    box(p,.467,.038,.518,.624,.138,base)
    if(mid)box(p,2.218,.061,.237,2.913,.166,bronze)
    if(hi)for(let u=-2;u<=2;u++)box(p+u*.044,2.191,.142,.022,2.741,.045,brass)
   }
   const a=width-1.034
   box(x,.373,-.056,a,.471,.112,base)
   portal(x,a,.607,2.806,.342,false,brass)
   box(x,(rise+3.413)/2,-.051,a,rise-3.413,.102,wall)
   if(mid){
    box(x,.609,.04,a+.118,.112,.215,bronze)
    if(hi){
     row(x,a,4,(u,p)=>box(u,3.282,-.108,.278,.079,.221,cream))
     row(x,a,5,(u,p)=>face(u,1.316,-.189,p-.024,.048,bronze))
    }
   }
  }
  band(w,rise-.077,.281)
  {
   // D510 reports a new Linz face in 1940. The exact display and metal
   // profiles remain estimates, without the later enlarged store.
   const span=w-1.534
   box(0,3.486,.384,w-.347,.207,.943,bronze)
   box(0,3.594,.833,w-.277,.077,.089,brass)
   face(0,6.222,.016,span,2.768,base)
   row(0,span,5,(x,d,k)=>{
    sash(x,6.277,d-.231,2.192,2,3)
    if(mid)for(let s of [-1,1])box(x+s*(d/2-.057),6.29,.117,.115,2.646,.264,bronze)
    if(hi)garland(x,8.249,.075,d*.66)
   })
   for(let y of [4.983,7.558,8.931])band(w,y,.225)
   for(let s of [-1,1]){
    box(s*(w/2-.331),6.522,.05,.46,4.111,.184,stone)
    if(mid)for(let i=0;i<3;i++)box(s*(w/2-.238-i*.1),6.523,.156,.037,3.883,.079,brass)
   }
   if(hi)for(let y of [3.744,4.113,8.533])box(0,y,.031,w-.152,.036,.093,bronze)
  }
 }
 // D203, section 7. The Harwood frontispiece and the tenth-floor
 // bridge only span the mouth of the court, leaving the well open.
 function rail(x,y,w,d){
  box(x,y,d/2,w,.16,d,cream)
  box(x,y+.737,d-.065,w,.135,.172,cream)
  row(x,w,mid?Math.ceil(w/.29):5,(u,p,i)=>{
   if(hi){
    g.pole(u,y+.067,-d+.062,.074,.32,stone,6,.109)
    g.pole(u,y+.387,-d+.062,.109,.311,cream,6,.05)
   }else box(u,y+.37,d-.062,.103,.634,.119,stone)
  })
 }
 function lobby(w){
  const radius=1.746,y=3.837,top=y+radius
  archway(0,y,radius,.305,.974,iron)
  box(0,(top+6.281)/2,-.135,2*radius,6.281-top,.27,stone)
  for(let s of [-1,1]){
   const p=w/2-radius
   box(s*(radius+p/2),3.203,-.246,p,6.154,.492,stone)
   for(let u of [2.061,2.671]){
    let x=s*u
    box(x,.502,.104,.559,.729,.331,base)
    box(x,3.123,.118,.419,4.615,.362,cream)
    if(mid){
     for(let j=-2;j<=2;j++)box(x+j*.073,3.095,.302,.038,4.323,.049,shadow)
     for(let h of [.913,5.304,5.866])box(x,h,.169,.546,.13,.443,ivory)
     g.pole(x,5.363,-.183,.204,.391,cream,8,.342)
     if(hi){
      for(let t of [-1,0,1])rosette(g,x+t*.147,5.682,-.49,.079)
      const a=x-s*.225
      g.pole(a,1,-.258,.079,4.241,stone,8)
      for(let k=0;k<22;k++)oblique(g,[a-.071,1.027+k*.187],[a+.071,1.153+k*.187],.041,ivory,-.34)
     }
    }
   }
  }
  for(let i=-1;i<=1;i++){
   box(i*1.156,3.706,.043,.937,1.427,.183,iron)
   face(i*1.156,3.706,.139,.83,1.313,reflect)
   if(mid)face(i*1.156,3.706,.158,.046,1.335,iron)
  }
  for(let i of [-1.5,-.5,.5,1.5])g.pole(i*1.1,2.864,-.121,.092,1.644,iron,8)
  box(0,2.655,.04,3.552,.542,.25,iron)
  if(mid)row(0,3.29,13,(x,p)=>{
   fan(g,x,2.659,-.173,.108,.16,bronze,8)
   fan(g,x,2.659,-.179,.075,.12,iron,8)
   if(hi)rosette(g,x,2.658,-.192,.059)
  })
  box(0,4.481,.062,3.312,.142,.26,iron)
  box(0,5.786,.213,.367,.571,.416,cream)
  if(hi)rosette(g,0,5.752,-.435,.148)
  face(0,7.191,0,w,1.799,stone)
  band(w,6.176,.481)
  // The survey roof at 8.09 m is retained behind the shallow screen.
  box(0,8.671,-.12,w,1.163,.242,stone)
  rail(0,6.362,w-.279,.588)
  for(let j=-1;j<=1;j++){
   let x=j*1.468
   face(x,7.549,.027,1.012,1.619,glass)
   fan(g,x,8.358,-.027,.506,.506,glass,12,0,PI)
   titcheArch(g,x,8.358,.506,.66,.221,.009,cream,mid?12:6)
   for(let s of [-1,1])g.pole(x+s*.585,6.697,-.114,.079,1.685,cream,6)
   if(mid)face(x,7.731,.048,.042,2.198,iron)
  }
  band(w,9.194,.336)
  fan(g,0,9.24,.062,.787,.672,cream,14,0,PI)
  if(mid)for(let j=1;j<12;j++)oblique(g,[0,9.254],[.68*cos(j*PI/12),9.254+.597*sin(j*PI/12)],.046,shadow,-.018)
  const b=25.971,t=29.72
  // Elliptical open arch with an actual soffit and rear face.
  const n=hi?30:16
  for(let j=0;j<n;j++){
   const p=(i,z)=>[w*.502*cos(i*PI/n),b+2.706*sin(i*PI/n),z]
   for(let z of [0,1.513]){
    let a=p(j,z),v=p(j+1,z)
    g.quad([a,v,[v[0],t,z],[a[0],t,z]],stone)
   }
   g.quad([p(j,0),p(j,1.513),p(j+1,1.513),p(j+1,0)],shadow)
  }
  for(let j=0;j<n;j++){
   const at=(i,r)=>[(w*.502+r)*cos(i*PI/n),b+(2.706+r)*sin(i*PI/n),-.146]
   g.quad([at(j,0),at(j+1,0),at(j+1,.23),at(j,.23)],cream)
   g.quad([at(j,0),at(j+1,0),[...at(j+1,0).slice(0,2),.006],[...at(j,0).slice(0,2),.006]],shadow)
  }
  for(let s of [-1,1]){
   for(let k=0;k<4;k++)box(s*(w/2-.046),b-.742+k*.222,-.523,.306+.096*k,.236,1.656,cream)
   if(mid)rosette(g,s*2.261,b+2.81,-.038,.262)
  }
  box(0,t,-.65,w,.207,1.801,cream)
  for(let i=-1;i<=1;i++){
   const x=i*w/3
   rail(x,t+.101,w/3,.26)
   box(x,t+2.176,-.562,w/3,.523,1.38,stone)
   if(hi)garland(x,t+2.291,.155,1.361)
  }
  for(let i of [-1.5,-.5,.5,1.5])box(i*(w-.29)/3,t+1.01,-.551,.284,2.026,1.36,cream)
  box(0,t+2.551,-.561,w,.203,1.571,cream)
  for(let s of [-1,1]){
   let x=s*2.173
   g.pole(x,t+2.626,.42,.177,.579,cream,10,.372)
   g.pole(x,t+3.205,.42,.373,.321,stone,10,.188)
   g.pole(x,t+3.526,.42,.264,.076,cream,10)
  }
 }
 function hotelFront(w){
  if(r.id==='B10-P16'&&Math.abs(g.origin.yaw)>1.3&&Math.abs(g.origin.yaw)<1.8){
   let c=(g.origin.z<116?1:-1)*2.63
   for(let j=0;j<12;j++){
    let y=4.52+j*3.15,s=j%2?1:-1
    box(c,y,.589,3.79,.129,1.383,iron)
    box(c,y+.94,1.19,3.742,.079,.094,iron)
    for(let k=0;k<=(hi?10:3);k++)box(c-1.726+3.452*k/(hi?10:3),y+.485,1.19,.038,.931,.035,iron)
    if(j<11){
     for(let d of [.417,1.017])g.cable([c-1.516*s,y,-d],[c+1.516*s,y+3.15,-d],.126,iron)
     for(let d of [.344,1.112])g.cable([c-1.516*s,y+.873,-d],[c+1.516*s,y+4.023,-d],.057,iron)
     if(hi)for(let i=1;i<=7;i++)box(c+3.032*s*(i/8-.5),y+3.15*i/8+.432,1.083,.048,.875,.057,iron)
     if(mid)for(let i=1;i<14;i++)box(c+3.032*s*(i/14-.5),y+3.15*i/14,.717,.244,.055,.66,iron)
    }
   }
  }
  row(0,w,4,(x,d,k)=>{
   const p=.312,a=d-2*p
   for(let s of [-1,1]){
    const u=x+s*(d-p)/2
    box(u,2.33,-.164,p,4.38,.328,stone)
    box(u,.465,.048,p,.644,.194,base)
    if(mid)for(let j=0;j<9;j++)face(u,.977+.351*j,.017,p,.027,shadow)
   }
   portal(x,a,.158,4.362,k===1?.64:.217,k===1,iron)
   face(x,25.12,0,d,41.2,stone)
   for(let j=0;j<13;j++){
    const y=6.039+j*3.15
    sash(x,y,1.444,1.917,2,2)
    if(j===0||j===10||j===12){
     for(let s of [-1,1])bar(x+s*.881,y,.107,.167,2.214,.24,cream)
     box(x,y+1.091,.107,2.012,.176,.312,cream)
     if(mid){
      box(x,y+1.119,.215,.282,.357,.163,ivory)
      garland(x,y+1.438,.091,1.388)
     }
    }
    if(j===12||j===10&&k>0&&k<3)rail(x,y-.987,2.14,.466)
   }
   if(hi)for(let j=1;j<10;j++)face(x,4.395+j*3.15,.018,1.898,.118,cream)
   if(mid)row(x,d,5,(a,p)=>box(a,41.464,.246,.216,.342,.536,cream))
   if(hi)rosette(g,x,44.999,-.097,.163)
  })
  for(let y of [4.532,7.79,35.91,39.056,41.829,45.472])band(w,y,y>41?.578:.307)
  for(let y of [29.721,32.277]){
   band(w,y,.387)
   if(mid)box(0,y-.204,.144,w,.102,.342,cream)
  }
  if(mid)row(0,w,4,(x,d,k)=>{
   for(let s of [-1,1]){
    box(x+s*(d/2-.159),38.709,.087,.274,5.426,.24,cream)
    if(hi)box(x+s*(d/2-.159),38.651,.218,.087,5.257,.049,shadow)
   }
  })
 }
 slab(g,r,H,'918474')
 if(r.y)slab(g,r,r.y,'796753')

 for(let [x,z,u,v,lo,top,street] of r.edges){
  const w=trimEdge(g,x,z,u,v)
  if(!street&&two&&top<6&&w>8&&z> -120&&Math.abs(g.origin.yaw)>2.8){
   for(let s of [-1,1]){
    const d=(w-2.952)/2
    box(s*(w-d)/2,(lo+top)/2,-.102,d,top-lo,.204,stone)
    sash(s*w*.32,2.25,w*.223,2.891,4,4)
   }
   portal(0,2.952,.159,top-.159,.473,true,iron)
  }else if(!street)service(w,lo,top,one&&x===r.p[1][0]&&z===r.p[1][1])
  else if(one)commerce(w)
  else if(hotel)r.id==='B10-P17'?lobby(w):hotelFront(w)
  else if(life||shop)mainStreet(w)
  else freight(w,lo,z> -130,x)
 }
 g.set()
 return true
}
