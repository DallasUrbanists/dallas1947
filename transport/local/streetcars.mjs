// Reconcile the passenger network with the surveyed Downtown street grid.
// Outer landmarks are controls from the Atlas, never offset route artwork.
import {survey,reduce,rail,leg} from './belmont.mjs'
const pt=(x,z)=>({x,z})
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const raw=r=>reduce([r.paths[0][0],...r.paths.map(e=>e[1])].map(survey),11)
function tie(path,from,to,controls){
 const ix=([x,z])=>{
  const i=path.findIndex(p=>dist(p,pt(x,z))<37)
  if(i<0)throw Error('Missing street control '+[x,z])
  return i
 }
 return [...path.slice(0,ix(from)),...controls.map(p=>pt(...p)),...path.slice(ix(to)+1)]
}
// The older sketch ran diagonally across the surveyed Harwood blocks.
// Keep the track on the street to Young, then rejoin the southern control.
export function registerHarwood(city,feet){
 const card=city.routes.find(r=>r.line==='7')
 const fix=p=>{
  const a=survey(p)
  if(a.x<1218||a.x>1574||a.z> -14||a.z< -696)return p
  return feet({x:1236+336*Math.max(0,(-a.z-345)/351),z:a.z})
 }
 card.paths=card.paths.map(edge=>edge.map(fix))
 for(const c of card.calls)if(c.name.startsWith('Harwood &'))c.center=fix(c.center)
}
const record=[[0,-575],[0,0]],main=[[171,0],[171,85]],elm=[[257.5,0],[257.5,170],[1091,170],[1091,255],[983,388]]
function center(path,id){
 switch(id){
 case 2:return tie(path,[0,-575],[950,-389],[...record,...main,[948,85],[948,-390]])
 case 3:return tie(path,[257,254],[3181,73],[[257.5,255],[257.5,85],[3181,85]])
 case 5:return tie(path,[0,-575],[983,388],[[0,-575],[0,-154],[171,-154],[171,0],...elm])
 case 7:return tie(path,[983,388],[1236,-304],[...elm.slice().reverse(),[1236,0],[1236,-345]])
 case 10:case 11:return tie(path,[3233,-163],[0,-575],[[3233,-163],[3120,0],...record.slice().reverse()])
 case 13:return tie(path,[0,0],[3122,-26],[[31,0],[3120,0]])
 case 17:case 18:return tie(path,[0,-368],[3170,-69],[[0,-382],[0,0],...main,[3170,85],[3170,-69]])
 default:return path
 }
}
function reverse(path,id){
 const p=path.slice().reverse()
 // Preserve the separate Market return and the Commerce bypass of Wood.
 if(id===2)return tie(p,[948,85],[0,0],[[948,85],[85.5,85],[85.5,0],[0,0]])
 if(id===5)return tie(p,[257,0],[0,-575],[[257.5,0],...record.slice().reverse()])
 return p
}
function projectStop(points,end,call){
 const q=survey(call.center)
 let best=Infinity,s=0
 for(let i=1;i<points.length&&points[i].s<=end+.0001;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
  const t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz)))
  const d=Math.hypot(q.x-a.x-dx*t,q.z-a.z-dz*t)
  if(d<best){best=d;s=a.s+t*(b.s-a.s)}
 }
 if(best>42)throw Error(call.name+' away from running rail '+best)
 // Keep door and trucks off a bend, using the nearer tangent.
 const curve=points.filter(p=>p.radius&&Math.abs(p.s-s)<10)
 if(curve.length){
  const a=curve[0].s-10,b=curve.at(-1).s+10
  s=s-a<=b-s?a:b
 }
 return s
}
function routeTrack(path,forest){
 if(!forest)return rail(path)
 // A downtown block return instead of a suburban balloon in the buildings.
 const {points}=rail([...path.slice(0,-1),pt(0,0),pt(0,85),pt(-84,85),pt(-84,0),pt(31,0)],2.1,false)
 // The boarding station lies on a straight, so the arc builder omits it.
 const corner=points.findIndex(p=>p.z>2&&p.z<3&&p.x<22&&p.x>17)
 if(corner<0)throw Error('Forest arrival')
 const a=points[corner],q={x:31,z:2.1,yaw:-Math.PI/2,s:a.s-(31-a.x),radius:0}
 points.splice(corner,0,q)
 return {points,end:q.s}
}
export function compileCars(city,routes){
 const result=[]
 const clocks={}
 for(const [id,mate] of [[2,16],[3,4],[5,15],[7,8],[9,9],[10,12],[11,14],[13,13],[17,17],[18,18]]){
  const find=n=>routes.find(r=>+r.line===n)
  const path=center(raw(find(id)),id)
  for(const back of [false,true]){
   const inbound=back&&id===mate,card=find(back?mate:id)
   const {points,end}=routeTrack(back?reverse(path,id):path,id===13&&back)
   const calls=[...card.calls],day=card.days[0],times=[0,...day.calls,day.duration]
   const names=[card.from,...calls.map(q=>q.name),card.to]
   if(inbound){calls.reverse();names.reverse();times.reverse();times.forEach((t,i)=>times[i]=day.duration-t)}
   const stations=[0,...calls.map(c=>projectStop(points,end,c)),end]
   let departure=0
   const legs=[],stops=[]
   for(const [i,s] of stations.entries()){
    const last=i===stations.length-1,dwell=!i?30:last?20:15
    if(i){
     const prev=stations[i-1]
     if(s-prev<14)throw Error('Check station spacing '+[card.line,names[i-1],names[i],prev,s])
     const a=leg(points,prev,s,times[i]-times[i-1]-(last?0:dwell))
     legs.push({...a,from:departure})
     departure+=a.duration+dwell
    }
    stops.push({name:names[i],s,arrival:departure-dwell,departure,dwell})
   }
   const turn=leg(points,end,points.at(-1).s,65)
   legs.push({...turn,from:departure})
   const offsets=stops.map((q,i)=>i===stops.length-1?q.arrival:q.departure)
   clocks[card.line+(inbound?'R':'')]=offsets
   const base=city.routes.find(r=>r.line===card.line)
   if(!inbound&&id!==7){
    for(const d of base.days){d.duration=offsets.at(-1);d.calls=offsets.slice(1,-1)}
    base.feet=Math.round(end/.3048)
   }
   const destination=inbound?({9:'Cole',13:'Record',17:'Record',18:'Record'})[id]:card.name.split(' · ')[1]
   result.push({line:card.line,destination,inbound,days:card.days.map(d=>d.starts),stops,legs,length:end,
    duration:departure+turn.duration,points:points.map(({x,z,yaw,s})=>({x,z,yaw,s,ref:s}))})
  }
 }
 city.carBoards=clocks
 return result
}
