// Physical inventory in registered Atlas feet. No diagram, timetable or
// route lane offsets are written back to the survey.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {lines,companies,gaps} from '../model/rail-lines.mjs'
const read=f=>JSON.parse(fs.readFileSync(new URL('../roadmap/'+f+'.json',import.meta.url)))
const sources=read('sources')
const number=n=>String(n).padStart(3,'0')
const idOf=n=>'RR-'+number(n)
const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const length=p=>p.slice(1).reduce((d,q,i)=>d+dist(p[i],q),0)
const key=(a,b)=>[String(a),String(b)].sort().join('|')
const check=(ok,message)=>{if(!ok)throw Error('Rail inventory · '+message)}
const kinds={M:'Main',S:'Siding',P:'Spur',C:'Connector',X:'Crossover',Y:'Yard track',L:'Lead',T:'Terminal track'}
const cuts={
 1:[[149,'Oak Cliff turnout'],[158,'Trinity crossing approach'],[162,'South connection crossing'],[174,'Belt crossing']],
 4:[[147,'South throat']],
 5:[[13,'Irving east turnout'],[12,'Irving junction']],
 6:[[9,'Irving north turnout']],
 7:[[165,'Southern junction']],
 8:[[6,'Dallas Yard'],[39,'Central Track crossing']],
 12:[[63,'Addison junction']],
 13:[[10,'Katy crossing']],
 14:[[55,'Hutchins junction'],[8,'Santa Fe crossing']],
 19:[[128,'Dallas Yard'],[123,'Northwest turnout']]
}
const serviceKeys=(n,i,keys)=>{
 if(n===1)return i<=2?['santa']:i===3?['paris','eastRail','trunk']:i===4?['paris','trunk']:['paris']
 if(n===5&&i>1)return ['irving']
 if(n===6&&i===1)return []
 if(n===7&&i===2)return ['katySouth','rock']
 if(n===14&&i>1)return []
 return keys
}
function intersection(a,b,c,d){
 const u=b[0]-a[0],v=b[1]-a[1],w=d[0]-c[0],h=d[1]-c[1],det=u*h-v*w
 if(!det)return
 const x=c[0]-a[0],y=c[1]-a[1],s=(x*h-y*w)/det,t=(x*v-y*u)/det
 if(s>=0&&s<=1&&t>=0&&t<=1)return [a[0]+u*s,a[1]+v*s]
}
function events(line,part,all,waters){
 const found=[]
 function add(at,name,kind,link,point){
  if(!found.some(e=>e.link===link&&e.name===name&&Math.abs(e.at-at)<2))
   found.push({at:Math.round(at),name,kind,link,point:point.map(Math.round)})
 }
 let at=0
 for(let j=1;j<part.path.length;j++){
  const a=part.path[j-1],b=part.path[j]
  for(const obj of all){
   if(obj===line)continue
   for(const other of obj.parts){
    const path=other.path
    for(let i=1;i<path.length;i++){
     const p=intersection(a,b,path[i-1],path[i])
     if(!p)continue
     // A shared control does not automatically imply a turnout.
     const joint=[path[0],path.at(-1)].some(q=>dist(q,p)<.01)&&[part.path[0],part.path.at(-1)].some(q=>dist(q,p)<.01)
     const pair=[line.id,obj.id].sort().join('/')
     const turn=joint&&['RR-001/RR-002','RR-005/RR-006','RR-011/RR-012','RR-011/RR-019','RR-014/RR-015'].includes(pair)
     add(at+dist(a,p),obj.name,turn?'Turnout':joint?'Shared point':'Crossing',obj.id,p)
    }
   }
  }
  for(const w of waters)for(let i=1;i<w.length;i++){
   const p=intersection(a,b,w[i-1],w[i])
   if(p)add(at+dist(a,p),'Trinity River','Water crossing',null,p)
  }
  at+=dist(a,b)
 }
 if(part.bridge)add(at/2,'Triple Underpass','Bridge','BR-001',part.path[Math.floor(part.path.length/2)])
 if(part.kind==='P'){
  let s=0
  for(const [i,p] of part.path.entries()){
   if(i)s+=dist(part.path[i-1],p)
   add(s,'Santa Fe Terminal No. '+(4-i),'Customer',null,p)
  }
 }
 return found.sort((a,b)=>a.at-b.at)
}
export function compileRailInventory(city,api,rail,bridge,project){
 const survey=read('county').features.filter(f=>f.kind==='rail')
 // This dedicated right of way is in the streetcar survey. The other
 // tram overlays on city streets are street axes, not track surveys.
 const viaduct=read('streetcar-extensions').roads.find(o=>o.id==='car-viaduct-1')
 survey.push({...viaduct,ref:'D35'})
 const edges=new Map(),owners=new Map(),scope=new Map(),result=[]
 const fingerprint=createHash('sha256')
 const services=api.routes.filter(r=>r.service&&(r.railKeys?.length||r.service.plate==='interurban')).map(r=>{
  const id=api.pamphletId(r.service)
  const arms=rail.routes.filter(a=>a.id===id).flatMap(a=>a.legs.map(l=>l.arm).filter(Number.isInteger))
  return {id,name:r.name,operators:r.service.companies,keys:r.railKeys||[],arms:[...new Set(arms)]}
 })
 // Confirm the shared interior controls in both directions of service.
 // Local car paths have display offsets of up to two feet.
 const shared=path=>viaduct.points.slice(1,-1).every(p=>path.some(q=>dist(p,q)<3))
 check(shared(city.waco),'Texas Electric viaduct connection')
 for(const r of city.routes.filter(r=>r.mode==='Streetcar'&&shared(r.paths.flat()))){
  services.push({id:api.pamphletId(r),name:r.name,operators:['drt'],keys:['viaduct'],arms:[]})
 }
 for(const f of survey){
  const obj=city.objects.find(o=>o.type==='rail'&&o.name===f.name)
  check(obj&&JSON.stringify(obj.paths[0])===JSON.stringify(f.points),'projection mismatch '+f.id)
  f.map=obj.id
  for(let j=1;j<f.points.length;j++){
   const k=key(f.points[j-1],f.points[j])
   if(!edges.has(k))edges.set(k,[])
   edges.get(k).push(f.id+'@'+j)
  }
 }
 const claim=(p,id)=>{
  for(let i=1;i<p.length;i++){
   const k=key(p[i-1],p[i])
   check(!owners.has(k)&&dist(p[i-1],p[i])>.01,'overlap '+id+' / '+owners.get(k))
   owners.set(k,id)
  }
 }
 const limits=[]
 for(const [n,name,type,source,first,last,from,to,owner,keys,aliases,history=[],parent] of lines){
  const f=survey.find(f=>f.id===source),id=idOf(n)
  check(f?.points[first]&&f.points[last]&&!scope.has(id),'invalid range '+id)
  const pick=(a,b)=>a<b?f.points.slice(a,b+1):f.points.slice(b,a+1).reverse()
  const parts=[]
  const add=(suffix,start,end,path,range,servicesFor,extra={})=>{
   const uid=id+'-'+suffix
   check(kinds[suffix[0]]&&path.length>1&&path.flat().every(Number.isFinite)&&!scope.has(uid),'component '+uid)
   scope.set(uid,true);claim(path,uid)
   const links=services.filter(r=>servicesFor(r)).map(r=>r.id)
   parts.push({id:uid,suffix,kind:suffix[0],role:kinds[suffix[0]],from:start,to:end,path,range,feet:length(path),historicalNumber:null,services:links,
    evidence:'Inferred',construction:extra.gap?'Not started':extra.bridge?'Built':'Partial',...extra})
  }
  const bounds=[[first,from],...(cuts[n]||[]),[last,to]]
  if(n===3){
   // Provisional boundary. Do not count the county centerline again as
   // a ninth track, or count station tracks as approach mileage.
   claim(pick(132,137),id)
   claim(pick(137,141),'ST-001')
   limits.push({source,first:137,last:141,id:'ST-001',label:'Union Terminal platforms',provisional:true})
   for(const t of bridge.tracks){
    // Clip the actual curved train centerline at both deck planes.
    const samples=[...t.points].sort((a,b)=>b.z-a.z)
    function edge(z){
     const i=samples.findIndex(p=>p.z<=z)
     if(samples[i]?.z===z)return samples[i]
     check(i>0,'uncovered deck end '+z)
     const a=samples[i-1],b=samples[i]
     return {z,x:a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z)}
    }
    const path=[edge(bridge.north),...samples.filter(p=>p.z<bridge.north&&p.z>bridge.south),edge(bridge.south)]
    const margin=Math.min(...path.map(p=>Math.min(p.x-bridge.west,bridge.east-p.x)-1.75))
    check(margin>=0&&path.length>8,'bridge lead '+t.track)
    add('L'+number(t.track),'North deck limit','South deck limit',path.map(p=>project(p).map(x=>+x.toFixed(3))),
     'BR-001 · lead '+t.track,r=>r.arms.some(i=>t.arms.includes(i)),{bridge:bridge.id,margin,track:t.track})
   }
  }else{
   for(let j=1;j<bounds.length;j++){
    const [a,start]=bounds[j-1],[b,end]=bounds[j]
    const codes=serviceKeys(n,j,keys)
    add((n===17?'L':type==='Connector'?'C':'M')+number(j),start,end,pick(a,b),source+' ['+a+'–'+b+']',
     r=>n===23?r.keys.includes('viaduct')||r.name==='Waco line':n===21?r.name==='Denison line':n===22?r.name==='Waco line':r.keys.some(k=>codes.includes(k)))
   }
  }
  if(n===1){
   // Only trace the documented warehouse complex. No invented link
   // between the last building and the distant main.
   const path=[4,3,2,1].map(i=>{
    const p=city.objects.filter(o=>o.name==='Santa Fe Terminal No. '+i).flatMap(o=>o.paths.flat())
    check(p.length>2,'missing Santa Fe warehouse '+i)
    return [0,1].map(j=>Math.round((Math.min(...p.map(q=>q[j]))+Math.max(...p.map(q=>q[j])))/2))
   })
   add('P001','Warehouse No. 4','Warehouse No. 1',path,'Warehouse centers · 4 to 1',()=>false,{gap:true,underground:true})
  }
  if(n===6){
   const a=survey.find(q=>q.id==='county-rock').points[13],b=f.points[9]
   const path=city.railAccess.frisco,end=path.findIndex(p=>String(p)===String(b))
   check(end>1,'Irving running connection')
   const corner=path[end-1]
   const curve=Array.from({length:21},(_,i)=>a.map((x,j)=>{
    const t=i/20
    return +(x*(1-t)**2+2*t*(1-t)*corner[j]+t*t*b[j]).toFixed(3)
   }))
   add('C001','Irving east turnout','Irving north turnout',curve,'Irving · east leg',r=>r.keys.includes('frisco'),{inferred:true})
  }
  const mapAliases=[]
  if(n===23){
   const overlap=city.objects.find(o=>o.name==='Colorado rail approach')
   const [a,b]=f.points.slice(-2),[c,d]=overlap.paths[0]
   check(!dist(b,d)&&Math.abs(dist(a,b)-dist(a,c)-dist(c,b))<.001,'Colorado overlap')
   mapAliases.push(overlap.id)
  }
  const linked=[...new Set(parts.flatMap(p=>p.services))]
  const record={id,name,type,source,map:f.map,mapAliases,first,last,from,to,owner:companies[owner]||null,aliases,history,
   editorial:!history.includes(name),parent:parent?idOf(parent):null,parts,services:linked,
   operators:[...new Set(services.filter(r=>linked.includes(r.id)).flatMap(r=>r.operators))],
   alignment:n===3?parts.reduce((d,p)=>d+p.feet,0)/parts.length:length(pick(first,last)),
   track:parts.reduce((sum,p)=>sum+(p.gap?0:p.feet),0),sources:[...new Set(f.ref.match(/D\d+/g)||[])],
   issues:gaps[n]||'Check secondary tracks, historical limits, grades and individual switch positions against track charts.'}
  scope.set(id,record);result.push(record)
 }
 const missing=[...edges.keys()].filter(k=>!owners.has(k))
 check(!missing.length,'unassigned '+missing.join(','))
 check(services.every(r=>result.some(o=>o.services.includes(r.id))),'unlinked service')
 const waters=city.objects.filter(o=>o.type==='water'&&o.name==='Trinity River'&&o.shape==='line').flatMap(o=>o.paths)
 for(const line of result){
  check(!line.parent||scope.has(line.parent),'branch '+line.id)
  for(const p of line.parts){
   p.events=events(line,p,result,waters)
   if(line.id==='RR-006'&&p.kind==='C')p.events.push({at:Math.round(p.feet),name:'Frisco main',kind:'Turnout',link:'RR-006/M002',point:p.path.at(-1)})
  }
 }
 const ids=[...new Set(result.flatMap(r=>r.sources).concat(['D01','D12','D290','D301','D96']))]
 const citations=Object.fromEntries(ids.filter(i=>sources[i]).map(i=>[i,sources[i]]))
 const duplicates=[...edges].filter(([,v])=>v.length>1).map(([k,refs])=>({refs,owner:owners.get(k)}))
 // Entry i is the responsible record for controls i and i+1, even
 // when a duplicate source references the same physical edge in reverse.
 const ledger=Object.fromEntries(survey.map(f=>[f.id,f.points.slice(1).map((p,i)=>owners.get(key(f.points[i],p)))]))
 const revision=fingerprint.update(JSON.stringify([ledger,result,services,limits,citations,rail.arms.map(r=>r.points)])).digest('hex').slice(0,12)
 return {revision,ledger,lines:result,services,limits,duplicates,edgeCount:edges.size,citations}
}
