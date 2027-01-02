import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { resolve as absolutePath } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

const root = fileURLToPath(new URL('../', import.meta.url))
const groups = {
  decisions: [/^DEC-\d{3,}$/, 'authority previous outcome rationale source', 'proposed accepted superseded withdrawn'],
  requirements: [/^REQ-[A-Z0-9]+-\d{3,}$/, 'scope owner outcome acceptance', 'proposed accepted implemented verified deferred withdrawn superseded'],
  gates: [/^CB-[A-Z]\d+$/, 'outcome proposedEvidence', 'open passed'],
  initiatives: [/^INIT-[A-Z0-9]+(-[A-Z0-9]+)*$/, 'title'],
  work: [/^(CONT-\d{2,}|(WORK|BUG)-[A-Z0-9]+(-[A-Z0-9]+)*)$/, 'outcome acceptance', 'planned active blocked done split deferred withdrawn']
}
const lists = { requirements: ['decisions'], gates: ['requirements'], initiatives: ['order'], work: ['requirements', 'dependsOn'] }
const final = new Set(['verified', 'passed', 'done'])
const check = (ok, message) => { if (!ok) throw new Error(message) }
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v)
const string = v => typeof v === 'string' && v.trim() === v && v.length && !/[\r\n]/.test(v)
const read = path => readFileSync(root + path, 'utf8').replaceAll('\r\n', '\n')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

export function load(base) {
  const files = Object.keys(groups).map(group => 'planning/records/' + group + '.json')
  if (base) {
    base = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}')
    if (!git('ls-tree', base, 'planning/records')) return null // first adoption
  }
  return Object.fromEntries(files.map((file, i) => [
    Object.keys(groups)[i], JSON.parse(base ? git('show', base + ':' + file) : read(file))
  ]))
}

function index(db) {
  const records = new Map()
  for (const [group, [format]] of Object.entries(groups)) {
    check(Array.isArray(db[group]) && db[group].length, 'Missing collection ' + group)
    for (const row of db[group]) {
      check(plain(row) && string(row.id) && format.test(row.id), 'Invalid ID in ' + group + ': ' + row?.id)
      check(!records.has(row.id), 'Duplicate ID ' + row.id)
      records.set(row.id, row)
    }
  }
  return records
}

// Only the reviewed definition participates. Ordering, progress and evidence
// on unrelated tasks must not invalidate a review.
export function fingerprint(db, id) {
  const records = index(db)
  const definition = key => {
    const { status, review, evidence, ...fields } = records.get(key)
    return Object.fromEntries(Object.keys(fields).sort().map(name => {
      const value = fields[name]
      return [name, Array.isArray(value) ? [...value].sort().map(definition) : value]
    }))
  }
  return createHash('sha256').update(JSON.stringify(definition(id))).digest('hex')
}

function acyclic(records) {
  const done = new Set(), active = new Set()
  function visit(id) {
    if (done.has(id)) return
    check(!active.has(id), 'Dependency or replacement cycle through ' + id)
    active.add(id)
    const r = records.get(id)
    for (const next of [...(r.dependsOn ?? []), ...(r.successors ?? [])]) visit(next)
    active.delete(id)
    done.add(id)
  }
  for (const id of records.keys()) visit(id)
}

export function validate(db, previous = null) {
  const records = index(db)
  const lookup = (id, type) => {
    check(string(id) && records.has(id) && groups[type][0].test(id), 'Missing or wrong type: ' + id + ' in ' + type)
    return records.get(id)
  }
  function refs(r, name, type, min) {
    const ids = r[name]
    check(Array.isArray(ids) && ids.length >= min && ids.length === new Set(ids).size, r.id + ': invalid ' + name)
    return ids.map(id => lookup(id, type))
  }
  const ordered = new Set()
  for (const [group, [, fields, states]] of Object.entries(groups)) {
    for (const r of db[group]) {
      const { id, status } = r
      const allowed = new Set(['id', ...fields.split(' '), ...(lists[group] ?? [])])
      for (const field of fields.split(' ')) check(string(r[field]), id + ': missing ' + field)
      if (states) {
        allowed.add('status')
        check(states.split(' ').includes(status), id + ': invalid status')
      }
      if (group === 'decisions') {
        check(/^[a-z-]+\.md$/.test(r.source) && statSync(root + 'planning/' + r.source, { throwIfNoEntry: false })?.isFile(), id + ': missing source')
      }
      if (group === 'initiatives') {
        allowed.add('aliases')
        for (const item of refs(r, 'order', 'work', 1)) {
          check(!ordered.has(item.id), item.id + ': listed more than once')
          ordered.add(item.id)
        }
        check(plain(r.aliases), id + ': expected historical aliases')
        for (const [label, target] of Object.entries(r.aliases)) {
          check(string(label) && !label.includes('/') && r.order.includes(target), id + ': bad alias ' + label)
        }
      }
      if (group === 'requirements') {
        const decisions = refs(r, 'decisions', 'decisions', 1)
        if (['accepted','implemented','verified'].includes(status))
          check(decisions.every(d => d.status === 'accepted'), id + ': inactive decision')
      }
      if (group === 'gates' || group === 'work') {
        const requirements = refs(r, 'requirements', 'requirements', 1)
        if (!['split','withdrawn','done'].includes(status))
          check(requirements.every(req => !['withdrawn','superseded'].includes(req.status)), id + ': retired requirement')
        if (status === 'passed') check(requirements.every(req => req.status === 'verified'), id + ': unverified requirement')
        if (group === 'work') refs(r, 'dependsOn', 'work', 0)
      }
      if (['split','superseded'].includes(status)) {
        allowed.add('successors')
        refs(r, 'successors', group, status === 'split' ? 2 : 1)
      }
      if (['withdrawn','superseded','split'].includes(status)) {
        allowed.add('reason')
        check(string(r.reason), id + ': missing reason')
      }
      if (final.has(status)) {
        allowed.add('evidence')
        check(string(r.evidence) && (/^https:\/\/[^\s]+$/.test(r.evidence) ||
          (/^[a-zA-Z0-9][\w./-]+$/.test(r.evidence) && !r.evidence.includes('..') &&
          statSync(root + r.evidence, { throwIfNoEntry: false })?.isFile())), id + ': missing evidence')
        if (status !== 'done') {
          allowed.add('review')
          check(r.review === fingerprint(db, id), id + ': stale or missing review')
        }
      }
      for (const field of Object.keys(r)) check(allowed.has(field), id + ': unexpected ' + field)
    }
  }
  acyclic(records)
  const complete = id => {
    const r = records.get(id)
    return r.status === 'done' || (r.status === 'split' && r.successors.every(complete))
  }
  for (const item of db.work) {
    check(ordered.has(item.id), item.id + ': missing from initiative order')
    if (item.status === 'done') check(item.dependsOn.every(complete), item.id + ': unfinished dependency')
    if (item.status === 'split') {
      // A split cannot make the original prerequisite disappear.
      for (const child of item.successors) {
        check(item.dependsOn.every(id => records.get(child).dependsOn.includes(id)),
          child + ': missing prerequisite from ' + item.id)
      }
    }
  }
  if (previous) {
    for (const [id, old] of index(previous)) {
      const next = records.get(id)
      check(next, 'Permanent ID removed: ' + id)
      if (old.aliases) for (const [label, target] of Object.entries(old.aliases))
        check(next.aliases[label] === target, id + ': alias changed: ' + label)
      if (['superseded','withdrawn','split'].includes(old.status))
        check(isDeepStrictEqual(old, next), id + ': retired record changed')
      if (old.authority && old.status === 'accepted') {
        check(['accepted','superseded','withdrawn'].includes(next.status), id + ': invalid decision transition')
        for (const field of Object.keys(old).filter(k => k !== 'status'))
          check(old[field] === next[field], id + ': supersede the decision instead of rewriting it')
      }
      if (old.id.startsWith('REQ-') && ['accepted','implemented','verified'].includes(old.status)) {
        const changed = ['outcome','scope','acceptance'].some(k => old[k] !== next[k])
        if (changed) check(next.decisions.some(d => !old.decisions.includes(d)),
          id + ': revised requirement needs a decision explaining the change')
      }
    }
  }
  const ready = db.initiatives.flatMap(i => i.order).filter(id => {
    const item = records.get(id)
    return item.status === 'planned' && item.dependsOn.every(complete)
  })
  return { records, ready }
}

export function resolve(db, key) {
  const { records } = validate(db)
  const slash = key.indexOf('/')
  const id = slash < 0 ? key : records.get(key.slice(0, slash))?.aliases?.[key.slice(slash + 1)]
  check(records.has(id), 'Unknown ID or historical label: ' + key)
  return records.get(id)
}

function table(headers, rows) {
  const cell = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('|', '&#124;')
  return [headers, headers.map(() => '---'), ...rows].map(row => '| ' + row.map(cell).join(' | ') + ' |').join('\n')
}

export function views(db) {
  const { records, ready } = validate(db)
  const items = db.initiatives.map(i => {
    const rows = i.order.map(id => {
      const w = records.get(id)
      const state = ready.includes(id) ? 'ready' : w.status
      const detail = w.successors ? ' → ' + w.successors.join(', ') : ''
      return [id, state + detail, w.dependsOn.join(', ') || '—', w.outcome + ' ' + w.acceptance]
    })
    return '### ' + i.title + ' (' + i.id + ')\n\n' + table(['Work ID', 'State', 'Depends on', 'Outcome and completion check'], rows)
  })
  return {
    'README.md': table(['ID', 'State', 'Earlier direction', 'Decision', 'Why'], db.decisions.map(d =>
      [d.id, d.status, d.previous, d.outcome, d.rationale])),
    'continuity.md': items.join('\n\n'),
    'closed-beta.md': table(['Gate', 'State', 'Owner requirement', 'Proposed acceptance evidence', 'Requirements'],
      db.gates.map(g => [g.id, g.status, g.outcome, g.proposedEvidence, g.requirements.join(', ')])),
    'requirements.md': table(['Requirement', 'Scope', 'Owner', 'State', 'Outcome', 'Acceptance test', 'Decisions'],
      db.requirements.map(r => [r.id, r.scope, r.owner, r.status, r.outcome, r.acceptance, r.decisions.join(', ')]))
  }
}

function sync(db, write) {
  const begin = '<!-- planning:begin -->', end = '<!-- planning:end -->'
  for (const [file, content] of Object.entries(views(db))) {
    const path = 'planning/' + file
    const original = read(path)
    const [before, block, after, ...extra] = original.split(/<!-- planning:(?:begin|end) -->/)
    check(!extra.length && after !== undefined && original.indexOf(begin) < original.indexOf(end), 'Bad markers in ' + path)
    if (block === '\n\n' + content + '\n\n') continue
    check(write, 'Outdated ' + path + '. Run npm run plan:sync')
    writeFileSync(root + path, before + begin + '\n\n' + content + '\n\n' + end + after)
  }
}

function main([command = 'check', arg, ...rest]) {
  const db = load()
  const { records, ready } = validate(db, command === 'check' && arg ? load(arg) : null)
  if (command === 'show' && arg) {
    const row = resolve(db, [arg, ...rest].join(' '))
    const linkedFrom = [...records.values()].filter(r =>
      Object.values(r).some(v => Array.isArray(v) && v.includes(row.id))).map(r => r.id)
    console.log(JSON.stringify({ ...row, linkedFrom }, null, 2))
  } else if (command === 'fingerprint' && arg) {
    check(db.requirements.concat(db.gates).some(r => r.id === arg), 'Expected a requirement or gate')
    console.log(fingerprint(db, arg))
  } else {
    check(['sync','check'].includes(command), 'Use check [base], sync, show ID or fingerprint ID')
    sync(db, command === 'sync')
    console.log(records.size + ' records checked. Ready: ' + (ready.join(', ') || 'none'))
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === absolutePath(process.argv[1])) main(process.argv.slice(2))
