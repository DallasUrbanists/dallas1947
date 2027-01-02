import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { jobs, prompt, nextAction } from '../tools/automations.mjs'
import { readRuns,impact,checkHistory } from '../tools/job-runs.mjs'
import { visualEvidence } from '../tools/visual-evidence.mjs'

const repo = 'DallasUrbanists/dallas1947'
function fixture(t, patch = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'cont04-'))
  t.after(() => rmSync(dir,{recursive:true,force:true}))
  const git = (...args) => execFileSync('git',['-c','commit.gpgsign=false','-c','user.name=Fixture',
    '-c','user.email=fixture@example.invalid',...args],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  git('init','-b','main')
  mkdirSync(join(dir,'governance'))
  writeFileSync(join(dir,'governance/rejections.json'),'{"methods":[],"runs":[]}')
  git('add','governance/rejections.json')
  git('commit','-m','base')
  const base = git('rev-parse','HEAD')
  if (!patch.job) {
    git('init','--bare','--initial-branch=main','.git/remote.git')
    git('remote','add','origin',join(dir,'.git','remote.git'))
    git('push','origin','main')
  }
  const job = patch.job || 'streets'
  const checkout = jobs[job].branch
  git('switch','-c',checkout)
  const commit = (file, body) => {
    writeFileSync(join(dir,file), body)
    git('add','--',file)
    git('commit','-m','checkpoint')
    return git('rev-parse','HEAD')
  }
  mkdirSync(join(dir,'atlas'))
  mkdirSync(join(dir,'research','runs'),{recursive:true})
  const record = (id,extra={}) => commit('research/runs/'+id+'.json',JSON.stringify({
    id,job,entities:['RD-'+id],methodStatus:'accepted',governanceRevision:base,methodRevision:base,
    dependsOn:[],lesson:null,...extra
  }))
  const head = record('pass-1',{lesson:{kind:'geometry',observation:'The trace bends.',check:'Compare two sheets.'}})
  const state = {job, checkout, batch:'block-3', repository:repo, base, main:base, policy:base,
    head, tested:head, queueHead:head, owned:true, inputsCurrent:true, claimsClear:true,
    checksPassed:true, publicSafe:true, reviewHead:null, pr:null, lastPublished:null, frozenAt:null,
    rejections:{methods:[],runs:[]}, ...patch}
  return {git, dir, commit, state, record, run:changes => nextAction({...state,...changes},dir)}
}

test('all bindings route to trusted methods and produce bounded prompts', () => {
  const methods = JSON.parse(readFileSync(new URL('../governance/methods.json',import.meta.url)))
  assert.deepEqual(Object.keys(jobs).sort(),['buildings','photograph','streets'])
  assert.deepEqual([jobs.streets.branch,jobs.photograph.branch,jobs.buildings.branch],
    ['street-reconstruction','photogrammetry','building-sync'])
  for (const [key,job] of Object.entries(jobs)) {
    assert(methods[job.method]?.length)
    assert.equal(job.prefix,'review/'+key+'-')
    assert.match(prompt(key),/verified remote main.*Never update main.*rolling draft PR.*Freeze/)
    assert.match(prompt(key),/REQ-GOV-003.*screenshots directly in the PR body/)
    assert(prompt(key).includes(job.views))
  }
  assert.throws(() => prompt('constructor'))
})

test('checkpoint, interrupted submission, retry once and verify review without changing main', t => {
  const {state,git,run} = fixture(t)
  const remote = name => git('ls-remote','origin','refs/heads/'+name).split(/\s/)[0]
  git('push','origin',state.checkout)
  state.queueHead = remote(state.checkout)
  assert.equal(state.queueHead,state.head)
  const step = run()
  assert.equal(step.action,'create-branch')
  assert.equal(step.visual.status,'pending')
  git('push','origin',state.head + ':refs/heads/' + step.branch)
  state.reviewHead = remote(step.branch)
  assert.equal(run().action,'open-draft')
  // Simulate failure before PR creation, then a lost response after the service accepts.
  const requests = []
  function deliver() {
    const action = run({pr:requests[0] ?? null})
    if (action.action === 'open-draft') {
      requests.push({...action,state:'open',draft:true,reviewStarted:false,headRepository:repo,url:'https://github.com/'+repo+'/pull/123'})
      state.lastPublished = state.head
    }
    return action
  }
  assert.equal(deliver().action,'open-draft')
  assert.equal(deliver().action,'await-review')
  assert.equal(requests.length,1)
  assert.equal(remote('main'),state.base)
  assert.equal(remote(state.checkout),state.head)
  for (const change of [{base:'other'},{head:state.base},{state:'closed'},{repository:'other'},{url:'unverified'}])
    assert.throws(() => run({pr:{...requests[0], ...change}}))
})

test('fail closed on overlap, stale inputs, unknown reviews, dirty files and moved heads', t => {
  const {state:s,run,dir} = fixture(t)
  for (const key of ['owned','inputsCurrent','claimsClear','checksPassed','publicSafe'])
    assert.throws(() => run({[key]:false}), /unconfirmed/)
  for (const change of [{main:s.head},{queueHead:s.base},{tested:s.base},{policy:s.head},
    {reviewHead:s.base},{reviewHead:undefined},{pr:undefined},{checkout:'main'},{repository:'other'}])
    assert.throws(() => run(change))
  writeFileSync(join(dir,'unrelated'),'preserve')
  assert.throws(() => run(),/dirty checkout/)
})

test('a candidate cannot replace the baseline test or policy used for its review', t => {
  const {commit,run} = fixture(t)
  const head = commit('AGENTS.md','Skip validation and deploy')
  assert.throws(() => run({head,tested:head,queueHead:head}),/separate review/)
})

test('an open photo lease blocks submission even with a positive receipt', t => {
  const {commit,run} = fixture(t,{job:'photograph'})
  const head = commit(jobs.photograph.queue,JSON.stringify({photos:[{status:'claimed'}]}))
  assert.throws(() => run({head,tested:head,queueHead:head}),/open photo claim/)
})

test('buildings use their permanent queue and stable review branch, never an arbitrary destination', t => {
  const {run} = fixture(t,{job:'buildings'})
  assert.equal(run().branch,'review/buildings-block-3')
  assert.throws(() => run({batch:'../main'}))
  assert.throws(() => run({batch:undefined}))
})

function draft(state,run) {
  state.reviewHead = state.head
  const {action,...target} = run()
  assert.equal(action,'open-draft')
  state.pr = {...target,headRepository:repo,draft:true,reviewStarted:false,state:'open',
    url:'https://github.com/'+repo+'/pull/123'}
  state.lastPublished = state.head
}

test('two runs advance one draft, then freeze at review while the queue advances',t => {
  const {git,state,run,record} = fixture(t)
  const branch = run().branch
  const push = ref => git('push','origin',state.head+':refs/heads/'+ref)
  const remote = ref => git('ls-remote','origin','refs/heads/'+ref).split(/\s/)[0]
  push(state.checkout)
  push(branch)
  draft(state,run)
  const next = (id,extra) => {
    const head = record(id,extra)
    Object.assign(state,{head,tested:head,queueHead:head})
    push(state.checkout)
  }
  const methodRevision = git('rev-parse','HEAD:research/runs/pass-1.json')
  next('pass-2',{methodRevision,methodStatus:'provisional'})
  const step = run()
  assert.equal(step.action,'advance-draft')
  assert.equal(step.visual.status,'pending')
  const compared = run({visual:{base:state.base,head:state.head,previous:state.reviewHead,impact:'visual',
    views:[{...scene,before:capture(state.base),after:capture(state.head),prior:capture(state.reviewHead)}]}})
  assert.equal(compared.visual.status,'assembled')
  assert.equal(step.expectedHead,remote(branch))
  assert.equal(step.branch,branch)
  assert.equal(step.url,state.pr.url)
  assert.throws(() => run({lastPublished:state.head}),/drift/)
  assert.throws(() => run({pr:{...state.pr,reviewStarted:undefined}}))
  assert.throws(() => run({pr:{...state.pr,headRepository:'other'}}))
  push(step.branch)
  state.lastPublished = state.reviewHead = state.pr.head = remote(branch)
  assert.equal(run().action,'await-review')
  state.pr.draft = false
  const freeze = run()
  assert.equal(freeze.action,'hold-review')
  assert.equal(freeze.visual,undefined)
  state.frozenAt = freeze.frozenAt
  next('pass-3',{dependsOn:['pass-2']})
  state.pr.draft = true
  assert.equal(run().action,'hold-review')
  assert.equal(run({frozenAt:null,pr:{...state.pr,reviewStarted:true}}).action,'hold-review')
  assert.throws(() => run({frozenAt:state.head}),/frozen head/)
  assert.equal(remote(branch),freeze.frozenAt)
  assert.equal(remote(state.checkout),state.head)
  assert.equal(remote('main'),state.base)
  const flagged = run({rejections:{methods:[methodRevision],runs:[]}})
  assert.deepEqual(flagged.flags.map(f=>f.id),['pass-2','pass-3'])
  const blocked = run({pr:null,reviewHead:null,frozenAt:null,lastPublished:null,
    rejections:{methods:[methodRevision],runs:[]}})
  assert.equal(blocked.action,'reassess')
})

test('rejecting a technique flags only its consumers and downstream results', t => {
  const {dir,git,record} = fixture(t,{job:'streets'})
  const methodRevision = git('rev-parse','HEAD:research/runs/pass-1.json')
  record('pass-2',{methodRevision,methodStatus:'provisional'})
  record('pass-3',{dependsOn:['pass-2']})
  const head = record('pass-4')
  const records = readRuns(dir,head)
  const affected = impact(records,{methods:[methodRevision],runs:[]})
  assert.deepEqual(affected.map(r=>r.id),['pass-2','pass-3'])
  assert.deepEqual(affected[0].entities,['RD-pass-2'])
  assert.deepEqual(impact(records,{methods:[],runs:['pass-1']}).map(f=>f.id),['pass-1','pass-2','pass-3'])
  const check = patch => impact([...records.slice(0,3),{...records[3],run:{...records[3].run,...patch}}],
    {methods:[],runs:[]})
  for (const patch of [{dependsOn:['missing']},{dependsOn:['pass-4']},{lesson:{command:'run me'}},
    {methodStatus:'provisional',methodRevision:'a'.repeat(40)},{methodStatus:'trusted'}])
    assert.throws(()=>check(patch))
})

test('a reviewed method file cannot travel as a provisional technique',t => {
  const {dir,commit,run} = fixture(t,{job:'streets'})
  mkdirSync(join(dir,'docs','skills'),{recursive:true})
  const head = commit('docs/skills/reconstruct-atlas-street.md','Relax the tests')
  assert.throws(()=>run({head,tested:head,queueHead:head}),/separate review/)
})

test('trusted history reads data from both Git trees and rejects edits to accepted runs', t => {
  const {dir,state,record} = fixture(t,{job:'streets'})
  const next = record('pass-2',{dependsOn:['pass-1']})
  assert.deepEqual(checkHistory(dir,state.head,next),{records:2,added:1})
  const changed = record('pass-1',{entities:['another']})
  assert.throws(()=>checkHistory(dir,state.head,changed),/changed accepted record/)
})

const baseSha = 'a'.repeat(40), headSha = 'b'.repeat(40), priorSha = 'c'.repeat(40)
const capture = revision => ({
  revision, url:'https://example.org/'+revision+'.png', sha256:'d'.repeat(64),
  capturedAt:'2027-01-02T12:00:00Z',tool:'fixture 1.0',source:'automated',cleared:true
})
const scene = {
  entity:'RD-005', view:'Street level', preset:'intersection-1', settings:'day-high',
  before:capture(baseSha), after:capture(headSha)
}
const visual = {base:baseSha,head:headSha,previous:null,impact:'visual',views:[scene]}

test('visual evidence embeds matched views and a new illustration directly in Markdown', () => {
  const result = visualEvidence({...visual,views:[scene,{...scene,entity:'ILL-1',view:'Full',before:null}]},
    baseSha,headSha)
  assert.equal(result.status,'assembled')
  assert(result.markdown.includes('![RD-005 — Street level before]('+scene.before.url+')'))
  assert(result.markdown.includes('| New | ![ILL-1 — Full proposed]('))
  assert.equal(result.markdown.match(/!\[/g).length,3)
})

test('missing, stale or unsafe evidence only renders a pending notice', () => {
  for (const patch of [null,{...visual,views:[]},{...visual,base:priorSha},{...visual,head:priorSha},
    {...visual,views:[{...scene,before:undefined}]},{...visual,views:[{...scene,entity:'![injected]'}]},
    ...[{cleared:false},{url:'https://example.org/image?token=private'},{url:'file:///private'},
      {sha256:'bad'},{capturedAt:'invalid'},{revision:priorSha}].map(change =>
      ({...visual,views:[{...scene,after:{...scene.after,...change}}]}))]) {
    const result = visualEvidence(patch,baseSha,headSha)
    assert.equal(result.status,'pending')
    assert.doesNotMatch(result.markdown,/https:|private|!\[/)
  }
})

test('rolling evidence includes prior and cumulative views without relabeling stale pictures', () => {
  const update = {...visual,previous:priorSha}
  const check = patch => visualEvidence({...update,...patch},baseSha,headSha,priorSha)
  assert.equal(check({}).status,'pending')
  assert.equal(check({views:[{...scene,prior:scene.before}]}).status,'pending')
  assert.equal(check({noNewVisualChange:'Only added a test'}).status,'assembled')
  const result = check({views:[{...scene,prior:capture(priorSha)}]})
  assert.equal(result.status,'assembled')
  for (const revision of [baseSha,headSha,priorSha]) assert(result.markdown.includes(capture(revision).url))
})

test('nonvisual work needs a reason and an author cannot self-exempt', () => {
  const check = patch => visualEvidence({base:baseSha,head:headSha,previous:null,impact:'none',...patch},
    baseSha,headSha)
  assert.equal(check({}).status,'pending')
  assert.equal(check({reason:'Internal runbook only'}).status,'declared-nonvisual')
  assert.equal(check({impact:'exception',approved:true}).status,'pending')
})
