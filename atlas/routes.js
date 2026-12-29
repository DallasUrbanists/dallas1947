// One entry per local destination sign. A shared passenger service has one
// entry with multiple operating companies, searchable through either one.
let pendingLine,routeQuery='',routeGroup='',routeCompany=''
function cardDirection(r){
 if(r.circular)return 'Loop'
 const reverse=returnLine(r)
 return reverse&&(!r.line||reverse.line==r.line)?'Two ways':'One way'
}
function cardStop(name){
 return '<span class="cardStop">'+esc(name)+'</span>'
}
function cardMarks(r){
 const style=r.line?'city':r.plate==='interurban'?'electric':r.group==='Railroad'?'rail':'road'
 const marks=r.companies.map(id=>{
  const [label,ink,trim]=printers[id]
  return '<span style="--ink:'+ink+';--trim:'+trim+'">'+esc(label)+'</span>'
 })
 return '<div class="cardMarks '+style+'" aria-hidden="true">'+marks.join('')+'</div>'
}
function cardTerminals(kind,start,end){
 const a=cardStop(start),b=cardStop(end)
 if(kind==='One way')return '<dt>Starts from</dt><dd>'+a+'</dd><dt>Ends at</dt><dd>'+b+'</dd>'
 if(kind==='Loop')return '<dt>Starts and ends at</dt><dd>'+a+'</dd>'
 return '<dt>Terminals</dt><dd>'+a+' <span aria-hidden="true">&harr;</span> '+b+'</dd>'
}
function showRoutes(){
 const {plates,carriers,services}=linesCatalog
 const profiles={tram:'Streetcar',trolley:'Trolley coach',bus:'Bus',interurban:'Electric interurban',coach:'Motor coach',steam:'Steam passenger train',motor:'Motor railcar',streamliner:'Diesel streamliner'}
 const lines=city.routes.map(r=>({
  name:r.name.split(' · ').slice(1).join(' · ')||r.name,line:r.line,color:r.color,image:linesCatalog.localImages[r.line],
  circular:!!r.circular,points:[r.from,r.to],group:'Local',companies:['drt'],
  plate:{Streetcar:'tram','Trolley coach':'trolley',Bus:'bus'}[r.mode]
 })).map(passengerLine).concat(services)
 book=lines
 const group=$('#routeGroup'),company=$('#routeCompany'),list=$('#routeCards')
 company.innerHTML='<option value="">All companies</option>'+Object.entries(carriers).map(([id,name])=>'<option value="'+id+'">'+esc(name)+'</option>').join('')
 company.value=routeCompany
 group.value=routeGroup
 function companyName(r){return r.companies.map(id=>carriers[id]).join(' / ')}
 function card(r){
  const vehicle=profiles[r.plate],kind=cardDirection(r)
  const [start,...rest]=r.points,end=rest.pop()
  const stops=rest.length?rest.map(cardStop).join(' · '):'Only terminals listed'
  return '<article class="lineCard" data-paper="'+pamphletId(r)+'"><div class="linePlate"><img loading="lazy" alt="'+esc(vehicle)+' approaching on '+(r.plate==='bus'||r.plate==='coach'||r.plate==='trolley'?'the road':'rails')+'" src="'+plates[r.image]+'">'+cardMarks(r)+'</div>'+
   '<div class="lineBody"><div class="lineKind">'+r.group+' · '+vehicle+' &middot; <span>'+kind+'</span></div><h2>'+
   (r.line?'<span style="background:'+esc(r.color)+'">'+esc(r.line)+'</span>':'')+esc(r.name)+'</h2>'+
   '<p>'+esc(companyName(r))+'</p><dl>'+cardTerminals(kind,start,end)+
   (r.line?'':'<dt>Principal stops</dt><dd>'+stops+'</dd>')+'</dl>'+
   '<button data-open aria-label="Open '+esc(r.name)+' timetable"></button></div></article>'
 }
 function render(){
  const query=normalize(routeQuery.replace(/&/g,' ')),number=query.match(/^(?:route )?(\d+)$/)
  const results=lines.filter(r=>{
   if(routeGroup&&routeGroup!==r.group||routeCompany&&!r.companies.includes(routeCompany))return false
   if(number)return String(r.line)===number[1]
   const terms=normalize([r.name,companyName(r),profiles[r.plate],r.group,...r.points,...r.companies,'route',r.line].join(' '))
   return query.split(' ').every(word=>terms.includes(word))
  })
  $('#routeCount').textContent=results.length+' of '+lines.length+' routes'
  $('#routeReset').hidden=!(routeQuery||routeCompany||routeGroup)
  list.innerHTML=results.length?results.map(card).join(''):'<p>No matching routes. Try another town or clear the filters.</p>'
 }
 list.onclick=e=>{
  const card=e.target.closest('[data-paper]')
  if(card)navigateAtlas('routes/'+card.dataset.paper)
 }
 group.onchange=()=>{routeGroup=group.value;render()}
 company.onchange=()=>{routeCompany=company.value;render()}
 $('#routeReset').onclick=()=>{
  routeCompany=routeGroup=routeQuery=''
  showRoutes()
  group.focus()
 }
 searchMode('Search routes','Route, company or town',routeQuery,()=>{routeQuery=searchInput.value;render()})
 render()
}
