import fs from 'node:fs'
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r\n','\n')
const json=o=>JSON.stringify(o).replaceAll('<','\\u003c')

export function mapTemplate(template,play){
 let map=read('map.html').replace('id="game-map"',play?'id="game-map"':'id="game-map" hidden')
 // The game uses only the local 1947 drawing. The tile host and credits
 // belong to the comparison view.
 if(play)map=map.replace(/  <div class="todayMap".*\n/,'')
 return template.replace('<!--:map-->',()=>map).replace('<!--:search-->',()=>read('search.html').replace('role="search"',play?'role="search"':'role="search" hidden'))
}
export function mapStyles(){
 return read('../roadmap/style.css')+read('../roadmap/game-map.css')+read('map.css')
}
export function mapCode(play){
 const guide=play?read('../src/service-list.ts')+'\n'+read('../src/map-guide.js'):
  'const guide={active:false,reset(){},refit(){}}'
 const bindings=play?'const playNavigation=true':'const playNavigation=false,scope=document,shell=document.body'
 return bindings+'\n'+read('map.js').replace('/*:surface*/',()=>read('../roadmap/map-surface.js')).replace('/*:play-guide*/',()=>guide)
}

// Both editions use this same component. The offline edition inlines it,
// while the hosted game imports a content-addressed module on first use.
export function gameMapSource({city,catalog,records,terrain,trinity}){
 const styles=(mapStyles()+read('../src/map-guide.css'))
  .replaceAll(':root',':host').replace(/\bbody\b/g,'.playMap')
  .replace(/@media\s*\((m(?:in|ax)-(?:width|height))/g,'@container ($1')
  .replace(/(\d)d?vh/g,'$1cqh').replace(/(\d)vw/g,'$1cqw')
 const markup='<style>'+styles+'\n:host{display:block;container-type:size}.playMap{height:100%;overflow:hidden}</style>'+mapTemplate(read('../src/map.html'),true)
 const crossings=terrain.bridges.map(({id,name,area,aliases,center,tracks,streets,upper})=>({
  id,name,area,aliases,center,visits:[
   ...tracks.map(t=>({name:'Track '+t.track,surface:upper,center:t.visit})),
   ...streets.map(s=>({name:s.name,surface:'ground',center:s.visit}))
  ]
 }))
 const names={deck:'Viaduct deck',bank:'Riverbank',below:'Below the viaduct',west:'West levee',east:'East levee'}
 crossings.push({id:'BR-002',name:'Houston Street Viaduct',area:'Trinity River',aliases:['Trinity River','levees'],center:trinity.center,
  visits:Object.entries(trinity.visits).map(([key,center])=>({center,name:names[key],surface:key==='deck'?trinity.deck:'ground'}))})
 const buildings=Object.fromEntries(records.flatMap(b=>b.objects.map(id=>[id,b.key])))
 const services=catalog.services.map(({references,...service})=>service)
 return `function createGameMap(host,onGameAction){
 const scope=host.shadowRoot||host.attachShadow({mode:'open'})
 scope.innerHTML=${json(markup)}
 const shell=scope.querySelector('.playMap')
 const navigateAtlas=entry=>onGameAction({type:'atlas-link',entry})
 const bridgeRegister=${json(crossings)}
 const buildingKeys=${json(buildings)}
 let selectedDay=2,gameClock=43200
 const city=${json(city)};
 const linesCatalog=${json({services,carriers:catalog.carriers})};
 ${read('../roadmap/map-layout.js')}
 ${read('schedules.js')}
 ${mapCode(true)}
 ${read('../src/map-component.js')}
}`
}
