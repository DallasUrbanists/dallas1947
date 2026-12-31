import {guideIndex} from './model/guide-index.mjs'
import {buildAtlas} from './atlas/build.mjs'
import {brochure} from './deploy/project.mjs'
import {buildRoadmap} from './roadmap/build.mjs'
import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=f=>fs.readFileSync(f,'utf8')
const glb=fs.readFileSync("model/PCC620.glb")
const len=glb.readUInt32LE(12), scene=JSON.parse(glb.toString('utf8',20,len+20))
function get(id){
 let a=scene.accessors[id], view=scene.bufferViews[a.bufferView]
 return new ({5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType])(glb.buffer,glb.byteOffset+28+len+view.byteOffset+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
let model=scene.meshes.flatMap(m=>m.primitives.map(p=>[scene.materials[p.material].name.slice(0,6),Array.from(get(p.attributes.POSITION),x=>+x.toFixed(4)),Array.from(get(p.indices))]))
const files=['motion','metric','network','through','world','weekend','fleet','activity','streetscape','motors','journeys','connections','calendar','district','store','cast','landmarks','ervay','atlas','south','wood','ferris','adolphus','landmark-mesh','magnolia','kirby','gulf-states','mercantile','southwestern-life','courthouse','municipal','wilson','majestic','neiman','interurban','grand-nine','towers-nine','civic-nine','nine','records','sanger','commerce-six','wood-landmarks','trade-landmarks','rail-landmarks','main-street','main-west','main-hotels','hotel-freight','south-civic','exchange-row','market-row','elm-west','trades','commerce-five','elm-works','elm-stages','southern-shops','elm-commerce','reviewed-mesh','sanger-district','pacific-jackson','young-elm','commerce-jackson','priority','survey','guide','union','terminal','route','transit-map','city-map','expansion','denison','coaches','railroad','locomotive','clearance','belt','landscape','valley','valley-mesh','elevation','elevation-mesh','bridge','cityscape','neighborhoods','graphics','lighting','visibility','render','audio','ui','camera','ride-camera','benchmark','title','navigation','settings','game-map','service-list','transit','passenger','places','nearby','focus','hud','play','touch','controls']
const code=read('roadmap/registration.js')+'\nconst DALLAS_RINGS='+JSON.stringify(JSON.parse(read('roadmap/display.json')).outline)+';\nconst REVIEW56='+read('model/review56.json')+';\nconst BLOCK_INDEX='+JSON.stringify(guideIndex())+';\nconst MILESTONE='+(Number(process.env.MILESTONE)||5)+',LOCAL_DATA='+read('transport/local/services.json')+',WEEKEND='+read('transport/weekend/weekend.json')+',STREET='+read('transport/streets/street.json')+';\n'+files.map(f=>stripTypeScriptTypes(read('src/'+f+'.ts'))).join('\n')
// The editable distribution uses the finished game as its asset source.
// Private GLBs stay in the artist's workspace, outside public source archives.
const cache='model/people.cache'
const people=fs.existsSync(cache)?read(cache).trim():read('dist/index.html').split('/*CAST_BEGIN*/')[1].split('/*CAST_END*/')[0]
if(JSON.parse(people).length!==6)throw Error('Expected the six Dallas characters')
let source='const PEOPLE=/*CAST_BEGIN*/'+people+'/*CAST_END*/;\nconst PARCELS='+read('model/parcels.json')+',SECTIONS='+read('model/sections.json')+',TRIPS='+read('model/trips.json')+',PCC='+JSON.stringify(model)+';\n'+code
// Embed only the player page. The internal roadmap is a separate URL.
let atlasHTML,through,denison,coaches,railroad,terrain
const roadmapHTML=buildRoadmap(model=>{atlasHTML=buildAtlas(model,files,people,(pair,north,road,rail,env)=>{through=pair;denison=north;coaches=road;railroad=rail;terrain=env})})
source='const ELEVATION_DATA='+read('model/elevations.json')+';\nconst TERRAIN='+JSON.stringify(terrain)+';\nconst RAIL='+JSON.stringify(railroad)+';\nconst COACHES='+JSON.stringify(coaches)+';\nconst DENISON='+JSON.stringify(denison)+';\nconst THROUGH='+JSON.stringify(through)+';\n'+source
const atlasSource='const ATLAS_PAGE='+JSON.stringify(atlasHTML).replaceAll('<','\\u003c')+';\n'
const heroes=JSON.parse(read('model/heroes.json')).map(({i,name})=>({
 name,data:fs.readFileSync('model/heroes/'+i+'.webp','base64')
}))
const html=read('src/frame.html').replace('/*HEROES*/',()=>JSON.stringify(heroes).replaceAll('<','\\u003c')).replace('/*GAME*/',()=>atlasSource+source)
fs.mkdirSync('dist/atlas',{recursive:true})
fs.writeFileSync('dist/atlas/index.html',atlasHTML)
fs.mkdirSync('dist/roadmap/tiles',{recursive:true})
fs.writeFileSync('dist/roadmap/index.html',roadmapHTML)
const cityTiles=JSON.parse(read('roadmap/registration.json')).tiles
for(const [id] of [...JSON.parse(read('roadmap/vicinity.json')),...cityTiles]){
 const path='roadmap/tiles/'+id+'.webp'
 fs.copyFileSync(path,'dist/'+path)
}
fs.writeFileSync('dist/index.html',html)
fs.writeFileSync('index.html',html)
// GitHub Pages compatibility until the three hosts are provisioned.
const catalog=JSON.parse(atlasHTML.split('const linesCatalog=')[1].split(';\n')[0])
const train=catalog.plates[catalog.services.find(r=>r.name==='Sunbeam').image]
const project=brochure({atlas:'/atlas',play:''},true)
 .replaceAll('href="/atlas/','href="/atlas/#')
 .replace('src="/sunbeam.png"','src="'+train+'"')
fs.mkdirSync('project',{recursive:true})
fs.writeFileSync('project/index.html',project)
console.log('Built',html.length,'characters,',model.length,'Blender primitives')
