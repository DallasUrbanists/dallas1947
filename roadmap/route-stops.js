// D35 identifies transfer opportunities, never a pole or a departure time.
// A visit has a route-specific ID. A platform only controls drawing/search.
const feederNotes={
 '42':'The Elmwood directions name Seventh and Bishop.',
 '43':'The Fitzhugh directions list a connecting service on this corridor. The crossing is our interpretation.',
 '45':'The Jefferson directions name Jefferson and Marlborough.',
 '50':'The White Rock directions name Gaston and Abrams.',
 '51':'The Wilshire directions name Llano and Abrams.',
 '46/55':'The Lakeside and Lake Highlands directions distinguish East Grand on Parkview from Fairview at Lindsley on Mount Auburn.'
}
function routeStops(routes,register,index,add){
 const shared=new Map()
 for(const r of routes){
  const t=r.trip
  r.calls=r.stops
  if(t.error)continue
  // Downtown stationing is on the original links. Project onto the rounded
  // running line near the same point in travel order, including loop returns.
  function station(stop){
   const estimate=(t.offset+stop.at)*t.length/t.feet
   let at,best=Infinity
   for(let i=1;i<t.track.length;i++){
    const a=t.track[i-1],b=t.track[i]
    if(a[2]>estimate+500||b[2]<estimate-500)continue
    const x=b[0]-a[0],y=b[1]-a[1]
    const u=Math.max(0,Math.min(1,((stop.xy[0]-a[0])*x+(stop.xy[1]-a[1])*y)/(x*x+y*y)))
    const gap=tramFeet(stop.xy,tramMix(a,b,u))
    if(gap<best){best=gap;at=a[2]+(b[2]-a[2])*u}
   }
   if(!(best<40))throw Error('Check Downtown station '+stop.name)
   return at
  }
  const data=register[r.line]
  if(!data||Math.abs(data.feet-t.length)>.01)throw Error('Rebuild stop register for line '+r.line)
  r.downtown.forEach(s=>{s.at=station(r.test.stops[r.stops.indexOf(s)])})
  const outer=data.rows.map(([key,name,at,streetId,on,cross,feeder,downtown])=>{
   const pose=streetcarPose(t,at)
   if(!index.has(on)||!index.has(cross)||!t.links.some(l=>l.id===streetId&&!l.rail&&(!l.core||downtown)))
    throw Error('Check street reference at '+name)
   const note=feeder?'D35 · May 1942 · Feeder '+feeder+'. '+feederNotes[feeder]+' This is a location reference, not confirmation of this particular trip.':
    'D35 · D300 · D301 · Estimated from the route corridor and a mapped street junction.'
   const s={id:r.id+(downtown?'/main/':'/outer/')+key,name,at,streetId,on,cross,feeder,outer:!downtown,downtown,type:'stop',
    sub:r.mode+' · '+r.name+' · '+(feeder?'1942 transfer reference':'Estimated stop'),
    alias:'Route '+r.line+' '+(feeder?'feeder '+feeder:'')+' '+t.to[0],
    parent:r,paths:[[pose.xy]],started:!!feeder,
    note:note+' The approach is modeled about 65 ft before the junction. Exact curb location and March 1947 service are unverified.'}
   add(s)
   const platform=shared.get(key)||{name,angle:(pose.heading+90)*Math.PI/180,members:[]}
   if(platform.name!==name||platform.members.some(v=>v.parent===r))throw Error('Review platform '+key)
   platform.members.push(s)
   shared.set(key,platform)
   s.platform=platform
   return s
  })
  if(data.rows.some(row=>row[7]))r.downtown=outer.filter(s=>s.downtown)
  r.calls=r.downtown.concat(outer.filter(s=>!s.downtown)).sort((a,b)=>a.at-b.at)
  r.calls.forEach((s,i)=>{
   if(!(s.at>0&&s.at<t.length&&(!i||s.at>r.calls[i-1].at)))throw Error('Invalid stop order '+s.id)
   s.ordinal=i+1
  })
  t.calls=r.calls
  r.sunday=sundayService(r)
 }
}

// The brief pause is a playback cue, independent of the service calendar.
function advanceTransit(car,elapsed,speed){
 if(car.hold>0){car.hold-=elapsed;return}
 const end=Math.min(car.trip.length,car.station+elapsed*.001*speed)
 const call=car.trip.calls.find(s=>s.at>car.station&&s.at<=end)
 car.station=call?call.at:end
 if(call)car.hold=420
}

// Illustrative service day, local Dallas time. Never feed the historical checks.
const sundayBands = [
 [360,540,'6–9 am'],[540,1080,'9 am–6 pm'],
 [1080,1320,'6–10 pm'],[1320,1440,'10 pm–midnight']
]
const sundayPatterns = {
 trunk:[20,12,15,30],
 local:[30,15,20,30],
 branch:[30,20,30,60]
}
// The offset in minutes staggers shared starts (20/23 and 17/18).
const sundayPlan = {
 2:['local',0],5:['local',2],6:['trunk',0],7:['local',5],8:['local',9],9:['local',6],
 13:['branch',4],15:['local',2],19:['branch',8],21:['branch',3],25:['branch',6],
 26:['branch',12],28:['local',8],29:['branch',9],30:['branch',10],32:['branch',14],33:['branch',2],
 1:['trunk',0],3:['trunk',3],4:['trunk',3],
 10:['local',0],12:['local',0],11:['trunk',6],14:['trunk',6],
 16:['local',0],17:['local',0],18:['local',7],
 20:['local',0],22:['local',0],23:['local',7],
 24:['local',4],34:['local',4],27:['branch',0],31:['branch',5],35:['branch',10]
}
function sundayService(r){
 const [pattern,offset]=sundayPlan[r.line]
 const intervals=sundayPatterns[pattern], starts=[]
 sundayBands.forEach(([a,b],i)=>{
  for(let m=a+offset;m<b;m+=intervals[i])starts.push(m*60)
 })
 // Running speed includes junction delay but excludes passenger dwell.
 const mph={Streetcar:14,'Trolley coach':15,Bus:16}[r.mode]
 const travel=ft=>Math.round(ft*3600/(5280*mph))
 const dwell=15
 const calls=r.calls.map((s,i)=>travel(s.at)+(i+1)*dwell)
 const duration=travel(r.trip.length)+calls.length*dwell
 return {pattern,intervals,starts,mph,dwell,calls,duration}
}
function sundayTime(seconds){
 const m=Math.floor(seconds/60)
 return (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+
  (m%1440<720?' am':' pm')+(m>=1440?' Mon':'')
}
