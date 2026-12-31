// Dimensions in metres. Retarget the player's clips onto original tailored silhouettes.
const suit=cast[0]
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i])
const mul=(a,k)=>a.map(x=>x*k), lerp=(a,b,t)=>add(a,mul(sub(b,a),t))
function bones(clip,t,source=suit){
 const {duration,n,mat}=source.clips[clip],f=mod(t,duration)*n/duration,i=Math.floor(f)
 const M=Array.from({length:300},(_,j)=>mix(mat[i*300+j],mat[(i+1)%n*300+j],f-i)/8192)
 return (k,x,y,z,w=1)=>[0,1,2].map(d=>{let j=k*12+d*4;return M[j]*x+M[j+1]*y+M[j+2]*z+M[j+3]*w})
}
function ruthPin(tri,x,y,z){
 function patch(x,y,z,w,h,col){
  const a=[x-w,y+h,z],d=[x+w,y+h,z],f=[x-w,y-h,z],g=[x+w,y-h,z]
  tri(col,a,d,f);tri(col,d,g,f)
 }
 patch(x,y,z,.062,.023,'903222')
 const lines=['110010101110101','101010100100101','110010100100111','101010100100101','101011100100101']
 lines.forEach((line,row)=>[...line].forEach((bit,i)=>{
  if(bit==='1')patch(x+(i-7)*.006,y+(2-row)*.006,z+.001,.0031,.0031,'fff4dc')
 }))
}
const originals=new Map()
function pair(id,variant,pose,t){
 const key=id*10+variant
 if(!originals.has(key))originals.set(key,actor(id,variant))
 const running=pose==='run'
 if(running)t=mod(t/.68,1)
 const clip=running?'walk':pose==='drive'?'sit':pose
 const raw=originals.get(key).pose(clip,t),p=raw.p.slice()
 let floor=Infinity
 for(let i=1;i<p.length;i+=3)floor=Math.min(floor,p[i])
 for(let i=1;i<p.length;i+=3)p[i]-=floor
 if(running){
  const lift=.073*sin(2*PI*t)**2
  for(let i=0;i<p.length;i+=3){
   const y=p[i+1],arm=clamp((Math.abs(p[i])-.155)/.065,0,1)*clamp((y-.61)/.15,0,1)
   p[i+2]+=Math.max(0,y-.8)*.16+p[i+2]*.32*clamp((.9-y)*2,0,1)+arm*Math.max(0,1.19-y)*.62
   p[i+1]+=lift+arm*Math.max(0,1.15-y)*.42
  }
  floor-=lift
 }
 if(pose==='drive')reachOriginal(id,p,t)
 let c=raw.c
 if(id===4){
  const pos=Array.from(p),colors=Array.from(c)
  const chest=bones(clip,t,cast[id])(3,-.092,1.158,.164)
  chest[1]-=floor
  ruthPin((col,...points)=>{for(const v of points){pos.push(...v);colors.push(...rgb(col))}},...chest)
  return [{p:pos,c:colors},tailor(id,variant,pose,running?t*.68:t)]
 }
 const adjusted=tailor(id,variant,pose,running?t*.68:t)
 return [{p,c:raw.c},adjusted]
}
function tint(col,f){
 return rgb(col).map(v=>Math.round(255*clamp(v*f,0,1)).toString(16).padStart(2,'0')).join('')
}
function tailor(id,variant,clip,t){
 const female=[1,3,4].includes(id),ruth=id===4,driver=id===5,scarf=id===2,felt=id===3
 const running=clip==='run'
 if(running){clip='walk';t=mod(t/.68,1)}
 const seated=sitting(clip),driving=clip==='drive',J=bones(seated?'sit':clip,t),b=new Batch()
 const scale=[1,.965,.993,.943,.947,1][id]*(id<4?[1,.983,1.023,1.007,.971,1.016][variant]:1)
 const width=[1,.96,1.088,1.04,.992,1.09][id]
 const controls=driving?steering(t,false):null
 const [wool,trim,accent,skin,hair,pants]=colorways[id][variant].split(' ')
 const dark=ruth?wool:driver?trim:female?trim:pants,light=tint(wool,1.28)
 const white=driver?'b3cbda':felt?trim:ruth?wool:scarf?'cdb695':'faefd7'
 const leather=ruth?'48342a':female?tint(pants,.65):'392c26'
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
 const stride=running?1.48*cos(2*PI*t):clip==='walk'?J(15,0,-1,0,0)[2]*2.2:0
 const hipY=running?.883+.072*cos(2*PI*t)**2:seated?.565:.902+(clip==='walk'?.013*cos(4*PI*t):0)
 const kneeY=seated?.526:.482
 const body=(x,y,z)=>[x,hipY+y,z+(running?.18*y:seated?-.09*y:0)]
 const legs=[]
 for(const s of [-1,1]){
  const k=s===1?15:20
  const hip=[s*.097,hipY,0],thigh=J(k,0,-.426,0,0),calf=J(k+1,0,-.396,0,0)
  const knee=seated?[s*.105,kneeY,.412]:add(hip,thigh)
  const foot=seated?[s*.108,.093,driving?.578+(s>0?.018*sin(PI*t):0):.419]:add(knee,calf)
  if(!seated)foot[1]=.093+(clip==='walk'?Math.max(0,foot[1]-.106):0)
  if(running){
   const a=2*PI*t+(s<0?PI:0),angle=.21+.64*cos(a)
   const shin=angle-.34-.92*Math.max(0,-sin(a))
   knee[1]=hipY-.427*cos(angle);knee[2]=.427*sin(angle)
   foot[1]=Math.max(.093,knee[1]-.397*cos(shin));foot[2]=knee[2]+.397*sin(shin)
  }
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
  if(!seated)for(const k of [3,1])rows.splice(k,0,rows[k].map((v,j)=>lerp(v,rows[k-1][j],.5)))
  if(ruth){
   // Carry the apron on the animated front skirt panels, including the knees.
   const apron=rows.slice(0,-1).map((row,i)=>row.map(([x,y,z],j)=>[x*1.025,y+(seated?.009:.003),z+.012]))
   for(let i=1;i<apron.length;i++)for(let j=-4;j<4;j++){
    const k=mod(j,20),l=mod(j+1,20),a=apron[i-1],d=apron[i]
    tri(trim,a[k],d[k],a[l]);tri(trim,a[l],d[k],d[l])
   }
  }
  for(let i=1;i<rows.length;i++)for(let j=0;j<20;j++){
   const k=(j+1)%20,l=rows[i-1],r=rows[i];tri(dark,l[j],l[k],r[j]);tri(dark,r[j],l[k],r[k])
  }
 }
 {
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
   const a=seated?(driving?-.61:-.30):running?.38+stride*side*.42:stride*side*.37
   const r=pivot(p,elbow,seated?(driving?-1.03:-.79):running?-1.24:-.04-Math.abs(stride)*.11)
   const q=lerp(p,pivot(lerp(p,r,fore),shoulder,a),arm)
   if(arm<.2&&y>shoulder[1]+.015&&y<shoulder[1]+.107&&Math.abs(x)<.12){
    const cut=clamp((y-shoulder[1]-.015)/.05,0,1)
    q[0]*=1-.15*cut
   }
   if(arm<.1&&y<.06)q[0]*=.96
   if(seated){
    q[0]-=side*fore*(driving?.053:.092)
    if(y<.035&&arm<.2)q[1]=Math.max(y,.002)
   }
   return torso(...q)
  })
  if(driving)for(const side of [-1,1]){
   // Target palm centers in world metres despite differences in actor size.
   const hand=[],target=controls.grip(side)
   for(let i=0;i<model.points.length;i++){
    const [x,y,,,fore]=model.points[i]
    if(side*x>0&&fore>.9&&y<elbow[1]-.269&&y>elbow[1]-.345)hand.push(positions[i])
   }
   const palm=mul(hand.reduce(add,[0,0,0]),1/hand.length)
   const delta=sub([target[0]/scale/width,target[1]/scale,target[2]/scale/width],palm)
   for(let i=0;i<model.points.length;i++){
    const [x,y,,arm,fore]=model.points[i]
    if(side*x<=0||arm===0)continue
    const reach=clamp((shoulder[1]-y)/.52,0,1)
    positions[i]=add(positions[i],mul(delta,arm*reach*(.65+.35*fore)))
   }
  }
  for(const [i,j,k,c] of model.faces){
   for(const idx of [i,j,k]){b.p.push(...positions[idx]);b.c.push(...palette[c])}
  }
  point=torso
  const sy=shoulder[1],w=female?.157:.177
  // A continuous coat skirt covers the waist and matches the reference trousers.
  loft(wool,[[seated?0:-.083,w+.018,.147,.016],[.04,w+.011,.151,.015],[.155,w-.008,.128,.023],[.245,w-.005,.122,.026]],18)
  if(female)loft(ruth?trim:dark,[[.13,.158,.141,.023],[.16,.154,.138,.023]],18)
  if(!ruth)for(const s of [-1,1]){
   const top=[s*.07,sy+.058,.1],corner=[s*.128,sy-.015,.143]
   const fold=[s*.073,sy-.113,.179],tip=[0,.206,.172]
   tri(light,top,corner,fold);tri(light,top,fold,tip)
   tri(light,fold,[s*.115,sy-.089,.156],tip)
   const shirt=[[0,sy+.058,.134],[s*.07,sy+.048,.118],[s*.068,sy-.053,.173],[0,sy-.053,.18]]
   tri(white,shirt[0],shirt[1],shirt[2]);tri(white,shirt[0],shirt[2],shirt[3])
   tri(white,shirt[2],shirt[3],[0,.226,.183])
   tri(tint(white,.87),shirt[1],[0,sy+.034,.146],[s*.047,sy-.048,.182])
  }
  loft(wool,[[sy+.024,.144,.101,.012],[sy+.065,.109,.095,.012],[sy+.094,.073,.084,.012],[sy+.091,.053,.071,.012]],20)
  loft(white,[[sy+.025,.088,.104,.017],[sy+.06,.085,.099,.017],[sy+.09,.078,.09,.019]],16)
  if(id===0)loft(trim,[[.228,.003,.004,.186],[.3,.021,.008,.188],[sy-.046,.012,.008,.184],[sy-.017,.022,.012,.169],[sy+.023,.014,.011,.149]],8)
  if(!ruth)for(const y of [.023,.099,.172])oval(driver?accent:dark,0,y,.166-.06*y,.008,.008,.005,6)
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
   if(ruth){
    for(const s of [-1,1])oval(hair,s*.068,ey-.009,hz-.015,.035,.094,.084)
    oval(hair,0,ey+.078,hz,.095,.054,.105)
    oval(hair,0,ey-.046,hz-.059,.096,.071,.059)
   }else if(felt){
    loft(accent,[[ey+.046,0,0,hz],[ey+.042,.129,.146,hz],[ey+.055,.131,.148,hz],[ey+.065,.104,.119,hz],[crown+.012,.097,.11,hz],[crown+.029,.071,.08,hz],[crown+.03,0,0,hz]],18)
    loft(tint(accent,.68),[[ey+.06,.107,.121,hz],[ey+.082,.105,.12,hz]],18)
    oval(wool,.103,ey+.073,hz+.043,.017,.021,.025)
   }else loft(accent,[[crown-.054,.108,.12,hz],[crown-.026,.119,.127,hz,-.013],[crown+.012,.091,.096,hz,-.023],[crown+.029,0,0,hz,-.024]],18)
   if(id===1)oval('deb975',-.1,crown-.016,hz+.057,.018,.012,.016)
  }else{
   const y=ey+.05
   if(driver){
    loft(trim,[[y-.009,0,0,hz],[y-.012,.102,.122,hz],[y+.04,.107,.118,hz],[y+.067,.131,.145,hz+.007],[y+.088,.122,.139,hz+.008],[y+.093,0,0,hz]],18)
    loft(accent,[[y+.003,.105,.125,hz],[y+.024,.108,.125,hz]],18)
    oval('242428',0,y-.009,hz+.091,.095,.01,.083)
    oval(accent,0,y+.049,hz+.142,.018,.02,.006)
    for(const s of [-1,1])oval(accent,s*.136,sy+.009,.097,.019,.007,.013)
   }else if(scarf){
    loft(trim,[[y-.012,.097,.112,hz],[y+.053,.11,.124,hz],[y+.083,.092,.103,hz],[y+.09,0,0,hz]],16)
    oval(tint(trim,.79),0,y-.005,hz+.085,.102,.014,.067)
    oval(hair,0,ey-.059,ez+.022,.033,.009,.011)
    loft(accent,[[sy-.028,.126,.132,.035],[sy+.033,.128,.138,.03],[sy+.082,.103,.111,.025],[sy+.083,.064,.079,.023]],16)
    loft(accent,[[.294,.045,.009,.188,.034],[sy+.03,.054,.018,.175,.03]],8)
    loft(tint(accent,.76),[[.315,.046,.01,.189,.034],[.332,.046,.01,.189,.034]],8)
   }else{
   loft(trim,[[y,0,0,hz],[y,.144,.165,hz+.009],[y+.008,.145,.166,hz+.009],[y+.014,.101,.118,hz],[y+.092,.088,.104,hz],[y+.104,.06,.076,hz],[y+.093,0,0,hz]],20)
   loft(tint(trim,.54),[[y+.013,.102,.119,hz],[y+.04,.098,.116,hz]],20)
  }
   }
  if(ruth){
   loft(trim,[[.11,.187,.174,.018],[.154,.179,.164,.018]],18)
   loft(trim,seated?[[.048,.191,.16,.032],[.116,.186,.176,.018]]:[[.11,.186,.173,.018],[.11,.186,.173,.018]],18)
   ruthPin(tri,-.094,.348,.175)
  }
  for(let i=0;i<b.p.length;i+=3){
   const face=clamp((b.p[i+1]-hipY-.54)/.095,0,1)
   b.p[i]*=scale*mix(width,[1,.986,1.08,.964,1.044,1.062][id],face)
   b.p[i+1]*=scale;b.p[i+2]*=scale*mix(width,1,face)
  }
  return b
 }
}
