// Player Experience 01. Navigation owns the trail, never the simulation clock.
const uiTrail:{page:string,focus:string,scroll:number,mapParent?:string,browse?:typeof transitBrowse,choice?:typeof transitChoice,place?:typeof placeChoice,board?:boolean,direct?:boolean,change?:boolean,query?:string,restoreMap?:boolean,expanded?:boolean}[]=[]
let uiReturning=false
function uiRemember(next:string){
 if(!panel||panel===next||uiReturning||panel==='atlas')return
 const restoreMap=compactPair()&&(next==='passenger'||shuttleJourneyOpen(next))
 uiTrail.push({...currentPageState(),restoreMap,expanded:restoreMap&&panelExpanded})
}
function currentPageState(){
 const directory=panel==='transit'||Object.hasOwn(transitKinds,panel)
 const browse=directory?{...transitBrowse,scroll:$('serviceList').scrollTop||0}:undefined
 return {page:panel,focus:document.activeElement?.id||'',scroll:$('dialog').scrollTop||0,
  place:panel==='location'?placeChoice:null,board:panel==='location'&&!!$('placeBoard')?.open,
  change:panel==='location'&&mode==='foot'&&!!$('changeBoard')?.open,
  direct:panel==='location'&&mode==='foot'&&!!$('directBoard')?.open,
  query:panel==='neighborhoods'?placesQuery:undefined,browse,choice:panel==='timetable'?transitChoice:undefined}
}
function uiBack(){
 const parent=uiTrail.pop()
 if(!parent){resume();return}
 restorePage(parent)
}
function restorePage(parent:typeof uiTrail[number]){
 if(parent.browse)transitBrowse=parent.browse
 if(parent.choice){transitChoice=parent.choice;miniSelection=parent.choice.p.key}
 if(parent.query!=null)placesQuery=parent.query
 if(parent.place){placeChoice=parent.place;returnBoardOpen=!!parent.board;returnDirectOpen=parent.change?'change':parent.direct?'direct':''}
 if(parent.page==='atlas'){
  panel=parent.mapParent||''
  if(panel){uiReturning=true;try{show(panel)}finally{uiReturning=false}}
  else $('sheet').hidden=true
  openAtlas(parent.focus,'game-map',{view:'restore'});return
 }
 uiReturning=true
 try{
  show(parent.page)
  if(parent.restoreMap&&!windowMap&&pairedPanel(panel)&&companionLayout()){
   toggleCompanionMap('close')
   if(parent.expanded)sizePanel(true)
  }
  $('dialog').scrollTop=parent.scroll
  const target=parent.focus&&$(parent.focus)
  if(target&&!target.disabled)target.focus({preventScroll:true})
 }finally{uiReturning=false;returnBoardOpen=false;returnDirectOpen=false}
}

// Keep sibling directories out of Back history. Each one owns the part
// of the trail above the menu or journey that opened this browsing session.
const travelTabs=new Map<string,{current:typeof uiTrail[number],trail:typeof uiTrail}>()
const travelSection=which=>which==='location'||which==='neighborhoods'?'neighborhoods':which==='nearby'?'nearby':'transit'
const travelPages=[['nearby','Nearby'],['transit','Routes'],['neighborhoods','Places']]
function travelBar(id){
 if(mode==='intro')return ''
 const section=travelSection(panel)
 return '<nav class="travelBar" aria-label="Travel">'+travelPages.map(([page,name])=>
  '<button id="browse'+name+'" aria-pressed="'+(section===page)+'">'+name+'</button>').join('')+
  '<button id="'+id+'">Map</button></nav>'
}
function switchDirectory(next){
 if(!pairedPanel(panel)){show(next);return}
 if(panel===next){
  if(windowMap){layoutMap();syncCompanion();raiseWindow(false)}
  $('dialog').scrollTop=0
  $(next==='transit'?'serviceSearch':next==='neighborhoods'?'searchCity':'close').focus({preventScroll:true})
  return
 }
 const section=travelSection(panel)
 if(section===next){
  if(uiTrail.at(-1)?.page===next){uiBack();return}
  // An active section on a detail card returns to its directory.
  uiReturning=true
  try{show(next)}finally{uiReturning=false}
  return
 }
 let start=uiTrail.length
 while(start&&pairedPanel(uiTrail[start-1].page))start--
 const trail=uiTrail.splice(start)
 travelTabs.set(section,{current:currentPageState(),trail})
 // A departure opened from a place or Nearby already has a parent.
 // Give that live card precedence over an older cached directory.
 const parent=trail.findLastIndex(item=>travelSection(item.page)===next)
 const saved=parent>=0?{current:trail[parent],trail:trail.slice(0,parent)}:travelTabs.get(next)
 if(saved){
  travelTabs.delete(next)
  uiTrail.push(...saved.trail)
  restorePage(saved.current)
 }else{
  // Open a fresh directory without adding a sibling to the trail.
  if(next==='transit')transitBrowse={group:'',query:'',scroll:0}
  if(next==='neighborhoods')placesQuery=''
  uiReturning=true
  try{show(next)}finally{uiReturning=false}
 }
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
  const plan=activeWalk()
  if(plan)row('menuWalk','To '+transitEsc(plan.place.name),'tram',()=>{if(activeWalk()===plan)previewDirect(plan)},
   transitEsc(plan.p.code+' · '+plan.pin.name+' · '+transitClock(plan.departure)))
  page('menuPlaces','Places','pin','neighborhoods')
  page('menuTransit','Transit','tram','transit')
  page('menuTime','Day &amp; time','clock','time',dayLabel[activeDay])
  page('menuSettings','Settings','controls','settings')
  page('menuHelp','How to play','help','help')
  page('menuHome','Return to title','home','confirm-home')
 }else if(which==='experience'){
  page('outsideCity','Explore on foot','pin','neighborhoods')
  page('transitStart','Ride transit','tram','transit')
  page('suggestions','Suggested journeys','compass','journeys')
  page('dates','Day &amp; time','clock','time',uiWhen(activeDay,startingGameTime()))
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
 $('contents').innerHTML=intro+'<div class="navList travelList">'+entries.map(x=>uiNav(x.id,x.label,x.icon,x.detail)+(x.id==='menuMap'?settingSwitch('menuMini','Mini-map',uiPrefs.miniEnabled,'','compass'):'')).join('')+'</div>'
 if(which==='game-menu'){
  $('pauseLocation').textContent=uiHere()
  uiBind('menuMini',()=>{toggleMini();$('menuMini').setAttribute('aria-checked',String(uiPrefs.miniEnabled))})
 }
 for(const x of entries)uiBind(x.id,x.action)
}
function walkingPage(){
 const playing=mode!=='intro'
 const record={x:34.7,z:9.01,yaw:2.202,pitch:0}
 const sites=[
  ['placeRecord','Commerce &amp; Record','The streetcar turn',()=>visitNeighborhood('Commerce & Record',record),record],
  ['stpaul','Main &amp; St. Paul','Titche-Goettinger',()=>visitSite(0),{x:visits[0][3],z:visits[0][4]}],
  ['ervay','Main &amp; Ervay','Neiman Marcus and the Mercantile',ervayStart,ervayPose],
  ['akard','Commerce &amp; Akard','The Adolphus and Magnolia',akardStart,akardPose]
 ]
 const stops=neighborhoodStops.map(([name,caption],i)=>['walkCity'+i,name==='Downtown'?'Main &amp; Akard':name,name==='Downtown'?'':caption,()=>visitNeighborhood(name,placeStart(neighborhoodStops[i])),null,i])
 const cards=list=>'<div class="experienceGrid">'+list.map(([id,label,detail])=>uiNav(id,label,'pin',detail)).join('')+'</div>'
 $('contents').innerHTML='<div class="serviceBook">'+travelBar('placesMap')+'<label>Find a place<input type="search" id="searchCity" aria-controls="cityResults" enterkeyhint="search" placeholder="Neighborhood, street or landmark" autocomplete="off"></label><div id="cityResults" class="navList travelList" hidden></div></div><div id="walkChoices"><h3 class="groupHead">Downtown</h3>'+cards([stops.at(-1),...sites])+
  '<h3 class="groupHead">More places</h3>'+cards(stops.slice(0,-1))+'</div>'
 bindPlaceSearch()
 for(const [id,label,note,visit,spot,i] of [...sites,...stops])uiBind(id,()=>{
  if(playing){
   const p=spot?{name:String(label).replaceAll('&amp;','&'),note,visit,center:atlasFeet(metres(spot))}:placeIndex()[i]
   placeChoice=i===neighborhoodStops.length-1?{...p,name:'Main & Akard'}:p;show('location');return
  }
  uiLaunch(()=>{
   if(mode==='intro')start()
   visit()
   if(panel)resume()
  })
 })
}
