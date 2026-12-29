// March 1947. Sanborn 3, 11, 15. Archive LM-20261228-2309 records evidence and uncertainties.
function* buildCommerceJackson(name,entries,level,study=false){
 const m=landmarkMesh(level,entries,()=>true,[9000,37000,82000][level])
 const {wall,pos,face,rect,trim,loop,course,mark,windowState,title,line,lathe,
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
 function roomFor(x,s,door){
  if(s>1.2)return (Math.floor(x*17+s*13)%11+11)%11/11
  // Keep door panes above the 2.0 night threshold even after GPU interpolation.
  if(door)return 2.25
  return .24
 }
 function bay(x,w,b,t,a,s,e,color,depth=.16,kind='sash',bars=1){
  const r=Math.min(a,w-.08)/2,l=x-r,h=x+r,z=-depth
  const door=kind==='door',arched=kind==='arch',rise=r,spring=arched?e-rise:e
  if(!mid&&kind==='sash'&&s>4.9){
   panel(x,-w/2,w/2,b,t,0,color)
   windowState(roomFor(x,s,door))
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
   windowState(roomFor(x,s,door))
   const n=hi?22:mid?12:6
   times(n,i=>{
    const at=(j,d)=>[x-r*cos(PI*j/n),spring+rise*sin(PI*j/n),d]
    const A=at(i,0),B=at(i+1,0)
    quad(A,B,at(i+1,z),at(i,z),.63)
    if(i!==n/2)face(pos(...A),pos(...B),pos(A[0],e,0),null,color)
    if(i!==n/2-1)face(pos(...B),pos(B[0],e,0),pos(A[0],e,0),null,color)
    face(pos(...at(i,z)),pos(...at(i+1,z)),pos(x,spring,z),null,glass)
   })
   loop(x,spring,.105,r+.132,rise+.132,.122,clay,0,PI,n,.115)

  }else quad([l,e,0],[h,e,0],[h,e,z],[l,e,z],.57)
  const metal='53493b'
  windowState(roomFor(x,s,door))
  rect(x,(s+spring)/2,z,2*r,spring-s,glass)
  const rail=(u,y,width,height)=>{
   if(hi&&s<8)trim(u,y,z+.064,width,height,.076,metal,1,true)
   else rect(u,y,z+.024,width,height,metal)
  }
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
   trim(x,s+.015,.031,2*r,.03,depth+.041,deep,1,true)
   if(mid)for(const side of [-1,1]){
    trim(x+side*(r-.048),s+1.18,z+.075,.077,2.326,.095,bronze,1,true)
    if(hi)for(const v of [.326,1.081,2.094])trim(x+side*(r-.051),s+v,z+.103,.031,.119,.056,gold,1,true)
   }
   rail(x,s+.19,2*r,.38)
   if(mid&&name!=="Waters")for(const u of [-1,1]){
    trim(x+u*.136,s+1.15,z+.148,.042,.49,.052,gold,1,true)
    for(const dy of [-.214,.214])trim(x+u*.136,s+1.15+dy,z+.131,.057,.059,.146,bronze,1,true)
    trim(x+u*r*.5,s+1.88,z+.048,r-.08,.054,.05,metal)
   }
  }else if(reduced){
   if(mid&&!hi)rect(x,(s+e)*.5,z+.02,2*r,.067,iron)
   if(hi)trim(x,s-.046,.086,2*r+.07,.092,depth+.09,stone)
  }else if(mid)trim(x,s-.055,.105,2*r+.12,.11,depth+.11,stone)
  if(hi&&!reduced){
   for(const u of [l,h])trim(u,(s+spring)/2,.027,.045,spring-s,depth+.026,metal)
   if(kind==='shop'){
    // Slender bronze stops and a fully returned display sill.
    const span=2*r
    trim(x,s+.04,.084,span,.08,depth+.092,bronze,1,true)
    for(const u of [l+.064,h-.064])trim(u,(s+e)/2,z+.087,.026,e-s,.103,gold,1,true)
    for(const y of [s+.154,e-.761,e-.599])trim(x,y,z+.073,span,.027,.088,bronze,1,true)
   }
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
 function roof(r,h,col='887d70'){
  for(let i=0;i<r.t.length;i+=6){
   const at=j=>{const [x,z]=pt([r.t[i+j],r.t[i+j+1]]);return [x,h,z]}
   face(at(0),at(2),at(4),null,col)
  }
 }
 // D439 slides 19 and 61, D15 district inventory. Four square capitals,
 // three glazed openings. Shutters and later tenant lettering omitted.
 const green='425b51',tan='b89368',tile='efe3ca',brown='644036'
 function rod(a,b,w,c){
  const z=[0,1,2].map(i=>b[i]-a[i]),L=Math.hypot(...z)
  let v=[-z[2],0,z[0]]
  if(Math.hypot(...v)<.001)v=[1,0,0]
  const size=Math.hypot(...v)
  v=v.map(x=>w*x/size/2)
  const u=v.map((_,i)=>(v[(i+1)%3]*z[(i+2)%3]-v[(i+2)%3]*z[(i+1)%3])/L)
  const corner=(p,i)=>p.map((x,j)=>x+v[j]*([1,1,-1,-1][i%4])+u[j]*([-1,1,1,-1][i%4]))
  times(4,i=>face(corner(a,i),corner(b,i),corner(b,i+1),corner(a,i+1),c,.79+i*.06))
 }
 function awning(x,w,y,d,n){
  trim(x,y,d,w,.142,d+.026,green,1,true)
  trim(x,y-.052,d+.05,w+.084,.124,.092,bronze,1,true)
  times(n,j=>{
   const u=x-w*.46+w*.92*j/(n-1)
   rod(pos(u,y+.072,d-.08),pos(u,y+1.53,-.03),.04,iron)
   if(mid){
    trim(u,y+1.51,.068,.127,.127,.08,iron)
    trim(u,y-.095,d-.083,.057,.062,d-.06,iron,1,true)
   }
  })
 }
 function waters(w,h){
  let off=0
  for(const [frac,door] of [[.192,1],[.237,0],[.193,1],[.378,0]]){
   const a=w*frac,x=off+a/2
   bay(x,a,.12,2.99,a-.138,door?.15:.49,2.884,tan,door?.52:.24,door?'door':'shop',door?0:1)
   if(door){
    trim(x,.29,-.423,a-.14,.24,.119,green,1,true)
    if(mid)trim(x+.299,1.16,-.392,.039,.37,.128,gold,1,true)
   }
   off+=a
  }
  times(5,i=>bay((i+.5)*w/5,w/5,2.99,4.19,w/5-.085,3.096,4.038,green,.13,'transom',hi?3:0))
  awning(w/2,w+.05,3.007,1.587,4)
  strip(w,4.19,5.22,tan)
  const cell=w/3
  times(3,i=>{
   const x=(i+.5)*cell,r=.349*cell
   bay(x,cell,5.22,8.71,2*r,5.39,8.142,tan,.187,'sash',1)
   for(const u of [x-r,x+r])trim(u,6.765,.035,.096,2.78,.225,green)
   for(const y of [5.41,6.502,7.491,8.122])trim(x,y,-.077,2*r+.06,.079,.119,green)
   if(mid)times(5,j=>rect(x-r+2*r*(j+1)/6,7.808,-.111,.029,.601,green))
   if(study)trim(x,6.635,-.052,r*2-.05,1.61,.045,'aa926b')
  })
  strip(w,8.71,h,tan)
  for(const [y,t,d]of [[5.231,.16,.129],[8.77,.256,.141],[9.697,.114,.098]])ledge(w/2,w+.02,y,t,d,tile)
  times(4,i=>{
   const x=.241+(w-.482)*i/3
   trim(x,7,.074,.378,3.35,.09,tan)
   trim(x,8.397,.168,.463,.447,.125,tile)
   trim(x,8.064,.127,.185,.242,.075,stone)
   if(mid){
    for(const y of [8.167,8.614])ledge(x,.49,y,.046,.216,pale)
    loop(x,8.389,.206,.158,.157,.039,stone,0,2*PI,hi?20:10,.043)
    if(hi){
     times(8,j=>{let a=PI*j/4;loop(x+.086*cos(a),8.39+.086*sin(a),.218,.047,.046,.02,pale,0,2*PI,8,.054)})
     for(const side of [-1,1])trim(x+side*.067,8.069,.146,.02,.175,.035,pale)
    }
   }
  })
 }
 // D30 image 1770 and the TXGenWeb Whitmore card. Only the Commerce
 // canopy is explicit on D08. The second is visible on the postcard.
 function hotel(j,w,h){
  const n=j===0?6:12,a=w/n,c='c8b8a4',p='b9aa93'
  const lobby=j===0?1:2,unit=w/(j===0?3:5)
  times(j===0?3:5,i=>{
   const x=(i+.5)*unit,isDoor=i===lobby
   bay(x,unit,.12,4.18,unit-.59,isDoor?.148:.425,3.795,c,isDoor?1.07:.296,isDoor?'door':'shop',isDoor?3:2)
   if(isDoor)awning(x,unit+.47,3.539,j===0?2.65:1.8,3)
   if(mid)for(const t of [-1,1])trim(x+t*(unit/2-.144),2.135,.109,.258,3.957,.139,p)
  })
  times(7,f=>{
   const b=4.18+f*3.91
   times(n,i=>{
    const x=(i+.5)*a
    bay(x,a,b,b+3.91,1.023,b+.864,b+3.031,c,.216,'sash',0)
    if(hi)for(const s of [-1,1])trim(x+s*.563,b+1.952,.054,.085,2.378,.079,stone)
   })
  })
  strip(w,31.55,h,c)
  for(const y of [4.21,27.55,31.678,h-.165])course(w,y,.238,y===31.678?.34:.186,stone)
  times(n+1,i=>{
   const x=.172+(w-.344)*i/n
   trim(x,15.9,.138,.318,23.08,.171,p)
   if(mid)for(const y of [4.592,27.215])ledge(x,.408,y,.277,.193,stone)
  })
  if(mid){
   for(const y of [4.529,27.874,31.939,h-.412])ledge(w/2,w,y,.072,.221,pale)
   if(hi)times(n*4,i=>trim((i+.5)*w/(n*4),31.419,.204,.17,.18,.22,stone))
  }
  if(j!==0)return
  const x=w/2
  for(const y of [5.942,12.353,17.628])trim(x,y,1.325,.194,.175,1.369,iron,1,true)
  trim(x,11.329,1.45,.522,12.62,1.13,'5f3433',1,true)
  trim(x,17.756,1.633,4.806,1.177,1.675,'632e2e',1,true)
  title('HOTEL',x,17.756,1.65,4.52,.704,pale)
  const left=pos(x-.261,0,.32),right=pos(x+.261,0,1.45),q=pos(x-.261,0,1.45),r=pos(x+.261,0,.32)
  for(const [a,b]of [[left,q],[right,r]]){
   wall([a[0],a[2]],[b[0],b[2]])
   for(const [i,ch]of [...'WHITMORE'].entries())title(ch,.565,16.204-i*1.394,.017,1.081,1.004,pale,{W:'0016335660'})
   if(mid)for(const u of [.057,1.073])trim(u,11.1,.031,.037,12.015,.043,sand)
  }
 }
 // D247, 1978. Seven triple groups facing Commerce, six toward Poydras.
 // D08 I31 places the first-floor loading opening at the SE corner.
 function wholesale(j,w,h){
  const n=j===2?7:6,a=w/n,step=(h-4.272)/7
  const shell='644039',limestone='cabcaa'
  times(n,i=>{
   const x=(i+.5)*a,door=(j===2&&i===3)||(j===1&&i===2)
   if(j===1&&i===0){
    for(const u of [-1,1])trim(x+u*(a/2-.178),2.201,.01,.356,4.162,2.37,limestone,1,true)
    trim(x,3.92,.018,a-.711,.701,2.378,limestone,1,true)
    trim(x,.14,.031,a-.712,.04,2.396,deep,1,true)
    rect(x,1.864,-2.349,a-.693,3.423,'3b3634')
    if(mid)times(12,l=>rect(x,.29+l*.27,-2.323,a-.74,.042,iron))
   }else{
    bay(x,a,.12,4.272,a-.88,door?.15:.514,3.762,limestone,door?.965:.31,door?'door':'shop',door?3:2)
    if(door){
     ledge(x,a-.12,3.994,.218,.438,pale)
     for(const t of [-1,1])trim(x+t*(a-.642)/2,2.021,.177,.243,3.758,.21,stone)
    }
   }
   times(7,f=>{
    const b=4.272+step*f,t=b+step,cream=f<2||f===6
    const width=a*.863,col=cream?limestone:shell,win=width*.251
    for(const s of [-1,1])panel(x,s<0?-a/2:width/2,s<0?-width/2:a/2,b,t,0,shell)
    times(3,q=>{
     const xx=x+(q-1)*width/3
     const bottom=b+(f===0?.446:.743),top=t-(f===6?1.093:.521)
     bay(xx,width/3,b,t,win,bottom,top,col,.201,'sash',0)
     if(mid){
      for(const u of [-1,1])rect(xx+win*u/6,(bottom+top)/2,-.143,.033,top-bottom,bronze)
      if(hi)for(const ratio of [.163,.321,.66,.825])rect(xx,bottom+(top-bottom)*ratio,-.11,win,.031,bronze)
      if(f===1||f===6){
       const y=b-.003
       trim(xx,y,.04,win*.872,.67,.06,stone)
       if(hi)for(const u of [-1,1])line(xx-.289,y,xx,y+u*.232,.06,.034,deep)
       if(hi)for(const u of [-1,1])line(xx+.289,y,xx,y+u*.232,.06,.034,deep)
      }
     }
    })
   })
   for(const y of [4.319,4.272+2*step-.017,4.272+6*step])ledge(x,a*.904,y,.149,.189,stone)
  })
  times(n+1,i=>{
   const x=.148+(w-.296)*i/n
   trim(x,h*.5+2,.129,.286,h-4.25,.159,shell)
   trim(x,h-1.698,.167,.312,3.396,.188,stone)
   if(mid)trim(x,h-.824,.224,.428,.518,.109,limestone)
  })
  course(w,h-.131,.233,.239,limestone)
  if(j!==1)return
  // Side escape. The upper galleries bear on brackets. Two parallel
  // strings support the treads within the last window group.
  const x=w-.974
  times(7,i=>{
   const y=4.612+step*i
   trim(x,y,1.36,1.854,.124,1.397,iron,1,true)
   trim(x,y+.533,1.34,.056,1.03,.058,stone,1,true)
   trim(x,y+1.01,1.353,1.84,.055,.065,stone,1,true)
   for(const s of [-1,1]){
    const u=x+.899*s
    trim(u,y+.51,1.333,.051,1.015,.051,stone,1,true)
    trim(u,y+1.001,1.359,.061,.068,1.381,stone,1,true)
    rod(pos(u,y-1.026,0),pos(u,y-.063,1.302),.067,iron)
   }
   if(mid)times(10,q=>{if(q!==5)trim(x+(q-5)*.162,y+.54,1.346,.035,.911,.038,stone,1,true)})
   if(i===0)return
   const left=x-3.47,right=x-.856,z=y-step
   for(const d of [.18,1.257]){
    rod(pos(left,z,d),pos(right,y,d),.106,iron)
    rod(pos(left,z+.913,d),pos(right,y+.913,d),.046,iron)
    if(mid)times(8,k=>trim(left+(right-left)*k/8,z+.439+step*k/8,d,.033,.93,.033,iron,1,true))
   }
   if(mid)times(18,k=>trim(left+(right-left)*(k+.5)/18,z+step*(k+.5)/18,1.29,.188,.043,1.152,iron,1,true))
   trim(x-2.159,z,1.366,2.62,.115,1.398,iron,1,true)
   if(hi)rod(pos(left,z-.937,0),pos(left,z,1.266),.068,iron)
  })
 }
 function block(A,B,C,D,h,col){
  const at=([u,v])=>[u,h,v]
  face(at(A),at(B),at(C),at(D),col)
 }
 function association(r){
  // D08 sheet 11: one basement and one-story section north of the
  // lift pair, then a 2B return. Split the roof without stacked slabs.
  const [A,B,C,D]=r.p.map(pt),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
  const grid=(u,v)=>mix(mix(A,B,u),mix(D,C,u),v)
  const h=r.h,a=.435,b=.602,v=.665,t=.878
  for(const [x,z,X,Z,y] of [[0,0,1,v,h],[0,v,a,1,h],[b,v,1,1,h],[a,v,b,t,10.23],[a,t,b,1,4.8]])block(grid(x,z),grid(X,z),grid(X,Z),grid(x,Z),y,'84796c')
  const blank=(x,z,X,Z,y,H)=>strip(wall(grid(x,z),grid(X,Z)),y,H,brick)
  for(const [f,g,y] of [[v,t,10.23],[t,1,4.8]]){
   blank(a,f,a,g,y,h);blank(b,g,b,f,y,h)
  }
  blank(b,v,a,v,10.23,h);blank(b,t,a,t,4.8,10.23)
  blank(b,1,a,1,.12,4.8)
  for(const [u,U] of [[1,b],[a,0]]){
   const w=wall(grid(u,1),grid(U,1))
   times(4,f=>windowRow(w,.12+f*5.48,5.6+f*5.48,4,brick,.462,1))
   strip(w,22.04,h,brick);trimTop(w,h,stone)
  }
  strip(wall(D,A),.12,h,clay)
  for(const [u,U,n,i]of [[A,B,9,4],[B,C,7,2]]){
   const w=wall(u,U),step=w/n
   times(n,q=>{
    const x=step*(q+.5),door=q===i
    bay(x,step,.12,5.824,step*(door?.69:.622),door?.148:1.066,4.721,brick,door?1.144:.252,door?'door':'sash',door?3:2)
    if(door){
     for(const s of [-1,1]){
      const j=x+s*step*.409
      trim(j,2.49,.256,.373,4.748,.272,stone)
      trim(j,.431,.301,.48,.588,.334,sand)
      trim(j,4.727,.358,.525,.294,.38,pale)
     }
     ledge(x,step*.978,5.106,.419,.384,stone)
     ledge(x,step,5.393,.144,.483,pale)
    }else ledge(x,step*.68,4.937,.272,.113,stone)
   })
   times(3,f=>windowRow(w,5.824+f*5.118,5.824+(f+1)*5.118,n,brick,.565,2))
   strip(w,21.178,h,brick)
   for(const y of [.484,5.76,21.214,22.411])course(w,y,.23,y>21?.279:.152,stone)
   times(n+1,k=>{
    const x=.163+k*(w-.326)/n
    trim(x,10.893,.094,.294,20.9,.112,brick)
    if(mid)for(const y of [.655,5.89,21.08])ledge(x,.399,y,.172,.198,stone)
   })
  }
 }
 for(const r of entries){
  mark(r.id)
  if(name==='YWCA')association(r)
  else{
   roof(r,r.h)
   for(let j=0;j<4;j++){
    const w=wall(pt(r.p[j]),pt(r.p[(j+1)%4]))
    if(name==='Waters'&&j===2)waters(w,r.h)
    else if(name==='Whitmore'&&j<2)hotel(j,w,r.h)
    else if(name==='Merchants'&&(j===1||j===2))wholesale(j,w,r.h)
    else if((name==='Merchants'&&j===0)||(name==='Whitmore'&&j===2)){
     const a=w/(name==='Merchants'?7:5)
     times(Math.round(w/a),i=>{
      if(name==='Merchants'&&i>=5){
       trim((i+.5)*a,2.111,.024,a-.139,4,1.978,iron,1,true)
       if(mid)times(15,k=>rect((i+.5)*a,.243+k*.246,.043,a-.18,.036,deep))
      }else bay((i+.5)*a,a,.12,4.147,a*.54,i===2?.15:1.02,3.51,brown,.264,i===2?'door':'sash',1)
      if(name==='Merchants'&&i>=5)panel((i+.5)*a,-a*.5,a*.5,.12,4.147,-2.02,brown)
     })
     times(7,f=>windowRow(w,4.147+f*(r.h-4.147)/7,4.147+(f+1)*(r.h-4.147)/7,Math.round(w/a),brown,.443,1))
    }else if(name==='Waters'&&j===0){
     times(2,f=>windowRow(w,.12+4.817*f,4.937+4.817*f,2,brick,.505,1))
    }else strip(w,.12,r.h,brown)
   }
   const w=wall(pt(r.p[0]),pt(r.p[1]))
   if(name==='Merchants'){
    trim(w*.533,30.81,-.028,w*.209,3.10,9.125,grey,1,true)
    trim(w*.676,30.81,-5.937,w*.078,3.10,3.217,grey,1,true)
   }else if(name==='Whitmore'){
    trim(w*.311,36.025,-1.476,w*.428,2.575,5.031,buff,1,true)
    trim(w*.612,35.822,-7.624,w*.462,2.151,9.113,buff,1,true)
    if(mid)times(5,i=>rect(w*.257+i*.314,35.986,-1.445,.139,.842,iron))
   }
  }
  yield null
 }
 return m.finish()
}
