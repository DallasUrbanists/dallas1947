// C10, sheet 11. D72 items 12–13 and D134 plates 54–55, 59–63.
// One metric frame for the recessed portals, tower, dial and moving parts.
function mercPart(id){return /^C10-(P0[1-9]|R0[1-4])$/.test(id)}
const mercX=978.6,mercZ=44.65,mercY=112.15,mercDepth=6.54
function mercPlane(m,j){
 const a=j*Math.PI/2,u=Math.cos(a),v=-Math.sin(a)
 m.wall([mercX,mercZ],[mercX+u,mercZ+v])
}
function dialAngles(t){
 const cycle=n=>((t%n+n)%n)*2*Math.PI/n
 return [cycle(43200),cycle(3600)]
}
// Fixed buffer, four outward-facing pairs. Positive dial x is the observer's right.
function mercMovement(later=false){
 const m=landmarkMesh(2,[],()=>false,240),blades=[]
 const y=mercY+(later?6:0),r=later?3.23:4.57
 for(let j=0;j<4;j++){
  mercPlane(m,j)
  for(let k=0;k<2;k++){
   const d=mercDepth+.28+.095*k,w=r*(k?.033:.055),l=r*(k?.907:.614),tail=-r*.187
   const a=blades.length*36
   const p=(x,h,z=0)=>m.pos(x,y+h,d+z)
   const ink=later?'962d26':'29252a'
   m.face(p(-w,tail),p(w,tail),p(w*.71,l-w),p(-w*.71,l-w),ink)
   m.face(p(-w*.71,l-w),p(w*.71,l-w),p(0,l),null,ink)
   m.face(p(-w*.22,.27,.012),p(w*.22,.27,.012),p(0,l-.2,.012),null,later?'ff6850':'c49b57')
   blades.push({a,j,k})
  }
 }
 const b={...m.finish(),dynamic:true,dirty:true}
 const src=b.p.slice()
 let last=-1
 function seek(t){
  if(t===last)return
  last=t
  const angles=dialAngles(t)
  for(const {a,j,k} of blades){
   const u=Math.cos(j*Math.PI/2),v=-Math.sin(j*Math.PI/2)
   const c=Math.cos(angles[k]),s=Math.sin(angles[k])
   for(let i=a;i<a+36;i+=3){
    const x=(src[i]-mercX)*u+(src[i+2]-mercZ)*v,h=src[i+1]-y
    const dx=x*(c-1)+h*s
    b.p[i]=src[i]+u*dx;b.p[i+1]=y+h*c-x*s;b.p[i+2]=src[i+2]+v*dx
   }
  }
  b.dirty=true
 }
 return {b,seek}
}
function* buildMerc(level,later=false){
 const m=landmarkMesh(level,SECTIONS.C10,mercPart,[8300,35000,106000][level])
 const {hi,mid,mark,wall,pos,face,rect,trim,line,loop,lathe,blank,shell,title,rings,finish,glass,night,bronze,gold,stone,pale,iron,PI,sin,cos}=m
 const pink='b67f71',dark='68433f',salmon='cf9784',buff='c2a37e',terra='ad8e74',metal='80603f',lit='ffe6b1'
 const grit=['d8a692','935e57','be897e','865e56','dbab98']
 // Each jamb is coursed granite with thin returns, arrises and mineral flecks.
 function slab(x,y,d,w,h,t,k=0){
  trim(x,y,d,w,h,t,k%3===1?'ad746a':pink)
  if(!hi)return
  rect(x-w*.5+.018,y,d+.003,.027,h,salmon)
  rect(x+w*.5-.018,y,d+.003,.025,h,dark)
  let a=Math.floor(17209+Math.abs(x*543+y*89))
  function rand(){a=Math.imul(16807,a)>>>0;return a/4294967296}
  for(let i=0;i<Math.min(50,w*h*11);i++)
   rect(x+(rand()-.5)*(w-.08),y+(rand()-.5)*(h-.06),d+.005,.012+rand()*.036,.01+rand()*.019,grit[i%5])
 }
 function entrance(){
  // 27 ft banking-room window within the three-storey granite opening.
  const w=8.23
  rect(0,4.5,.018,w+1,9,night)
  for(let s of [-1,1]){
   if(mid){
    // Flagstaff shoes anchored to the upper jamb. No flag inventory for March 2.
    trim(s*5.12,5.06,.62,.346,.59,.173,bronze)
    face(pos(s*5.12+.048,5.03,.6),pos(s*5.12-.048,5.03,.6),pos(s*5.12-.039,8.64,3.55),pos(s*5.12+.039,8.64,3.55),metal)
    face(pos(s*5.12,4.98,.6),pos(s*5.12,5.08,.6),pos(s*5.12,8.69,3.55),pos(s*5.12,8.59,3.55),gold)
    m.bulb(s*5.12,8.57,3.55,.09,.19,gold)
   }
   if(!mid){rect(s*4.75,5.85,.23,1.25,11.7,pink);continue}
   for(let i=0;i<9;i++)slab(s*4.78,.15+(i+.5)*1.27,.49,1.24,1.259,.51,i)
   for(let i=0;i<3;i++)trim(s*(4.12+i*.105),5.86,.225+i*.089,.11,11.42,.26,[metal,salmon,dark][i])
   trim(s*5.41,5.86,.54,.12,11.42,.55,salmon)
   trim(s*4.8,.332,.57,1.34,.364,.58,dark)
   if(hi){
    // Projecting lanterns. Repeated metal straps and reeded diffuser.
    const x=s*4.8
    trim(x,2.56,.622,.51,2.63,.16,metal)
    for(let j=-2;j<=2;j++)trim(x+j*.071,2.58,.8-j*j*.018,.062,2.12,.205,lit)
    for(let y of [1.46,1.58,3.56,3.68])trim(x,y,.853,.47,.061,.28,bronze)
    for(let y of [1.31,3.83])trim(x,y,.773,.31,.17,.19,gold)
   }
  }
  slab(0,11.76,.5,11.02,.48,.53)
  rect(0,7.89,.055,w,6.9,glass)
  // The engraving shows a small central badge above the opening.
  // Reconstruct the raised outline only. No unsupported seal or lettering.
  trim(0,13.91,.39,6.43,3.18,.465,stone)
  if(mid){
   for(let i=0;i<3;i++)trim(0,12.74+i*.112,.61-i*.037,2.98-i*.26,.108,.29,metal)
   for(let i=-6;i<=6;i++){
    const a=i*PI/15
    line(.41*sin(a),13.96+.41*cos(a),1.23*sin(a),13.96+1.23*cos(a),.446,.069,bronze)
   }
   loop(0,13.95,.48,.83,.83,0,bronze)
   loop(0,13.95,.493,.769,.769,.058,gold)
   if(hi)for(let j=0;j<8;j++){
    const a=j*PI/4
    face(pos(0,13.95,.617),pos(.223*sin(a-.48),13.95+.223*cos(a-.48),.521),pos(.65*sin(a),13.95+.65*cos(a),.517),pos(.223*sin(a+.48),13.95+.223*cos(a+.48),.521),j%2?gold:salmon)
   }
  }
  for(let j=-3;j<=3;j++){
   const x=j*w/7
   if(mid){
    rect(x,7.97,.076,w/7-.08,6.67,j%2?'40515a':'4b5c61')
    if(hi)for(let s of [-1,1])rect(x+s*.48,7.92,.09,.065,6.6,'76695d')
   }
   trim(x-w/14,7.9,.217,.078,6.79,.165,metal)
   if(hi)rect(x-w/14,7.91,.22,.019,6.75,gold)
  }
  for(let y of [4.57,5.47,7.95,10.42,11.29])trim(0,y,.184,w,.068,.14,metal)
  // Stepped bronze grille over the transom, with tapered rays.
  if(mid){
   for(let j=-10;j<10;j++){
    let x=j*.38
    if(hi){line(x+.18,4.62,x+.18,5.35,.251,.018,metal);loop(x+.18,4.81,.265,.094,.094,.023,gold,0,2*PI,12)}
    line(x,4.62,x+.18,5.35,.241,.029,gold)
    line(x+.18,5.35,x+.36,4.62,.241,.029,metal)
   }
   for(let i=0;i<3;i++)trim(0,4.48+i*.052,.27-i*.02,8.32,.041,.19,[bronze,gold,bronze][i])
  }
  trim(0,4.04,.46,8.47,.79,.46,bronze)
  title('MERCANTILE NATIONAL BANK',0,4.06,.474,7.74,.342,lit)
  trim(0,3.54,1.91,8.62,.223,1.925,bronze,1,true)
  rect(0,3.54,1.915,8.56,.05,gold)
  if(hi){
   for(let i=-6;i<=6;i++){
    const x=i*.634
    trim(x,3.406,1.77,.039,.057,1.58,metal)
    for(let j=0;j<2;j++)lathe(x+.28,3.382,.68+j*.78,[[0,.083],[.007,.083],[.007,.112],[.04,.112]],j?lit:'e8c685',10)
   }
   for(let i=-4;i<=4;i++)trim(i*.91,3.414,1.85,.86,.012,.052,gold)
  }
  // Open walk to the door plane. No sill or plinth across the glazing.
  face(pos(-4.14,.15,.02),pos(4.14,.15,.02),pos(4.14,.15,.66),pos(-4.14,.15,.66),'b1a291')
  for(let i=-2;i<=2;i++){
   let x=i*1.612
   rect(x,1.769,.063,1.56,3.23,glass,.66)
   trim(x-.784,1.785,.224,.092,3.27,.217,metal)
   trim(x,2.77,.17,1.56,.121,.16,metal)
   if(!mid)continue
   for(let s of [-1,1]){
    let a=x+s*.391
    for(let y of [.29,2.62])trim(a,y,.144,.747,y<1?.266:.105,.125,bronze)
    for(let u of [-1,1])trim(a+u*.358,1.42,.154,.048,2.44,.131,metal)
    if(hi){
     trim(a,1.026,.182,.7,.098,.061,metal)
     const h=x+s*.162
     for(let y of [.99,1.57])trim(h,y,.275,.071,.071,.144,gold)
     lathe(h,.93,.272,[[0,.027],[.08,.036],[.11,.024],[.59,.024],[.62,.036],[.68,.027]],gold,10)
     rect(a,.302,.146,.62,.14,metal)
     rect(a,3.117,.094,.032,.548,gold)
    }
   }
  }
 }
 function shop(x,w,i){
  const doorway=i%4===1
  rect(x,2.04,.025,w,3.84,night)
  const y=doorway?1.93:2.11
  rect(x,y,.061,w-.27,doorway?3.48:3.21,glass, .87+(i%4)*.054)
  if(!doorway)slab(x,.33,.25,w-.22,.36,.27,i)
  for(const s of [-1,1]){
   if(mid)trim(x+s*(w*.5-.135),2,.23,.058,3.72,.23,metal)
   rect(x+s*w*.164,2,.106,.045,3.68,bronze)
  }
  trim(x,3.018,.159,w-.19,.092,.134,metal)
  if(doorway){
   trim(x,1.52,.142,.063,2.73,.122,metal)
   if(mid)for(let s of [-1,1])trim(x+s*.15,1.29,.195,.052,.647,.066,gold)
  }else if(hi){
   // Display shelves and small stepped plinths behind the frame.
   for(let j=-1;j<=1;j++){
    const p=x+j*w*.322
    rect(p,.733,.077,w*.25,.412,'54443a')
    rect(p,.962,.079,w*.25,.033,lit)
    for(let k=-1;k<=1;k++){
     const f=p+k*w*.069,h=.19+((i+j+k+6)%3)*.093
     rect(f,.99+h/2,.087,w*.054,h,['ae7953','c1a976','80564b'][k+1])
     rect(f,1+h*.51,.092,w*.04,.059,'ddc598')
    }
   }
  }
  if(hi)for(let j=0;j<3;j++)slab(x-w*.5,.15+1.227*(.5+j),.293,.242,1.222,.318,j)
  else rect(x-w*.5,1.98,.26,.235,3.72,pink)
 }
 function bankBay(x,w,i){
  for(let j=0;j<2;j++)shop(x+w*(j-.5)/2,w/2,2*i+j)
  trim(x,4.048,.32,w,.537,.34,pink)
  rect(x,4.246,.328,w,.049,salmon)
  rect(x,8.06,.03,w*.614,7.28,'716459')
  for(const y of [6.21,9.79]){
   rect(x,y,.062,w*.547,2.936,glass,.95+(i%3)*.041)
   if(mid){
    for(const s of [-1,1]){
     trim(x+s*w*.281,y,.153,.087,3,.167,bronze)
     rect(x,y+s*.79,.119,w*.54,.061,bronze)
    }
    trim(x,y-1.495,.276,w*.586,.122,.277,stone)
    if(hi){
     rect(x,y,.119,.045,2.88,bronze)
     rect(x,y+.807,.125,w*.54,.012,gold)
    }
   }
  }
  trim(x,8.004,.134,.571*w,.629,.125,'c9ac86')
  if(hi){
   for(let k=0;k<3;k++)rect(x,7.797+.19*k,.14,.524*w,.022,terra)
   for(let k=-2;k<=2;k++)trim(x+k*w*.104,8,.17,w*.058,.441,.04,pale)
  }
  for(const s of [-1,1]){
   const a=x+s*w*.351
   trim(a,7.998,.29,w*.122,7.18,.325,stone)
   if(hi){
    for(let j=-2;j<=2;j++){
     const h=a+w*.021*j
     line(h,4.58,h,11.39,.295,.031,'87745e')
     line(h+.021,4.58,h+.021,11.39,.297,.012,pale)
    }
    for(let j=1;j<8;j++)rect(a,4.405+.899*j,.302,w*.12,.014,'927f66')
    for(let y of [4.548,11.44])trim(a,y,.332,w*.136,.159,.21,pale)
   }
  }
 }

 function frontage(A,B,end){
  const w=wall(A,B),n=end?2:11
  if(later){
   for(let i=0;i<(end?12:22);i++){
    let t=w/(end?12:22),x=t*(i+.5)
    rect(x,7.93,.61,t,15.81,glass,i%4===0?1.24:1)
    trim(x-t*.5,7.98,.717,.073,15.76,.238,'bac0bd')
    if(!end||Math.abs(x-w/2)>4.2)rect(x,.54,.74,t,.78,'31423e')
   }
   for(let y of [3.44,4.23,7.77,11.65,12.31,15.64])trim(w/2,y,.77,w,.119,.226,'bdc7c6')
   if(end)trim(w/2,3.38,2.5,9,.188,2.12,'696e69',1,true)
   return
  }
  const side=end?(w-11)/2:w
  for(let s=0;s<=(end?1:0);s++){
   for(let i=0;i<n;i++){
    const dw=side/n,x=s*(w-side)+(i+.5)*dw
    bankBay(x,dw,i+s*n)
   }
  }
  for(let [y,h,d] of [[12.097,.221,.33],[12.29,.105,.197],[15.61,.267,.276],[15.82,.096,.34]])
   trim(w/2,y,d,w,h,d+.045,stone)
  const b=end?11:22
  for(let i=0;i<b;i++){
   const x=w*(i+.5)/b,l=w/b
   rect(x,13.966,.031,l-.522,2.38,glass)
   if(mid){
    trim(x,12.744,.198,l-.41,.117,.21,pale)
    rect(x,14.469,.061,l-.522,.064,metal)
    rect(x,13.966,.062,.069,2.38,bronze)
   }
  }
  if(end){
   const pt=pos(w/2,0,0)
   wall([pt[0],pt[2]],B)
   entrance()
  }
 }
 // Respect the nine C10 heights. Omit buried elevations when adjoining tiers meet.
 mark('01   Surveyed setbacks')
 for(const [id,r] of Object.entries(rings)){
  if(id.startsWith('R'))continue
  if(r.h>15.85)shell(id,r.h,buff,15.85)
 }
 // Separate stone base stops at the wall behind the door leaves.
 blank(956.54,12.14,34.39,59.67,15.85,stone)
 mark('02   Main Street')
 frontage([990.93,71.81],[956.54,71.81],true)
 yield
 mark('03   Commerce Street')
 frontage([956.54,12.14],[990.93,12.14],true)
 yield
 mark('04   Ervay banking hall')
 frontage([956.54,71.81],[956.54,12.14],false)
 for(let x of [956.54,990.93])for(let z of [12.14,71.81]){
  blank(x-.214,z-.214,.428,.428,4.3,later?'52605f':pink)
  blank(x-.166,z-.166,.332,.332,15.887,later?'aac0c7':stone,4.3)
 }
 yield
 mark('05   East drive and service bays')
 for(let i=1;i<=4;i++){
  const id='R0'+i,r=rings[id],h=r.h
  shell(id,h,buff)
  const w=wall(r.p[1],r.p[2])
  for(let j=0;j<Math.round(w/3);j++){
   const x=(j+.5)*w/Math.round(w/3)
   rect(x,2,.057,2.44,3.7,i===2?'494744':glass)
   if(i===2&&mid)for(let t=1;t<12;t++)rect(x,t*.31,.067,2.44,.044,'68635c')
   if(i!==2)trim(x,1.18,.35,2.53,.178,.396,stone)
   if(h>6)rect(x,6.1,.044,1.77,2.08,glass)
  }
  trim(w/2,h,.19,w,.21,.23,pale)
 }

 function above(x,z){
  let h=0
  for(const [id,r] of Object.entries(rings)){
   let inside=false
   for(let i=0;i<r.p.length;i++){
    let [a,b]=r.p[i],[c,d]=r.p[(i+1)%r.p.length]
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
   }
   if(inside)h=Math.max(h,r.h)
  }
  return h
 }
 mark('06   Office ribbons and terra cotta')
 for(let [id,r] of Object.entries(rings)){
  if(r.h<=16)continue
  for(let i=0;i<r.p.length;i++){
   const w=wall(r.p[i],r.p[(i+1)%r.p.length])
   const count=Math.max(1,Math.round(w/2.68)),b=w/count
   for(let j=0;j<count;j++){
    const x=b*(j+.5),[X,,Z]=pos(x,0,.04),lo=Math.max(15.85,above(X,Z))
    const n=r.h>90?23:r.h>40?9:3,step=(r.h-15.85)/n
    if(lo>=r.h-.1)continue
    const l=b*.542
    // A late oblique shows the east service wall with only two slit stacks.
    const service=X>990.93&&id==='P05'
    if(service&&j!==1&&j!==count-2)continue
    if(!service)rect(x,(r.h+lo)/2,.024,l+.09,r.h-lo,'a18b78')
    for(let k=0;k<n;k++){
     const y=15.85+step*(k+.5)
     if(y<lo+1)continue
     if(service){rect(x,y,.065,.587,1.76,glass);continue}
     const color=(k*41+i*31+j*7)%11<3?'58666d':glass
     rect(x,y,.052,l,step*.637,color,1,-3)
     if(mid){
      rect(x,y-.418*step,.064,l,.157*step,terra)
      rect(x,y+.205,.089,l,.068,'b6a291')
      if(hi){
       trim(x,y-step*.329,.156,l+.086,.118,.164,'d5ba96')
       rect(x,y,.101,.056,step*.645,bronze)
       for(let u of [-1,1])rect(x+l*.43*u,y-.427*step,.097,.032,.46,'7b5e4c')
      }
     }
    }
    if(mid){
     trim(x-b*.425,(r.h+lo)/2,.158,b*.115,r.h-lo,.16,'d2b593')
     trim(x,r.h-.185,.192,b,.37,.23,pale)
     if(hi)for(let u of [-1,1])rect(x+u*b*.36,(r.h+lo)/2,.082,.063,r.h-lo,'a88763')
    }
   }
  }
  yield
 }
 mark('07   Mechanical floors and clock pavilion')
 const Y=mercY+(later?6:0),base=Y-6.31,top=Y+6.38
 function block(w,d,y,h,col){blank(mercX-w/2,mercZ-d/2,w,d,y+h,col,y)}
 block(17.2,20.85,97.83,3.33,buff)
 block(16.77,17.51,101.16,base-101.16,stone)
 block(13.08,13.08,base,12.69,stone)
 for(let j=0;j<4;j++){
  mercPlane(m,j)
  for(const [y,w,d] of [[97.91,17.2,j%2?8.6:10.425],[101.11,16.36,j%2?8.385:8.755]]){
   trim(0,y,d+.245,w,.325,.261,pale)
   for(let i=-3;i<=3;i++){
    rect(i*2.13,y+1.66,d+.058,1.61,2.16,glass)
    if(mid)for(let r=0;r<6;r++)rect(i*2.13,y+.83+r*.33,d+.082,1.64,.075,metal)
   }
  }
  if(later)for(let k=0;k<2;k++)rect(0,106.6+k*3.18,8.79,15.8,2.2,glass)
  for(let u of [-1,1]){
   trim(5.98*u,Y,6.783,.77,12.56,.32,pale)
   if(mid)for(let v=-1;v<=1;v++)rect((5.98+v*.169)*u,Y,6.8,.085,12.29,terra)
  }
 }
 yield
 mark('08   Four clock faces')
 for(let j=0;j<4;j++){
  mercPlane(m,j)
  const N=hi?96:mid?64:32
  function ring(r,w,d,col){loop(0,Y,mercDepth+d,r,r,w,col,0,2*PI,N,mid?.032:0)}
  if(!later){
   ring(4.877,.367,.062,'ae9070')
   if(mid){ring(4.816,.081,.113,pale);ring(4.743,.068,.152,metal)}
   ring(4.69,.141,.191,metal)
   ring(4.57,0,.206,'ffedc2')
   if(hi)ring(4.493,.026,.217,'b58351')
  }
  const r=later?3.23:4.57
  for(let i=0;i<60;i++){
   let a=i*PI/30,u=sin(a),v=cos(a),major=i%5===0
   if(!major&&(later||!mid))continue
   const h=major?(later?.685:.753):.865
   const tick=(f,t,w,d,c)=>line(f*r*u,Y+f*r*v,t*r*u,Y+t*r*v,mercDepth+d,w,c)
   tick(h,.966,major?(later?.47:.31):.059,.232,later&&i%15?'ad5244':iron)
   if(major&&hi)tick(h+.02,.935,.075,.241,later?'e8b391':'8d6942')
  }
  loop(0,Y,mercDepth+.445,.365,.365,0,bronze,0,PI*2,24)
  loop(0,Y,mercDepth+.453,.232,.232,0,gold,0,PI*2,18)
 }
 yield
 mark('09   Stepped cap and mast')
 block(13.63,13.63,top-.17,.41,pale)
 if(later){
  // Comparison only. The game never requests the 1958 weather spire.
  for(let j=0;j<4;j++){
   mercPlane(m,j)
   face(pos(-2.91,top,2.91),pos(2.91,top,2.91),pos(.81,top+18,.81),pos(-.81,top+18,.81),j%2?stone:pale)
   for(let i=0;i<16;i++)rect(0,top+1+i,2.91-(1+i)*.116+.05,.22,.38,iron)
  }
  lathe(0,top+17.98,0,[[0,.94],[.27,1.93],[.51,1.93],[.85,.81],[16.64,.41],[17.07,0]],bronze,24)
  for(let j=0;j<8;j++){
   const a=j*PI/4
   wall([mercX,mercZ],[mercX+cos(a),mercZ+sin(a)])
   // Four superposed rays on each of the eight axes.
   for(let k=0;k<4;k++){
    const h=top+17.74+.36*k
    face(pos(-.31,h,1),pos(0,h+.16,2.56+.21*k),pos(.31,h,1),pos(0,h-.11,.87),pale)
   }
   rect(0,top+26.9,.91,.063,14.47,bronze)
  }
  for(let i=0;i<24;i++)lathe(0,top+20+.596*i,0,[[0,.99],[.116,.99]],'a6a9b2',32)
 }else{
  for(let [y,w,h] of [[top,11.8,3.4],[top+3.4,9.2,3.1],[top+6.5,6.7,2.41],[top+8.91,4.39,2.16]]){
   block(w,w,y,h,buff)
   block(w+.44,w+.44,y+h-.22,.22,pale)
   if(mid)for(let j=0;j<4;j++){
    mercPlane(m,j)
    for(let i=-1;i<=1;i++)rect(i*w*.251,y+.47*h,w/2+.016,w*.114,h*.61,bronze)
   }
  }
  // Tapered four-legged steelwork, working platforms, ladder and obstruction lamp.
  const root=top+11.07
  for(let j=0;j<4;j++){
   mercPlane(m,j)
   const q=(i,s)=>pos(s*(1.69-i*.134),root+i*1.657,1.69-i*.134)
   function bar(i,a,k,b,t,col){
    face(q(i,a-t),q(i,a+t),q(k,b+t),q(k,b-t),col)
   }
   for(let i=0;i<10;i++){
    if(hi)for(let u of [-1,1]){
     let d=1.69-i*.134
     rect(u*d,root+i*1.657,d+.061,.22,.204,metal)
     for(let k of [-1,1])rect(u*d+.058*k,root+i*1.657,d+.068,.03,.03,stone)
    }
    for(let s of [-1,1]){
     bar(i,s,i+1,s,.071,iron)
     if(mid||s===1)bar(i,s,i+1,-s,.035,bronze)
    }
    rect(0,root+i*1.657,1.694-i*.134,3.38-i*.268,.096,iron)
   }
   if(hi&&j===2){
    for(let s of [-1,1])line(s*.259,root,s*.259,root+16.62,.32,.053,iron)
    for(let i=0;i<54;i++)rect(0,root+.307*i,.34,.57,.048,iron)
   }
  }
  for(let i of [4,8,10]){
   const w=4.49-.268*i,y=root+1.657*i
   block(w,w,y,.11,iron)
   if(mid)for(let j=0;j<4;j++){
    mercPlane(m,j)
    for(let k=-2;k<=2;k++)trim(k*w*.239,y+.46,w*.492,.045,.88,.041,bronze)
    rect(0,y+.88,w*.492,w,.045,bronze)
   }
  }
  lathe(0,root+16.57,0,[[0,.29],[.54,.29],[.63,.176],[3.97,.12],[4.04,.25],[4.21,.25]],iron,10)
  lathe(0,root+20.78,0,[[0,.197],[.312,.181],[.414,0]],'fa5130',10)
 }
 return finish()
}
