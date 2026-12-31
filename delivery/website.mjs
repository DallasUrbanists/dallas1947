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
const standalone=read('index.html'),frame=read('src/frame.html')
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
const atlas=read('atlas/index.html')
const end=game.indexOf(';\nconst ELEVATION_DATA=')
if(!game.startsWith('const ATLAS_PAGE=')||end<0||JSON.parse(game.slice(17,end))!==atlas)throw Error('Rebuild matching Atlas first')
const map=splitAtlas(atlas,asset)
const mapUrl=asset('map','html',map)
write('atlas/index.html',map)
game=once(read('delivery/map.js'),'/* map URL */',JSON.stringify(mapUrl))+game.slice(end)
game=once(game,'if(!atlasFrame.srcdoc)atlasFrame.srcdoc=ATLAS_PAGE','attachMap()')
game=once(game,'\n beginSession()','\n beginSession();warmMap()')
game=once(game,title,'const {restartTitle,titleFrame}=window.dallasReel')
const reel=once(title,"image.src='data:image/webp;base64,'+frame.data",
 "image.fetchPriority=r.history.length?'low':'high';image.src=frame.url")
const early=once(read('delivery/intro.js'),'/* reel */',reel)
const cdn=game.match(/s.src='(https:\/\/cdn\.jsdelivr\.net\/npm\/babylonjs@[^']+)'/)[1]
const poses=between('/*CAST_BEGIN*/','/*CAST_END*/')
const people=JSON.parse(poses).map(p=>({...p,samples:encodePoses(p.samples)}))
game=once(game,poses,JSON.stringify(people))
game=once(game,'g.frames=g.samples.map(s=>new Int16Array(bytes(s).buffer))','g.frames=decodePoses(g.samples)')
game=decodePoses.toString()+'\n'+game
const core=asset('game','js',game)
const preload='<script>if(navigator.onLine&&location.hash!=="#offline"){const l=document.createElement("link");l.rel="preload";l.as="script";l.href="'+cdn+'";document.head.append(l)}</script>'
const boot=early+'\nimport('+JSON.stringify(core)+').then(dallasReel.connected,dallasReel.failed)'
let shell=once(frame,'/*HEROES*/',JSON.stringify(deck).replaceAll('<','\\u003c'))
shell=once(shell,'<script type="module">/*GAME*/</script>','<script>'+boot+'</script>')
shell=once(shell,'</head>',preload+'</head>')
write('index.html',shell)
console.log('Title frames',deck.length,'shell gzip',files['index.html'].gzip,'engine payload gzip',files[core.slice(1)].gzip)
