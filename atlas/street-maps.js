// The trace is always the page geometry. Never connect adjacent rows across a gap.
const streetPrintCache=new WeakMap()
function streetMapLayers(road,block){
 const layers=[]
 const rows=(block?[block]:road.rows).filter(r=>r.points.length>1)
 if(!rows.length)return layers
 const modern={title:'Modern · Intersections',credit:'City of Dallas · Dallas Area Roads · Atlas junctions in blue',
  url:'https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/2'}
 const junctions=new Map()
 for(const row of rows){
  for(const [key,p] of [[row.from,row.points[0]],[row.to,row.points.at(-1)]]){
   const label=road.intersections[key]
   if(label)junctions.set(p.join(','),{label,p})
  }
 }
 function project(source,[x,y]){
  const [a,b,c,d,e,f]=source.matrix
  return [a*x+c*y+e,b*x+d*y+f]
 }
 // Clip each edge independently in scan coordinates. A long edge may cross
 // a sheet even if neither endpoint is inside its printed area.
 function cut(source,p,q){
  const a=project(source,p),b=project(source,q),box=source.box
  let lo=0,hi=1
  for(let i=0;i<2;i++){
   const step=b[i]-a[i]
   if(!step){
    if(a[i]<box[i]||a[i]>box[i+2])return
   }else{
    const x=(box[i]-a[i])/step,y=(box[i+2]-a[i])/step
    lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y))
   }
  }
  if(lo<hi)return [lo,hi].map(t=>p.map((v,i)=>v+t*(q[i]-v)))
 }
 function add(source){
  const audit=source===modern,lines=[]
  let partial=false
  for(const {points} of rows){
   for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i]
    const pair=audit?[p,q]:cut(source,p,q)
    if(!pair||pair.some((pt,j)=>Math.hypot(...pt.map((v,k)=>v-(j?q:p)[k]))>.1))partial=true
    if(pair)lines.push(pair)
   }
  }
  if(!lines.length)return
  const pts=lines.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys),dx=Math.max(...xs)-left,dy=Math.max(...ys)-top
  if(partial&&Math.hypot(dx,dy)<60)return
  let image
  function paint(canvas,mark=true){
   const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
   // Keep context around short blocks, especially on low-resolution prints.
   const min=audit?680:Math.min(1300,155/Math.hypot(source.matrix[0],source.matrix[1]))
   const scale=.78*Math.min(w/Math.max(min*1.6,dx),h/Math.max(min,dy))
   const tx=w/2-scale*(left+dx/2),ty=h/2-scale*(top+dy/2)
   const screen=([x,y])=>[tx+scale*x,ty+scale*y]
   ctx.fillStyle=audit?'#d9ded6':'#eeeade';ctx.fillRect(0,0,w,h)
   ctx.save()
   ctx.setTransform(scale,0,0,scale,tx,ty)
   if(audit){
    ctx.beginPath()
    for(const path of streetMaps.roads){
     if(path.length===4&&((path[0]<-tx/scale&&path[2]<-tx/scale)||(path[0]>(w-tx)/scale&&path[2]>(w-tx)/scale)||
       (path[1]<-ty/scale&&path[3]<-ty/scale)||(path[1]>(h-ty)/scale&&path[3]>(h-ty)/scale)))continue
     for(let i=0;i<path.length;i+=2){
      if(i)ctx.lineTo(path[i],path[i+1])
      else ctx.moveTo(path[i],path[i+1])
     }
    }
    ctx.lineWidth=Math.min(42,9/scale)+2/scale;ctx.strokeStyle='#768d89';ctx.stroke()
    ctx.lineWidth-=2/scale;ctx.strokeStyle='#fff';ctx.stroke()
   }else{
    const {a,b,c,d,e,f}=new DOMMatrix(source.matrix).inverse()
    ctx.transform(a,b,c,d,e,f)
    ctx.drawImage(image,0,0)
   }
   ctx.restore()
   if(!mark)return
   ctx.lineJoin=ctx.lineCap='round'
   ctx.beginPath()
   for(const [p,q] of lines){ctx.moveTo(...screen(p));ctx.lineTo(...screen(q))}
   ctx.strokeStyle='#fff9';ctx.lineWidth=10;ctx.stroke()
   ctx.strokeStyle='#be3020';ctx.lineWidth=5;ctx.stroke()
   if(!audit)return
   const used=[]
   ctx.font='bold 19px system-ui'
   for(const {label,p} of junctions.values()){
    const [x,y]=screen(p)
    ctx.beginPath();ctx.arc(x,y,7,0,2*Math.PI)
    ctx.fillStyle='#135b86';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
    const width=ctx.measureText(label).width
    const l=Math.min(w-width-8,Math.max(8,x-width/2))
    for(const t of [y-16,y+32,y-43,y+59]){
     if(t<22||t>h-4||used.some(([a,b,c])=>l<c+9&&l+width>a-9&&Math.abs(b-t)<25))continue
     used.push([l,t,l+width])
     ctx.lineWidth=5;ctx.strokeText(label,l,t)
     ctx.fillStyle='#123f58';ctx.fillText(label,l,t)
     break
    }
   }
  }

  async function draw(canvas,mark=true){
   if(!audit){
    if(!streetPrintCache.has(source)){
     const scan=new Image()
     scan.src=source.src
     streetPrintCache.set(source,scan.decode().then(()=>scan).catch(error=>{
      streetPrintCache.delete(source)
      throw error
     }))
    }
    image=await streetPrintCache.get(source)
    if(!canvas.isConnected)return
   }
   paint(canvas,mark)
  }
  layers.push({source,audit,partial,draw,count:junctions.size})
 }
 streetMaps.sources.forEach(add)
 add(modern)
 return layers
}

function streetMapGallery(root,road,block){
 // Keep the existing SVG plan available in readers without canvas support.
 if(typeof CanvasRenderingContext2D==='undefined')return
 const layers=streetMapLayers(road,block)
 if(!layers.length)return
 const gallery=document.createElement('section')
 gallery.className='smGallery'
 gallery.innerHTML='<h2>Compare maps</h2><p>Red shows the Atlas path. Open a map to hide the line or zoom in. North is up. Map alignment is approximate.</p><div class="smGrid"></div>'
 if(layers.every(l=>l.audit)){
  gallery.querySelector('h2').textContent='Map coverage'
  gallery.querySelector('p').textContent='The historical maps aligned in the Atlas do not cover this stretch. The route diagram shows the current reconstruction.'
 }else if(!layers.some(l=>l.source.title.startsWith('Sanborn')))
  gallery.querySelector('p').append(' No Sanborn sheet has been aligned for this stretch yet.')
 const grid=gallery.lastChild
 const before=root.querySelector('.rdSplit,.rdProgress')
 root.insertBefore(gallery,before)
 for(const {source,audit,partial,draw,count} of layers){
  const tile=document.createElement('button')
  tile.className='smTile'+(audit?' auditOnly':'')
  tile.innerHTML='<canvas width="720" height="450"></canvas><span></span><small></small>'
  tile.querySelector('span').textContent=source.title
  tile.querySelector('small').textContent=audit?count+' marked junctions':partial?'Partial coverage':'Mapped extent'
  grid.append(tile)
  const thumb=tile.firstChild
  tile.disabled=true
  draw(thumb).then(()=>{tile.disabled=false}).catch(()=>{
   tile.querySelector('small').textContent='Image unavailable'
  })
  tile.onclick=()=>{
   const dialog=document.createElement('dialog')
   dialog.className='smDialog'
   dialog.setAttribute('aria-label',road.name+' · '+source.title)
   dialog.innerHTML='<div class="smTools"><strong></strong><button aria-label="Close map">Close ×</button></div>'+
    '<div class="smScroll"><canvas></canvas></div><div class="smTools"><label><input type="checkbox" checked> Atlas path</label>'+
    '<label>Zoom <input type="range" min="1" max="4" step=".25" value="1"></label><a target="_blank" rel="noopener">Source ↗</a></div><small></small>'
   dialog.querySelector('strong').textContent=road.name+' · '+source.title+(partial?' · Partial coverage':'')
   dialog.querySelector('small').textContent=source.credit
   dialog.querySelector('a').href=source.url
   const canvas=dialog.querySelector('canvas'),pane=canvas.parentNode
   const [toggle,zoom]=dialog.querySelectorAll('input')
   function redraw(){
    const factor=+zoom.value
    const x=(pane.scrollLeft+pane.clientWidth/2)/pane.scrollWidth,y=(pane.scrollTop+pane.clientHeight/2)/pane.scrollHeight
    canvas.width=1440*factor;canvas.height=900*factor
    canvas.style.width=(100*factor)+'%'
    draw(canvas,toggle.checked).catch(()=>dialog.close())
    pane.scrollLeft=pane.scrollWidth*x-pane.clientWidth/2
    pane.scrollTop=pane.scrollHeight*y-pane.clientHeight/2
   }
   dialog.onkeydown=e=>{if(e.key==='Escape')e.stopPropagation()}
   dialog.oninput=redraw
   dialog.querySelector('button').onclick=()=>dialog.close()
   dialog.onclose=()=>dialog.remove()
   gallery.append(dialog);dialog.showModal();redraw()
  }
 }
}
