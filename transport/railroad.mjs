import {plazaLead} from '../model/crossing.mjs'
import {survey,reduce} from './local/belmont.mjs'
import {envelope} from './coaches.mjs'
import {railroads,assignments,engines} from '../atlas/vehicles.mjs'

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const mix=(a,b,t)=>({x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)})
// Join discontinuous survey fragments on the Belt, at the west
// approach and at Irving. These are common centre lines, before yard fans.
export function railAccess(roads,project){
 const result={union:project({x:-177,z:-237})}
 for(const key of ['westRail','irving','frisco','katy','katySouth','rock','sp','eastRail','trunk','paris','santa']){
  const north=['westRail','irving','frisco','katy'].includes(key)
  const lead=north?[[-207,-34],[-246,140]]:[[-177,-344],[-177,-510],[268,-1075],[487,-1791]]
  const tie={
   westRail:[[-327,226],[-610,226]],irving:[[-219,1542]],frisco:[[-219,1542]],
   katy:[[-198,405]],katySouth:[[1130,-2440]],rock:[[1130,-2440]],sp:[[1130,-2440]],
   santa:[[1050,-2460]],eastRail:[[1060,-2480],[1827,-1777],[2257,-1460],[1887,-317],[1690,35],[1700,252]],
   trunk:[[1060,-2480],[3010,-690]],paris:[[1060,-2480]]
  }[key]
  // Keep the shared Rock Island approach identical through the Irving
  // turnout. Simplifying the through and diverging paths separately had
  // pulled their split several miles toward Dallas.
  const path=roads[key]
  let raw
  if(key==='irving'||key==='frisco'){
   const i=path.findLastIndex((p,j)=>String(p)===String(roads.irving[j])&&String(p)===String(roads.frisco[j]))
   if(i<=0||i===path.length-1)throw Error('Missing Irving junction')
   raw=[...reduce(path.slice(0,i+1).map(survey),45).slice(0,-1),...reduce(path.slice(i).map(survey),45)]
  }else raw=reduce(path.map(survey),45)
  const start=raw.findIndex(p=>({
   westRail:p.x< -800,irving:p.z>1800,frisco:p.z>1800,katy:p.z>500,katySouth:p.x>1500,rock:p.x>1500,
   sp:p.x>1500,santa:p.z< -2700,eastRail:p.x>2500,trunk:p.x>3200,paris:p.x>1500
  })[key])
  if(start<0)throw Error('Missing junction '+key)
  const tail=raw.slice(start).filter(p=>!(key==='eastRail'&&((p.x>7800&&p.x<7881&&p.z< -2000)||(p.x>4900&&p.x<5000&&p.z< -1000)))&&
   !(key==='santa'&&p.x> -380&&p.x< -310)&&
   !(key==='katy'&&p.x>3000&&p.z<4600))
  result[key]=[...lead,...tie].map(([x,z])=>({x,z})).concat(tail).map(project)
 }
 return result
}
function approach(raw,back,track,restricted){
 const north=raw[1].z>raw[0].z
 const dx=-151-12.4*Math.floor(track/2)-4.3*(track%2)
 const controls=[{x:dx,z:-237}]
 if(north){
  for(let z=-181;z<=-34;z+=7)controls.push({x:dx-29*((z+181)/163)**2,z})
  controls.push({x:dx-42,z:15})
 }else controls.push({x:dx,z:-404})
 // Ease the turnout into the common lead. Split long remote segments
 // at the simulation horizon without introducing a fictitious stop.
 const radius=16000
 let cut=2
 for(;cut<raw.length-1&&gap(raw[0],raw[cut])<radius;cut++);
 const last=raw[cut],prior=raw[cut-1]
 if(gap(raw[0],last)>radius){
  const s=gap(raw[0],prior)
  raw.splice(cut,0,mix(prior,last,(radius-s)/(gap(raw[0],last)-s)))
 }
 controls.push(...raw.slice(2,cut+1))
 const curve=[controls[0]]
 for(let i=1;i<controls.length-1;i++){
  const [a,b,c]=controls.slice(i-1,i+2)
  const m=Math.min(gap(a,b)*.48,gap(b,c)*.48,360),n=m
  const u=mix(b,a,m/gap(a,b)),w=mix(b,c,n/gap(b,c))
  const count=Math.max(3,Math.ceil((m+n)/9))
  for(let j=0;j<=count;j++){
   const t=j/count
   curve.push(mix(mix(u,b,t),mix(b,w,t),t))
  }
 }
 curve.push(controls.at(-1))
 if(back)curve.reverse()
 // Paired approaches keep trains moving in opposite directions apart.
 // Taper to the yard tracks over the first few hundred yards.
 const axis=curve.map((p,i)=>{
  const a=curve[Math.max(0,i-1)],b=curve[Math.min(curve.length-1,i+1)]
  const offset=2.3*Math.max(0,Math.min(1,(gap(p,raw[0])-235)/260))/gap(a,b)
  return {x:p.x+offset*(b.z-a.z),z:p.z-offset*(b.x-a.x)}
 })
 const station=path=>{
  let s=0
  return path.map((p,i)=>({x:+p.x.toFixed(5),z:+p.z.toFixed(5),s:i?s+=gap(path[i-1],p):0}))
 }
 const remote=station([back?axis[0]:axis.at(-1),...raw.slice(cut+1)]),points=station(north?plazaLead(axis,track,back):axis),end=points.at(-1).s
 // Meter simultaneous departures until the other consist clears the ladder.
 const limitAt=d=>restricted&&d<1150?4.6:d<380?8:d<1300?15:d<4000?21:29
 let minRadius=Infinity
 for(let j=1;j<points.length-1;j++){
  const [a,b,c]=points.slice(j-1,j+2)
  const r=gap(a,b)*gap(b,c)*gap(a,c)/(2*Math.abs((b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z)))
  b.radius=Math.min(r,limitAt(back?end-b.s:b.s)**2/.96)
  minRadius=Math.min(minRadius,r)
 }
 const limit=s=>{
  const d=back?end-s:s
  return limitAt(d)
 }
 const motion=envelope(points,end,back,{a:.54,v:29,limit})
 for(const p of points)delete p.radius
 return {back,points,end,remote,distance:remote.at(-1).s,remoteSpeed:32,minRadius,...motion}
}
function equipment(card){
 const [family,number]=assignments[card.name]||[card.plate,'']
 const [line,base,coach]=railroads[card.companies[0]]
 const day=family==='daylight',rocket=card.name==='Twin Star Rocket',diesel=family==='streamliner'
 return {family,number,spec:engines[family],label:rocket?'ROCK ISLAND':diesel?'BURLINGTON':line,
  paint:day?'bf361a':rocket?'b3271a':diesel?'bcc5c8':base,trim:day?'ff952b':diesel?rocket?'f5d39b':'a42a21':'dcb266',
  hull:day?'bd391f':diesel?'bcc5c8':coach}
}
export function compileRail(api){
 const routes=[],arms=[],used=new Map(),slots=new Map()
 for(const route of api.routes.filter(r=>r.service?.group==='Railroad')){
  const card=route.service,id=api.pamphletId(card)
  for(const back of [false,true]){
   const service=back?api.returnLine(card):card
   if(!service)continue
   const towns=back?route.towns.slice().reverse():route.towns
   const k=towns.findIndex(t=>t.name==='Dallas')
   const path=[route.paths[0][0],...route.paths.map(p=>p[1])]
   if(back)path.reverse()
   const ids=towns.map(t=>path.findIndex(p=>String(p)===String(t.p)))
   if(ids.some((i,j)=>i<0||j&&i<=ids[j-1]))throw Error('Rail stop order '+id+' '+ids)
   const days=[0,1,2,3].map(day=>{
    const {starts,byTrip}=api.corridor(service,day,back)
    return {starts,byTrip}
   })
   const moment=(days[0].starts[0]+days[0].byTrip[0][k])%86400
   const north=survey(path[ids[k]+1]||towns[k].p).z>survey(path[ids[k]-1]||towns[k].p).z
   const tracks=north?[2,4,6,8]:[1,3,5,7]
   const track=tracks.sort((a,b)=>(slots.get(a)?.length||0)-(slots.get(b)?.length||0)).find(i=>
    !slots.get(i)?.some(t=>Math.min(Math.abs(t-moment),86400-Math.abs(t-moment))<360))
   if(track==null)throw Error('Union platform conflict '+id)
   slots.set(track,[...(slots.get(track)||[]),moment])
   const legs=ids.slice(1).map((to,i)=>{
    const raw=path.slice(ids[i],to+1).map(survey)
    if(i===k||i===k-1){
     const incoming=i<k
     if(incoming)raw.reverse()
     const restricted=!incoming&&(back?card.name==='Twin Star Rocket':['California Sunshine Special','Sunbeam'].includes(card.name))
     const key=JSON.stringify([track,incoming,restricted,raw])
     if(!used.has(key)){used.set(key,arms.length);arms.push(approach(raw,incoming,track,restricted))}
     return {arm:used.get(key)}
    }
    let end=0
    for(const [j,p] of raw.entries()){
     if(j)end+=gap(p,raw[j-1])
     p.s=end
    }
    return {remote:raw,end}
   })
   const dallas=card.companies[0]==='bri'&&api.briBoard(card.trains[+back]).operatingRows.find(row=>row.name==='Dallas')
   const dallasDwell=dallas?.arrival!=null?dallas.time-dallas.arrival:undefined
   routes.push({dallasDwell,name:card.name,op:card.companies[0],id,back,k,days,legs,names:towns.map(t=>t.name),
    company:route.address,track,...equipment(card)})
  }
 }
 return {arms,routes}
}
