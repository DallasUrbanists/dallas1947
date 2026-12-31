import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {root,sites} from './sites.mjs'
import {brochure,legacy} from './project.mjs'

const read=path=>fs.readFileSync(path,'utf8').replaceAll('\r\n','\n')
const digest=s=>createHash('sha256').update(s).digest('hex')
const playOnly=process.argv.includes('--game-only'),atlasOnly=process.argv.includes('--atlas-only')
if(playOnly&&atlasOnly)throw Error('Choose one deployment target')
const outputs={},photos=new Set()
// Fail on drift in the single-file runtime instead of shipping a partially migrated site.
function adapt(input,changes){
 for(const [from,to] of changes){
  if(input.indexOf(from)<0||input.indexOf(from)!==input.lastIndexOf(from))throw Error('Check deployment hook: '+from)
  input=input.replace(from,()=>to)
 }
 return input
}
if(!playOnly){
const atlas=read('dist/atlas/index.html')
if(/\/\*CAST_BEGIN\*\/|const (ATLAS_PAGE|ROADMAP_PAGE|PEOPLE)=|id="titleData"|file:\/\/\/|[A-Z]:\\+Users\\/i.test(atlas))
 throw Error('Private or game payload in public export')
const records=JSON.parse('['+atlas.split('const buildings=[').at(-1).split(';\n')[0])
for(const b of records)for(const [url,caption,src,credit] of b.photos){
 if(!caption||!b.refs[url]||!/^https?:\/\//.test(url))throw Error('Missing photograph source for '+b.name)
 if(src?.startsWith('data:'))photos.add(digest(JSON.stringify([url,src,credit||caption])))
}
// Any change to the embedded image, credit or URL requires review.
if([...photos].sort().join('\n')!==read('deploy/photos.sha256').trim())throw Error('Review embedded photo permissions before packaging')
const catalog=JSON.parse(atlas.split('const linesCatalog=')[1].split(';\n')[0])
const sun=catalog.plates[catalog.services.find(r=>r.name==='Sunbeam').image]
if(!sun.startsWith('data:image/png;base64,'))throw Error('Missing Sunbeam portrait')

const reader=adapt(atlas,[
 ['const readTab=()=>',`const projectOrigin='${sites.project}'\n${read('deploy/routes.js')}\nconst readTab=()=>`],
 ['website.resolve(location.hash.slice(1))','hostedTab()'],
 ["history.pushState(null,'','#'+tab)","history.pushState(null,'',atlasPath(website.resolve(tab)))"],
 ["window.addEventListener('hashchange',()=>page(readTab(),true))","window.addEventListener('popstate',()=>page(readTab(),true))"],
 ["history.replaceState({},'','#home')\n   page('home')","history.replaceState({},'','/')\n   page('home')"],
]).replaceAll('href="#project"','href="'+sites.project+'/"').replaceAll('href="../"','href="'+sites.play+'/"')
Object.assign(outputs,{
 'project/index.html':brochure(sites),
 'project/atlas/index.html':legacy(sites),
 'project/sunbeam.png':Buffer.from(sun.split(',')[1],'base64'),
 'atlas/index.html':reader,
})
}
if(!atlasOnly){
const game=read('dist/index.html')
if(/<iframe|ATLAS_PAGE|createAtlasWebsite|atlasCoverage/.test(game))throw Error('Reader in Play export')
const play=adapt(game,[
 ['<title>Dallas 1947 · Explore Dallas</title>',`<title>Dallas 1947 · Explore Dallas</title>
<link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials"><meta name="theme-color" content="#103f36">`],
 ['<button id="about">About Dallas 1947</button>','<button id="about">About Dallas 1947</button><a class="brand" href="/account">Offline &amp; sign out</a>'],
 ["'https://atlas.dallas1947.com/'","'"+sites.atlas+"/'"],
 ["location.replace('roadmap/')","location.replace('"+sites.project+"/#roadmap')"]
])
Object.assign(outputs,{
 'play/index.html':play,
 'play/sw.js':read('deploy/sw.js'),
 'play/icon.svg':read('deploy/icon.svg'),
 'play/manifest.webmanifest':JSON.stringify({name:'Dallas 1947',short_name:'Dallas 1947',start_url:'/',scope:'/',display:'standalone',
  background_color:'#182926',theme_color:'#103f36',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml'}]})
})
}
for(const [name,body] of Object.entries(outputs)){
 const file=root+'/'+name
 fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true})
 fs.writeFileSync(file,body)
}
const manifest=playOnly?'game-release':atlasOnly?'atlas-release':'release'
fs.writeFileSync(root+'/'+manifest+'.json',JSON.stringify({sites,photos:photos.size,
 files:Object.fromEntries(Object.entries(outputs).map(([name,body])=>[name,digest(body)]))},null,2))
console.log('Packaged',root,sites,photos.size,'reviewed photo references')
