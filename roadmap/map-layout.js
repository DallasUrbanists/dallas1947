// Share only drawing and interaction. Boarding records stay route-specific.
// Compare distance along the modeled street in feet, independent of zoom.
// Opposite platforms may have the same name even a short distance apart.
function gamePlatforms(stops){
 const platforms=[]
 for(const stop of stops){
  const {h,station,name}=stop
  let platform=platforms.find(g=>g.name===name&&g.h===h&&
   g.members.every(s=>s.parent!==stop.parent&&Math.abs(s.station-station)<=12))
  if(!platform){platform={h,name,members:[]};platforms.push(platform)}
  platform.members.push(stop)
  stop.platform=platform
 }
 return platforms
}

// A bundle has one outward direction and one baseline. Compute the station
// and lateral direction in the rotated grid before adding the display fan.
function gameCallouts(ends,W,H,occupied,controls=[]){
 const rows=[],out=[],padding=13,step=24
 const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
 const along=(p,h)=>h?p[0]-.25*p[1]:p[1]+.25*p[0]
 const across=(p,h)=>h?p[1]+.25*p[0]:p[0]-.25*p[1]
 // Pack neighboring parallel streets ending at the same cross street together
 // when independent fans would collide. Start at the first lane, not route 1.
 for(const end of ends.slice().sort((a,b)=>across(a.p,a.h)-across(b.p,b.h))){
  const {h,sign,base,p}=end
  const row=rows.findLast(r=>r.h===h&&r.sign===sign&&
   Math.abs(along(r.base,h)-along(base,h))<=Math.max(4,end.tolerance)&&
   Math.abs(across(r.members.at(-1).p,h)-across(p,h))<115)
  if(row)row.members.push(end)
  else rows.push({h,sign,base,members:[end]})
 }
 const free=([x,y],boxes)=>!boxes.some(b=>b[0]<x+11.9&&b[2]>x-11.9&&b[1]<y+11.9&&b[3]>y-11.9)
 for(const {h,sign,members} of rows.sort((a,b)=>b.members.length-a.members.length)){
  const axis=h?1:0,normal=1-axis,limit=h?W:H,span=h?H:W
  const length=(members.length-1)*step
  const mid=(members[0].p[axis]+members.at(-1).p[axis])/2
  let layout,knee
  // Extend parallel strokes to the same x or y before fanning them out.
  // The two ends of every fan then have identical order, even on a tilt.
  for(const side of [sign,-sign]){
   const edge=Math.max(...members.map(m=>side*m.p[normal]))
   for(let level=0;level<4&&!layout;level++){
    const depth=side*(edge+26+level*step)
    if(depth<padding||depth>limit-padding)break
    const center=clamp(mid-length/2,padding,span-padding-length)
    for(let offset=0;offset<=144&&!layout;offset+=6){
     for(const delta of offset?[offset,-offset]:[0]){
      const start=center+delta
      if(start<padding||start+length>span-padding)continue
      const points=members.map((_,i)=>h?[depth,start+i*step]:[start+i*step,depth])
      if(points.every(p=>free(p,controls)&&free(p,occupied))){
       layout=points;knee=side*(edge+2);break
      }
     }
    }
   }
   if(layout)break
  }
  // A very small viewport can have no unobstructed strip. Keep lane
  // order even there, instead of collapsing the markers onto their ends.
  if(!layout){
   const start=clamp(mid-length/2,padding,span-padding-length)
   const side=members[0].p[normal]>limit/2?-1:1
   knee=side*Math.max(...members.map(m=>side*m.p[normal]))
   const depth=clamp(knee+side*26,padding,limit-padding)
   layout=members.map((_,i)=>h?[depth,start+i*step]:[start+i*step,depth])
  }
  members.forEach((m,i)=>{
   const [a,b]=layout[i]
   const v=m.p[axis]+(h?-.25:.25)*(knee-m.p[normal])
   const elbow=h?[knee,v]:[v,knee]
   occupied.push([a-12,b-12,a+12,b+12])
   out.push({...m,a,b,elbow})
  })
 }
 return out
}

function streetTaper(pts,start,end,run){
 const [[x,y],[u,v]]=pts,d=Math.hypot(u-x,v-y)
 if(!d||start<=end)return
 const dx=(u-x)/d,dy=(v-y)/d
 const point=(l,w)=>[x+dx*l-dy*w/2,y+dy*l+dx*w/2]
 return [point(0,start),point(Math.min(run,d),end),point(Math.min(run,d),-end),point(0,-start)]
}

function mapTerritory(find=$){
 const path=rings=>rings.map(flat=>'M'+flat.join(' ')+'Z').join('')
 const edge=path(cityDisplay.outline),tracts=path(cityDisplay.unnamed)
 const territory=find('#gmTerritory'),towns=find('#gmTowns'),tint=find('#gmTint')
 let previous=null
 // Keep the inverse fill unbounded, even when the view pans off the atlas.
 // Only rebuild the compound path on a very distant pan.
 function territoryView(x,y,s,w,h,transform,limits,shade,unnamed){
  const radius=Math.max(w,h)/s
  if(!previous||Math.max(Math.abs(x-previous.x),Math.abs(y-previous.y))+radius>previous.range){
   const range=Math.max(200000,4*radius,Math.abs(x)+100000,Math.abs(y)+100000)
   find('#gmUnnamed').setAttribute('d',tracts)
   tint.setAttribute('d','M'+(x-range)+' '+(y-range)+'h'+2*range+'v'+2*range+'h-'+2*range+'Z'+edge)
   find('#gmOutline').setAttribute('d',edge)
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
 return {path,territoryView,placeNames}
}
