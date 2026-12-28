// Survey 26. Work in projected metres so circular shafts remain round.
function* buildWoodLandmark(name,entries,level){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,line,loop,lathe,bulb,course,mark,windowState,
        stone,pale,edge,sand,deep,iron,bronze,gold,glass,mid,hi,rings}=m
 const {scroll,fan,segment}=streetCarving(m)
 const pt=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 const bus=name==='Wood',blu=name==='Bluitt',gas=name==='Gas',fed=name==='Reserve',church=name==='Church'
 const buff='bb895d',ash='e7d4b2',granite='6e7472',sash='3b3430',green='5a746d'
 const times=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const panel=(x,l,r,b,t,d,c)=>{if(r>l+.001&&t>b+.001)rect(x+(r+l)/2,(b+t)/2,d,r-l,t-b,c,1,c===buff||c==='975841'?-2:-1)}
 function dentils(w,y,d,n,c){
  if(mid)times(n,i=>trim(w*(i+.5)/n,y,d,w*.52/n,.145,d+.02,c))
 }
 function surround(x,b,t,w,d,c){
  for(const s of [-1,1])trim(x+s*(w+.105)/2,(b+t)/2,d,.105,t-b,d+.01,c)
  trim(x,t+.055,d,w+.22,.11,d+.01,c)
 }
 // Wall cells stop at jambs. Intrados, head, threshold and glass share an edge.
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',spring=arched?e-r:e
  panel(x,-w/2,-r,b,t,0,color);panel(x,r,w/2,b,t,0,color)
  panel(x,-r,r,b,s,0,color);panel(x,-r,r,e,t,0,color)
  const quad=(A,B,C,D,k)=>face(pos(...A),pos(...B),pos(...C),pos(...D),color,k)
  for(const u of [l,h])quad([u,s,0],[u,s,z],[u,spring,z],[u,spring,0],.69)
  quad([l,s,0],[h,s,0],[h,s,z],[l,s,z],.8)
  if(arched){
   const n=hi?24:mid?14:8
   times(n,i=>{
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+r*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.112,r+.15,r+.15,.135,pale,0,PI,n,.115)
   if(mid)times(7,i=>line(x,spring,x+r*cos((i+1)*PI/8),spring+r*sin((i+1)*PI/8),z+.019,.036,bronze))
  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal=blu||bus?sash:bronze
  windowState((Math.floor(x*17+s*13)%11+11)%11/11)
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>rect(u,y,z+.024,width,height,metal)
  if(mid||door||kind==='shop'){
   for(const u of [l+.033,h-.033])rail(u,(s+spring)/2,.066,spring-s)
   times(bars,i=>rail(l+2*r*(i+1)/(bars+1),(s+spring)/2,.048,spring-s))
   rail(x,door?Math.min(e-.18,s+2.34):kind==='shop'?e-.68:(spring+s)/2,2*r,.069)
  }
  if(door){
   surround(x,s,e,2*r,.11,gas?granite:stone)
   rail(x,s+.19,2*r,.38)
   if(mid)for(const u of [-1,1]){
    trim(x+u*.105,s+1.15,z+.095,.036,.49,.08,gold)
    trim(x+u*r*.5,s+1.88,z+.048,r-.08,.054,.05,metal)
   }
  }else if(mid||blu)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,blu?stone:color)
  if(hi){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop'&&bars!==5)times(5,i=>rail(l+r*(i+1)/3,e-.33,.03,.66))
  }
 }
 function grid(w,b,t,count,n,c,ratio=.6){
  const step=w/count,dy=(t-b)/n
  times(n,j=>times(count,i=>{
   const y=b+j*dy
   bay((i+.5)*step,step,y,y+dy,ratio*step,y+.18*dy,y+.83*dy,c,mid?.175:.073,'sash',fed||gas?0:1)
  }))
 }
 function column(x,d,y,h,r,corinthian){
  trim(x,y+.16,d+1.32*r,2.64*r,.32,2.64*r,edge,1,true)
  const profile=[[.32,1.22*r],[.43,1.22*r],[.51,r],[h-1,r*.84],[h-.88,r*.98],[h-.27,1.23*r],[h-.18,1.37*r],[h-.15,0]]
  if(mid)profile.splice(2,0,[.46,r*1.14],[.49,r*1.19])
  lathe(x,y,d,profile,ash,hi?32:mid?18:10)
  trim(x,y+h-.092,d+1.45*r,r*2.9,.19,r*2.9,pale,1,true)
  if(mid){
   for(const v of [.59,h-1.06,h-.91])lathe(x,y+v,d,[[0,r*(v<1?1.04:.91)],[.046,r*(v<1?1.09:.95)],[.085,r*(v<1?.99:.84)]],pale)
   if(corinthian)times(hi?16:8,i=>{
    const a=i*2*PI/(hi?16:8)
    segment([x+r*.84*cos(a),y+h-.89,d+r*.84*sin(a)],[x+r*1.22*cos(a),y+h-.38,d+r*1.22*sin(a)],.05,.113,pale,6)
   })
   if(hi&&corinthian)for(const s of [-1,1])scroll(x+s*r*.91,y+h-.355,d+r*1.17,.145,s)
  }
 }
 function tympanum(x,y,d,w,rise,back){
  const l=x-w/2,r=x+w/2
  const a=pos(l,y,d),b=pos(r,y,d),c=pos(x,y+rise,d),A=pos(l,y,back),B=pos(r,y,back),C=pos(x,y+rise,back)
  face(a,b,c,null,stone);face(A,B,C,null,stone);face(a,A,C,c,edge);face(b,B,C,c,edge);face(a,b,B,A,edge)
  for(const u of [l,r])line(u,y,x,y+rise,d+.015,.14,pale)
 }
 // D255, section 7. East stair and west threshold, no modeled basement.
 function commerce(w){
  const a=w*.255,b=w-2*a
  for(const side of [-1,1]){
   const x=w/2+side*(w-a)/2-side*.213
   const sw=a-.426
   panel(side<0?0:w-.426,0,.426,.12,3.51,0,buff)
   bay(x,sw,.12,3.51,1.125,.157,2.68,sash,.837,'door',0)
   trim(x,.136,-.393,1.13,.042,.895,edge,1,true)
   if(mid)for(const s of [-1,1])trim(x+s*.585,1.447,.038,.063,2.595,.11,sash)


   bay(w/2+side*b/4,b/2,.12,3.51,b/2-.13,.5,2.64,sash,.21,'shop',2)
  }
  times(3,i=>{let u=i===1?b:a,x=[a/2+.213,w/2,w-a/2-.213][i];if(i!==1){u-=.426;panel(i===0?0:w-.426,0,.426,3.51,5.32,0,buff)}bay(x,u,3.51,5.32,u-.225,3.65,5.08,sash,.18,'shop',5)
   if(mid)line(x-u/2+.075,4.08,x+u/2-.075,4.08,-.145,.039,sash)})
  course(w,5.39,.15,.19,stone)
  let left=0
  ;[.314,.186,.186,.314].forEach((f,i)=>{const u=f*w;bay(left+u/2+(i===0?.24:i===3?-.24:0),u-(i===0||i===3?.48:0),5.46,10.668,1.22,6.35,8.93,buff,.23,'sash',0);left+=u})
  for(const s of [0,w-.48])panel(s,0,.48,5.46,10.668,0,buff)
  course(w,6.24,.17,.18,stone);dentils(w,6.05,.142,32,buff)
  for(const x of [.235,w-.235]){
   trim(x,2.94,.14,.47,5.62,.17,stone);trim(x,.56,.22,.55,.86,.23,edge)
   for(const y of [5.21,5.38,5.57])trim(x,y,.235,.62,.09,.24,pale)
  }
  trim(w/2,10.91,.045,w*.418,.50,.40,buff,1,true)
  for(const x of [.24,w*.3,w*.7,w-.24]){
   const t=x>.5&&x<w-.5?11.26:10.83
   trim(x,(t+9.16)/2,.18,.45,t-9.16,.53,buff,1,true)
   trim(x,t,.21,.50,.104,.58,stone,1,true);bulb(x,t+.047,-.07,.238,.24,edge)
  }
  course(w,9.88,.11,.112,buff);dentils(w,9.72,.12,29,buff)
  if(hi)for(const y of [9.19,9.29,10.34,10.56])rect(w/2,y,.014,w,.026,deep)
 }
 function wood(w){
  const step=w/3
  times(3,i=>bay(step*(i+.5),step,.12,4.42,step-.46,i===1?.15:.45,3.66,'975841',i===1?1.04:.357,i===1?'door':'shop',i===1?1:3))
  grid(w,4.42,12.802,6,2,'975841',.65)
  course(w,4.26,.28,.17,edge);course(w,12.61,.23,.185,stone)
  for(let j=0;j<=3;j++)trim(j*step,2.2,.105,.21,4.1,.12,ash)
  trim(w/2,.141,-.492,step-.508,.044,1.055,stone,1,true)
  if(mid)for(const side of [-1,1])trim(w/2+side*(step-.31)/2,2.104,.112,.09,3.885,.143,bronze)
  if(mid)for(const y of [5.08,9.28,11.98])course(w,y,.086,.125,sand)
  if(hi)times(3,i=>times(7,k=>rect(step*(i+.5)+(k-3)*.42,3.99,.012,.365,.25,buff)))
 }
 function gasWall(id,j,w,b,t,street){
  const main=id==='P08'&&street,front=id==='P05'
  const shoulder=street&&(id==='P06'&&j===0||id==='P11')
  const n=main?7:shoulder?2:front?7:Math.max(1,Math.round(w/(street?1.48:2.25)))
  if(w<1.2){panel(0,0,w,b,t,0,ash);return}
  let start=b
  if(b<1&&street){
   const count=main?3:shoulder?1:front?3:Math.max(1,Math.round(w/3.22)),step=w/count
   times(count,i=>{
    const door=(main||front)&&i===Math.floor(count/2),x=(i+.5)*step
    bay(x,step,b,5.08,door?2.18:step*.706,door?.15:.56,4.07,door?granite:"949997",door?.79:.24,door?'door':'shop',door?1:2)
    if(door){
     for(let k=0;k<4;k++)surround(x,.15,4.076+k*.077,2.189+k*.192,.185-.046*k,[iron,'798284','596263','909797'][k])
     trim(x,4.627,.087,3.055,.595,.128,'565f61')
     trim(x,4.625,.116,2.23,.493,.061,'afb1a4')
     if(main){
       m.title('LONE STAR GAS CO.',x,4.728,.128,2.091,.123,'374145',{'.':'4666'})
       m.title('BUILDING',x,4.54,.128,1.507,.147,'374145')
     }
     for(const s of [-1,1]){
      let u=x+s*Math.min(1.84,step*.446)
      trim(u,3.918,.291,.062,.998,.343,iron,1,true)
      trim(u,4.087,.349,.703,.075,.383,iron,1,true)
      trim(u,4.087,.45,.078,.078,.67,iron,1,true)
      lathe(u,2.379,.43,[[0,.018],[.188,.088],[.278,.109],[.742,.137],[.881,.063],[1,.029],[1.701,.016]],iron,mid?12:6)
      lathe(u,2.637,.43,[[0,.111],[.388,.141],[.484,.136]],'ffca68',mid?12:6)
      if(mid){
       for(let j=0;j<=7;j++){
        let a=j*PI/4
        segment([u+.115*cos(a),2.62,.43+.115*sin(a)],[u+.15*cos(a),3.137,.43+.15*sin(a)],.019,.019,iron)
       }
       for(let y of [2.641,2.824,3.064,3.143])lathe(u,y,.43,[[0,.151],[.025,.151]],bronze,12)
       for(let k of [-1,1]){line(u,3.774,u+.293*k,4.09,.355,.049,iron);loop(u+.281*k,4.085,.361,.069,.069,.026,bronze)}
       const z=x+s*1.322
       fan(z,4.429,.156,.341,.369,7);loop(z,4.681,.184,.109,.109,.035,pale)
       trim(u,4.283,.225,.073,.26,.302,iron)
      }
     }
     for(const s of [-1,1]){
      const q=x+s*1.522
      trim(q,2.467,.081,.084,4.768,.119,'a4aba6')
      trim(q,4.644,.155,.099,.601,.135,'959f99')
      trim(x+s*1.2,4.041,.192,.145,.166,.18,'596562')
      if(mid)for(let j=0;j<4;j++)trim(q+s*(.087+.096*j),4.574,.036,.028,.68,.059,'737e7c')
     }
     if(mid){
       for(const y of [4.33,4.929])trim(x,y,.172,3.13,.071,.153,'a5ada4')
       for(let i=-4;i<=4;i++)trim(x+i*.223,3.317,-.492,.038,1.322,.239,iron)
       for(const y of [2.568,3.962])trim(x,y,-.453,2.189,.066,.361,bronze)
       for(const u of [-.106,.106])trim(x+u,1.219,-.482,.051,.661,.251,bronze)
       for(const u of [-1,1])trim(x+u*.995,1.371,-.529,.082,2.463,.355,iron)
     }
     times(9,j=>trim(x+(j-4)*.227,3.283,-.698,.038,1.527,.083,bronze))
     for(let y of [2.576,3.904])trim(x,y,-.68,2.16,.043,.106,bronze)
     if(hi)times(9,j=>loop(x+(j-4)*.227,2.681,-.438,.097,.094,.024,gold,0,2*PI,10))
     trim(x,1.35,-.512,.063,2.396,.258,iron)
     for(let s of [-1,1]){
      trim(x+s*.517,2.193,-.488,.961,.067,.326,bronze)
      trim(x+s*.518,.304,-.524,.976,.295,.264,'77664f')
      trim(x+s*.111,1.181,-.389,.034,.437,.242,'c59b61')
      if(mid)for(let h of [.979,1.391])trim(x+s*.111,h,-.381,.079,.048,.17,gold)
     }
     if(hi)for(let y of [1.22,2.288,3.381,4.461])for(let s of [-1,1])rect(x+s*(step/2+1.539)*.5,y,.008,Math.max(.05,step/2-1.539),.018,'525c5e')









    }
    else if(main||front){
      trim(x,4.091,.092,step*.736,.088,.136,'555b58')
      for(const s of [-1,1]){
       for(let k=0;k<4;k++){
        const a=x+s*(.22+.108*k)
        line(x,4.134,a,4.416-.059*k,.139,.053,'424c49')
        if(mid)line(a,4.416-.059*k,a+.093*s,4.197,.137,.032,bronze)
       }
      }
      trim(x,4.268,.177,.095,.359,.188,iron)
      if(mid)for(const y of [.672,2.46,4.566])for(const s of [-1,1])rect(x+s*step*.428,y,.012,step*.143,.018,'585f5c')
    }
   })
   course(w,5.02,.12,.135,stone);start=5.08
   if(mid)times(Math.floor(w/.43),i=>{const x=i*.43;if((main||front)&&Math.abs(x+.215-w/2)<1.64)return;line(x,4.87,x+.215,4.72,.018,.043,edge);line(x+.215,4.72,x+.43,4.87,.018,.043,edge)})
  }
  const top=t-.65,rows=Math.max(1,Math.round((top-start)/3.65)),dy=(top-start)/rows
  let factors=main?[1.13,1.25,1.18,1,1.18,1.25,1.13]:Array(n).fill(1)
  const unit=w/factors.reduce((a,b)=>a+b,0)
  let left=0
  factors.forEach(f=>{
   const a=unit*f,x=left+a/2
   times(rows,k=>{
    const y=start+k*dy
    if(!street&&!mid){
     rect(x,y+dy/2,0,a,dy,ash);rect(x,y+dy/2,.012,unit*.66,dy*.68,glass)
    }else bay(x,a,y,y+dy,Math.min(unit*.735,1.37),y+.135*dy,y+.814*dy,ash,.145,'sash',0)
    if(street&&k<rows-1){
     trim(x,y+dy,.044,unit*.8,dy*.27,.06,k===0?stone:edge)
     if(mid){
      const v=y+dy
      if(k===0)for(const s of [-1,1])line(x,v-.34,x+s*unit*.315,v+.17,.055,.056,pale)
      else times(4,j=>rect(x+(j-1.5)*unit*.165,v,.054,.045,dy*.234,pale))
      if(hi&&k<3){fan(x,v-.27,.064,.54,.54,5);trim(x,v,.071,.048,.61,.032,pale)}
      if(k===0){
        const g=Math.min(unit*.687,1.232)
        trim(x,v,.116,g,.867,.127,'d0bda2')
        trim(x,v,.14,g-.107,.766,.034,'ac9983')
        fan(x,v-.336,.159,g*.774,.582,9,pale)
        for(const f of [-1,1]){
         scroll(x+f*g*.221,v+.052,.175,.117,f,stone)
         trim(x+f*g*.403,v,.189,.037,.681,.064,stone)
         if(hi)for(let j=0;j<3;j++)line(x+f*.036,v-.308,x+f*(.142+j*.105),v+.207-j*.04,.188,.036,pale)
        }
        loop(x,v+.233,.181,.112,.112,.031,pale,0,PI*2,12)
      }
     }
    }
   })
   if(street||mid&&w>=3){
    const u=left+.06
    trim(u,(t+start)*.5,.098,.156,t-start,.105,ash)
    if(mid&&street)for(const s of [-1,1])trim(u+s*.08,(start+t)/2,.127,.036,t-start-.26,.055,pale)
   }
   left+=a
  })
  panel(0,0,w,top,t,0,ash)
  course(w,t-.11,.19,.17,pale)
  if(mid)course(w,t-.48,.081,.127,edge)
 }
 function bank(w,j){
  const port=j===5,akard=[3,7,9].includes(j)
  if(port){
   times(3,k=>{
    const x=w*(k+.5)/3
    bay(x,w/3,.12,5.05,2.76,k===1?.15:.79,4.81,stone,.32,k===1?'door':'shop',k===1?1:3)
    bay(x,w/3,5.05,18.94,2.76,5.13,17.64,stone,.32,'sash',3)
    if(mid){
     for(const y of [4.99,8.1,11.25,14.5])trim(x,y,-.173,2.78,.25,.15,bronze)
     if(hi)times(14,i=>rect(x+(i-6.5)*.18,10.84,-.261,.022,13.04,iron))
    }
   })
   panel(0,0,w,18.94,28.651,0,ash)
  }else if(akard){
   const at=j===3?w*.432:j===9?w*.54:0
   if(!at)panel(0,0,w,.12,28.651,0,ash)
   else{
    const span=3.02
    panel(0,0,at-span/2,.12,28.651,0,ash);panel(0,at+span/2,w,.12,28.651,0,ash)
    for(const [b,t] of [[.12,5.77],[5.77,12.75],[12.75,19.25],[19.25,23.95],[23.95,28.651]]){
     const s=b<1?.87:b+1.04
     bay(at,span,b,t,1.61,s,t-1.08,ash,.349,'sash',0)
     if(b===.12||mid)surround(at,s,t-1.08,1.78,.107,stone)
    }
    trim(at,5.12,.32,2.68,.30,.34,pale)
    for(let s of [-1,1]){
     trim(at+s*1.034,2.614,.27,.238,4.56,.292,pale)
     trim(at+s*1.034,.47,.359,.435,.607,.383,edge)
     trim(at+s*1.034,4.797,.346,.428,.258,.369,stone)
    }
    trim(at,5.358,.443,3.115,.178,.474,stone)
    if(mid)times(7,j=>trim(at+(j-3)*.211,2.775,-.249,.038,3.615,.081,bronze))
    if(mid)for(const y of [12.65,23.91]){trim(at,y,.047,1.83,1.15,.055,edge);fan(at,y-.49,.058,1.53,.92,7)}
   }
   if(hi)times(33,i=>rect(w/2,.87+.825*i,.004,w,.013,edge))
  }else if(w>3.3){
   const bays=j===2?16:Math.max(1,Math.round(w/3.11))
   if(!mid&&j!==2){
    panel(0,0,w,.12,28.651,0,ash)
    times(bays,i=>times(7,k=>rect(w*(i+.5)/bays,2.79+k*3.94,.025,w*.52/bays,2.17,glass)))
   }else{
    let x=0
    const widths=Array.from({length:bays},(_,i)=>j!==2?1:(i===0||i===15?1.34:(i%2?.98:1.08)))
    for(const width of widths){
     const a=width*w/widths.reduce((t,f)=>t+f)
     let v=x+a*.5
     const f=[.12,5.54,9.28,13.093,16.163,20.26,24.21,28.651]
     for(let k=0;k<7;k++){
      const bot=f[k],top=f[k+1],s=bot+(k===0?1.093:k===3?.77:.641)
      bay(v,a,bot,top,a*((v>a&&v<w-a)?(k===0?.57:.5):.368),s,top-(k===6?1.21:.66),ash,.241,'sash',0)
      if(mid)trim(v,s-.053,.091,a*.628,.102,.117,stone)
     }
     x+=a
    }

   }
   if(mid)times(bays,i=>trim((i+.03)*w/bays,9.33,.118,.164,6.66,.13,pale))
  }else panel(0,0,w,.12,28.651,0,ash)
  if(!port){
   for(const [y,h,d] of [[5.48,.19,.223],[19.221,.271,.37],[19.7,.197,.412],[20.216,.402,.663],[20.58,.291,.787],[27.735,.166,.299],[28.048,.209,.527],[28.373,.268,.758],[28.618,.132,.847]])course(w,y,h,d,pale)
   if(w>2.6){
    dentils(w,19.958,.512,Math.ceil(w/.364),stone)
    dentils(w,28.173,.611,Math.ceil(w/.432),stone)
    for(let x of [.412,w-.412])trim(x,14.404,.121,.807,28.553,.144,ash)
   }

  }
 }
 function bankEntry(r){
  const q=rings.P01.p,w=wall(q[5],q[6])
  for(const v of r.columns){
   const [x,z]=pt(v),a=q[5],b=q[6]
   column(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/w,((x-a[0])*(b[1]-a[1])-(z-a[1])*(b[0]-a[0]))/w,.15,18.73,.677,false)
  }
  const x=w/2
  trim(x,23.765,2.69,w+.21,9.79,2.72,ash,1,true)
  for(const y of [19.17,19.58,20.58,27.81,28.44])trim(x,y,3.052,w+.67,.29,3.1,pale,1,true)
  for(const [y,d] of [[19.35,3.06],[20.203,3.253],[20.682,3.467],[27.963,3.131],[28.559,3.491]])trim(x,y,d,w+1.14,.193,d+.101,pale,1,true)
  if(mid)times(29,i=>trim(w*(i+.5)/29,20.387,3.257,.176,.21,.462,stone,1,true))
  m.title('FEDERAL RESERVE BANK',x,20.054,2.717,10.24,.38,deep,{V:'003660'})
  if(mid)times(9,i=>loop((i+.5)*w/9,27.59,2.784,.65,.54,.108,stone,PI,2*PI,12,.1))
  loop(x,22.13,2.86,1.18,1.25,0,edge,0,PI*2,20,.18)
  loop(x,22.13,2.97,1.12,1.2,.114,pale,0,PI*2,20,.14)
  if(mid)for(let j=-3;j<=3;j++)rect(x+j*.202,21.98,2.88,.082,1.21,stone)
  for(let j=-1;j<=1;j++){
   const u=x+j*1.382
   trim(u,25.511,2.724,.798,3.265,.04,glass)
   for(const s of [-1,1])trim(u+s*.461,25.511,2.773,.108,3.384,.088,stone)
   if(mid)for(let k=1;k<=5;k++)rect(u,23.93+k*.513,2.785,.797,.052,bronze)
  }
  for(const s of [-1,1]){
   trim(x+s*3.42,20.94,2.91,2.12,.27,.23,stone)
   if(mid){
    segment([x+s*2.57,21.19,2.77],[x+s*4.13,21.41,2.78],.37,.50,stone)
    bulb(x+s*4.12,21.63,2.77,.36,.49,pale)
    scroll(x+s*1.38,22.41,2.83,.4,s,edge)
    segment([x+s*3.83,21.481,2.984],[x+s*2.483,22.788,3.018],.38,.283,stone,9)
    bulb(x+s*2.443,22.975,3.043,.323,.416,pale)
    segment([x+s*2.588,22.441,3.138],[x+s*1.175,22.001,3.05],.181,.128,pale,8)
    segment([x+s*2.311,22.304,3.066],[x+s*2.054,21.048,3.077],.197,.154,stone,8)
    if(hi)for(let k=0;k<6;k++)line(x+s*(3.792-k*.146),21.29,x+s*(3.104-k*.147),21.988,3.32,.081,pale)
   }
  }
  lathe(x,28.511,.973,[[0,.097],[6.957,.045],[7.12,0]],bronze)
  const fly=(a,b)=>pos(x+a,35.067-b-.128*a+.079*sin(a*2.21),.973+.335*sin(a*3.12+b*.67)*a/4)
  const patch=(a,b,A,B,c)=>face(fly(a,b),fly(A,b),fly(A,B),fly(a,B),c)
  const u=.169
  for(let k=0;k<13;k++)for(let l=k<7?8:0;l<20;l++)patch(.209*l,k*u,.209*(l+1),u*(k+1),k%2?'fff3d9':'b43c37')
  for(let k=0;k<8;k++)patch(.209*k,0,.209*(k+1),u*7,'283860')
  for(let j=0;j<6;j++)for(let k=0;k<8;k++){
    const a=(k+.5)*.209,b=(j+.5)*u*7/6
    const P=i=>{let t=i*PI/5,r=i%2?.028:.071,q=fly(a+r*sin(t),b-r*cos(t));q[0]-=.025;return q}
    if(hi)for(let i=0;i<10;i++){const Q=fly(a,b);Q[0]-=.025;face(Q,P(i),P(i+1),null,pale)}
    else {let q=fly(a,b);rect(x+a,q[1],.995+.335*sin(a*3.12+b*.67)*a/4,.069,.069,pale)}
  }
 }
 function sanctuary(w,j){
  const entry=j===0||j===2
  const n=entry?3:j===1?1:Math.max(1,Math.round(w/3.64)),step=w/n
  if(w<2){panel(0,0,w,.12,13.716,0,ash);return}
  times(n,i=>{
   const x=step*(i+.5),a=j===1?1.391:Math.min(1.76,step*.58)
   if(entry||j===1){
     // D268, district photo 55. A single pedimented opening divides the two porticoes.
     if(j===1){
      bay(x,step,.12,5.23,a,1.54,4.11,ash,.3,'sash',2)
     }else{
      bay(x,step,.12,5.23,a,1.95,4.39,ash,.48,'door')
      for(const sign of [-1,1]){
       const u=x+sign*a*.25
       rect(u,2.49,-.424,a*.475,1.07,'654835')
       if(mid){
        for(const k of [2.21,2.73])trim(u,k,-.395,a*.39,.39,.03,'77513b')
        for(const k of [3.07,4.28])trim(u,k,-.417,a*.48,.092,.06,'755233')
        trim(u,3.68,-.436,.031,1.15,.052,bronze)
       }
      }
     }
    trim(x,4.53,.24,a+.56,.236,.265,pale)
    if(i===1||j===1)tympanum(x,4.651,.227,a+.59,.52,-.02)
     if(hi&&entry&&i===1)m.title(j===0?'GOD IS LOVE':'GOD IS LIGHT',x,4.53,.248,a*.94,.125,deep,{V:'003660'})
    if(mid&&entry&&i!==1)loop(x,4.59,.16,a*.61,.5,.111,stone,0,PI,16,.171)
   }
   bay(x,step,entry||j===1?5.23:.12,13.716,a,j===1?6.021:entry?5.39:2.42,j===1?8.999:9.32,ash,.27,'arch',2)
   if(mid){
    const y=j===1?6.021:entry?5.39:2.42
    for(const s of [-1,1])trim(x+s*(a*.5+.087),(y+9.32-a/2)*.5,.11,.145,9.32-a/2-y,.12,pale)
    if(hi)times(3,k=>times(4,l=>{
     const v=(8.39-y)/4
     rect(x+(k-1)*a*.327,y+(l+.5)*v,-.252,a*.256,v*.8,['4d6769','77534b','465661','825f45'][(l+k)%4])
    }))
   }
  })
  for(const y of [1.03,10.24,11.09,12.02,13.56])course(w,y,.214,y===12.02?.41:.23,pale)
  if(mid)times(4,i=>rect(w/2,.334+i*.428,.018,w,.023,edge))
  if(j===1){for(let s of [-1,1])trim(w/2+s*1.248,7.212,.22,.217,4.666,.234,stone);trim(w/2,10.674,.269,w*.715,.621,.304,ash)}
  if(j===1){
   const x=w/2,a=Math.min(w*.28,1.734)
   for(let s of [-1,1]){
    const u=x+s*(w/2-.514)
    trim(u,6.656,.623,1.036,12.991,.683,ash)
    trim(u,6.223,.82,.672,8.212,.826,pale)
    for(const [y,h,d] of [[.976,1.72,.989],[1.911,.235,1.021],[2.284,.302,.956],[10.016,.397,.983],[10.35,.209,1.109],[11.76,.249,.952],[12.042,.24,1.192]])trim(u,y,d,1.228,h,d+.041,stone)
    if(hi)times(12,k=>rect(u,.48+k*.785,.832,.697,.021,edge))
    trim(x+s*(a+.11),6.161,.307,.211,3.466,.328,pale)
    trim(x+s*1.104,2.743,.384,.189,2.998,.401,pale)
    trim(x+s*1.109,4.22,.467,.339,.217,.48,stone)
   }
   loop(x,7.838,.282,a+.093,a+.093,.196,stone,0,PI,hi?32:16,.247)
   loop(x,7.838,.325,a+.222,a+.222,.092,pale,0,PI,hi?36:16,.193)
   tympanum(x,4.305,.456,2.958,.855,-.08)
   trim(x,4.265,.49,3.04,.18,.552,stone)
   trim(x,5.91,.372,1.894,.213,.426,pale)
   trim(x,5.779,.312,2.127,.104,.348,stone)
   for(let s of [-1,1]){
    trim(x+s*.82,7.132,.164,.138,2.423,.201,pale)
    trim(x+s*1.802,6.649,.279,.152,2.36,.292,stone)
    trim(x+s*1.777,7.741,.349,.352,.257,.361,pale)
    if(mid)trim(x+s*1.782,7.53,.314,.412,.094,.357,pale)
   }
   loop(x,8.308,.191,.814,.814,.134,pale,0,PI,hi?24:12,.207)
   if(mid){
    trim(x,9.7,.37,.264,.55,.383,pale)
    times(17,i=>{
     const v=(i+.5)*PI/17
     line(x+1.762*cos(v),7.84+1.762*sin(v),x+1.985*cos(v),7.84+1.985*sin(v),.368,.02,edge)
    })
   }
   for(let y of [10.29,11.903,12.19,13.499])course(w,y,.182,.81,stone)
   if(mid)times(11,i=>loop(x+(i-5)*.266,11.39,.237,.122,.134,.032,edge,0,2*PI,10,.139))
  }
  dentils(w,11.82,.36,Math.ceil(w/.44),stone)
 }
 function porch(r){
  const [A,B]=r.front.map(pt),w=wall(A,B),d=r.id==='F7E-X01'?3.76:2.47
  const x=w/2
  const run=Math.min(5.42,w*.395)
  trim(x,1.033,.72,w+.4,1.814,d+.723,stone,1,true)
  times(10,k=>{
   const z=3.55-.28*k
   trim(x,.24+.18*k,z,run,.18,z-.698,stone,1,true)
   if(mid)trim(x,.317+.18*k,z+.044,run+.032,.048,.155,pale,1,true)
  })
  for(let s of [-1,1]){
   const width=(w+.414-run)/2,u=x+s*(width+run)/2
   trim(u,1.088,1.04,width,1.941,1.099,stone,1,true)
   trim(u,2.054,1.142,width+.069,.169,1.154,pale,1,true)
   trim(x+s*(run/2+.204),1.16,3.55,.408,2.049,2.59,stone,1,true)
   trim(x+s*(run/2+.204),2.21,3.595,.481,.128,2.663,pale,1,true)
   if(mid)times(4,i=>rect(u,.45+.427*i,1.054,width,.021,edge))
  }
  for(const pair of r.columns){
   const p=pt(pair)
   const axis=[.055,.326,.674,.945][r.columns.indexOf(pair)],u=axis*w
   column(u,0,1.95,8.23,.498,true)
   if(mid)times(12,k=>{
    let theta=2*PI*k/12
    segment([u+.477*cos(theta),2.742,.477*sin(theta)],[u+.445*cos(theta),9.292,.445*sin(theta)],.031,.027,pale,5)
   })
  }
  trim(x,11.117,.763,w+.51,1.90,d+.77,ash,1,true)
  for(const y of [10.28,10.52,11.68,12.02])trim(x,y,.96,w+.81,.157,d+.96,pale,1,true)
  tympanum(x,12.081,.86,w+.63,2.456,-d)
  dentils(w,11.83,.95,Math.round(w/.31),edge)
  m.title('FIRST PRESBYTERIAN CHURCH',x,11.116,.78,w*.87,.40,deep,{Y:'003360 3336',B:'0000406123330363446606'})
  loop(x,12.86,.92,.43,.43,.093,stone,0,PI*2,mid?24:10,.072)
  for(const s of [-1,1]){
   const a=x+s*(w+.63)/2
   segment([a,12.118,1.044],[x,14.538,1.044],.188,.19,pale)
   segment([a,12.278,1.064],[x,14.698,1.064],.133,.145,stone)
   if(mid)times(17,i=>{
    const t=(i+.5)/17
    trim(a+(x-a)*t,12.07+2.42*t,.997,.135,.149,.18,pale)
   })
   if(mid)segment([a,12.16,.879],[a,12.16,-d],.209,.232,stone)
  }
  if(mid){
   for(const s of [-1,1]){
     scroll(x+s*.491,12.84,.907,.121,s)
     trim(x+s*.132,12.84,.96,.255,.307,.112,pale)
     if(hi)times(4,k=>line(x+s*.03,12.73+k*.053,x+s*.226,12.766+k*.053,.971,.014,edge))
    }
   if(hi)times(28,i=>{
    const u=(i+.5)/28
    trim(u*w,12.04+2.276*(1-Math.abs(2*u-1)),.924,.119,.108,.079,stone)
   })
   times(9,i=>trim(x,10.142,.6-(d+.45)*i/9,w+.25,.076,.082,edge,1,true))
  }
 }
 function dome(r){
  const p=rings.I01.p,X=p.map(a=>a[0]),Z=p.map(a=>a[1])
  const x=(Math.max(...X)+Math.min(...X))/2,z=(Math.max(...Z)+Math.min(...Z))/2
  wall([x,z],[x+1,z])
  const rad=(Math.max(...X)-Math.min(...X))*.5,n=hi?64:mid?40:24
  lathe(0,13.716,0,[[0,rad],[1.61,rad],[1.67,rad+.18],[1.92,rad+.18],[2.02,rad]],stone,n)
  const rows=hi?16:mid?10:6,profile=[]
  times(rows+1,k=>{const a=1.48*k/rows;profile.push([3.882*sin(a),rad*cos(a)])})
  profile.push([3.898,0]);lathe(0,15.736,0,profile,green,n)
  if(mid)times(32,i=>{
   const pt=k=>[profile[k][1]*cos(i*PI/16),15.736+profile[k][0],profile[k][1]*sin(i*PI/16)]
   times(rows,k=>segment(pt(k),pt(k+1),.029,.029,'435c58',hi?6:3))
  })
  lathe(0,19.487,0,[[0,.838],[.244,.91],[.333,.649],[1.348,.649],[1.43,.818],[1.551,.818]],stone,n/2)
  lathe(0,21.034,0,[[0,.823],[.189,.719],[.651,.204],[.768,.099],[1.193,0]],green,n/2)
  times(10,i=>{let v=i*2*PI/10;lathe(.672*cos(v),19.841,.672*sin(v),[[0,.088],[.996,.088]],pale,6)})
  if(mid)lathe(0,14.338,0,[[0,rad+.066],[.178,rad+.066]],edge,n)
  segment([0,22.01,0],[0,23.22,0],.053,.047,bronze,7)
  segment([-.331,22.85,0],[.331,22.85,0],.046,.046,bronze,7)
  lathe(0,15.113,0,[[0,rad+.09],[.089,rad+.18],[.24,rad+.22],[.301,rad+.09]],pale,n)
 }
 for(const r of entries){
  mark(r.id)
  const id=r.id.split('-')[1]
  if(r.f==='reserveEntry'){bankEntry(r);continue}
  if(r.f==='portico'){porch(r);continue}
  if(r.f==='sanctuaryRoof'){dome(r);continue}
  if(r.f==='attic'){m.shell(id,r.h,stone,r.y);continue}
  for(let i=0;i<r.t.length;i+=6){
   const top=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,r.h,z]}
   face(top(0),top(2),top(4),null,'817768')
  }
  for(const [j,[x,z,u,v,b,t,pub]] of r.edges.entries()){
   const w=wall(pt([x,z]),pt([u,v]))
   if(bus&&pub)wood(w)
   else if(blu&&pub)commerce(w)
   else if(gas)gasWall(id,j,w,b,t,pub)
   else if(fed)bank(w,j)
   else if(church&&id==='P01')sanctuary(w,j)
   else if(blu&&j===3){
    panel(0,0,w,b,3.55,0,'975841')
    for(let k=0;k<2;k++)grid(w,3.55+k*3.56,7.11+k*3.56,3+k,1,'975841',.21)
   }else if(w>2.3){
    grid(w,b,t,blu&&j===0?4:Math.max(1,Math.round(w/3.6)),blu?3:r.n,'975841',.47)
    course(w,t-.127,.214,.127,stone)
   }else panel(0,0,w,b,t,0,'975841')
   if(mid&&j%3===1)yield null
  }
 }
 return m.finish()
}

// Survey contact remains authoritative. Add projected base clearance where
// a wide plinth extends beyond the inherited circular support guard.
const woodBases=['F5W','F7E'].flatMap(k=>SECTIONS[k].filter(r=>r.columns).flatMap(r=>
 r.columns.map(([x,z])=>({...metres({x,z}),half:k==='F5W'?1.09:.81}))))
function woodColumnContact(p){
 if(p.z> -186||p.z< -207||p.x<714||p.x>1034)return false
 const a=metres(p)
 return woodBases.some(c=>Math.abs(c.x-a.x)<c.half&&Math.abs(c.z-a.z)<c.half)
}
const churchSteps=SECTIONS.F7E.filter(r=>r.f==='portico').map(r=>{
 const [a,b]=r.front.map(([x,z])=>metres({x,z})),w=Math.hypot(b.x-a.x,b.z-a.z)
 return {a,w,u:(b.x-a.x)/w,v:(b.z-a.z)/w,back:r.id==='F7E-X01'?3.76:2.47}
})
function porchRise(p){
 if(p.x<1018||p.x>1037||p.z> -183||p.z< -209)return 0
 const q=metres(p)
 for(const {a,w,u,v,back} of churchSteps){
  const x=q.x-a.x,z=q.z-a.z,s=x*u+z*v,d=x*v-z*u
  if(s>=-.215&&s<=w+.215&&d<=2.72&&d>=-back)return .18*Math.min(10,1+Math.floor((2.72-d)/.23))
 }
 return 0
}
