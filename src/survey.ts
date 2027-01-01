// District geometry lives in independent batches. Only the immutable local facade templates
// below are shared. In particular, the live Pegasus and clock never enter a parcel twice.
const byCell=new Map<string,string[]>()
for(const [k,[i,j]] of Object.entries(PARCELS.cells) as any){
 const id=i+'/'+j
 if(!byCell.has(id))byCell.set(id,[])
 byCell.get(id).push(k)
}
// Bin collision segments in the local cells. Point in ring uses a half-open ray.
// Keep 23 cm clearance at walls. Slots smaller than a player need not be traversable.
const shellCells=new Map()
for(const [b,shapes] of Object.entries(PARCELS.collision) as any){
 for(const rings of shapes){
  let [x,z,u,v]=PARCELS.frames[b],edges=[]
  for(const pts of contactRings(b,rings))for(let j=0;j<pts.length;j++){
   const [a,c]=pts[j],[h,k]=pts[(j+1)%pts.length],dx=h-a,dz=k-c
   if(dx||dz)edges.push([a,c,h,k,dx,dz,1/(dx*dx+dz*dz)])
  }
  for(let j=Math.floor((z-.4)/4);j<=Math.floor((v+.4)/4);j++){
   let row=edges.filter(([a,c,h,k])=>Math.min(c,k)<j*4+4.26&&Math.max(c,k)>j*4-.26)
   if(!row.length)continue
   for(let i=Math.floor((x-.4)/8);i<=Math.floor((u+.4)/8);i++){
    const key=i*1000+j
    if(!shellCells.has(key))shellCells.set(key,[])
    shellCells.get(key).push(row)
   }
  }
 }
}
const woodSupports=['F5E','F5W','F6','F7E','F8'].flatMap(k=>SECTIONS[k].flatMap(r=>r.columns?r.columns.map(([x,z])=>[x,z,.61]):r.f==='motor'||r.id==='F5E-P06'?r.p.map(([x,z])=>[x,z,.31]):[]))
// Project onto the surveyed Elm frontage, which is slightly oblique.
// Distances are measured out from P08, with ~20 cm of clearance beyond
// the casework. Keep the centre clear all the way to the survey wall.
const majesticFrontBlocks=(()=>{
 const [a,b]=SECTIONS.A10.find(r=>r.id==='A10-P08').p.map(([x,z])=>metres({x,z}))
 const w=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/w,v=(b.z-a.z)/w
 return p=>{
  const m=metres(p),dx=m.x-a.x,dz=m.z-a.z,d=dx*v-dz*u
  if(d<0||d>=.76)return false
  const x=dx*u+dz*v-w/2,t=Math.abs(x)
  if(t<3.57||t>w/2+.18)return false
  if(Math.abs(x+6.31)<1.35)return true // ticket counter
  if(Math.abs(t-4.34)<.78)return d<.65 // poster cases
  if(Math.abs(t-9.49)<.8||Math.abs(t-14.7)<.69)return d<.52
  if(Math.abs(x-8.21)<1.08)return d<.51 // office entry
  return d<.36 // display glazing and frames
 }
})()
// Smooth survey walls omit the projections of the entrance frames.
// These envelopes are in projected metres, measured across the three
// meshes at head height with clearance for the near plane. Preserve
// the recessed centre of each entry and the curbside through path.
function entranceProjectionBlocks(p){
 if(p.x>820&&p.x<884&&p.z>89&&p.z<178&&wilsonFront(p))return true
 if(p.x>=11&&p.x<=27&&p.z>=156&&p.z<=165){
  const pass=recordForecourt(p)
  if(pass!==null)return !pass
 }
 if(nineBlocks(p)||woodColumnContact(p))return true
 // Library entrance within the Commerce setback, including the cheek walls.
 if(p.x>1032&&p.x<1040&&p.z>-18&&p.z< -11){
  const {x,z}=metres(p),u=Math.abs(x-1211.535)
  if(u<4.78&&z< -17.07+(1211.535-x)*-.0078+(u<3.39?4.97:4.87))return true
 }
 if(p.x>1012&&p.x<1036&&p.z>183&&p.z<192)return majesticFrontBlocks(p)
 if(p.x<620||p.x>770||p.z<7||p.z>140)return false
 const {x,z}=metres(p)
 // Adolphus on Commerce, Main and Akard.
 if(x>658.9&&x<667.9&&z>11.99&&z<12.84)
  return z>(x>661.96&&x<664.74?12.16:11.99)
 if(x>665.7&&x<674.3&&z>71.6&&z<72.38)
  return z<(x>669.05&&x<671.03?72.19:72.38)
 if(z>22&&z<30.5&&x>699.15&&x<699.87)
  return x<(z>25.38&&z<27.47?699.69:699.87)
 // Kirby jambs and Magnolia's two projecting circular shafts.
 if(x>745.06&&x<750.54&&z>96.44&&z<97.46){
  return z>(Math.abs(x-746.1)<.48||Math.abs(x-750.04)<.46?96.44:96.74)
 }
 if(x>727.8&&x<734.26&&z>10.85&&z<12.12){
  return z>11.53||(x-728.76)**2+(z-11.68)**2<.76**2||(x-733.27)**2+(z-11.69)**2<.76**2
 }
 // Southwestern Life piers and the splayed Gulf States corner.
 if(x>714.27&&x<714.95&&[59.85,65.67].some(c=>Math.abs(z-c)<.53))return true
 if(x>698.46&&x<699.74&&z>117&&z<124.36){
  if(z>119.4&&z<120.3||z>122.05&&z<123.08)return false
  return true
 }
 return false
}
// Open first story at 600 Elm. Coordinates from the northwest corner along Elm / into the garage.
const recordForecourt=(()=>{
 const [B,A]=SECTIONS.B2.find(r=>r.id==='B2-P01').p.slice(2,4).map(([x,z])=>metres({x,z}))
 const w=Math.hypot(B.x-A.x,B.z-A.z),c=(B.x-A.x)/w,s=(B.z-A.z)/w
 return (p,y=1.68)=>{
  if(p.x<11||p.x>27||p.z<156||p.z>165)return null
  const a=metres(p),dx=a.x-A.x,dz=a.z-A.z,u=dx*c+dz*s,v=dx*s-dz*c
  if(u<-.51||u>13.44||v<-.51||v>6.14)return null
  if(y>=3.91||u>13.15||v>5.87)return false
  for(const post of [.322,6.72,13.187])if(Math.abs(u-post)<.548&&Math.abs(v-.32)<.55)return false
  return true
 }
})()
function surveyWalk({x,z}){
 if(x>=11&&x<=27&&z>=156&&z<=165){
  const pass=recordForecourt({x,z})
  if(pass!==null)return pass
 }
 if(z< -184&&x<260&&plazaObstacles.some(([u,v,d])=>(u-x)**2+(v-z)**2<d*d))return false
 if(x>529&&x<576&&z< -187&&z> -211&&freezerSupports.some(([u,v])=>(u-x)**2+(v-z)**2<.42))return false
 if(z< -188&&x>715&&woodSupports.some(([u,v,d])=>(u-x)**2+(v-z)**2<d*d)) return false
 const a=Math.floor(x/88),b=Math.floor(z/88)
 if(!(b===2&&(a===5||a===9))&&!byCell.has(a+'/'+b)&&!((b===-2||b===-3)&&(a===5||a===6)||Math.abs(b)===1&&a===5||b===0&&a===9))return false
 for(const row of shellCells.get(Math.floor(x/8)*1000+Math.floor(z/4))||[]){
  let inside=false
  for(const [u,v,h,k,dx,dz,inv] of row){
   if((v>z)!==(k>z)&&u+(z-v)*dx/dz>x)inside=!inside
   if(x<Math.min(u,h)-.23||x>Math.max(u,h)+.23)continue
   let t=clamp(((x-u)*dx+(z-v)*dz)*inv,0,1)
   if((x-u-t*dx)**2+(z-v-t*dz)**2<.0529)return false
  }
  if(inside)return false
 }
 return true
}
const templates=new Map()
function veneer(g,key,w,designW,dy,fn,raise=0,depth=1){
 if(!templates.has(key)){
  const q=new Batch();fn(q)
  templates.set(key,{p:Float32Array.from(q.p),c:Float32Array.from(q.c),uv:Float32Array.from(q.uv)})
 }
 const q=templates.get(key),o=g.origin,t=sin(o.yaw),u=cos(o.yaw)
 for(let i=0,j=0;i<q.p.length;i+=3,j+=2){
  let x=q.p[i]*w/designW,y=q.p[i+1]*dy+raise,z=q.p[i+2]*depth
  g.p.push(o.x+x*u+z*t,y,o.z-x*t+z*u)
  g.c.push(q.c[i],q.c[i+1],q.c[i+2]);g.uv.push(q.uv[j],q.uv[j+1])
 }
}
const streetNames={'A1-P01':'501 ELM','B1-P01':'CRIMINAL COURTS','B1-P04':'COUNTY RECORDS','B11-P01':'CAMPBELL HOTEL','B11-P16':'CARSON MANOR','A10-P08':'MAJESTIC','A10-P05':'MELBA','D3E-P03':'GREYHOUND','B3E-P03':'SANGER BROTHERS','A8-P06':'TELENEWS','A8-P08':'CAPITOL','A8-P09':'RIALTO',...surveyNames,'B7W-P11':'REPUBLIC NATIONAL BANK','B7E-P06':'FIRST NATIONAL BANK','B7E-P02':'KRESS',
 'B8W-P10':'KIRBY BUILDING','B8W-P12':'A. HARRIS & CO.','B8E-P11':'PRAETORIAN',
 'B8E-P06':'WILSON','B10-P16':'WHITE PLAZA','C8-P09':'ADOLPHUS ARCADE','C8-P12':'ANDREWS',
 'C9-P01':'SOUTHWESTERN LIFE','C9-P08':'DALLAS NATIONAL BANK','C9-P31':'SAM HOUSTON',
 'C10-P21':'METROPOLITAN BUSINESS COLLEGE','C11-P04':'COKESBURY','C12-P08':'WESTERN UNION'}
const stoneByStyle={concreteblock:'aba393',...southernStone,ashlar:'dec6a3',titche:'f3e2c4',plaza:'b67b58',kirby:'e5cba0',wilson:'c9ab82',harris:'d3b38e',
  mercantile:'d5bd95',magnolia:'d9bc96',neiman:'e4d1ad',adolphus:'b57754',municipal:'dacfae',western:'dfcba9',
  cokesbury:'b17551',first:'caac85',states:'cd966b',republic:'d9b480',praetorian:'b4815d',dallas:'c9ae88',
  life:'c79f74',arcade:'c88461',kress:'ecd8b1',volk:'dcbd8d',sumpter:'dfcbaa',maurice:'b57758',southland:'b06b4c',
  liggett:'c99671',office:'c4956f',fidelity:'ad6b54',works:'95664e',slot:'817468'}
const periodBrick=['b77758','ae634b','9d644c','a7775d','c58660','a56954','b36a4c','b6805f']
const hashLot=id=>[...id].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,1947)
function slab(g,r,y,c){
 const col=rgb(c)
 for(let j=0;j<r.t.length;j+=2)g.vert([r.t[j],y,r.t[j+1]],col,[-1,-1])
}
function trimEdge(g,a,b,c,d){
 const w=Math.hypot(c-a,d-b)
 g.set((a+c)/2,(b+d)/2,Math.atan2(b-d,c-a))
 return w
}
function surround(g,r){
 const [x,z,u,v]=surveyBounds(r),w=u-x,d=v-z,h=r.h,y=r.y||0
 if(r.f==='dome'){lantern(g,(x+u)/2,y,(z+v)/2,Math.min(w*.61,(h-y)*.5),oxide);return}
 if(r.f==='motor'){
  slab(g,r,h,'736458');slab(g,r,y,'ab9276')
  for(let i=0;i<r.p.length;i++){
   const a=r.p[i];g.pole(a[0],y/2,a[1],.074,y,ink,6)
   let span=trimEdge(g,...a,...r.p[(i+1)%r.p.length])
   g.front(0,y+.09,0,span,.18,'785341');g.set()
  }
  return
 }
 if(r.f==='gaslink'||r.f==='glass'){
  slab(g,r,h,r.f==='gaslink'?'af8b74':'678082');slab(g,r,y,'927059')
  for(let i=0;i<r.p.length;i++){
   const span=trimEdge(g,...r.p[i],...r.p[(i+1)%r.p.length])
   g.front(0,(y+h)/2,0,span,h-y,'bc9368')
   if(r.f==='gaslink'&&span>2)lights(g,span,y+.33,h-.31,Math.round(span/1.62),1,1,'486259')
  }
  return
 }
 if(r.f==='parking'){
  slab(g,r,h,'867e71')
  return
 }
 if(r.id==='E4W-X02'||r.id.startsWith('E4E-X')){
  const cx=(x+u)/2
  for(let i=0;i<=6;i++){
   const cz=z+.69+(d-1.38)*i/6
   if(r.id==='E4E-X03'&&i>4)continue
   for(const side of [-1,1])g.block(cx+side*w*.312,y/2,cz,.115,y,.115,ink)
   g.block(cx,y-.09,cz,.79*w,.18,.11,ink)
  }
 }
 if(r.f==='escape'){
  g.set((x+u)/2,(z+v)/2,d>w?PI/2:0)
  const width=Math.max(w,d),run=Math.min(w,d)
  for(let l=3.46,j=0;l<=h+.1;l+=3.36,j++){
   g.block(0,l,0,width,.11,run,ebony)
   g.block(0,l+.81,-run/2,width,.081,.057,ink)
   for(let m=-width/2;m<=width/2;m+=.305)g.front(m,l+.39,-run/2,.039,.82,ink)
   if(l+3.36>h+.1)continue
   for(let m=0;m<=10;m++)g.block((j%2?-1:1)*(m*.089-.445)*width,l+m*.33,0,.18*width,.069,run*.78,ebony)
  }
  return
 }
 const c=r.f==='awning'?['72392c','30544c','7f533c'][hashLot(r.id)%3]:'95836d'
 slab(g,r,h,c);slab(g,r,y,'725e4e')
 for(let k=0;k<r.p.length;k++){
  let a=trimEdge(g,...r.p[k],...r.p[(k+1)%r.p.length])
  g.front(0,(h+y)/2,0,a,h-y,c)
  if(r.f==='awning')g.front(0,h-.025,-.008,a,.038,'f1d3a1')
  else if(a>1)for(let j=y+.16;j<h;j+=.34)g.front(0,j,-.014,a*.8,.109,'574e43')
 }
}
function surveyBounds(r){
 const xs=r.p.map(p=>p[0]),zs=r.p.map(p=>p[1])
 return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]
}
// Project the original elevation detailing onto the actual wall, keeping court returns intact.
function landmarkFront(g,r,w,j,close){
 const i=r.id
 return false
}
function brow(g,w,y,trim,close){
 g.front(0,y-.21,-.047,w,.21,'775b48')
 if(close){
  g.block(0,y-.13,-.12,w+.105,.18,.375,trim)
  g.block(0,y+.09,-.145,w+.115,.088,.412,trim)
 }else g.front(0,y,-.101,w,.245,trim)
}
// One reusable pair of triangles per run of sash windows. Local UVs encode
// integer instance coordinates. Muntins, blinds and shadows are evaluated per pane.
function lights(g,w,bottom,top,bays,rows,style,tint){
 if(rows<1||top<=bottom||w<.65)return
 let a=-w/2,b=w/2,z=-.037
 g.quad([[a,bottom,z],[b,bottom,z],[b,top,z],[a,top,z]],tint,1,
    [[-10,style*100],[-10-bays,style*100],[-10-bays,style*100+rows],[-10,style*100+rows]])
}
function storeBays(g,r,w,h,j,close,main,hash,trim){
 const f=r.f,steel=f==='works',classical=['first','republic','dallas','life','kirby','praetorian','fidelity','college','magnolia'].includes(f)
 const name=main&&streetNames[r.id],base=r.b&&classical?.45:.19
 const n=Math.max(1,Math.round(w/(steel?4.8:classical?3.6:2.8+hash%5*.22))),step=w/n
 const shade=classical?'5c4938':['283e39','63392f','393a36','344454','493530'][hash%5]
 const cap=Math.min(4.04,h-.28),glass=cap-base-.58
 g.front(0,base/2,-.032,w,base,steel?'77614e':'685649')
 if(base>.3&&close)for(let k=0;k<2;k++)g.block(0,.165+.118*k,-.18,w*.7,.129,.62-.2*k,stone)
 for(let i=0;i<n;i++){
  let x=(i-(n-1)/2)*step
  const entry=(i===Math.floor((n-1)/2)||i%4===2&&n>5)&&step>1.31
  g.front(x,base+glass/2,-.055,step-.12,glass,shade)
  if(steel){
   for(let k=0;k<(close?10:1);k++)g.front(x,base+glass*(k+.5)/(close?10:1),-.078,step-.33,close?glass*.09:glass,'8c8271')
   if(close)for(let k=-1;k<=1;k++)g.front(x+k*step*.263,2.361,-.09,step*.23,.51,glaze)
  }else if(entry&&close){
   let dw=Math.min(step-.26,1.92)
   if(glass>2.97)door(g,x,dw,brass)
   else{g.front(x,1.52,-.114,dw,2.56,glaze);g.front(x,1.52,-.128,.06,2.56,brass)}
   for(let s of [-1,1])g.front(x+s*(dw*.5+.04),1.657,-.168,.092,2.94,trim)
  }else{
   g.front(x,base+glass*.514,-.085,step-.263,glass*.819,glaze)
   if(close){
    g.front(x,base+glass*.788,-.13,step-.229,.065,brass)
    for(let k=-1;k<=1;k++)g.front(x+step*k*.255,base+glass*.846,-.139,.046,glass*.161,brass)
    if(step>2.5)g.front(x,base+glass*.452,-.129,.039,glass*.694,brass)
    g.block(x,base+glass*.107,-.137,step-.22,.092,.248,trim)
    if((i+hash)%3!==1){
     const c=['c39971','684c39','d9b894','87514a'][(i+hash)%4]
     g.front(x+.12,base+.617,-.095,step*.36,.512,c)
     for(let k=0;k<3;k++)g.front(x+.12,base+.52+k*.093,-.107,step*.237,.031,'ecdbb9')
    }
   }
  }
  if(close&&classical){
    g.block(x-step*.5+.079,h*.5,-.114,.216,h,.309,trim)
    g.block(x-step*.5+.079,h-.43,-.157,.394,.195,.377,buff)
  }
 }
 g.front(0,cap-.271,-.125,w-.07,.59,shade)
 if(name&&w>2.3)g.sign(0,cap-.269,-.174,Math.min(w*.935,name.length*.42+.44),.57,name,cream,shade)
 if(close)brow(g,w,cap+.076,trim,true)
 const elmCanvas=/^(A9S-P03|B10-P0[46789])$/.test(r.id)
 if(!elmCanvas&&close&&h>3.38&&!classical&&!steel&&hash%4===1&&w>2.86&&!r.id.includes('1921')){
  const n=Math.ceil(w/.46)
  for(let k=0;k<n;k++){
   const a=-w*.49+.98*k*w/n,b=a+.98*w/n,c=k%2?shade:'e1c596'
   g.quad([[a,3.31,-.13],[b,3.31,-.13],[b,2.79,-1.079],[a,2.79,-1.079]],c)
   g.front((a+b)/2,2.69,-1.079,b-a,.2,c)
  }
 }
}
// F015, with F079 looking back from Akard. Work in the survey edge
// frame. The two retail fronts flank the separately modeled Fox.
function foxNeighbors(g,w,h,corner,close){
 const plaster='e7d4b2',dark='352e2c',navy='233957'
 g.front(0,h/2,0,w,h,plaster)
 const n=corner?6:4,step=(w-.36)/n
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*step
  sash(g,x,6.34,step*(corner?.51:.48),corner?2.68:2.08,close,dark)
  if(corner){
   g.front(x,4.99,-.124,step*.69,.19,stone)
   if(close)g.front(x,4.79,-.13,.115,.28,stone)
  }else{
   g.quad([[x-.09,7.91,-.06],[x,7.7,-.06],[x+.09,7.91,-.06],[x,8.12,-.06]],dark)
  }
 }
 g.block(0,h-.18,-.14,w,.26,.32,stone)
 g.front(0,2.39,-.048,w-.16,4.24,dark)
 const bays=corner?4:2,bay=(w-.4)/bays
 for(let i=0;i<bays;i++){
  const x=(i-(bays-1)/2)*bay
  g.front(x,2.3,-.094,bay-.085,3.98,glaze)
  g.front(x,3.32,-.13,bay,.098,dark)
  if(close)g.front(x,1.81,-.122,.049,2.93,brass)
 }
 door(g,corner?w/2-.72:0,1.01,brass)
 const l=-w/2+.14,r=w/2-(corner?1.31:.14),canvas=corner?'bb7954':'284453'
 g.quad([[l,3.52,-.18],[r,3.52,-.18],[r,2.86,-1.91],[l,2.86,-1.91]],canvas)
 g.front((r+l)/2,2.759,-1.91,r-l,.202,canvas)
 if(!corner)return
 // The board reads along Elm. Its two faces share the outer frame.
 const x=w/2-.26
 for(const y of [4.57,6.23])g.block(x,y,-.39,.12,.1,.79,dark)
 g.block(x,5.4,-2.36,.17,1.98,3.64,navy)
 for(const side of [-1,1]){
  const u=x+side*.111
  for(const [i,word] of ['GUS ROOS CO.','Kuppenheimer','FINE CLOTHES'].entries()){
   const y=6.01-i*.61,a=-2.36-side*1.72,b=-2.36+side*1.72
   g.quad([[u,y-.296,a],[u,y-.296,b],[u,y+.296,b],[u,y+.296,a]],'ffffff',1,
    letters(word,'e7d4b2',navy,i===1?'italic 68px Georgia':'bold 75px Georgia'))
  }
 }
}
// F033, after the Mirror fire. Two recesses under one lintel. The photo
// cannot establish the route through the lot. Retain the solid survey hull.
function elmShopPair(g,w,h,close){
 const tile='485053',joint='94948b',band='e7d4b2',head=2.56
 const pier=(x,width)=>{
  g.front(x,1.34,0,width,2.44,tile)
  if(!close)return
  // Four squares across a jamb after the Elm metric transform.
  for(let i=-1;i<=1;i++)g.front(x+i*width/4,1.34,-.009,.008,2.44,joint)
  for(let j=1;j<20;j++)g.front(x,.12+j*.122,-.013,width,.011,joint)
 }
 g.front(0,(h+head)/2,0,w,h-head,tile)
 g.front(0,head+.105,-.018,w,.21,band)
 g.front(0,h-.08,-.026,w,.16,band)
 pier(0,.372)
 for(const s of [-1,1]){
  const spanX=s<0?1.29:.84,a=s*.186,b=s*(.186+spanX),d=s<0?.83:.46
  pier(b+s*.186,.372)
  for(const x of [a,b])g.quad([[x,.12,0],[x,.12,d],[x,head,d],[x,head,0]],s<0?'624c40':'443e36',x===a?.72:.87)
  g.tile((a+b)/2,d/2,spanX,d,.13,'8a7e6a')
  g.tile((a+b)/2,d/2,spanX,d,head,'433930')
  g.front((a+b)/2,1.34,d,spanX,2.44,'242529')
  const edge=spanX+.558,span=w/2-edge,mid=s*(edge+span/2)
  g.front(mid,1.34,0,span,2.44,tile)
  g.front(mid,1.53,-.017,span-.25,2.06,band)
  g.front(mid,1.61,-.037,span-.37,1.9,'394958')
  if(close){
   g.front(mid,.61,-.062,span-.21,.064,band)
   for(const i of [-1,1])g.front(mid+i*(span-.37)/6,1.61,-.051,.029,1.9,'443e36')
  }
 }
}
function streetFace(g,r,w,lo,hi,publicSide,close,hash){
 let f=r.f,j=mod(Math.round(g.origin.yaw/(PI/2)),4),h=r.h
 if(r.id==='B1-P04')return recordsWall(g,w,hi,j,publicSide,g.detail)
 if(f==='titche'&&titcheWall(g,r,w,lo,hi,publicSide,j,g.detail))return
 const front=publicSide&&lo<.2,west=f==='western',civic=f==='municipal',ash=f==='ashlar'
 if(front&&r.id==='A8-P07')return elmShopPair(g,w,h,close)
 if(front&&j===0&&(r.id==='A7-P12'||r.id==='A7-P14'))return foxNeighbors(g,w,h,r.id==='A7-P14',close)
 let col=stoneByStyle[f]||periodBrick[hash%8]
 if(west&&j<2)col='a16d54'
 if(!publicSide&&!civic&&!ash&&hi<35&&f!=='wilson'&&f!=='magnolia')col=['ad795a','a67254','c58e6e','94654e'][hash%4]
 const shade=.96+.02*cos(g.origin.yaw-.6)
 const tint=rgb(col).map(v=>v*shade)
 const brick=!civic&&(!west||j<2)&&!['neiman','titche','ashlar','kirby','sumpter'].includes(f)
 const panel=(a,b)=>{if(b>a)g.quad([[-w/2,a,0],[w/2,a,0],[w/2,b,0],[-w/2,b,0]],col,shade,brick?[[-2,-1],[-2,-1],[-2,-1],[-2,-1]]:null)}
 if(f==='hallroof'){panel(lo,hi);return}
 if(f==='oldred'){
  g.front(0,hi/2,0,w,hi,'a84229')
  if(w>2){
   let bays=Math.max(1,Math.floor(w/3.5))
   for(let a=0;a<bays;a++)for(let j=0;j<4;j++){
    const x=w*((a+.5)/bays-.5)
    sash(g,x,3+j*5.2,1.31,2.65,close,'d89069')
    arch(g,x,4.34+j*5.2,1.31,.66,stone)
   }
  }
  if(w>11){
   const a=w*.49
   g.quad([[-a,21.8,-.17],[a,21.8,-.17],[0,29.8,-.17],[0,29.8,-.17]],'a84229')
   for(let s of [-1,1])oblique(g,[s*a,21.7],[0,30],.48,'3c4b54',-.21)
   rosette(g,0,24.7,-.23,1.42)
   for(let y of [1.6,6.36,11.56,16.36,21.55])g.block(0,y,-.09,w,.29,.34,'d89069')
   for(let k=-1;k<=1;k++){arch(g,k*3.5,3.57,3.2,1.7,stone);door(g,k*3.5,3.1,terra)}
   g.sign(0,6.21,-.29,10.45,.78,'DALLAS COUNTY',bone,'833a28')
  }
  return
 }
 if(['stationBay','stationOffice','terminal3','terminal4','jefferson'].includes(f)){
  westWall(g,r,w,lo,hi,j,close);return
 }
 panel(lo,hi)
 if(r.id.startsWith('F')&&woodFace(g,r,w,j,close,lo,hi,front))return
 if(w<.715||hi-lo<1.2)return
 if((front||publicSide&&lo>4&&f==='santatwo')&&southFront(g,r,w,j,close))return
 const special=front?landmarkFront(g,r,w,j,close):false
 if(special===true)return
 const trim=f==='kirby'||west||ash?'f3e4cf':hash%2?'dfc79f':'e1c9a7'
 const load=f==='works'||f==='college',gothic=f==='kirby'||f==='praetorian'
 let plinth=Math.min(h-.19,r.n>1?Math.min(5.024,h/r.n+1.05):h-.11)
 if(special==='upper')plinth=14.42
 const first=lo<.2
 if(front&&!special&&w>1.04&&!civic){
  const main=west?j===2:f==='plaza'?j===0:j===0||j===2||w>9
  storeBays(g,r,w,plinth,j,close,main,hash,trim)
  if(r.id==='C9-P08'){
   g.block(0,4.02,-.17,3.6,7.81,.33,col)
   g.front(0,2.41,-.351,2.81,4.58,glaze)
   const start=g.p.length;arch(g,0,4.69,2.76,1.46)
   for(let k=start+2;k<g.p.length;k+=3)g.p[k]-=.316
   door(g,0,2.5,brass)
   g.block(0,6.57,-.44,3.69,.27,.94,bone)
   for(let k=-7;k<=7;k++)g.front(k*.214,7.05,-.892,.09,.94,bone)
  }
 }else if(first&&!civic&&w>1.73&&!special){
   g.front(0,1.46,-.042,Math.min(w*.69,3.21),2.61,ebony)
   if(close)for(let k=0;k<8;k++)g.front(0,.427+.273*k,-.061,Math.min(w*.627,3.04),.229,'645947')
 }
 let bottom=Math.max(lo+.052,plinth),top=hi-.49
 let n=Math.max(0,Math.min(r.n-1,Math.round((top-bottom)/((h-4.24)/Math.max(1,r.n-1)))))
 if(first&&!special)n=r.n-1
 let bays=Math.max(1,Math.round(w/(publicSide?2.21+hash%4*.22:3.55)))
 if(f==='interurban'&&r.id==='E5E-I25'&&w>10)bays=7
 if(west&&front&&w>8)bays=j===2?6:5
 if(r.id==='C11-P04')bays=3
 if(r.id==='D4W-P03'&&j===2&&w>30){
  bays=21
  for(let k=1;k<7;k++)g.block(w*(k/7-.5),h/2,-.105,.45,h,.26,'b69269')
 }
 let step=w/bays
 if(front&&gothic&&w>3.1&&h>14){
   const stride=w/Math.max(1,Math.round(w/3.94))
   for(let k=-w/2+stride/2;k<w/2;k+=stride){
    arch(g,k,plinth-.137,stride*.66,1.112,trim)
    for(let side of [-1,1]){
     const q=k+side*stride*.4
     g.front(q,plinth+.45,-.186,.186,2.41,stone)
     g.front(q,plinth+1.43,-.203,.24,.491,buff)
    }
   }
 }
 if(front&&f==='western'&&w>8){
   for(const y of [4.71,5.26,h-4.27,h-.79])g.block(0,y,-.073,w,.134,.29,bone)
   for(let k=1;k<bays;k++)g.block(k*step-w*.5,h-2.6,-.073,.3,3.477,.292,buff)
 }
 if(front&&f==='adolphus'&&j===0&&w>5){
   for(let x=-w*.34;x<w*.49;x+=w/3)arch(g,x,plinth-.23,w*.207,.97,trim)
 }
 if(front&&f==='cokesbury'&&j===2){
   for(let x of [-1,1])g.block(2.26*x,2.33,-.132,.382,4.351,.391,'b99d7c')
 }

 if(n>0&&top-bottom>1.6){
  let style=load?3:west||gothic||f==='sumpter'||f==='cokesbury'?2:f==='hotel'||f==='plaza'||f==='adolphus'?1:publicSide?hash%3:1
  lights(g,w,bottom,top,bays,n,style,col)
  if(close||gothic||west||f==='states'){
    let rise=(top-bottom)/n
    for(let k=0;k<bays;k++){
     let px=(k-(bays-1)*.5)*step
     if(gothic||f==='states'||f==='cokesbury'||f==='mercantile'||west){
       g.front(px-step*.47,(bottom+top)*.5,-.058,.157,top-bottom,trim)
       if(close)g.block(px-step*.44,(bottom+top)*.5,-.104,.082,top-bottom,.23,trim)
     }
     if((gothic||f==='plaza'||f==='republic'||f==='adolphus'||f==='southland')&&step>1.4&&publicSide){
      arch(g,px,top-rise*.38,Math.min(step*.57,2.36),rise*.294,trim)
      if(gothic&&close)g.pole(px-step*.46,h-.17,-.11,.211,1.372,trim,4,.022)
     }
     if(close&&publicSide&&step>1.25){
      for(let k=0;k<Math.min(n,5);k++)g.block(px,bottom+rise*(k+.142),-.074,step*.781,.11,.229,trim)
     }
    }
    if(publicSide&&n>3)for(const y of [bottom+.08,top-rise])g.front(0,y,-.085,w,.166,trim)
  }
 }
 if(hi===h&&w>1&&h>3.2){
  brow(g,w,h-.105,trim,close&&publicSide)
  if(publicSide&&close&&hash%3!==0)for(let a=-w/2+.26;a<w/2-.1;a+=.61)g.front(a,h-.473,-.112,.169,.25,trim)
 }
 if(front&&j===0&&w>4){
  if(r.id==='A10-P03')blade(g,w*.23,11,'TOWER','883126')
  if(r.id==='A8-P15')blade(g,0,9.35,'PALACE','174c51')
  if(r.id==='A1-P01')for(let y of [5.38,28.46])g.block(0,y,-.14,w,.43,.65,stone)
  if(r.id==='B1-P01'||r.id==='B1-P03')for(let k=-2;k<=2;k++){
   g.pole(k*w/5.4,4.91,-.412,.434,12.76,bone,10,.341)
   for(let y of [5.13,17.69])g.block(k*w/5.4,y,-.422,1.03,.47,1.05,bone)
  }
 }
 if(front&&j===2&&r.id==='C11-P04'){
  for(let a of [-2.41,2.41])g.block(a,h+1.075,0,.12,2.19,.117,ink)
  g.sign(0,h+1.438,-.184,6.88,1.29,'COKESBURY',cream,'702f26')
 }
 if(front&&j===2&&west&&w>8)rosette(g,0,h-1.29,-.21,.71)
 if(front&&r.id==='B4-P07'&&j===0)blade(g,w*.32,11,'MAURICE','832421')
 if(front&&r.id==='C7-P01'&&j===2)blade(g,-w*.35,12,'SOUTHLAND','832421')
 if(front&&f==='plaza'&&j===0)blade(g,-w*.34,16,'PLAZA','365b52')
 if(r.fe&&!publicSide&&w>4&&h>7&&first&&close)escapeLadder(g,0,h)
}
function* districtSurvey(g,zones,close,only=null,parcel=null){
 for(const zone of zones){
  if(zone==='D5C'||zone==='D6W'){
   const cx=zone==='D5C'?837:928
   g.set();g.tile(cx,-44,5.94,72.6,.163,'79746e')
   for(const side of [-1,1])g.tile(cx+side*2.71,-44,.18,72.6,.171,'c6b89e')
  }
  if(!only&&zone==='F4C')marillaRoad(g)
  if(zone==='F7W'){g.set();g.tile(1011,-220,5.21,72.6,.163,'7a7974');for(const x of [1008.5,1013.5])g.tile(x,-220,.17,72.6,.171,'c6b89e')}
  if(zone==='A11W'){g.set();g.tile(1100,220,5.2,72.6,.163,'7a7974')}
  if(zone==='A9N'){g.set();g.quad([[890,.163,188],[898,.163,188],[953,.163,252],[945,.163,252]],'7a7974')}
  if(zone==='E5E'){
   g.set()
   g.tile(822.44,-119.52,17.24,15.1,.163,'b2a686')
   for(let x=815;x<831;x+=3.64)for(let z=-125;z<=-113;z+=5.22){
    g.pole(x,4.76,z,.024,1.04,ink,5)
    g.pole(x,4.57,z,.234,.26,'fff2c7',8,.149)
   }
   for(let x of [814.37,827.38]){
    g.block(x,2.92,-126,.42,5.73,.47,'938566')
    g.block(x,1.39,-126,.47,2.5,.54,'51645c')
   }
  }
  if(zone==='B7W'){
   g.set();g.tile(660.345,132,5.79,64,.163,'7a7974')
   for(let x of [657.76,662.94])g.tile(x,132,.15,64,.176,'aa9d89')
   g.set(657.45,100.25);g.sign(-1.29,3.37,-.38,2.67,.439,'EXCHANGE PL.',bone,ink)
  }
  let progress=0
  const mainBatch=g
  for(const r of SECTIONS[zone]){
   // The ambiguous C12-X03 line is not evidence of an awning across City Hall.
   if(only?!only(r):prioritySections.has(r.id))continue
   if(zone==='B8E'&&wilsonPart(r.id))continue
   if(r.id==='B10-X01'||nineParts.has(r.id))continue
   if(zone==='A10'&&majesticPart(r.id))continue
   if(r.id==='C12-P01'||r.id==='C12-X03'||r.id==='C1-P01'||zone==='C10'&&mercPart(r.id)||zone==='C8'&&adolphusPart(r.id)||zone==='C9'&&(magnoliaPart(r.id)||lifePart(r.id))||zone==='B8W'&&kirbyPart(r.id)||zone==='B7E'&&gulfPart(r.id))continue
   // Keep the two potential foreground buildings independent of the rest
   // of this block, without changing any surveyed vertices or collisions.
   const part=r.id==='C2-P11'?'adjoining':r.id==='C2-P06'?'north':null
   const g=parcel?parcel(r):part&&close?((mainBatch.cutaways??={})[part]??=new Batch()):mainBatch
   g.set()
   if(only&&(r.id==='F4Ca-I07'||sixFacade(g,r)))continue
   if(westernDetail(g,r,close))continue
   if(r.f==='reserveEntry'){reserveEntry(g,r);continue}
   if(r.f==='attic'){slab(g,r,r.h,'998e7e');for(let k=0;k<r.p.length;k++){const w=trimEdge(g,...r.p[k],...r.p[(k+1)%r.p.length]);g.front(0,(r.h+r.y)/2,0,w,r.h-r.y,'d1c3ae')}continue}
   if(r.f==='portico'){portico(g,r);continue}
   if(r.f==='sanctuaryRoof'){sanctuaryRoof(g,r);continue}
   if(r.f==='shed'||r.f==='link'){terminalCover(g,r,close);continue}
   if(r.f==='skybridge'||r.f==='studio'){freightRoof(g,r);continue}
   if(!r.n){surround(g,r);continue}
   const k=hashLot(r.id)
   slab(g,r,r.h,['897b6c','897d70','998978','847a70'][k%4])
   if(r.y)slab(g,r,r.y,'746657')
   for(const [x,z,u,v,y,h,street] of r.edges){
    const w=trimEdge(g,x,z,u,v)
    streetFace(g,r,w,y,h,street,close,k)
   }
   if(r.id==='F5E-P06'){
    g.set()
    for(const [x,z] of r.p)g.pole(x,.15,z,.12,r.y,ink,8)
   }
   if(r.turrets){
    g.set()
    const corners=[[-70,22,39],[-18,22,39],[-18,22,69],[-70,22,69]]
    const ridge=p=>[p[0]<-44?-55:-33,30,54]
    for(let j=0;j<4;j++){
     const a=corners[j],b=corners[(j+1)%4]
     g.quad([a,b,ridge(b),ridge(a)],'3c4b54',.75+.1*j)
    }
    for(const [x,z,rad] of r.turrets){
     g.set();g.pole(x,0,z,rad,23.32,'a84229',16)
     for(let y of [1.4,5.14,10.6,16.21,21.5,23.31])g.pole(x,y,z,rad+.12,.36,y>20?'d89069':'877c73',16)
     for(let k=0;k<10;k++){
      const a=k*PI/5
      g.set(x-sin(a)*rad,z-cos(a)*rad,a)
      for(let j=0;j<4;j++){sash(g,0,3.1+j*5.3,1.14,2.64,close,'d89069');arch(g,0,4.44+j*5.3,1.14,.57,stone)}
     }
     g.set();g.pole(x,23.66,z,rad+.24,1.85,'3c4b54',16,rad*.82)
     g.pole(x,25.51,z,rad*.82,9.14,'3c4b54',16,.05)
     g.pole(x,34.65,z,.108,1.36,brass)
    }
   }
   if(r.wg){
    const [x,z,rad]=r.wg
    g.set(x,z)
    g.block(0,r.h+.103,0,rad*1.4,.202,rad*1.31,'705847')
    for(let s of [-1,1]){
      const x=s*rad*.674
      g.quad([[x,r.h+.195,-rad*.634],[0,r.h+.516,-rad*.634],[0,r.h+.516,rad*.634],[x,r.h+.195,rad*.634]],'7b8c91')
      if(close)for(let k=-2;k<=2;k++)g.cable([x,r.h+.21,k*rad*.3],[0,r.h+.525,k*rad*.3],.042,ebony)
    }
    g.block(0,r.h+.52,0,.075,.066,rad*1.29,ink)
   }
   if(close&&++progress%5===0)yield null
  }
  if(!only&&zone==='B10'){
    g.set(1042.41,116.66,-PI/2)
    g.block(0,32.47,0,6.87,2.91,2.19,'c18a68')
    for(let i=-2;i<=2;i++)sash(g,i*1.26,32.49,.91,1.94,close)
    g.block(0,34.05,0,7.052,.261,2.4,bone)
  }
 }
 g.set()
 return g
}
