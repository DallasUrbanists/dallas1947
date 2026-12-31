// Shared review motions. Keep each actor's own mesh, weights and native clips.
// The two single-activity cast members borrow missing clips on the same 25-joint rig.
for(const [id,source] of [[4,3],[5,0]]){
 cast[id].clips={...cast[source].clips,...cast[id].clips}
}
const sitting=pose=>pose==='sit'||pose==='drive'
const period=pose=>pose==='run'?.68:pose==='drive'?6:cast[0].clips[pose].duration
function steering(t,original){
 const phase=t*2*PI/6
 const angle=.37*sin(phase)+.075*sin(phase*3)
 const radius=original?.221:.184
 const center=[0,original?.981:.865,original?.482:.492]
 const rim=(a,r=radius,offset=0)=>[r*cos(a),center[1]+.965*r*sin(a),center[2]+.262*r*sin(a)+offset]
 const grip=side=>rim(angle+(side>0?.12:PI-.12))
 return {rim,grip,angle}
}
function wheel(t,original){
 const {rim,angle}=steering(t,original),b=new Batch()
 function tube(a,d,r,col){
  const axis=sub(d,a),L=Math.hypot(...axis)
  const u=mul(axis,1/L),n=Math.hypot(u[0],u[1])
  const v=[-u[1]/n,u[0]/n,0],w=[-u[2]*v[1],u[2]*v[0],n]
  const p=(o,k)=>add(o,add(mul(v,r*cos(k*PI/4)),mul(w,r*sin(k*PI/4))))
  for(let i=0;i<8;i++)b.quad([p(a,i),p(a,i+1),p(d,i+1),p(d,i)],col)
 }
 for(let j=0;j<48;j++)tube(rim(j*PI/24),rim((j+1)*PI/24),.013,'302d29')
 for(const a of [angle,angle+PI,angle-PI/2])tube(rim(a,0),rim(a),.009,'a88750')
 for(let j=0;j<20;j++)b.quad([rim(j*PI/10,.036,-.012),rim((j+1)*PI/10,.036,-.012),rim(0,0,-.012),rim(0,0,-.012)],'564334')
 return b
}
// Retarget the palms, distributing the reach through elbow and sleeve vertices.
function reachOriginal(id,p,t){
 const g=cast[id],{grip}=steering(t,true)
 for(const side of [-1,1]){
  const hand=side>0?10:14,palm=[0,0,0]
  let count=0
  for(let i=0;i<g.index.length;i++){
   const j=g.index[i]*8
   if(g.jw[j]!==hand)continue
   for(let k=0;k<3;k++)palm[k]+=p[i*3+k]
   count++
  }
  if(!count)throw Error('Hand missing on '+g.name)
  const delta=sub(grip(side),mul(palm,1/count))
  for(let i=0;i<g.index.length;i++){
   const index=g.index[i],j=index*8
   const x=g.pos[index*3]*side
   if(x<=.16)continue
   let f=0
   for(let k=0;k<4;k++){
    const bone=g.jw[j+k],w=g.jw[j+k+4]/255
    if(bone===hand)f+=w
    if(bone===hand-1)f+=w*clamp(.36+(x-.425)*2.85,.34,1)
    if(bone===hand-2)f+=w*clamp((x-.205)*1.52,0,.41)
   }
   for(let k=0;k<3;k++)p[i*3+k]+=delta[k]*f
  }
 }
}
