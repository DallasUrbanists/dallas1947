// Southwestern Life, Main and Akard. Block 77, sheet 8. Survey rings are
// partitioned sections, including the contiguous lift and stair strips.
// The site is idle. Work in progress is documented, the floor reached is not.
function lifePart(id){return /^C9-(P0[123]|R0[12])$/.test(id)}
function* buildLife(level){
 const era=1947
 const {hi,mid,stone,pale,edge,sand,deep,brick,iron,bronze,patina,slate,gold,shade,glass,night,
  sin,cos,PI,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,bulb,course,shell,blank,title,finish}=
  landmarkMesh(level,SECTIONS.C9,lifePart,[7400,28000,87000][level])
 const T=rings.P01.p,S=rings.P02.p,A=rings.P03.p,L=rings.R01.p,Q=rings.R02.p
 const roof=192*.3048,step=204*.3048,core=rings.R01.h,wing=rings.P02.h,base=.15
 const pitch=(roof-13.11-1.57)/13,stone2='c7b9a4',terra='a47459',clay='844c3d',soot='453431',ink='253c39',cream='ebdcba'
 const steel='594943',timber='ab7e50',cement='aba398',tar='6b6961'
 const lintels=['915744','985c49','834d40','8d5342'],shades=['71665a','9c8971','b29b7d','c8b291']
 const hash=(i,j)=>(Math.imul(i+31,13477)^Math.imul(j+17,7793))>>>0
 const glyph={W:'0006336660',V:'003660',J:'10606035560605',Y:'003360 3336'}
 const letters=(s,x,y,d,w,h,c=cream)=>title(s,x,y,d,w,h,c,glyph)
 // Keep the street wall open at the recessed entrances. The shop returns
 // and floor are modeled below. The original land polygons remain solid for walking.
 function body(id,top,omit){
  const {p,t}=rings[id]
  for(let i=0;i<p.length;i++){
   const w=wall(p[(i+1)%p.length],p[i]),start=omit.includes(i)?4.78:0
   rect(w/2,(top+start)/2,0,w,top-start,brick,1,-2)
  }
  for(let i=0;i<t.length;i+=6){
   const at=j=>{const a=metres({x:t[i+j],z:t[i+j+1]});return [a.x,top,a.z]}
   face(at(0),at(2),at(4),null,tar)
  }
 }
 mark('01  Tower and two-storey return')
 body('P01',roof,[2,3]);body('P02',wing,[3]);shell('R01',core,brick,0,tar);shell('R02',step,brick,0,tar)
 // I81 is a superposed zone. Interpolate it between the surveyed step
 // corners. The short inset on the south follows the small jog in P01.
 const cut=T[4][0]+(T[6][0]-T[4][0])*120/368
 blank(cut,T[4][1],T[6][0]-cut,11.88,step,brick,roof)
 blank(T[6][0],T[7][1],T[8][0]-T[7][0],8.76,step,brick,roof)
 function sash(x,y,w,h,i,j,raised=false,service=false){
  const n=hash(i,j),k=.89+(n%17)*.01,d=raised?.106:.042
  if(!mid){
   rect(x,y,d,w+.16,h+.16,shade)
   rect(x,y,d+.022,w,h,glass,k)
   if(!service)rect(x,y-h*.5-.06,d+.045,w+.22,.104,raised?pale:stone2)
   return
  }
  rect(x,y,d,w+.16,h+.18,soot)
  rect(x,y,d+.009,w,h,glass,k)
  const h2=(n%6+1)*h/12
  if(n%7<3)rect(x,y+(h-h2)*.5,d+.015,w-.045,h2,shades[(n>>3)%4],.94)
  const col=raised?pale:stone2
  rect(x,y+.04,d+.04,w+.06,.056,col,.91)
  if(hi){
   for(const s of [-1,1]){
    trim(x+s*(w/2+.042),y,d+.123,.084,h+.112,.15,col,.86)
    trim(x,y+s*(h/2+.03),d+.11,w,.065,.122,col,.84)
   }
   rect(x,y+h*.5-.08,d+.033,w,.121,shade,.85)
   if(!service)trim(x,y+.048,d+.105,w,.045,.07,stone2)
  }else for(const s of [-1,1])rect(x+s*(w/2+.034),y,d+.05,.074,h,col)
  if(!service||hi)trim(x,y-h*.5-.115,d+.184,w+.27,.122,d+.21,raised?stone:terra)
 }
 function shadeHood(x,y,d,w,h,t,c,stripe){
  const at=(u,f)=>pos(x+u*w,y-h*f,d+f*t)
  let n=hi?16:1
  for(let j=0;j<n;j++){
   const a=j/n-.5,b=(j+1)/n-.5,col=stripe&&j%2?cream:c
   face(at(a,0),at(b,0),at(b,1),at(a,1),col,.94)
   rect(x+(a+b)*w/2,y-h-.085,d+t,w/n,.17,col,.72)
  }
  for(const i of [-.5,.5])face(at(i,0),at(i,1),pos(x+i*w,y-h,d),null,c,.66)
 }
 function storefront(x,W,s,style){
  const wide=style==='lobby',door=wide?2.37:1.27,q=W*.5,f=wide?.84:.59,h=wide?3.08:2.72
  const jamb=wide?.41:.23
  for(const a of [-1,1]){
   const w=q-door/2-jamb,c=x+a*(q-jamb-w/2),r=x+a*door/2
   trim(x+a*(q-jamb/2),2.405,.19,jamb,4.81,.82,stone)
   trim(c,.321,.071,w,.642,.48,'665750')
   trim(c,.71,.111,w,.136,.31,edge)
   rect(c,1.88,.023,w,2.236,glass,1.08)
   rect(c,1.29,.038,w-.1,.93,'53514a')
   if(mid){
    for(let k=0;k<4;k++){
     const t=(k-1.5)*w*.21
     rect(c+t,.95+.057*(k%3),.051,w*.197,.376+.114*(k%3),[terra,stone2,deep,bronze][k],.87)
     if(hi)trim(c+t,1.22+.114*(k%3),.062,w*.132,.175,.075,['645041','ab8b66','7a6254','574b44'][k])
    }
    rect(c,2.23,.055,.055,1.56,bronze)
    trim(r,1.63,.098,.087,2.98,.25,bronze)
   }
   face(pos(r,base,.025),pos(r,base,-f),pos(r,h,-f),pos(r,h,.025),wide?edge:bronze,.83)
   if(hi)for(let k=0;k<5;k++)rect(x+a*(q-jamb/2),.6+k*.84,.195,jamb,.02,deep)
  }
  // No sill, plinth or stone course spans the entrance.
  face(pos(x-door/2,base,-f),pos(x+door/2,base,-f),pos(x+door/2,base,.041),pos(x-door/2,base,.041),edge)
  face(pos(x-door/2,h,-f),pos(x+door/2,h,-f),pos(x+door/2,h,.04),pos(x-door/2,h,.04),bronze)
  rect(x,(h+base)/2,-f,door,h-base,iron)
  for(const a of [-1,1]){
   rect(x+a*door*.25,(h+base)/2+.13,.034-f,door/2-.117,h-base-.54,'304047',1,-3)
   if(mid){
    trim(x+a*.117,1.17,.129-f,.031,.38,.117,gold)
    rect(x+a*door*.25,.295,.043-f,door/2-.085,.21,bronze)
   }
  }
  trim(x,h+(4.81-h)*.5,.007,W-2*jamb,4.81-h,.23,bronze)
  rect(x,4.225,.032,W-2*jamb-.115,.982,glass)
  if(mid)for(let i=-4;i<=4;i++)rect(x+i*(W-2*jamb)/9,4.225,.061,.039,.994,bronze)
  trim(x,3.37,.186,W-2*jamb,.66,.24,ink)
  if(s)letters(s,x,3.37,.198,W-2*jamb-.32,.345)
  if(wide){
   trim(x,3.87,1.92,W-.27,.19,2,bronze,.96,true)
   trim(x,3.804,1.96,W-.24,.052,.072,gold)
   if(mid)for(let i=-2;i<=2;i++){
    trim(x+i*.83,3.749,1.78,.057,.114,1.87,iron)
    if(hi)lathe(x+i*.83,3.61,1.53,[[0,.053],[.09,.116],[.202,.08]],pale,8)
   }
  }else if(style==='blind')shadeHood(x,3.024,.13,W-.39,.49,1.09,era===1913?stone:'576955',true)
 }
 function crown(w,bays){
  for(const [y,h,d,c] of [[roof-1.6,.27,.28,stone],[roof-1.11,.39,.46,sand],[roof-.58,.25,1.06,edge],[roof-.34,.18,1.29,stone],[roof-.08,.236,1.41,pale],[roof+.097,.13,1.47,bronze]]){
   trim(w/2,y,d,w+2*d,h,d+.01,c)
  }
  for(let i=0;i<bays*4;i++){
   const x=(i+.5)*w/(4*bays)
   trim(x,roof-.844,1.027,.357,.429,1.03,stone)
   if(hi){
    trim(x,roof-1.023,.742,.273,.303,.77,edge)
    loop(x,roof-.862,1.039,.118,.123,.044,sand,0,2*PI,10)
    for(let k of [-.49,0,.49])trim(x+k,roof-.426,1.248,.142,.132,.23,stone2)
   }
  }
 }
 function front(U,V,bays,side,low=false){
  const w=wall(U,V),span=w/bays
  rect(w/2,6.963,.023,w,4.365,stone2)
  if(!low){
   rect(w/2,11.08,.022,w,4.16,stone2)
   rect(w/2,roof-5.705,.018,w,11.41,stone2)
   for(const [y,h,d,c] of [[9.12,.34,.51,stone],[9.45,.135,.71,pale],[12.92,.36,.37,stone],[13.18,.116,.49,pale],[roof-11.74,.26,.44,sand],[roof-11.55,.184,.59,pale]])course(w,y,h,d,c)
   crown(w,bays)
  }else{course(w,wing-.28,.34,.45);course(w,wing,.175,.54,pale)}
  course(w,4.88,.22,.31,pale)
  for(let b=0;b<bays;b++){
   const x=(b+.5)*span
   const label=era===1913?'':low?(b===0?'RESTAURANT':''):side?(b===0?'CIGARS':''):['SOUTHWESTERN LIFE','STEIN BROS','WORMSER','FLAGG BROS','CIGARS'][b]
   storefront(x,span,label,!side&&b===0||side&&!low&&b===1?'lobby':(b%2||low?'blind':'flat'))
   for(const a of [-1,1]){
    const r=x+a*(span/2-.186)
    trim(r,6.942,.218,.372,3.94,.243,stone)
    if(mid){
     trim(r,8.657,.365,.401,.364,.371,sand)
     trim(r,8.445,.274,.394,.072,.295,pale)
    }
    if(!low){
     trim(r,30.68,.155,.374,34.94,.18,lintels[b%4])
     trim(r,roof-5.69,.231,.374,7.9,.25,stone)
     if(hi){
      trim(r,roof-2.11,.4,.401,.421,.416,sand)
      for(let n=0;n<3;n++)rect(r,roof-2.012-n*.095,.407,.359,.041,pale)
      for(let n=0;n<5;n++)rect(r,11.98-n*.535,.067,.365,.022,edge)
     }
    }
   }
   for(let j=-1;j<=1;j++){
    const t=x+j*(span-.64)/3,v=(span-.64)/3-.282
    sash(t,6.994,v,2.63,b*3+j,1,true)
    if(low)continue
    sash(t,11.103,v,2.19,b*3+j,2,true)
    for(let k=0;k<13;k++){
     const y=13.11+(k+.5)*pitch,upper=k>=10,id=b*3+j,seed=hash(id+side*23,k)
     if(mid&&!upper){
      rect(t,y+1.263,.019,v+.26,.329,lintels[(seed>>5)%4],.956)
      if(hi){
       for(let a of [-1,1])rect(t+a*(v/2+.112),y,.028,.103,2.3,lintels[seed%4])
       rect(t,y-.003,.031,v+.111,2.34,shade,.82)
      }
     }
     sash(t,y,v-.134,k===12?2.33:2.086,id+(side?30:0),k+3,upper)
     if(side&&mid&&k<10&&era!==1948&&(era===1913?seed%3!==0:seed%13===1))
      shadeHood(t,y+.99,.214,v+.088,.814,.672,'c7b28f',false)
    }
   }
   if(!low&&mid){
    trim(x,roof-1.96,.264,span-.882,.358,.27,sand)
    for(let n=-3;n<=3;n++)line(x+n*.48-.16,roof-2.076,x+n*.48+.16,roof-1.84,.282,.071,pale)
    if(hi)for(let s of [-1,1])loop(x+s*span*.383,roof-1.984,.28,.185,.185,.047,pale,0,PI*2,12,.09)
   }
  }
 }
 mark('02  Main • five triplet bays and shop entrances')
 front(T[2],T[3],5,false)
 yield
 mark('03  Akard • three bays and restaurant')
 front(T[3],T[4],3,true)
 front(S[3],S[4],2,true,true)
 yield
 mark('04  Light court, stair, service façades and coping')
 function rear(U,V,top,bottom,count,panels=false){
  const w=wall(V,U)
  for(const [y,h,d] of [[top-.42,.77,.118],[top+.01,.19,.235]])trim(w/2,y,d,w,h,d+.02,edge)
  for(let i=0;i<count;i++){
   const x=(i+.5)*w/count
   for(let j=0;j<=16;j++){
    let y=j===0?2.64:j===1?6.97:j===2?11.11:13.11+(j-2.5)*pitch
    if(y<bottom+1.2||y+1.27>top)continue
    if(panels&&j<5)trim(x,y,.038,1.55,2.837,.147,'625044')
    else if(mid)sash(x,y,1.012,1.93,i+15,j,false,true)
    else rect(x,y,.078,1.067,1.936,glass,.89)
    if(hi)trim(x,y+1.123,.083,1.456,.156,.097,clay)
   }
  }
 }
 rear(T[6],T[4],roof,wing,7)
 rear(T[7],T[6],roof,wing,1)
 rear(T[8],T[7],roof,wing,2)
 rear(L[2],L[1],core,era===1913?0:17.07,2)
 rear(L[3],L[2],core,roof,2)
 rear(L[0],L[3],core,step,0)
 rear(L[1],L[0],core,step,0)
 rear(Q[1],Q[0],step,wing,1)
 rear(Q[2],Q[1],step,era===1913?wing:17.07,0)
 rear(Q[0],Q[3],step,wing,1)
 rear(T[2],T[1],roof,0,1,era!==1913)
 rear(S[5],S[4],wing,0,9)
 rear(S[6],S[5],wing,0,era===1913?2:0)
 const east=T[8][0],south=T[4][1]
 rear([T[6][0],south],[cut,south],step,roof,4)
 rear([cut,south],[cut,south+11.88],step,roof,4)
 rear([cut,south+11.88],[east,south+11.88],step,roof,6)
 rear([east,T[7][1]],T[7],step,roof,2)
 rear(T[7],T[6],step,roof,1)
 if(mid){
  // Four shaft positions share a single lift enclosure.
  const w=wall(L[2],L[3])
  for(let i=0;i<4;i++){
   let x=(i+.5)*w/4
   rect(x,62.642,.076,.81,1.19,iron)
   for(let j=-4;j<=4;j++)rect(x,62.642+.114*j,.111,.788,.047,bronze)
  }
  for(let i=0;i<3;i++){
   blank(717.6+i*5.82,46.16,2.7,1.56,wing+.38,edge,wing)
   blank(717.54+i*5.82,46.10,2.82,1.68,wing+.459,slate,wing+.38)
  }
 }
 mark('05  Mast and corner blade')
 wall(T[2],T[3])
 const w=Math.hypot(T[2][0]-T[3][0],T[2][1]-T[3][1])
 lathe(w-.91,roof,-.89,[[0,.248],[.46,.21],[.58,.094],[9.55,.048],[9.63,0]],stone,hi?12:6)
 if(mid)bulb(w-.91,roof+9.52,-.89,.121,.235,gold)
 if(era!==1913){
  // Vertical insurance blade. Bell catches the foot, the canyon card
  // shows the letter arrangement. No inferred brand for the cigar stand.
  const [x,,z]=pos(w-.17,0,0),Z=z-.15
  for(const y of [7.62,14.25,21.77]){
   trim(w-.17,y,1.69,.16,.152,1.84,bronze,1,true)
  }
  wall([x, Z],[x,Z+1])
  trim(1.196,14.665,.181,1.315,15.16,.362,ink,1,true)
  trim(1.196,6.771,.229,2.03,1.359,.458,ink,1,true)
  for(const a of [-1,1]){
   if(a<0)wall([x,Z+2.392],[x,Z+1.392])
   for(const s of [-1,1]){
    rect(1.196+s*.579,14.72,.195,.047,14.917,gold)
    rect(1.196,6.771+s*.592,.243,1.883,.046,gold)
   }
   letters('LIFE',1.196,6.771,.252,1.692,.742)
   for(let j=0;j<12;j++)letters('SOUTHWESTERN'[j],1.196,21.497-1.198*j,.213,.935,.828)
  }
 }
 yield
 // Completed height and bays control the partial frame. Follow the very
 // slight skew at the Main frontage. Keep the perimeter hoarding on site.
 const W=wall(A[2],A[3]),D=A[2][1]-A[0][1]-.25,B=W/4,R=D/5
 const levels=[.15,4.96,9.03,13.061,rings.P03.h]
 if(era===1947){
  mark('06  Site • cast floors and open perimeter')
  function box(x,y,z,w,h,d,c,k=1){trim(x,y,-z+d*.5,w,h,d,c,k,true)}
  for(let j=0;j<3;j++){
   const y=levels[j]
   box(W*.5,y-.141,D*.5,W,.28,D,j?cement:tar)
   if(j)for(let a=0;a<=5;a++)box(W/2,y-.384,.19+a*(D-.38)/5,W,.44,.366,cement,.86)
   for(let a=0;a<=4;a++)for(let b=0;b<=5;b++){
    const x=.24+a*(W-.48)/4,z=.24+b*(D-.48)/5
    let h=levels[j+1]-y
    if(j===2&&a<2&&b<3)continue
    box(x,y+h*.5,z,.445,h,.445,cement,.944+(hash(a,b)%5)*.013)
    if(mid)box(Math.max(.365,Math.min(W-.365,x)),y+h-.344,Math.max(.365,Math.min(D-.365,z)),.722,.36,.723,cement,.91)
   }
  }
  yield
  mark('07  Joists, lagging and early infill')
  for(let a=0;a<=5;a++){
   const x=a<3?W*.735:W*.5,w=a<3?W*.53:W,z=.24+a*(D-.48)/5
   box(x,12.913,z,w,.303,.138,steel)
   if(mid)for(let s of [-1,1])box(x,12.913+s*.154,z,w,.034,.261,steel,.86)
  }
  for(let a=0;a<=4;a++){
   const x=.24+a*(W-.48)/4
   let d=a<2?(D-.48)*.4:D-.48
   box(x,12.931,D-.24-d/2,.197,.259,d,steel)
  }
  for(let a=0;a<14;a++){
   const x=W*.528+a*.707
   box(x,13.106,D*.5,.086,.143,D,steel)
   if(hi)box(x,13.189,D*.5,.161,.035,D,steel)
  }
  for(let i=0;i<(mid?27:1);i++)box(W*.804,13.263,(mid?1.51+i*.232:4.53),7.59,.132,mid?.226:6.25,timber,.84+(i%4)*.047)
  for(let j=1;j<=4;j++){
   const x=j*(W-.48)/4+.24,h=[0,.77,1.07,3.69,3.69][j]
   box(x-.61,4.97+h*.5,.337,.84,h,.281,clay)
   if(j>1)box(x-B*.5,5.368,.337,B-.38,.77,.283,brick)
   if(hi&&j>=3)for(let a=1;a<41;a++)rect(x-.61,4.97+a*.089,-.192,.83,.008,'ad8267')
  }
  for(let a=0;a<3;a++)box(W/2,levels[a]+.687,D-.668,W,1.374,1.19,brick,.85)
  // Stair enclosure on the east return. Boarded upper connections at I07.
  box(1.176,4.62,4.36,1.872,8.924,6.56,'8c5b47')
  if(mid)for(let j=0;j<3;j++){
   const y=levels[j]+.03
   for(let i=0;i<5;i++){
    const X=3.11+i*1.29,Z=2.899+(i%2)*.165
    box(X,y+.401,Z,1.096,.81,.789,clay,.81+.038*i)
    if(hi)for(let row=0;row<9;row++)for(let n=0;n<5;n++){
     const px=X-.433+n*.217
     rect(px,y+.043+.089*row,.403-Z,.21,.082,lintels[(row+n)%4])
    }
   }
   for(let i=0;i<7;i++)box(14.74,y+.08+.135*i,2.143,4.19,.122,.7,timber,.87+i*.019)
  }
  mark('08  Temporary timber enclosure')
  box(W/2,1.25,.107,W,2.24,.136,'8b6849')
  for(const x of [.097,W-.097])box(x,1.25,D/2,.17,2.24,D,timber)
  if(mid)for(let i=0;i<105;i++){
   let h=2.22+(hash(i,4)%5)*.017
   rect((i+.5)*W/105,h*.5+.13,-.015,W/105-.01,h,timber,.78+(hash(i,13)%8)*.036)
  }
  for(let i=0;i<=10;i++)box(.09+i*(W-.18)/10,1.37,.212,.149,2.51,.349,deep)
  for(let i of [0,1])box(W/2,.48+i*1.528,.036,W,.109,.059,'6f543b')
  if(mid)for(let a of [-1,1])line(W*.5,.459,W*.5+a*2.12,2.02,-.002,.106,deep)
 }
 const out=finish()
 // Map the modular grid to the field edges. Preserve the kink at the
 // southeast end of the stair. No columns may cross into the next lot.
 if(era===1947){
  const start=out.parts.find(r=>r[0].startsWith('06 '))[1]*9
  const ux=(A[3][0]-A[2][0])/W,uz=(A[3][1]-A[2][1])/W
  for(let i=start;i<out.p.length;i+=3){
   const dx=out.p[i]-A[2][0],dz=out.p[i+2]-A[2][1],u=(dx*ux+dz*uz)/W
   const d=(dz*ux-dx*uz),z=A[2][1]+u*(A[3][1]-A[2][1])-d
   const x=A[3][0]+(A[0][0]-A[3][0])*Math.max(0,Math.min(1,(A[5][1]-z)/(A[5][1]-A[6][1])))
   out.p[i]=A[2][0]+(x-A[2][0])*u
   out.p[i+2]=z
  }
 }
 return out
}
