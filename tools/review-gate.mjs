// Run from a trusted checkout. No PR branch checkout, artifact download or shell interpolation.
import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { context, evaluate, repository, stamp } from './review-policy.mjs'

function api(path, ...args) {
  return JSON.parse(execFileSync('gh', ['api','--hostname','github.com','repos/'+repository+'/'+path,...args],
    {encoding:'utf8',maxBuffer:48*1024*1024,stdio:['ignore','pipe','inherit']}))
}

function list(path) {
  return api(path+'?per_page=100','--paginate','--slurp').flat()
}

function publish(head, state, description) {
  const url = process.env.GITHUB_RUN_ID
    ? 'https://github.com/'+repository+'/actions/runs/'+process.env.GITHUB_RUN_ID
    : 'https://github.com/'+repository+'/pull/'+Number(process.argv[2])
  api('statuses/'+head,'--method','POST','-f','context='+context,'-f','state='+state,
    '-f','description='+description.slice(0,140),'-f','target_url='+url)
}

export function inspect(number, write = false, read = api, all = list, post = publish) {
  assert(/^[1-9]\d{0,8}$/.test(number),'supply a PR number')
  const route = 'pulls/'+number
  const pr = read(route)
  if (pr.state !== 'open' || pr.base.ref !== 'main') return null
  assert(pr.number === Number(number) && pr.base.repo.full_name === repository &&
    /^[0-9a-f]{40}$/.test(pr.head.sha),'unexpected PR')
  if (write) post(pr.head.sha,'pending','Rechecking owner approval and visual evidence')
  const files = all(route+'/files')
  const comments = all('issues/'+number+'/comments')
  const reviews = all(route+'/reviews')
  const result = evaluate({pr,files,comments,reviews})
  const current = read(route)
  assert(current.state === 'open' && current.base.ref === 'main' && stamp(current) === stamp(pr) &&
    current.draft === pr.draft && current.updated_at === pr.updated_at,'PR changed during review. Retry.')
  if (write) post(pr.head.sha,result.state,result.reasons.join(', ') ||
    (result.exception ? 'Owner sign-off and visual exception verified' : 'Hexel sign-off and evidence declaration verified'))
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , number, option] = process.argv
  assert(option === undefined || option === '--publish')
  const result = inspect(number,option === '--publish')
  if (!result) {
    console.log('Skipped. Expected an open PR to main.')
  } else {
    const summary = [
      '### Dallas 1947 review for PR #'+number,
      result.state+' — '+(result.reasons.join(', ') || 'current sign-off verified'),
      'Current base `'+result.base+'`, head `'+result.head+'`',
      'Only after inspecting the revision and its visual evidence, Hexel can use this exact first line in a '+
        result.channel+'.',
      '`'+result.token+'`',
      'Review scope `'+JSON.stringify(result.report)+'`'
    ].join('\n\n')+'\n'
    console.log(summary)
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary)
    if (result.state !== 'success') process.exitCode = 1
  }
}
