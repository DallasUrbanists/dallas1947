// Local queue operations only. A claim becomes exclusive after a fast-forward push.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const file='atlas/photo-register.json'
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'))
export function validate(db,views=json('atlas/photographs.json')){
 assert.equal(db.target,'1947-03-02')
 assert(db.photos.filter(r=>r.status==='claimed').length<=1,'Overlapping photo claims')
 const ids=new Set(views.map(v=>v.id))
 assert.equal(ids.size,views.length)
 for(const id of ['kirby-entrance','kirby-crown','baker-rooftop'])ids.add(id)
 for(const r of db.photos){
  assert(ids.delete(r.id),'Unknown or duplicate photo '+r.id)
  assert(['awaiting','claimed','reconstructed','blocked','reference','reviewed'].includes(r.status),r.id)
  assert(Number.isInteger(r.priority)&&r.priority>=0,r.id)
  if(['blocked','reference','reviewed'].includes(r.status))assert(r.reason?.trim(),r.id)
  if(r.status==='reconstructed'||r.status==='reviewed')assert(r.runs?.length,r.id)
  for(const run of r.runs||[]){
   assert(/^\d{4}-\d{2}-\d{2}$/.test(run.date)&&run.scope?.trim(),r.id)
   assert(/^docs\/[\w./-]+\.md$/.test(run.evidence)&&!run.evidence.includes('..')&&fs.existsSync(run.evidence),r.id)
  }
  if(r.status==='claimed')assert(r.claim?.owner&&Number.isFinite(Date.parse(r.claim.until)),r.id)
  else assert(!r.claim,r.id)
 }
 assert(!ids.size,'Missing photos '+[...ids])
}
export function next(db,now=Date.now()){
 return db.photos.filter(r=>r.status==='awaiting'||(r.status==='claimed'&&Date.parse(r.claim.until)<=now))
  .sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id))[0]||null
}
export function claim(db,owner,now=Date.now()){
 assert(/^[\w.-]{4,80}$/.test(owner||''),'Pass a unique run ID')
 if(db.photos.some(r=>r.status==='claimed'&&Date.parse(r.claim.until)>now))return null
 const r=next(db,now)
 if(r){r.status='claimed';r.claim={owner,until:new Date(now+120*60000).toISOString()}}
 return r
}
export function renew(db,owner,now=Date.now()){
 const r=db.photos.find(r=>r.status==='claimed')
 assert(r&&r.claim.owner===owner&&Date.parse(r.claim.until)>now,'Missing, expired or foreign claim')
 r.claim.until=new Date(now+120*60000).toISOString()
 return r
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [cmd='next',owner]=process.argv.slice(2)
 const db=json(file),views=json('atlas/photographs.json')
 validate(db,views)
 if(cmd==='check'){
  const totals={}
  for(const {status} of db.photos)totals[status]=(totals[status]||0)+1
  console.log('Register valid',db.photos.length,totals)
 }else{
  assert(['next','claim','renew'].includes(cmd),'Use next, check or claim RUN_ID')
  const row=cmd==='claim'?claim(db,owner):cmd==='renew'?renew(db,owner):next(db)
  if(row&&cmd!=='next'){
   validate(db,views)
   const tmp=file+'.tmp'
   fs.writeFileSync(tmp,JSON.stringify(db,null,2)+'\n',{flag:'wx'})
   fs.renameSync(tmp,file)
  }
  if(row){
   const v=views.find(x=>x.id===row.id)
   console.log(JSON.stringify({...row,photo:v,related:views.filter(x=>x.related===row.id).map(x=>x.id)},null,2))
  }else console.log('No available photo or another run holds the lease.')
 }
}
