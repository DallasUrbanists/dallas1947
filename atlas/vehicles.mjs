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
 const {box:b,face,type}=g
 for(const edge of [-5.7,1.9]){
  const dir=edge<0?-1:1
  b(edge+dir*1.32,.008,-44,2.64,.153,107,'d5c9af')
  b(edge+dir*.065,.017,-44,.13,.161,107,'e6d9bd')
  strip(edge-dir*.085,.085,-.057,'817f74')
  for(let z=-60;z<9;z+=1.85)b(edge+dir*1.32,.087,z,2.62,.005,.018,'ac9f8b')
 }
 // Stage the far row and the receding portion of the camera-side row.
 const shops=[
  ['b69a7e','526e69','BOOKS'],['d2bc96','995f42','DRUGS'],
  ['b18469','5a6965','SHOES'],['d4c6ad','567268','MARKET'],
  ['bb987b','995f42','CAFE'],['c7af90','46615f','TAILOR']
 ]
 for(let i=-9;i<=1;i++){
  const z=i*7.2+1.6,[wall,cloth,title]=shops[(i+9)%6]
  for(const side of i<-2?[-1,1]:[-1]){
   const X=offset=>side<0?-8.32+offset:4.52-offset
   const part=(d,y,u,w,h,l,c)=>b(X(d),y,z+u,w,h,l,c)
   const H=7.5+(i+9)%3*.41
   part(-.97,H/2,0,1.94,H,7.2,wall)
   for(const y of [H,4.31,3.45,.36])part(.08,y,0,.24,.15,7.2,'ddcbae')
   for(const u of [-2.33,0,2.33]){
    part(.019,5.81,u,.064,1.88,1.29,'867667')
    part(.061,5.81,u,.043,1.69,1.12,'697372')
    part(.097,5.81,u,.04,1.69,.058,'d3bf9f')
    part(.097,6.12,u,.04,.066,1.12,'d3bf9f')
    part(.1,4.86,u,.21,.12,1.51,'deceb4')
   }
   part(.04,1.88,0,.1,2.91,6.53,'42585b')
   for(const sign of [-1,1]){
    part(.105,1.84,sign*1.96,.04,2.07,2.41,'748584')
    part(.15,1.84,sign*1.96,.05,2.11,.07,'e1d0ac')
    part(.12,1.41,sign*.63,.07,2.65,.11,'c3ad91')
    part(.15,1.62,sign*.255,.06,1.81,.421,'667975')
    part(.19,1.33,sign*.09,.04,.27,.035,gold)
    part(.09,1.88,sign*3.43,.24,3.35,.32,'d3be9e')
   }
   part(.125,3.88,0,.14,.73,6.62,cloth)
   if(side<0)type(title,X(.204),3.88,z,4.46,.435,'faebcf',true)
   for(let j=0;j<16;j++){
    const a=z-3.28+j*.41,c=j%2?cloth:'ead9b6'
    face([[X(.15),3.39,a],[X(1.11),2.96,a],[X(1.11),2.96,a+.41],[X(.15),3.39,a+.41]],c)
    b(X(1.11),2.87,a+.205,.04,.21,.41,c)
   }
  }
 }
}
function way(g,{rail,street,wire,half,train,local}){
 const {box:b,rod,face}=g
 function strip(x,w,y,c,a=-115,d=street?9:13){
  face([[x-w,y,a],[x+w,y,a],[x+w,y,d],[x-w,y,d]],c)
 }
 if(street){
  strip(-1.9,3.8,-.072,'aaa69b')
  if(local)storefronts(g,strip)
  else strip(-1.9,3.99,-.09,'c0ab87')
 }else{
  strip(0,2.13,-.31,'b2a78e')
  strip(0,1.72,-.295,'968d7c')
  for(let z=-92;z<13;z+=.71)b(0,-.205,z,2.6,.135,.235,'665649')
 }
 if(!local){
  // Gravel shoulder, grass verge and low clumps. No urban fixtures.
  for(const side of [-1,1]){
   const x=street?-1.9+side*4:side*2.13,y=street?-.1:-.32
   strip(x+side*.34,.35,y,'abaf76',-98,street?8.3:13)
   for(let i=1;i<86;i++){
    const z=8-i*.59,p=x+side*(.15+((i*37)%24)*.1)
    for(let j=-1;j<=1;j++)face([[p,y,z],[p+.05,y,z+.05],[p+j*.085,y+.08+(i%4)*.033,z+j*.06]],i%3?'83945e':'bfc386')
   }
  }
 }
 // Ground contact and cast shadow.
 strip(-.42,train?1.94:1.59,street?-.04:-.119,'716e60',train?-91:-half,train?.38:half+.08)
 strip(0,1.21,street?-.032:-.11,'393832',train?-92:-half+.14,train?.04:half-.14)
 if(rail)for(const x of local?[-4.56,-3.04,-.76,.76]:[-.76,.76]){
  strip(x,.108,-.025,'48453e')
  b(x,-.08,-49,.11,.133,street?118:124,'4d4841')
  strip(x,.062,0,'c3c2ae')
  strip(x+.036,.013,.003,'f8efd5')
 }
 if(wire){
  const pole=local?-6.1:-3.25
  const contacts=local?[...wire,...wire.map(x=>x-3.8)]:wire
  for(let z=-71;z<6;z+=13){
   b(pole,2.98,z,.105,6,.105,'555c53')
   rod([pole,5.74,z],[2,5.74,z],.046,ink)
   rod([pole,4.7,z],[pole+1.9,5.74,z],.045,ink)
   for(const x of contacts)rod([x,5.74,z],[x,5.06,z],.035,ink)
  }
  for(const x of contacts)rod([x,5.06,-98],[x,5.06,10],.034,'2a362e')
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
export function transit(model,sign){
 const [paint,belt,roof,label,h,count]=fleets[model],inter=['denison','waco'].includes(model)
 const pcc=model==='pcc',rail=inter||pcc||model==='tram',trolley=model==='trolley'
 const wire=trolley?[-.32,.32]:rail?[0]:null,classic=inter||model==='tram'
 const coach=!rail&&!trolley&&!['bus','metro'].includes(model),ribbed=['swg','aa'].includes(model)
 const local=['bus','trolley','tram','pcc'].includes(model)
 const g=scene(false,h,wire,local),{box:b,face,rod,tube:t,type}=g
 way(g,{rail,street:!inter,local,wire,half:h})
 const top=inter?3.72:rail?3.15:coach?2.99:2.85,base=rail?.84:.58,w=inter?1.4:1.22,win=top-1.48
 const bevel=classic?.28:.39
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
  for(const offset of rail?[-.83,.83]:[0])wheel(g,center+offset,rail?.40:.51,rail?1.04:1.27,!rail)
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
  b(x,top+.47,-.44,.21,.29,.49,ink)
  rod([x,top+.56,-.44],[x,5.024,-h+.22],.062,'3e4841')
  t(x,5.016,-h+.22,.071,.115,ink,'x')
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
  }else if(i===count-1||(!coach&&(!i&&classic||i===Math.floor(count/2)-1&&!classic&&!pcc))){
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
 b(0,top-.146,h+.04,w*1.73,.47,.13,paint)
 b(0,top-.146,h+.119,w*1.63,.382,.05,'101c1e')
 type(sign,0,top-.146,h+.153,w*1.53,.249,'fff4c5')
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
 return g.png()
}


// A short perspective consist. Road, power family and car finish are independent.
const railroads={
 tp:['TEXAS & PACIFIC','283c36','455043'],katy:['M-K-T','283832','3f513b'],
 frisco:['FRISCO','303539','43483d'],sp:['SOUTHERN PACIFIC','2c3333','434b3d'],
 sf:['SANTA FE','303333','405040'],bri:['BURLINGTON','aebbbf','b9c4c1'],
 fw:['FORT WORTH & DENVER','2f3838','344536']
}
export function train(name,id){
 const rocket=name==='Twin Star Rocket',day=['Sunbeam','Hustler'].includes(name)
 const motor=name==='Houston motor train',diesel=rocket||name.includes('Zephyr')
 const [line,base,coach]=railroads[id]
 const legend=rocket?'ROCK ISLAND':diesel?'BURLINGTON':line
 const paint=day?'bf361a':rocket?'b3271a':diesel?silver:motor?green:base
 const trim=day?'ff952b':diesel?rocket?'f5d39b':'a42a21':gold
 const g=scene(true),{box:b,rod,face,type,tube:t}=g
 way(g,{rail:true,train:true})
 function trucks(center){
  b(1.04,.695,center,.28,.475,3.29,black)
  for(let z of [center-1.04,center+1.04]){
   wheel(g,z,.477,1.127)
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
  for(let j=0;j<10;j++){
   const pos=-4.57-j*1.24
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
  b(0,1.521,motor?-.664:0,1.3,.508,.11,ink)
  type(motor?'HOUSTON':rocket?'ROCKET':'ZEPHYR',0,1.52,motor?-.597:.067,1.136,.25,cream)
 }else{
  // Coal/oil tender, cab and boiler. Heavy T&P Mountain versus Pacific families.
  body(-19.21,8.71,day?paint:base,ink)
  b(0,4.24,-18.57,2.01,.39,6.05,black)
  if(day)b(1.502,2.497,-19.21,.049,1.23,8.71,trim)
  type(line,1.551,2.508,-19.21,7.92,.47,cream,true)
  b(0,1.134,-7.44,2.06,.58,13.73,ink)
  b(0,2.93,-12.65,3.01,3.56,3.53,paint)
  b(0,4.782,-12.78,3.32,.17,4.08,black)
  for(const z of [-13.49,-12.24]){
   b(1.514,3.712,z,.073,1.21,1.07,trim)
   b(1.557,3.712,z,.066,1.11,.95,glass)
  }
  for(const z of [-13.18,-2.47,-1.12])wheel(g,z,.531,1.18)
  const heavy=id==='tp',n=heavy?4:3,r=heavy?.956:1.04
  for(let i=0;i<n;i++)wheel(g,-4.184-i*2.14,r,1.269,false,true)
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
  rod([1.448,.778,-4.178-2.14*(n-1)],[1.448,.778,-4.17],.166,edge)
  rod([1.493,.732,-6.31],[1.493,1.251,-2.72],.142,silver)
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
  const name=r.name.split(' · ').pop().replace('Heights','HTS').replace('University Park Express','U PARK EXP').replace('Trinity HTS','TRINITY HTS').replace('Highland Park','HIGHLAND PK').replace('Mount Auburn','MT AUBURN')
  const sign=r.line+' '+name
  add(r,sign,()=>transit(kind,sign))
 }
 for(const r of services){
  const company=r.companies[0]
  if(r.group==='Railroad'){
   const family=r.plate==='steam'?(/^(Sunbeam|Hustler)$/.test(r.name)?'day':/Mail|mixed|connection/.test(r.name)?'mail':'standard'):r.name
   add(r,company+family,()=>train(r.name,company))
  }else{
   const model=company==='ter'?r.points.at(-1).toLowerCase():company
   const sign=r.points.at(-1).replace('Grand Prairie','GR PRAIRIE').replace('Oklahoma City','OKLA CITY').replace('Corpus Christi','CORPUS').replace('Fort Worth',r.name.endsWith('express')?'FT WORTH EXP':'FT WORTH')
   add(r,model+sign,()=>transit(model,sign))
  }
 }
 return images
}
