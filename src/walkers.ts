// WebGL 1 uses at most eight attributes. Distant walkers share a packed
// loop of five keyframes, with independent phase and transform per instance.
function walkVertex(source){
 return source.replace('void main(){',`
 attribute vec3 step1,step2,step3,step4;
 attribute vec4 walker;
 void main(){
 vec3 localPoint=position;
 vec4 origin=place;
 if(place.y < -9000.){
  float f=walker.w*5.;
  vec3 a=f<1.?position:f<2.?step1:f<3.?step2:f<4.?step3:step4;
  vec3 b=f<1.?step1:f<2.?step2:f<3.?step3:f<4.?step4:position;
  localPoint=mix(a,b,fract(f))*place.w;
  origin=vec4(walker.x,place.x,walker.y,walker.z);
 }
 `).replace(/vec3 w=.*;/,line=>line.replaceAll('place.','origin.').replaceAll('position.','localPoint.'))
}
function pedestrianStream(gl,ext,program,pu,ru){
 const loc=name=>gl.getAttribLocation(program,name)
 const attr=['position','step1','step2','step3','step4'].map(loc)
 const tint=loc('tint'),uv=loc('uv'),instance=loc('walker')
 const buffer=gl.createBuffer(),models=new Map(),groups=new Map()
 function geometry(id,level){
  const key=id*4+level
  if(models.has(key))return models.get(key)
  const a=actor(id,0,level),n=a.b.p.length,packed=new Int16Array(n*5)
  for(let j=0;j<5;j++){
   const p=a.pose('walk',j/5).p
   for(let i=0;i<n;i++)packed[j*n+i]=Math.round(p[i]*8192)
  }
  const positions=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,positions);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW)
  const result={positions,n}
  models.set(key,result);return result
 }
 function queue(id,v,level,x,y,z,yaw,time){
  const key=(id*4+level)*6+v
  let g=groups.get(key)
  if(!g){
   const {positions,n}=geometry(id,level)
   const colors=gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,colors)
   gl.bufferData(gl.ARRAY_BUFFER,Uint8Array.from(actor(id,v,level).b.c,c=>Math.round(c*255)),gl.STATIC_DRAW)
   g={positions,n,colors,count:0,transforms:new Float32Array(4*128),place:[y,-10000,0,[1,.983,1.023,1.007,.971,1.016][v]/8192]}
   groups.set(key,g)
  }
  let p=g.transforms,i=g.count++*4
  if(i===p.length){g.transforms=new Float32Array(p.length*2);g.transforms.set(p);p=g.transforms}
  p[i]=x;p[i+1]=z;p[i+2]=yaw;p[i+3]=mod(time,1)
 }
 function flush(){
  if(!groups.size)return
  for(const k of attr)gl.enableVertexAttribArray(k)
  gl.enableVertexAttribArray(instance);ext.vertexAttribDivisorANGLE(instance,1)
  gl.disableVertexAttribArray(uv);gl.vertexAttrib2f(uv,-1,-8)
  gl.uniform4fv(ru,[0,0,0,0])
  for(const g of groups.values()){
   if(!g.count)continue
   gl.uniform4fv(pu,g.place)
   gl.bindBuffer(gl.ARRAY_BUFFER,g.positions)
   for(let i=0;i<5;i++)gl.vertexAttribPointer(attr[i],3,gl.SHORT,false,0,i*g.n*2)
   gl.bindBuffer(gl.ARRAY_BUFFER,g.colors);gl.vertexAttribPointer(tint,3,gl.UNSIGNED_BYTE,true,0,0)
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   gl.bufferData(gl.ARRAY_BUFFER,g.transforms.subarray(0,g.count*4),gl.STREAM_DRAW)
   gl.vertexAttribPointer(instance,4,gl.FLOAT,false,0,0)
   ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,g.n/3,g.count)
   g.count=0
  }
  ext.vertexAttribDivisorANGLE(instance,0);gl.disableVertexAttribArray(instance)
  for(let j=1;j<5;j++)gl.disableVertexAttribArray(attr[j])
  gl.enableVertexAttribArray(uv)
 }
 return {queue,flush}
}
