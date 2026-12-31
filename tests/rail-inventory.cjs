// Offline acceptance checks against the two shipping files, after build.
const fs=require('node:fs'),assert=require('node:assert/strict')
function read(html,key){
 const marker='const '+key+'=',i=html.indexOf(marker)
 assert(i>=0,key)
 return JSON.parse(html.slice(i+marker.length,html.indexOf(';\n',i)))
}
const atlas=fs.readFileSync('atlas/index.html','utf8')
const reg=read(atlas,'railRegister'),[bridge]=read(atlas,'bridgeRegister')
const game=file=>read(fs.readFileSync(file,'utf8'),'RAIL')
const rail=game('dist/index.html'),lines=reg.lines,parts=lines.flatMap(r=>r.parts)
const {railScope}=require('../atlas/rail-audit.mjs')
const spur=railScope(reg,'RR-001-P001')
assert.equal(spur.selection.length,1)
assert.equal(spur.mileageFeet,0)
assert(spur.outside.includes('RR-002'))
assert.equal(railScope(reg,'Paris District').selection.length,6)
assert.throws(()=>railScope(reg,'Irving junction'),/Ambiguous/)
assert.throws(()=>railScope(reg,'RR-001-P999'),/Unknown/)
assert(railScope(reg,'RR-003/L003').outside.includes('ST-001'))
assert.deepEqual(railScope(reg,'RR-005-M002').adjacent,['RR-005-M001','RR-005-M003'])
const find=id=>parts.find(p=>p.id==='RR-'+id)
const ids=new Set([...lines,...parts,...reg.limits].map(o=>o.id))
assert.equal(lines.length,23)
assert.equal(parts.length,49)
assert.equal(ids.size,73)
assert.equal(reg.services.length,32)
assert.equal(rail.routes.length,43)
assert.equal(rail.arms.length,54)
const ledger=new Map()
const survey=require('../roadmap/county.json').features.filter(f=>f.kind==='rail')
survey.push(require('../roadmap/streetcar-extensions.json').roads.find(f=>f.id==='car-viaduct-1'))
for(const f of survey){
 assert.equal(reg.ledger[f.id].length,f.points.length-1)
 for(let i=1;i<f.points.length;i++){
  const key=[String(f.points[i-1]),String(f.points[i])].sort().join('|')
  const id=reg.ledger[f.id][i-1]
  assert(ids.has(id),id)
  if(ledger.has(key))assert.equal(ledger.get(key),id)
  ledger.set(key,id)
 }
}
assert.equal(ledger.size,1686)
assert.equal(reg.edgeCount,ledger.size)
assert.deepEqual(reg.duplicates,[{refs:['geo-union@122','county-rock@59'],owner:'RR-005-M001'}])
assert.deepEqual(reg.ledger['geo-union'].slice(132,141),[...Array(5).fill('RR-003'),...Array(4).fill('ST-001')])
assert(reg.limits[0].provisional)
const near=(a,b)=>assert(Math.abs(a-b)<.001,a+' vs '+b)
const unique=new Set()
for(const r of lines){
 assert(r.map&&r.source&&r.issues&&r.from&&r.to)
 assert(!r.parent||lines.some(l=>l.id===r.parent))
 near(r.track,r.parts.reduce((sum,p)=>sum+(p.gap?0:p.feet),0))
 const main=r.parts.filter(t=>t.kind==='M'||r.type==='Connector')
 for(let j=1;j<main.length;j++)assert.deepEqual(main[j-1].path.at(-1),main[j].path[0])
 if(main.length)near(r.alignment,main.reduce((sum,p)=>sum+p.feet,0))
 for(const p of r.parts){
  assert.equal(p.id,r.id+'-'+p.suffix)
  assert.match(p.suffix,/^[MSPCXYLT]\d{3}$/)
  assert(p.path.length>1&&p.range&&p.evidence&&p.construction)
  let length=0
  for(let j=1;j<p.path.length;j++){
   const [x,y]=p.path[j-1],[a,b]=p.path[j],key=[String([x,y]),String([a,b])].sort().join('|')
   assert(!unique.has(key)&&Math.hypot(x-a,y-b)>0,key)
   unique.add(key)
   if(ledger.has(key))assert.equal(ledger.get(key),p.id)
   length+=Math.hypot(x-a,y-b)
  }
  near(length,p.feet)
  assert(p.events.every((e,i)=>e.at>=0&&e.at<=length+.5&&(!i||e.at>=p.events[i-1].at)))
  for(const e of p.events)if(e.link)assert(e.link===bridge.id||ids.has(e.link.replace('/','-')),e.link)
  for(const id of p.services)assert(r.services.includes(id)&&reg.services.some(s=>s.id===id),id)
 }
}
function turnout(a,b){
 const p=find(a),q=find(b)
 assert([p.path[0],p.path.at(-1)].some(v=>[q.path[0],q.path.at(-1)].some(w=>String(v)===String(w))))
 assert(p.events.some(e=>e.kind==='Turnout'&&e.link===q.id.slice(0,6)))
}
turnout('001-M001','002-M001')
turnout('005-M001','006-C001')
turnout('005-M002','006-M001')
turnout('011-M001','012-M001')
turnout('014-C001','015-M001')
assert.deepEqual(find('006-C001').path.at(-1),find('006-M002').path[0])
assert(!find('018-C001').events.some(e=>e.kind==='Turnout'))
const viaduct=find('023-M001')
assert.deepEqual(viaduct.services,['ter-waco-line','drt-2','drt-5','drt-10','drt-11','drt-12','drt-14','drt-15','drt-16'])
assert.deepEqual(viaduct.path.at(-1),find('022-M001').path[0])
assert(viaduct.events.some(e=>e.kind==='Water crossing'))
assert(find('001-P001').gap)
assert.equal(find('001-P001').events.filter(e=>e.kind==='Customer').length,4)
assert(find('005-M001').services.includes('frisco-oil-field-special'))
assert(!find('005-M002').services.includes('frisco-oil-field-special'))
for(const t of bridge.tracks){
 const p=find('003-L00'+t.track)
 assert(p.bridge===bridge.id&&p.margin>0&&p.services.length)
 near(p.margin,t.margin)
 assert.deepEqual(p.services,reg.services.filter(s=>s.arms.some(a=>t.arms.includes(a))).map(s=>s.id))
}
near(lines[2].track,lines[2].alignment*8)
for(const s of reg.services){
 assert(lines.some(r=>r.services.includes(s.id)),s.id)
 assert(s.arms.every(i=>rail.arms[i]))
}
for(const r of rail.routes)assert(reg.services.some(s=>s.id===r.id),r.id)
for(const a of rail.arms){
 assert(a.minRadius>80&&a.points.length>1)
 assert(a.points.every(({x,z,s},i)=>[x,z,s].every(Number.isFinite)&&(!i||s>=a.points[i-1].s)))
}
if(process.argv[2]==='--compare'){
 const before=game(process.argv[3])
 assert.deepEqual(before.routes,rail.routes)
 const changed=rail.arms.flatMap((a,i)=>JSON.stringify(a)===JSON.stringify(before.arms[i])?[]:[i])
 assert.deepEqual(changed,[24,25,42,45,46,49,52,53])
 console.log('Affected services',reg.services.filter(r=>r.arms.some(i=>changed.includes(i))).map(s=>s.id))
}
console.log('Rail inventory',reg.revision,lines.length,'lines',parts.length,'components',ledger.size,'physical survey edges',rail.routes.length,'train runs')
