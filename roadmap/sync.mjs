// The routine build only needs public inputs. A private manifest may be supplied
// during a survey integration to refresh the narrowly allowlisted readings.
import fs from 'node:fs'
import {surveyHeights} from './survey-sync.mjs'
import {inventory,validate} from './build.mjs'
const args=process.argv.slice(2)
if(args.length){
 if(args.length!==2||args[0]!=='--manifest')throw Error('Usage: npm run roadmap:sync -- --manifest path/to/manifest.json')
 const {features}=JSON.parse(fs.readFileSync(args[1],'utf8'))
 const {buildings}=JSON.parse(fs.readFileSync('roadmap/survey.json','utf8'))
 const heights=surveyHeights(features)
 const ids=new Set(features.filter(b=>b.role==='P').map(b=>b.id))
 if(ids.size!==buildings.length||buildings.some(b=>!ids.has(b.id))||!Object.keys(heights).length)
  throw Error('Reconcile the manifest and registered survey before importing readings.')
 const path='roadmap/survey-heights.json',data=Buffer.from(JSON.stringify(heights)+'\n')
 validate(inventory(name=>name===path?data:fs.readFileSync(name)))
 if(!fs.readFileSync(path).equals(data))fs.writeFileSync(path,data)
 console.log('Validated %d primary IDs and imported %d unqualified D08 measurements.',ids.size,Object.keys(heights).length)
}
await import('../build.mjs')
await import('../tests/roadmap.cjs')
