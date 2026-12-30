import {survey,rail,leg} from './local/belmont.mjs'
import {fleets} from '../atlas/vehicles.mjs'

// Survey metres, before applying right-hand lane offsets. Keep the Atlas
// highway controls outside the grid and replace the generic terminal tie.
export function coachAccess(project){
 const point=([x,z])=>project({x,z})
 const gates={
  swg:[0, [214,199,229]], tmc:[-154,[213,229]],metro:[-154,[198]],celina:[-154,[213]],
  ct:[-81,[751,768]],sft:[-81,[785]],aa:[-81,[744]]
 }
 const stands={}
 for(const [k,[z,slots]] of Object.entries(gates))stands[k]=slots.map(x=>point([x,z]))
 const paths={}
 for(const [id,[z]] of Object.entries(gates)){
  const east=id==='ct'||id==='sft'||id==='aa'?1091:257.5
  const west=east===1091?707:0
  const tie=(x,y)=>z===y?[]:[[x,z],[x,y]]
  const elm=tie(east,170)
  const arms={
   west:[...tie(west,0),[-85.5,0],[-274,0]],
   north:[...elm,[1398,170]],garland:[...elm,[1428,170]],greenville:[...elm,[1428,170]],
   celina:[...elm,[948,170],[948,340]],denton:[[0,z],[0,340]],
   // Follow the local bus alignment across the Houston Street Viaduct.
   south:[[-85.5,0],[-85.5,-559],[-1258,-1624]],
   houston:id==='sft'?[[707,z],[707,-264],[1091,-264],[1091,-430]]:[[1091,z],[1091,-430]]
  }
  paths[id]=Object.fromEntries(Object.entries(arms).map(([k,a])=>[k,a.map(point)]))
 }
 return {stands,paths,skip:{west:3,north:2,garland:2,greenville:2,celina:2,denton:2,south:2,houston:1}}
}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const round=n=>+n.toFixed(5)
// Store only changes of acceleration. Keep two-metre samples around bends.
// Cruise and long acceleration stretches need only their endpoints.
export function envelope(points,end,back,limits=null){
 const motion=leg(points,0,end,0,limits||{a:.93,v:19,limit:s=>{
  const d=back?end-s:s
  return d<1200?8.5:d<3500?12.4:d<7500?15.6:19
 }})
 const {clock,speed,ds,duration}=motion
 const knots=[]
 let prev
 for(let i=0;i<speed.length;i++){
  const a=i+1<speed.length?(speed[i+1]**2-speed[i]**2)/(2*ds):null
  if(!i||a===null||Math.abs(a-prev)>.0003){
   knots.push([clock[i],round(i*ds),speed[i]])
   prev=a
  }
 }
 return {knots,duration}
}
function approach(raw,back){
 // The physical model extends past every Dallas crossing. A clipping
 // point is not a passenger stop. Keep the rest of the highway trace.
 let len=0,cut=1
 for(;cut<raw.length;cut++){
  len+=gap(raw[cut],raw[cut-1])
  if(len>=16000)break
 }
 cut=Math.min(cut,raw.length-1)
 const axis=raw.slice(0,cut+1)
 const {points,end}=rail(back?axis.slice().reverse():axis,3.15,false,true)
 const tail=raw.slice(cut)
 tail[0]=back?points[0]:points.at(-1)
 const remote=tail.map(({x,z})=>({x,z}))
 let distance=0
 for(const [i,p] of remote.entries()){
  if(i)distance+=gap(p,remote[i-1])
  p.s=distance
 }
 return {back,end,distance,remote,...envelope(points,end,back),
  points:points.map(({x,z,s})=>({x:round(x),z:round(z),s}))}
}
export function compileCoaches(api){
 const result=[],arms=[],used=new Map()
 for(const route of api.routes.filter(r=>['coach','bus'].includes(r.service?.plate))){
  const card=route.service,op=card.companies[0],id=api.pamphletId(card)
  const [paint,ivory,metal,label,half,windows]=fleets[op]
  for(const back of [false,true]){
   const towns=back?route.towns.slice().reverse():route.towns
   const k=towns.findIndex(t=>t.name==='Dallas'),n=towns.length-1
   const path=[route.paths[0][0],...route.paths.map(p=>p[1])]
   if(back)path.reverse()
   const ids=towns.map(t=>path.findIndex(p=>String(p)===String(t.p)))
   if(ids.some((i,j)=>i<0||j&&i<=ids[j-1]))throw Error('Stop order '+id)
   const legs=ids.slice(1).map((to,i)=>{
    const raw=path.slice(ids[i],to+1).map(survey)
    if(i===k||i===k-1){
     const incoming=i<k
     if(incoming)raw.reverse()
     const key=JSON.stringify([incoming,raw])
     if(!used.has(key)){used.set(key,arms.length);arms.push(approach(raw,incoming))}
     return {arm:used.get(key)}
    }
    let end=0
    for(const [j,p] of raw.entries()){
     if(j)end+=gap(p,raw[j-1])
     p.s=end
    }
    return {remote:raw,end}
   })
   const days=[0,1,2,3].map(day=>{
    const {starts,byTrip}=api.corridor(card,day,back)
    return {starts,byTrip}
   })
   result.push({name:card.name,op,id,back,k,days,legs,names:towns.map(t=>t.name),
    paint,ivory,metal,label,half,windows,company:route.address})
  }
 }
 return {arms,routes:result}
}
