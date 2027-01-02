import {reviewedBreaks} from '../tools/street-breaks.mjs'
// Check the actual Atlas payload after building, including streets that
// consist of a mixture of transit fits, graph estimates and survey blocks.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const html=fs.readFileSync('dist/atlas/index.html','utf8')
function embedded(name){
 const marker='const '+name+'='
 const at=html.indexOf(marker+'{')
 assert(at>=0,name)
 const start=at+marker.length
 return JSON.parse(html.slice(start,html.indexOf(';\n',start)))
}
const city=embedded('city')
const roads=city.objects.filter(x=>x.type==='street').map(f=>({...f,name:f.streetTitle||f.name}))
const rows=embedded('streetPriorities').streets.filter(r=>r.draft)
if(rows.some(r=>r.draft==='preston')){
 const raw=city.objects.filter(f=>f.type==='street'&&f.name==='Preston Rd')
 assert(raw.length)
 if(rows.some(r=>r.draft==='prestonrd')){
  assert(raw.every(f=>f.streetTitle==='Preston Road'))
  assert(roads.some(f=>f.name==='Preston Road'))
 }else assert(roads.some(f=>f.name==='Preston Rd'))
 assert(roads.some(f=>f.name==='Preston Street'))
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// The 1942–43 directory lists the downtown street and Preston Road separately.
const key=s=>/^Preston (Rd|Road)$/i.test(s)?'preston road':s.toLowerCase().replaceAll('.','').replace(/^(north|south|east|west|[nsew]) /,'')
 .replace(/ (street|st|ave|avenue|road|rd|boulevard|blvd)$/,'').replace(/^2nd$/,'second').replace(/^7th$/,'seventh')
// A single street may run across multiple map objects. Walk their actual
// chords in both directions and include interior vertices as possible ties.
function connected(paths,a,b){
 const seen=new Set(),todo=[a]
 while(todo.length){
  const p=todo.pop()
  if(distance(p,b)<5)return true
  for(const line of paths){
   if(seen.has(line)||!line.some(q=>distance(p,q)<5))continue
   seen.add(line)
   todo.push(...line)
  }
 }
 return false
}
for(const name of ['Main Street','Commerce Street','Pacific Avenue','Cedar Springs Road','Harwood Street','Cole Avenue']){
 const pieces=roads.filter(f=>key(f.name)===key(name))
 assert(pieces.length>1,name)
 assert(pieces.every(f=>f.name===name&&(!f.label||f.label===name)),name+' map labels')
}
for(const r of city.streetRegister.streets.filter(r=>r.type!=='Alley')){
 const names=new Set(roads.filter(f=>key(f.name)===key(r.name)).map(f=>f.name))
 assert(names.size<=1,r.name+' registered map names: '+[...names].join(', '))
 for(const gap of r.gaps||[])assert(gap.reason,r.name+' undocumented offset')
}
let breaks=0,sections=0
for(const row of rows){
 const name=row.visitor.name
 const matches=roads.filter(f=>key(f.name)===key(name))
 const labels=new Set(matches.map(f=>f.name))
 assert(labels.size<=1,name+' has competing map names: '+[...labels].join(', '))
 const paths=matches.flatMap(f=>f.paths)
 const draft=JSON.parse(fs.readFileSync('atlas/drafts/'+row.draft+'-draft.json'))
 if(process.argv.includes('--replay')){
  fs.mkdirSync('reports',{recursive:true})
  execFileSync(process.execPath,['tools/street-draft.mjs',row.draft],{stdio:['ignore','ignore','inherit']})
  assert.deepEqual(JSON.parse(fs.readFileSync('reports/'+row.draft+'-draft.json')),draft,name+' draft replay')
 }
 assert.deepEqual(row.sections.map(s=>s.points),draft.segments.map(s=>s.trace),name+' thumbnail')
 const gaps=[]
 for(let i=1;i<row.sections.length;i++){
  const a=row.sections[i-1].points.at(-1),b=row.sections[i].points[0]
  if(distance(a,b)===0)continue
  gaps.push([draft.segments[i-1].to,draft.segments[i].from,+distance(a,b).toFixed(2)])
  assert(!connected(paths,a,b),name+' has a World Map path across '+a+' to '+b+' — review the source and reconcile the draft')
 }
 assert.deepEqual(gaps,draft.gaps.map(g=>[g.from,g.to,g.ft]),name+' break inventory')
 assert.deepEqual(draft.gaps,reviewedBreaks(row.draft,draft.gaps),name+' evidence and decision')
 breaks+=gaps.length
 sections+=row.sections.length
}
// Three earlier street names now share a title. Preserve the two breaks
// and test the T at Corinth independently of the five-foot search radius.
const paul=rows.find(r=>r.draft==='stpaul').sections
const corinth=rows.find(r=>r.draft==='corinth').sections
const terminal=paul.find(s=>s.block==='Alley south of Corinth to Corinth').points.at(-1)
assert.deepEqual(corinth.find(s=>s.block==='Ervay to St Paul').points.at(-1),terminal)
assert.deepEqual(corinth.find(s=>s.block==='St Paul to Park south approach').points[0],terminal)
assert.deepEqual(paul.flatMap(({block,points},i)=>i&&distance(paul[i-1].points.at(-1),points[0])?
 [[paul[i-1].block,block]]:[]),[
 ['Alley south of Corinth to Corinth','Beaumont to bend near Gano'],
 ['Bend near Gano to Gano','Pocahontas to St. Louis']
])
// A changed gap inventory must not silently erase a recovered run. Check
// the actual published section order, ties and intermediate control points.
for(const [slug,start,end,ties] of [
 ['browder','Parker','McKee',[[3354,3145],[3236.678,3026.045],[3113.456,2906.734]]],
 ['browder','Blakeney','Canton',[[1595,1340],[1523,1277],[1381,1128]]],
 ['parkavenue','Beaumont','Cadiz',[[3991.836,1586.778],[3560,1322],[3073,925],[2803,663]]],
 ['edgefield','Clinton','Colorado',[[-13229.761,5455.353],[-13287,5584],[-13442.394,5701.143]]],
 ['beacon','Reiger','East Side',[[13335,-8603]]],
 ['colonial','Emery south approach','Faye',[[12219.799,11659.721],[12356.391,11829.1]]],
 ['myrtle','Lawrence','Council',[[14310,8690]]]
]){
 const {sections}=rows.find(r=>r.draft===slug)
 const i=sections.findIndex(s=>s.block.startsWith(start+' to '))
 const j=sections.findIndex(s=>s.block.endsWith(' to '+end))
 assert(i>=0&&j>i,slug+' missing reviewed blocks')
 const run=sections.slice(i,j+1)
 for(let n=1;n<run.length;n++)assert.deepEqual(run[n-1].points.at(-1),run[n].points[0],slug+' at '+run[n].block)
 const path=[run[0].points[0],...run.flatMap(s=>s.points.slice(1))]
 let cursor=0
 for(const p of ties){
  const next=path.findIndex((q,k)=>k>=cursor&&distance(p,q)<.01)
  assert(next>=0,slug+' lost control '+p)
  cursor=next+1
 }
}
for(const slug of ['cedarsprings','harwood']){
 const row=rows.find(r=>r.draft===slug)
 const paths=roads.filter(f=>f.name===row.visitor.name).flatMap(f=>f.paths)
 const [start,end]=slug==='cedarsprings'?['Woodrow','Turtle Creek at Bowen']:['Hickory','City Park']
 const from=row.sections.find(s=>s.block?.startsWith(start+' to ')).points[0]
 const to=row.sections.find(s=>s.block?.endsWith(' to '+end)).points.at(-1)
 assert(connected(paths,from,to),slug+' missing map connection')
 assert(row.sections.every((s,i)=>!i||distance(s.points[0],row.sections[i-1].points.at(-1))===0),slug)
}
assert(city.objects.some(f=>f.name==='Bryan Pkwy'&&f.streetTitle==='Bryan Parkway'))
assert(roads.some(f=>f.name==='Lemmon approach'&&String(f.paths[0][0])==='156,-10577'))
console.log(rows.length,'drafts,',sections,'sections,',breaks,'reviewed breaks')
