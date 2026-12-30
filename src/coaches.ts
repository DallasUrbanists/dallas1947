// The service day belongs to the originating town. Ages and Atlas offsets
// are in Central seconds, including second-night arrivals in California.
function coachStation(a,t){
 const k=a.knots
 let i=0,j=k.length-1
 while(i+1<j){const m=(i+j)>>1;if(k[m][0]<=t)i=m;else j=m}
 const [start,s,v]=k[i],dt=t-start
 return clamp(s+dt*(v+.5*dt*(k[j][2]-v)/(k[j][0]-start)),0,a.end)
}
for(const a of [...COACHES.arms,...RAIL.arms]){
 for(const p of a.points)p.ref=p.s
 a.crossings=railCrossings(a.points,DALLAS_RINGS,cityLimit)
 for(const c of a.crossings){
  let lo=0,hi=a.duration
  for(let j=0;j<35;j++){
   const t=(lo+hi)/2
   if(coachStation(a,t)<c.s)lo=t
   else hi=t
  }
  c.time=hi
 }
}
const coachRoutes=COACHES.routes.map((data,i)=>{
 const {k,op,names,half,legs}=data
 const incoming=COACHES.arms[legs[k-1]?.arm],outgoing=COACHES.arms[legs[k]?.arm]
 const points=(outgoing||incoming).points,door=half-1.02
 const p=localAlong(points,outgoing?0:incoming.end)
 const lane=fromMetres(p),seg=section(1,Math.round(lane.z/88),Math.floor(lane.x/88))
 const right=sin(p.yaw)>0
 const curb=right?(seg.cr+seg.pr)/2:(seg.cl+seg.pl)/2
 const platform=world(p,curb-3.15,door),side=fromMetres(platform)
 const name=op==='swg'?'Greyhound · Commerce Street':p.z< -120?'Wood Street':'Jackson at Browder'
 const stops=names.map((name,j)=>({name,s:j,inside:j===k}))
 Object.assign(stops[k],{name,platform,yaw:p.yaw,sideX:side.x,sideZ:side.z})
 return {...data,stops,incoming,outgoing,points,platform:stops[k],index:localRoutes.length+2+i,
  line:op.toUpperCase(),destination:names.at(-1),kind:'bus',coach:true,through:true,inbound:data.back,
  truck:half*.56,width:2.42,door,floor:.92,capacity:data.windows*4}
})
// Only the area around Dallas requires streamed streets. Use a single
// representative alignment per highway beyond the surveyed grid.
const coachRoads=[]
for(const a of COACHES.arms){
 if(a.back)continue
 const mid=localAlong(a.points,9500)
 if(coachRoads.some(r=>Math.hypot(r.mid.x-mid.x,r.mid.z-mid.z)<650))continue
 coachRoads.push({points:a.points,length:a.end,mid,kind:'bus',lateral:3.15,stops:[],coach:true})
}
function coachTiming(a,row,i,n,dwell=60){
 const travel=row[i+1]-row[i]-(i+1===n?0:dwell)
 const scale=travel/(a.duration+a.distance/(a.remoteSpeed||22))
 return {scale,start:a.back?row[i+1]-(i+1===n?0:dwell)-a.duration*scale:row[i]}
}
let distantCoaches=[]
function coachTraffic(t,day,group=scheduledRoutes){
 const out=[]
 distantCoaches=[]
 for(const r of group){
  const {k,legs,stops}=r,n=legs.length
  // Bring the California section in ahead of the simultaneous Zephyr.
  const dwell=r.name==='California Sunshine Special'&&!r.back?95:45
  const ramp=r.mainline?dwell+67:77
  for(let shift=-2;shift<=0;shift++){
   const d=r.days[localDay(day,shift)]
   for(let j=0;j<d.starts.length;j++){
    const row=d.byTrip[j],age=t-shift*86400-d.starts[j]
    // Empty approaches clear the visible curb before entering/leaving
    // service. The driver brakes over the final eight seconds.
    if(age<(k===0?-ramp:0)||age>=row[n]+(k===n?ramp:0))continue
    const lead=k===0&&age< -dwell?-dwell-age:k===n&&age>=row[n]+45?age-row[n]-45:0
    const cycle=Math.floor((age-row[k]+43200)/86400)
    // Keep the same identity over midnight. Distant repeats can coexist
    // for more than 24 hours but only one copy can be at Dallas.
    const localKey=(r.mainline?'rail-':'coach-')+r.index+'@'+j
    const key=cycle?localKey+'#'+cycle:localKey
    const stopTime=r.dallasDwell??60
    const open=age>=row[k]-(k===n?0:k?stopTime:dwell)&&age<row[k]+(k===n?45:0)
    let i=clamp(localSearch(row,age)-1,0,n-1)
    if(open&&r.outgoing)i=k
    const leg=legs[i],a=(r.mainline?RAIL:COACHES).arms[leg.arm]
    let path=leg.remote,f=clamp((age-row[i])/(row[i+1]-row[i]-(i+1===n?0:60)),0,1)
    if(a){
     const {scale,start}=coachTiming(a,row,i,n,i+1===k?stopTime:60),dt=(age-start)/scale
     if(open||lead||dt>=0&&dt<=a.duration){
      const elapsed=clamp(dt,0,a.duration),extra=r.mainline?(lead<16?.2*lead*lead:6.4*(lead-8)):lead<8?.425*lead*lead:6.8*(lead-4)
      const s=coachStation(a,elapsed)+(a.back?extra:-extra)
      const p=localAlong(a.travel||a.points,s),door=fromMetres(world(p,r.width/2,r.door))
      const edge=!lead&&a.crossings.find(c=>c.exit&&c.time>=elapsed)
      const stop=open?k:i+1,q=stops[stop]
      out.push({...fromMetres(p),yaw:p.yaw,arm:leg.arm,s,age,speed:open||lead?0:(coachStation(a,elapsed+.05)-coachStation(a,elapsed))*20/scale,elapsed,open,stop,final:k===n,
       key:localKey,trip:j,serviceDay:localDay(day,shift),empty:lead>0,coach:true,mainline:r.mainline,route:r.index,kind:r.kind,line:r.line,destination:r.destination,
       name:q.name,left:row[stop]-age+(open&&k===n?45:stop===n||open?0:stop===k?-stopTime:-60),
       exitIn:edge?(edge.time-dt)*scale:Infinity,edge,returnName:r.platform.name,
       half:r.half,width:r.width,door:r.door,floor:r.floor,truck:r.truck,load:lead?0:Math.floor(r.capacity*.61),
       capacity:r.capacity,doorX:door.x,doorZ:door.z,sideX:r.platform.sideX,sideZ:r.platform.sideZ,
       progress:open?k:i+(a.back?(a.distance+s)/(a.end+a.distance):s/(a.end+a.distance))})
      if(r.mainline)appendTrain(out,r,a,dt,scale)
      continue
     }
     path=a.remote
     if(path.length===1)path=a.points
     const u=clamp((a.back?-dt:dt-a.duration)*(a.remoteSpeed||22)/(a.distance||1),0,1)
     f=a.distance?u:a.back?0:1
    }
    const p=localAlong(path,path.at(-1).s*f)
    distantCoaches.push({key,line:r.id,name:r.line+' · '+r.destination,badge:r.line,inbound:r.back,current:false,
     center:atlasFeet(p),angle:atlasBearing(p.yaw+(a?.back&&a.distance?PI:0))})
   }
  }
 }
 return out
}
function coachMoment(r,day,j,ride){
 const d=r.days[day],row=d.byTrip[j]
 if(!ride)return d.starts[j]+row[r.k]+(r.outgoing?-24:3)
 const incoming=r.incoming&&ride!=='exit'
 const a=incoming?r.incoming:r.outgoing,i=incoming?r.k-1:r.k
 const {start,scale}=coachTiming(a,row,i,r.legs.length,incoming?r.dallasDwell:60)
 const cut=incoming?a.crossings.at(-1):a.crossings[0]
 return d.starts[j]+start+cut.time*scale+(incoming?4:-48)
}
function meetCoach(r,day,j,ride=false){
 const at=coachMoment(r,day,j,ride)
 if(mode==='intro')start()
 mode='foot'
 activeDay=localDay(day,Math.floor(at/86400));sec=mod(at,86400)
 refresh();placePassenger(r.platform);resetCameraRig();resume()
 const car=services.find(v=>v.route===r.index&&v.trip===j)
 if(ride&&car){joinCar(car);chosenBoard=r.incoming?r.k-1:r.k;crossing=null;resetCameraRig()}
 else notify(r.platform.name+' · '+r.destination)
}
function coachPicker(r=coachRoutes[0],trip=null){
 const day=activeDay,d=r.days[day],arrival=!r.outgoing
 const time=j=>d.starts[j]+d.byTrip[j][r.k]
 const first=d.starts.findIndex((_,j)=>time(j)>=sec+3)
 const selected=trip??Math.max(0,first)
 const group=r.mainline?railRoutes:coachRoutes
 const mate=group.find(x=>x.id===r.id&&x.back!==r.back)
 const lines=group.filter(x=>!x.back)
 const options=lines.map(x=>'<option value="'+x.index+'" '+(r.id===x.id?'selected':'')+'>'+x.line+' · '+x.name+'</option>').join('')
 const times=d.starts.map((_,j)=>'<option value="'+j+'" '+(selected===j?'selected':'')+'>'+clock(mod(time(j),86400),false)+(time(j)>=86400?' · +'+Math.floor(time(j)/86400):'')+'</option>').join('')
 $('contents').innerHTML='<div class="carTicket coachTicket" style="--carrier:#'+(r.mainline?'284541':r.paint)+'"><div class="carHead"><span>'+r.company+'</span><span>'+dayLabel[day]+'</span></div>'+
  '<div class="carFields"><label>Service<select id="coachLine">'+options+'</select></label><label>Dallas '+(arrival?'arrival':'departure')+'<select id="coachTime">'+times+'</select></label></div>'+
  '<div class="carDirection"><div><small>From '+r.names[0]+'</small><h3>To '+r.destination+'</h3></div>'+(mate?'<button class="chip" id="swapCoach">⇄ To '+mate.destination+'</button>':'')+'</div>'+
  '<div id="coachSummary"></div><button class="primary" id="meetCoach">'+(arrival?'Meet arrival':r.mainline?'Meet on platform':'Meet at the curb')+'</button>'+
  '<div class="coachActions"><button class="chip" id="rideCoach">'+(r.incoming?'Ride into Dallas':'Ride to city limit')+'</button>'+(r.mainline&&r.incoming&&r.outgoing?'<button class="chip" id="railExit">Ride to city limit</button>':'')+'<button class="chip" id="coachPaper">View timetable</button></div></div>'
 const j=()=>Number($('coachTime').value||0)
 const describe=()=>{
  const a=r.outgoing||r.incoming,i=r.outgoing?r.k:r.k-1
  const timing=coachTiming(a,d.byTrip[j()],i,r.legs.length,r.outgoing?60:r.dallasDwell)
  const mins=Math.ceil((r.outgoing?a.crossings[0].time:a.duration-a.crossings.at(-1).time)*timing.scale/60)
  $('coachSummary').innerHTML='<strong>'+r.platform.name+' · '+clock(mod(time(j()),86400),false)+'</strong><br>'+
   (arrival?'Ride from the city limit to the terminal in about '+mins+' min.':'About '+mins+' min to the city limit. You’ll return here when the '+(r.mainline?'train':'coach')+' leaves Dallas.')+
   '<p>'+r.names.join(' · ')+'</p>'
 }
 $('coachTime').onchange=describe;describe()
 $('coachLine').onchange=()=>{
  const line=operatingLine(Number($('coachLine').value))
  coachPicker(line.outgoing||r.mainline?line:group.find(x=>x.id===line.id&&x.outgoing))
 }
 if(mate)$('swapCoach').onclick=()=>coachPicker(mate)
 $('meetCoach').onclick=()=>uiLaunch(()=>meetCoach(r,day,j()))
 $('rideCoach').onclick=()=>uiLaunch(()=>meetCoach(r,day,j(),true))
 if(r.mainline&&r.incoming&&r.outgoing)$('railExit').onclick=()=>uiLaunch(()=>meetCoach(r,day,j(),'exit'))
 $('coachPaper').onclick=()=>{
  const path=[r.id,['friday','saturday','sunday'][Math.min(day,2)],r.back?'return':'out',j()].join('/')
  openAtlas('coachPaper','routes/'+path,{key:r.index,day,trip:j()})
 }
}
