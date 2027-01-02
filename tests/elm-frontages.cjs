// Run with node tests/standalone.cjs --elm. Use the shipped renderer's
// survey frame, including the real camera and walking predicates.
const assert=require('node:assert/strict')
module.exports=state=>{
 const data=state(`(()=>{
  const tiers=[],sites=prioritySites.filter(s=>['Volk','Capitol','Rialto','Palace','Titche','Liggett','Melba'].includes(s.name))
  const {p,c,uv,surveyMetres}=elmFrontages()
  // F052. A rear photograph must not be fitted by stretching the
  // registered Pacific edge or assuming a second entrance. Test the
  // actual metric registration used by the renderer, not grid units.
  const towerRear=SECTIONS.A10.find(r=>r.id==='A10-P02')
  const [tr,tr2]=towerRear.p.slice(2,4).map(([x,z])=>metres({x,z}))
  const span=Math.hypot(tr.x-tr2.x,tr.z-tr2.z)
  if(Math.abs(span-16.870)>.003||towerRear.h!==10.973||Math.abs(tr2.z-tr.z)>.001)
   throw Error('F052 Pacific edge changed; recheck the photo diagnostic')
  if(611-344*span/towerRear.h<80)throw Error('F052 rejected frontal fit unexpectedly agrees')
  // F016. Check the upper Titche rails independently of the old crossbar.
  function crest(points,x,z,h){
   let n=0
   for(let k=0;k<points.length;k+=3){
    if(Math.abs(points[k]-x)<.22&&Math.abs(points[k+2]-z)<1.6&&
       points[k+1]>h&&points[k+1]<h+.45)n++
   }
   if(n<12)throw Error('Missing F016 crest '+[x,z,h,n])
  }
  crest(p,1126.5,158.6,21.25)
  // F026. Wales belongs over the Elm frontage of B10-P06. The
  // opposite edge would bury the sign in the adjoining shop.
  function litFaces(mesh,x,z,y0,y1){
   const count=[0,0]
   for(let k=0;k<mesh.p.length;k+=3){
    const dx=mesh.p[k]-x,y=mesh.p[k+1]
    if(Math.abs(dx)<.55&&Math.abs(mesh.p[k+2]-z)<2&&y>y0&&y<y1&&mesh.uv[k/3*2]===-7.25)count[Number(dx>0)]++
   }
   if(Math.min(...count)<12)throw Error('Missing illuminated sign face '+[x,z,count])
  }
  litFaces({p,uv},1156.1,158.8,6.5,7.24)
  litFaces({p,uv},1173.34,158.1,11.9,12.55)
  // F028. Both faces of the cap and the exposed ends of the stripes.
  litFaces({p,uv},1016.42,182.3,14.3,15.1)
  for(const edge of [184.65,191.9]){
   const levels=new Set()
   for(let k=0;k<p.length;k+=3){
    const y=p[k+1]
    if(Math.abs(p[k]-982.5)<.65&&Math.abs(p[k+2]-edge)<.16&&y>7.62&&y<11.9&&uv[k/3*2]===-7.25)
     levels.add(Math.round(y*100))
   }
   if([...levels].sort((a,b)=>a-b).join()!=='770,827,944,1001,1119,1176')throw Error('Weather bands '+edge+' '+[...levels])
  }
  // F012. Both reading directions must put the tall name on the
  // outer stem of the L. Test depth in the sloping Elm wall frame.
  const [a,b]=SECTIONS.B8E.find(r=>r.id==='B8E-P01').p.slice(2,4).map(([x,z])=>metres({x,z}))
  const len=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/len,v=(b.z-a.z)/len
  const letters=[new Set(),new Set()],feet=[0,0]
  for(let j=0;j<p.length;j+=3){
   const x=p[j]-a.x,z=p[j+2]-a.z,y=p[j+1],along=x*u+z*v-2.95,d=x*v-z*u
   if(Math.abs(along)>.25||d<0||d>3)continue
   const tag=uv[j/3*2],side=Number(along>0)
   if(tag===-7.25||y<3.4||y>9.754)throw Error('Paul’s light or clearance')
   if(Math.abs(Math.abs(along)-.181)>.001||tag!==-6)continue
   if(y<4.25){feet[side]++;continue}
   if(d<1.45||d>2.67)throw Error('Paul’s name off cabinet')
   letters[side].add(Math.round((8.91-y)/.992))
  }
  if(letters.some(s=>s.size!==5)||Math.min(...feet)<60)throw Error('Paul’s missing face')
  // F084. Two dividers per Stone group on six upper floors.
  const fronts=new Set(),heights=new Set()
  for(let j=0;j<p.length;j+=3){
   if(p[j]>820&&p[j]<820.11&&p[j+1]>30&&p[j+1]<51&&p[j+2]>96&&p[j+2]<127){
    if(uv[j/3*2]!==-6)throw Error('Praetorian divider material')
    fronts.add(Math.round(p[j+2]*1000))
    heights.add(Math.round(p[j+1]*1000))
   }
  }
  if(fronts.size!==28||heights.size!==12)throw Error('Stone divider edges '+fronts.size)
  let lit=0
  for(let j=0;j<uv.length;j+=2)if(uv[j]===-7.25)lit++
  if(!surveyMetres||p.length!==c.length||p.length/3!==uv.length/2||
     ![p,c,uv].every(a=>a.every(Number.isFinite)))throw Error('Elm attribute mismatch')
  for(let i=0;i<3;i++){
   uiPrefs.quality=['low','medium','high'][i]
   // F033. Measure both returns normal to the surveyed Elm edge.
   {
    const shop=SECTIONS.A8.find(r=>r.id==='A8-P07'),g=new Batch()
    const [x,z,u,v,lo,hi,street]=shop.edges[0],w=trimEdge(g,x,z,u,v)
    streetFace(g,shop,w,lo,hi,street,i>0,hashLot(shop.id))
    const back=[new Set(),new Set()]
    for(let k=0;k<g.p.length;k+=3){
     const dx=g.p[k]-(x+u)/2,dz=g.p[k+2]-(z+v)/2
     const depth=(dz*(u-x)-dx*(v-z))/w,along=(dx*(u-x)+dz*(v-z))/w
     if(depth<-.07||depth>.84)throw Error('F033 shop envelope')
     if(Math.abs(depth-(along<0?.83:.46))<.001)back[Number(along>0)].add(along.toFixed(3))
    }
    if(back.map(s=>[...s].sort().join(',')).join('/')!=='-0.186,-1.476/0.186,1.026')throw Error('F033 unequal shop recesses')
   }
   // F015. Use the actual public edges. The survey starts the polygon
   // on a party wall, whereas the Fox generator starts at Elm.
   const fox=finishAdolphus(prioritySites.find(s=>s.name==='Cinema').build(i))
   const badges=[0,0]
   for(let k=0;k<fox.p.length;k+=3){
    const x=fox.p[k]-682.2483,y=fox.p[k+1],z=fox.p[k+2]
    if(Math.abs(Math.abs(x)-.244)<.001&&y>4.23&&y<4.99&&z>179&&z<181&&fox.uv[k/3*2]===-6)badges[Number(x>0)]++
   }
   if(Math.min(...badges)<40)throw Error('Fox repeat missing '+badges)
   for(const id of ['A7-P12','A7-P14']){
    const shop=SECTIONS.A7.find(r=>r.id===id),g=new Batch()
    const [x,z,u,v,lo,hi,street]=shop.edges[0],w=trimEdge(g,x,z,u,v)
    streetFace(g,shop,w,lo,hi,street,i>0,hashLot(id))
    const panels=[new Set(),new Set()],sills=new Set()
    for(let k=0;k<g.p.length;k+=3){
     const px=g.p[k],py=g.p[k+1],pz=g.p[k+2]
     if(Math.abs(pz-(z-.061))<.001&&Math.abs(py-(id==='A7-P12'?5.3:5))<.001)sills.add(px.toFixed(3))
     if(pz<z-2){
      if(py<4.4||pz<z-4.2||px<u-.45||px>u)throw Error('Roos clearance')
      if(g.uv[k/3*2]>=0)panels[Number(px>u-.26)].add(py.toFixed(3))
     }
    }
    if(sills.size!==(id==='A7-P12'?8:12))throw Error('Elm opening count '+[id,sills.size])
    if(panels.some(face=>face.size!==(id==='A7-P14'?6:0)))throw Error('Roos board '+id)
   }
   const track=[],meshes={}
   const tower=finishAdolphus(buildPetroleum(i))
   litFaces(tower,1120.18,181.5,15.5,16.3)
   // F053. Audit the existing D499-based fixture, not a new lamp installation.
   // Convert from metric game vertices into the fifth-of-seven bay front frame.
   // Only the exact soffit planes count; the luminous kiosk band is elsewhere.
   {
    const [a,b]=SECTIONS.A10.find(r=>r.id==='A10-P03').p.slice(0,2).map(([x,z])=>metres({x,z}))
    const span=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/span,uz=(b.z-a.z)/span
    const strips=new Set(),seams=new Set(),lamps=new Set(),rows=new Set()
    for(let k=0;k<tower.p.length;k+=3){
     const x=tower.p[k]-a.x,z=tower.p[k+2]-a.z,y=tower.p[k+1],u=x*ux+z*uz-span*4.5/7,d=-x*uz+z*ux
     if(Math.abs(u)>2.5||Math.abs(d)>5.5)continue
     if(Math.abs(y-3.681)<.0005&&tower.uv[k/3*2]===-7.25)strips.add(Math.round(u*1000))
     if(Math.abs(y-3.675)<.0005&&Math.abs(Math.abs(u)-.181)<.001)seams.add(Math.round(d*1000))
     if(tower.uv[k/3*2]!==-7.25)continue
     if(i===2&&Math.abs(y-3.639)<.0005&&Math.abs(u+.326)<.001){
      const step=(d-.117)/.253
      if(Math.abs(step-Math.round(step))>.004)continue
      lamps.add(Math.round(step))
     }
     if(i===2&&Math.abs(y-3.639)<.0005&&Math.abs(d-.117)<.001){
      for(let j=0;j<8;j++)if(Math.abs(Math.abs(u)-(.326+j*.224))<.001)rows.add(Math.round(u*1000))
     }
     if(i===1&&Math.abs(y-3.656)<.0005&&Math.abs(u+.377)<.001)lamps.add(Math.round((d-.117)/.761))
    }
    if(Math.abs(span-31.175)>.002||strips.size!==(i?2:0)||seams.size!==(i===2?30:0)||lamps.size!==[0,7,20][i]||rows.size!==(i===2?16:0))
     throw Error('F053 modeled ceiling audit '+[i,span,strips.size,seams.size,lamps.size,rows.size])
    if(i===2){
     const a=[...seams].sort((a,b)=>a-b)
     if(a.some((x,j)=>j>1&&j%2===0&&Math.abs(x-a[j-2]-357)>1))throw Error('F053 panel pitch')
     if(Math.abs(.253/.357-.709)> .002)throw Error('F053 lamp to panel pitch')
    }
   }
   // F054. D500 is an inner doorway; the recessed exterior model only
   // borrows its motif. Audit the two loop positions in the surveyed frame.
   {
    const [a,b]=SECTIONS.A10.find(r=>r.id==='A10-P03').p.slice(0,2).map(([x,z])=>metres({x,z}))
    const span=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/span,uz=(b.z-a.z)/span
    const halves=[[],[]]
    for(let k=0;k<tower.p.length;k+=3){
     const x=tower.p[k]-a.x,z=tower.p[k+2]-a.z,y=tower.p[k+1],u=x*ux+z*uz-span*4.5/7,d=-x*uz+z*ux
     if(Math.abs(d-5.176)>.0005||y<1.5||y>2.3||Math.abs(u)>1.4)continue
     halves[u>0?1:0].push([u,y])
    }
    if(i===0){if(halves.some(a=>a.length))throw Error('F054 Low motif unexpectedly detailed')}
    else for(let j=0;j<2;j++){
     const v=halves[j],ys=v.map(p=>p[1]),xs=v.map(p=>p[0])
     if(v.length!==[0,252,336][i]||Math.abs(Math.max(...ys)-Math.min(...ys)-.450)>.001||
        Math.abs((Math.max(...ys)+Math.min(...ys))/2-1.908)>.001||
        Math.abs((Math.max(...xs)+Math.min(...xs))/2-(j?1:-1)*.985)>.001)
       throw Error('F054 existing paired motif '+[i,j,v.length,Math.min(...ys),Math.max(...ys)])
    }
   }
   // F009. Check both the paired openings and the unbroken wall beyond.
   // The east wall runs north from the Elm corner, slightly off the grid.
   const east=SECTIONS.A10.find(r=>r.id==='A10-P03').p.map(([x,z])=>metres({x,z}))
   const ex=east[2].x-east[1].x,ez=east[2].z-east[1].z,lenE=Math.hypot(ex,ez)
   const eastRows=[new Set(),new Set()],cap=new Set()
   for(let k=0;k<tower.p.length;k+=3){
    const x=tower.p[k]-east[1].x,y=tower.p[k+1],z=tower.p[k+2]-east[1].z
    const u=(x*ex+z*ez)/lenE,d=(x*ez-z*ex)/lenE
    if(y>12&&y<53.6&&d>.01&&d<.35&&u>1&&u<lenE-1){
     if(u>lenE*.3)throw Error('F009 east wall interrupted '+[i,u,y])
     if(Math.abs(d-.062)<.0005)eastRows[Number(u>lenE*.188)].add(Math.round(y*100))
    }
    if(d>-4.39&&d<-4.29&&u>3.5&&u<lenE-3.5&&y>67.8&&y<68.9)
     cap.add(Math.floor((u-3.443)/((lenE-6.886)/5)))
   }
   if(eastRows.some(r=>r.size!==28)||!eastRows[0].isSubsetOf(eastRows[1])||cap.size!==5)
    throw Error('F009 paired returns or crown '+[i,eastRows[0].size,eastRows[1].size,cap.size])
   // F010. Both west returns must carry non-emissive paint above the adjacent roof.
   function paint(mesh,x0,x1,y0,y1,z0,z1){
    let count=0
    for(let k=0;k<mesh.p.length;k+=3){
     const x=mesh.p[k],y=mesh.p[k+1],z=mesh.p[k+2]
     if(x>x0&&x<x1&&y>y0&&y<y1&&z>z0&&z<z1){
      const tag=mesh.uv[k/3*2]
      if(tag===-7.25||tag!==-6&&mesh.c[k]>.784&&mesh.c[k+1]>.73)throw Error('Emissive wall paint '+[x,y,z,tag])
      count++
     }
    }
    if(count<90)throw Error('Missing F010 paint '+[x0,i,count])
   }
   // F085. Work along the surveyed Market edge. A central stile separates
   // the lights. Two bars at thirds would turn the pair into a triplet.
   const katy=finishAdolphus(prioritySites.find(s=>s.name==='Katy').build(i)).p
   const ring=SECTIONS.C3W.find(r=>r.id==='C3W-P06').p.map(([x,z])=>metres({x,z}))
   const dx=ring[0].x-ring[3].x,dz=ring[0].z-ring[3].z,len=Math.hypot(dx,dz),bay=len/6
   const centers=new Set(),attic=new Set()
   for(let k=0;k<katy.length;k+=3){
    const x=katy[k]-ring[3].x,z=katy[k+2]-ring[3].z,h=katy[k+1]
    const along=(dx*x+dz*z)/len,d=(dz*x-dx*z)/len
    if(along<0||along>=len)continue
    const b=Math.floor(along/bay),off=Math.abs(along-(b+.5)*bay)
    if(Math.abs(h-4.592)<.001&&Math.abs(d-(i?-.246:.032))<.001){
     if(off<.09)centers.add(b)
     if(off>.4&&off<.7)throw Error('Katy triplet on Market')
    }
    if(Math.abs(h-22.36)<.001&&Math.abs(off-bay*.103)<.001)attic.add(b)
   }
   if(centers.size!==6||attic.size!==6)throw Error('Missing Katy pairs '+[i,centers.size,attic.size])
   const annex=finishAdolphus(buildWilson(i))
   const rows=[0,0,0]
   for(let k=0;k<annex.p.length;k+=3){
    const x=annex.p[k],y=annex.p[k+1],z=annex.p[k+2]
    if(annex.uv[k/3*2]!==-3||x<889.9||x>890.4||z<127.3||z>157.1||y<25)continue
    if(z>149.75&&y<43)throw Error('Sash across Green paint')
    rows[y>44?0:z>142.26?1:2]++
   }
   if(rows.join()!=='60,90,120')throw Error('Wilson west sash '+rows)
   paint(annex,889.87,890.1,18,42,150,157)
   // F019. Check the two end wheels on each face in the surveyed Elm frame.
   {
    const q=finishAdolphus(prioritySites.find(s=>s.name==='Queen').build(i)).p
    const [a,b]=SECTIONS.A8.find(r=>r.id==='A8-P03').p.slice(0,2).map(([x,z])=>metres({x,z}))
    const dx=b.x-a.x,dz=b.z-a.z,w=Math.hypot(dx,dz),hubs=new Set(),spokes=new Set()
    for(let k=0;k<q.length;k+=3){
     const x=q[k]-a.x,z=q[k+2]-a.z,y=q[k+1]-8.434
     const face=(dx*x+dz*z)/w-w/2,offset=(dz*x-dx*z)/w-2.04
     if(Math.abs(Math.abs(offset)-1.46)>.27||Math.abs(y)>.27)continue
     const key=(face>0?2:0)+(offset>0?1:0)
     if(Math.abs(Math.abs(face)-.15)<.001&&Math.abs(y)<.001)hubs.add(key)
     if(Math.abs(Math.abs(face)-.155)<.001)spokes.add(key)
    }
    if(hubs.size!==4||spokes.size!==(i?4:0))throw Error('Queen sign '+[i,hubs.size,spokes.size])
   }
   const hite=finishAdolphus(prioritySites.find(s=>s.name==='Hite').build(i))
   paint(hite,828.68,828.8,9.754,12.802,147,157.15)
   // F012. Pale field and dark lettering, measured on separate planes.
   let field=0,ink=0
   for(let j=0;j<hite.p.length;j+=3){
    const x=hite.p[j],y=hite.p[j+1]
    if(y<9.754||y>12.802)continue
    if(Math.abs(x-828.7603)<.001&&hite.uv[j/3*2]===-6)field++
    if(Math.abs(x-828.7273)<.001&&hite.c[j]<.55)ink++
   }
   if(field!==6||ink<90)throw Error('Grant’s wall contrast '+[field,ink])
   for(const s of sites){
    const m=finishAdolphus(s.build(i))
    let n=0
    for(let k=0;k<m.uv.length;k+=2)if(m.uv[k]===-7.25)n++
    if(s.name==='Rialto'){
     const [a,b]=SECTIONS.A8.find(r=>r.id==='A8-P09').p.map(([x,z])=>metres({x,z}))
     const w=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/w,v=(b.z-a.z)/w
     // F035. Measure the glass, rim and skirt about the unchanged booth axis.
     const ribs=new Set(),posts=[],glass=[],cap=[]
     for(let j=0;j<m.p.length;j+=3){
      const dx=m.p[j]-a.x,dz=m.p[j+2]-a.z,y=m.p[j+1],x=dx*u+dz*v-w/2,d=dx*v-dz*u+.73
      const radius=Math.hypot(x,d),tag=m.uv[j/3*2]
      if(radius>.6)continue
      if(y<1&&Math.abs(radius-.508)<.0005)ribs.add(Math.round(y*1000))
      if(Math.abs(y-1.94)<.002&&tag===-3)glass.push(radius)
      if(Math.abs(y-1.94)<.002&&d>0&&Math.abs(radius-.495)<.002)posts.push(x)
      if(Math.abs(y-2.155)<.002)cap.push(radius)
     }
     if(!cap.length||!glass.length||glass.some(r=>Math.abs(r-.48)>.002)||Math.abs(Math.max(...cap)-.39)>.002||
        ![-.46,-.20,.20,.46].every(x=>posts.some(p=>Math.abs(p-x)<.021))||
        [...ribs].sort().join()!=='490,525,690,725,890,925')throw Error('F035 booth '+[i,...ribs])
     const rows=Array.from({length:6},()=>new Set())
     for(let j=0;j<m.p.length;j+=3){
      if(m.uv[j/3*2]!==-7.25||Math.abs(m.p[j+1]-3.388)>.002)continue
      const dx=m.p[j]-a.x,dz=m.p[j+2]-a.z,x=dx*u+dz*v,d=dx*v-dz*u
      const k=Math.round((d-.26)/.45),col=Math.round((x-.22)*68/(w-.44)-.5)
      if(!rows[k]||Math.abs(d-(.26+k*.45))>.058||col<0||col>=68||
         Math.abs(Math.abs(x-.22-(col+.5)*(w-.44)/68)-.028)>.002)throw Error('F034 lamp position '+[i,x,d])
      rows[k].add(col)
     }
     if(rows.some(r=>r.size!==68))throw Error('F034 canopy lamps '+[i,...rows.map(r=>r.size)])
    }
    if(s.name==='Palace'){
     // F017. Measure glass in the wall plane. Counting frame vertices
     // would miss a change in width with the same number of sashes.
     const [a,b]=SECTIONS.A8.find(r=>r.id==='A8-P15').p.map(([x,z])=>metres({x,z}))
     const w=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/w,v=(b.z-a.z)/w
     const panes=[[],[],[]],tops=new Set()
     for(let j=0;j<m.p.length;j+=3){
      const dx=m.p[j]-a.x,dz=m.p[j+2]-a.z,y=m.p[j+1],x=dx*u+dz*v,d=dx*v-dz*u
      if(x<0||x>=3*w/8)continue
      if(Math.abs(y-14.457)<.002&&Math.abs(d)<.002)tops.add(x.toFixed(2))
      if(m.uv[j/3*2]===-3&&Math.abs(d-(i?-.3:.018))<.002&&y>8.8&&y<11.3)
       panes[x<.84*w/8?0:x<2.16*w/8?1:2].push(x)
     }
     const widths=panes.map(row=>(Math.max(...row)-Math.min(...row)).toFixed(2))
     if(widths.join()!=='0.86,1.82,0.86'||tops.size!==4)throw Error('Palace west sash or pinnacles '+[i,widths,tops.size])
    }
    if(s.name==='Capitol'){
     // F037. Count the centers and edges of the five circles behind the outer arch.
     // Work in the sloping wall plane so the paired lights cannot
     // accidentally pass this check in an adjacent facade or at grade.
     const [a,b]=SECTIONS.A8.find(r=>r.id==='A8-P08').p.map(([x,z])=>metres({x,z}))
     const w=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/w,v=(b.z-a.z)/w
     const heads=new Set(),lights=new Set()
     for(let k=0;k<m.p.length;k+=3){
      const dx=m.p[k]-a.x,dz=m.p[k+2]-a.z,y=m.p[k+1]
      if(Math.abs(dx*v-dz*u+1.59)>.002)continue
      const x=dx*u+dz*v-w/2
      if(Math.abs(y-5.56)<.002)heads.add(Math.round(x*100))
      if(Math.abs(y-5.185)<.002)lights.add(Math.round(x*1000))
     }
     if([...heads].sort((a,b)=>a-b).join()!=='-361,-344,-327,-189,-172,-155,-17,0,17,155,172,189,327,344,361'||lights.size!==20)
      throw Error('Capitol arcade '+[i,[...heads],lights.size])
    }
    if(s.name==='Melba'){
     // F030. Measure the horizontal name on the front panel separately
     // from the crown, copy rails, vertical sign and two side faces.
     const [a,b]=SECTIONS.A10.find(r=>r.id==='A10-P05').p.map(([x,z])=>metres({x,z}))
     const w=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/w,v=(b.z-a.z)/w
     const xs=[],ys=[]
     for(let k=0;k<m.p.length;k+=3){
      const dx=m.p[k]-a.x,dz=m.p[k+2]-a.z,y=m.p[k+1]
      if(Math.abs(dx*v-dz*u-3.379)>.002||y<5.67||y>6.67)continue
      xs.push(dx*u+dz*v)
      ys.push(y)
     }
     const span=Math.max(...xs)-Math.min(...xs),rise=Math.max(...ys)-Math.min(...ys)
     if(!(span>4.78&&span<4.94&&rise>.62&&rise<.68))
      throw Error('Melba front lettering '+[i,span,rise])
     crest(m.p,1134.27,181,6.05)
     crest(m.p,1149.60,181,6.05)
     const peaks=[0,0]
     for(let k=0;k<m.p.length;k+=3){
      if(m.uv[k/3*2]!==-7.25||m.p[k+1]<17.65)continue
      peaks[Number(m.p[k]>1149.36)]++
     }
     if(Math.min(...peaks)<3)throw Error('Melba rays missing on a face '+peaks)
    }
    meshes[s.name]=[m.p.length/9,n/3]
   }
   for(const [a,b,z] of [[769,857,186],[905,934,186],[936,948,166],[982,1033,166]]){
    for(let x=a;x<=b;x+=.5)track.push([surveyWalk({x,z}),cameraSolidPoint({x,z})])
   }
   tiers.push({meshes,track})
  }
  return {tiers,triangles:p.length/9,lit:lit/3}
 })()`)
 assert(data.triangles<6000&&data.lit>100,'check Elm detail budget and light tags')
 for(const {meshes,track} of data.tiers){
  assert.equal(Object.keys(meshes).length,7)
  for(const name of ['Capitol','Rialto','Palace','Melba'])assert(meshes[name][1]>30,name+' lamps')
  assert.deepEqual(track,data.tiers[0].track)
  assert(track.every(([walk,cam])=>walk&&cam),'Elm street clearance')
  console.log(meshes)
 }
 console.log('Elm detail triangles',data.triangles,'lit',data.lit,'clear samples per tier',data.tiers[0].track.length)
}
