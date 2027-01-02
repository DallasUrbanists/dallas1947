import test from 'node:test'
import assert from 'node:assert/strict'
import { load, validate, resolve, fingerprint, views } from '../tools/planning.mjs'

// Keep a deliberately small fixture independent of future live progress.
function fixture() {
  return {
    decisions: [{id:'DEC-001', status:'accepted', source:'products.md', authority:'Owner',
      previous:'Custom viewers', outcome:'Reuse one viewer', rationale:'Compare revisions'}],
    requirements: [{id:'REQ-WS-001', status:'accepted', scope:'Models', owner:'Editor',
      outcome:'Review a model', acceptance:'Reopen a pin', decisions:['DEC-001']}],
    gates: [{id:'CB-W1', status:'open', outcome:'Ready', proposedEvidence:'Demo', requirements:['REQ-WS-001']}],
    initiatives: [{id:'INIT-WS', title:'Workshop', order:['WORK-VIEW','WORK-REVIEW','WORK-SHIP'],
      aliases:{'Phase 2':'WORK-REVIEW'}}],
    work: ['VIEW','REVIEW','SHIP'].map((name,i) => ({
      id:'WORK-'+name, outcome:name, acceptance:'Check '+name, status:'planned',
      requirements:['REQ-WS-001'], dependsOn: i ? [i===1?'WORK-VIEW':'WORK-REVIEW'] : []
    }))
  }
}
const done = r => Object.assign(r,{status:'done',evidence:'tests/planning.mjs'})
const reject = (mutate, pattern) => {
  const db = fixture()
  mutate(db)
  assert.throws(() => validate(db, fixture()), pattern)
}

test('the production registry is valid and has readable views', () => {
  const db = load()
  assert.ok(validate(db).records.size)
  assert.equal(Object.keys(views(db)).length, 4)
})

test('insert, move, split and finish work while keeping dependencies and an old label', () => {
  const base = fixture(), db = structuredClone(base)
  const [view,review,ship] = db.work
  const initiative = db.initiatives[0]
  const add = (name,dependsOn) => {
    const item = {...view, id:'WORK-'+name, outcome:name, dependsOn}
    db.work.push(item)
    initiative.order.push(item.id)
    return item
  }
  const input = add('IMPORT',[])
  review.dependsOn.push(input.id)
  initiative.order.unshift(initiative.order.pop())
  assert.deepEqual(validate(db, base).ready, [input.id,view.id])
  assert.equal(resolve(db,'INIT-WS/Phase 2').id, review.id)
  const inserted = structuredClone(db)
  const pins = add('PINS',[view.id,input.id])
  const notes = add('NOTES',[view.id,input.id,pins.id])
  Object.assign(review,{status:'split', successors:[pins.id,notes.id], reason:'Review in two steps'})
  assert.deepEqual(resolve(db,'INIT-WS/Phase 2').successors, [pins.id,notes.id])
  assert.equal(resolve(db,review.id), review)
  assert.equal(ship.dependsOn[0], review.id)
  done(view)
  done(input)
  assert.deepEqual(validate(db, inserted).ready,[pins.id])
  done(pins)
  assert.deepEqual(validate(db, inserted).ready,[notes.id])
  done(notes)
  assert.deepEqual(validate(db, inserted).ready,[ship.id])
  assert.match(views(db)['continuity.md'],/split → WORK-PINS, WORK-NOTES/)
})

test('reject duplicates, bad types, missing IDs, bad order and historical relabeling', () => {
  reject(d=>d.work.push(d.work[0]), /Duplicate ID/)
  reject(d=>d.gates[0].requirements=['DEC-001'], /wrong type/)
  reject(d=>d.work[0].dependsOn=['WORK-GONE'], /Missing/)
  reject(d=>d.initiatives[0].order.pop(), /missing from initiative/)
  reject(d=>d.initiatives[0].aliases['Phase 2']='WORK-VIEW', /alias changed/)
  reject(d=>{d.initiatives[0].order.pop();d.work.pop()}, /Permanent ID removed/)
  reject(d=>d.work[0].dependOn=[], /unexpected/)
  reject(d=>d.requirements[0].acceptance='Change the outcome', /needs a decision/)
})

test('cycles and incomplete split parent dependencies block progress', () => {
  reject(d=>d.work[0].dependsOn=['WORK-SHIP'], /cycle/)
  reject(d=>Object.assign(d.work[0],{status:'split',reason:'Split',successors:['WORK-REVIEW','WORK-SHIP']}), /cycle/)
  reject(d=>done(d.work[1]), /unfinished dependency/)
  reject(d=>d.work[0].status='done', /missing evidence/)
  reject(d=>Object.assign(d.work[0],{status:'done',evidence:'nonexistent-report.md'}), /missing evidence/)
})

test('accepted decisions can be superseded with reasons and successors', () => {
  reject(d=>d.decisions[0].outcome='Changed policy', /supersede/)
  const db = fixture()
  const old = db.decisions[0]
  db.decisions.push({...old,id:'DEC-002',outcome:'Shared tools'})
  Object.assign(old,{status:'superseded',reason:'Wider scope',successors:['DEC-002']})
  assert.throws(()=>validate(db,fixture()), /inactive decision/)
  db.requirements[0].decisions=['DEC-002']
  validate(db,fixture())
  assert.equal(resolve(db,'DEC-001').successors[0],'DEC-002')
})

test('gate certification needs separate evidence and stale input reviews cannot pass', () => {
  const db = fixture(), r = db.requirements[0], g = db.gates[0]
  const verify = (row,status) => Object.assign(row,{status,evidence:'tests/planning.mjs',review:fingerprint(db,row.id)})
  verify(g,'passed')
  assert.throws(()=>validate(db), /unverified requirement/)
  verify(r,'verified')
  validate(db)
  db.initiatives[0].order.reverse()
  validate(db)
  r.acceptance='Check view and pin'
  assert.throws(()=>validate(db), /REQ-WS-001: stale/)
  verify(r,'verified')
  assert.throws(()=>validate(db), /CB-W1: stale/)
})
