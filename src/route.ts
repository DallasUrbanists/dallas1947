// Map and timetable are driven by the same schedule as the wheels and doors.
const destination=dir=>dir===1?'Young':'St. Paul'
function waitText(t){
 const n=Math.ceil(t)
 return n<60?n+'s':Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s'
}
function nextArrival(i,t){
 let dir=arrivalIn(i,t,1)<arrivalIn(i,t,-1)?1:-1
 if(i===0)dir=1
 if(i===LAST)dir=-1
 return {dir,seconds:arrivalIn(i,t,dir)}
}
function waitUntilOpen(i,dir=0){
 // Open the chosen stop one second after arrival. Advance civil dates
 // on rollover. The reference shuttle repeats its 960 s cycle.
 if(train.i===i&&(!dir||dir===train.dir)&&train.open&&train.left>4)return 0
 if(train.i===i&&(!dir||dir===train.dir)&&train.sec<1)return 1-train.sec
 return arrivalIn(i,sec,dir)+1
}
function meet(i,dir=0){jump(sec+waitUntilOpen(i,dir),i)}
function countdown(i){
 if(train.i===i&&train.waiting)return destination(train.dir)+' · '+(train.open?'Departs in '+waitText(train.left):train.sec<1?'Arriving':'Closing')
 let next=nextArrival(i,sec)
 return destination(next.dir)+' · Due in '+waitText(next.seconds)
}
let displayedStops=null
function routeMarkers(points,localLine){
 if(displayedStops===points)return
 displayedStops=points
 $('routeKey').textContent=localLine?'Lines · N':'Route · M'
 $('journey').setAttribute('aria-label',localLine?'Open city lines':'Open route map')
 $('routeDots').innerHTML=points.map((q,i)=>{
  const f=localLine?(q.s-points[0].s)/(points.at(-1).s-points[0].s):i/(points.length-1)
  const size=points.length>35?'width:2px;height:5px;':''
  return '<i style="left:'+100*f+'%;'+size+'"></i>'
 }).join('')
}
function routeStrip(){
 const el=$('journey')
 el.hidden=!aboard()
 if(el.hidden)return
 routeMarkers(stops,false)
 const i=train.i,d=train.dir,p=Math.abs((train.s-platforms[i].s)/(platforms[train.next].s-platforms[i].s))
 $('endOfLine').textContent=(train.waiting?'Stop '+(i+1):'Next '+(train.next+1))+' of '+stops.length
 $('routeRun').style.width=((i+d*p)/LAST*100)+'%'
 $('bead').style.left=$('routeRun').style.width
 const title=train.waiting?stops[i]:'Next · '+stops[train.next]
 el.title=title+'   /   M for all stops'
}
function visitNeiman(tour=false){
 ervayStart()
 player={x:863.74,z:79.264,yaw:PI+.466,pitch:.16}
 if(tour){windowNo=0;toggleView('windows')}
 else notify('Neiman Marcus  ·  Press E to browse the displays')
}
const stopNotes=[
 'Titche-Goettinger is on the north side of Main. Follow its arched storefronts up St. Paul to Elm.',
 'Step off at Ervay. On the south side of Main, Neiman Marcus is west of Ervay and the Mercantile is east.',
 'Look east along Main for the Wilson Building and the display windows of Neiman Marcus.',
 'Walk south on Akard to Commerce for the Adolphus and Magnolia. Press G on foot for a close look at Pegasus.',
 'Look east toward Akard. The Adolphus arcade opens onto the south side of Main.',
 'Follow the string of shops on Main between Martin and Field.',
 'Travel west toward Poydras through the older street grid.',
 'Start on Main near the hotel signs. The car runs west toward Lamar.',
 'Pass the theater marquee on Main. Walk one block south to Commerce for the bus terminal.',
 'Stay aboard to follow the two bends through Market and onto Commerce.',
 'Find Skillern’s beneath the striped awning. The track turns south at Record.',
 'Follow Record south past print shops and the first loading doors.',
 'Look for water tanks and freight sheds between Wood and Young.',
 'Walk west via Young to Union Terminal or stay aboard to return to St. Paul.'
]
// The 1946 photograph (D22) documents the southbound turn. Follow only
// that direction for the tour. The car's return is a gameplay convenience.
let seventhTour=false,seventhStop=-1
function rideSeventh(){
 start(originTime+1)
 leave(0)
 board()
 crossing=null
 seventhTour=aboard()
 seventhStop=0
 notify('Line 16 · Seventh  /  Main at St. Paul')
}
function updateSeventhTour(){
 if(!aboard()){seventhTour=false;return}
 if(!train.open||train.i===seventhStop)return
 seventhStop=train.i
 if(train.i===LAST||train.dir<0){
  seventhTour=false
  notify('End of the downtown ride · Step off or stay aboard for the return')
 }else if(train.i===CORNER){
  notify('Commerce & Record · Car 620 was photographed making this turn in 1946.')
 }else if(train.i===1||train.i===3||train.i===9){
  notify(stopNotes[train.i])
 }
}
function shuttleCard(i){
 const out=$('tripCard'),q=platforms[i]
 let actions='<button class="chip" id="land">Explore on foot</button>'
 for(const dir of [1,-1])if(i+dir>=0&&i+dir<=LAST){
  const wait=waitUntilOpen(i,dir)
  actions+='<button class="chip tripRide" id="take'+dir+'">Ride to '+destination(dir)+'<small>'+(wait?'Load '+clock(mod(sec+wait,86400),false):'Board now')+'</small></button>'
 }
 out.innerHTML='<div class="placeSummary"><div><h3>'+stops[i]+'</h3><p>'+countdown(i)+' · '+playerDistance(dist(metres(camera()),metres(q)))+' away</p></div><div class="mapActions">'+actions+'</div></div>'+
   '<details><summary>Stop and route notes</summary><p>'+stopNotes[i]+'</p><p>Line 16 Seventh was a Dallas streetcar route. A 1946 photograph shows car 620 turning from Commerce onto Record. The approach, stops, timing and return trip are reconstructed for play. D22 · D35 · D53 · D78.</p></details>'
 $('land').onclick=()=>{leave(i);resume();notify(stops[i])}
 for(const dir of [1,-1])if(i+dir>=0&&i+dir<=LAST)$('take'+dir).onclick=()=>{
   meet(i,dir);board();crossing=null
 }
}
