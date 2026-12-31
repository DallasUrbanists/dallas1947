import {guideIndex} from './model/guide-index.mjs'
import {compileWorld} from './shared/world.mjs'
import {gameMapSource} from './shared/map-build.mjs'
const gameBuild=!process.argv.includes('--atlas-only'),atlasBuild=!process.argv.includes('--game-only')
if(!gameBuild&&!atlasBuild)throw Error('Choose one build target')
import {brochure} from './deploy/project.mjs'
import {buildRoadmap,renderRoadmap} from './roadmap/build.mjs'
import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=f=>fs.readFileSync(f,'utf8')
const files=['motion','metric','network','through','world','weekend','fleet','activity','streetscape','motors','journeys','connections','calendar','district','store','cast','landmarks','ervay','atlas','south','wood','ferris','adolphus','landmark-mesh','magnolia','kirby','gulf-states','mercantile','southwestern-life','courthouse','municipal','wilson','majestic','neiman','interurban','grand-nine','towers-nine','civic-nine','nine','records','sanger','commerce-six','wood-landmarks','trade-landmarks','rail-landmarks','main-street','main-west','main-hotels','hotel-freight','south-civic','exchange-row','market-row','elm-west','trades','commerce-five','elm-works','elm-stages','southern-shops','elm-commerce','reviewed-mesh','commerce-roofs','elm-lights','sanger-district','pacific-jackson','young-elm','commerce-jackson','priority','survey','guide','union','terminal','route','transit-map','city-map','expansion','denison','coaches','railroad','locomotive','clearance','belt','landscape','valley','valley-mesh','elevation','elevation-mesh','bridge','cityscape','neighborhoods','graphics','lighting','visibility','walkers','render','audio','ui','camera','ride-camera','benchmark','title','navigation','settings','game-map','service-list','transit','passenger','onboard','simulation','places','direct','nearby','focus','hud','mini-map','play','touch','windows','crowd','controls']
fs.mkdirSync('dist',{recursive:true})
await import('./people/bake.mjs')
const people=read('dist/cast5.json')
if(JSON.parse(people).length!==6)throw Error('Expected the six Dallas characters')
let world
const prepare=model=>{world=compileWorld(model)}
// Single-site builds leave all other entry points alone.
const roadmapHTML=gameBuild&&atlasBuild?buildRoadmap(prepare):renderRoadmap(undefined,prepare)
if(gameBuild){
const glb=fs.readFileSync("model/PCC620.glb")
const len=glb.readUInt32LE(12), scene=JSON.parse(glb.toString('utf8',20,len+20))
function get(id){
 let a=scene.accessors[id], view=scene.bufferViews[a.bufferView]
 return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType])(glb.buffer,glb.byteOffset+28+len+view.byteOffset+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
let model=scene.meshes.flatMap(m=>m.primitives.map(p=>[scene.materials[p.material].name.slice(0,6),Array.from(get(p.attributes.POSITION),x=>+x.toFixed(4)),Array.from(get(p.indices))]))
const code=read('roadmap/registration.js')+'\nconst DALLAS_RINGS='+JSON.stringify(JSON.parse(read('roadmap/display.json')).outline)+';\nconst REVIEW56='+read('model/review56.json')+';\nconst BLOCK_INDEX='+JSON.stringify(guideIndex())+';\nconst MILESTONE='+(Number(process.env.MILESTONE)||5)+',LOCAL_DATA='+read('transport/local/services.json')+',WEEKEND='+read('transport/weekend/weekend.json')+',STREET='+read('transport/streets/street.json')+';\n'+files.map(f=>stripTypeScriptTypes(read('src/'+f+'.ts'))).join('\n')
let source='const PEOPLE=/*CAST_BEGIN*/'+people+'/*CAST_END*/;\nconst PARCELS='+read('model/parcels.json')+',SECTIONS='+read('model/sections.json')+',TRIPS='+read('model/trips.json')+',PCC='+JSON.stringify(model)+';\n'+code
const {through,interurban:denison,coaches,rail:railroad,terrain}=world
source='const ELEVATION_DATA='+read('model/elevations.json')+';\nconst TERRAIN='+JSON.stringify(terrain)+';\nconst RAIL='+JSON.stringify(railroad)+';\nconst COACHES='+JSON.stringify(coaches)+';\nconst DENISON='+JSON.stringify(denison)+';\nconst THROUGH='+JSON.stringify(through)+';\n'+source
const mapSource=gameMapSource(world)+';\n'
const heroes=JSON.parse(read('model/heroes.json')).map(({i,name})=>({
 name,data:fs.readFileSync('model/heroes/'+i+'.webp','base64')
}))
const html=read('src/frame.html').replace('/*HEROES*/',()=>JSON.stringify(heroes).replaceAll('<','\\u003c')).replace('/*GAME*/',()=>mapSource+source)
fs.writeFileSync('dist/index.html',html)
console.log('Built game',html.length,'characters')
}
if(atlasBuild){
 const {buildAtlas}=await import('./atlas/build.mjs')
 const atlasHTML=buildAtlas(world,files,people)
fs.mkdirSync('dist/atlas',{recursive:true})
fs.writeFileSync('dist/atlas/index.html',atlasHTML)
if(gameBuild){
const catalog=JSON.parse(atlasHTML.split('const linesCatalog=')[1].split(';\n')[0])
const train=catalog.plates[catalog.services.find(r=>r.name==='Sunbeam').image]
const project=brochure({atlas:'/atlas',play:''},true)
 .replaceAll('href="/atlas/','href="/atlas/#')
 .replace('src="/sunbeam.png"','src="'+train+'"')
fs.mkdirSync('project',{recursive:true})
fs.writeFileSync('project/index.html',project)
}
 console.log('Built Atlas',atlasHTML.length,'characters')
}
if(gameBuild&&atlasBuild){
fs.mkdirSync('dist/roadmap/tiles',{recursive:true})
fs.writeFileSync('dist/roadmap/index.html',roadmapHTML)
const cityTiles=JSON.parse(read('roadmap/registration.json')).tiles
for(const [id] of [...JSON.parse(read('roadmap/vicinity.json')),...cityTiles]){
 const path='roadmap/tiles/'+id+'.webp'
 fs.copyFileSync(path,'dist/'+path)
}
}
await import('./delivery/website.mjs')
