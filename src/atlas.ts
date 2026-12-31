function roofOutline(g,pts,h){
 const a=pts.slice(),turn=([x,z],[u,v],[j,k])=>(u-x)*(k-z)-(v-z)*(j-x)
 while(a.length>2){
  const i=a.findIndex((q,i)=>{
   let p=a[mod(i-1,a.length)],r=a[(i+1)%a.length]
   if(Math.abs(turn(p,q,r))<1e-6)return true
   if(turn(p,q,r)<0)return false
   return !a.some(t=>t!==p&&t!==q&&t!==r&&turn(p,q,t)>=-1e-7&&turn(q,r,t)>=-1e-7&&turn(r,p,t)>=-1e-7)
  })
  if(i<0)throw Error('Invalid roof '+JSON.stringify(pts))
  for(let j of [i-1,i,i+1]){
   let [x,z]=a[mod(j,a.length)]
   g.vert([x,h,z],rgb('8a7a6b'),[-1,-1])
  }
  a.splice(i,1)
 }
}
// B10, D08 and D140. Keep the survey edges, including the two diagonal
// display returns. Count 9 / 16 / 9 window axes across the complete fronts,
// not once for every change in roof height. Design coordinates are per bay.
function titcheWall(g,r,w,lo,hi,publicSide,j,level){
 if(r.f!=='titche'||!publicSide||lo>.2)return false
 const corner=Math.abs(sin(2*g.origin.yaw))>.45
 const main=j===0,west=j===1
 const n=corner?1:west?(w>30?13:3):main?(w>10?6:1):w>10?7:2
 const start=corner?-1:west?(n===3?0:3):main?(n===6?0:g.origin.x<994.1?6:g.origin.x<997?7:8):n===7?2:0
 const tall=hi>34
 const parapet=Math.max(33.308,hi)
 g.front(0,(parapet+7.36)/2,0,w,parapet-7.36,'e7deca')
 if(hi<33.308)g.block(0,(hi+33.308)/2,.099,w,33.308-hi,.192,'c6b49f')
 if(tall){
  // Higher backs and service rooms rise independently behind the pilasters.
  g.block(0,hi-.11,-.044,w,.21,.16,'c8bca4')
 }
 const first=g.p.length
 veneer(g,'titche-'+[j,n,start,level].join('-'),w,n*4,1,q=>titcheFace(q,level,j,n,start))
 // Miter each course where the street walls meet a clipped corner.
 // Slide the ends to the angle bisector at their actual projection depth.
 if(r.id==='B10-P01'||r.id==='B10-P02'){
  const o=g.origin,dx=cos(o.yaw),dz=-sin(o.yaw)
  const edges=r.edges.filter(e=>e[6])
  for(let side of [-1,1]){
   const x=o.x+side*w/2*dx,z=o.z+side*w/2*dz
   const other=edges.find(e=>Math.hypot(x-e[side<0?2:0],z-e[side<0?3:1])<.005)
   if(!other)continue
   const a=other[2]-other[0],b=other[3]-other[1]
   const slope=side*(dx*b-dz*a)/(Math.hypot(a,b)+dx*a+dz*b)
   if(Math.abs(slope)<.05)continue
   for(let i=first;i<g.p.length;i+=3){
    const X=g.p[i]-o.x,Z=g.p[i+2]-o.z
    if(g.p[i+1]<7.29||Math.abs(X*dx+Z*dz-side*w/2)>.103)continue
    const delta=side*(w/2+(X*dz-Z*dx)*slope)-X*dx-Z*dz
    g.p[i]+=dx*delta;g.p[i+2]+=dz*delta
   }
  }
 }
 return true
}
// Recessed shop frames and relief grilles. Display contents are inferred.
function titcheDisplay(g,x,level,style,inset=0){
 const high=level===2,metal='354344',nickel='aba68e',jade='344a48'
 g.front(x,1.92,-.062,3.28,3.54,metal)
 g.front(x,2.07,-.079,3.08,2.98,glaze)
 g.block(x,.354,-.083,3.4,.413,.225,'282c2d')
 g.block(x,3.731,-.106,3.45,.21,.302,metal)
 // D539. The vent sits high, shifted toward the arch over each display.
 const vx=x+inset
 g.front(vx,5.625,-.063,1.714,1.94,'9f9485')
 g.front(vx,5.625,-.078,1.388,1.655,metal)
 if(level)for(let sign of [-1,1]){
  g.block(vx+sign*.769,5.625,-.115,.109,1.911,.23,'f3e8d5')
  g.block(vx,5.625+sign*.898,-.118,1.657,.118,.244,bone)
  g.block(vx+sign*.691,5.625,-.099,.038,1.692,.107,'877868')
 }
 if(!level)return
 g.front(x,2.02,-.091,3.01,2.89,[jade,'5c4540','354052'][style])
 for(let s of [-1,1]){
  g.block(x+s*1.579,2.067,-.116,.077,3.17,.153,nickel)

 }
 g.block(x,.577,-.117,3.34,.075,.211,nickel)

 g.front(x,3.792,-.267,3.433,.047,nickel)
 for(let t=-1;t<=1;t++){
  const u=x+t*.85,y=1.834-.166*Math.abs(t)
  const cloth=['773e3e','d2ac70','53857d'][(style+t+1)%3]
  g.front(u,.783,-.11,.737,.32,bone)
  g.front(u,1.311,-.119,.054,1.02,brass)
  fan(g,u,y+.55,-.13,.15,.189,'e4bea0',8)
  g.quad([[u-.252,y+.398,-.14],[u+.252,y+.398,-.14],[u+.123,y-.063,-.14],[u-.123,y-.063,-.14]],cloth)
  g.quad([[u-.123,y-.066,-.141],[u+.123,y-.066,-.141],[u+.362,.944,-.141],[u-.362,.944,-.141]],cloth)
  if(high){
   fan(g,u,y+.716,-.15,.246,.067,cloth,8)
   g.front(u,y-.049,-.155,.254,.059,brass)
  }
 }
 if(!high)return
 // Architrave and diamond grille, mitred lintel and projecting folded shade.
 for(let i=-10;i<=10;i++){
  const t=i*.138
  for(let s of [-1,1])oblique(g,[vx+s*Math.max(-.66,t-.819),5.625+Math.max(-.819,-.66-t)],[vx+s*Math.min(.66,t+.819),5.625+Math.min(.819,.66-t)],.021,'979788',-.104)
 }
 g.front(x,3.521,-.181,3.15,.167,metal)
 for(let k=-4;k<=4;k++){
  const u=x+.348*k
  g.quad([[u-.17,3.486,-.205],[u+.17,3.486,-.205],[u,3.389,-.205],[u,3.389,-.205]],metal)
  g.front(u,3.858,-.19,.046,.113,nickel)
 }
 g.front(x,2.072,-.178,.034,2.878,nickel)
}
// A projecting archivolt with voussoir joints and a deep curved soffit.
// Inner returns run down to the door glass rather than ending at the spring.
function titcheArch(g,x,y,r,outer,d,back,c,n,gap=0){
 const point=(i,s,z)=>[x+s*cos(i*PI/n),y+s*sin(i*PI/n),-z]
 for(let i=0;i<n;i++){
  const a=i+gap,b=i+1-gap
  g.quad([point(a,r,d),point(a,outer,d),point(b,outer,d),point(b,r,d)],c,.997-.037*(i%2))
  g.quad([point(a,r,back),point(a,r,d),point(b,r,d),point(b,r,back)],c,.72-.13*sin(a*PI/n))
  g.quad([point(a,outer,d),point(a,outer,back),point(b,outer,back),point(b,outer,d)],c)
 }
}
function titchePortal(g,j,level){
 const high=level===2,dark='263536',metal='57594e',pale='f3ecdc'
 const r=2.15,y=3.968,begin=g.p.length
 g.front(0,2.05,-.062,4.42,3.82,dark)
 fan(g,0,y,-.066,r,r,glaze,20,0,PI)
 g.front(0,3.362,-.067,4.301,1.27,glaze)
 const stop=g.p.length
 const setback=.715
 // Infill above the curved soffit, leaving the arched opening free.
 for(let i=0;i<20;i++){
  const p=t=>[r*cos(t*PI/20),y+r*sin(t*PI/20),0],a=p(i),b=p(i+1)
  g.quad([a,b,[b[0],7.36,0],[a[0],7.36,0]],'e7deca')
 }
 for(let s of [-1,1]){
  g.block(s*(r+.068),2.05,.317,.148,3.84,.79,'ab9b84')
  g.block(s*(r+.028),2.05,.548,.072,3.84,.112,'827967')
 }
 g.block(0,.15,.302,4.372,.042,1.09,'ad9e8b')
 titcheArch(g,0,y,r,2.36,.324,-setback,'c6b69b',18)
 titcheArch(g,0,y,2.36,2.57,.397,.106,pale,18)
 titcheArch(g,0,y,2.57,3.25,.127,.012,'b5a58e',16)
 if(level)titcheArch(g,0,y,2.583,3.222,.193,.126,'e8dcc7',16,.032)
 for(let s of [-1,1]){
  g.block(s*2.245,2.05,-.183,.194,3.847,.28,'c6b69b')
  g.block(s*2.453,2.05,-.198,.215,3.85,.403,pale)
  if(high){
   g.block(s*2.324,2.06,-.321,.079,3.81,.108,'eee6d6')
   g.block(s*2.278,.504,-.169,.584,.706,.473,'c5bbaa')
  }
 }
 const sashStart=g.p.length
 // Grid of the arched metal sash and the metal transom below.
 for(let i=-5;i<=5;i++){
  const u=.38*i,h=y+Math.sqrt(r*r-u*u)
  if(level||i%3===0)g.front(u,(2.82+h)/2,-.094,i%3===0?.084:.036,h-2.82,dark)
 }
 for(let k=-1;k<=3;k++){
  const t=k*.533
  g.front(0,y+t,-.101,t<0?2*r:2*Math.sqrt(r*r-t*t),.044,dark)
 }
 for(let k=-2;k<2;k++){
  const x=(k+.5)*1.059
  g.front(x,1.433,-.084,.944,2.378,'43575a')
  g.front(x,.362,-.107,.945,.28,metal)
  g.block(x+.502,1.455,-.122,.059,2.53,.097,metal)
  if(level){
   g.block(x,2.226,-.103,1.012,.077,.088,metal)
   g.block(x+(k%2===0?.323:-.323),1.247,-.162,.042,.529,.152,brass)
  }
 }
 g.block(0,2.713,-.142,4.306,.224,.221,dark)
 g.front(0,2.667,-.261,4.274,.041,brass)
 const sashStop=g.p.length
 // Cattle/oil at Main, cotton/wheat at St. Paul, timber/industry at Elm.
 for(let s of [-1,1]){
  const u=s*3.752
  g.block(u,6.188,-.075,.57,.57,.16,stone)
  fan(g,u,6.188,-.154,.49,.49,'958774',16)
  fan(g,u,6.188,-.181,.431,.431,pale,16)
  if(level)tradeSeal(g,u,6.188,2*j+Number(j===2?s<0:s>0))
 }
 // The seal and scrolls are interpreted in low relief. No modern glass sign.
 g.block(0,7.076,-.255,.615,1.117,.348,'b6a98e')
 fan(g,0,7.076,-.419,.626,.793,'b3a28d',14)
 fan(g,0,7.076,-.443,.469,.673,pale,14)
 fan(g,0,7.076,-.455,.379,.542,'baa994',14)
 fan(g,0,7.255,-.468,.161,.217,'ecdfc3',10)
 fan(g,0,6.95,-.47,.244,.186,'e9dec7',10)
 if(high){
  // Incised bust and ribbon around the escutcheon.
  for(let sign of [-1,1]){
   fan(g,sign*.073,7.277,-.487,.043,.024,'927c68',7)
   oblique(g,[sign*.21,7.136],[sign*.096,6.853],.043,bone,-.491)
   for(let k=0;k<5;k++)fan(g,sign*(.158-.016*k),7.294+k*.034,-.485,.057,.043,'d3c4a5',7)
  }
  fan(g,0,7.221,-.493,.029,.052,'bcaa90',7)
  g.front(0,7.158,-.495,.091,.024,'ab907a')
 }
 if(level){
 titcheArch(g,0,y,2.291,2.371,.369,.309,'efe3cd',20)
 for(let s of [-1,1])for(let t of [-1,1]){
  const u=s*.392,v=7.09+t*.615
  fan(g,u,v,-.48,.159,.154,'eee2c9',9)
  fan(g,u,v,-.491,.093,.097,'8b7a67',8)
  fan(g,u-.035*s,v,-.502,.062,.057,pale,7)
  if(high)for(let i=0;i<5;i++){
   const a=i*2*PI/5+PI/2,b=u+s*.343,h=v-t*.175
   g.quad([[b,h,-.289],[b+.066*cos(a-.71),h+.066*sin(a-.71),-.289],[b+.155*cos(a),h+.155*sin(a),-.299],[b+.066*cos(a+.71),h+.066*sin(a+.71),-.289]],stone)
  }
 }
 var rosetteStart=g.p.length
 rosette(g,0,2.895,-.276,.204)
 if(high)for(let k of [-2,-1,1,2]){
  const u=k*.826
  rosette(g,u,2.9,-.268,.119)
  for(let s of [-1,1])for(let a=0;a<7;a++){
   const q=t=>[u+s*(.139+.197*t),2.894+.093*sin(t*PI*1.7)]
   oblique(g,q(a/7),q((a+1)/7),.028,brass,-.273)
  }
 }
 }
 // Local wall Z is positive into the room. Keep the projecting moulding
 // clear of passing pedestrians while moving sash, doors and pulls together.
 for(let i=begin+2;i<g.p.length;i+=3){
  if(i<stop||(i>=sashStart&&i<sashStop)||(level&&i>=rosetteStart))g.p[i]+=setback
  else if(g.p[i]<0&&g.p[i-1]<5.8)g.p[i]*=.525
 }
}
function titcheFace(g,level,j,n,start){
 const edge=start===-1,high=level===2,west=j===1,w=4*n
 const limestone='ece2cb',shadow='ac9c87',wine='842d39'
 const shift=(west?8:4.5)-start-n/2
 const portal=!edge&&Math.abs(shift)<n/2
 // Alternating tall and short rusticated courses. Stop both joints
 // and backing stone at the opening instead of drawing across the glass.
 const center=shift*4
 function course(y,height,z,color){
  if(!portal||y-height/2>6.15)g.front(0,y,z,w,height,color)
  else for(let sign of [-1,1]){
   const width=w/2-sign*center-2.15
   if(width>0)g.front(center+sign*(2.15+width*.5),y,z,width,height,color)
  }
 }
 course(3.739,7.242,0,'e7deca')
 if(level){
  for(let k=0,y=.759;y<11.28;k++){
   const h=k%2?.322:.556
   course(y,.032,-.016,'968b7b')
   if(high){
    course(y+.031,.026,-.017,'fcf4df')
    const stride=k%2?1:4/3
    for(let x=-w/2+(k%2?.46:.083);x<w/2;x+=stride)
     if(!portal||Math.abs(x-center)>2.17||y>6.17)g.front(x,y+h/2,-.018,.026,h-.029,shadow)
   }
   y+=h
  }
 }
 for(let y of [7.577,11.38,27.5,31.96,33.28]){
  const deep=y>31?1.41:y>25?.85:.326
  if(y>31&&level){
   g.block(0,y-.116,-.31,w+.081,.095,1.276,'af9c83')
   g.block(0,y+.184,-.383,w+.11,.099,1.418,bone)
   for(let i=0;i<n*3;i++)g.block((i+.5)*4/3-w/2,y-.302,-.349,.243,.267,.847,'cfbfa9')
  }
  g.block(0,y,-.11,w+.06,.187,deep,limestone)
  if(level){
   g.block(0,y-.201,-.073,w+.057,.174,deep*.78,shadow)
   g.block(0,y+.141,-.135,w+.07,.081,deep+.074,bone)
   const count=y>25?5:12
   for(let i=0;i<n*count;i++)g.front((i+.5)*4/count-w/2,y-.2,-.09-deep*.39,.46*4/count,.171,limestone)
  }
 }
 for(let i=0;i<n;i++){
  const b=i+start,x=4*i-w/2+2
  for(let f=0;f<4;f++){
   const y=13.57+f*3.91
   sash(g,x,y,2.03,2.944,level,'857c6a')
   if(level){
    g.front(x,y+.87,-.097,2.03,.058,ink)
    g.front(x,y+1.48,-.092,2.12,.123,shadow)
    g.block(x,y-1.477,-.119,2.29,.118,.282,limestone)
   }
  }
  for(let s of [-1,1]){
   const u=x+s*.653
   sash(g,u,29.404,1.112,1.832,level,stone)
   arch(g,u,30.321,1.112,.616,shadow)
  }
  if(level){
   g.block(x,29.56,-.126,.154,1.879,.295,bone)
   g.block(x,30.322,-.133,.312,.124,.331,limestone)
   if(high)rosette(g,x,30.868,-.138,.168)
   for(let y of [28.03,32.57]){
    g.front(x,y,-.019,3.41,.663,'9d9282')
    for(let k=-4;k<=4;k++)g.front(x+k*.383,y,-.057,.144,.651,bone)
   }
  }
  // Second floor relieved round-head windows.
  sash(g,x,8.995,2.007,2.241,level,'797267')
  fan(g,x,10.087,-.071,1.003,1.002,glaze,10,0,PI)
  g.front(x,10.084,-.112,2.014,.086,ink)
  if(level){
   titcheArch(g,x,10.087,1.004,1.222,.131,.032,'d2c0a8',9,.034)
   g.front(x,10.527,-.098,.044,.922,ink)
   if(!(b%2)||edge)for(let y of [7.78,11.586]){
    g.pole(x-1.564,y,-.251,.152,.237,shadow,7,.249)
    g.pole(x-1.564,y+.207,-.251,.261,.047,limestone,7)
   }
  }
  if(!edge&&Math.abs(b-(west?7.5:4))<(west?2:1.5))continue
  const adjacent=!edge&&!west&&Math.abs(b-4)===2
  const shiftShop=adjacent?Math.sign(4-b):0
  titcheDisplay(g,x+shiftShop*1.626,level,mod(2*j+b,3),shiftShop*.76)
 }
 if(portal){
  const o=g.origin
  g.set(shift*4,0)
  titchePortal(g,j,level)
  if(west)for(let s of [-1,1])titcheDisplay(g,s*6.061,level,1,-s*.491)
  g.origin=o
 }
 // Elm has a separate two-faced cabinet. Keep the Main Street sign.
 if(!edge&&j===0&&n>3){
  const x=j===0?-w/2+1.71:w/2-1.71
  for(let y of [10.75,17.87])g.block(x,y,-.153,.253,.165,.35,ink)
  blade(g,x,14.28,"TITCHE'S",wine)
 }
 // B10-X01. Approximate the cover at the east end of Main without
 // enclosing it or bringing the postwar addition into the survey.
 if(!edge&&j===0&&start===7){
  g.block(0,3.993,-1.786,7.612,.194,3.712,'38423b')
  g.block(0,3.993,-3.64,7.643,.29,.096,'726451')
  if(level){
   for(let s of [-1,1])g.cable([s*3.26,5.95,-.008],[s*3.26,4.098,-3.48],.049,ink)
   for(let k=-3;k<=3;k++)g.block(k,3.852,-1.9,.068,.096,3.34,brass)
  }
 }
 // Narrow iron service balcony supported over the west display bays.
 if(west&&!edge&&n>3){
  const u=-(n/2-1.5)*4
  g.block(u,4.135,-.526,7.202,.177,1.175,'494539')
  g.block(u,4.924,-1.014,7.21,.089,.075,ink)
  for(let k=-5;k<=5;k++)g.block(u+k*.713,4.553,-1.014,.042,.728,.049,ink)
  if(level)for(let s of [-1,1]){
   g.block(u+s*3.559,4.926,-.516,.072,.087,1.02,ink)
   g.cable([u+s*3.32,3.21,-.008],[u+s*3.32,4.086,-1.012],.076,ink)
  }
 }
}
// Interpretations of the six trades flanking the entry doors (NR 96000586).
function tradeSeal(g,x,y,k){
 const shadow='988366'
 fan(g,x,y,-.201,.381,.381,bone,20)
 fan(g,x,y,-.212,.337,.337,shadow,20)
 const line=(u,v,w,h,t=.033)=>oblique(g,[x+u,y+v],[x+w,y+h],t,cream,-.23)
 if(k===0){
  fan(g,x,y,-.226,.086,.163,cream,9)
  for(let s of [-1,1]){
   line(0,.088,s*.185,.113,.057);line(s*.185,.113,s*.27,.22)
  }
 }else if(k===1){
  for(let s of [-1,1])line(.179*s,-.204,.029*s,.251)
  for(let j=0;j<3;j++)line(-.17+.039*j,-.19+.137*j,.17-.039*j,-.19+.137*j)
  line(-.12,.16,.12,.16)
 }else if(k===2){
  line(0,-.215,0,.1)
  for(let s of [-1,0,1])fan(g,x+s*.108,y+.145-.097*Math.abs(s),-.238,.11,.103,cream,8)
 }else if(k===3){
  line(0,-.25,0,.241)
  for(let s of [-1,1])for(let i=0;i<4;i++)line(0,-.15+i*.093,s*.114,-.033+i*.087,.043)
 }else if(k===4){
  line(0,-.25,0,.23)
  for(let s of [-1,1])for(let j=0;j<3;j++)line(0,.24-.123*j,s*(.126+.041*j),.071-.108*j,.047)
 }else{
  for(let i=0;i<8;i++)line(.126*cos(i*PI/4),.126*sin(i*PI/4),.238*cos(i*PI/4),.238*sin(i*PI/4),.072)
  fan(g,x,y,-.25,.17,.17,cream);fan(g,x,y,-.26,.089,.089,shadow)
 }
}
// Each building uses its own coordinate system, outward normal along -Z.
const terra='b56d4e',bone='efddbc',buff='d9b17b',oxide='426964',glaze='394958'
function blade(g,x,y,label,bg){
 const o=g.origin,h=1.24*label.length+.42
 g.block(x,y,-1.02,.34,h,1.92,bg)
 for(let s of [-1,1]){
  const v=world(o,x+s*.178,-1.06)
  g.set(v.x,v.z,o.yaw-s*PI/2)
  for(let j=0;j<label.length;j++)g.sign(0,y+h/2-.83-j*1.24,0,1.79,1.24,label[j],cream,bg,'bold 88px Georgia')
  for(let t of [-1,1])g.front(t*.88,y,-.02,.055,h,gold)
 }
 g.origin=o
}
function sash(g,x,y,w,h,detail,trim=bone){
 g.front(x,y,-.061,w,h,glaze)
 if(detail){
  g.front(x,y+h*.17,-.092,w,.061,trim)
  g.front(x,y,-.092,.059,h,trim)
  g.front(x,y-h/2,-.1,w+.16,.12,trim)
 }
}
function arch(g,x,y,w,r,trim=bone){
 fan(g,x,y,-.073,w*.5+.17,r+.17,trim,10,0,PI)
 fan(g,x,y,-.092,w*.5,r,glaze,10,0,PI)
 for(let i=1;i<6;i++)oblique(g,[x,y],[x+cos(i*PI/6)*w/2,y+sin(i*PI/6)*r],.053,trim,-.107)
 g.front(x,y,-.12,w+.16,.091,trim)
}
function door(g,x,w,trim){
 g.front(x,1.88,-.156,w,3.44,ink)
 for(let s of [-1,1]){
  let q=x+s*w*.244
  g.front(q,1.64,-.171,.457*w,2.87,trim)
  g.front(q,1.87,-.18,.394*w,2.21,glaze)
  g.front(x+s*.136,1.52,-.19,.065,.6,gold)
 }
 g.front(x,3.32,-.17,w-.16,.39,'bf9564')
}
const surveyNames={'B4-P01':'E. M. KAHN & CO.','B4-P02':'E. M. KAHN & CO.','B4-P04':'PRINTING','B4-P05':'STUDIO','B4-P06':'BANK','B4-P07':'HOTEL MAURICE','B5-P07':'HATS','B5-P21':'RESTAURANT','C4-P08':'LORCH','C4-P09':'HATS','C4-P12':'FOX COFFEY','C5-P01':'FIDELITY','C5-P02':'FIDELITY','C5-P08':'ST. GEORGE','C5-P09':'WHITMORE HOTEL','C6-P01':'RIO GRANDE NATIONAL','C6-P07':'CHAMBER OF COMMERCE','C7-P01':'HOTEL SOUTHLAND'}
function lantern(g,x,y,z,r,c){
 g.pole(x,y,z,r*.85,r*.98,bone,12)
 for(let i=0;i<12;i++){
  let a=i*PI/6
  g.pole(x+r*.84*cos(a),y,z+r*.84*sin(a),r*.075,r,stone,6)
 }
 for(let j=0;j<5;j++)g.pole(x,y+r*(1+j*.2),z,r*cos(j*PI/10),r*.21,c,12,r*cos((j+1)*PI/10))
 g.pole(x,y+1.93*r,z,.13,1.43,brass)
}

// Shared structural bays. Style, wall returns, entrance face and floor count
// are selected separately for each mass. Rear party walls stay blank.
function masonry(g,close,x,z,w,d,n,h,color,kind,title='',face=0,omit=-1,base=0){
 g.set()
 g.block(x,base+h*.5,z,w,h,d,color)
 const deco=kind==='deco',gothic=kind==='gothic',mill=kind==='mill',arcade=kind==='arcade',hotel=kind==='hotel',ice=kind==='cold'
 const trim=gothic?china:mill?stone:deco?buff:bone
 if(!deco){
  g.block(x,base+h-.28,z,w+.73,.34,d+.73,trim)
  g.block(x,base+h-.722,z,w+.36,.21,d+.36,stone)
 }
 elevations(g,x,z,w,d,(span,j)=>{
  if(j===omit)return
  const ground=base?0:Math.min(h*.5,4.9),step=(h-ground)/(n-(base?0:1))
  const bays=Math.max(2,Math.round(span/(mill?5.7:arcade?4.6:hotel?2.83:3.49))),bw=span/bays
  const front=face===j,archway=arcade&&front,det=close&&(front||!mill)
  const rail=deco||gothic||arcade
  if(!base){
    g.front(0,4.68,-.105,span,.36,trim)
    g.front(0,.51,-.107,span,.71,stone)
  }
  for(let k=0;k<bays;k++){
   const t=bw*(k+.5-bays/2),x=t-bw/2
   let start=archway?4:base?0:1
   if(!base){
    if(mill||ice){
     g.front(t,2.42,-.08,bw*.82,3.65,ebony)
     if(close){
      for(let m=0;m<6;m++)g.front(t,1+m*.51,-.118,bw*.783,.427,'665952')
      g.block(t,.608,-.48,bw*.92,.55,.98,'90795f')
     }
    }else{
     sash(g,t,2.192,bw*.826,3.952,det,brass)
     if(det&&k%3===1)door(g,t,bw*.56,brass)
    }
   }
   if(ice&&k>0&&k<bays-1)continue
   if(archway){
     sash(g,t,8.09,bw*.71,7.11,det,oxide)
     arch(g,t,11.6,bw*.71,2.13)
     for(let r=0;r<3;r++)g.front(t,5+r*3.07,-.1,bw*.82,.64,oxide)
   }
   if(rail){
    let y=base+ground
    g.front(t,(base+h+y)/2,-.032,bw*.768,h-ground-.93,arcade?oxide:deco?'644639':'ae8c68')
    let crown=gothic?1.4+Number(k%3===0)*1.54:deco?.48+Number(k%3===0)*.96:0
    g.block(x+.15,base+(h+crown)/2,-.093,.35,h+crown,.47,gothic?china:color)
    if(gothic)g.pole(x+.15,h+crown,-.145,.345,1.35,stone,4,.037)
    if(close){
     g.front(x+.15,base+h*.52,-.343,.092,h*.9,trim)
     for(let s of [-1,1])g.front(t+s*bw*.394,base+h*.52,-.11,.085,h*.928,trim)
    }
   }
   for(let f=start;f<n;f++){
    const y=base+ground+step*(f-(base?0:1)+.47)
    const wide=bw*(mill?.81:rail?.64:hotel?.51:.59),high=step*(mill?.52:.624)
    sash(g,t,y,wide,high,det&&(f<6||f>=n-2),mill?ink:gothic?bone:stone)
    if(f===n-1&&(hotel||gothic||arcade||kind==='roman'))arch(g,t,y+.28*step,wide,.52,trim)
    if(mill&&close)for(let s of [-1,1])g.front(t+s*wide*.25,y,-.11,.067,high,ink)
    if(gothic&&front&&det&&f%3===1)g.front(t,y-step*.401,-.136,bw*.727,.18,bone)
   }
   if(close&&!rail&&!mill&&!ice)g.block(t,h-.921,-.143,.4,.45,.43,trim)
  }
  if(front&&title){
   const wide=Math.min(span*.92,Math.max(9,title.length*.863)),bg=hotel?claret:deco?ink:oxide
   if(close)for(let i of [-1,0,1])door(g,i*2.23,2.16,brass)
   g.block(0,4.028,-.81,wide,.38,1.773,bg)
   g.sign(0,4.1,-1.71,wide,1.014,title,cream,bg)
   g.front(0,4.598,-1.727,wide,.052,brass)
   if(hotel)blade(g,span*.37,12.6,'HOTEL',claret)
  }
 })
}
function county(g,close){
 masonry(g,close,-60,116,31,32,5,22,'b09078','roman','CRIMINAL COURTS',0)
 masonry(g,close,-28,132,31.75,64,6,24.84,'d1bd9f','civic','COUNTY RECORDS',3)
 masonry(g,close,-60,150,30.8,27,3,14,'a88d74','civic')
 g.set(-60,100)
 for(let i=-3;i<=3;i++){
   g.pole(i*3.116,4.91,-.412,.434,12.76,bone,10,.341)
   for(let y of [5.13,17.69])g.block(i*3.116,y,-.422,1.03,.47,1.05,bone)
 }
 g.block(0,18.28,-.288,21.2,.82,1.61,stone)
 g.set()
}
function oldRed(g,close){
 const red='a84229',pinkStone='d89069',slate='3c4b54'
 masonry(g,close,-44,44,40,46,4,21.9,red,'roman')
 // Hipped roof and corner towers. No central clock in the study period.
 const ring=[[-65,22,20],[-23,22,20],[-23,22,68],[-65,22,68]]
 for(let i=0;i<4;i++){
   const q=ring[i],r=ring[(i+1)%4],ridge=p=>[-44,31,44+Math.sign(p[2]-44)*8]
   g.quad([q,r,ridge(r),ridge(q)],slate,.75+.1*i)
   g.pole(q[0],0,q[2],4.287,23.32,red,16)
   for(let y of [1.4,5.14,10.6,16.21,21.5,23.31])g.pole(q[0],y,q[2],4.44,.36,y>20?pinkStone:'877c73',16)
   for(let k=0;k<12;k++){
    const a=k*PI/6
    g.set(q[0]-sin(a)*4.18,q[2]-cos(a)*4.18,a)
    for(let f=0;f<4;f++){
      sash(g,0,3.14+f*5.3,1.21,2.74,close,pinkStone)
      if(f===3||close)arch(g,0,4.49+f*5.3,1.21,.62,pinkStone)
    }
   }
   g.set()
   g.pole(q[0],23.66,q[2],4.74,1.85,slate,16,3.45)
   g.pole(q[0],25.51,q[2],3.45,9.14,slate,16,.05)
   g.pole(q[0],34.65,q[2],.108,1.36,brass)
 }
 elevations(g,-44,44,40,46,(w,j)=>{
  g.block(0,10.9,-1.83,15,21.8,4.39,red)
  g.quad([[-7.5,21.8,-4.02],[7.5,21.8,-4.02],[0,30,-4.02],[0,30,-4.02]],red)
  const prev=g.origin,p=world(prev,0,-4.03)
  g.set(p.x,p.z,prev.yaw)
  for(let s of [-1,1])oblique(g,[s*7.85,21.52],[0,30.2],.55,slate,-.16)
  rosette(g,0,24.6,-.11,1.44)
  for(let y of [1.6,6.36,11.56,16.36,21.55])g.block(0,y,0,15.11,.35,.346,pinkStone)
  if(close)for(let m=1;m<40;m++)g.front(0,.54*m,-.012,14.96,.047,'773a30')
  for(let k=-1;k<=1;k++){
   for(let y of [8.42,13.38,18.31]){
    sash(g,k*4.47,y,2.5,2.46,close,pinkStone)
    arch(g,k*4.47,y+1.22,2.5,1.14,pinkStone)
   }
   arch(g,k*4.44,3.55,3.7,1.95,stone);door(g,k*4.44,3.67,terra)
   g.pole(k*4.44-2.14,.13,-.2,.285,3.51,'867569')
  }
  g.sign(0,6.21,-.25,12.4,.779,'DALLAS COUNTY',bone,'833a28')
 })
}
function hallColumns(g,close){
 for(let i=0;i<14;i++)g.block(0,.16+i*.148,-5.46+i*.302,27,.22,1.02,stone)
 for(let i=-6;i<=6;i++){
  for(let m=0;m<4;m++)sash(g,i*4,4.53+m*4.45,2.58,2.986,close,brass)
  if(Math.abs(i)<=1){g.front(i*4,4.02,-.169,3.23,3.61,brass);g.front(i*4,4.16,-.18,3,2.83,ink);g.front(i*4,4.16,-.19,.108,2.83,brass)}
 }
 for(let x of [-13,-9.5,-6,-2.5,2.5,6,9.5,13]){
   g.pole(x,2.03,-2.18,.838,15.53,bone,12,.656)
   for(let y of [2.12,2.58,17.24,17.78])g.pole(x,y,-2.18,.984,.47,stone,12)
 }
 for(let y of [2.18,6.58,11.02,15.48,22.91])g.block(0,y,-.135,54,.194,.406,stone)
 for(let s of [-1,1])for(let i=0;i<3;i++)for(let j=1;j<4;j++)g.block(s*(16+i*4),2.95+j*4.451,-.166,2.99,.22,.403,bone)
 g.block(0,19.24,-1.71,29.62,2.77,3.47,bone)
 g.sign(0,19.33,-3.46,18,1.41,'MUNICIPAL BUILDING','715039',bone)
 for(let x=-14;x<=14;x++)g.block(x,20.7,-3.28,.48,.51,.619,stone)
 g.block(0,21.15,-1.6,30.4,.474,4.62,bone)
 g.set()
}
function freightFour(g,close){
 const p=[[632,-252],[673,-252],[689,-197],[628,-189]]
 roofOutline(g,p,29.35)
 for(let i=0;i<4;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%4],w=Math.hypot(u-x,v-z),n=i===0?6:9
  g.set((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
  g.front(0,14.675,0,w,29.35,i%2?'bd9667':'d9b888')
  for(let j=0;j<n;j++){
   let t=w*((j+.5)/n-.5)
   g.block(t-w/n/2,14.72,-.073,.62,29.44,.36,buff)
   for(let k=1;k<8;k++){
    sash(g,t,3.347+3.359*k,w/n-.97,1.93,close,ink)
    if(close)for(let m of [-2,-1,1,2])g.front(t+m*(w/n-.97)/6,3.347+3.359*k,-.11,.055,1.93,ink)
   }
   g.front(t,2.41,-.074,w/n-1.12,3.56,i===0&&j>=4?ink:'806049')
   g.block(t,.637,-.614,w/n-.64,.88,1.29,stone)
  }
  g.block(0,28.96,0,w,.547,.548,bone)
  if(!i)g.sign(-6.22,4.54,-.337,15,.96,'SANTA FE   Ã¢â‚¬Â¢   No. 4',cream,ink)
  g.set()
 }
}
function* heritage(g,a,b,close){
 const key=a+'/'+b
 const mass=(...args)=>masonry(g,close,...args)
 switch(key){
  case '-1/2':
   mass(-52,212,48,48,7,29.7,'9f5337','mill','501  ELM')
   g.block(-52,5.384,187.97,48.61,.44,.873,stone)
   g.block(-52,28.46,212,49.13,.68,49.13,'86462f')
   roofTank(g,-65,215,29.7)
   break
  case '-1/1':county(g,close);break
  case '-1/0':oldRed(g,close);break
  case '5/-1':
   mass(484,-27.2,62,30.4,20,76,'c6986b','arcade','SANTA  FE',2,0)
   yield null
   mass(484,-59.3,62,33.42,10,39.97,'b88352','mill','',0,2)
   g.block(484,76.48,-27.2,56,1.24,27,stone)
   for(let s of [-1,1]){
    g.block(484+s*27,77,-27,7,2.61,28,buff)
    g.pole(484+s*27,78.14,-16,4.75,3.8,terra,4,.3)
   }
   break
  case '5/-2':
   mass(484,-132,62,64,10,40.7,'a46747','mill','SANTA FE   Ã¢â‚¬Â¢   No. 2',2)
   g.block(462,41.54,-144,13,2.38,19,terra);roofTank(g,471,-123,40.7);break
  case '5/-3':
   mass(484,-220,56,59,8,31.4,'ae7757','cold','COLD STORAGE',2)
   g.block(484,33,-224,17,3.4,16,'a66e51')
   for(let k=-2;k<=2;k++)g.pole(484+k*2.4,34.7,-223,.551,1.68,ink)
   break
  case '7/-3':freightFour(g,close);break
  case '8/-1':
   mass(732,-44,32,64,18,68.3,'bf8964','hotel','THE  BAKER',2)
   for(let y of [5.34,12.04,55.76,66.9])g.block(732,y,-44,32.94,.44,64.86,bone)
   g.block(732,69.133,-41,22,2.76,32,stone)
   for(let k=0;k<5;k++)g.pole(715.44,.15,-14.4-k*3.45,.24,4.33,stone,8)
   g.block(715.59,4.49,-21.17,1.83,.26,17,stone)
   yield null
   mass(764.12,-44,31.76,64,3,14,'c9a078','deco','DALLAS POWER & LIGHT',2)
   mass(764.12,-61,29.77,29.93,12,43.6,'be9257','deco','',0,-1,14)
   mass(764.12,-61,24.04,24.12,3,10.49,'c19959','deco','',0,-1,57.6)
   mass(764.12,-61,15,17,2,7.7,'cba258','deco','',0,-1,68.09)
   g.set(764.12,-12,PI)
   for(let x of [-13,-8,-3,3,8,13])g.block(x,7.14,-.43,.963,14.27,.92,buff)
   g.set()
   break
  case '8/-2':
   mass(741,-132,50,59,5,22.07,'bc8662','deco','SOUTHWESTERN BELL',1)
   mass(737,-132,40,33,13,47.1,'b58557','deco','',1,-1,22.07)
   mass(737,-132,31,25,3,11,'c49468','deco','',1,-1,69.17)
   g.block(737,82.17,-132,16,4.61,16,'b38965')
   for(let k of [-1,1])g.block(737+11.61*k,81.71,-132,3.41,3.21,24,stone)
   break
  case '9/-2':
   mass(836,-113,64,26,8,33.385,'a65638','roman','INTERURBAN BUILDING',2)
   g.set(836,-100,PI)
   g.block(0,3.72,-.82,62,.22,1.91,oxide)
   for(let i=-9;i<=9;i++)g.cable([i*3.16,5.19,0],[i*3.16,3.84,-1.74],.046,ink)
   g.set()
   for(let t of [-1,0,1]){
    const x=836+t*19.86
    for(let s of [-1,1]){
     for(let k=0;k<5;k++)g.pole(x+s*8.63,.16,-130.2-7.71*k,.177,5.02,ink,6)
     g.quad([[x+s*9.91,5,-126],[x+s*9.91,5,-163],[x,7,-163],[x,7,-126]],'536162')
    }
    g.block(x,2.4,-145,15,4.8,32,'734e3a')
    g.front(x,2.29,-161.038,13,4.1,ink)
   }
   break
  default:return false
 }
 return true
}

