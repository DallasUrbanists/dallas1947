// Per-tier data from the R3 studies. Each run is a starting triangle and a
// lighting class. 255 discards collapsed or duplicate faces. Added triangles
// close the party walls where a neighboring roof had culled the lower storey.
function reviewedMesh(name,level,mesh){
 const edit=REVIEW56[name]?.[level]
 if(!edit)return mesh
 const [count,runs,extra]=edit
 const {p,c,uv}=mesh
 if(p.length!==count*9)throw Error(name+' R3 geometry changed at level '+level)
 const length=(count+extra.length)*9
 const points=extra.length?new Float32Array(length):p
 const colors=extra.length?new Float32Array(length):c
 const tex=extra.length?new Float32Array(length/3*2):uv
 let dst=0,at=0,tag=0
 for(let i=0;i<count;i++){
  if(runs[at]===i){tag=runs[at+1];at+=2}
  if(tag===255||mesh.eastOffice&&i>=mesh.eastOffice[0]&&i<mesh.eastOffice[1])continue
  for(let j=0;j<9;j++){
   points[dst*9+j]=p[i*9+j]
   colors[dst*9+j]=c[i*9+j]
  }
  const glass=tag>0&&tag<=5||tag===17
  const lamp=tag>=6&&tag<=8
  for(let j=0;j<6;j+=2){
   tex[dst*6+j]=glass?-3:lamp?-7.25:uv[i*6+j]
   tex[dst*6+j+1]=glass?(tag===1?0:tag):uv[i*6+j+1]
  }
  dst++
 }
 for(const tri of extra){
  for(let k=0;k<9;k++){
   points[dst*9+k]=tri[k]
   colors[dst*9+k]=tri[9+k%3]/255
  }
  tex.fill(-1,dst*6,dst*6+6)
  dst++
 }
 return {...mesh,p:points.subarray(0,dst*9),c:colors.subarray(0,dst*9),uv:tex.subarray(0,dst*6)}
}
