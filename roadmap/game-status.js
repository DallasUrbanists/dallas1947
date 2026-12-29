// The seven map colors summarize work. Verification stays on individual assertions.
const mapStates=[
 ['#c8c9c6','Phase 0 · unbuilt'],['#646971','Phase 0 · modeled'],
 ['#c64239','Research underway'],['#e28a20','Ready to build'],
 ['#8254a0','Partly built'],['#2772b6','Ready for review'],['#238353','Approved']
]
function mapAssessment(kind,r,approvers){
 const street=kind==='street',building=kind==='building'
 const fields=street?['centerline','surface','curbWidth','sidewalks']:
   building?['footprint','location','height','stories','use','style','materials','facades','openings','roof','signage']:
   ['presence','alignment']
 const missing=[]
 const has=key=>Object.hasOwn(r.assertions||{},key)&&r.assertions[key]?.value!=null&&
  String(r.assertions[key].value).trim()&&!!r.assertions[key].basis?.trim()
 if(!r.searchLog?.length)missing.push('search log')
 if(!r.archive?.length)missing.push('archived findings')
 if(street){
  if(![true,false].includes(r.assertions?.sidewalks?.value))missing.push('sidewalk presence')
  if(r.assertions?.sidewalks?.value)fields.push('walkWidth','walkMaterial')
 }
 for(const key of fields)if(!has(key)||(['curbWidth','walkWidth'].includes(key)&&!(r.assertions[key].value>0)))missing.push(key)
 const images=role=>new Set((r.images||[]).filter(x=>x[role]&&x.id).map(x=>x.id))
 const exact=images('exact'),similar=images('representative')
 if(building){
  for(const key of ['survives','landmark'])if(typeof r[key]!=='boolean')missing.push(key+' status')
  if(r.survives){
   const views=(r.images||[]).filter(x=>x.streetView&&x.id)
   if(new Set((r.images||[]).filter(x=>x.modern&&x.exact&&x.id&&!x.streetView).map(x=>x.id)).size<2)missing.push('two modern photos')
   if(images('streetView').size<3||!r.visibleSides||r.visibleSides.some(side=>!views.some(v=>v.sides?.includes(side))))missing.push('street views of each visible side')
  }
  if(r.landmark&&exact.size<3)missing.push('three landmark views')
  if(!r.landmark&&!(r.images||[]).some(x=>x.exact&&x.id&&x.photo)&&similar.size<2)missing.push('two representative photos')
 }
 const research=!missing.length
 const representative=building&&!r.landmark&&!(r.images||[]).some(x=>x.exact&&x.id&&x.photo)
 const required=representative?new Set([...similar,...exact]):exact
 const audited=[...required].every(id=>r.comparisons?.some(c=>c.source===id&&c.sheet&&
  (representative&&similar.has(id)?c.angles>=2:c.sideBySide)))
 const built=research&&r.built&&r.matchesGeometry&&audited&&
   (street?r.accessible&&r.matchesDimensions:building?r.visible:r.matchesService)
 const approved=built&&r.refined&&r.reviewed&&approvers.includes(r.approvedBy)
 const state=approved?6:built?5:research?(r.detailed?4:3):r.started||r.searchLog?.length?2:r.built||r.placeholder||r.detailed?1:0
 return {state,missing,research,audited,built:!!built}
}
