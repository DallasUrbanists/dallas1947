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
// Dallas local service dates. These are play-test plans, never archived schedules.
// All intervals divide their bands. Zero means no dispatch in that band.
// D250 supports separate commuting and shopping periods, not the interval values.
const serviceDates={
 fri:{date:'1947-02-28',label:'Friday · Feb 28',next:'Sat',
  note:'Morning and afternoon commute peaks. D250 describes rush-hour demand. The exact hours and headways are estimates.',
  bands:[[330,390,'5:30–6:30 am'],[390,570,'6:30–9:30 am'],[570,930,'9:30 am–3:30 pm'],
         [930,1110,'3:30–6:30 pm'],[1110,1320,'6:30–10 pm'],[1320,1440,'10 pm–midnight']],
  patterns:{trunk:[15,9,12,9,15,30],local:[30,10,15,10,15,30],branch:[30,15,20,15,30,60],
            limited:[0,15,0,15,0,0]}},
 sat:{date:'1947-03-01',label:'Saturday · Mar 1',next:'Sun',
  note:'Extra midday service for shopping and a stronger evening for theater traffic. These are game demand assumptions.',
  bands:[[360,420,'6–7 am'],[420,600,'7–10 am'],[600,720,'10 am–noon'],[720,840,'Noon–2 pm'],
         [840,1080,'2–6 pm'],[1080,1320,'6–10 pm'],[1320,1440,'10 pm–midnight']],
  patterns:{trunk:[20,12,10,10,10,12,20],local:[30,15,12,12,12,15,20],branch:[30,20,15,15,15,20,30],
            limited:[0,20,0,20,0,0,0]}},
 sun:{date:'1947-03-02',label:'Sunday · Mar 2',next:'Mon',
  note:'Sunday estimates retain lighter early and late service. No special holiday trips are assumed.',
  bands:sundayBands,patterns:sundayPatterns}
}
function sundayService(r){return serviceFor(r,'sun')}
function serviceFor(r,date){
 if(date==='sun'&&r.sunday)return r.sunday
 const plan=serviceDates[date]
 const [base,offset]=sundayPlan[r.line]
 // D35 suggests peak work for 18. Applying a limited pattern to 32 is a scenario.
 const pattern=date!=='sun'&&[18,32].includes(+r.line)?'limited':base
 const intervals=plan.patterns[pattern],starts=[]
 plan.bands.forEach(([a,b],i)=>{
  const step=intervals[i]
  if(!step)return
  for(let m=a+offset;m<b;m+=step)starts.push(m*60)
 })
 // Running speed includes junction delay but excludes passenger dwell.
 const mph={Streetcar:14,'Trolley coach':15,Bus:16}[r.mode]
 const travel=ft=>Math.round(ft*3600/(5280*mph))
 const dwell=15
 const calls=r.calls.map((s,i)=>travel(s.at)+(i+1)*dwell)
 const duration=travel(r.trip.length)+calls.length*dwell
 return {pattern,intervals,starts,mph,dwell,calls,duration}
}
function sundayTime(seconds){return serviceTime(seconds,'sun')}
function serviceTime(seconds,date){
 const m=Math.floor(seconds/60)
 return (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+
  (m%1440<720?' am':' pm')+(m>=1440?' '+serviceDates[date].next:'')
}

// Additional signs use the exact fleet centerlines. Never add roadmap credit
// or imply boarding rights from the fact that a crossing is mapped.
const scheduleEvidence={
 '42':'D35 · Feeder 42 names Seventh and Bishop. The transfer point is approximate.',
 '43':'D35 · Feeder 43 lists Belmont. This reverse-direction crossing is inferred.',
 court:'D153 and D154 describe one 1946 Myrtle–Belmont trip. This opposite-direction stop is inferred.',
 control:'D35 corridor with a D444 modern crossing used only to estimate position.',
 bend:'D35 · Estimated airport approach at the bend. No terminal boarding record.'
}
const terminalContext={
 2:'Feeder 53 directs riders to the end of Ervay for Fruitdale.',
 7:'Feeder 44 directs riders to the end of Harwood for Grand.',
 25:'Feeder 40 lists the Greenway terminal as a transfer for Bluff View.',
 28:'Feeder 40 lists the Lemmon terminal as a transfer for Bluff View.',
 33:'Feeder 56 mentions the Kessler connection at Edgefield and Stewart.'
}
function extendSunday(routes,register,index,add,colors){
 const result=routes.slice()
 const platforms=new Map()
 function remember(s){
  if(!platforms.has(s.name))platforms.set(s.name,[])
  platforms.get(s.name).push(s)
 }
 for(const r of routes)for(const s of r.calls)remember(s)
 for(const [i,[name,from,to,note]] of signReview.entries()){
  const n=i+1,line=String(n)
  if(routes.some(r=>+r.line===n))continue
  const rec=register[n],mode=n<=18?'Streetcar':'Bus',trial=trialSigns.includes(n)
  const pts=n===6?routes.find(r=>+r.line===1).trip.track.slice().reverse():fleetGeometry.paths[n]
  let length=0
  const track=pts.map(([x,y],k)=>{
   if(k)length+=tramFeet([x,y],pts[k-1])
   return [x,y,length]
  })
  if(!rec?.visits?.length||Math.abs(rec.feet-length)>.01)throw Error('Rebuild service '+n)
  const id='transit/local/'+n
  const trip={track,length,mode,from:[from,from],to:[to,to],note}
  const r={id,type:'route',line,mode,tram:mode==='Streetcar',trial,extension:true,
   name:line+' · '+name,sub:mode+(trial?' · Trial only':' · Estimated run'),
   alias:'Route '+line+' '+name+' '+from+' '+to,paths:[track],trip,
   color:colors[(n+7)%colors.length],started:true,note:from+' → '+to+'. '+note}
  add(r)
  r.calls=rec.visits.map(([at,label,on,cross,ref,downtown,shared],j)=>{
   const pose=streetcarPose(trip,at)
   if(!(at>0&&at<length&&(!j||rec.visits[j-1][0]<at))||
    !phaseStreetPaths(index.get(on),false).length||(!Number.isInteger(cross)&&!index.has(cross)))
    throw Error('Check '+line+' at '+label)
   const source=scheduleEvidence[ref]||'Estimated from a mapped crossing along the modeled corridor.'
   const s={id:id+'/call/'+on+'/'+cross,type:'stop',name:label,at,ordinal:j+1,parent:r,
    sub:r.sub+' · '+r.name,alias:r.alias,paths:[[pose.xy]],on,cross,streetId:on,ref,
    outer:!downtown,downtown,started:!!ref,
    note:source+(shared?' Aligned to the existing Downtown platform.':' Placed about 65 ft before the junction.')+' Exact curb and March 2 operation unverified.'}
   add(s)
   const nearby=platforms.get(label)?.find(p=>!!p.outer===s.outer&&
    p.platform.members.every(v=>v.parent!==r&&tramFeet(downtown?streetcarPose(v.parent.trip,v.at).xy:v.center,s.center)<(downtown?12:1.99)))
   s.platform=nearby?.platform||{name:label,angle:(pose.heading+90)*Math.PI/180,members:[]}
   s.platform.members.push(s)
   remember(s)
   return s
  })
  r.downtown=r.calls.filter(s=>s.downtown)
  trip.calls=r.calls
  r.sunday=sundayService(r)
  result.push(r)
 }
 return result.sort((a,b)=>a.line-b.line)
}

// Use a small spatial index to assign additional display lanes outside
// existing ones. Offsets affect SVG rendering only, never the vehicle path.
function sundayLanes(routes){
 const cells=new Map(),key=(x,y)=>Math.floor(x/200)+','+Math.floor(y/200)
 for(const r of routes.filter(r=>!r.extension).concat(routes.filter(r=>r.extension))){
  if(r.trip.error)continue
  const segments=r.trip.segments||[]
  if(r.extension){
   const track=r.trip.track
   for(let i=1;i<track.length;i++){
    const a=track[i-1],b=track[i],dx=b[0]-a[0],dy=b[1]-a[1],d=b[2]-a[2]
    const normal=[-dy/d,dx/d],occupied=[]
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
    for(const s of cells.get(key(x,y))||[]){
     const [u,v]=s.points,px=v[0]-u[0],py=v[1]-u[1],len=Math.hypot(px,py)
     if(Math.abs(normal[0]*px+normal[1]*py)>.18*len)continue
     const t=Math.max(0,Math.min(1,((x-u[0])*px+(y-u[1])*py)/(len*len)))
     if(Math.hypot(x-u[0]-t*px,y-u[1]-t*py)>5)continue
     const [nx,ny]=s.part.normal||(s.part.h?[.24254,.97014]:[.97014,-.24254])
     occupied.push(s.part.lane*(normal[0]*nx+normal[1]*ny))
    }
    const lane=occupied.length?1+Math.round(2*Math.max(...occupied))/2:0
    segments.push({points:[a,b],part:{lane,normal,h:Math.abs(dx)>Math.abs(dy)}})
   }
   r.trip.segments=segments
  }
  for(const s of segments){
   const [a,b]=s.points
   for(let x=Math.floor((Math.min(a[0],b[0])-5)/200);x<=Math.floor((Math.max(a[0],b[0])+5)/200);x++)
    for(let y=Math.floor((Math.min(a[1],b[1])-5)/200);y<=Math.floor((Math.max(a[1],b[1])+5)/200);y++){
     const k=x+','+y
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push(s)
    }
  }
 }
}
