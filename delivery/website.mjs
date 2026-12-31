import {networkModule} from './network.mjs'
import {encodePoses,decodePoses} from './poses.mjs'
import {splitAtlas} from './atlas.mjs'
// Package the exact standalone revision without editing its offline entry point.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {stripTypeScriptTypes} from 'node:module'
import {gzipSync} from 'node:zlib'
import {dirname} from 'node:path'
const read=f=>fs.readFileSync(f,'utf8')
const hash=b=>createHash('sha256').update(b).digest('hex')
const root='dist/web/',files={}
function write(path,body){
 const bytes=Buffer.from(body),digest=hash(bytes)
 fs.mkdirSync(dirname(root+path),{recursive:true})
 if(!fs.existsSync(root+path)||hash(fs.readFileSync(root+path))!==digest)fs.writeFileSync(root+path,bytes)
 files[path]={bytes:bytes.length,sha256:digest,gzip:/\.(webp|png|jpg)$/.test(path)?bytes.length:gzipSync(bytes).length}
 return '/'+path
}
function asset(label,ext,body){
 return write('assets/'+label+'-'+hash(body).slice(0,20)+'.'+ext,body)
}
function once(text,token,next){
 if(!token||text.indexOf(token)<0||text.indexOf(token)!==text.lastIndexOf(token))throw Error('Recheck packaging hook '+token.slice(0,55))
 return text.replace(token,()=>next)
}
const gameBuild=!process.argv.includes('--atlas-only'),atlasBuild=!process.argv.includes('--game-only')
function manifest(name,extra={}){
 const release={id:hash(JSON.stringify(files)),...extra,files}
 fs.writeFileSync('dist/'+name+'-release.json',JSON.stringify(release,null,2)+'\n')
 return release
}
let gameRelease
if(gameBuild){
const standalone=read('dist/index.html'),frame=read('src/frame.html')
const between=(start,end)=>{
 const i=standalone.indexOf(start),j=standalone.indexOf(end,i+start.length)
 if(i<0||j<0)throw Error('Missing game section '+start)
 return standalone.slice(i+start.length,j)
}
const deck=JSON.parse(between('id="titleData">','</script>')).map(({name,data})=>{
 const b=Buffer.from(data,'base64')
 return {name,url:asset('title','webp',b),bytes:b.length}
})
const title=stripTypeScriptTypes(read('src/title.ts'))
let game=between('<script type="module">','</script>')
const end=game.indexOf(';\nconst ELEVATION_DATA=')
if(!game.startsWith('function createGameMap(')||end<0)throw Error('Rebuild the game map')
const mapUrl=asset('map','js','export '+game.slice(0,end))
game=game.slice(end)
game=once(game,'if(!gameMap&&mapHost.attachShadow)gameMap=createGameMap(mapHost,onGameAction)','if(!gameMap)return attachMap()')
game=once(game,'\n beginSession()','\n beginSession();warmMap()')
game=once(read('delivery/map.js'),'/* map URL */',JSON.stringify(mapUrl))+game
game=once(game,title,'const {restartTitle,titleFrame}=window.dallasReel')
// A large photograph can still appear anywhere else in the shuffled deck.
const first=once(title,' r.index=0',` if(!r.last&&a[0].bytes>450000){
  const j=a.findIndex(f=>f.bytes<=450000)
  if(j>0)[a[0],a[j]]=[a[j],a[0]]
 }
 r.index=0`)
const reel=once(first,"image.src='data:image/webp;base64,'+frame.data",
 "image.fetchPriority=r.history.length?'low':'high';image.src=frame.url")
const early=once(read('delivery/intro.js'),'/* reel */',reel)
const cdn=game.match(/s.src='(https:\/\/cdn\.jsdelivr\.net\/npm\/babylonjs@[^']+)'/)[1]
const poses=between('/*CAST_BEGIN*/','/*CAST_END*/')
const people=JSON.parse(poses).map(p=>({...p,samples:encodePoses(p.samples)}))
game=once(game,poses,JSON.stringify(people))
game=once(game,'g.frames=g.samples.map(s=>new Int16Array(bytes(s).buffer))','g.frames=decodePoses(g.samples)')
game=decodePoses.toString()+'\n'+game
// Independent immutable modules. All simulation data loads before play.
// Static imports and preload links use the very same versioned URLs.
const coreFiles=[]
function moduleFile(label,code){
 const url=asset(label,'js',code)
 coreFiles.push(url)
 return url
}
for(const key of ['TERRAIN','RAIL','COACHES','DENISON','THROUGH','PEOPLE']){
 const token='\nconst '+key+'=',offset=game.indexOf(token)
 const finish=game.indexOf(';\n',offset+token.length)
 if(offset<0||finish<0)throw Error('Missing '+key)
 const raw=game.slice(offset+token.length,finish).replace('/*CAST_BEGIN*/','').replace('/*CAST_END*/','')
 const value=JSON.parse(raw)
 const code=key==='PEOPLE'?'export default '+JSON.stringify(value):networkModule(key,value)
 const path=moduleFile(key.toLowerCase(),code)
 game=game.slice(0,offset)+'\nimport '+key+' from '+JSON.stringify(path)+game.slice(finish)
}
function segment(label,left,right,names){
 const i=game.indexOf(left),j=game.indexOf(right,i+left.length)
 if(i<0||j<0)throw Error('Missing '+label)
 const path=moduleFile(label,game.slice(i,j)+';\nexport {'+names+'}')
 game=game.slice(0,i)+'import {'+names+'} from '+JSON.stringify(path)+game.slice(j)
}
segment('district','const PARCELS=',';\n'+read('roadmap/registration.js').slice(0,26),'PARCELS,SECTIONS,TRIPS,PCC')
segment('survey','const DALLAS_RINGS=',';\nconst MILESTONE=','DALLAS_RINGS,REVIEW56,BLOCK_INDEX')
segment('services','const MILESTONE=',';\n'+read('src/motion.ts').slice(0,29),'MILESTONE,LOCAL_DATA,WEEKEND,STREET')
const core=moduleFile('game',game)
const links=coreFiles.map(src=>'<link rel="modulepreload" href="'+src+'">').join('')
const preload='<script>if(navigator.onLine&&location.hash!=="#offline"){const l=document.createElement("link");l.rel="preload";l.as="script";l.href="'+cdn+'";document.head.append(l)}</script>'
const boot='dallasReel.painted.then(()=>{document.head.append(document.getElementById("gameModules").content);return import('+JSON.stringify(core)+')}).then(dallasReel.connected,dallasReel.failed)'
let shell=once(frame,'/*HEROES*/',JSON.stringify(deck).replaceAll('<','\\u003c'))
shell=once(shell,'<script type="module">/*GAME*/</script>','<script>'+early+'</script><template id="gameModules">'+links+'</template><script>'+boot+'</script>')
shell=once(shell,'</head>',preload+'</head>')
// Immutable assets first, mutable entry points last. Publish only manifest members.
write('index.html',shell)
gameRelease={standalone:hash(standalone),coreFiles,mapUrl}
manifest('game',gameRelease)
console.log('Core gzip including HTML',files['index.html'].gzip+coreFiles.reduce((n,s)=>n+files[s.slice(1)].gzip,0),'map gzip',files[mapUrl.slice(1)].gzip)
}
if(atlasBuild){
 const prior=new Set(Object.keys(files))
 write('atlas/index.html',splitAtlas(read('dist/atlas/index.html'),asset))
 const resources=Object.fromEntries(Object.entries(files).filter(([k])=>!prior.has(k)))
 fs.writeFileSync('dist/atlas-release.json',JSON.stringify({id:hash(JSON.stringify(resources)),files:resources},null,2)+'\n')
}
if(gameBuild&&atlasBuild){
write('project/index.html',fs.readFileSync('project/index.html'))
write('roadmap/index.html',fs.readFileSync('roadmap/index.html'))
for(const name of fs.readdirSync('dist/roadmap/tiles').sort()){
 if(/^[\w-]+\.webp$/.test(name))write('roadmap/tiles/'+name,fs.readFileSync('dist/roadmap/tiles/'+name))
}
write('.nojekyll','')
write('CNAME',read('CNAME'))
write('_headers','/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n')
 manifest('web',gameRelease)
}
// Pages serves the main branch root. Copy dependencies before either entry
// and leave previous content-addressed files intact for open tabs.
function pagesFile(path){
 const bytes=fs.readFileSync(root+path)
 if(hash(bytes)!==files[path].sha256)throw Error('Damaged web asset '+path)
 if(fs.existsSync(path)&&hash(fs.readFileSync(path))===files[path].sha256)return
 fs.writeFileSync(path,bytes)
}
fs.mkdirSync('assets',{recursive:true})
for(const path of Object.keys(files))if(path.startsWith('assets/'))pagesFile(path)
if(atlasBuild)pagesFile('atlas/index.html')
if(gameBuild)pagesFile('index.html')
