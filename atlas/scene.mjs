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
export function scene(train,half,wire,local=false){
 const W=1600,H=740,buf=new Uint8Array(W*H*3),depth=new Float32Array(W*H)
 const side=train?.583:.497,front=Math.sqrt(1-side*side),pitch=train?.092:local?.108:.078
 const dist=train?16:half*2.64,eye=train?2.52:wire?(half>6?1.88:1.93):1.39
 const scale=train?124:Math.min(758/half,wire?104:130)
 const cx=train?W*.762:W*.418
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
     const haze=Math.max(0,.51-t)*1.45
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
 return {box,face,tube,rod,type,png}
}
