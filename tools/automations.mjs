// Read-only. Load this module from trusted main, never from the proposed work.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export const jobs = JSON.parse(readFileSync(new URL('../governance/jobs.json', import.meta.url)))
const repo = 'DallasUrbanists/dallas1947'
const binding = key => {
  assert(Object.hasOwn(jobs, key), 'Unknown job')
  return jobs[key]
}

export function prompt(key) {
  const job = binding(key)
  return [
    'Run one ' + key + ' batch in ' + repo + '. ' + job.scope,
    'Read AGENTS.md, governance/automations.md, governance/jobs.json and the ' + job.method +
      ' method from verified current main. Defer if unavailable or conflicting.',
    'Inspect ' + job.queue + ', active runs and pending deliveries first. Yield on overlap or uncertain ownership.',
    'Preserve prior work. Retry delivery separately. Checkpoint on ' + (job.branch || 'the reserved batch branch') +
      ' and submit only a tested fixed ' + job.prefix + ' revision for independent PR review.',
    'Never update main, approve, merge, deploy, disclose private data, send correspondence or change permissions.',
    'Report blockers and verified progress under the job procedure.'
  ].join(' ')
}

const sensitive = /^(?:\.|governance\/|planning\/|tests\/|tools\/|deploy\/|docs\/(?:skills\/|atlas-autonomy|atlas-release|loading-pages)|AGENTS\.md|CLAUDE\.md|CONTRIBUTING\.md|package(?:-lock)?\.json)/i

// Call again after every remote operation. null means confirmed absent, never unknown.
// Hosted operations and permissions remain outside this helper.
export function nextAction(s, cwd) {
  const job = binding(s.job)
  const {base, head} = s
  for (const sha of [base, head]) assert.match(sha, /^[0-9a-f]{40}$/)
  assert.equal(s.repository, repo)
  assert.equal(s.main, base, 'main moved')
  assert.equal(s.policy, base, 'refresh accepted instructions and checks')
  assert.equal(s.tested, head, 'untested revision')
  for (const field of ['owned','inputsCurrent','claimsClear','checksPassed','publicSafe'])
    assert.equal(s[field], true, 'unconfirmed ' + field)

  const suffix = job.branch ? head.slice(0,12) : s.batch
  assert.equal(typeof suffix, 'string')
  assert.match(suffix, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  const branch = job.prefix + suffix
  assert.equal(s.checkout, job.branch || branch, 'wrong working branch')
  assert.equal(typeof cwd, 'string', 'missing checkout')
  if (job.branch) assert.equal(s.queueHead, head, 'unverified checkpoint')
  const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args], {cwd, encoding:'utf8'}).trimEnd()
  assert.equal(git('branch','--show-current'), s.checkout)
  assert.equal(git('rev-parse','HEAD'), head)
  assert.equal(git('status','--porcelain'), '', 'dirty checkout')
  assert.equal(git('merge-base',base,head), base, 'candidate missing base')
  const diff = git('diff','--name-only','--no-renames','-z',base,head)
  assert(diff, 'no changes')
  for (const path of diff.split('\0').filter(Boolean))
    assert(!sensitive.test(path), 'separate review required for ' + path)
  if (s.job === 'photograph') {
    const {photos} = JSON.parse(git('show',head + ':' + job.queue))
    assert(photos.every(row => !row.claim && row.status !== 'claimed'), 'open photo claim')
  }
  const target = {repository:repo, base:'main', baseSha:base, branch, head}
  if (s.reviewHead === null && s.pr === null) return {action:'create-branch', ...target}
  assert.equal(s.reviewHead, head, 'review branch missing or changed')
  if (s.pr === null) return {action:'open-pr', ...target}
  for (const [key,value] of Object.entries(target)) assert.equal(s.pr[key],value,'PR mismatch: ' + key)
  assert.equal(s.pr.state, 'open', 'reconcile closed review')
  assert.match(s.pr.url, /^https:\/\/github\.com\/DallasUrbanists\/dallas1947\/pull\/[1-9]\d*$/)
  return {action:'await-review', ...target, url:s.pr.url}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , command, arg] = process.argv
  if (command === 'prompt') console.log(prompt(arg))
  else if (command === 'check' && arg) console.log(JSON.stringify(nextAction(JSON.parse(readFileSync(0)),arg)))
  else throw Error('Use prompt JOB or check CHECKOUT < private-receipt.json')
}
