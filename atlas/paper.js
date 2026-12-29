const paperDays=['Friday, February 28','Saturday, March 1','Sunday, March 2']
const pamphletId=r=>r.line?'drt-'+r.line:r.companies[0]+'-'+normalize(r.name).replaceAll(' ','-')
let paper,book=[],selectedDay=2,gameClock=43200
function paperClaim(key,value,kind='Estimated',why='',sources=[],related=[]){
 const id=paper.id+'/'+key
 const record={id,service:paper.id,value,kind,why,sources,related,period:paperDays[paper.day]+', 1947',assessed:'2026-12-29'}
 paper.claims.set(id,record)
 return paper.notes?'<button class="note '+kind+'" data-fact="'+esc(id)+'" aria-label="'+esc(value)+' · '+kind+'">'+esc(value)+'</button>':esc(value)
}
function paperMotion(close){
 const {face,card,dialog}=paper
 if(!card||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const a=card.getBoundingClientRect(),b=face.getBoundingClientRect()
 const from='translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+a.width/b.width+','+a.height/b.height+')'
 const front=card.cloneNode(true)
 front.inert=true
 front.style.cssText='position:fixed;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px;pointer-events:none;transform:none'
 dialog.append(front)
 const opts={duration:560,easing:'cubic-bezier(.27,.65,.32,1)',direction:close?'reverse':'normal',fill:'both'}
 front.animate([{transform:'perspective(1600px) rotateY(0)'},{offset:.35,transform:'perspective(1600px) rotateY(90deg)'},{transform:'rotateY(90deg)'}],opts).finished.then(()=>front.remove())
 return face.animate([{transform:from+' rotateY(-90deg)',opacity:0},{offset:.35,transform:from+' rotateY(-90deg)',opacity:1},{transform:'none'}],opts).finished
}
function dismissPaper(){
 if(!paper||paper.closing)return
 const p=paper;p.closing=true
 const finish=()=>{p.dialog.close();p.dialog.remove();document.documentElement.style.overflow=p.overflow
 if(p.card){p.card.style.visibility='';p.card.querySelector('[data-open]').focus({preventScroll:true})}
 if(paper===p)paper=null}
 const wait=paperMotion(true);if(wait)wait.then(finish);else finish()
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
  const fact=e.target.closest('[data-fact]')
  if(fact)return navigateAtlas(paper.path+'/fact/'+fact.dataset.fact.split('/')[1])
  if(e.target.closest('[data-hide]'))return navigateAtlas(paper.path)
  if(e.target===dialog||e.target.closest('[data-close]'))navigateAtlas('routes')}
 paperRoute(route)
 dialog.showModal()
 paperMotion(false)
 if(card)card.style.visibility='hidden'
}
function paperRoute(route){
 const {face}=paper,r=paper.active
 face.firstChild.style.setProperty('--ink',({ter:'#702134',sp:'#78321b'})[r.companies[0]]||'#17493e')
 face.firstChild.innerHTML='<div class="paperTools">'+paperControls()+'<button data-close>Close ×</button></div><section class="print"><header>'+r.companies.map(c=>paperClaim('company-'+c,linesCatalog.carriers[c])).join(' / ')+'</header><h1 id="paperTitle">'+paperClaim('name',(r.line?r.line+' · ':'')+r.name)+'</h1><p>'+r.points.map((s,i)=>paperClaim('point'+i,s)).join(' — ')+'</p>'+passengerGuide(r)+timetable()+noteTools()+'<footer>Dallas 1947 · Reconstructed passenger guide</footer></section>'
}

function passengerGuide(r){
 if(!['drt-1','ter-denison-line','sp-sunbeam'].includes(pamphletId(r)))return ''
 const local=!!r.line,rail=r.group==='Railroad',electric=r.plate==='interurban',op=r.companies[0]
 const c=(k,v,why)=>paperClaim(k,v,'Extrapolated',why||'A practical instruction based on the mode of travel. The carrier’s exact rule is unknown.')
 const section=(h,t)=>'<section><h3>'+h+'</h3>'+t+'</section>'
 const fare=local?'5¢':electric?'$1.65':'$5.00'
 const where=local?r.points[0]:electric?'Dallas Interurban Building':rail?'Dallas Union Terminal':'the motor coach station'
 return '<div class="issue">'+paperClaim('date',paperDays[paper.day]+', 1947','Verified','Calendar date of this edition.')+' • '+paperClaim('mode',r.line?city.routes.find(x=>x.line==r.line).mode:electric?'Electric interurban':rail?'Passenger train':'Motor coach')+'</div><div class="columns">'+
 section('Tickets & fares',c('buy',local?'Have your change ready for the operator.':'Purchase your ticket at the station window before boarding.')+' '+c('retain',local?'Ask for a transfer when paying your fare.':'Retain the ticket for inspection. Ask the agent about return fares and connections.')+'<p>One way · '+paperClaim('fare',fare,'Invented','Illustrative cash fare for this journey.')+'</p>')+
 section('Where to board',paperClaim('where',where)+' · '+c('early',local?'Wait at the curb and signal the operator.':'Allow twenty minutes before departure. Confirm your boarding point with the agent.')+' '+(rail?c('train','Ask for the '+r.name+'.'):c('sign','Look for '+(local?r.line+' '+r.name:r.points.at(-1)).toUpperCase()+' on the destination sign.')))+
 (local?section('On the car',c('seat','Keep the aisle clear.')+' '+c('exit','Signal before your stop.')):section('Baggage',c('bag','Carry small bags with you. Present trunks at the baggage counter half an hour early.')+' '+c('check','Inquire about excess charges. Keep your check to claim baggage on arrival.')))+
 (rail?section('Accommodations',paperClaim('reserve','Reserve parlor seats in advance.','Estimated','The June 1946 and July 1947 Southern Pacific schedules bracket this trip.')):'')+'</div>'+
 (r.plate==='tram'?'<aside class="context">Historical context · '+paperClaim('context','Dallas enforced racial segregation on streetcars. Movable signs separated Black passengers from white passengers.','Verified','City of Dallas, Thematic Historic Context Statements, vol. II, p. 145.',['city'])+'</aside>':'')
}
const serviceDays=['friday','saturday','sunday']
const partnerPairs=[[1,6],[2,16],[3,4],[5,15],[10,12],[11,14],[20,22]]
function returnLine(r){
 if(!r.line)return !r.name.startsWith('Fast Mail')&&{...r,points:[...r.points].reverse()}
 const n=partnerPairs.find(pair=>pair.includes(+r.line))?.find(id=>id!=r.line)
 return book.find(s=>n&&s.line==n)
}
function boardFor(r,day,back){
 if(r.line){
  const model=city.routes.find(x=>x.line===r.line),b=model.days[day]
  return {names:[model.from,...model.calls.map(s=>s.name),model.to],starts:b.starts,offsets:[0,...b.calls,b.duration],method:'The local operating model uses the day’s dispatch list, route distance and stop dwell. Minute displays truncate seconds.',kind:'Extrapolated',refs:['D35','D78','D250']}
 }
 return corridor(r,day,back)
}
function corridor(r,day,back){
 const sun=r.name==='Sunbeam'
 if(!sun&&r.name!=='Denison line')return null
 return {names:r.points,starts:sun?[(back?1005:1020)*60]:Array.from({length:16},(_,i)=>(360+i*60)*60),offsets:(sun?[0,265]:back?[0,26,45,60,79,110,127,140,158,185]:[0,27,45,58,75,106,125,140,159,185]).map(m=>m*60),kind:sun?'Estimated':'Invented',method:sun?'Southern Pacific editions on both sides of March agree.':'An hourly pattern from 6 AM, allowing 185 minutes end to end.',refs:sun?['D265','D266']:['D56','D121']}
}
function paperRoute(route){
 const [,,day,direction,trip]=route.split('/')
 const p=paper
 if(p.path===route.split('/fact/')[0]){
  const key=route.split('/fact/')[1]
  if(key)return showFact(key)
  return hideFact()
 }
 hideFact()
 p.path=route.split('/fact/')[0]
 p.day=serviceDays.includes(day)?serviceDays.indexOf(day):selectedDay
 p.reverse=returnLine(p.r)
 p.back=!!p.reverse&&direction==='return'
 p.active=p.back?p.reverse:p.r
 p.board=boardFor(p.active,p.day,p.back)
 p.trip=trip
 p.claims.clear()
 const top=p.face.firstChild.scrollTop,old=p.face.querySelector('.timesheet')
 if(route.includes('/fact/'))p.notes=true
 paintPaper()
 p.face.firstChild.scrollTop=top
 const fresh=p.face.querySelector('.timesheet')
 if(old&&fresh){fresh.scrollTop=old.scrollTop;fresh.scrollLeft=old.scrollLeft}
 const notes=p.face.querySelector('#annotationMode')
 notes.onchange=()=>{p.notes=notes.checked;p.focus='annotationMode';p.path=null;paperRoute(route.split('/fact/')[0])}
 if(route.includes('/fact/'))showFact(route.split('/fact/')[1])
 p.face.querySelectorAll('select').forEach(el=>el.onchange=()=>{
  p.focus=el.id
  navigateAtlas('routes/'+p.id+'/'+$('#rideDay').value+'/'+$('#rideWay').value)
 })
 if(p.focus){$('#'+p.focus)?.focus({preventScroll:true});p.focus=null}
 const grid=p.face.querySelector('.timesheet')
 if(!grid)return
 const cols=grid.querySelectorAll('col')
 let prev
 grid.onpointerover=e=>{const cell=e.target.closest('td');if(!cell)return
  prev?.classList.remove('lit');prev=cols[cell.cellIndex];prev.classList.add('lit')}
 grid.onpointerleave=()=>prev?.classList.remove('lit')
 p.face.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  grid.scrollLeft=grid.querySelectorAll('tbody tr')[0].cells[+b.dataset.jump+1].offsetLeft-grid.querySelector('th').offsetWidth
  grid.scrollIntoView({block:'nearest'})
 })
}
function paperControls(){
 const p=paper
 const opts=(a,i)=>a.map(([v,t],k)=>'<option value="'+v+'" '+(k===i?'selected':'')+'>'+esc(t)+'</option>').join('')
 return '<select id="rideDay" aria-label="Service day">'+opts(paperDays.map((v,i)=>[serviceDays[i],v]),p.day)+'</select><select id="rideWay" aria-label="Destination">'+opts([['out','To '+p.r.points.at(-1)],...(p.reverse?[['return','To '+p.reverse.points.at(-1)]]:[])],+p.back)+'</select>'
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
 const hours=[],jumps=[],bands=[]
 starts.forEach((s,i)=>{
  const hr=Math.floor(s/3600)
  if(hours.at(-1)?.hr!==hr)hours.push({hr,count:0})
  hours.at(-1).count++
  const part=hr<11?'Morning':hr<14?'Midday':hr<18?'Afternoon':hr<21?'Evening':'Late night'
  if(jumps.at(-1)?.part!==part)jumps.push({part,i})
  if(i){
   const gap=Math.round((s-starts[i-1])/60)
   if(bands.at(-1)?.gap!==gap)bands.push({gap,first:starts[i-1],span:0})
   bands.at(-1).span+=gap
  }
 })
 const fact=(k,v)=>paperClaim(tag+k,v,kind,method,refs)
 return '<h3>Time table • Central time</h3><p>First '+fact('first',paperTime(starts[0]))+' · Last '+fact('last',paperTime(starts.at(-1)))+' · '+fact('duration',Math.round(offsets.at(-1)/60)+' min')+'</p>'+
 (starts.length>=5?'<div class="bands">'+bands.map((a,i)=>'<span style="flex:'+a.span+'">'+fact('freq'+i,paperTime(a.first)+' · every '+a.gap+' min')+'</span>').join('')+'</div>':'')+
 '<p>Read across for departures. Read down to follow one trip. +1 means the next day.</p>'+
 (jumps.length>1?'<div class="jumps">'+jumps.map(j=>'<button data-jump="'+j.i+'">'+j.part+'</button>').join('')+'</div>':'')+
 '<div tabindex="0" role="region" aria-label="Timetable by stop" class="timesheet"><table><colgroup><col>'+starts.map(()=>'<col>').join('')+'</colgroup><thead><tr><th>Station</th>'+hours.map(h=>'<th colspan="'+h.count+'">'+fact('hr'+h.hr,paperTime(h.hr*3600))+'</th>').join('')+'</tr></thead><tbody>'+
 names.map((n,i)=>'<tr><th scope="row">'+paperClaim('stop-'+Number(back)+'-'+i,n,'Estimated','Principal calling point in this route order.',refs)+(i===0?' · Lv.':i===names.length-1?' · Ar.':'')+'</th>'+starts.map((t,j)=>{
  const offset=b.byTrip?.[j]?.[i]??offsets[i]
  return '<td>'+paperClaim(tag+j+'-'+i,paperTime(t+offset),b.grade?.(j,i)||kind,method+' Trip '+(j+1)+' from '+names[0]+' at '+paperTime(t)+' plus '+offset+' seconds to '+n+'.',refs,[tag+'first',tag+'duration'])+'</td>'
 }).join('')+'</tr>').join('')+'</tbody></table></div>'
}
const paperSources={
 city:'City of Dallas · Thematic Historic Context Statements II, p. 145 · Dallas streetcars under Jim Crow',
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
 const p=paper,id=p.id+'/'+key,c=p.claims.get(id)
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
 '<h4>What we know</h4>'+(sources.length?sources.map(s=>'<p>'+esc(s)+'</p>').join(''):'No independent record cited for this detail.')+
 '<h4>Why this value</h4>'+esc(c.why||'The Atlas route inventory supplies this label. Its exact usage on this date has not been established.')+
 (c.related.length?'<h4>Related assumptions</h4>'+c.related.map(k=>esc(p.claims.get(p.id+'/'+k)?.value||k)).join(' · '):'')+
 '<h4>What would verify this?</h4>'+(c.kind==='Verified'?'Directly supported within the scope described above.':'An effective carrier timetable, tariff or operating order covering this date and direction.')+
 '<p>Assessed '+c.assessed+'</p>'
 d.scrollTop=0
 d.firstChild.focus({preventScroll:true})
}
