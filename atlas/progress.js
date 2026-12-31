// Keep the report mounted across navigation so Back retains the reader's filters.
function showAtlasProgress(){
 const report=$('#atProgress')
 report.hidden=false
 if(report.querySelector('.atBody'))return
 const {revision,review,groups,discovery}=atlasCoverage
 const metrics={identified:'Identified',modeled:'Modeled',partial:'Partial',tested:'Tested',verified:'Verified',disputed:'Disputed',missing:'Missing'}
 const jump=(path,label)=>website?`<a href="#${esc(path)}" data-jump="${esc(path)}">${esc(label)} ↗</a>`:`<button data-jump="${esc(path)}">${esc(label)} ↗</button>`
 report.innerHTML=`<h1 id="atTitle">Coverage</h1>
 <p><a href="#street-priorities">Street reconstruction priorities →</a></p>
 <div class="atBody">
 <div class="atScope"><h3>Downtown street survey</h3><strong>${discovery.assigned} of ${discovery.observed} ranges assigned</strong>
 <progress value="${discovery.assigned}" max="${discovery.observed}" aria-label="Survey ranges assigned"></progress>
 <p>${discovery.observed-discovery.assigned} ranges await a block assignment. Outside this survey, ${discovery.outside.toLocaleString('en-US')} map features are tracked separately.</p>
 <div>${jump('streets/RD-004','Jackson Street')} ${jump('streets/RD-004/S006','Poydras to Kendall')}</div></div>
 <details class="atQueue"><summary>Open questions and next blocks</summary>
 <p>Check the position of Kendall before placing buildings on Jackson. Compare ${jump('streets/RD-004/S006','Poydras to Kendall')} and ${jump('streets/RD-004/S007','Kendall to Field')} together.</p>
 <p>Review ${jump('streets/RD-005/S014','Wood from Harwood to Pearl')} and Harwood from Young to Wood. Projected building fronts overlap at these two approaches. Check Sanborn sheet 15 before moving either street.</p>
 <p>${discovery.candidates} same-name features need an identity check. ${discovery.pending} proposed joins remain open. Neither count adds a block to the register.</p></details>
 <p>Each row has its own denominator. Modeled means fully built. Tested counts passing checks at the current revision. Historical verification is independent.</p>
 <div class="atFilters"><label>Inventory <select><option value="">All inventories</option>${groups.map(g=>`<option>${esc(g.name)}</option>`).join('')}</select></label>
 <label><input type="checkbox"> Gaps and disputes only</label></div>
 <div class="atRows"></div>
 <p>Photos has no published inventory yet. The map displays records from the other inventories.</p>
 <small>Data ${esc(revision)} · ${review?'Review '+esc(review):'No saved review'}</small></div>`
 const [filter,gaps]=report.querySelectorAll('select,input')
 function row({label,counts:c,evidence,issues}){
  const status=Object.entries(evidence).map(([k,n])=>n+' '+k.toLowerCase()).join(' · ')
  const names=[...new Set(issues.map(q=>q.label))]
  return `<details><summary><b>${esc(label)}</b><span class="atNumbers">${Object.entries(metrics).map(([key,name])=>`<span aria-label="${name} ${c[key]}" class="${c[key]&&['disputed','missing'].includes(key)?'atFlag':''}"><small>${name}</small>${c[key]}</span>`).join('')}</span></summary>
   <div class="atNotes">${esc(status)}<br>${c.identified-c.tested-c.correction} untested · ${c.correction} require correction · ${c.stale} outdated · ${c.added} newly identified
    ${names.length?`<p>Review ${names.map(name=>/^RR-\d+-[A-Z]\d+$/.test(name)?jump('railroads/'+name.slice(0,6)+'/'+name.slice(7),name):/^(AL|SR|IN)-\d+$/.test(name)?jump('streets/'+name,name):esc(name)).join(', ')}</p>`:''}</div></details>`
 }
 function render(){
  report.querySelector('.atRows').innerHTML=groups.map(g=>{
   if(filter.value&&filter.value!==g.name)return ''
   const rows=g.rows.filter(({counts:c})=>!gaps.checked||c.missing||c.disputed||c.partial||c.correction||c.stale)
   if(!rows.length)return ''
   return `<section><h3>${jump(g.target,g.name)}</h3><p>${esc(g.note)}</p>
   <div class="atLegend" aria-hidden="true">${Object.values(metrics).map(s=>`<span>${s}</span>`).join('')}</div>${rows.map(row).join('')}</section>`
  }).join('')||'<p>No matching gaps in this inventory.</p>'
 }
 filter.onchange=gaps.onchange=render
 report.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.dataset.jump)navigateAtlas(button.dataset.jump)
 }
 render()
}
