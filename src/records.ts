// B1-P04. Six-story Hall of Records, before the 1955 annex.
// The two groups of three lights on Main and nine on Record have different entrances.
// Rear and Elm opening rhythms are inferred from the public elevations.
function recordsWall(g,w,h,j,publicSide,level){
 const mid=level>0, high=level===2
 const stone='dfd2be', pale='f3e6cf', shade='baa994', granite='948c82',joint='cbbaa7'
 const bronze='344442',green='63847b', glass='394958',dim='293f45',gold='b99b64'
 const panel=(x,y,d,a,b,c)=>g.front(x,y,-d,a,b,c)
 const block=(x,y,d,a,b,t,c)=>g.block(x,y,-d,a,b,t,c)
 panel(0,(h+6)/2,0,w,h-6,publicSide?stone:'bcae9a')
 const count=j===0?4:j===3?11:Math.max(2,Math.round(w/5.65))
 const dx=w/count
 // A beveled boss on a recessed lozenge, also used on the tall rib finials.
 function boss(x,y,d,r){
  const tips=[[0,r],[r,0],[0,-r],[-r,0],[0,r]]
  for(let a=0;a<4;a++){
   const pt=(k,t,z)=>[x+tips[k][0]*t,y+tips[k][1]*t,-d-z]
   g.quad([pt(a,1,0),pt(a+1,1,0),pt(a+1,.69,.047),pt(a,.69,.047)],a===0||a===3?pale:shade)
   g.quad([pt(a,.66,.04),pt(a+1,.66,.04),pt(a+1,.22,.108),pt(a,.22,.108)],a%2?stone:joint)
  }
  panel(x,y,d+.11,.28*r,.28*r,pale)
 }
 // Two arcs meet at a shallow cusp. A recessed fanlight and a separate
 // outer archivolt give the hood visible side faces at pedestrian height.
 function opening(x,door){
  const half=dx*(door?.297:.274),spring=4.16,rise=door?1.12:.98
  const seg=high?12:mid?7:4,base=door?.163:1.39
  const recess=door?.644:0
  panel(x,(base+spring)/2,.021-recess,2*half,spring-base,dim)
  if(door){
   block(x,.156,-.254,half*2,.031,.905,granite)
   for(let sign of [-1,1]){
    block(x+sign*(half+.047),2.15,-.277,.103,4.013,.758,'a49686')
    block(x+sign*(half+.018),2.15,-.461,.086,4.004,.119,shade)
    block(x+sign*(half+.022),2.15,-.185,.084,4.004,.081,joint)
   }
  }
  const cap=t=>spring+rise*Math.sqrt(Math.max(0,1-t*t))*(1-.24*t)
  for(const sign of [-1,1]){
   for(let k=0;k<seg;k++){
    const u=Math.sin(k/seg*PI/2),v=Math.sin((k+1)/seg*PI/2)
    const pt=(t,r,d)=>[x+sign*t*(half+r),cap(t)+r*Math.sqrt(1-t*t),-d]
    g.quad([[x+sign*u*half,spring,recess-.021],[x+sign*v*half,spring,recess-.021],pt(v,0,.021-recess),pt(u,0,.021-recess)],dim)
    if(door){
     g.quad([pt(u,0,0),pt(v,0,0),[x+sign*v*half,6.01,0],[x+sign*u*half,6.01,0]],stone)
     g.quad([pt(u,0,-.639),pt(v,0,-.639),pt(v,0,.115),pt(u,0,.115)],'91816c')
     if(high)for(const depth of [-.498,-.215,.047])g.quad([pt(u,-.041,depth),pt(v,-.041,depth),pt(v,0,depth+.047),pt(u,0,depth+.047)],shade)
    }
    for(const [a,b,d,c] of (door&&mid?[[0,.074,.114,bronze],[.074,.16,.161,shade],[.16,.25,.226,pale],[.25,.34,.165,stone]]:[[0,.055,.062,bronze],[.055,.16,.126,shade]])){
     g.quad([pt(u,a,d),pt(v,a,d),pt(v,b,d),pt(u,b,d)],c)
     if(mid)g.quad([pt(u,a,.01),pt(v,a,.01),pt(v,a,d),pt(u,a,d)],c,.74)
    }
   }
   if(mid){
    block(x+sign*(half+.067),(base+spring)/2,.052,.136,spring-base,.14,door?shade:stone)
    block(x+sign*(half+.143),spring-.052,.096,.285,.16,.22,door?pale:stone)
   }
  }
  if(door){
   const doors=g.p.length
   for(let k=-1;k<=1;k++){
    const step=2*half/3,u=x+k*step
    panel(u,1.29,.052,step-.035,2.25,bronze)
    panel(u,1.71,.064,step-.145,1.22,'263332')
    if(mid){
     block(u,1.18,.107,step-.09,.058,.07,gold)
     block(u+step*.36,1.27,.123,.041,.42,.085,gold)
     for(let s=0;s<5;s++)panel(u,.334+s*.128,.07,step-.18,.028,'53635d')
    }
   }
   block(x,2.455,.065,half*2,.124,.105,bronze)
   if(mid)for(let t=-4;t<=4;t++){
    const a=t/5,y=cap(Math.abs(a))
    block(x+a*half,(y+2.5)/2,.061,.041,y-2.5,.062,bronze)
   }
   block(x,3.831,.087,2*half,.081,.092,bronze)
   block(x,2.664,.08,2*half,.114,.093,bronze)
   // Shift glass and iron together, preserving the outer stepped arch.
   for(let i=doors+2;i<g.p.length;i+=3)g.p[i]+=recess*cos(g.origin.yaw)
   for(let i=doors;i<g.p.length;i+=3)g.p[i]+=recess*sin(g.origin.yaw)
   if(mid)for(let s of [-1,1]){
    block(x+s*(half+.238),4.109,.172,.243,.184,.241,shade)
    boss(x+s*(half+.238),4.134,.28,.108)
    block(x+s*(half+.22),4.397,.136,.101,.49,.114,pale)
   }
   if(high)for(let t=-8;t<=8;t++){
    const a=t/8,low=cap(Math.abs(a))+.345
    block(x+a*half,(6.02+low)/2,.104,.095,6.02-low,.19,t%2?joint:pale)
   }
   if(mid)boss(x,5.77,.171,.167)
  }else{
   panel(x,2.88,.035,2*half-.16,2.35,glass)
   block(x,1.34,.081,half*2+.26,.16,.221,pale)
   for(let n=-1;n<=1;n++){
    const xx=x+n*half*.68
    panel(xx,.77,.035,half*.54,.69,bronze)
    if(high)for(let k=0;k<5;k++)panel(xx,.504+.129*k,.07,half*.54,.029,granite)
   }
   if(mid){
    for(let n of [-1,1])block(x+n*half*.54,(cap(.54)+base)/2,.059,.072,cap(.54)-base,.074,bronze)
    for(let y of [2.05,3.54,4.12])block(x,y,.051,2*half,.076,.069,bronze)
    if(high)for(let sign of [-1,1])boss(x+sign*(half-.35),4.28,.071,.139)
   }
  }
 }
 for(let y of [6.04,h-.107])block(0,y,.06,w,.186,.175,pale)
 if(publicSide&&mid){
  for(const [y,d,t,c] of [[5.962,.137,.059,shade],[6.135,.169,.062,pale],[6.212,.08,.045,joint],[9.301,.101,.066,shade],[10.092,.103,.079,pale],[20.34,.108,.076,shade],[21.12,.109,.073,pale],[24.537,.117,.093,joint]] as any)
   block(0,y,d,w,t,.118,c)
 }
 for(let i=0;i<count;i++){
  const x=(i+.5-count/2)*dx
  const end=!i||i===count-1, grouped=publicSide&&!end
  const portal=grouped&&(j===0||j===3)&&i===Math.floor((count-1)/2)
  const gap=portal?dx*.297:0
  for(let s of [-1,1]){
   const u=x+s*(dx/2+gap)/2,span=dx/2-gap
   panel(u,3.061,0,span,5.882,publicSide?stone:'bcae9a')
   if(high&&publicSide)for(let y=.84;y<5.98;y+=.61)panel(u,y,.009,span,.014,joint)
  }
  if(portal){
   // Cut the base course at the threshold instead of running it across the leaves.
   const clear=dx*.297
   for(const s of [-1,1])block(x+s*(dx/2+clear)/2,.365,.06,dx/2-clear,.41,.175,granite)

  }else block(x,.365,.06,dx,.41,.175,granite)
  if(grouped&&(j===0||j===3))opening(x,portal)
  else{
   panel(x,3.23,.026,dx*.392,3.27,glass)
   panel(x,2.98,.041,dx*.392,.089,bronze)
   if(mid){
    panel(x,3.23,.044,.063,3.27,bronze)
    block(x,1.57,.055,dx*.45,.147,.171,pale)
   }
  }
  const lights=grouped?3:1, step=dx*.811/lights
  for(let n=0;n<lights;n++){
   const u=x+(n-(lights-1)/2)*step,b=grouped?step*.86:dx*.406
   if(grouped)panel(u,15.19,.021,b+.124,17.77,shade)
   for(let k=0;k<5;k++){
    const y=7.858+k*3.675
    panel(u,y,.033,b+.094,2.875,bronze)
    panel(u,y,.045,b,2.741,k===2||k===1?'465661':glass)
    panel(u,y+.332,.059,b,.072,bronze)
    if(mid){
     block(u,y-1.448,.057,b+.12,.087,.155,joint)
     if(!grouped)panel(u,y,.062,.073,2.741,bronze)
    }
    if(!grouped||k===4)continue
    const cy=y+1.845
    if(k===0||k===3){
     panel(u,cy,.058,b+.054,.772,stone)
     if(mid){
      panel(u,cy,.063,b-.05,.682,shade)
      panel(u,cy,.066,b-.14,.596,joint)
      // D534. Recessed diamond, round center and corner spandrels.
      boss(u,cy,.069,.344)
      if(high){
       block(u,cy-.345,.107,b+.039,.057,.133,'8e806d')
       block(u,cy+.332,.11,b+.039,.052,.126,pale)
       fan(g,u,cy,-.184,.163,.163,'a28f7d',12)
       fan(g,u,cy,-.196,.118,.118,pale,12)
       for(let s of [-1,1]){
        block(u+s*b*.459,cy,.12,.061,.654,.129,pale)
        for(let t of [-1,1]){
         const a=u+s*b*.325
         oblique(g,[a,cy+t*.306],[u+s*b*.456,cy+t*.091],.056,shade,-.155)
        }
       }
      }
      if(high)for(const sign of [-1,1])for(const side of [-1,1]){
       const a=u+sign*b*.34,o=cy+side*.181
       g.quad([[a-.084,o,-.077],[a,o+.098,-.108],[a+.084,o,-.077],[a,o-.098,-.108]],pale)
      }
     }
    }else{
     panel(u,cy,.056,b+.064,.795,green)
     if(high)for(let t=-3;t<=3;t++)block(u+t*b*.131,cy,.077,.045,.742,.057,'8da898')
    }
   }
   if(grouped&&mid){
    for(let sign of [-1,1])block(u+sign*step*.484,15.165,.088,.123,18.137,.214,pale)
   }
  }
  if(grouped&&mid)for(let a of [-1,1]){
   const u=x+a*dx*.436
   block(u,15.31,.087,.26,18.312,.232,stone)
   block(u,15.46,.212,.098,17.845,.096,pale)
   if(high){
    // Stepped shafts, shadow grooves and pendants continue through
    // the two relief courses, down to the first-floor string course.
    for(let side of [-1,1]){
     block(u+side*.105,15.34,.162,.078,18.106,.087,joint)
     block(u+side*.171,15.34,.192,.054,18.105,.175,pale)
     block(u+side*.221,15.34,.087,.039,18.094,.117,shade)
    }
    for(let y of [6.065,9.97,20.598,24.143]){
     block(u,y-.137,.174,.464,.385,.215,stone)
     for(let side of [-1,1]){
      block(u+side*.195,y-.327,.234,.067,.368,.076,shade)
      block(u+side*.173,y-.57,.23,.049,.169,.062,joint)
     }
     for(const s of [-1,1]){
      const pt=(x,h,d)=>[u+s*x,y+h,-d]
      g.quad([pt(0,.53,.24),pt(.224,.035,.23),pt(.162,-.25,.22),pt(0,.02,.34)],s<0?shade:pale)
      g.quad([pt(0,-.78,.22),pt(.177,-.1,.26),pt(.132,.01,.266),pt(0,-.07,.32)],s<0?pale:joint)
     }
     boss(u,y,.332,.149)
    }


    boss(u,24.534,.147,.183)
   }
  }
 }
}
