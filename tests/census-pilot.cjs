// Headless interaction and tile-availability checks on the compiled pilot.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('roadmap/index.html','utf8')
const code=html.slice(html.indexOf('function openCensusPilot()'),html.indexOf('function openCensusPilot()')+fs.readFileSync('roadmap/pilot.js','utf8').trim().length)
const censusPilot=require('../roadmap/census-pilot.json')
const snapshot=require('../roadmap/registration.json')
const requests=new Set()
for(const [width,height] of [[375,345],[960,530]]){
 const nodes={},buttons=[],checks=[]
 function mock(id){
  return nodes[id]??={style:{},dataset:{},clientWidth:width,clientHeight:height,
   classList:{toggle(){},add(){},remove(){}},setAttribute(k,v){this[k]=v},
   addEventListener(){},getContext(){return {setTransform(){},clearRect(){}}},
   querySelector:mock,querySelectorAll:s=>s==='input'?checks:s==='button'?buttons:[],
   showModal(){this.open=true},close(){this.open=false}}
 }
 for(let i=0;i<3;i++)buttons.push(mock('area'+i))
 for(let i=0;i<4;i++)checks.push({checked:!i||i===3})
 const scope={censusPilot,snapshot,window:{},$:mock,esc:x=>x,ResizeObserver:class{observe(){}},
  cancelAnimationFrame(){},requestAnimationFrame(){},basemapImages:{},Image:class{set src(v){requests.add(v);this.onerror()}}}
 vm.runInNewContext(fs.readFileSync('roadmap/basemap.js','utf8')+'\n'+code+'\nopenCensusPilot()',scope)
 assert(mock('#censusPilot').open)
 for(let i=0;i<3;i++){
  mock('#cpAreas').onclick({target:{dataset:{area:String(i)}}})
  const stage=mock('#cpStage')
  const initial=Number.parseFloat(stage.style.width)
  assert(initial<=width+.01)
  mock('#cpMore').onclick()
  assert(Number.parseFloat(stage.style.width)>initial)
  mock('#cpReset').onclick()
  assert.equal(Number.parseFloat(stage.style.width),initial)
  for(const [j,k] of ['Scan','Raw','Fit','Final'].entries()){
   checks.forEach((c,n)=>c.checked=j===n)
   mock('#cpLayers').onchange()
   assert.equal(mock('#cp'+k).style.opacity,1)
   if(j)assert.equal((mock('#cp'+k).innerHTML.match(/polyline/g)||[]).length,censusPilot[i].runs.length)
  }
  const line=mock('#cpLine')
  line.value=String(censusPilot[i].runs.findIndex(r=>r.name===['Elm','Junius','Hall'][i]))
  line.onchange()
  assert(mock('#cpNote').textContent.includes(['D290','D290','January 31'][i]))
 }
 mock('#cpClose').onclick()
 assert(!mock('#censusPilot').open)
}
assert(requests.size>=12)
for(const path of requests)assert(fs.existsSync(path))
console.log('Census controls passed in two viewport sizes. Required tile files:',[...requests].join(' '))
