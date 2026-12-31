let paper,book=[],selectedDay=2,gameClock=43200
function paperClaim(key,value,kind='Estimated',why='',sources=[],related=[]){
 const id=paper.id+'/'+key
 const base=paper.board?.refs||[]
 if(!sources.length&&kind==='Estimated')sources=base
 const record={id,service:pamphletId(paper.active||paper.r),value,kind,why,sources,related,period:paper.r.schedules?paper.schedule.label+' schedule':paperDays[paper.day]+', 1947',assessed:'2026-12-29'}
 paper.claims.set(id,record)
 return paper.notes?'<button class="note '+kind+'" title="'+kind+' · View evidence" data-fact="'+esc(id)+'" aria-label="'+esc(value)+' · '+kind+'">'+esc(value)+'</button>':esc(value)
}
function dismissPaper(){
 if(!paper||paper.closing)return
 const p=paper;p.disposeMap?.();p.observer?.disconnect();p.closing=true;paper=null
 if(!p.inline){
  p.dialog.close()
  document.documentElement.style.overflow=p.overflow
  p.card?.querySelector('[data-open]')?.focus({preventScroll:true})
 }
 p.dialog.remove()
}
function openPaper(r,card,route){
 const inline=!!website
 const dialog=document.createElement(inline?'section':'dialog')
 dialog.className='paperDialog';dialog.setAttribute('aria-labelledby','paperTitle')
 dialog.innerHTML='<div class="fold"><div class="leaf"></div></div>'
 if(inline)$('#routes').append(dialog)
 else document.body.append(dialog)
 paper={inline,notes:atlasAudit.on,id:pamphletId(r),r,card,dialog,face:dialog.firstChild,day:selectedDay,claims:new Map(),overflow:document.documentElement.style.overflow}
 if(!inline)document.documentElement.style.overflow='hidden'
 dialog.oncancel=e=>{e.preventDefault();navigateAtlas('routes')}
 dialog.onclick=e=>{
  const facility=e.target.closest('[data-facility]')
  if(facility)return navigateAtlas(facility.dataset.facility)
  const railway=e.target.closest('[data-rail-line]')
  if(railway)return navigateAtlas('railroads/'+railway.dataset.railLine)
  if(e.target.closest('[data-atlas-route]')){
   const r=paper.active
   paperMap={line:r.viaLakewood?'23':r.line?String(r.line):pamphletId(r),day:paper.day,
    schedule:paper.schedule.key,back:paper.back&&(!r.line||r.inbound||r.viaLakewood),viaLakewood:r.viaLakewood}
   navigateAtlas('game-map')
   return
  }
  const action=e.target.closest("[data-action]")
  if(action)return actOnTrip(action.dataset.action)
  const fact=e.target.closest('[data-fact]')
  if(fact&&atlasAudit.on)return navigateAtlas(paper.path+'/fact/'+fact.dataset.fact.split('/')[1])
  if(e.target===dialog||e.target.closest('[data-close]'))navigateAtlas('routes')}
 if(!inline)dialog.showModal()
 else window.scrollTo(0,0)
 paperRoute(route)
}
function paintPaper(){
 const {face}=paper,r=paper.active
 face.firstChild.innerHTML='<section class="print"><div role="group" class="paperNav" aria-label="Route navigation"><button type="button" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'+'View all routes'+'</button>'+(paper.inline?'':auditSwitch(paper.notes))+'<button type="button" data-atlas-route>View on map<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/></svg></button></div>'+masthead(r)+
  '<h1 id="paperTitle">'+paperClaim('name',(r.line?r.line+' · ':'')+r.name)+'</h1>'+
  journeyDescription(r)+(typeof railPages==='undefined'?'':railPages.forPaper(paper.id)+facilityPages.forPaper(paper.id))+
  timetable()+
  '<div class="paperMap" role="region" aria-label="Route map"><div class="todayMap" aria-hidden="true"></div><div class="compareMap" aria-hidden="true"></div><div class="mapYears" role="group" aria-label="Base map"><button data-era aria-pressed="true">1947</button><button data-era aria-pressed="false">Split</button><button data-era aria-pressed="false"></button></div><div class="mapDivider" tabindex="0" role="slider" aria-label="1947 map on left, '+new Date().getFullYear()+' map on right" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span aria-hidden="true"></span></div><span role="status" class="mapNotice"></span><span class="mapCredit"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> &middot; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></span><svg data-slot="gmCanvas"  tabindex="0" aria-label="Route and stops. Use arrow keys to pan and plus or minus to zoom."></svg>'+
  '<div class="paperLegend"></div><div class="mapButtons"><button data-plus aria-label="Zoom in">+</button><button data-minus aria-label="Zoom out">&minus;</button><button data-fit>Fit</button></div>'+
  '<span data-slot="gmScale"></span><span hidden data-slot="gmTip"></span><span hidden data-slot="gmInfo"></span><span hidden data-slot="gmLayers"></span></div>'+
  passengerGuide(r)+'</section>'
}

function journeyDescription(r){
 const local=!!r.line,rail=r.group==='Railroad',electric=r.plate==='interurban',op=r.companies[0]
 const end=r.points.length-1,b=paper.board
 const mode=local?city.routes.find(x=>x.line==r.line).mode.toLowerCase():electric?'electric interurban':rail?'passenger train':op==='metro'?'bus':'motor coach'
 const type=rail?mode:mode+(electric||mode==='streetcar'?' line':' route')
 const other=paper.back?paper.r:paper.reverse
 const both=!!other&&(!local||other.line==r.line)
 const point=i=>'<strong>'+paperClaim('point'+i,r.points[i],'Estimated',local?b.method:'Principal terminal.')+'</strong>'
 const direction=both?'both ways between ':other||rail?'one way from ':'from '
 const intro='This '+type+' runs '+direction+point(0)+(both?' and ':' to ')+point(end)+'. '
  const where=local||r.points[0]!=='Dallas'?r.points[0]:op==='swg'?'812 Commerce Street':electric?'Dallas Interurban Building':rail?'Dallas Union Terminal':'the motor coach station'
 const location=op==='bri'?'':paperClaim('where',local?'wait at the curb and signal the operator':where,'Estimated','Boarding instructions for the selected departure.',op==='swg'?['D30']:electric?['D55']:b.refs)
 const boarding=op==='bri'?'To board, confirm stops and times with the station agent. ':local?'To board, '+location+'. ': 'To board, arrive '+(where===r.points[0]?'at the '+(rail||electric?'station':'terminal')+' in ':'at ')+location+' twenty minutes early and confirm '+(rail||electric?'the platform':'the gate')+' with the agent. '
 const sign=local?r.line+' '+(r.inbound?r.points[end]:r.name):r.points[end]
 const identify=op==='bri'?'':rail?'Ask the agent for '+paperClaim('train',r.name)+'.':'Look for <code>'+paperClaim('sign',sign.toUpperCase(),'Extrapolated','Destination display for this direction.')+'</code> on the destination sign.'
 const change=!other?'':both?' <button id="rideWay" class="inkLink">Change direction &rlarr;</button>':' To travel in the other direction, see <button id="rideWay" class="inkLink">'+esc(other.line+' '+String.fromCharCode(183)+' '+other.name)+'</button>.'
 return '<p class="journeyLine">'+intro+boarding+identify+change+branchChoice(r)+'</p>'
}

function branchChoice(r){
 if(+r.line!==22||paper.back)return ''
 const alt=book.find(x=>x.line==23)
 return alt?' Or take <button class="inkLink" id="lakeBranch">'+esc(alt.line+' · '+alt.name)+'</button>.':''
}
function passengerGuide(r){

 const local=!!r.line,rail=r.group==='Railroad',electric=r.plate==='interurban',op=r.companies[0]
 const c=(k,v,why)=>paperClaim(k,v,'Extrapolated',why||'A practical instruction based on the mode of travel. The carrier’s exact rule is unknown.')
 const section=(h,t)=>'<section><h3>'+h+'</h3>'+t+'</section>'
 const b=paper.board,rate=rail?.018:.012
 if(b.operatingRows)return '' // No inferred fares for operating points.
 const prices=b.offsets.map((t,i)=>op==='tmc'?[0,30,45,75][r.points.length===2?i*3:i]:Math.max(5,5*Math.round(t/60*rate*20)))
 const money=cents=>'$'+(cents/100).toFixed(2)
 const price=i=>paperClaim('price-'+Number(paper.back)+'-'+i,money(prices[i]),op==='tmc'?'Estimated':'Extrapolated',op==='tmc'?'Later table 4407 used as a comparison.':'Allow '+(100*rate).toFixed(1)+' cents per running minute, rounded to a nickel. This is a game pricing convention.',op==='tmc'?['D91']:[])
 const fare=local?paperClaim('cash','5¢','Invented','Working flat cash fare.'):price(prices.length-1)
 const quote=local?'':'<details><summary>Fares from '+esc(r.points[0])+'</summary>'+r.points.slice(1,-1).map((t,i)=>'<p>'+esc(t)+' · '+price(i+1)+'</p>').join('')+'Return · '+paperClaim('return-'+Number(paper.back),money(Math.round(prices.at(-1)*.36)*5),'Invented','Two singles less ten percent, rounded to a nickel.')+'</details>'
 return '<div class="columns">'+ section('Tickets & fares',c('buy',local?'Have your change ready for the operator.':'Purchase your ticket at the station window before boarding.')+' '+c('retain',local?'Ask for a transfer when paying your fare.':'Retain the ticket for inspection. Ask the agent about return fares and connections.')+'<p>One way · '+fare+quote+'</p>')+
 (local?section('On the car',c('seat','Keep the aisle clear.')+' '+c('exit','Signal before your stop.')):section('Baggage',c('bag','Carry small bags with you. Present trunks at the baggage counter half an hour early.')+' '+c('check','Inquire about excess charges. Keep your check to claim baggage on arrival.')))+
 (rail?section('Accommodations',(r.name==='Sunbeam'?paperClaim('reserve','Reserve parlor seats in advance.','Estimated','The two editions bracket this trip.',b.refs):c('reserve','Consult the ticket agent for seating and meal arrangements.'))+(/Owl|Texas Zephyr|Gulf Coast/.test(r.name)?paperClaim('sleep',' Ask about sleeping accommodations.','Estimated','Equipment listed for the named train.',b.refs):'')):'')+'</div>'
}
function briSummary(number){
 const motor=number==='11'||number==='12',rocket=number.length===3
 return '<p class="context">'+(rocket?'Texas portion only. ':'')+'Daily · Paired times show arrival then departure. Only the terminal times come from the public schedule. Employee times do not establish boarding. '+
  (motor?'Flag stops are conditional. George and Cullinan have no printed time.':'')+'</p>'
}
const briArchive='https://wx4.org/to/foam/maps/2Charles/002/BRI/'
const bri11=briArchive+'1946-09-08JointTexasDivCRIP-FWDC-BRI_11-Charles.pdf'
const bri12=briArchive+'1947-03-16JointTexasDivCRIP-FWDC-BRI_12-Charles.pdf'
function briLink(url,label){
 return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>'
}
function briEvidence(number){
 const note={
  3:'Fort Worth T&amp;P to Houston. Dallas arrival 4:45 PM, departure 5:00 PM. No. 12 retains this train’s southbound operating times.',
  4:'Houston to Fort Worth T&amp;P. Dallas arrival 1:05 PM, departure 1:10 PM. The employee column gives only 1:05. No. 12 moves Teague arrival two minutes earlier.',
  507:'Fort Worth Union Station to Houston. Dallas arrival 8:50 AM, departure 9:00 AM. No. 12 moves that departure to 9:10 and Houston arrival to 1:15 PM.',
  508:'Houston to Fort Worth Union Station. Dallas arrival 9:00 PM, departure 9:10 PM. Both employee editions show only 9:00 at Dallas.',
  11:'Dallas to Houston. Bardwell is a flag at 1:12 PM. No. 12 changes Flynn from flag to regular and Houston arrival from 6:30 to 6:50 PM.',
  12:'Houston to Dallas. Bardwell at 4:52 PM has no stop symbol. No. 12 adds a flag there, changes Flynn to regular and moves Dallas arrival from 6:30 to 6:50 PM.'
 }[number]
 const extra=number.length===3?' The Minneapolis route is retained. Northern clocks lack support here.':number==='11'||number==='12'?
  ' “Houston motor train” is an Atlas description. No. 11 says “Passenger”, D238 records motor service and No. 12 says “Motor Passenger”. '+briLink(bri11+'#page=4','Special instruction 22, printed p. 7')+' marks George and Cullinan as untimed flags for both trains.':''
 return '<h4>Train '+number+' · '+(Number(number)%2?'southbound':'northbound')+'</h4><p>'+note+extra+'</p>'+
  '<p>Dallas Union Terminal and Houston Union Station anchor the Texas service. The employee tables mark regular (s) and flag (f) stops and Teague arrival and departure (A/L). Plain times alone establish no stop. No passenger time appears at Galveston Freight Yard.</p>'+
  '<p>'+briLink(bri11+'#page=2','No. 11 · September 8, 1946 · PDF 2, printed pp. 2–3')+'<br>'+briLink(bri12+'#page=2','No. 12 · March 16, 1947 · PDF 2')+' took effect 14 days after March 2. It supplies comparison only. Both scans come from the John Charles collection at Wx4.</p>'
}
function paperRoute(route,keepMap=false){
 const [,,day,direction,trip]=route.split('/fact/')[0].split('/')
 const p=paper
 if(p.path===route.split('/fact/')[0]){
  const key=route.split('/fact/')[1]
  if(key)return showFact(key)
  return
 }
 p.path=route.split('/fact/')[0]
 p.schedule=chooseSchedule(p.r,day)
 p.day=p.schedule.day??selectedDay
 p.reverse=returnLine(p.r)
 p.back=!!p.reverse&&direction==='return'
 p.active=p.back?p.reverse:p.r
 p.board=p.schedule[p.back?"return":"out"]??boardFor(p.active,p.day,p.back)
 p.trip=/^\d+$/.test(trip)?trip:undefined
 p.claims.clear()
 const top=p.dialog.scrollTop,old=p.face.querySelector('.timesheet')
 const anchor=old?.currentHour?.()??new Date().getHours()
 const same=old?.dataset.service===p.schedule.key+'-'+p.back
 const position=old&&{x:old.scrollLeft,y:old.scrollTop}
 const mapNode=keepMap&&p.face.querySelector('.paperMap')
 if(!mapNode)p.disposeMap?.()
 paintPaper()
 if(p.inline)website.cards.timetable(p)
 if(mapNode)p.face.querySelector('.paperMap').replaceWith(mapNode)
 else p.disposeMap=mountPaperMap(p)
 p.dialog.scrollTop=top
 if(route.includes('/fact/'))showFact(route.split('/fact/')[1])
 const tripChoice=p.face.querySelector('#rideTrip')
 if(tripChoice)tripChoice.onchange=()=>{
  p.focus='rideTrip'
  navigateAtlas(timetablePath(p)+'/'+tripChoice.value)
 }
 const dayChoice=p.face.querySelector('#rideDay')
 if(dayChoice)dayChoice.onchange=()=>{
  p.focus='rideDay'
  navigateAtlas(timetablePath(p,p.day,dayChoice.value))
 }
 const branch=p.face.querySelector('#lakeBranch')
 if(branch)branch.onclick=()=>navigateAtlas('routes/drt-23/'+p.schedule.key+'/out')
 const way=p.face.querySelector('#rideWay')
 if(way)way.onclick=()=>{
  p.focus='rideWay'
  navigateAtlas('routes/'+p.id+'/'+p.schedule.key+'/'+(p.back?'out':'return'))
 }
 if(p.focus){$('#'+p.focus)?.focus({preventScroll:true});p.focus=null}
 const grid=p.face.querySelector('.timesheet')
 if(!grid)return
 grid.dataset.service=p.schedule.key+'-'+p.back
 alignHours(grid,anchor,same?position:null,p.trip)
 const cols=grid.querySelectorAll('col')
 let prev
 grid.onpointerover=e=>{const cell=e.target.closest('td');if(!cell)return
  prev?.classList.remove('lit');prev=cols[cell.cellIndex];prev.classList.add('lit')}
 grid.onpointerleave=()=>prev?.classList.remove('lit')
}
function targetHour(hours,hour){
 const i=hours.findIndex(h=>h>=hour)
 return i<0?hours.length-1:i
}
// Snap only after horizontal movement. Native snapping on sticky hour
// headers can restore an older column when a vertical gesture ends.
function settleHour(stops,x,width){
 const nearest=stops.reduce((best,n)=>Math.abs(n-x)<Math.abs(best-x)?n:best,stops[0])
 // Wide hours may span several phone screens. Keep interior trips reachable.
 return Math.abs(nearest-x)<=Math.min(90,width/3)?nearest:x
}
function alignHours(grid,hour,position,trip){
 const heads=[...grid.querySelectorAll('[data-hour]')]
 if(!heads.length)return
 const hours=heads.map(h=>+h.dataset.hour)
 let stops=[],lastX=0,width=0,timer
 const settle=()=>{
  clearTimeout(timer)
  if(!grid.isConnected||!stops.length||grid.scrollLeft===lastX)return
  const x=grid.scrollLeft
  lastX=settleHour(stops,x,width-grid.querySelector('th').offsetWidth)
  if(Math.abs(lastX-x)>1)grid.scrollLeft=lastX
 }
 if('onscrollend' in grid)grid.addEventListener('scrollend',settle)
 else grid.addEventListener('scroll',()=>{
  clearTimeout(timer)
  timer=setTimeout(settle,150)
 })
 grid.currentHour=()=>hours[stops.reduce((best,x,i)=>x<=grid.scrollLeft+1?i:best,0)]
 const observer=new ResizeObserver(()=>{
  if(!grid.isConnected||!grid.clientWidth||width===grid.clientWidth)return
  width=grid.clientWidth
  const desired=stops.length?grid.currentHour():hour
  const station=grid.querySelector('th').offsetWidth
  grid.style.setProperty('--station',station+'px')
  stops=heads.map(h=>h.offsetLeft-station)
  const tail=grid.querySelector('.endSpace')
  tail.style.width=(grid.querySelector('table').offsetWidth>grid.clientWidth?
    Math.max(0,grid.clientWidth-station-heads.at(-1).offsetWidth):0)+'px'
  if(position){
   grid.scrollTop=position.y;grid.scrollLeft=position.x;position=null
  }else{
   const chosen=trip!=null&&grid.querySelector('.chosen')
   const index=chosen?targetHour(hours,Math.floor(paper.board.starts[+trip]/3600)):targetHour(hours,desired)
   grid.scrollLeft=stops[index]
  }
  lastX=grid.scrollLeft
  trip=null
 })
 paper.observer?.disconnect()
 paper.observer=observer
 observer.observe(grid)
}
// Each route may supply ordered schedules with unique URL keys, labels,
// applicable days and either a base day or explicit outbound/return boards.
function paperControls(){
 const list=schedulesFor(paper.r)
 if(list.length===1)return esc(list[0].label)+' schedule'
 const days=list.map(o=>'<option value="'+esc(o.key)+'" '+(o.key===(paper.schedule?.key||serviceDays[paper.day])?'selected':'')+'>'+esc(o.label)+' schedule</option>')
 return '<span class="dayChoice"><select class="inkLink" id="rideDay" aria-label="Service day">'+days.join('')+'</select></span>'
}
function timetable(){
 const {board:b,day,back,active:r}=paper
 if(!b)return ''
 if(!b.starts.length)return '<p>No departures this day.</p>'
 const {starts,names,offsets,kind,method,refs}=b
 const tag=day+'-'+Number(back)+'-'
 const hours=[],bands=[]
 starts.forEach((s,i)=>{
  const hr=Math.floor(s/3600)
  if(hours.at(-1)?.hr!==hr)hours.push({hr,count:0})
  hours.at(-1).count++
  if(i){
   const gap=Math.round((s-starts[i-1])/60)
   if(bands.at(-1)?.gap!==gap)bands.push({gap,first:starts[i-1],span:0})
   bands.at(-1).span+=gap
  }
 })
 const fact=(k,v)=>paperClaim(tag+k,v,kind,method,refs)
 const regular=bands.length===1&&starts.length>=3
 const first=fact('first',paperTime(starts[0]))
 const summary=starts.length===1?'Departure '+first:'Last departure '+fact('last',paperTime(starts.at(-1)))
 return (b.operatingRows?briSummary(b.number):"")+'<p class="serviceSummary">'+(regular?'<span>'+fact('freq0','Every '+bands[0].gap+' minutes')+'</span>':'')+'<span>'+summary+'</span></p>'+
 (starts.length>=3&&!regular?'<div class="bands" tabindex="0">'+bands.map((a,i)=>
  '<span style="flex-grow:'+a.span+'">'+fact('band'+i,paperTime(a.first))+'<br>'+fact('freq'+i,'every '+a.gap+' min')+'</span>').join('')+'</div>':'')+
 '<div tabindex="0" role="region" aria-label="Timetable by stop" class="timesheet"><table><colgroup><col>'+starts.map(()=>'<col>').join('')+'</colgroup><thead><tr><th scope="col">'+(paper.active.group==='Railroad'||paper.active.plate==='interurban'?'Station':'Stop')+'</th>'+hours.map(h=>'<th data-hour="'+h.hr+'" colspan="'+h.count+'">'+(b.operatingRows?'No. '+b.number:fact('hr'+h.hr,paperTime(h.hr*3600)))+'</th>').join('')+'</tr></thead><tbody>'+
 names.map((n,i)=>'<tr><th scope="row">'+paperClaim('stop-'+Number(back)+'-'+i,n,b.operatingRows?'Verified':'Estimated',b.operatingRows?method:'Principal calling point in this route order.',refs)+(b.operatingRows?.[i].label?'<span class="terminalTime">'+b.operatingRows[i].label+'</span>':'')+(i===0||i===names.length-1?'<span class="terminalTime">'+(i===0?'Departure time':'Arrival time')+'</span>':'')+'</th>'+starts.map((t,j)=>{
  const row=b.operatingRows?.[i]
  const arrival=row?.arrival!=null?paperClaim(tag+j+'-arr-'+i,paperTime(row.arrival),'Verified',n+' arrival. '+method,refs)+'<br>':''
  const offset=b.byTrip?.[j]?.[i]??offsets[i]
  return '<td class="'+(String(j)===paper.trip?'chosen':'')+'">'+arrival+paperClaim(tag+j+'-'+i,paperTime(t+offset),b.grade?.(j,i)||kind,row?n+' · '+row.label+(row.arrival!=null?' departure':'')+'. '+method:method+' Trip '+(j+1)+' from '+names[0]+' at '+paperTime(t)+' plus '+offset+' seconds to '+n+'.',refs,row?[]:[tag+'first',tag+'hr'+Math.floor(t/3600)])+'</td>'
 }).join('')+'</tr>').join('')+'</tbody></table><i class="endSpace" aria-hidden="true"></i></div>'
}
const paperSources={
 BRI79:'Burlington Route · February–April 1947, corrected February 23 · table 79, p. 31. Public terminal times from the Dallas 1947 weekend transcription.',
 BRI11:'Joint Texas Division and Burlington–Rock Island employee timetable No. 11 · September 8, 1946 · subdivisions 1 and 2.',
 city:'City of Dallas · Thematic Historic Context Statements II, p. 145 · Dallas streetcars under Jim Crow',
 harwood1919:'Dallas Express, July 12, 1919, p. 1 · Harwood–Oak Lawn car',
 D80:'Dallas Express, September 10, 1949, p. 8 · DR&T service changes effective September 12. Later comparison only.',
 D35:'Dallas Transportation Map, May 1942 · boarding directions',
 D78:'DR&T Dallas map, 1953 · downtown boarding key',
 D250:'Dallas Craftsman 35/21, 1946 · DR&T, To Shoppers · two commuter peaks',
 D56:'G. C. Werner, Handbook of Texas · Texas Electric Railway · surviving corridors',
 D121:'Plano Interurban Railway Museum · Myers finding aid · 1943–44 division schedules, not the 1947 timetable',
 D265:'Southern Pacific, June 2, 1946 · equipment and Houston table M',
 D266:'Southern Pacific, July 10, 1947 · Dallas and Houston service',
 D238:'Burlington Route, February–April 1947 · corrected February 23 · tables 76 and 79, pp. 31–36',
 D96:'Missouri Pacific Lines, April 1947 · Texas & Pacific table 24 dated February 23',
 D97:'Dallas Union Terminal, June 1943 · timetable 133, train listings',
 D248:'New York Central, January 19, 1947 · Form 1001, Texas Special connections',
 D286:'Santa Fe, September 29, 1946 · Dallas listings',
 D287:'Santa Fe, April 4, 1948 · Dallas listings',
 D82:'Southwestern Greyhound, June 1947 · tables 16, 20, 22, 28–32 and 47. Later revisions possible.',
 D91:'Russell’s Guide, July 1948 · table 4407, p. 637, effective July 20, 1947',
 D85:'Celina Record, September 6, 1945 · p. 3 bus advertisement',
 D90:'Railroad Commission v. Metro Bus Lines · Jefferson Highway and US 80, 1941–45',
 D92:'Abilene Reporter-News, January 1, 1947 · Dallas cancellations',
 D83:'Santa Fe Trailways, July 1945 · tables 22 and 45',
 D84:'American–Burlington Buslines, winter 1947–48 · table 10',
 D30:'Dallas City Directory 1944–45 · p. 425 Greyhound',
 D55:'City of Dallas · Interurban Building landmark nomination, terminal history'
}
function showFact(key){
 const p=paper
 if(!atlasAudit.on)return
 if(key==='context'&&p.active.plate==='tram')key='where'
 const id=p.id+'/'+key,c=p.claims.get(id)
 if(!c)return
 const sources=c.sources.map(k=>paperSources[k]).filter(Boolean)
 const highlight=p.face.querySelector('[data-fact="'+id+'"]')
 atlasAudit.show({
  title:c.value,kind:c.kind,art:markEvidence(key)+(p.board.operatingRows?briEvidence(p.board.number):''),assessed:c.assessed,
  context:p.active.name+' · '+p.active.companies.map(k=>linesCatalog.carriers[k]).join(' / ')+' · to '+p.active.points.at(-1)+' · '+c.period,
  basis:sources.join('\n')||'No independent record cited for this detail.',
  history:key==='where'&&p.active.plate==='tram'?'Dallas enforced racial segregation on streetcars. Movable signs separated Black passengers from white passengers. '+paperSources.city:'',
  why:c.why||'The Atlas route inventory supplies this label. Its exact usage on this date has not been established.',
  related:c.related.map(k=>p.claims.get(p.id+'/'+k)?.value||k).join(' · '),
  open:c.kind==='Verified'?'Directly supported within the scope described above.':'An effective carrier timetable, tariff or operating order covering this date and direction would help verify this claim.'
 },highlight,()=>navigateAtlas(p.path))
}
// Minutes from the first listed station. Intermediate times are leaving times.
// Explicit arrays may vary by direction. Only nominated cells inherit printed clocks.
const printers={
 drt:['#154a3e','#b17d34'],ter:['#752538','#a77948'],tmc:['#152f52','#c29732'],
 metro:['#333e49','#a95632'],celina:['#57352d','#8f7843'],swg:['#163e82','#87929f'],
 ct:['#a32726','#192e56'],sft:['#183968','#b5252b'],aa:['#243757','#992f24'],
 tp:['#802329','#211f1e'],katy:['#99251e','#161616'],frisco:['#832a24','#242d33'],
 sp:['#8a291c','#de762e'],sf:['#153868','#b42623'],bri:['#242d3d','#a92c21'],fw:['#292b33','#982125']
}
function masthead(r){
 const electric=r.plate==='interurban',op=r.companies[0],b=paper.board
 const [ink,trim]=printers[r.companies[0]],rail=r.group==='Railroad'
 const leaf=paper.face.firstChild
 leaf.style.setProperty('--ink',ink);leaf.style.setProperty('--trim',trim)
 leaf.dataset.print=rail?'rail':r.line?'city':r.plate==='interurban'?'electric':'road'
 return '<header class="mast">'+mastMarks(r)+'<div>'+r.companies.map(c=>c==='bri'?paperClaim('company-bri',linesCatalog.carriers.bri,'Verified','The cover identifies the railroad. Choosing its joint artwork for these three routes is an Atlas editorial decision.',['BRI11']):paperClaim('company-'+c,linesCatalog.carriers[c])).join(' / ')+'<small><span>'+paperClaim('mode',r.line?city.routes.find(x=>x.line==r.line).mode:electric?'Electric interurban':op==='bri'?'Rail':rail?'Passenger train':op==='metro'?'Bus':'Motor coach')+' passenger service</span> &middot; <span>Spring 1947 '+paperControls()+'</span> &middot; <span class="zone">Central Time</span>'+(b.number?' · No. '+paperClaim('trainNo',b.number,op==='bri'?'Verified':'Estimated','Number in the corresponding timetable.',b.refs):'')+'</small></div></header>'
}
let paperMap
function timetablePath(p,day=p.day,key=day===p.day?p.schedule?.key:null){
 return 'routes/'+p.id+'/'+(key||serviceDays[day])+'/'+(p.back?'return':'out')
}
function boardingTerminal(r){
 if(!r.points.includes('Dallas'))return ''
 return r.plate==='interurban'?'Interurban':r.group==='Railroad'?'Union Terminal':r.companies[0]==='swg'?'Greyhound':''
}
function nextTrip(p){
 const i=Math.max(0,p.board.names.indexOf('Dallas'))
 let best
 for(let day=0;day<3;day++){
  const b=boardFor(p.active,day,p.back)
  if(i===b.names.length-1)continue
  b.starts.forEach((s,j)=>{
   const t=(day-p.day)*86400+s+(b.byTrip?.[j]||b.offsets)[i]
   if(t>=gameClock&&(!best||t<best.t))best={day,j,t}
  })
 }
 return best
}
function journeyActions(){
 const p=paper,r=p.active,b=p.board,station=boardingTerminal(r)
 const ix=Math.max(0,b.names.indexOf('Dallas')),outbound=ix<b.names.length-1
 const j=Number(p.trip),valid=Number.isInteger(j)&&j>=0&&j<b.starts.length
 const options=b.starts.map((s,i)=>'<option value="'+i+'" '+(valid&&j===i?'selected':'')+'>'+paperTime(s+(b.byTrip?.[i]||b.offsets)[ix])+'</option>').join('')
 const next=outbound?nextTrip(p):null
 const btn=(action,label)=>'<button data-action="'+action+'">'+esc(label)+'</button>'
 return '<section class="passage"><h3>'+esc(b.names[ix])+(outbound?' · departures':' · arrivals')+'</h3><div class="jumps"><select id="rideTrip" aria-label="Select a trip"><option value="">Choose trip</option>'+options+'</select>'+
 (outbound?(next?btn('next','Next after '+paperTime(gameClock)+' · '+paperDays[next.day].split(',')[0]+' '+paperTime(next.t%86400)):'No later departure this weekend.'):'')+
 (r.line?btn('map','View route on map')+btn('stop','Find boarding location'):['Interurban','Greyhound'].includes(station)?btn('stop','Find '+station):'')+
 '</div>'+(valid?'<p id="chosenTrip" tabindex="-1">Trip '+(j+1)+' · '+esc(b.names[0])+' '+paperTime(b.starts[j])+' → '+esc(b.names.at(-1))+' '+paperTime(b.starts[j]+(b.byTrip?.[j]||b.offsets).at(-1))+'</p>':'')+
 'Choose a departure to follow the journey.</section>'
}
function actOnTrip(action){
 const p=paper,r=p.active,b=p.board
 if(action==='next'){
  const n=nextTrip(p)
  if(n)navigateAtlas(timetablePath(p,n.day)+'/'+n.j)
 }else if(action==='map'||action==='stop'){
  paperMap={line:r.line||pamphletId(r),day:p.day,station:boardingTerminal(r),stop:action==='stop'}
  navigateAtlas('game-map')
 }
}
