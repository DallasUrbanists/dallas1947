// Display references only. Never use the print to add geometry or award credit.
// D300 tiles are north-up in the atlas tangent plane, in feet from its origin.
// D301 is a native crop of sheet 8. Pixel coordinates refer to the full page.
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
  if(sheet){
   ctx.save()
   ctx.transform(...city.map(v=>v*feet))
   ctx.beginPath()
   clip.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p))
   ctx.closePath();ctx.clip()
   ctx.globalAlpha=Math.min(1,(s-.13)/.12)
   ctx.drawImage(sheet,3490,3850,2870,1360)
   ctx.restore()
   detail=true
  }
  if(opacity<1){
   ctx.save();ctx.globalAlpha=1-opacity;ctx.fillStyle='#eee8d5'
   ctx.fillRect(x0,y0,w/s,h/s);ctx.restore()
  }
  for(const [id,item] of cache){
   if(cache.size<=18)break
   if(item.loaded&&!needed.has(id))cache.delete(id)
  }
  if(!printed&&!detail)return loading?'Loading 1950 census maps…':coarse?'1950 sheets unavailable. Survey layers still work.':'Outside the 1950 sheets.'
  const label=detail?'1950 census · Downtown inset from sheet 8 (1949)':'1950 Dallas Vicinity · Approximate join'
  const note=coarse?'Some detail unavailable.':loading?'Loading detail…':s>(detail?1.5:.41)?'Enlarged beyond scan detail.':'Reference only.'
  return label+' · '+note
 }
 return {paint,ready:cb=>{repaint=cb}}
}
