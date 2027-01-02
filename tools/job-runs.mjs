// Read proposed records as data from Git objects. Never import candidate modules.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

export const sha = /^[0-9a-f]{40}$/
const id = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const valid = (v, pattern) => typeof v === 'string' && pattern.test(v)
const list = (values, pattern) => Array.isArray(values) && values.every(v => valid(v,pattern)) &&
  new Set(values).size === values.length
function fields(obj, names) {
  assert.deepEqual(Object.keys(obj).sort(), names.split(' ').sort(), 'unexpected record fields')
}

export function readRuns(cwd, head) {
  assert(valid(head,sha))
  const git = (args,input) => execFileSync('git',['--no-optional-locks', ...args],
    {cwd,input,maxBuffer:64*1024*1024})
  const tree = git(['ls-tree','-rz',head,'--','research/runs']).toString().split('\0').filter(Boolean)
  if (!tree.length) return []
  const files = tree.map(line => {
    const m = /^100644 blob ([a-f0-9]{40})\tresearch\/runs\/([a-z0-9-]+)\.json$/.exec(line)
    assert(m,'expected plain run JSON')
    return {blob:m[1],name:m[2]}
  })
  const data = git(['cat-file','--batch'],files.map(f => f.blob+'\n').join(''))
  let pos = 0
  return files.map(({blob,name}) => {
    const end = data.indexOf(10,pos)
    const [hash,type,size] = data.toString('ascii',pos,end).split(' ')
    assert(hash === blob && type === 'blob' && Number(size) <= 16384,'invalid or oversized record')
    pos = end+1
    const run = JSON.parse(data.toString('utf8',pos,pos+Number(size)))
    pos += Number(size)+1
    assert.equal(run.id,name,'run filename mismatch')
    return {blob,run}
  })
}

export function impact(records, rejected) {
  fields(rejected,'methods runs')
  assert(list(rejected.methods,sha) && list(rejected.runs,id),'unverified rejection list')
  const byId = new Map(), lessons = new Map()
  for (const {blob,run:r} of records) {
    fields(r,'id job entities governanceRevision methodStatus methodRevision dependsOn lesson')
    assert(valid(blob,sha) && valid(r.id,id) && !byId.has(r.id),'invalid or duplicate run')
    assert(['streets','photograph','buildings'].includes(r.job),'invalid job')
    assert(list(r.entities,/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/) && r.entities.length,'invalid entities')
    assert(valid(r.governanceRevision,sha) && valid(r.methodRevision,sha) && list(r.dependsOn,id))
    if (r.lesson !== null) {
      fields(r.lesson,'kind observation check')
      assert(['source-search','interpretation','geometry','modeling','verification'].includes(r.lesson.kind))
      for (const value of [r.lesson.observation,r.lesson.check])
        assert(valid(value,/^[^\x00-\x1f\x7f]{1,500}$/) && value.trim(),'invalid lesson')
      lessons.set(blob,r)
    }
    byId.set(r.id,r)
  }

  const affected = new Set(), visiting = new Set(), done = new Set()
  const visit = key => {
    if (done.has(key)) return
    const r = byId.get(key)
    assert(r,'missing dependency: '+key)
    assert(!visiting.has(key),'cyclic run dependency')
    visiting.add(key)
    const deps = [...r.dependsOn]
    if (r.methodStatus === 'provisional') {
      const source = lessons.get(r.methodRevision)
      assert(source && source.job === r.job,'unknown or unrelated lesson')
      deps.push(source.id)
    } else {
      assert(r.methodStatus === 'accepted' && r.methodRevision === r.governanceRevision,'invalid baseline')
    }
    for (const dep of deps) visit(dep)
    if (rejected.runs.includes(key) || rejected.methods.includes(r.methodRevision) ||
        deps.some(dep => affected.has(dep))) affected.add(key)
    visiting.delete(key)
    done.add(key)
  }
  for (const key of byId.keys()) visit(key)
  return [...affected].sort().map(key => {
    const {job,entities} = byId.get(key)
    return {id:key,job,entities,status:'reassess'}
  })
}

// CI uses the copy from the target parent. No candidate code is needed to inspect a delta.
export function checkHistory(cwd, base, head) {
  assert(valid(base,sha) && valid(head,sha))
  const baseline = readRuns(cwd,base)
  const candidate = readRuns(cwd,head)
  const old = new Map(baseline.map(({run,blob}) => [run.id,blob]))
  const current = new Map(candidate.map(({run,blob}) => [run.id,blob]))
  for (const [key,blob] of old) assert.equal(current.get(key),blob,'changed accepted record: '+key)
  const rejected = JSON.parse(execFileSync('git',['show',base+':governance/rejections.json'],{cwd}))
  const flags = impact(candidate,rejected)
  assert(!flags.some(f => !old.has(f.id)),'new result needs reassessment')
  return {records:current.size,added:current.size-old.size}
}
