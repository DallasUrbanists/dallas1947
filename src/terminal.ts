// Union Terminal test track. Nothing in this simulation is a passenger timetable.
const berth={x:-145.4,z:-234.8}
const coachRiders=[[-1,2.4,2,3],[1,5.6,1,4],[-1,7.2,0,2],[1,-.8,3,0],[-1,-5.6,1,1]]
function freeRailSeat(side,z){
 let rows=Array.from({length:10},(_,k)=>(k-4.5)*1.6)
 return rows.filter(p=>coachRiders.every(([s,q])=>s!==side||Math.abs(p-q)>.05)).sort((a,b)=>Math.abs(a-z)-Math.abs(b-z))[0]
}
function coachDoor(){
 const g=new Batch()
 g.block(0,2.226,0,.113,2.29,1.326,'204344')
 g.block(0,2.743,0,.119,.961,1.05,'394958')
 g.block(.067,2.07,.426,.047,.31,.047,gold)
 return g
}
function doorPose(p,t){
 const q=world(p,1.343,8.8-1.464*clamp(Math.min(t%120,22-t%120)*1.46,0,1))
 return {...q,yaw:p.yaw}
}
const trackX=z=>-151-29*Math.pow(clamp((z+181)/163,0,1),2)
function trainTime(t){
 const u=mod(t,120),r=clamp(Math.min(u-22,120-u)/45,0,1)
 return {u,open:u<22,progress:r*r*(3-2*r),remaining:u<22?22-u:120-u}
}
// Each car rides on two trucks. Solve the next leading coupler from the previous
// trailing coupler instead of sampling three evenly spaced z coordinates on bends.
function consist(t){
 let z=-219.2+trainTime(t).progress*144,pcs=[]
 const pose=z=>{
  let a=trackX(z-7.28),b=trackX(z+7.28)
  return {x:(a+b)*.5,z,yaw:Math.atan2(b-a,14.56)}
 }
 for(let i=0;i<3;i++){
   let p=pose(z);pcs.push(p)
   let back=world(p,0,-10.4)
   z-=20.8
   for(let k=0;k<3;k++)z+=back.z-world(pose(z),0,10.4).z
 }
 return pcs
}
// Pair the two tracks in the 12.4 m gap between shelter axes. The
// first rail stays on the operating train alignment. The former 7.9 m
// offset placed alternate track centers 45 cm from a shelter column.
function terminalRail(i){return -Math.floor(i/2)*12.4-(i%2)*4.3}
// Local metres. Island 1 is east of the first track. The last track
// has no boarding face. The Atlas reads this same layout at build time.
const terminalPlan={north:-34,south:-344,center:-237,length:92,count:10,islands:5}
function terminalIsland(i){return -146.95-i*12.4}
function terminalFace(i,side){return 2*i+(side<0?1:0)}
function equipmentArm(routes,track,arriving){
 const other=routes.find(q=>q.track===track&&(arriving?q.outgoing:q.incoming))
 return arriving?other?.outgoing:other?.incoming
}
function terminalDwell(r){return r.name==='California Sunshine Special'&&!r.back?95:45}
const equipmentSeconds=67
function equipmentDistance(t){return t<16?.2*t*t:6.4*(t-8)}
function terminal(){
 let g=new Batch(),bal='b9a48a',iron='3a4846'
 g.tile(-182,-202,122,358,.018,'706553')
 // The ten track/five canopy arrangement is schematic. Track 1 retains the short demonstration.
 for(let i=0;i<terminalPlan.count;i++){
  const dx=terminalRail(i)
  for(let z=terminalPlan.south;z<terminalPlan.north;z+=2){
   let a=trackX(z)+dx,b=trackX(z+2)+dx
   g.set((a+b)/2,z+1,Math.atan2(b-a,2))
   g.tile(0,0,2.52,.32,.043,'514032')
   for(let s of [-.718,.718])g.tile(s,0,.117,2.22,.068,'bbb2a4')
  }
 }
 for(let i=0;i<terminalPlan.islands;i++){
   g.set(terminalIsland(i),terminalPlan.center)
   g.block(0,.104,0,4.54,.265,terminalPlan.length,bal)
   for(let s of [-1,1]){
    g.tile(s*2.09,0,.28,92,.243,cream)
    // Leave a central slot at the stair head under the midway.
    const a=midwayZ+237-1.67,b=a+5.67
    for(const [l,r] of [[-44,a],[b,44]])g.quad([[0,5.28,l],[s*3.24,6.02,l],[s*3.24,6.02,r],[0,5.28,r]],iron)
    g.quad([[s*.88,5.481,a],[s*3.24,6.02,a],[s*3.24,6.02,b],[s*.88,5.481,b]],iron)
    g.block(s*3.24,6,0,.14,.31,88,teal)
   }
   for(let j=-5;j<=5;j++){
    let z=j*8
    if(z-237>midwayZ-2.1&&z-237<midwayZ+10)continue
    g.pole(0,.24,z,.138,5.19,teal,6)
    for(let s of [-1,1])g.rod([0,4.19,z],[s*2.9,5.91,z],.092,teal,5)
    g.block(0,5.08,z+2,.38,.137,1.34,'fff5cb')
    if(j%3===0)for(let s of [-1,1]){
     g.sign(.95*s,4.28,z-.16,1.02,.68,terminalFace(i,s)?'TRACK '+terminalFace(i,s):'EXIT',cream,ink)
    }
   }
 }
 g.set()
 // The projected station shell carries its own forecourt. Keep the five
 // islands, track alignment and the working train in the rail coordinate frame.
 return g
}
const bronzeRail='b89251'
function railcar(engine,r=null,open=false){
 const g=new Batch(),hull=r?.hull||'214041',trim=r?.trim||'dcb266',roof='464b4b',leather='823f30'
 g.block(0,1.05,0,3.02,.37,19.91,hull)
 g.block(0,.72,0,.3,.21,20.71,ink)
 for(let z of [-7.28,7.28]){
  g.block(0,.658,z,2.78,.56,3.88,ink)
  for(let x of [-1.38,1.38])for(let j of [-1.22,1.22])g.block(x,.51,z+j,.12,.83,.78,'363635')
 }
 g.block(0,4.12,0,3.14,.47,19.97,roof)
 g.block(0,4.4,0,2.49,.26,19.97,roof)
 if(engine){
   g.block(0,2.54,0,3.02,2.88,19.95,'93402a')
   g.block(0,2.9,9.99,2.84,1.18,.09,ink)
   g.block(0,1.95,10.03,2.92,.56,.12,trim)
   g.pole(0,3.56,10.04,.226,.35,'fff9cd')
   for(let z of [-5,2,5])g.pole(0,4.4,z,.73,.29,ink)
 }else{
   if(r&&!open){
    g.block(1.462,2.27,8.8,.134,2.34,1.4,hull)
    g.block(1.464,2.74,8.8,.149,.97,1.04,'394958')
    g.block(1.56,2.15,8.33,.049,.42,.048,trim)
   }
   if(r?.family==='motor'){
    g.block(0,2.55,9.67,2.74,2.57,.47,hull)
    g.block(0,3.05,9.998,2.68,.82,.049,ink)
    g.block(0,3.05,10.03,.121,.82,.081,trim)
    g.pole(0,3.64,10.04,.19,.32,'fff4c5')
    g.pole(0,4.37,6,.42,.42,ink)
   }
   g.tile(0,0,3,19.89,1.242,'5a4134')
   for(let j=0;j<3;j++)g.block(1.657-.084*j,.495+.242*j,8.8,.214,.142,1.36,'715647')
   for(let z of [8.09,9.51])g.pole(1.608,.88,z,.038,2.04,trim,6)
   for(let s of [-1,1]){
    g.block(0,2.69,s*9.92,3,2.84,.14,'83503b')
    g.block(0,2.42,s*9.83,1.1,2.36,.09,'603122')
    g.block(0,2.76,s*9.77,.79,.93,.024,ink)
    for(let k=0;k<10;k++){
     let z=(k-4.5)*1.6
     g.block(s*.939,1.455,z,.98,.49,.74,leather)
     g.block(s*.939,1.913,z-.37,.98,.98,.16,leather)
     g.block(s*.939,2.29,z-.372,.76,.209,.178,cream)
     g.block(s*.447,1.792,z,.099,.111,.77,bronzeRail)
    }
    g.block(s*1.206,3.54,0,.516,.097,17.65,bronzeRail)
   }
   for(let z=-8;z<=8;z+=2)g.block(0,3.821,z,.43,.156,.68,'fff5ca')
 }
 for(let s of [-1,1]){
   g.set(0,0,-s*PI/2)
   if(engine||s<0)g.block(0,1.624,-1.477,19.94,.999,.14,hull)
   else{
    g.block(-.951,1.624,-1.477,18.038,.999,.14,hull)
    g.block(9.725,1.624,-1.477,.49,.999,.14,hull)
   }
   g.block(0,3.654,-1.477,19.94,.59,.14,hull)
   g.block(!engine&&s>0?-.96:0,2.061,-1.556,!engine&&s>0?18:19.91,.089,.06,trim)
   g.block(0,3.402,-1.556,19.91,.073,.06,trim)
   g.sign(0,3.718,-1.56,8,.39,r?.label||'T E X A S     &     P A C I F I C',trim,hull,'bold 70px Georgia')
   for(let j=-6;j<=6;j++){
     g.block(j*1.6,2.78,-1.45,.25,1.46,.169,hull)
     if(engine)g.front(j*1.6,2.76,-1.59,1.23,.71,ink)
   }
   g.sign(0,1.56,-1.56,r?4.8:1.69,.376,r?r.name.toUpperCase():engine?'  4 1  ':'  P U L L M A N  ',cream,hull)
 }
 return g
}
function terminalDistrict(p){
 return p.x< -91&&p.x>=-199&&p.z>=-281&&metres(p).z<=-155.8
}
function stationWalk(p){
 if(p.x< -148.35||p.z< -281)return island(p)>=0
 const q=metres(p),u=Math.abs(q.z-unionZ)
 if(q.z> -155.8||q.x< -144.62&&q.z> -191.5)return false
 const edge=unionFront+(u>22.04?-1.22:u>15.45?.1:0)
 if(q.x<edge+.36&&q.x>unionFront-unionDepth-.49&&u<unionHalf+.56)return false
 if(Math.abs(q.z-(unionZ-unionHalf-4.84))<.43&&[-2,3.8,9.67,14.55].some(i=>Math.abs(q.x+120.91-i)<.43))return false
 if(Math.abs(q.x+146.95)<.46&&Math.abs(q.z+237)<=40.5&&Math.abs(mod(q.z+241,8)-4)<.47)return false
 if(Math.abs(q.x+146.95)<1.17&&q.z>midwayZ-2.05&&q.z<midwayZ+10.12)return false
 return true
}
let coachZ=0,coachSeat=0
function meetTrain(){
 viewing=false;atTerminal()
 jump(sec+mod(2-trainTime(sec).u,120))
 notify('Union Terminal · Platform 1')
}
function atTerminal(){
 mode='foot';bench=null;walking=false;crossing=null
 player={...berth,yaw:-.849,pitch:.077}
}
function coachCamera(v){
 const car=consist(sec)[1]
 return {...v,...world(car,coachSeat*.916,coachZ),y:surfaceRise(car,car)+(coachSeat?2.46:2.892),yaw:car.yaw+player.yaw,zoom:1.34}
}
function rideTrain(){
 if(mode!=='coach'){
   mode='coach';coachZ=-4;coachSeat=0;player.yaw=.43;player.pitch=-.121
   beginRideCamera();walking=false
   notify('Step off when the train returns to Union Terminal')
 }else if(coachSeat){coachSeat=0;player.yaw=0}
 else{
   coachSeat=sin(player.yaw)<0?-1:1
   coachZ=freeRailSeat(coachSeat,coachZ)
   player.yaw=coachSeat*1.454;player.pitch=-.075
 }
}
