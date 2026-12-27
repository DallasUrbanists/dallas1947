import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import vm from 'node:vm'
import {surveySync} from './survey-sync.mjs'
import {streets} from './streets.mjs'
import {transport} from './transport.mjs'
import {cityLife} from './city-life.mjs'

const here=name=>new URL(name,import.meta.url)
const readText=name=>fs.readFileSync(here(name),'utf8').replace(/\r\n/g,'\n')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const safePath=path=>fs.readFileSync(here('../'+path))

export function inventory(load=safePath){
 const inputs=new Map()
 const read=path=>{
  if(!inputs.has(path))inputs.set(path,load(path))
  return inputs.get(path).toString('utf8').replace(/\r\n/g,'\n')
 }
 const atlas={...JSON.parse(read('roadmap/geography.json')),...surveySync(read)}
 const {physical,systems}=cityLife(read)
 const roads=streets(read);roads.pool=true
 const blocks=Object.values(JSON.parse(read('model/guide-index.json')))
 const sum=key=>blocks.reduce((n,b)=>n+b[key],0)
 const snapshot={blocks:blocks.length,shown:sum('shown'),eligible:sum('total')-sum('excluded'),
  held:sum('held'),excluded:sum('excluded'),streets:roads,physical,systems:[...transport(read),...systems],
  references:JSON.parse(read('roadmap/sources.json'))}
 const hash=createHash('sha256')
 for(const name of ['survey-sync.mjs','streets.mjs','transport.mjs','city-life.mjs','data.js','build.mjs'])read('roadmap/'+name)
 for(const k of [...inputs.keys()].sort())hash.update(k+'\0').update(k.endsWith('.glb')?inputs.get(k):read(k)).update('\0')
 snapshot.revision=hash.digest('hex').slice(0,10)
 return {snapshot,atlas}
}
// Run the same scoring model in CI and in either browser view. A bad join must fail before writing either page.
export function model({snapshot,atlas}){
 const scope={snapshot,atlas}
 vm.runInNewContext(readText('data.js')+'\nObject.assign(this,{trees,city,citywide,tasks,byKey,bySection,records,siteIndex,milestones,cite,counts})',scope)
 return scope
}
function checkGeography({atlas,snapshot}){
 // The progress map draws only Sanborn rings and individually documented
 // reaches of the Trinity. Gameplay streets and rail geometry are never inputs.
 const fields=(obj,names)=>Object.keys(obj).sort().join(',')===names
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>-96.87&&p[0]<-96.74&&p[1]>32.72&&p[1]<32.84
 if(!fields(atlas,'buildings,coverage,water')||atlas.coverage.length!==2||!atlas.coverage.every(point))
  throw Error('Unreviewed progress map layer or invalid extent')
 if(!snapshot.references.D290||!snapshot.references.D08||!snapshot.references.D09)
  throw Error('Missing map citations')
 for(const reach of atlas.water){
  if(!fields(reach,'points,sheet,source')||reach.source!=='D290'||![5,11,14].includes(reach.sheet)||
     reach.points.length<2||!reach.points.every(point))throw Error('Invalid water observation or missing source')
 }
}
export function validate(data){
 checkGeography(data)
 const m=model(structuredClone(data))
 const allowed=['Confirmed','Probable','Inferred','Unknown','In progress','Disputed','Not started']
 const build=['Built','Partly built','Not started','Placeholder','Needs revision']
 const sources=new Set()
 for(const n of m.tasks){
  if(!allowed.includes(n.evidence)||!build.includes(n.build)||!['match','pending','mismatch'].includes(n.review)
     ||!n.record?.[0]||!n.record[1]||!n.goal||!m.milestones[n.phase]||(n.site&&!m.siteIndex.has(n.site))
     ||(n.review==='match'&&!n.score[2]))throw Error('Invalid status or reference for '+n.key+' '+n.evidence+' '+n.build+' '+n.review)
  for(const id of m.cite(n))sources.add(id)
 }
 const missing=[...sources].filter(id=>!m.snapshot.references[id])
 if(missing.length)throw Error('Add the approved public citations for '+missing.join(', '))
 for(const [id,[name,,link]] of Object.entries(m.snapshot.references)){
  if(!name||!/^https?:\/\//i.test(link)||new URL(link).username)throw Error('Invalid citation '+id)
 }
 return m
}
export function renderRoadmap(data=inventory()){
 validate(data)
 const parts={styles:readText('style.css'),skyline:readText('skyline.svg'),map:readText('map.svg'),
  code:'const snapshot = '+json(data.snapshot)+';\nconst atlas = '+json(data.atlas)+';\n'+
   ['data.js','map.js','app.js'].map(readText).join('\n')}
 return readText('template.html').replace(/<!--:(\w+)-->/g,(_,key)=>parts[key])
}
export function buildRoadmap(){
 const html=renderRoadmap()
 fs.writeFileSync(here('index.html'),html)
 return html
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))buildRoadmap()
