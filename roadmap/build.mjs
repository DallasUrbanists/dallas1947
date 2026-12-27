import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const here = name => new URL(name, import.meta.url)
const read = name => fs.readFileSync(here(name),'utf8').replace(/\r\n/g,'\n')

// One portable document serves both the direct route and the in-game panel.
export function buildRoadmap(){
  const segments = JSON.parse(read('../transport/streets/street.json')).segments
  const main = Object.entries(segments).filter(([,s])=>s.active && s.name==='Main')
    .map(([key,s])=>{
      const [,x,z]=key.split('/')
      const from=segments['V/'+x+'/'+z]?.name, to=segments['V/'+(+x+1)+'/'+z]?.name
      return {key, label:from&&to ? from+' to '+to : key, feet: Math.round((s.cl+s.cr)/.3048*100)/100}
    })
  const blocks = Object.values(JSON.parse(read('../model/guide-index.json')))
  const sum = key => blocks.reduce((n,b)=>n+b[key],0)
  const snapshot = {main,blocks:blocks.length,shown:sum('shown'),eligible:sum('total')-sum('excluded')}
  // A changed section needs fresh evidence review. Never block other game builds.
  snapshot.reviewWidths=main.length!==14 || main.some(s=>s.feet!==52)
  // Embed public vector derivatives only. Offline review and the game use identical data.
  const atlas = {...JSON.parse(read('geography.json')),...JSON.parse(read('survey.json'))}
  const payload = JSON.stringify(atlas).replaceAll('<','\\u003c')
  const parts = {styles:read('style.css'), skyline:read('skyline.svg'), map:read('map.svg'),
    code:'const snapshot = '+JSON.stringify(snapshot).replaceAll('<','\\u003c')+';\n'+read('data.js')+'\nconst atlas = '+payload+';\n'+read('limits.js')+'\n'+read('map.js')+'\n'+read('app.js')}
  const html = read('template.html').replace(/<!--:(\w+)-->/g,(_,name)=>parts[name])
  fs.writeFileSync(here('index.html'),html)
  return html
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) buildRoadmap()
