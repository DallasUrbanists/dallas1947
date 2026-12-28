// A fixed projected base beneath the survey. Cache road geometry by tile so
// panning the camera doesn't rebuild 30,000 objects each animation frame.
function gameReference(source,layer){
 const size=3200,tiles=new Map(),roads=[]
 const path=rings=>rings.map(flat=>'M'+flat.join(' ')+'Z').join('')
 const edge=path(cityDisplay.outline),tracts=path(cityDisplay.unnamed)
 const territory=$('#gmTerritory'),towns=$('#gmTowns'),tint=$('#gmTint')
 let previous=null
 // Keep the inverse fill unbounded, even when the view pans off the atlas.
 // Only rebuild the compound path on a very distant pan.
 function territoryView(x,y,s,w,h,transform,limits,shade,unnamed){
  const radius=Math.max(w,h)/s
  if(!previous||Math.max(Math.abs(x-previous.x),Math.abs(y-previous.y))+radius>previous.range){
   const range=Math.max(200000,4*radius,Math.abs(x)+100000,Math.abs(y)+100000)
   $('#gmUnnamed').setAttribute('d',tracts)
   tint.setAttribute('d','M'+(x-range)+' '+(y-range)+'h'+2*range+'v'+2*range+'h-'+2*range+'Z'+edge)
   $('#gmOutline').setAttribute('d',edge)
   previous={x,y,range}
  }
  territory.setAttribute('transform',transform)
  territory.setAttribute('class',(limits?'limits ':'')+(shade?'shade ':'')+(unnamed?'unnamed':''))
 }
 function placeNames(places,screen,reserve,enabled,scale){
  const text=[]
  for(const f of places){
   const [x,y]=screen(f.center)
   if(f.district){
    if(scale<.012||enabled&&!reserve(x,y,155,36))continue
    const label=f.name.split(' District ')
    text.push('<text x="'+x+'" y="'+(y-2)+'">'+esc(label[0])+'<tspan x="'+x+'" dy="16">District '+esc(label[1])+'</tspan></text>')
    continue
   }
   const w=f.name.length*(scale<.009?7:8)+10
   // Separate the two Park Cities vertically at overview scale.
   const shift=Math.max(0,12-3100*scale)
   const cy=y+(f.name==='Highland Park'?shift:f.name==='University Park'?-shift:0)
   if(enabled&&!reserve(x,cy,w,18))continue
   text.push('<text x="'+x+'" y="'+(cy+4)+'">'+esc(f.name)+'</text>')
  }
  towns.setAttribute('class',(scale<.009?'overview ':'')+(enabled?'on':''))
  towns.innerHTML=text.join('')
 }
 const box=[Infinity,Infinity,-Infinity,-Infinity]
 for(const ring of source.outline)for(let i=0;i<ring.length;i+=2){
  box[0]=Math.min(box[0],ring[i]);box[1]=Math.min(box[1],ring[i+1])
  box[2]=Math.max(box[2],ring[i]);box[3]=Math.max(box[3],ring[i+1])
 }
 const pending=new Set(roadReview.pending)
 let showRemoved=false,narrow=false
 const included=f=>f.excluded?showRemoved:!narrow||f.match
 $('#gmCorridors').setAttribute('d',path(roadReview.hull))
 function prepare(){
  if(roads.length)return
  for(const [oid,seg,name,kind,fcc,context,parts,sourceLayer=2] of source.roads.concat(roadReview.extra)){
   const paths=parts.map(flat=>{
    const p=[]
    for(let i=0;i<flat.length;i+=2)p.push([flat[i],flat[i+1]])
    return p
   })
   const pts=paths.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
   const bounds=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
   const center=[(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2]
   const id='gis/'+oid+(context?'/park':'')
   const change=surface.later[oid],excluded=roadReview.removed[oid]||change
   const review=pending.has(oid)
   const sub=(context?'Park Cities':'Dallas')+' · Modern GIS #'+oid+(excluded?' · Removed':review?' · Check connection':'')
   const [screenCode,plate]=surface.screen[id.slice(4)]?.split('.').map(Number)||[]
   const match=screenCode===4||!!surface.anchors[id.slice(4)]
   const f={id,oid,plate,screenCode,match,sub,change,excluded,review,sourceLayer,name,label:name,kind,fcc,seg,context,paths,box:bounds,center,type:'gis',
    terms:searchText([name,'GIS',oid,seg,change].join(' ')),n:'g'+roads.length}
   roads.push(f)
   const tileId=center.map(v=>Math.floor(v/size)).join()
   let tile=tiles.get(tileId)
   if(!tile)tiles.set(tileId,tile={box:bounds.slice(),ink:Array(7).fill(''),items:[]})
   tile.items.push(f)
   bounds.forEach((v,i)=>tile.box[i]=(i<2?Math.min:Math.max)(tile.box[i],v))
   const style=excluded?(context?4:1):match?(context?5:6):context?2:sourceLayer===1?3:0
   tile.ink[style]+=parts.map(flat=>'M'+flat.join(' ')).join('')
  }
  for(const tile of tiles.values()){
   tile.svg=tile.ink.map((d,i)=>d?'<path vector-effect="non-scaling-stroke" class="gmRoad'+i+'" d="'+d+'"/>':'').join('')
   delete tile.ink
  }
 }
 const network=$('#gmNetwork')
 let last='',nearby=[]
 function draw(x,y,s,w,h,limits,compare,dim,shade,unnamed,corridors,removed,filter){
  narrow=filter
  showRemoved=removed
  const u=w/2-x*s,v=h/2-y*s
  const transform='translate('+u+' '+v+') scale('+s+')'
  layer.setAttribute('transform',transform)
  territoryView(x,y,s,w,h,transform,limits,shade,unnamed)
  const inView=([l,t,r,b])=>r*s+u>=-12&&b*s+v>=-12&&l*s+u<=w+12&&t*s+v<=h+12
  if(compare)prepare()
  const keys=compare?[...tiles.keys()].filter(k=>inView(tiles.get(k).box)):[]
  const key=keys.join('/')
  if(compare&&key!==last){
   last=key
   nearby=keys.map(k=>tiles.get(k))
   network.innerHTML=nearby.map(t=>t.svg).join('')
  }
  layer.setAttribute('class',(s<.017?'wide':'detail')+(dim?' dim':'')+(limits?' limits':'')+(compare?' modern':'')+(corridors?' corridors':'')+(removed?' removed':'')+(narrow?' narrow':''))
 }
 function nearest([x,y],radius){
  let hit
  const close=([l,t,r,b])=>r>=x-radius&&l<=x+radius&&t<=y+radius&&b>=y-radius
  for(const tile of nearby)if(close(tile.box))for(const f of tile.items)if(included(f)&&close(f.box)){
   for(const path of f.paths)for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],dx=path[i][0]-u,dy=path[i][1]-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
    const d=Math.hypot(x-u-t*dx,y-v-t*dy)
    if(d<radius){hit=f;radius=d}
   }
  }
  return hit
 }
 function labels(project,candidates){
  for(const tile of nearby)for(const f of tile.items)if(included(f))for(const line of f.paths){
   const a=project(line[0]),b=project(line.at(-1))
   const len=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(len<Math.max(85,f.name.length*8+28))continue
   const pts=line.map(project)
   if(a[0]>b[0])pts.reverse()
   candidates.push({f,pts,len})
  }
 }
 return {box,draw,prepare,included,nearest,roads,labels,placeNames}
}
