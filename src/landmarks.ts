// D48, D52. Elevations refitted to the survey. The frontage faces local -Z.
const horseX=728.4, horseY=123.444,horseZ=38.9
const mount=t=>[horseX,horseY,horseZ,mod(t-58802,80)*PI/40+.52]
function hotelStonework(g,kind,j=0){
 const ivory='e7d4b2',sand='d4b994',slate='35484b',bronze='967644',wine='691c27',granite='99938a'
 // Draw only the visible surfaces of repeated window surrounds.
 function arch(x,y,z,r,t,col,solid=false,stretch=1){
  const pt=(i,w)=>[x+w*cos(i*PI/16),y+stretch*w*sin(i*PI/16),z]
  for(let j=0;j<16;j++)g.quad([pt(j,r),pt(j+1,r),pt(j+1,solid?0:r-t),pt(j,solid?0:r-t)],col,.94+.055*sin(j))
 }
 function faces(x,z,w,d,fn){
  for(let j=0;j<4;j++){
   let a=j*PI/2
   g.set(x-sin(a)*w/2,z-cos(a)*d/2,a)
   fn(j%2?d:w,j)
  }
  g.set()
 }
 function band(x,z,w,d,y,warm=true){
   g.block(x,y-.26,z,w+.54,.28,d+.54,warm?'806147':'847761')
   g.block(x,y,z,w+1.14,.32,d+1.14,ivory)
   g.block(x,y+.25,z,w+.67,.14,d+.67,sand)
 }
 function windows(w,y,n,row,style){
  for(let k=0;k<n;k++){
   let a=w/n,x=(k-(n-1)/2)*a,u=a*(style===2?.53:.63)
   let hue=mod(row*7+k*3+k*row,11)
   g.front(x,y,-.021,u+.27,2.31,style===1?'efd7b4':'786551')
   g.front(x,y,-.047,u,2.11,hue<3?'66797b':hue<8?'394958':'465661')
   g.front(x,y+.24,-.075,u,.094,'b2a38a')
   if(style===1)g.front(x,y,-.083,.082,2.16,'b7aea0')
   g.front(x,y-1.17,-.08,u+.39,.122,ivory)
   if(style===2||style===1&&row>12){
    arch(x,y+1,-.045,u*.5,0,'394958',true)
    arch(x,y+1,-.098,u*.5+.23,.21,ivory)
   }
  }
 }
 function portal(x,y,w,h){
   g.front(x,y+h*.5,-.18,w,h,'293f45')
   arch(x,y+h,-.185,w*.5,0,'36454a',true)
   arch(x,y+h,-.21,w*.5+.34,.32,ivory)
   for(let i=-2;i<=2;i++){
    let u=i*w*.2
    g.front(x+u,y+h*.5,-.23,.083,h,bronze)
    g.cable([x,y+h,-.235],[x+w*.46*sin(.64*i),y+h+w*.46*cos(.64*i),-.235],.071,bronze)
   }
   for(let dy of [h,2.6,1.14])g.front(x,y+dy,-.26,w,.117,bronze)
   for(let s of [-1,1]){
    g.block(x+(w/2+.18)*s,y+h*.5,-.18,.38,h,.34,ivory)
    g.block(x+s*w*.15,1.51,-.31,.07,.54,.104,gold)
   }
 }
 function roof(x,z,w,d,y,r,h){
  faces(x,z,w,d,(a,j)=>{
   const f=(1-r)*(j%2?w:d)*.5
   g.quad([[-a/2,y,0],[a/2,y,0],[a*r/2,y+h,f],[-a*r/2,y+h,f]],slate,1.18-.22*j)
   for(let k=-4;k<=4;k++)g.cable([k*a*.103,y,-.05],[k*a*.103*r,y+h,f-.05],.077,'698280')
  })
  g.block(x,y+h,z,w*r,.32,d*r,'597065')
 }

 if(kind==='hotel'){
  const a=j===3?28:24
  for(let k=0;k<13;k++)windows(a,14.42+k*3.27,7,k+1,1)
  for(let i=-3;i<=3;i++){
   let x=i*a/7
   g.front(x,9.63,-.09,2.08,3.47,'394958')
   g.front(x,9.87,-.12,2.27,.15,ivory)
   portal(x,.21,2.6,4.67)
   if(Math.abs(i)===3)for(let k=0;k<20;k++)g.front(x+Math.sign(i)*(a/14-.214),13.6+k*2.14,-.137,.48,1.95,'d1af87')
  }
  for(let i=-3;i<=3;i++)g.block(i*a/7,11.84,-.213,1.88,.52,.56,'9a523e')
  for(let i=-14;i<=14;i++)g.block(i*a/30,56.77,-.3,.44,.56,.49,sand)
  if(j===3||j===0){
   let w=j===3?13:10
   g.block(0,3.91,-1.74,w,.39,3.49,wine)
   g.block(0,4.16,-1.74,w+.1,.1,3.59,gold)
   g.sign(0,3.94,-3.53,w,.854,'T H E   A D O L P H U S',cream,wine,'bold 73px Georgia')
   for(let k=-8;k<=8;k++)g.block(k*w/18,3.47,-3.41,.096,.121,.14,'fff6cb')
   for(let s of [-1,1]){
    g.pole(s*(w/2-.26),.18,-3,.096,3.6,bronze)
    g.pole(s*(w/2-.26),.18,-3,.2,.42,slate)
    g.cable([s*(w/2-.27),4.03,-3.14],[s*(w/2-.27),6.7,0],.07,bronze)
   }
   g.sign(0,8.88,-.28,w,1.21,'A D O L P H U S',ivory,'784130')
  }

  for(let y of [6.88,12.36,16.17,45.5,52.07,57.46])g.block(0,y,-.17,a+.43,.32,.62,ivory)
 }else if(kind==='dormers'){
  const hx=680,hz=26
 roof(hx,hz,24.7,28.7,57.7,.74,8.7)
 faces(hx,hz,24,28,(w,j)=>{
  for(let k=-1;k<=1;k++){
   const a=k*w*.31
   g.block(a,59.62,1.1,3.2,3.8,2.36,sand)
   g.front(a,60.13,-.144,2.5,2.92,ink)
   arch(a,61.52,-.144,1.25,0,ink,true)
   arch(a,61.52,-.175,1.66,.41,ivory)
   g.front(a,60.42,-.18,.15,3.7,bronze)
  }
  let inset=(j%2?24:28)*.13
  for(let i=-11;i<=11;i++)g.pole(i*w*.032,66.46,inset,.075,.92,bronze,4,.02)
  g.block(0,66.98,inset,w*.74,.106,.15,bronze)
 })
 for(let x of [671,689])for(let z of [15.4,36.6]){
  g.pole(x,66.1,z,.32,2.56,bronze,7,.064)
  g.pole(x,68.3,z,.236,.68,'607264',7,.025)
 }

 }
}
const akardPose={x:702,z:-67,yaw:.141,pitch:.551}
function akardStart(){
 mode='foot';walking=false;bench=null;crossing=null
 player={...akardPose}
 notify('Look up at the skyline')
}
function horseView(){
 // Interpretation from an elevated observation point across Commerce.
 return {x:705,y:114,z:-28,yaw:Math.atan2(horseX-705,horseZ+28),pitch:.134,zoom:Math.min(5.34,4.75*innerWidth/innerHeight)}
}

