import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {context, evaluate, owner, repository} from '../tools/review-policy.mjs'
import {inspect} from '../tools/review-gate.mjs'
import {audit,expected,endpoint} from '../tools/audit-main.mjs'
import {visualEvidence} from '../tools/visual-evidence.mjs'

const base = 'a'.repeat(40), head = 'b'.repeat(40), previous = 'c'.repeat(40)
const person = id => ({id,type:'User'})
function fixture(id=owner) {
  const body = visualEvidence({base,head,previous:null,impact:'none',reason:'Governance only'},base,head).markdown
  const pr = {number:21, state:'open',draft:false, user:person(id),title:'Example',body,
    base:{ref:'main',sha:base,repo:{full_name:repository}}, head:{sha:head},changed_files:1}
  const data = {pr, files:[{filename:'governance/review.md'}],comments:[],reviews:[]}
  const signed = () => ({user:person(owner),body:evaluate(data).token,commit_id:head,state:'APPROVED'})
  return {data,pr,signed,result:()=>evaluate(data)}
}

test('only an explicit current owner comment signs an owner or scheduled PR',()=>{
  const {pr,data,signed,result}=fixture()
  pr.head.ref='review/photograph-batch'
  assert.equal(result().state,'failure')
  data.reviews.push(signed())
  data.comments.push({...signed(),user:person(777)},{...signed(),user:{id:owner,type:'Bot'}})
  assert.equal(result().state,'failure')
  data.comments.push(signed())
  assert.equal(result().state,'success')
  pr.draft=true
  assert.equal(result().state,'failure')
  pr.draft=false
  pr.body+='\n\n## Updated'
  assert.equal(result().state,'failure')
  data.comments.push(signed())
  assert.equal(result().state,'success')
  data.comments.push({user:person(owner),body:'D1947 REVOKE'})
  assert.equal(result().state,'failure')
})

test('only a current independent Hexel Approve review can accept a contributor',()=>{
  const {data,pr,signed,result}=fixture(999)
  data.comments.push(signed())
  for (const change of [{user:person(999)},{user:person(888)},{commit_id:previous},{state:'DISMISSED'}]) {
    data.reviews.push({...signed(),...change})
    assert.equal(result().state,'failure')
  }
  data.reviews.push(signed())
  assert.equal(result().state,'success')
  data.reviews.push({...signed(),state:'CHANGES_REQUESTED'})
  assert.equal(result().state,'failure')
  data.reviews.push(signed())
  pr.head.sha=previous
  assert.equal(result().state,'failure')
})

test('visual tables match the offline builder, exact base, head and current body',()=>{
  const {pr,data,result,signed}=fixture(999)
  data.files=[{filename:'atlas/index.html'}]
  data.reviews.push(signed())
  assert.equal(result().state,'failure')
  const image=revision=>({revision,sha256:'e'.repeat(64),source:'automated',cleared:true,
    url:'https://example.org/'+revision+'.png',tool:'fixture',capturedAt:'2027-01-02T00:00:00Z'})
  const view={entity:'RD-1',view:'Front',preset:'A',settings:'Day',before:image(base),after:image(head),prior:image(previous)}
  const body=visualEvidence({impact:'visual',base,head,previous,views:[view]},base,head,previous).markdown
  pr.body=body
  data.reviews.push(signed())
  assert.equal(result().state,'success')
  for (const bad of [body.replace(image(base).url,image(head).url),body.replace('https:','file:'),
    body.replace(base,previous),body.replace('before]','wrong]'),'Draft pending',body+'\n### Visual evidence']) {
    pr.body=bad
    data.reviews.push(signed())
    assert.equal(result().state,'failure')
  }
  pr.body=body
  data.reviews.push(signed())
  pr.body=body.replace('Front','Side')
  assert.equal(result().state,'failure')
})

test('a scoped visual waiver belongs to the human decision, never the submission',()=>{
  const {pr,data,result,signed}=fixture()
  data.files=[{filename:'docs/notes.md',previous_filename:'atlas/buildings.json'}]
  pr.body+='\n\n## Notes\nVISUAL EXCEPTION Not authorized by the actual owner'
  data.comments.push(signed())
  assert.equal(result().state,'failure')
  data.comments.push({...signed(),body:signed().body+'\nVISUAL EXCEPTION RD-1 has no rendered change. Verified the metadata diff independently.'})
  assert.equal(result().exception,true)
  assert.equal(result().state,'success')
  pr.base.sha=previous
  data.comments.push({...signed(),body:signed().body+'\nVISUAL EXCEPTION RD-1 has no rendered change. Verified the metadata diff independently.'})
  assert.equal(result().state,'failure')
})

test('metadata-only reader fails closed on drift and incomplete API results',()=>{
  const {data,pr,signed}=fixture()
  data.comments.push(signed())
  const list=path=>data[path.split('/').at(-1)]
  const calls=[]
  const post=(...args)=>calls.push(args)
  assert.equal(inspect('21',false,()=>pr,list,post).state,'success')
  assert.deepEqual(calls,[])
  assert.equal(inspect('21',true,()=>pr,list,post).state,'success')
  assert.deepEqual(calls.map(c=>c[1]),['pending','success'])
  let count=0
  assert.throws(()=>inspect('21',true,()=>count++ ? {...pr,body:'edited'}:pr,list,post),/changed/)
  assert.equal(calls.at(-1)[1],'pending')
  assert.throws(()=>inspect('21',true,()=>pr,()=>[],post),/incomplete/)
  assert.throws(()=>inspect('21; other',true,()=>pr,list,post))
  assert.equal(inspect('21',false,()=>({...pr,state:'closed'}),list,post),null)
})

test('trusted workflow checks out only main and technical check has no path filter',()=>{
  const read=path=>readFileSync(new URL('../.github/'+path,import.meta.url),'utf8')
  const gate=read('workflows/owner-review.yml')
  assert.match(gate,/ref: refs\/heads\/main/)
  assert.doesNotMatch(gate,/pull_request\.head\.ref|download-artifact|secrets\.|contents: write/)
  assert.doesNotMatch(read('workflows/planning.yml'),/paths:|paths-ignore:/)
  assert.match(read('pull_request_template.md'),/### Visual evidence/)
  assert.equal(context,'Dallas 1947 / owner and visual review')
})

test('only the one-approval rule has a personal PR-only bypass, with drift reported separately',()=>{
  assert.equal(endpoint(''),'repos/DallasUrbanists/dallas1947')
  assert.equal(endpoint('rulesets'),'repos/DallasUrbanists/dallas1947/rulesets')
  const [core,approval,checks]=structuredClone(expected)
  assert.deepEqual(core.bypass_actors,[])
  assert.deepEqual(approval.bypass_actors,[{actor_id:owner,actor_type:'User',bypass_mode:'pull_request'}])
  assert.equal(approval.rules[0].parameters.required_approving_review_count,1)
  assert.deepEqual(checks.bypass_actors,[])
  assert.equal(checks.rules[0].parameters.required_status_checks[1].context,context)
  assert.ok(audit(expected).every(([,state])=>state==='matched'))
  approval.bypass_actors[0].bypass_mode='always'
  delete checks.rules[0].parameters.required_status_checks[1].integration_id
  const results=audit([core,approval,checks])
  assert.match(results[1][1],/drift/)
  assert.match(results[2][1],/bootstrap only/)
})

test('a fresh clone recovers a pushed unfinished branch without changing main',t=>{
  const dir=mkdtempSync(join(tmpdir(),'d1947-resume-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const git=(...args)=>execFileSync('git',['-c','commit.gpgsign=false','-c','user.name=Test',
    '-c','user.email=test@example.invalid',...args],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  git('init','--bare','-b','main','remote.git')
  git('clone','remote.git','first')
  git('-C','first','commit','--allow-empty','-m','base')
  git('-C','first','push','origin','main')
  const accepted=git('-C','first','rev-parse','HEAD')
  git('-C','first','switch','-c','research/unfinished')
  writeFileSync(join(dir,'first','checkpoint.txt'),'Next step: verify the map')
  git('-C','first','add','checkpoint.txt')
  git('-C','first','commit','-m','save partial work')
  git('-C','first','push','origin','research/unfinished')
  git('clone','remote.git','fresh')
  git('-C','fresh','switch','--track','origin/research/unfinished')
  assert.equal(git('-C','fresh','rev-parse','HEAD'),git('-C','first','rev-parse','HEAD'))
  assert.equal(git('-C','fresh','rev-parse','main'),accepted)
  assert.equal(readFileSync(join(dir,'fresh','checkpoint.txt'),'utf8'),'Next step: verify the map')
})
