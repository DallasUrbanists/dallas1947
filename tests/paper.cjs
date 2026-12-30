const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const source=fs.readFileSync('atlas/index.html','utf8')
const city=JSON.parse(source.split('const city=')[1].split(';\n')[0])
const linesCatalog=require('../atlas/services.json')
const stats={boards:0,journeys:0,visits:0,companies:{},groups:{},claims:{}}
vm.runInNewContext(fs.readFileSync('atlas/audit.js','utf8')+'\n'+fs.readFileSync('atlas/paper.js','utf8')+'\n'+fs.readFileSync('atlas/routes.js','utf8')+`
assert.equal(settleHour([0,470,940],462,210),470)
assert.equal(settleHour([0,470,940],730,210),730)
assert.equal(settleHour([0,470,940],940,740),940)
assert.equal(targetHour([6,10,14],5),0)
assert.equal(targetHour([6,10,14],10),1)
assert.equal(targetHour([6,10,14],12),2)
assert.equal(targetHour([6,10,14],22),2)
book=city.routes.map(r=>({...r,plate:r.mode==='Streetcar'?'tram':'bus',points:[r.from,r.to],companies:['drt'],group:'Local'})).map(passengerLine).concat(linesCatalog.services)
assert.equal(new Set(book.map(pamphletId)).size,81)
assert.equal(book.filter(r=>r.line&&returnLine(r)).length,35)
assert.equal(returnLine({...book[0],circular:true}),null)
assert.equal(cardDirection(book[0]),'One way')
assert.equal(cardDirection({...book[0],circular:true}),'Loop')
assert.equal(cardDirection(book.find(r=>r.name==='Sunbeam')),'Two ways')
for(const line of book){
 const kind=cardDirection(line),html=cardTerminals(kind,line.points[0],line.points.at(-1))
 assert.equal(html.includes('&harr;'),kind==='Two ways')
 assert.equal(html.includes('Starts from')&&html.includes('Ends at'),kind==='One way')
}
for(const labels of [['Weekday','Weekend'],['Monday-Thursday','Friday','Saturday','Sunday'],['Weekday','Saturday','Sunday'],['Daily']]){
 const r={schedules:labels.map((label,i)=>({label,key:'s'+i,day:i%3}))}
 for(const schedule of r.schedules){
  paper={r,schedule}
  assert.equal(chooseSchedule(r,schedule.key),schedule)
  assert.equal(paperControls().includes('<select'),labels.length>1)
  assert(paperControls().includes(schedule.label+' schedule'))
 }
}
for(const r of book)for(let day=0;day<3;day++){
 const b=boardFor(r,day,false)
 if(!b)continue
 stats.boards++
 stats.journeys+=b.starts.length
 stats.visits+=b.starts.length*b.names.length
 for(const back of [false,true]){
  const a=back?returnLine(r):r
  if(!a)continue
  const board=boardFor(a,day,back)
  assert(board)
  if(a.line){
   assert.equal(board.names[0],a.points[0])
   assert.equal(board.names.at(-1),a.points.at(-1))
   if(back){
    assert.equal(board.names[0],b.names.at(-1))
    assert.equal(board.names.at(-1),b.names[0])
    if(a.inbound||a.viaLakewood)assert.deepEqual(board.names,[...b.names].reverse())
   }
  }
  if(back&&!r.line){stats.journeys+=board.starts.length;stats.visits+=board.starts.length*board.names.length}
  board.starts.forEach((s,j)=>{
   assert(Number.isFinite(s)&&s>=0&&(!j||s>board.starts[j-1]),r.name)
   const row=board.byTrip?.[j]||board.offsets
   assert.equal(row.length,board.names.length,r.name)
   row.forEach((t,k)=>assert(Number.isFinite(t)&&(!k||t>row[k-1]),r.name+' '+k))
  })
  paper={id:pamphletId(r),r,active:a,board,day,back,claims:new Map()}
  paper.face={firstChild:{style:{setProperty(){}},dataset:{}}}
  paper.reverse=returnLine(r)
  paintPaper()
  const plain=paper.face.firstChild.innerHTML
  if(a.plate==='interurban'){
   assert(!plain.includes('data-action="electric"'))
   embedded=true
   playableLines=[{line:'1',through:true}]
   paintPaper()
   const controls=paper.face.firstChild.innerHTML
   assert(controls.includes('data-action="electric"'))
   assert(controls.includes(back?'Meet arrival':'Meet car'))
   assert.equal(controls.split('id="rideTrip"')[1].split('</select>')[0].split('<option ').length-1,16)
   embedded=false;playableLines=[]
  }
  assert.match(plain,/data-close><svg.*<[/]svg>View all routes.*data-atlas-route>View on map<svg.*<[/]div><header/)
  assert.equal(plain.split('data-atlas-route').length,2)
  const heading=a.group==='Railroad'||a.plate==='interurban'?'Station':'Stop'
  assert(plain.includes('<th scope="col">'+heading+'</th>'))
  for(const label of ['Departure time','Arrival time'])
   assert.equal(plain.split('<span class="terminalTime">'+label+'</span>').length,2)
  assert(!plain.includes('Lv.')&&!plain.includes('Ar.'))
  assert(!/Historical context|segregation|data-fact=|rideTrip|paperTools|<footer|data-jump|Read across|Time table|data-action=/.test(plain))
  assert(plain.includes('Central Time')&&plain.includes('To board, '))
  for(const name of [a.points[0],a.points.at(-1)])assert(plain.includes('<strong>'+esc(name)+'</strong>'))
  assert.equal(plain.includes('id="rideWay"'),!!paper.reverse)
  if(!a.line&&(['coach','bus'].includes(a.plate)||a.group==='Railroad')){
   embedded=true;playableLines=[{line:'1'}]
   const picker=boardingSelector(a)
   assert(picker.includes('data-action="coach"'))
   if(a.group==='Railroad'){
    assert(picker.includes(board.names.at(-1)==='Dallas'?'Meet arrival':'Meet train'))
    assert(!/NaN|undefined/.test(picker))
   }
   assert.equal(picker.split('<option ').length-1,board.starts.length)
   embedded=false;playableLines=[]
  }
  if(a.line){
   playableLines=[{line:a.line,stop:a.points[0],through:true,inbound:!!(a.inbound||a.viaLakewood)}]
   const control=boardingSelector(a)
   assert(control.includes('Meet '+(+a.line>=19?'bus ':'car ')+a.line))
   assert.equal(control.split('<option ').length-1,board.starts.length)
   playableLines=[]
  }
  if(a.line&&paper.reverse&&paper.reverse.line!=r.line)assert(plain.includes('one way from')&&plain.includes(esc((back?r:paper.reverse).name)+'</button>'))
  if(paper.reverse&&(!a.line||paper.reverse.line==r.line))assert(plain.includes('both ways between'))
  assert(plain.includes('selected>'+paperDays[day].split(',')[0]+' schedule'))
  assert(plain.includes('class="paperMap"')&&plain.includes('class="zone">Central Time'))
  assert.equal(plain.includes('Last departure '),board.starts.length>1)
  assert(!plain.includes('>First '))
  const intervals=new Set(board.starts.slice(1).map((x,i)=>Math.round((x-board.starts[i])/60)))
  assert.equal(plain.includes('class="bands"'),intervals.size>1)
  if(intervals.size===1&&board.starts.length>2)assert(plain.includes('Every '+[...intervals][0]+' minutes'))
  assert.equal(plain.split('data-hour=').length-1,new Set(board.starts.map(x=>Math.floor(x/3600))).size)
  paper.notes=true
  paintPaper()
  const html=paper.face.firstChild.innerHTML
  assert(html.includes('data-fact=')&&html.includes('data-audit-switch')&&!html.includes('annotationMode')&&html.includes('timesheet'))
  assert.equal((html.match(/<td /g)||[]).length,board.starts.length*board.names.length)
  const carrier=a.companies[0],evidence=markEvidence('company-'+carrier)
  assert(!plain.includes('markNote'))
  assert.equal(html.includes('markNote'),['tmc','metro','bri','ter','swg'].includes(carrier))
  if(['ter','swg'].includes(carrier)){
   assert(evidence.includes('AI-generated restoration')&&evidence.includes('Original source'))
   assert(evidence.includes(markSources[carrier].original)&&evidence.includes(carrierMarks[carrier]))
  }else if(carrier==='bri'){
   assert(evidence.includes('Safety First')&&evidence.includes(carrierMarks.bri))
   assert(carrierMarks.bri.startsWith('data:image/png')&&!monograms.bri)
   assert(evidence.includes('Charles.pdf#page=1')&&evidence.includes('#page=8'))
   assert(briEvidence(board.number).includes('Charles.pdf#page=2'))
   const [first,last,dallas,count]={
    3:[960,1260,1020,6],4:[540,835,790,6],507:[480,785,540,6],508:[1020,1315,1270,6],
    11:[721,1110,721,25],12:[721,1110,1110,24]
   }[board.number]
   assert.equal(board.starts[0],first*60)
   assert.equal(board.offsets.at(-1),(last-first)*60)
   assert.equal(board.operatingRows.find(x=>x.name==='Dallas').time,dallas*60)
   assert.equal(board.operatingRows.length,count)
   assert.equal(board.names.includes('Bardwell'),board.number==='11')
   assert(!board.names.includes('Galveston')&&!board.names.includes('Belt Jct'))
   assert(plain.includes('Division · employee')&&plain.includes('Regular · employee'))
  }else if(['tmc','metro'].includes(carrier))assert(evidence.includes('Placeholder monogram'))
  else assert.equal(evidence,'')
  assert(!html.includes('libfile_'))
  assert(!/undefined|NaN|Infinity/.test(html.replace(/data:image[/](?:webp|png);base64,[A-Za-z0-9+/=]+/g,'')),a.name)
  if(!back||!r.line)for(const c of paper.claims.values()){
   if(day&& !/^[0-2]-|^date$/.test(c.id.split('/')[1]) || back&&r.line)continue
   for(const bucket of [stats.claims,stats.groups[r.group]??={},stats.companies[r.companies.join('+')]??={}])bucket[c.kind]=(bucket[c.kind]||0)+1
  }
 }
}
`,{stats,city,linesCatalog,assert,embedded:false,esc:String,normalize:s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()})
assert.equal(stats.boards,243);console.log(JSON.stringify(stats))