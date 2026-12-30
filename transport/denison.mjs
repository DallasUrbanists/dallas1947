import {survey,reduce,rail,leg} from './local/belmont.mjs'

// West through the open yard, then the street grid to Pacific. Retain the
// registered railway north of the grid through the Richardson control.
export function denisonSpine(city){
 const trace=city.objects.find(o=>o.name==='Texas Electric · Denison').paths[0].map(survey)
 return [{x:865,z:-136.8},{x:812.5,z:-136.8},{x:812.5,z:-79},{x:1236,z:-79},
  {x:1236,z:245},...reduce(trace.slice(1,-1),14).slice(1)]
}
export function compileDenison(spine,{route,corridor,pamphletId}){
 const card=route.service
 return [false,true].map(back=>{
  const {points,end}=rail(back?spine.slice().reverse():spine,2.1,false)
  const days=[0,1,2,3].map(day=>corridor(card,day,back))
  const {offsets}=days[0],n=offsets.length-1
  const seconds=back?offsets[n]-offsets[n-1]:offsets[1]
  const motion=leg(points,0,end,seconds-30,{v:20,a:.8,limit:s=>(back?end-s:s)<850?8.2:20})
  if(motion.duration>seconds-30)throw Error('Check Richardson running time')
  const stops=route.towns.map(t=>({name:t.name,...survey(t.p)}))
  Object.assign(stops[0],back?points.at(-1):points[0])
  Object.assign(stops[1],back?points[0]:points.at(-1))
  stops[0].name='Interurban Terminal'
  if(back)stops.reverse()
  for(let i=0;i<=n;i++){
   const q=stops[i],p=stops[i-1]
   q.s=i?p.s+Math.hypot(p.x-q.x,p.z-q.z):0
   if(i===(back?n:1))q.s=p.s+end
  }
  return {back,stops,motion,points:points.map(({x,z,s,yaw})=>({x,z,s,yaw,ref:s})),end,
   id:pamphletId(card),days:days.map(({starts,offsets})=>({starts,offsets}))}
 })
}
