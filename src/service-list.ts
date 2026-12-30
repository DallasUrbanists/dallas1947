// Shared by the play menu and the embedded map. Keep this module valid JavaScript.
const transitKinds={streetcars:'Streetcars',buses:'Buses & trolley coaches',interurbans:'Electric interurbans',coaches:'Regional & intercity coaches',railroads:'Passenger railroads'}
const transitWords=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const transitAt=(p,d,j,i)=>p.starts[d][j]+(p.rows?.[d]?.[j]||p.daily?.[d]||p.offsets)[i]
function indexServices(plans){
 return plans.filter(p=>!p.reverse).map(p=>{
  const ways=plans.filter(q=>q.id===p.id)
  const fields=[p.code,p.id.split('-')[0],p.label,p.company,p.type,transitKinds[p.group],...ways.flatMap(q=>[q.station,q.to,...q.names])]
  return {p,name:transitWords(p.label),words:transitWords(fields.join(' ')).split(' ')}
 }).sort((a,b)=>{
  const group=k=>Object.keys(transitKinds).indexOf(k)
  return group(a.p.group)-group(b.p.group)||(a.p.kind==='local'?Number(a.p.code)-Number(b.p.code):a.p.label.localeCompare(b.p.label))
 })
}
function serviceDetail(p,query){
 const text=transitWords(query)
 const base=p.kind==='local'?p.type+' · '+p.names[p.first]+' → '+p.names.at(-1):p.company
 if(text.length<3||transitWords(p.label+' '+base).includes(text))return base
 const via=p.names.find(n=>transitWords(n).includes(text))
 return via?base+' · '+via:base
}
function findServices(index,group,query){
 const match=transitWords(query)
 const terms=match.split(' ').filter(Boolean)
 return index.filter(({p,words})=>(!group||group===p.group)&&terms.every(t=>
  /^\d+$/.test(t)?p.code===t||words.includes(t):words.some(w=>w.startsWith(t))))
  .sort((a,b)=>Number(b.name.startsWith(match))-Number(a.name.startsWith(match)))
}
