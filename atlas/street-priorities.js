function mountStreetPriorities(root){
 const rows=streetPriorities.streets
 const groups=['Ranked streets','Landmarks','Streetcars','Other transit','Map only','Appendix']
 const ranked=rows.filter(r=>r.rank).sort((a,b)=>a.rank-b.rank)
 const pending=ranked.filter(r=>r.jobStatus==='available')
 const next=[...pending.filter(r=>r.retry),...pending.filter(r=>!r.retry)].slice(0,3)
 const done=ranked.filter(r=>r.jobStatus==='complete').length
 const history={available:'Not yet assessed','in-progress':'In progress',blocked:'Blocked',complete:'Verified',reference:'Reference only'}
 function remaining(r){
  if(r.note||r.visitor?.limits)return r.note||r.visitor.limits
  if(r.status==='complete')return 'No outstanding questions recorded.'
  const ties=r.crossStreets.slice(0,3)
  return 'Check the 1947 name, both ends and block widths.'+(ties.length?' Confirm the listed connections at '+ties.join(', ')+'.':' Identify crossings from period maps.')
 }
 const count=state=>ranked.filter(r=>r.status===state).length
 root.innerHTML=`<small>Dallas · March 1947</small><h1>Street reconstruction priorities</h1>
 <div class="spTotals">
 <div>Reconstruction jobs<strong>${done} of ${ranked.length} complete</strong>${pending.length} available</div>
 <div>Historical verification<strong>${count('complete')} of ${ranked.length} verified</strong>${count('in-progress')} in progress · ${count('blocked')} blocked</div></div>
 <p>A finished job records what we could reconstruct. Open a street to see which details still need checking.</p>
 <p>Next up &nbsp; <b>${next.map(r=>esc(r.street)).join(' · ')||'No available streets'}</b></p>
 <details><summary>How the ranking works</summary>
 <p>Each published landmark counts once per street in its address. Downtown Jefferson counts toward Record. Ties go to more streetcar lines, then more other services, then more distinct cross streets and finally alphabetical order.</p>
 <p>Service estimates use on-street calls or at least 60 feet of nearly parallel route overlap within 3 feet, including regional coaches and interurbans. Opposite numbers count separately. Unconfirmed map tags are excluded. Cross streets include shared vertices, registered junctions and named stop pairs.</p>
 <p>The appendix lists names found only in stop or junction labels. The earlier passes on ${streetPriorities.excluded.map(esc).join(', ')} are outside this queue.</p></details>
 <div class="spFilters"><input type="search" aria-label="Search street inventory" placeholder="Street, landmark or route">
 <select aria-label="Priority group">${groups.map((g,i)=>`<option value="${i}">${g} (${i?rows.filter(r=>r.group===i).length:ranked.length})</option>`).join('')}</select>
 <select aria-label="Job status"><option value="">All jobs</option><option value="complete">Job complete</option><option value="available">Available</option><option value="claimed">Claimed</option></select>
 <select aria-label="Historical verification"><option value="">All verification stages</option>${Object.entries(history).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></div>
 <div role="status"></div><div class="spRows"></div>`
 const [query,group,job,status]=root.querySelectorAll('input,select')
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
   (!+group.value||r.group===+group.value)&&(!job.value||r.jobStatus===job.value)&&(!status.value||r.status===status.value)&&
   [r.street,r.note,r.visitor?.limits,...r.landmarks,...r.streetcars,...r.buses,...r.regional,...r.crossStreets].join(' ').toLowerCase().includes(q))
  root.querySelector('[role=status]').textContent=matches.length+' streets shown'
  root.querySelector('.spRows').innerHTML=matches.map(r=>`<details><summary>
   <strong>${r.rank?'#'+r.rank+' · ':''}${esc(r.street)}</strong> ${r.rank?`<span class="spState"><b>Job ${esc(r.jobStatus)}</b> · History ${esc(history[r.status])}</span>`:" · Reference only"}
   <span>${r.landmarks.length} landmarks · ${r.streetcars.length} streetcar lines · ${r.buses.length+r.regional.length} other services · ${r.crossStreets.length} cross streets</span></summary>
   <div>${esc(groups[r.group])} · ${r.evidence.map(esc).join(', ')}
   ${r.roadId?`<p><a href="#streets/${esc(r.roadId)}">Open Atlas entry →</a></p>`:''}
    ${!r.roadId&&r.visitor?`<p><a href="#streets/progress-${esc(r.visitor.slug)}">View street progress →</a></p>`:''}
   ${r.rank?`<p class="spVerify"><b>Still to verify</b><br>${esc(remaining(r))}</p>`:''}
   ${sections(r.sections)}
   ${field('Published landmarks',r.landmarks)}${field('Streetcars',r.streetcars)}
   ${field('Buses and trolley coaches',r.buses)}${field('Regional services',r.regional)}
   ${field('Cross streets',r.crossStreets)}${field('Unconfirmed route tags',r.unconfirmed)}</div></details>`).join('')
 }
 root.addEventListener('input',draw)
 draw()
}
