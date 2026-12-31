import {crc32,deflateSync} from 'node:zlib'
import vm from 'node:vm'

// Small transparent catalogue plates, drawn from the actual models at build time.
const num=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,body){
 const b=Buffer.concat([Buffer.from(name),body])
 return Buffer.concat([num(body.length),b,num(crc32(b))])
}
// Two samples per axis. Keep the sky transparent so card and stage
// backgrounds still work in either theme. Depth is reciprocal camera Z.
const W=360,H=267,width=2*W,height=2*H
function portrait(kit,subject,context,yaw){
 const frame=kit.buildingFrame(subject.p,yaw,kit.blockPitch,W/H)
 const camera=kit.buildingCamera(frame,yaw,kit.blockPitch,W/H)
 const {eye,u,v,f}=camera,rays=kit.sightlines(camera,subject.p)
 const depth=new Float32Array(width*height),pixels=new Uint32Array(depth.length)
 function triangle(x,y,z,x1,y1,z1,x2,y2,z2,color){
  const left=Math.max(0,Math.ceil(Math.min(x,x1,x2))),right=Math.min(width-1,Math.floor(Math.max(x,x1,x2)))
  const top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bottom=Math.min(height-1,Math.floor(Math.max(y,y1,y2)))
  if(left>right||top>bottom)return
  const a=x1-x,b=y1-y,c=x2-x,d=y2-y,det=a*d-b*c
  if(Math.abs(det)<1e-6)return
  for(let Y=top;Y<=bottom;Y++)for(let X=left;X<=right;X++){
   const A=((X-x)*d-(Y-y)*c)/det,B=((Y-y)*a-(X-x)*b)/det
   if(A< -1e-7||B< -1e-7||A+B>1.0000001)continue
   const index=Y*width+X,D=z+A*(z1-z)+B*(z2-z)
   if(D>depth[index]){depth[index]=D;pixels[index]=color}
  }
 }
 function cut(q,i,color){
  const pts=[]
  for(let j=i;j<i+9;j+=3){
   const k=j===i?i+6:j-3,d=q[j+2],e=q[k+2]
   if((d>.07)!==(e>.07)){
    const w=(.07-d)/(e-d)
    pts.push([(q[j]+w*(q[k]-q[j]))/.07,(q[j+1]+w*(q[k+1]-q[j+1]))/.07,1/.07])
   }
   if(d>.07)pts.push([q[j]/d,q[j+1]/d,1/d])
  }
  for(let j=2;j<pts.length;j++)triangle(...pts[0],...pts[j-1],...pts[j],color)
 }
 for(const m of [subject,...context]){
  if(kit.blocksView(m,eye,rays))continue
  const {p,c}=m,q=new Float32Array(p.length)
  for(let i=0;i<p.length;i+=3){
   const x=p[i]-eye[0],y=p[i+1]-eye[1],z=p[i+2]-eye[2]
   const d=x*f[0]+y*f[1]+z*f[2]
   q[i]=W*(d+x*u[0]+z*u[2])-.5*d
   q[i+1]=H*(d-x*v[0]-y*v[1]-z*v[2])-.5*d
   q[i+2]=d
  }
  for(let i=0;i<q.length;i+=9){
   const d=q[i+2],e=q[i+5],g=q[i+8]
   if(d<=.07&&e<=.07&&g<=.07)continue
   const x=q[i],y=q[i+1],X=q[i+3],Y=q[i+4],U=q[i+6],V=q[i+7]
   if(x<0&&X<0&&U<0||y<0&&Y<0&&V<0||x>width*d&&X>width*e&&U>width*g||y>height*d&&Y>height*e&&V>height*g)continue
   const a=p[i+3]-p[i],b=p[i+4]-p[i+1],l=p[i+5]-p[i+2],h=p[i+6]-p[i],j=p[i+7]-p[i+1],k=p[i+8]-p[i+2]
   const nx=b*k-l*j,ny=l*h-a*k,nz=a*j-b*h
   const length=Math.sqrt(nx*nx+ny*ny+nz*nz)
   if(!length)continue
   const unit=(nx*(eye[0]-p[i])+ny*(eye[1]-p[i+1])+nz*(eye[2]-p[i+2])<0?-1:1)/length
   const shade=255*(.81+.13*ny*unit+.32*Math.max(0,(-.52*nx+.75*ny-.4*nz)*unit))
   const color=0xff000000|Math.min(255,c[i]*shade)<<16|Math.min(255,c[i+1]*shade)<<8|Math.min(255,c[i+2]*shade)
   if(d<=.07||e<=.07||g<=.07)cut(q,i,color)
   else triangle(x/d,y/d,1/d,X/e,Y/e,1/e,U/g,V/g,1/g,color)
  }
 }
 const data=Buffer.alloc((4*W+1)*H)
 for(let y=0;y<H;y++){
  let out=y*(4*W+1)
  data[out++]=1 // PNG Sub
  let R=0,G=0,B=0,A=0
  for(let x=0;x<W;x++){
   const i=2*y*width+2*x
   let r=0,g=0,b=0,n=0
   for(let j=0;j<4;j++){
    const rgb=pixels[i+(j&1)+(j>>1)*width]
    if(rgb){n++;r+=rgb>>16&255;g+=rgb>>8&255;b+=rgb&255}
   }
   if(n){r=Math.round(r/n);g=Math.round(g/n);b=Math.round(b/n)}
   const alpha=Math.round(n*255/4)
   data[out++]=r-R;data[out++]=g-G;data[out++]=b-B;data[out++]=alpha-A
   R=r;G=g;B=b;A=alpha
  }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([num(W),num(H),Buffer.from([8,6,0,0,0])])),
 chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]).toString('base64')
}
export function portraits(source,list){
 const ctx=new Proxy({},{get:()=>()=>{}})
 const kit=vm.runInNewContext(source+';atlasModels()',{document:{createElement:()=>({getContext:()=>ctx})},Float32Array,Math})
 if(list.length!==kit.makers.size||new Set(list.map(b=>b.key)).size!==list.length)throw Error('Atlas model coverage')
 const heights=new Uint16Array(1600)
 for(const b of list){
  const m=kit.build(b.key,1)
  if(!m.p.length||!m.p.every(Number.isFinite))throw Error(b.key)
  traceRoofline(m.p,heights)
  b.plate=portrait(kit,m,kit.surroundings(b,list),kit.blockYaw(b))
 }
 return heights
}
// Orthographic silhouette of the same world-space triangles used by
// the building portraits. Only the upper envelope survives the render.
function traceRoofline(p,heights){
 const X=i=>Math.round(158+.78*(.5*(p[i]-834)+Math.sqrt(.75)*(p[i+2]-40)))
 for(let i=0;i<p.length;i+=9){
  for(let j=0;j<9;j+=3){
   const a=i+j,b=i+(j+3)%9,u=X(a),v=X(b),y=p[a+1],z=p[b+1]
   for(let x=Math.max(0,Math.min(u,v));x<=Math.min(heights.length-1,Math.max(u,v));x++){
    const h=u===v?Math.max(y,z):y+(z-y)*(x-u)/(v-u)
    heights[x]=Math.max(heights[x],Math.round(.78*h))
   }
  }
 }
}
