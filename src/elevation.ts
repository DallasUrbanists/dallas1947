// Survey metres: X and Z follow the registered game axes, Y up.
// Straight strips share one tessellation for the support queries and draw calls.
// A cut/fill replaces ground. A deck is an independent solid above it.
function elevationModel(data,structures=[]){
 if(data.frame!=='survey-metres'||data.datum!=='Dallas-local-zero')throw Error('Unknown elevation reference')
 const ids=new Map(),bins=new Map(),cuts=[],all=[]
 const inside=(v,a,b)=>v>=a-1e-6&&v<=b+1e-6
 const bucket=p=>bins.get(terrainKey(p.x,p.z))||[]
 const smooth=t=>t*t*(3-2*t)
 function divide(values){
  const ticks=[values[0]]
  for(let i=1;i<values.length;i++){
   const d=values[i]-values[i-1],n=Math.ceil(d/(values.length===6&&d>50?2:1))
   for(let j=1;j<=n;j++)ticks.push(values[i-1]+d*j/n)
  }
  return ticks
 }
 function interval(ticks,q){
  let a=0,b=ticks.length-1
  while(b-a>1){const m=(a+b)>>1;if(ticks[m]<=q)a=m;else b=m}
  return a
 }
 for(const spec of data.surfaces){
  const {id,axis,origin,width,profile,thickness=0,shoulder=0,crossfall=0,observations=[]}=spec
  if(!id||id==='ground'||ids.has(id)||!['x','z'].includes(axis)||!(width>0)||
    ![width,thickness,shoulder,crossfall,origin.x,origin.z].every(Number.isFinite)||
    thickness<0||shoulder<0||Boolean(thickness)===Boolean(shoulder)||profile.length<2||
    profile.some(([s,y],i)=>!Number.isFinite(s)||!Number.isFinite(y)||(i?s<=profile[i-1][0]:s!==0)))
   throw Error('Invalid elevation strip '+id)
  for(const o of observations){
   if(!o.source||!o.datum||!o.unit||!Number.isFinite(o.value)||!Number.isFinite(o.uncertainty)||o.uncertainty<0||
      (o.datum!==data.datum&&(!o.transformation||!Number.isFinite(o.offsetM))))throw Error('Unresolved survey datum '+id)
  }
  const across=axis==='x'?'z':'x',half=width/2,len=profile.at(-1)[0]
  const stations=divide(profile.map(p=>p[0]))
  const outer=half+shoulder+(spec.flare||0)
  const offsets=spec.flare?divide([-outer,-half-shoulder,-half,half,half+shoulder,outer]):shoulder?divide([-outer,-half,half,outer]):[-half,half]
  const deck=spec.flare&&data.surfaces.find(c=>c.id===data.bridges.find(b=>b.lower===id)?.upper)
  const point=(s,d)=>({[axis]:origin[axis]+s,[across]:origin[across]+d})
  const lo=point(0,offsets[0]),hi=point(len,offsets.at(-1))
  const contains=p=>inside(p.x,lo.x,hi.x)&&inside(p.z,lo.z,hi.z)
  const rows=stations.map(s=>{
   const i=Math.max(0,profile.findLastIndex(([a],k)=>a<=s&&k<profile.length-1))
   const [a,y]=profile[i],[b,h]=profile[i+1]
   const center=mix(y,h,spec.linear?(s-a)/(b-a):smooth((s-a)/(b-a)))
   // Ease crossfall to zero over one roadway width at a flat tie-in.
   const bank=crossfall*smooth(Math.min(1,s/width,(len-s)/width))
   return offsets.map(d=>{
    const extra=deck?clamp((Math.abs(origin.x+s-deck.origin.x)-deck.width/2-1)*.65,0,spec.flare):0
    const blend=!shoulder?1:smooth(clamp((half+extra+shoulder-Math.abs(d))/(shoulder||1),0,1))
    const p=point(s,d)
    return [p.x,(center+d*bank)*blend,p.z]
   })
  })
  function height(p){
   const s=p[axis]-origin[axis],d=p[across]-origin[across]
   const i=interval(stations,s),j=interval(offsets,d)
   const u=(s-stations[i])/(stations[i+1]-stations[i]),v=(d-offsets[j])/(offsets[j+1]-offsets[j])
   const a=rows[i][j][1],b=rows[i+1][j+1][1]
   return u>v?a*(1-u)+rows[i+1][j][1]*(u-v)+b*v:a*(1-v)+rows[i][j+1][1]*(v-u)+b*u
  }
  const strip={...spec,axis,across,half,len,lo,hi,contains,point,height,rows,offsets,stations,thickness}
  if(!thickness){
   if(profile[0][1]||profile.at(-1)[1]||spec.links)throw Error('Ground seam '+id)
   if(cuts.some(c=>lo.x<c.hi.x&&hi.x>c.lo.x&&lo.z<c.hi.z&&hi.z>c.lo.z))throw Error('Overlapping ground '+id)
   cuts.push(strip)
  }
  ids.set(id,strip);all.push(strip)
  for(let x=Math.floor((lo.x-3)/terrainSpan);x<=Math.floor((hi.x+3)/terrainSpan);x++)
  for(let z=Math.floor((lo.z-3)/terrainSpan);z<=Math.floor((hi.z+3)/terrainSpan);z++){
   const key=terrainKey(x*terrainSpan,z*terrainSpan)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(strip)
  }
 }
 const valley=data.valley?valleyModel(data.valley):null
 const active=all.length>0||!!valley
 const bridges=structures.filter(b=>ids.has(b.upper)&&ids.has(b.lower))
 const bridgeAt=p=>valley?.contains(p)?valley:bridges.find(b=>ids.get(b.lower).contains(p)&&ground(p)<-.001)
 const landing=p=>bridges.some(b=>p.x>=b.west&&p.x<=b.east&&
  (p.z>=b.south-4&&p.z<=b.south||p.z>=b.north&&p.z<=b.north+4))
 const deckAt=p=>bridges.find(b=>ids.get(b.upper).contains(p))
 const ground=p=>valley?.contains(p)?valley.ground(p):valley?.bankHeight(p)??bucket(p).find(c=>!c.thickness&&c.contains(p))?.height(p)??0
 const at=(p,id='ground')=>{
  if(id==='ground')return ground(p)
  if(id===valley?.deck)return valley.onDeck(p)?0:null
  const c=ids.get(id)
  return c?.thickness&&c.contains(p)?c.height(p):null
 }
 // Explicit end connections only. An XZ intersection never creates a turn.
 const gates=[]
 for(const c of all)for(const [end,target] of Object.entries(c.links||{})){
  const s=end==='start'?0:c.len,other=ids.get(target)
  if(!['start','end'].includes(end)||target===c.id||(!other&&target!=='ground'))throw Error('Invalid link '+c.id)
  for(const d of [-c.half,0,c.half]){
   const p=c.point(s,d),h=at(p,target)
   const step=end==='start'?1:-1
   const slope=(c.height(c.point(s+step*.1,d))-c.height(p))/(step*.1)
   const continuation=c.point(s-step*.1,d),y=at(continuation,target)
   if(h===null||y===null||Math.abs(c.height(p)-h)>.001||Math.abs(slope-(h-y)/(step*.1))>.01)
    throw Error('Disconnected grade '+c.id+' '+end)
  }
  gates.push({c,s,target})
 }
 function free(p,y,h){
  if(y<ground(p)-.001||valley?.contains(p)&&!valley.free(p,y,h))return false
  for(const b of bridges){
   const d=Math.max(b.west-p.x,p.x-b.east)
   if(d>=0&&d<=b.wing.length&&y<0&&Math.abs(Math.abs(p.z-b.cz)-b.abutment-d*b.wing.slope)<.64)return false
  }
  const bridge=deckAt(p)
  if(bridge){
   if(y<0&&(Math.abs(p.z-bridge.cz)>bridge.abutment-1||bridge.supports.some(s=>Math.abs(s.z-p.z)<s.width/2+.23)))return false
   if(y<0)for(const st of bridge.streets)if(st.walk){
    const lateral=(p.z-st.partition)*st.walk
    if(Math.abs(lateral)<bridge.walkPortal.divider/2+.18||lateral>0&&y+h>bridge.walkPortal.soffit)return false
   }
   if(y<bridge.parapet&&y+h>0&&Math.min(p.x-bridge.west,bridge.east-p.x)<.49&&Math.abs(p.z-bridge.cz)<bridge.abutment+2)return false
  }
  for(const c of bucket(p))if(c.thickness&&c.contains(p)){
   const top=c.height(p)
   if(y<top-.001&&y+h>top-c.thickness+.001)return false
  }
  return true
 }
 function support(p,id='ground',h=1.85){
  if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(h)||h<=0)return null
  const y=at(p,id)
  if(y===null||!free(p,y,h))return null
  return {id,y}
 }
 function step(a,b,id='ground',h=1.85){
  const distance=Math.hypot(b.x-a.x,b.z-a.z)
  if(distance>.3){
   // Collision pushes may span several walking steps. Check the path too.
   if(distance>20)return null
   const n=Math.ceil(distance/.25)
   let last=a,hit
   for(let j=1;j<=n;j++){
    const p={x:mix(a.x,b.x,j/n),z:mix(a.z,b.z,j/n)}
    hit=step(last,p,id,h)
    if(!hit)return null
    id=hit.id;last=p
   }
   return hit
  }
  const prev=support(a,id,h)
  if(!prev)return null
  let next=valley?valley.transfer(a,b,id):id
  for(const {c,s,target} of gates){
   if(id!==target&&id!==c.id)continue
   const sign=s===0?1:-1
   const u=(a[c.axis]-c.origin[c.axis]-s)*sign,v=(b[c.axis]-c.origin[c.axis]-s)*sign
   if(!(id===target?u<=0&&v>0:u>=0&&v<0))continue
   const d=mix(a[c.across],b[c.across],u/(u-v))-c.origin[c.across]
   if(Math.abs(d)<=c.half){next=id===target?c.id:target;break}
  }
  const q=support(b,next,h)
  return q&&Math.abs(q.y-prev.y)<=.025+distance*.55?q:null
 }
 function choices(p){
  return ['ground',...(valley?.onDeck(p)?[valley.deck]:[]),...bucket(p).filter(c=>c.thickness).map(c=>c.id)].flatMap(id=>{
   const hit=support(p,id)
   return hit?[{...hit,label:id===valley?.deck?valley.label:ids.get(id)?.label||'Ground'}]:[]
  })
 }
 const entrances=new Map()
 for(const e of data.entrances){
  const y=support(e,e.surface)?.y
  if(!e.id||!e.surface||y===undefined||entrances.has(e.id)||![e.foundation,e.threshold].every(Number.isFinite))throw Error('Invalid entrance '+e.id)
  const rise=e.threshold-y
  if(Math.abs(rise)>.02&&!['steps','ramp'].includes(e.access))throw Error('Unserved threshold '+e.id)
  entrances.set(e.id,{...e,walk:y,rise})
 }
 const authored=p=>active&&(valley?.contains(p)||valley?.bankHeight(p)!=null||bucket(p).some(c=>c.contains(p)))
 // Fade the legacy flat-scene sidewalk offsets near a modeled approach.
 function trimWeight(p){
  if(valley?.contains(p))return 0
  let d=3
  for(const {lo,hi} of bucket(p))d=Math.min(d,Math.hypot(Math.max(lo.x-p.x,p.x-hi.x,0),Math.max(lo.z-p.z,p.z-hi.z,0)))
  return smooth(d/3)
 }
 return {active,valley,bridges,bridgeAt,deckAt,landing,ground,at,free,support,step,choices,entrances,all,cuts,authored,trimWeight}
}
const relief=elevationModel(ELEVATION_DATA,typeof TERRAIN==='undefined'?[]:TERRAIN.bridges)
const surfaceOf=p=>p?.surface||'ground'
function surfaceRise(p,q=null){
 if(!relief.active)return 0
 const y=relief.at(q||metres(p),surfaceOf(p))
 if(y===null)throw Error('Outside assigned surface '+surfaceOf(p))
 return y
}
function sameLevel(a,b){
 return !relief.active||surfaceOf(a)===surfaceOf(b)
}
function surfaceTag(p){
 return p?.surface?{surface:p.surface}:{}
}
// A route must opt in. Never infer bridge use from proximity alone.
function assignVehicleLevels(vehicles){
 for(const v of vehicles){
  const q=poseM(v)
  const valley=relief.valley
  if(valley&&(valley.lines.includes(String(v.line))||v.coach&&!v.mainline)&&valley.onDeck(q)){v.surface=valley.deck;continue}
  if(valley&&v.surface===valley.deck)delete v.surface
  const matches=relief.all.filter(s=>s.thickness&&(s.lines?.includes(v.line)||s.mainline&&v.mainline)&&s.contains(q))
  if(matches.length>1)throw Error('Ambiguous vehicle surface '+v.line)
  if(matches.length)v.surface=matches[0].id
  else if(relief.all.some(s=>s.id===v.surface&&(s.lines?.includes(v.line)||s.mainline&&v.mainline)))delete v.surface
 }
}
