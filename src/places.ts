// One searchable list for both the walking chooser and in-session Places.
// Keep the original Downtown visit handlers and their surveyed start poses.
let placesQuery='',placeChoice=null,returnBoardOpen=false
const placeWords=s=>transitWords(s.replace(/[’']/g,''))
let indexedPlaces=null
function placeIndex(){
 if(indexedPlaces)return indexedPlaces
 const landmarks=guideDestinations().map((p,i)=>({...p,i,center:atlasFeet(metres(p))}))
 const districts=mapPlaces().map(({name,detail,center},i)=>({
  name,note:detail,center,visit:()=>visitNeighborhood(name,placeStart(neighborhoodStops[i]))
 }))
 indexedPlaces=[...districts,...landmarks].map(p=>({...p,sortName:placeWords(p.name),
  searchText:placeWords(p.name+' '+p.note+' '+(p.terminal||''))}))
 return indexedPlaces
}
function placeMatch(q){
 const query=placeWords(q),terms=query.split(' ').filter(Boolean)
 return placeIndex().filter(p=>terms.every(t=>p.searchText.includes(t)))
  .sort((a,b)=>Number(b.sortName.startsWith(query))-Number(a.sortName.startsWith(query)))
}
function bindPlaceSearch(){
 if(!uiReturning)placesQuery=''
 const search=$('searchCity'),results=$('cityResults')
 search.value=placesQuery
 function render(){
  placesQuery=search.value
  const q=placesQuery.trim()
  $('walkChoices').hidden=!!q
  results.hidden=!q
  if(!q)return
  const matches=placeMatch(q)
  results.innerHTML='<div class="serviceCount" role="status">'+matches.length+' place'+(matches.length===1?'':'s')+'</div>'+
   matches.map((p,i)=>uiNav('cityChoice'+i,transitEsc(p.name),'pin',transitEsc(p.note))).join('')
  if(!matches.length)results.innerHTML+='<p>No matches. Try a street or neighborhood.</p>'
  matches.forEach((p,i)=>$('cityChoice'+i).onclick=()=>{placeChoice=p;show('location')})
 }
 search.oninput=render
 search.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'&&search.value){e.preventDefault();search.value='';render();return}
  if(search.value.trim()&&e.key==='Enter'){
   e.preventDefault();$('cityChoice0')?.focus()
  }
 }
 render()
}
// Browse from the player's current position without changing the active ride.
function placePoint(){
 return {name:placeChoice.name,center:placeChoice.center}
}
function placeDirection(){
 const [x,y]=atlasFeet(passengerFix()),[a,b]=placeChoice.center
 const distance=Math.hypot(a-x,b-y)
 if(distance<30)return 'Here'
 const bearing=mod(Math.round(Math.atan2(a-x,y-b)*4/PI),8)
 return playerDistance(distance*.3048)+' · '+['N','NE','E','SE','S','SW','W','NW'][bearing]
}
function placeBoard(){
 const list=$('placeDepartures')
 if(!list)return
 const links=nearbyTransfers(null,placeChoice.center,sec,1320,4)
 const active=document.activeElement,call=focusedCall()
 const focused=active?.id?.startsWith('placeTrip')?active.id:''
 list.innerHTML=links.length?'<small>Within ¼ mile · Next hour</small>'+links.map(({q,stop,when,distance,d,j},i)=>
  '<button class="serviceRow" id="placeTrip'+i+'" data-call="place/'+[q.key,stop,d,j].join('/')+'">'+serviceBadge(q)+'<span><b>'+transitEsc(q.label)+'</b><small>'+
  transitEsc(q.station||q.names[stop])+' · '+playerDistance(distance*.3048)+'</small></span><time>'+transitClock(when)+'</time></button>'
 ).join(''):'<p>No departures within ¼ mile in the next hour.</p>'
 links.forEach(({q,stop,d,j},i)=>$('placeTrip'+i).onclick=()=>{
  selectTransit(q,stop,d,j);show('timetable')
 })
 if(focused)focusAfterRefresh(focused,call)
}
function placePage(){
 const p=placeChoice,playing=mode!=='intro',pin=placePoint()
 const extra=({2:['View the clock',()=>toggleView('bank')],3:['Browse the windows',()=>visitNeiman(true)],6:['View Pegasus',()=>toggleView('horse')]})[p.i]
 const subject=({0:'titche',3:'main',6:'landmarks',7:'landmarks'})[p.i]||(p.name==='Skillern’s'?'history':'')
 $('contents').innerHTML='<div class="serviceBook placeIntro">'+travelBar('placeMap')+'<h3>'+transitEsc(p.name)+'</h3><p>'+transitEsc(p.note)+'</p>'+
  (playing?'<div id="placeDistance" class="serviceSummary">'+placeDirection()+'</div>'+stopShortcut():'')+
  '<div class="serviceActions"><button class="primary" id="placeVisit">'+(runKey()?'Leave ride &amp; visit':'Visit now')+'</button>'+
  (playing?'<button class="chip" id="placePin">Set destination</button>':'')+
  (playing?'':'<button class="chip" id="placeMap">View on map</button>')+
  (playing?'<button class="chip" id="placeCenter" hidden>Center on place</button>':'')+'</div>'+
  (mode==='foot'?'<details class="placeBoard" id="directBoard"><summary id="directTitle">Direct rides here</summary><div class="navList" id="directResults"></div></details>'+
   '<details class="placeBoard" id="changeBoard"><summary id="changeTitle">Rides with one transfer</summary><div class="navList" id="changeResults"></div></details>':'')+
  (extra?uiNav('placeSpecial',extra[0],'compass'):'')+
  (subject?'<div class="placeHistory" id="placeHistory"></div>':'')+
  (playing?'<details class="placeBoard" id="placeBoard"><summary id="placeBoardTitle">Departures near this place</summary><div class="navList" id="placeDepartures"></div></details>':'')+'</div>'
 const go=fn=>uiLaunch(()=>{
  if(mode==='intro')start()
  if(windowMap)closeGameMap()
  riding=null;viewing=false;crossing=null;bench=null;storeRoute=null
  fn();if(panel)resume()
 })
 $('placeVisit').onclick=()=>go(p.visit)
 if(extra)$('placeSpecial').onclick=()=>go(()=>{p.visit();extra[1]()})
 if(playing){
  bindDestination('placePin',pin)
  paintStopShortcut(true)
  if(mode==='foot'){
   for(const prefix of ['direct','change']){
    const rides=$(prefix+'Board'),transfer=prefix==='change'
    let restored=uiReturning&&returnDirectOpen===prefix
    if(restored){rides.open=true;directBoard(transfer)}
    rides.ontoggle=()=>{
     if(!restored&&rides.open&&panel==='location'&&rides===$(prefix+'Board')){
      $(transfer?'directBoard':'changeBoard').open=false
      directBoard(transfer)
     }
     restored=false
    }
   }
  }
  const board=$('placeBoard')
  board.ontoggle=()=>{if(board.open&&panel==='location')placeBoard()}
  if(uiReturning&&returnBoardOpen){board.open=true;placeBoard()}
 }
 if(!playing)$('placeMap').onclick=()=>openGameMap('placeMap','game-map',{view:'place',point:pin})
 if(subject)$('placeHistory').innerHTML='<details><summary>History</summary>'+locationNotes(subject)+'</details>'
}

// Reuse the full account in the place card and at the site.
function locationNotes(which){
 return {
  titche:"<p>The store opened here in 1929. Look up past the awnings for the arches of the second floor, then count the paired windows just below the roof.</p><p>Walk around the corner onto St. Paul. Sixteen bays carry the store all the way to Elm. The Main and Elm fronts each have nine.</p><p>Small medallions by the doors pair cattle with oil on Main, cotton with wheat on St. Paul, and timber with manufacturing on Elm.</p><p>The 1950s addition is omitted. The Elm blade and painted lettering follow period photographs. Display contents, colors, crests and sign dimensions are estimates. The store is an exterior only.</p><small>National Register · 96000586</small>",
  main:"<p><b>Neiman-Marcus</b> moved to this corner in 1914. New space opened in 1927 and 1928. From the Main Street sidewalk, look for four floors of cream terra cotta. The two extra stories came in the 1950s.</p><p><b>Across Ervay</b>, the Mercantile National Bank rose in 1943. Its pink granite entrances face Main and Commerce. All four wooden dials follow Dallas game time. The shorter mast shown here predates the 1958 weather spire. That later beacon used green for fair weather and red for foul, with rising or falling white rings for warming or cooling.</p><p>The two exteriors are interpretations. The merchandise and signs are original designs for this scene. Sunday opening hours are unknown.</p>",
  landmarks:"<p><b>The Adolphus</b> opened in 1912. Look up from Akard at the granite base, patterned brick, dormers and steep slate roof. Count the five tall arches on Commerce. Beyond the copper canopy, ten iron posts hold up the terrace. On Main, look for the Century sign at the arcade. The sign follows a photo from around 1946. Its color and the exact storefronts that weekend are uncertain. The office tower came in 1951.</p><p><b>Magnolia Building</b> opened in 1922. Look for the Ionic columns below the Commerce arch and the open bridge on floors 17 and 18. The 1934 Pegasus had two 40-by-30-foot enameled horses set 14 feet apart. The rotation speed and lighting hours are illustrative.</p><p>These exterior studies follow the Dallas landmark nominations. The court, roof steps and equipment wing follow the corrected fire insurance map. The sculpture, neon paths and finishes are interpretations.</p>",
  history:"<p>Look for the lamp at the northeast corner of Commerce and Record. In Richard H. Young’s May 1946 photo, Skillern’s is just behind it. Across Commerce were Yonack Liquor and the Plaza Hotel.</p><p>The corner location is documented. The shop plan, soda fountain, clerk and Sunday hours are imagined. The shelves take a cue from a newspaper ad that featured Pyrex bowls.</p><p>Segregation shaped where Black Dallasites could sit, shop and eat. This scene does not establish who was served at this counter.</p>",
  goods:"<p>The advertisement reproduced alongside Young’s photograph promotes Pyrex bowls. A drugstore could sell a great deal more than prescriptions.</p><p>These colors and this display are an interpretation. The ad alone cannot tell us what this branch stocked on March 2.</p>",
 }[which]
}
function locationArticle(which){
 const copy=locationNotes(which),end=copy.indexOf('</p>')+4
 const more=copy.slice(end)
 return '<div class="placeHistory">'+copy.slice(0,end)+(more?'<details><summary>More history</summary>'+more+'</details>':'')+'</div>'
}
