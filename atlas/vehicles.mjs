// Orthographic profile thumbnails. Local geometry comes from the playable fleet.
// Additional catalogue models illustrate vehicle classes, not individual fleet numbers.
import fs from 'node:fs'
import vm from 'node:vm'
import {crc32,deflateSync} from 'node:zlib'
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8')
const num=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,body){
 const b=Buffer.concat([Buffer.from(name),body])
 return Buffer.concat([num(body.length),b,num(crc32(b))])
}
const ink='293435',brass='e4b660',ivory='eee2bc',glass='405a60',steel='929d99'
function mesh(){
 const faces=[]
 function quad(points,c,light=1){faces.push([points,c,light])}
 function block(x,y,z,w,h,l,c){
  const corner=i=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?l:-l)/2]
  for(const [ix,light] of [[[1,3,7,5],1],[[2,3,7,6],1.13],[[0,1,3,2],.72],[[4,5,7,6],.83]])
   quad(ix.map(corner),c,light)
 }
 function disc(x,y,z,r,c){
  const p=i=>[x,y+r*Math.cos(i*Math.PI/15),z+r*Math.sin(i*Math.PI/15)]
  for(let i=0;i<30;i++)quad([[x,y,z],p(i),p(i+1),[x,y,z]],c)
 }
 function wheel(z,r){
  for(const [dx,k,c] of [[0,1,ink],[.02,.7,steel],[.04,.56,'394244'],[.06,.24,brass]])disc(1.25+dx,r,z,r*k,c)
 }
 function bar(x,y,z,Y,Z,w,c){
  const s=w/Math.hypot(Y-y,Z-z)/2,a=s*(Z-z),b=s*(y-Y)
  quad([[x,y-a,z-b],[x,y+a,z+b],[x,Y+a,Z+b],[x,Y-a,Z-b]],c)
 }
 return {faces,block,quad,wheel,bar,disc,set(){},sign(){},pole(x,y,z,w,h,c){block(x,y+h/2,z,w,h,w,c)}}
}
function profile(g){
 const W=640,H=218,buf=Buffer.alloc((4*W+1)*H),depth=new Float32Array(W*H).fill(-Infinity)
 const pts=g.faces.flatMap(f=>f[0]),span=k=>Math.max(...pts.map(p=>p[k]))-Math.min(...pts.map(p=>p[k]))
 const s=Math.min((W-16)/span(2),(H-10)/span(1))
 const project=([x,y,z])=>[W/2+s*(z-.025*x),H-6-s*(y-.033*x),x+.025*z+.033*y]
 for(const [ps,c,k] of g.faces){
  const rgb=[0,2,4].map(i=>Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*k)))
  const [a,b,d,e]=ps.map(project)
  for(const [p,q] of [[b,d],[d,e]]){
   const [x,y,z]=a,u=p[0]-x,v=p[1]-y,h=q[0]-x,j=q[1]-y,det=u*j-v*h
   if(Math.abs(det)<1e-7)continue
   for(let Y=Math.max(0,Math.ceil(y+Math.min(0,v,j)));Y<=Math.min(H-1,y+Math.max(0,v,j));Y++)
    for(let X=Math.max(0,Math.ceil(x+Math.min(0,u,h)));X<=Math.min(W-1,x+Math.max(0,u,h));X++){
     const m=((X-x)*j-(Y-y)*h)/det,n=((Y-y)*u-(X-x)*v)/det
     if(m<0||n<0||m+n>1)continue
     const i=Y*W+X,t=z+m*(p[2]-z)+n*(q[2]-z)
     if(t<depth[i])continue
     depth[i]=t;buf.set([...rgb,255],4*i+Y+1)
    }
  }
 }
 return 'data:image/png;base64,'+Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([num(W),num(H),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(buf)),chunk('IEND',Buffer.alloc(0))]).toString('base64')
}
function regional(g,kind){
 const {block:b,wheel,bar,disc}=g
 const coach=kind==='coach',inter=kind==='interurban',motor=kind==='motor',steam=kind==='steam'
 const h=coach?5.3:inter?8:10
 const paint=coach?'2f5473':inter?'963f28':motor?'425c42':steam?'303b3b':'9daaa9'
 b(0,.75,0,2,.45,2*h-.55,ink)
 if(steam){
  for(const z of [-8.7,-7.4,-3.1,-1.9,8,9.1])wheel(z,.53)
  for(const z of [-.2,1.92,4.04,6.16])wheel(z,1.04)
  b(0,2.42,-6.42,2.6,2.91,6.9,paint);b(0,4,-6.44,2.5,.46,6.4,ink)
  b(1.32,2.05,-6.44,.05,.08,6.7,brass)
  b(0,2.93,-1.57,2.7,2.6,2.64,paint);b(0,4.31,-1.57,2.95,.2,3.05,ink)
  for(const z of [-2.22,-1.4])b(1.36,3.48,z,.07,.8,.65,ivory)
  for(let j=-5;j<=5;j++)b(0,2.94+j*.187,4.22,2.5*Math.sqrt(1-(j/5.6)**2),.2,9.35,j>2?'586362':paint)
  for(let z=1;z<9;z+=1.65)b(0,2.92,z,2.53,1.95,.067,steel)
  for(const z of [1,3.6,7.96])b(0,4.11,z,.88,.65,.9,paint)
  b(0,4.46,7.96,1,.1,1.12,ink);b(0,3.38,9,.9,.46,.34,brass)
  b(0,2.03,4.34,2.86,.14,10,brass);b(0,1.04,9.5,2.64,.61,.76,paint)
  bar(1.5,.75,-.2,.75,6.2,.16,steel);bar(1.51,.75,1.9,1.43,7.67,.2,ivory)
  return
 }
 const trim=inter||motor?ivory:'dbe0d7',r=coach?.52:.48,roof=coach?3.02:3.73
 for(const side of [-1,1])for(const dz of coach?[0]:[-.86,.86])wheel(side*(h-2)+dz,r)
 b(0,(roof+.87)/2,0,2.5,roof-.87,2*h-.17,paint)
 b(0,roof-.78,0,2.55,1.5,2*h-.24,trim)
 for(let j=0;j<4;j++)b(0,roof+j*.085,0,2.51-j*.3,.1,2*h-.3-j*.29,inter?'79746a':trim)
 if(inter||motor)b(0,roof+.33,0,1.64,.22,2*h-2,paint)
 b(1.28,roof-1.52,0,.05,.11,2*h-.17,inter?brass:'963f28')
 for(let j=0;j<=(coach?2:6);j++)b(1.26,1.11+.106*j,0,.04,.037,2*h-.35,trim)
 const count=coach?9:inter?15:17
 for(let j=0;j<count;j++){
  const z=(j-(count-1)/2)*(2*h-.57)/count,w=(2*h-.57)/count-.14
  if(j===count-1||(!coach&&!j)){
   b(1.29,1.88,z,.06,2.47,w,ink);b(1.33,2.43,z,.06,1.04,w-.13,glass)
  }else{
   b(1.28,roof-.76,z,.08,1.01,w,glass)
   b(1.33,roof-.51,z,.02,.043,w,steel)
   bar(1.34,roof-1.17,z-w*.34,roof-.36,z+w*.09,.069,'718583')
  }
 }
 if(!coach)for(let j=-1;j<=1;j++)b(0,.63,j*2.38,1.9,.61,2.04,ink)
 if(inter)bar(0,4.14,-2,5.27,-7,.09,ink)
}
export function vehicles(){
 const fleet=JSON.parse(read('transport/local/services.json')).fleet
 const draw=vm.runInNewContext(read('src/fleet.ts').slice(read('src/fleet.ts').indexOf('function drawLocalVehicle'))+';drawLocalVehicle',
 {localRoutes:Object.fromEntries(Object.entries(fleet).map(([kind,v])=>[kind,{...v,kind,destination:'Dallas'}])),PI:Math.PI,cos:Math.cos,sin:Math.sin,ink,gold:brass,rust:'97341f',cream:ivory})
 const result={}
 for(const kind of ['tram','bus','trolley','interurban','coach','steam','motor','streamliner']){
  const g=mesh()
  if(kind in fleet){
   const h=fleet[kind].half
   draw(g,{route:kind})
   g.block(1,2.1,0,.02,1.35,2*h-.6,glass)
   if(kind!=='bus')for(const i of kind==='tram'?[0]:[0,1])g.bar(0,kind==='tram'?3.74:3.34,-1,4.44-i*.18,-h+.22-i*.26,.065,ink)
  }else regional(g,kind)
  result[kind]=profile(g)
 }
 return result
}
