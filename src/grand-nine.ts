// B7W and D5W. D08/D09 provide the wall frames. D139 describes the
// bank orders and two entrances. D146 and D253 guide the Baker elevations.
function davisPart(id){return /^B7W-(P09|P1[012]|R0[6789]|R1[0123]|I0[23])$/.test(id)}
function bakerPart(id){return /^D5W-(P0[1-6]|X02)$/.test(id)}
function grandDetail(m){
 const {hi,mid,rect,trim,line,lathe,loop,PI,sin,cos,pale,stone,sand,glass,gold,iron,bronze,deep}=m
 const {frame,scroll,leaf,fan,flower}=streetCarving(m)
 function window(x,y,w,h,quality=2,d=.026){
  rect(x,y,d,w,h,glass)
  if(mid&&quality>0)rect(x,y+.085,d+.02,w,.052,bronze)
  if(!hi)return
  if(quality>0)rect(x,y-h/2-.042,d+.07,w+.136,.091,stone)
  if(quality>1)frame(x,y,d+.005,w+.134,h+.122,.066,.086,sand)
 }
 function cornice(w,y,d,h,n=0,col=stone){
  trim(w/2,y,d,w+.053,h,d+.032,col)
  if(mid){
   trim(w/2,y+h*.56,d+.075,w+.066,.097,.16,pale)
   trim(w/2,y-h*.63,d*.82,w+.033,.136,d*.809,sand)
  }
  if(hi&&n){
   for(let j=0;j<n;j++){
    const x=(j+.5)*w/n
    trim(x,y-h*.5-.18,d*.784,w/n*.5,.209,d*.756,col)
    if(d>.9)trim(x,y-h*.5-.363,d*.56,w/n*.38,.166,d*.537,sand)
   }
  }
 }
 function leafSpray(x,y,d,s){
  for(let t of [-1,1]){
   scroll(x+t*.27*s,y,d,.27*s,t,stone,-.28)
   leaf(x+t*.232*s,y-.18*s,d+.026,t===1?.245:2.896,.456*s,.15*s,.093*s,pale)
   leaf(x+t*.26*s,y-.157*s,d+.034,t===1?-.23:3.37,.407*s,.138*s,.068*s,sand)
  }
  fan(x,y-.172*s,d+.045,.423*s,.419*s,7,pale)
 }
 function crest(x,y,d,s){
  loop(x,y,d,s*.345,s*.41,0,deep,0,2*PI,hi?13:7)
  loop(x,y,d+.019,s*.298,s*.357,s*.068,pale,0,2*PI,hi?13:7)
  if(!hi)return
  flower(x,y,d+.036,.239*s,8,stone)
  for(let t of [-1,1])scroll(x+t*.332*s,y+.211*s,d+.023,.192*s,t,pale,-1.3)
  fan(x,y+.287*s,d+.058,.443*s,.26*s,5,pale)
  leaf(x,y-.309*s,d+.036,-PI/2,.239*s,.157*s,.093*s,pale)
 }
 function door(x,w,y,h,d){
  rect(x,y+h*.5,d,w,h,iron)
  if(!mid)return
  for(let t of [-1,1]){
   let u=x+t*w*.234
   rect(u,y+h*.566,d+.028,w*.404,h*.72,glass)
   frame(u,y+h*.566,d+.046,w*.414,h*.751,.054,.037,gold)
   trim(u-t*.133*w,y+1.383,d+.152,.042,.602,.114,gold)
   if(hi){
    rect(u,y+.117*h,d+.045,w*.407,h*.127,bronze)
    frame(u,y+.117*h,d+.055,w*.356,h*.091,.022,.025,gold)
    for(let k of [-1,1])rect(u+k*w*.081,y+h*.566,d+.049,.027,h*.701,bronze)
   }
  }
 }
 function railing(x,y,d,w,h,n){
  trim(x,y+h,d,w,.086,.147,bronze)
  if(!mid)return
  for(let j=0;j<n;j++){
   const u=x+w*((j+.5)/n-.5)
   rect(u,y+h/2,d-.053,.043,h,iron)
   if(hi){
    line(u-.122,y+h*.48,u,y+h*.92,d-.043,.032,bronze)
    line(u+.122,y+h*.48,u,y+h*.92,d-.043,.032,bronze)
    line(u-.122,y+h*.48,u,y+.033,d-.043,.032,bronze)
    line(u+.122,y+h*.48,u,y+.033,d-.043,.032,bronze)
   }
  }
 }
 return {window,cornice,leafSpray,crest,door,railing,frame,scroll,leaf,fan,flower}
}
function* buildDavis(level){
 const m=landmarkMesh(level,SECTIONS.B7W,davisPart,[8500,32000,104000][level])
 const {hi,mid,rings,wall,rect,trim,line,lathe,loop,shell,mark,face,pos,PI,sin,cos,stone,sand,deep,pale,glass,bronze,iron,patina,title}=m
 const {window,cornice,leafSpray,crest,door,railing,frame,scroll,leaf,fan,flower}=grandDetail(m)
 const lime='c3b39e',ash='ac9c86',west='957961'
 // NRHP 05001543, section 7. The central three bays step back behind
 // two free columns and square end piers. Rear wall stays inside P11.
 const recess=1.027, granite='837e74',grey='6b6a66'
 const {ribbon,segment}=streetCarving(m)
 function entranceOrder(x,end){
  const d=.059,r=.484,foot=1.093
  trim(x,.496,.781,1.458,.838,1.474,granite,1,true)
  trim(x,.967,.804,1.526,.132,1.534,grey,1,true)
  if(end){
   trim(x,5.685,.551,1.068,9.295,1.537,stone,1,true)
   for(let [y,w,h] of [[1.1,1.322,.139],[1.225,1.199,.114],[10.176,1.242,.123],[10.324,1.309,.118]])
    trim(x,y,.732,w,h,1.523,pale,1,true)
   trim(x,10.839,.713,1.276,.943,1.435,sand,1,true)
  }else{
   lathe(x,foot-.063,d,hi?[[0,.646],[.054,.676],[.149,.689],[.212,.596],[.265,.576],[.306,.628],[.38,.584],[.42,.49],[2.83,.486],[6.582,.457],[8.968,.426],[9.014,.493],[9.095,.506],[9.159,.443],[9.269,.453],[10.256,.713]]:[[0,.644],[.389,.51],[9.137,.427],[10.263,.663]],stone,hi?32:12)
  }
  trim(x,11.457,.91,1.696,.235,1.819,pale,1,true)
  if(!hi)return
  // Raised leaves curl out around the bell in two overlapping courses.
  for(let tier of [0,1])for(let j=0;j<12;j++){
   const a=(j+tier*.5)*PI/6
   const pt=(t,f,y)=>pos(x+sin(a)*f+cos(a)*t,y+10.242+.327*tier,d+cos(a)*f-sin(a)*t)
   let s=(end?.692:.476)+tier*.101
   for(let leaf of [-1,0,1]){
    let u=leaf*.082, h=leaf?.411:.526
    let A=pt(u*.15,s,0),B=pt(u-.078,s+.108,h*.64),C=pt(u+.078,s+.108,h*.64)
    let D=pt(1.257*u,s+.17,h),E=pt(u,s+.209,.318)
    face(A,B,E,null,sand);face(A,E,C,null,stone)
    face(B,D,E,null,stone);face(C,E,D,null,pale)
    face(pt(1.257*u,s+.17,h),pt(u-.047,s+.228,h-.089),pt(u+.047,s+.228,h-.089),null,stone)
   }
  }
  for(let s of [-1,1]){
   loop(x+s*.563,11.126,.905,.196,.192,0,ash,0,2*PI,13,.238)
   scroll(x+s*.55,11.13,.914,.212,s,pale,-.74,.354)
   fan(x+s*.323,10.863,.811,.439,.433,7,stone)
  }
  flower(x,11.231,.894,.174,8,pale)
 }
 function plaque(x,y,w,h,d,urn=false){
  trim(x,y,d,w,h,.174,ash)
  if(!hi)return
  frame(x,y,d+.015,w-.062,h-.063,.06,.075,stone)
  if(urn){
   const s=h/1.18
   lathe(x,y-.334*h,d+.006,[[0,.124*s],[.067*s,.161*s],[.126*s,.066*s],[.248*s,.139*s],[.492*s,.186*s],[.603*s,.102*s],[.646*s,.181*s],[.689*s,.106*s],[.727*s,0]],stone,10)
   for(let t of [-1,1])scroll(x+t*.144*s,y+.051*s,d+.071,.092*s,t,pale)
  }else{
   crest(x,y,d+.033,h*.87)
   for(let s of [-1,1])for(let z of [-1,1]){
    scroll(x+s*w*.313,y+z*h*.179,d+.05,w*.096,s,stone,.59*z)
    leaf(x+s*w*.181,y+z*h*.196,d+.048,s===1?.365*z:PI-.365*z,w*.245,.174*h,.089,pale)
   }
  }
 }
 function bankBay(x,b,entry){
  const w=.641*b, d=.043
  // The recessed window openings are wrapped on all four sides.
  for(const [y,h] of [[6.413,entry?2.359:2.871],[9.4,1.573]]){
   rect(x,y,d,w,h,glass)
   if(!mid)continue
   frame(x,y,.108,w+.217,h+.217,.113,.137,grey)
   trim(x,y-h/2-.098,.203,w+.367,.124,.222,stone)
   for(let s of [-1,1])trim(x+s*w*.249,y,.119,.066,h,.094,bronze)
   if(y<7)trim(x,y+h*.229,.122,w,.063,.089,bronze)
  }
  head(x,10.187,w/2,.38,d)
  if(!entry){
   rect(x,2.658,.044,w,2.62,glass)
   trim(x,.707,.143,b-.018,1.264,.157,granite)
   if(!mid)return
   frame(x,2.658,.143,w+.235,2.84,.11,.148,grey)
   trim(x,3.102,.139,w,.066,.106,bronze)
   for(let s of [-1,1]){
    trim(x+s*w*.247,2.658,.138,.074,2.623,.106,bronze)
    const a=x+s*.494
    rect(a,.693,.158,.743,.377,iron)
    frame(a,.693,.175,.858,.49,.059,.057,ash)
    if(hi)for(let j=-4;j<=4;j++)trim(a+j*.079,.693,.194,.023,.377,.043,bronze)
    plaque(x+s*1.273,4.455,.681,.946,.176,true)
   }
   plaque(x,4.455,1.801,.95,.177)
  }else{
   // Stepped soffit and jamb returns expose the depth of the threshold.
   trim(x,.072,.637,w+.354,.043,.663,granite)
   door(x,w,.094,2.833,.054)
   rect(x,3.386,.061,w,.896,glass)
   trim(x,2.939,.156,w,.124,.154,bronze)
   for(let s of [-1,1]){
    trim(x+s*(w*.5+.117),1.979,.411,.242,3.789,.45,ash)
    trim(x+s*(w*.5+.153),1.979,.572,.133,3.791,.211,stone)
    trim(x+s*.777,3.395,.146,.075,.799,.121,bronze)
    if(hi)for(let i=0;i<3;i++)trim(x+s*(w*.5+.019+.045*i),1.974,.454+.038*i,.034,3.759,.136,pale)
   }
   trim(x,4.046,.551,w+.608,.438,.57,sand)
   trim(x,3.833,.619,w+.702,.108,.631,pale)
   ped(x,4.333,.574,w+.673,.827)
   if(hi){
    for(let j=-1;j<=1;j++){
     const q=x+j*1.037
     ribbon(t=>[q+.962*(t-.5),4.155-.198*sin(t*PI),.596,.449+.783*sin(t*PI)],.064,pale)
     for(let k=-3;k<=3;k++)leaf(q+k*.115,4.16-.198*cos(k*.42),.603,PI*.5-k*.215,.151,.084,.057,stone)
     for(let s of [-1,1])flower(q+s*.465,4.138,.609,.078,7,pale)
    }
    for(let t of [-1,1])for(let j=0;j<3;j++){
     const y=4.346+.066*j, dep=.636+.036*j
     segment([x+t*(1.963-j*.063),y,dep],[x,y+.793,dep],.063,.063,pale,8)
    }
   }
  }
 }
 function bankOrder(w,b){
  // Columns remain inside the surveyed pavement clearance while the
  // reveal is cut into the block, independent of the office shaft.
  for(let i=0;i<4;i++)entranceOrder(i*b,i===0||i===3)
  trim(w/2,11.728,.859,w+1.565,.318,1.908,sand)
  if(!mid)return
  for(let i=0;i<3;i++){
   let x=(i+.5)*b
   if(hi){
    plaque(x,13.965,.889,1.492,.214,true)
    if(i<2)plaque(x+b*.5,13.964,1.631,1.486,.277)
    trim(x,13.059,.329,b-.01,.112,.364,pale)
    for(let j=0;j<6;j++){
     let u=x+(j-2.5)*.821
     flower(u,11.734,.872,.114,7,stone)
     for(let s of [-1,1])leaf(u+s*.065,11.716,.87,s>0?.224:2.918,.297,.116,.076,pale)
    }
   }
  }
 }
 mark('Bank, west addition, low rear service strips and local roof heights')
 for(let k in rings){
  let r=rings[k]
  if(k==='I03')continue
  // The west addition reaches 244 feet locally. Keep a set-back penthouse.
  if(k==='P11'){
   // Preserve the registered tower and the full street line above the portico.
   shell(k,r.h,lime,11.612)
   for(let i=0;i<r.p.length;i++){
    const a=r.p[i],b=r.p[(i+1)%r.p.length]
    const w=wall(a,b)
    rect(w/2,5.806,i===12?-recess:0,w,11.612,lime)
    if(i===12)for(let x of [0,w])face(pos(x,0,-recess),pos(x,11.612,-recess),pos(x,11.612,0),pos(x,0,0),lime)
   }
   continue
  }
  shell(k,k==='P09'?70.714:r.h,k==='P09'?west:lime,k==='I02'?r.y-.041:0)
 }
 const A=rings.P09.p,B=rings.P10.p,C=rings.P11.p,D=rings.P12.p
 function capital(x,y,d,r,full=true){
  trim(x,y+.094,d+r*1.36,2.86*r,.211,2.5*r,pale)
  if(hi&&full){
   for(let s of [-1,1]){
    scroll(x+s*r*.826,y-.119,d+1.31*r,r*.526,s,stone,-.98,.282)
    fan(x+s*r*.76,y-.554,d+r,1.259*r,.414,5,stone)
   }
   fan(x,y-.572,d+1.281*r,r*1.662,.625,9,pale)
   flower(x,y-.069,d+1.378*r,.308*r,7,stone)
  }
 }
 function col(x,foot,top,d,r,full=true){
  const h=top-foot
  if(!mid){trim(x,(foot+top)/2,d+r,2*r,h,r*1.8,stone);return}
  trim(x,foot+.176,d+r*1.362,2.733*r,.352,r*2.61,sand)
  lathe(x,foot,d,hi?[[.338,r*1.15],[.468,r*1.236],[.57,r],[h-.79,r*.873],[h-.704,r*1.039],[h-.598,r*.918],[h-.097,r*1.252]]:[[.354,r],[h-.58,r*.864],[h-.07,r*1.156]],stone,hi?16:8)
  if(hi&&full){
   for(let j=-3;j<=3;j++){
    const a=j*PI/9,k=sin(a)*r
    const at=(u,y,f)=>pos(x+f*k+u,y,d+cos(a)*r*f)
    face(at(-.022,foot+.626,1),at(.022,foot+.626,1),at(.015,top-.853,.874),at(-.015,top-.853,.874),ash)
   }
  }
  capital(x,top,d,r,full)
 }
 function ped(x,y,d,w,h){
  const a=x-w/2,b=x+w/2
  face(pos(a,y,d),pos(b,y,d),pos(x,y+h,d),null,stone)
  trim(x,y,d+.134,w+.244,.192,.224,pale)
  for(let s of [-1,1]){
   line(x+s*w/2,y,x,y+h,d+.061,.142,pale)
   if(hi){
    line(x+s*(w/2-.37),y+.063,x,y+h-.17,d+.052,.057,ash)
    leafSpray(x+s*w*.185,y+h*.287,d+.08,w*.148)
   }
  }
  if(mid)crest(x,y+h*.569,d+.156,w*.219)
 }
 function head(x,y,r,h,d){
  loop(x,y,d,r,h,0,glass,0,PI,hi?16:6)
  if(!mid)return
  loop(x,y,d+.169,r+.183,h+.183,.172,stone,0,PI,hi?16:8,.164)
  trim(x,y+h+.118,d+.224,.233,.337,.162,pale)
  if(hi){
   for(let s of [-1,1])rect(x+s*r*.484,y+.38*h,d+.083,.057,h*.805,bronze)
   loop(x,y,d+.208,r+.24,h+.24,.05,pale,0,PI,17)
   flower(x,y+h+.113,d+.244,.111,6,sand)
  }
 }
 function base(x,b,kind,outer){
  const original=kind===1,entry=kind>0,d=outer?.214:.035
  if(outer)trim(x,6.058,.175,b-.016,12.04,.193,stone)
  const w=b*.673
  if(entry){
   door(x,original?2.784:2.422,.084,3.159,d+.021)
   trim(x,3.594,d+.296,w+.511,.652,.321,stone)
   if(mid){
    for(let s of [-1,1])trim(x+s*(original?1.58:1.397),1.714,d+.264,.269,3.193,.281,pale)
    if(kind===2)title('REPUBLIC BANK BUILDING',x,3.607,d+.318,w*.924,.143,deep)
   }
   if(original||kind===3)ped(x,3.996,d+.33,w+.433,.817)
  }else{
   rect(x,1.988,d,w,3.331,glass)
   trim(x,.235,d+.069,b*.942,.414,.073,ash)
  }
  rect(x,6.23,d,w,2.508,glass)
  rect(x,9.341,d,w,1.636,glass)
  head(x,10.159,w*.5,.501,d)
  if(mid){
   if(!entry){
    trim(x,4.208,d+.161,w+.016,.753,.187,sand)
    for(let j=-1;j<=1;j++)crest(x+j*w*.317,4.195,d+.181,.674)
    frame(x,1.987,d+.019,w+.132,3.45,.103,.101,sand)
   }
   for(let t of [-1,1]){
    for(let [y,h] of [[6.23,2.53],[9.341,1.636]])rect(x+t*w*.242,y,d+.037,.062,h,bronze)
    if(!entry)rect(x+t*w*.237,1.981,d+.031,.065,3.305,bronze)
   }
   for(let y of [6.866,9.893])rect(x,y,d+.039,w,.058,bronze)
   if(hi){
    trim(x,7.888,d+.138,w+.153,.118,.165,pale)
    if(!entry){
     for(let t of [-1,1]){
      rect(x+w*.236*t,3.117,d+.104,.058,.898,bronze)
      trim(x+t*w*.509,1.972,d+.139,.132,3.294,.142,sand)
      scroll(x+t*w*.157,4.189,d+.276,.119,t,pale)
     }
     trim(x,4.599,d+.207,w+.184,.074,.166,pale)
    }
    for(let s of [-1,1]){
     let a=x+s*w*.531
     trim(a,9.225,d+.166,.187,1.857,.178,stone)
     trim(a,10.124,d+.247,.304,.112,.18,sand)
     fan(a,9.897,d+.19,.237,.187,5,pale)
     if(entry){
      let u=x+s*(original?1.579:1.397)
      trim(u,.351,d+.319,.388,.465,.31,sand)
      trim(u,3.107,d+.321,.452,.151,.326,pale)
      for(let j=-1;j<=1;j++)rect(u+j*.061,1.782,d+.271,.022,2.352,ash)
      fan(u,2.766,d+.31,.29,.288,5,pale)
      for(let t of [-1,1])scroll(u+t*.132,2.93,d+.34,.113,t,stone)
     }
    }
    for(let s of [-1,1])trim(x+s*w*.511,6.183,d+.125,.133,2.819,.165,stone)
    frame(x,9.344,d+.02,w+.122,1.676,.084,.101,ash)
    if(!entry)for(let j=-2;j<=2;j++)rect(x+j*w*.167,3.166,d+.027,.036,.888,iron)
   }
  }
 }
 function shaft(x,b,qual,orn){
  for(let y of [13.972, ...Array.from({length:11},(_,i)=>17.332+i*3.116),51.524,54.816,58.097]){
   for(let s of [-1,1]){
    const u=x+s*b*.172
    if(orn&&y===51.524){
     window(u,51.249,b*.251,1.706,qual)
     head(u,52.102,b*.1255,.592,.026)
     if(mid){
      rect(u,49.994,.061,b*.262,.683,bronze)
      if(hi)fan(u,49.739,.079,b*.194,.502,7,sand)
     }
    }else window(u,y,b*.25,y<15?1.53:1.92,qual)
   }
  }
 }
 function temple(x,b){
  for(let s of [-1,1]){
   for(let y of [63.827,66.678])window(x+s*b*.147,y,b*.21,1.685,1)
   col(x+s*b*.413,62.071,68.023,.242,.214,false)
  }
  trim(x,62.052,.586,b,.277,.614,stone)
  railing(x,62.159,.44,b*.675,.861,9)
  if(hi)for(let j=-3;j<=3;j++)lathe(x+b*.087*j,62.194,.361,[[0,.074],[.139,.108],[.355,.051],[.621,.09],[.838,.068]],pale,6)
 }
 function capitalBays(start,end,n,type){
  const w=wall(start,end),b=w/n
  if(type==='addition')rect(w/2,35.31,.011,w,70.62,lime)
  for(let j=0;j<n;j++){
   const x=(j+.5)*b,main=type==='bank'
   if(main){
    const u=(end[1]-start[1])/w*recess,v=(end[0]-start[0])/w*recess
    wall([start[0]-u,start[1]+v],[end[0]-u,end[1]+v])
    bankBay(x,b,j===1)
    wall(start,end)
   }else base(x,b,type==='lobby'?2:type==='addition'&&j===1?3:0,!main)
   shaft(x,b,2,main)
   if(type==='bank'||type==='addition')temple(x,b)
   if(mid){
    if(!main)trim(x,53.469,.281,b-.013,.339,.302,sand)
    for(let s of [-1,1])trim(x+s*b*.369,14.05,.173,.334,2.199,.199,stone)
    if(hi)for(let s of [-1,1])flower(x+s*b*.371,14.046,.191,.125,6,sand)
   }
  }
  cornice(w,12.191,.54,.819,Math.round(w/.361))
  cornice(w,15.446,.581,.306,Math.round(w/.4))
  cornice(w,60.746,1.008,.553,Math.round(w/.557))
  cornice(w,61.925,.605,.381)
  if(type==='bank'||type==='addition'){
   cornice(w,68.401,.762,.391,Math.round(w/.424))
   cornice(w,70.442,.513,.339)
   ped(w*.5,68.592,.353,b*1.55,1.429)
   for(let s of [-1,1])urn(w*.5+s*(w*.5-.495),70.609,.24,1.24)
  }
  if(type==='bank'){
   bankOrder(w,b)
   for(let j=0;j<=n;j++){
    const x=j*b
    if(mid){
     trim(x,33.367,.135,.761,35.053,.152,stone)
     trim(x,49.502,.329,.925,.309,.323,pale)
     trim(x,51.419,.214,.528,3.797,.201,stone)
     if(hi){
      crest(x,53.018,.378,.814)
      leafSpray(x,14.191,.224,.887)
     }
    }
   }
   if(mid){
    title('REPUBLIC BANK BUILDING',w/2,12.157,.586,7.966,.352,deep)
    for(let s of [-1,1]){
     let u=w/2+s*4.736
     if(hi){crest(u,12.168,.571,.727);leafSpray(u+s*1.255,12.129,.568,1.233)}
     trim(w/2+s*b*.405,56.461,.39,.332,6.169,.371,pale)
     if(hi){
      for(let j=0;j<6;j++)fan(w/2+s*b*.405,53.878+j*.912,.414,.257,.736,7,sand)
      scroll(w/2+s*.928,60.692,.94,.799,s,pale,-.774,.356)
      line(w/2+s*.972,61.278,w/2+s*2.22,59.939,.926,.224,pale)
     }
    }
    trim(w/2,59.756,.673,b*.989,.321,.691,pale)
    if(hi){
     for(let t of [-1,1]){
      let x=w/2+t*b*.414
      scroll(x,59.504,.696,.237,t,pale)
      fan(x,58.847,.418,.423,.589,11,pale)
      trim(x,53.738,.473,.452,.275,.439,stone)
      for(let j=0;j<3;j++)flower(w/2+t*(5.49+j*.571),12.195,.624,.184,9,stone)
     }
     for(let j=0;j<3;j++){
      let x=(j+.5)*b, y=15.078
      for(let s of [-1,1])leafSpray(x+s*1.71,y-.293,.219,.559)
      for(let k=0;k<10;k++)flower(x+(k-4.5)*.432,y,.086,.099,6,sand)
     }
    }
    trim(w/2,56.555,.262,b*.761,.852,.297,stone)
    if(hi)leafSpray(w/2,56.538,.318,1.299)
    trim(w/2,53.467,.57,b*.926,.204,.58,stone)
    railing(w/2,53.573,.525,b*.753,.784,10)
    crest(w/2,60.345,1.066,1.302)
   }
  }
 }
 function urn(x,y,d,s){
  lathe(x,y,d,[[0,.334],[.214,.274],[.291,.149],[.636,.325],[.82,.266],[.901,.179],[1,.031],[1.01,0]].map(([a,b])=>[a*s,b*s]),stone,hi?12:6)
 }
 mark('1931 west entrance, 1926 lobby and bank doors')
 capitalBays(A[0],A[1],3,'addition')
 yield
 capitalBays(B[4],B[5],1,'lobby')
 capitalBays(C[12],C[13],3,'bank')
 yield
 capitalBays(D[0],D[1],1,'right')
 mark('Exchange Place')
 const E=wall(D[1],D[2])
 for(let j=0;j<5;j++){
  const x=E*(j+.5)/5
  base(x,E/5,0,true)
  shaft(x,E/5,1,false)
 }
 for(let y of [12.191,15.446,53.469,60.746,61.925])cornice(E,y,y===60.746?1.008:.42,.39,y===60.746?41:0)
 yield
 mark('Rear setbacks and ashlar returns')
 function secondary(a,b,n,top,low=15,high=68,stoneFace=false){
  const w=wall(a,b)
  if(stoneFace)rect(w/2,top/2,.007,w,top,lime)
  for(let j=0;j<n;j++){
   let x=(j+.5)*w/n
   for(let y of [13.972,...Array.from({length:14},(_,i)=>17.332+i*3.116),63.827,66.678])
    if(y>low&&y<high&&y<top-1)window(x,y,Math.min(w/n*.605,1.32),1.805,1)
  }
  if(top>50){
   cornice(w,60.746,stoneFace?.889:.391,.407,stoneFace?Math.round(w/.51):0)
   cornice(w,top-.278,.391,.268)
  }
 }
 secondary(A[5],A[0],4,70.714,12,68,true)
 secondary(A[4],A[5],1,70.714,12)
 secondary(A[3],A[4],6,70.714,12)
 secondary(A[2],A[3],4,70.714)
 secondary(A[1],A[2],8,70.714,62)
 // Preserve the shallow 1931 balconet on the west addition in the archival view.
 const westSpan=wall(A[0],A[1])
 trim(westSpan/2,53.471,.886,4.791,.211,.91,stone)
 railing(westSpan/2,53.592,.794,4.766,.713,14)
 if(mid)for(let s of [-1,1])trim(westSpan/2+s*1.689,53.219,.561,.314,.313,.56,sand)
 yield
 secondary(B[2],B[3],2,62.179)
 secondary(C[0],C[1],5,70.714)
 secondary(C[2],C[3],2,70.714)
 secondary(C[9],C[10],2,70.714,62)
 secondary(C[11],C[12],2,70.714,62)
 secondary(C[13],C[0],9,70.714,62)
 secondary(D[2],D[3],2,62.179)
 for(let k of ['R07','R08','R09','R10','R11']){
  const a=rings[k].p
  for(let j=0;j<a.length;j++){
   const b=a[(j+1)%a.length]
   if(a[j][1]<126.8||b[1]<126.8)continue
   let w=wall(a[j],b),n=Math.max(1,Math.round(w/3))
   for(let p=0;p<n;p++)window((p+.5)*w/n,2.436,w/n*.55,2.564,1)
  }
 }
 yield
 mark('Penthouse and octagonal lantern')
 m.blank(601.829,102.726,11.513,16.62,rings.P09.h,lime,70.68)
 for(let [a,b,n] of [[[601.829,102.726],[613.342,102.726],5],[[601.829,119.346],[601.829,102.726],7],[[613.342,119.346],[601.829,119.346],5]]){
  let w=wall(a,b)
  for(let i=0;i<n;i++)window((i+.5)*w/n,72.172,1.065,1.714)
  cornice(w,74.062,.329,.183)
 }
 const oct=rings.I03,Top=oct.h
 shell('I03',Top,ash,oct.y)
 for(let j=0;j<8;j++){
  let w=wall(oct.p[j],oct.p[(j+1)%8]),n=w>4?3:1
  for(let i=0;i<n;i++){
   let x=(i+.5)*w/n
   rect(x,74.164,.038,w/n*.725,4.513,glass)
   head(x,76.419,w/n*.36,.364,.038)
   col(i*w/n,71.368,77.051,.106,.146,false)
  }
  cornice(w,71.053,.389,.355)
  cornice(w,77.449,.416,.402,Math.round(w/.42))
  if(mid)railing(w/2,70.723,.641,w,.71,n*4)
 }
 wall([626.124,101.693],[627.124,101.693])
 let skin=[[0,4.017],[.47,4.011],[1.359,3.8],[2.272,3.254],[2.895,2.675],[3.501,1.814],[3.814,.959],[3.958,.329],[4,0]]
 lathe(0,Top-.144,0,skin,'7c867e',hi?32:16)
 if(mid)for(let i=0;i<16;i++){
  let a=PI*i/8
  for(let k=0;k<skin.length-2;k++){
   function point(t,b){
    let [y,r]=skin[t];r+=.036
    return pos(r*cos(a+b),Top-.144+y,r*sin(a+b))
   }
   face(point(k,-.016),point(k,.016),point(k+1,.016),point(k+1,-.016),pale)
  }
 }
  // Narrow roof vent visible beyond the addition in the Main Street view.
 wall([604.289,111.757],[609.33,111.757])
 lathe(0,74.21,0,[[0,.929],[1.614,.926],[1.849,1.141],[2.099,1.137],[2.211,0]],sand,8)
 if(hi)for(let j=0;j<8;j++){
  let a=PI*j/4
  lathe(.871*cos(a),74.805,.871*sin(a),[[0,.123],[.819,.123]],deep,6)
 }
 wall([626.124,101.693],[627.124,101.693])
 lathe(0,Top+3.576,0,[[0,.331],[.609,.332],[.842,.139],[10.168,.049],[10.326,0]],patina,8)
 return m.finish()
}

// Baker Hotel. Preserve both roof levels and the lower Jackson return.
// Historic postcard slots and the Akard veranda are interpreted, with
// no attempt to date the later shop signs or specific nightly program.
function* buildBaker(level){
 const m=landmarkMesh(level,SECTIONS.D5W,bakerPart,[9000,33400,100000][level])
 const {hi,mid,rings,wall,rect,trim,line,lathe,loop,shell,mark,face,pos,PI,sin,cos,iron,bronze,glass,stone,pale,sand,deep,gold,title}=m
 const {window,cornice,leafSpray,crest,door,railing,frame,scroll,leaf,fan,flower}=grandDetail(m)
 const brick='a45f48',clay='b57c59',edge='c59872',cream='e5c8a6',base='d0b292',lacquer='56382b',cloth='934639'
 const F=rings.P01.p,W=rings.P02.p
 mark('Commerce and Akard, rear dining and service roofs')
 for(let k in rings){
  const r=rings[k]
  if(k==='P06')r.p=r.p.filter(([x,z],i,a)=>!i||Math.hypot(x-a[i-1][0],z-a[i-1][1])>.0001)
  shell(k,r.h,k==='X02'?bronze:r.n<4?base:brick,r.y||0)
 }
 function shop(x,b,index,entrance,canopy){
  const w=b*.834
  trim(x,.219,.177,w,.194,.181,lacquer)
  if(entrance){
   if(mid)rect(x,1.749,.119,w,3.219,lacquer)
   door(x,Math.min(2.43,w-.08),.124,3.24,.209)
   if(mid)for(let s of [-1,1]){
    let a=(w-2.489)*.492
    if(a>.06)rect(x+s*(1.24+a*.5),1.673,.143,a,3.025,glass)
   }
  }else{
   window(x,1.783,w,2.827,2,.136)
   trim(x,.353,.234,w,.238,.154,lacquer)
   if(mid)for(let s of [-1,1])rect(x+s*w*.176,1.822,.211,.066,2.859,lacquer)
  }
  if(mid){
   rect(x,3.625,.141,w,.549,bronze)
   for(let j=-3;j<=3;j++)rect(x+j*w/7,3.627,.163,w*.124,.463,glass)
   if(hi){
    for(let s of [-1,1]){
     let a=x+s*w*.494
     trim(a,2.137,.259,.079,3.689,.171,lacquer)
     trim(a,3.805,.286,.153,.098,.151,gold)
     if(!canopy)scroll(a,3.597,.284,.126,s,gold)
     const u=x+s*b*.458
     trim(u,.379,.294,b*.082,.522,.241,deep)
     trim(u,1.994,.232,b*.081,2.747,.153,base)
     trim(u,3.541,.298,b*.082,.362,.254,cream)
     fan(u,3.397,.315,.291,.28,7,base)
     for(let j=-1;j<=1;j++)rect(u+j*.065,1.987,.244,.018,2.459,edge)
    }
    if(!canopy&&index%3){
     const p=(a,d)=>pos(x+w*.491*a,d>=1?3.119:3.883,d)
     face(p(-1,1.221),p(1,1.221),p(1,.29),p(-1,.29),cloth)
     rect(x,3.056,1.221,w*.982,.126,cloth)
     for(let j=-4;j<=4;j++)loop(x+w*.109*j,3.012,1.222,w*.054,.085,0,cloth,PI,2*PI,6)
    }
   }
  }
 }
 function block(x,b,i,entrance,canopy){
  shop(x,b,i,entrance,canopy)
  const w=b*.631
  window(x,6.467,w,2.873,2,.119)
  window(x,9.329,w,1.371,2,.119)
  for(let s of [-1,1]){
   const u=x+s*b*.418
   if(mid){
    trim(u,7.448,.26,.164*b,6.689,.187,cream)
    for(let y of [4.427,10.385])trim(u,y,.387,.168*b,.221,.307,pale)
    rect(x+s*w*.235,6.439,.187,.059,2.939,lacquer)
    if(hi){
     rect(x+s*w*.235,9.311,.187,.059,1.424,lacquer)
     for(let j=0;j<8;j++)rect(u,5.097+j*.655,.277,.16*b,.019,edge)
     for(let h of [4.728,10.066]){
      trim(u,h,.291,.155*b,.213,.214,sand)
      flower(u,h,.316,.119,6,cream)
     }
    }
   }
  }
  if(hi){
   trim(x,8.26,.217,w,.579,.139,base)
   frame(x,8.26,.231,w*.934,.513,.079,.074,sand)
   fan(x,8.088,.29,.427,.387,7,cream)
   for(let s of [-1,1])scroll(x+s*.306,8.197,.291,.179,s,cream)
   for(let y of [7.451,9.716])rect(x,y,.217,w,.052,lacquer)
  }
  if(mid)trim(x,10.197,.199,w+.269,.195,.162,pale)
 }
 function medallion(x,y,r){
  loop(x,y,.117,r,r,0,base,0,2*PI,mid?16:8)
  if(mid)loop(x,y,.163,r,r,.089,cream,0,2*PI,14)
  if(hi){
   loop(x,y,.198,.714*r,.714*r,.036,edge,0,2*PI,14)
   flower(x,y,.202,r*.62,11,pale)
   for(let side of [-1,1]){
    scroll(x+side*r*1.275,y+.068,.181,.177,side,base)
    leaf(x+side*r*.913,y-.079,.17,side===1?-.4:PI+.4,.486,.143,.081,cream)
   }
  }
 }
 function pair(x,y,b,j,qual){
  const span=b*(j?.194:.147)
  for(let s of [-1,1]){
   let u=x+s*span
   window(u,y,b*.262,1.779,qual)
   if(hi&&qual===2){
    rect(u,y+.991,.055,b*.311,.122,edge)
    rect(u,y+.473,.051,.031,.783,lacquer)
   }
  }
 }
 function crown(w,n){
  const b=w/n
  cornice(w,54.671,.656,.219)
  cornice(w,56.687,.839,.336,Math.round(w/.454))
  for(let j=0;j<n;j++){
   let x=(j+.5)*b
   rect(x,55.559,.032,b-.019,1.484,clay)
   for(let s of [-1,1]){
    window(x+s*b*.146,55.569,.253*b,1.249,1,.059)
    if(mid){
     let a=x+s*b*.391
     rect(a,55.538,.139,b*.181,1.293,cream)
     if(hi){
      frame(a,55.538,.152,b*.162,1.161,.078,.056,edge)
      fan(a,55.265,.156,b*.126,.484,5,base)
     }
    }
   }
  }
  // The top dining / ballroom story has broad, deeply divided lights.
  let k=n===8||n===3?n:Math.max(1,Math.round(n/1.251)),q=w/k
  rect(w/2,60.42,.019,w,6.074,base)
  for(let j=0;j<k;j++){
   let x=q*(j+.5)
   if(hi){
    trim(x,57.609,.372,q*.831,.147,.398,cream)
    for(let t of [-1,1]){
     const u=x+t*q*.448
     trim(u,57.719,.507,q*.109,.491,.513,edge)
     rect(u,58.877,.424,q*.08,1.791,clay)
     trim(u,61.135,.493,q*.076,1.868,.571,base)
     for(let i=-1;i<=1;i++)trim(u+i*.139,61.193,.532,.051,1.638,.064,pale)
    }
   }
   for(let y of [58.803,61.454])window(x,y,q*.795,2.093,2,.137)
   if(mid){
    for(let s of [-1,1]){
     let a=x+s*q*.433
     trim(a,60.033,.369,q*.097,5.967,.353,cream)
     trim(a,62.546,.585,q*.135,.304,.493,sand)
     if(hi){
      fan(a,62.144,.409,.371,.453,7,pale)
      for(let y of [58.803,61.454])for(let z of [.1,.296])rect(x+s*z*q,y,.203,.061,2.158,cream)
     }
    }
    trim(x,60.103,.209,q*.777,.321,.162,sand)
    if(hi)leafSpray(x,60.111,.228,.619)
   }
  }
  cornice(w,63.241,1.287,.484,Math.round(w/.651))
  cornice(w,63.832,1.533,.226)
  if(hi)for(let j=0;j<k*4;j++){
   const a=(j+.5)*q/4
   trim(a,62.803,1.192,.191,.324,.888,cream)
   trim(a,62.617,.858,.161,.226,.524,base)
   trim(a,63.968,1.358,.113,.205,.463,pale)
  }
 }
 function street(a,b,n,kind,roof){
  const w=wall(a,b),q=w/n
  rect(w/2,5.436,.043,w,10.826,base)
  cornice(w,4.099,.329,.254)
  cornice(w,10.871,.499,.346,Math.round(w/.419))
  rect(w/2,12.147,.028,w,2.142,clay)
  cornice(w,13.511,.684,.407,Math.round(w/.412))
  for(let j=0;j<n;j++){
   let x=(j+.5)*q
   const entry=kind===0&&Math.abs(j+.5-n/2)<1.1||kind===2&&j===4
   block(x,q,j,entry,kind===0&&x>13.43&&x<36.1)
   window(x,12.103,q*.487,1.518,1,.146)
   if(mid)rect(x,12.103,.193,.075,1.508,cream)
   medallion(x-q*.5,12.127,.557)
   for(let k=0;k<12;k++)pair(x,15.531+k*3.356,q,j>0&&j<n-1,2)
  }
  if(kind===0||kind===1||kind===2){
   const length=kind===0?.49*w:w
   trim(w/2,4.347,1.122,length,.202,1.124,cream)
   railing(w/2,4.423,1.054,length,1.027,Math.round(length/.346))
   if(hi)for(let j=0;j<n;j++){
    let x=(j+.5)*q
    if(Math.abs(x-w/2)>length/2-.78)continue
    trim(x,4.181,.879,.286,.198,.74,sand)
    scroll(x,4.104,.908,.127,1,deep)
   }
  }
  if(roof)crown(w,n)
  else cornice(w,53.889,.404,.351)
 }
 mark('Commerce entrance, shop bays, upper dining room')
 street(F[2],F[3],10,0,true)
 yield
 mark('West veranda, grouped windows, medallions')
 street(F[3],F[0],3,1,true)
 street(W[3],W[0],8,2,false)
 yield
 street(W[0],W[1],4,3,false)
 mark('Jackson service wing and rear elevations')
 function util(a,b,n,low,high){
  let w=wall(a,b)
  for(let j=0;j<n;j++){
   let x=(j+.5)*w/n
   for(let y of [2.387,6.523,9.636,12.245,...Array.from({length:12},(_,i)=>15.531+i*3.356)])
    if(y>low&&y<high-1)window(x,y,Math.min(w/n*.565,1.339),1.698,1)
  }
  cornice(w,high-.384,.312,.327)
 }
 util(F[1],F[2],7,12,54.33)
 crown(wall(F[1],F[2]),4)
 util(W[1],W[2],16,12,54.254)
 yield
 const back=[W[2][0],F[0][1]+(F[1][1]-F[0][1])*(W[2][0]-F[0][0])/(F[1][0]-F[0][0])]
 util(back,F[1],11,7,54.33)
 // D08 records a rise into 17 and rooftop construction on D5W-P02.
 // D146 puts the roof garden here. The exact extent of its enclosure
 // is inferred from D253. Keep the 178 ft deck below the glazed gallery.
 mark('Seventeenth-floor garden above the Akard wing')
 const gallery=[F[0],W[0],W[1],back]
 const deck=rings.P02.h,cap=rings.P01.h
 for(let j=0;j<3;j++){
  const width=wall(gallery[j],gallery[j+1])
  rect(width/2,(deck+cap)/2,0,width,cap-deck,brick)
  crown(width,j===1?4:8)
 }
 const roofPt=i=>[gallery[i][0],cap,gallery[i][1]]
 face(roofPt(0),roofPt(1),roofPt(2),roofPt(3),'6c635c')
 crown(wall(back,F[1]),6)
 yield
 for(let k of ['P03','P04','P05','P06']){
  let r=rings[k],a=r.p
  for(let j=0;j<a.length;j++){
   let B=a[(j+1)%a.length],A=a[j],len=Math.hypot(A[0]-B[0],A[1]-B[1])
   if(len<2||!(A[0]>765&&B[0]>765||A[1]<-73&&B[1]<-73))continue
   util(A,B,Math.round(len/3),0,r.h)
  }
 }
 yield
 // Close the returns under the deep eaves where the two elevations meet.
 for(let [x,z] of [F[2],F[3],F[1],W[0],W[1]]){
  let u=x<730?-1:1,v=z<-18?-1:1
  for(let [y,r,h,col] of [[63.241,1.282,.486,stone],[63.832,1.531,.225,pale],[56.687,.835,.332,stone]]){
   let X=x+u*r*.498,Z=z+v*r*.498
   m.blank(X-r*.5,Z-r*.5,r,r,y+h*.494,col,y-h*.494)
  }
 }
 mark('Mapped X02 canopy and ornamental fascia')
 const canopy=rings.X02
 for(let i of [0,1,3]){
  const w=wall(canopy.p[i],canopy.p[(i+1)%4]),n=Math.round(w/.712)
  trim(w/2,4.069,.071,w,.468,.115,bronze)
  trim(w/2,4.325,.114,w,.078,.154,gold)
  trim(w/2,3.812,.136,w,.062,.165,gold)
  if(i===0)title('THE BAKER',w/2,4.058,.094,4.283,.279,pale)
  if(mid)for(let j=0;j<n;j++){
   let x=(j+.5)*w/n
   if(i===0&&Math.abs(x-w/2)<2.426)continue
   if(hi)flower(x,4.062,.125,.168,7,gold)
   rect(x,3.957,.116,.038,.14,gold)
  }
  if(i===0&&mid){
   for(let j=0;j<8;j++){
    let x=w*(j+.5)/8
    trim(x,3.891,-.051,.091,.112,3.766,bronze)
    for(let k=1;k<=3;k++)lathe(x,3.746,-k,[[0,.056],[.057,.109],[.122,.098]],'f2d082',8)
   }
  }
 }
 return m.finish()
}
