import {crc32,deflateSync} from 'node:zlib'
import vm from 'node:vm'

// Small transparent catalogue plates, drawn from the actual models at build time.
const num=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,body){
 const b=Buffer.concat([Buffer.from(name),body])
 return Buffer.concat([num(body.length),b,num(crc32(b))])
}
const W=240,H=178,palette=Buffer.alloc(768)
for(let i=0;i<256;i++)for(let j=0;j<3;j++)
 palette[i*3+j]=Math.round([29,46,43][j]+Math.floor(i/5)*[4.46,4.02,3.54][j]+(i%5-2)*[9,-2,-10][j])
function portrait({p,c},yaw){
 const s=Math.sin(yaw),a=Math.cos(yaw),t=.36,r=Math.sqrt(1-t*t)
 const q=new Float32Array(p.length)
 let L=Infinity,R=-Infinity,T=Infinity,B=-Infinity
 for(let i=0;i<p.length;i+=3){
  const h=p[i]*s+p[i+2]*a
  const x=q[i]=p[i]*a-p[i+2]*s,y=q[i+1]=-p[i+1]*r-h*t
  q[i+2]=h*r-p[i+1]*t
  L=Math.min(x,L);R=Math.max(x,R);T=Math.min(y,T);B=Math.max(y,B)
 }
 const k=Math.min((W-12)/(R-L),(H-10)/(B-T))
 for(let i=0;i<p.length;i+=3){
  q[i]=W/2+(q[i]-(R+L)/2)*k;q[i+1]=H-5+(q[i+1]-B)*k
 }
 const data=Buffer.alloc((W+1)*H),depth=new Float32Array(W*H).fill(Infinity)
 for(let i=0;i<p.length;i+=9){
  const x=q[i],y=q[i+1],z=q[i+2],u=q[i+3]-x,v=q[i+4]-y,w=q[i+5]-z,h=q[i+6]-x,j=q[i+7]-y,l=q[i+8]-z
  const d=u*j-v*h
  if(Math.abs(d)<.001)continue
  const nx=v*l-w*j,ny=w*h-u*l
  const light=.74+.39*Math.max(0,(.46*nx+.78*ny+.37*d)*Math.sign(d)/Math.hypot(nx,ny,d))
  const shade=Math.min(49,Math.max(1,Math.round(((c[i]+2*c[i+1]+c[i+2])*light*.25-.13)*59)))
  const color=shade*5+Math.max(0,Math.min(4,Math.round(2+(c[i]-c[i+2]-.1)*6)))
  for(let Y=Math.ceil(y+Math.min(0,v,j));Y<=y+Math.max(0,v,j);Y++)
   for(let X=Math.ceil(x+Math.min(0,u,h));X<=x+Math.max(0,u,h);X++){
    const A=((X-x)*j-(Y-y)*h)/d,C=((Y-y)*u-(X-x)*v)/d
    if(A<0||C<0||A+C>1)continue
    const f=Y*W+X,D=z+A*w+C*l
    if(D<depth[f]){depth[f]=D;data[f+Y+1]=color}
   }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([num(W),num(H),Buffer.from([8,3,0,0,0])])),
 chunk('PLTE',palette),chunk('tRNS',Buffer.from([0])),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]).toString('base64')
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
  b.plate=portrait(m,b.yaw)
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
