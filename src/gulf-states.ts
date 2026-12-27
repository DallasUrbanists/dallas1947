// Gulf States Building • Main at North Akard. Survey D08, sheet 4.
// A single structure with three roof zones. X02 and X03 are overhead
// projections at the lobby. They never become occupied ground polygons.
function gulfPart(id){return /^B7E-(P09|P10|P11|X02|X03)$/.test(id)}
function* buildGulf(level){
 const era=1947
 const {hi,mid,stone,pale,edge,sand,deep,iron,bronze,patina,slate,gold,shade,glass,night,
  sin,cos,PI,mark,rings,wall,pos,face,rect,trim,line,loop,lathe,course,blank,title,finish}=
  landmarkMesh(level,SECTIONS.B7E,gulfPart,[8800,39000,119000][level])
 const A=rings.P09.p,B=rings.P10.p,C=rings.P11.p
 const base=.15,h1=4.71,h2=8.02,h3=11.58
 const buff='ac7952',buff2='bd9268',rust='946543',blond='cfab7a',ochre='ad855f'
 const metal='353633',trimcoat='524b40',brass='a3834e',cream='eedbbe',enamel='314844'
 const ash='a69a85',marble='847362',paving='c6b7a4',plum='593131',cloth='31514d',shadow='25201c'
 const hash=(a,b)=>((a+1)*15823^(b+2)*29779)>>>0
 const text=(s,x,y,d,w,h,c=cream)=>title(s,x,y,d,w,h,c,{V:'003660',W:'0006336660',J:'10606035560605',1:'12303036 1656',0:'100105165665615010',9:'06616010011363'})
 // Every wall runs left to right as seen from outside the property.
 const fronts=[[A[0],A[1],3,0,50.292],[A[1],A[2],3,3,50.292],
  [B[1],B[2],2,6,53.34],[C[5],C[7],2,8,56.388],[C[0],C[2],1,10,56.388]]
 mark('01  Three registered roof zones')
 function roof(id,edges){
  const {p,t,h}=rings[id]
  for(let i=0;i<t.length;i+=6){
   const q=j=>{const a=metres({x:t[i+j],z:t[i+j+1]});return [a.x,h,a.z]}
   face(q(0),q(2),q(4),null,'736c61')
  }
  for(let [i,j,bottom] of edges){
   let w=wall(p[i],p[j])
   rect(w*.5,(bottom+h)/2,0,w,h-bottom,buff,.99,-2)
   trim(w*.5,h+.071,.103,w+.015,.146,.288,edge)
   rect(w*.5,h-.148,.008,w,.282,rust,.76)
  }
 }
 roof('P09',[[0,1,h1],[1,2,h1],[3,0,0]])
 roof('P10',[[0,1,50.292],[1,2,h1],[3,0,0]])
 roof('P11',[[4,5,53.34],[5,7,h1],[7,0,0],[0,2,h1],[2,3,0],[3,4,0]])
 // The stepped profiles are independent of the fenestration on the two
 // principal fronts. A closed back return and a quieter party wall remain.
 const panes=['435159','38444a','4b5352','414d50','374044','485355']
 const blinds=['b3a383','a69a80','9f8767','9c8977','8e8170']
 function sash(x,y,w,h,idx,fl,service=false){
  const seed=hash(idx,fl),k=.84+(seed%16)*.014
  rect(x,y,.015,w+.18,h+.18,shadow)
  rect(x,y,.036,w,h,panes[seed%6],k,-3)
  if(!mid){
   if(!service)rect(x,y-h/2-.091,.049,w+.22,.107,blond)
   return
  }
  if(seed%11<6){
   const e=h*(.13+.103*((seed>>2)%7))
   rect(x,y+h/2-e/2,.043,w-.027,e,blinds[(seed>>1)%5],.93)
  }
  rect(x,y+.045,.06,w,.051,metal)
  for(let a of [-1,1]){
   if(hi&&!service)trim(x+a*(w/2+.062),y,.143,.113,h+.113,.153,buff2,.9)
   else rect(x+a*(w/2+.04),y,.073,.069,h+.122,trimcoat)
  }
  if(hi&&!service){
   trim(x,y+h/2+.086,.155,w+.227,.143,.16,rust,.92)
   trim(x,y-h/2-.104,.238,w+.302,.128,.245,blond)
   rect(x,y+h/2-.062,.052,w,.117,night,.81)
   rect(x,y+.016,.074,w,.019,ash)
  }else rect(x,y-h/2-.113,.082,w+.219,.107,blond)
 }
 function back(P,Q,count,first,last){
  const W=wall(P,Q)
  for(let i=0;i<count;i++)for(let f=first;f<=last;f++){
   const y=13.182+(f-4)*2.875
   sash((i+.5)*W/count,y,.914,1.727,i+31,f,true)
  }
 }
 mark('02  Alley and adjoining walls')
 back(C[2],C[3],5,1,18)
 back(C[3],C[4],3,8,18)
 back(B[3],B[0],3,7,17)
 back(A[3],A[0],5,6,16)
 // Small-scale masonry at the top, restrained below. The early views show
 // the strong paired verticals. Detail inside the crown is interpretive.
 function highBays(P,Q,n,off,H){
  const W=wall(P,Q),u=W/n,floors=Math.round((H-50.292)/3.048)+16
  for(let i=0;i<=n;i++){
   const x=i*u+(i===0?.125:i===n?-.125:0),w=i===0||i===n?.254:.432
   trim(x,(h3+H)/2,.167,w,H-h3,.183,buff2,.97)
   if(mid){
    trim(x,(h3+H)/2,.209,w*.52,H-h3,.069,ochre)
    if(hi)for(let s of [-1,1])rect(x+s*w*.32,(H+h3)/2,.216,.042,H-h3,blond,.94)
   }
   trim(x,H-.546,.279,w+.065,1.36,.31,buff2)
   if(mid)for(let a of [-1,1])trim(x+a*w*.226,H-.35,.313,.06,1.044,.051,blond)
  }
  for(let i=0;i<n;i++){
   const x=u*(i+.5),pane=(u-.98)*.5,dx=(u-.632)*.25
   for(let j=4;j<=floors;j++){
    const y=13.182+(j-4)*2.875
    for(let k of [-1,1])sash(x+k*dx,y,pane,1.791,2*(i+off)+k,j)
    if(mid){
     rect(x,y,.15,.207,2.12,buff2)
     rect(x,y+1.252,.044,u-.54,.37,ochre,1,-2)
     if(hi){
      for(let a of [-1,1])rect(x+a*dx,y+1.232,.06,pane*.92,.165,buff2,.97,-2)
      rect(x,y+1.484,.084,u-.61,.041,rust)
     }
    }
   }
   for(let s of [-1,1]){
    const a=x+s*dx
    if(mid){
     loop(a,H-.906,.185,pane*.49,.506,.107,blond,0,PI,hi?12:6,.134)
     for(let j of [-1,0,1])trim(a+j*.198,H-.33+.072*(1-Math.abs(j)),.243,.083,.414,.125,buff2)
    }
   }
   trim(x,H-.022,.204,u-.243,.245,.215,blond)
  }
 }
 mark('03  Paired windows and stepped crown')
 for(const q of fronts){highBays(...q);if(q[3]===3)yield}
 yield
 // Cast circular openwork. Each bronze spoke sits over a dark seat, with
 // a modeled return lip, two rings, faceted petals and a central boss.
 function grille(x,y){
  const R=.247
  loop(x,y,.225,R,R,0,shadow,0,2*PI,hi?32:mid?16:8)
  if(!mid)return
  loop(x,y,.26,R,R,.031,brass,0,2*PI,hi?32:16,.047)
  if(hi)loop(x,y,.269,.2,.2,.012,trimcoat,0,2*PI,24,.031)
  const n=hi?10:8
  for(let i=0;i<n;i++){
   let a=2*PI*i/n
   const r=(w,t,d)=>pos(x+w*cos(a)-t*sin(a),y+w*sin(a)+t*cos(a),d)
   if(hi){
    const p=[r(.038,0,.258),r(.141,.049,.268),r(.19,0,.259),r(.141,-.049,.268)],m=r(.121,0,.292)
    for(let j=0;j<4;j++)face(p[j],p[(j+1)%4],m,null,brass,[.69,1.17,1,.84][j])
    face(r(.166,-.009,.255),r(.166,.009,.255),r(.222,.009,.255),r(.222,-.009,.255),brass)
   }else line(x+.04*cos(a),y+.04*sin(a),x+.207*cos(a),y+.207*sin(a),.277,.024,brass)
  }
  if(hi)for(let j=0;j<24;j++){
   const a=j*PI/12
   line(x+.199*cos(a),y+.199*sin(a),x+.218*cos(a),y+.218*sin(a),.273,.011,edge)
  }
  loop(x,y,.287,.054,.054,0,gold,0,2*PI,hi?12:8)
 }
 function lamp(x,y){
  if(!mid){rect(x,y,.223,.118,.416,brass);return}
  trim(x,y,.253,.112,.696,.153,metal)
  trim(x,y,.357,.072,.31,.146,brass)
  if(hi){
   lathe(x,y-.343,.405,[[0,.054],[.04,.128],[.099,.106],[.099,.095]],metal,8)
   lathe(x,y-.343,.405,[[0,.054],[-.016,0]],brass,8)
   lathe(x,y-.244,.405,[[0,.095],[.514,.095]],cream,8)
   lathe(x,y+.27,.405,[[0,.095],[0,.118],[.056,.137],[.103,.042],[.128,0]],metal,8)
   for(let s of [-1,1])trim(x+.071*s,y+.02,.48,.013,.517,.02,metal)
   for(let f of [-.116,.136])trim(x,y+f,.506,.204,.014,.026,brass)
  }else trim(x,y,.418,.154,.427,.194,cream)
 }
 function rosette(x,y,d,r){
  loop(x,y,d,r,r,.026,edge,0,2*PI,hi?18:8,.035)
  if(hi)for(let j=0;j<8;j++){
   const a=PI*j/4
   let p=(u,v,h)=>pos(x+r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a)),d+h)
   face(p(.07,0,.018),p(.569,.158,0),p(.829,0,.002),null,pale)
   face(p(.07,0,.018),p(.569,-.158,0),p(.829,0,.002),null,edge)
  }
 }
 function pier(x,w){
  trim(x,h1/2,.136,w,h1,.194,stone)
  trim(x,.288,.174,w+.065,.576,.216,marble)
  trim(x,.607,.185,w+.074,.067,.168,edge)
  if(mid){
   for(let a of [-1,1]){
    trim(x+a*(w/2-.035),2.077,.177,.06,2.876,.061,edge)
    if(hi)rect(x+a*(w/2-.04),2.077,.181,.02,2.854,pale)
   }
   for(let j=1;j<=5;j++)rect(x,.65+j*.502,.187,w,.014,marble)
   trim(x,3.572,.197,w+.035,.167,.228,edge)
   trim(x,3.673,.226,w+.105,.06,.271,pale)
  }
  if(era!==1947){
   grille(x,4.136)
   lamp(x,3.217)
  }else{
   // The early cornice reads as a dark bracket under a projecting shelf.
   if(hi)for(let a of [-1,1]){
    trim(x+a*.094,4.196,.199,.054,.112,.091,sand)
    trim(x+a*.093,4.14,.209,.064,.037,.106,edge)
   }
   trim(x,4.409,.249,.393,.181,.164,sand)
   trim(x,4.533,.294,.469,.089,.212,edge)
   if(mid){
    trim(x,4.288,.211,.222,.134,.102,bronze)
    rosette(x,4.372,.271,.103)
    if(hi)for(let a of [-1,1])trim(x+a*.151,4.349,.269,.043,.202,.154,deep)
   }
  }
  const roof=h3-.013
  trim(x,(roof+h1)/2,.198,w-.083,roof-h1,.233,buff2)
  if(mid){
   for(let a of [-1,1]){
    trim(x+a*(w/2-.097),8.065,.254,.093,6.659,.116,stone)
    if(hi){
     trim(x+a*(w/2-.165),8.025,.231,.041,6.579,.088,blond)
     for(let j=0;j<12;j++)rect(x+a*(w/2-.097),4.945+j*.554,.258,.088,.013,marble)
    }
   }
   trim(x,11.186,.274,w-.049,.399,.286,sand)
   trim(x,11.431,.314,w+.009,.095,.319,stone)
   if(hi){
    rosette(x,11.192,.306,.128)
    for(let j of [-1,0,1])trim(x+j*.05,8.065,.223,.013,5.961,.03,ochre)
   }
  }
 }
 function studio(x,w,i){
  for(let k=0;k<2;k++){
   const bot=k?8.312:4.864,top=k?10.757:7.738,H=top-bot,c=(top+bot)/2
   rect(x,c,.025,w,H,shadow)
   rect(x,c,.043,w-.07,H-.078,glass,.88+(hash(k,i)%13)*.015)
   for(let a of [-1,1]){
    trim(x+a*(w*.5-.049),c,.126,.096,H,.138,metal)
    if(mid)trim(x+a*w*.274,c,.119,.077,H,.098,metal)
   }
   for(let h of [bot+.033,top-.041,top-.533])trim(x,h,.133,w,.076,.126,trimcoat)
   if(mid){
    for(let a of [-1,1]){
     trim(x+a*(w*.5+.009),c,.232,.083,H,.231,edge)
     rect(x+a*w*.274,c,.125,.022,H-.06,brass)
     if(hi){
      rect(x+a*(w*.5-.098),c,.133,.022,H,brass)
      rect(x+a*w*.394,top-.281,.082,w*.136,.345,slate)
      rect(x+a*w*.394,bot+.25,.059,w*.135,.202,'8e7763')
      trim(x+a*w*.274,top-.541,.16,.106,.139,.077,brass)
     }
    }
    if(hi)for(let j=0;j<5;j++)rect(x+(.212-j*.106)*w,top-.26,.069,.018,.384,trimcoat)
    if((hash(i,k)%4===2)||era!==1947)rect(x,c+.13,.058,w*.49,1.43,era===1947?'ae9a75':'849293',.83)
   }
  }
  trim(x,h2,.122,w,.566,.155,metal)
  trim(x,11.174,.147,w,.842,.171,sand)
  if(mid){
   for(let y of [7.803,8.247])trim(x,y,.182,w,.061,.176,patina)
   trim(x,10.794,.264,w+.114,.127,.27,edge)
   trim(x,11.49,.231,w+.135,.083,.25,pale)
   for(let j of [-1,0,1]){
    const a=x+j*w*.309
    rect(a,h2,.139,w*.291,.322,bronze,.83)
    for(let s of [-1,1])line(a+s*w*.131,7.878,a+s*w*.131,8.164,.156,.018,brass)
    if(hi){
     for(let s of [-1,1])rect(a,h2+.139*s,.16,w*.259,.018,brass,.82)
     if(j===0){
      loop(a,h2,.193,.118,.118,.025,brass,0,PI*2,16,.034)
      for(let s of [-1,1])for(let q of [-1,1])line(a,h2+q*.092,a+s*.089,h2,.201,.021,brass)
     }else{
      for(let m=-3;m<=3;m++)line(a+m*.061-.056,h2-.084,a+m*.061+.056,h2+.096,.162,.017,patina,1.26)
     }
    }
   }
   for(let j of [-1,1]){
    const a=x+j*w*.259
    loop(a,11.064,.168,.227,.202,.039,edge,0,PI,hi?14:7,.036)
    if(hi){
     for(let v of [-1,1])line(a+v*.21,11.069,a+v*.32,11.19,.173,.025,edge)
     for(let r=0;r<5;r++)line(a,11.058,a+cos(.351+.601*r)*.144,11.058+sin(.351+.601*r)*.125,.174,.021,pale)
    }
   }
  }
 }
 function merchandise(x,w,i){
  if(!mid||w<.38)return
  rect(x,1.16,.032,w-.02,1.126,'53463a')
  for(let j=0;j<2;j++){
   const s=.731+j*.463
   trim(x,s,.075,w,.043,.054,bronze)
   if(hi){
    const n=Math.min(9,Math.floor(w/.238))
    for(let k=0;k<n;k++){
     const u=x+w*((k+.5)/n-.5),seed=hash(i+k,j),h=.131+.03*(seed%6)
     const col=[cream,ash,'925431','617365','9b806a','af9b72'][seed%6]
     trim(u,s+.027+h/2,.062,Math.min(.154,w/n*.72),h,.028,col)
     rect(u,s+.027+h*.52,.067,.101,h*.37,seed%2?plum:blond)
     if(seed%2===1)rect(u,s+.063+h,.056,.07,.071,bronze)
    }
   }else rect(x,s+.153,.043,w*.78,.219,ash,.83)
  }
 }
 function display(x,w,i){
  if(w<=.05)return
  trim(x,.311,.102,w,.622,.235,marble)
  trim(x,.608,.164,w,.085,.239,sand)
  rect(x,1.794,.014,w,2.336,glass,.71,-3)
  if(era===1947)merchandise(x,w,i)
  if(mid){
   for(let a of [-1,1])trim(x+a*(w/2-.018),1.793,.127,.036,2.356,.169,metal)
   if(w>1.4){
    const n=era===1947?3:2
    for(let m=1;m<n;m++){
     const q=x+w*(m/n-.5)
     trim(q,1.805,.101,.046,2.345,.112,trimcoat)
     if(hi)rect(q,1.805,.107,.014,2.344,brass)
    }
   }
   trim(x,2.886,.132,w,.086,.166,bronze)
   if(hi){
    rect(x,.51,.108,w,.014,shadow)
    rect(x,.312,.108,w*.907,.225,'6f6255')
    rect(x,.312,.111,w*.875,.19,marble)
    rect(x,.703,.11,w,.044,brass)
    if(era!==1947){
     trim(x,1.127,.203,w,.047,.079,trimcoat)
     trim(x,.641,.173,w,.033,.181,metal)
    }
   }
  }
 }
 // Interrupt every stone plinth. Door pockets have floor, soffit,
 // independent reveals, glass sidelights and hardware behind the wall line.
 function door(x,w,f,exclusive){
  const H=2.773,r=w*.5
  face(pos(x-r,base,-f),pos(x+r,base,-f),pos(x+r,base,.061),pos(x-r,base,.061),paving)
  face(pos(x-r,H,.074),pos(x+r,H,.074),pos(x+r,H,-f),pos(x-r,H,-f),shadow)
  rect(x,(H+base)/2,-f,w,H-base,metal)
  trim(x,2.85,.091,w,.162,f+.1,trimcoat)
  for(let a of [-1,1]){
   const q=x+a*r,dx=x+a*r*.5
   face(pos(q,base,.066),pos(q,base,-f),pos(q,H,-f),pos(q,H,.066),exclusive?sand:bronze,a===1?.87:.76)
   trim(q,1.463,.135,.122,2.64,.179,exclusive?brass:trimcoat)
   rect(dx,1.595,.019-f,r-.132,2.036,'33434a',.86,-3)
   if(mid){
    trim(dx,.376,.028-f,r-.094,.344,.026,bronze)
    for(let s of [-1,1])trim(dx+s*(r*.5-.05),1.49,.053-f,.044,2.563,.047,brass)
    trim(dx,2.607,.046-f,r-.07,.061,.064,brass)
    trim(dx,1.061,.051-f,r-.082,.058,.077,brass)
    trim(x+.137*a,1.24,.158-f,.032,.426,.043,gold)
    if(hi){
     for(let j of [.989,1.443])trim(x+.137*a,j,.157-f,.036,.038,.126,brass)
     trim(dx,.373,.041-f,r-.157,.245,.02,trimcoat)
     for(let j=0;j<6;j++)trim(q+a*.022,.299+.412*j,.095,.163,.024,.12,brass)
     for(let j=1;j<=3;j++){
      let d=-j*f/4
      face(pos(q-a*.006,base,d),pos(q-a*.006,H,d),pos(q-a*.006,H,d-.032),pos(q-a*.006,base,d-.032),brass)
     }
    }
   }
  }
 }
 function arch(x,w){
  // Main's western historic bay. Fill only the two spandrels around
  // the arch. Three concentric reveals continue back into the soffit.
  const r=w*.457,y=2.46,v=1.468,N=hi?28:mid?16:8
  rect(x,3.487,-.041,w,1.414,night)
  for(let a of [-1,1]){
   const rw=w*.5-r
   rect(x+a*(r+rw*.5),(4.184+y)/2,.128,rw,4.184-y,stone)
  }
  for(let k=0;k<N;k++){
   let a=PI*k/N,b=PI*(k+1)/N
   let p=(a,d)=>pos(x+r*cos(a),y+v*sin(a),d)
   face(p(a,.128),p(b,.128),pos(x+r*cos(b),4.184,.128),pos(x+r*cos(a),4.184,.128),stone)
   face(p(a,.125),p(b,.125),p(b,-.08),p(a,-.08),edge,.87+.11*sin(a))
   if(hi){
    const A=a+.008,B=b-.008
    const g=(a,u)=>pos(x+(r+u)*cos(a),y+(v+u)*sin(a),.158)
    face(g(A,.024),g(B,.024),g(B,.15),g(A,.15),k%3?sand:stone)
   }
  }
  for(let a of [-1,1])trim(x+a*(r+.019),2.167,.159,.147,3.763,.186,stone)
  if(mid)for(let a of [-1,1]){
   const q=x+a*(r+.026)
   trim(q,y-.074,.218,.208,.101,.148,edge)
   trim(q,y-.007,.245,.239,.042,.183,pale)
   if(hi){
    trim(q,y-.134,.206,.177,.043,.124,sand)
    for(let s of [-1,1])trim(q+s*.044,1.412,.182,.018,1.806,.046,edge)
    trim(q,.516,.204,.185,.072,.178,edge)
    trim(q,.332,.215,.208,.299,.167,marble)
   }
  }
  loop(x,y,.212,r+.031,v+.031,.067,edge,0,PI,N,.112)
  if(mid){
   loop(x,y,.205,r+.179,v+.18,.056,pale,0,PI,N,.084)
   loop(x,y,.12,r-.039,v-.039,.068,trimcoat,0,PI,N,.184)
   loop(x,2.735,.151,.217,.187,.041,brass,0,PI,hi?16:8,.047)
   if(hi){
    loop(x,2.735,.161,.156,.138,0,brass,0,PI,14)
    // Metal ribs return over the reveal. Thin voussoir joints articulate the soffit.
    for(let j=1;j<N;j++){
     const a=j*PI/N
     const p=(b,d)=>pos(x+(r-.006)*cos(b),y+(v-.006)*sin(b),d)
     face(p(a-.005,.128),p(a+.005,.128),p(a+.005,-.046),p(a-.005,-.046),deep)
    }
   }
   for(let k=1;k<12;k++){
    let a=k*PI/12
    line(x,2.724,x+(r-.079)*cos(a),y+(v-.077)*sin(a),.118,.037,brass)
   }
   trim(x,4.036,.253,.217,.346,.164,sand)
   if(hi){
    rosette(x,4.079,.292,.086)
    for(let j=1;j<14;j++){
     let a=j*PI/14
     line(x+(r+.054)*cos(a),y+(v+.051)*sin(a),x+(r+.144)*cos(a),y+(v+.146)*sin(a),.171,.012,deep)
    }
   }
  }
 }
 function awning(x,w,depth,striped){
  const n=hi?25:mid?11:1,y=2.565
  for(let i=0;i<n;i++){
   const a=x-w/2+w*i/n,b=a+w/n,c=(a+b)*.5,col=(i%2&&striped)?'d9c49b':cloth
   face(pos(a,2.933,.143),pos(b,2.933,.143),pos(b,y,depth),pos(a,y,depth),col,.99)
   rect(c,y-.089,depth,w/n,.178,col,.77)
   if(hi){
    face(pos(a,y-.178,depth),pos(b,y-.178,depth),pos(c,y-.218,depth),null,col,.77)
    if(i%4===0)face(pos(a,2.928,.139),pos(a,y-.007,depth),pos(a+.026,y-.007,depth),pos(a+.026,2.928,.139),bronze)
   }
  }
  for(let a of [-1,1]){
   const q=x+a*w/2
   face(pos(q,2.933,.143),pos(q,y,depth),pos(q,y,.143),null,cloth,.74)
   if(mid)trim(q,y-.043,depth,.039,.045,depth,bronze)
  }
 }
 function canopy(x,w,depth){
  trim(x,3.32,depth,w,.191,depth+.05,metal,1,true)
  trim(x,3.352,depth+.03,w+.05,.058,.121,brass)
  if(mid){
   trim(x,3.233,depth+.066,w+.064,.087,.157,patina)
   for(let s of [-1,1]){
    let q=x+s*(w/2-.067)
    trim(q,3.176,depth,.08,.114,depth,brass)
    for(let m=0;m<2;m++){
     let a=q+m*.034
     const p=(z,h)=>pos(a,h,z)
     face(p(.135,4.034),p(depth-.206,3.42),p(depth-.206,3.393),p(.135,4.006),bronze)
    }
   }
   for(let i=-2;i<=2;i++){
    let q=x+w*i*.174
    trim(q,3.198,depth-.114,.044,.078,depth-.138,bronze)
    if(hi){
     lathe(q,3.056,depth*.648,[[0,.054],[.097,.101],[.125,.098],[.125,0]],pale,12)
     lathe(q,3.056,depth*.648,[[0,.054],[-.021,0]],pale,12)
     lathe(q,3.173,depth*.648,[[0,.1],[.032,.097],[.048,.11],[.067,.11]],brass,12)
    }
   }
   if(hi)for(let i=0;i<14;i++)trim(x+w*((i+.5)/14-.5),3.286,depth+.078,w/20,.048,.061,brass)
  }
 }
 function street(P,Q,n,off){
  const W=wall(P,Q),u=W/n
  for(let i=0;i<n;i++){
   const j=i+off,w=u-.528,x=(i+.5)*u,lobby=j>=9,arched=era===1947&&j===0
   const entrance=arched||j===(era===1947?2:1)||j===8||lobby||era!==1947&&j===0
   const dw=lobby?1.692:Math.min(w-.252,j===8?1.419:1.752)
   const jamb=era===1947&&j===2?(w-dw)*.213:0
   const wing=(w-dw)*.5,back=lobby?.886:arched?.81:.566
   if(entrance){
    door(x+jamb,dw,back,lobby||arched)
    for(let s of [-1,1]){
     const width=wing-jamb*s,dx=x+s*(w-width)*.5
     if(lobby||arched){
      rect(dx,1.472,.008,width,2.935,metal)
      rect(dx,1.524,.028,width-.084,2.218,glass)
      if(mid){
       trim(dx,.284,.102,width,.568,.15,trimcoat)
       if(hi)for(let m of [-1,1])rect(dx+m*width*.201,1.601,.061,.029,2.134,brass)
      }
     }else display(dx,width,j)
    }
   }else display(x,w,j)
   // A flush lintel on the modern front. The arched portal above the
   // west entrance is visible in the early oblique view of Main.
   const sill=2.918,head=era===1947&&!lobby?4.024:3.733
   if(arched)arch(x,w)
   else{
    rect(x,(sill+head)/2,.036,w,head-sill+.059,glass)
    for(let y of [sill,head-.029])trim(x,y,.126,w,.098,.144,trimcoat)
    const count=mid?(era===1947?7:4):2
    for(let a=1;a<count;a++){
     let b=x+w*(a/count-.5)
     if(mid)trim(b,(sill+head)/2,.106,.049,head-sill,.11,bronze)
     if(hi)rect(b,(sill+head)/2,.114,.014,head-sill,brass)
    }
    if(hi)for(let a of [-1,1])rect(x,(sill+head)/2+a*((head-sill)/2-.103),.09,w,.023,brass)
   }
   const top=arched?4.174:head
   trim(x,(top+h1)/2,.129,w+.018,h1-top,.232,stone)
   if(mid){
    rect(x,4.438,.138,w,.012,ash)
    for(let k=-1;k<=1;k++)rect(x+k*w*.34,(top+h1)/2,.14,.012,h1-top,ash)
   }
   if(lobby){
    canopy(x,w+.29,j===9?1.28:1.074)
    if(era===1947){
     trim(x,4.034,.163,w-.075,.381,.061,bronze)
     text(j===9?'GULF STATES':'BUILDING',x,4.021,.176,w-.256,.196,cream)
    }else text(j===9?'107':'109',x,4.018,.163,.742,.237,bronze)
   }else if(era===1947&&(j===1||j===2||j===3||j===6))awning(x,w-.079,1.18,true)
   studio(x,w,j)
  }
  course(W,4.646,.128,.213,edge)
  if(mid){course(W,4.743,.076,.283,patina);course(W,4.817,.064,.245,sand)}
  for(let a=0;a<=n;a++){
   // Adjacent stretches have a shared centerline pier.
   if(a===n&&(off===3||off===6))continue
   if((a===n&&off===0)||(a===0&&off===3)){
    pier(a*u+(a===0?.183:-.183),.692)
    continue
   }
   pier(a*u+(a===0&&off!==6&&off!==8?.03:a===n?-.03:0),.528)
  }
 }
 mark('04  Main storefronts, arch and studio windows')
 street(...fronts[0])
 yield
 mark('05  Akard shops and display windows')
 street(...fronts[1])
 street(...fronts[2])
 yield
 mark('06  North lobby and canopies')
 street(...fronts[3])
 street(...fronts[4])
 yield
 // D20/21 records a blade on Main. Its exact span and lettering above
 // the surviving portion of the film still are conjectural.
 mark('07  Projecting sign and roof access')
 const W=wall(A[0],A[1])
 if(era===1947){
  for(let h of [5.37,8.014,11.334,14.444])trim(W-.206,h,1.491,.108,.114,1.613,metal,.89,true)
  const p=pos(W-.206,0,.418),q=pos(W-.206,0,1.587)
  for(let side=0;side<2;side++){
   const a=[p[0],p[2]],b=[q[0],q[2]]
   let w=side?wall(b,a):wall(a,b)
   if(side===0)trim(w/2,10.096,.17,w,10.138,.34,enamel,1,true)
   for(let s of [-1,1]){
    rect(w/2+s*.509,10.096,.182,.036,9.981,brass)
    rect(w/2,10.096+s*4.976,.183,1.023,.035,brass)
   }
   for(let [i,ch] of [...'GULFSTATESBLDG'].entries()){
    let y=14.634-i*.654-(i>3?.178:0)-(i>9?.137:0)
    text(ch,w/2,y,.197,.593,.444,cream)
   }
   if(mid)for(let j=0;j<22;j++)for(let a of [-1,1])rect(w/2+a*.505,5.329+j*.454,.205,.041,.037,pale)
  }
 }else{
  trim(W-.094,8.319,.361,.252,6.681,.339,slate,1,true)
  for(let s of [-1,1])trim(W-.094+s*.123,8.319,.39,.054,6.72,.111,edge)
 }
 // Keep the cooling tower annotation in the notes. It has no surveyed outline.
 for(let i=0;i<3;i++){
  const x=689.29+i*3.114
  blank(x,124.137,1.368,.93,56.688,bronze,56.388)
  if(mid)blank(x-.041,124.096,1.45,1.012,56.772,slate,56.688)
 }
 return finish()
}
