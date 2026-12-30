// DR&T road operations. Fit the unshifted Atlas controls to the same
// metric frame as the tram network. Neither the N diagram nor SVG lanes
// participate in positioning, timing or electrical collection.
import fs from 'node:fs'
import {survey,reduce,rail,leg} from './belmont.mjs'
const {fleet}=JSON.parse(fs.readFileSync(new URL('services.json',import.meta.url)))
const point=([x,z])=>({x,z})
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const reverseSigns={21:'Commerce',24:'Lamar',25:'Elm',26:'Field',27:'Griffin',28:'Olive',29:'Elm',31:'Houston',32:'Lamar',33:'Pearl',34:'Monticello',35:'Lamar'}
function center(r){
 const p=reduce([r.paths[0][0],...r.paths.map(q=>q[1])].map(survey),14)
 // Surveyed block axes. Remove displaced stop points and digitizing
 // kinks before constructing the right-hand running lane.
 const id=+r.line
 const splice=(at,count,...pts)=>p.splice(at,count,...pts.map(point))
 switch(id){
 case 19:splice(11,3,[-85.5,-559],[-85.5,170],[1720,170]);break
 case 20:case 23:splice(5,4,[-85.5,-559],[-85.5,170],[1514,170],[1514,260]);break
 case 22:splice(p.length-10,4,[1514,260],[1514,170],[-85.5,170],[-85.5,-559]);break
 case 21:splice(0,3,[123,0],[707,0],[707,-398]);break
 case 24:splice(0,4,[257.5,356],[257.5,170],[1236,170],[1236,287]);break
 case 34:splice(p.length-4,4,[1236,287],[1236,170],[257.5,170],[257.5,356]);break
 case 25:case 29:splice(0,3,[745,170],[948,170],[948,287]);break
 case 26:splice(0,4,[580,490],[580,170],[501,170],[501,255],[401,255]);break
 case 27:splice(0,3,[425,255],[337.5,255],[337.5,170],[1980,170]);break
 case 28:splice(0,2,[1330,170],[1398,170],[1398,255],[1329,255]);break
 case 31:splice(0,2,[-48,85],[1726,85]);break
 case 32:splice(0,3,[295,170],[1398,170],[1398,255],[1329,255]);break
 case 33:splice(0,5,[1469,85],[85.5,85],[85.5,0],[-85.5,0],[-85.5,-559]);break
 case 35:splice(0,6,[257.5,356],[257.5,0],[-85.5,0],[-85.5,85],[-274,85]);break
 }
 return p
}
// Modeled non-revenue block turns. The first and final tangents match
// the incoming and outgoing lanes, including the distinct Saner approaches.
const blocks={
 21:[[85.5,0],[85.5,85],[0,85],[0,0],[85.5,0]],
 25:[[707,170],[707,255],[580,255],[580,170],[707,170]],
 27:[[501,255],[501,170],[580,170],[580,255],[501,255]],
 28:[[1236,170],[1236,255],[1091,255],[1091,170],[1236,170]],
 31:[[-85.5,85],[-85.5,0],[0,0],[0,170],[-85.5,170],[-85.5,85]],
 32:[[257.5,170],[257.5,255],[171,255],[171,170],[257.5,170]]
}
blocks[29]=blocks[25]
function track(path,block,lateral,target=path.at(-1)){
 if(!block)return rail(path,lateral,true,true)
 const {points,end}=rail(path,lateral,false,true)
 const a=points.at(-1)
 const ext=rail([path.at(-1),...block.map(point),target],lateral,false,true).points
 if(dist(a,ext[0])>.01)throw Error('Check terminal join')
 for(const p of ext.slice(1))points.push({...p,s:p.s+end})
 return {points,end}
}
function locate(points,end,q){
 const p=survey(q.center)
 let best=Infinity,s=0
 for(let i=1;i<points.length&&points[i].s<=end;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
  const u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)))
  const gap=Math.hypot(a.x+dx*u-p.x,a.z+dz*u-p.z)
  if(gap<best){best=gap;s=a.s+u*(b.s-a.s)}
 }
 if(best>42)throw Error('Off corridor '+q.name+' '+best)
 const bends=points.filter(p=>p.radius&&Math.abs(p.s-s)<7)
 if(bends.length){
  const before=bends[0].s-7,after=bends.at(-1).s+7
  s=s-before<after-s?before:after
 }
 return s
}
export function compileRoad(city,routes){
 const out=[]
 const find=id=>routes.find(r=>+r.line===id)
 for(const [id,mate=id] of [[19,30],[20,22],[21],[23],[24],[25],[26],[27],[28],[29],[31],[32],[33],[34],[35]]){
  const kind=[24,34].includes(id)?'trolley':'bus',spec=fleet[kind]
  const forward=center(find(id)),backward=id===20?center(find(22)):forward.slice().reverse()
  // The inbound Beckley bus approaches Saner on Marsalis. Stop short
  // of the corner, turn west, then open for the next Skillman working.
  let saner
  if(id===20){
   const corner=forward[0]
   const near=p=>({x:corner.x+40*(p.x-corner.x)/dist(p,corner),z:corner.z+40*(p.z-corner.z)/dist(p,corner)})
   forward[0]=near(forward[1]);backward[backward.length-1]=near(backward.at(-2))
   saner=[[corner.x,corner.z]]
  }
  for(const back of [false,true]){
   const inbound=back&&mate===id,viaLakewood=inbound&&id===23
   const card=find(back?mate:id),line=viaLakewood?'22':card.line
   const block=back?(saner||blocks[id]):null
   const path=back?backward:forward
   let {points,end}=track(path,block,spec.lateral,back&&saner?forward[0]:undefined)
   // Narrow north-south cross streets have one lane each way.
   // Shift toward their center before reaching the curb returns.
   for(const p of points){
    const narrow=[337.5,501,580,707,948,1091,1236,1398].some(x=>Math.abs(x-p.x)<10)
    if(narrow&&p.z>=-399&&p.z<270){
     const t=(p.x<350?1.67:p.x>490&&p.x<510?1.53:1.05)*Math.abs(Math.cos(p.yaw))**2
     p.x-=t*Math.cos(p.yaw);p.z+=t*Math.sin(p.yaw)
    }
   }
   const last=points.findIndex(p=>p.s===end)
   for(let k=1;k<points.length;k++)points[k].s=points[k-1].s+dist(points[k-1],points[k])
   end=points[last].s
   const calls=[...card.calls],d=card.days[0],times=[0,...d.calls,d.duration]
   const names=[card.from,...calls.map(q=>q.name),card.to]
   if(inbound){calls.reverse();names.reverse();times.reverse();times.forEach((t,i)=>times[i]=d.duration-t)}
   const stations=[0,...calls.map(c=>locate(points,end,c)),end]
   let departure=0
   const legs=[],stops=[]
   for(const [i,s] of stations.entries()){
    const last=i===stations.length-1,dwell=!i?30:last?20:spec.dwell
    if(i){
     const prev=stations[i-1]
     if(s-prev<10)throw Error('Check '+line+' '+[names[i-1],names[i],prev,s])
     const a=leg(points,prev,s,times[i]-times[i-1]-(last?0:dwell),spec)
     legs.push({...a,from:departure})
     departure+=a.duration+dwell
    }
    stops.push({name:names[i],s,arrival:departure-dwell,departure,dwell})
   }
   const turn=leg(points,end,points.at(-1).s,30,spec)
   legs.push({...turn,from:departure})
   const offsets=stops.map((q,i)=>i===stops.length-1?q.arrival:q.departure)
   city.carBoards[line+(inbound?'R':'')]=offsets
   if(!inbound&&![19,30].includes(id)){
    const base=city.routes.find(r=>r.line===line)
    for(const day of base.days){day.duration=offsets.at(-1);day.calls=offsets.slice(1,-1)}
    base.feet=Math.round(end/.3048)
   }
   const destination=viaLakewood?'Beckley via Lakewood':inbound?reverseSigns[id]:card.name.split(' · ')[1]
   // The reverse Vickery and outbound Capitol otherwise leave the same curb together.
   const days=card.days.map(d=>inbound&&id===34?d.starts.map(t=>t+180):d.starts)
   if(id===34&&inbound)city.vickeryReturns=days
   out.push({line,destination,kind,inbound,viaLakewood,days,stops,legs,length:end,
    duration:departure+turn.duration,points:points.map(({x,z,yaw,s})=>({x,z,yaw,s,ref:s}))})
  }
 }
 return out
}
