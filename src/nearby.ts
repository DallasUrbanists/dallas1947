// Quick decisions stay beside the live street. A timetable is a preview
// until the player chooses travel. Destination changes never move the player.
function destinationMatches(point){
 return mapDestination?.name===point.name&&point.center.every((x,i)=>x===mapDestination.center[i])
}
function bindDestination(id,point){
 const button=$(id)
 if(!button)return
 button.textContent=destinationMatches(point)?'Clear destination':'Set destination'
 button.onclick=()=>{
  mapDestination=destinationMatches(point)?null:point
  updateDestination()
  if(mapDestination&&!hudOn('infoBox'))notify('Destination · '+point.name)
  resume()
 }
}
function updatePinAction(){
 if(panel==='location')bindDestination('placePin',{name:placeChoice.name,center:placeChoice.center})
 if(panel==='timetable'){
  const {p,stop}=transitChoice
  bindDestination('servicePin',{name:p.station||p.names[stop],center:p.points[stop]})
 }
}
let nearbyOrigin=null
function nearbyMoved(){
 if(!nearbyOrigin)return true
 const [x,y]=atlasFeet(passengerFix())
 return Math.hypot(x-nearbyOrigin[0],y-nearbyOrigin[1])>=100
}
function nearbyPage(){
 const here=atlasFeet(passengerFix())
 nearbyOrigin=here
 const matches=nearbyTransfers(null,here,sec,5280,8)
 const label=uiHere()
 $('contents').innerHTML='<div class="serviceBook"><div class="departingFrom"><strong>'+transitEsc(label)+'</strong><time>'+clock(sec,false)+'</time></div>'+
  (matches.length?'<h4 class="groupHead">Within a mile · Next hour</h4>'+
   '<div class="navList">'+matches.map(({q,stop,distance,when},k)=>
    '<button class="serviceRow" id="nearTrip'+k+'">'+serviceBadge(q)+'<span><b>'+transitEsc(q.label)+'</b><small>'+
    transitEsc(q.station||q.names[stop])+' · '+(distance<35?'At stop':playerDistance(distance*.3048))+'</small></span><time>'+transitClock(when)+'</time></button>').join('')+'</div>':
   '<p>No departures within a mile in the next hour.</p>')+
  '<div class="serviceTools"><button class="chip" id="nearMap">Show map</button>'+
  '<button class="chip" id="nearTerminals">Stations &amp; terminals</button>'+
  (uiTrail.at(-1)?.page==='transit'?'':'<button class="chip" id="nearAll">All services</button>')+'</div></div>'
 matches.forEach(({q,stop,d,j},k)=>$('nearTrip'+k).onclick=()=>{selectTransit(q,stop,d,j);show('timetable')})
 $('nearTerminals').onclick=()=>show('departures')
 bindCompanionTools()
 if($('nearAll'))$('nearAll').onclick=()=>show('transit')
}
