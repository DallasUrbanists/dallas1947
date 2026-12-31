// Audit order is fixed by the register, independent of the map and travel direction.
const key=value=>value.trim().toLowerCase().replaceAll('.','').replace(/\s+/g,' ')
const named=(record,value)=>[record.id,record.name,...record.aliases||[]].some(s=>key(s)===key(value))

function boundary(street,name){
 const matches=Object.entries(street.intersections).filter(([id,label])=>
  key(id)===key(name)||key(label)===key(name)||key(label+' Street')===key(name))
 if(matches.length!==1)throw Error('Unknown or ambiguous boundary: '+name)
 return matches[0][0]
}

// Sections are overlays. Fractions are measured along the fixed reference path.
function clip(street,segments,{from,to,start=0,end=1}){
 const a=boundary(street,from),b=boundary(street,to)
 let i=segments.findIndex(s=>s.from===a),j=segments.findIndex(s=>s.to===b)
 if(i<0||j<i){
  i=segments.findIndex(s=>s.from===b)
  j=segments.findIndex(s=>s.to===a)
 }
 if(i<0||j<i||start<0||start>=1||end<=0||end>1||(i===j&&start>=end))
  throw Error('Invalid street range: '+from+' to '+to)
 return segments.slice(i,j+1).map((s,n)=>({...s,range:[n===0?start:0,n+i===j?end:1]}))
}

export function resolveStreet(register,query,{from,to,side='both',district}={}){
 const retired=register.history?.find(h=>key(h.id)===key(query))
 if(retired)throw Error('Retired ID. Reassess evidence for '+retired.successors.join(', '))
 const matches=[]
 for(const street of register.streets){
  if(district&&key(street.district||'')!==key(district))continue
  if(named(street,query))matches.push({street})
  for(const range of street.catalogRanges||[])if(named(range,query))matches.push({street,range})
  for(const section of street.sections)if(named(section,query))matches.push({street,section})
  for(const s of street.segments){
   if(key(s.id)===key(query))matches.push({street,segment:s})
   for(const face of s.faces)if(key(face.id)===key(query))matches.push({street,segment:s,face})
  }
  for(const id of Object.keys(street.intersections))if(!street.sharedJunctions?.[id]&&key(query)===key(id))matches.push({street,junction:id})
 }
 if(!matches.length)throw Error('Unknown street or ID: '+query)
 if(matches.length>1)throw Error('Ambiguous street: '+matches.map(m=>m.street.id).join(', '))
 const {street,range,section,segment,face,junction}=matches[0]
 let selected=street.segments.map(s=>({...s,range:[0,1]}))
 if(section||range)selected=clip(street,selected,section||range)
 if(segment)selected=selected.filter(s=>s.id===segment.id)
 if(junction)selected=selected.filter(s=>s.from===junction||s.to===junction)
 if(from||to){
  if(!from||!to)throw Error('Supply both boundaries')
  const wanted=clip(street,street.segments,{from,to})
  const ids=new Set(wanted.map(s=>s.id))
  selected=selected.filter(s=>ids.has(s.id))
  if(selected.length!==ids.size)throw Error('Range exceeds selected scope')
 }
 for(const s of selected){
  s.faces=s.faces.filter(f=>(!face||f.id===face.id)&&(key(side)==='both'||key(side)===f.side))
  if(!s.faces.length&&key(side)!=='both')throw Error('Invalid block face: '+side)
 }
 const runs=[]
 for(const s of selected){
  const prior=runs.at(-1)?.at(-1)
  if(!prior||prior.to!==s.from||prior.unresolved||s.unresolved)runs.push([])
  runs.at(-1).push(s)
 }
 const intersections=Object.fromEntries(selected.flatMap(s=>[s.from,s.to]).filter(Boolean).map(id=>[id,street.intersections[id]]))
 return {street:street.id,name:street.name,type:street.type,area:street.area,blocks:street.blocks,ref:street.ref,publicAccess:street.publicAccess,section:section?.id,junction,reference:street.reference,
  intersections,runs,gaps:(street.gaps||[]).filter(g=>intersections[g.from]&&intersections[g.to])}
}
