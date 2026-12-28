// Display references only. Never use the print to add geometry or award credit.
// D300 tiles are north-up in the atlas tangent plane, in feet from its origin.
// D301 uses 16 city sheets plus the previous high-accuracy Downtown inset.
function makeBasemap(){
 const feet=.3048
 const city=[2.2065958800071,-.127588234936,.170740805503,2.273832493941,-11969.51716352,-10527.75464233]
 const clip=[[3800,4340],[6000,3980],[6140,4750],[3960,5070]]
 const corners=clip.map(([u,v])=>[(city[0]*u+city[2]*v+city[4])*feet,(city[1]*u+city[3]*v+city[5])*feet])
 const cache=new Map(),failed=new Set()
 const directory=window.parent===window?'tiles/':'roadmap/tiles/'
 let repaint=()=>{},pending=0
 function get(id){
  const entry=cache.get(id)
  if(entry){
   cache.delete(id);cache.set(id,entry)
   return entry.loaded?entry.image:null
  }
  if(pending>=4||failed.has(id))return null
  const image=new Image(),item={image,loaded:false}
  cache.set(id,item);pending++
  image.onload=()=>{pending--;item.loaded=true;repaint()}
  image.onerror=()=>{pending--;failed.add(id);cache.delete(id);repaint()}
  image.src=basemapImages[id]?'data:image/webp;base64,'+basemapImages[id]:directory+id+'.webp'
  return item.loaded?image:null
 }
 // D301 cutlines are in native scan pixels. The 5 by 5 residual field
 // adjusts the print only. Neither it nor these triangles is survey geometry.
 function patches(p){
  const [x,y,w,h]=p.extent,[a,b,c,d,e,f]=p.matrix
  const u=w/4,v=h/4,result=[]
  const grid=p.warp.map(([dx,dy],i)=>{
   const l=x+i%5*u,t=y+Math.floor(i/5)*v
   return [(a*l+c*t+e+dx)*feet,(b*l+d*t+f+dy)*feet]
  })
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(const lower of [0,1]){
   const n=j*5+i,A=grid[n],B=grid[n+1+4*lower],C=grid[n+6]
   const l=x+i*u,t=y+j*v
   const slope=k=>lower?[(C[k]-B[k])/u,(B[k]-A[k])/v]:[(B[k]-A[k])/u,(C[k]-B[k])/v]
   const [xx,yx]=slope(0),[xy,yy]=slope(1)
   const matrix=[xx,xy,yx,yy,A[0]-l*xx-t*yx,A[1]-l*xy-t*yy]
   result.push({matrix,triangle:[A,B,C],source:[l,t,l+u,t+v]})
  }
  return result
 }
 const pages=snapshot.plates.map(p=>({...p,patches:patches(p)}))
 function extent(id){
  const points=pages.find(p=>p.id===id).patches.flatMap(t=>t.triangle)
  return [0,1].map(i=>{
   const v=points.map(p=>p[i])
   return [Math.min(...v),Math.max(...v)]
  })
 }
 // Invert a triangle's transform to request just the native tiles in view.
 function visible(t,view){
  if([0,1].some(i=>t.triangle.every(p=>p[i]<view[0][i])||t.triangle.every(p=>p[i]>view[2][i])))return
  const [a,b,c,d,e,f]=t.matrix,det=a*d-b*c
  const u=view.map(([x,y])=>(d*(x-e)-c*(y-f))/det)
  const v=view.map(([x,y])=>(a*(y-f)-b*(x-e))/det)
  const [l,h,r,k]=t.source
  const box=[Math.max(l,Math.min(...u)),Math.max(h,Math.min(...v)),Math.min(r,Math.max(...u)),Math.min(k,Math.max(...v))]
  if(box[0]<box[2]&&box[1]<box[3])return box
 }
 // Ignore marginal paper and cutouts when the view lies inside a gap.
 function meetsPrint(rings,[l,t,r,b]){
  let inside=false
  for(const ring of rings){
   let [x,y]=ring[ring.length-1]
   for(const [u,v] of ring){
    if((y>t)!==(v>t)&&l<x+(t-y)*(u-x)/(v-y))inside=!inside
    if(Math.min(u,x)<=r&&Math.max(u,x)>=l&&Math.min(y,v)<=b&&Math.max(y,v)>=t){
     if(x===u||y===v)return true
     const a=(l-x)/(u-x),c=(r-x)/(u-x),d=(t-y)/(v-y),e=(b-y)/(v-y)
     if(Math.max(0,Math.min(a,c),Math.min(d,e))<=Math.min(1,Math.max(a,c),Math.max(d,e)))return true
    }
    x=u;y=v
   }
  }
  return inside
 }
 function drawPages(ctx,view,density,fetchTile){
  const names=new Set(),work=[],requests=new Map()
  for(const p of pages)for(const t of p.patches){
   const box=visible(t,view)
   if(!box||!meetsPrint(p.cut,box))continue
   const [l,top,r,bottom]=box
   const ids=[]
   if(density>.32)p.tiles.forEach(([x,y,w,h],i)=>{
    if(x>=r||y>=bottom||x+w<=l||y+h<=top)return
    const id='p'+p.id+'-'+i
    ids.push(id);requests.set(id,p.tiles[i])
   })
   work.push({p,t,ids})
  }
  // Avoid decoding a whole city at native resolution on wide displays.
  const native=requests.size<=9
  for(const {p,t,ids} of work){
   const overview=fetchTile('p'+p.id)
   const tiles=native?ids.map(id=>[fetchTile(id),requests.get(id)]):[]
   if(!overview&&!tiles.some(([img])=>img))continue
   ctx.save()
   ctx.beginPath()
   // Overlap the mesh clips by a device pixel to suppress antialias cracks.
   const [mx,my]=[0,1].map(k=>t.triangle.reduce((n,v)=>n+v[k]/3,0))
   t.triangle.forEach(([x,y],i)=>{
    const delta=2/(density*Math.hypot(x-mx,y-my))
    const xy=[x+(x-mx)*delta,y+(y-my)*delta]
    if(i)ctx.lineTo(...xy);else ctx.moveTo(...xy)
   })
   ctx.closePath();ctx.clip()
   ctx.transform(...t.matrix)
   ctx.beginPath()
   for(const ring of p.cut){
    ring.forEach((pt,i)=>i?ctx.lineTo(...pt):ctx.moveTo(...pt))
    ctx.closePath()
   }
   ctx.clip('evenodd')
   // Source files are padded to whole 4-pixel rows for BGR encoding.
   const draw=(img,[x,y,w,h],factor)=>ctx.drawImage(img,0,0,w/factor,h/factor,x,y,w,h)
   if(overview)draw(overview,p.extent,5)
   for(const [img,box] of tiles)if(img)draw(img,box,1)
   ctx.restore()
   names.add(p.sheet)
  }
  return [...names]
 }
 function paint(ctx,{cx,cy,s,k,w,h,opacity,auto}){
  const x0=cx-w/(2*s),y0=cy-h/(2*s),x1=cx+w/(2*s),y1=cy+h/(2*s)
  const ratio=s*k*8*feet
  let level=ratio>.53?1:ratio>.265?2:ratio>.1325?4:8
  const left=-73728*feet,top=-77600*feet
  const count=z=>Math.ceil(10/z)
  // Bound memory even on large high-density displays.
  const span=z=>2048*8*z*feet
  while(level<8&&(1+Math.ceil(w/s/span(level)))*(1+Math.ceil(h/s/span(level)))>12)level*=2
  let loading=false,coarse=false,printed=false,detail=false
  const needed=new Set()
  function fetchTile(id){
   needed.add(id)
   const img=get(id)
   if(!img){if(failed.has(id))coarse=true;else loading=true}
   return img
  }
  // The clip is a convex quadrilateral. Check both the view and sheet axes.
  const view=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
  const show=auto&&s>.13&&[...corners,...view].every(([x,y],i)=>{
   const [a,b]=(i<4?corners:view)[(i+1)%4]
   const project=([u,v])=>(u-x)*(b-y)-(v-y)*(a-x)
   const r=corners.map(project),q=view.map(project)
   return Math.min(...r)<=Math.max(...q)&&Math.max(...r)>=Math.min(...q)
  })
  const sheet=show&&fetchTile('city')
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  const px=x=>Math.round((x-x0)*s*k),py=y=>Math.round((y-y0)*s*k)
  for(const z of level===8?[8]:[8,level]){
   const d=span(z)
   for(let j=Math.max(0,Math.floor((y0-top)/d));j<count(z)&&top+j*d<y1;j++)
    for(let i=Math.max(0,Math.floor((x0-left)/d));i<count(z)&&left+i*d<x1;i++){
     const img=fetchTile(z+'-'+i+'-'+j)
     if(!img)continue
     const x=px(left+i*d),y=py(top+j*d)
     const right=px(left+Math.min((i+1)*d,10*span(1)))
     const bottom=py(top+Math.min((j+1)*d,10*span(1)))
     ctx.drawImage(img,x,y,right-x,bottom-y)
     printed=true
    }
  }
  ctx.restore()
  const inside=sheet&&view.every(([x,y])=>corners.every(([a,b],i)=>{
   const [c,d]=corners[(i+1)%4]
   return (c-a)*(y-b)>=(d-b)*(x-a)
  }))
  const shown=auto&&s>.085&&!inside?drawPages(ctx,view,s*k,fetchTile):[]
  if(sheet){
   ctx.save()
   ctx.transform(...city.map(v=>v*feet))
   ctx.beginPath()
   clip.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p))
   ctx.closePath();ctx.clip()
   ctx.globalAlpha=1
   ctx.drawImage(sheet,3490,3850,2870,1360)
   ctx.restore()
   detail=true
  }
  if(opacity<1){
   ctx.save();ctx.globalAlpha=1-opacity;ctx.fillStyle='#eee8d5'
   ctx.fillRect(x0,y0,w/s,h/s);ctx.restore()
  }
  for(const [id,item] of cache){
   if(cache.size<=12)break
   if(item.loaded&&!needed.has(id))cache.delete(id)
  }
  if(!printed&&!detail&&!shown.length)return loading?'Loading 1950 census maps…':coarse?'1950 sheets unavailable. Survey layers still work.':'Outside the 1950 sheets.'
  const label=detail?'1950 census · Downtown inset from sheet 8 (1949)':shown.length?
   '1950 census · '+(shown.length===1?'sheet ':'sheets ')+shown.join(', ')+' · Approximate fit':'1950 Dallas Vicinity · Approximate join'
  const note=coarse?'Some detail unavailable.':loading?'Loading detail…':s>(detail||shown.length?1.5:.41)?'Enlarged beyond scan detail.':'Reference only.'
  return label+' · '+note
 }
 return {paint,extent,pilot:(ctx,view,k)=>{
  const keep=new Set()
  const shown=drawPages(ctx,view,k,id=>{keep.add(id);return get(id)})
  for(const [id,item] of cache)if(cache.size>20&&item.loaded&&!keep.has(id))cache.delete(id)
  return shown
 },ready:cb=>{repaint=cb}}
}
