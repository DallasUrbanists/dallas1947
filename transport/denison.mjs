import {survey,reduce,rail,leg} from './local/belmont.mjs'

// West through the open yard, then the street grid to Pacific. Retain the
// registered railway north of the grid through the Richardson control.
export function denisonSpine(city){
 const trace=city.objects.find(o=>o.name==='Texas Electric · Denison').paths[0].map(survey)
 return [{x:865,z:-136.8},{x:812.5,z:-136.8},{x:812.5,z:-79},{x:1236,z:-79},
  {x:1236,z:245},...reduce(trace.slice(1,-1),14).slice(1)]
}
// Follow the terminal lead to the surveyed cross street, then the
// shared southern viaduct. Stop the physical spine at Lancaster. The
// last two controls of the GIS trace continue into the next Atlas leg.
export function wacoSpine(city){
 const trace=name=>city.objects.find(o=>o.name===name).paths[0].map(survey)
 return [{x:865,z:-136.8},{x:814,z:-136.8},{x:814,z:-80},{x:0,z:-80},
  ...trace('DR&T Co. Viaduct'),...trace('Texas Electric · Waco').slice(1,-2)]
}
// Selected stops from SL 115, TER sections 300 and 302. Distances
// are route miles from Dallas. Position on the reconstructed track is
// inferred. The historical end mileages and model lengths differ.
const northCalls={'Lovers Lane':5.5,Vickery:7.3}
const southCalls={'Oak Cliff Junction':2,Monroe:4.2,Lisbon:6}
// Stagger the estimated Oak Cliff platforms clear of the junction.
function stopDistance(name,miles,back){
 return miles*1609.344+(name==='Oak Cliff Junction'?(back?-20:50):0)
}
function along(points,s){
 const i=points.findIndex(p=>p.s>=s),a=points[i-1],b=points[i]
 const t=(s-a.s)/(b.s-a.s)
 return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,s}
}
// Insert each station as a vertex on the historic map centerline.
// This is a display copy. The running lines retain their own geometry.
export function electricStops(path,south,locations,project){
 const calls=south?southCalls:northCalls
 const {points}=rail(path,2.1,false)
 const display=path.slice()
 for(const [name,miles] of Object.entries(calls)){
  const stop=along(points,stopDistance(name,miles,false))
  let best=Infinity,index,point
  for(let i=1;i<display.length;i++){
   const a=display[i-1],b=display[i],dx=b.x-a.x,dz=b.z-a.z
   const t=Math.max(0,Math.min(1,((stop.x-a.x)*dx+(stop.z-a.z)*dz)/(dx*dx+dz*dz||1)))
   const q={x:a.x+t*dx,z:a.z+t*dz},gap=Math.hypot(q.x-stop.x,q.z-stop.z)
   if(gap<best){best=gap;index=i;point=q}
  }
  if(best>10)throw Error('Check station projection '+name)
  locations[name]=project(point)
  display.splice(index,0,point)
 }
 return display.map(project)
}
export function compileDenison(spine,{route,corridor,pamphletId}){
 const card=route.service,south=card.name==='Waco line'
 const miles=south?southCalls:northCalls,k=Object.keys(miles).length+1
 const tie=survey(route.towns[k].p)
 if(Math.hypot(spine.at(-1).x-tie.x,spine.at(-1).z-tie.z)>2)throw Error('Check '+card.name+' tie')
 return [false,true].map(back=>{
  const {points,end}=rail(back?spine.slice().reverse():spine,2.1,false)
  const days=[0,1,2,3].map(day=>corridor(card,day,back))
  const {offsets}=days[0],n=offsets.length-1
  const stops=route.towns.map(t=>({name:t.name,...survey(t.p)}))
  Object.assign(stops[0],back?points.at(-1):points[0])
  Object.assign(stops[k],back?points[0]:points.at(-1))
  stops[0].name='Interurban Terminal'
  for(const q of stops.slice(1,k)){
   const s=stopDistance(q.name,miles[q.name],back)
   Object.assign(q,along(points,back?end-s:s),{localCall:true})
  }
  if(back)stops.reverse()
  const first=back?n-k:0,last=first+k
  for(let i=0;i<=n;i++){
   const q=stops[i],p=stops[i-1]
   if(i>first&&i<=last)q.s=stops[first].s+(i===last?end:q.s)
   else q.s=i?p.s+Math.hypot(p.x-q.x,p.z-q.z):0
  }
  // Offsets are departures at intermediate calls. Hold for 20 s before
  // departure, keeping 30 s at the handoff to the remote timetable.
  const legs=[],limits={v:20,a:.8,limit:s=>(back?end-s:s)<(south?1550:850)?8.2:20}
  let from=0
  for(let i=first+1;i<=last;i++){
   const arrival=offsets[i]-offsets[first]-(back?30:0)-(i===last?(back?0:30):20)
   const a=leg(points,stops[i-1].s-stops[first].s,stops[i].s-stops[first].s,arrival-from,limits)
   if(a.duration>arrival-from)throw Error('Check '+card.name+' '+stops[i].name+' '+[a.duration,arrival-from])
   legs.push({...a,from})
   from=arrival+20
  }
  const motion={legs,s0:0,duration:from-20}
  return {back,stops,motion,first,last,points:points.map(({x,z,s,yaw})=>({x,z,s,yaw,ref:s})),end,
   id:pamphletId(card),days:days.map(({starts,offsets})=>({starts,offsets}))}
 })
}
