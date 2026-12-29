// March 1947 study. D08 sheets 2, 11 and 48. Unverified sash divisions are provisional.
function* buildSangerDistrict(name,entries,level){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,loop,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi}=m
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const brick='854934',clay='704334'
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
  // Occupancy is an illustration. Avoid exact shader comparisons at 2, 3 and 4.
  // Identical bay seeds on every tier keep panes together during detail swaps.
  const occupied=(Math.floor(x*17+s*13)%11+11)%11
  const hotel=name==='Savoy'&&kind==='shop'
  const active=door||hotel||kind==='shop'&&occupied<5
  const quiet=name==='Saddlery'||name==='WoodStore'||name==='Furniture'||name==='Motor'
  const light=s<1.2?(active?2.25:.125):(occupied<(quiet?2:4) ? .875 : .125)
  windowState(light)
  if(!mid&&kind==='sash'&&s>4.9){
   panel(x,-w/2,w/2,b,t,0,color)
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
  const metal='53493b'
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,.048,spring-s))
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
 const buff='c9b69c',grey='928777'
 function strip(w,b,t,c){panel(0,0,w,b,t,0,c)}
 function windowRow(w,b,t,n,c,frac=.58,bars=0,kind='sash'){
  const a=w/n
  times(n,i=>bay((i+.5)*a,a,b,t,a*frac,b+.19*(t-b),t-.15*(t-b),c,.18,kind,bars))
 }
 function trimTop(w,t,c){
  course(w,t-.127,.254,.16,c)
  if(mid)course(w,t-.49,.106,.103,c)
 }
 // Bridges across the shallow ledges at the head of each window group.
 function ledge(x,w,y,h,d,c=stone){trim(x,y,d,w,h,d+.018,c)}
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

 function roof(r,h,col='887d70'){
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,col)
  }
 }
  // D08 sheet 2 and city landmark packet, pages 128–131. The deck
 // planes register the split levels. The ramps remain outside the playable area.
 function garage(r){
  const [A,B,C,D]=r.p.map(pt),mixPt=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f)
  const at=(u,v,h)=>{const [x,z]=mixPt(mixPt(A,B,u),mixPt(D,C,u),v);return [x,h,z]}
  function slab(l,r,b,t,h,c){
   face(at(l,b,h),at(l,t,h),at(r,t,h),at(r,b,h),c)
   face(at(l,b,h-.16),at(r,b,h-.16),at(r,t,h-.16),at(l,t,h-.16),grey,.55)
   for(const [u,v,x,z] of [[l,b,r,b],[r,b,r,t],[r,t,l,t],[l,t,l,b]])
    face(at(u,v,h),at(x,z,h),at(x,z,h-.16),at(u,v,h-.16),c)
  }
  slab(0,1,0,1,.14,grey)
  for(let k=0;k<5;k++){
   const y=4.34+k*3
   slab(0,1,0,.5,y,'999288')
   slab(0,1,.5,1,y-1.5,'837d73')
  }
  // The raised deck needs a closed inner riser above the rear slab.
  face(at(0,.5,14.84),at(1,.5,14.84),at(1,.5,16.3),at(0,.5,16.3),clay)
  for(const v of [.24,.48,.74])for(const u of [.09,.31,.56,.82]){
   const [x,,z]=at(u,v,0)
   wall([x,z],[x+1,z]);const top=v>.5?14.84:16.34
   trim(0,(top+.14)/2,.23,.46,top-.14,.46,grey,1,true)
  }
  for(const [j,[x,z,u,v]]of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v])),h=r.h
   if(j===2){strip(w,.12,h-1.5,clay);trimTop(w,h-1.5,brick);continue}
   if(j===3){panel(0,0,w/2,.12,h-1.5,0,clay);panel(0,w/2,w,.12,h,0,clay);continue}
   // Raised center bay on Elm in the historic oblique. Exclude the modern shopfront.
   if(!j){
    const x=.4705*w
    trim(x,h+.21,.1,w*.127,.52,.43,brick,1,true)
    trim(x,h+.49,.16,w*.127+.14,.1,.54,stone,1,true)
    if(mid)for(const sign of [-1,1])trim(x+sign*1.24,h-.52,.172,.18,1.81,.21,stone)
   }
   // Perspective-adjusted pier axes, Elm and Austin. The north half
   // steps down with its deck. Historic clipping and later brickwork agree on this break.
   const spans=j?[.138,.216,.146,.146,.216,.138]:[.21,.212,.146,.216,.216]
   let l=0
   spans.forEach((f,i)=>{
    const d=f*w,a=l+d/2,b=j&&i>=3?2.84:4.34,cap=b+12.73
    const open=!j&&(i===1||i===3)||j&&(i===1||i===4)
    if(open){
     const width=Math.min(5,d-.8)
     panel(l,0,(d-width)/2,.12,b,0,brick)
     panel(l,(d+width)/2,d,.12,b,0,brick)
     panel(l,(d-width)/2,(d+width)/2,b-.37,b,0,grey)
     for(const sign of [-1,1])trim(a+sign*(width/2+.111),b/2,.045,.22,b-.12,.64,stone,1,true)
     trim(a,b-.27,.08,width+.52,.23,.7,stone,1,true)
    }else if(!j&&i===2)bay(a,d,.12,b,1.96,.13,3.65,brick,.59,'door')
    else bay(a,d,.12,b,d-.64,.62,b-.39,brick,.22,'shop',3)
    times(4,k=>{
     const y=b+3*k
     bay(a,d,y,y+3,d-.65,y+.48,y+2.53,brick,.25,'sash',hi?Math.round(d/.65):2)
     if(mid)for(let n=1;n<4;n++)rect(a,y+.48+2.05*n/4,-.205,d-.66,.038,iron)
    })
    panel(l,0,d,b+12,cap,0,brick)
    trim(a,cap-.074,.135,d,.148,.159,stone)
    if(mid)trim(a,cap-.79,.076,d,.09,.082,edge)
    if(hi){
     // Small inset lozenges in the later photo. Their 1947 date is inferred.
     for(const q of d>5?[-.24,.24]:[0]){
      const x=a+d*q,y=cap-.42
      face(pos(x-.123,y,.012),pos(x,y+.135,.012),pos(x+.123,y,.012),pos(x,y-.135,.012),buff)
     }
    }
    if(l>.01){
     trim(l,(cap+.12)/2,.113,.49,cap-.12,.15,brick)
     trim(l,1.56,.16,.62,2.88,.2,stone)
     trim(l,cap-.52,.161,.43,.88,.2,stone)
     if(hi){
      trim(l,cap-.51,.185,.163,.36,.03,clay)
      for(const sign of [-1,1])trim(l+sign*.168,cap-1,.177,.088,.44,.068,stone)
      trim(l,cap-.79,.187,.58,.095,.12,stone)
     }
    }
    l+=d
   })
   if(j){
    const x=w*.5
    face(pos(x,h,0),pos(x,h,-.26),pos(x,h-1.5,-.26),pos(x,h-1.5,0),brick)
   }
  }
 }
 function frontage(r,j,w,t){
  const hotel=r.id==='D7-P02',school=r.id==='D7-P04',mill=name==='Saddlery'
  const wood=name==='WoodStore',pacific=r.id==='A3E-P01',station=r.id==='A3E-P03'
  const c=hotel||school?'98604a':station?'bfa985':mill?'783e31':wood?'8f503a':brick
  const n=hotel?7:school?5:mill?(j===0?8:6):wood?(j===1?8:5):station?3:pacific?7:j===0?5:6
  const floors=school?2:r.n,h=hotel?5.06:school?4.73:wood?5.12:mill?4.73:4.54
  const d=w/n,door=hotel?3:school?1:mill?2:pacific?4:wood?1:0
  times(n,i=>{
   const a=(i+.5)*d,entry=i===door&&(hotel||school||j===0||pacific&&j===2||wood&&j===2)
   if(entry){
    bay(a,d,.12,h,Math.min(d-.53,2.49),.135,h-.58,c,.66,'door')
    ledge(a,d-.06,h-.35,.23,.245,stone)
    if(mid)for(const s of [-1,1])trim(a+s*(d-.32)/2,h/2,.16,.21,h-.28,.19,stone)
   }else if(!hotel&&!school&&((wood&&j===1&&[1,3,6].includes(i))||(wood&&j===2&&i===3)||(station&&i===1)||(pacific&&j===2&&i%3===0)||(mill&&j===8&&i===3)))
    service(i*d,d,h,c,d-.65,Math.min(3.62,h-.64))
   else bay(a,d,.12,h,d-(hotel?.57:.77),hotel?.72:1.01,h-.62,c,.23,hotel?'shop':'sash',hi?3:1)
   if(hi&&!entry){
    for(const side of [-1,1])for(let q=0;q<6;q++)
     rect(a+side*(d/2-.089),.44+.58*q,.004,.156,.018,'ab8470')
   }
   const step=(t-h)/(floors-1)
   times(floors-1,k=>{
    const b=h+k*step,upper=b+step
    const count=hotel||school||station?1:2
    times(count,q=>{
     const cell=d/count,xx=i*d+(q+.5)*cell,width=cell*(hotel?.53:mill?.71:.68)
     const s=b+.21*step,e=upper-.205*step
     bay(xx,cell,b,upper,width,s,e,c,.183,'sash',hotel?0:1)
     if((mid&&s<11)||hi){
      rect(xx,(s+e)/2,-.128,width,.055,bronze)
      if(hi&&!hotel)for(let l of [.25,.75])rect(xx,s+(e-s)*l,-.135,width,.035,bronze)
     }
     if(hi)ledge(xx,width+.21,e+.108,.181,.046,hotel?buff:clay)
    })
   })
   if(i&&(!hotel||i===2||i===5)){
    const x=i*d
    trim(x,t/2,.119,.27,t-.26,.14,c)
    if(mid){
     trim(x,.5,.153,.39,.72,.178,grey)
     trim(x,h-.18,.155,.39,.22,.18,edge)
     if(hi)trim(x,t-.69,.153,.405,.28,.17,c)
    }
   }
  })
  if(wood&&j===1){
   // The rail frontage is a series of receiving doors. Closed shutters stay behind the brick face.
   for(const bayIndex of [1,3,6]){
    const x=(bayIndex+.5)*d
    ledge(x,d-.52,.21,.18,.134,grey)
    if(mid)for(const side of [-1,1])trim(x+side*(d-.55)/2,.72,.129,.12,1.18,.15,iron)
   }
  }
  // Explicit base courses and recessed horizontal joints on the shop piers.
  if(mid)for(let i=1;i<n;i++)trim(i*d,.33,.176,.43,.39,.19,deep)
  course(w,h-.045,.23,.171,hotel?stone:edge)
  if(hotel)course(w,t-3.91,.175,.145,buff)
  trimTop(w,t,hotel?stone:c)
 }
 for(const r of entries){
  mark(r.id)
  if(name==='Motor')garage(r)
  else{
   roof(r,r.h)
   for(const [j,[x,z,u,v,b,t,street]]of r.edges.entries()){
    const w=wall(pt([x,z]),pt([u,v]))
    if(street)frontage(r,j,w,t)
    else{
     // Include party walls down to grade, even where the base survey culled a shared strip.
     if(r.id==='D7-P03'&&j===0){
      strip(w,.12,b,brick);windowRow(w,b,t,5,brick,.52,1)
     }else if(r.id==='D7-P02'&&[5,7].includes(j)){
      strip(w,.12,5.06,brick)
      times(4,k=>windowRow(w,5.06+k*3.9165,5.06+(k+1)*3.9165,5,brick,.45))
     }else strip(w,.12,t,clay)
    }
   }
   if(r.id==='D7-P04'){
    const w=wall(pt(r.p[2]),pt(r.p[3]));strip(w,.12,r.h,clay)
    // Close the lower wing when viewed separately.
   }
  }
  yield null
 }
 return m.finish()
}
