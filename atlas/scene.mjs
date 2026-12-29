// Small build-time perspective renderer. World units in metres, +Z forward.
// Fronts, lettering, truck details, rail and contact lines share a depth buffer.
import {crc32,deflateSync} from 'node:zlib'
const num=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,body){
 const b=Buffer.concat([Buffer.from(name),body])
 return Buffer.concat([num(body.length),b,num(crc32(b))])
}
const glyphs='7e1111117e 7f49494936 3e41414122 7f4141221c 7f49494941 7f09090901 3e41495172 7f0808087f 00417f4100 2040413f01 7f08142241 7f40404040 7f020c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 4649494931 01017f0101 3f4040403f 1f2040201f 7f2018207f 6314081463 0304780403 6151494543 3e5149453e 00427f4000 4261514946 2141454b31 1814127f10 2745454539 3c4a494930 0171090503 3649494936 064949291e 3649552250 0808080808 0000606000'.split(' ')
const font=Object.fromEntries([...('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&-.')].map((c,i)=>[c,Buffer.from(glyphs[i],'hex')]))
const rgb=c=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))
// Horizon art is painted behind the perspective geometry. The location
// describes the countryside, not the location of a particular stretch of track.
function landscape(buf,W,H,h,place){
 const dallas=place==='Dallas',dry=['El Paso','Los Angeles','Abilene'].includes(place)
 const [height,field,ridge,grove,count]=({
  Dallas:[8,'acb783','b4bc9c','798c72',15],
  'El Paso':[142,'d4b889','ac8b76','939265',1],
  'Los Angeles':[119,'d6bb80','928c91','787c54',6],
  Abilene:[31,'c5aa72','a69370','767e58',5],
  Denver:[139,'c2b68b','8795a1','637361',4],
  'Corpus Christi':[5,'c2bd85','9aafa0','768766',3],
  Houston:[9,'a2b27c','8ca297','547862',22],
  Beaumont:[6,'9aa973','8aa093','4f735b',24],
  'New Orleans':[4,'97a47e','819a88','496956',16],
  'San Antonio':[51,'bbb27a','95a187','697856',10],
  Memphis:[15,'b9ad7f','909e83','698058',12],
  'St. Louis':[67,'a5ae76','809888','526e57',21],
  'Kansas City':[34,'b6ac77','8d9984','607859',9],
  Minneapolis:[21,'acb48c','92a29a','587665',14],
  Tulsa:[45,'a5ac74','899981','607456',12],
  McAlester:[73,'a1ac78','789189','547059',19],
  'Oklahoma City':[19,'c2ae75','a19576','838557',6],
  Texarkana:[18,'a9b581','849886','54715d',22],
  Paris:[23,'b6b880','9cab90','70845f',9],
  'Fort Worth':[16,'bfaf7c','a39f80','75875c',7]
 })[place]
 let seed=[...place].reduce((a,c)=>a*17+c.charCodeAt(0)|0,159)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function span(x,y,end,c){
  if(x<0||x>=W)return
  for(let i=Math.max(0,Math.floor(y));i<Math.min(H,end);i++){
   const o=(i*W+x)*3
   buf[o]=c[0];buf[o+1]=c[1];buf[o+2]=c[2]
  }
 }
 const box=(x,y,w,l,c)=>{for(let j=0;j<w;j++)span(x+j,y,y+l,c)}
 const blend=(c,v)=>rgb(c).map((n,i)=>n*(1-v)+[236,228,204][i]*v)
 const rugged=dry||place==='Denver'
 for(let x=0;x<W;x++){
  const a=x*.012+place.length
  const peak=height*(.63+.27*Math.sin(a)+.11*Math.cos(a*2.7)+(rugged?.06*Math.sin(a*8)+.03*Math.sin(a*17):0))
  span(x,h-peak,h+3,blend(ridge,.34))
  if(place==='Denver'&&peak>height*.74)span(x,h-peak,h-peak*.69-23-5*Math.cos(a*10),rgb('dedfd6'))
  span(x,h-height*(.32+.18*Math.cos(a*1.4)+.065*Math.sin(a*3)),h+3,blend(ridge,.09))
  span(x,h,H,rgb(field))
  span(x,h,h+38+7*Math.sin(a*.36),blend(field,.23))
  span(x,h+17+6*Math.sin(a*.74),h+26+6*Math.sin(a*.74),blend(field,.1))
 }
 if(dallas){
  // Low prewar blocks, stepped towers, Magnolia roof and Mercantile mast.
  const c=rgb('8b9d9a')
  for(let x=8;x<W;x+=19){const y=12+rand()*24;box(x,h-y,21,y,c)}
  for(const [x,y,w] of [[33,42,23],[76,59,22],[120,89,25],[157,49,33],[214,76,32],[272,52,21],[1360,46,34],[1420,69,28],[1498,56,26]]){
   box(x,h-y,w,y,c);box(x+4,h-y-8,w-8,9,c)
   if(x===120)box(x+11,h-y-37,3,30,c)
   if(x===214){box(x+14,h-y-16,3,9,c);box(x+6,h-y-22,19,7,c)}
  }
 }
 const pine=['Houston','Beaumont','Texarkana','Minneapolis'].includes(place)
 for(let i=0;i<count;i++){
  let center=(i+rand())*W/count
  for(let j=0;j<11;j++){
   const x=Math.floor(center+rand()*112-56),y=h+rand()*14,r=5+rand()*(dallas?11:17)
   const color=blend(grove,.08+rand()*.33)
   box(x-1,y-r,3,r,color)
   for(let k=-Math.ceil(r);k<=r;k++){
    const l=Math.sqrt(Math.max(0,r*r-k*k))
    if(pine&&j%2)span(x+k,y-3*r+Math.abs(k)*3+rand()*4,y-4,color)
    else span(x+k,y-1.4*r-l-rand()*2,y-1.4*r+l,color)
   }
  }
 }
 return field
}

export function scene(train,half,wire,local=false,place="Dallas"){
 const W=1600,H=740,buf=new Uint8Array(W*H*3),depth=new Float32Array(W*H)
 const side=train?.583:local?.497:wire?.487:.523,front=Math.sqrt(1-side*side),pitch=train?.055:local?.078:.042
 const dist=train?16:half*(local?3.42:wire?2.74:3.04),eye=train?2.72:wire?(half>6?1.88:1.93):local?1.39:1.62
 const scale=train?124:Math.min(758/half,wire?104:local?130:111)
 const cx=train?W*.762:W*(local?.462:wire?.49:.502)
 function project([x,Y,z]){
  const y=Y-eye,a=x*side+z*front,t=1/(1-(a+y*pitch)/dist)
  return [cx+scale*(z*side-x*front)*t,H*(train?.5:.46)-scale*(y-pitch*a)*t,t]
 }
 // Warm paper sky with the far track receding into haze.
 const horizon=Math.round(H*(train?.5:.46)-scale*pitch*dist)
 for(let j=0;j<H;j++){
  const f=Math.min(1,j/Math.max(horizon,260))
  const color=j<horizon?[207+37*f,224+14*f,222-5*f]:local?[201,194,176]:[169,181,123].map(v=>Math.round(v+Math.max(0,32-(j-horizon)*.177)))
  for(let k=j*W*3;k<(j+1)*W*3;k+=3){buf[k]=color[0];buf[k+1]=color[1];buf[k+2]=color[2]}
 }
 const field=local?null:landscape(buf,W,H,horizon,place)
 // Solve the perspective equation for the trailing edge of the opposing car.
 function rear(x,px,Y=1.6){
  const k=(px*2-cx)/scale
  return (k*(1-(x*side+(Y-eye)*pitch)/dist)+x*front)/(side+k*front/dist)
 }
 function face(pts,c,k=1){
  if(!c)return
  const [red,green,blue]=rgb(c).map(v=>Math.min(255,Math.round(v*k)))
  const [[x,y,z],...others]=pts.map(project)
  for(let i=1;i<others.length;i++){
   const [px,py,pz]=others[i-1],[qx,qy,qz]=others[i]
   const u=px-x,v=py-y,h=qx-x,j=qy-y,det=u*j-v*h
   if(Math.abs(det)<1e-7)continue
   const y1=Math.min(H-1,Math.floor(Math.max(y,py,qy))),x1=Math.min(W-1,Math.floor(Math.max(x,px,qx)))
   const x0=Math.max(0,Math.ceil(Math.min(x,px,qx)))
   for(let Y=Math.max(0,Math.ceil(Math.min(y,py,qy)));Y<=y1;Y++)
    for(let X=x0;X<=x1;X++){
     const m=((X-x)*j-(Y-y)*h)/det,n=((Y-y)*u-(X-x)*v)/det
     if(m<-.000001||n<-.000001||m+n>1.000001)continue
     const b=Y*W+X,t=z+m*(pz-z)+n*(qz-z)
     if(t<depth[b]-1e-7)continue
     depth[b]=t
     const haze=Math.max(0,.42-t)*1.18
     buf[3*b]=red+(238-red)*haze;buf[3*b+1]=green+(232-green)*haze;buf[3*b+2]=blue+(212-blue)*haze
    }
  }
 }
 function box(x,y,z,w,h,l,c){
  const corner=i=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?l:-l)/2]
  for(const [ix,light] of [[[1,3,7,5],1],[[2,3,7,6],1.11],[[4,5,7,6],.88],[[0,1,5,4],.63]])
   face(ix.map(corner),c,light)
 }
 function tube(x,y,z,r,l,c,axis='z',segments=24){
  const at=(i,t)=>{const a=i*2*Math.PI/segments,p=r*Math.cos(a),q=r*Math.sin(a)
   return axis==='z'?[x+p,y+q,z+t]:axis==='x'?[x+t,y+q,z+p]:[x+p,y+t,z+q]}
  for(let j=0;j<segments;j++){
   const a=(j+.5)*2*Math.PI/segments
   face([at(j,l/2),at(j+1,l/2),at(j+1,-l/2),at(j,-l/2)],c,.81+.25*Math.sin(a)+.14*Math.cos(a))
  }
  face(Array.from({length:segments},(_,i)=>at(i,l/2)),c,axis==='z'?.87:1)
 }
 function rod(a,b,w,c){
  for(let k=0;k<3;k++){
   const p=(pt,s)=>pt.map((v,i)=>v+(k===i?w*s/2:0))
   face([p(a,1),p(a,-1),p(b,-1),p(b,1)],c)
  }
 }
 function type(str,x,y,z,w,h,c,side=false){
  const cell=Math.min(w/(str.length*6-1),h/6)
  for(const [i,ch] of [...str.toUpperCase()].entries()){
   const glyph=font[ch]
   if(!glyph)continue
   for(let j=0;j<5;j++)for(let k=0;k<7;k++)if(glyph[j]&(1<<k)){
    const X=(i*6+j-str.length*3+1)*cell,Y=y+(3-k)*h/7
    const pt=(a,b)=>side?[x,Y+b*h/13,z+X+a*cell*.54]:[x-X-a*cell*.54,Y+b*h/13,z]
    face([pt(-1,-1),pt(-1,1),pt(1,1),pt(1,-1)],c)
   }
  }
 }
 function png(){
  const w=W/2,h=H/2,data=Buffer.alloc(h*(1+w*3))
  for(let y=0;y<h;y++)for(let x=0;x<w*3;x++){
   const i=y*W*6+6*Math.floor(x/3)+x%3
   data[y*(1+w*3)+x+1]=(buf[i]+buf[i+3]+buf[i+3*W]+buf[i+3*W+3]+2)>>2
  }
  return 'data:image/png;base64,'+Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([num(w),num(h),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]).toString('base64')
 }
 return {field,rear,box,face,tube,rod,type,png}
}
