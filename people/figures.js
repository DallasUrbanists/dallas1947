// Dimensions in metres. Retarget the player's clips onto original tailored silhouettes.
const player=actor(0,2), suit=cast[0]
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i])
const mul=(a,k)=>a.map(x=>x*k), lerp=(a,b,t)=>add(a,mul(sub(b,a),t))
function bones(clip,t){
 const {duration,n,mat}=suit.clips[clip],f=mod(t,duration)*n/duration,i=Math.floor(f)
 const M=Array.from({length:300},(_,j)=>mix(mat[i*300+j],mat[(i+1)%n*300+j],f-i)/8192)
 return (k,x,y,z,w=1)=>[0,1,2].map(d=>{let j=k*12+d*4;return M[j]*x+M[j+1]*y+M[j+2]*z+M[j+3]*w})
}
function baseline(clip,t,adjust){
 const b=player.pose(clip,t),p=b.p.slice(),joint=bones(clip,t)
 const chin=mul(joint(5,0,1.5,0),1.023)
 let floor=Infinity
 for(let i=0;i<p.length;i+=3){
  const j=suit.index[i/3]*8,id=suit.jw[j]
  if(adjust){
   const h=id===5?.59:id===4?.75:1
   if(h<1){
    p[i]=chin[0]+(p[i]-chin[0])*h
    p[i+2]=chin[2]+(p[i+2]-chin[2])*h
    if(id===5)p[i+1]=chin[1]+(p[i+1]-chin[1])*.66+.014
   }else{
    p[i]*=.92
    if(id<=3)p[i+2]*=.8
   }
  }
  floor=Math.min(floor,p[i+1])
 }
 for(let i=1;i<p.length;i+=3)p[i]-=floor
 return {p,c:b.c}
}
function tailor(female,clip,t,mh=false){
 const seated=clip==='sit',J=bones(clip,t),b=new Batch()
 const skin=female?'b87651':'da9b70',shade=female?'925334':'b96d47',hair=female?'352221':'422b23'
 const wool=female?'1b6867':'34465a',dark=female?'114846':'1e2a3c',light=female?'358681':'526780'
 const leather=female?'582e26':'412d28',white='f9eed4',accent=female?'f6ce76':'963a31'
 let point=(x,y,z)=>[x,y,z]
 function tri(c,a,d,e){const color=rgb(c);for(const v of [a,d,e])b.vert(point(...v),color,[-1,-1])}
 // Elliptic sections with independent front/back displacement.
 function loft(c,rows,n=12){
  let prev
  for(const [y,w,d,z=0,x=0] of rows){
   const ring=Array.from({length:n},(_,i)=>[x+w*sin(i*2*PI/n),y,z+d*cos(i*2*PI/n)])
   if(prev)for(let i=0;i<n;i++){
    const k=(i+1)%n
    tri(c,prev[i],prev[k],ring[i]);tri(c,ring[i],prev[k],ring[k])
   }
   prev=ring
  }
 }
 function oval(c,x,y,z,w,h,d,n=10){
  loft(c,[-1,-.72,0,.72,1].map(k=>[y+k*h,w*Math.sqrt(1-k*k),d*Math.sqrt(1-k*k),z,x]),n)
 }
 const stride=clip==='walk'?J(15,0,-1,0,0)[2]*2.2:0
 const hipY=seated?.565:.902+(clip==='walk'?.013*cos(4*PI*t):0)
 const kneeY=seated?.526:.482
 const body=(x,y,z)=>[x,hipY+y,z+(seated?-.09*y:0)]
 const legs=[]
 for(const s of [-1,1]){
  const k=s===1?15:20
  const hip=[s*.097,hipY,0],thigh=J(k,0,-.426,0,0),calf=J(k+1,0,-.396,0,0)
  const knee=seated?[s*.105,kneeY,.412]:add(hip,thigh)
  const foot=seated?[s*.108,.093,.419]:add(knee,calf)
  if(!seated)foot[1]=.093+(clip==='walk'?Math.max(0,foot[1]-.106):0)
  legs.push([knee,foot])
  function segment(a,d){point=(x,y,z)=>add(lerp(a,d,y),[x,0,z])}
  if(!female){
   // Cross sections turn outward when seated.
   point=(x,y,z)=>add(lerp(hip,knee,y),seated?[x,z,0]:[x,0,z])
   loft(dark,[[-.16,0,0],[-.08,.084,.109],[.22,.093,.103],[.72,.081,.088],[1,.078,.079],[1.12,.06,.06],[1.13,0,0]])
  }
  segment(knee,foot)
  if(female)loft('b87c59',[[seated?.12:-.12,0,0],[seated?.18:0,.05,.058],[.27,.054,.064,-.01],[.55,.041,.051,-.009],[.92,.026,.034],[1.12,.029,.041],[1.16,0,0]])
  else loft(dark,[[-.16,0,0],[-.095,.073,.07],[.11,.079,.083],[.68,.067,.072],[.92,.075,.083],[1.025,.072,.086],[1.03,0,0]])
  point=(x,y,z)=>add(foot,[x,y,z])
  loft(leather,[[-.093,0,0,.046],[-.092,.052,.134,.05],[-.072,.057,.14,.05],[-.045,.056,.136,.05],[-.021,.049,.098,.02],[.014,.044,.067,-.008],[.019,0,0]],12)
  loft('271f20',[[-.093,.053,.137,.05],[-.079,.056,.141,.05]])
 }
 point=body
 if(female){
  // Drape the skirt across both knees, with a single continuous hem.
  const [[a,u],[d,v]]=legs
  const ring=(y,w,r,z,skew=0)=>Array.from({length:20},(_,i)=>{
   const h=i*PI/10;return [w*sin(h),y,z+r*cos(h)+skew*sin(h)]})
  const rows=seated?[ring(.07,.168,.116,0),ring(.032,.206,.248,.122),ring(.008,.214,.329,.163),ring(-.055,.224,.357,.185),ring(-.107,.223,.35,.198),ring(-.115,.22,.139,.393),ring(-.224,.219,.13,.40)]:
   [ring(.14,.153,.119,0),ring(-.025,.181,.124,0),ring(-.22,.21,.171,0,(d[2]-a[2])*.32),ring(-.445,.237,.208,(a[2]+d[2])*.5,(d[2]-a[2])*.8),ring(-.555,.25,.218,(a[2]+d[2])*.35+(u[2]+v[2])*.15,(d[2]-a[2])*.52+(v[2]-u[2])*.29)]
  for(let i=1;i<rows.length;i++)for(let j=0;j<20;j++){
   const k=(j+1)%20,l=rows[i-1],r=rows[i];tri(dark,l[j],l[k],r[j]);tri(dark,r[j],l[k],r[k])
  }
 }
 if(mh){
  const model=MH[+female],{eye,crown,shoulder,elbow}=model
  const palette=[skin,wool,white].map(rgb)
  const idle=clip==='idle'?.006*sin(t*PI/2):0
  function pivot(a,o,r){
   const dy=a[1]-o[1],dz=a[2]-o[2]
   return [a[0],o[1]+dy*cos(r)-dz*sin(r),o[2]+dy*sin(r)+dz*cos(r)]
  }
  function torso(x,y,z){
   return body(x,y+idle*clamp(y*2,0,1),z)
  }
  const positions=model.points.map(([x,y,z,arm,fore])=>{
   const side=Math.sign(x)
   if(fore>.9 && y<elbow[1]-.25){
    const relax=clamp((elbow[1]-.25-y)/.12,0,1)
    x=mix(x,side*(elbow[0]+.016),.5*relax)
    z=mix(z,elbow[2]+.048,.4*relax)
   }
   const p=[x,y,z]
   const a=seated?-.30:stride*side*.37
   const r=pivot(p,elbow,seated?-.79:-.04-Math.abs(stride)*.11)
   const q=lerp(p,pivot(lerp(p,r,fore),shoulder,a),arm)
   if(arm<.2&&y>shoulder[1]+.015&&y<shoulder[1]+.107&&Math.abs(x)<.12){
    const cut=clamp((y-shoulder[1]-.015)/.05,0,1)
    q[0]*=1-.15*cut
   }
   if(arm<.1&&y<.06)q[0]*=.96
   if(seated){
    q[0]-=side*fore*.092
    if(y<.035&&arm<.2)q[1]=Math.max(y,.002)
   }
   return torso(...q)
  })
  for(const [i,j,k,c] of model.faces){
   for(const idx of [i,j,k]){b.p.push(...positions[idx]);b.c.push(...palette[c])}
  }
  point=torso
  const sy=shoulder[1],w=female?.157:.177
  // A continuous coat skirt covers the waist and matches the reference trousers.
  loft(wool,[[seated?0:-.083,w+.018,.147,.016],[.04,w+.011,.151,.015],[.155,w-.008,.128,.023],[.245,w-.005,.122,.026]],18)
  if(female)loft(dark,[[.13,.158,.141,.023],[.16,.154,.138,.023]],18)
  for(const s of [-1,1]){
   const top=[s*.07,sy+.058,.1],corner=[s*.128,sy-.015,.143]
   const fold=[s*.073,sy-.113,.179],tip=[0,.206,.172]
   tri(light,top,corner,fold);tri(light,top,fold,tip)
   tri(light,fold,[s*.115,sy-.089,.156],tip)
   const shirt=[[0,sy+.058,.134],[s*.07,sy+.048,.118],[s*.068,sy-.053,.173],[0,sy-.053,.18]]
   tri(white,shirt[0],shirt[1],shirt[2]);tri(white,shirt[0],shirt[2],shirt[3])
   tri(white,shirt[2],shirt[3],[0,.226,.183])
   tri('e3d3b4',shirt[1],[0,sy+.034,.146],[s*.047,sy-.048,.182])
  }
  loft(wool,[[sy+.024,.144,.101,.012],[sy+.065,.109,.095,.012],[sy+.094,.073,.084,.012],[sy+.091,.053,.071,.012]],20)
  loft(white,[[sy+.025,.088,.104,.017],[sy+.06,.085,.099,.017],[sy+.09,.078,.09,.019]],16)
  if(!female)loft(accent,[[.228,.003,.004,.186],[.3,.021,.008,.188],[sy-.046,.012,.008,.184],[sy-.017,.022,.012,.169],[sy+.023,.014,.011,.149]],8)
  for(const y of [.023,.099,.172])oval(female?accent:dark,0,y,.166-.06*y,.008,.008,.005,6)
  const [ex,ey,ez]=eye
  for(const s of [-1,1]){
   oval('f1dfc7',ex*s,ey,ez+.003,.012,.005,.011,8)
   oval(hair,ex*s,ey,ez+.014,.005,.004,.003,8)
   oval(hair,ex*s,ey+.016,ez+.01,.02,.003,.004,8)
  }
  const hz=ez-.08
  oval(hair,0,ey+.012,hz-.045,.085,.093,.07)
  for(const s of [-1,1])oval(hair,s*.071,ey+.023,hz,.015,.062,.059)
  if(female){
   for(const s of [-1,1])oval(hair,s*.073,ey+.014,hz+.018,.021,.069,.059)
   oval(hair,0,ey-.049,hz-.061,.093,.056,.056)
   oval(hair,-.029,ey+.071,hz+.047,.066,.047,.055)
   oval(hair,.05,ey+.058,hz+.047,.048,.044,.049)
   loft('873835',[[crown-.054,.108,.12,hz],[crown-.026,.119,.127,hz,-.013],[crown+.012,.091,.096,hz,-.023],[crown+.029,0,0,hz,-.024]],18)
   oval(accent,-.1,crown-.016,hz+.057,.018,.012,.016)
  }else{
   const y=ey+.05
   loft('685044',[[y,0,0,hz],[y,.144,.165,hz+.009],[y+.008,.145,.166,hz+.009],[y+.014,.101,.118,hz],[y+.092,.088,.104,hz],[y+.104,.06,.076,hz],[y+.093,0,0,hz]],20)
   loft('382f2e',[[y+.013,.102,.119,hz],[y+.04,.098,.116,hz]],20)
  }
  if(female)for(let i=0;i<b.p.length;i++)b.p[i]*=.946
  return b
 }
 const sy=female?.51:.555,neck=sy+.064
 const S=female?.184:.211
 const trunk=(x,y,z)=>body(x,y*sy/.555,z)
 point=trunk
 loft(wool,[[seated?0:-.1,0,0],[seated?.004:-.095,.198,.14],[.045,.194,.137],[.17,female?.143:.171,.116],[.275,.164,.12],[.385,.191,.149,.013],[.486,S+.009,.136],[.534,S,.112],[.57,.122,.086],[.586,.061,.065],[.59,0,0]],16)
 loft(skin,[[.524,.062,.063],[.692,.053,.064]])
 tri(white,[-.091,.557,.115],[0,.309,.184],[.091,.557,.115])
 for(const s of [-1,1]){
  tri(light,[s*.071,.561,.111],[s*.151,.477,.12],[0,.274,.15])
  tri(light,[s*.134,.472,.126],[s*.149,.446,.123],[0,.274,.15])
  tri(white,[s*.071,.566,.114],[s*.05,.473,.151],[0,.527,.137])
  const pocket=s*.126
  if(!female)tri(dark,[pocket-.048,.089,.121],[pocket+.04,.089,.121],[pocket+.036,.067,.12])
  if(!female)tri(dark,[pocket-.048,.089,.121],[pocket+.036,.067,.12],[pocket-.046,.07,.12])
 }
 if(!female)loft(accent,[[.312,.004,.005,.162],[.392,.026,.01,.163],[.496,.012,.009,.141],[.523,.022,.013,.138],[.534,.014,.01,.134]],6)
 else {loft(dark,[[.155,.151,.12],[.189,.15,.122]],16);oval(accent,0,.175,.124,.026,.018,.006)}
 for(const y of [.04,.121,.218,.278])oval(female?accent:dark,0,y,y<.14?.139:.124,.009,.009,.005,6)
 for(const s of [-1,1]){
  const shoulder=body(S*s,sy-.044,0)
  const elbow=add(shoulder,[s*.044,-.29,(seated?.092:-s*stride*.088)-.015])
  const wrist=add(elbow,[s*(seated?-.105:-.018),seated?-.091:-.242,seated?.195:.055-s*stride*.084])
  point=(x,y,z)=>add(y<1?lerp(shoulder,elbow,y):lerp(elbow,wrist,y-1),seated&&y>=1?[x,z*.96,z*.29]:[x,0,z])
  loft(wool,[[-.224,0,0],[-.154,.05,.061],[0,.073,.091],[.21,.07,.082],[.72,.057,.069],[1,.058,.065],[1.32,.057,.067],[1.91,.049,.056],[1.93,0,0]])
  loft(white,[[1.89,.046,.054],[2,.043,.048],[2.01,0,0]])
  point=(x,y,z)=>add(wrist,seated?[x,-z,-y]:[x,y,z])
  loft(skin,[[.026,0,0],[0,.026,.035],[-.055,.028,.044],[-.109,.022,.042,.005],[-.154,.014,.033,.012],[-.17,0,0,.019]],8)
  oval(skin,-s*.023,-.061,.034,.015,.043,.016,6)
 }
 const head=body(0,neck,.015)
 point=(x,y,z)=>add(head,J(5,x,y,z,0))
 loft(skin,[[-.021,0,0,.059],[-.013,.033,.041,.049],[.012,.057,.066,.027],[.054,.072,.083,.015],[.094,.079,.092,.004],[.142,.078,.095],[.182,.064,.079],[.213,.031,.047],[.219,0,0]],16)
 for(const s of [-1,1]){
  oval(skin,s*.077,.074,0,.012,.023,.016,8)
  oval(hair,s*.033,.09,.091,.014,.004,.004,6)
  oval(hair,s*.033,.104,.091,.021,.003,.004,6)
  if(female){oval(accent,s*.078,.052,.018,.007,.009,.007,6);oval(hair,s*.079,.115,-.025,.025,.064,.063)}
 }
 tri(skin,[-.014,.053,.097],[0,.058,.121],[0,.099,.096])
 tri(shade,[.014,.053,.097],[0,.058,.121],[0,.099,.096])
 oval(female?'882e33':'994e3b',0,.028,.096,.023,.005,.004,8)
 oval(hair,0,.119,-.042,.085,.098,.072)
 if(female){
  oval(hair,0,.053,-.081,.094,.059,.061)
  oval(hair,-.028,.167,.048,.071,.047,.057)
  oval(hair,.054,.155,.045,.046,.04,.052)
  loft('873835',[[.179,.105,.114,-.014],[.201,.126,.127,-.022,-.01],[.238,.097,.098,-.032,-.02],[.251,0,0,-.031,-.026]],16)
  oval(accent,-.097,.212,.053,.021,.013,.019)
 }else{
  loft('685044',[[.143,.001,.001],[.141,.14,.172,.012],[.15,.141,.174,.011],[.154,.097,.115],[.208,.088,.11],[.241,.084,.103],[.252,.06,.077],[.239,0,0]],20)
  loft('382f2e',[[.153,.099,.117],[.179,.096,.116]],20)
 }
 const scale=female?.946:1
 for(let i=0;i<b.p.length;i++)b.p[i]*=scale
 return b
}
function figures(clip,t){return [baseline(clip,t,false),baseline(clip,t,true),tailor(false,clip,t),tailor(true,clip,t),tailor(false,clip,t,true),tailor(true,clip,t,true)]}
