// Trusted main only. PR text and API fields are data, never code.
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

export const repository = 'DallasUrbanists/dallas1947'
export const owner = 24529106 // Hexel. No secondary approver.
export const context = 'Dallas 1947 / owner and visual review'
const sha = /^[a-f0-9]{40}$/
const sensitive = /^(?:\.|governance\/|planning\/|tools\/|tests\/|deploy\/|docs\/skills\/|package(?:-lock)?\.json|CNAME|(?:AGENTS|CLAUDE|CONTRIBUTING)\.md)/i
const rendered = /^(?:(?:atlas|assets|model|people|project|roadmap|shared|src|transport|delivery|game|portal|workshop)\/|index\.html|build\.mjs)|\.(?:css|svg|png|jpe?g|webp|glb|gltf|geojson|html?)$/i
const isOwner = item => item?.user?.id === owner && item.user.type === 'User'

export function stamp(pr) {
  return createHash('sha256').update(JSON.stringify([repository,pr.number,pr.user.id,
    pr.base.sha,pr.head.sha,pr.title,pr.body ?? ''])).digest('hex').slice(0,20)
}

// Accept the CONT-04 builder's narrow inline layout. A reviewer must inspect coverage,
// clearance and real rendering. Never download links supplied in a proposed change.
export function checkVisual(pr, paths) {
  const lines = (pr.body ?? '').replaceAll('\r','').split('\n')
  const start = lines.indexOf('### Visual evidence')
  if (start < 0 || lines.lastIndexOf('### Visual evidence') !== start) return 'missing or duplicate visual section'
  const section = lines.slice(start+1)
  const end = section.findIndex(line => /^#{1,3} /.test(line))
  const data = section.slice(0,end < 0 ? undefined : end).filter(line => line.trim())
  if (data[0] !== 'Base `'+pr.base.sha+'` → proposed `'+pr.head.sha+'`') return 'stale or missing revisions'
  if (data.length === 2 && /^No visible change — \S.{7,}$/.test(data[1]) && !/[<>]/.test(data[1])) {
    return paths.some(path => rendered.test(path)) ? 'rendered paths need evidence or an owner exception' : null
  }
  const image = /^!\[([^\[\]]+) (before|proposed)\]\((https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._~/-]+)\)$/
  const views = data.slice(1)
  const latest = views.findIndex(line => line.startsWith('#### Latest update'))
  const groups = latest < 0 ? [views] : [views.slice(0,latest),views.slice(latest+1)]
  if (latest >= 0 && !/^#### Latest update from `[a-f0-9]{40}`$/.test(views[latest])) return 'missing prior revision'
  for (const [index,group] of groups.entries()) {
    if (index && group.length === 1 && /^No visible increment — \S.{7,}$/.test(group[0])) continue
    if (group[0] !== '| Entity and view | Before | Proposed |' || group[1] !== '| --- | --- | --- |' ||
        group.length < 3) return 'missing comparison table'
    for (const line of group.slice(2)) {
      const cells = line.split('|').map(c => c.trim())
      const [,name,before,after] = cells
      if (cells.length !== 5 || cells[0] || cells[4] || !name || /[<>]/.test(name)) return 'invalid comparison row'
      const a = image.exec(after), b = image.exec(before)
      if (!a || a[1] !== name || a[2] !== 'proposed' || !URL.canParse(a[3])) return 'invalid proposed image'
      if (before !== 'New' && (!b || b[1] !== name || b[2] !== 'before' ||
          !URL.canParse(b[3]) || b[3] === a[3])) return 'invalid or unmatched baseline'
    }
  }
  return null
}

export function evaluate({pr,files,comments,reviews}) {
  assert(pr.state === 'open' && pr.base.repo.full_name === repository && pr.base.ref === 'main')
  assert(Number.isSafeInteger(pr.number) && sha.test(pr.head.sha) && sha.test(pr.base.sha))
  assert(Number.isSafeInteger(pr.user.id) && typeof pr.draft === 'boolean')
  assert(files.length > 0 && files.length === pr.changed_files, 'incomplete file list')
  const paths = files.flatMap(file => [file.filename,file.previous_filename].filter(Boolean))
  const personal = isOwner(pr)
  const token = 'D1947 SIGNOFF '+pr.head.sha+' '+stamp(pr)
  const human = personal ? comments.filter(isOwner) : reviews.filter(isOwner)
    .filter(r => ['APPROVED','CHANGES_REQUESTED','DISMISSED'].includes(r.state))
  const last = personal ? human.filter(c => /^D1947 (?:SIGNOFF|REVOKE)\b/.test(c.body?.trim())).at(-1) : human.at(-1)
  const [signature, ...extra] = (last?.body ?? '').trim().replaceAll('\r','').split('\n')
  const signed = signature === token && (personal || (last.state === 'APPROVED' && last.commit_id === pr.head.sha))
  const visual = checkVisual(pr,paths)
  // Exceptions cover missing views only. Require current revision identity even on an exception.
  const exception = Boolean(signed && visual && !/revision|visual section/.test(visual) &&
    extra.length === 1 && /^VISUAL EXCEPTION \S.{29,}$/.test(extra[0]))
  const reasons = []
  if (pr.draft) reasons.push('draft')
  if (visual && !exception) reasons.push(visual)
  if (!signed) reasons.push(personal ? 'owner sign-off required' : 'independent Hexel approval required')
  return {
    state:reasons.length ? 'failure' : 'success', reasons, token, exception,
    channel:personal ? 'PR comment' : 'Approve review', base:pr.base.sha, head:pr.head.sha,
    report:{files:files.length,protectedPaths:paths.filter(p=>sensitive.test(p)).length,
      renderedPaths:paths.filter(p=>rendered.test(p)).length,
      areas:[...new Set(paths.map(p=>p.split('/')[0]).filter(p=>
        ['atlas','model','src','project','people','transport','assets','governance','planning','tools','tests','research'].includes(p)))]}
  }
}
