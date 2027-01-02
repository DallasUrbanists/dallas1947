// Compare desired policy to the actual repo. Never edit rules or print credentials.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {repository} from './review-policy.mjs'

export const expected = JSON.parse(readFileSync(new URL('../governance/main-rules.json',import.meta.url)))
function matches(actual,required) {
  if (Array.isArray(required)) {
    return Array.isArray(actual) && actual.length === required.length &&
      required.every(item=>actual.some(entry=>matches(entry,item)))
  }
  if (required && typeof required === 'object')
    return actual && Object.entries(required).every(([k,v])=>matches(actual[k],v))
  return actual === required
}

export function audit(current) {
  return expected.map(rule=>{
    const found=current.filter(r=>r.name===rule.name)
    const actual=found[0]
    if (found.length!==1) return [rule.name,'missing or duplicate']
    if (matches(actual,rule)) return [rule.name,'matched']
    if (rule.rules[0].type==='required_status_checks') {
      const transition=structuredClone(rule)
      delete transition.rules[0].parameters.required_status_checks[1].integration_id
      const observed=actual.rules?.[0]?.parameters?.required_status_checks?.find(c=>c.context===transition.rules[0].parameters.required_status_checks[1].context)
      if (matches(actual,transition) && (observed?.integration_id==null || observed.integration_id===-1))
        return [rule.name,'bootstrap only — pin review publisher after merge']
    }
    return [rule.name,'drift — check enforcement, target, bypass and parameters']
  })
}

export const endpoint = path => 'repos/'+repository+(path ? '/'+path : '')

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const api=path=>JSON.parse(execFileSync('gh',['api','--hostname','github.com',endpoint(path)],{encoding:'utf8'}))
  assert(api('').permissions.admin,'administrator readback required')
  const rules=api('rulesets?per_page=100').filter(r=>expected.some(e=>r.name===e.name))
  const report=audit(rules.map(r=>api('rulesets/'+Number(r.id))))
  for (const [name,result] of report) console.log(name+' — '+result)
  if (report.some(([,result])=>result!=='matched')) process.exitCode=1
}
