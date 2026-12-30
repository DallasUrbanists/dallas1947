const paperDays=['Friday, February 28','Saturday, March 1','Sunday, March 2']
const pamphletId=r=>r.line?'drt-'+r.line:r.companies[0]+'-'+normalize(r.name).replaceAll(' ','-')
let paper,book=[],selectedDay=2,gameClock=43200
function paperClaim(key,value,kind='Estimated',why='',sources=[],related=[]){
 const id=paper.id+'/'+key
 const base=paper.board?.refs||[]
 if(!sources.length&&kind==='Estimated')sources=base
 const record={id,service:pamphletId(paper.active||paper.r),value,kind,why,sources,related,period:paper.r.schedules?paper.schedule.label+' schedule':paperDays[paper.day]+', 1947',assessed:'2026-12-29'}
 paper.claims.set(id,record)
 return paper.notes?'<button class="note '+kind+'" data-fact="'+esc(id)+'" aria-label="'+esc(value)+' · '+kind+'">'+esc(value)+'</button>':esc(value)
}
function paperMotion(close,owner=paper){
 const {face,card,dialog}=owner
 if(!card||!card.getBoundingClientRect().width||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const a=card.getBoundingClientRect(),b=face.getBoundingClientRect()
 const from='translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+a.width/b.width+','+a.height/b.height+')'
 const front=card.cloneNode(true)
 front.inert=true
 front.style.cssText='visibility:visible;position:fixed;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px;pointer-events:none;transform:none'
 dialog.append(front)
 const opts={duration:560,easing:'cubic-bezier(.27,.65,.32,1)',direction:close?'reverse':'normal',fill:'both'}
 front.animate([{transform:'perspective(1600px) rotateY(0)'},{offset:.35,transform:'perspective(1600px) rotateY(90deg)'},{transform:'rotateY(90deg)'}],opts).finished.then(()=>front.remove())
 return face.animate([{transform:from+' rotateY(-90deg)',opacity:0},{offset:.35,transform:from+' rotateY(-90deg)',opacity:1},{transform:'none'}],opts).finished
}
function dismissPaper(){
 if(!paper||paper.closing)return
 const p=paper;p.disposeMap?.();p.observer?.disconnect();p.closing=true;paper=null
 const finish=()=>{p.dialog.close();p.dialog.remove();if(!paper)document.documentElement.style.overflow=p.overflow
 if(p.card&&p.card!==paper?.card){p.card.style.visibility='';if(p.card.isConnected)p.card.querySelector('[data-open]').focus({preventScroll:true})}
 if(paper===p)paper=null}
 const wait=paperMotion(true,p);if(wait)wait.then(finish);else finish()
}
function openPaper(r,card,route){
 const dialog=document.createElement('dialog')
 dialog.className='paperDialog';dialog.setAttribute('aria-labelledby','paperTitle')
 dialog.innerHTML='<div class="fold"><main class="leaf"></main></div>'
 document.body.append(dialog)
 paper={id:pamphletId(r),r,card,dialog,face:dialog.firstChild,day:selectedDay,claims:new Map(),overflow:document.documentElement.style.overflow}
 document.documentElement.style.overflow='hidden'
 dialog.oncancel=e=>{e.preventDefault();navigateAtlas(paper.drawer?paper.path:'routes')}
 dialog.onclick=e=>{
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
  if(fact)return navigateAtlas(paper.path+'/fact/'+fact.dataset.fact.split('/')[1])
  if(e.target.closest('[data-hide]'))return navigateAtlas(paper.path)
  if(e.target===dialog||e.target.closest('[data-close]'))navigateAtlas('routes')}
 paperRoute(route)
 dialog.showModal()
 paperMotion(false)
 if(card)card.style.visibility='hidden'
}
function paintPaper(){
 const {face}=paper,r=paper.active
 face.firstChild.innerHTML='<section class="print"><div role="group" class="paperNav" aria-label="Route navigation"><button type="button" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'+(typeof playNavigation!=='undefined'&&playNavigation?'Back':'View all routes')+'</button><button type="button" data-atlas-route>View on map<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/></svg></button></div>'+masthead(r)+
  '<h1 id="paperTitle">'+paperClaim('name',(r.line?r.line+' · ':'')+r.name)+'</h1>'+
  journeyDescription(r)+boardingSelector(r)+
  timetable()+
  '<div class="paperMap" role="region" aria-label="Route map"><div class="todayMap" aria-hidden="true"></div><div class="compareMap" aria-hidden="true"></div><div class="mapYears" role="group" aria-label="Base map"><button data-era aria-pressed="true">1947</button><button data-era aria-pressed="false">Split</button><button data-era aria-pressed="false"></button></div><div class="mapDivider" tabindex="0" role="slider" aria-label="1947 map on left, modern map on right" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span aria-hidden="true"></span></div><span role="status" class="mapNotice"></span><span class="mapCredit"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> &middot; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></span><svg data-slot="gmCanvas"  tabindex="0" aria-label="Route and stops. Use arrow keys to pan and plus or minus to zoom."></svg>'+
  '<div class="paperLegend"></div><div class="mapButtons"><button data-plus aria-label="Zoom in">+</button><button data-minus aria-label="Zoom out">&minus;</button><button data-fit>Fit</button></div>'+
  '<span data-slot="gmScale"></span><span hidden data-slot="gmTip"></span><span hidden data-slot="gmInfo"></span><span hidden data-slot="gmLayers"></span></div>'+
  passengerGuide(r)+noteTools()+'</section>'
}

// Only the embedded game supplies operating lines. Keep the standalone
// pamphlet and non-operating cards independent of gameplay controls.
function boardingSelector(r){
 if(!r.line&&(['coach','bus'].includes(r.plate)||r.group==='Railroad')&&embedded&&playableLines.length){
  const b=paper.board,k=b.names.indexOf('Dallas'),arrive=k===b.names.length-1
  const times=b.starts.map((t,j)=>t+(b.byTrip?.[j]||b.offsets)[k])
  const selected=paper.trip!=null?Number(paper.trip):Math.max(0,times.findIndex(t=>t>=gameClock))
  return '<div class="startCar"><label for="rideTrip">Dallas '+(arrive?'arrival':'departure')+'</label><select id="rideTrip" aria-label="Select a trip">'+
   times.map((t,j)=>'<option value="'+j+'" '+(selected===j?'selected':'')+'>'+paperTime(t)+'</option>').join('')+
   '</select><button data-action="coach">'+(arrive?'Meet arrival':r.group==='Railroad'?'Meet train':'Meet coach')+'</button></div>'
 }
 const electric=r.plate==='interurban'&&embedded&&playableLines.length
 const line=electric?{stop:paper.back?'Arrive at Interurban Terminal':'Interurban Terminal · to city limit'}:playableLines.find(x=>x.through&&x.line===r.line&&!!x.inbound===!!(r.inbound||r.viaLakewood))
 if(!line)return ''
 const starts=electric&&paper.back?paper.board.starts.map(s=>s+paper.board.offsets.at(-1)):paper.board.starts
 const next=starts.findIndex(t=>t+(line.offset||0)>=gameClock)
 let j=Number(paper.trip)
 if(!Number.isInteger(j)||starts[j]==null)j=Math.max(next,0)
 const options=starts.map((s,i)=>'<option value="'+i+'"'+(i===j?' selected':'')+'>'+paperTime(s+(line.offset||0))+'</option>').join('')
 return '<div class="startCar"><label for="rideTrip">'+esc(line.stop)+'</label><select id="rideTrip" aria-label="Select a trip">'+options+
  '</select>'+(electric?'<button data-action="electric">'+(paper.back?'Meet arrival':'Meet car')+'</button>':'<button data-action="local">Meet '+(+line.line>=19?'bus ':'car ')+esc(line.line)+'</button>')+'</div>'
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
const serviceDays=['friday','saturday','sunday']
const partnerPairs=[[1,6],[2,16],[3,4],[5,15],[10,12],[11,14],[20,22]]
// Provisional pairings shared by the pamphlets and operating compiler.
const throughEnds={7:8,8:7,19:30,30:19}
const pendingEnds={21:'Westmount',26:'an unclear Lake pairing',28:'Singleton',31:'Moore',33:'Meadow'}
const twoWaySigns=[9,13,17,18,24,25,27,29,32,34,35]
function passengerLine(r){
 const mate=throughEnds[r.line]
 if(!mate)return r
 return {...r,points:[city.routes.find(x=>x.line==mate).to,r.points.at(-1)]}
}
function returnLine(r){
 if(!r.line)return !r.name.startsWith('Fast Mail')&&{...r,points:[...r.points].reverse()}
 if(r.circular)return null
 const id=+r.line
 if(twoWaySigns.includes(id)||pendingEnds[id])return {...r,inbound:true,points:[...r.points].reverse()}
 const n=throughEnds[id]||(id===23?22:partnerPairs.find(pair=>pair.includes(id))?.find(x=>x!==id))
 const mate=book.find(s=>s.line==n)
 if(id===23&&mate)return {...mate,viaLakewood:true,points:[...r.points].reverse()}
 return mate
}
function localLeg(id,day,inbound){
 const m=city.routes.find(x=>x.line==id),d=m.days[day]
 const names=[m.from,...m.calls.map(s=>s.name),m.to]
 const offsets=[0,...d.calls,d.duration]
 if(!inbound)return {names,offsets,starts:d.starts}
 return {names:names.reverse(),offsets:offsets.reverse().map(t=>d.duration-t),starts:d.starts}
}
function localBoard(r,day){
 const id=+r.line,other=throughEnds[id]
 const leg=localLeg(r.viaLakewood?23:id,day,r.inbound||r.viaLakewood)
 const refs=['D35','D250']
 let method='Modeled dispatch times and running times. Minute displays truncate seconds.'
 if(other){
  const first=localLeg(other,day,true)
  const joint=id===7||id===8?'Commerce & Akard':'Elm & Akard'
  const i=first.names.indexOf(joint),j=leg.names.indexOf(joint)
  if(i<0||j<0)throw Error('Missing passenger interchange: '+joint)
  const shift=first.offsets[i]-leg.offsets[j]
  leg.names=first.names.slice(0,i).concat(leg.names.slice(j))
  leg.offsets=first.offsets.slice(0,i).concat(leg.offsets.slice(j).map(t=>shift+t))
  method='Provisional through service via '+joint+'. Reverse the opposite branch to the shared stop, then use outbound running times. Departure slots are reused at the outer terminal.'
  if(id===7||id===8){
   refs.push('harwood1919')
   method+=' Harwood and Oak Lawn were paired in 1919. Different pairings appear in 1949. March 1947 is unresolved.'
  }else method+=' Abrams and Marsalis are grouped in 1949. Their pairing and March operation are estimates.'
 }else if(r.viaLakewood){
  method='Estimated Beckley return via Lakewood. Reverses Lakewood stop order and running intervals using its dispatch slots. The exact branch working is unknown.'
 }else if(r.inbound){
  method='Estimated reverse trip using the same daily dispatch slots and reversed running intervals. One-way streets and terminal turns may differ.'
 }
 if(pendingEnds[id])method+=' The 1949 notice suggests '+pendingEnds[id]+'. Use a downtown return pending evidence of a 1947 partner.'
 if([7,8,19,20,22,23,27,30].includes(id)||pendingEnds[id])refs.push('D80')
 const adjusted=city.carBoards?.[id+(r.inbound||r.viaLakewood?'R':'')]
 if(id===34&&r.inbound&&city.vickeryReturns){
  leg.starts=city.vickeryReturns[day]
  method+=' Departures from Lamar are staggered against Capitol on the shared wires.'
 }
 if(adjusted){
  leg.offsets=adjusted
  method+=' Includes modeled dwell, acceleration, braking and curve allowances.'
 }
 return {...leg,method,kind:'Extrapolated',refs}
}
// Central time. Public terminal pairs from D238 as transcribed in weekend.json.
// The other rows retain only s/f and Teague A/L from employee No. 11, PDF 2.
const briRuns={
 3:'Fort Worth 1600|Dallas 1645/1700|Waxahachie s1739|Corsicana s1810|Teague 1840/1841|Houston 2100',
 4:'Houston 0900|Teague 1117/1118|Corsicana s1151|Waxahachie s1219|Dallas 1305/1310|Fort Worth 1355',
 507:'Fort Worth 0800|Dallas 0850/0900|Waxahachie s0939|Corsicana s1010|Teague 1040/1041|Houston 1305',
 508:'Houston 1700|Teague 1916/1917|Corsicana s1948|Waxahachie s2016|Dallas 2100/2110|Fort Worth 2155',
 11:'Dallas 1201|Waxahachie s1256|Bardwell f1312|Onion Creek f1319|Emhouse f1325|Corsicana s1338|Navarro f1348|Streetman s1401|Kirvin f1410|Teague 1421/1430|Freestone f1438|Donie f1445|Newby s1458|Concord f1511|Flynn f1524|Normangee s1538|North Zulch s1548|Iola s1607|Singleton s1621|Shiro s1631|Richards s1643|Dacus f1651|Dobbin f1659|Tomball s1735|Houston 1830',
 12:'Houston 1201|Tomball s1248|Dobbin f1313|Dacus f1321|Richards s1330|Shiro s1339|Singleton s1346|Iola s1359|North Zulch s1412|Normangee s1422|Flynn f1432|Concord f1442|Newby s1458|Donie f1508|Freestone f1515|Teague 1523/1533|Kirvin f1546|Streetman s1558|Navarro f1609|Corsicana s1625|Emhouse f1636|Onion Creek f1643|Waxahachie s1707|Dallas 1830'
}
function briBoard(number){
 const seconds=t=>3600*Number(t.slice(0,2))+60*Number(t.slice(2))
 const rows=briRuns[number].split('|').map(entry=>{
  const [,name,sign,time]=entry.match(/^(.+) ([sf]?)([0-9/]+)$/)
  const clocks=time.split('/').map(seconds)
  const label=sign==='s'?'Regular · employee':sign==='f'?'Flag · employee':name==='Teague'?'Division · employee':name==='Dallas'?'Union Terminal':name==='Houston'?'Union Station':number.length===3?'Union Station':'T&P station'
  return {name,label,arrival:clocks.length===2?clocks[0]:null,time:clocks.at(-1)}
 })
 const start=rows[0].time
 return {number,operatingRows:rows,names:rows.map(row=>row.name),starts:[start],offsets:rows.map(row=>row.time-start),
  kind:'Verified',refs:['BRI79','BRI11'],method:'Daily Texas service. Public terminal clocks follow the project transcription of table 79. Employee rows show operating times only. Actual operation and boarding on this date remain unconfirmed.'}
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
function boardFor(r,day,back){
 if(r.line)return localBoard(r,day)
 if(r.companies[0]==='bri')return briBoard(r.trains[+back])
 return corridor(r,day,back)
}
function paperRoute(route){
 const [,,day,direction,trip]=route.split('/fact/')[0].split('/')
 const p=paper
 if(p.path===route.split('/fact/')[0]){
  const key=route.split('/fact/')[1]
  if(key)return showFact(key)
  return hideFact()
 }
 hideFact()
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
 if(route.includes('/fact/'))p.notes=true
 p.disposeMap?.()
 paintPaper()
 p.disposeMap=mountPaperMap(p)
 p.dialog.scrollTop=top
 

 const notes=p.face.querySelector('#annotationMode')
 notes.onchange=()=>{p.notes=notes.checked;p.focus='annotationMode';p.path=null;paperRoute(route.split('/fact/')[0])}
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
const ordinarySchedules=serviceDays.map((key,day)=>({key,day,label:paperDays[day].split(',')[0]}))
function schedulesFor(r){return r.schedules?.length?r.schedules:ordinarySchedules}
function chooseSchedule(r,key){
 const list=schedulesFor(r)
 return list.find(o=>o.key===key)||list.find(o=>o.days?.includes(key||serviceDays[selectedDay]))||list.find(o=>o.day===selectedDay)||list[0]
}
function paperControls(){
 const list=schedulesFor(paper.r)
 if(list.length===1)return esc(list[0].label)+' schedule'
 const days=list.map(o=>'<option value="'+esc(o.key)+'" '+(o.key===(paper.schedule?.key||serviceDays[paper.day])?'selected':'')+'>'+esc(o.label)+' schedule</option>')
 return '<span class="dayChoice"><select class="inkLink" id="rideDay" aria-label="Service day">'+days.join('')+'</select></span>'
}
function paperTime(s){
 const h=Math.floor(s/3600)%24
 return (h%12||12)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+(h<12?' AM':' PM')+(s>=86400?' +'+Math.floor(s/86400):'')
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
function noteTools(){
 return '<div class="annotationTools"><label><input type="checkbox" id="annotationMode" '+(paper.notes?'checked':'')+'> Show inline annotations</label>'+
 (paper.notes?'<div class="legend">'+['Verified','Estimated','Extrapolated','Invented'].map((k,i)=>'<span class="'+k+'">'+k+' · '+['direct record','service clues','comparison','game choice'][i]+'</span>').join('')+'</div>':'')+'</div>'
}
function hideFact(){
 const p=paper
 if(!p.drawer)return
 p.drawer.remove();p.drawer=null;p.face.firstChild.inert=false
 p.highlight?.removeAttribute('aria-current');p.highlight?.focus({preventScroll:true})
}
function showFact(key){
 const p=paper
 if(key==='context'&&p.active.plate==='tram')key='where'
 const id=p.id+'/'+key,c=p.claims.get(id)
 if(!c)return
 if(!p.drawer){
  p.drawer=document.createElement('aside');p.drawer.className='proof';p.face.append(p.drawer)
 }
 p.highlight?.removeAttribute('aria-current')
 p.highlight=p.face.querySelector('[data-fact="'+id+'"]')
 p.highlight?.setAttribute('aria-current','true')
 const sources=c.sources.map(k=>paperSources[k]).filter(Boolean)
 const narrow=window.matchMedia('(max-width:740px)').matches
 p.face.firstChild.inert=narrow
 const d=p.drawer
 d.setAttribute('role',narrow?'dialog':'complementary');d.setAttribute('aria-label','Evidence and rationale')
 d.innerHTML='<button data-hide>Close notes ×</button><h2>Evidence & rationale</h2><b class="'+c.kind+'">'+c.kind+'</b><h3>'+esc(c.value)+'</h3>'+
 '<p>'+esc(p.active.name)+' · '+esc(p.active.companies.map(k=>linesCatalog.carriers[k]).join(' / '))+' · to '+esc(p.active.points.at(-1))+' · '+esc(c.period)+'</p>'+
 markEvidence(key)+(p.board.operatingRows?briEvidence(p.board.number):'')+'<h4>What we know</h4>'+(sources.length?sources.map(s=>'<p>'+esc(s)+'</p>').join(''):'No independent record cited for this detail.')+
 (key==='where'&&p.active.plate==='tram'?'<h4>Historical context</h4><strong class="Verified">Verified</strong><p>Dallas enforced racial segregation on streetcars. Movable signs separated Black passengers from white passengers.</p><p>'+esc(paperSources.city)+'</p>':'')+
 '<h4>Why this value</h4>'+esc(c.why||'The Atlas route inventory supplies this label. Its exact usage on this date has not been established.')+
 (c.related.length?'<h4>Related assumptions</h4>'+c.related.map(k=>esc(p.claims.get(p.id+'/'+k)?.value||k)).join(' · '):'')+
 '<h4>What would verify this?</h4>'+(c.kind==='Verified'?'Directly supported within the scope described above.':'An effective carrier timetable, tariff or operating order covering this date and direction.')+
 '<p>Assessed '+c.assessed+'</p>'
 d.scrollTop=0
 d.firstChild.focus({preventScroll:true})
}
// Minutes from the first listed station. Intermediate times are leaving times.
// Explicit arrays may vary by direction. Only nominated cells inherit printed clocks.
const corridorPlans={
 'Denison line':[360,390,[13,4,10,18,13,17,31,19,15,19,26],60,16],
 'Waco line':[345,360,[8,5,4,18,47,24,22,18,31,40,38],60,16],
 'Fort Worth local':[330,335,[30,16,29],30,34],
 'Fort Worth express':[345,345,[60],40,26],
 'Jefferson Highway · plant service':[[330,390,810,870,1290],[430,490,930,990,1410],[45]],
 'Sherman via Celina':[[330,570,870,1110],[360,630,915,1140],[95,85]],
 'Fort Worth':[[220,360,435,675,735,900,1080,1140,1420],[78,300,497,791,798,1027,1046,1305],[55]],
 'Greenville via Garland':[[435,630,900,1140,1410],[160,545,676,979,1374],[30,21,60]],
 'Memphis via Texarkana':[[435,630,900,1140,1410],[60,435,630,1050,1185],[122,225,280,300]],
 'Oklahoma City via Denton':[[240,480,780,1080],[315,600,900,1180],[60,69,95,85,65,40]],
 'Tulsa via Sherman':[[345,630,1170],[340,680,1090],[25,18,21,59,24,320]],
 'McAlester':[[450,885,1425],[310,670,1080],[25,18,23,59,24,38,64,95]],
 'El Paso via Ranger':[[355,900],[445,1020],[55,55,45,87,21,25,98,69,160,73,36,127,145,205]],
 'Abilene via Breckenridge':[[420,795],[390,870],[55,55,45,92,48,70]],
 'San Antonio via Austin':[[360,600,960,1350],[350,630,910,1290],[53,18,22,17,25,37,36,72,21,65,21,33,50,32,54]],
 'Houston via Waco':[[380,810,1330],[360,830,1320],[115,61,45,53,20,42,12,42,36,23,76]],
 'Corpus Christi through service':[[360,1100],[440,1160],[165,185,142,52,60,57,54,43,18]],
 'Houston express':[[50,280,410,580,710,840,1020,1185,1320],[60,300,430,590,730,850,1030,1200,1330],[375]],
 'Golden Gate Limited':[480,540,[1190,1570]],
 'Pacific Coast Limited':[1120,1050,[1220,1590]],
 'Sherman–Houston connection':[[375,840],[340,810],[64,28,20,30,402]],
 'Oklahoma City connection':[[420,990],[415,1000],[60,415]],
 'El Paso via Fort Worth':[470,545,[60,280,190,540]],
 'St. Louis connection':[500,980,[1170]],
 'Texas Sunshine Special':[880,915,[525,245,93,36,70,191,45],0,1,[60,191,70,36,93,245,525]],
 'California Sunshine Special':[840,990,[45,230,58,126,465]],
 'The Texan':[900,1020,[458,230,95,35,157,40],0,1,[60,157,35,95,230,458]],
 'The Southerner':[300,720,[520,245,82,35,190,50,245,190,525]],
 'Fast Mail · No. 4':[1215,0,[90,136,83,45,112]],
 'New Orleans connection':[655,442,[300,230,75,42,203,45]],
 'Texas Special':[1050,600,[295,475,142,83,121,54,94,106],0,1,[106,94,54,121,80,145,455,295]],
 'Bluebonnet':[1260,1080,[335,500,140,100,140,62,105,123]],
 'Oil Field Special':[1330,1290,[170,370]],
 'Katy Limited':[990,1190,[213,160,188,125,92,132,59,96,111]],
 'Katy Flyer':[1120,1200,[225,185,200,125,100,145,190,245,95]],
 Sunbeam:[1020,1005,[265],0,1,[265],'14/13'],
 Hustler:[490,480,[55,154,12,134],0,1,[130,12,152,56],'16/15'],
 Owl:[1410,1410,[62,37,60,100,16,46,99],0,1,[110,49,14,106,64,39,63],'18/17'],
 'Beaumont mixed train':[1200,1160,[95,100,130,135,166,80,59]],
 'Paris line':[525,960,[46,17,38,39,30,50],0,1,null,'67/68'],
 'Fort Worth connection':[1290,375,[105],0,1,[105]],
 'Texas Zephyr':[840,900,[50,146,146,157,340,75,112],0,1,[105,80,339,160,150,146,65],'2/1'],
 'Gulf Coast Special':[1275,105,[50,181,177,200,413,99,128],0,1,[121,85,395,181,165,163,60],'8/7']
}
// Project the employee sheet onto the existing physical route. Only the
// modeled continuation north of Fort Worth falls outside its Texas rows.
function briCorridor(r,back){
 const board=briBoard(r.trains[+back]),names=r.points
 const times=names.map(name=>board.operatingRows.find(row=>row.name===name)?.time)
 if(r.name==='Twin Star Rocket'){
  const i=names.indexOf('Fort Worth')
  if(back)[560,173,200,254,273,30].forEach((m,j)=>times[i+j+1]=times[i+j]+60*m)
  else [554,164,201,244,277,30].forEach((m,j)=>times[i-j-1]=times[i-j]-60*m)
 }
 if(!times.every(Number.isFinite))throw Error('Missing BRI stop for '+r.name)
 const start=times[0],offsets=times.map(t=>t-start)
 return {names,starts:[(start+86400)%86400],offsets,byTrip:[offsets]}
}
function corridor(r,day,back){
 if(r.companies[0]==='bri')return briCorridor(r,back)
 const n=r.name,k=r.companies[0],dir=+back
 const [out,rev,legs,gap,count=1,incoming,numbers]=corridorPlans[n]
 const seq=dir?rev:out
 const mins=Array.isArray(seq)?seq:Array.from({length:count},(_,i)=>seq+(gap||0)*i)
 const offsets=[0]
 for(const m of dir?incoming||[...legs].reverse():legs)offsets.push(offsets.at(-1)+60*m)
 const refs={ter:['D56','D121'],tmc:['D91'],metro:['D90'],celina:['D85'],swg:['D82'],ct:['D92','D82'],sft:['D83'],aa:['D84'],tp:['D96','D97'],katy:n==='Texas Special'?['D248']:['D97'],frisco:['D97'],sp:n.startsWith('Beaumont')?['D97']:['D265','D266'],sf:['D286','D287'],fw:['D238']}[k]
 const direct={'Texas Zephyr':[[0,1],[6,7]],'Gulf Coast Special':[[0,1],[6]]}[n]?.[dir]||[]
 const compare={Sunbeam:[0,1],Hustler:[0,4],Owl:[0,7],'Paris line':dir?[]:[0,1,2,6],'Fort Worth connection':dir?[1]:[0],'California Sunshine Special':dir?[]:[0,1],'Texas Special':dir?[4,5,8]:[0,3],'Texas Sunshine Special':dir?[0,1]:[6,7],'The Texan':dir?[0,1]:[5,6],'Fast Mail · No. 4':[0,1,2],'Gulf Coast Special':dir?[7]:[]}[n]||[]
 const grade=(j,i)=>direct.includes(i)?'Verified':compare.includes(i)||n==='Fort Worth'||(n==='Houston express'&&!dir)||(n==='Greenville via Garland')||(n==='Memphis via Texarkana'&&[0,1,4].includes(i))||(n==='Sherman via Celina'&&!dir&&!i&&[0,3].includes(j))?'Estimated':!i?'Invented':'Extrapolated'
 const byTrip=mins.map((m,j)=>{
  const row=offsets.slice()
  if(n==='Fort Worth'&&!dir&&!j)row[1]=3000
  if(n==='Houston express'&&!dir)row[1]=[340,381,372,385,400,373,362,355,360][j]*60
  if(n==='Greenville via Garland'&&dir)return [0,60,81,111].map(v=>v*60)
  if(n==='Memphis via Texarkana'){
   const total=(dir?[1030,1049,1079,1046,1042]:[1027,1062,1043,1043,1028])[j]
   const g=[122,122,122,122,120][j]
   const near=dir?[948,939,970,935,920][j]:g
   return (dir?[0,Math.round(near*.37),Math.round(near*.72),near,total]:[0,g,g+227,g+510,total]).map(t=>t*60)
  }
  return row
 })
 return {names:r.points,starts:mins.map(m=>60*m),offsets,byTrip,grade,kind:direct.includes(0)||compare.includes(0)?'Estimated':'Extrapolated',refs,number:numbers?.split('/')[dir],
 method:(n==='Gulf Coast Special'&&dir?'Table 76 gives 9:15 PM, table R 9:10 PM. The detailed table takes precedence. ':'')+'Daily pattern. Printed anchors are retained where identified. Other calls use route-specific travel allowances between listed towns, including station time. Unconfirmed departures use a working passenger service pattern.'}
}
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
let paperMap,playableLines=[]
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
 const local=playableLines.find(x=>String(x.line)===r.line)
 const options=b.starts.map((s,i)=>'<option value="'+i+'" '+(valid&&j===i?'selected':'')+'>'+paperTime(s+(b.byTrip?.[i]||b.offsets)[ix])+'</option>').join('')
 const next=outbound?nextTrip(p):null
 const when=valid?b.starts[j]+(b.byTrip?.[j]||b.offsets)[ix]:0
 const tripDay=p.day+Math.floor((when-600)/86400)
 const btn=(action,label)=>'<button data-action="'+action+'">'+esc(label)+'</button>'
 return '<section class="passage"><h3>'+esc(b.names[ix])+(outbound?' · departures':' · arrivals')+'</h3><div class="jumps"><select id="rideTrip" aria-label="Select a trip"><option value="">Choose trip</option>'+options+'</select>'+
 (outbound?(next?btn('next','Next after '+paperTime(gameClock)+' · '+paperDays[next.day].split(',')[0]+' '+paperTime(next.t%86400)):'No later departure this weekend.'):'')+
 (r.line?btn('map','View route on map')+btn('stop','Find boarding location'):['Interurban','Greyhound'].includes(station)?btn('stop','Find '+station):'')+
 (embedded&&local?btn('local',local.through&&valid?'Meet '+paperTime(when)+' at '+local.stop:'Meet next vehicle at '+local.stop):'')+
 (embedded&&station?btn('terminal','Visit '+station)+(valid&&tripDay>=0&&tripDay<=2?btn('meet','Start 10 minutes before '+paperTime(when)):''):'')+
 '</div>'+(valid?'<p id="chosenTrip" tabindex="-1">Trip '+(j+1)+' · '+esc(b.names[0])+' '+paperTime(b.starts[j])+' → '+esc(b.names.at(-1))+' '+paperTime(b.starts[j]+(b.byTrip?.[j]||b.offsets).at(-1))+'</p>':'')+
 (embedded?(local?.through?'Board at the starting platform or select an intermediate stop on the map.':local?'Downtown boarding uses the next playable car at the indicated stop. Its clock differs from the full route.':station?'Station visit only. Boarding this service is unavailable.':'This journey is outside the playable service.'):'Open the game to visit available terminals.')+'</section>'
}
function actOnTrip(action){
 const p=paper,r=p.active,b=p.board
 if(action==='next'){
  const n=nextTrip(p)
  if(n)navigateAtlas(timetablePath(p,n.day)+'/'+n.j)
 }else if(action==='map'||action==='stop'){
  paperMap={line:r.line||pamphletId(r),day:p.day,station:boardingTerminal(r),stop:action==='stop'}
  navigateAtlas('game-map')
 }else if(embedded){
  const i=b.names.indexOf('Dallas'),j=Number(p.face.querySelector('#rideTrip')?.value??p.trip)
  if(action==='coach'&&b.starts[j]!=null){
   window.parent.postMessage({type:'coach',id:p.id,day:p.day,back:p.back,trip:j},'*')
   return
  }
  if(action==='electric'&&r.plate==='interurban'&&b.starts[j]!=null){
   window.parent.postMessage({type:'electric',south:r.name==='Waco line',day:p.day,back:p.back,trip:j},'*')
   return
  }
  const car=playableLines.find(x=>x.line===r.line&&x.through&&!!x.inbound===!!(r.inbound||r.viaLakewood))
  const t=action==='local'&&car&&b.starts[j]!=null?b.starts[j]+(car.offset||0)-10:action==='meet'?b.starts[j]+(b.byTrip?.[j]||b.offsets)[i]-600:gameClock
  window.parent.postMessage({type:'passenger',inbound:!!(r.inbound||r.viaLakewood),day:Math.min(2,p.day+Math.floor(t/86400)),seconds:(t+86400)%86400,line:r.line,terminal:boardingTerminal(r)},'*')
 }
}
