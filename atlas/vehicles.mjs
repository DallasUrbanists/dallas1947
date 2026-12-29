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
// Sidewalk figures. Keep near silhouettes to the left of the hero.
function pedestrians(g){
 const {tube,rod,box}=g
 function walk(x,px,i){
  const z=g.rear(x,px,1),s=[1,.96,1.07,.89,1.02][i%5],dir=i%2?1:-1
  const coat=['a6a7a6','babbbb','a5a6a5','c6c6c4'][i%4],dark='888b8c',hat=i%3!==1
  const P=(a,y,u)=>[x+s*a,.09+s*y,z+dir*s*u]
  const limb=(a,b,w,c)=>rod(P(...a),P(...b),s*w,c)
  const disk=(a,y,u,r,h,c)=>tube(...P(a,y,u),r*s,h*s,c,'y',12)
  disk(0,.007,0,.31,.009,'bdb7aa')
  for(let j of [-1,1]){
   const step=j*(.17+i%3*.065)
   limb([j*.094,.91,0],[j*.1,.48,step*.66+.07],.135,dark)
   limb([j*.1,.48,step*.66+.07],[j*.1,.08,step],.111,dark)
   box(...P(j*.1,.056,step+.04),.13*s,.093*s,.25*s,'747978')
   limb([j*.2,1.35,0],[j*.24,1.08,-step*.48],.115,coat)
   limb([j*.24,1.08,-step*.48],[j*.24,.85,-step+.066],.092,coat)
   disk(j*.24,.808,-step+.066,.05,.102,'b7b7b3')
  }
  for(let j=0;j<6;j++){
   const w=.174+(j-2)**2*.005
   disk(0,.84+j*.094,0,w,.102,coat)
  }
  if(!hat)for(let j=0;j<6;j++)disk(0,.52+j*.064,0,.233-j*.009,.072,'a4a6a5')
  disk(0,1.428,0,.091,.178,dark)
  disk(0,1.558,.026,.118,.218,'d2d1cd')
  disk(0,1.642,.006,.127,.105,dark)
  if(hat){disk(0,1.662,.015,.191,.027,'818586');disk(0,1.713,0,.116,.105,'949796')}
  if(i%3===2)box(...P(.264,.682,-.204),.107,.255,.361,dark)
 }
 ;[[3.08,10],[3.7,63],[2.48,116],[-6.86,167],[-7.26,708],[-6.32,753],[-6.9,790]].forEach(([x,u],i)=>walk(x,u,i))
}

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
export function transit(model,sign,group='Regional',place='Dallas',reverse='DALLAS',skyline=[]){
 const [paint,belt,roof,label,h,count]=fleets[model],inter=['denison','waco'].includes(model)
 const pcc=model==='pcc',rail=inter||pcc||model==='tram',trolley=model==='trolley'
 const wire=trolley?[-.32,.32]:rail?[0]:null,classic=inter||model==='tram'
 const coach=!rail&&!trolley&&!['bus','metro'].includes(model),ribbed=['swg','aa'].includes(model)
 const local=['bus','trolley','tram','pcc'].includes(model)
 const g=scene(false,h,wire,local,place,skyline)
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
 if(local)pedestrians(g)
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
  const blind=2*fw-.015
  b(0,top-.18,h+.06,blind,.322,.077,ink)
  type(reverse,0,top-.18,h+.106,blind-.055,.237,cream)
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
// A pictured working is a reference for a class, not a dated dispatch.
// Empty numbers are deliberate where only an equipment family is known.
const assignments={
 'Texas Sunshine Special':['mountain','909'],
 'California Sunshine Special':['mountain','900'],
 'The Texan':['tpPacific','720'],
 'The Southerner':['mountain','907'],
 'Fast Mail \u00b7 No. 4':['tpPacific',''],
 'New Orleans connection':['tpPacific',''],
 'Texas Special':['katy','388'],
 Bluebonnet:['katy','384'],
 'Katy Limited':['katy',''],
 'Katy Flyer':['katy','391'],
 'Oil Field Special':['frisco',''],
 Sunbeam:['daylight','652'],
 Hustler:['daylight','650'],
 Owl:['owl',''],
 'Beaumont mixed train':['consolidation',''],
 'Paris line':['santaFe',''],
 'Fort Worth connection':['santaFe',''],
 'Gulf Coast Special':['denver','501']
}
// Driver diameter in inches, boiler radius and axis, smokebox length,
// chimney height, tender length, dome positions. Last five in model units.
const engines={
 mountain:[73,1.245,3.03,2.52,1.12,8.87,[-9.34,-6.48,-4.73]],
 tpPacific:[73,1.119,2.93,2.11,1.05,7.97,[-8.56,-5.68]],
 katy:[73,1.146,3.02,2.19,1.02,8.52,[-8.51,-6.02]],
 frisco:[69,1.083,2.89,2.38,1.23,7.24,[-8.57,-5.44]],
 daylight:[77,1.18,3.08,1.92,.63,8.17,[]],
 owl:[73,1.091,2.92,2.11,1.29,7.99,[-8.17,-5.14]],
 consolidation:[57,1.029,2.55,2.19,1.42,6.94,[-8.03,-6.14,-4.82]],
 santaFe:[73,1.168,2.97,2.42,1.13,9.11,[-8.07,-5.08]],
 denver:[74,1.136,2.95,2.21,1.21,7.48,[-8.41,-5.56]]
}
export function train(name,id,place='Dallas'){
 const [family,number]=assignments[name]||[]
 const spec=engines[family]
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
  const sleeper=!first&&!day&&!diesel&&/Special|Flyer|Owl|Limited|Bluebonnet|Southerner/.test(name)
  const letter=sleeper?'PULLMAN':id==='sf'?'SANTA FE':id==='katy'?'MISSOURI-KANSAS-TEXAS':legend
  type(letter,1.52,3.716,z,9,.286,diesel?ink:cream,true)
  if(!diesel)b(1.5,1.27,z,.05,.035,19.88,day?trim:'a79b6b')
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
 const wheels=family==='mountain'?4:3
 const steamLength=spec?(family==='consolidation'?3.15+3*(spec[0]*.0254+.19)+1.14:4.08+(wheels-1)*(spec[0]*.0254+.19)+2.26)+2.24+spec[5]:0
 const end=motor?-18:diesel?-19.5:-steamLength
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
  type(legend,1.539,2.142,z,7,.255,rocket?ink:cream,true)
  if(diesel){
   for(const y of [1.81,2.46])b(1.51,y,z,.045,.062,len,trim)
   if(rocket){
    for(let i=0;i<4;i++)rod([1.55,1.91+i*.104,-16],[1.55,3.26+i*.104,-12],.071,cream)
   }else{
    b(1.55,2.71,-5.98,.036,1.02,1.63,red)
    b(1.577,2.71,-5.98,.03,.928,1.544,cream)
    b(1.602,2.71,-5.98,.03,.84,1.455,ink)
    type('BURLINGTON',1.632,2.84,-5.98,1.32,.159,cream,true)
    type('ROUTE',1.632,2.54,-5.98,.826,.157,cream,true)
   }
  }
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
  const [diam,R,Y,smoke,stack,len,domes]=spec
  const mixed=family==='consolidation'
  const round=id==='sp',white='eee9d5',iron='23292b'
  const r=diam*.0127,n=mixed?4:wheels,spacing=2*r+.19
  const lead=mixed?-3.15:-4.08,last=lead-spacing*(n-1)
  const cab=last-(mixed?1.14:2.26),front=cab+1.59,back=cab-1.62
  const mid=back-.49-len/2,door=day?-.46:-1.21
  const board=2*r+.28,crown=Y+R
  // Tender chassis and water tank. Vanderbilt tank has a separate oil bunker.
  b(0,.937,mid,2.86,.36,len+.22,iron)
  for(const j of [-1,1])trucks(mid+j*(len/2-1.79))
  b(0,1.18,back-.25,.44,.24,1.06,ink)
  if(round){
   t(0,2.266,mid,1.222,len,paint)
   b(0,2.54,mid+len*.286,2.88,2.91,len*.406,paint)
   b(0,3.53,mid-len*.21,1.31,.167,2.8,black)
   if(day)for(const j of [-1,1])b(j*1.242,2.55,mid,.054,.9,len,trim)
  }else{
   b(0,2.298,mid,2.96,2.37,len,paint)
   b(0,3.546,mid,3.013,.126,len+.065,iron)
   b(0,3.773,mid+len*.165,2.59,.47,len*.61,iron)
   for(let j=0;j<6;j++)b(1.501,1.32+j*.409,mid-len/2+.14,.06,.048,.27,edge)
  }
  const mark=(txt,y,width,height,c=white)=>type(txt,1.548,y,mid,width,height,c,true)
  if(id==='katy')mark(number||'M-K-T',2.31,3.51,.855)
  else if(id==='fw'){
   for(const [x,w,h,c] of [[1.5,3.03,1.96,red],[1.52,2.84,1.78,white],[1.534,2.71,1.64,ink]])b(x,2.34,mid,.02,h,w,c)
   mark('BURLINGTON',2.63,2.46,.313);mark('ROUTE',2.04,1.55,.342)
  }else if(id==='frisco'){
   const outline=[[-2.35,.46],[-1.83,.48],[-1.48,.91],[0,.74],[1.48,.91],[1.83,.48],[2.35,.46]]
   const pts=outline.concat([...outline].reverse().map(([z,y])=>[z,-y]))
   for(let i=0;i<pts.length;i++){
    const pt=([z,y])=>[1.508,2.32+y,mid+z]
    rod(pt(pts[i]),pt(pts[(i+1)%pts.length]),.061,white)
   }
   mark('FRISCO',2.32,3.97,.624)
  }else mark(id==='sf'?'SANTA FE':line,round?2.55:2.34,len*.866,id==='sf'?.708:.444,day?ink:white)
  // Cab, roof, side windows and road identification.
  const roof=crown+.34
  b(0,1.092,(back-1)/2,1.35,.47,-back-1,iron)
  b(0,(roof+1.26)/2,cab,2.97,roof-1.26,3.26,paint)
  for(let j=0;j<4;j++)b(0,roof+j*.048,cab,3.33-j*j*.15,.062,3.74,iron)
  for(const z of [cab-.63,cab+.562]){
   b(1.504,roof-.745,z,.057,1.071,1.073,id==='katy'?white:edge)
   b(1.546,roof-.745,z,.036,.963,.928,glass)
   b(1.58,roof-.745,z,.021,.963,.054,ink)
  }
  type(id==='katy'?'M-K-T':number,1.578,board+.32,cab-.26,2.49,.362,white,true)
  if(!mixed)wheel(g,cab-.368,.51,.836)
  for(const z of mixed?[-1.36]:[-2.47,-1.12])wheel(g,z,.463,.836)
  for(let j=0;j<n;j++){
   const z=lead-j*spacing
   wheel(g,z,r,.836,false,!day)
   if(day){
    t(.905,r,z,r*.91,.086,'535657','x')
    for(let k=0;k<11;k++){
     const a=k*2*Math.PI/11
     t(.963,r+r*.642*Math.cos(a),z+r*.642*Math.sin(a),.123,.034,ink,'x')
    }
   }
   t(1.069,r-.196,z,.159,.18,iron,'x')
  }
  // Saddle, pilot braces and cylinder steam pipes.
  b(0,1.762,-2.08,1.39,1.21,1.68,iron)
  for(const i of [-1,1]){
   rod([i*1.184,1.572,-.64],[i*.856,Y-.54,door-.26],.082,'636965')
   rod([i*.706,Y-.38,lead+1.16],[i*1.186,r+.22,lead+1.16],.216,iron)
  }
  // Boiler courses, smokebox, appliances, bell and pipework.
  const barrel=-1.27-front
  t(0,Y,front+barrel/2,R,barrel,paint)
  for(let z=front+.42;z<-1.5;z+=1.22)t(0,Y,z,R+.016,.054,day?iron:'525958')
  t(0,Y,-1.263-smoke/2,R+.036,smoke,'444949')
  for(const [j,z] of domes.entries()){
   const radius=j?.443:.512
   t(0,crown+.108,z,radius,.655,paint,'y')
   t(0,crown+.426,z,radius+.052,.127,iron,'y')
   if(j===1&&id==='katy')type(number,.475,crown+.214,z,.81,.184,white,true)
  }
  if(!day){
   const bell=-3.86
   for(let j=0;j<5;j++)t(0,crown+.172+j*.053,bell,.197-j*.022,.06,'b39967','y')
   for(const j of [-1,1])rod([j*.25,crown-.06,bell],[j*.18,crown+.524,bell],.05,iron)
   rod([-.19,crown+.51,bell],[.19,crown+.51,bell],.068,iron)
  }
  t(0,crown+stack*.38,-2.255,day?.36:.311,stack,iron,'y')
  t(0,crown+stack*.86,-2.255,.397,.121,'393f40','y')
  t(0,crown+stack*.86+.064,-2.255,.307,.02,'101414','y')
  b(0,board,(front-1.22)/2,3.15,.137,-front-1.22,day?trim:id==='katy'?white:'777d78')
  for(let i of [-1,1]){
   t(i*1.166,r+.178,lead+.963,.463,1.31,'454a4b')
   t(i*1.166,r+.178,lead+1.651,.354,.064,iron)
   const x=i*(R+.171)
   rod([x,Y+.33,front],[x,Y+.33,-1.4],.048,edge)
   for(let z=front;z<-1.4;z+=1.04)rod([x,Y+.33,z],[x*.8,Y+.33,z],.039,edge)
   for(let j=0;j<2;j++)rod([i*1.341,board+.175+j*.099,front],[i*1.341,board+.175+j*.099,-3.21],.072,iron)
   if(!day)t(i*1.257,board-.394,front+1.96,.21,2.63,iron)
  }
  rod([1.14,r-.196,last],[1.14,r-.196,lead],.138,edge)
  rod([1.19,r-.196,lead-spacing],[1.19,r+.176,lead+.96],.145,silver)
  rod([1.286,r+.292,lead-spacing],[1.286,r+.428,lead+.23],.066,edge)
  if(day){
   b(0,crown-.078,(front-1.19)/2,1.206,.734,-front-1.16,iron)
   b(0,2.967,(cab-1.26)/2,3.067,1.612,-cab-1.26,paint)
   b(0,2.816,(cab-1.26)/2,3.095,.744,-cab-1.26,trim)
   for(let i=0;i<9;i++)t(0,Y,-1.281+i*.111,1.35-i*i*.014,.14,i<4?paint:edge)
  }
  const radius=day?.582:R
  for(const [k,f,c] of [[0,1.02,edge],[1,.955,iron],[2,.843,'484d4e'],[3,.722,black],[4,.194,gold]])
   t(0,Y,door+k*.059,radius*f,.084,c)
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   t(radius*.79*Math.cos(a),Y+radius*.79*Math.sin(a),door+.184,.038,.069,edge)
  }
  lamp(g,0,Y+radius*.514,door+.309,day?.211:.259)
  if(number){
   b(0,Y-.25,door+.312,.781,.267,.093,ink)
   type(number,0,Y-.25,door+.371,.702,.19,white)
  }
  if(day){
   for(const j of [-1,1])for(let k=0;k<3;k++)rod([0,2.32+k*.094,-.32],[j*1.29,2.61+k*.094,-.74],.049,silver)
  }
  b(0,1.374,-.811,3.092,.519,.657,day?red:'3e4743')
  for(let i=-8;i<=8;i++)rod([i*.144,1.22,-.494],[i*.182,.267,-.051],.091,day?'91372a':ink)
  b(0,.287,-.05,3.03,.14,.128,edge)
  b(0,.983,0,.481,.384,.68,black)
  for(const i of [-1,1])lamp(g,i*1.208,1.776,-.82,.11)

 }
 return g.png()
}

export function vehicles(local,services,pairs,skyline){
 const images={},keys=new Map()
 function add(r,key,create){
  if(!keys.has(key)){
   keys.set(key,'plate'+keys.size)
   images[keys.get(key)]=create()
  }
  r.image=keys.get(key)
 }
 const signs=new Map(local.map(r=>{
  const name=r.name.replace(/^\d+\s*[^A-Za-z0-9]*\s*/,'').replace('Heights','HTS').replace('University Park Express','U PARK EXP').replace('Trinity HTS','TRINITY HTS').replace('Highland Park','HIGHLAND PK').replace('Mount Auburn','MT AUBURN')
  return [+r.line,r.line+' '+name]
 }))
 const returns=new Map(pairs.flatMap(([a,b])=>[[a,b],[b,a]]))
 for(const r of local){
  const kind=r.mode==='Streetcar'?([2,16].includes(+r.line)?'pcc':'tram'):r.mode==='Bus'?'bus':'trolley'
  const sign=signs.get(+r.line),other=returns.get(+r.line)
  const reverse=other?signs.get(other):'NOT IN SERVICE'
  if(!reverse||!/^\d+ [A-Z]/i.test(sign))throw Error('Invalid blind '+sign)
  add(r,sign,()=>transit(kind,sign,'Local','Dallas',reverse))
 }
 for(const r of services){
  const company=r.companies[0]
  const place=r.group==='Regional'?'Dallas':r.name==='California Sunshine Special'?'El Paso':
   ['St. Louis','Kansas City','Minneapolis','New Orleans'].includes(r.points[0])?r.points[0]:r.points.at(-1)
  if(r.group==='Railroad'){
   const family=assignments[r.name]?.[0]||r.plate
   if(r.plate==='steam'&&!assignments[r.name])throw Error('Missing equipment '+r.name)
   const segment=segmentFor(r.name)
   add(r,[company,place,segment,family,r.name].join('|'),()=>train(r.name,company,place))
  }else{
   const model=company==='ter'?r.points.at(-1).toLowerCase():company
   const sign=(r.points.at(-1)==='Dallas'?place:r.points.at(-1)).replace('Grand Prairie','GR PRAIRIE').replace('Oklahoma City','OKLA CITY').replace('Corpus Christi','CORPUS').replace('Fort Worth',r.name.endsWith('express')?'FT WORTH EXP':'FT WORTH')
   add(r,model+sign+place,()=>transit(model,sign,r.group,place,r.points[0].toUpperCase(),skyline))
  }
 }
 return images
}
