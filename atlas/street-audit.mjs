import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {compileStreets} from './street-inventory.mjs'
import {resolveStreet} from './street-scope.mjs'

const inventory=compileStreets()
const {register,issues,queue,baseline,gridReview,junctions}=inventory
const [name,from,to,side,...extra]=process.argv.slice(2)
if(name){
 if(extra.length)throw Error('Expected a street or ID, optional start, end and side')
 const scope=resolveStreet(register,name,{from,to,side})
 const keys=new Set(scope.runs.flat().flatMap(s=>s.grid))
 const pieces=Object.fromEntries([...keys].map(k=>[k,gridReview[k]]))
 const crossings=Object.fromEntries(Object.keys(scope.intersections).map(k=>[k,junctions[k]]))
 const selected=scope.runs.flat()
 const ids=new Set(selected.map(s=>s.id))
 const ends=new Set(Object.keys(scope.intersections))
 const street=register.streets.find(r=>r.id===scope.street)
 const adjacent=street.segments.filter(s=>!ids.has(s.id)&&(ends.has(s.from)||ends.has(s.to))).map(s=>s.id)
 const shared=[...new Set(selected.flatMap(s=>s.sharedWith))].filter(id=>!ids.has(id))
 const exclusions=street.segments.flatMap(s=>!ids.has(s.id)?[s.id]:
  s.faces.filter(f=>!selected.find(t=>t.id===s.id).faces.some(x=>x.id===f.id)).map(f=>f.id))
 const revision=createHash('sha256').update(JSON.stringify([scope,crossings,pieces])).digest('hex').slice(0,16)
 const findings=issues.filter(q=>ids.has(q.id)||keys.has(q.id))
 console.log(JSON.stringify({...scope,revision,adjacent,shared,exclusions,findings,junctions:crossings,gridReview:pieces},null,2))
}else{
 const lines=['# Street register · Atlas coverage','',
  'March 2, 1947 · Phase 09 · Register version '+register.version,'',
  'Main, Commerce, Elm and Jackson extend beyond the downtown grid. See [Main Street](main-street.md), [Commerce Street](commerce-street.md), [Elm Street](elm-street.md) and [Jackson Street](jackson-street.md) for sources and assumptions. The [Wood Street assessment](wood-street.md) explains the conflicting endpoint accounts. See [Young Street](young-street.md) for the lost Preston block. [Pacific Avenue](pacific-street.md) separates the Hawkins ties and the South Pacific listings. The endpoints do not assert historical street termini. Geometry remains in the survey and game sources. For surveyed blocks, directions follow the fixed west-to-east reference. F1 is north and F2 is south.','',
  '**Main Street, Market to Austin, both sides** — RD-001-S003, IN-003 to IN-004. Select RD-001-S003-F1 or RD-001-S003-F2 for a single face. See the [usage guide](street-register.md) for queries and validation rules.','',
  '## Coverage','',
  '| Street | Street ID | Named sections | Segments | Junctions | Grid pieces |',
  '|---|---|---|---:|---:|---:|']
 for(const s of register.streets)lines.push('| '+[s.name,s.id,s.sections.map(t=>t.id).join(', ')||'None',s.segments.length,
  Object.keys(s.intersections).length,new Set(s.segments.flatMap(r=>r.grid)).size].join(' | ')+' |')
 lines.push('', 'The complete game grid has '+baseline.gridPieces+' pieces, including '+baseline.synthetic+
  ' synthetic perimeter links and '+baseline.activeInterior+' active interior pieces. The remaining '+
  (baseline.gridPieces-baseline.synthetic-baseline.activeInterior)+' are inactive interior slots. Reviewed but missing: '+
  (baseline.missing.join(', ')||'none')+'. Disputed alignments: '+(baseline.disputed.join(', ')||'none')+'.','',
  'The graph contains '+baseline.graph.nodes+' nodes and '+baseline.graph.edges+' edges. There are '+
  baseline.downtownSurveys+' downtown observations and '+baseline.mappedOutsideDowntownSurvey+
  ' graph feature IDs outside that observation set. These include '+baseline.outlyingSourceRows+
  ' source rows in outlying.json counted separately in the inventory. Counts describe different source layers and should not be added together.','',
  '## Discrepancies and dependencies','',
  'A shared grid piece cannot be modified in isolation. Check all associated segments before editing. Multiple-piece matches are source associations, not exact curb positions.','')
 for(const o of issues)lines.push('- **'+o.id+'** — '+o.reason)
 for(const s of register.streets){
  if(s.area){
   lines.push('','## '+s.name+' · '+s.id,'',s.area+' · '+s.ref,'',s.segments.map(t=>t.id+' · '+t.source).join(', ')||'Linked blocks · '+s.blocks.join(', '))
   continue
  }
  lines.push('','## '+s.name)
  for(const gap of s.gaps||[])lines.push('',gap.reason)
  lines.push('','| Segment | From | To | Survey | Grid | D08 sheets | Survey evidence |',
   '|---|---|---|---|---|---|---|')
  for(const o of s.segments){
   const end=k=>k+' '+s.intersections[k]
   lines.push('| '+[o.id,end(o.from),end(o.to),o.survey||o.reconstruction,o.grid.join(', '),o.sheets?.join(', '),
    o.unresolved?'Needs review':o.evidence].join(' | ')+' |')
  }
 }
 lines.push('','## Same-name features','',
  'Check continuity and period names before extending a card. Graph presence does not establish street identity.','',
  '| Source ID | Source label | Graph edges | Review |','|---|---|---:|---|')
 for(const o of queue.candidates)lines.push('| '+[o.id,o.name,o.edges,['return-main','trace-main-east','car-junius-1','estimate-787f535c532fd1','estimate-604df11e2ed544','estimate-2436f8afacc1e6'].includes(o.id)?'Main reconstruction control':['return-elm','trace-elm-east','estimate-d35998dc828bc3','estimate-b9fbfd89c42a4a','estimate-f2c480be8a07c4'].includes(o.id)?'Elm reconstruction control':o.id==='estimate-691e3c22a3fcb8'?'Jackson east leg between Pearl and Preston':o.id==='bus-elmWest-1'?'Old Elm spur':/commerce/i.test(o.name)?'See Commerce controls and exclusions':o.state].join(' | ')+' |')
 lines.push('','## Network exceptions','',
  'Network-wide checks include '+baseline.repairs+' repair groups and '+baseline.compiledJoins+' compiled joins from '+
  baseline.joins+' source proposals. Unmatched proposals are listed for review, without inferring a missing connection.','')
 for(const pair of queue.pendingJoins)lines.push('- Join proposal — '+pair.join(' and '))
 for(const [id,entry] of Object.entries(queue.retired))lines.push('- Retired '+id+' → '+entry.keep+'. '+entry.reason)
 lines.push('','Rebuild with `npm run streets` in this checkout. The full local review data is written to `reports/street-register.json`.','')
 fs.mkdirSync('reports',{recursive:true})
 fs.writeFileSync('reports/street-register.json',JSON.stringify(inventory,null,2)+'\n')
 fs.writeFileSync('docs/street-crosswalk.md',lines.join('\n'))
 console.log('Wrote docs/street-crosswalk.md and reports/street-register.json')
}
