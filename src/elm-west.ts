// Survey 26 in projected metres. March 1947, Elm, Wood and Commerce.
function* buildElmWestLandmark(name,entries,level,study=false){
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
  const metal=name==='Construction'?sash:name==='Crowdus'?'574437':name==='Queen'?'16181a':bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  const reduced=(name==='Crowdus'||name==='Construction')&&s>11
  if(mid&&(!reduced||hi)||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,name==='Queen'?.084:name==='Construction'?.081:.048,spring-s))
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
 // Closed exterior ticket vestibule. Walls return to the recessed door line.
 const black='292624',ruby='962f26',lamp='ffe4a3',enamel='264649'
 function vestibule(w,H,a,d){
  const x=w/2,l=x-a/2,r=x+a/2
  for(const s of [l,r]){
   face(pos(s,.12,0),pos(s,H,0),pos(s,H,-d),pos(s,.12,-d),putty)
   ledge(s+(s===l?-.114:.114),.226,H/2,H,.085,iron)
  }
  face(pos(l,H,0),pos(r,H,0),pos(r,H,-d),pos(l,H,-d),cream,.72)
  face(pos(l,.13,0),pos(r,.13,0),pos(r,.13,-d),pos(l,.13,-d),grey)
  for(const s of [l/2,w-l/2])bay(s,l,.12,H,l-.62,.62,H-.31,black,.28,'shop',1)
  if(mid)times(10,i=>trim(x,.136,-i*d/10,a,.008,.025,stone))
  times(4,i=>{
   const u=l+a*(i+.5)/4
   trim(u,H-.062,-.39,a/4-.17,.123,.19,lamp,1,true)
   if(hi)times(4,j=>trim(u+(j-1.5)*a/16,.137,0,.021,.01,d,black))
  })
  const backA=pos(l,0,-d),backB=pos(r,0,-d),left=pos(0,0,0),right=pos(w,0,0)
  wall([backA[0],backA[2]],[backB[0],backB[2]])
  times(4,i=>bay((i+.5)*a/4,a/4,.12,H,a/4-.14,.14,H-.29,bronze,.11,'door',1))
  wall([left[0],left[2]],[right[0],right[2]])
  // Ticket window and two cheek panels under the shelter.
  trim(x,.664,-.09,1.22,1.073,d-.09,black,1,true)
  trim(x,1.877,-.119,1.134,1.36,d-.119,glass,1,true)
  for(const y of [1.161,2.567])trim(x,y,.026,1.38,.124,d+.03,bronze,1,true)
  for(const q of [-1,1])trim(x+q*.542,1.86,-.051,.061,1.35,.075,gold,1,true)
  if(mid){loop(x,1.638,-.093,.127,.127,.026,gold)
   times(8,i=>trim(x+(i-3.5)*.14,.688,-.066,.027,.81,.038,bronze))
  }
 }
 function theater(w,j,t,queen){
  if(j!==0){
   const side=queen&&j===3
   if(side){
    strip(w,.12,t,buff)
    const a=w/3
    for(const x of [.22,a,2*a,w-.22])ledge(x,.441,t/2,t-.12,.101,putty)
    for(const y of [4.11,11.34,t-.21])course(w,y,.187,.176,stone)
    for(const [i,k] of ['QUEEN','THEATRE'].entries())m.title(k,w-5.81,9.878-i*2.092,.137,9.826,1.413,cream,{Q:'100105165665615010 3356'})
   }else if(!queen&&j===2){
    const a=w/3
    for(let i=0;i<3;i++){
     if(i===1)panel(w/2,-a/2,a/2,.12,t,0,brick)
     else bay((i+.5)*a,a,.12,t,2.131,.13,2.95,brick,.31,'door',1)
    }
    course(w,t-.123,.246,.14,buff)
   }else strip(w,.12,t,clay)
   return
  }
  const x=w/2
  if(!queen){
   // Broad Capitol arch with a dished soffit, five recessed bays, and rising script line.
   m.illuminate(lamp,'f7432b','5fddff')
   const R=4.472,Y=4.166
   vestibule(w,Y,8.944,1.69)
   for(const f of [-1,1]){
    const u=x+f*(x+R)/2
    panel(u,-(x-R)/2,(x-R)/2,Y,t,0,clay)
    for(let i=0;i<4;i++){
     const L=x+f*(R+.421+i*.252),U=x+f*(x-.376-i*.177)
     const h=9.113+i*.252
     if(i<2){ledge(U,.089,(Y+h)/2,h-Y,.175,lamp);ledge((L+U)/2,Math.abs(U-L),h,.084,.177,lamp)}
    }
    loop(u,7.067,.14,.71,.71,.116,lamp,0,2*PI,mid?28:14,.14)
    loop(u,7.067,.065,.566,.566,0,bronze)
    ledge(x+f*(x-.167),.194,6.229,8.33,.193,ruby)
    loop(x+f*(x-.213),10.524,.195,.213,.213,.063,cream)
   }
   const N=hi?64:mid?32:16
   times(N,i=>{
    const at=(k,d)=>[x+R*cos(PI*k/N),Y+R*sin(PI*k/N),d]
    const A=at(i,0),B=at(i+1,0)
    face(pos(...A),pos(...B),pos(B[0],t,0),pos(A[0],t,0),clay)
    face(pos(...A),pos(...B),pos(...at(i+1,-1.68)),pos(...at(i,-1.68)),putty,.86)
    face(pos(...at(i,-1.68)),pos(...at(i+1,-1.68)),pos(x,Y,-1.68),null,buff)
   })
   for(const f of [0,1,2])loop(x,Y,.177-f*.043,R+.304-f*.15,R+.304-f*.15,.106,f===1?'f7432b':f===2?'5fddff':lamp,0,PI,N,.19)
   // F037 gives the count. F031 still shows round vents over paired lights.
   // Keep the arcade on the existing back plane inside the large arch.
   const spring=5.42,steps=hi?24:mid?16:8
   for(let i=-2;i<=2;i++){
    const u=x+i*1.72
    rect(u,(spring+Y)/2,-1.63,1.54,spring-Y,sand,.72)
    loop(u,spring,-1.63,.77,.77,0,sand,0,PI,steps)
    loop(u,spring,-1.52,.85,.85,.08,cream,0,PI,steps,.15)
    for(const f of [-1,1]){
     trim(u+.81*f,(spring+Y)/2,-1.52,.08,spring-Y,.15,cream)
     rect(u+.204*f,4.69,-1.59,.348,.99,bronze)
     if(hi)rect(u+.204*f,4.98,-1.56,.348,.04,putty)
    }
    loop(u,5.56,-1.59,.17,.17,0,bronze,0,2*PI,steps)
    if(mid)loop(u,5.56,-1.55,.216,.216,.046,putty,0,2*PI,steps,.1)
   }
   for(const q of [-1,1])line(x+q*6.793,9.944,x,10.556,.128,.086,lamp)
   for(const [i,c] of Array.from('CAPITOL').entries()){
    const u=(i-3)*1.066,v=9.737-.088*u*u
    m.title(c,x+u,v,.154,1.037,1.391,lamp)
   }
   course(w,11.164,.264,.303,buff)
   course(w,11.679,.55,.256,putty)
   if(mid)times(38,i=>ledge(w*(i+.5)/38,.097,11.697,.46,.296,cream))
   course(w,t-.102,.204,.345,stone)
   // Mapped cooling apparatus. Dimensions are inferred.
   trim(x,t+.623,-22,3.1,1.253,3.2,grey,1,true)
   if(mid)times(7,i=>trim(x,t+.146+i*.153,-21.938,2.937,.05,.102,iron))
  }else{
   vestibule(w,3.759,6.781,1.64)
   const a=w/3
   times(3,i=>{
    const u=a*(i+.5)
    bay(u,a,3.759,10.651,a-.772,5.16,9.462,buff,.318,'arch',1)
    for(const f of [-1,1]){
     const k=u+f*(a-.49)/2
     ledge(k,.293,6.93,5.9,.159,putty)
     for(const y of [4.812,7.634,9.88])ledge(k,.446,y,.222,.224,stone)
     if(hi)for(const t of [-1,1])trim(k+t*.103,6.22,.196,.049,2.45,.059,cream)
    }
    if(mid)times(13,k=>{
     const angle=PI*(k+.5)/13,r=(a-.33)/2
     line(u+r*cos(angle),7.58+r*sin(angle),u+(r+.14)*cos(angle),7.58+(r+.14)*sin(angle),.173,.097,stone)
    })
   })
   strip(w,10.651,t,buff);course(w,10.591,.34,.45,putty)
   if(mid)times(33,i=>ledge(w*(i+.5)/33,.191,10.296,.259,.293,stone))
   for(const y of [9.955,11.123,t-.16])course(w,y,.219,.261,stone)
   // Semicircular projection on sheet 9. The central fascia stays flat for the letters.
   // Separate straight-canopy study to expose the depth uncertainty.
   const R=3.29,div=hi?40:mid?20:10
   const depth=u=>study?2.82:.61+Math.sqrt(Math.max(0,R*R-u*u))*.71
   const D=depth(2.47)
   function ribbon(u,v,d,e){
    const at=(a,y,z)=>pos(x+a,y,z)
    for(const [l,h,c]of [[3.513,3.657,iron],[3.657,3.741,lamp],[3.741,4.81,'59473c'],[4.81,4.905,lamp]]){
     face(at(u,l,d),at(v,l,e),at(v,h,e),at(u,h,d),c)
    }
    for(const y of [3.513,4.905])face(at(u,y,-.02),at(v,y,-.02),at(v,y,e),at(u,y,d),y===3.513?putty:iron)
    if(mid)trim(x+(u+v)/2,3.49,(d+e)/2-.141,.083,.057,.079,lamp,1,true)
   }
   const edge=w/2-.099
   for(const q of [-1,1]){
    const u=q*edge,d=depth(u)
    face(pos(x+u,3.513,0),pos(x+u,3.513,d),pos(x+u,4.905,d),pos(x+u,4.905,0),iron)
    for(let i=0;i<div/2;i++){
     const t=2.47+(edge-2.47)*i*2/div,z=2.47+(edge-2.47)*(i+1)*2/div
     ribbon(q*t,q*z,depth(t),depth(z))
    }
   }
   times(16,i=>ribbon(-2.47+4.94*i/16,-2.47+4.94*(i+1)/16,D,D))
   m.title('QUEEN',x,4.317,D+.014,4.84,.679,cream,{Q:'100105165665615010 3356'})
   // F019 and wartime F015. Both faces share the centre of the projecting case.
   const centre=2.04,y0=8.434,a0=pos(x,0,0),a1=pos(x,0,2*centre)
   for(const y of [y0-.73,y0+.73])trim(x,y,3.58,.153,.133,3.68,iron,1,true)
   trim(x,y0,3.9,.249,1.86,3.72,enamel,1,true)
   for(const [A,B] of [[a1,a0],[a0,a1]]){
    wall([A[0],A[2]],[B[0],B[2]])
    for(const [i,k] of ['QUEEN','MOVING','PICTURES'].entries())m.title(k,centre,y0+(1-i)*.53,.144,[1.91,2.08,2.65][i],.402,cream,{Q:'100105165665615010 3356',V:'003660'})
    for(const y of [y0-.837,y0+.837])rect(centre,y,.148,3.52,.046,gold)
    for(const u of [centre-1.46,centre+1.46]){
     loop(u,y0,.148,.315,.315,.039,putty)
     loop(u,y0,.15,.078,.078,0,cream)
     if(mid)times(hi?10:6,i=>{
      const a=i*2*PI/(hi?10:6)
      line(u+.103*cos(a),y0+.103*sin(a),u+.247*cos(a),y0+.247*sin(a),.155,.035,putty)
     })
    }
   }
  }
 }

 function construction(w,j,t){
  const wood=j===2,akard=j===1
  if(j===0||j===3){strip(w,.12,t,clay);trimTop(w,t,stone);return}
  const n=wood?9:5,a=w/n
  times(n,i=>{
   const x=(i+.5)*a
   if(akard&&i===2||wood&&(i===1||i===6))retail(i*a,a,4.71,stone,.5,.92)
   else bay(x,a,.12,4.71,a-.705,.68,4.21,putty,.263,'shop',2)
   times(6,k=>{
    const b=4.71+k*(t-4.71)/6,h=b+(t-4.71)/6
    bay(x,a,b,h,a*.656,b+.647,h-.595,brick,.204,'sash',1)
    ledge(x,a*.711,b+.585,.134,.129,stone)
    if(mid){
     ledge(x,a*.711,h-.453,.258,.081,clay)
     trim(x,(b+h)/2,-.079,.106,h-b-1.21,.145,bronze,1,true)
     if(hi)times(19,q=>ledge(x+(q-9)*a*.035,.023,h-.453,.247,.092,buff))
    }
   })
  })
  times(n+1,i=>{
   const u=i===0?.244:i===n?w-.244:i*a
   ledge(u,.48,2.432,4.646,.214,putty)
   for(const y of [.469,4.357])ledge(u,.605,y,.537,.282,grey)
   ledge(u,.431,15.229,20.8,.114,clay)
   if(mid)for(const y of [4.988,22.848,25.73])ledge(u,.627,y,.366,.231,stone)
  })
  for(const y of [4.742,22.827,t-.853])course(w,y,.254,.28,stone)
  dentils(w,t-.604,4*n,.292);course(w,t-.315,.333,.369,putty);course(w,t-.081,.162,.43,stone)
 }
 function supply(id,w,j,b,t){
  const tower=id==='P07',lane=tower?j===1:id==='P06'?j===0:j===1
  const front=id==='P06'&&j===1,west=tower?j===3:j===2
  const n=w>22?7:w>13?5:2,a=w/n,H=21.946
  const color=west?'ab754f':lane||front?'e6ddce':'cbbeb0'
  if(b<1){
   times(n,i=>{
    const x=(i+.5)*a
    if(front&&i===3||lane&&tower&&i===2)retail(i*a,a,4.39,black,.5,.882)
    else if(front||lane)bay(x,a,.12,4.39,a-.713,.685,3.74,black,.201,'shop',1)
    else panel(x,-a/2,a/2,.12,4.39,0,color)
    times(5,k=>{
     const y=4.39+k*(H-4.39)/5
     bay(x,a,y,y+(H-4.39)/5,a*.653,y+.73,y+2.925,color,.198,'sash',1)
     if(mid)trim(x,y+1.818,-.093,.073,2.204,.134,iron,1,true)
    })
   })
   if(lane||front){
    if(front||tower){
     const width=w/2-Math.min(a*.43,2.08)/2
     for(const u of [width/2,w-width/2])ledge(u,width,.38,.515,.105,black)
    }else course(w,.38,.515,.105,black)
    course(w,4.362,.319,.133,stone)
    if(hi)times(5,i=>times(3,k=>ledge(w/2,w,.012+4.496+i*3.511+k*.23,.013,.009,edge)))
   }
   course(w,H-.18,.36,.167,stone)
  }
  if(!tower)return
  const step=(t-H)/8
  times(n,i=>{
   const x=(i+.5)*a
   times(8,k=>{
    const y=H+step*k
    bay(x,a,y,y+step,a*.688,y+.91,y+step-.772,'b28760',.249,'sash',1)
    if(mid){
     trim(x,y+step/2+.068,-.117,.084,step-1.664,.155,iron,1,true)
     ledge(x,a*.703,y+.822,.166,.094,buff)
    }
   })
  })
  if(!west)times(n+1,i=>{
   const u=i===0?.23:i===n?w-.23:a*i
   ledge(u,.452,(t+H)/2,t-H,.142,putty)
   if(hi)for(const q of [-1,1])ledge(u+q*.172,.062,(t+H)/2,t-H,.175,cream)
  })
  course(w,t-.213,.426,.224,stone)
  if(j===0)trim(w*.42,t+1.398,-5,5.068,2.798,4.71,grey,1,true)
 }
 function county(w,j,t){
  const front=j===0,n=front?4:j===2?4:3,a=w/n
  times(n,i=>{
   const x=(i+.5)*a
   if(front&&(i===1||i===2)||j===1&&i===1){
    bay(x,a,.12,3.882,1.856,.14,3.369,stone,.581,'door',1)
    ledge(x,2.451,3.583,.223,.256,putty)
    for(const q of [-1,1]){
     ledge(x+q*1.076,.222,1.894,3.255,.158,putty)
     if(mid)ledge(x+q*1.076,.343,.535,.657,.202,grey)
    }
   }else bay(x,a,.12,3.882,1.511,1.538,3.302,stone,.23,'sash',1)
   bay(x,a,3.882,t,1.529,4.956,7.11,stone,.244,'sash',1)
   if(mid)for(const y of [4.869,7.215])ledge(x,1.829,.01+y,.158,.125,putty)
   if(hi)for(const q of [-1,1])for(const [y,h] of [[2.449,1.576],[6.036,2.015]])trim(x+q*.356,y,-.161,.035,h,.091,bronze,1,true)
  })
  times(n,i=>{
   if(front&&(i===1||i===2)||j===1&&i===1){
    for(const q of [-1,1])ledge((i+.5)*a+q*(a+1.856)/4,(a-1.856)/2,.783,.18,.127,buff)
   }else ledge((i+.5)*a,a,.783,.18,.127,buff)
  })
  for(const [y,h,d] of [[3.88,.249,.159],[7.601,.278,.239],[t-.092,.184,.296]])course(w,y,h,d,buff)
  if(front||j===2)ledge(w/2,.37,4,7.761,.112,putty)
 }
 for(const r of entries){
  const id=r.id.split('-')[1],h=r.h
  mark(r.id)
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,'827a6c')
  }
  for(const [j,[x,z,u,v,b,t]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(name==='Queen'||name==='Capitol')theater(w,j,t,name==='Queen')
   if(name==='Construction')construction(w,j,t)
   if(name==='Crowdus')supply(id,w,j,b,t)
   if(name==='County')county(w,j,t)
   if(mid)yield null
  }
 }
 return m.finish()
}
