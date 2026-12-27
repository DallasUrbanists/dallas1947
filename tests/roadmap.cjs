// Read-only release checks. No private inputs or network calls.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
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
 const m=validate(data)
 const {atlas,snapshot,trees,city,tasks,records,byKey,bySection,siteIndex,counts,milestones}=m
 const score=(key,state=m)=>Array.from(state.byKey.get(key).score)
 assert.equal(trees.length,7)
 assert(trees.slice(1).every(n=>n.score.every(v=>!v)))
 assert.equal(city.children.length,2)
 assert.equal(tasks.length,byKey.size)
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
  assert.equal(m.citywide[i],city.score[i]/trees.length)
 }
 const ll=([x,y])=>x>-96.87&&x< -96.74&&y>32.72&&y<32.84
 assert(atlas.buildings.every(b=>b.rings.length&&b.rings.every(r=>r.length>=3&&r.every(ll))))
 assert.equal(new Set(atlas.buildings.map(b=>b.block)).size,snapshot.blocks)
 assert.equal(atlas.buildings.length,snapshot.eligible+snapshot.excluded)
 assert.equal(siteIndex.size,snapshot.shown)
 assert.equal(bySection.size,snapshot.eligible)
 // Reviewed D290 water observations only. Updating this fingerprint requires
 // checking each reach against the original plate, including its endpoints.
 assert.deepEqual(Object.keys(atlas).sort(),['buildings','coverage','water'])
 assert.deepEqual(atlas.water.map(r=>[r.sheet,r.points.length]),[[5,7],[11,5],[14,3],[14,2],[14,6],[14,5]])
 assert(atlas.water.every(r=>r.source==='D290'&&r.points.every(ll)))
 const observed=JSON.stringify(json('roadmap/geography.json'))
 assert.equal(require('node:crypto').createHash('sha256').update(observed).digest('hex'),
  '0b7f6b99ba7752010ff2e931b1a7ddb1a505ece2c8f773ea26f27daef43e00ac')
 assert(!page.includes('loadDallasLimits')&&!page.includes('cityExtent'))
 for(const b of atlas.buildings){
  assert.equal(siteIndex.has(b.id),['shown','predecessor'].includes(b.status))
  assert.equal(bySection.has(b.id),b.status!=='excluded')
  if(b.status==='excluded')continue
  const n=bySection.get(b.id)
  assert.equal(n.leaves.length,3)
  assert(n.leaves.every(t=>!!t.score[1]===siteIndex.has(b.id)))
  assert.equal(n.leaves[0].score[0],+['confirmed','probable'].includes(b.confidence))
 }
 const magnolia='C9-P17',presence='section/'+magnolia+'/presence',height='section/'+magnolia+'/height'
 assert.equal(atlas.buildings.find(b=>b.id===magnolia).name,'Magnolia Building')
 assert.deepEqual(score(height),[0,1,0])
 const segment='H/-1/1',width='street/paving/'+segment
 const activeStreets=snapshot.streets.leaves
 assert.equal(activeStreets.length%3,0)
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
 const closed=change('transport/streets/street.json',t=>{t.segments[segment].active=false})
 assert.deepEqual(score(width,closed),[0,0,0])
 assert(closed.city.score[1]<city.score[1])
 const promoted=change('roadmap/survey.json',t=>{
  t.buildings.find(b=>b.confidence==='inferred'&&b.status==='shown').confidence='confirmed'
 })
 assert(promoted.city.score[0]>city.score[0]&&promoted.city.score[2]>city.score[2])
 assert.equal(promoted.city.score[1],city.score[1])
 assert.throws(()=>change('roadmap/survey.json',t=>{t.streets=[]}),/registered building sections/)
 for(const key of ['roads','streets','minor','rails','wall','paths','parks','limits']){
  assert.throws(()=>change('roadmap/geography.json',t=>{t[key]=[t.water[0].points]}),/Unreviewed progress map layer/)
 }
 assert.throws(()=>change('roadmap/geography.json',t=>{delete t.water[0].source}),/Invalid water/)
 assert.throws(()=>change('model/sections.json',t=>{t.C9=t.C9.filter(b=>b.id!==magnolia)}),/reconcile survey/)
 assert.throws(()=>change('roadmap/sources.json',t=>{delete t.D08}),/citations/)
 assert.deepEqual(surveyHeights([{id:'C9-P17',role:'P',basis:'D08 336 ft',notes:'private'},
  {id:'C9-P18',role:'P',basis:'D08 45 ft estimated'}]),{'C9-P17':336})
 console.log('Roadmap verified', {revision:snapshot.revision,areas:trees.length,milestones:milestones.length,
  checks:city.leaves.length,counts:counts(city.leaves),weightedPercent:city.score.map(n=>Math.round(100*n)),
  eligible:snapshot.eligible,shown:siteIndex.size,segments:activeStreets.length/3})
})().catch(e=>{console.error(e);process.exitCode=1})
