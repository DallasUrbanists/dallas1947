// The map reads the same stop order, stop eligibility and departures as the
// simulation. The parent alone resolves a trip into an actual game action.
let mapPlans=null
function gamePlans(){
 if(mapPlans)return mapPlans
 const days=[0,1,2,3]
 const point=q=>atlasFeet(metres(stopSpot(q)))
 mapPlans=[
  ...localRoutes.map(r=>({
   key:r.index,id:'drt-'+(r.viaLakewood?'23':r.line),reverse:!!r.inbound,mate:r.partner,
   badge:r.line,to:r.destination,kind:'local',first:r.first,
   names:r.stops.map(q=>q.name),
   points:r.stops.map((q,j)=>q.inside!==false&&j<r.stops.length-1?point(q):null),
   offsets:r.stops.map((q,j)=>j===r.stops.length-1?q.arrival:q.departure),
   starts:days.map(d=>localStarts(d,r))
  })),
  ...electricLines.map(r=>({
   key:r.index,id:r.id,reverse:r.back,kind:'electric',to:r.destination,
   first:r.stops.indexOf(r.platform),names:r.stops.map(q=>q.name),
   points:r.stops.map(q=>q===r.platform||q.localCall&&q.inside?point(q):null),
   starts:r.days.map(d=>d.starts),daily:r.days.map(d=>d.offsets)
  })),
  ...scheduledRoutes.map(r=>({
   key:r.index,id:r.id,reverse:r.back,kind:r.mainline?'rail':'coach',to:r.destination,
   first:r.k,names:r.names,station:r.platform.name,
   points:r.names.map((_,i)=>i===r.k?point(r.platform):null),
   starts:r.days.map(d=>d.starts),rows:r.days.map(d=>d.byTrip),
   incoming:!!r.incoming,outgoing:!!r.outgoing
  }))
 ]
 for(const p of mapPlans)Object.assign(p,transitIdentity(p))
 return mapPlans
}
function mapPlaces(){
 return neighborhoodStops.map(([name,detail,x,z])=>{
  const district=TERRAIN.districts.find(t=>t[0]===name)
  const spot=name==='Downtown'?metres(mainAkardStart):{x:x??district?.[1],z:z??district?.[2]}
  return {name,detail,center:atlasFeet(spot)}
 }).filter(p=>p.center.every(Number.isFinite))
}
function gameTrip(data){
 const {key,stop,day,trip,ride}=data
 if(![key,stop,day,trip].every(Number.isInteger)||day<0||day>3||trip<0||typeof ride!=='boolean')return
 const plan=gamePlans().find(p=>p.key===key)
 if(!plan?.points[stop]||plan.starts[day]?.[trip]==null||ride&&!plan.rows)return
 const r=operatingLine(key)
 if(!r||r.index!==key)return
 closeAtlas()
 uiLaunch(()=>{
  if(mode==='intro')start()
  if(plan.rows){meetCoach(r,day,trip,ride);return}
  const q=r.stops[stop],electric=plan.kind==='electric'
  const when=plan.starts[day][trip]+(electric?plan.daily[day][stop]:q.departure)
  const at=when+(electric?q.localCall?-15:r.back?4:-25:-10)
  activeDay=localDay(day,Math.floor(at/86400))
  sec=mod(at,86400)
  if(!electric){localStreet(key,stop,true);return}
  if(!q.localCall){
   meetElectric(r.back?'arrival':'platform',sec,wacoRoutes.includes(r)?wacoRoutes:denisonRoutes)
   return
  }
  mode='foot';refresh();setLine(key,stop);placePassenger(q);resetCameraRig();resume()
  notify(q.name+' · Texas Electric to '+r.destination)
 })
}
function mapJourney(){
 if(mode!=='local'||!riding)return show(aboard()?'shuttle':'lines')
 const r=operatingLine(riding.route)
 const p=gamePlans().find(line=>line.key===r.index)
 if(!p)return show('lines')
 const day=riding.serviceDay??localDay(activeDay,Math.floor((sec-riding.age)/86400))
 const trip=riding.trip??p.starts[day].findIndex(t=>localKey(r,t)===riding.key)
 openAtlas('journey','game-map',{view:'journey',key:p.key,day,trip,stop:riding.stop})
}
