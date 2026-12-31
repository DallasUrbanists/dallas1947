import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {decodePoses} from '../delivery/poses.mjs'
const read=file=>fs.readFileSync(file,'utf8')
const hash=b=>createHash('sha256').update(b).digest('hex')
const {files,standalone,coreFiles,mapUrl,id}=JSON.parse(read('dist/web-release.json'))
const root='dist/web'
const offline=read('dist/index.html'),web=read(root+'/index.html'),atlas=read('dist/atlas/index.html'),map=read(root+'/atlas/index.html')
assert.equal(hash(JSON.stringify(files)),id)
assert.equal(hash(offline),standalone)
assert.equal(hash(read('index.html')),hash(web))
assert.equal(hash(read('atlas/index.html')),hash(map))
assert(mapUrl.endsWith('.js'))
const nativeMap=read(root+mapUrl)
assert(nativeMap.startsWith('export function createGameMap('))
assert(!/createAtlasWebsite|atlasCoverage|postMessage|srcdoc|<iframe/.test(nativeMap))
assert(!web.includes('LPD ')&&!web.includes('ATLAS_PAGE=')&&!web.includes('data:image/webp;base64,'))
assert.equal(Object.keys(files).filter(p=>p.startsWith('roadmap/tiles/')).length,319)
for(const path in files){
 const data=fs.readFileSync(root+'/'+path)
 assert.equal(hash(data),files[path].sha256,path)
 if(path!=='_headers')assert.equal(hash(fs.readFileSync(path)),files[path].sha256,'Pages '+path)
 if(path.startsWith('assets/'))assert(path.includes(hash(data).slice(0,20)),path)
}
function data(html,tag,end=';\n'){
 const i=html.indexOf(tag),start=i+tag.length,j=html.indexOf(end,start)
 assert(i>=0&&j>start,tag)
 return JSON.parse(html.slice(start,j))
}
const deck=html=>data(html,'id="titleData">','</script>')
const title=deck(web),original=deck(offline)
assert.equal(title.length,114)
function bytes(url){
 assert(files[url.slice(1)],url.slice(0,60))
 return fs.readFileSync(root+url).toString('base64')
}
for(const [i,f] of title.entries()){
 assert.equal(f.name,original[i].name)
 assert(bytes(f.url)===original[i].data)
}
const buildings=html=>data(html,'\nconst buildings='),catalog=html=>data(html,'\nconst linesCatalog=')
const bs=buildings(map),ls=catalog(map)
const coverage=data(map,'\nconst atlasCoverage=')
assert.deepEqual(coverage,data(atlas,'\nconst atlasCoverage='))
const portraits=coverage.groups.flatMap(g=>g.rows).find(row=>row.key==='buildings')
assert.equal(portraits.counts.identified,bs.length)
if(portraits.counts.stale)console.warn('Atlas building checks are stale. Run npm run coverage:review to refresh the test record.')
let photos=0
for(const b of bs){
 b.plate=bytes(b.plate)
 for(const photo of b.photos)if(photo[2]?.startsWith('/assets/')){
  photo[2]='data:image/jpeg;base64,'+bytes(photo[2]);photos++
 }
}
assert.deepEqual(bs,buildings(atlas))
for(const key in ls.plates)ls.plates[key]='data:image/png;base64,'+bytes(ls.plates[key])
assert.deepEqual(ls,catalog(atlas))
assert.deepEqual(data(map,'\nconst city='),data(atlas,'\nconst city='))
assert(!/data:image\/png;base64,.{0,8}b\.plate/.test(map))
console.log('Exact title, building, photograph and transit artwork with metadata',title.length,bs.length,photos,Object.keys(ls.plates).length)
const core=read(root+coreFiles.at(-1))
assert(core.includes(mapUrl)&&core.includes('decodePoses(g.samples)'))
for(const src of coreFiles){
 assert(web.includes('href="'+src+'"'))
 if(src===coreFiles.at(-1))continue
 assert(core.includes(JSON.stringify(src)))
 const m=await import(pathToFileURL(root+src)),name=src.split('/')[2].split('-')[0]
 if(name==='people'){
  const expected=data(offline,'/*CAST_BEGIN*/','/*CAST_END*/')
  for(const p of m.default)p.samples=decodePoses(p.samples).map(f=>Buffer.from(f.buffer).toString('base64'))
  assert.deepEqual(m.default,expected)
 }else if(m.default){
  const key=name.toUpperCase()
  assert.deepEqual(m.default,data(offline,'\nconst '+key+'='))
 }else{
  for(const [k,v] of Object.entries(m)){
   assert(v!=null,k)
   assert(offline.includes(k+'='),k)
  }
 }
}
const shell=files['index.html'].gzip
const boot=shell+coreFiles.reduce((s,f)=>s+files[f.slice(1)].gzip,0)
const sorted=title.map(e=>e.bytes).sort((a,b)=>a-b)
const cdn=1113379 // Prior live measurement. Not an engine file in this package.
const maximum=boot+sorted.at(-1)+sorted.at(-2)+cdn
assert(maximum<10e6)
assert(shell+Math.max(...sorted.filter(n=>n<=450000))<500000)
assert(files[mapUrl.slice(1)].gzip<3e6)
console.log('Exact motion and geographic tables. Bytes excluding headers',{shell,boot,firstMedian:sorted[57],largestPairAndEngine:maximum,map:files[mapUrl.slice(1)].gzip,baseline:gzipSync(offline).length})
