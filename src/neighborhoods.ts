function atlasSurvey([a,b]){
 const u=(a-recordOrigin[0])*.3048,v=(b-recordOrigin[1])*.3048
 const det=.97014**2+.24254**2
 return {x:(.97014*u-.24254*v)/det,z:(-.24254*u-.97014*v)/det}
}
const neighborhoodStops=[
 ['Fair Park','Cotton Bowl and lagoon',4192,-976,1.16],
 ['White Rock Lake','A walk along the shore',8036,3143,.94],
 ['Oak Cliff','Lake Cliff Park',-1824,-2056,.98],
 ['Deep Ellum','Elm Street and the railroad',2277,-18,1.56],
 ['Little Mexico (El Barrio)','North of the commercial district'],
 ['The Cedars','Warehouses and rail approaches'],
 ['North Dallas','Around Hall Street'],
 ['South Dallas','South of the fairgrounds'],
 ['East Dallas','Residential streets and porches',3197.82,1345.78,.29],
 ['Oak Lawn','Along the streetcar suburbs'],
 ['Cole Park','A neighborhood green',2154,3457,2.48],
 ['Kidd Springs','Walk around the pond',-3184,-1927,.92],
 ['Love Field','The flying field',-2125,8300,1.57],
 ['Bachman Lake','Above the airfield',-3367,8911,-1.06],
 ['Vickery','Out along Greenville Avenue'],
 ['Lisbon','South on Lancaster Road'],
 ['Honey Springs','Fields at the edge of town'],
 ['Downtown','Main Street at Akard']
]
function walkingArrival(target,yaw=null,surface=undefined){
 if(!cityLimit(atlasFeet(target)).inside)return null
 // A cross-city map jump can land outside the current collision window.
 streetFlow(sec)
 if(relief.active){
  const id=surface??(surfaceOf(player)!=='ground'&&relief.at(target,player.surface)!==null?player.surface:'ground')
  if(id!=='ground'||relief.bridgeAt(target)){
   const spot={...fromMetres(target),surface:id,yaw:yaw??1.26,pitch:-.055}
   return relief.support(target,id)&&openPoint(spot)?spot:null
  }
 }
 function safe(p,angle){
  if(!cityLimit(atlasFeet(p)).inside||environment.wet(p)||environment.rail(p,1.6)||environment.solid(p))return
  const q=fromMetres(p)
  if(dist(metres(q),p)>.08||!openPoint(q))return
  if(beyondSurvey(q)){
   if(terminalDistrict(q)||corridor.gap(p)<8.44||environment.close(p,'ways',.25))return
   if(!environment.land(p))return
  }else if(curb(q)<8.18)return
  return {...q,yaw:angle,pitch:-.055}
 }
 // Select an actual bank before a radial search. This works even when
 // the Atlas feature is a mile-wide reservoir with its pin in the water.
 const lake=environment.cover(target,true)
 let center=target
 if(lake){
  let nearest=Infinity
  for(let i=0;i<lake.ring.length;i++){
   const [x,z]=lake.ring[i],[u,v]=lake.ring[(i+1)%lake.ring.length]
   const dot=(target.x-x)*(u-x)+(target.z-z)*(v-z)
   const t=clamp(dot/((u-x)**2+(v-z)**2||1),0,1)
   const p={x:mix(x,u,t),z:mix(z,v,t)}
   if(dist(target,p)<nearest&&cityLimit(atlasFeet(p)).inside){nearest=dist(target,p);center=p}
  }
 }
 for(let d=0;d<=200;d+=d<24?2:5){
  const n=d?32:1
  for(let j=0;j<n;j++){
   const a=2*PI*j/n,p={x:center.x+d*sin(a),z:center.z+d*cos(a)}
   const angle=lake||yaw===null&&d?Math.atan2(target.x-p.x,target.z-p.z):yaw??1.26
   const q=safe(p,angle)
   if(q)return q
  }
 }
 return null
}
function placeStart(stop){
 const [name,,x,z,yaw]=stop
 if(name==='Downtown')return {...mainAkardStart}
 const pin=TERRAIN.districts.find(t=>t[0]===name)
 const target={x:x??pin[1],z:z??pin[2]}
 const spot=walkingArrival(target,yaw)
 if(spot&&yaw==null){
  const p=metres(spot)
  let best=Infinity
  environment.around(p,c=>{for(const q of c.ways)if(terrainGap(p,q)<best){
   best=terrainGap(p,q);spot.yaw=q.yaw+(local(q,p).x>0?-.31:.31)
  }},80)
 }
 return spot
}
function visitNeighborhood(name,spot){
 if(!spot){notify('No open path nearby');return}
 if(mode==='intro')start()
 mode='foot';riding=null;bench=null;crossing=null;viewing=false;walking=false;storeRoute=null
 satDown=false;keys.clear();player={...spot};resetCameraRig();resume()
 notify(name+'  ·  M for the map')
}
function neighborhoodPage(){
 $('contents').innerHTML=uiSub('Choose a starting point for a walk. The date and time stay the same.')+
  '<div class="experienceGrid">'+neighborhoodStops.map(([name,caption],i)=>uiItem('walkCity'+i,name,caption)).join('')+'</div>'
 neighborhoodStops.forEach((s,i)=>uiBind('walkCity'+i,()=>uiLaunch(()=>{
  if(mode==='intro')start()
  visitNeighborhood(s[0],placeStart(s))
 })))
}
function neighborhoodHud(p){
 const park=environment.cover(p,false)
 let near=Infinity,name='Dallas'
 for(const [title,x,z] of TERRAIN.districts){
  const d=Math.hypot(x-p.x,z-p.z)
  if(d<near){near=d;name=title}
 }
 for(const a of environment.grounds)if(a.wet&&Math.abs(p.x-a.x)<a.w+85&&Math.abs(p.z-a.z)<a.d+85){
  if(a.ring.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<93))name=a.name
 }
 $('where').textContent=park?.name||name
 $('route').textContent=park&&park.name!==name?name:'Dallas · Texas'
 $('lineNo').textContent='◆'
 $('storeGuide').hidden=true
 if(performance.now()>noticeEnd)$('notify').hidden=true
}
