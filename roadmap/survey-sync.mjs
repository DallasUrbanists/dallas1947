// The registered WGS84 outlines, sheet numbers, names and presence evidence
// come from the public survey export. Game geometry is a separate coordinate
// system. Join by primary ID and physical block, never by polygon position.
const primary = /^[A-Za-z0-9]+-P\d+$/
const visible = status => status==='shown' || status==='predecessor'
const validNumber = n => Number.isFinite(n) && n>0
const point = p => Array.isArray(p) && p.length===2 && p.every(Number.isFinite)
const geographic = p => point(p) && p[0]>-97.2 && p[0]<-96.4 && p[1]>32.4 && p[1]<33.2
const label = s => typeof s==='string' && !/[<>\x00-\x1f]/.test(s)
function check(ok,why){
  if(!ok) throw new Error('Roadmap survey: '+why)
}

// Optional upstream export helper. Only the numerical reading and primary
// ID may be written to survey-heights.json. Qualified, estimated and compound
// heights stay open. The game build itself never needs the research manifest.
export function surveyHeights(features){
  const readings={}, seen=new Set()
  for(const {id,role,basis} of features){
    if(role!=='P')continue
    check(primary.test(id) && !seen.has(id),'unexpected or duplicate primary '+id)
    seen.add(id)
    const m=/^D08 (\d+(?:\.\d+)?) ft$/.exec(basis)
    if(m && validNumber(+m[1]))readings[id]=+m[1]
  }
  return readings
}

function validRing(ring){
  if(!Array.isArray(ring) || ring.length<3 || !ring.every(geographic))return false
  // Shift the origin before measuring tiny polygons in degrees.
  const [x,y]=ring[0]
  let twiceArea=0
  for(let i=1;i<ring.length-1;i++){
    const [a,b]=ring[i], [c,d]=ring[i+1]
    twiceArea+=(a-x)*(d-y)-(c-x)*(b-y)
  }
  return twiceArea!==0
}

export function surveySync(read){
  const source=JSON.parse(read('roadmap/survey.json'))
  const heights=JSON.parse(read('roadmap/survey-heights.json'))
  const model=JSON.parse(read('model/sections.json'))
  const guide=JSON.parse(read('model/guide-index.json'))
  const totals=new Map(), pieces=new Map(), registered=new Set()
  for(const [block,rows] of Object.entries(model)){
    check(Object.hasOwn(guide,block),'missing guide block '+block)
    totals.set(block,{total:0,shown:0,held:0,excluded:0,uncertain:0})
    for(const {id,p,t,h,n} of rows){
      if(!primary.test(id))continue // subordinate roof, canopy and accessory marks
      check(p.length>=3 && p.every(point) && t.length>=6 && t.length%6===0 && t.every(Number.isFinite)
        && validNumber(h) && Number.isInteger(n) && n>0,'invalid modeled section '+id)
      // A single surveyed section may have several pieces and roof levels.
      const entry=pieces.get(id) ?? {block,count:0,height:0,floors:0}
      check(entry.block===block,'split across blocks '+id)
      entry.count++
      entry.height=Math.max(entry.height,h)
      entry.floors=Math.max(entry.floors,n)
      pieces.set(id,entry)
    }
  }
  const buildings=source.buildings.map(({id,block,name,address,sheet,confidence,status,rings})=>{
    const tally=totals.get(block), built=pieces.get(id)
    check(tally && primary.test(id) && !registered.has(id),'unknown block or duplicate section '+id)
    registered.add(id)
    check(label(name) && label(address) && /^\d+$/.test(sheet) && typeof sheet==='string','invalid caption '+id)
    check(rings.length && rings.every(validRing),'invalid registered outline '+id)
    check(['shown','predecessor','held','excluded'].includes(status),'invalid disposition '+id)
    check(status==='excluded' ? confidence==='excluded' :
      ['confirmed','probable','inferred','unresolved'].includes(confidence),'invalid evidence '+id)
    check(visible(status)===!!built && (!built || built.block===block),
      'reconcile survey disposition and game geometry for '+id)
    tally.total++
    tally[built?'shown':status]++
    if(built && confidence==='unresolved')tally.uncertain++
    // Only explicitly public fields enter the embedded document.
    return {id,block,name,address,sheet,confidence,status,rings,pieces:built?.count??0,
      heightM:built?.height??null,floors:built?.floors??null,heightFt:heights[id]??null}
  })
  for(const id of pieces.keys())check(registered.has(id),'supply registered outline for '+id)
  for(const [id,feet] of Object.entries(heights))
    check(registered.has(id) && validNumber(feet),'unknown or invalid D08 reading '+id)
  for(const [block,control] of Object.entries(guide)){
    const tally=totals.get(block)
    check(tally && tally.total>0,'missing registered block '+block)
    for(const [field,count] of Object.entries(tally))
      check(count===control[field],block+' '+field+' count differs from guide')
  }
  const seen=new Set()
  const streets=source.streets.map(({id,name,width,points})=>{
    check(label(id) && !seen.has(id) && label(name) && validNumber(width) &&
      points.length===2 && points.every(geographic),'invalid survey street '+id)
    seen.add(id)
    return {id,name,width,points}
  })
  return {buildings,streets}
}
