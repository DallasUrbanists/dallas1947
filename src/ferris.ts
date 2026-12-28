// Estimated D01 / D275 landscape in the registered F1 garden. Objects used for
// contact tests and drawing share coordinates. None of these are survey masses.
const plazaTrees=[[-68,-195],[-57,-199],[-69,-207],[-60,-240],[-71,-244],[-31,-197],[-21,-201],[-32,-239],[-19,-244]]
const plazaLights=[[-26.35,-224.52],[-26.35,-214.74]]
const loadingPosts={'F2-P04':[[16,-209],[30,-209],[44,-209],[58,-209],[71,-209],[30,-222],[44,-222],[58,-222],[71,-222]],'F3E-P05':[[221,-250],[231,-250],[241,-250],[251,-250],[250,-233],[250,-241]]}
const plazaObstacles=[[-44.75,-219.85,7.39],...plazaTrees.map(p=>[...p,.46]),...plazaLights.map(p=>[...p,.34]),...Object.values(loadingPosts).flat().map(p=>[...p,.36])]
function marillaRoad(g){
 // Approximate center in the actual curved gap. Narrow at the sheet transition.
 const path=PARCELS.marilla
 const edge=(i,s)=>{
  let a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],q=path[i]
  let ang=Math.atan2(b[1]-a[1],b[0]-a[0]),w=(q[0]<535||q[0]>567?3.28:1.55)*s
  return [q[0]-sin(ang)*w,.175,q[1]+cos(ang)*w]
 }
 g.set()
 for(let i=1;i<path.length;i++){
  g.quad([edge(i-1,1),edge(i,1),edge(i,-1),edge(i-1,-1)],'77756e')
  for(let s of [-1,1])g.quad([edge(i-1,s),edge(i,s),edge(i,s*.94),edge(i-1,s*.94)],'e5cfa7')
 }
}
function plazaGarden(g,r,close,high){
 slab(g,r,.163,'73854c')
 const x=-44.75,z=-219.85
 g.tile(-50.9,z,50,7.76,.171,'ceb998')
 g.tile(x,z,3.82,62.1,.172,'ceb998')
 g.pole(x,.166,z,10.8,.022,'d5c2a4',40)
 g.pole(x,.19,z,7.2,.27,'94816a',40,7.18)
 g.pole(x,.46,z,7.24,.134,'eddbb5',40)
 g.pole(x,.594,z,6.83,.016,'638d8d',40)
 for(let i=0;i<4;i++){
  const a=i*PI/2,u=x+6.22*cos(a),v=z+6.22*sin(a)
  g.pole(u,.19,v,1.14,.395,'e5d4b5',16)
  g.pole(u,.585,v,.95,.026,'638d8d',16)
 }
 ferrisBowl(g,x,z,close,high)
 for(const [u,v] of plazaTrees){
  g.pole(u,.16,v,.189,3.91,'71543c',7,.115)
  for(let j=0;j<5;j++){
   const a=j*2.51,vx=u+cos(a)*1.34,vz=v+sin(a)*1.34
   g.cable([u,2.05,v],[vx,4.43,vz],.091,'6f503d')
   const h=3.27+j*.34,c=['515f37','637344','63733b','70864a','788c4b'][j]
   g.pole(vx,h,vz,1.12,1.76,c,7,2.25)
   g.pole(vx,h+1.76,vz,2.25,1.75,c,7,.41)
  }
 }
 for(const [u,v] of plazaLights){
  g.block(u,.46,v,.945,.573,.91,'905739')
  g.block(u,.755,v,.98,.08,.943,stone)
  const first=g.p.length
  g.pole(u,.566,v,.196,.339,ink,8,.112)
  if(close)for(let y of [.866,1.025,2.876])g.pole(u,y,v,.134,.076,'39444a',8)
  g.pole(u,.89,v,.09,2.15,ink)
  g.pole(u,3.04,v,.21,.13,ink)
  g.pole(u,3.17,v,.17,.32,cream,9,.258)
  g.pole(u,3.49,v,.258,.21,cream,9,.092)
  for(let i=first+1;i<g.p.length;i+=3)g.p[i]+=.223
 }
}
// Seven visible risers in D275. The rear grade and the rise are estimates.
// Interpolate the walking surface separately so the camera does not snap.
const ferrisLift=.91
function ferrisRise(p){
 if(p.x< -26.4||p.x> -13.22||Math.abs(p.z+219.65)>4.91)return 0
 return ferrisLift*clamp(Math.min((p.x+26.36)/2.77,(-13.22-p.x)/2.55),0,1)
}
function ferrisRaise(g,first){
 for(let i=first+1;i<g.p.length;i+=3)g.p[i]+=ferrisLift
}
function westernDetail(g,r,close){
 const high=g.detail===2
 if(/^D3E-(P03|P04|X01)$/.test(r.id)){coachHouse(g,r,close,high);return true}
 if(r.f==='stationBay'){const first=g.p.length
  ferrisBay(g,r,close,high)
  ferrisRaise(g,first)
  if(r.p.some(([x])=>x< -20))for(let k=0;k<4;k++){
   const w=trimEdge(g,...r.p[k],...r.p[(k+1)%4])
   g.front(0,.61,0,w,.93,'8b503d')
   g.block(0,1.044,-.026,w,.083,.11,'caa387')
   if(close)for(let j=0;j<8;j++)g.front(0,.222+j*.108,-.011,w,.012,'b88062')
  }
  return true}
 if(r.f==='garden'){plazaGarden(g,r,close,high);return true}
 if(r.f==='apron'){
  slab(g,r,.22,'a5937e')
  for(let i=0;i<r.p.length;i++){
   let w=trimEdge(g,...r.p[i],...r.p[(i+1)%r.p.length])
   g.front(0,.18,0,w,.08,'776253')
  }
  if(r.id==='F1-X01'){
   g.set()
   for(let j=0;j<7;j++){
    const x=-25.99+j*.396,y=.155+ferrisLift*(j+1)/7
    g.block(x,(y+.15)*.5,-219.65,.396,y-.15,9.79,'9d8977')
    g.block(x-.023,y-.022,-219.65,.406,.044,9.794,'e3d6bd')
   }
   g.block(-19.607,.611,-219.65,7.719,.908,9.85,'cbb99d')
   for(let z of [-224.57,-214.73]){
    const p=(x,y,t)=>[x,y,z+t]
    g.quad([p(-15.75,1.065,-.03),p(-13.22,.168,-.03),p(-13.22,.168,.03),p(-15.75,1.065,.03)],stone)
    g.quad([p(-15.75,1.065,0),p(-13.22,.168,0),p(-13.22,.148,0),p(-15.75,.148,0)],'a8937b')
   }
   g.quad([[-15.75,1.065,-224.57],[-15.75,1.065,-214.73],[-13.22,.168,-214.73],[-13.22,.168,-224.57]],'cbb99d')
  }
  return true
 }
 if(r.f==='passageRoof'||r.f==='loadingCover'){
  const first=g.p.length
  slab(g,r,r.h,'807465');slab(g,r,r.y,'c6b092')
  for(let i=0;i<r.p.length;i++){
   const w=trimEdge(g,...r.p[i],...r.p[(i+1)%r.p.length])
   g.front(0,r.h-.15,0,w,.3,'eed6ac')
  }
  g.set()
  for(const [x,z] of loadingPosts[r.id]||[])g.pole(x,.15,z,.112,r.y-.15,ink,8)
  if(r.f==='passageRoof'){ferrisHead(g,close,high);ferrisRaise(g,first)}
  return true
 }
 if(r.id==='F4Nb-P02'){
  let [a,b,c,d]=r.p
  if(Math.abs(a[0]-b[0])<10)[a,b,c,d]=[b,c,d,a]
  const apex=(u,v)=>[(u[0]+v[0])/2,8.534,(u[1]+v[1])/2],v=t=>[t[0],r.h,t[1]],l=apex(a,d),h=apex(b,c)
  g.quad([v(a),v(b),h,l],'887b6a');g.quad([v(c),v(d),l,h],'6e6359')
  g.quad([v(a),v(d),l,l],'a17153');g.quad([v(b),v(c),h,h],'a17153')
 }
 if(r.id==='F3W-I03'){
  surround(g,r);g.set()
  for(let i=0;i<=7;i++)g.block(126+i*1.83,r.h+.04,-220.55,.092,.1,12.45,ink)
  return true
 }
 if(r.id==='E3W-P02'||r.id==='E1-P11'){
  const [x,z,u,v]=surveyBounds(r),cx=(x+u)*.5,cz=r.id==='E1-P11'?z+1:v-1
  for(let k=-3;k<=3;k++)g.block(cx+k*2.6,r.h+1.3,cz,.091,2.6,.11,ink)
  for(let y of [.5,2.4])g.block(cx,r.h+y,cz,15.7,.092,.11,ink)
 }
 return false
}
function westWall(g,r,w,lo,hi,j,close){
 const f=r.f,hotel=f==='jefferson',four=f==='terminal4'
 const c=hotel?'dbc9a8':four?'d2b07c':f==='terminal3'?'a2674d':'ae654c'
 g.front(0,(lo+hi)/2,0,w,hi-lo,c)
 if(w<.49||hi-lo<.6)return
 if(f==='stationOffice'){
  g.front(0,hi-.16,-.03,w,.31,stone)
  if(w>1.3)sash(g,0,2,w*.74,1.85,close)
  return
 }
 if(hi<r.h-.1||w<1.08)return
 if(lo<.2){
  const bays=Math.max(1,Math.round(w/(hotel?3:5)))
  for(let k=0;k<bays;k++){
   let x=w*((k+.5)/bays-.5)
   if(w/bays>1.6)sash(g,x,2.19,w/bays*.73,2.98,close,hotel?stone:ink)
  }
 }
 if(four&&j===0&&w>24){
  for(let k=0;k<4;k++)g.block(-w/2+.33+6.408*k,15.43,-.09,.55,30.65,.24,'e2c596')
  g.sign(-1.72,4.43,-.21,15,.83,'SANTA FE   Ã¢â‚¬Â¢   No. 4',cream,ink)
  door(g,-w/2+3.22,2.94,stone)
 }
 const bottom=4.84,top=r.h-.87
 if(r.n>1&&w>1.6){
  const n=four&&j===0&&w>24?8:Math.max(1,Math.round(w/(hotel?2.34:3.24)))
  if(four&&w>2){
   for(let k=0;k<n;k++)for(let l=0;l<7;l++){
    const x=w*((k+.5)/n-.5),y=bottom+(l+.5)*(top-bottom)/7,a=w/n*.81
    sash(g,x,y,a,2.12,false)
    for(let j=1;j<5;j++)g.front(x+a*(j/5-.5),y,-.105,.052,2.12,ink)
    for(const side of [-1,1])g.front(x,y+side*.353,-.109,a,.052,ink)
   }
  }else lights(g,w,bottom,top,n,r.n-1,1,'485e64')
 }
 if(r.n>1){
  g.block(0,r.h-.34,-.092,w,.35,.24,stone)
  if(four)g.block(0,r.h+.533,0,w,1.067,.29,'d3af79')
  if(hotel)for(let y of [4.41,r.h-3.75,r.h-.79])g.block(0,y,-.116,w,.21,.29,cream)
 }
}

// D275, Nov 1926. West front toward Union Terminal. Brick blind arches,
// not open windows. The later roof sign and the colors are conjectural.
function ferrisHead(g,close,high){
 g.set(-23.38,-219.63,PI/2-.00645)
 const brick='985436',pale='e7d7b8',shade='643d31'
 for(const [y,h,w,d,c] of [[4.01,.14,18.62,.31,shade],[4.23,.33,18.63,.46,'d6c3a0'],[4.44,.11,18.8,.55,pale],[4.541,.1,18.91,.67,pale]] as any){
  g.block(0,y,.02,w,h,d,c)
 }
 for(let s of [-1,1]){
  // Piers touch the existing brick masses, leaving the walk clear.
  for(let k of [4.99,8.78]){
   g.block(s*k,2.12,-.067,.48,3.92,.24,brick)
   g.block(s*k,3.88,-.087,.55,.18,.29,pale)
  }
  for(let x of [5.01,8.92]){
   g.block(s*x,4.81,0,.65,.5,.37,brick)
   g.block(s*x,5.09,0,.73,.1,.45,pale)
  }
  for(let k=0;k<10;k++){
   const x=s*(5.45+k*.339)
   g.pole(x,4.57,0,.099,.31,pale,6,.061)
   if(close)g.pole(x,4.87,0,.061,.17,pale,6,.125)
  }
  g.block(s*6.95,5.075,0,3.43,.144,.38,pale)
 }
 for(let i=-13;i<=13;i++){
  g.pole(i*.34,4.58,0,.11,.32,pale,6,.065)
  g.pole(i*.34,4.9,0,.065,.15,pale,6,.126)
 }
 g.block(0,5.1,0,9.36,.13,.384,pale)
 const sign='193c3b'
 for(let s of [-1,1]){
  g.block(s*2.86,5.62,.088,.068,1.04,.079,ink)
  g.cable([s*2.86,5.92,.074],[s*2.86,4.5,1.42],.062,ink)
 }
 g.block(0,5.402,0,8.73,.493,.145,sign)
 g.block(0,5.864,0,6.91,.471,.147,sign)
 fan(g,0,6.084,-.063,2.39,.68,sign,24,0,PI)
 {
  g.sign(0,5.39,-.081,8.5,.414,'TAKE  STREET  CARS  &  INTERURBANS  HERE',cream,sign,'bold 58px Arial')
  g.sign(0,5.85,-.082,6.64,.46,'INFORMATION  BUREAU',cream,sign,'bold 62px Arial')
  g.sign(0,6.304,-.08,2.28,.41,'D A L L A S',cream,sign,'bold 66px Arial')
 }
 if(high)for(let i=-28;i<=28;i++)g.front(i*.149,5.185,-.084,.029,.028,cream)
}
function ferrisBay(g,r,close,high){
 const kiosk=r.p.every(([x])=>x> -19)
 slab(g,r,r.h,'827861')
 for(let k=0;k<4;k++){
  const w=trimEdge(g,...r.p[k],...r.p[(k+1)%4])
  if(kiosk){
   g.block(0,.57,.052,w,.81,.104,'5f4637')
   g.front(0,1.76,0,w,1.63,'394958')
   g.block(0,2.78,.056,w,.49,.112,'93613b')
   g.block(0,3.035,0,w+.18,.102,.24,'3b4e48')
   for(let s of [-1,1])g.block(s*(w/2-.055),1.79,0,.11,1.77,.143,'dcbd84')
   for(let y of [.77,2.43])g.block(0,y,-.043,w,.088,.14,cream)
   g.block(0,.97,-.067,w,.097,.29,'ab7950')
   if(close){
    for(let s of [-1,1])g.block(s*w*.29,1.73,-.04,.045,1.5,.095,'c29961')
    g.front(0,1.38,-.044,.554,.44,'182e31')
    g.block(0,1.152,-.08,.609,.039,.152,'bc975d')
   }
   if(k===0||k===2)g.sign(0,2.749,-.06,w*.82,.29,'INFORMATION',cream,'21413c')
   continue
  }
  g.front(0,2.32,0,w,4.4,'ab6445')
  g.block(0,.348,-.055,w,.347,.174,'90563c')
  for(let y of [.55,3.96,4.43])g.block(0,y,-.07,w,.105,.204,stone)
  const bays=w>6?2:1
  for(let n=0;n<bays;n++){
   let u=w*((n+.5)/bays-.5)
   const arch=(x,y,z,rad,c)=>{fan(g,x,y,z,rad,rad,c,18,0,PI);g.front(x,(y+.94)/2,z,rad*2,y-.94,c)}
   arch(u,2.58,-.019,1,'6e4234')
   arch(u,2.58,-.03,.831,'975038')
   for(let s of [-1,1])g.block(u+s*.97,1.76,-.049,.129,1.64,.129,'b86843')
   g.block(u,.917,-.089,2.23,.127,.304,'dfc5a0')
   if(close){
    for(let i=0;i<19;i++){
     const p=(t,r)=>[u+r*cos(t),2.58+r*sin(t),-.119],a=i*PI/19,b=a+.147
     g.quad([p(a,.924),p(a,1.192),p(b,1.192),p(b,.924)],i===9?'d7ad84':i%3?'b66f4d':'a45a39')
     g.quad([p(a,.924),p(b,.924),[...p(b,.924).slice(0,2),-.024],[...p(a,.924).slice(0,2),-.024]],'6c3725')
    }
    if(high)for(let i=1;i<25;i++){
     const y=.94+i*.089,half=y<=2.58?.825:Math.sqrt(Math.max(0,.825**2-(y-2.58)**2))
     g.front(u,y,-.036,2*half,.012,'bd8663')
     for(let x=-.67+.113*(i%2);x<half-.03;x+=.237)if(x> -half+.03)g.front(u+x,y-.043,-.034,.012,.075,'c18c68')
    }
   }
  }
 }
 if(kiosk){g.set();g.block(-17.2,3.083,-219.64,2.22,.092,2.68,'455c56');g.pole(-17.2,3.08,-219.64,.056,1.17,ink)}
}
function ferrisBowl(g,x,z,close,high){
 // D511 shows a low central drum, not an elevated stem and chalice.
 const n=high?40:20
 g.pole(x,.601,z,2.231,.157,'ad9c7d',n,2.16)
 g.pole(x,.758,z,2.16,.519,'dac795',n,2.208)
 g.pole(x,1.277,z,2.208,.125,'f2dfb4',n,2.363)
 g.pole(x,1.402,z,2.363,.096,cream,n)
 g.pole(x,1.498,z,2.166,.013,'79998e',n)
 g.pole(x,1.511,z,.137,.123,'7f8075',10)
 if(close)for(let j=0;j<n;j++){
  const t=j*2*PI/n
  g.cable([x+2.18*cos(t),.758,z+2.18*sin(t)],[x+2.22*cos(t),1.27,z+2.22*sin(t)],.015,'bca576')
 }
 if(close)for(let j=0;j<32;j++){
  const a=j*PI/16,dx=cos(a),dz=sin(a)
  g.cable([x+6.85*dx,.595,z+6.85*dz],[x+7.218*dx,.595,z+7.218*dz],.013,'a5957d')

 }
 for(let j=0;j<4;j++){
  const a=(j+.5)*PI/2,dx=cos(a),dz=sin(a)
  g.set(x+dx*6.87,z+dz*6.87,-a)
  g.block(0,.465,0,1.07,.55,.94,stone);g.block(0,.741,0,1.15,.093,1.03,'e8d9bb')
 }
 g.set()
}

// D3E, D30 and D82. Commerce passenger drive and Lamar portal.
// Later photographs inform facade shapes. Do not copy modern tenant signs.
function coachHouse(g,r,close,high){
 const ivory='e8ded0',frame='dcdcd2',silver='a8b7bb',tile='a4b3bd',blue='193459',window='394958',dark='243444'
 const panel=(x,y,z,w,h,c)=>g.front(x,y,z,w,h,c)
 const horizontal=(x,y,z,w,h,d,c)=>g.block(x,y,z,w,h,d,c)
 function sashBay(x,y,w,h,glass=false){
  panel(x,y,-.027,w,h,dark)
  panel(x,y,-.036,w-.102,h-.112,glass?'7a9194':window)
  if(glass){
   if(close){
    let nx=Math.round(w/.235),ny=Math.round(h/.235)
    for(let j=1;j<nx;j++)panel(x+w*(j/nx-.5),y,-.044,.023,h,'cad2c7')
    for(let j=1;j<ny;j++)panel(x,y+h*(j/ny-.5),-.046,w,.02,'bdcabc')
    if(high)for(let j=0;j<nx;j++)for(let k=0;k<ny;k++){
     let a=x+w*((j+.5)/nx-.5),b=y+h*((k+.5)/ny-.5)
     panel(a,b+.066,-.048,.135,.03,(j*7+k*13)%3?'9db2b3':'c6d0bf')
     panel(a-.072,b,-.047,.027,.115,'5c797f')
    }
   }
  }else{
   if(close)for(let s of [-1,1]){
    g.block(x+s*(w-.06)/2,y,-.066,.061,h,.113,silver)
    panel(x,y+s*h*.29,-.05,w,.054,frame)
    if(w>1.65)g.block(x+s*w*.303,y,-.06,.052,h,.071,frame)
   }
   horizontal(x,y-h/2,-.072,w+.047,.069,.158,ivory)
   if(high)horizontal(x,y+h/2,-.056,w+.052,.074,.125,'85827d')
  }
 }
 function panelBay(w,upper=true){
  panel(0,4.327,0,w,8.414,'d9cbbc')
  panel(0,1.809,-.017,w,3.296,tile)
  if(high){
   for(let j=1;j<8;j++)panel(0,.16+j*.412,-.022,w,.011,'bac8ca')
   for(let j=1;j<w/.446;j++)panel(j*.446-w*.5,1.81,-.02,.01,3.294,'b8c6c9')
  }
  for(const [y,h,d,c] of [[.282,.245,.125,'777775'],[3.51,.141,.209,silver],[3.633,.077,.154,ivory],[5.055,.087,.112,'9a8c7e'],[8.475,.164,.224,ivory]] as any)horizontal(0,y,-d*.36,w,h,d,c)
  if(upper&&high)for(let j=1;j<6;j++)panel(0,5.04+j*.559,-.012,w,.014,'bbaa98')
 }
 function lamp(x){
  g.block(x,4.323,-.096,.118,.352,.223,dark)
  g.block(x,4.428,-.241,.057,.069,.324,blue)
  g.pole(x,4.353,-.389,.261,.061,dark,12)
  g.pole(x,4.399,-.389,.226,.133,'fff3cc',10,.162)
  g.pole(x,4.532,-.389,.162,.052,'fff3cc',10,.069)
  if(high)for(let i=0;i<6;i++)g.cable([x+.224*cos(i*PI/3),4.396,-.389+.224*sin(i*PI/3)],[x,4.59,-.389],.019,blue)
 }
 function pairDoors(x,z){
  g.block(x,1.861,z+.076,3.62,3.424,.169,'344953')
  for(let j=-2;j<=2;j++)g.block(x+j*.87,1.866,z-.04,.082,3.41,.093,frame)
  for(let y of [.255,1.1,2.632,3.51])g.block(x,y,z-.045,3.516,y===.255?.175:.102,.104,frame)
  for(let q of [-1,1]){
   g.block(x+q*.875,2.952,z-.08,1.665,.028,.061,ivory)
   if(close)for(let s of [-1,1]){
    g.block(x+q*.875+s*.141,1.315,z-.175,.034,.416,.038,'c6aa77')
    for(let y of [1.135,1.495])g.block(x+q*.875+s*.141,y,z-.125,.04,.047,.106,silver)
   }
  }
 }
 // Hand-drawn shallow metal relief in the running-hound silhouette.
 function hound(x,y,z,scale){
  // D532. Survey the edge of the cast plaque in image coordinates.
  // Remove the slant of the fascia before extruding the return.
  const rim=[[555,319],[568,323],[581,323],[596,321],[606,321],[619,320],[642,322],[656,325],[667,326],[677,330],[685,337],[692,343],[689,347],[680,346],[669,342],[663,337],[659,338],[663,348],[668,354],[681,356],[691,361],[698,369],[694,372],[689,370],[683,363],[664,361],[656,359],[644,349],[650,355],[642,354],[628,347],[615,337],[607,337],[596,346],[588,349],[578,346],[569,343],[561,349],[554,348],[553,345],[545,343],[543,339],[552,337],[563,336],[570,333],[580,339],[588,330],[593,325],[578,327],[566,326],[558,323]]
  const pt=([a,b],d)=>[x+(a-620)*.024*scale,y+(340-b+.134*(a-620))*.024*scale,z+d]
  const cuts=Array.from(new Set(rim.map(v=>v[0]))).sort((a,b)=>a-b)
  for(let i=0;i<rim.length;i++){
   const a=rim[i],b=rim[(i+1)%rim.length]
   g.quad([pt(a,0),pt(b,0),pt(b,.128),pt(a,.128)],blue)
   const p=pt(a,-.005),q=pt(b,-.005)
   oblique(g,p,q,.027*scale,'748eaf',z-.005)
  }
  // Even-odd spans retain the narrow gaps between the legs and tail.
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],mid=(a+b)/2,lines=[]
   rim.forEach(([u,v],j)=>{
    const [U,V]=rim[(j+1)%rim.length]
    if((u-mid)*(U-mid)<0)lines.push(t=>v+(V-v)*(t-u)/(U-u))
   })
   lines.sort((l,r)=>l(mid)-r(mid))
   for(let j=0;j<lines.length;j+=2){
    const p=(t,k)=>pt([t,lines[k](t)],0)
    g.quad([p(a,j),p(b,j),p(b,j+1),p(a,j+1)],'d4e2eb')
   }
  }
  fan(g,x+1.15*scale,y+.275*scale,z-.012,.036*scale,.029*scale,blue,6)
 }
 if(r.id==='D3E-X01'){
  // D532. Keep the recorded canopy footprint. Its thin side returns
  // connect to the lower silver apron beneath the three enamel stripes.
  const base=g.p.length
  slab(g,r,r.y,'8b8d83');slab(g,r,r.h,'ada398')
  for(let j=0;j<r.p.length;j++){
   const w=trimEdge(g,...r.p[j],...r.p[(j+1)%r.p.length])
   panel(0,4.005,0,w,.17,silver)
   if(close)panel(0,3.938,-.008,w,.038,blue)
  }
  g.set()
  g.block(252.078,4.035,-25.28,.178,.1,19.91,silver)
  g.set(241.68,-12.535,.0165);g.block(0,4.035,0,14.36,.095,.216,silver);g.set()
  if(close)for(let j=0;j<8;j++)g.pole(253.29,3.862,-16.7-j*2.459,.133,.064,'fff1cc',8)
  for(let i=base+1;i<g.p.length;i+=3)g.p[i]-=.254
  return
 }
 slab(g,r,r.h,'888072')
 if(r.id==='D3E-P04'){
  // The survey marks the underside at 3.45 m. Set trusses above that
  // plane, retaining both lanes, passenger aisles and the 3.035 m coach.
  for(const [x,z,u,v] of r.edges){
   const w=trimEdge(g,x,z,u,v)
   panel(0,7.214,0,w,2.64,'d6caba')
   horizontal(0,8.456,-.056,w,.154,.179,ivory)
   if(w<16){
    horizontal(0,5.93,-.072,w,.263,.212,blue)
    panel(0,5.93,-.181,w,.042,frame)
    for(let k=-2;k<=2;k++)sashBay(k*2.546,7.045,2.24,1.359,true)
   }else panel(0,3.032,0,w,5.73,'8d7a68')
  }
  g.set()
  for(let j=0;j<=8;j++){
   const z=-12.76-7.776*j,a=220.765-j*.037,b=234.505,m=(a+b)*.5
   for(let y of [3.59,5.885])g.block(m,y,z,b-a+.061,.21,.236,'273840')
   for(let s=0;s<=8;s++){
    const x=a+s*(b-a)/8
    g.block(x,4.725,z,.092,2.199,.128,'374749')
    if(s<8){
     const h=s%2?5.81:3.674,H=9.484-h,X=x+(b-a)/8
     for(let off of [-.044,.044])oblique(g,[x,h],[X,H],.099,'344244',z+off)
     if(high)g.block(x,h,z,.223,.249,.141,'566060')
    }
   }
   for(let x of [a,b])g.block(x,7.2,z,.17,2.681,.217,dark)
   if(close&&j<8)for(let x of [222,227,232.8]){
    g.block(x,6.835,z-3.8,.047,3.42,.047,ink)
    g.pole(x,5.086,z-3.8,.308,.18,'3e5050',8,.112)
    g.pole(x,4.994,z-3.8,.142,.095,'f8e9bc',8)
   }
  }
  for(let x of [221,224.23,227.6,231.04,234.4])g.block(x,7.201,-43.86,.114,2.669,62.54,'556067')
  return
 }
 for(const [j,[x,z,u,v]] of r.edges.entries()){
  if(j===5)continue
  const w=trimEdge(g,x,z,u,v)
  if(j===3){
   panel(0,4.32,0,w,8.43,'b3a693')
   for(let i=-3;i<=3;i++){
    if(i===-2||i===0||i===2)pairDoors(i*7.776,0)
    else sashBay(i*7.776,1.911,4.954,1.937,true)
    g.block(i*7.776+3.806,3.003,-.07,.275,5.805,.142,ink)
   }
   continue
  }
  panelBay(w)
  if(j<2)sashBay(0,2.242,w-.06,2.045,true)
  else if(j===2){
   for(let k=-2;k<=2;k++){
    sashBay(k*2.641,2.222,2.431,2.103,k===-2)
    sashBay(k*2.641,6.285,1.543,2.05)
    if(close&&k%2===0)lamp(k*2.641)
   }
  }else{
   for(let k=-2;k<=2;k++)sashBay(k*3.071,6.301,2.666,1.843,true)
   pairDoors(-4,0);sashBay(2,2,3.304,1.931)
   horizontal(5.92,1.84,-.046,3.39,3.368,.115,'536064')
   if(close)for(let j=0;j<13;j++)panel(5.92,.428+.243*j,-.109,3.31,.031,'293733')
  }
 }

 // Lamar wall, in three pieces around the recessed door.
 const entry=-27.22
 g.set(252,entry,-PI/2)
 for(const [a,b] of [[-75.8432-entry,-3.123],[3.123,-15.3243-entry]]){
  const mid=(a+b)*.5
  g.set(252,entry+mid,-PI/2);panelBay(b-a)
  const n=a>0?3:12,step=(b-a)/n
  for(let i=0;i<n;i++){
   let x=(i+.5-n*.5)*step
   if(a>0||i>6&&i!==10)sashBay(x,2.24,step-.17,2.09,a<0||i===2)
   if(a<0&&i===10){
    panel(x,2.24,-.029,step,2.09,ivory)
    if(high)for(let k=0;k<23;k++)panel(x,1.24+k*.09,-.031,step,.011,'c7bfb4')
   }
   if(a>0||i<11)sashBay(x,6.276,step*(a>0?.46:.928),2.078,a<0&&(i%3===1||i===10))
   if(close&&(a>0||i%2===0))lamp(x+step*.37)
   if(high&&a<0&&i>8)for(let k=0;k<8;k++)panel(x,4.132+.098*k,-.031,step,.014,'c4bdb5')
  }
 }
 g.set(252,entry,-PI/2)
 panel(0,6.102,0,6.26,4.864,ivory)
 g.block(0,1.93,1.64,6.287,3.59,.123,tile)
 g.tile(0,.74,6.34,1.77,.167,'bda992')
 pairDoors(-.175,1.57)
 for(let s of [-1,1]){
  g.block(s*3.126,1.913,.768,.149,3.61,1.64,tile)
  g.block(s*3.017,1.889,.738,.122,3.466,1.539,'849095')
  for(let t=0;t<9;t++)g.block(s*3.01,.437+t*.358,.735,.15,.018,1.555,'c1cbca')
  g.block(s*1.794-.175,1.874,1.457,.126,3.385,.174,silver)
  if(close){
   for(let x=0;x<5;x++)g.block(s*(1.805+.238*x)-.175,2.021,1.537,.226,2.929,.077,'869d9c')
   for(let j=0;j<13;j++)panel(s*2.394-.175,.625+.226*j,1.495,1.159,.022,frame)
  }
 }
 g.block(0,3.605,.789,6.238,.15,1.75,'6e7375')
 for(let i=-2;i<=2;i++)g.pole(i*1.18,3.501,.724,.091,.041,'ffedc6',10)
 // Progressive shoulders at the junction of the blade and the west wall.
 for(let j=0;j<3;j++){
  const h=8.59+j*.664
  g.block(-3.77+j*.242,(h+4.11)/2,-.62-.226*j,.245,h-4.11,1.31+j*.448,'bcafa2')
  g.block(-3.77+j*.242,h,-.62-.226*j,.269,.091,1.37+j*.448,ivory)
 }
 g.block(0,6.68,-.244,6.487,5.854,.577,'d9cbbc')
 g.block(0,9.624,-.25,6.564,.123,.674,ivory)
 g.block(-3.21,7.455,-1.144,.512,7.03,2.476,'d8cdbc')
 g.block(-3.21,10.91,-1.124,.596,.218,2.492,frame)
 if(high){
  for(let j=0;j<6;j++){
   panel(.175,5.597+j*.689,-.542,5.976,.016,'b39f8c')
   for(let k=0;k<6;k++)panel(-2.493+k*.972,5.941+j*.689,-.545,.012,.679,'c8baaa')
  }
  for(let i=0;i<4;i++){
   const x=-3.565-i*.116
   g.block(x,7.174,-.598+i*.111,.072,2.742-i*.172,.978,'c3b5a4')
  }
 }

 // Swept fascia with return stripes following the curved corners.
 function rim(y,h,width,d,r,c){
  const end=width*.5-r
  for(let s of [-1,1]){
   const arc=t=>[s*(end+r*sin(t)),d+r-r*cos(t)]
   const p=(v,h)=>[v[0],h,v[1]]
   let a=arc(0)
   for(let j=1;j<=7;j++){
    const b=arc(j*PI/14)
    g.quad([p(a,y),p(b,y),p(b,y+h),p(a,y+h)],c,.93+.055*cos(j*.38))
    for(let v of [y,y+h])g.quad([p(a,v),p(b,v),[s*end,v,d+r],[s*end,v,d+r]],c,.78)
    a=b
   }
   horizontal(s*(end+r/2),y+h/2,(d+r+.185)*.5,r,h,-d-r+.185,c)
  }
  horizontal(0,y+h/2,(d+.185)*.5,2*end,h,-d+.185,c)
 }
 rim(3.626,.329,8.618,-2.898,.807,silver)
 rim(3.611,.044,8.642,-2.927,.817,'c3c9c9')
 rim(3.922,.048,8.624,-2.94,.825,frame)
 rim(3.963,1.135,7.797,-2.25,.689,'142c50')
 for(let i=0;i<3;i++){
  const y=4.245+.381*i
  rim(y,.109,8.008,-2.402,.779,'edf1ef')
  if(close){
   rim(y-.034,.033,7.997,-2.394,.77,'81909c')
   rim(y+.105,.018,8.022,-2.414,.78,frame)
  }
 }
 // Narrow stainless returns, with separate cap, joint and fascia courses.
 for(let i=-2;i<=2;i++)panel(i*1.163,3.778,-2.901,.013,.23,'8d999f')
 for(let i=0;i<2;i++)g.block(-6.67,3.642+i*.192,-.155,4.74,.173,.372,frame)
 if(close)for(let i=0;i<3;i++)g.block(-6.67,3.541+i*.192,-.356,4.74,.021,.047,'7b8789')
 if(close)for(let i=-2;i<=2;i++)g.pole(i*1.217,3.575,-1.251,.103,.055,'fff6d4')
 // Sign fin. Later replacement gives the proportions, not the 1947 lettering.
 const u=-3.21
 g.block(u,7.984,-2.429,.464,8.096,.948,ivory)
 g.block(u,11.377,-1.37,.466,1.323,2.441,ivory)
 g.block(u,7.989,-2.922,.179,8.026,.053,'355680')
 for(let s of [-1,1]){
  g.block(u+s*.184,7.975,-2.929,.049,8.041,.041,'6991b5')
  g.block(u+s*.19,11.992,-1.565,.046,.078,2.741,blue)
 }
 hound(.428,7.104,-.658,.935)
 for(let s of [-1,1]){
  g.set(253.76,entry+u+s*.253,s===1?PI:0)
  // The atlas has wide horizontal cells. Crop to the central glyph before
  // mapping it to a nearly square plate on each side of the blade.
  for(let j=0;j<9;j++){
   const uv=letters('GREYHOUND'[j],blue,ivory,'bold 83px Arial')
   const cx=(uv[0][0]+uv[1][0])*.5
   g.front(-s*.678,10.262-j*.577,-.018,.602,.565,'ffffff',uv.map(([x,y])=>[cx+(x-cx)*.282,y]))
  }
  hound(s*.173,11.478,-.081,.514)
 }
 g.set()
}
