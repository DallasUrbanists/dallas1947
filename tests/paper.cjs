const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const source=fs.readFileSync('atlas/index.html','utf8')
const city=JSON.parse(source.split('const city=')[1].split(';\n')[0])
const linesCatalog=require('../atlas/services.json')
const stats={boards:0,journeys:0,visits:0,companies:{},groups:{},claims:{}}
vm.runInNewContext(fs.readFileSync('atlas/paper.js','utf8')+`
book=city.routes.map(r=>({...r,plate:r.mode==='Streetcar'?'tram':'bus',points:[r.from,r.to],companies:['drt'],group:'Local'})).concat(linesCatalog.services)
assert.equal(new Set(book.map(pamphletId)).size,81)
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
  paper.notes=true
  paintPaper()
  const html=paper.face.firstChild.innerHTML
  assert(html.includes('data-fact=')&&html.includes('annotationMode')&&html.includes('timesheet'))
  assert.equal((html.match(/<td /g)||[]).length,board.starts.length*board.names.length)
  assert(!html.includes('libfile_'))
  assert(!/undefined|NaN|Infinity/.test(html),a.name)
  if(!back||!r.line)for(const c of paper.claims.values()){
   if(day&& !/^[0-2]-|^date$/.test(c.id.split('/')[1]) || back&&r.line)continue
   for(const bucket of [stats.claims,stats.groups[r.group]??={},stats.companies[r.companies.join('+')]??={}])bucket[c.kind]=(bucket[c.kind]||0)+1
  }
 }
}
`,{stats,city,linesCatalog,assert,embedded:false,esc:String,normalize:s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()})
assert.equal(stats.boards,243);console.log(JSON.stringify(stats))