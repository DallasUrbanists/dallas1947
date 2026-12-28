// Block 77, Main to Commerce. D08/D09, D129Ã¢â‚¬â€œ132. Four floors facing Ervay.
// The western service rooms and local roof steps are distinct from the later tower.
function neimanPart(id){return /^C9-(P14|P15|P16|P34|P35|R18)$/.test(id)}
function* buildNeiman(level){
 const m=landmarkMesh(level,SECTIONS.C9,neimanPart,[8200,34000,100000][level])
 const {hi,mid,mark,wall,pos,face,rect,trim,line,loop,shell,title,glass,rings,PI}=m
 const {frame,leaf,flower,scroll,fan,segment}=streetCarving(m)
 const clay='e5d6bd',ivory='f5ead4',gold='b7965b',reveal='a08b73',joint='b8a589',green='375040',iron='433d39'
 // Keep the original interactive display tableaux, including their atlas labels.
 // Prime the label texture before the first GPU upload, even on Low.
 const cases=new Batch()
 function display(x,w,k){
  let q=new Batch()
  windowSet(q,0,4,k,true)
  if(!mid)return
  for(let i=0;i<q.p.length;i+=9){
   // Some of the legacy fans use a zero-area second triangle.
   if(q.p[i+3]===q.p[i+6]&&q.p[i+4]===q.p[i+7]&&q.p[i+5]===q.p[i+8]||
      q.p[i]===q.p[i+6]&&q.p[i+1]===q.p[i+7]&&q.p[i+2]===q.p[i+8])continue
   for(let j=i;j<i+9;j+=3){
    cases.p.push(...pos(x+q.p[j]*w/4,q.p[j+1]*.918,-q.p[j+2]))
    cases.c.push(...q.c.slice(j,j+3));cases.uv.push(q.uv[j/3*2],q.uv[j/3*2+1])
   }
  }
 }
 mark('Main store and earlier Commerce addition')
 for(let key in rings){
  const r=rings[key]
  // Stop the continuous wall above the open display cases.
  const floor=['P35','R18'].includes(key)?0:3.54
  shell(key,r.h,clay,floor)
  if(floor)for(let j=0;j<r.p.length;j++){
   const w=wall(r.p[j],r.p[(j+1)%r.p.length])
   rect(w/2,1.771,-1.23,w,3.545,ebony)
  }
 }
 yield
 function roundel(x,y,r,d){
  loop(x,y,d,r,r,0,reveal,0,2*PI,mid?12:6)
  if(mid)loop(x,y,d+.012,r,r,.04,ivory,0,2*PI,12)
  if(hi)flower(x,y,d+.034,r*.81,8,ivory)
 }
 function opening(x,y,w,h,k){
  m.windowState(k%5<2?1:0)
  rect(x,y,.034,w,h,glass)
  if(!mid)return
  frame(x,y,.123,w+.195,h+.195,.107,-.086,ivory)
  rect(x,y+.49,.124,w,.085,iron)
  rect(x,y,.128,.052,h,iron)
  if(hi){
   for(let a of [-1,1])rect(x+a*w*.254,y,.127,.022,h,joint)
   for(let t of [-.67,-.078,.867])rect(x,y+t,.131,w,.026,joint)
   trim(x,y-h/2-.079,.233,w+.269,.127,.225,ivory)
  }
 }
 // The photograph shows continuous, recessed terra-cotta panels at
 // either side of the paired corner lights. Their feet return just
 // above the display frieze. Narrower shafts carry the ordinary bays.
 function pilaster(x,side){
  const w=side?.516:.428, c=x+side*w*.5
  trim(c,10.536,.145,w,11.169,.18,clay)
  if(!mid)return
  frame(c,10.532,.178,w-.074,10.793,.047,-.028,reveal)
  if(!hi)return
  for(let s of [-1,1]){
   trim(c+s*(w*.5-.034),10.534,.198,.054,11.136,.075,ivory)
   trim(c+s*(w*.5-.101),10.528,.172,.031,10.692,.048,clay)
   trim(c+s*(w*.5-.107),5.093,.19,.077,.228,.075,ivory)
  }
  // Joints cross the plane of the recessed field and its raised beads.
  for(let i=1;i<19;i++){
   const y=4.99+i*.585
   rect(c,y,.153,w-.126,.016,joint)
   for(let s of [-1,1])rect(c+s*(w*.5-.034),y,.201,.054,.014,joint)
  }
  trim(c,5.04,.214,w+.046,.107,.225,ivory)
  trim(c,5.128,.199,w+.014,.062,.201,joint)
  trim(c,16.051,.229,w+.071,.162,.235,ivory)
  trim(c,16.198,.253,w+.117,.135,.266,clay)
  if(side){
   frame(c,15.772,.202,w-.13,.382,.044,.027,clay)
   flower(c,15.768,.225,.155,8,ivory)
  }
 }
 function pendant(x,y){
  // The stone crest at the head of each central mullion has a pair
  // of rolled shoulders and a vertical chain below the medallion.
  trim(x,y-.134,.248,.218,.598,.101,clay)
  for(let s of [-1,1]){
   const p=x+s*.356
   scroll(p,y-.027,.292,.22,s,reveal,.536,.269)
   scroll(p,y-.014,.312,.18,s,ivory,.568,.183)
   leaf(x+s*.136,y+.021,.318,s===1?.315:PI-.315,.414,.135,.09,ivory)
   leaf(x+s*.171,y-.021,.303,s===1?-.287:PI+.287,.343,.102,.061,joint)
   leaf(x+s*.065,y-.159,.255,-PI/2+s*.341,.207,.094,.067,ivory)
  }
  for(let i=0;i<5;i++){
   const h=y-.219-i*.098
   loop(x,h,.289,.052-i*.003,.064,.015,reveal,0,2*PI,10,.042)
   trim(x,h-.052,.304,.028,.068,.049,ivory)
  }
  fan(x,y-.854,.24,.186,.174,5,ivory)
 }
 function upper(x,b,special,j){
  const n=special?2:3,dx=(b-(special?1.066:.62))/n
  for(let i=0;i<n;i++)for(let f=0;f<3;f++){
   let u=x+(i-(n-1)/2)*dx,y=6.884+3.764*f
   opening(u,y,dx-.265,2.354,j+i+3*f)
   if(mid&&!f){
    trim(u,5.636,.42,dx-.22,.247,.395,reveal)
    if(hi)for(let a=-2;a<=2;a++)fan(u+a*(dx-.341)/5,5.735,.437,.247,.191+(.5+.5*Math.sin(16*a+j))*.19,5,green)
   }
  }
  if(special&&mid){
   frame(x,10.523,.126,b-.914,11.054,.083,.044,ivory)
   for(let f=0;f<3;f++){
    let y=6.884+3.764*f
    trim(x,y+1.273,.219,2*dx+.115,.15,.235,ivory)
    trim(x,y,.212,.224,2.57,.174,clay)
    trim(x,y-1.271,.295,2*dx+.22,.126,.237,ivory)
    roundel(x,y+1.312,.218,.308)
    if(hi){
     pendant(x,y+1.312)
     trim(x,y-1.361,.266,2*dx+.156,.063,.223,joint)
     for(let s of [-1,1]){
      const u=x+s*dx*.811
      trim(u,y-1.458,.226,.199,.248,.235,clay)
      trim(u,y-1.396,.285,.261,.093,.242,ivory)
      trim(u,y-1.547,.185,.169,.115,.212,ivory)
      scroll(u,y-1.481,.256,.081,s,reveal)
      trim(x+s*.078,y-.031,.237,.029,2.427,.041,ivory)
     }
    }
   }
  }
 }
 function door(x,b){
  rect(x,1.89,-.41,b,3.76,iron)
  for(let s of [-1,0,1]){
   let a=x+s*1.17
   rect(a,1.526,-.243,1.113,2.845,mid?'886543':iron)
   rect(a,1.675,-.202,.961,2.253,glass)
   if(mid){
    trim(a-.383,1.28,-.104,.039,.69,.152,gold)
    frame(a,1.675,-.192,1.023,2.315,.045,.045,gold)
    if(hi)for(let k=-1;k<=1;k++)rect(a+k*.191,1.675,-.152,.022,2.23,gold)
   }
  }
  trim(x,.153,.165,b,.048,.682,clay)
  trim(x,3.526,2.493,b+.951,.39,2.525,ebony,1,true)
  trim(x,3.719,2.553,b+1.037,.078,2.55,gold)
  title('NEIMAN MARCUS',x,3.521,2.513,b+.178,.207,ivory)
  if(!mid)return
  for(let s of [-1,1]){
   let a=x+s*b*.414
   trim(a,1.814,.224,.363,3.302,.74,clay)
   if(hi)for(let k=-2;k<=2;k++)rect(a+k*.058,1.798,.229,.021,2.946,joint)
   segment([a,4.948,.24],[a,3.791,2.279],.033,.033,iron)
   roundel(a,4.953,.116,.267)
   trim(a,3.195,.319,.462,.232,.55,ivory)
  }
  if(hi)for(let i=-13;i<=13;i++){
   let u=x+i*(b+.72)/27
   trim(u,3.313,2.402,.077,.044,.134,'ffde95')
   leaf(u,3.75,2.51,PI/2,.105,.082,.069,gold)
  }
 }
 function streetBay(x,b,entry,k,side=0){
  const left=x-b/2
  if(side){x+=side*.14;b-=.28}
  let w=b-.55
  m.windowState(0)
  if(entry)door(x,b)
  else{
   rect(x,3.435,.022,w,.338,ebony)
   if(!mid)rect(x,1.917,.039,w,3.236,glass)
   display(x,w,k%3)
   const r=w/2
   for(let s of [-1,1]){
    line(x+s*r,3.109,x+s*(r-.392),3.558,.176,.119,ivory)
    if(mid){
     roundel(x+s*(r-.097),3.767,.184,.169)
     trim(x+s*r,1.747,.157,.106,2.842,.205,clay)
     if(hi)scroll(x+s*(r-.104),3.34,.223,.089,s,reveal)
    }
   }
   const count=hi?23:mid?9:1
   for(let j=0;j<count;j++){
    let a=x-r+j*w/count,c=x-r+(j+1)*w/count,col=j%2?'ebcc9c':claret
    face(pos(a,3.041,.123),pos(c,3.041,.123),pos(c,2.662,1.096),pos(a,2.662,1.096),col)
    rect((a+c)/2,2.62,1.096,w/count,.093,col)
    if(hi)loop((a+c)/2,2.583,1.097,w/count*.5,.078,0,col,PI,2*PI,5)
   }
  }
  let c=left+(side===1?.276:0)
  trim(c,2.266,.127,.559,4.345,.464,clay)
  if(mid){
   trim(c,.284,.207,.598,.307,.357,reveal)
   frame(x,4.314,.104,b-.47,.567,.039,.058,ivory)
   frame(c,4.314,.17,.511,.551,.023,.022,reveal)
   roundel(c,4.314,.192,.19)
   for(let s of [-1,1])rect(c+s*.193,2.231,.143,.023,3.518,reveal)
   if(hi){
    frame(c,2.23,.179,.426,3.476,.039,-.045,joint)
    for(let s of [-1,1]){
     trim(c+s*.239,2.22,.192,.043,3.54,.073,ivory)
     trim(c+s*.17,4.023,.199,.096,.119,.138,clay)
     for(let j of [-1,1])leaf(c+s*.111,4.314+j*.108,.19,s<0?(j<0?PI+.68:PI-.68):j*.68,.131,.064,.041,joint)
    }
    for(let h=1;h<7;h++)rect(c,.299+h*.502,.154,.365,.018,joint)
    trim(c,.526,.189,.477,.127,.119,ivory)
    trim(c,3.944,.221,.553,.117,.135,clay)
   }
  }
 }
 function* facade(a,B,n,start,phase,first,last){
  let w=wall(a,B),b=w/n
  for(let [y,h,d] of [[4.023,.114,.188],[4.679,.163,.315],[4.878,.098,.275],[16.361,.182,.248],[16.767,.284,.577],[17.054,.124,.629]]){
   // Carry the ledges out to the actual outside corner.
   const l=first?d:.035,r=last?d:.035
   trim((w+r-l)/2,y,d,w+l+r,h,d+.039,ivory)
   if(hi&&(y===4.679||y===16.767)){
    let N=Math.round(w/.321)
    for(let j=0;j<N;j++)trim((j+.5)*w/N,y-.176,d*.874,w/N*.51,.118,d*.79,y>5?ivory:joint)
   }
  }
  for(let k=0;k<n;k++){
   let x=b*(k+.5)
   streetBay(x,b,k===start,k+phase,first&&!k?1:last&&k===n-1?-1:0)
   upper(x,b,first&&k===0||last&&k===n-1,k)
   // The next wall run supplies the shared shaft at the survey seam.
   pilaster(k*b,first&&!k?1:0)
   if(last&&k===n-1)pilaster(w,-1)
   if(k%3===2)yield
  }
  if(last){
   let u=w-.271
   trim(u,2.267,.129,.556,4.346,.465,clay)
   if(mid){
    trim(u,.284,.209,.582,.307,.352,reveal)
    frame(u,4.314,.17,.507,.551,.023,.022,reveal)
    roundel(u,4.314,.192,.19)
    frame(u,2.23,.179,.426,3.476,.039,-.045,joint)
    if(hi){
     for(let s of [-1,1])trim(u+s*.239,2.22,.192,.043,3.54,.073,ivory)
     for(let h=1;h<7;h++)rect(u,.299+h*.502,.154,.365,.018,joint)
     trim(u,.526,.189,.477,.127,.119,ivory)
     trim(u,3.944,.221,.553,.117,.135,clay)
    }
   }
  }
 }
 const A=rings.P15.p,B=rings.P16.p
 mark('Main Street, display tableaux and canopy')
 yield* facade(A[0],A[2],4,3,0,true,false)
 yield* facade(A[2],rings.P14.p[3],5,-1,1,false,true)
 mark('Ervay, rosettes and window boxes')
 yield* facade(B[1],B[2],6,-1,1,true,false)
 yield* facade(B[2],A[0],7,0,1,false,true)
 mark('Commerce and west service seam')
 yield* facade(rings.P34.p[5],B[0],2,-1,0,true,false)
 yield* facade(B[0],B[1],7,3,2,false,true)
 for(let id of ['P14','P34','P35']){
  const a=rings[id].p
  let n=3,v=id==='P14'?0:id==='P35'?0:5
  let w=wall(a[n],a[v])
  if(id!=='P35')rect(w/2,1.795,.018,w,3.59,clay)
  if(mid)for(let j=0;j<w-3;j+=3.15)for(let y of [6.903,10.644,14.48])opening(j+1.63,y,1.41,2.108,0)
 }
 const out=m.finish()
 for(let key of ['p','uv','c']){
  let a=out[key],b=cases[key],c=new Float32Array(a.length+b.length)
  c.set(a);c.set(b,a.length);out[key]=c
 }
 return out
}
