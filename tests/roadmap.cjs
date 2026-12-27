// Read-only release checks. No private inputs or network calls.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const sha256=text=>require('node:crypto').createHash('sha256').update(text).digest('hex')
const json=path=>JSON.parse(fs.readFileSync(path,'utf8'))

;(async()=>{
 const {inventory,validate,renderRoadmap}=await import('../roadmap/build.mjs')
 const {surveyHeights}=await import('../roadmap/survey-sync.mjs')
 const page=fs.readFileSync('roadmap/index.html','utf8')
 const game=fs.readFileSync('index.html','utf8')
 const data=inventory()
 assert(page===renderRoadmap(data),'Standalone roadmap is stale. Run npm run roadmap:sync.')
 assert(JSON.parse(game.match(/const ROADMAP_PAGE=(.*);\n/)[1])===page,'Embedded roadmap differs from public page.')
 if(fs.existsSync('dist/index.html'))assert(game===fs.readFileSync('dist/index.html','utf8'),'Offline game differs from root.')
 new vm.Script(page.split('<script>')[1].split('</script>')[0])
 await require('./roadmap-ui.cjs')(page)
 const m=validate(data)
 const {atlas,snapshot,trees,city,tasks,records,byKey,bySection,siteIndex,counts,milestones}=m
 const score=(key,state=m)=>Array.from(state.byKey.get(key).score)
 const districts=snapshot.districts
 const names=['Downtown','Deep Ellum','North Dallas','Little Mexico (El Barrio)','Oak Lawn','East Dallas',
  'The Cedars','Fair Park','South Dallas','Oak Cliff','Love Field','Preston Hollow','Vickery',
  'White Rock Lake','Lisbon','Honey Springs']
 assert.deepEqual(districts.map(d=>d.name),names)
 assert.equal(new Set(districts.map(d=>d.id)).size,16)
 assert.equal(m.regionalIndex,16)
 assert.equal(trees.length,17)
 assert.deepEqual(Array.from(trees.slice(0,m.regionalIndex),d=>d.name),names)
 assert.equal(city,trees[0])
 assert.equal(districts[0].id,'downtown')
 for(const [i,d] of districts.entries()){
  assert(Array.isArray(d.aliases)&&Array.isArray(d.neighborhoods),d.name)
  assert(d.historicalName&&d.sources.length,d.name)
  for(const place of [d,...d.neighborhoods]){
   assert(['Probable','Inferred','High'].includes(place.nameConfidence),place.name)
   assert(['Unknown','High for square','High for core','Partial','Unresolved'].includes(place.boundaryConfidence),place.name)
   assert(!['geometry','polygon','points','rings','bounds'].some(key=>key in place),place.name)
  }
  if(i){
   assert.equal(trees[i].leaves.length,6)
   assert(trees[i].leaves.every(t=>t.key.startsWith('plan/'+d.id+'/')),d.name)
  }
 }
 for(const [alias,id] of [['uptown','north'],['uptown','little-mexico'],['old east dallas','east'],
  ['west end historic district','downtown'],['tenth street','cliff']]){
  const district=trees[districts.findIndex(d=>d.id===id)]
  assert(district?.leaves.every(t=>t.search.includes(alias)),alias+' should find '+id)
 }
 assert(trees.slice(1).every(n=>n.score.every(v=>!v)))
 assert.equal(city.children.length,2)
 assert.equal(city.leaves.length,3748)
 assert.deepEqual(Array.from(counts(city.leaves)),[806,3690,791])
 assert.deepEqual(Array.from(city.score,n=>Math.round(100*n)),[25,86,16])
 assert.equal(tasks.length,5653)
 assert.equal(tasks.length,byKey.size)
 // Prototype 07 had 5,599 checks. Only the six unstarted Uptown plan rows
 // were retired. Compare all other keys, statuses, priorities and scores in
 // deterministic key order, excluding the ten newly introduced plans.
 const retained=[...byKey.keys()].filter(k=>!k.startsWith('plan/')||/^plan\/(east|deep|south|cedars|cliff)\//.test(k))
  .sort().map(key=>{
   const {evidence,build,review,phase,score}=byKey.get(key)
   return [key,evidence,build,review,phase,score]
  })
 assert.equal(retained.length,5593)
 assert.equal(sha256(JSON.stringify(retained)),'c90884cdb696850a116748d230ac4a4b28be79324dab49cab7bca84ba07ed1ac',
  'Review changes to Prototype 07 progress before accepting a new baseline')
 assert.equal(milestones.reduce((n,_,i)=>n+tasks.filter(t=>t.phase===i).length,0),tasks.length)
 assert(!/libfile_|C:\\Users\\|@gmail\.com|@dallasurbanists\./i.test(page),'Private references in public data')
 for(const n of records.values()){
  assert(n.score.every(s=>s>=0&&s<=1),n.name)
  assert(n.score[2]<=n.score[0]&&n.score[2]<=n.score[1],n.name)
  if(n.children){
   const entries=n.pool?n.leaves:n.children
   for(const i of [0,1,2])assert.equal(n.score[i],entries.reduce((v,c)=>v+c.score[i],0)/entries.length,n.name)
  }else{
   assert(milestones[n.phase])
   assert.equal(n.score[2],+!!(n.score[0]&&n.score[1]&&n.review==='match'))
  }
 }
 for(const i of [0,1,2]){
  assert.equal(city.score[i],(city.children[0].score[i]+city.children[1].score[i])/2)
  assert.equal(m.citywide[i],city.score[i]/16,'Each district counts once. Regional observations are separate.')
 }
 const ll=([x,y])=>x>-96.87&&x< -96.74&&y>32.72&&y<32.84
 assert(atlas.buildings.every(b=>b.rings.length&&b.rings.every(r=>r.length>=3&&r.every(ll))))
 assert.equal(new Set(atlas.buildings.map(b=>b.block)).size,snapshot.blocks)
 // D6E contains only excluded section D6E-P01. Keep it in survey coverage
 // without manufacturing a scored building or an empty progress denominator.
 assert.equal(snapshot.blocks,82)
 assert.equal(m.neighborhoods.size,18)
 assert.equal(m.blocks.size,82)
 assert.equal(m.byBuilding.size,862)
 assert.equal(m.neighborhoods.get('market').codes.length,0)
 assert(m.neighborhoods.get('market').score.every(x=>x===null))
 assert.equal(m.blocks.get('D6E').leaves.length,0)
 assert.equal(m.blocks.get('A9N').links.length,0)
 assert.equal(m.blocks.get('A9S').links[0].neighborhood,'theater')
 assert.equal(m.blocks.get('C9').links.length,2)
 assert.equal(m.byBuilding.get('A8-P15').leaves.length,6)
 assert.equal(m.byBuilding.get('F8-P04').leaves.length,9)
 assert.equal(m.neighborhoods.get('finance').nameConfidence,'Probable')
 assert(!m.neighborhoods.get('film').codes.includes('D7'))
 assert.equal(m.blocks.get('C11').facts.number,'108 on plates · 106 on keys?')
 for(const [id,b] of m.blocks){
  assert(b.facts.number&&b.facts.bounds,id)
  assert(b.sheets.length>0)
  assert(b.links.filter(l=>l.type==='Primary').length<=1)
  assert.equal(b.sections.length,atlas.buildings.filter(s=>s.block===id).length)
 }
 for(const area of [...m.blocks.values(),...m.neighborhoods.values()]){
  const keys=area.leaves.map(t=>t.key)
  assert.equal(keys.length,new Set(keys).size)
  assert(area.leaves.every(t=>m.byKey.get(t.key)===t))
  assert.equal(area.children.flatMap(t=>t.leaves).length,keys.length)
 }
 const overlap=['shopping','finance'].flatMap(id=>m.neighborhoods.get(id).leaves)
 const merged=m.lens('Shared checks',overlap)
 assert(merged.leaves.length<overlap.length)
 assert.equal(merged.leaves.length,new Set(overlap.map(x=>x.key)).size)
 const row=merged.leaves.find(t=>t.key.startsWith('street/'))
 assert(row)
 assert.equal(m.lens('Repeat',[row,row]).leaves.length,1)
 assert.throws(()=>change('roadmap/memberships.json',doc=>doc.push(doc[0])),/Invalid membership/)
 assert.throws(()=>change('roadmap/memberships.json',doc=>{doc[0].block='XX'}),/Invalid membership/)
 assert.equal(m.blockIndex.length,81)
 const blocks=new Map(Array.from(m.blockIndex,b=>[b.name,b]))
 assert.equal(blocks.size,m.blockIndex.length)
 assert(!blocks.has('Block D6E'))
 assert(m.blockIndex.every(b=>b.parent.name==='Survey blocks'))
 assert.equal(atlas.buildings.length,snapshot.eligible+snapshot.excluded)
 assert.equal(siteIndex.size,snapshot.shown)
 assert.equal(bySection.size,snapshot.eligible)
 // These private-source comparisons were reviewed span by span. Geometry
 // changes require another check of source coverage and endpoints.
 assert.deepEqual(Object.keys(atlas).sort(),['buildings','coverage','downtown','regional','water'])
 const hashes={
  downtown:'14d9f8f3fbe5554e8b5f4fd385c5727330b5bd7bf6ce6f5155135c491439c991',
  regional:'910482c4e26534dfc349a036fe2b6fdeb9ce77448ed8d4e491a0eb3587b72eef',
  nature:'81413e0b34bebc8bd38b23a9ae34075a2bb6a557ce7a20176e2403784269d0ba'
 }
 for(const [key,sha] of Object.entries(hashes)){
  const raw=fs.readFileSync('roadmap/'+key+'.json','utf8').replaceAll('\r','')
  assert.equal(sha256(raw),sha)
 }
 assert.equal(atlas.water.length,31)
 assert.equal(atlas.water.flatMap(w=>w.points).length,313)
 assert.deepEqual(['river','former','creek','lake'].map(k=>atlas.water.filter(w=>w.kind===k).length),[11,11,8,1])
 assert.equal(atlas.downtown.length,194)
 assert.equal(new Set(atlas.downtown.map(s=>s.name)).size,32)
 assert.equal(new Set(atlas.downtown.flatMap(s=>s.segments)).size,178)
 assert.equal(atlas.downtown.filter(s=>s.name==='Stone').length,1)
 assert(!atlas.downtown.some(s=>s.segments.includes('V/6/2')))
 assert.deepEqual([5,8,11,14].map(i=>atlas.regional.filter(r=>r.sheet===i).length),[40,90,151,82])
 assert.equal(m.streetIndex.size,557)
 assert.equal(m.beyond.leaves.length,363*5)
 for(const r of atlas.regional){
  const rows=m.streetIndex.get(r.id)
  assert.deepEqual(Array.from(rows,n=>n.evidence),['Inferred','Inferred','Unknown','Unknown','Unknown'])
  assert(rows.every(n=>n.build==='Not started'&&!n.value))
 }
 assert.equal(Object.keys(snapshot.extraSurfaces).length,7)
 assert.equal(byKey.get('street/existence/survey/dt-exchangeplace-main-elm').build,'Built')
 assert.equal(byKey.get('street/row/survey/dt-exchangeplace-main-elm').evidence,'Unknown')
 assert.equal(byKey.get('street/paving/survey/dt-exchangeplace-main-elm').evidence,'Unknown')
 const format=fs.readFileSync('src/metric.ts','utf8').split('function playerDistance')[1]
 const distance=vm.runInNewContext('(function playerDistance'+format+')')
 assert.equal(distance(30.48),'100 ft')
 assert.equal(distance(1609.344),'1.00 mi')
 for(const t of tasks)assert.doesNotMatch([t.name,t.goal,...t.record,t.value].join(' '),/\b(met(?:re|er)s?|km|mm|kilomet(?:re|er)s?)\b|[\d.]\s?m\b/i)
 assert(!page.includes('loadDallasLimits')&&!page.includes('cityExtent'))
 for(const b of atlas.buildings){
  assert.equal(siteIndex.has(b.id),['shown','predecessor'].includes(b.status))
  assert.equal(bySection.has(b.id),b.status!=='excluded')
  if(b.status==='excluded')continue
  const n=bySection.get(b.id)
  const block=blocks.get('Block '+b.block)
  assert(block&&n.leaves.every(t=>block.leaves.includes(t)),b.id+' must remain in block '+b.block)
  assert.equal(n.leaves.length,3)
  assert(n.leaves.every(t=>!!t.score[1]===siteIndex.has(b.id)))
  assert.equal(n.leaves[0].score[0],+['confirmed','probable'].includes(b.confidence))
 }
 const magnolia='C9-P17',presence='section/'+magnolia+'/presence',height='section/'+magnolia+'/height'
 assert.equal(atlas.buildings.find(b=>b.id===magnolia).name,'Magnolia Building')
 assert.deepEqual(score(height),[0,1,0])
 const segment='H/-1/1',width='street/paving/'+segment
 const activeStreets=snapshot.streets.leaves
 assert.equal(activeStreets.length,202*5)
 assert.deepEqual(score('street/existence/'+segment),[1,1,1])
 assert.deepEqual(score('street/alignment/'+segment),[0,1,0])
 assert.deepEqual(score('street/existence/V/6/2'),[0,1,0])
 assert.deepEqual(score(width),[0,1,0])
 assert.deepEqual(score('transit/local/10/alignment'),[1,1,1])
 assert.deepEqual(score('transit/local/10/1947-03-02'),[0,1,0])
 const ad='city/notice/1947-03-01/State Theatre/late show'
 assert.deepEqual(score(ad),[1,1,1])
 // Simulate new inputs in memory. Only the corresponding claims should change.
 function change(file,edit){
  const doc=json(file);edit(doc)
  const update=inventory(k=>k===file?Buffer.from(JSON.stringify(doc)):fs.readFileSync(k))
  assert.notEqual(update.snapshot.revision,snapshot.revision)
  return validate(update)
 }
 const higher=change('model/sections.json',blocks=>{
  for(const b of blocks.C9)if(b.id===magnolia)b.h+=1
 })
 assert.equal(higher.byKey.get(height).review,'mismatch')
 assert.deepEqual(score(presence,higher),score(presence))
 const late=change('transport/weekend/weekend.json',t=>{
  t.listings[1].find(a=>a.name==='State Theatre'&&a.kind==='late show').start+=60
 })
 assert.deepEqual(score(ad,late),[1,1,0])
 assert.equal(late.byKey.get(ad).review,'mismatch')
 assert.equal(late.city.score[1],city.score[1])
 assert(late.city.score[2]<city.score[2])
 const wider=change('transport/streets/street.json',t=>{t.segments[segment].pl+=.3048})
 for(const field of ['alignment','existence','paving','row','walks']){
  const key='street/'+field+'/'+segment
  const a=byKey.get(key),b=wider.byKey.get(key)
  assert.equal(a.value!==b.value,['row','walks'].includes(field))
  if(['alignment','existence','paving'].includes(field))assert.deepEqual(score(key,wider),score(key))
 }
 const closed=change('transport/streets/street.json',t=>{t.segments[segment].active=false})
 assert.deepEqual(score(width,closed),[0,0,0])
 assert(closed.city.score[1]<city.score[1])
 const promoted=change('roadmap/survey.json',t=>{
  t.buildings.find(b=>b.confidence==='inferred'&&b.status==='shown').confidence='confirmed'
 })
 assert(promoted.city.score[0]>city.score[0]&&promoted.city.score[2]>city.score[2])
 assert.equal(promoted.city.score[1],city.score[1])
 assert.throws(()=>change('roadmap/survey.json',t=>{t.streets=[]}),/registered building sections/)
 for(const key of ['roads','streets','minor','rails','wall','paths','parks','limits','districts','neighborhoods']){
  assert.throws(()=>change('roadmap/geography.json',t=>{t[key]=[t.coverage]}),/Unreviewed progress map layer/)
 }
 const revisedName=change('roadmap/districts.json',t=>{t[0].nameConfidence='Confirmed'})
 assert.equal(revisedName.areas[0].boundaryConfidence,'Unknown')
 assert.deepEqual(Array.from(revisedName.citywide),Array.from(m.citywide))
 assert.throws(()=>change('roadmap/districts.json',t=>{t[0].polygon=atlas.coverage}),/unsupported boundary/)
 assert.throws(()=>change('roadmap/districts.json',t=>{t[0].boundaryConfidence='Confirmed'}),/unsupported boundary/)
 assert.throws(()=>change('roadmap/districts.json',t=>{
  t.find(d=>d.neighborhoods.length).neighborhoods[0].polygon=atlas.coverage
 }),/unsupported boundary/)
 assert.throws(()=>change('roadmap/districts.json',t=>{t[1].id=t[0].id}),/Invalid district/)
 assert.throws(()=>change('roadmap/vicinity.json',t=>t.reverse()),/Unexpected D300/)
 assert.throws(()=>change('roadmap/sources.json',t=>{delete t.D300}),/citations/)
 assert.throws(()=>change('roadmap/sources.json',t=>{delete t.D301}),/citations/)
 assert.equal(json('roadmap/vicinity.json').length,139)
 assert.equal(json('roadmap/registration.json').tiles.length,180)
 assert.throws(()=>change('roadmap/registration.json',t=>t.plates.pop()),/Incomplete D301/)
 assert.throws(()=>change('roadmap/registration.json',t=>{t.plates[1].warp=[]}),/Invalid D301/)
 assert.throws(()=>inventory(k=>k.endsWith('/p17-0.webp')?Buffer.alloc(0):fs.readFileSync(k)),/Incorrect census tile/)
 assert.throws(()=>inventory(k=>k.endsWith('1-4-4.webp')?Buffer.alloc(0):fs.readFileSync(k)),/Incorrect census tile/)
 assert.deepEqual(Object.keys(data.basemapImages).sort(),['1-4-4','8-0-0','8-0-1','8-1-0','8-1-1','city'])
 assert.throws(()=>change('roadmap/nature.json',t=>{delete t[0].sheet}),/Missing D290/)
 assert.throws(()=>change('roadmap/regional.json',t=>{delete t[0].sheet}),/Missing D290/)
 assert.throws(()=>change('roadmap/downtown.json',t=>{t[0].sheets=[]}),/Invalid Sanborn/)
 assert.throws(()=>change('model/sections.json',t=>{t.C9=t.C9.filter(b=>b.id!==magnolia)}),/reconcile survey/)
 assert.throws(()=>change('roadmap/sources.json',t=>{delete t.D08}),/citations/)
 assert.deepEqual(surveyHeights([{id:'C9-P17',role:'P',basis:'D08 336 ft',notes:'private'},
  {id:'C9-P18',role:'P',basis:'D08 45 ft estimated'}]),{'C9-P17':336})
 console.log('Roadmap verified', {revision:snapshot.revision,districts:districts.length,totalChecks:tasks.length,
  retainedChecks:retained.length,milestones:milestones.length,
  checks:city.leaves.length,counts:counts(city.leaves),weightedPercent:city.score.map(n=>Math.round(100*n)),
  eligible:snapshot.eligible,shown:siteIndex.size,segments:activeStreets.length/5})
})().catch(e=>{console.error(e);process.exitCode=1})
