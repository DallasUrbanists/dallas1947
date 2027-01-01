// Elm Street, March 1947. A single non-colliding detail batch, shared by
// the three tiers. Wall endpoints come from the active survey, never the camera.
function elmFrontages(){
 const m=landmarkMesh(0,[],()=>false,6000)
 const {rect,trim,loop,line,face,pos,wall,title}=m
 const ivory='ffe8b5',neon='ff5639',aqua='69dbea',black='262431',rim='987549',
  ox='691f26',paper='ecd6b6',enamel='174345',shade='423138',milk='ffefd5'
 m.illuminate(ivory,neon,aqua,milk,'c73825','eaad51','966a43')
 const alphabet={B:'06004061625303 5364655606',V:'003660',W:'0016335660',J:'0060 50551605',Z:'00600666',
  '1':'12303036 1656','9':'16656150100102135363','8':'1001021353646556160504135362615010',
  '-':'1353',"'":'3012','.':'3536'}
 const text=(s,x,y,d,w,h,color=ivory)=>title(s,x,y,d,w,h,color,alphabet)
 const xy=([x,,z])=>[x,z]
 const point=([x,z])=>{const p=metres({x,z});return [p.x,p.z]}
 function frame(id,i,j=i+1){
  const p=SECTIONS[id.split('-')[0]].find(r=>r.id===id).p
  return wall(point(p[i]),point(p[j%p.length]))
 }
 // Set a new wall plane, then restore its parent frame.
 function panel(a,b,draw){
  const l=xy(pos(0,0,0)),r=xy(pos(1,0,0))
  draw(wall(xy(pos(...a)),xy(pos(...b))))
  wall(l,r)
 }
 function fascia(x,w,y,s,col=ox){
  trim(x,y,.32,w,1.02,.34,col,1,true)
  for(const k of [-1,1])rect(x,y+k*.46,.343,w,.055,rim)
  text(s,x,y,.36,Math.min(s.length*.69,w*.87),.616)
 }
 function canvas(x,w,y,n,c){
  for(let i=0;i<n;i++){
   const l=x-w/2+i*w/n,r=l+w/n,col=i%2?paper:c
   face(pos(l,y,.22),pos(r,y,.22),pos(r,y-.66,1.6),pos(l,y-.66,1.6),col)
   rect((l+r)/2,y-.752,1.6,r-l,.184,col)
  }
  for(const k of [-1,1]){
   const u=x+k*w/2
   face(pos(u,y,.22),pos(u,y-.66,.22),pos(u,y-.66,1.6),null,c)
  }
 }
 // Back-to-back panels share a cabinet, with independent reading direction.
 function blade(x,base,top,width,paint,col=ox){
  const y=(base+top)/2,h=top-base,off=.48
  for(const t of [base+.42,top-.42])trim(x,t,off+.1,.115,.136,off+.12,black,1,true)
  trim(x,y,width+off,.364,h,width,col,1,true)
  for(const k of [-1,1]){
   const d=k*.182+x
   panel([d,0,off+(k>0?width:0)],[d,0,off+(k<0?width:0)],w=>{
    rect(w/2,y,.024,w-.12,h-.12,black)
    for(const f of [-1,1])rect(w/2+f*(w/2-.101),y,.044,.051,h-.168,neon)
    paint(w/2,w,y,h)
   })
  }
 }
 function vertical(s,x,top,step,width,col){
  Array.from(s).forEach((c,i)=>text(c,x,top-i*step,.076,width,step*.74,col))
 }
 // 01. A9S-P01. The blunt end facing Ervay, including shop glazing
 // below the weather dial. No product board above it or selected forecast.
 let w=frame('A9S-P01',3),x=w/2
 trim(x,2.095,.146,w-.04,3.91,.15,paper,1,true)
 for(let i=0;i<5;i++){
  const u=(i+.5)*w/5
  rect(u,1.655,.162,w/5-.085,2.58,enamel)
  rect(u,2.534,.18,w/5-.085,.32,'966a43')
  rect(u,1.446,.184,.049,2.156,rim)
 }
 for(const f of [-1,1])trim(x+f*w*.351,8.45,-.42,.19,10.26,1.8,black,1,true)
 trim(x,9.03,.452,w+.08,7.58,.71,black,1,true)
 // F028 and F018. The horizontal light bands stop behind the dial.
 // Keep the dark intervals distinct from the illuminated sponsor field.
 rect(x,9.72,.47,w-.202,4.24,shade)
 for(let i=0;i<3;i++){
  const y=7.98+i*1.748
  rect(x,y,.483,w-.202,.57,'eaad51')
  for(const side of [-1,1])rect(x+side*(w/2-.185),y,.494,.148,.57,ivory)
 }
 for(const side of [-1,1])for(let j=0;j<2;j++){
  rect(x+side*(w/2-.49-j*.146),12.32,.539,.093,.21,ivory)
 }
 rect(x,6.464,.48,w-.227,2.253,'c73825')
 text("TOMORROW'S WEATHER",x,12.32,.54,w-1.64,.417)
 const arc=(r,t,d,col)=>loop(x,8.054,d,r,r,t,col,0,Math.PI,38)
 arc(3.29,0,.501,black)
 arc(3.38,.074,.523,ivory)
 arc(2.565,0,.532,'eaad51')
 // Fixed fan behind the horizon. No lit forecast word or pointer.
 for(let i=0;i<9;i++){
  const a=(i+.5)*Math.PI/9
  const ray=r=>[x+r*Math.cos(a),8.054+r*Math.sin(a)]
  const [u,v]=ray(1.083),[l,h]=ray(2.462)
  line(u,v,l,h,.543,.084,milk)
 }
 for(let j=0;j<=20;j++){
  const a=j*Math.PI/20
  const tick=(r)=>[x+r*Math.cos(a),8.054+r*Math.sin(a)]
  const [u,v]=tick(3.178),[l,h]=tick(j%5?3.004:2.81)
  line(u,v,l,h,.557,.057,ivory)
 }
 arc(1.046,0,.551,neon)
 arc(.813,0,.571,ivory)
 for(let i=0;i<6;i++)rect(x,7.717+i*.086,.554,5.42-i*.633,.055,ivory)
 // Sloped, linked strokes on the lower sponsor panel.
 const script=[
  [[1.25,1.3],[1.45,1.57],[1.42,1.75],[1.19,1.8],[.82,1.58],[.41,1.05],[.23,.59],[.26,.29],[.49,.16],[.82,.23],[1.3,.53]],
  [[1.91,.99],[1.59,1.04],[1.29,.77],[1.17,.48],[1.24,.31],[1.48,.33],[1.83,.67],[1.91,.99],[2.12,.84]],
  [[2.62,.87],[2.58,1.04],[2.35,1.01],[2.05,.71],[1.96,.44],[2.1,.29],[2.4,.39],[2.67,.65]],
  [[3.38,.88],[3.23,1.04],[2.99,.98],[2.7,.63],[2.65,.34],[2.83,.31],[3.23,.62],[3.48,1.05],[3.13,.34],[3.34,.34],[3.56,.52]]]
 for(let part=0;part<2;part++){
  const paths=script.slice()
  if(part)paths[2]=[[1.81,.53],[2.51,1.26],[2.72,1.68],[2.61,1.74],[2.23,1.29],[1.91,.61],[1.93,.31],[2.12,.31],[2.76,.75]]
  for(const path of paths)for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[c,d]=path[j],u=x-3.55+part*3.61
   line(u+a,5.477+b,u+c,5.477+d,.57,.128,milk)
  }
 }
 line(x-.142,6.58,x+.267,6.58,.57,.129,milk)
 w=frame('A9S-P03',0)
 // Leave the last bay outside the directory's 1713–1801 range.
 const span=w*.84
 fascia(span/2,span,4.26,"HAVERTY'S",enamel)
 for(let i=0;i<5;i++){
  const a=span/5,u=(i+.5)*a
  canvas(u,a-.092,3.777,9,enamel)
  if(i)trim(i*a,7.943,.294,.175,6.28,.302,paper,1,true)
  rect(u,3.026,.207,a-.277,.255,'966a43')
 }
 blade(1.4,4.952,14.23,2.176,(x,w,y,h)=>{
  // F028. The projecting cabinet carries a rounded cap on both
  // faces. Keep the convention star in F018 out of the model.
  loop(x,14.175,.02,w/2,w*.377,0,enamel,0,Math.PI,18,.184)
  loop(x,14.175,.054,w/2-.07,w*.377-.07,.056,ivory,0,Math.PI,18)
  vertical("HAVERTYS",x,13.16,1.002,1.246,ivory)
  text("FURNITURE",x,5.427,.091,1.76,.256)
  line(x+.4,6.835,x+.286,6.618,.089,.061,ivory)
 },enamel)
 // B9-P09 west advertising face. Do not extrapolate a pitched roof
 // across the sales floors, stair or fan housing from the silhouette.
 w=frame('B9-P09',3)
 trim(w/2,21.9,.178,w-.152,2.66,.222,enamel,1,true)
 text('VOLK',w/2,21.9,.219,w-.633,1.514,paper)
 w=frame('B9-P09',7,3)
 fascia(w/2,8.55,4.845,'VOLK BROS.',enamel)
 for(const f of [-1,1])canvas(w/2+f*w*.295,w*.361,4.353,16,enamel)
 // 02. East return lettering is paint. The hanging T and its
 // vertical GOETTINGER are electrically lit, readable both ways.
 w=frame('B10-P01',1)
 blade(2.115,6.28,21.04,2.49,(u,a)=>{
  trim(u,20.169,.104,4.93,1.538,.286,black,1,true)
  // F016. Repeated rails wrap around the shoulders of the projecting T.
  // Keep the bars behind the letters and off the painted east wall.
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const r=.39+.105*i,x=u+s*1.28
   const arc=(a,b)=>loop(x,19.4,.061,r,r,.043,rim,a,b,9)
   if(s<0)arc(Math.PI,1.5*Math.PI)
   else arc(1.5*Math.PI,2*Math.PI)
   line(x,19.4-r,u+s*(1.28-r),19.4-r,.061,.043,rim)
   rect(u+s*(1.28-r),12.79,.061,.042,13.22-2*r,rim)
   const a=s<0?Math.PI/2:0
   loop(u+s*.52,20.943,.071,r,r,.046,rim,a,a+Math.PI/2,9)
   rect(u,20.943+r,.071,1.04,.045,rim)
  }
  text('TITCHE',u,20.15,.128,4.373,.988,milk)
  vertical('GOETTINGER',u,18.55,1.262,1.312,ivory)
 },enamel)
 // Return spans P03, R01/R02 and the north portion of R04.
 const east=(id)=>SECTIONS.B10.find(r=>r.id===id).edges.find(e=>e[1]<e[3]&&e[0]>998)
 const a=east('B10-R04'),b=east('B10-P03')
 w=wall(point(a.slice(0,2)),point(b.slice(2,4)))
 rect(w/2,24,.145,w-.21,8.07,'885c49')
 for(const [i,s] of ['TITCHE-','GOETTINGER','CO.'].entries()){
  text(s,w/2,26.708-i*2.839,.18,[11.442,17.92,4.884][i],2.154,'f6e7cf')
 }
 w=frame('B10-P08',2)
 fascia(w/2,w-.114,3.904,"HALL'S",ox)
 canvas(w/2,w-.22,3.388,16,ox)
 blade(w*.43,4.72,12.781,2.074,(u,a)=>{
  // F026 / F002. Wider address panel, distinct from the vertical name.
  rect(u,12.227,.063,a+.39,1.098,black)
  for(const k of [-1,1])rect(u,12.227+k*.504,.071,a+.39,.058,rim)
  text('1918',u,12.234,.089,1.843,.555)
  vertical('HALLS',u,11.029,1.283,1.24,ivory)
  line(u+.226,6.787,u+.099,6.555,.094,.108,ivory)
 })
 const front=(id)=>{
  const e=SECTIONS.B10.find(r=>r.id===id).edges.find(e=>e[1]>160&&e[0]-e[2]>2)
  return wall(point(e.slice(0,2)),point(e.slice(2,4)))
 }
 // Wales at 1914. Only the short name is clear across the two views.
 w=front('B10-P06')
 blade(w/2,5.45,7.59,3.03,u=>{
  text('WALES',u,6.877,.088,2.66,.66,milk)
  rect(u,6.397,.061,2.62,.044,rim)
 },enamel)
 // Ben Morris Jewelry, 1924-A. Other shared addresses retain plain bays.
 w=front('B10-P10')
 fascia(w*.754,w*.46,3.67,'BEN MORRIS',enamel)
 blade(w*.774,4.42,11.385,1.667,(x,w)=>{
  vertical('BEN',x,10.786,.674,.933,ivory)
  vertical('MORRIS',x,8.511,.655,.952,milk)
 },enamel)
 for(const lot of ['B10-P04','B10-P06','B10-P07','B10-P09']){
  w=front(lot)
  const n=Math.ceil(w/6)
  for(let i=0;i<n;i++)canvas((i+.5)*w/n,w/n-.296,3.71,12,lot==='B10-P07'?ox:enamel)
 }
 // 03. Supplemental canopy returns and light banks, independent of the
 // streamed ornamental meshes. No booking or price is assigned to March 2.
 function reader(w,base,depth,h){
  rect(w/2,base,depth,w-.119,h,black)
  rect(w/2,base,depth+.018,w-.236,h-.205,'eaad51')
  for(const y of [-.16,.16])rect(w/2,base+y*h,depth+.03,w-.243,.029,shade)
  for(const f of [-1,1]){
   rect(w/2,base+f*(h/2-.063),depth+.038,w-.128,.057,neon)
   const count=Math.floor(w/.192)
   for(let i=0;i<count;i++)rect((i+.5)*w/count,base+f*(h/2-.127),depth+.042,.068,.061,ivory)
  }
 }
 // Both the opening photograph and the postcard leave the Capitol
 // arch exposed. Trace the bent neon returns instead of adding a box.
 w=frame('A8-P08',0)
 x=w/2
 for(const f of [-1,1]){
  for(let j=0;j<4;j++){
   const u=x+f*(6.38-j*.203),v=x+f*4.69,h=9.74-j*.23
   line(u,6.71,u,h,.224,.069,aqua)
   line(u,h,v,h,.224,.069,aqua)
   line(v,h,v,h-.214,.224,.069,aqua)
  }
  for(let i=0;i<10;i++){
   const k=f*(x-.247),y=4.21+i*.561
   line(x+k-.157*f,y,x+k+.157*f,y+.561,.256,.061,neon)
   line(x+k+.157*f,y,x+k-.157*f,y+.561,.256,.061,neon)
  }
 }
 for(let i=0;i<30;i++){
  const a=i*Math.PI/30,b=(i+1)*Math.PI/30
  line(x+4.308*Math.cos(a),4.166+4.308*Math.sin(a),x+4.308*Math.cos(b),4.166+4.308*Math.sin(b),-.063,.074,ivory)
 }
 w=frame('A8-P09',0)
 x=w/2
 for(const f of [-1,1]){
  const u=x+f*(x-.095)
  panel([u,0,f<0?0:2.65],[u,0,f<0?2.65:0],s=>reader(s,4.213,.015,1.45))
  for(let i=0;i<3;i++)rect(x+f*(.49+.172*i),10.686,.157,.085,4.612-i*.472,i===0?neon:ivory)
 }
 for(const y of [3.488,3.71,4.91])rect(x,y,2.745,w-.183,.069,neon)
 w=frame('A8-P15',0)
 for(const f of [-1,1]){
  const u=w/2+f*.257
  panel([u,0,f<0?0:4.056],[u,0,f<0?4.056:0],s=>{
   for(const y of [6.77,7.789])for(let i=0;i<18;i++)
    rect(s/2+(i-8.5)*.202,y,.084,.064,.072,ivory)
  })
 }
 // F012 and the lower shoe panel visible in F010/F011. The sign hangs
 // from the lower corner shop, independently of the Hite wall paint.
 frame('B8E-P01',2)
 const shoeX=2.95,blockLetters={S:'600003636606',O:'0060660600',U:'00066660'}
 for(const h of [4.29,8.57])trim(shoeX,h,1.52,.13,.108,1.55,black,1,true)
 trim(shoeX,6.415,2.67,.29,5.21,1.22,black,1,true)
 trim(shoeX,3.83,2.78,.29,.84,2.46,black,1,true)
 for(const side of [-1,1]){
  const u=shoeX+side*.145
  panel([u,0,side>0?2.78:.32],[u,0,side>0?.32:2.78],span=>{
   const center=span/2-side*.51
   loop(center,9.02,.012,.61,.61,0,black,0,Math.PI,8)
   loop(center,9.02,.027,.54,.54,.052,m.pale,0,Math.PI,8)
   for(const k of [-1,1])rect(center+k*.514,6.64,.027,.052,4.76,m.pale)
   for(const [j,ch] of [...'PAULS'].entries())title(ch,center,8.91-j*.992,.036,.78,.688,m.pale,blockLetters)
   text("'",center+.317,5.33,.036,.27,.225,m.pale)
   title('SHOES',span/2,3.83,.036,2.31,.48,m.pale,blockLetters)
  })
 }
 // F084. Light divisions in the upper Stone triplets. Mirror the
 // tower frame in main-hotels.ts without changing R3 face indices.
 const bayWidth=frame('B8E-P11',3,8)/7
 for(let k=6;k<12;k++)for(let i=0;i<7;i++)for(const side of [-1,1]){
  const u=bayWidth*(i+.5+side*.135)
  trim(u,8.954+k*3.516+1.8325,.064,.128,2.195,.425,m.pale,1,true)
 }
 // F017. Perforated panel over the broad west sash of the Palace.
 // The grid spacing is illustrative. Keep the R3 mesh indices intact.
 {
  const x=frame('A8-P15',0)*1.5/8
  rect(x,12.38,.034,1.62,.56,'c1aa8e')
  for(let i=0;i<8;i++)for(let j=0;j<3;j++)
   rect(x+(i-3.5)*.185,12.38+(j-1)*.153,.052,.094,.082,'756253')
 }
 return m.finish()
}
