import {scene} from './scene.mjs'
const ink='192828',rubber='20252a',glass='264555',edge='a1afb0',silver='cad2ce',cream='fff0ca',gold='ecbd62',light='fff6cf'
const red='a93024',green='294539',black='283338'
// Each coach family has its own belt, window band, roof, lettering and proportions.
// Less photographed regional fleets use period analogues. See private equipment ledger.
const fleets={
 tram:['a93420','ffe2ac','857461','DALLAS RAILWAY',6.15,11],
 pcc:['bc302a','fff8e4','c1cbc8','DALLAS',7.15,12],
 trolley:['ab3323','ffe7ba','b9b6a2','DALLAS RAILWAY',5.52,8],
 bus:['9c3829','f9e1b6','b3aa90','DALLAS',4.68,7],
 denison:['ae3422','fbe0a4','766755','TEXAS ELECTRIC',8.12,15],
 waco:['b42f1d','fce3b4','817865','TEXAS ELECTRIC',7.8,14],
 tmc:['204d62','f7e3b8','d4c9b1','TEXAS MOTOR COACHES',5.25,8],
 metro:['35584d','ebddb4','bbb6a5','METRO BUS LINES',4.43,8],
 celina:['823726','e9d6a4','9e8971','DALLAS - CELINA - SHERMAN',4.2,6],
 swg:['174472','e9eee6','c2cacc','GREYHOUND',5.35,8],
 ct:['a42423','fff0cd','e1d5bc','CONTINENTAL TRAILWAYS',5.53,9],
 sft:['9f3122','f8da87','c7bba5','SANTA FE TRAILWAYS',5.36,8],
 aa:['1d3f64','fcf5dd','e0e0d3','ALL AMERICAN',5.29,8]
}
// The vehicle occupies the near lane. Keep the opposite lane and the
// sidewalks parallel to it all the way to the perspective horizon.
function storefronts(g,strip){
 const {box:b,face}=g
 for(const edge of [-5.7,1.9]){
  const dir=edge<0?-1:1
  b(edge+dir*1.32,.008,-44,2.64,.153,107,'d5c9af')
  b(edge+dir*.065,.017,-44,.13,.161,107,'e6d9bd')
  strip(edge-dir*.085,.085,-.057,'817f74')
  for(let z=-60;z<9;z+=1.85)b(edge+dir*1.32,.087,z,2.62,.005,.018,'ac9f8b')
 }
 // Stage the far row and the receding portion of the camera-side row.
 const shops=['c6c6c3','d1d0cd','c2c3c2','d5d4d1']
 for(let i=-9;i<=1;i++){
  const z=i*7.2+1.6,wall=shops[(i+9)%4],cloth='aeafad'
  for(const side of i<-6?[-1,1]:[-1]){
   const X=offset=>side<0?-8.32+offset:4.52-offset
   const part=(d,y,u,w,h,l,c)=>b(X(d),y,z+u,w,h,l,c)
   const H=7.5+(i+9)%3*.41
   part(-.97,H/2,0,1.94,H,7.2,wall)
   for(const y of [H,4.31,3.45,.36])part(.08,y,0,.24,.15,7.2,'dededb')
   for(const u of [-2.33,0,2.33]){
    part(.019,5.81,u,.064,1.88,1.29,'adada8')
    part(.061,5.81,u,.043,1.69,1.12,'999e9f')
    part(.097,5.81,u,.04,1.69,.058,'d5d5d3')
    part(.097,6.12,u,.04,.066,1.12,'d5d5d3')
    part(.1,4.86,u,.21,.12,1.51,'e4e3df')
   }
   part(.04,1.88,0,.1,2.91,6.53,'939897')
   for(const sign of [-1,1]){
    part(.105,1.84,sign*1.96,.04,2.07,2.41,'a8adae')
    part(.15,1.84,sign*1.96,.05,2.11,.07,'e4e3e1')
    part(.12,1.41,sign*.63,.07,2.65,.11,'c5c5c2')
    part(.15,1.62,sign*.255,.06,1.81,.421,'a4a9a9')
    part(.19,1.33,sign*.09,.04,.27,.035,gold)
    part(.09,1.88,sign*3.43,.24,3.35,.32,'d8d8d5')
   }
   for(let j=0;j<16;j++){
    const a=z-3.28+j*.41,c=j%2?cloth:'e8e7e4'
    face([[X(.15),3.39,a],[X(1.11),2.96,a],[X(1.11),2.96,a+.41],[X(.15),3.39,a+.41]],c)
    b(X(1.11),2.87,a+.205,.04,.21,.41,c)
   }
  }
 }
}
// Vehicles are staged in world space so the tires, wheels and pickup poles
// remain in the same planes as the foreground model.
function traffic(g,model,local,regional){
 const {box:b,tube:t,rod,type}=g
 const [paint,belt,roof,,half,count]=fleets[model]
 const inter=model==='waco'||model==='denison',tram=inter||model==='tram'||model==='pcc'
 const height=inter?3.72:tram?3.15:2.85
 function sedan(x,z,dir){
  const part=(y,u,w,h,l,c)=>b(x,y,z+dir*u,w,h,l,c)
  const shell='d1d2ca',shade='999f9d'
  part(-.008,0,1.82,.03,4.56,"746f63")
  part(.54,0,1.69,.57,4.32,shell)
  part(.9,.05,1.56,.43,3.8,'babeb8')
  // Rounded trunk and hood, inset windshield, curved rear quarters.
  for(let j=0;j<7;j++){
   part(1.054+.074*j,-.18,1.48-j*.018,.079,2.86-j*.109,'777f81')
   part(.94+.043*j,1.31,1.37-.061*j,.049,1.57-.041*j,shell)
   part(.97+.058*j,-1.48+j*.055,1.39-.046*j,.064,1.26-.078*j,shell)
  }
  for(let j=0;j<5;j++)part(1.58+j*.041,-.18,1.43-j*.084,.06,2.27-j*.16,shell)
  for(const u of [-1.31,-.12,.95])part(1.33,u,1.46,.57,.084,shell)
  for(const i of [-1,1]){
   for(const u of [-1.39,1.39]){
    t(x+i*.796,.334,z+u,.334,.177,'464a48','x')
    t(x+i*.89,.334,z+u,.186,.03,shade,'x')
    b(x+i*.762,.796,z+u,.317,.307,1.21,shell)
   }
   t(x+i*.63,.73,z+2.18,dir>0?.143:.082,.065,dir>0?cream:'936058')
  }
  part(.391,2.27*dir,1.88,.092,.13,shade)
  if(dir>0)for(let j=-3;j<=3;j++)b(x+.099*j,.68,z+2.17,.044,.394,.064,shade)
 }
 if(!local&&!inter){
  sedan(0,g.rear(0,163,1),1)
  sedan(-3.8,g.rear(-3.8,85,1),-1)
  if(!regional)return
  for(let z=-96;z<7;z+=32){
   b(-7.6,4.27,z,.19,8.54,.19,'665e50')
   b(-7.6,7.75,z,3.06,.14,.16,'655b49')
   for(const x of [-8.92,-7.6,-6.28]){
    b(x,7.89,z,.11,.24,.11,ink)
    if(z>=0)continue
    const sag=k=>[x,8-.54*Math.sin(k*Math.PI/12),z+32*k/12]
    for(let k=0;k<12;k++)rod(sag(k),sag(k+1),.035,'524e46')
   }
  }
 }
 if(model!=='waco')return
 const x=0,z=-half-.65,len=12,w=1.38
 const part=(y,u,width,h,l,c)=>b(x,y,z-u,width,h,l,c)
 part(-.011,len/2,2.38,.02,len,ink)
 part(.535,len/2,1.54,.21,len-.6,ink)
 part(1.24,len/2,w*2,1.13,len,paint)
 part((1.68+height)/2,len/2,2*w,height-1.68,len,paint)
 part(height+.089,len/2,2*w+.04,.2,len+.07,roof)
 part(height+.23,len/2,2*w-.29,.13,len-.23,roof)
 for(const u of [2,len-2])for(const o of tram?[-.78,.78]:[0]){
  const r=tram?.39:.49
  t(x+(tram?.764:1.137),r,z-u+o,r,.249,ink,'x')
 }
 {
  part(.91,-.37,.32,.21,.85,ink)
  for(let j=0;j<43;j++)b(x+w,2.12,z-.19-j*.269,.03,2.9,.025,'80342b')
  b(x+w,2.17,z-6,.107,2.98,2.42,'893222')
  for(let j=-1;j<=1;j++)b(x+w+.06,2.84,z-6+j*.65,.05,.61,.51,glass)
  return
 }
}

// Share the mesh builder and depth buffer. Local +z always faces the
// camera, so the second instance exposes its rear and offside fittings.
function translated(g,dx,dz){
 const pt=([x,y,z])=>[x+dx,y,z+dz]
 return {
  box:(x,y,z,...a)=>g.box(x+dx,y,z+dz,...a),
  tube:(x,y,z,...a)=>g.tube(x+dx,y,z+dz,...a),
  rod:(a,b,...c)=>g.rod(pt(a),pt(b),...c),
  face:(points,...a)=>g.face(points.map(pt),...a),
  type:(s,x,y,z,...a)=>g.type(s,x+dx,y,z+dz,...a)
 }
}

function way(g,{rail,street,wire,half,train,local,twin=false}){
 const centers=twin?[0,train?-4.4:-3.8]:[0]
 const {box:b,rod,face}=g
 function strip(x,w,y,c,a=-115,d=street?9:13){
  face([[x-w,y,a],[x+w,y,a],[x+w,y,d],[x-w,y,d]],c)
 }
 if(street){
  strip(-1.9,3.8,-.025,'aaa69b')
  if(local)storefronts(g,strip)
  else {
   strip(-1.9,4.64,-.09,'c5b496')
   for(let z=-113;z<9;z+=7)strip(-1.9,.057,-.017,'fff8df',z,z+4.7)
   for(let i=0;i<340;i++){
    const x=-1.9+(i%2?1:-1)*(3.83+((i*73)%79)/100),z=8-(i*31%347)*.121
    strip(x,.039,-.085,i%3?'af9f85':'daccb1',z,z+.062)
   }
  }
 }else{
  for(const x of centers){
  strip(x,2.23,-.31,'b2a78e')
  strip(x,1.72,-.295,'968d7c')
  for(let z=-92;z<13;z+=.71)b(x,-.205,z,2.6,.135,.235,'665649')
  }
 }
 if(!local){
  // Gravel shoulder, grass verge and low clumps. No urban fixtures.
  for(const side of [-1,1]){
   const x=street?-1.9+side*4.64:side*2.23+(side<0?centers.at(-1):0),y=street?-.1:-.32
   strip(x+side*.34,.35,y,g.field,-98,street?8.3:13)
   for(let i=1;i<86;i++){
    const z=8-i*.59,p=x+side*(.15+((i*37)%24)*.1)
    for(let j=-1;j<=1;j++)face([[p,y,z],[p+.05,y,z+.05],[p+j*.085,y+.08+(i%4)*.033,z+j*.06]],i%3?'908863':g.field)
   }
  }
 }
 // Ground contact and cast shadow.
 strip(-.42,train?1.94:1.59,street?-.019:-.119,'716e60',train?-91:-half,train?.38:half+.08)
 strip(0,1.21,street?-.012:-.11,'393832',train?-92:-half+.14,train?.04:half-.14)
 if(rail)for(const center of centers)for(const x of [center-.753,center+.753]){
  strip(x,.108,-.025,'48453e')
  b(x,-.08,-49,.11,.133,street?118:124,'4d4841')
  strip(x,.035,0,'c3c2ae')
  strip(x+.019,.009,.003,'f8efd5')
 }
 if(wire){
  const pole=local?-6.1:-6.65
  const contacts=twin?[...wire,...wire.map(x=>x-3.8)]:wire
  for(let z=-71;z<6;z+=22){
   b(pole,3,z,.105,6.2,.105,'555c53')
   rod([pole,6.04,z],[2,6.04,z],.046,ink)
   rod([pole,4.7,z],[pole+1.9,6.04,z],.045,ink)
   for(const x of contacts)rod([x,6.04,z],[x,5.5,z],.035,ink)
  }
  for(const x of contacts)rod([x,5.5,-98],[x,5.5,10],.034,'2a362e')
 }
}
function wheel(g,z,r,x=1,road=false,driver=false){
 const {tube:t,rod}=g
 const disc=(o,k,c)=>t(x+o,r,z,k*r,.04,c,'x')
 t(x-.14,r,z,r,.29,road?rubber:'303534','x')
 disc(.01,road?.66:1,road?'11191c':'b3b1a0')
 disc(.037,road?.59:.89,road?'858986':rubber)
 if(driver)for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  rod([x+.073,r,z],[x+.073,r+.86*r*Math.cos(a),z+.86*r*Math.sin(a)],.076,'586264')
 }
 disc(.059,.39,'424947');disc(.082,.212,driver?gold:silver)
}
function lamp(g,x,y,z,r){
 g.tube(x,y,z,r,.098,ink)
 g.tube(x,y,z+.045,r*.85,.075,'ddad58')
 g.tube(x,y,z+.083,r*.63,.025,'ffffcf')
}
export function transit(model,sign,group='Regional',place='Dallas'){
 const [paint,belt,roof,label,h,count]=fleets[model],inter=['denison','waco'].includes(model)
 const pcc=model==='pcc',rail=inter||pcc||model==='tram',trolley=model==='trolley'
 const wire=trolley?[-.32,.32]:rail?[0]:null,classic=inter||model==='tram'
 const coach=!rail&&!trolley&&!['bus','metro'].includes(model),ribbed=['swg','aa'].includes(model)
 const local=['bus','trolley','tram','pcc'].includes(model)
 const g=scene(false,h,wire,local,place)
 way(g,{rail,street:!inter,local,wire,half:h,twin:!!wire})
 traffic(g,model,local,group==='Regional')
 const top=inter?3.72:rail?3.15:coach?2.99:2.85,base=rail?.84:.58,w=inter?1.4:pcc?1.27:1.22,win=top-1.48
 const bevel=classic?.28:.39
 if(local||model==='denison'||(!inter&&group==='Regional')){
  const lane=-3.8
  // Right rear corner at 70 / 439 of the local card width.
  const target=local?800*70/439-5:inter?85:50
  const end=g.rear(lane-w+bevel,target,top)-.14
  vehicle(translated(g,lane,end-h),true)
 }
 vehicle(g,false)
 return g.png()

 function vehicle(g,rear){
 const {box:b,face,rod,tube:t,type}=g
 if(rear)b(0,-.009,0,2*w,.014,2*h,'46443e')
 function band(y,Y,c,shrink=0){
  const a=w-shrink,d=h-shrink,f=a-bevel,u=d-bevel
  b(0,(y+Y)/2,-shrink,a*2,Y-y,2*u,c)
  b(0,(y+Y)/2,u+.5*bevel,f*2,Y-y,bevel,c)
  for(const i of [-1,1]){
   face([[i*a,y,u],[i*f,y,d],[i*f,Y,d],[i*a,Y,u]],c,i===1?.97:.76)
   face([[i*a,Y,u],[i*f,Y,d],[i*f,Y,u]],c,1.1)
  }
 }
 b(0,.59,0,1.9,.55,2*h-.33,ink)
 for(const i of [-1,1]){
  const center=i*(h-(rail?2.02:2.04))
  if(rail)b(1,.61,center,.28,.36,2.44,black)
  if(!rail)t(-1.021,.51,center,.51,.31,rubber,'x')
  for(const offset of rail?[-.83,.83]:[0])wheel(g,center+offset,rail?.40:.51,rail?.836:1.205,!rail)
 }
 band(base,win,paint);band(win,top,belt)
 band(base,base+.096,ink);band(win-.085,win-.05,classic?gold:cream)
 band(top-.075,top,paint)
 for(let j=0;j<6;j++)band(top+j*.049,top+(j+1)*.049,roof,.016*j*j)
 if(classic){
  b(0,top+.34,0,1.44,.22,2*h-1.7,ink)
  b(0,top+.46,0,1.65,.08,2*h-1.53,roof)
  for(let z=-h+1;z<h-.8;z+=.41)b(.74,top+.356,z,.065,.16,.045,belt)
 }else for(let i=-1;i<2;i++)b(0,top+.265,i*1.73,.9,.13,.64,roof)
 if(wire)for(let x of wire){
  const heel=(rear?1:-1)*(inter?1.2:.44),shoe=heel+(rear?4.43:-4.43)
  b(x,top+.47,heel,.21,.29,.49,ink)
  rod([x,top+.56,heel],[x,5.473,shoe],.062,'3e4841')
  t(x,5.454,shoe,.071,.115,ink,'x')
 }
 const sx=w+.026
 const pane=(a,y,z,height,len)=>{
  b(a,y,z,.04,height,len,ink)
  b(a+.022,y,z,.021,height-.076,len-.074,glass)
  b(a+.035,y+.21*height,z,.012,.033,len,edge)
  face([[a+.039,y-height*.44,z-len*.43],[a+.039,y-height*.44,z-len*.18],[a+.039,y+height*.44,z+len*.38],[a+.039,y+height*.44,z+len*.12]],'506977')
 }
 const step=(h*2-2*bevel-.14)/count
 for(let i=0;i<count;i++){
  const z=(i-(count-1)/2)*step
  if(model==='denison'&&i>=count-5&&i<count-1){
   if(i===count-4){
    b(sx,win+.09,z, .06,top-base-.12,step*1.49,black)
    for(let j=-3;j<=3;j++)b(sx+.05,win+.09+j*.29,z,.05,.26,step*1.36,paint)
    pane(sx+.09,win+.62,z,.52,.72)
   }
   if(i===count-2)pane(sx,win+.7,z,.57,step*.7)
  }else if((!rear||rail)&&(i===count-1||(!coach&&(!i&&classic||i===Math.floor(count/2)-1&&!classic&&!pcc)))){
   b(sx,(base+top-.28)/2,z,.06,top-base-.14,step-.06,ink)
   for(const j of [-1,1])pane(sx+.044,win+.65,z+j*step*.218,1.08,step*.41)
   b(sx+.054,base+.05,z,.17,.08,step-.06,edge)
  }else pane(sx,win+.675,z,1.084,step-.087)
 }
 const mid=(base+win)/2
 if(coach){
  for(let j=0;j<7;j++)b(sx,base+.15+j*.058,-.12,.031,.047,2*h-3.4,ribbed?j%2?edge:silver:paint)
  b(sx,win-.23,-.25,.03,.31,2*h-3.2,model==='aa'?red:paint)
 }
 const centerDoor=trolley||model==='bus'||model==='metro'
 type(label,w+.06,coach?win-.23:mid,centerDoor?h*.34:-.29,h*(centerDoor?.42:1.18),centerDoor?.141:.191,cream,true)
 if(rear){
  const fw=w-bevel
  for(const i of [-1,1]){
   b(i*fw/2,win+.62,h+.01,fw-.045,1.012,.04,ink)
   b(i*fw/2,win+.62,h+.044,fw-.113,.918,.034,glass)
   face([[i*w,win+.12,h-bevel],[i*fw,win+.12,h],[i*fw,win+1.09,h],[i*w,win+1.09,h-bevel]],'425d69')
   t(i*(fw-.11),mid,h+.045,.092,.097,'7a2215')
  }
  b(0,base,h+.066,2.26,.146,.19,rail?black:edge)
  if(local){
   b(0,top-.174,h+.06,.56,.288,.077,ink)
   type(sign.split(' ')[0],0,top-.174,h+.106,.48,.218,cream)
  }
  if(rail)lamp(g,0,mid,h+.05,.172)
  return
 }
 if(coach||trolley||pcc){
  for(const i of [-1,1]){
   for(let j=0;j<3;j++)rod([0,win-.37-j*.057,h+.073],[i*.8,win-.16-j*.052,h+.056],.03,silver)
   t(i*.673,top+.094,h-.015,.041,.076,gold)
   rod([i*w,win+1.06,h-.28],[i*(w+.17),win+.99,h+.03],.027,ink)
   b(i*(w+.17),win+.88,h+.035,.122,.23,.052,ink)
  }
  if(model==='aa'||model==='swg'||model==='sft'){
   const stripe=model==='swg'?silver:red
   for(const j of [-1,1])rod([sx+.032,win-.17+j*.046,-h+.52],[sx+.032,top-.12+j*.046,-h+1.83],.066,stripe)
  }
 }
 // Split windshield, inset destination blind, wipers and bumper.
 const fw=w-bevel
 for(let i of [-1,1]){
  b(i*fw/2,win+.58,h+.01,fw-.028,1.046,.05,ink)
  b(i*fw/2,win+.58,h+.04,fw-.098,.96,.02,glass)
  b(i*fw/2,win+.91,h+.056,fw-.11,.22,.016,'506a74')
  rod([i*fw*.76,win+.1,h+.078],[i*fw*.23,win+.66,h+.078],.029,ink)
  face([[i*(w+.01),win+.085,h-bevel],[i*(fw+.01),win+.085,h],[i*(fw+.01),win+1.07,h],[i*(w+.01),win+1.07,h-bevel]],'405964')
 }
 const blind=inter?1.19:classic?1.57:pcc?1.64:1.48
 const y=top-.158
 b(0,y,h+.04,blind+.12,.353,.13,paint)
 b(0,y,h+.117,blind,.281,.033,'101c1e')
 type(sign,0,y,h+.14,blind-.087,.183,'fff4c5')
 if(local&&!classic){
  const z=h-bevel-1.52*step
  b(sx+.061,win+1.037,z,.032,.243,step-.09,ink)
  type(sign,sx+.081,win+1.037,z,step-.141,.134,cream,true)
 }
 if(model==='celina'){
  b(0,1,h+.27,1.32,.81,.58,paint)
  for(let i=-5;i<=5;i++)b(.094*i,1,h+.57,.044,.69,.035,edge)
  for(const i of [-1,1])lamp(g,i*.77,1.17,h+.44,.156)
  b(0,.55,h+.68,2.21,.136,.19,edge)
 }else if(!classic){
  for(const x of [-.65,.65])lamp(g,x,mid,h+.034,.135)
  for(let j=-1;j<=1;j++)b(0,mid+j*.07,h+.062,.78,.032,.04,silver)
  b(0,base+.069,h+.076,2.14,.133,.19,edge)
  b(0,base+.12,h+.17,2.11,.037,.025,silver)
 }else{
  lamp(g,0,mid+.044,h+.04,.201)
  b(0,base,h,2.32,.15,.29,black)
  for(let j=-5;j<=5;j++)rod([j*.173,.77,h],[j*.215,.22,h+.31],.042,ink)
  b(0,.22,h+.31,2.24,.07,.1,ink)
 }
 }
}


// A short perspective consist. Road, power family and car finish are independent.
const railroads={
 tp:['TEXAS & PACIFIC','283c36','455043'],katy:['M-K-T','283832','3f513b'],
 frisco:['FRISCO','303539','43483d'],sp:['SOUTHERN PACIFIC','2c3333','434b3d'],
 sf:['SANTA FE','303333','405040'],bri:['BURLINGTON','aebbbf','b9c4c1'],
 fw:['FORT WORTH & DENVER','2f3838','344536']
}
// A paired segment on an approach qualifies. Keep the decision per service
// so that new trains default to a single line. See the Atlas 59 source log.
const pairedSegments={
 'T&P west approach':['Texas Sunshine Special','California Sunshine Special','The Texan','The Southerner','Fast Mail \u00b7 No. 4','New Orleans connection'],
 'Katy Dallas approach':['Texas Special','Bluebonnet','Katy Limited','Katy Flyer','Sam Houston Zephyr','Houston motor train','Twin Star Rocket'],
 'Frisco Tulsa approach':['Oil Field Special'],
 'Forest Avenue':['Sunbeam','Hustler','Owl','Beaumont mixed train'],
 'Santa Fe Dallas approach':['Paris line','Fort Worth connection'],
 'Colorado joint line':['Texas Zephyr','Gulf Coast Special']
}
const segmentFor=name=>Object.keys(pairedSegments).find(k=>pairedSegments[k].includes(name))
export function train(name,id,place='Dallas'){
 const rocket=name==='Twin Star Rocket',day=['Sunbeam','Hustler'].includes(name)
 const motor=name==='Houston motor train',diesel=rocket||name.includes('Zephyr')
 const [line,base,coach]=railroads[id]
 const legend=rocket?'ROCK ISLAND':diesel?'BURLINGTON':line
 const paint=day?'bf361a':rocket?'b3271a':diesel?silver:motor?green:base
 const trim=day?'ff952b':diesel?rocket?'f5d39b':'a42a21':gold
 const g=scene(true,0,null,false,place),{box:b,rod,face,type,tube:t}=g
 const twin=!!segmentFor(name)
 way(g,{rail:true,train:true,twin})
 function trucks(center){
  b(.95,.695,center,.28,.475,3.29,black)
  for(let z of [center-1.04,center+1.04]){
   wheel(g,z,.477, .836)
   b(1.234,.504,z,.158,.201,.317,edge)
  }
  b(1.235,.806,center,.149,.103,2.62,'686c65')
 }
 function body(z,len,color,roof){
  b(0,.887,z,2.34,.385,len+.48,ink)
  b(0,2.48,z,2.97,3.02,len,color)
  for(let j=0;j<6;j++)b(0,4+j*.068,z,3.02-.064*j*j,.096,len,roof)
  for(let j of [-1,1])trucks(z+j*(len/2-2.55))
  b(0,.626,z,1.88,.616,len*.408,black)
 }
 function flutes(z,l){
  for(let j=0;j<10;j++)b(1.499,1.148+j*.104,z,.041,.041,l,j%2?edge:'e2e6db')
 }
 function car(start,first){
  const z=start-10.3,mail=first&&/Mail|mixed|connection/.test(name)
  body(z,20,day?paint:diesel?silver:coach,diesel?edge:ink)
  if(!diesel&&!day)b(0,4.34,z,1.93,.28,18.4,black)
  if(diesel)flutes(z,19.94)
  if(day)b(1.49,2.76,z,.03,1.33,19.94,trim)
  b(1.494,2.175,z,.04,.055,19.9,day?cream:trim)
  type(legend,1.52,3.716,z,7,.25,diesel?ink:cream,true)
  for(let i=-7;i<=7;i++){
   const pos=z+1.27*i
   if(mail&&i>0){
    if(i===4)b(1.5,2.22,pos,.072,2.32,2.6,ink)
    continue
   }
   b(1.499,2.81,pos,.056,1.03,1.036,ink)
   b(1.537,2.815,pos,.033,.881,.93,(i%3)?'44575f':'cdaf73')
   b(1.552,3.04,pos,.041,.05,.99,edge)
  }
 }
 const end=motor?-18:diesel?-19.5:-24
 for(let j=0;j<3;j++)car(end-j*20.6,j===0)
 if(motor||diesel){
  const z=end/2-1,len=-end-2
  body(z,len,paint,diesel?edge:ink)
  if(diesel)flutes(z,len)
  for(let j=0;j<(motor?10:4);j++){
   const pos=-4.57-j*(motor?1.24:3.84)
   b(1.495,2.752,pos,.04,motor?1.036:.68,motor?.94:.688,ink)
   if(motor)b(1.54,2.752,pos,.046,.838,.837,glass)
   else t(1.542,2.752,pos,.304,.058,glass,'x')
  }
  for(let j=0;j<6;j++)b(1.506,3.37+j*.072,z,.044,.036,len-.1,'657375')
  b(1.502,2.138,z,.05,.35,len,trim)
  type(legend,1.539,2.142,z,7,.255,cream,true)
  b(1.52,2.74,-3.12,.069,.94,1.31,ink)
  b(1.556,2.74,-3.13,.037,.83,1.2,glass)
  // Curved nose cut back to the windscreen.
  for(let j=0;j<86;j++){
   const y=1+j*.0395,tip=motor?-.64:y<2.48?0:-(y-2.48)*1.084
   const c=j<6?black:j>=24&&j<=28?trim:j>74?edge:paint
   for(let i=0;i<9;i++){
    const v=tip-.04-i*.115
    b(0,y,(v-2.06)/2,2.98-(8-i)**2*.018,.043,v+2.06,c)
   }
  }
  for(const a of [-1,1]){
   const pt=(x,y)=>[x*a,y,motor?-.695:-(y-2.48)*1.084-.037]
   face([pt(.041,2.79),pt(1.184,2.79),pt(1.088,3.69),pt(.041,3.69)],ink)
   face([pt(.106,2.863),pt(.913,2.863),pt(.884,3.61),pt(.106,3.61)].map(([x,y,z])=>[x,y,z+.031]),glass)
   rod([a*1.39,1.37,-.73],[a*1.39,2.44,-.73],.062,edge)
  }
  b(0,.712,-.64,2.66,.72,1.13,black)
  lamp(g,0,2.36,motor?-.62:.02,.264)
  b(0,1.521,motor?-.584:0,1.13,.396,.11,ink)
  type(motor?'HOUSTON':rocket?'ROCKET':'ZEPHYR',0,1.52,motor?-.517:.067,.99,.196,cream)
 }else{
  // Coal/oil tender, cab and boiler. Heavy T&P Mountain versus Pacific families.
  body(-19.21,8.71,day?paint:base,ink)
  b(0,4.24,-18.57,2.01,.39,6.05,black)
  if(day)b(1.502,2.497,-19.21,.049,1.23,8.71,trim)
  type(line,1.551,2.508,-19.21,7.92,.47,cream,true)
  b(0,1.134,-7.44,1.38,.58,13.73,ink)
  b(0,2.93,-12.65,3.01,3.56,3.53,paint)
  b(0,4.782,-12.78,3.32,.17,4.08,black)
  for(const z of [-13.49,-12.24]){
   b(1.514,3.712,z,.073,1.21,1.07,trim)
   b(1.557,3.712,z,.066,1.11,.95,glass)
  }
  for(const z of [-13.18,-2.47,-1.12])wheel(g,z,.531,.836)
  const heavy=id==='tp',n=heavy?4:3,r=heavy?.956:1.04
  for(let i=0;i<n;i++)wheel(g,-4.184-i*2.14,r,.836,false,true)
  t(0,3.14,-6.304,1.314,10.05,day?black:paint)
  for(let i=0;i<7;i++)t(0,3.14,-2.76-i*1.21,1.331,.068,day?black:'697370')
  for(const z of [-9,-6.67,-2.42]){
   t(0,4.408,z,.49,z===-2.42?1.331:.752,black,'y')
   t(0,z===-2.42?5.079:4.79,z,.56,.124,'4e5653','y')
  }
  b(0,2.218,-6.44,3.24,.224,10.69,day?trim:edge)
  for(let i of [-1,1]){
   t(i*1.127,1.153,-3.044,.471,1.411,'424c4c')
   rod([i*1.418,3.48,-10.91],[i*1.418,3.48,-1.724],.058,edge)
   for(let z=-10.84;z<-1.7;z+=1.252)rod([i*1.418,3.48,z],[i*1.181,3.48,z],.048,edge)
  }
  rod([1.14,.778,-4.178-2.14*(n-1)],[1.14,.778,-4.17],.166,edge)
  rod([1.19,.732,-6.31],[1.19,1.251,-2.72],.142,silver)
  if(day){
   b(0,2.967,-7.211,3.067,1.612,11.93,paint)
   b(0,2.816,-7.211,3.095,.744,11.93,trim)
   for(let i=0;i<9;i++)t(0,3.14,-1.281+i*.115,1.36-i*i*.015,.14,i<4?paint:edge)
  }
  const door=day?-.414:-1.196
  for(const [k,r,c] of [[0,1.29,edge],[1,1.19,black],[2,1.078,'444b4a'],[3,.912,black],[4,.288,trim]])
   t(0,3.14,door+k*.059,r,.084,c)
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   t(Math.cos(a),3.14+Math.sin(a),door+.184,.048,.069,edge)
  }
  lamp(g,0,3.796,door+.309,.283)
  b(0,1.374,-.811,3.092,.519,.657,day?red:'3e4743')
  for(let i=-8;i<=8;i++)rod([i*.144,1.22,-.494],[i*.182,.267,-.051],.102,ink)
  b(0,.287,-.05,3.03,.14,.128,edge)
  b(0,.983,0,.481,.384,.68,black)
  for(const i of [-1,1])lamp(g,i*1.208,1.776,-.82,.11)
 }
 return g.png()
}

export function vehicles(local,services){
 const images={},keys=new Map()
 function add(r,key,create){
  if(!keys.has(key)){
   keys.set(key,'plate'+keys.size)
   images[keys.get(key)]=create()
  }
  r.image=keys.get(key)
 }
 for(const r of local){
  const kind=r.mode==='Streetcar'?([2,16].includes(+r.line)?'pcc':'tram'):r.mode==='Bus'?'bus':'trolley'
  const name=r.name.split(' Ãƒâ€šÃ‚Â· ').pop().replace('Heights','HTS').replace('University Park Express','U PARK EXP').replace('Trinity HTS','TRINITY HTS').replace('Highland Park','HIGHLAND PK').replace('Mount Auburn','MT AUBURN')
  const sign=r.line+' '+name
  add(r,sign,()=>transit(kind,sign))
 }
 for(const r of services){
  const company=r.companies[0]
  const place=r.group==='Regional'?'Dallas':r.name==='California Sunshine Special'?'El Paso':
   ['St. Louis','Kansas City','Minneapolis','New Orleans'].includes(r.points[0])?r.points[0]:r.points.at(-1)
  if(r.group==='Railroad'){
   const family=r.plate==='steam'?(/^(Sunbeam|Hustler)$/.test(r.name)?'day':/Mail|mixed|connection/.test(r.name)?'mail':'standard'):r.name
   const segment=segmentFor(r.name)
   add(r,[company,place,segment,family].join('|'),()=>train(r.name,company,place))
  }else{
   const model=company==='ter'?r.points.at(-1).toLowerCase():company
   const sign=(r.points.at(-1)==='Dallas'?place:r.points.at(-1)).replace('Grand Prairie','GR PRAIRIE').replace('Oklahoma City','OKLA CITY').replace('Corpus Christi','CORPUS').replace('Fort Worth',r.name.endsWith('express')?'FT WORTH EXP':'FT WORTH')
   add(r,model+sign+place,()=>transit(model,sign,r.group,place))
  }
 }
 return images
}
