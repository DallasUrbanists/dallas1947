// Player Experience 01. Navigation owns the trail, never the simulation clock.
const uiTrail:{page:string,focus:string,scroll:number,mapParent?:string}[]=[]
let uiReturning=false
function uiRemember(next:string){
 if(!panel||panel===next||uiReturning||panel==='atlas')return
 uiTrail.push({page:panel,focus:document.activeElement?.id||'',scroll:$('dialog').scrollTop||0})
}
function uiBack(){
 const parent=uiTrail.pop()
 if(!parent){resume();return}
 if(parent.page==='atlas'){
  panel=parent.mapParent||''
  if(panel){uiReturning=true;try{show(panel)}finally{uiReturning=false}}
  else $('sheet').hidden=true
  openAtlas(parent.focus,'game-map',{view:'restore'});return
 }
 uiReturning=true
 try{
  show(parent.page)
  $('dialog').scrollTop=parent.scroll
  const target=parent.focus&&$(parent.focus)
  if(target&&!target.disabled)target.focus({preventScroll:true})
 }finally{uiReturning=false}
}

function uiPlace(p){
 if(terminalDistrict(p))return 'Union Terminal'
 if(inStore(p))return 'Skillern’s'
 if(beyondSurvey(p))return districtAt(metres(p)).place
 return locationName(p)
}
function uiHere(){
 if(mode==='local'&&riding)return riding.line+' · '+riding.destination
 if(aboard())return '16 · '+destination(train.dir)
 if(mode==='coach')return 'Union Terminal · Track 1'
 return uiPlace(player)
}
function uiWhen(day,t){return dayLabel[day]+' · '+clock(t,false)}
function updateTitleAction(){
 if(mapOnly)return
 const s=readPosition()
 $('enterLabel').textContent=s?'Continue':'Explore Dallas'
 const note=$('saveSummary')
 note.hidden=!s
 if(!s){note.textContent='';return}
 // Older saves lack the descriptive field. Do not advance dispatch to preview a trip.
 const fallback=s.mode==='local'?'In transit':s.mode==='coach'?'Union Terminal · Track 1':
  ['ride','seat'].includes(s.mode)?'16 · Seventh':uiPlace(s.p)
 note.textContent=(typeof s.place==='string'&&s.place?s.place:fallback)+' · '+uiWhen(s.day,s.sec)
}
function uiNav(id,label,icon,detail=''){
 return '<button class="navItem" id="'+id+'"><span class="navSymbol">'+uiIcon(icon)+'</span><span><strong>'+label+'</strong>'+
  (detail?'<small>'+detail+'</small>':'')+'</span><span class="chevron" aria-hidden="true">›</span></button>'
}
function navigationPage(which){
 const playing=mode!=='intro'
 const entries=[]
 const row=(id,label,icon,action,detail='')=>entries.push({id,label,icon,action,detail})
 const page=(id,label,icon,target,detail='')=>row(id,label,icon,()=>show(target),detail)
 const launch=(id,label,icon,fn,detail='')=>row(id,label,icon,()=>uiLaunch(()=>{if(!playing)start();fn?.();if(panel)resume()}),detail)
 let intro=''
 if(which==='game-menu'){
  intro='<div class="pausePlace"><span>'+uiIcon('pin')+'</span><b id="pauseLocation"></b></div>'
  row('menuMap','Map','map',()=>openAtlas('menuMap'))
  page('menuTransit','Transit','tram','transit')
  page('menuTime','Day &amp; time','clock','time',uiWhen(activeDay,sec))
  page('menuSettings','Settings','controls','settings')
  page('menuHelp','How to play','help','help')
  page('menuHome','Return to title','home','confirm-home')
 }else if(which==='experience'){
  page('outsideCity','Explore on foot','pin','neighborhoods')
  page('transitStart','Ride transit','tram','transit')
  page('suggestions','Suggested journeys','compass','journeys')
  page('dates','Day &amp; time','clock','time',uiWhen(activeDay,startingGameTime()))
 }else if(which==='transit'){
  if(playing){
   if(mode==='local'||aboard())row('journeyNow','Current journey','ticket',mapJourney,uiHere())
   else row('tour','Nearby departures','clock',()=>openAtlas('tour','game-map',{view:'nearby'}))
   row('routeMap','All routes on map','map',()=>openAtlas('routeMap','game-map',{view:'routes'}))
   page('terminalBoard','Stations &amp; terminals','station','departures')
  }
  page('allStreetcars','Streetcars','tram','streetcars')
  page('allBuses','Buses &amp; trolley coaches','bus','buses')
  page('interurbanStart','Electric interurbans','bolt','interurbans')
  page('allCoaches','Regional &amp; intercity coaches','bus','coaches')
  page('allRailroads','Passenger railroads','station','railroads')
 }else if(which==='interurbans'){
  launch('rideDenison','Denison','bolt',()=>meetElectric(),'Texas Electric · Interurban Terminal')
  launch('rideWaco','Waco','bolt',()=>meetElectric('platform',null,wacoRoutes),'Texas Electric · Interurban Terminal')
 }else if(which==='journeys'){
  row('quick','A Downtown streetcar ride','tram',()=>uiLaunch(rideSeventh),'16 Seventh · Main to Record')
  for(const r of pairRoutes)launch('ride'+r.destination,r.line+' '+r.destination,'tram',()=>localStreet(r.index,0,true),r.line==1?'Myrtle at Lawrence to Matilda at Mockingbird':'Matilda at Mockingbird to Myrtle at Lawrence')
  launch('visit','A visit to Skillern’s','shop',shopStart,'Meet Ruth at the soda fountain')
  launch('shopWindows','Shopping on Main Street','shop',()=>visitNeiman(true),'Neiman Marcus window displays')
  launch('terminalStart','Union Terminal','station',meetTrain,'A short train ride from Track 1')
  launch('rideNorth','North toward Denison','bolt',()=>meetElectric('north'),'Texas Electric · Approaching the city limit')
  launch('rideSouth','Into Dallas from the north','bolt',()=>meetElectric('inbound'),'Texas Electric · Bound for Downtown')
  launch('wacoExit','South toward Lancaster','bolt',()=>meetElectric('outbound',null,wacoRoutes),'Texas Electric · Approaching the city limit')
  launch('wacoEntry','Into Dallas from Waco','bolt',()=>meetElectric('inbound',null,wacoRoutes),'Texas Electric · Bound for Downtown')
 }
 $('contents').innerHTML=intro+'<div class="navList travelList">'+entries.map(x=>uiNav(x.id,x.label,x.icon,x.detail)).join('')+'</div>'
 if(which==='game-menu')$('pauseLocation').textContent=uiHere()
 for(const x of entries)uiBind(x.id,x.action)
}
function walkingPage(){
 const sites=[
  ['placeRecord','Commerce &amp; Record','The streetcar turn',()=>visitNeighborhood('Commerce & Record',{x:34.7,z:9.01,yaw:2.202,pitch:0})],
  ['stpaul','Main &amp; St. Paul','Titche-Goettinger',()=>visitSite(0)],
  ['ervay','Main &amp; Ervay','Neiman Marcus and the Mercantile',ervayStart],
  ['akard','Commerce &amp; Akard','The Adolphus and Magnolia',akardStart]
 ]
 const stops=neighborhoodStops.map(([name,caption],i)=>['walkCity'+i,name==='Downtown'?'Main &amp; Akard':name,name==='Downtown'?'':caption,()=>visitNeighborhood(name,placeStart(neighborhoodStops[i]))])
 const cards=list=>'<div class="experienceGrid">'+list.map(([id,label,detail])=>uiNav(id,label,'pin',detail)).join('')+'</div>'
 $('contents').innerHTML='<h3 class="groupHead">Downtown</h3>'+cards([stops.at(-1),...sites])+
  '<h3 class="groupHead">More places</h3>'+cards(stops.slice(0,-1))
 for(const [id,,,visit] of [...sites,...stops])uiBind(id,()=>uiLaunch(()=>{
   if(mode==='intro')start()
   visit()
   if(panel)resume()
 }))
}
