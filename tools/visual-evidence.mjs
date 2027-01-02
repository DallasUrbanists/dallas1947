// Offline PR description builder. No downloads, uploads, approvals or writes.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const revision = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value)
const label = value => typeof value === 'string' && /^[\p{L}\p{N} .,:_'’/–-]{1,180}$/u.test(value) && value.trim()
const pending = reason => ({status:'pending',markdown:'### Visual evidence\n\nDraft pending — '+reason})

function validImage(image, commit) {
  if (image?.revision !== commit || image.cleared !== true ||
      typeof image.sha256 !== 'string' || typeof image.capturedAt !== 'string' ||
      !/^[a-f0-9]{64}$/.test(image.sha256) || !label(image.tool) ||
      !['contributor','automated','independent'].includes(image.source) ||
      !Number.isFinite(Date.parse(image.capturedAt)) ||
      typeof image.url !== 'string' || !/^https:\/\/[A-Za-z0-9./_~-]+$/.test(image.url)) return false
  return URL.canParse(image.url) && new URL(image.url).hostname.includes('.')
}

// Expected revisions are observed independently of the capture manifest.
// A complete manifest still needs human coverage, rights and inline rendering checks.
export function visualEvidence(manifest, base, head, previous = null) {
  if (!revision(base) || !revision(head) || (previous !== null && !revision(previous)))
    return pending('Verify the comparison revisions.')
  if (!manifest) return pending('Declare the visible impact and supply any required screenshots.')
  if (manifest.base !== base || manifest.head !== head || manifest.previous !== previous)
    return pending('Refresh stale evidence for the current revisions.')
  const summary = ['### Visual evidence','', 'Base `'+base+'` → proposed `'+head+'`','']
  if (manifest.impact === 'none' && label(manifest.reason))
    return {status:'declared-nonvisual',markdown:[...summary,'No visible change — '+manifest.reason].join('\n')}
  if (manifest.impact !== 'visual' || !Array.isArray(manifest.views) || !manifest.views.length)
    return pending('Add representative views or explain why the change is nonvisual.')

  const table = ['| Entity and view | Before | Proposed |','| --- | --- | --- |']
  const latest = [...table]
  const seen = new Set()
  for (const view of manifest.views) {
    if (!view || !label(view.entity) || !label(view.view) || !label(view.preset) || !label(view.settings))
      return pending('Identify each view and its capture settings.')
    const key = JSON.stringify([view.entity,view.view,view.preset,view.settings])
    if (seen.has(key)) return pending('Remove duplicate views.')
    seen.add(key)
    const title = view.entity+' — '+view.view
    const image = (item,side) => '!['+title+' '+side+']('+item.url+')'
    if (!validImage(view.after,head)) return pending('Check proposed image rights, revision, URL and metadata.')
    const after = image(view.after,'proposed')
    const row = (item,commit) => {
      if (item !== null && !validImage(item,commit)) return null
      return '| '+title+' | '+(item === null ? 'New' : image(item,'before'))+' | '+after+' |'
    }
    const cumulative = row(view.before,base)
    if (!cumulative) return pending('Add the matching baseline screenshot. Use null only for additions.')
    table.push(cumulative)
    if (previous !== null && view.prior !== undefined) {
      const delta = row(view.prior,previous)
      if (!delta) return pending('Refresh the previous draft comparison.')
      latest.push(delta)
    }
  }
  if (previous !== null && latest.length === 2 && !label(manifest.noNewVisualChange))
    return pending('Supply the latest draft comparison or explain the nonvisual update.')
  const lines = [...summary,...table]
  if (previous !== null) lines.push('', '#### Latest update from `'+previous+'`','',
    ...(latest.length === 2 ? ['No visible increment — '+manifest.noNewVisualChange] : latest))
  return {status:'assembled',markdown:lines.join('\n')}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = visualEvidence(JSON.parse(readFileSync(0,'utf8')), ...process.argv.slice(2))
  console.log(result.markdown)
  if (result.status === 'pending') process.exitCode = 1
}
