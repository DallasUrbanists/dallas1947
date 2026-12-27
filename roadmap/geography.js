// Geographic lenses point to the existing scored leaves. Never add another
// canonical task for a second address, frontage, historical use or route.
const geo=snapshot.places
const neighborhoods=new Map(),blocks=new Map(),byBuilding=new Map()
const unscored=()=>[null,null,null]
const uniqueChecks=rows=>[...new Map(rows.map(t=>[t.key,t])).values()]
function lens(name,rows){
 const leaves=uniqueChecks(rows)
 function subset(n){
  if(!n.children)return n
  const children=n.children.map(c=>c.children?subset(c):keys.has(c.key)?c:null).filter(Boolean)
  if(!children.length)return null
  const leaves=children.flatMap(c=>c.leaves)
  return {...n,children,leaves,score:mean(leaves)}
 }
 const keys=new Set(leaves.map(t=>t.key))
 const children=trees.flatMap(n=>n.children.filter(c=>c.leaves.some(x=>keys.has(x.key))).map(subset))
 return {name,children,leaves,score:leaves.length?mean(leaves):unscored()}
}
for(const [index,d] of areas.entries())for(const n of d.neighborhoods){
 if(!/^[a-z][a-z-]*$/.test(n.id)||neighborhoods.has(n.id))throw Error('Invalid neighborhood ID')
 neighborhoods.set(n.id,{...n,index,links:[]})
}
for(const b of atlas.buildings){
 if(!blocks.has(b.block)){
  const facts=snapshot.blockFacts[b.block]||{}
  blocks.set(b.block,{code:b.block,index:areas.findIndex(d=>d.id===(facts.district||'downtown')),facts,sections:[],links:[],streets:[],properties:[]})
 }
 blocks.get(b.block).sections.push(b)
}
for(const r of snapshot.memberships){
 const n=neighborhoods.get(r.neighborhood),b=blocks.get(r.block)
 if(!b||!n||n.index!==b.index||!['Primary','Secondary','Historical'].includes(r.type)||
   !['Documented','Probable','Inferred','Unresolved'].includes(r.confidence)||
   !r.period||!r.evidence||!r.notes||!r.sources.length||
   r.sources.some(id=>!snapshot.references[id]&&!geo.sources.some(s=>s.id===id))||
   b.links.some(l=>l.neighborhood===n.id||l.type==='Primary'&&r.type==='Primary'))
   throw Error('Invalid membership '+r.block)
 b.links.push(r);n.links.push(r)
}
for(const road of atlas.downtown){
 // Use only the explicit Survey attribution on the independent street record.
 for(const id of road.note.match(/Survey ([A-Z0-9, ]+)/)?.[1].split(', ')||[])blocks.get(id)?.streets.push(road)
}
const landmarkNames={'A8-P15':'Palace Theatre','F8-P04':'Paramount Film Exchange','E8-P02':'Dallas Film Exchange'}
for(const b of blocks.values()){
 const groups=new Map(),code=b.code
 b.sheets=[...new Set(b.sections.map(s=>s.sheet))]
 b.places=geo.places.filter(p=>p.blocks.includes(code))
 b.topics=Object.keys(geo.topics).filter(t=>geo.topics[t].split(' ').includes(code))
 for(const s of b.sections){
  const id=s.name||s.id
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(s)
 }
 for(const sections of groups.values()){
  const first=sections[0],id=first.id
  const name=sections.map(s=>landmarkNames[s.id]).find(Boolean)||first.name||first.address||id
  const prop={id,name,sections,block:code,leaves:uniqueChecks(sections.flatMap(s=>bySection.get(s.id)?.leaves||[]))}
  prop.score=prop.leaves.length?mean(prop.leaves):unscored()
  b.properties.push(prop)
  for(const s of sections)byBuilding.set(s.id,prop)
 }
 b.properties.sort((a,b)=>Number(!!b.sections[0].name)-Number(!!a.sections[0].name)||a.name.localeCompare(b.name,'en',{numeric:true}))
 const nearby=new Set(b.streets.map(r=>r.name))
 const routes=Object.entries(geo.corners).filter(([key])=>key.split('|').every(s=>nearby.has(s))).flatMap(([,ids])=>ids)
 const prefixes=[...(geo.facilities[code]||[]),...new Set(routes.map(i=>'transit/local/'+i+'/'))]
 b.shared=tasks.filter(t=>prefixes.some(p=>p.endsWith('/')?t.key.startsWith(p):t.key===p))
 // If the only site was excluded, keep street context but do not give
 // that unscored block credit from neighboring work.
 const own=b.properties.flatMap(p=>p.leaves)
 const adjacent=b.streets.flatMap(r=>streetIndex.get(r.id)||[])
 const rows=own.length?[...own,...adjacent,...b.shared]:[]
 Object.assign(b,lens('Block '+code,rows))
 b.id=code
 const terms=searchText([code,...b.places.map(p=>p.name),...b.links.map(r=>neighborhoods.get(r.neighborhood).name)].join(' '))
 for(const t of b.leaves)t.search+=' '+terms
}
for(const n of neighborhoods.values()){
 const current=n.links.filter(l=>l.type!=='Historical'&&l.confidence!=='Unresolved')
 n.codes=current.map(l=>l.block)
 Object.assign(n,lens(n.name,n.codes.flatMap(id=>blocks.get(id).leaves)))
 if(n.anchor&&!n.codes.includes(n.anchor))throw Error('Unknown neighborhood anchor')
}
