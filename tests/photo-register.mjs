import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {claim,next,validate,renew} from '../tools/photo-register.mjs'
const read=p=>fs.readFileSync(p,'utf8')
const data=JSON.parse(read('atlas/photo-register.json'))
const photos=JSON.parse(read('atlas/photographs.json'))
validate(data)
assert.throws(()=>validate({...data,photos:data.photos.slice(1)}))
assert.throws(()=>validate({...data,photos:[...data.photos,data.photos[0]]}))
const test={photos:[{id:'b',priority:2,status:'awaiting'},{id:'a',priority:1,status:'awaiting'},{id:'c',priority:0,status:'blocked'}]}
assert.equal(next(test).id,'a')
assert.equal(claim(test,'job-01',0).id,'a')
assert.equal(claim(test,'job-02',1),null)
assert.equal(claim(test,'job-03',7200001).id,'a')
assert.throws(()=>renew(test,'job-01',7200002))
assert.equal(Date.parse(renew(test,'job-03',8000000).claim.until),15200000)
assert.throws(()=>renew(test,'job-03',15200000))
test.photos[1].status='reconstructed'
delete test.photos[1].claim
assert.equal(next(test).id,'b')
const lib=vm.runInNewContext(read('atlas/site/library.js')+';atlasLibrary()')
assert(lib.directory.includes('sources')&&!lib.directory.includes('photos'))
assert.equal(lib.titles.sources,'Source library')
assert(lib.groups.sources.includes('photos')&&lib.cats.includes('photos'))
const release=read('atlas/index.html')
assert(release.includes('href="#sources">Source library</a>'))
const web=JSON.parse(release.split('\nconst photoData=')[1].split(';\n')[0])
assert.equal(web.views.length,photos.length)
for(const v of web.views)assert(!v.original&&!v.preview&&!v.detail&&v.policy&&v.rights,v.id)
console.log('Photo register, lease, navigation and private image boundaries passed')
