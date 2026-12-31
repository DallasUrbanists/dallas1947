function mountStreetPriorities(root){
 const rows=streetPriorities.streets
 const groups=['Ranked streets','Landmarks','Streetcars','Other transit','Map only','Appendix']
 const ranked=rows.filter(r=>r.rank).sort((a,b)=>a.rank-b.rank)
 const next=['in-progress','available'].flatMap(status=>ranked.filter(r=>r.status===status)).slice(0,3)
 const count=state=>ranked.filter(r=>r.status===state).length
 root.innerHTML=`<small>Dallas · March 1947</small><h1>Street reconstruction priorities</h1>
 <p><strong>${count('complete')} of ${ranked.length} complete</strong> · ${count('in-progress')} in progress · ${count('available')} available</p>
 <p>Next up &nbsp; <b>${next.map(r=>esc(r.street)).join(' · ')||'No available streets'}</b></p>
 <details><summary>How the ranking works</summary>
 <p>Each published landmark counts once per street in its address. Downtown Jefferson counts toward Record. Ties go to more streetcar lines, then more other services, then more distinct cross streets and finally alphabetical order.</p>
 <p>Service estimates use on-street calls or at least 60 feet of nearly parallel route overlap within 3 feet, including regional coaches and interurbans. Opposite numbers count separately. Unconfirmed map tags are excluded. Cross streets include shared vertices, registered junctions and named stop pairs.</p>
 <p>The appendix lists names found only in stop or junction labels. The earlier passes on ${streetPriorities.excluded.map(esc).join(', ')} are outside this queue.</p></details>
 <div class="spFilters"><input type="search" aria-label="Search street inventory" placeholder="Street, landmark or route">
 <select aria-label="Priority group">${groups.map((g,i)=>`<option value="${i}">${g} (${i?rows.filter(r=>r.group===i).length:ranked.length})</option>`).join('')}</select>
 <select aria-label="Reconstruction status"><option value="">All statuses</option>${['available','in-progress','blocked','complete','reference'].map(s=>`<option>${s}</option>`).join('')}</select></div>
 <div role="status"></div><div class="spRows"></div>`
 const [query,group,status]=root.querySelectorAll('input,select')
 const field=(label,list)=>list?.length?`<p><b>${label}</b><br>${list.map(x=>esc(String(x))).join(' · ')}</p>`:''
 function sections(rows){
  if(!rows)return ''
  return '<p><b>Mapped sections · south to north</b><br>Model widths are provisional. Dallas pavement inspections and OpenStreetMap ways describe modern conditions.</p>'+rows.map(s=>{
   const widths=s.readings.map(p=>(p.widthFt?p.widthFt+' ft':'width unknown')+' ('+(p.year||'undated')+', #'+p.id+')')
   const kinds=[...new Set(s.access.map(w=>w.type))]
   return '<p class="spSection"><b>'+esc(s.block)+'</b> · model '+s.provisionalFt+' ft<br>'+esc(widths.length?'Dallas '+widths.join(', '):'No pavement match')+(kinds.length?' · '+esc(kinds.join(', ')):'')+'</p>'
  }).join('')
 }
 function draw(){
  const q=query.value.trim().toLowerCase()
  const matches=(+group.value===5?rows:ranked).filter(r=>
   (!+group.value||r.group===+group.value)&&(!status.value||r.status===status.value)&&
   [r.street,...r.landmarks,...r.streetcars,...r.buses,...r.regional,...r.crossStreets].join(' ').toLowerCase().includes(q))
  root.querySelector('[role=status]').textContent=matches.length+' streets shown'
  root.querySelector('.spRows').innerHTML=matches.map(r=>`<details><summary>
   <strong>${r.rank?'#'+r.rank+' · ':''}${esc(r.street)}</strong> · ${esc(r.status)}
   <span>${r.landmarks.length} landmarks · ${r.streetcars.length} streetcar lines · ${r.buses.length+r.regional.length} other services · ${r.crossStreets.length} cross streets</span></summary>
   <div>${esc(groups[r.group])} · ${r.evidence.map(esc).join(', ')}
   ${r.roadId?`<p><a href="#streets/${esc(r.roadId)}">Open Atlas entry →</a></p>`:''}
   ${r.note?`<p>${esc(r.note)}</p>`:''}
   ${sections(r.sections)}
   ${field('Published landmarks',r.landmarks)}${field('Streetcars',r.streetcars)}
   ${field('Buses and trolley coaches',r.buses)}${field('Regional services',r.regional)}
   ${field('Cross streets',r.crossStreets)}${field('Unconfirmed route tags',r.unconfirmed)}</div></details>`).join('')
 }
 root.addEventListener('input',draw)
 draw()
}
