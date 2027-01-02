import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { load } from '../tools/planning.mjs'
import { checkGuidance, entries, compareRevision, notes, validateNote } from '../tools/recovery.mjs'

const root = fileURLToPath(new URL('../',import.meta.url))
const read = path => readFileSync(resolve(root,path),'utf8')
const db = load()
const id = 'CONT-03'
const a = 'a'.repeat(40), b = 'b'.repeat(40)
const sample = {
  id, branch:'planning/example', owner:'Contributor', testedRevision:a,
  checks:[{check:'Check fixture',result:'failed',evidence:'Missing fixture'}],
  summary:'Prepared demo',remaining:'Finish tests',blockers:'Missing fixture',
  nextAction:'Restore fixture',expected:'Tests pass'
}

test('shared instructions match and the Claude entry imports them', () => {
  checkGuidance()
  assert.match(read('CLAUDE.md'),/^@AGENTS\.md\r?$/m)
  for (const name of ['AGENTS.md','CONTRIBUTING.md','.github/copilot-instructions.md']) {
    for (const path of ['START-HERE.md','reconstruct-atlas-street/SKILL.md','reconstruct-atlas-photo/SKILL.md','governance/visual-evidence.md','governance/automations.md','governance/methods.json'])
      assert.ok(read(name).includes(path), name + ' missing ' + path)
  }
})

test('all local links resolve relative to the actual entry or runbook', () => {
  const docs = ['START-HERE.md','planning/recovery.md','planning/handoffs/README.md',
    'governance/README.md','governance/review.md','governance/review.md','governance/visual-evidence.md','governance/run-history.md','governance/automations.md','docs/skills/building-sync.md','governance/bootstrap.md',...Object.keys(entries(read('governance/bootstrap.md')))]
  for (const file of docs) {
    for (const [,dest] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      if (dest.startsWith('https://')) continue
      const path = resolve(root,dirname(file),dest.split('#')[0])
      assert.ok(path.startsWith(root) && statSync(path,{throwIfNoEntry:false})?.isFile(), file+' → '+dest)
    }
  }
})

test('valid checkpoints preserve failures and distinguish untested work', () => {
  validateNote(sample,id,db)
  validateNote({...sample,testedRevision:null,checks:[]},id,db)
  validateNote({...sample,preview:{location:'Offline',revision:a,expiry:'End of review'}},id,db)
  notes(db)
})

test('reject invented work IDs, missing next steps, false test provenance and self-declared publication', () => {
  for (const change of [{id:'WORK-OTHER'}, {expected:''}, {nextAction:null}, {testedRevision:'HEAD'},
    {testedRevision:null}, {checks:[]}, {checks:[{check:'smoke',result:'passed'}]},
    {preview:{location:'Offline'}}, {published:true}, {owner:'Invalid\nowner'}])
    assert.throws(()=>validateNote({...sample,...change},id,db))
  assert.throws(()=>validateNote({...sample,id:'WORK-UNKNOWN'},'WORK-UNKNOWN',db))
})

test('compare the tested commit conservatively in dirty, newer and shallow checkouts', () => {
  assert.match(compareRevision(null,b,false),/No checks/)
  assert.match(compareRevision(a,a,false),/matches HEAD/)
  assert.match(compareRevision(a,a,true),/Local changes/)
  assert.match(compareRevision(a,b,false,()=>{throw Error('unknown')}),/unavailable/)
  assert.match(compareRevision(a,b,false,()=>''),/identical tracked tree/)
  assert.match(compareRevision(a,b,false,()=> 'planning/handoffs/CONT-03.json'),/Only checkpoint/)
  assert.match(compareRevision(a,b,false,()=> 'planning/handoffs/CONT-03.json\nsrc/play.ts'),/repeat affected/)
})

test('recovery resolves a historical label and leaves the working tree alone', () => {
  const status = () => execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'})
  const before = status()
  const output = execFileSync(process.execPath,['tools/recovery.mjs','report','INIT-CONT/Original phase 3'],{cwd:root,encoding:'utf8'})
  assert.match(output,/CONT-03 /)
  assert.match(output,/Acceptance:/)
  assert.match(output,/unverified/)
  if (notes(db).has(id)) {
    assert.match(output,/Recorded test revision:/)
    assert.match(output,/Next:/)
    assert.match(output,/Expected:/)
  }
  assert.equal(status(),before)
})
