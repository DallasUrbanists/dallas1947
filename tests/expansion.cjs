// Audit the same passenger transformations shipped in the rebuilt Atlas.
// Distances here screen for possible problems. They never drive a physical vehicle.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
const city=JSON.parse(read('atlas/index.html').split('const city=')[1].split(/;\r?\n/)[0])
const through=JSON.parse(read('dist/index.html').split('const THROUGH=')[1].split(';\n')[0])
const full=new Map(through.filter(r=>!r.inbound).map(r=>[r.line,r.stops.length]))
const fragments=require('../transport/local/services.json').branches.filter(r=>!full.has(r.line))
const DALLAS_RINGS=require('../roadmap/display.json').outline
assert.deepEqual(city.outline,DALLAS_RINGS)
const linesCatalog=require('../atlas/services.json'),local=require('../transport/local/services.json')
const {cityLimit,municipalBoundary,districtChunks,atlasFeet,surveyFeet}=vm.runInNewContext(
 read('roadmap/registration.js')+read('src/expansion.ts')+
 '\n;({cityLimit,municipalBoundary,districtChunks,atlasFeet,surveyFeet})',{DALLAS_RINGS})
assert(cityLimit(atlasFeet({x:0,z:0})).inside)
assert(!cityLimit(surveyFeet([-96.8,32.84])).inside) // Park Cities
assert(!cityLimit(surveyFeet([-96.73,32.948])).inside)
const square=(a,b)=>[a,a,b,a,b,b,a,b]
const test=municipalBoundary([square(0,1000),square(200,800),square(1500,2000)])
assert(test([130,130]).inside&&!test([130,130]).near)
assert(test([199,400]).near&&!test([201,400]).inside&&test([1550,1700]).inside)
const chunks=districtChunks([{x0:-1,z0:0,x1:300,z1:100},{x0:1000,z0:512,x1:1010,z1:600}])
assert.equal(String(chunks({x:0,z:0},300)),'0')
assert.equal(String(chunks({x:1003,z:560},50)),'1')
assert.equal(String(chunks({x:13000,z:300},150)),'')
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const {book,returnLine,boardFor,schedulesFor,routes,pamphletId,briCorridor}=vm.runInNewContext(
 read('shared/schedules.js')+'\n'+read('atlas/paper.js')+'\n'+read('shared/map.js').split('const map=openMap()')[0]+
 '\nbook=city.routes.map(r=>({...r,plate:r.mode,points:[r.from,r.to],companies:["drt"],group:"Local"})).map(passengerLine).concat(linesCatalog.services);'+
 '({book,returnLine,boardFor,schedulesFor,briCorridor,routes:atlasNetwork(city,linesCatalog.services),pamphletId})',{city,linesCatalog})
assert.equal(book.length,81)
assert.equal(new Set(book.map(pamphletId)).size,81)
const names=new Set(),groups=new Set(),counts=a=>Object.entries(Object.groupBy(a,x=>x)).map(([k,v])=>k+' '+v.length).join(', ')
let boards=0,trips=0,stops=0
const rows=book.map((card,i)=>{
 const route=routes[i],mate=returnLine(card),fragment=local.branches.find(b=>b.line===card.line)
 assert.equal(route.name,card.name)
 let miles=0,last,changes=0,inside=0
 const calls=route.service?route.towns.map(t=>({name:t.name,center:t.p})):route.calls
 for(const s of calls){
  if(cityLimit(s.center).inside)inside++
  names.add(s.name)
  if(s.group!=null)groups.add(s.group)
 }
 stops+=calls.length
 let inCity
 for(const [a,b] of route.paths){
  assert([...a,...b].every(Number.isFinite))
  if(last)assert(Math.hypot(a[0]-last[0],a[1]-last[1])<1,card.name)
  const distance=Math.hypot(b[0]-a[0],b[1]-a[1])
  miles+=distance/5280
  // Include a midpoint sample every 100 ft near Dallas for re-entry screening.
  const n=Math.ceil(distance/100)||1
  for(let j=0;j<=n;j++){
   const flag=cityLimit(a.map((v,k)=>v+(b[k]-v)*j/n)).inside
   if(inCity!==undefined&&inCity!==flag)changes++
   inCity=flag
  }
  last=b
 }
 const days=[]
 let fastest=0
 for(const schedule of schedulesFor(card)){
  const day=schedule.day??2,starts=[]
  for(const back of [false,true]){
   const r=back?mate:card
   if(!r)continue
   const b=schedule[back?'return':'out']??boardFor(r,day,back)
   assert(b&&b.names.length>1)
   boards++
   starts.push(b.starts.length)
   if(r.line){
    assert.equal(b.names[0],r.points[0])
    assert.equal(b.names.at(-1),r.points.at(-1))
   }
   b.starts.forEach((s,j)=>{
    assert(Number.isFinite(s)&&s>=0&&(!j||s>b.starts[j-1]))
    const row=b.byTrip?.[j]||b.offsets
    assert.equal(row.length,b.names.length)
    assert(row.every((t,k)=>Number.isFinite(t)&&(!k||t>row[k-1])))
    if(!back){
     // Match full map mileage to full journey time, even when the new
     // employee paper describes only the Texas portion of the Rocket.
     const span=b.operatingRows?briCorridor(card,false).offsets:row
     fastest=Math.max(fastest,3600*miles/(span.at(-1)-span[0]))
    }
    trips++
   })
  }
  days.push(starts.join('/'))
 }
 const road=!card.line&&['bus','coach'].includes(card.plate)
 const status=card.group==='Railroad'?(mate?'Union Terminal · both ways':'Union Terminal · eastbound'):road?'Dallas to limit · inbound ride':card.plate==='interurban'?'Dallas to limit · inbound ride':full.has(card.line)?'Through ride ('+full.get(card.line)+' calls'+(changes?', city limit applies':'')+')':fragment?'Fragment ('+fragment.stops.split('|').length+' calls)':card.line?'Map only':'No through ride'
 return [card.name,card.companies.join('+'),card.plate,mate?.line|| (mate?'Reverse':'—'),inside+'/'+calls.length,changes,days.join(' · '),fastest.toFixed(1),status,'Pass',card.group==='Railroad'?'Rail tests · yard inferred':road?'Coach tests · curb estimated':card.plate==='interurban'?'Intermediate calls and boundary · positions estimated':status.startsWith('Through')?'Corridor tests · civil review open':'Open'].join(' | ')
})
const output=['# Playable coverage · Expansion 01–11','',
 'Generated with `node tests/expansion.cjs --write` after a build. '+book.length+' cards, '+Object.keys(linesCatalog.carriers).length+' carriers, '+boards+' direction and calendar boards, '+trips+' listed trips including repeated return listings.',
 '',counts(city.objects.map(x=>x.type))+'. '+city.places.length+' places, '+city.locators.length+' locators, '+city.outline.length+' municipal rings.',
 '',stops+' local intermediate calls and remote timetable points, '+names.size+' distinct labels, '+groups.size+' local platform groups. Local endpoints are separate. Names are not unique station IDs.',
 '',counts(book.map(c=>c.plate))+'. Fleet column uses local mode or regional illustration family. '+through.filter(r=>!r.kind).length+' streetcar directions, '+through.filter(r=>r.kind==="bus").length+' motor bus directions, '+through.filter(r=>r.kind==="trolley").length+' trolley coach directions and '+fragments.length+' Downtown fragments, four Texas Electric directions, 43 scheduled railroad directions, plus the separate PCC 620 and Track 1 demonstrations. Terminal scenes do not establish a ride.',
 '',Object.entries(linesCatalog.carriers).map(([k,v])=>k+' = '+v).join('  \n'),
 '','Calls show inside/total. Crossings are sampled at ≤100 ft on display paths and can miss narrow slivers. Trips show outbound/return by calendar in pamphlet order (normally Fri, Sat, Sun). Speed is the fastest outbound whole-trip average in mph using map length. Neither map length nor average speed certifies operability.',
 '','Expansion 11 retains the outlying building mask test and adds rigid vehicle checks against recorded trackside scenery every 2 m, including turning loops. See the QA report for exclusions and results.',
 '','Data checks cover map continuity, finite coordinates, calendar ordering and local terminal identity. Physical checks remain open for complete alignment, turns, bridges, clearance, stop access, boarding, camera, layover and schedule reconciliation. A fragment does not count as full-route validation.','',
 'Service | Carrier | Fleet | Return | Calls | Crossings | Trips | mph | Gameplay | Data | Physical',
 '---|---|---|---|---|---|---|---|---|---|---',...rows,''].join('\n')
const target='docs/expansion-coverage.md'
if(process.argv.includes('--write'))fs.writeFileSync(target,output)
else assert.equal(read(target).replaceAll('\r\n','\n'),output,'Regenerate route coverage')
console.log(output.split('\n').slice(2,9).join('\n'))
