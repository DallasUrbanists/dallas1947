// Export the offline Atlas edition. The strip edges are road design envelopes.
// No clipping to assumed lot lines or subtraction of intersecting streets.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>fs.readFileSync(p,'utf8')
const html=read('dist/atlas/index.html')
const {objects,streetRegister}=JSON.parse(html.split('const city=')[1].split(';\n')[0])
const slug=process.argv[2]==='--street'?process.argv[3]:'main'
assert.ok(['main','elm','commerce','jackson','wood','young','pacific'].includes(slug))
const main=streetRegister.streets.find(o=>o.aliases[0].toLowerCase()===slug)
const title=main.aliases[0]
const catalog=JSON.parse(read('atlas/street-register.json')).streets.find(r=>r.id===main.id)
assert.deepEqual(main.segments.map(s=>s.id),catalog.segments.map(s=>s.id),'Rebuild Atlas before exporting')
assert.ok(main.segments.every(s=>s.modern&&s.block),'Missing block comparisons. Rebuild Atlas before exporting.')
const receipt=JSON.parse(html.split('const atlasCoverage=')[1].split(';\n')[0])
assert.equal(receipt.revision,JSON.parse(read('atlas/coverage-review.json')).revision,'Review coverage before exporting')
const dallas=JSON.parse(read('atlas/'+slug+'-dallas.json'))
const lonlat=([x,y])=>[+(-96.7998+x*.3048/93684).toFixed(8),+(32.7776-y*.3048/110906).toFixed(8)]
const output='reports/'+slug+'-street'
fs.mkdirSync(output,{recursive:true})
const files=[]
const save=(name,data)=>{
 fs.writeFileSync(output+'/'+name,data)
 files.push(name)
}
function write(name,features){
 save(name+'.geojson',JSON.stringify({type:'FeatureCollection',name,features},null,2)+'\n')
}
// Sections can change inside one block. Only dissolve boundaries that have
// identical offsets, walk widths and lane counts. Keep one overview row per ID.
function sections(b){
 const same=b.parts.every(t=>String([t.curbs,t.walks,t.lanes])===String([b.parts[0].curbs,b.parts[0].walks,b.parts[0].lanes]))
 return same?[{...b.parts[0],from:0,to:b.alignment.span}]:b.parts
}
const strips=[],lines=[]
const runs=[]
for(const s of main.segments){
 const last=runs.at(-1)?.at(-1)
 if(!last||last.to!==s.from){
  if(last)assert.ok(main.gaps.some(g=>g.from===last.to&&g.to===s.from))
  runs.push([])
 }
 runs.at(-1).push(s)
}
for(const run of runs){
const registered=run.map(s=>{
 const pts=objects[s.object].paths[0]
 return s.vertices[0]?pts.toReversed():pts
})
// A tiny chord can be shorter than the adjacent miter setbacks on the
// inside of a bend (Commerce at Dealey). Keep the full registered axis for
// centerlines and stationing. Simplify only the strip guide, never a junction.
const paths=registered.map(pts=>pts.filter(([x,y],j)=>{
 if(!j||j===pts.length-1)return true
 const [a,b]=pts[j-1],[c,d]=pts[j+1]
 if(Math.hypot(x-a,y-b)>=2||Math.hypot(x-c,y-d)<2)return true
 const displacement=Math.abs((x-a)*(d-b)-(y-b)*(c-a))/Math.hypot(c-a,d-b)
 return !(displacement<0.1)
}))
const axis=paths.flatMap((p,i)=>i?p.slice(1):p)
const step=([x,y],[u,v])=>{
 const length=Math.hypot(u-x,v-y)
 assert.ok(length>0)
 return [(v-y)/length,(x-u)/length]
}
// A shared miter at each tie lets pavement of equal width meet exactly.
const normal=axis.map((p,i)=>{
 const a=i?step(axis[i-1],p):step(p,axis[1])
 const b=i+1<axis.length?step(p,axis[i+1]):a
 const k=1+a[0]*b[0]+a[1]*b[1]
 assert.ok(k>1,'Unexpected street reversal')
 return [(a[0]+b[0])/k,(a[1]+b[1])/k]
})
let first=0
for(const [i,s] of run.entries()){
 const {id,modern:m,block:b}=s,p=b.parts[0]
 const parts=sections(b),last=parts.at(-1)
 for(const q of parts)assert.equal(q.curbs[0]+q.curbs[1],p.curbs[0]+p.curbs[1],'Split pavement width '+id)
 const properties={id,...s.claims?{run:runs.indexOf(run)+1,north_curb_ft:p.curbs[0],south_curb_ft:p.curbs[1],north_face:s.faces[0].id,south_face:s.faces[1].id,flow:s.flow,claims:s.claims.join(' / '),gap_before:main.gaps?.find(g=>g.to===s.from)?.reason||''}:{},from:main.intersections[s.from],to:main.intersections[s.to],start_ft:m.start,end_ft:m.end,
  path_ft:b.alignment.surveyLength,bearing_deg:b.alignment.bearing,section_ft:b.alignment.span,
  pavement_ft:p.curbs[0]+p.curbs[1],north_walk_ft:p.walks[0],south_walk_ft:p.walks[1],lanes:p.lanes,
  ...['commerce','jackson','wood','young','pacific'].includes(slug)?{sections:parts.length,change_at_section_ft:parts.slice(1).map(t=>t.from).join(' / '),
   final_north_curb_ft:last.curbs[0],final_south_curb_ft:last.curbs[1],final_north_walk_ft:last.walks[0],final_south_walk_ft:last.walks[1]}:{},
  ...['jackson','wood','young','pacific'].includes(slug)?{north_curb_use:p.use[0]??"No reading",south_curb_use:p.use[1]??"No reading",city_operations:m.operations.map(o=>o.operation).join(' / '),osm_highways:m.access.map(o=>o.kind).join(' / ')}:{},
  ...['wood','young','pacific'].includes(slug)?{alignment_status:s.pieces[0].alignment,modern_match:m.segments.length?'Nearby pavement':'No surviving roadway match',north_sites:b.faces[0].sites.length,south_sites:b.faces[1].sites.length}:{},
  low_local_ft:Math.min(...b.stations.map(a=>a.y)),high_local_ft:Math.max(...b.stations.map(a=>a.y)),
  basis:s.basis||'Downtown grid, D08 plates '+s.plates.join(' / ')+(['young','pacific'].includes(slug)?'':' and D288 p. 26'),
  scope:s.reconstruction?'Atlas reconstruction':'Existing downtown grid',
  note:s.note||'Dimensions inferred from a later pattern. Exact 1947 curbs open.',
  city_inspection_years:m.inspections.join(' / '),city_widths_ft:m.widths.join(' / '),
  city_walk_left_ft:m.sidewalks[0].join(' / '),city_walk_right_ft:m.sidewalks[1].join(' / '),
  city_pavement_ids:m.segments.join(' / '),osm_way_ids:m.ways.join(' / ')}
 const pts=paths[i]
 assert.deepEqual(pts[0],axis[first])
 lines.push({type:'Feature',id,properties,geometry:{type:'LineString',coordinates:registered[i].map(lonlat)}})
 const at=[0],raw=registered[i]
 let station=0
 for(let k=1;k<raw.length;k++){
  station+=Math.hypot(raw[k][0]-raw[k-1][0],raw[k][1]-raw[k-1][1])
  if(raw[k]===pts[at.length])at.push(station)
 }
 const fraction=t=>t/b.alignment.span*at.at(-1)
 for(const [part,q] of parts.entries()){
 const start=fraction(q.from),end=fraction(q.to)
 // Map local game stations onto the registered path by arclength, even
 // when the survey length differs. Cut both sides at the same fraction.
 const edge=w=>{
  const points=pts.map(([x,y],j)=>[x+w*normal[first+j][0],y+w*normal[first+j][1]])
  const cut=t=>{
   const i=at.findIndex(v=>v>=t)
   if(at[i]===t)return points[i]
   assert.ok(i>0,'Invalid section station '+id)
   const f=(t-at[i-1])/(at[i]-at[i-1])
   return points[i].map((v,k)=>points[i-1][k]*(1-f)+v*f)
  }
  return [cut(start),...points.filter((_,k)=>at[k]>start&&at[k]<end),cut(end)].map(lonlat)
 }
 const [n,d]=q.curbs
 for(const [kind,lo,hi,face] of [['pavement',-d,n,null],['north walk',n,n+q.walks[0],s.faces[0].id],
  ['south walk',-d-q.walks[1],-d,s.faces[1].id]]){
  if(hi===lo)continue
  const ring=edge(lo).concat(edge(hi).reverse())
  ring.push(ring[0])
  const area=ring.slice(1).reduce((sum,[x,y],i)=>sum+(x-ring[i][0])*(y+ring[i][1]-2*ring[0][1]),0)
  assert.ok(area<0,'Invalid ring '+id)
  strips.push({type:'Feature',properties:{id,kind,face,part:part+1,section_from_ft:q.from,section_to_ft:q.to,low_offset_ft:lo,high_offset_ft:hi,width_ft:hi-lo,scope:properties.scope},
   geometry:{type:'Polygon',coordinates:[ring]}})
 }
 }
 first+=pts.length-1
}
}
assert.equal(lines.length,main.segments.length)
assert.equal(strips.length,main.segments.reduce((n,s)=>n+sections(s.block).reduce((sum,p)=>sum+1+p.walks.filter(Boolean).length,0),0))
function side([x,y],[a,b],[c,d]){return (a-x)*(d-y)-(b-y)*(c-x)}
for(const {properties,geometry} of strips){
 const [p]=geometry.coordinates
 assert.deepEqual(p[0],p.at(-1))
 for(let i=1;i<p.length;i++)for(let j=i+2;j<p.length;j++){
  const [a,b,c,d]=[p[i-1],p[i],p[j-1],p[j]]
  assert.ok(!(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0),'Self-intersection '+properties.id+' '+properties.kind)
 }
}
if(main.spur){
 const {path,...properties}=main.spur
 write(title+' 1947 - spur',[{type:'Feature',properties,geometry:{type:'LineString',coordinates:path.map(lonlat)}}])
}
if(fs.existsSync('atlas/'+slug+'-model.json')){
 for(const f of ['model','history','dallas','osm','queries']){
  const name=slug+'-'+f+'.json'
  save(name,fs.readFileSync('atlas/'+name))
 }
 save('profiles.json',JSON.stringify(Object.fromEntries(main.segments.map(s=>[s.id,{
  datum:'Local feet along section',stations:s.block.stations.map(({at,y})=>[at,y])
 }])),null,2)+'\n')
 const osm=JSON.parse(read('atlas/'+slug+'-osm.json'))
 write('OpenStreetMap modern - ways',osm.ways.map(({way,geometry,tags,role,snapshot})=>({
  type:'Feature',id:way,properties:{way,...tags,credit:'© OpenStreetMap contributors',license:osm.license,role,date:snapshot||osm.timestamp_osm_base},
  geometry:{type:'LineString',coordinates:geometry}
 })))
 save('block-matches.json',JSON.stringify(Object.fromEntries(main.segments.map(s=>[s.id,s.modern])),null,2)+'\n')
}
if(!fs.existsSync('atlas/'+slug+'-model.json')){
 for(const f of ['dallas','osm'])save(slug+'-'+f+'.json',fs.readFileSync('atlas/'+slug+'-'+f+'.json'))
}
write(title+' 1947 - centerline',lines)
write(title+' 1947 - pavement and walks',strips)
for(const key of ['pavement','walks','missing','ramps',...slug!=='main'?['city','cbd','plan','lights','signs','signals','terrain']:[]]){
 write('Dallas modern - '+key,dallas[key].filter(r=>key!=='signals'||r.name.toLowerCase().split(/[^a-z]+/).includes(slug)).map(({geometry, ...properties})=>({
  type:'Feature',properties,geometry:{type:typeof geometry[0]==='number'?'Point':'LineString',coordinates:geometry}
 })))
}
const rows=lines.map(f=>f.properties)
const notes=read('docs/'+slug+'-street.md')
 .replace(/\[Open [^\]]+\]\([^)]*\)/,'Open **'+main.name+' Atlas.html** in a browser')
 .replace(/\[([^\]]+)\]\(\.\.\/atlas\/([a-z]+-[^)]+\.json)\)/g,(all,label,file)=>fs.existsSync(output+'/'+file)?'['+label+']('+file+')':label+' ('+file+')')
 .replace(/\[([^\]]+)\]\(\.\.\/([^)]+)\)/g,'$1 (project file $2)')
save('Read me.md',notes)
const csv=[Object.keys(rows[0]),...rows.map(Object.values)].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
save(title+' 1947.csv','\ufeff'+csv+'\r\n')
save(main.name+' Atlas.html',html.replace('<script>',"<script>if(!location.hash)location.hash='streets/"+main.id+"';\n"))
fs.writeFileSync(output+'/edition-files.json',JSON.stringify(files,null,2)+'\n')
console.log(main.name,rows.length,rows.at(-1).end_ft,'ft',strips.length,'pavement and walk polygons')
