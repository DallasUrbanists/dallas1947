// Main at Ervay. Dimensions follow the pilot grid. Fronts look toward local -Z.
// D129–133 are the evidence notes. All display arrangements are inventions.
const china='f0e0c5',biscuit='d6c19d',claret='7d2333',brass='c29959',ebony='212b32'
function elevations(g,x,z,w,d,visit){
 for(let j=0;j<4;j++){
   let a=j*PI/2
   g.set(x-sin(a)*w/2,z-cos(a)*d/2,a)
   visit(j%2?d:w,j)
 }
 g.set()
}
function fan(g,x,y,z,r,h,c,n=16,start=0,sweep=2*PI){
 const q=j=>[x+r*cos(start+sweep*j/n),y+h*sin(start+sweep*j/n),z]
 for(let j=0;j<n;j++)g.quad([[x,y,z],q(j),q(j+1),[x,y,z]],c)
}
function oblique(g,a,b,w,c,z=0){
 const dx=b[0]-a[0],dy=b[1]-a[1],k=.5*w/Math.hypot(dx,dy)
 let q=(p,s)=>[p[0]-s*dy*k,p[1]+s*dx*k,z]
 g.quad([q(a,1),q(b,1),q(b,-1),q(a,-1)],c)
}
function rosette(g,x,y,z,r){
 fan(g,x,y,z,r,r,'ad9066',12)
 for(let j=0;j<6;j++){
  let a=j*PI/3
  fan(g,x+.52*r*cos(a),y+.52*r*sin(a),z-.016,.32*r,.32*r,china,6)
 }
 fan(g,x,y,z-.031,.23*r,.23*r,brass,7)
}
const salonNames=['Spring tailoring','Travel goods','Millinery']
const vignettes=[
 {bg:'24625e',disc:'df9b65',dark:'1c403f',cloth:'aa3141',word:'SPRING   1947'},
 {bg:'964139',disc:'d89055',dark:'672938',cloth:'edc468',word:'BY   RAIL'},
 {bg:'404465',disc:'af7972',dark:'292c4c',cloth:'76b8a5',word:'MILLINERY'}
]
function windowSet(g,x,w,theme,full){
 const {bg,disc,dark,cloth,word}=vignettes[theme]
 g.front(x,2.027,1.145,w,3.31,bg)
 const side=w*.5
 for(let s of [-1,1])g.quad([[x+side*s,.39,-.04],[x+side*s,3.67,-.04],[x+side*s,3.67,1.16],[x+side*s,.39,1.16]],dark)
 g.block(x,.399,.51,w,.093,1.23,dark)
 g.block(x,3.74,.51,w,.13,1.23,dark)
 fan(g,x-.21,1.98,1.127,1.31,1.31,disc,30)
 for(let s of [-1,1])for(let i=0;i<3;i++){
   g.front(x+s*(side-.15-i*.124),2.03,1.081,.042,3.18,brass)
 }
 g.sign(x,3.327,1.035,2.17,.296,word,china,bg,'bold 72px Georgia')
 g.block(x,.54,.577,w*.79,.196,.89,china)
 g.block(x,.654,.577,w*.8,.04,.91,brass)
 function hat(a,y,z,r,color){
   g.pole(a,y,z,r,.038,color,12)
   g.pole(a,y+.032,z,r*.62,.139,color,12,r*.536)
   g.pole(a,y+.039,z,r*.627,.051,ebony,12)
   g.pole(a+.112,y+.072,z-.136,.051,.085,china,7,.08)
 }
 function model(a,z,fabric,accent){
   const bone='f2d9b5'
   for(let s of [-1,1]){
    g.rod([a+s*.095,.71,z],[a+s*.102,1.36,z],.047,bone,7,.077)
    g.block(a+s*.095,.707,z-.055,.127,.079,.228,ebony)
   }
   g.pole(a,1.02,z,.374,.669,fabric,12,.154)
   g.pole(a,1.666,z,.164,.341,fabric,10,.25)
   g.pole(a,2.007,z,.25,.106,fabric,10,.099)
   g.pole(a,1.66,z,.178,.054,accent,10,.173)
   for(let s of [-1,1]){
    const elbow=[a+s*.332,1.745,z-.066]
    g.rod([a+s*.2,2.014,z],elbow,.091,fabric,7,.067)
    g.rod(elbow,[a+s*.269,1.525,z-.191],.067,fabric,7,.056)
    g.pole(a+s*.265,1.39,z-.2,.041,.139,bone,6,.054)
    oblique(g,[a+s*.141,2.07],[a,1.754],.064,accent,z-.241)
   }
   g.pole(a,2.059,z,.075,.182,bone)
   g.pole(a,2.163,z,.079,.153,bone,10,.132)
   g.pole(a,2.316,z,.132,.131,bone,10,.104)
   hat(a,2.408,z,.263,fabric)
 }
 function caseAt(a,y,z,k,hue){
  g.block(a,y,z,k,.541*k,.361*k,hue)
  for(let s of [-1,1]){
   g.block(a+s*.302*k,y,z,k*.05,.559*k,.372*k,brass)
   g.block(a+s*.104*k,y+.306*k,z,.037,.084,.046,ebony)
  }
  g.block(a,y+.35*k,z,.239*k,.042,.047,ebony)
 }
 if(theme===0){
   model(x-.48,.593,cloth,china)
   model(x+.48,.603,'f5dcad',claret)
 }else if(theme===1){
   for(let i=0;i<4;i++)oblique(g,[x-1.23+i*.27,1.4],[x+1.01,2.83-i*.119],.029,china,1.095)
   caseAt(x-.34,1.008,.62,1.22,'8d472c')
   caseAt(x-.415,1.599,.61,.948,'b0723e')
   caseAt(x+.749,.932,.56,.924,'326a65')
   caseAt(x+.741,1.36,.57,.639,claret)
 }else{
   for(let i=-1;i<=1;i++){
    let a=x+i*.83,y=2.56-Math.abs(i)*.59+i*.22
    g.pole(a,.68,.6,.275,.054,ebony,10)
    g.pole(a,.72,.6,.038,y-.72,brass)
    g.pole(a,y-.411,.6,.069,.273,'f5d9aa',10,.151)
    g.pole(a,y-.138,.6,.151,.15,'f5d9aa',10,.116)
    hat(a,y,.6,.36,[cloth,claret,china][i+1])
   }
 }
 if(full){
  for(let i=-1;i<=1;i++)g.block(x+i*.93,3.616,.41,.39,.083,.245,'fffbd7')
  g.sign(x,.497,-.033,1.6,.164,'Neiman-Marcus',brass,ebony,'italic 78px Georgia')
 }
}
function wilsonFace(g,w,n,low){
 const pale='e4ccaa'
 // Use the same occupancy for every pane and the arch of one window.
 // The second texture coordinate overrides the city lighting grid on glass.
 function lightWindow(start,lit){
   for(let j=start;j<g.uv.length;j+=2)if(g.uv[j]===-3)g.uv[j+1]=lit?1:0
 }
 function shops(w,n,entrance=false){
   const start=g.uv.length
   const b=w/n
   for(let i=0;i<n;i++){
     const a=(i-(n-1)/2)*b
     g.front(a,2.779,-.081,b-.42,4.727,'394958')
     g.front(a,3.93,-.117,b-.32,.148,ebony)
     g.front(a,.282,-.11,b-.27,.283,ebony)
     for(let s of [-1,1])g.pole(a+s*(b/2-.151),.12,-.188,.137,5.2,ebony,6,.105)
     if(entrance&&i===(n-1)/2){
       g.front(a,1.734,-.145,b-.4,3.18,ebony)
       for(let s of [-1,1]){
         const x=a+s*.508
         g.front(x,1.747,-.169,.981,3.08,brass)
         g.front(x,1.857,-.188,.82,2.64,'394958')
         g.front(x,1.25,-.209,.82,.103,brass)
         g.block(a+s*.174,1.29,-.241,.054,.55,.072,china)
       }
       g.block(a,3.408,-.301,b-.23,.16,.616,brass)
     }
   }
   lightWindow(start,false)
   for(let y of [5.44,6.13])g.block(0,y,-.115,w+.13,.262,.59,pale)
 }
 function offices(w,n,left=0,right=0){
   const b=w/n
   for(let i=0;i<n;i++){
     const a=(i-(n-1)/2)*b
     for(let row=0;row<7;row++){
       const start=g.uv.length
       const y=7.81+3.66*row,arched=row===4||row===6
       const top=arched?.963:1.36
       g.front(a,y+(top-1.49)/2,-.037,b-.48,top+1.49,'916f56')
       g.front(a,y+(top-1.36)/2,-.079,b-.646,top+1.36,'394958')
       for(let s of [-1,1])g.front(a+s*(b-.644)*.5,y+(top-1.43)/2,-.114,.135,top+1.43,pale)
       if(arched){
         fan(g,a,y+top,-.109,b/2-.191,.754,pale,12,0,PI)
         fan(g,a,y+top,-.125,b/2-.323,.602,'394958',12,0,PI)
       }
       g.front(a,y+(arched?.093:0),-.134,.102,arched?2.926:2.795,pale)
       g.front(a,y+.271,-.129,b-.675,.091,pale)
       g.front(a,y-1.492,-.114,b-.299,.144,pale)
       const p=world(g.origin,a,0)
       lightWindow(start,mod(Math.sin(p.x*35+p.z*19+row*71)*13579,1)<.38)
     }
     g.block(a,32.181,-.44,.362,.687,.784,pale)
   }
   for(let y of [13.02,24.345,31.969,32.72]){
     // Continue the overhang to the next face around each outside corner.
     const depth=y>32?1.54:.59,run=.115+depth/2
     g.block((right-left)*run/2,y,-.115,w+(left+right)*run,y>32?.55:.262,depth,pale)
   }
 }
 shops(w,n,low)
 if(!low)offices(w,n)
}
function ervayStart(){
 viewing=false;mode='foot';walking=false;bench=null;crossing=null
 player={x:878.79,z:136,yaw:PI-.112,pitch:.488}
 notify('Ervay Street  ·  Walk south to Main')
}
function bankView(){
 const x=mercX-30,z=mercZ+44
 const yaw=Math.atan2(mercX-x,mercZ-z)
 return {...fromMetres({x,z}),cameraMetric:{x,z,yaw},y:109,yaw,pitch:.288,zoom:Math.min(2.28,3.64*innerWidth/innerHeight)}
}
function windowView(k){
 return {x:854.09+(3-k)*25.95/7,z:79.57,y:1.865,yaw:PI,pitch:-.04,zoom:Math.min(1.81,1.265*innerWidth/innerHeight)}
}
function windowIndex(p){
 return clamp(Math.round(3-(p.x-854.09)*7/25.95),0,2)
}

