// The boiler and wheels use horizontal axes. Batch.pole is vertical.
function locomotive(r,tender=false){
 const g=new Batch(),dark='232626',steel='666a69',brass=r.trim
 const tube=(x,y,z,radius,length,color,axle=false,end=radius)=>{
  const point=(i,t)=>{const a=i*PI/10,h=mix(radius,end,t),u=h*cos(a),v=h*sin(a)
   return axle?[x+length*t,y+u,z+v]:[x+u,y+v,z+length*t]}
  for(let i=0;i<20;i++){
   g.quad([point(i,0),point(i+1,0),point(i+1,1),point(i,1)],color,.86+.15*cos(i*PI/10))
   for(const t of [0,1]){const c=axle?[x+length*t,y,z]:[x,y,z+length*t];g.quad([point(i,t),point(i+1,t),c,c],color)}
  }
 }
 const wheels=(z,h=.48)=>{
  for(const side of [-1,1]){
   tube(.78*side,h+.07,z,h,.22*side,steel,true)
   tube(1.01*side,h+.07,z,h*.86,.05*side,dark,true)
   tube(1.07*side,h+.07,z,h*.26,.12*side,steel,true)
  }
 }
 const stream=r.family==='daylight',color=r.paint
 if(!r.spec){
  for(const z of [-7,7])for(const k of [-1.24,0,1.24])wheels(z+k)
  g.block(0,2.37,-.8,3.04,3.11,18.36,color)
  g.block(0,4.06,-.95,2.58,.38,18.1,steel)
  for(let z=-8;z<4;z+=2.4)g.pole(0,4.16,z,.59,.2,dark)
  for(let i=0;i<12;i++){
   const a=PI*(i+.5)/24
   g.block(0,1.94,8.28+i*.14,3.05*cos(a),2.14,.23,color)
   g.block(0,2.2,8.28+i*.14,3.07*cos(a),.32,.235,brass)
  }
  g.block(0,3.35,8.42,2.78,.76,.06,ink)
  g.block(0,3.35,8.47,.14,.76,.06,color)
  tube(0,2.6,9.91,.19,.12,'fff7cb')
  for(let z=-8;z<6;z+=2.3)g.block(0,3.3,z,3.09,.68,1.82,steel)
  g.block(0,2.2,-.75,3.1,.32,18.4,brass)
 }else if(tender){
  const l=r.spec[5]
  for(const z of [-1,1])for(const k of [-.74,.74])wheels(z*l*.32+k)
  g.block(0,2.29,0,3.04,2.8,l,color)
  g.block(0,3.8,-.3,2.65,.31,l-1.2,dark)
  g.block(0,1.56,0,3.1,.24,l,brass)
 }else{
  const [inches,radius,y,smoke,stack,,domes]=r.spec
  const freight=r.family==='consolidation',mountain=r.family==='mountain',h=inches*.0127
  const count=freight||mountain?4:3
  g.block(0,1.25,0,1.39,.51,16,dark)
  tube(0,y,-5.6,radius,10.1,color)
  tube(0,y,4.46,radius,smoke,stream?color:dark,false,stream?.77:radius)
  for(let j=-4;j<=4;j+=2)tube(0,y,j,radius+.03,.075,stream?brass:steel)
  for(const z of domes)g.pole(0,y+radius-.22,z+6,.39,.51,dark,12)
  g.pole(0,y+radius-.19,5.35,.33,stack,dark,12,.39)
  g.block(0,2.84,-6.13,3.02,2.89,3.58,color)
  g.block(0,4.33,-6.13,3.22,.21,3.89,dark)
  g.block(0,3.5,-6.15,3.07,.87,2.42,'394958')
  g.block(0,2.03,0,3.02,.14,15.77,steel)
  if(stream)g.block(0,2.42,1,2.91,.61,13.84,brass)
  for(let j=0;j<count;j++)wheels((j-(count-1)/2)*(2*h+.12)-.54,h)
  wheels(6.91);if(!freight)wheels(5.17)
  if(!freight)wheels(-6.62,.6)
  if(mountain)wheels(-5.13,.6)
  for(const side of [-1,1])g.block(side*1.22,h+.12,0,.13,.16,8.25,'b9af99')
  g.block(0,.73,7.86,2.9,.95,.33,dark)
  tube(0,y+.49,4.46+smoke,.23,.15,'fff4c5')
 }
 for(const side of [-1,1]){
  g.set(0,0,side*PI/2)
  if(!r.spec||tender)g.sign(0,2.68,-1.54,tender?5.65:8.2,.52,r.label,brass,color)
  else if(r.number)g.sign(-6.1*side,2.66,-1.54,1.47,.48,r.number,brass,color)
 }
 return g
}
