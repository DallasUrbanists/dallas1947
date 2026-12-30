// Refresh the offline test receipt only after running the relevant checks.
// Ordinary builds only read it, including when a previously known ID vanishes.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'

const receipt='atlas/coverage-review.json'
const read=path=>JSON.parse(fs.readFileSync(path,'utf8'))
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
const old=read(receipt)
run('build.mjs')
const {ledger,revision}=read('reports/atlas-coverage.json')
for(const test of ['street-register.mjs','coverage.mjs','rail-inventory.cjs','buildings.cjs','paper.cjs'])run('tests/'+test)
for(const check of ['placement','union','bridges','terrain'])run('tests/standalone.cjs','--'+check)
const groups={}
for(const [name,{ids,eligible,revision}] of Object.entries(ledger)){
 const retained=new Set([...old.groups[name]?.ids||[],...ids])
 groups[name]={revision,ids:[...retained].sort(),passed:eligible}
}
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'}).format(new Date())
const review={date,revision,groups}
fs.writeFileSync(receipt,JSON.stringify(review,null,2)+'\n')
run('build.mjs')
if(read('reports/atlas-coverage.json').revision!==revision)throw Error('Inputs changed during review. Repeat after reconciling edits.')
console.log('Saved Atlas review',revision,date)
