// Resolve an audit against the same compiled inventory the user sees.
// Never expand a parent scope to include a separately inventoried branch.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'

export function railScope(reg,query){
 const normalize=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const q=normalize(query)
 const matches=reg.lines.filter(r=>[r.id,r.name,...r.aliases,...r.history,r.owner,...r.parts.map(p=>p.id)]
  .some(s=>s&&normalize(s)===q))
 if(matches.length!==1)throw Error(matches.length?'Ambiguous railroad. Choose '+matches.map(r=>r.id).join(', '):'Unknown railroad or component. Use a full name or RR ID.')
 const [r]=matches,p=r.parts.find(t=>normalize(t.id)===q)
 const selected=p?[p]:r.parts
 const related=reg.lines.filter(o=>o.parent===r.id||r.parent===o.id).map(o=>o.id)
 const services=reg.services.filter(s=>selected.some(t=>t.services.includes(s.id)))
 const sequence=r.parts.filter(t=>t.kind==='M'||r.type==='Connector')
 const i=sequence.indexOf(p)
 const adjacent=i<0?[]:[sequence[i-1]?.id,sequence[i+1]?.id].filter(Boolean)
 const events=selected.flatMap(t=>t.events.map(e=>({...e,component:t.id})))
 const facilities=reg.limits.filter(l=>l.source===r.source&&(l.first===r.last||l.last===r.first))
 return {
  revision:reg.revision,line:r.id,name:r.name,from:(p||r).from,to:(p||r).to,
  selection:selected.map(({path,events,...rest})=>({...rest,start:path[0],end:path.at(-1)})),
  adjacent,dependencies:[...new Set(events.map(e=>e.link).filter(Boolean))],
  outside:[...r.parts.filter(t=>!selected.includes(t)).map(t=>t.id),...related,...facilities.map(l=>l.id)],
  facilities,services,events,issues:r.issues,sources:r.sources,
  mileageFeet:selected.reduce((n,t)=>n+(t.gap?0:t.feet),0)
 }
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const html=fs.readFileSync(new URL('index.html',import.meta.url),'utf8')
 const reg=JSON.parse(html.split('const railRegister=')[1].split(';\n')[0])
 const query=process.argv.slice(2).join(' ')
 console.log(JSON.stringify(query?railScope(reg,query):reg.lines.map(r=>({
  id:r.id,name:r.name,components:r.parts.map(t=>t.suffix),issues:r.issues
 })),null,2))
}
