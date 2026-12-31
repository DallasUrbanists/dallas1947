// Materialize a clean, self-contained website directory without uploading it.
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {dirname} from 'node:path'
const name=process.argv.includes('--atlas-only')?'atlas':process.argv.includes('--game-only')?'game':'web'
const manifest=JSON.parse(fs.readFileSync('dist/'+name+'-release.json'))
const hash=b=>createHash('sha256').update(b).digest('hex')
if(hash(JSON.stringify(manifest.files))!==manifest.id||manifest.standalone&&manifest.standalone!==hash(fs.readFileSync('dist/index.html')))throw Error('Stale web release')
const target='dist/releases/'+manifest.id
for(const [path,meta] of Object.entries(manifest.files)){
 if(!/^[\w.-]+(?:\/[\w.-]+)*$/.test(path)||path.split('/').some(p=>p==='.'||p==='..'))throw Error(path)
 const src='dist/web/'+path,dest=target+'/'+path
 if(hash(fs.readFileSync(src))!==meta.sha256)throw Error('Changed asset '+path)
 fs.mkdirSync(dirname(dest),{recursive:true})
 fs.copyFileSync(src,dest)
}
console.log('Verified local release',target)
