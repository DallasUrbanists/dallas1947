import {draftReference} from '../atlas/street-maps.mjs'
import {reviewedBreaks} from './street-breaks.mjs'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {streetInputs,compileStreets} from '../atlas/street-inventory.mjs'
import {compareStreet} from '../atlas/main-street.mjs'

// Review only. Never allocate permanent IDs from a provisional graph limit.
const [slug,dir='atlas/drafts']=process.argv.slice(2)
const runs={
 kenwell:[null],
 capitol:[null],
 canton:[null],
 oakland:[null],
 university:[null],
 prestonrd:[null],
 good:[null],
 swiss:[null],
 mcmillan:[null],
 latimer:[null],
 field:[null],
 douglas:[null],
 lemmon:[null],
 bryanparkway:[null],
 saner:[null],
 griffin:[null],
 skillman:[null],
 henderson:[null],
 peak:[null],
 maple:[null],
 ross:[null],
 abramsparkway:[null],
 sixth:[null],
 preston:[null],
 hawkins:[null],
 abrams:[null],
 beckley:[null],
 gaston:[null],
 viaduct:[null],
 marsalis:[null],
 fairview:[null],
 forney:[null],
 exline:[null],
 prescott:[null],
 paulus:[null],
 lancaster:[null],
 waverly:[null],
 tate:[null],
 cantegral:[null],
 brandon:[null],
 tyler:[null],
 tremont:[null],
 marlborough:[null],
 hillcrest:[null],
 eighth:[null],
 burlington:[null],
 brooklyn:[null],
 throckmorton:[null],
 columbia:[null],
 bishop:[null],
 state:[null],
 liveoak:[null],
 corinth:[null],
 seventh:[null],
 myrtle:[null],
 lindsley:[null],
 colonial:[null],
 colorado:[null],
 cedarsprings:[null],
 cole:[null],
 matilda:[null],
 bryan:[null],
 beacon:[null],
 edgefield:[null],
 second:[null],
 haskell:[null],
 bowen:[null],
 forest:[null],
 kendall:[null],
 prather:[null],
 stone:[null],
 mckinney:[null],
 jeffersonblvd:[null],
 exposition:[null],
 parry:[null],
 lane:[null],
 parkavenue:['estimate-a2a10ad3333697','park-corinth','estimate-c648c3b3b82fab','park-gano','estimate-7f038957236395','trace-park-south','trace-park',null],
 murphy:[null],
 browder:['estimate-255bcee2af7936','estimate-af0f32eba18d28','trace-browder-cedars','trace-browder-south','return-browder',null],
 olive:['trace-olive'],
 market:['return-market'],
 martin:[null],
 pearl:['trace-pearl'],
 stpaul:['estimate-d215b17ef1cd93','paul-corinth','estimate-4be5c8499ddfc8','paul-gano','paul-park','estimate-c87f7bd2cbe426','trace-paul-south','trace-paul'],
 ervay:["estimate-f314b0cd15d426","ervay-gano","trace-ervay-south","return-ervay","trace-ervay"],
 austin:["trace-austin",null],
 lamar:['trace-lamar-south','return-lamar'],
 houston:['return-houston'],
 poydras:['return-poydras',null],
 akard:['trace-akard-south','return-akard','trace-akard'],
 harwood:['restore-03321637737523','sd-harwood','estimate-3fec83fec166e4','trace-harwood-south','trace-harwood'],
 record:['record-south-young','return-record']
}
assert(Object.hasOwn(runs,slug))
const referenceSlug=draftReference(slug)
const read=key=>JSON.parse(fs.readFileSync(dir+'/'+referenceSlug+'-'+key+'.json'))
const city=read('dallas'),osm=read('osm')
const feet=vm.runInNewContext(fs.readFileSync('roadmap/registration.js','utf8')+';surveyFeet')
const input=streetInputs(),{junctions}=compileStreets(input),g=input.network.graph
const surveys=input.observations.filter(o=>o.name.toLowerCase().replace(/[. ]/g,'')===slug).sort((a,b)=>a.points[0][1]-b.points[0][1])
assert.equal(surveys.length,slug==='griffin'?1:slug==='liveoak'?1:slug==='olive'?1:slug==='browder'?3:slug==='murphy'?2:slug==='kendall'?1:slug==='prather'?1:['brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','abramsparkway','ross','maple','peak','henderson','skillman','saner','bryanparkway','lemmon','douglas','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','columbia','bishop','state','corinth','bryan','matilda','cedarsprings','colorado','colonial','lindsley','myrtle','seventh','cole','second','beacon','edgefield','jeffersonblvd','mckinney','exposition','parry','haskell','bowen','forest'].includes(slug)?0:slug==='stone'?1:slug==='lane'?1:slug==='parkavenue'?1:slug==='martin'?1:6)
const segments=[],gaps=[],history=[]
const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v)
const paulSource='1941 directory p. 1323 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1331/ . Compare 1944-45 p. 1436 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3209/ and 1955 p. 1609 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1603/'
const paulControls={
 'paul-corinth':[[4882,3123],[4748,3014],'Complete former Sealy to Corinth via Dallas 88624 between graph controls.'],
 'paul-gano':[[3863,1869],[3758,1764],'Dallas 104039 to the Gano control. Former Rowley stops at Gano by City Park School. The park drive does not continue this street.'],
 'paul-park':[[2706.914,1228.284],[2515,1012],'Project the Corsicana to St. Louis leg to its intersection with the final Pocahontas chord on D290 sheet 14. Exact corner uncertain.']
}
const parkGuide='1939 directory https://texashistory.unt.edu/ark:/67531/metapth806920/m1/1228/ and 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1562/'
const parkProxy={
 'park-corinth':[[33052,88445,32856],[4676,2124],'Hickory through Lear to the north approach at Corinth. Sanborn 1950 sheet 94 shows the transfer along Corinth.'],
 'park-gano':[[64210,106379,43701,106378,84254],[4414,1906],'Use Gano arm to Beaumont. Church at Gano https://texashistory.unt.edu/ark:/67531/metapth806915/m1/1958/ and zoning index p. 122. Service way 1410471982 covers only part.']
}
function add(id){
 if(parkProxy[id]){
  const [ids,end,note]=parkProxy[id],trace=[]
  for(const key of ids){
   const path=city.pavement.find(p=>p.sb_id===key).geometry.map(p=>feet(p).map(n=>+n.toFixed(3))).reverse()
   if(trace.length){assert(distance(trace.at(-1),path[0])<1);path.shift()}
   trace.push(...path)
  }
  const tie=id==='park-gano'?0:trace.length-1
  assert(distance(trace[tie],end)<5)
  trace[tie]=end
  const last=segments.at(-1),ft=distance(last.trace.at(-1),trace[0])
  if(ft)gaps.push({from:last.to,to:id+'-start',ft:+ft.toFixed(2)})
  segments.push({id,trace,from:id+'-start',to:id+'-end',ties:[]})
  history.push({id,sheets:parkGuide,note:note+' Dallas '+ids.join(', ')+' from 1955 construction as a proxy only. Verify grade and corners on 1947 sheets.',measured1947WidthFt:null})
  return
 }
 if(paulControls[id]){
  const [a,b,note]=paulControls[id]
  const last=segments.at(-1),ft=distance(last.trace.at(-1),a)
  if(ft)gaps.push({from:last.to,to:id+'-start',ft:+ft.toFixed(2)})
  segments.push({id,from:id+'-start',to:id+'-end',trace:[a,b],ties:[]})
  history.push({id,sheets:paulSource,note,measured1947WidthFt:null})
  return
 }
 if(id==='ervay-gano'){
  // Connect the two dated controls along a separately identified modern proxy.
  const trace=[]
  for(const key of [33249,33641,33005,33131,33313,33288]){
   const part=city.pavement.find(p=>p.sb_id===key).geometry.map(p=>feet(p).map(x=>+x.toFixed(3))).reverse()
   if(trace.length){assert(distance(trace.at(-1),part[0])<1);part.shift()}
   trace.push(...part)
  }
  assert(distance(trace[0],segments.at(-1).trace.at(-1))<4&&distance(trace.at(-1),[2651,1766])<4)
  trace[0]=segments.at(-1).trace.at(-1)
  trace[trace.length-1]=[2651,1766]
  segments.push({id,from:id+'-start',to:id+'-end',trace,ties:[]})
  history.push({id,sheets:'1944�45 directory p. 1257 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1255/',note:'Main to Forest heading and Gano crossing in priority sources. Dallas via Gano and Belleview pinned within four feet at Hickory and Blakeney. Divided approach, alignment and grade uncertain.',measured1947WidthFt:null})
  return
 }
 const edges=g.links[id]
 assert(edges.every(([a],i)=>!i||a===edges[i-1][1]),id)
 const nodes=[edges[0][0],...edges.map(e=>e[1])]
 if(g.nodes[nodes[0]][1]<g.nodes[nodes.at(-1)][1])nodes.reverse()
 const trace=nodes.map(n=>g.nodes[n])
 if(id==='estimate-3fec83fec166e4'){
  // The last 4.24 ft are already on the City Park trace.
  assert.deepEqual(trace.slice(-2),[[3930,1185],[3927,1182]])
  trace.pop()
 }
 const survey=surveys.find(o=>o.id===id)
 const row=slug==='parkavenue'&&id.startsWith('estimate-')?{
  sheets:parkGuide,
  note:'Modern estimate between directory crossings. '+({
   'estimate-a2a10ad3333697':'Via Richardson to Kelly. No extension to the Santa Fe tracks without a plat. Exclude Maple Lawn.',
   'estimate-c648c3b3b82fab':'Beaumont to Hickory. Check both 1800 block faces against 1937 https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1717/ .',
   'estimate-7f038957236395':'Via Corsicana to St Louis. CBD 1050.02 lists 30 ft against 26 in pavement. Check the park boundary south of St Louis.'
  })[id]
 }:slug==='browder'&&id.startsWith('estimate-')?{
  sheets:'1918 directory p. 993 https://texashistory.unt.edu/ark:/67531/metapth806922/m1/989/ and 1944-45 p. 1440 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3213/',
  note:id==='estimate-255bcee2af7936'?'Savannah heading and Parker to ATSF lead (ordinance index p. 203). Modern line only to Beaumont. Check Sears plat for rail end.':'Estimated line via Belleview and Gano. Sanborn 1950 sheet 80 shows the McKee jog. Check turning access.'
 }:id==='estimate-ab983e90e2ed16'?{
  sheets:'1944–45 directory p. 1298 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3075/',
  note:'McKinney then Cedar Springs before Moody. Estimated alignment between shared graph nodes using the modern corridor. Exact 1947 line and access unknown.'
 }:id==='estimate-3fec83fec166e4'?{
  sheets:'1944–45 directory p. 1298 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3075/ . D301/8, D290/14 and Dallas ordinance index pp.11,13. Compare S Harwood St on the World Map.',
  note:'Use the graph estimate from Hickory via Beaumont and Gano to the shared City Park vertex. Omit the last 4.24 ft already mapped. Dallas 1952 and 1955 pavement is a proxy. Check bridge plans and a period aerial for the crossing, grade and access on both sides.'
 }:id==='sd-harwood'?{
  sheets:'D301/8 ED 329 and 346, D290/14, D444/D457',
  note:'roadmap/gis/south_dallas.py RUNS and TIES. Hickory through Grand to Park Row. Graph generalizes the line south of Corinth. Crossing rights unknown.'
 }:survey||input.names.find(o=>o.id===id)
 const ties=Object.keys(junctions).filter(k=>junctions[k].crossing.includes(id))
 const block={id,from:id+'-start',to:id+'-end',trace,ties}
 if(survey){
  assert.equal(ties.length,2)
  assert(distance(trace[0],feet(row.points[0]))<1&&distance(trace.at(-1),feet(row.points.at(-1)))<1)
  block.grid=row.segments.map(key=>({key,...input.grid.segments[key]}))
 }
 history.push({id,sheets:row.sheets||row.earlier,note:row.note||row.detail||JSON.parse(fs.readFileSync('roadmap/restored.json'))[input.network.restored.indexOf(id)]?.[2],measured1947WidthFt:null})
 const last=segments.at(-1)
 if(last){
  const ft=distance(last.trace.at(-1),trace[0])
  if(ft)gaps.push({from:last.to,to:block.from,ft:+ft.toFixed(2)})
 }
 segments.push(block)
}
const akardSource='1944–45 directory p. 1164 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1162/'
if(slug==='akard'){
 const id='estimate-d168d5da7a4f26'
 const [a,b]=g.links[id][0]
 segments.push({id,from:id+'-start',to:id+'-end',trace:[g.nodes[b],g.nodes[a]],ties:[]})
 history.push({id,sheets:akardSource,note:'Belleview to Blakeney only. Printed order and Dallas 33562 support the line. Construction dated 1955. Grade unknown.',measured1947WidthFt:null})
}
let direction
const proxy=id=>city.pavement.find(p=>p.sb_id===id).geometry.map(p=>feet(p).map(x=>+x.toFixed(3)))
// Reconstruct only the reviewed openings, before comparison and stationing.
// A missing modern record (or a short separation) is never a joining rule.
function addReviewed(id){
 const bridge=(key,block,points,width,source,note,ids)=>{
  reach(key,block,[segments.at(-1).trace.at(-1),...points],width,source,note,ids)
  segments.at(-1).basis='Adjoining block analogue. No measured period width or access determination.'
 }
 if(id==='estimate-af0f32eba18d28'){
  bridge('mckee','Beaumont to McKee',[proxy(33714)[0],proxy(87885)[0]],30,
   'Sanborn 1950 vol. 1 sheet 80. D290/14 blocks 33 and 38. D301/8 fold. Dallas 33714 and 87885 (1955).',
   'Follow the mapped opening using the shared pavement vertex. Stop at the south approach opposite 1701. The 1600 and 1700 faces shift within McKee. The exact 1947 offset is unknown.',[33714,87885])
 }
 if(id==='trace-browder-south'){
  bridge('cadiz','Corsicana to Cadiz',[[1523,1277],[1381,1128]],36,
   'Sanborn 1950 vol. 1 sheet 72. D290/14 and D301/8 blocks 46 and 49. Graph estimate-e31ecbce4e34f7. Dallas 33070 (1962).',
   'Extend the Cadiz stub to the Corsicana control along the mapped opening. The freeway cut postdates the target. The 900 block has Browder addresses on both faces. Check access in March 1947.',[33070])
 }
 if(id==='estimate-7f038957236395'){
  const source=parkGuide+' Sanborn 1950 vol. 1 sheets 62 and 81. D290/14 and D301/8 blocks 56, 72 and 74. Positions fitted from the park edge, approximate across the fold.'
  bridge('eakin','Gano to Eakin',[proxy(106377).at(-1),proxy(106377)[0],proxy(32097)[0],[3560,1322]],26,source,
   'Follow the bend beside the park past the 1500 and 1400 faces. Retain the Gano arm, excluding the modern return 82818. Check the Eakin corner and creek grade.',[106377,32097])
  bridge('pocahontas','Eakin to Pocahontas',[[3073,925]],26,source,
   '1324 and the 1300 block lie between Eakin and Pocahontas. Follow the boundary of City Park along block 72. Verify both corner positions.',[])
  bridge('st-louis','Pocahontas to St Louis',[proxy(32923).at(-1),[2803,663]],26,source,
   'Use the north stub only to guide the line through the 1100 and 1200 blocks. The 1939 listing gives 1116 and 1224. Check access on both sides.',[32923])
 }
 add(id)
}
runs[slug].slice(0,-1).forEach(addReviewed)
if(slug!=='liveoak')surveys.forEach(o=>add(o.id))
if(runs[slug].at(-1))add(runs[slug].at(-1))
if(slug==='harwood')add('estimate-ab983e90e2ed16')
if(slug==='akard'){
 const id='akard-47350'
 const trace=city.pavement.find(p=>p.sb_id===47350).geometry.map(p=>feet(p).map(x=>+x.toFixed(3)))
 const tie=segments.at(-1).trace.at(-1)
 assert(distance(trace[0],tie)<5)
 trace[0]=tie
 segments.push({id,from:id+'-start',to:id+'-end',trace,ties:[]})
 history.push({id,sheets:akardSource,note:'Printed sequence from McKinney to Cedar Springs. Dallas 47350 with first point pinned within five feet to D290. Historical curb and grade unknown.',measured1947WidthFt:null})
}
if(slug==='austin'){
 const id='austin-ross',start=segments.at(-1).trace.at(-1)
 assert.deepEqual(start,[-1798.653,-1189.256])
 segments.push({id,from:id+'-start',to:id+'-end',trace:[start,[-1880.084,-1497.571]],ties:[]})
 history.push({id,sheets:'1934�35 p. 1645 https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1651/ and 1961 p. 35 https://texashistory.unt.edu/ark:/67531/metapth806907/m1/2195/',note:'Both north headings reach Ross. Extend Elm�Pacific tangent to trace-ross between (-2130,-1415) and (-1676,-1565). Ordinance index p. 3 supports the pairing. Exact line and rail access unknown.',measured1947WidthFt:null})
}
if(slug==='pearl'){
 const id='pearl-cedar',start=segments.at(-1).trace.at(-1)
 const [a,b]=[109710,46501].map(key=>city.pavement.find(p=>p.sb_id===key).geometry.map(p=>feet(p).map(x=>+x.toFixed(3))))
 assert(distance(start,a[0])<4)
 assert.deepEqual(a.at(-1),b[0])
 segments.push({id,from:id+'-start',to:id+'-end',trace:[start,...a.slice(1),...b.slice(1)],ties:[]})
 history.push({id,sheets:'Dallas ordinance index p. 27, assessment McKinney to Cedar Springs. Priority crossing list.',note:'One modern line pinned at McKinney within four feet. Assessment supports the reach but cannot establish the 1947 curve or width.',measured1947WidthFt:null})
}
if(slug==='olive'){
 const id='olive-cedar',trace=[segments.at(-1).trace.at(-1),[-1614,-5242]]
 assert(distance(trace[1],feet(city.pavement.find(p=>p.sb_id===47056).geometry.at(-1)))<4)
 segments.push({id,trace,from:id+'-start',to:id+'-end',ties:[]})
 history.push({id,sheets:'1933-34 directory p. 1812 https://texashistory.unt.edu/ark:/67531/metapth806915/m1/1820/',note:'Elm to Cedar Springs, formerly Phelps above Cochran. First chord of estimate-ccf87517ba4cb1 only. Check heading against postwar directory and freeway acquisition plats.',measured1947WidthFt:null})
}
if(slug==='parry'){
 const source='1934-35 directory p.1871 https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1877/'
 const path=id=>{const edges=g.links[id];return [g.nodes[edges[0][0]],...edges.map(e=>g.nodes[e[1]])]}
 const south=path('estimate-f449b58df8ae85'),east=path('estimate-d65f7b32b9b7cf'),north=path('restore-682c80483f58d0')
 const car=input.names.find(o=>o.id==='car-parry-1')
 const commerce=g.nodes[1110]
 assert.deepEqual(commerce,[10193.16,-1987.77])
 const modernPath=id=>city.pavement.find(p=>p.sb_id===id).geometry.map(p=>feet(p).map(x=>+x.toFixed(3)))
 const run=(key,block,trace,width,note,ties=[])=>{
  const id='parry-'+key,from=id+'-start',last=segments.at(-1)
  if(last){
   const ft=distance(last.trace.at(-1),trace[0])
   if(ft)gaps.push({from:last.to,to:from,ft:+ft.toFixed(2)})
  }
  segments.push({id,from,to:id+'-end',trace,ties,block,width})
  history.push({id,sheets:source,note,measured1947WidthFt:null})
 }
 const avenue='Period crossings on one modern carriageway as alignment proxy only. Check Fair Park acquisition plans.'
 run('second','Second to First',south.slice(1,3),44,avenue+' Exclude the isolated Jaguar Lane approach and earlier Oakland leg pending park plans.')
 run('first','First to Exposition',south.slice(2,5),44,avenue+' Check the 3600 block shops opposite the park.')
 assert(distance(car.points[0],south[4])<0.01&&distance(car.points.at(-1),east[2])<0.01)
 run('commerce','Exposition to Commerce',[south[4],...car.points.slice(1,3),commerce],44,'Use car-parry-1 vertices with the approximate RD-002 end. Compare Fair Theatre at 3711 and later Commerce guide https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1355/ .',['IN-165'])
 run('haskell','Commerce to Haskell',[commerce,...car.points.slice(3,5),...east.slice(2,5)],44,'Via Pacific vicinity. Follow the car curve to the Haskell approach. Check track plan and engine house corner. No modern median inferred.',['IN-165'])
 run('fletcher','Haskell to Fletcher',east.slice(4,6),44,avenue+' Review 4120 ice plant frontage.')
 run('peak','Fletcher to Peak',east.slice(5,7),44,avenue+' Do not double count estimate-9ae3cd0d396ec1.')
 run('ann','Peak to Ann',east.slice(6,8),40,'Modern 1952 fork. Do not add directional widths. Use the Ann approach.')
 run('carroll','Ann to Carroll',east.slice(7),40,'Check both faces at Lindsley. Later 2006 section only.')
 run('bank','Carroll east approach to Bank',modernPath(31647),26,'4508 through 4539 on both sides before Bank. Check offset against plat.')
 run('caldwell','Bank east approach to Caldwell',[...modernPath(43196),north[0]],30,'1950 pavement via 43196 and 43197. Sanborn 1950 sheet 369 shows the transfer along Bank. Verify exact corners on the plat.')
 for(const [i,key,block] of [[0,'fitzhugh','Caldwell to Fitzhugh'],[1,'barry','Fitzhugh to Barry'],[2,'mary','Barry to St Mary'],[3,'henderson','St Mary to Henderson']])
  run(key,block,north.slice(i,i+2),i<2?30:28,'D301 sheets 8 and 9, blocks 29-31 in roadmap/gis/restore.py. Carry the pre-freeway alignment through Barry. Check both faces against acquisition plans.')
 run('fairview','Henderson to Fairview',[north.at(-1),...modernPath(45499).slice(1)],28,'Use the restored Henderson tie. Check the small displacement against the 1940 pavement record.')
 run('graham','Fairview to Graham',modernPath(30899),28,'Heading destination also in 1918 https://texashistory.unt.edu/ark:/67531/metapth806922/m1/1083/ . Verify final parcels and access against the postwar guide.')
}
// A control can be a registered tie or a reviewed, rounded Dallas proxy.
function reach(key,block,trace,width,sheets,note,ids,ties=[]){
 const id=slug+'-'+key,from=id+'-start',last=segments.at(-1)
 assert(!segments.some(s=>s.id===id))
 if(last){
  const ft=distance(last.trace.at(-1),trace[0])
  if(ft)gaps.push({from:last.to,to:from,ft:+ft.toFixed(2)})
 }
 const graphTies=trace.map(point=>{
  const node=g.nodes.findIndex(p=>distance(p,point)<0.01)
  return node<0?[]:Object.keys(g.links).filter(k=>g.links[k].some(([a,b])=>a===node||b===node))
 })
 segments.push({id,from,to:id+'-end',trace,ties,block,width,ids,graphTies})
 history.push({id,sheets,note,measured1947WidthFt:null})
}
if(slug==='exposition'){
 direction='northwest to southeast'
 const src='1928 directory p.2070 https://texashistory.unt.edu/ark:/67531/metapth806918/m1/2072/ and Dallas ordinance index pp.28,54,89. Check the 1947 plat for both faces, tracks, parking and exact corners.'
 const elm=[7445,-3158],main=[7638,-2931],commerce=[7890,-2646],canton=[8014,-2551],first=[8290,-2300],benson=proxy(31310).at(-1),willow=proxy(31767)[0],ash=proxy(44698)[0],parry=[10298.358,-1657.763]
 const run=(k,b,t,n,ids,ties)=>reach(k,b,t,44,src,n,ids,ties)
 run('elm','Elm to Main',[elm,main],'Use IN-099 and IN-083. Check the shorter Elm fork separately.',[31153,107559,107560],['IN-099','IN-083'])
 run('main','Main to Commerce',[main,[7845,-2714],commerce],'Via City Lane approach to IN-159. The car-link-1 chord starts farther east on Main. Do not treat it as a curb survey.',[67582,68341,67660,118641,44150,68801],['IN-083','IN-159'])
 run('commerce','Commerce to Canton',[commerce,canton],'Approximate diagonal between the registered bend and car-link-1. Keep modern carriageways separate.',[68727,44149,31231,31262],['IN-159'])
 run('canton','Canton to First',[canton,[8113,-2460],first],'Follow estimate-e4df1755e088d7 with an intermediate point on the later east leg.',[31822,31925,31942,31952])
 run('first','First to Benson',[first,benson],'Use Dallas proxy to the stop pair. Check 1944-45 guide https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1393/ .',[31310])
 run('benson','Benson to Willow',[benson,willow],'Use modern Willow as a locator. Check pre-freeway plat for earlier side streets.',[115202,32023])
 run('willow','Willow to Ash Lane',[willow,ash],'Carry the axis across the later freeway without its ramps. Compare D104 with highway acquisition sheets. Ash has two modern ties.',[31767,31359,32011,107092,44680,44681,44684,31973,31367])
 run('ash','Ash Lane to Parry',[ash,parry],'1928 listings on both faces end at the fairgrounds. Check the park dedication on index p.28 before connecting the isolated Pennsylvania to Fitzhugh stretch.',[44698])
 assert.deepEqual(parry,JSON.parse(fs.readFileSync('atlas/drafts/parry-draft.json')).segments[1].trace.at(-1))
}
if(slug==='mckinney'){
 direction='Houston toward Highland Park'
 const south='D290/8 and D104, D444 in roadmap/gis/trace_recovery.py. 1941 warehouse listing https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1717/ . Dallas ordinance index pp.34,44.'
 const middle='Dallas ordinance index pp.22,41,48,97 and car-park-4/6/8. Check track curves and both faces against street plans.'
 const north='1942-43 listing at 4819 https://texashistory.unt.edu/ark:/67531/metapth806914/m1/534/ . D301/4 Cole Park in roadmap/restored.json and roadmap/gis/landscape.py. Ordinance index pp.41,140,201,244. Check terminal lots against the suburban directory.'
 const path=id=>{const e=g.links[id];return [g.nodes[e[0][0]],...e.map(x=>g.nodes[x[1]])]}
 const a=path('return-mckinney'),b=path('trace-mckinney-north'),c=path('restore-db3105740926ee').reverse()
 assert.deepEqual(a.at(-1),b[0])
 let last=a[0],label='Houston'
 function to(end,point,ids,width,source,note,via=[]){
  reach(end.toLowerCase().replaceAll(' ','-'),label+' to '+end,[last,...via,point],width,source,note,ids)
  segments.at(-1).basis='Provisional '+width+' ft from local positive Dallas pavement or adjacent section. Later circulation and lane counts excluded.'
  last=point
  label=end
 }
 const rail='Follow return-mckinney. Check MKT freight frontage and crossing west of Houston. Exclude Stemmons ramps.'
 to('Record',a[1],[82630,82631,82402,108538],26,south,rail)
 to('Lamar',a[2],[67773],26,south,rail)
 to('Laws',a[3],[47198],36,south,rail)
 to('Griffin',a[4],[47540],36,south,'Later Griffin approach used for orientation. Check period name.')
 to('Field',a[6],[105617,47523,47498,47480,115781,62259],36,south,'Follow the diagonal past Magnolia. Exclude Cochran east of the turn.',[a[5]])
 to('Akard',b[3],[46903,47365],40,south,'Follow the 1945 bend through the later gap at Woodall Rodgers. Check Caroline. Keep the displaced modern one-way approach 1037045505 outside the trace.',b.slice(1,3))
 for(const [name,i,ids,w] of [['St Paul',5,[47349],40],['Harwood',7,[46672],40],['Olive',9,[46895],44],['Pearl',10,[46581],44]])
  to(name,b[i],ids,w,south,'Trace north across the pre-freeway grid. Confirm portals on D104.',i===10?[]:[b[i-1]])
 for(const key of ['record','akard','stpaul','harwood','olive','pearl']){
  const adjacent=JSON.parse(fs.readFileSync('atlas/drafts/'+key+'-draft.json')).segments.find(x=>x.section.block?.endsWith('to McKinney'))
  assert.deepEqual(segments.find(x=>x.id==='mckinney-'+(key==='stpaul'?'st-paul':key)).trace.at(-1),adjacent.trace.at(-1))
 }
 const outer=(end,ids,w,src,note,point)=>{
  const line=ids.flatMap(id=>proxy(id).slice(1))
  const finish=line.pop()
  if(point)assert(distance(finish,point)<6)
  to(end,point||finish,ids,w,src,note,line)
 }
 const n='Modern proxy between avenue crossings. Check park limits and pre-freeway street names.'
 for(const [end,ids,w,point] of [
  ['Maple',[46500,46715],40],['Leonard',[46842],44],['Fairmount',[46799,46794],44],['Routh',[46790],44],['Boll',[46557,46754],44],['Worthington',[46730,46521],44],['Allen',[46388,107419,46725],44,[-316,-8149]],['Oak Grove',[46641,46650],44,[-322,-8436]],['Sneed',[46635],40],['Bowen',[61020],40],['Hall',[46482],36],['Lemmon',[65975,65976],36],['Blackburn',[60671,118065,62527,58780,42166,118063,41559],36,[1243,-11362]],['Haskell',[41350],36]
 ])outer(end,ids,w,middle,n,point)
 to('Cambrick',c[1],[83519,29218],36,north,'At Noble take the D301/4 bend toward Cole Park. Exclude overlapping estimate-3a6b7932584e6d.',[proxy(83519).at(-1),c[0]])
 to('Elizabeth',c[2],[28752],36,north,n)
 to('Fitzhugh',c[4],[29072,44160],36,north,'Retain both Fitzhugh ties and unknown center width.',[c[3]])
 to('Lee',c[5],[10575],36,north,'Stop at Lee before the small overlap with estimate-bc6f5bdf809ff3.')
 for(const [end,ids,w] of [['Oliver',[10552],36],['Armstrong',[10289],36],['Knox',[10300],36],['Hester',[10266],36],['Monticello',[12283,12426],36],['Harvard',[9407],30]])
  outer(end,ids,w,north,n)
 assert.equal(city.pavement.find(x=>x.sb_id===13700).width_ft,23)
 assert.equal(city.city.length,69)
}
if(slug==='jeffersonblvd'){
 direction='Brazos via Beckley toward Grand Prairie'
 const guide='1937 directory https://texashistory.unt.edu/ark:/67531/metapth806912/m1/'
 const east=guide+'1638/ and '+guide+'1639/ . Ordinance index pp.35,41,42,51,71. East includes former North Jefferson.'
 const west=guide+'1639/ and '+guide+'1640/ . D01, ordinance index pp.44,54,71,77,84,88.'
 const at=id=>proxy(id).at(-1),start=id=>proxy(id)[0]
 const path=id=>{const e=g.links[id];return [g.nodes[e[0][0]],...e.map(x=>g.nodes[x[1]])]}
 const curve=path('car-jeff-2'),w=path('estimate-8317df1e3b0371')
 let from='Brazos',last=at(49098),src=east
 function to(end,point,ids,note,via=[]){
  reach(end.toLowerCase().replaceAll(' ','-'),from+' to '+end,[last,...via,point],44,src,note,ids)
  segments.at(-1).basis='44 ft streetcar model analogue from car-jeff-2 and car-jeff-8. No period curb measurement. Keep later carriageways separate.'
  last=point
  from=end
 }
 const bend='Approximate north approach from estimate-0056dd1197eb38. Check the early bluff grade on track plans and both faces on fire maps.'
 to('Colorado',[-3787,6856],[49098,108364,49189,108363,49130,59462],'Stadium at 1500 then Brazos and 1608. Check the laundry lot beyond the crossing. Omit the modern viaduct approach and downtown Record.',[start(49189)])
 to('Comal',[-3552,7394],[49362,59568,87990],bend+' Check 1401 Comal Apartments.',[[-3691.27,7008.37]])
 to('Sabine',start(59402),[49269,59402],bend)
 to('Fifth',[-3417.006,8286.931],[49527,59403],bend)
 to('Sixth',[-3423,8657],[49576,59420],bend)
 to('Seventh',start(59557),[59554,59425,59422,59556,49389,59557],bend+' Ignore later Fleming median link as a through lane.')
 to('Dale',curve[0],[49787,59558],bend,[[-3467.112,9048.299]])
 const car='Use car-jeff-2 curve before the 1949 and 1959 works. Verify streetcar stops and clearances.'
 to('Eighth',curve[1],[49801,59560],car)
 to('Ninth',start(59562),[84777,84776,49876,59562],car)
 to('Ewing',curve[2],[49755,59154],car)
 to('Tenth',curve[3],[50191,59155],car)
 to('Lancaster',start(59159),[59159,50166],car)
 to('Marsalis',curve[4],[50375,59380,89232,89231],car)
 const shops='Use the north approach of the later pair near estimate-d392a08bca2e0d. Verify lots on D01 and check loading and parking orders.'
 to('Denver',curve[5],[50443,59379],shops)
 to('Patton',[-5576,11470],[50248,59378],shops+' Check the car curve end against Patton.',curve.slice(6))
 to('Crawford',[-5970,11711],[50453,59174],shops)
 to('Storey',[-6363,11953],[50489,59173],shops)
 to('Cumberland',[-6753,12194],[50636,59172],shops)
 to('Beckley',[-7082,12400],[50827,59171],shops+' East and West meet here. Compare 14 ft difference between estimate and car-jeff-4.',[[-6920.211,12294.649]])
 src=west
 const district='D01 roof groups and the printed shop sequence. Use one alignment through the later divided street. Verify both faces and crossings on block plans.'
 to('Zang',start(62219),[90400,61413,62223,50788,62222],district,[at(90400)])
 to('Madison',at(62219),[50497,62219],district)
 to('Bishop',at(62217),[61414,62217],district+' Compare the 200 block drug store with the theater frontage.')
 to('Adams',w[0],[61415,62215],district)
 for(const [name,i,ids] of [
  ['Llewellyn',2,[62213,61416]],['Van Buren',4,[62211,61418]],['Vernon',5,[61419,62381]],['Tyler',6,[62379,61420,90401]],['Polk',7,[90402,61421,62377]],['Willomet',9,[62376,61423,90403]],['Winnetka',11,[61417,61422,90404,90405]],['Clinton',13,[61412,62156,90406,61530]],['Edgefield',14,[60728,62154,90407,90408,62155]],['Windomere',15,[60724,60720,90410,90409]],['Montclair',17,[60714,90411,60716]],['Rosemont',18,[61409,61411,90412,90413]],['Waverly',20,[61407,61406,90414]]
 ]){
  const j=w.indexOf(last)
  to(name,w[i],ids,'Use estimate-8317df1e3b0371. Check the reserved strip from Polk to Marlborough on index p.44 and Rosemont opposite Tenth.',w.slice(j+1,i))
 }
 to('Brighton',[-15505,11388],[90416,61405,61404,90415],'Follow car-jeff-8 through the bend.',[...w.slice(21),[-15401.735,11426.515]])
 to('Marlborough',[-15879.575,11300.009],[61402,90417,61401],'Use car-jeff-10. Do not follow the car turning onto Marlborough.',[[-15770.663,11302.223]])
 const beyond='1937 guide with later pavement proxies. Check cross street names, both faces and bends against acquisition sheets before accepting the 1959 alignment.'
 for(const [name,id,ids,via] of [
  ['Oak Cliff Boulevard',61399,[90419,90418,62116,61399]],['Montreal',90420,[61394,61397,90420]],['Tennant',61392,[90421,86538,86539,61392,62358],[at(86539)]],['Hampton',61384,[61386,62357,90422,61384,61388]],['Paisley',61381,[61381,61387]],['Franklin',61356,[61356,61385]],['Bernice',66241,[66240,66242,66243,66241],[at(66240)]],['Plymouth',83080,[86541,86542,61389,61357,83103,83080],[at(86541)]],['West Ninth',61396,[61396,61393]],['Cavender',61400,[61400,109990]],['Briscoe',61403,[90423,61403,61395]],['Duval',60712,[60712,119510]],['Ravinia',60730,[110170,60726,60721,84204,60730],[[-20978.38,11958.78],[-21170,12072],[-21459,12151]]],['Barnett',50643,[50809,50643]],['Schooldell',50721,[50721,50576],[[-22467.09,12176.93]]],['Westmoreland',50754,[50742,50501,50775,50893,50754],[at(50742)]],['Irwindell',50970,[51097,110171,59667,51092,50110,50970],[at(51092)]],['Palmer',62208,[50299,62208,51285]],['McLean',58026,[62206,58091,58092,58026]]
 ])to(name,at(id),ids,beyond,via)
 to('Gilpin',at(50961),[50961],'Boundary records 146275 and 122805 have Dallas on the right only. Compare the Dallas plan endpoint and Cockrell Hill limits.')
 const way=id=>osm.ways.find(w=>w.way===id).geometry.map(p=>feet(p).map(x=>+x.toFixed(3))).reverse()
 const outer=[1164234894,1164234889,1164234890,889560423,1164234887,1164234888].flatMap(id=>way(id).slice(1))
 const phinney=outer.pop()
 to('Phinney',phinney,[],'1937 lists Andrews, Buckner and Phinney and continues to 4130. OSM guide only through Cockrell Hill. Check county highway and Hensley Field plans toward Grand Prairie. No Dallas pavement carried across the boundary.',outer)
 assert.deepEqual(city.city.filter(r=>r.CITY_R==='DALLAS').map(r=>r.SEGMENT_ID),[146275,122805])
}
// Keep source vertices in order and require an explicit reason for each modern match.
function chain(start,point,source,reason){
 let label=start,previous=point
 return (end,p,ids,via=[],note=reason,ties=[])=>{
  const key=end.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  reach(key,label+' to '+end,[previous,...via,p],44,source,note,ids,ties)
  const s=segments.at(-1)
  s.basis='44 ft streetcar corridor estimate from the Forest Avenue fit in roadmap/fleet.js (p52-forest). Period curbs, walks, grade, track spacing and traffic rules unknown.'
  for(const id of ids){
   const path=proxy(id)
   const d=q=>Math.min(...path.map(v=>distance(q,v)))
   assert(Math.min(...s.trace.map(d))<500,'Check remote pavement '+id)
  }
  previous=p
  label=end
 }
}
if(slug==='forest'){
 direction='southwest to northeast'
 const source='1941 p.1161 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1169/ and routes 1, 13, 16. Compare 1983 rename https://dallascityhall.com/departments/pnv/Documents/MLK-WSD-01_v8_email.pdf p.3. Check both faces and the 1947 crossing plates.'
 const to=chain('West study edge',[4952,7863],source,'Use restore-6187ab5359797e and the 1941 crossing order. Do not restore freeway ramps or assume a modern divided section.')
 const old='Follow estimate-170cc3fcd2325e along surviving Forest, separate from the later boulevard swing. Check river bridge and Wall dedication on ordinance index pp.23 and 31.'
 to('National',[5319,7500],[64029],[],old)
 to('Lamar',[5733,7078],[84277,34668],[],old)
 to('Parnell',[5969,6845],[34689],[],old)
 to('Gould',[6208,6596],[65246,64218,41486],[],'Connect the old diagonal to the Gould stop. Check the fork against a pre-viaduct plat. Omit later turning lanes.')
 to('Cleveland',[6380,6373],[34449,33851],[[6275,6483]],'Use car-myrtle-7. Check the stagger at the modern split and the Cleveland corner.')
 to('Holmes',[6644,6141],[89781,88259,34484,34405])
 to('Ervay',[6925,5852],[89782,41937])
 to('Colonial',[7093,5680],[89783,41938])
 to('Harwood',[7598,5176],[89784])
 to('Kimble',[8019,4775],[],[],'Retain the South Central crossing area between Harwood and Kimble. Verify its precise station on a pre-freeway plan.')
 to('Edgewood',[8234,4525],[120143,67476])
 to('Latimer',[8573,4180],[34185])
 to('Atlanta',[8925,3821],[33363])
 const east='Follow estimate-dfe69c8f83eefc and route 13. Check shop entrances and side streets on the 1947 fire insurance sheets.'
 for(const [n,x,y,id] of [['Myrtle',9280,3461,33413],['Oakland',9634,3101,33399],['Jeffries',10006,2714,33603],['Meyers',10374,2328,41941],['Meadow',10712,1971,33468]])to(n,[x,y],[id],[],east)
 to('Trunk',[11105,1586],[32725,33093,101455,101457],[[10960,1713],[11040,1655]],'Use link-15. Check rail grade and access before treating the crossing as open.')
 to('Second',[11846,775],[101464,101467,33101,32918,41942,41943],[[11626,962]],'Use p52-forest in reverse to the route 13 stop. Check Second to First and park interior separately against index pp.25,37 and the park plat.')
 assert.deepEqual(segments[6].trace.at(-1),JSON.parse(fs.readFileSync('atlas/drafts/ervay-draft.json')).segments[0].trace[0])
 assert.equal(city.pavement.filter(p=>p.name==='FOREST AVE').length,10)
}
function checkDraftTie(other,block,point,control,tolerance){
 const adjacent=JSON.parse(fs.readFileSync('atlas/drafts/'+other+'-draft.json')).segments.filter(s=>s.section.block===block)
 checkSectionEnd(adjacent,block,point)
 assert(distance(point,control)<=tolerance,'Check fitted crossing at '+block)
}
if(slug==='bowen'){
 direction='southeast to northwest'
 const source='1938 p.1634 https://texashistory.unt.edu/ark:/67531/metapth806911/m1/1628/ and ordinance index pp.20,22,48. Recheck postwar listings on both faces. Plan 52.03 stops at McKinney.'
 const to=chain('Oak Grove',proxy(46538)[0],source,'Use p48-creek. Check the 1940 construction records against original MKT crossing and bridge plans. No inference of grade or train priority.')
 const mc=[-135.086,-9242.058]
 to('McKinney',mc,[46538],[proxy(46538)[1]],'Follow the directory beyond the plan. 46538 has no construction year. Check access and corner setbacks against Block 967 abandonment limits.')
 segments[0].width=30
 segments[0].basis='Modern Oak Grove block width only. Earlier curb and sidewalk lines unknown.'
 to('Cole',[-473,-9428],[46483,87880],[],'Snap p48-bowen to the published McKinney point. Reject car-park-9 which misses the saved McKinney crossing by over 500 feet. Check Bowen Court at 3112 on a 1947 plat.')
 to('Carlisle',[-842,-9635],[46458,87879])
 to('Rail approach',[-1053,-9839],[46371],[[-864,-9650],[-893,-9673],[-920,-9697],[-1018,-9803]])
 to('Cedar Springs at Turtle Creek',[-1335,-10142],[45843,109258,46354],[[-1231,-10036]],'End at p48-cedar and signal 1311. Compare index pp.133,165 for later plaza and railroad changes. Verify the 1947 fork on aerials.')
 for(const s of segments.slice(1))s.basis='44 ft fitted width from p48-bowen and p48-creek. Modern 36 and 40 ft readings do not date the curbs.'
 checkDraftTie('mckinney','Sneed to Bowen',mc,[-133,-9240],3)
 assert(distance(mc,[-357,-8750])>500)
 assert.equal(city.pavement.filter(p=>p.cons_year===1940).length,8)
}
if(slug==='haskell'){
 direction='northwest to southeast then east'
 const source='1915 directory https://texashistory.unt.edu/ark:/67531/metapth806923/m1/112/ predates Forney name change on ordinance index p.48. Use route 9, 11 and 14 stops for the later alignment. Check both faces and track access in 1947 listings and plans.'
 const north='Follow restore-53ef30470f89bc. Compare MKT abandonment and later Peak connection against index pp.156,185,190. Exclude freeway approaches.'
 const to=chain('Oak Lawn approach',[214,-12513],source,north)
 to('Buena Vista',[619,-12327],[45991],[[447.939,-12405.561]],'Use link-24 end beyond modern pavement. Check the railroad edge against the vacation limits before inferring through access.')
 to('Travis',[897,-12201],[89972,45742])
 to('Cole',[1296,-12023],[64934,64933,89971,64931])
 const mc=[1648.514,-11757.931]
 to('McKinney',mc,[42174],[],'Use the route 9 graph crossing. The draft label lies about 205 ft southwest. Compare D301/4 with a track plan before moving either tie.')
 to('Capitol vicinity',[3020,-9922],[],[[1683,-11732],[2356.007,-10857.074]])
 to('State',[3170.512,-9769.512],[],[],'Intersect p48-state with the restored diagonal. Recheck State and Capitol naming on index p.34.')
 to('Lafayette',[3983.664,-9016.777],[30132],[[3548.081,-9396.959]],'Use route 9 instead of the divided Lemmon turn. Check index p.25 and replot the crossing from the original plat.')
 to('Munger',[4392,-8648],[41324,41791,30226],[[4254.914,-8780.027],[4334,-8711]])
 const central='Reverse estimates 0feeb0a4535315 and 9bc4cbbe76b160. Check route 9 stops and intervening crossings against the East Dallas plats. Keep modern pavement separate.'
 for(const [n,x,y,ids,via] of [
 ['Roseland',4630,-8404,[67325,92513,67324]],['Ross',4920,-8111,[29880,92512]],['San Jacinto',5250,-7783,[30210,43076],[[5188,-7847]]],['Bryan',5757,-7263,[44879,44081,90877]],['Live Oak',6135,-6879,[44360],[[5946.21,-7070.71]]],['Swiss',6648,-6359,[44361,44001],[[6441,-6568]]],['Floyd',6812,-6193,[30656]],['Gaston',7048,-5929,[30903],[[6879.45,-6125.006]]],['Bird',7205,-5769,[30256]],['Junius',7363,-5607,[30583]],['Worth',7679,-5284,[92511,31182]],['Crutcher',8000,-4960,[31030,30677],[[7934.642,-5026.547]]],['Victor',8166,-4791,[44076]],['Simpson',8318,-4638,[31269]],['Race',8490,-4464,[31101]]
 ])to(n,[x,y],ids,via,central)
 to('Elm',[8668,-4280],[31317],[],central,['IN-102'])
 to('Main',[8942,-3994],[92510,31558],[],central,['IN-102','IN-087'])
 to('East Side',[9172,-3776],[88578,31285],[],'Use estimate-f41e5ae5fc2ad3 from the registered Main tie. Check the old address division.',['IN-087'])
 const south='Follow estimate-f41e5ae5fc2ad3 across later freeway land. Check clearance at the Santa Fe line and the Ash stop on acquisition sheets.'
 to('Willow',[9405,-3550],[31007,106844],[],south)
 to('Santa Fe',[9662,-3287],[31605,31643,31649],[[9464,-3489]],south)
 to('Terry',[9786,-3164],[31658],[],south)
 to('Ash',[10055,-2893],[31691,31152],[],south)
 to('Garland',[10337,-2605],[44581,43834],[],south)
 to('Parry',[10594,-2347],[43671],[],'Use the shared approach vertex in parry-haskell. Its car turn ends 44 ft away. Check the curve and both approaches on the track plan.')
 const east='Follow routes 11 and 14, estimates 3e8822bcf964e7, d796d8f32525ed and 6bb8a90eef6c65. Check the Forney renaming and the two Bank legs against the operative ordinance and 1947 plat. No modern divided width assumed.'
 for(const [n,x,y,ids,via] of [
 ['Peak',11353,-2270,[43675,31741,31305],[[10630,-2313],[10677,-2272],[10758,-2240],[11055.33,-2251.27]]],['Fletcher',11595,-2286,[31728]],['Gurley',11874,-2304,[88576,31944]],['East Grand',12616,-2286,[88577,44051,43669]],['Bank',13339,-2290,[45360,45361,45364,45365,44857],[[13099.084,-2273.957],[13256,-2298]]],['Ring',13641,-2260,[44053,45233,45234]],['Foley',13898,-2235,[44401,44406]],['Fleetwood',14049.772,-2221.828,[31955,44408]],['Caldwell',14861,-2143,[45231,45232,44641]],['Fitzhugh',15206,-2110,[45227,45228,44643]],['Helen',16089,-2025,[45229,45230,44646,44649,44654]],['Barry',16382,-1993,[44658,44671]],['Hamilton',16740,-1952,[44666,44678]],['Beeman',17001,-1950,[44670,44679]],['Isbell',17513,-1953,[82729,82415]],['Hobbs',17606,-1953,[82361,82362]],['Boxwood',17783,-1955,[44663,44676]],['Owenwood',18077,-1957,[44661,44675]],['Sapphire',18294,-1958,[44659,44673]],['Silver',18553,-1960,[44656,44672]]
 ])to(n,[x,y],ids,via,east)
 to('Dolphin',[19113,-1950],[44655,44650,90092,44667,44662],[[18730,-1964]],'Use car-forney-7 to Dolphin. D560 and plan 135.08 support the crossing. Verify the transition to Forney Road and Military before continuing.')
 for(const s of segments)s.basis='44 ft corridor estimate from p47-haskell. Actual pavement, curbs, grade, walks and traffic rules uncertain.'
 checkDraftTie('parry','Commerce to Haskell',[10624,-2379],segments.find(s=>s.id==='haskell-parry').trace.at(-1),45)
 checkDraftTie('mckinney','Blackburn to Haskell',[1499.374,-11617.258],mc,206)
 const fragment=city.plan.find(p=>p.UNIQUEID===135.01).otherPaths
 assert.equal(fragment.length,1)
 assert(distance(...fragment[0].map(p=>feet(p)))<1)
}
if(slug==='second'){
 direction='northwest to southeast'
 const src='1938 pp.1968–69 https://texashistory.unt.edu/ark:/67531/metapth806911/m1/1962/ and https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1436/ (1944–45). North block formerly Race. Exclude Cement, Eagle Point and Hawes Park namesakes. Compare stops 10 and 12 and D560.'
 const to=chain('Elm',[7227,-3104],src,'Use the registered approach and later Dallas line as guides. Check both faces and crossings on the pre-freeway plat. No 1957 construction inferred for 1947.')
 to('Main',[7290,-2847],[31592],[],undefined,['IN-098','IN-082'])
 to('Commerce',[7350,-2559],[],[],undefined,['IN-082','IN-158'])
 to('Canton',[7783,-2317],[31940,31956])
 to('Hickory',[8283,-1797],[87261,32150],[[8016,-2074]])
 to('Third',[8603,-1478],[32244])
 to('Oak Lane',[9111,-1317],[32135,31865,31370,32286])
 to('Ash',[9539,-1185],[68317])
 to('Parry',[10071,-1131],[68781],[[10023,-1037]],'Fair-second-west ends about 106 ft from the car turn. Test this short connector on a park entrance plat. Exclude modern access road legs.')
 to('Grand',[10883,-239],[67590,68230],[[10431,-698]],'Use car-second-3 through the missing modern approach. Check park gate access.')
 to('Forest',[11846,775],[68229,96284,96285],[[11164,82],[11468,391]],'Use the route 13 turn at Forest. Verify both street fronts before the park expansion.')
 to('Pennsylvania',[12357,1294],[68232,67596])
 const track='Use p47-second and p47-hatcher, with stop pairs bracketing crossings. Verify both faces on track sheets. Later divided lanes do not give period widths.'
 for(const [n,x,y,ids,via] of [
 ['Fitzhugh',13035,1993,[32598,103020,103021]],['Carl',13330,2308,[33293,68407,68408,33394],[[13074,2048],[13110,2083]]],['Hamilton',13534,2514,[33000,33315]],['Metropolitan',13735,2716,[33529,33538]],['Penelope',13899,2884,[33525]],['Jamaica',14139,3127,[33356,33666]],['Frank',14339,3333,[33145,33746]],['Caswell',14454,3448,[33573]],['Scyene approach',14927,3940,[33401,104172,44631,33423],[[14644,3647]]],['Trunk',15027,4064,[33835,101401],[[14943,3974]]],['Reed',15572,4605,[101402,33326,33732,34183],[[15111,4129],[15260,4283]]],['Carpenter',15740.689,4774.138,[34034]],['Bertrand',15996.924,5036.812,[34251,34075]],['York',16263,5319,[33711,34344,34362]],['Hatcher',16638,5694,[64122,64123,109213],[[16301,5345],[16422,5457]]]
 ])to(n,[x,y],ids,via,track)
 to('Dixon approach',[17911,6938],[108230,108231,108232,108233,108235,108234,41222],[[16831,5896],[17278,6353],[17618,6699]],'Rural delivery continues beyond the car terminal. Approximate Dixon on one 1970 alignment only. Locate 5111 and the earlier county road on highway plans before extending to Bruton.')
 checkDraftTie('forest','Trunk to Second',[11846,775],segments[9].trace.at(-1),1)
 for(const s of segments)s.basis='44 ft estimate from car-second-3, extended beyond the tracks. Curbs, walks, grade and traffic rules unknown.'
}
if(slug==='edgefield'){
 direction='north to south'
 const src='1944–45 p.1246 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3023/ versus 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1381/ (Stafford). Check D35, D53 and D608, routes 16, 33 and 35.'
 const north='Route 35 and the Commerce intersection in 1944–45 support going beyond Stafford. Check both faces on West Dallas plats.'
 const south='Use the Dallas alignment as a guide only. Verify both faces on Oak Cliff plats. Check the Seventh turn and Kings Highway terminal against track sheets.'
 function leg(start,reverse,rows,note,lead=[]){
  const path=id=>reverse?proxy(id).reverse():proxy(id)
  let point=path(rows[0][1][0])[0],name=start
  for(const [end,ids,width=30,control] of rows){
   const trace=[...lead,point]
   lead=[]
   for(const id of ids){
    const line=path(id)
    assert(distance(trace.at(-1),line[0])<6,'Check seam at '+id)
    trace.push(...line.slice(1))
   }
   if(control)trace[trace.length-1]=control
   reach(end.toLowerCase().replaceAll(' ','-'),name+' to '+end,trace,width,src,note,ids)
   segments.at(-1).basis=width===44?'Streetcar estimate from p47-taft. Track spacing and curbs unknown.':'Modern pavement analogue from '+ids.find(id=>city.pavement.find(p=>p.sb_id===id).width_ft===width)+'. Period width, grade, traffic and walks unknown.'
   point=trace.at(-1)
   name=end
  }
 }
 leg('West Commerce',true,[['Stafford',[65474,65473],22],['Walmsley',[48198],22],['Flanders',[48833],28],['Castle',[48866],28],['Fort Worth east approach',[48728],22]],north)
 leg('Fort Worth west approach',true,[['Clinton',[61294],34],['Kessler north approach',[61298,48658,87400,61303,85478,61304],36]],'Study line only through the 1966 turnpike works. Preserve the Fort Worth jog. Check bridge sheets for the Kessler fit. Exclude freeway lanes.')
 // D290/11 shows one Kessler junction before the turnpike. Retain the
 // north tie and ease into the surviving curve to Belleau south of it.
 segments.at(-1).block='Clinton to Kessler'
 const kessler=segments.at(-1).trace.at(-1)
 assert.deepEqual(Array.from(kessler),[-13229.761,5455.353])
 assert.equal(+distance(kessler,proxy(61313).at(-1)).toFixed(2),325)
 leg('Kessler',true,[['Belleau',[61313]],['Colorado',[88335,49219]],['Temple',[49268]],['Stewart',[49524]],['Green',[68587]],['Kings Highway',[68959,88337,49746]],['Taft',[49794,88336],44],['Ranier',[49844],44],['Davis',[49678],44],['Seventh',[61318],44],['Eighth',[61353]],['Ninth',[65540,65539]],['Tenth',[50659]]],south+' Exclude alternate spur 49501. Tenth divides the directional names.',[kessler,[-13239,5518],[-13287,5584],[-13390,5646]])
 leg('Tenth',false,[['Jefferson',[60719],30,[-13627,12106]],['Wentworth',[60723,61424]],['Twelfth',[61434]],['Brooklyn',[61435,60932]],['Burlington',[61103,112454,60852]],['Clarendon',[94558,62058,61463]],['Nolte',[67810]]],south+' The listing continues beyond Nolte. Check 1949 paving and the Elmwood subdivision before extending toward Illinois. Later Kiest addresses do not date this road.')
 checkDraftTie('jeffersonblvd','Clinton to Edgefield',[-13627,12106],segments.find(s=>s.id==='edgefield-jefferson').trace.at(-1),1)
 assert.equal(segments.at(-1).block,'Clarendon to Nolte')
 const fit=history.find(h=>h.id==='edgefield-belleau')
 fit.sheets+=' Sanborn 1950 vol. 5 key, D290/11 and D301/7 at block 50.'
 fit.note='One earlier junction at Kessler. Use the north control and fit the southwest bend into 61313. The directory places the Coombs Creek bridge north of Kessler. Exact bridge position, curve and grade uncertain.'
}
if(slug==='beacon'){
 direction='northwest to southeast'
 const source='1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2955/ lists North and South Beacon Avenue, beyond Swiss and to East Grand. Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1054/ at 416 South. Dallas now uses Street.'
 const to=chain('Bryan Parkway',[10841,-11150],source,'Follow p47-beacon and 5c10da3eb44474 with route 20 and 22 stops. Check the Bryan name and Live Oak extension on 1947 plats. Exclude the unconfirmed 1200 block.')
 to('Swiss',[11127,-10857],[88317,29696],[[10964,-11024]])
 to('Gaston',[11589,-10388],[44321,88318,29394])
 to('Junius',[12010,-9960],[88319,29212],[],'Use east-beacon. Construction year 1947 has no month. Check acceptance records before using the 24 ft reading for March.')
 const car='Use east-beacon and e9c54ddb424dc4 with routes 3 and 4. Check both faces and track spacing against ordinance index p.28 and track sheets. No 1969 lanes assumed.'
 to('Worth',[12266,-9698],[88320,29794],[],car)
 to('Tremont',[12524,-9434],[88321,29959],[],car)
 to('Victor',[12785,-9170],[88322,30052],[],car)
 to('Reiger',[13037,-8909],[88323,30127],[],car)
 to('Columbia',[13335,-8603],[42529,42528],[],car)
 const south='Use one later alignment as a guide, excluding the Abrams split and Graham branch. Check both faces, Santa Fe grade and the Ash approach against rail plans and ordinance index pp.32,39,40,45,199. No 1968 lanes inferred.'
 const onward=chain('Columbia',[13335,-8603],source+' Sanborn 1950 vol. 3 sheet 395, D290/8 and D301/4, blocks 57 and 72.',
  'Carry the shared Columbia track junction across to East Side. The plates show one crossing. Exclude the 1968 split as a period control. '+south)
 onward('East Side',[13571,-8273],[88545,30077])
 onward('Alton',[13834,-8017],[30338,30296],[[13701,-8141]])
 onward('Santa Fe',[14014,-7834],[30394])
 onward('Ash',[14595,-7433],[30356,30417,30461],[[14246,-7726],[14374,-7652]])
 onward('Lindsley',[15091.794,-6923.211],[43407,43408])
 onward('Gurley',[15575,-6424],[43409,42822])
 onward('Philip',[15816,-6178],[30557])
 onward('East Grand',[16113,-5871],[30913,88546],[],'End at the directory crossing near the fire station (index p.39). Check the 1967 Samuell extension against highway plans before moving the end.')

 for(const s of segments)s.basis='44 ft estimate from p47-beacon extended along the avenue. Walks, grade, curbs and traffic rules remain uncertain.'
 const plan=city.plan.find(p=>p.UNIQUEID===22.01)
 assert(distance(feet(plan.geometry[0]),feet(plan.otherPaths[0][0]))<1)
 assert(distance(feet(plan.geometry.at(-1)),feet(plan.otherPaths[0].at(-1)))>3000)
 const pair=city.terrain.filter(t=>t.OBJECTID===572152&&t.geometry.map(x=>x.toFixed(7)).join() === '-96.7611765,32.8055282')
 assert.equal(pair.length,2)
 assert.notDeepEqual(pair[0].geometry,pair[1].geometry)
 assert.deepEqual(city.pavement.filter(p=>p.cons_year===1947).map(p=>p.sb_id).sort(),[29212,88319])
}

// A named crossing can occur on two parallel streets. Check the actual vertex.
function checkVertex(other,id,point,tolerance=0){
 const draft=JSON.parse(fs.readFileSync('atlas/drafts/'+other+'-draft.json'))
 const tie=draft.segments.find(s=>s.id===other+'-'+id).trace.at(-1)
 assert(distance(tie,point)<=tolerance,'Review '+other+' at '+id)
}
if(slug==='bryan'){
 direction='Pacific to Swiss, then the separate parkway from Henderson to Skillman'
 const source='1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1154/ postal ranges and /4493/ at 5510 Bryan and 5922 Bryan Parkway. Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/153/ at 6150 and /1192/ at 6326. Check both faces in the full street guide.'
 const to=chain('Pacific',[47,-1648],source,'Follow trace-bryan. Keep the later CBD rail mall, paired access lanes and pedestrian ways out of 1947. Check parking and track access against ordinance index pp.64,75 and engineering sheets.')
 to('Ervay',[466,-2031],[59214,62582])
 to('St Paul',[692,-2264],[110633,86964,110634,62583])
 to('Harwood',[984,-2578],[61154,86965])
 to('Olive',[1224,-2877],[86966,43668])
 to('Pearl',[1440,-3035],[82636,110635])
 to('Crockett',[1729,-3363],[45112,45182])
 to('Leonard',[1874,-3506],[44573,45183])
 to('Hawkins vicinity',[2181,-3716],[31634])
 to('Boll',[2649,-4233],[],[],'Interpolate across the later freeway between trace-bryan and 8978af786b9da4. Check Central and Cantegral on pre-expressway plats. D35 turn uncertain.')
 const car='Use 8978af786b9da4, p46-bryan and cb6ec491917648 with routes 1 and 6. Check Hall and the Cantegral turn against track maps. Modern 1948–79 construction does not establish March widths.'
 for(const [name,x,y,...ids] of [
 ['Texas',2940,-4498,45428,45429],['Allen',3156,-4705,44525],['Liberty',3374,-4920,43858,43856],
 ['Hall vicinity',3714,-5259,64543,64615,64616,64617],['Skiles',3963,-5501,31191,43661],
 ['Sanborn',4259,-5796,108261,30584,30984],['McCoy',4403,-5938,31052],['Villars',4569,-6105,30928],
 ['Adair',4694,-6228,30743],['Pecos',4863,-6390,64939,64940],['Washington',5025,-6547,64947,64951,64952],
 ['St Joseph',5161,-6680,30546],['Caddo',5287,-6803,30206],['Apple',5523,-7036,30715],['Haskell',5757,-7263,30614],
 ['McKell',6010,-7516,30375],['Peak',6265,-7763,90649,30336],['Burlew',6533,-8025,30411],['Carroll',6793,-8280,30392],
 ['Holly',7014,-8499,30067],['Annex',7224,-8708,30057],['Grigsby',7614,-9092,30031],['Prairie',7840,-9316,30112],
 ['Fitzhugh',8066,-9538,29726],['Bennett',8415,-9882,30013],['Garrett',8782,-10246,29942],['Munger',9125,-10589,29776]
 ])to(name,[x,y],ids,name==='Skiles'?[[3824,-5361]]:[],car)
 const east='Use 0df64d9dfac590 and the 1956 Dallas line as a proxy to Swiss. Check the Greenville fork and Swiss crossing against 1947 plats. Do not count the short western spur twice.'
 to('Matilda',[9610,-10668],[29694,65500,65501,65502],[[9217,-10669]],east)
 to('Dumas',[9848,-10670],[41434],[],east)
 to('Live Oak',[9972,-10670],[41435],[],east)
 to('Hubert',[10106,-10669],[29379],[],east)
 to('Parkmont',[10639,-10670],[29615,89089],[],east)
 to('Swiss',[10935,-10671],[29613],[],east)
 const park=chain('Henderson on Bryan Parkway',[9011,-11029],source,'Separate parallel street bbcea10b8ed4ca with routes 20 and 22 at Beacon. Construction year 1947 lacks month. Check paving acceptance and the 6200–6400 extension to La Vista and Oram before extending beyond Skillman.')
 park('Greenville',[9109,-11047],[44317],[[9045,-11041]])
 park('Matilda on Bryan Parkway',[9612,-11049],[41826,41827])
 park('Hubert on Bryan Parkway',[10112,-11048],[41824,41825])
 park('Live Oak on Bryan Parkway',[10300,-11047],[29670])
 park('Beacon',[10841,-11150],[91460,29666],[[10723,-11046],[10744,-11054]])
 park('Glendale',[11359,-11658],[44312])
 park('Skillman',[11841,-12134],[29193])
 for(const s of segments)s.basis='44 ft estimate from Bryan graph fits. Grade, curbs, walks, tracks and traffic rules unverified.'
 checkVertex('haskell','bryan',[5757,-7263])
 assert.deepEqual(segments.at(-3).trace.at(-1),JSON.parse(fs.readFileSync('atlas/drafts/beacon-draft.json')).segments[0].trace[0])
}

function checkRoadCoverage(){
 const roads=new Set(city.city.map(r=>r.SEGMENT_ID))
 assert.deepEqual(city.pavement.filter(p=>!roads.has(p.Dalroads_ID)).map(p=>p.sb_id),[],'Check query bounds and bridge names')
}
if(slug==='matilda'){
 direction='north from Bryan to Mockingbird'
 checkRoadCoverage()
 const source='1944–45 Elliott https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1248/ and Prospect /3190/. Trolley index p.51 and D35, D560, routes 1 and 6. Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1013/ at 4617. Check north and south headings, both faces and the Denison alignment on rail plats.'
 const path=input.network.roads[input.network.ids.indexOf('estimate-01b89a0858aed7')][5]
 const to=chain('Bryan',path[0],source,'Follow 01b89a0858aed7. Bound both Bryan crossings separately. Check the Elliott name and Lewis to Oram curve on trolley plans before adopting 1971 pavement or later street names.')
 for(const [name,y,...ids] of [
 ['Bryan Parkway',-11049,29383,92406],['Lindell',-11396,29672,92407],['Hudson',-11812,92408,29206],['Ross',-12205,29442],['Lewis',-12573,29253],
 ['La Vista',-12774,29033],['La Vista Court',-12882,28803],['Hoskins',-12988,29097],['Oram',-13196,29086],['Prospect',-13537,28629,92409],
 ['Richmond',-13985,28620,92410],['Belmont',-14468,92411,28928,111974],['Goliad',-14940,92412,10526],['Palo Pinto',-15373,92413,10555],
 ['Velasco',-15782,92414,10243],['Llano',-16164,92415,10364],['Vickery',-16500,10050,92416],['Goodwin',-16832,10108,92417],
 ['Vanderbilt',-17207,92418,10103],['Marquita',-17625,9649,92419],['Monticello',-17976,9905,92420],['Mercedes',-18325,9457,92421],['Morningside',-18677,9530,92422]
 ]){
  const start=segments.at(-1)?.trace.at(-1)??path[0]
  to(name,path.find(p=>p[1]===y),ids,path.filter(p=>p[1]<start[1]&&p[1]>y))
 }
 checkVertex('bryan','matilda',path[0],3)
 checkVertex('bryan','matilda-on-bryan-parkway',segments[0].trace.at(-1))
 const north='Use Dallas crossing positions along car-belmont-9. Retain the short links between offset approaches. Check the 1954 bend and terminal on track plans. Exclude the bridge beyond Mockingbird, the 1966 northern pair and Lovers service road pending opening records.'
 for(const [name,...ids] of [
 ['McCommas',9238,92423],['Martel',9678,92424],['Penrose south',9390,92425],['Penrose north',12529],['Kenwood south',92427,8880,92426],['Kenwood north',13604],
 ['Ellsworth south',9200,92428,92429],['Ellsworth north',9293],['Anita',9287,92430,92431],['Winton',92432,9255],['Mockingbird south',8923],['Mockingbird terminal',10794]
 ])to(name,name==='Mockingbird terminal'?[9851,-21482]:proxy(ids.at(-1)).at(-1),ids,name==='McCommas'?[path.at(-1)]:[],north)
 for(const s of segments)s.basis='44 ft estimate from car-belmont-9. Track location, curb widths, walks, grade and traffic controls unverified.'
 assert.equal(city.city.filter(p=>p.name==='MATILDA BRG').length,5)
 assert.equal(city.pavement.find(p=>p.sb_id===10794).width_ft,0)
}

// Keep every interior vertex. Only join Dallas paths that share an endpoint.
function pavementRun(start,rows,source,note,reverse=false,tie=null){
 let last
 for(const [end,...ids] of rows){
  const path=[]
  for(const id of ids){
   const points=proxy(id)
   if(reverse)points.reverse()
   if(last)assert.deepEqual(points[0],last,'Pavement seam at '+id)
   path.push(...points.slice(path.length?1:0))
   last=points.at(-1)
  }
  if(tie){
   assert(distance(tie,path[0])<5,'Check the first pavement corner')
   path[0]=tie
   tie=null
  }
  reach(end.toLowerCase().replace(/[^a-z0-9]+/g,'-'),start+' to '+end,path,44,source,note,ids)
  start=end
 }
}
if(slug==='cedarsprings'){
 direction='Akard northwest toward Inwood'
 checkRoadCoverage()
 assert(osm.ways.length&&osm.ways.every(w=>w.tags.name==='Cedar Springs Road'))
 const source='Dallas ordinance index pp.44,48,49,53,60,62,65,187. Compare 1941 at 3015 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1657/ with later plan 291.02.'
 const to=chain('Akard',[-1605.599,-4280.142],source,'Use adjacent Akard, Harwood, Olive, Pearl and Cole draft ties. Leave Field and Caroline out pending the 1926 River to Wesley abandonment plat. Check the Olive to Routh acquisition map before using the 1956 and 1961 divided roadway.')
 to('Ashland',[-1591,-4735],[61078])
 to('Harwood',[-1591,-4795],[46898])
 to('Olive',[-1614,-5242],[61075,110678,110679],[[-1599,-4968]])
 to('Pearl',[-1628.343,-5610.723],[110680,110710])
 to('Bookhout',[-1654,-6411],[62256,68577,110711,68643,110713,110712],[[-1655,-6134]])
 to('Maple',[-1687,-6777],[110714,110715,110716],[[-1678,-6673]])
 to('Howell',[-1700,-6967],[60992])
 to('Fairmount',[-1732,-7370],[89107,46411,108276,108275],[[-1712,-7114]])
 to('Routh and Cole',[-1684,-7939],[46688,89108,108277,108278],[[-1713,-7657]])
 to('Carlisle',[-1745,-8402],[108279,46570,108280,46545],[[-1682,-8013]])
 to('Woodrow',[-1824,-8700],[46524,46651])
 // Route 25 crosses the creek but its straight link-18 misses Bowen.
 // Retain the approach bend, then use the shared road as a location proxy.
 const approach=input.network.roads[input.network.ids.indexOf('estimate-51182823db73f5')][5]
 const bend=approach.findIndex(([x,y])=>x===-1888&&y===-8779)
 assert(bend>0)
 const creek='Dallas ordinance index pp.60,62 and 1941 listing at 3015. Route 25, estimate-51182823db73f5 and link-18. Compare route 8 p48-cedar, plan 291.02 and signals 1313 and 1311.'
 const across=chain('Woodrow',[-1824,-8700],creek,'Use the road estimate over the creek. The 1978 divided approaches locate the bend only. Check the bridge plans for deck position, curb lines and grade.')
 across('Gillespie',[-1782,-9387],[46598,46210,46486,45696,109295,109296],approach.slice(bend,-1))
 const parkway=city.plan.find(p=>p.UNIQUEID===291.02).geometry.map(p=>Array.from(feet(p),Math.round))
 const shared=parkway.filter(([,y])=>y<=-9498&&y>=-9835)
 assert.deepEqual(shared,[[-1743,-9498],[-1706,-9655],[-1588,-9835]])
 const signal=id=>feet(city.signals.find(p=>p.id===id).geometry)
 assert(distance(shared[0],signal(1313))<10&&distance([-1335,-10142],signal(1311))<35)
 assert.deepEqual(approach.at(-1),[-1782,-9387])
 across('Turtle Creek at Bowen',[-1335,-10142],[],shared,'Use the shared Turtle Creek approach on plan 291.02 between the two signals, ending at the Bowen draft tie. Reject the diagonal route 25 shortcut to Hood. Verify the 1947 alignment and naming on bridge and parkway plans.')
 const upper=chain('Turtle Creek at Bowen',[-1335,-10142],'Routes 7, 8 and 25 priority stops. D35 and p48-cedar in roadmap/fleet.js. Dallas ordinance index pp.27â€“32,60,62,96.','Follow the Bowen tie and p48-cedar. Compare the creek approach past 3015 with bridge sheets. Check both sides of the turn at Throckmorton against track plans.')
 upper('Sale',[-1841,-10605],[46052,46341,118893],[[-1371,-10171],[-1632,-10412]])
 upper('Hood',[-2059,-10808],[45692])
 upper('Welborn',[-2463,-11184],[46277,46027],[[-2153,-10896]])
 upper('Oak Lawn',[-2719,-11425],[45736])
 upper('Reagan',[-3150,-11824],[46017,45809],[[-2836,-11541]])
 upper('Throckmorton',[-3452,-12104],[46126,45827],[[-3262,-11928]])
 upper('Knight',proxy(45911).at(-1),[45911])
 pavementRun('Knight',[['Douglas',45985,45774],['Wycliff',45907,110717,45806],['Herschel',114821,45718],['Prescott',45784],['Lucas',45591,45659,45652],['Chimes',45649],['Hawthorne',114822],['Raleigh',45577],['Kings',21556],['4700 bend',110718,21279],['Mahanna Springs',85729,85730],['5100 bend',114823,87587,21508],['Crestview',21285],['5200 bend',21282],['Hudnall',21227],['5400 bend',21382],['5500 bend',21293,91487],['Cherrywood',21326,91488],['Inwood',91489,21181]],
 'Dallas ordinance index pp.31â€“38,67â€“76. Directory 1944â€“45 at 4314 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2678/ and 1936 at 5223 https://texashistory.unt.edu/ark:/67531/metapth806921/m1/1258/ .',
 'Use 1960 and 1972 pavement as location proxies only. Check MKT grade at Lucas and the Mahanna curves on 1940s aerials. Modern cross street labels locate bends. Compare plan 52.01 with Love Field approach plats before extending beyond Inwood toward Mockingbird.')
 for(const s of segments)s.basis='44 ft analogy to p48-cedar. Both curb lines, grade, walks, tracks and traffic rules remain uncertain.'
 checkVertex('bowen','cedar-springs-at-turtle-creek',segments.find(s=>s.id==='cedarsprings-sale').trace[0])
 checkVertex('olive','cedar',segments[2].trace.at(-1))
 checkVertex('pearl','cedar',segments[3].trace.at(-1))
}

function checkNamedWays(pattern){
 assert(osm.ways.length&&osm.ways.every(w=>pattern.test(w.tags.name)),'Check suffix, direction and OSM cache key')
}
if(slug==='colorado'){
 direction='Fort Worth Avenue east through Beckley to Jefferson'
 checkRoadCoverage()
 checkNamedWays(/^(East |West )?Colorado Boulevard$/)
 const west='1936 directory pp.1533â€“34 https://texashistory.unt.edu/ark:/67531/metapth806921/m1/1549/ and /1550/ . West Colorado becomes Boulevard at Tyler. 1944â€“45 at 2214 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/210/ and 1936 W Colorado /2288/ . Ordinance index pp.41,68,70.'
 pavementRun('Fort Worth Avenue',[
 ['Anniels',61312,61314,99049],['Hampton',118194,61315],['Oak Cliff',108809,49226],['Mayflower',49149],['Plymouth',49148,103676],['Kessler Parkway',103675,61189],['Kensington',61191],['Montclair',60622],['Lausanne',60623,83813],['Windomere',49354,61193,48747,88861,48793],['Edgefield',48789,49220,88858],['Clinton',49218,88860],['Winnetka',49215,88859,49214],['Turner',49211,88857,88856,49103],['Rainbow',49353,88855],['Tyler',49351,59607],['Sylvan',59606,49350],['Cedar Hill',49348,88854,61194,88853],['Woodlawn',108811,107329,90328,48256],['Haines',90326,48787,90327,49155],['Bishop',49154,90325,61082],['Stemmons',108810,49122],['Beckley',88852,49259]
 ],west,'Reverse West records. Follow the through curve past Lausanne instead of 48794 and the southern strip at Tyler. Compare route 33 links 68â€“70 with Kessler plats. The 1936 heading names Westmoreland, but the 1963 pavement and index pp.151,164 do not date the western connection. Check the 2200 block and Westmoreland on aerials before extending.',true)
 checkVertex('edgefield','colorado',segments[10].trace.at(-1))
 assert.deepEqual(proxy(49259)[0],proxy(84624)[0],'Review Beckley address reset')
 pavementRun('Beckley',[['Englewood',84624,110985,110987],['Zang',110989,61192,87987],['Blaylock',48219,108358,108359,103031],['Marsalis',48748],['Lancaster',87988,48746],['Ewing',87989,108360],['Jefferson',108361]],
 '1936 directory p.1533 East Colorado to Zang via Englewood and Plowman. Compare index pp.28,41,56 with routes 2 and 16 in roadmap/fleet.js and the Colorado rail approach at Jefferson.',
 'Follow the northern strip to Englewood. Beyond Zang use the transit crossings and Dallas records dated 1943. Compare the extension with paving contracts and track plans. The same year appears on freeway approaches, so it cannot date the geometry. Exclude those approaches and check the line toward Eads on pre-freeway plats.')
 for(const s of segments)s.basis='44 ft model from Colorado links 68â€“70. Walks, curb lines, grades, rail occupancy and access uncertain.'
}

if(slug==='colonial'){
 direction='Grand southeast toward Haven'
 checkRoadCoverage()
 checkNamedWays(/^Colonial Avenue$/)
 const restored=JSON.parse(fs.readFileSync('roadmap/restored.json'))
 const points=restored.find(r=>r[0]==='Colonial')[1]
 assert.deepEqual(points[7],restored.find(r=>r[0]==='Lenway')[1][2])
 checkVertex('forest','colonial',points[3])
 const labels=['Grand','Park Row','South Boulevard','Forest','Peabody','Pennsylvania','Park approach','Lenway','Cooper','Metropolitan']
 const matches=[[89140,89141,44776,44884],[89142,34371],[89143,44885],[89144,34557],[89145,41949,41950],[34407],[],[110853,41379],[34576]]
 for(let i=1;i<points.length;i++){
  reach(labels[i].toLowerCase().replaceAll(' ','-'),labels[i-1]+' to '+labels[i],points.slice(i-1,i+1),44,
   'D301/8 South Dallas, D444 and D457 ties in roadmap/restored.json. Ordinance index pp.29,69,72. Directory 1944â€“45 at 3500 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2169/ .',
   i===7?'Use the shared Lenway point and route 2 fit across the later freeway. Exclude isolated stub 110852. Check track sheets and the park plat for the curve and crossing grade.':'Use the restored Grand to Metropolitan line. Check Grand and both faces on assessment plats. The modern MLK label replaces Forest. No freeway access inferred.',matches[i-1])
 }
 const south='D560 and routes 2 and 16 in roadmap/fleet.js. Ordinance index pp.29,36,42,54,80. Hatcher rename, ordinance 29610 https://citysecretary2.dallascityhall.com/resolutions/2015/01-14-15/15-0136.pdf . Directory 1944â€“45 at 4910 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/708/ .'
 const to=chain('Metropolitan',points.at(-1),south,'Use Dallas bends after Metropolitan with the route 2 fit to Emery. Compare track spacing and the terminal with D560 and the operating sheet. Hatcher has a zero reading on 43300.')
 to('Romine',proxy(34911).at(-1),[34911],proxy(34911).slice(1,-1))
 pavementRun('Romine',[['Driskell',35048],['Hickman',34163],['Eugene',34459],['Poplar',34812],['Pine',34894],['Pear',34973],['Stoneman',91495,35117],['Marburg',35434],['Bannock',35077],['Hatcher',35081],['Herald',43300,35372],['Garden',35255],['Emery',35597]],south,'Follow the streetcar corridor toward the inferred terminal at Emery. Check D560 against the track sheets and both sides of the Hatcher crossing. Zero on 43300 leaves the width open.')
 const beyond='Dallas ordinance index pp.42,117,212. Directory 1944â€“45 at 5118 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2855/ and 1955 at 5314 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/43/ .'
 pavementRun('Emery south approach',[['5100 block north',65830,65831]],beyond,'Keep the Emery offset outside stationing. Check 5000 and 5100 block faces on the subdivision plat. No rail extension inferred.')
 reach('hawn','5100 block north to 5200 block south',[proxy(65831).at(-1),proxy(35804)[0]],36,
  beyond+' Sanborn 1950 vol. 4 sheet 499B shows Colonial through Starks to Faye. D290/15 beyond Emery, D301/8–9 seam. Heading https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2998/ .',
  'Interpolate only between the two service road cuts along the mapped avenue beyond Emery. Both surviving tangents agree. No freeway, track or grade inferred. Verify the crossing on a 1947 aerial.',[])
 pavementRun('5200 block south',[['Faye',35804],['Haven',35936]],beyond,'Compare a pre-expressway aerial and the city limit survey with the 1955 listing before assigning the 5300 block end.')
 for(const s of segments)s.basis='44 ft analogue from the Forest streetcar model. Track, grade, curbs, walks and access remain uncertain.'
 for(const s of segments.slice(-4)){s.width=36;s.basis='36 ft modern two-way pavement proxy only. Period curb lines, grade, walks and access uncertain.'}
}

function checkTail(ids){
 const matched=new Set(segments.flatMap(s=>s.ids))
 assert.deepEqual(city.pavement.map(p=>p.sb_id).filter(id=>!matched.has(id)).sort((a,b)=>a-b),ids,'Review unused pavement beyond the model or at offsets')
}
if(slug==='lindsley'){
 direction='Carroll northeast to the 7000 block'
 checkRoadCoverage()
 checkNamedWays(/^Lindsley Avenue$/)
 const src='D301/8+9 block 29, D444/D457. D35, D36 and D560 routes 17 and 18. Ordinance index pp.36,71,165,177. Directory 1944â€“45 at 4719 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2748/'
 const path=id=>input.network.roads[input.network.ids.indexOf('estimate-'+id)][5]
 const west=path('a799f2fb4209ba'),east=path('4f1c67eeae2491'),lost=JSON.parse(fs.readFileSync('roadmap/restored.json')).find(r=>r[0]==='Lindsley')[1]
 checkVertex('parry','carroll',west[0])
 assert.deepEqual(west.at(-1),lost[0])
 assert.deepEqual(lost.at(-1),east[0])
 const to=chain('Carroll',west[0],src,'Use the Parry tie and restored Bank diagonal. Check the Carroll turn and both faces against track sheets. Omit later freeway ramps and check Munger grade on pre-freeway plans. Zero on 44522 is unknown.')
 to('Bank',lost[0],[31624],west.slice(1,-1))
 to('Caldwell',lost[1],[43194,43195])
 to('Fitzhugh',lost[2],[31313])
 to('Munger',east[5],[30949,45041,45042,41834,41835],east.slice(1,5))
 to('St Mary',east[8],[44522,65965,65966],east.slice(6,8))
 to('Henderson',east[14],[30585],east.slice(9,14))
 to('Fairview',east.at(-1),[44146],east.slice(15,-1))
 to('Graham',proxy(30782).at(-1),[30782],proxy(30782).slice(1,-1))
 const outer='1937 https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1659/ through Blair and 7014. Compare 1955 at 7007 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/365/ . D35 and D560.'
 pavementRun('Graham',[['Beacon',30203],['Wayne',30606,88235],['Parkview',30515,88234],['Grandview',30183,88233],['Mt Auburn',30355,88232],['Martinique',88231,29870],['Glasgow',88230,29965],['Cristler',88229,30219],['Cameron',88228,30154],['Valencia',30111],['Cordova',88227,29730],['Clermont',88226,29785],['Monte Vista',88225,29651]],outer,'Follow the listed order with Dallas bends. Check the route 18 turn at Fairview and 17 terminal on operating sheets. Verify Clermont and the month of 1947 paving on assessment rolls.')
 checkVertex('beacon','lindsley',proxy(30203).at(-1),5)
 pavementRun('Monte Vista',[['Newell',88224,29210],['Blair',88223,41118],['Tenison Memorial approach',29645]],outer,'Use the next crossing to bound frontage beyond Blair. Check the last lot on a 1947 plat. Exclude the 1951 approach to Shadyside and the renamed Elmwood, Gastonwood and Drive entries.')
 for(const s of segments.slice(-3)){s.width=40;s.basis='40 ft Dallas pavement proxy. No track extension assumed. Period curbs, walks, grade and access unknown.'}
 checkTail([29668,107146,109624])
}

function fittedRun(start,path,rows,source,note){
 let at=0
 const to=chain(start,path[0],source,note)
 for(const [end,i,...ids] of rows){
  assert(i>at&&i<path.length,'Check vertex order at '+end)
  to(end,path[i],ids,path.slice(at+1,i))
  at=i
 }
 assert.equal(at,path.length-1,'Unassigned end of '+start)
}
if(slug==='myrtle'){
 direction='Logan southeast toward the 4900 block'
 checkRoadCoverage()
 checkNamedWays(/^Myrtle Street$/)
 const src='1944â€“45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3159/ and /1380/ Logan to Inez. 1937 https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1704/ excludes West Dallas. Ordinance index pp.70,96,238. D301/8, D444, D457, D153/154 and D560.'
 const path=id=>input.network.roads[input.network.ids.indexOf('estimate-'+id)][5]
 const north=path('c582bf84a6e87a'),lost=JSON.parse(fs.readFileSync('roadmap/restored.json')),middle=lost.find(r=>r[0]==='Myrtle')[1]
 checkVertex('forest','myrtle',north.at(-1))
 assert.deepEqual(middle.at(-1),lost.find(r=>r[0]==='Lenway')[1].at(-1))
 const to=chain('Logan',proxy(33057)[0],src,'Use 2424 and the 2500 listings to bridge Coombs to Clarence along the block line. Check both faces against a Grand plat. Omit short crosswise 111275. Undated modern zero widths do not measure the earlier road.')
 to('Coombs',proxy(33057).at(-1),[33057],proxy(33057).slice(1,-1))
 const grand=proxy(111276)[0]
 to('Clarence',grand.map((v,i)=>(v+proxy(33057).at(-1)[i])/2),[],[],'Split the missing 2500 and 2600 blocks equally at the printed Clarence crossing. Locate the actual turn on the addition plat.')
 to('Grand',grand,[])
 to('Park Row',north[1],[111276,111277],[north[0]])
 to('South Boulevard',north[3],[111278,111279],[north[2]])
 to('Forest',north[5],[111280,111281],[north[4]])
 for(const s of segments){s.width=28;s.basis='28 ft Logan pavement analogue. Period walks, grade, curbs and access unknown.'}
 const reason='Use the Forest turn, restored Pennsylvania and Lenway ties, and route 1 geometry. Check D153/154 against track sheets and both Exline approaches. Keep the p46-exline transfer outside Myrtle.'
 to('Peabody',middle[0],[89921,33903],[path('4c1d9110bdd367')[1]],reason)
 fittedRun('Peabody',middle,[['Pennsylvania',1,89923,33814],['Birmingham',2,89924,34010],['Warren',3,89926,33941],['Lenway',4,33064]],src,reason)
 fittedRun('Lenway',path('d0239d8079c389'),[['Tanner',1,33740],['Burger',3,34318],['Dathe',5,34274],['Metropolitan',7,89927,34263],['Romine',9,34433],['Hickman',11,34440],['Eugene',20,41213],['Lobdell',24,42062]],src,reason)
 fittedRun('Lobdell',[[12675,6705],[12845,6870],[12867,6886],[13114,7132]],[['Pine',2,68943],['Exline north',3,34747]],src,reason)
 fittedRun('Exline south',[[12949,7299],[13209,7564],[13448,7804],[13682,8043],[13878,8236],[13935,8310],[14143,8519]],[['Carpenter',1,34665],['Marburg',2,34582],['Southland',3,34949],['Hatcher',4,64324],['Lawrence',6,64325,35054]],src,reason+' Follow p46-myrtle to Lawrence. Zero on 64325. Hatcher now Elsie Faye Heggins, ordinance 29610.')
 const end=src+' Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1545/ at 4905 and Hunter.'
 const hastings=[14310,8690]
 chain('Lawrence',[14143,8519],end+' Sanborn 1950 vol. 4 sheet 499D, D290/15 and D301/9 blocks 35 and 36.',
  '4810 and 4815 precede the Hastings side street, then 4901–4905 to Hunter. Fit one corner between the later split ends. Omit the 1972 flare. No further track inferred.')('4800 block end',hastings,[34461],proxy(34461).slice(1,4))
 segments.at(-1).block='Lawrence to Hastings'
 chain('Hastings',hastings,end,'Use a single side street junction at Hastings. Follow the turn toward Hunter on D301/9. Council is a modern control.')('Council',proxy(35153).at(-1),[35153],proxy(35153).slice(1,-1))
 pavementRun('Council',[['Marder approach',41249]],end,'Check the Inez heading against Hunter after 4905 and the Marne change on renaming plats. Marder is a modern limit only. Exclude Rochester and private way 463495153.')
 for(const s of segments.slice(-3)){s.width=s.ids.includes(34461)?44:18;s.basis='Modern pavement proxy only. Period grade, access, walks and curbs unknown.'}
 checkTail([35724,111275])
 assert.equal(osm.ways.find(w=>w.way===463495153).tags.access,'private')

}

function checkCorridor(names,ways){
 checkRoadCoverage()
 assert.deepEqual([...new Set(city.pavement.map(p=>p.name))].sort(),names)
 assert.deepEqual([...new Set(osm.ways.map(w=>w.tags.name))].sort(),ways)
}
if(slug==='corinth'){
 direction='Lancaster approach north across the Trinity, then east to Bourbon'
 checkCorridor(['CORINTH ST','CORINTH ST VIADUCT','N CORINTH ST RD','S CORINTH ST RD'],['Corinth Street','Corinth Street Viaduct','North Corinth Street Road','South Corinth Street Road'])
 const src='1937 guide https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1554/ . HAER https://tile.loc.gov/storage-services/master/pnp/habshaer/tx/tx0700/tx0760/data/tx0760data.pdf pp. 3 and History of Structure. D35 and routes 5/15, D301/8, Sanborn 94 at Park.'
 const plan=id=>city.plan.find(r=>r.UNIQUEID===id).geometry.map(p=>feet(p).map(v=>+v.toFixed(3)))
 const a=plan(73.04),b=plan(73.03),c=plan(73.02),d=plan(73.01)
 assert.deepEqual(a.at(-1),b[0])
 assert.deepEqual(b.at(-1),c[0])
 assert(distance(c[11],d[0])<1)
 const south='Plan 73.04 and 73.03 center between later lanes. Match paired 1979 readings separately. Verify the southern limit beyond Louisiana and corners at Eighth and Clarendon on track plans. Bridge approaches approximate. No grade or boarding inferred.'
 fittedRun('Lancaster approach',a,[['Illinois',4,60473,61642,60023]],src,south)
 b.splice(41,0,...[110882,106564].map(id=>proxy(id)[0]))
 fittedRun('Illinois',b,[['Louisiana',3,109838,109839,109840,84680,84681,52704,52809,84683,84684,60903,84682],['Georgia',5,52688,61121],['Iowa',7,60335,60336],['Danube',8,52245,52421,52579,92062,52512],['Essex',10,51713,52379,58817,58818,62238],['Stella',13,52332,52334],['Berwick',19,60021,60385,60384,60386,60382,60383],['High Hill vicinity',21,51823,51878,102574,102572,102573,59053,59536],['Morrell',24,103253,103254,51503,51616,86222,86223],['Padgitt',27,60931,51037,50982,50993,91238,91239],['Woodbine vicinity',29,50760,50761,50116,50117,61425,61426,91236,91237],['Avenue B',30,50823,60729,50737,60715],['Eleventh',31,50563,83909,50250,84092],['Clarendon',35,50358,83964,49909,83935,103651],['Eighth',37,103590,83920,49932],['Atwood',38,49627,83970],['Viaduct approach',39,49754,106569,108287],['Industrial',43,44490,42329,110880,110881,110882,108288,42330,106564,34672]],src,south)
 const east='Plans 73.02 and 73.01. Check the later divided Lamar junction and both Park mouths against paving plans. Interpolate the lost stretch to Good Latimer from the Bourbon heading pending a pre-freeway aerial. Exclude freeway ramps.'
 fittedRun('Industrial',[...c.slice(0,10),proxy(45353)[0],c[10],d[0]],[['Cockrell',11,101855,106565,45224,101856,84678,84679,45352,45354,106567,106568,106566,45353],['Lamar',12,44397,45351,45334,45350]],src,east)
 // St. Paul ends on Corinth here. Use its graph control on both sides of the junction.
 const paul=paulControls['paul-corinth'][1]
 checkDraftTie('stpaul','Alley south of Corinth to Corinth',paul,d[18],3.01)
 d[18]=paul
 fittedRun('Lamar',[...d.slice(0,27),...proxy(64045),...proxy(41884),proxy(41885).at(-1),proxy(41124).at(-1)],[['Parnell',2,45356,45335,44761,45333],['Akard',4,45345,44373],['Gould',5,45346,44760],['Browder',9,33214],['Holmes',11,33416,33345],['Ervay',15,33587,33868],['St Paul',18,87944,33570],['Park south approach',19,33602],['Park north approach',21,33596],['Harwood',24,33051],['Former Central vicinity',26,87943,33481],['Surviving stub',28,64044,64045],['Good Latimer',29],['Bourbon',32,41884,41885,41124]],src,east)
 for(const h of history.filter(h=>['corinth-st-paul','corinth-park-south-approach'].includes(h.id)))
  h.note+=' Fit plan 73.01 to the former Sealy terminal on Corinth (3 ft adjustment). See 1944-45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3007/ .'
 checkTail([34418,34673,34688,49883,52768,60022,60512])
}

function checkConstruction(year,count,excluded=[]){
 const ids=city.pavement.filter(p=>p.cons_year===year).map(p=>p.sb_id)
 assert.equal(ids.length,count)
 assert.deepEqual(ids.filter(id=>!segments.some(s=>s.ids?.includes(id))).sort((a,b)=>a-b),excluded,'Review dated pavement outside the model')
}
if(slug==='liveoak'){
 direction='Elm northeast to Skillman'
 checkCorridor(['LIVE OAK ST'],['Live Oak Street'])
 const src='A9N/A9S sheet 10, D290/8, D301/8, D104 blocks 81–86 and 104–105. D35 and D153/D154 December 1946. 1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1239/ and Skillman stop in roadmap/route-stops.json.'
 const graphPath=id=>[g.links[id][0][0],...g.links[id].map(e=>e[1])].map(i=>g.nodes[i])
 const first=graphPath(surveys[0].id),middle=graphPath('trace-live-oak')
 assert.deepEqual(first.at(-1),middle[0])
 const detail=surveys[0].points.map(p=>feet(p).map(v=>+v.toFixed(3)))
 assert(distance(detail[0],first[0])<1&&distance(detail.at(-1),first[1])<1)
 reach('pacific','Elm to Pacific',[first[0],...detail.slice(1,-1),first[1]],44,src,'Recover the lost diagonal between Ervay and St Paul. Verify both triangular faces on the survey. No streetcar movement inferred south of Pacific.',[],['IN-048','IN-209'])
 assert(segments[0].graphTies[0].includes('dt-elm-ervay-stpaul')&&segments[0].graphTies.at(-1).includes('dt-pacific-stpaul-harwood'))
 fittedRun('Pacific',middle,[['Harwood',1,32148],['Olive',2,31774],['Pearl',3,31953],['Hawkins',5,31261,31914,31722,31875,31253,107874,107873,107872,107871,107875],['Good',6,31607,30975],['Cantegral',7,31134],['Texas',8,31563]],src,'Follow trace-live-oak. Check the rail crossing against a railroad plan. The 50 ft CBD readings on 1039.02–04 and expressway ramps are later comparisons. The car turns near Cantegral.')
 assert(distance(middle.at(-1),proxy(31516)[0])<5)
 pavementRun('Texas',[['Liberty',31516],['Skiles',31416,109625,31015,85495],['Hall',31202],['Floride',31197],['Adair',30795,30982],['Gordon',30845],['Washington',30806],['St Joseph',30190],['Apple',30654],['Haskell',30708],['Peak',41525,41526],['Carroll',30530,30310],['Annex',30436,117823],['Grigsby',30328],['Prairie',110819],['Fitzhugh',30144],['Bennett',44350],['Collett',44201],['Garrett',44197,44196],['Munger',44339,29372],['Dumas',41703],['Bryan',29690],['Hubert',29380],['Bryan Parkway',88237,29375],['Lindell',29667,89611,29505],['Glendale',29164],['Ross',29129,29367],['Skillman',44288]],src,'Compare plan 181.01 and estimate-70953cda735843. Use later pavement as a proxy only. Check the 1947 acceptance dates and the extension beyond the 1941 listings on an aerial. Omit the undated curve to La Vista.',false,middle.at(-1))
 checkConstruction(1947,26)
 checkTail([29339])
 for(const s of segments)s.basis='44 ft streetcar corridor analogue from car-parry-1. Track position, walks, grade, actual curb width and traffic rules unknown.'
}

function fleetTie(id,lines){
 const raw=fs.readFileSync('roadmap/fleet.js','utf8').split('const fleetGeometry=')[1].split('\n')[0]
 const links=JSON.parse(raw.trim().replace(/;$/,'')).links.filter(x=>x.id===id)
 assert.equal(links.length,1)
 const [link]=links
 assert.equal(link.method,'tie')
 assert.deepEqual(link.lines,lines)
 assert.equal(link.points.length,2)
 return link
}
if(slug==='state'){
 direction='Fairmount northeast to North Haskell'
 checkCorridor(['STATE ST'],['State Street'])
 const source='1934–35 directory https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1922/?q=directories . D35 and D560, routes 5 and 15. Dallas ordinance index p.34.'
 const path=input.network.roads[input.network.ids.indexOf('estimate-16d758125b3a73')][5]
 const link=fleetTie('p48-state',[5,15]),end=[3170.512,-9769.512]
 assert.deepEqual(path.at(-1),link.points[0])
 checkDraftTie('haskell','Capitol vicinity to State',end,link.points[1],0.001)
 assert.deepEqual(osm.ways.filter(w=>w.tags.highway==='service').map(w=>w.way).sort((a,b)=>a-b),[9974634,366850490])
 fittedRun('Fairmount',path,[['Routh',1,46800],['Boll',2,46931],['Worthington',4,46818],['Allen',8,106874,46749,46767],['Clark',11,46733,116464,46741],['Ellis',13,46415,30335],['Hugo',14,30081],['Hall',15,30441],['Surviving stub',16,41561]],source,'Use estimate-16d758125b3a73 along the route stops. Check the Fairmount turn and both faces on paving sheets. Later 1951–2002 pavement is a comparison only. Service way 366850490 follows the stub.')
 reach('haskell','Surviving stub to North Haskell',[path.at(-1),end],link.width,source,'Use p48-state to the Haskell draft. Check the terminal and Capitol naming on track sheets and index p.34. Reject the bend of service way 9974634 as a through route. No surviving city pavement match.',[])
 for(const s of segments)s.basis='Streetcar fit p48-state, 44 ft provisional. Curb and sidewalk widths, grades, rails and traffic rules uncertain.'
 assert.equal(link.width,44)
 for(const [year,count] of [[1951,1],[1958,2],[1991,3],[1999,4],[2002,3]])checkConstruction(year,count)
 checkTail([])
}

function checkSingleUse(){
 const ids=segments.flatMap(s=>s.ids??[])
 assert.equal(new Set(ids).size,ids.length,'Review pavement counted on more than one block')
}
if(slug==='bishop'){
 direction='Clarendon north to Colorado'
 checkCorridor(['N BISHOP AVE','S BISHOP AVE'],['North Bishop Avenue','South Bishop Avenue'])
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1086/ and 1942–43 https://texashistory.unt.edu/ark:/67531/metapth806914/m1/1062/ compared with 1956 https://texashistory.unt.edu/ark:/67531/metapth806926/m1/2859/ . Dallas Bishop Davis Land Use Study (2009), Bishop Avenue. Ordinance index pp.24–25, 211, 219.'
 const south='Use later pavement with estimates 5608c3f56c8f90 and ce75484e290990 to bound the Pembroke shift. Check the city line beyond 1045. Do not infer curbs from the 1967 work or zeros at Twelfth and Jefferson.'
 pavementRun('Clarendon',[['Suffolk',51940],['Yarmouth',51492],['Delaware',51767],['Pembroke west',51332,117834]],src,south,true)
 pavementRun('Pembroke east',[['Brooklyn',94526,51508],['Page',94524,51157],['Twelfth',51313,94520,50914],['Centre',50792,94510],['Jefferson',94503,51051,62216],['Sunset',59166,50575],['Tenth',94497,50641]],src,south,true)
 pavementRun('Tenth',[['Ninth',50625,95503],['Melba',50406,95504],['Eighth',50450,95505],['Seventh',50077,95506],['Davis west',49940]],src,'Follow the shop fronts. Reject car-seven-6 as road geometry until a track sheet resolves the diagonal. Check the 2001 paving separately.')
 pavementRun('Davis east',[['Neely',85699,49919],['Canty',49837],['Sixth',49785],['Fifth',49483],['Neches',49554],['Mathey',49370],['Wickford',117958],['Colorado',107179,49071,88327]],src,'Take the west arm near Davis per estimate-e924edc5f9c140 and car-seven-4 at Colorado. Exclude the other arms and check 1957 changes against plans 32.01–02. A 100 ft right of way does not measure the pavement.')
 for(const [other,block,id] of [['colorado','Haines to Bishop',88327],['seventh','Madison to Bishop',95506],['jeffersonblvd','Madison to Bishop',59166]]){
  const point=[...proxy(id).at(-1)]
  checkDraftTie(other,block,point,point,0)
 }
 for(const s of segments)s.basis='44 ft Bishop streetcar model analogue. Actual widths, walks, grade, tracks and traffic rules remain uncertain.'
 checkSingleUse()
 checkTail([85700,85701,88328])
}

function checkSectionEnd(ends,id,point){
 assert.equal(ends.length,1)
 assert.deepEqual(ends[0].trace.at(-1),point,'Check the shared approach at '+id)
}
function checkRegisteredEnd(road,id,point){
 const owner=compileStreets(input).register.streets.find(r=>r.id===road)
 checkSectionEnd(owner.segments.filter(s=>s.to===id),id,point)
}
if(slug==='columbia'){
 direction='Main northeast past Fulton'
 checkCorridor(['COLUMBIA AVE'],['Columbia Avenue'])
 const source='1924 https://texashistory.unt.edu/ark:/67531/metapth806924/m1/1771/ and 1934–35 https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1697/ . Streetcar Suburbs of Dallas p.67, ordinance index pp.26,40,66,71,234. D290/8, D301/4 and Sanborn 395 at Beacon.'
 const path=city.plan.find(p=>p.UNIQUEID===6.04).geometry.map(p=>[...feet(p)].map(Math.round))
 assert.equal(path.length,18)
 const [a,b]=JSON.parse(fs.readFileSync('roadmap/streetcar-extensions.json')).roads.find(x=>x.id==='car-junius-3').points
 checkRegisteredEnd('RD-001','IN-089',a)
 assert(distance(path[2],b)<50)
 const beacon=[13335,-8603]
 checkDraftTie('beacon','Reiger to Columbia',beacon,path.at(-1),50)
 path.splice(0,3,a,b)
 path[path.length-1]=beacon
 fittedRun('Main',path,[['Carroll',1],['Colson',4,30672,110854,41934],['Cisco',5,30794,30801],['Prairie',6,44505,44507],['Fitzhugh',7,30698,30195],['Barry',8,108284,108285,30496,30252],['Collett',9,30643,30526],['Garrett',10,30314,30620],['Munger',11,41704,63362,44473,30476],['St Mary',12,63363,30213,30212],['Henderson',13,30306,30178],['Orient',14,30457,30463],['Augusta',15,30007,30422],['Beacon',16,30339,44384]],source,'Use car-junius-3 for the Main curve and 6.04 between later carriageways to the p48-columbia turn. Check displaced approach labels on track sheets. Main 63883, 31058 and 31059 are nearby modern leads only. Do not add paired widths or assume 2021 Beacon returns.')
 segments[0].ties=['IN-089']
 const onward=chain('Beacon',beacon,source,'Follow the 5600 addresses past the car turn. Use later pavement to locate the 5700 frontage only. Check the Fowler boundary before adding 65824 and 65825 or OSM 10014704 near Glasgow.')
 onward('Fulton',proxy(30028).at(-1),[29497,30028],[...proxy(29497),...proxy(30028).slice(1,-1)])
 onward('5700 block',proxy(83119).at(-1),[83119])
 for(const s of segments)s.basis='44 ft estimate from car-junius-3. Actual paving, walks, traffic rules, rails and grades remain unknown.'
 checkConstruction(1969,23)
 checkConstruction(1973,9)
 checkSingleUse()
 checkTail([45081,45082,65824,65825])
}

function checkStreetSeam(left,right,expected){
 const offset=distance(left,right)
 assert(Math.abs(offset-expected)<0.01,'Review displaced tie at '+left)
}
if(slug==='throckmorton'){
 direction='Railway vicinity northeast to Hawthorne'
 checkCorridor(['THROCKMORTON ST'],['Throckmorton Street'])
 const src='1927 https://texashistory.unt.edu/ark:/67531/metapth806913/m1/2215/ and 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1460/ . Sylvester reverse scan 3233. Dallas ordinance index pp.27,40,59,111,175. D35 and route 8 p48-throck.'
 pavementRun('Harry Hines vicinity',[['Sylvester',90245,46455,116551,116552]],src,'Approximate the railway end using later 2300 frontage. Exclude median 58086, Maison and Entrada as evidence of older intersections. Verify the Rock Island boundary on the railway plat.')
 const stub=proxy(46362),maple=proxy(46265)[0]
 assert.deepEqual(stub[0],segments.at(-1).trace.at(-1))
 checkStreetSeam(stub.at(-1),maple,379.99)
 reach('maple','Sylvester to Maple',[...stub,maple],32,src,'Restore the missing approach between listings 2402–2435 and 2503. The surviving 1955 pavement stops short. Check the inferred chord on an aerial before assuming vehicle access.',[46362])
 pavementRun('Maple',[['Fairmount',46265,90246],['Brown',45882],['Congress',46228],['Dickason',45814,86643,46124]],src,'Use the corridor of estimate-43ba0232069f56. Check both faces and the Dickason split against paving sheets.')
 const raw=fs.readFileSync('roadmap/fleet.js','utf8').split('const fleetGeometry=')[1].split('\n')[0]
 const link=JSON.parse(raw.trim().replace(/;$/,'')).links.find(x=>x.id==='p48-throck')
 assert.deepEqual(link.lines,[8])
 assert.equal(link.width,32)
 const p=link.points,start=p[0]
 checkDraftTie('cedarsprings','Reagan to Throckmorton',start,proxy(46107).at(-1),73)
 assert.deepEqual(proxy(46107)[0],segments.at(-1).trace.at(-1))
 reach('cedar','Dickason to Cedar Springs',[proxy(46107)[0],start],32,src,'Use the shared turn. Reject the modern flare on 46107 and 45910 pending the track plan.',[46107])
 const track='Follow route 8 to Prescott. Check the 1964 rebuilding and the zero width at Lemmon separately. Interpolate Newton and Herschel from the later crossings.'
 p.splice(21,0,[...proxy(21509).at(-1)])
 p.splice(18,0,[...proxy(21553).at(-1)])
 fittedRun('Cedar Springs',p,[['Roswell',1,45910,90247],['Hall',3,90248,45731,116553],['Rawlins',5,45770,90249],['Lemmon',7,45928,90250,45724],['Bowser',9,90251,45719],['Holland',11,90252,45748],['Gilbert',13,90253,45752],['Irving',15,45635],['Avondale',16,116554,45623],['Newton',18,90254,21553],['Wycliff',19,21498,90255],['Herschel',22,90256,21509],['Prescott',23,21459,90257]],src,track)
 pavementRun('Prescott',[['Hawthorne',21433,90258]],src,'Follow the directory beyond the turn, using the last two city segments only to place the block. Verify the end on the Hawthorne plat.',false,p.at(-1))
 for(const s of segments){
  s.width=32
  s.basis='32 ft working estimate from route 8 in fleet.js, extended as an analogy beyond the tracks. Curb lines, grade, walks, track spacing and traffic rules unknown.'
 }
 checkSingleUse()
 checkConstruction(1964,15)
 checkConstruction(1955,5)
 checkTail([58086])
}

function checkUnknownWidths(ids){
 assert.deepEqual(city.pavement.filter(p=>!p.width_ft).map(p=>p.sb_id).sort((a,b)=>a-b),ids,'Review unknown widths including connectors')
}
if(slug==='brooklyn'){
 direction='Ravinia east across Beckley to the 300 block'
 checkCorridor(['E BROOKLYN AVE','W BROOKLYN AVE'],['East Brooklyn Avenue','West Brooklyn Avenue'])
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1092/ and 1942–43 scan 806914/1070 compared with 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1317/ . Routes 10 and 12, D301/11 blocks 50–56.'
 const west='Trace both faces by later pavement. Stop 12 at Superior is not the Ravinia limit. Keep the Hampton and Oak Cliff median paths for alignment only. Check the track turns before using 1967–2000 widths.'
 pavementRun('Ravinia',[['Pierce',51129],['Superior',51000],['Chalmers',50963],['Franklin',51327],['Hampton',51152,96104],['Hollywood',59274,96103,59273],['Montreal',96102,51234],['Oak Cliff',96101,51232],['Marlborough',50801,96100,50799],['Brighton',96099,50304],['Waverly',50857,96098],['Rosemont north',96097,50951]],src,west,true)
 pavementRun('Rosemont south',[['Montclair',96096,51507],['Windomere',96095,51505],['Edgefield south',96094,51348]],src,'Test the staggered crossings against plats. Do not join diagonally across private frontage.',true)
 pavementRun('Edgefield north',[['Clinton',96093,50302],['Winnetka',96092,50303],['Willomet',96091,50301],['Polk',51391],['Buckalew',87145,51392]],src,'Use the Edgefield draft corner. Check the later service lane and the telephone garage at 1002 on an aerial before extending across Tyler.',true)
 const middle='The 1942–43 listing reaches 745 near Vernon. Check both sides of the 1948 paving on assessment plans. No through link assumed across unlisted lots.'
 pavementRun('Vernon',[['Van Buren',51012],['Llewellyn',51009]],src,middle,true)
 pavementRun('Adams',[['Bishop',51160],['Madison',51159],['Zang',51154,51153]],src,middle,true)
 const east='Follow the D301/11 bend at the numbering reset. Keep the later dead end separate from the older approach. Locate 353 by lot before accepting the Havendon limit.'
 reach('beckley','Zang to Beckley',[proxy(51153)[0],[-7076,13900]],44,src,east,[])
 reach('rockwood','Beckley to Rockwood',[[-7076,13900],proxy(58843).at(-1)],44,src,east,[58843])
 pavementRun('Rockwood',[['Cumberland',90686,51377],['Storey',90687,51374],['Havendon approach',90688,51209]],src,east)
 checkDraftTie('bishop','Pembroke east to Brooklyn',[...proxy(51160)[0]],proxy(51160)[0],0)
 checkDraftTie('edgefield','Twelfth to Brooklyn',[...proxy(96093).at(-1)],proxy(96093).at(-1),0)
 for(const s of segments)s.basis='44 ft model from West Brooklyn estimate-73e0f017ccec57. Width, walks, grade, track and access remain unverified.'
 checkUnknownWidths([50801,51153,59274])
 checkSingleUse()
 checkTail([])
}

if(slug==='burlington'){
 direction='Tyler west to Ravinia'
 checkCorridor(['BURLINGTON BLVD'],['Burlington Boulevard'])
 const src='1930 https://texashistory.unt.edu/ark:/67531/metapth806919/m1/2136/ and 1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1099/ . Compare Buckalew 1944–45 scan 806908/2976, 2849 scan 806908/3708 and 2723 in 1955 scan 806917/696. Ordinance index pp.37,41,72,164. Routes 11 and 14.'
 pavementRun('Tyler',[['Buckalew',93395,93396,51628],['Polk',93397,51631],['Willomet',51481],['Winnetka',51626,93398],['Clinton',51627,93399],['Edgefield',93400,51640],['Windomere',93401,51641],['Montclair',51639,93402],['Rosemont',93403,51637],['Waverly',51643,93404]],src,'Prefer Tyler and the 900 block over the conflicting Bishop heading. Follow estimate-d0cf475dfa3f9b on the north arm. Omit four southern pieces and retain the Rosemont curve. Test the divided alignment against 1949 plans and track sheets.')
 pavementRun('Waverly',[['Brighton',93405,51649],['Marlborough',93406,51531],['Oak Cliff',93407,51535],['Montreal',51431,93408],['Hollywood',51349,93409],['Hampton',93410,51483,51485],['Epenard',93411,51479],['Franklin',51484,93412],['Zeb',51592],['Chalmers south',50965]],src,'Keep the Hampton median for alignment only. Check the 1957 paving against the older 2800 block frontage and estimate-c8bd4bd5b0ca8e.')
 pavementRun('Chalmers north',[['Superior',51624],['Pierce',51529],['Ravinia',51330]],src,'Follow the Ravinia destination beyond Pierce. Verify the last occupied lots and Chalmers transfer before accepting the 1957 curves.')
 checkDraftTie('edgefield','Brooklyn to Burlington',[...proxy(51640).at(-1)],proxy(51640).at(-1),0)
 for(const s of segments)s.basis='44 ft analogue from Burlington estimate-d0cf475dfa3f9b. No period width, grade, walks or traffic rules established.'
 checkUnknownWidths([51485])
 checkSingleUse()
 const south=[51591,51645,51648,105332]
 checkConstruction(1949,22,south)
 checkTail(south)
}

function checkSharedCorner(other,block,point){
 const local=segments.filter(s=>distance(s.trace.at(-1),point)===0)
 assert.equal(local.length,1,'Missing or duplicated local corner at '+block)
 checkDraftTie(other,block,[...local[0].trace.at(-1)],point,0)
}
if(slug==='eighth'){
 direction='Frances east toward Forest Avenue Road'
 checkCorridor(['E 8TH ST','W 8TH ST'],['East 8th Street','West 8th Street'])
 const src='1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3025/ and continuation https://texashistory.unt.edu/ark:/67531/metapth806908/m1/4794/ . Compare 1937 scan 806912/1572 and 1950 city sheets https://catalog.archives.gov/id/44271246 districts 442, 467, 468, 472. Ordinance index pp.22,26,41,46,101.'
 const west='Use Frances as the far side of the 3400 block for 3418. Do not extend to Gilpin on the 1953 paving or assume the Cliffdale and Marlborough pieces on the 1950 map were open in 1947. Check the Rosemont shift on the plat.'
 pavementRun('Frances',[['Lillian',96080,61383],['Westmoreland',96079,61382],['Jester',50373,50372,96078],['Barnett',96077,50276],['Ravinia',96076,50364]],src,west,true)
 pavementRun('Waverly',[['Rosemont south',50279]],src,west,true)
 pavementRun('Rosemont north',[['Montclair',91082,61354],['Windomere',91081,49656],['Edgefield',91080,50351],['Clinton',91079,50356],['Winnetka',50355,91078],['Willomet',50348,91077],['Polk',50346],['Tyler',50345],['Vernon',50342],['Van Buren',50338],['Llewellyn',50334],['Adams',50333],['Bishop',50083],['Madison',50079],['Zang',50080,50076],['Beckley',50074]],src,'Keep the 1930 and 1940 construction dates separate from later width readings. Test the 1971 reach against the Bishop to Willomet plans. Reset numbering at Beckley.',true)
 const east='Check plans 5.01 and 5.02 against routes 5 and 15. Use the older street order, not freeway ramp names. Omit the 1975 Patton flare and follow the adjacent Denver approach. Check shop and school faces at 1127 and 1216.'
 pavementRun('Beckley',[['Crawford',50266]],src,east)
 reach('patton','Crawford to Patton',[...proxy(50055),proxy(49770)[0]],44,src,east,[50055,49977])
 pavementRun('Patton',[['Denver',49770],['Lake Cliff',58566],['Starr',49879,49829],['Lansing',49818],['Marsalis',49592],['Lancaster',87985,49409],['Ewing',87984,49804]],src,east)
 const jefferson=[-3666.696,9597],corinth=[220.932,10337.072]
 const approach=proxy(59559)
 assert(distance(approach.at(-1),jefferson)<4)
 reach('jefferson','Ewing to Jefferson',[...approach.slice(0,-1),jefferson],44,src,east,[59559])
 reach('eads','Jefferson to Eads',[jefferson,...proxy(49802).slice(1,-1),[-3109,9595],[-3005,9587],[-2959,9579],[-2852,9580],...proxy(49686).slice(1),...proxy(49684).slice(1)],44,src,'Use transit link-2 across the later freeway between the Jefferson draft and Eads. Check D301 and a pre-freeway aerial for local approaches. Reject express lane branches.',[62372,49802,49686,49684])
 pavementRun('Eads',[['Cliff',49630],['Anthony',49629],['Denley',58578],['Oak Cliff Cemetery',105946],['Moore',49696]],src,east)
 const tail='Treat the 1973 bend and later rail station area as proxies. Link-10 heads toward Corinth but misses the saved crossing. Confirm the turn on a track sheet. Use the 1800 and 1900 extension listings and district 442 for the approach only. Exclude the later fork to Eleventh.'
 pavementRun('Moore',[['Hutchins',103522,48575,49643],['Monaghan vicinity',49826]],src,tail)
 const turn=proxy(49628)
 assert(distance(turn.at(-1),corinth)<23&&distance(corinth,proxy(50012)[0])<16)
 reach('corinth','Monaghan vicinity to Corinth',[...proxy(85198),...turn.slice(1,-1),corinth],44,src,tail,[85198,49628])
 reach('santa-fe','Corinth to Santa Fe',[corinth,...proxy(50012).slice(1),...proxy(84443).slice(1)],44,src,tail,[50012,84443])
 pavementRun('Santa Fe',[['Parkway',49942,35167],['Rockefeller approach',103795,103796,35608]],src,tail)
 checkSharedCorner('edgefield','Seventh to Eighth',proxy(50351)[0])
 checkSharedCorner('bishop','Melba to Eighth',proxy(50083)[0])
 checkSharedCorner('jeffersonblvd','Dale to Eighth',jefferson)
 checkSharedCorner('corinth','Clarendon to Eighth',corinth)
 for(const s of segments)s.basis='44 ft corridor analogue from Eighth link-2. Modern 30 ft readings to the west are comparisons. Verify widths, walks, tracks, grade and access separately.'
 checkUnknownWidths([50076,50373,62372,119956,119957,119958,119959,119963,119964])
 checkSingleUse()
 checkConstruction(1930,12)
 checkConstruction(1940,5)
 checkConstruction(1973,20,[49688,60565,60566])
 checkTail([35272,35278,44106,49688,50366,50367,50370,50374,50380,50382,50384,58846,58847,60565,60566,61380,84444,85195,91083,91084,96073,96074,96075,96081,108357,119956,119957,119958,119959,119963,119964])
}

function checkRoadNames(expected){
 const counts={}
 for(const r of city.city)counts[r.name]=(counts[r.name]||0)+1
 assert.deepEqual(counts,expected,'Check municipal boundaries and suffixes on both road layers')
}
if(slug==='hillcrest'){
 direction='Abbott north to Northwest Highway'
 checkRoadNames({'HILLCREST AVE':43,'HILLCREST RD':434})
 checkCorridor(['HILLCREST RD'],['Hillcrest Avenue','Hillcrest Road'])
 const src='1930 https://texashistory.unt.edu/ark:/67531/metapth806919/m1/2247/ through Southwestern. Asbury in 1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1072/ and 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3519/ at Northwest. Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1450/ . Routes 3 and 4.'
 const avenue=city.city.filter(r=>r.name==='HILLCREST AVE'&&![31426,350743].includes(r.SEGMENT_ID)).sort((a,b)=>a.geometry[0][1]-b.geometry[0][1])
 let start='Abbott',i=0
 for(const end of ['Harvard','Dartmouth','Princeton','Beverly','Cornell','St Johns','Drexel','Mockingbird','Potomac','Normandy','Shenandoah','6000 block','Granada','Asbury','Dyer','McFarlin','University','Haynie','Daniel','Rosedale','Milton','Rankin','Westminster','Lovers','Amherst','Stanford','Purdue','Hanover','Bryn Mawr','Southwestern','Greenbrier','Caruth','Colgate','Marquette','Centenary','Wentwood','Villanova','Northwest Highway']){
  const roads=avenue.slice(i,i+(['Potomac','University','Daniel'].includes(end)?2:1))
  const path=[]
  for(const r of roads){
   const line=r.geometry.map(p=>feet(p).map(x=>+x.toFixed(3)))
   if(path.length)assert.deepEqual(line[0],path.at(-1))
   path.push(...line.slice(path.length?1:0))
   i++
  }
  reach(end.toLowerCase().replaceAll(' ','-'),start+' to '+end,path,44,src,'Dallas road '+roads.map(r=>r.SEGMENT_ID).join(' and ')+'. '+(i<=33?'Check both faces against Park Cities plats and track plans. Streetcar stops do not define the ends.':'Use later blocks to bound the highway approach. Check aerials before dating side streets or accepting the divided fork. Exclude the parallel arm and Road north of the city line pending county evidence.'),[])
  start=end
 }
 assert.equal(i,avenue.length)
 assert(city.pavement.every(p=>p.geometry[0][1]>32.8653))
 for(const s of segments)s.basis='44 ft streetcar corridor assumption. No Dallas pavement widths on this avenue. Walks, grade, tracks and access unverified.'
}

function checkCrossingFit(id,point,limit){
 const path=proxy(id)
 assert.equal(path.length,2)
 const [a,b]=path
 const d=distance(a,b)
 const t=((point[0]-a[0])*(b[0]-a[0])+(point[1]-a[1])*(b[1]-a[1]))/(d*d)
 assert(t>0&&t<1,'Shared junction must fall between crossing edges')
 assert(distance(point,a.map((x,i)=>x+t*(b[i]-x)))<limit,'Review lateral displacement')
}
if(slug==='marlborough'){
 direction='Davis south through Tenth to the Brandon approach'
 checkRoadNames({'N MARLBOROUGH AVE':8,'S MARLBOROUGH AVE':15})
 checkCorridor(['N MARLBOROUGH AVE','S MARLBOROUGH AVE'],['North Marlborough Avenue','South Marlborough Avenue'])
 const src='1937 https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1680/ and 1957 https://texashistory.unt.edu/ark:/67531/metapth806909/m1/2096/ . Compare 1941 at 1109 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/299/ . D35 and routes 10 and 12. Ordinance index pp.41,46,54.'
 const north='Use the 1947 block lines provisionally. Verify the paving month and Ninth versus Eighth against assessment plans. Skip the Davis median.'
 const j=[-15879.575,11300.009]
 checkCrossingFit(50251,j,4)
 pavementRun('Davis',[['400 block',64928],['Eighth vicinity',64927]],src,north,true)
 reach('jefferson','Eighth vicinity to Jefferson',[...proxy(50247).reverse(),j],30,src,north,[50247,50251])
 const tracks='Follow the streetcar turn only as far as Brooklyn. Confirm the Tate stop and both faces on track plans. West Tenth resets addresses. The 69 ft connector is not a block width.'
 reach('tenth','Jefferson to Tenth',[j,...proxy(95573).reverse(),...proxy(50632).reverse().slice(1),proxy(50483)[0]],36,src,tracks,[95573,50632,50483])
 pavementRun('Tenth',[['Wentworth',95012,59265,59266],['Twelfth',64910,64911],['Brooklyn',65578,65579],['Burlington',65570,65571],['Clarendon',57872,51921],['Emmett',52020],['Brandon approach',52158]],src,'Check 1950 and later pavement against prewar lots. Use Brandon only as a bound beyond Emmett. Check the Wright approach on aerials.')
 checkSharedCorner('jeffersonblvd','Brighton to Marlborough',j)
 checkSharedCorner('brooklyn','Oak Cliff to Marlborough',proxy(65579).at(-1))
 checkSharedCorner('burlington','Brighton to Marlborough',proxy(65571).at(-1))
 for(const [i,s] of segments.entries()){
  s.width=i<3||i>=8?30:36
  s.basis='Typical nearby two-way pavement used provisionally. Period widths, walks, track, access and grade unverified.'
 }
 checkUnknownWidths([50251,83099])
 checkSingleUse()
 checkConstruction(1947,3)
 checkTail([64785,64786,83099])
}

if(slug==='tremont'){
 direction='Buckner Park northeast to the Brookside approach'
 checkRoadNames({'TREMONT ST':28})
 checkCorridor(['TREMONT ST'],['Tremont Street'])
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1362/ and 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1639/ . Beacon reverse https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2955/ . Ordinance index pp.25,56,68,78. D35, D561 and routes 3 and 4.'
 const west='Use later lines on both faces. Check 4622 against the park edge and verify offsets along Henderson and Augusta. Exclude the distance along each side street.'
 pavementRun('Buckner Park approach',[['Prairie',30723,98941],['Fitzhugh',117773,30617],['Collett',42178]],src,west)
 const m=[11211.544,-8407.625]
 checkCrossingFit(30002,m,.01)
 reach('munger','Collett to Munger',[...proxy(41677),...proxy(41678).slice(1),m],26,src,west,[41677,41678,30002])
 reach('henderson','Munger to Henderson',[m,...proxy(30060)],32,src,west,[30060])
 pavementRun('Henderson east',[['Augusta',41679,41680]],src,west)
 const beacon=[12524,-9434]
 const track='Retain the Beacon tie and check both ends of the streetcar movement on D561. Do not infer a track beyond Paulus or take the Abrams spur.'
 assert(distance(proxy(44348).at(-1),beacon)<4&&distance(proxy(29958)[0],beacon)<4)
 reach('beacon','Augusta east to Beacon',[...proxy(44348).slice(0,-1),beacon],30,src,track,[44348])
 reach('fulton','Beacon to Fulton',[beacon,...proxy(29958).slice(1)],36,src,track,[29958])
 checkSharedCorner('beacon','Worth to Tremont',beacon)
 pavementRun('Fulton',[['Lowell',29940],['Ridgeway',29772,113478]],src,track)
 const lost=[proxy(113478).at(-1),proxy(29517)[0]]
 const route=vm.runInNewContext(fs.readFileSync('roadmap/corridors.js','utf8')+';streetItineraries[3].out')
 const ties=route.filter(([id])=>id==='car-junius-16')
 assert.equal(ties.length,1)
 for(const [i,p] of lost.entries())assert(distance(p,ties[0][i+1])<4,'Review the lost Tremont approach')
 reach('glasgow','Ridgeway to Glasgow vicinity',lost,36,src,'Interpolate car-junius-16 between the surviving approaches. Verify the earlier Glasgow turn on pre-Abrams aerials. Omit both present Abrams crossings. No surviving width assigned.',[])
 pavementRun('Glasgow vicinity',[['Slaughter vicinity',29517],['Paulus',29139]],src,track)
 pavementRun('Paulus',[['Largent',29195,29283],['Brookside approach',41906,41907]],src,'Favor the eastern curves toward Brookside. Compare 6347 with the two forks on lot maps. Omit the western 13 ft branches 63321 and 45477. Check 1950 work dates.',false)
 for(const [i,s] of segments.entries()){
  s.width=i<4||i>=13?26:i<7?30:36
  s.basis='Nearby full street width assumption. Half widths at forks do not establish the full profile. Verify tracks, walks, grade and access.'
 }
 checkUnknownWidths([30002,44305,45128])
 checkConstruction(1951,5,[113477])
 checkSingleUse()
 checkTail([28637,44305,45128,45477,63321,113477])
}

function checkDraftSpan(first,last,count){
 assert.equal(segments.length,count)
 assert(segments[0].block.startsWith(first+' to '))
 assert(segments.at(-1).block.endsWith(' to '+last))
}
if(slug==='tyler'){
 direction='Colorado south past Tenth to Clarendon'
 checkRoadNames({'N TYLER ST':49,'S TYLER ST':59})
 checkCorridor(['N TYLER ST','S TYLER ST'],['North Tyler Street','South Tyler Street'])
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1365/ and Sylvan reverse https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1771/ . Chester https://texashistory.unt.edu/ark:/67531/metapth806913/m1/1973/ . South addresses https://texashistory.unt.edu/ark:/67531/metapth806914/m1/914/ and https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1239/ . Ordinance index pp.33,36,41,50,194. Routes 11 and 14.'
 const north='Take the west line as a proxy before 1966 and 1967 work. Verify the Winston and Polk approach on assessment plans.'
 pavementRun('Colorado',[['Salmon',88382,59608,88381],['Thomasson',59611,88373],['Stewart',88374,59613],['Kidd Springs',59614,88377],['Everts',59617],['Canty',59618]],src,north,true)
 const mid='Follow the single line through the Tenth numbering change. Check Taft, alleys and both faces before 1971 widening.'
 reach('polk','Canty to Polk approach',[...proxy(90007).reverse(),proxy(88379).at(-1)],40,src,north,[90007])
 pavementRun('Polk approach',[['Fouraker',88379,49600,115966],['Davis',49648,90006],['Seventh',50038],['Eighth',111525,95674,50343],['Melba',95672,50096],['Ninth',95671,50245],['Tenth',50159,50547]],src,mid,true)
 pavementRun('Tenth',[['Sunset',95130,50654]],src,mid)
 const j=[-11621,12512],south='Use the streetcar alignment estimate-0504fb7b0343ef and west carriageway near Burlington. Check Brooklyn and the later connector against track plans. Do not use median lengths as widths.'
 reach('jefferson','Sunset to Jefferson',[...proxy(59161).slice(0,-1),j],43,src,mid,[59161])
 reach('centre','Jefferson to Centre',[j,...proxy(62378).slice(1),...proxy(95131).slice(1),...proxy(51062).slice(1)],40,src,south,[62378,95131,51062])
 pavementRun('Centre',[['Twelfth',95132,51120,59576],['Page',95133,59577],['Pembroke',51383,62965,119492,61106],['Burlington',62967],['Brooks',62971],['Clarendon',62975]],src,south)
 checkSharedCorner('seventh','Vernon to Tyler',proxy(50038)[0])
 checkSharedCorner('eighth','Polk to Tyler',proxy(50343)[0])
 checkSharedCorner('jeffersonblvd','Vernon to Tyler',j)
 checkDraftSpan('Colorado','Clarendon',23)
 checkDraftTie('colorado','Rainbow to Tyler',[...segments[0].trace[0]],proxy(88382).at(-1),0)
 for(const s of segments){
  s.width=s.ids.includes(59161)||s.ids.includes(50547)?43:40
  s.basis='Use the single road at Davis and Sunset as a full width analogue. No divided profile assumed. Period walks, grade, access and curbs unknown.'
 }
 checkUnknownWidths([53055,59576,62378])
 checkSingleUse()
}

function checkAddressBlock(number,id){
 const rows=city.city.filter(r=>r.L_F_ADD>0&&r.L_F_ADD<=number&&number<=r.L_T_ADD)
 assert.equal(rows.length,1,'Check the address range and side')
 const line=proxy(id)
 for(const i of [0,-1])assert(distance(feet(rows[0].geometry.at(i)),line.at(i))<5,'Review road and pavement limits')
}
if(slug==='brandon'){
 direction='Tate bend west past Pierce toward Ravinia'
 checkRoadNames({'BRANDON ST':40})
 checkCorridor(['BRANDON ST'],['Brandon Street'])
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/296/ at 2514 and 2850, and https://texashistory.unt.edu/ark:/67531/metapth806925/m1/448/ at 2510. Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/187/ and /537/ at 2917. D35, D560, routes 11 and 14. Ordinance index pp.91,92,110.'
 pavementRun('Tate bend',[['Hampton',52178,93312],['Franklin',51801,51658],['Chalmers',51351],['Superior',51353],['Pierce',52164]],src,'Follow p47-brandon from the Hollywood bend. Check the 1951 alignment against track plans. Keep the Hampton connector separate from the profile.')
 pavementRun('Pierce',[['Ravinia approach',86420,52175]],src,'Use the 2800 block only. Verify the Ravinia end and the 2900 block on plats before extending toward Barnett.')
 for(const [i,s] of segments.entries()){
  s.width=i<5?44:33
  s.basis=i<5?'Working width from p47-brandon. Verify track position, access, grade, walks and curbs.':'1951 pavement proxy only. Check curbs, grade, access and walks on both faces.'
 }
 checkAddressBlock(2850,52175)
 checkAddressBlock(2514,51351)
 checkDraftSpan('Tate bend','Ravinia approach',6)
 checkUnknownWidths([51801,52107,52205])
 checkConstruction(1951,6)
 checkSingleUse()
}

function checkInteriorPoint(path,p){
 assert(path.slice(1).some((b,i)=>distance(path[i],p)>1&&distance(b,p)>1&&
  Math.abs(distance(path[i],p)+distance(p,b)-distance(path[i],b))<1e-6),'Check the interior tie against its host trace')
}
if(slug==='cantegral'){
 direction='Elm northwest across the rail corridor to Bryan'
 checkRoadNames({'CANTEGRAL ST':11})
 checkCorridor(['CANTEGRAL ST'],['Cantegral Street'])
 const src='1936 https://texashistory.unt.edu/ark:/67531/metapth806921/m1/1532/ and 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1329/ . Pacific-east S018, ordinance index pp.50,54,57,59,98. D35 and routes 1 and 6.'
 const elm=[4623,-2490],pac=[4200,-2955],gaston=[4044,-3143],live=[3201,-3998],bryan=[2819.387,-4388.164]
 const stub=osm.ways.find(w=>w.way===9963506)
 assert.equal(stub.tags.service,'alley')
 assert(distance(feet(stub.geometry.at(-1)),elm)<6)
 const registered=compileStreets(input).register.streets.find(r=>r.id==='RD-003')
 assert(registered.segments.find(s=>s.id==='RD-003-S021').trace.some(p=>distance(p,elm)===0))
 checkRegisteredEnd('RD-007','IN-217',pac)
 const rail='Interpolate between the Elm vertex near OSM alley 9963506, inferred IN-217 and Gaston. The alley bends east of this line. Check rail plans for any opening, crossing rights and grade. No through access assumed.'
 reach('pacific','Elm to North Pacific',[elm,pac],36,src,rail,[],['IN-217'])
 reach('gaston','North Pacific to Gaston',[pac,gaston],36,src,rail,[],['IN-217'])
 const mid='Use estimate-559ff82df12c29 and trace-cantegral. Check 405 and 519 against both faces. Treat the second Florence point as a guide only. Verify Miranda, Lodge and Union on plats.'
 reach('floyd','Gaston to Floyd',[gaston,[3916,-3276]],36,src,mid,[31698])
 reach('swiss','Floyd to Swiss',[[3916,-3276],[3710,-3486]],36,src,mid,[31655,31646])
 reach('florence','Swiss to Florence',[[3710,-3486],[3514,-3682]],36,src,mid,[31609,87907,87906])
 reach('live-oak','Florence to Live Oak',[[3514,-3682],[3410,-3785],live],36,src,mid,[31490,31274,31291])
 reach('bryan','Live Oak to Bryan',[live,[2949,-4257],bryan],36,src,'Follow the route turn and fit the tip of estimate-48f2132c7c9fa0 to the Bryan draft. Verify the track curve, stop sides and traffic order.',[31276,31319])
 for(const s of segments)s.basis='1951 and 1953 Dallas 36 ft proxy extended to Elm. Historical width, walks, tracks, grade and access unknown.'
 checkSharedCorner('liveoak','Good to Cantegral',live)
 checkInteriorPoint(JSON.parse(fs.readFileSync('atlas/drafts/bryan-draft.json')).segments.find(s=>s.section.block==='Boll to Texas').trace,bryan)
 assert(distance(bryan,[2825,-4382])<9)
 checkAddressBlock(405,31655)
 checkAddressBlock(519,31609)
 checkDraftSpan('Elm','Bryan',7)
 checkConstruction(1951,5)
 checkConstruction(1953,6)
 checkSingleUse()
 checkTail([])
}

function checkFacingEnds(other,block){
 const neighbor=JSON.parse(fs.readFileSync('atlas/drafts/'+other+'-draft.json')).segments
 assert.equal(neighbor[0].section.block,block)
 assert.deepEqual([...segments.at(-1).trace.at(-1)],neighbor[0].trace[0],'Review the name change at the bend')
}
if(slug==='tate'){
 direction='Waverly west to the Brandon bend at Hollywood'
 checkRoadNames({'BRANDON ST':40})
 checkCorridor(['BRANDON ST'],['Brandon Street'])
 const src='D35, routes 11 and 14, estimate-101a106bc8a349. 1941 p.1199 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1207/ . Dallas ordinance index p.168, 11 Nov 1963, 10034 Tate-Brandon.'
 pavementRun('Waverly',[['Brighton',52154,93307],['Marlborough',52157,93308],['Oak Cliff',52200,93309],['Montreal',52202,93310],['Hollywood',93311,52204]],src,'Fit the stop sequence to the later Brandon centerline. Exclude the 1969 Montclair approach until confirmed. Check the jog against track plans.')
 for(const s of segments)s.basis='44 ft working assumption from adjacent p47-brandon. Track clearance, curb lines, walks, grade and access unknown.'
 checkSharedCorner('marlborough','Emmett to Brandon approach',proxy(93308).at(-1))
 checkFacingEnds('brandon','Tate bend to Hampton')
 checkDraftSpan('Waverly','Hollywood',5)
 checkSingleUse()
}

function checkYearSequence(year,ids){
 const selected=segments.flatMap(s=>s.ids).filter(id=>city.pavement.find(p=>p.sb_id===id)?.cons_year===year)
 assert.deepEqual(selected,ids,'Check dated records in travel order')
}
if(slug==='waverly'){
 direction='North Waverly south past Tate and Lansford'
 checkRoadNames({'RUGGED DR':60,'N WAVERLY DR':4,'S WAVERLY DR':36,'WAVERLY AVE':2})
 checkCorridor(['N WAVERLY DR','RUGGED DR','S WAVERLY DR','WAVERLY AVE'],['North Waverly Drive','Rugged Drive','South Waverly Drive'])
 const src='1941 p.225 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/233/ . 1939 at 907 South https://texashistory.unt.edu/ark:/67531/metapth806920/m1/339/ . Ordinance index June 16 1924 and March 3 1948. D35 routes 11 and 14.'
 const n=proxy(50371).reverse(),e=proxy(90012).reverse(),j=[-15136,11526]
 assert(Math.abs(distance(n.at(-1),e[0])-44)<2)
 reach('eighth','North 300 block to Eighth',[...n,e[0]],30,src,'Use the 322 listing and follow the offset along Eighth. Check the lot and north end on the plat.',[50371])
 reach('jefferson','Eighth to Jefferson',[...e,...proxy(62200).reverse().slice(1,-1),j],30,src,'Fit to Jefferson within four feet. Verify the older intersection before accepting the flare.',[90012,62200])
 assert(distance(j,proxy(62200)[0])<4)
 reach('tenth','Jefferson to Tenth',[j,proxy(59582)[0],...proxy(59705)],30,src,'Interpolate between median links across the short unmeasured approach. Check both junctions on a period aerial.',[59582,59705])
 pavementRun('Tenth',[['Wentworth',95147,59261,59262],['Twelfth',59729,59246],['Brooklyn',65580,65581],['Burlington',65574,65575],['Clarendon',60358,60359],['Nolte',52009],['Emmett',61514],['Tate',60782]],src,'Follow the 1924 assessment to Burlington then the Hampton line to Tate. Check the width transition against track sheets.')
 checkFacingEnds('tate','Waverly to Brighton')
 pavementRun('Tate',[['Wright',64789,64790],['Lansford',52323,52343],['South paving limit',52417]],src,'Use the 1948 approach and 1995 link provisionally to reach the 1943 Avenue record. Check both faces on assessment rolls. Stop before the detached Elmwood tip.')
 for(const [i,s] of segments.entries()){
  s.width=i<7?30:i<11?44:26
  s.basis='30 and 26 ft from later residential pavement, 44 ft from p47-waverly on the car line. Curbs, grade, walks, tracks and access unknown.'
 }
 checkSharedCorner('jeffersonblvd','Rosemont to Waverly',j)
 checkSharedCorner('brooklyn','Brighton to Waverly',proxy(65581).at(-1))
 checkSharedCorner('burlington','Rosemont to Waverly',proxy(65575).at(-1))
 checkYearSequence(1948,[52009,61514,60782,64789,64790])
 checkYearSequence(1943,[52417])
 checkDraftSpan('North 300 block','South paving limit',14)
 checkSingleUse()
}

function checkMedianLinks(expected,transitions){
 const used=new Set(segments.flatMap(s=>s.ids))
 const links=city.pavement.filter(p=>used.has(p.sb_id)&&p.Block==null)
 assert.deepEqual(links.map(p=>p.sb_id).sort((a,b)=>a-b),expected)
 assert.deepEqual(links.filter(p=>p.FromName!==p.ToName).map(p=>[p.sb_id,p.FromName,p.ToName]),transitions)
}
if(slug==='lancaster'){
 direction='Illinois south on Lancaster Road to Arden'
 checkRoadNames({'S LANCASTER RD':174,'LANCASTER RD':6,'N LANCASTER AVE':11,'S LANCASTER AVE':5})
 checkCorridor(['LANCASTER RD','N LANCASTER AVE','S LANCASTER AVE','S LANCASTER RD'],['North Lancaster Avenue','South Lancaster Avenue','South Lancaster Road'])
 const src='D35 and D80, routes 5 and 15, estimate-afa128c1f78a36. 1941 p.886 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/894/ at 4222. 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1236/ at Arden. Ordinance index pp.61,67,68,70,72,74,116–117.'
 pavementRun('Illinois',[['Ohio',67464,67465]],src,'Use the west arm near link-11. Check the Denley connection before adding Britton. Exclude Lancaster Avenue at Jefferson.')
 const c=[-1417.708,21404.13]
 assert(distance(c,proxy(53165)[1])<47)
 reach('corinth','Ohio to Corinth approach',[...proxy(52652),c],44,src,'Carry the approach to the Corinth draft inside the divided corridor. Check the angle against a pre-rail reconstruction aerial.',[52652])
 checkFacingEnds('corinth','Lancaster approach to Illinois')
 reach('missouri','Corinth approach to Missouri',[c,...proxy(53165).slice(2)],44,src,'Return to the west proxy south of the turn. Verify stop positions on plans.',[53165])
 pavementRun('Missouri',[['Elmore',52676],['Hobson',53312,52664],['Saner',52875]],src,'Keep the track terminal near Hobson distinct from the through road. Check access at the interurban and the Saner tract.')
 pavementRun('Saner',[['Brightside',53460],['McVey',53507],['Corning',61136],['Kiest',53153,53676],['Oakley',53701],['Maywood',53605],['Presidio',53873],['Overton',54003],['Marfa',54101],['Hudspeth',54086],['Garza',38937],['Fordham',41175,42342,42546],['Paducah',38354],['Ann Arbor',39312],['Wilson',43537],['Mentor',109862,43538],['Atlas',43541,43542],['Adelaide',39662],['52nd',42580],['Kingsley',42581],['Ledbetter',43545,43546,40055],['56th',67532,67533,41077,41294,41295,39404],['Arden',40167,39950]],src,'Use later intersections as locators along the west carriageway only. Test the entire sweep on county road sheets, especially the Ledbetter station curve. No period median or station assumed.')
 for(const [i,s] of segments.entries()){
  s.width=i<5?44:30
  s.basis=i<5?'Working width from link-11. Verify tracks, walks, grade and access.':'30 ft comparison from the approach to Arden. Period pavement, grade, frontage and access unknown.'
 }
 checkYearSequence(1966,[53312,52664])
 checkYearSequence(1952,[53701])
 checkMedianLinks([40055,52652,53676],[[52652,'E OHIO AVE','S CORINTH ST RD']])
 checkSingleUse()
 checkDraftSpan('Illinois','Arden',29)
}

function checkApproach(id,at,control,limit){
 const end=proxy(id).at(at)
 assert(distance(end,control)<limit,'Review the approach at '+id)
 assert(segments.some(s=>s.ids.includes(id)&&s.trace.some(p=>distance(p,control)<limit)),'Check the selected trace at '+id)
}
if(slug==='paulus'){
 direction='Victor northwest to Gaston'
 checkRoadNames({'N PAULUS AVE':14,'S PAULUS AVE':2})
 checkCorridor(['N PAULUS AVE','S PAULUS AVE'],['North Paulus Avenue'])
 const src='D35 routes 3 and 4, car-junius-19. Ordinance index pp.31,42,44,54,64. https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1300/ and https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1398/ vs https://texashistory.unt.edu/ark:/67531/metapth806909/m1/2156/'
 const note='Use the Victor approach facing Tremont. Follow the route fit between the two surviving tips at Abrams instead of the divided turn. Check block 2780 and a track plat before extending.'
 pavementRun('Victor',[['Tremont',29203,90891],['Worth',29196]],src,note)
 const route=vm.runInNewContext(fs.readFileSync('roadmap/corridors.js','utf8')+';streetItineraries[3].out')
 const [id,a,b]=route.at(-2)
 assert.equal(id,'car-junius-19')
 reach('junius','Worth to Junius',[...proxy(109709),...proxy(109708)],44,src,note,[109709,109708])
 pavementRun('Junius',[['Gaston',65973,65974]],src,note)
 checkApproach(109709,-1,a,4)
 checkApproach(109708,0,b,4)
 checkApproach(65974,-1,route.at(-1)[2],4)
 checkSharedCorner('tremont','Slaughter vicinity to Paulus',proxy(90891).at(-1))
 checkYearSequence(1969,[29196])
 checkDraftSpan('Victor','Gaston',4)
 checkSingleUse()
 checkTail([29122,29230,29555,29746,44292,44293,83213,83280,90890])
 for(const s of segments)s.basis='44 ft proxy from car-junius-19. Period curbs, walks, track position, grade and access unknown.'
}

if(slug==='prescott'){
 direction='Cedar Springs northeast then east to Oak Lawn'
 checkRoadNames({'PRESCOTT AVE':21})
 checkCorridor(['PRESCOTT AVE'],['Prescott Avenue','Prescott Street'])
 const src='Ordinance index pp.38,41,45. 4007 in https://texashistory.unt.edu/ark:/67531/metapth806925/m1/674/ . Railway to Oak Lawn in https://texashistory.unt.edu/ark:/67531/metapth806926/m1/1736/ . D35 and route 8 p48-prescott.'
 const note='Fit the listed sequence to the later pavement, preserving the bend east of Gilbert. Exclude way 10013323 beyond Oak Lawn and check the railway end on an aerial.'
 pavementRun('Cedar Springs',[['Vandelia',45590,90114],['Hall',45514,90119],['Rawlins',21537,90120]],src,note)
 checkDraftTie('cedarsprings','Herschel to Prescott',[...segments[0].trace[0]],proxy(45590)[0],0)
 checkStreetSeam(proxy(24221).at(-1),proxy(90122)[0],25.72)
 assert.equal(osm.ways.find(w=>w.way===444604883).tags.access,'private')
 reach('lemmon','Rawlins to Lemmon',[...proxy(24221),...proxy(90122),...proxy(23964).slice(1)],26,src,'Interpolate the 25.72 ft interval inside the indexed Lemmon to Cedar Springs reach. Private way 444604883 today. Check the paving plan for historical access.',[24221,90122,23964])
 pavementRun('Lemmon',[['Bowser',23962,90124],['Holland',23959,90125],['Gilbert',24469,90127],['Bend',21411],['4000 block',86519],['Douglas',86520]],src,note)
 const raw=fs.readFileSync('roadmap/fleet.js','utf8').split('const fleetGeometry=')[1].split('\n')[0]
 const fit=JSON.parse(raw.trim().replace(/;$/,'')).links.find(x=>x.id==='p48-prescott')
 assert.deepEqual(fit.lines,[8])
 const [turn,douglas,end]=fit.points
 reach('throckmorton','Douglas to Throckmorton',[...proxy(21434).slice(0,-1),turn],44,src,'Adopt the shared route 8 turn and check the western limit against a track sheet.',[21434])
 pavementRun('Throckmorton',[['Oak Lawn',21432,116072]],src,note,false,turn)
 checkApproach(21434,-1,turn,4)
 checkApproach(86520,-1,douglas,5)
 checkApproach(86520,0,end,3)
 checkSharedCorner('throckmorton','Herschel to Prescott',turn)
 checkAddressBlock(4007,86520)
 checkDraftSpan('Cedar Springs','Oak Lawn',12)
 checkSingleUse()
 checkTail([])
 checkUnknownWidths([23964])
 for(const s of segments){
  s.width=s.ids.some(id=>[21434,86520].includes(id))?44:s.ids.some(id=>[21411,86519,21432].includes(id))?30:26
  s.basis='Use the route 8 model on the car line and positive Dallas widths elsewhere as proxies. Curbs, walks, grade and historical access unknown.'
 }
}

function checkTransfer(other,fromBlock,toBlock,section){
 const adjacent=JSON.parse(fs.readFileSync('atlas/drafts/'+other+'-draft.json')).segments
 const i=adjacent.findIndex(s=>s.section.block===fromBlock)
 assert(i>=0)
 assert.equal(adjacent[i+1].section.block,toBlock)
 assert.deepEqual([...section.trace[0]],adjacent[i+1].trace[0])
 assert.deepEqual([...section.trace.at(-1)],adjacent[i].trace.at(-1))
 assert(distance(...section.trace)>0)
}
if(slug==='exline'){
 direction='Crozier northeast to Oakland'
 checkRoadNames({'EXLINE ST':5})
 checkCorridor(['EXLINE ST'],['Exline Street'])
 const src='D35 route 1, p46-exline. Ordinance index p.78. https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1159/ and https://texashistory.unt.edu/ark:/67531/metapth806926/m1/2954/ . Dallas council 97-3695, ordinance 23338, https://citysecretary2.dallascityhall.com/pdf/CC1997/cc111297.pdf#page=99'
 const note='Follow the 1959 alignment between directory controls and retain both Myrtle corners from the streetcar fit. Check both faces and the track curves on a pre-paving aerial and track plan.'
 const route=vm.runInNewContext(fs.readFileSync('roadmap/corridors.js','utf8')+';streetItineraries[1].out')
 const links=route.filter(([id])=>id==='p46-exline')
 assert.equal(links.length,1)
 const [,south,north]=links[0]
 pavementRun('Crozier',[['Atlanta',43283,42984]],src,note)
 const to=chain('Atlanta',proxy(34782)[0],src,note)
 to('Myrtle south',south,[34782])
 to('Myrtle north',north,[42059])
 to('Oakland',proxy(42060).at(-1),[42060])
 checkApproach(42059,0,south,4)
 checkApproach(42059,-1,north,4)
 checkTransfer('myrtle','Pine to Exline north','Exline south to Carpenter',segments[2])
 checkAddressBlock(2519,43283)
 checkAddressBlock(2625,42984)
 checkYearSequence(1959,[43283,42984,34782,42059,42060])
 checkDraftSpan('Crozier','Oakland',4)
 checkSingleUse()
 checkTail([])
 for(const s of segments){
  s.width=s.ids.includes(42059)?44:26
  s.basis='44 ft working section on the p46-exline car movement and 26 ft later pavement proxy elsewhere. Width transitions, curbs, walks, grade and access uncertain.'
 }
}

function checkProxyWidths(min,max){
 const widths=segments.flatMap(s=>s.ids.map(id=>city.pavement.find(p=>p.sb_id===id).width_ft))
 assert.deepEqual([Math.min(...widths),Math.max(...widths)],[min,max],'Recheck proxy widths on selected legs')
}
if(slug==='forney'){
 direction='Dolphin east toward Jim Miller'
 checkRoadNames({'FORNEY RD':109})
 checkCorridor(['FORNEY RD'],['Forney Road'])
 const src='D35 routes 11/14 and D560 at Dolphin. Ordinance index pp.47-48,109,145,200. https://texashistory.unt.edu/ark:/67531/metapth806926/m1/2967/ and Dallas Military Parkway study section 3.1 https://dallascityhall.com/departments/transportation/Documents/Meeting%20presentations/Consultant%20reports/Military%20Parkway/07.31.26_Draft_Final_MilitaryPkwyCorridorStudy_V2.pdf#page=23'
 const note='Use later bends between directory controls. Modern junction names locate the estimates. Verify the road, both faces and creek bridge on 1940s county plans.'
 pavementRun('Dolphin',[['West fork',44924,103817,103816,44925]],src,note)
 const dolphin=[19113,-1950]
 checkDraftTie('haskell','Silver to Dolphin',dolphin,segments[0].trace[0],400)
 segments[0].trace[0]=dolphin
 reach('east-fork','West fork to East fork',[segments[0].trace.at(-1),...[[ -96.73234,32.7836],[-96.73039,32.78371],[-96.72909,32.7837],[-96.72786,32.78355]].map(p=>feet(p)),proxy(31731)[0]],24,src,'Interpolate along the Military corridor (Dallas 433742, 301123 and 47729). Parkway opened in 1950. Verify preconstruction line and access.',[])
 pavementRun('East fork',[['Peachtree',31731,31948],['Lawnview',31684],['Churchill',31385],['Cary',31872],['La Barba',31150],['Grove Hill',31708,31828],['Hunnicut',89352,31978],['Allview',89353,32161],['Ashbrook',89354,32119],['Red Bud',89355,31864,119896,104643,104644,120040,104645,115235,45267,45268,32481,104646],['Jim Miller',83601,42621]],src,note)
 checkProxyWidths(14,51)
 checkDraftSpan('Dolphin','Jim Miller',13)
 checkSingleUse()
 checkTail([31788,31789,31790,32147,32182,32184,32185,32188,32189,32190,32285,32326,32349,32350,32367,32368,32369,32420,32431,32437,32450,32451,42036,42623,42758,42781,42787,42791,42793,44055,44058,44774,67579,67683,82998,83014,83939,83959,89356,89357,89358,102116,102117,102118,102119,102120,102121,103818,103819,103820,103821,103822,103823,104248,104249,104250,104251,104252,104253,104254,104255,104256,104257,109437,109438,109439,111332,111333,111335,111336,111337,111338,111339,111340,115236,115237,118644])
 for(const s of segments){
  s.width=24
  s.basis='24 ft working road between later 20 and 28 ft sections. Exclude split lanes, zero width and the broad Jim Miller approach. Curbs, walks, grade and access unknown.'
 }
}

function checkBreakEnds(before,after,min,max){
 const i=segments.findIndex(s=>s.block.endsWith(' to '+before))
 assert(i>=0&&segments[i+1]?.block.startsWith(after+' to '))
 const d=distance(segments[i].trace.at(-1),segments[i+1].trace[0])
 assert(d>=min&&d<=max,'Review the gap from '+before+' to '+after)
}
if(slug==='fairview'){
 direction='Santa Fe southeast and east toward Boone'
 checkRoadNames({'FAIRVIEW AVE':24})
 checkCorridor(['FAIRVIEW AVE'],['Fairview Avenue'])
 const src='D35 route 18, D36 May conversion. Ordinance index pp.54-55,127. https://texashistory.unt.edu/ark:/67531/metapth806914/m1/783/ and /806/ plus https://texashistory.unt.edu/ark:/67531/metapth806909/m1/1960/ and Parkview Park https://texashistory.unt.edu/ark:/67531/metapth806926/m1/3489/'
 const note='Use directory order and later pavement. Check both faces, the fork at Winslow and the missing connection east of Beeman against 1947 plats.'
 pavementRun('Santa Fe',[['Terry',30599],['Ash',30649],['Garland',30706],['Lindsley',30650]],src,note)
 const route=vm.runInNewContext(fs.readFileSync('roadmap/corridors.js','utf8')+';streetItineraries[18].out.slice(-4)')
 const start=[...route[0][1]],end=[...route.at(-1)[2]]
 checkDraftTie('lindsley','Henderson to Fairview',start,proxy(30650).at(-1),5)
 segments.at(-1).trace.splice(-1,1,start)
 const to=chain('Lindsley',start,src,'Match route 18 across the later freeway. Check track spacing, Grand stop offset and Culver terminal on the operating plan.')
 to('Parry',[...route[0][2]],[30900])
 to('Gurley',proxy(88058).at(-1),[30943,88058])
 to('Philip',proxy(31121).at(-1),[31121])
 to('Grand',proxy(88059).at(-1),[31156,88059],[[...route[1][2]]])
 to('Culver',end,[31192,88056,31226],[[...route[2][2]]])
 checkApproach(31226,-1,end,5)
 pavementRun('Culver',[['Winslow',44530],['Beeman',45047,88057,45046]],src,note,false,end)
 pavementRun('St Charles',[['Owenwood',43379,43380],['Dolphin',43381,43382],['Winfield',31098],['Boone',31095]],src,note)
 checkBreakEnds('Beeman','St Charles',410,425)
 checkProxyWidths(15,36)
 checkTail([45045])
 checkDraftSpan('Santa Fe','Boone',15)
 checkSingleUse()
 for(const [i,s] of segments.entries()){
  s.width=i<4?24:i<9?44:30
  s.basis='24 ft northern pavement proxy, 44 ft car corridor estimate and 30 ft from the 1950 blocks beyond Culver. Exclude the paired 15 ft fork and later widening. Grade, walks and curb use uncertain.'
 }
}

function pairedEnd(left,right){
 const a=proxy(left).at(-1),b=proxy(right).at(-1)
 assert(distance(a,b)<70&&Math.abs(a[1]-b[1])<60,'Review staggered lanes '+left+' and '+right)
 return a.map((v,i)=>+((v+b[i])/2).toFixed(3))
}
if(slug==='marsalis'){
 direction='Houston Street Viaduct south across Tenth to Ledbetter'
 checkRoadNames({'N MARSALIS AVE':18,'S MARSALIS AVE':169})
 checkCorridor(['N MARSALIS AVE','S MARSALIS AVE'],['North Marsalis Avenue','South Marsalis Avenue'])
 const src='1918 north heading https://texashistory.unt.edu/ark:/67531/metapth806922/m1/1070/ . 1934-35 street guide https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1839/ through 1125 North and south heading. 1956 schools https://texashistory.unt.edu/ark:/67531/metapth806926/m1/3505/ . D35 routes 19/20/22/23, stops 30 and 33, ordinance index pp.50,94,185,198,199.'
 const note='Anchor the viaduct and Saner with route 22. Follow the north grid across Tenth. Fit the bend to Clarendon and average paired later approaches south. Verify both faces and crossings on pre-freeway aerials and assessment plans.'
 const route=vm.runInNewContext(fs.readFileSync('roadmap/corridors.js','utf8')+';streetItineraries[22].out')
 const start=[...route.find(([id])=>id==='estimate-3c5ec584a27171')[1]]
 const to=chain('Houston Street Viaduct',start,src,note)
 to('Zang',proxy(48774)[0],[48774],[],'Route 22 approach to the earlier Zang end. Street name and corner uncertain. Check viaduct plans.')
 to('Addison',proxy(49261).at(-1),[49109,48953,49192,111384],[proxy(49109)[0],proxy(48953)[0],proxy(49192)[0]])
 for(const [name,id] of [['Colorado',49261],['Comal',49368],['Sabine',49339],['Fifth',49529],['Sixth',49432],['Seventh',49731],['Eighth',49410],['Ninth',49710],['Tenth',49768]]){
  to(name,name==='Seventh'?[-4870,9029]:proxy(id)[0],[id])
 }
 to('Jefferson',[-4866,11020.395],[59381])
 to('Eleventh',proxy(50439).at(-1),[62417,50439])
 to('Twelfth',proxy(50157).at(-1),[50157])
 for(const [i,other,block,id] of [[1,'colorado','Blaylock to Marsalis',49261],[6,'seventh','Lansing to Marsalis',49731],[7,'eighth','Lansing to Marsalis',49410],[10,'jeffersonblvd','Lancaster to Marsalis',59381]]){
  checkDraftTie(other,block,[...segments[i+1].trace.at(-1)],proxy(id).at(i===10?-1:0),13)
 }
 to('Clarendon',pairedEnd(112550,112555),[50494,50734,50105,62312,108733,108734,108738,108737,108735,108736,51029,62277,108740,108739,112550,112555],[[-4864,12556],[-4863,12789],[-4838,12938],[-4660,13226]],'Restore the pre-freeway approach between the Twelfth and Clarendon bus stops. Check the Opera alignment on the highway acquisition plan.')
 const rows=[
 ['Fifteenth',50978,61245,51187,62278],
 ['Thomas Hill',103261,103262,103259,103260,51269,61246],
 ['Winters',103263,103264,51657,61247],['Genoa',51568,58823,103265],['Edgemont',52314,52315],
 ['Vermont',52094,52096,66980,66982,66981,91249],['Iowa',52433,52434],['Georgia',52521,52522],
 ['Louisiana',52478,52479],['Woodin',52141,52825,102925],['Montana',51897,51898,84808,84809],
 ['Illinois',52991,52993],['Ohio',61657,62248,61630,62494],['Missouri',61731,62247],['Elmore',61749,62246],
 ['Hobson',53380,62245],['Saner',53319,62244],['Brownlee',52971,62243],['McVey',53405,62242],
 ['Corning',53538,61838],['Kiest',53784,61837],['Graceland',53912,62520,61836,53838],['Holden',54076,62519],
 ['Overton',61541,61542,61540,62317,118745,118744],['Garza',61835,62015],['Fordham',59814,61545,59812,61543,61544,59813],
 ['Summit Ridge',54138,61834,62382,59815,59816,95018,62383,95020],['Vanette',53983,62496,95022],
 ['Ann Arbor',54868,62495],['Sleeth',62506,62509,62507,62508,95026],['Mentor',62504,61688,95029],
 ['Pentagon',62502,61690,109866,109865,95031],['Five Mile',62499,61694],['Calyx',61697,62498,95032],
 ['Ledbetter',109868,109867,95034,61205,62241]]
 const [,woodin,saner]=route.find(([id])=>id==='estimate-5beb1edceb6662')
 for(const [name,a,b,...ids] of rows){
  const center=pairedEnd(a,b)
  const point=name==='Woodin'?[...woodin]:name==='Saner'?[...saner]:center
  assert(distance(center,point)<30)
  to(name,point,[a,b,...ids],name==='Fordham'?[pairedEnd(59812,61543),pairedEnd(59813,61544)]:name==='Summit Ridge'?[pairedEnd(62382,59815),pairedEnd(59816,62383)]:name==='Thomas Hill'?[pairedEnd(103259,103260),pairedEnd(51269,61246)]:[])
 }
 checkBreakEnds('Tenth','Tenth',0,0)
 checkProxyWidths(0,60)
 checkSingleUse()
 checkDraftSpan('Houston Street Viaduct','Ledbetter',50)
 checkTail([48771,49117,49161,49191,50207,50329,54781,54794,55343,55451,55479,55484,55546,55606,55746,60538,60539,61206,62249,62250,62497,62629,62630,95035,95036,95037,95038,95039,95040,95041,95042,95043,95044,95045,95046,120191,120206])
 for(const s of segments){
  s.width=40
  s.basis='40 ft working section carried from North Marsalis records dated 1947. Month unknown. Exclude later divided widths, median zeros and ramps. South cross streets locate estimates. Walks, grade and curb use uncertain.'
 }
}

function checkRouteEnds(first,last,tolerance){
 const offsets=[distance(first,segments[0].trace[0]),distance(last,segments.at(-1).trace.at(-1))]
 assert(offsets.every(d=>d<=tolerance),'Review route ends in feet '+offsets)
}
if(slug==='viaduct'){
 direction='Young southwest over the Trinity to Marsalis'
 checkRoadNames({'HOUSTON ST VIADUCT':29})
 checkCorridor(['HOUSTON ST VIADUCT'],['Houston Street Viaduct'])
 const route=vm.runInNewContext(fs.readFileSync('roadmap/corridors.js','utf8')+';streetItineraries[22].out')
 const i=route.findIndex(([id])=>id==='estimate-e59d5a30899e53')
 const points=route.slice(i,i+5).map(r=>[...r[1]])
 const src='HAER TX-33 sheets 4–5 https://tile.loc.gov/storage-services/master/pnp/habshaer/tx/tx0700/tx0759/data/tx0759data.pdf . Ordinance index pp.28,47,158. BR-002, D35 routes 20 and 22.'
 const to=chain('Young',points[0],src,'Keep route 22 above the floodplain. Verify ramp stations on county plans.')
 to('North bend',points[2],[104033,48321,48307,47599,48690,62186,59083,115355,67795,68289,67364,68706],[points[1],proxy(48307)[0],proxy(48690).at(-1)],'Use the bus bend from Young. Later freeway crossings below are not turns. Check the 1946 approach plan.')
 to('River approach',points[3],[58790,48131,111672,111673,111671,48805,61555,59429,108399,111675,111676,111677,59430],[proxy(48805).at(-1),proxy(111675)[0]],'Preserve the elevated route across Industrial and the old channel. Check span positions on the pier plan.')
 to('Marsalis',points[4],[111674,48902,111678,61302],[proxy(48902).at(-1)],'Tie to the Marsalis draft. Verify the Zang fork and earth approach on pre-freeway photographs.')
 checkRouteEnds(proxy(104033)[0],proxy(61302).at(-1),36)
 checkTail([])
 checkSingleUse()
 checkProxyWidths(40,58)
 checkDraftSpan('Young','Marsalis',3)
 for(const s of segments){
  s.width=40
  s.basis='40 ft later pavement proxy within the 56 ft arch deck. Exclude flared ends. Two-way until 1973. Exact walks, grade and lighting uncertain.'
 }
}

function checkConstructionRange(first,last){
 const years=segments.flatMap(s=>s.ids.map(id=>city.pavement.find(p=>p.sb_id===id).cons_year)).filter(y=>y>0)
 assert.deepEqual([Math.min(...years),Math.max(...years)],[first,last],'Check earliest and latest selected construction dates')
}
if(slug==='gaston'){
 direction='Good at Pacific northeast to East Grand'
 checkRoadNames({'GASTON AVE':83})
 checkCorridor(['GASTON AVE'],['Gaston Avenue'])
 const src='1939 https://texashistory.unt.edu/ark:/67531/metapth806920/m1/1112/ . Compare 1930 https://texashistory.unt.edu/ark:/67531/metapth806919/m1/2217/ and 1956 https://texashistory.unt.edu/ark:/67531/metapth806926/m1/2975/ . D35, ordinance index pp.27,54,57,59,77,81.'
 const note='Use the later line for the address sequence, including one side at Oak and the through bend to Garland at Grand. Exclude parallel lanes and Fair Park links. Check both faces, historic crossing names and bends on pre-widening plans.'
 pavementRun('Good at Pacific',[
  ['Cantegral',84421,44584],['Texas',44574],['Liberty',44572],['Oak',44568,68910],['Hall',68915,68917,68918,45166],
  ['Washington',44535,85805,43850,44073,44068],['St Joseph',44519],['Hill',44133],['Haskell',44120],['Peak',42499,42500],
  ['Carroll',89371,42501,42461],['Moreland',30317],['Annex',30361],['Grigsby',30064],['Fitzhugh',29333],['Collett',30342],
  ['Munger',41689,41690,29826],['Dumas',41691,41692],['Dumont',29913],['Parkmont',29815,29633],['Beacon',29371],
  ['Huntley',29393],['Glendale',29611],['Lowell',29688],['Skillman',29527],['Ridgeway',29140],['Glasgow',29285],
  ['Lipscomb',29062],['Nesbitt',29251],['Paulus',29341],['La Vista',29229],['Abrams Parkway',28731,43229,44972,29023],
  ['Abrams Road',29077,28818],['Richmond',28692,28843],['Cambria',43866,43863],['Country Club west',43862,105525],
  ['Pearson',28697,89372],['Country Club east',28771,94331],['Brendenwood',43864,43865],['Pickens',28858],['Auburn',28868],
  ['West Shore',28978],['Loving',28691],['Connecticut',44268,105990],['Tucker',44274],['East Grand',29152,29338]
 ],src,note,false,[3702,-2850])
 checkRouteEnds([3702,-2850],[21792,-12319],1)
 checkConstructionRange(1951,1960)
 checkDraftSpan('Good at Pacific','East Grand',46)
 checkTail([29347,44282,63350,63358,68909,68911,68916,107107,119848])
 checkSingleUse()
 for(const s of segments)s.basis='Use the later 44 ft two-way section near Haskell as a proxy. Ignore split widths, median zeros and the wider Abrams approach. The 1918 width entry does not prove curb spacing. Parking, walks and grade unknown.'
}

if(slug==='beckley'){
 direction='Singleton south via Tenth to Overton'
 checkRoadNames({'N BECKLEY AVE':81,'S BECKLEY AVE':82})
 checkCorridor(['N BECKLEY AVE','S BECKLEY AVE'],['North Beckley Avenue','South Beckley Avenue'])
 const src='1937 https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1506/ . 1956 https://texashistory.unt.edu/ark:/67531/metapth806926/m1/1442/ . Singleton https://oakcliff.advocatemag.com/2011/07/backstory-august-nesting-ground/ . D35, ordinance index pp.26,28,34,47,75,78,105,109,112.'
 pavementRun('Singleton',[['West Dallas bend',87130,87578,111291,48412],
  ['West Main',48429],
  ['West Commerce',118097,115845],
  ['Yorktown',120484,115842,108562,48701],
  ['Comstock',47634],
  ['Della',60455,115839,115837,60458,60549,60550,111286,63614,88325],
  ['Oregon',60551],
  ['Morgan',48638],
  ['Julian',48904,89943],
  ['Greenbriar',48981,88326,48987],
  ['Tilden',48977,48781],
  ['Oakenwald',48960,84620],
  ['Colorado',49258],
  ['Madison',49331],
  ['Zang',49422,49425],
  ['Fifth',49179,49541,89942,49429],
  ['Sixth',88324,49473],
  ['Canty',48358],
  ['Neely',49825],
  ['Davis',49759],
  ['Seventh',50025],
  ['Eighth',89941,50267],
  ['Melba',89940,49985],
  ['Ninth',89939,50146],
  ['Tenth',50619,89938,108561]],src,'Reverse North Beckley from Singleton. Keep one arm through later divided approaches and pin Commerce to IN-141. Check the rail crossing, turnpike and Zang on pre-widening surveys.',true)
 pavementRun('Tenth',[['Sunset',50319,90975],
  ['Jefferson',59170,62416],
  ['Centre',50864],
  ['Twelfth east',94489,51084],
  ['Twelfth west',51096,50790,50916],
  ['Page',94491],
  ['Pembroke',116176,108716,60149,50996,120167,119571,51255],
  ['Yarmouth',51595],
  ['Suffolk',51447],
  ['Jerden',51429],
  ['Clarendon',51934],
  ['North Shore',51968,51573],
  ['Brookhaven',51848],
  ['Appian Way',52262],
  ['Whippoorwill',52193,104020],
  ['Crestwood east',52335],
  ['Crestwood west',52346],
  ['Iowa',65913,65914],
  ['Beckleywood',51723],
  ['Georgia',90976,52468],
  ['Louisiana east',52751],
  ['Louisiana west',90977,52800],
  ['Woodin east',52743],
  ['Woodin west',52718],
  ['Montana east',90978,52257],
  ['Montana west',52838],
  ['Illinois',52953,52462],
  ['Ohio west',90979,53079],
  ['Ohio east',52925],
  ['Guthrie',90980,53102],
  ['Elmore',90981,52956,52960,53289],
  ['Terrace',90982,52660],
  ['Hobson',90983,60686],
  ['Saner',61336],
  ['Mitscher',90984,53145],
  ['Brownlee',90985,53154],
  ['Halsey',91233,53571],
  ['McVey',91232,53419],
  ['Corning',53677],
  ['Penland',91234,53251],
  ['Kiest',91235,53865,53872],
  ['Holden',103649,60083,59789],
  ['Overton',54142,102488]],src,'Follow South Beckley through the Woodin bus turn. Treat later freeway crossings as locators and stop at Overton before the modern access stub. Check continuation on county sheets.')
 const commerce=JSON.parse(fs.readFileSync('atlas/commerce-model.json')).west.find(([x])=>x===-7311)
 assert(distance(segments[2].trace.at(-1),commerce)<4)
 segments[2].trace[segments[2].trace.length-1]=segments[3].trace[0]=commerce
 for(const [label,point] of [['Sixth',[-7097,8667]],['Seventh',[-7093.09,10432.077]],['Woodin east',[-7082,19923]]]){
  assert(distance(segments.find(s=>s.block.endsWith(' to '+label)).trace.at(-1),point)<4,'Review Beckley tie at '+label)
 }
 checkRouteEnds([-7982,-466],[-7121,27874],1)
 checkConstructionRange(1953,1995)
 checkDraftSpan('Singleton','Overton',68)
 checkSingleUse()
 checkTail([48208,48634,48719,48803,54300,60552,68357,84614,84615,84617,84619,84621,84623,84625,84627,87126,87127,103180,103647,103648,111283,111288,115834,115835,115838,115840,115841,118277,118878,120485])
 for(const s of segments){
  s.width=40
  s.basis='40 ft proxy from the later two-way road near Saner. Exclude directional widths, median zeros and widened approaches. Parking, walks, drainage and grade unknown.'
 }
}

function checkContinuousSpan(first,last,count){
 checkDraftSpan(first,last,count)
 checkSingleUse()
 assert.deepEqual(gaps,[],'Inspect mismatched street ends before treating the route as continuous')
}
if(slug==='abrams'){
 direction='Junius north through Lakewood to Northwest Highway'
 checkCorridor(['ABRAMS PKWY','ABRAMS RD'],['Abrams Parkway','Abrams Road'])
 const src='1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2938/ and /2939/. Compare https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1303/ and https://dallascityhall.com/departments/city-attorney/Articles/PDF/Article%20281.pdf#page=2 . D35 routes 19,23,30 and ordinance index pp.67–77.'
 const note='Use later pavement only to locate both faces. Check the pre-bypass curb plans and MKT crossing against the directory. Do not infer the opening dates of later cross streets.'
 pavementRun('Junius',[['La Vista',44285,87780,44277],['Gaston',44273],['Oram',110459],['Prospect',44172,110461]],src,note)
 const corner=proxy(110461).at(-1),next=proxy(28991)
 assert(distance(corner,next[0])<45)
 reach('richmond','Prospect to Richmond',[corner,...next.slice(1)],40,src,'Fit the western Parkway tip to Richmond instead of taking the later bypass. Verify this shift on the right-of-way plan.',[28991])
 pavementRun('Richmond',[
 ['Belmont',28778,92903],['Goliad',10382],['Lake Shore',10422],['Velasco',10217,92904,13189,92905],['Llano',13027,91289],
 ['Vickery',13030,91290,10193],['Vanderbilt',9796,91291,9995,91292,10000],['Marquita',9520,91293,91294,9658],['Monticello',9842,91295,91296],['Mercedes',91297,9589],['McCommas',9699,91298],['Bob O Link',9607,91299,91300,9664,91301],['Ellsworth',8988,91302,9323,91303],['Anita',91304,91305,9291,10852],['Winton',11076,91306,91307],['Mockingbird',8921,8969],['Trammel',8958,84597,8779,8840,8434,8625,8505,117585,8318],['Lovers',8369,91308,91309,8138,91311,91313,7661,8177,91317,7195,7922,91319],['Fisher',7573,7825,7691,7590,91325,7466,91328],['Northwest Highway',7495,7382,7270]
 ],src,note)
 checkContinuousSpan('Junius','Northwest Highway',25)
 for(const s of segments){
  s.width=40
  s.basis='40 ft estimate from the 1950 undivided Belmont section. Ignore median zeros, divided lanes and parking aisles. Grade, walks and access unknown.'
 }
}

function checkRegisteredSequence(entries){
 const streets=compileStreets(input).register.streets
 for(const [road,id,index,atStart=false] of entries){
  const side=atStart?'from':'to',end=atStart?0:-1
  const matches=streets.find(r=>r.id===road).segments.filter(s=>s[side]===id)
  assert.equal(matches.length,1,id)
  assert.deepEqual(matches[0].trace.at(end),segments[index].trace.at(end),road+' '+id)
 }
}
if(slug==='hawkins'){
 direction='Canton north to Ross with separate Pacific approaches'
 checkCorridor(['HAWKINS ST','N HAWKINS ST'],['North Hawkins Street'])
 const src='1936 https://texashistory.unt.edu/ark:/67531/metapth806921/m1/1621/ and 1961 https://texashistory.unt.edu/ark:/67531/metapth806907/m1/2414/ . D35 route 31, D301/8, D290/14, D405, D08 sheets 17–18, index pp.20,22,56,78.'
 const to=chain('Canton',[3462.65027544863,-1227.7402312586592],src,'Follow p46-hawkins and the corrected infill ties in place of the earlier unnamed diagonal. Check the factory corner and both faces on a freight plat.')
 to('Commerce',[3383,-1619],[])
 to('Main',[3296,-1887],[])
 to('Elm',[3223,-2146],[])
 to('Pacific south',[3245,-2530],[])
 checkContinuousSpan('Canton','Pacific south',4)
 const north=chain('Pacific north',[3174,-2539],src,'Retain trace-hawkins-north through Live Oak. Compare both faces on a pre-1951 paving plan and check the rail crossing separately.')
 north('Miranda',[3145,-2738],[41744,31927])
 north('Swiss',[3054,-2878],[31333])
 north('Florence',[2782,-3164],[31479])
 north('Live Oak',[2591,-3356],[31652])
 north('Bryan vicinity',[2181,-3716],[],[],'Join the two saved draft ties from the directory sequence. Check the missing block on the 1904 assessment plan.')
 north('San Jacinto',proxy(31528).at(-1),[86851,31528],[...proxy(86851),proxy(31528)[0]],'Carry the directory line through the isolated pavement. Check the alley and the ten-foot stub against the street deed.')
 north('Ross',proxy(31412).at(-1),[31520,31412],[proxy(31520).at(-1)])
 checkRegisteredSequence([['RD-002','IN-147',0],['RD-001','IN-072',1],['RD-003','IN-091',2],['RD-007','IN-215',3],['RD-007','IN-224',4,true]])
 checkSharedCorner('liveoak','Pearl to Hawkins',[2591,-3356])
 checkSharedCorner('bryan','Leonard to Hawkins vicinity',[2181,-3716])
 checkDraftSpan('Canton','Ross',11)
 checkTail([])
 checkSingleUse()
 for(const s of segments){
  s.width=30
  s.basis='30 ft proxy from 1951 pavement near Swiss. Neither the ten-foot stub nor the later freeway is a period cross section. Walks, grade, access and parking unknown.'
 }
}

function checkProjectedEnd(other,block,a,b){
 const host=JSON.parse(fs.readFileSync('atlas/drafts/'+other+'-draft.json')).segments.find(s=>s.section.block===block)
 const p=segments.at(-1).trace.at(-1)
 checkInteriorPoint(host.trace,p)
 assert(distance(a,b)>0&&distance(b,p)>0)
 assert(Math.abs(distance(a,b)+distance(b,p)-distance(a,p))<1e-6,'Check projected end in travel order')
}
if(slug==='preston'){
 direction='Beaumont northwest to Live Oak'
 checkCorridor(['N CESAR CHAVEZ BLVD','S CESAR CHAVEZ BLVD'],['North César Chávez Boulevard','South César Chávez Boulevard'])
 const src='1942–43 https://texashistory.unt.edu/ark:/67531/metapth806914/m1/1291/ . 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1673/ . https://citysecretary2.dallascityhall.com/resolutions/2013/05-22-13/13-0907.PDF#page=20 . D290/14, D301/8, D35 and ordinance index pp.25,31,46,54,57.'
 const start=[4808,1313]
 assert(input.network.roads.some(r=>r[0]==='BEAUMONT ST'&&distance(r[5].at(-1),start)<1))
 const to=chain('Beaumont',start,src,'Use the registered crossing sequence. Later Dallas widths describe individual carriageways only. Check both faces with pre-expressway plans.')
 to('Gano vicinity',[4540,982],[],[],'Project Gano from 3758,1764 at the local diagonal to the Taylor–Beaumont chord. Check the last house at 1716 and the South Central junction on a property plat.')
 to('Taylor',proxy(44712).at(-1),[],[],'Estimate the lost run across Gibson, Paris and St Louis from address order. Leave their stations unknown. Check the expressway takings. Exclude ramps and the Preston Court branch.')
 to('Marilla',proxy(44712)[0],[44712])
 to('Canton',proxy(67666)[0],[43693,83248,107239,43690,45059,67666],[proxy(43690)[0]],'Use the later west arm for direction. Check the Cadiz intersection and street market frontage before setting a station.')
 to('Young',[2861.273,-1199.81],[68007,107237])
 to('Jackson',[2732,-1384],[88552,68009])
 to('Commerce',[2697,-1450],[44807])
 to('Main',[2622,-1718],[116184,116185])
 to('Elm',[2557,-1980],[115853,115852])
 to('Pacific',[2486,-2279],[115854])
 to('Live Oak',[2296.547929542576,-3076.8333671376017],[],[],'Project trace-preston-north to the saved Live Oak line. The heading and assessment index support the reach. Check Cora and any offset on a rail plat.')
 checkContinuousSpan('Beaumont','Live Oak',11)
 checkRegisteredSequence([['RD-006','IN-198',4],['RD-004','IN-167',5],['RD-002','IN-146',6],['RD-001','IN-071',7],['RD-003','IN-090',8],['RD-007','IN-213',9]])
 checkProjectedEnd('liveoak','Pearl to Hawkins',[2557,-1980],[2486,-2279])
 for(const s of segments){
  s.width=36
  s.basis='36 ft provisional width borrowed from the adjoining Jackson block. Exclude modern one-way readings and freeway structures. Grade, walks, curb access and parking unknown.'
 }
}

function checkPavementTransfer(a,b,min,max){
 const ft=distance(proxy(a).at(-1),proxy(b)[0])
 assert(ft>=min&&ft<=max,'Review the transfer between '+a+' and '+b+' at '+ft+' ft')
}
if(slug==='sixth'){
 checkPavementTransfer(60809,49569,305,307)
 direction='Cedar Hill east through Beckley toward North Denley'
 checkCorridor(['E 6TH ST','W 6TH ST'],['East 6th Street','West 6th Street'])
 const src='1944â€“45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1441/ . Compare 1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1341/ and D35 routes 20 and 22.'
 const note='Later pavement locates the two faces. Check lots and curbs against Oak Cliff plats. Do not carry the western line beyond Cedar Hill without a Van Buren tie.'
 pavementRun('Cedar Hill',[['Woodlawn',88823,49609],['Haines',49606,88824],['Bishop',88825,48568],['Madison',88826,49484],['Elsbeth',88827,49481],['Zang',49479],['Beckley',49477,49475]],src,note,true)
 pavementRun('Beckley',[['Crawford',49472],['Patton',49590],['Denver',49588],['Lake Cliff',49444],['Starr',49439],['Lansing',49438,58146],['Marsalis',58147],['Lancaster',89230,49587],['Ewing',87981,49585],['Jefferson',87980,59421]],src,note)
 const stub=proxy(49569)
 reach('eads','Jefferson to Eads',[segments.at(-1).trace.at(-1),...proxy(61883).slice(1),...proxy(60809).slice(1),...stub],30,src,'921 and 1003â€“1029 bracket Fleming. Estimate the lost line between stubs. Check Weaver and the substation lot before cutting.',[61883,60809,49569])
 reach('denley','Eads to Denley vicinity',[stub.at(-1),feet([-96.8055075,32.753814])],30,src,'Project the heading to the North Denley centerline. Check access past 1102 on subdivision plans.',[])
 checkContinuousSpan('Cedar Hill','Denley vicinity',19)
 checkTail([84594,84595,84596])
 for(const s of segments){
  s.width=30
  s.basis='Typical 30 ft west blocks as proxy. East pavement varies. Zero median values do not measure a street. Walks, grade and access unknown.'
 }
}


function checkSharedTrace(other,first,count){
 const adjacent=JSON.parse(fs.readFileSync('atlas/drafts/'+other+'-draft.json')).segments
 assert.equal(segments.length,count)
 for(const [i,s] of segments.entries()){
  const peer=adjacent[first+i]
  assert.equal(s.block,peer.section.block)
  assert.deepEqual(s.trace.map(p=>[...p]),peer.trace,other+' shared alignment at '+s.block)
 }
}
if(slug==='abramsparkway'){
 direction='Junius north to Prospect along old Abrams Road'
 checkCorridor(['ABRAMS PKWY','ABRAMS RD'],['Abrams Parkway','Abrams Road'])
 const src='Dallas Article 281 p.2 https://dallascityhall.com/departments/city-attorney/Articles/PDF/Article%20281.pdf#page=2 and 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2939/ . Ordinance index pp.71,75,77. Compare D35 with D80.'
 const note='Use only the shared old road. The western arm locates both faces provisionally. Exclude parallel parking circulation, bypass and through road north of Prospect. Verify the fork against the acquisition plat.'
 checkPavementTransfer(87780,44277,0,0)
 checkPavementTransfer(44273,110459,0,0)
 pavementRun('Junius',[['La Vista',44285,87780,44277],['Gaston',44273],['Oram',110459],['Prospect',44172,110461]],src,note)
 checkContinuousSpan('Junius','Prospect',4)
 checkSharedTrace('abrams',0,4)
 for(const s of segments){
  s.width=40
  s.basis='Same 40 ft proxy as Abrams Road from the 1950 Belmont block. Modern 24 ft arms are separate. Walks, parking, grade and access uncertain.'
 }
}

function checkPavingBoundary(index,before,after){
 const year=id=>city.pavement.find(p=>p.sb_id===id).cons_year
 assert.equal(year(segments[index-1].ids.at(-1)),before)
 for(const s of segments.slice(index)){
  assert(s.ids.length,s.block)
  for(const id of s.ids)assert.equal(year(id),after,s.block+' pavement '+id)
 }
}
if(slug==='ross'){
 direction='Houston northeast through downtown and east to Live Oak'
 checkCorridor(['ROSS AVE'],['Ross Avenue'])
 const src='trace-ross, D290/8, D301, D457, D104 blocks 35–37, 50–52, 54–57 and 87–88. D35 routes 24 and 34. Ordinance index pp.26,48,52,56–62,75,77,82. Compare https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1597/ and https://texashistory.unt.edu/ark:/67531/metapth806926/m1/3166/'
 const to=chain('Houston',[-2697,-1265],src,'Follow trace-ross through the Lamar bend and triangular junction. Check both faces on D301 before adopting the 1994 split or the later Griffin works.')
 to('Jefferson',[-2414,-1339],[59076,47828])
 to('Market',[-2130,-1415],[46986])
 to('Austin',[-1880.084,-1497.571],[47254,109817],[[-1920,-1455]])
 to('Lamar',[-1676,-1565],[47839])
 to('Griffin vicinity',[-1317,-1916],[47711,47206,47753,47035])
 to('Field',[-836,-2397],[85626,47733,62446])
 to('Freeman vicinity',[-519,-2709],[62447,85627])
 to('Ervay at Akard',[-362,-2866],[62755])
 to('St Paul',[-122,-3097],[47116,85625])
 to('Harwood',[173,-3389],[47461])
 to('Olive',[446,-3665],[47279])
 to('Pearl',[619,-3839],[47185,47363])
 to('Crockett',[813,-4028],[46921])
 to('Leonard',[1090,-4300],[31564])
 to('Hawkins',[1381.839,-4592.083],[31521,31410],[],'Use the Hawkins endpoint within four feet of the trace. Verify the corner on the crossing plat.')
 to('Routh',proxy(31468).at(-1),[31468])
 to('Central tracks vicinity',[2111,-5315],[41545,109818,30674,30963],[],'Project through the later expressway. Check the H&TC crossing agreement for the exact grade and track center.')
 to('Liberty',proxy(45254).at(-1),[45253,45254],[],'Interpolate the rail approach. Omit the modern ramp system and check both faces on acquisition plans.')
 const note='Use the 1943 pavement record as an alignment proxy. Confirm cross street names and both faces on assessment maps. D35 supports service west of Henderson.'
 pavementRun('Liberty',[['Pavillion',44117],['Hall',44501],['McCoy',44375,112313],['Villars',44363],['Washington',44358,85624],['Caddo',30511],['Haskell',41160,117716,41161],['Ripley',29879],['Peak',30348],['Ashby',30261],['Carroll',30056],['Annex',30106],['Grigsby',29786],['Prairie',29931],['Fitzhugh',29626,29619,29779],['Bennett',29584,94342],['Garrett',29610],['Moser',29299,28657],['Henderson',29510],['Summit',29473,28719],['Greenville',29110]],src,note)
 const change=segments.length
 checkPavementTransfer(29110,29257,0,0)
 const east='Use the 1955 sequence and later subdivision labels for orientation. Dallas gives 1947 without a month. Check the paving contract, both faces and the southern Live Oak tie before adopting a fork.'
 pavementRun('Greenville',[['Hope',29257],['Matilda',65442,65443],['Mary',29252],['Hubert',116164,29247],['Zoe vicinity',116165],['Live Oak',41822,41823,29238]],src,east)
 for(const [i,other,block,p] of [[2,'austin','Pacific to Ross',[-1880.084,-1497.571]],[7,'ervay','Pacific to Ross',[-362,-2866]],[14,'hawkins','San Jacinto to Ross',[1381.839,-4592.083]],[24,'haskell','Roseland to Ross',[4920,-8111]],[40,'matilda','Hudson to Ross',[9605,-12205]],[44,'liveoak','Glendale to Ross',[11443.771,-12231.243]]]){
  assert(distance(segments[i].trace.at(-1),p)<5,block)
  segments[i].trace[segments[i].trace.length-1]=p
  if(segments[i+1]){
   assert(distance(segments[i+1].trace[0],p)<5,block)
   segments[i+1].trace[0]=p
  }
  checkSharedCorner(other,block,p)
 }
 checkContinuousSpan('Houston','Live Oak',45)
 checkTail([47439,47837,67708,67711,67778,109816,31195,108706,108707,108708,108709,108710,108711,44514,44510,44132,44131,68412,45409].sort((a,b)=>a-b))
 checkPavingBoundary(change,1943,1947)
 for(const [i,s] of segments.entries()){
  s.width=i<4?44:i<change?56:40
  s.basis=(i<4?'Combined 1994 arms as a scale estimate.':i<change?'1943 Hall area pavement proxy.':'1947 undivided pavement proxy, month uncertain.')+' Grade, parking, walks and access unknown.'
 }
}

function checkSurveyNames(names,ways,missing=[]){
 const roads=new Set(city.city.map(r=>r.SEGMENT_ID))
 assert.deepEqual(city.pavement.filter(p=>!roads.has(p.Dalroads_ID)).map(p=>p.sb_id).sort((a,b)=>a-b),missing)
 assert.deepEqual([...new Set(city.pavement.map(p=>p.name))].sort(),names)
 assert.deepEqual([...new Set(osm.ways.map(w=>w.tags.name))].sort(),ways)
}
if(slug==='maple'){
 direction='McKinney northwest toward Mockingbird'
 checkSurveyNames(['MAPLE AVE'],['Maple Avenue','Maple Street'],[44424,44425,44844])
 const src='1936 guide https://texashistory.unt.edu/ark:/67531/metapth806921/m1/1672/ and /1673/. Compare https://texashistory.unt.edu/ark:/67531/metapth806907/m1/2514/ . D35 routes 26 and 29. Ordinance index pp.28–30,53,65,77–79.'
 const rows=[['Mahon',111977,64039,64040],['Cedar Springs',46929,109630,111982],['Randall',46567,46409],['Wolf',46758],['Carlisle',46576],['Kittrell',46746],['Turtle Creek',61034,46646,109631],['Hood',84807,46532],['Welborn',61016,46472],['Oak Lawn',45862],['Shelby',46444],['Reagan',46342,46141],['Throckmorton',46337],['Knight',60363,61248],['Douglas',61251,61250,61249],['Vagas',46239],['Wycliff',60324,62623],['Hondo',45811],['Arroyo',46127],['Lucas',67687],['Hawthorne',67689],['Kings',45948,45933],['Clara',45899],['Maple Springs',45573],['Amelia',45524],['Denton Drive Cut Off',45609,85515,45611,45601,85514,45632,21516],['Butler',21479,21481],['Inwood',85513,21277,21317],['Stutz',21456,83087],['Kimsey',21115],['Bomar',26941,85541,26942],['Manor Way',21015,103937,21203],['Fielder',85542,24465],['Mockingbird',21168,21157]]
 pavementRun('McKinney',rows,src,'Use the modern corridor and a single arm at Knight. Later splits and street labels are provisional. Check both faces on assessment plats and the Katy grade on bridge plans. Resolve the 6926 address before extending beyond Mockingbird.')
 checkContinuousSpan('McKinney','Mockingbird',34)
 checkTail([111979,87662,62613,58806,45878,60964,44424,44844,44425,115742,21172,90837,21140,90838].sort((a,b)=>a-b))
 for(const s of segments){
  s.width=40
  s.basis='Use the 40 ft scale of the 1940 Wolf block throughout. Verify on paving sheets. Access, walks and grade unknown.'
 }
}

function checkSplitNumbering(at,first,last){
 const name=id=>city.pavement.find(p=>p.sb_id===id).name
 for(const [i,s] of segments.entries())for(const id of s.ids)
  assert.equal(name(id),i<at?first:last,s.block+' directional record '+id)
}
if(slug==='peak'){
 direction='South Haskell northwest through Main toward Belmont'
 checkSurveyNames(['N PEAK ST','S PEAK ST'],['North Peak Street','South Peak Street'])
 const src='1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3180/ . Capitol reverse listing https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1330/ . D35 routes 24 and 27, restore-ec159d1f568344, ordinance index pp.19,23,27,34–36,47,50,59–62,71–72,190.'
 const south='Follow the directory sequence through later road works. Check the 1950 fork at Parry and both faces at the freeway on preconstruction plans.'
 const to=chain('Haskell',[11353,-2270],src,south)
 to('Fletcher',proxy(31729)[0],[31729])
 to('Parry',[11099,-2849],[42502,31744],[proxy(42502)[0]])
 const rows=[['Garland',31714],['Ash',31329],['Terry',31328,31135,31484],['Santa Fe',30973],['Willow',106426,31477],['East Side',88605,44551],['Main',45091,41931]]
 pavementRun('Parry',rows,src,south,true,[11099,-2849])
 const change=segments.length
 const north='Approximate the pre-Lemmon line. Check both faces on assessment plats and the 1947 work near Swiss on acceptance sheets.'
 pavementRun('Main',[['Elm',43859],['Victor',85577,31106],['Worth',65786,65787],['Junius',30957],['Trellis',30816],['Gaston',30813],['Swiss',42080,42081],['Sycamore',30637],['Live Oak',92516,30513],['Hoover',30531],['Bryan',30287],['Scurry',30413],['San Jacinto',30399,92517],['Ross',30072,92518],['Roseland',92519,30262],['Munger',30169,92520],['Delano',30110],['Lafayette',41675,120123,41676],['Cabell',92521,30035]],src,north)
 const cabell=[4221.195,-9739.346]
 assert(distance(segments.at(-1).trace.at(-1),cabell)<36)
 segments.at(-1).trace[segments.at(-1).trace.length-1]=cabell
 chain('Cabell',cabell,src,'Hold the restored bus crossing instead of the two later split tips. Check the corner on the Lemmon plans.')('Deere',proxy(29311).at(-1),[29806,95591,29311])
 const end=chain('Deere',segments.at(-1).trace.at(-1),src,'Restore the D35 route 24 crossing before the 1965 assessment. Compare both faces and the outer end with the original Belmont plat.')
 end('Capitol',[3473,-10476],[])
 end('Belmont vicinity',[3093.496,-10965.768],[29838,29691])
 for(const [i,p] of [[change,[9447,-4525]],[change+1,[9186,-4797]],[change+11,[6265,-7763]]]){
  assert(distance(segments[i].trace[0],p)<5)
  segments[i-1].trace[segments[i-1].trace.length-1]=segments[i].trace[0]=p
 }
 checkSplitNumbering(change,'S PEAK ST','N PEAK ST')
 checkContinuousSpan('Haskell','Belmont vicinity',31)
 checkTail([29316,29702,42503,42504])
 for(const [i,s] of segments.entries()){
  s.width=i<change?30:i<change+14?40:36
  s.basis='Scale from later South Peak pavement or the 1929 Ross approaches. No confirmed grade, walks or access.'
 }
}

function checkCrossingControl(id,p){
 const line=proxy(id)
 const d=distance(line[0],line.at(-1))
 assert(Math.abs(distance(line[0],p)+distance(p,line.at(-1))-d)<1,'Check crossing alignment '+id)
 assert(distance(p,line[0])>1&&distance(p,line.at(-1))>1,'Expected an interior corner')
}
if(slug==='henderson'){
 direction='Beeman northwest to Junius, then Greenville toward the H&TC'
 checkSurveyNames(['N HENDERSON AVE','S HENDERSON AVE'],['North Henderson Avenue','South Henderson Avenue'])
 const src='1936 https://texashistory.unt.edu/ark:/67531/metapth806921/m1/1623/ and 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1447/ . Compare 1961 https://texashistory.unt.edu/ark:/67531/metapth806907/m1/2418/ . D35 routes 24 and 34. Ordinance index pp.19,23–26,43–44,48–49,54,78,113.'
 const south='Use the directory order. Check the rail grade and both faces on Sanborn sheets. Exclude Reynolds beyond Beeman.'
 pavementRun('Beeman',[['Jerome',45500],['Kinmore',31493,90093],['Winslow',31396],['Oleander',31284,85815]],src,south,true)
 const cross=chain('Oleander',segments.at(-1).trace.at(-1),src,'Follow the 1961 Philip and East Grand sequence through the modern freeway cut. Check both faces against acquisition plans. The middle control comes from restore-502845f2e1f510.')
 cross('East Grand vicinity',[14872,-5085],[31120])
 cross('Gurley',[14555,-5326],[])
 pavementRun('Gurley',[['Parry',41837,88589,88588,44920],['Lindsley',88587,30905],['Garland',88586,30822],['Ash',88585,30663],['Terry',88584,30249],['Santa Fe',88583,30245],['Alton',30623,30612,30607],['East Side',88580,88579,30485,30366],['Columbia',88582,88581,30309]],src,south,true,[14555,-5326])
 const change=segments.length
 pavementRun('Columbia',[['Reiger',43681,43679,88348],['Victor',43676,88349,44383],['Tremont east',44381,88350],['Tremont west',44378],['Worth',44376,88351,44030],['Junius',44028,88352,44352]],src,'Follow east-henderson through the two Tremont corners. Check both faces on addition plats. The 1966 works may have shifted the roadway.')
 const restart=segments.length
 assert(distance(segments.at(-1).trace.at(-1),[10909,-9087])<5)
 segments.at(-1).trace[segments.at(-1).trace.length-1]=[10909,-9087]
 pavementRun('Greenville',[['Bryan Parkway',44319],['Ross',44315,44307],['Rowena',44186],['Lewis',44301],['Monarch',92514,44299],['McMillan',44287],['Fuqua',44788,92515,44789],['Glencoe',44877,44878],['Capitol',106755,44215],['Belmont',98078,44175,98079],['Manett',44161,98080,43867],['Mission',43861,13440],['Bonita',13716],['Homer',13715,13714],['Alcott',13713,95543,95544],['Richard',13711],['Milam',13710,95545,95546],['Willis',13709],['Miller',13708,98081]],src,'Follow the 1925 inventory line. Compare bus turns with both faces on paving sheets and exclude the later Central ramps.',false,[9106,-10936])
 chain('Miller',segments.at(-1).trace.at(-1),src,'Project to the rail corridor between the 1995 approaches. Check the H&TC plat before carrying the street to Knox.')('Railroad vicinity',[4222,-16175],[13878,98082,13652,13867])
 checkCrossingControl(43681,[12355,-7595])
 for(const [i,p] of [[7,[14291,-5599]],[8,[14049,-5850]],[change,[12355,-7595]],[18,[11462.889,-8512.727]],[19,[11392.103,-8584.99]],[restart+1,[9011,-11029]]]){
  assert(distance(segments[i].trace[0],p)<(i===change?25:5),segments[i].block)
  segments[i-1].trace[segments[i-1].trace.length-1]=segments[i].trace[0]=p
 }

 checkSplitNumbering(change,'S HENDERSON AVE','N HENDERSON AVE')
 checkDraftSpan('Beeman','Railroad vicinity',41)
 checkSingleUse()
 checkTail([13647,13648,13875,13877,84785,84786])
 for(const [i,s] of segments.entries()){
  s.width=i<12?24:i<restart?28:i<restart+2?30:36
  s.basis='Scale from the 1925 Terry, Columbia and Ross approaches. Walks, grade and access unknown.'
 }
}

function checkTargetYear(ids){
 const used=new Set(segments.flatMap(s=>s.ids))
 assert.deepEqual(city.pavement.filter(p=>used.has(p.sb_id)&&p.cons_year===1947).map(p=>p.sb_id).sort((a,b)=>a-b),ids,'Check the month of each target-year paving record')
}
if(slug==='skillman'){
 direction='Junius north to Penrose'
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1341/ and 1944-45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3220/ . D35 routes 20 and 22. Ordinance index pp.37,40,75.'
 const rows=[['Gaston',29298,85954],['Swiss',64065,88693,64068],['Bryan Parkway',64069,88694],['Live Oak',88695,29258],['Lewis',29340],['La Vista',41636,41637],['Oram',28799],['Prospect',29021,95530,95533,28659],['Richmond',29000,95534,95535,28678],['Belmont',28846,98694,98695],['Goliad',10231,98696,98697,10579],['Lakeshore',10521],['Palo Pinto',10226,95536,95537,10452],['Velasco',98698,98699,10370,10354],['Llano',9873,98700],['Vickery',10012,95540],['Goodwin',9982,95542],['Vanderbilt',10092,92602],['Marquita',9783,92603],['Monticello',9890,92604],['Mercedes',9508,92606],['Morningside',9748,92605],['McCommas',9606,92607],['Revere',95553,9670],['Martel',9398,92608],['Penrose',9475,92609]]
 pavementRun('Junius',rows,src,'Follow the guide through former Lindbergh. Treat later intersections as locators. Check both faces against plats, especially the Swiss crossing and 1947 Lewis to Oram work. Verify access beyond Penrose on a dated aerial.')
 checkContinuousSpan('Junius','Penrose',26)
 checkTargetYear([28799,41636,41637])
 checkVertex('gaston','skillman',segments[0].trace.at(-1))
 checkVertex('bryan','skillman',segments[2].trace.at(-1),41)
 checkVertex('liveoak','skillman',segments[3].trace.at(-1))
 for(const s of segments){
  s.width=26
  s.basis='Use the 1925 Bryan Parkway approach as a local analogue. The 50 ft readings farther north may include later work. Walks and flow unknown.'
 }
}

function checkDisplacedPair(ids,point,low,high){
 const offsets=ids.map(id=>distance(proxy(id)[0],point))
 assert.equal(ids.length,2)
 assert.notEqual(ids[0],ids[1])
 assert(offsets.every(d=>d>low&&d<high),'Recheck the distance to each modern arm: '+offsets)
}
if(slug==='griffin'){
 direction='Elm northwest toward the Katy freight yard'
 checkSurveyNames(['GRIFFIN ST','N GRIFFIN ST','S GRIFFIN ST'],['North Griffin Street','South Griffin Street'])
 const src='1937 https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1611/ and 1938 https://texashistory.unt.edu/ark:/67531/metapth806911/m1/1760/ . Ordinance index pp.31,36,46,64,77,156,195. D35 routes 26 and 27. D290 sheet 8 and D301.'
 const first=segments[0]
 assert.equal(first.id,'dt-griffin-elm-pacific')
 assert.deepEqual(first.ties.sort(),['IN-042','IN-205'])
 assert.deepEqual(first.grid,[])
 Object.assign(first,{block:'Elm to Pacific',width:44,ids:[]})
 history[0].note+=' '+src+' Exclude both later arms west of this line and the south extension.'
 checkDisplacedPair([47555,47559],first.trace[0],160,230)
 const north=input.names.find(x=>x.id==='trace-griffin-north').points
 const ross=[-1317,-1916]
 checkVertex('ross','griffin-vicinity',ross)
 checkVertex('mckinney','griffin',north[3])
 const to=chain('Pacific',first.trace.at(-1),src,'Approximate the freight block corners in directory order along the approach to Ross. Check the Times Herald abandonment plat for both faces and the bus turn.')
 to('Camp vicinity',[-1040,-1550],[])
 to('Patterson vicinity',[-1165,-1720],[])
 to('Ross',ross,[])
 const along=chain('Ross',ross,src,'Fit the unnamed trace-griffin-north to the Hord and Corbin corners and McKinney draft. The route 26 fit bends toward Field instead. Check both faces and spur rights against Katy plans.')
 ;['Hord','Corbin','Caruth vicinity','McKinney','Broom approach'].forEach((label,i)=>along(label,north[i],[]))
 checkContinuousSpan('Elm','Broom approach',9)
 checkTargetYear([])
 for(const s of segments)s.basis='44 ft analogue from the route 26 Griffin fit link-38. Verify curbs and walks on plats. Rail access and traffic direction unknown.'
}

if(slug==='saner'){
 direction='Beckley east to Lancaster'
 checkSurveyNames(['E SANER AVE','W SANER AVE'],['East Saner Avenue','West Saner Avenue'])
 const src='1944-45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1431/ and 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1607/ . Ordinance index pp.45,67,75,78. D35 routes 20 and 22.'
 const note='Follow the guide on later pavement. Check both faces on pre-1961 plans. Keep West Saner and the Crest stub outside these limits. Verify the west opening from subdivision acceptances.'
 const west=[['Seevers',90731,61335],['Ramsey',91183,61333],['Alabama',91184,61331],['Arizona',91185,61329],['Michigan',91186,61327],['Alaska',91749,61325],['Marsalis',91750,62525]]
 pavementRun('Beckley',west,src,note)
 const turn=[-4565,23442]
 checkVertex('beckley','saner',segments[0].trace[0])
 checkVertex('marsalis','saner',turn)
 checkDisplacedPair([62526,91751],turn,2,42)
 const approach=segments.at(-1).trace
 assert.deepEqual(approach.at(-1),proxy(62526)[0])
 assert(distance(approach.at(-1),turn)<5)
 approach[approach.length-1]=turn
 const east=[['Maryland',62526,91751,61323],['Idaho',91752,61322],['Ewing',64316,64317,118755],['Harlandale',91753,61899],['Fernwood',91755,61897],['Britton',91754,61893],['Denley',91756,52876],['Lancaster',91758,61890]]
 pavementRun('Marsalis',east,src,note,false,turn)
 checkVertex('lancaster','saner',segments.at(-1).trace.at(-1))
 history[6].note+=' Fit the bus turn to the Marsalis draft within five feet of the west approach.'
 history[7].note+=' Start at the same corner. The zero width records a divider.'
 history[9].note+=' Texas Electric crossed within this block. Frio is a modern locator only. Check track position, grade and protection on the railway valuation sheet.'
 checkContinuousSpan('Beckley','Lancaster',15)
 checkTargetYear([])
 const used=new Set(segments.flatMap(s=>s.ids))
 assert.deepEqual(city.pavement.filter(p=>used.has(p.sb_id)&&p.width_ft===0).map(p=>p.sb_id),[62526])
 assert.deepEqual([...new Set(city.pavement.filter(p=>used.has(p.sb_id)&&p.width_ft).map(p=>p.cons_year))],[1961])
 for(const s of segments){
  s.width=26
  s.basis='Use the narrower Denley to Lancaster pavement as a local analogue. The later 40 and 42 ft widths may reflect widening. Period walks, flow and parking unknown.'
 }
}


function checkNarrowReadings(expected){
 const selected=new Set(segments.flatMap(s=>s.ids))
 const narrow=city.pavement.filter(p=>selected.has(p.sb_id)&&p.width_ft>0&&p.width_ft<10)
 assert.deepEqual(narrow.map(p=>[p.sb_id,p.width_ft]).sort((a,b)=>a[0]-b[0]),expected,'Review narrow positive readings before setting carriageway widths')
}
if(slug==='bryanparkway'){
 direction='Henderson east and northeast to La Vista, then north to Oram'
 const src='1930 https://texashistory.unt.edu/ark:/67531/metapth806919/m1/2135/ and 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1154/ . 1955 metapth806917/m1/1192/ at 6326. D35 routes 20 and 22. Ordinance index pp.24,37,48.'
 const note='Follow Dallas corners. Verify both faces and 5300 start with the plat. Compare the 1947 work with March paving acceptances. Retain the surveyed Skillman crossing about 40 ft beyond the bus fit.'
 pavementRun('Henderson',[['Greenville',44317],['Madrigal',41826],['Matilda',41827],['Hubert',41824,41825],['Live Oak',29670],['Beacon',91460,29666],['Glendale',44312],['Skillman',29193],['La Vista west',65822,65823]],src,note)
 pavementRun('La Vista east',[['Oram',93375,28792]],src,'Use the Linden to Oram assessment and the 6414–6417 listings. Verify the offset and north end with acceptance plans.')
 checkDraftSpan('Henderson','Oram',10)
 checkSingleUse()
 checkVertex('bryan','skillman',segments[7].trace.at(-1),41)
 checkTargetYear([29193,29666,29670,41824,41825,41826,41827,44312,44317,91460])
 checkNarrowReadings([[65823,4]])
 for(const [i,s] of segments.entries()){
  s.width=i<8?26:24
  s.basis='Use typical nearby pavement, excluding the anomalous four feet at 6300 and wider 36 ft sections pending plans. Walks, grades and flow unknown.'
 }
}

function checkSurveyCorner(id,next,corner,maxFt){
 const a=proxy(id).at(-1)
 assert.deepEqual(a,proxy(next)[0])
 assert(distance(a,corner)<=maxFt,'Check the surveyed intersection before adopting a transit tie')
}
if(slug==='lemmon'){
 direction='Central northwest to Northwest Highway and the Webb Chapel fork'
 checkSurveyNames(['LEMMON AVE','LEMMON AVE E','WEBB CHAPEL RD'],['Lemmon Avenue','Lemmon Avenue East'],[16694,16776,16817,16822,16826,25635,108831,108832,108833,108834,108835,108837,113611,113612])
 const src='1934–35 https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1809/ and 1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1233/ . Crown Hill 1956 https://texashistory.unt.edu/ark:/67531/metapth806926/m1/3479/ . Ordinance index pp.27,38,42,65,110,118,122,158,190. D35 bus 28.'
 const note='Use the southbound survey in increasing address order. Exclude the later East bypass, Haskell connection and parallel lanes. Check both faces against pre-widening plats. Modern names locate sections only.'
 const rows=[['Howell',44203,30037],['Oak Grove',29962,89599],['Noble',46368],['McKinney',46358],['Cole south',89600,46077],['Cole north',46299],['Travis',45877],['Turtle Creek',46233,46185,106700,109617],['Welborn',46030,46043,46119],['Oak Lawn',45999,89601],['Reagan',45769,45976],['Throckmorton',45931],['Knight',45767],['Douglas',45676],['Wycliff',45593],['Herschel',45518],['Prescott',24223],['Hawthorne',23965],['Cotton Belt vicinity',23956,24913,24914,23955],['Kings',84854,21387,103924,23945],['Westside',21403],['Mahanna',82792,86264,82365],['Wheeler',21334,21113],['Cedarplaza',21084],['Miles',21215],['Hudnall',21014],['Dorothy',21771],['South Versailles',21850],['Hedgerow',21162],['North Versailles',21189],['Inwood',86273,86272,86269,21077],['Atwell',24462,22201,22202,86276,22041],['Haggar',22037,22038],['Manor',22033,22034],['Mockingbird',22030,22031],['Tyree',20831,20821],['Savage',20768],['Airdrome',20691,20676],['University',20635,20663,20525,97782,97783],['Bluffview',20456,97787,97790,97789,87198],['Lovers',20461,21856,103928,103926,21857],['Crest Haven',20296,103930],['George Coker',103932,20180],['Capps',103934,20171],['Shorecrest',21634,103936,109619,20116,109620],['Northwest Highway',109621,19685,23413,23840,115690,23774,24410]]
 pavementRun('Central vicinity',rows,src,note)
 checkSurveyCorner(46077,46299,[156,-10577],3)
 checkSurveyCorner(46299,45877,[-13,-10747],4)
 for(const [i,p] of [[4,[156,-10577]],[5,[-13,-10747]]]){
  const a=segments[i].trace
  a[a.length-1]=segments[i+1].trace[0]=p
 }
 history[5].note+=' Fit the Cole transfer to both streetcar turns, within four feet of the survey.'
 history[18].note+=' Replace the tollway with the Cotton Belt crossing only after checking rail grade.'
 history[40].note+=' Check the lost Midway tie and Love Field entrance on airport plans.'
 pavementRun('Northwest Highway west',[['El Centro',23780,110068,24214,19409],['Almazan',19990],['Larga',19773,22494,110071,28209],['Crown Hill',113613,28225],['Storey',84478],['Webb Chapel fork',24812,24679]],src,'Follow the later Webb Chapel Road survey to the 9718 cemetery frontage. The 1941 guide places stables beyond the turn. Verify the northern name boundary on county maps.')
 checkDraftSpan('Central vicinity','Webb Chapel fork',52)
 checkSingleUse()
 checkNarrowReadings([])
 checkTargetYear([])
 for(const s of segments){
  s.width=40
  s.basis='Use the Howell approach as a temporary width. Later divided arms and zero-width median records do not establish old widths, walks or flow.'
 }
}

function checkRoadSeam(id,first,last){
 const r=city.city.find(p=>p.SEGMENT_ID===id)
 const line=r.geometry.map(p=>feet(p).map(x=>+x.toFixed(3)))
 assert.deepEqual(line[0],first,'Check the municipality boundary at '+id)
 assert.deepEqual(line.at(-1),last,'Check the next street at '+id)
}
if(slug==='douglas'){
 direction='Railway vicinity northeast to Cedar Springs and north to McFarlin'
 checkSurveyNames(['DOUGLAS AVE'],['Douglas Avenue'])
 const src='1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1239/ and 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1375/ . D35 route 25 and ordinance index pp.32,37,38,51,52,82.'
 const note='Use the later pavement to locate both faces. Verify the railway start near 2219 against the Rock Island valuation plan. Do not infer one-way operation.'
 pavementRun('Railway vicinity',[['Rosewood',46169],['Sylvester',46364],['Maple',46295,89205]],src,note)
 checkVertex('maple','douglas',segments.at(-1).trace.at(-1))
 checkPavementTransfer(89205,45732,390,400)
 reach('fairmount','Maple to Fairmount',[proxy(89205).at(-1),proxy(45732)[0]],30,src,'Interpolate the directory crossing between OSM 9949415 and 9949425. The later tollway occupies the middle. Check the 2500 frontage against a pre-cut plat.',[])
 pavementRun('Fairmount',[['Brown',45732],['Congress',45865],['Hartford',46093,89206,45924],['Dickason',46032,89207],['Cedar Springs',45992,45981,89208]],src,note)
 checkVertex('cedarsprings','douglas',segments.at(-1).trace.at(-1))
 reach('hall','Cedar Springs to Hall',[proxy(89208).at(-1),proxy(86464)[0],proxy(86464).at(-1)],30,src,'Project the original grid across Cedar Springs toward Hall. Reject the later Wycliff connector and offset 110938 and 45805. Verify against the assessment plat and D35.',[86464])
 pavementRun('Hall',[['Rawlins',45528],['Lemmon',89209,45549],['Bowser',45589,89210,45605],['Holland',89211,45620],['Avondale',45562],['Gilbert',21529],['Newton',21474],['Wycliff',21502,89212],['Herschel',21510,89213],['Prescott',21489,89214],['Hawthorne',21435,89215],['Highland Park line',21321]],src,'Use D35 and later pavement. Verify the 1949 bend, median and curb positions with assessment plans before adopting the divided widths.')
 checkSurveyCorner(45549,45589,[-3168.566,-13862.486],0)
 checkVertex('lemmon','douglas',proxy(45549).at(-1))
 checkVertex('prescott','douglas',proxy(89214).at(-1))
 const rows=[['Westway',111080],['Armstrong',110447,110846],['Bordeaux',110778,110569],['Arcady',110346],['Lorraine',109976],['Belclaire',109770],['Versailles',109673],['Beverly',109338],['Fairfax',109471],['Edmondson',109280],['Livingston',109090],['Southern',147601,147602],['Mockingbird',108365],['Potomac',108045],['San Carlos',428016,428017],['Normandy',107410],['Shenandoah',107672],['Stanhope',107509],['Windsor',107299],['Larchmont',107008,105574],['McFarlin',106829,106940]]
 let start='Highland Park line'
 for(const [end,...ids] of rows){
  let path=[]
  for(const id of ids){
   const line=city.city.find(r=>r.SEGMENT_ID===id).geometry.map(p=>feet(p).map(x=>+x.toFixed(3)))
   const last=path.at(-1)||segments.at(-1).trace.at(-1)
   assert.deepEqual(line[0],last)
   path.push(...line.slice(path.length?1:0))
  }
  reach(end.toLowerCase(),start+' to '+end,path,30,src,'Dallas roads '+ids.join(', ')+'. Use bus 25 through the Park Cities and verify both faces on plats. Stop at McFarlin 302699. The 1955 list jumps from Larchmont to 8014 and cannot date northern continuity.',[])
  start=end
 }
 checkRoadSeam(111080,proxy(21321).at(-1),segments[22].trace.at(-1))
 checkRoadSeam(428017,segments[36].trace.find(p=>Math.abs(p[1]+21985)<2),segments[36].trace.at(-1))
 checkContinuousSpan('Railway vicinity','McFarlin',43)
 checkNarrowReadings([])
 checkTargetYear([])
 for(const s of segments){
  s.width=30
  s.basis='Carry the 30 ft Oak Lawn reading provisionally. No Dallas pavement widths in the Park Cities. Walks, grade and flow unknown.'
 }
}

function checkRouteOrder(labels){
 assert.deepEqual(segments.map(s=>s.block),labels.slice(1).map((end,i)=>labels[i]+' to '+end),'Check each printed crossing and the two adjacent faces')
 checkContinuousSpan(labels[0],labels.at(-1),labels.length-1)
}
if(slug==='field'){
 direction='Young north to Cedar Springs'
 checkSurveyNames(['N FIELD ST','S FIELD ST'],['North Field Street','South Field Street'])
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1163/ and 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/4811/ . Compare 1956 https://texashistory.unt.edu/ark:/67531/metapth806926/m1/1551/ . Ordinance index pp.9,67–70,84,94,96,99. D35 route 26.'
 const names=['Young','Wood','Jackson','Commerce','Main','Elm','Pacific']
 segments.forEach((s,i)=>{
  assert.equal(s.id,'dt-field-'+names[i].toLowerCase()+'-'+names[i+1].toLowerCase())
  const {cl,cr}=s.grid[0]
  Object.assign(s,{block:names[i]+' to '+names[i+1],width:+((cl+cr)/.3048).toFixed(2),ids:[[108725],[108724],[108723],[108722],[108587],[47274,59079]][i],basis:'Atlas grid curb offsets. Check paving month before adopting modern widths.'})
  history[i].note+=' '+src+' Exclude displaced trace-field-south pending a Young plat. Zero width on 108721 is unknown.'
 })
 const path=g.links['return-field'].map(([,b])=>g.nodes[b])
 const to=chain('Pacific',segments.at(-1).trace.at(-1),src,'Follow return-field in directory order. Check both faces and the Camp name on fire sheets before accepting later divided lanes or one-way rules.')
 to('Federal vicinity',path[0],[82482,47701])
 to('Patterson',path[2],[83053,47780],[path[1]])
 to('Camp',path[3],[47762])
 to('Ross',path[4],[47294])
 checkVertex('ross','field',path[4],.1)
 to('Hord',path[5],[60403])
 to('Corbin',path[6],[60404,115862])
 to('Munger',path[7],[60405])
 to('McKinney',path[8],[47115])
 checkVertex('mckinney','field',path[8])
 const note='Use the later arm only to estimate positions beyond the bus turn. Check Binford and the River fork on Katy plans. No freeway or northern extension assumed.'
 to('Binford vicinity',path[10],[47371,47448,47290],[path[9]],note)
 to('River',proxy(46666).at(-1),[47289,46666],[],note)
 to('Cedar Springs',proxy(46866).at(-1),[60406,47240,46866],[],note)
 checkRouteOrder([...names,'Federal vicinity','Patterson','Camp','Ross','Hord','Corbin','Munger','McKinney','Binford vicinity','River','Cedar Springs'])
 checkTargetYear([47274,59079,108587,108722,108723,108724,108725])
}

function checkPavementEnd(id,point,tolerance=5){
 assert(distance(proxy(id).at(-1),point)<=tolerance,'Check the later pavement against the independent crossing at '+id)
}
if(slug==='latimer'){
 direction='Canton southeast toward Eugene'
 checkSurveyNames(['LATIMER ST','N GOOD LATIMER EXPY','S GOOD LATIMER EXPY'],['Latimer Street','North Good-Latimer Expressway','South Good-Latimer Expressway'],[63448,63449,64413,90061])
 const src='1941 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1230/ . Compare 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3111/ and 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1485/ . Ordinance index pp.18,21,71,75,89,116. D35 route 31 and south_dallas.py TIES.'
 const ends=k=>g.links[k].map(([,b])=>g.nodes[b])
 const north=ends('restore-b54ce21c013357'),mid=ends('sd-latimer'),south=ends('restore-b0db60ef1a125e')
 const to=chain('Canton',ends('bus-hickory-2')[1],src,'Keep the bus approach from Commerce outside the Canton heading. Use recovered crossings over the later freeway. Check both faces and Santa Fe switch access against railroad plats. Exclude Good and its ramps.')
 to('Eureka',ends('bus-hickory-2')[2],[44089])
 to('Taylor',north[0],[44090,44036])
 to('St Louis vicinity',proxy(43688).at(-1),[43688])
 to('Paris',north[1],[88571,88570])
 to('Eakins',north[2],[44710])
 to('Uvalde',north[3],[])
 to('Louise',north[4],[104418])
 to('Dawson',north[5],[44731])
 to('Hickory',north[7],[44736,88569,44062],[north[6]])
 to('Ferris',mid[0],[88568,64538])
 to('Corinth',mid[1],[44748,82767])
 checkVertex('corinth','good-latimer',mid[1],4)
 to('Santa Fe vicinity',[6472,1902],[43699])
 to('K',[6669,2205],[44775])
 to('Logan',mid[2],[44602])
 to('Coombs',mid[3],[44609])
 to('Clarence',mid[4],[83320,44611])
 to('Grand',mid[5],[88572,44624])
 const fit='Interpolate the two printed cross streets between Grand and Forest. Check both faces on pre-freeway plats. Exclude ramp records 63448, 63449, 64413 and 90061.'
 to('Park Row vicinity',[7821,3649],[],[],fit)
 to('South Boulevard vicinity',[8197,3914],[],[],fit)
 to('Forest',[8573,4180],[],[],fit)
 checkVertex('forest','latimer',[8573,4180])
 const note='Use recovered corners to Cooper and the Dallas line near the southern limit. Check the Romine split, block 1743 and both faces on boundary plats. Do not extend the 3934 listing through Pine.'
 ;[['Peabody',89584,34142],['Pennsylvania',89585,34246],['Birmingham',89586,33706],['Warren',89587,34347],['Lenway',89588,64237],['Cooper',64238,89589,33950]].forEach(([name,...ids],i)=>{
  checkPavementEnd(ids.at(-1),south[i])
  to(name,south[i],ids,[],note)
 })
 to('Metropolitan',proxy(44822).at(-1),[44822],[],note)
 to('Jordan',proxy(41968).at(-1),[41968],[],note)
 to('Romine',[10900,6573],[41969],[],note)
 to('Hickman',proxy(64102).at(-1),[64101,64102],[proxy(64101).at(-1)],note)
 to('Eugene vicinity',[11516,7282],[34644],[],note)
 checkPavementEnd(34644,[11516,7282])
 checkRouteOrder(['Canton','Eureka','Taylor','St Louis vicinity','Paris','Eakins','Uvalde','Louise','Dawson','Hickory','Ferris','Corinth','Santa Fe vicinity','K','Logan','Coombs','Clarence','Grand','Park Row vicinity','South Boulevard vicinity','Forest','Peabody','Pennsylvania','Birmingham','Warren','Lenway','Cooper','Metropolitan','Jordan','Romine','Hickman','Eugene vicinity'])
 checkTargetYear([])
}

function checkBeyondEnd(nextId,year){
 const last=segments.at(-1)
 const next=city.pavement.find(p=>p.sb_id===nextId)
 assert.deepEqual(last.trace.at(-1),proxy(nextId)[0],'Check the first excluded block')
 assert.equal(next.cons_year,year)
 assert.equal(city.pavement.find(p=>p.sb_id===last.ids.at(-1)).cons_year,year)
 assert(!segments.some(s=>s.ids?.includes(nextId)),'The next block needs independent dating')
}
if(slug==='mcmillan'){
 direction='Henderson north to McCommas'
 checkSurveyNames(['MCMILLAN AVE'],['Mc Millan Avenue','McMillan Avenue'])
 const src='1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3144/ . Compare apartments in 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1846/ . Ordinance index pp.44,47,49,56,98. D35 route 34.'
 const note='Use the Dallas alignment and 36 ft inspected width as proxies. Check both faces on assessment plats. The 1925 year repeats beyond the printed limit. Exclude Longview through Mockingbird and zero 10904 pending dated opening records.'
 const rows=[['Madera',29036,117663],['Sears',29101,41369,41370],['Melrose',28710],['Richmond',28666,92435],['Belmont',28616,92436],['Bonita',10558,92437],['Richard',10537,92438],['Willis',10489,92439],['Miller',10374,92440],['Vickery',10063,92441],['Goodwin',9991,92442],['Vanderbilt',10152,92443],['Ridgedale',10100,92444],['Monticello',9945,92445],['Merrimac',9616,92446],['Mercedes',9602,92448],['Morningside',9737,92447],['McCommas',9564,92449]]
 pavementRun('Henderson',rows,src,note)
 for(const s of segments){
  assert(s.ids.every(id=>city.pavement.find(p=>p.sb_id===id).width_ft===36))
  s.width=36
  s.basis='Later Dallas pavement on this block. March 1947 curbs, grade, sidewalks and access unknown.'
 }
 checkVertex('henderson','mcmillan',proxy(29036)[0],1)
 const north=g.links['estimate-8e7eeadf964a58']
 ;[92443,92444,92445,92446,92448,92447].forEach((id,i)=>checkPavementEnd(id,g.nodes[north[i][1]]))
 history[11].note+=' The short bus-vickery-4 link lies within the block. Use the complete pavement to Vanderbilt and verify the turn on service sheets.'
 checkRouteOrder(['Henderson','Madera','Sears','Melrose','Richmond','Belmont','Bonita','Richard','Willis','Miller','Vickery','Goodwin','Vanderbilt','Ridgedale','Monticello','Merrimac','Mercedes','Morningside','McCommas'])
 checkBeyondEnd(9339,1925)
 checkTargetYear([])
}

function checkOffsetPair(a,b,min,max){
 const ft=distance(a,b)
 assert(ft>=min&&ft<=max,'Review displaced controls at '+ft+' ft')
}
if(slug==='swiss'){
 direction='Preston and Pacific northeast to La Vista'
 checkSurveyNames(['SWISS AVE'],['Swiss Avenue'])
 const src='1924 https://texashistory.unt.edu/ark:/67531/metapth806924/m1/1938/ and 1944-45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1453/ . D290/8, D301, D444, D35 route 27. Compare https://sah-archipedia.org/buildings/TX-02-DS85 and ordinance index pp.53,75,186.'
 const to=chain('Preston at Pacific',[2486,-2279],src,'Use trace-swiss through the former Good crossing. Verify both faces, grade and widths on rail and paving plans.')
 to('Central vicinity',[2790,-2630],[],[],'Project to the map fold from IN-213 using the 1924 origin. Check the rail crossing and survival in 1947 on a dated track plat.')
 to('Hawkins',[3054,-2878],[43837])
 to('Good',[3316,-3137],[44015])
 to('Cantegral',[3710,-3486],[44005])
 to('Texas',[3984,-3719],[44569,31082])
 to('Liberty',[4280,-3960],[44563,44555],[[4253,-3938]])
 to('Oak',proxy(44554).at(-1),[44554],[[4309,-3983]],'Follow bus-swiss-3 to the later Oak corner. Verify the stop offset on the operating sheet.')
 const rows=[['Skiles',44533,86645],['Hall',45087],['Floride',43852,116489,44074],['Adair',44069,44523],['Gordon',44512],['Washington',44126],['St Joseph',30701],['Apple',44508],['Haskell',44500],['Peak',116490,116491,45131,45132],['Carroll',42462,42463],['Moreland',45245],['Annex',43825,43682],['Grigsby',43072,43069],['Fitzhugh',45246],['Collett',29501,30165],['Munger',41695,41696],['Dumas',29322,29798,41693],['Parkmount',29647],['Bryan',29275],['Beacon',29608],['Glendale',41516,41517],['Skillman',41800,64071],['La Vista',64070,104066,29236,104068]]
 pavementRun('Oak',rows,src,'Later pavement proxy. Verify Hall and Swiss Circle before 1953 on assessment sheets. Keep one boulevard arm through Bryan. Check both faces and median openings on district plans. Parkmount appears as Parkmont today.')
 for(const s of segments.slice(1)){
  s.width=city.pavement.find(p=>p.sb_id===s.ids.at(-1)).width_ft
  s.basis='Later Dallas width on final piece, one arm where divided. March curbs, grade, sidewalks and access unknown.'
 }
 checkOffsetPair(proxy(44015).at(-1),proxy(44005)[0],82,84)
 checkOffsetPair(segments.at(-1).trace.at(-1),proxy(92723)[0],262,264)
 checkRouteOrder(['Preston at Pacific','Central vicinity','Hawkins','Good','Cantegral','Texas','Liberty','Oak','Skiles','Hall','Floride','Adair','Gordon','Washington','St Joseph','Apple','Haskell','Peak','Carroll','Moreland','Annex','Grigsby','Fitzhugh','Collett','Munger','Dumas','Parkmount','Bryan','Beacon','Glendale','Skillman','La Vista'])
 checkTargetYear([])
 checkTail([43226,29495,41697,41698,29917,29908,41694,29629,29534,29378,42283,42284,41801,64067,64066,104065,104064,29144,104067,92723,29046].sort((a,b)=>a-b))
}

function checkSurveyLimit(lastId,nextId){
 const last=segments.at(-1)
 assert.equal(last.ids.at(-1),lastId)
 assert.deepEqual(last.trace.at(-1),proxy(lastId).at(-1))
 assert.deepEqual(last.trace.at(-1),proxy(nextId)[0])
 assert(!segments.some(s=>s.ids?.includes(nextId)),'Review the name or jurisdiction beyond the limit')
}
if(slug==='good'){
 direction='Commerce northwest to the Cochran vicinity'
 checkSurveyNames(['N GOOD LATIMER EXPY','ROUTH ST','S GOOD LATIMER EXPY'],['North Good-Latimer Expressway','Routh Street','South Good-Latimer Expressway'],[63448,63449,64413,90061])
 const src='1944-45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3060/ and /5290/. 1942-43 Cochran https://texashistory.unt.edu/ark:/67531/metapth806914/m1/1093/ . Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/433/ . D290/8,14 D08/22,36 D405 p1106 D406 D35/27. Ordinance index pp.44,54,57. St Paul nomination https://atlas.thc.texas.gov/NR/pdfs/16000916/16000916.pdf#page=7 .'
 const to=chain('Commerce',[4189,-1818],src,'Use trace-good and registered corners. Check both faces on assessment plats before adopting 1952 expressway widths. Exclude the Canton approach and Latimer.')
 to('Main',[4086,-2084],[64541])
 to('Elm',[4039,-2349],[44636])
 to('Pacific',[3658.971,-2824.182],[44407,44587],[[3880,-2638],[3721.867,-2771.202]],'Use IN-216. The Gaston draft begins on another arm. Resolve on the Pacific-Gaston-Good assessment, index p.54.')
 to('Floyd vicinity',proxy(44016).at(-1),[44016])
 to('Miranda',[3442,-3020],[84174],[],'Use D08 crossing evidence, with carrier disputed in D406. No rail access or turn inferred.')
 to('Swiss',[3316,-3137],[84175])
 to('Florence',[3035,-3414],[44006,88342])
 to('Live Oak',[2834,-3637],[44567])
 to('Bryan vicinity',[2430,-4000],[83569,84185,84184],[[2580,-3890]],'Use the recovered tip near the Bryan diagonal. Check the exact corner on the opening plat.')
 const north='Use the later Routh corridor as a proxy under the Good name. Check 624 and 902 and both faces against the San Jacinto assessment and fire sheets. No modern access assumed.'
 to('San Jacinto',proxy(44532)[0],[84182,44545,44540],[[2142,-4099]],north)
 to('Ross',[1530.91,-4740.431],[44532],[],north)
 to('Flora',proxy(88535).at(-1),[43857,88535],[proxy(43857).at(-1)],north)
 to('Wade vicinity',proxy(82682).at(-1),[82682],[],'Estimate the alley from the first split northwest of Flora. Verify the church parcel and Wade on the Sanborn sheet.')
 to('Munger vicinity',proxy(84294).at(-1),[84294],[],'Juliette or Munger along the church. Estimate the far side of 1820 from the next pavement seam. Check the vacation plat.')
 to('Cochran vicinity',proxy(62333).at(-1),[82697,62333],[],'Cochran lists the Good to Routh change. Project trace-cochran-east toward the south service road after 1914. Check the freeway taking map before extending.')
 for(const s of segments){
  s.width=city.pavement.find(p=>p.sb_id===s.ids.at(-1)).width_ft
  s.basis='Later Dallas width on final piece, one side where divided. March curb lines, sidewalks, grade and access unknown.'
 }
 checkRegisteredSequence([['RD-002','IN-149',0,true],['RD-001','IN-074',0],['RD-003','IN-092',1],['RD-007','IN-216',2]])
 checkVertex('swiss','good',segments[5].trace.at(-1))
 checkVertex('liveoak','good',segments[7].trace.at(-1))
 checkVertex('ross','routh',segments[10].trace.at(-1))
 checkOffsetPair(segments[2].trace.at(-1),[3702,-2850],50,51)
 checkOffsetPair(proxy(84175).at(-1),proxy(84172).at(-1),82,84)
 checkSurveyLimit(62333,62334)
 checkTargetYear([])
 checkRouteOrder(['Commerce','Main','Elm','Pacific','Floyd vicinity','Miranda','Swiss','Florence','Live Oak','Bryan vicinity','San Jacinto','Ross','Flora','Wade vicinity','Munger vicinity','Cochran vicinity'])
}

function checkMileage(section,miles,toleranceFt){
 const ft=section.trace.slice(1).reduce((sum,p,i)=>sum+distance(section.trace[i],p),0)
 assert(Math.abs(ft-5280*miles)<=toleranceFt,'Check the route distance of '+ft+' ft')
}
if(slug==='prestonrd'){
 direction='Armstrong Parkway north past Belt Line'
 checkSurveyNames(['PRESTON RD'],['Preston Road'])
 const src='1942-43 https://texashistory.unt.edu/ark:/67531/metapth806914/m1/1291/ and 1956 https://texashistory.unt.edu/ark:/67531/metapth806926/m1/1736/ . Rural directions https://texashistory.unt.edu/ark:/67531/metapth806908/m1/38/ . D35 route 32. https://www.dot.state.tx.us/tpp/hwy/SH/SH0289.htm order 016701. Dallas Municipal Archives 1991-110.'
 const rows=[['Bordeaux',111040,110446],['Willow Wood',110417,110764],['Arcady',110621],['Lorraine',110335],['Belclaire',110089],['Versailles',109670],['Beverly',109328],['Edmondson',109412,423021],['Livingston',109205],['Mockingbird',147604,147605,147599],['Potomac',107664],['San Carlos',107587,107407],['Normandy',107610,107693],['Shenandoah',107616,107507],['Stanhope',107473],['Windsor',107293,107205,107118],['McFarlin',106862],['University',147828],['Emerson',106595],['Glenwick',106356,106403],['Druid',106313],['Grassmere',106174,106052],['Hyer',105998],['Lovers',105867],['Amherst',105748],['Stanford',105496],['Purdue',105218],['Hanover',105299],['Bryn Mawr',104519],['Southwestern',104723],['Greenbrier',104570],['Caruth',104513],['Colgate',104310,147477]]
 let start='Armstrong Parkway'
 for(const [end,...ids] of rows){
  const path=[]
  for(const id of ids){
   const line=city.city.find(r=>r.SEGMENT_ID===id).geometry.map(p=>feet(p).map(x=>+x.toFixed(3)))
   if(path.length||segments.length)assert.deepEqual(line[0],path.at(-1)??segments.at(-1).trace.at(-1))
   path.push(...line.slice(path.length?1:0))
  }
  reach(end.toLowerCase().replaceAll(' ','-'),start+' to '+end,path,30,src,'Dallas road IDs '+ids.join(', ')+'. Use the Park Cities alignment. Check both faces, creek bridges, Village entrances and intermediate labels against town plats and route 32 sheets.',[])
  segments.at(-1).basis='Borrow the 30 ft Douglas working width pending local plans. No Dallas pavement readings here. Grade, walks and access unknown.'
  start=end
 }
 checkRoadSeam(147477,segments.at(-1).trace.at(-2),proxy(105225)[0])
 const outer=[["Marquette",105225],["Sherry",105224,105223,105222,105221],["Luther",105220,105219,105218],["Berkshire",105044],["Northwest Highway",19720],["Averill",19593,19556],["Del Norte",18886],["Northwood",18948],["DeLoache",19574],["Woodland",19444,90129],["Park",18883,19299],["Walnut Hill",19344,19322,18941,18602,18984,18607,19177,19110,18516,18612,18541,18514],["Royal",24248,18702,24242,24240,18730,18682,18640,90132,18625,18381,18499,18341,88494,18445,18437,88495,18134,17825,88496,88497,18325,17588,18198,22613,22612],["Northaven",17573,22576,22577,22741,17698,100632,17729,100634,17113,17101,100635,22673,118837,22674],["Forest",17543,100639,17494,100641,17432,100643,17070,100645,22671,22672,22668,22669],["Willow",17128,17023,112175,16829,88484,16845],["McShann",16858,88483,16720,88482,16619,88481,16535,16552,16331,22882,16480,103625,16295],["Alpha",88485,16396,103628,112176,112178,16376,16269,107907,16266,107901,107903,107904,16253,16217,16101,23212,105711,112181,84070,112182,112184,16125],["Spring Valley",24687,112185,24127,24121,105713,24117,105715],["Belt Line",15987,15973,15972,103629,15953,15970,15947,112188,104008,15928,107445,27327,82400,83156,83169],["Mail turnaround vicinity",15800,83191,22044,21962,15819,112190,15746,106397]]
 pavementRun('Colgate',outer,src,'Follow one later pavement chain through Preston Hollow. Treat intermediate names as locators. Verify both faces and the creek crossings with county plans. Exclude modern ramps, freeway grades and opposing lanes. The rural carrier turned back 0.4 mile north of Belt Line. The highway continued.')
 for(const s of segments.slice(rows.length)){
  s.width=city.pavement.find(p=>p.sb_id===s.ids.at(-1)).width_ft
  s.basis='Final Dallas pavement reading, one arm where divided. Zero median readings unknown. Check 1958 and later widening plans for former curbs, grade and access.'
 }
 checkSurveyLimit(106397,103631)
 checkMileage(segments.at(-1),0.4,5)
 checkOffsetPair(proxy(19593).at(-1),proxy(19594).at(-1),42,45)
 checkTargetYear([])
 checkNarrowReadings([])
 checkContinuousSpan('Armstrong Parkway','Mail turnaround vicinity',54)
}

if(slug==='university'){
 direction='Kenwell east to Hillcrest'
 checkRoadCoverage()
 checkNamedWays(/^(East |West )?University Boulevard$/)
 const src='Route 25 p48-university. Dallas ordinance index pp.75,80,118,190. https://greenwayparks.com/neighborhood/overview/ . Compare Preston Road and Hillcrest drafts.'
 pavementRun('Kenwell',[['Kaywood',20489],['Caillet',20486,92774],['Morton',20517,92775],['Robin',20516,20515],['Inwood',20514,92776,20511],['West Greenway',20512],['East Greenway',20506],['Eastern',20502]],src,'Use the 1978 bends only as proxies. Verify both Greenway corners and both faces against subdivision plans.')
 for(const s of segments)s.width=proxy(20512)[0][0]<=s.trace[0][0]?30:44
 function east(key,block,ids,end){
  const path=[segments.at(-1).trace.at(-1)]
  for(const id of ids){
   const line=osm.ways.find(w=>w.way===Math.abs(id)).geometry.map(p=>feet(p).map(n=>+n.toFixed(3)))
   if(id<0)line.reverse()
   assert(distance(path.at(-1),line[0])<10)
   path.push(...line.slice(1))
  }
  assert(distance(path.at(-1),end)<10)
  path[path.length-1]=end
  reach(key,block,path,30,src,'Use OSM '+ids.join(', ')+' between controls. Eastern width carried east. Check railway grade, median, faces and SMU gate against town plans.',[])
 }
 east('preston','Eastern to Preston Road',[1421196652,207272878,39798865,-488547255,-1442307339],[-1389.615,-24640.017])
 east('hillcrest','Preston Road to Hillcrest',[488547253,-152596770],[3924.308,-24622.478])
 checkContinuousSpan('Kenwell','Hillcrest',10)
}

function pinDraftCorner(end,point,limit){
 const i=segments.findIndex(s=>s.block.endsWith(' to '+end))
 assert(i>=0&&segments[i+1])
 const a=segments[i].trace,b=segments[i+1].trace
 assert.deepEqual(a.at(-1),b[0])
 assert(distance(a.at(-1),point)<limit,end+' displaced')
 a[a.length-1]=b[0]=point
}
if(slug==='oakland'){
 direction='Gaston southeast to Carpenter'
 checkNamedWays(/^(North|South) Malcolm X Boulevard$/)
 checkRoadCoverage()
 const src='SMU Fairchild 1930 South Dallas no.38 https://digitalcollections.smu.edu/digital/collection/dmp/id/164 . Route 31. Dallas ordinance index pp.18,21,39,50,56,63,71. Name limits https://citysecretary2.dallascityhall.com/pdf/CC1997/cc111297.pdf#page=99'
 const note='Match the registered Deep Ellum corners and Forest. Keep trace-oakland at July. Compare both faces and the rail approach with fire sheets. Do not infer March access from paving years or later freeway ramps.'
 pavementRun('Gaston',[['Junius',63357,31449],['Indiana',103595,103594],['Elm',31590,31256,31382],['Main',31809]],src,note,true)
 pavementRun('Main',[['Commerce',31358],['Clover',31976],['Canton',32163],['Virgil',32238],['Taylor',31780],['St Louis',31844,32339],['Hall',32276],['Louise',32348,32262,32171,31757,32187,43968,43969,87443],['Dawson',32608,31791],['Hickory',31796],['Ferris',32207],['Cranfill',32516,87215,41595],['Logan',33069],['Coombs',32853],['Clarence',43700],['Park Row',88591,33383,88592,33316],['South Boulevard',68134,88593,68135,116200],['Forest',90097,33604],['Peabody',90098,33577],['Pennsylvania',90099,33881],['Birmingham',90100,33415],['Warren',90101,33723],['Twyman',34006],['Lenway',34020],['Tanner',34067,33038],['Burger',41593,41594],['Dathe',41201],['Metropolitan',41199,41200],['Casey',41198],['McDermott',44135],['Romine',34375],['Hickman',42031],['Cemetery gate',42030,106424],['Eugene',34545],['Pine',33953,104035],['Reed',34092],['Exline',33964],['Carpenter',34687,42063]],src,note)
 pinDraftCorner('Indiana',[5316,-2935],70)
 pinDraftCorner('Elm',[5390,-2666],78)
 segments[2].trace=[[5316,-2935],[5351.025,-2807.681],[5390,-2666]]
 pinDraftCorner('Main',[5420,-2396],4)
 pinDraftCorner('Commerce',[5481,-2132],4)
 pinDraftCorner('Clover',[5523,-1955],4)
 pinDraftCorner('Canton',[5563,-1785],4)
 pinDraftCorner('Ferris',[7280,547],72)
 pinDraftCorner('Forest',[9634,3101],5)
 for(const s of segments){
  s.width=Math.max(40,...s.ids.map(id=>city.pavement.find(p=>p.sb_id===id).width_ft))
  s.basis='Largest modern reading or 40 ft Junius proxy on divided street. March 1947 widths unknown.'
 }
 checkContinuousSpan('Gaston','Carpenter',42)
}

if(slug==='canton'){
 direction='South return via Horton to Commerce'
 checkRoadCoverage()
 checkNamedWays(/^Canton Street$/)
 const src='Dallas ordinance index pp.5,33,38,43,46,47,50,58. 1946 https://icegroup.org/members/tdindustries/ . Route 31. AL-001 and IN-160.'
 let start='South return',a=[-455,1550]
 for(const [end,b,ids,via=[]] of [
 ['Horton',[-193,1572],[]],['West bend',[624,1399],[48531]],['Akard',[898,1136],[47890]],['Browder',[1145,895],[61551,42108,87908]],['Ervay',[1475,571],[32529,32924]],['St Paul',[1794,255],[32875]],['Marilla',[2049,7],[32578,32602]],['Park',[2101,-45],[32632]],['Harwood',[2369,-342],[32552]],
 ['Pearl',[2610,-840],[]],['Armitage',[2782,-847],[68770]],['Preston',[3041.595,-948.741],[68044]],['Hawkins',[3462.65027544863,-1227.7402312586592],[67577,42323]],['Latimer',[4189.956,-1531.747],[42324,32309,108270,42444],[[3601,-1328]]],
 ['Henry',[4725,-1585],[42450,42610,42611,42460,42459],[[4446,-1553],[4609,-1557]]],['Crowdus',[5167,-1692],[31859]],['Oakland',[5563,-1785],[32234]],['Walton',[6048,-1896],[31868]],['Hall',[6587,-2047],[31368]],['Murray',[6901,-2130],[32050]],['Trunk',[7519.65,-2255.996],[110667,44660]],['Second',[7783,-2317],[44637]],['Exposition',[8014,-2551],[44402,43672,31265],[[7874,-2381]]],['Commerce',[8065,-2655],[41742],[[8030,-2580],[8041,-2599],[8047,-2614]]]
 ]){
  reach(end.toLowerCase().replaceAll(' ','-'),start+' to '+end,[a,...via,b],a[0]<6587?50:40,src,'Follow return-canton and trace-canton-park, interpolate to Pearl, then use estimates e2c5bb2d4b6a98 and e7f9df118f1ed0. Check both faces, railway access and western bend. Exclude AL-001 and modern ramps.',ids)
  segments.at(-1).basis='1926 Hall and Murray paving widths carried along the approach. Divided readings represent one arm.'
  start=end
  a=b
 }
 checkContinuousSpan('South return','Commerce',24)
 assert(distance(segments[16].trace.at(-1),[5523,-1955])>170,'Keep Clover Alley separate')
}

function checkStopDistances(route,checks){
 const r=JSON.parse(fs.readFileSync('roadmap/route-stops.json','utf8'))[route]
 for(const [stop,end,min,max] of checks){
  const row=r.rows.find(x=>x[1]===stop)
  assert(row,stop)
  const point=row[0].slice(1).split('_').map(Number)
  const s=segments.find(s=>s.block.endsWith(' to '+end))
  const d=distance(point,s.trace.at(-1))
  assert(d>=min&&d<=max,stop+' '+d)
 }
}
if(slug==='capitol'){
 direction='Haskell northeast to Henderson'
 checkRoadCoverage()
 checkNamedWays(/^Capitol Avenue$/)
 const src='Route 24 and Dallas ordinance index pp.34,49,54,57,122,156. 4306 in Federal Register Sept 3 1947 https://upload.wikimedia.org/wikipedia/commons/d/dc/Federal_Register_1947-09-03-_Vol_12_Iss_172_%28IA_sim_federal-register-find_1947-09-03_12_172%29.pdf#page=18'
 pavementRun('Haskell',[['Peak',29945,29935,103778],['Carroll',41783,41784],['Kirby',41409,41782],['Grigsby',29467,29427],['Prairie',29455,29130],['Fitzhugh',29410],['Bennett',29405,90655],['Garrett',90656,29158],['Thatcher',90657,28727],['Moser',108273],['Henderson',29041,114806,114807,87909]],src,'Compare 1927 paving with the restored Peak diagonal. Bus 24 turns at Henderson. Exclude its later links. Verify State name and both faces of 4306 before assigning occupancy.',false,[3020,-9922])
 pinDraftCorner('Peak',[3473,-10476],120)
 segments[0].trace=[[3020,-9922],[3473,-10476]]
 segments.at(-1).trace[segments.at(-1).trace.length-1]=[6542.543,-13557.858]
 for(const s of segments){
  const p=city.pavement.find(p=>p.sb_id===s.ids.at(-1))
  assert.equal(p.cons_year,1927)
  s.width=p.width_ft
  s.basis='Final 1927 pavement record per block. Verify curb position in 1947.'
 }
 const even=city.city.find(r=>r.SEGMENT_ID===72098)
 assert(even.R_F_ADD<=4306&&even.R_T_ADD>=4306)
 checkStopDistances(24,[['Peak & Capitol','Peak',64,66],['Capitol & Kirby','Kirby',13,17],['Capitol & Fitzhugh','Fitzhugh',60,64],['Capitol & Garrett','Garrett',64,67],['Capitol & Henderson','Henderson',73,75]])
 checkContinuousSpan('Haskell','Henderson',11)
}

if(slug==='kenwell'){
 direction='Wateka north to Newmore'
 checkRoadCoverage()
 checkNamedWays(/^Kenwell Street$/)
 const src='Route 25 visits and p48-kenwell in roadmap/fleet.js. Compare estimate-eb8985d62bab0b and ordinance index pp.96,141,181 for neighborhood checks only.'
 pavementRun('Wateka',[['University',20547,92242],['Cowan',92243,20490],['March',20319,92244,92245],['Locksley',20415],['Hopkins',20451],['Newmore',22984,22985]],src,'Use the route 25 turn and stop distances. Retain Wateka as an estimated approach only. Verify both faces against subdivision plats before extending south to the 13 ft arms.')
 for(const s of segments){
  assert(s.ids.every(id=>city.pavement.find(p=>p.sb_id===id).width_ft===26))
  s.width=26
  s.basis='Current undivided width. The 1963 work at Hopkins does not date the opening.'
 }
 checkContinuousSpan('Wateka','Newmore',6)
 const turn=JSON.parse(fs.readFileSync('atlas/drafts/university-draft.json')).segments[0]
 assert.equal(distance(segments[0].trace.at(-1),turn.trace[0]),0)
 const visits=JSON.parse(fs.readFileSync('roadmap/route-stops.json'))[25].visits
 const station=name=>visits.find(v=>v[1]===name)[0]
 const length=s=>s.trace.slice(1).reduce((n,p,i)=>n+distance(s.trace[i],p),0)
 const between=segments.slice(2,5).reduce((n,s)=>n+length(s),0)
 assert(Math.abs(station('Kenwell & Hopkins')-station('Kenwell & Cowan')-between)<2)
 assert(Math.abs(station('Kenwell & Cowan')-station('University & Kaywood')-length(turn)-length(segments[1]))<20)
}

if(slug==='seventh'){
 direction='West from Beckley to Rosemont, then east from Patton to Denley'
 checkRoadCoverage()
 checkNamedWays(/^(East|West) (7th|Seventh) Street$/)
 const west='1938 https://texashistory.unt.edu/ark:/67531/metapth806911/m1/1965/ and 1961 https://texashistory.unt.edu/ark:/67531/metapth806907/m1/2165/ Beckley to Rosemont. Ordinance index pp.36,46,50,54. D22, D53, D608 and routes 2 and 16.'
 pavementRun('Beckley',[['Zang',50028],['Madison',50022,85166,50023],['Bishop',110131,110130],['Adams',49947],['Llewellyn',49949,86353],['Van Buren',49956],['Vernon',50033],['Tyler',50042,110132],['Polk',49653,119495],['Willomet',49651],['Winnetka',91072,49654],['Clinton',91073,49307],['Edgefield',61319,91074],['Windomere',91075,61320],['Montclair',91076,68589],['Rosemont',68591,49855]],west,'Use Dallas bends with oak-seventh and p47-seventh as track guides only. Check both faces and Zang median on plats. Zero on 50022 is unknown. Test the Tyler alternative against the Edgefield turn on operating sheets. Do not extend tracks to Rosemont.')
 checkVertex('edgefield','seventh',proxy(91074).at(-1))
 assert(distance(proxy(91074).at(-1),[-13604,10404])<5)
 for(const [i,width] of [[0,36],[1,36],[2,36],[13,30],[14,30],[15,35]]){
  segments[i].width=width
  segments[i].basis='Local Dallas two-way pavement analogue. Period curbs, grade, walks and access uncertain.'
 }
 const east='1927 https://texashistory.unt.edu/ark:/67531/metapth806913/m1/2196/ Patton to Miller via Eads and Cliff. 1937 https://texashistory.unt.edu/ark:/67531/metapth806912/m1/1696/ Miller to North Denley name change. Compare 1961 https://texashistory.unt.edu/ark:/67531/metapth806907/m1/2164/ Patton heading. Ordinance index pp.45,46,53,61.'
 const note='Separate East Seventh from West. Exclude 1975 and 1987 Crawford approach pending opening records. Follow eb8ce433288557 and bridge the missing 600 block by printed order. Check Lancaster and both faces on addition plats.'
 fittedRun('Patton',input.network.roads[input.network.ids.indexOf('estimate-eb8ce433288557')][5],[['Denver',1,49622],['Lake Cliff',2,49619],['Starr',3,49616],['Lansing',4,48767],['Marsalis',6,58501,58834]],east,note)
 const to=chain('Marsalis',[-4870,9029],east,note)
 to('Lancaster',proxy(87983)[0],[])
 to('Ewing',proxy(49506).at(-1),[87983,49506],[proxy(87983).at(-1)])
 to('Jefferson',proxy(59459).at(-1),[87982,59459],[proxy(87982).at(-1)])
 checkVertex('jeffersonblvd','seventh',proxy(59459).at(-1))
 to('Eads',proxy(49743).at(-1),[48753,49743],[proxy(48753).at(-1),proxy(49743)[0]],'Join the divided Jefferson crossing and the later freeway cut by street order and the two surviving stubs. Check Miller paving and freeway acquisition sheets before fixing grade or access.')
 const denley=[-1750.8,9025],eads=proxy(49743).at(-1)
 const line=input.network.roads[input.network.ids.indexOf('estimate-19208849cae7e4')][5]
 assert(line[14][1]>denley[1]&&line[15][1]<denley[1])
 const lost='Continue the Eads bearing to North Denley estimate 19208849cae7e4. Halve the distance at Cliff using the 1100 and 1200 listings. Check both lots and the end at Miller on a pre-clearance plat.'
 to('Cliff',denley.map((v,i)=>(v+eads[i])/2),[],[],lost)
 to('Denley',denley,[],[],lost)
 for(const s of segments.slice(16)){s.width=30;s.basis='30 ft East Seventh pavement proxy. Period grade, walks, access and curbs unknown. No streetcar extension inferred.'}
 checkTail([49981,50027])
}

if(slug==='cole'){
 direction='Cedar Springs toward Harvard'
 checkRoadCoverage()
 assert(osm.ways.length>0&&osm.ways.every(w=>w.tags.name==='Cole Avenue'),'Reject Cole Street namesake')
 const source='Dallas ordinance index pp.48,58 for Cedar Springs to Bowen and Lemmon to Knox. 1944–45 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/642/ at 4810 and /2475/ at 4131. Compare 1955 https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1538/ at Monticello. Check both faces and traffic orders on pp.100,135.'
 const to=chain('Cedar Springs',[-1684,-7939],source,'Use estimate-b3e4719b472d51 and Dallas proxies to Bowen. Compare the second approach 108282 and both Vine corners on the assessment plat. Plan 198.06 starts at Carlisle, not the historic south limit.')
 to('Vine south',[-1040,-8494],[108283,46548,86453],[[-1654,-7972],[-1630,-7999],[-1485,-8106],[-1288,-8248],[-1239,-8291]])
 to('Vine north',[-970,-8566],[46633])
 to('Allen',[-809,-8822],[46535])
 to('Sneed',[-699,-9021],[46613])
 to('Bowen',[-473,-9428],[46084,86454],[[-587,-9226]])
 const car='Follow routes 3 and 4 via p48-cole, 48d49bccab7d2b and car-park-12. Verify the turn on Lemmon and the two Blackburn approaches with D35 and track plans. Do not transfer later one-way rules.'
 to('Hall',[-168,-9990],[114880,46457],[],car)
 to('Lemmon',[156,-10577],[46359,86455],[],car)
 const upper=chain('Lemmon west tie',[-13,-10747],source,car)
 upper('Lemmon East',[298,-11045],[45876])
 upper('Blackburn south',[905.362,-11638.699],[118066,46230,86456,118067],[[433,-11174],[686.819,-11423.701]])
 upper('Blackburn north',[944,-11673],[58022])
 upper('Haskell',[1296,-12023],[41558,44876],[[1199,-11922],[1250,-11972]],'Use 6f17899aa5a1b0 for the final approach to the route 9 transfer. Check access through the intersection separately.')
 const park='Follow restore-e514ca8b2db57d alongside Cole Park on D301/4. Keep the Lee overlap out of station totals. Check track spacing, park entrances and the later 1971 widening assumption on paving sheets.'
 upper('Cambrick',[1593,-12666],[29408,114881],[],park)
 upper('Elizabeth',[1936,-13443],[29153],[],park)
 upper('Fitzhugh south',[2264,-14173],[28936],[],park)
 upper('Fitzhugh north',[2275,-14214],[28849],[],park)
 upper('Lee',[2537,-14808],[89139,10608],[[2513.295,-14752.882]],park)
 const tip='Follow d54b39f5806009 beyond Knox. Use the 4810 address as evidence of frontage only. Check which Harvard fork existed at the city line using annexation and paving plans. Leave both 16 ft branches outside the estimate.'
 upper('Oliver',[2803,-15401],[13934],[],tip)
 upper('Armstrong',[3071,-15994],[10467],[],tip)
 upper('Knox',[3334,-16592],[10323],[[3322,-16560]],tip)
 upper('Hester',[3693,-17265],[10122],[[3392,-16704],[3569,-17030]],tip)
 upper('Monticello',[4066,-18099],[26304,12282],[[3757,-17408],[3914,-17760]],tip)
 upper('Atwater',[4141,-18263],[9832],[],tip)
 upper('Harvard fork',[4168,-18326],[9753],[],tip)
 for(const s of segments)s.basis='44 ft estimate from p48-cole and adjoining graph sections. Curb lines, track spacing, grade, walks and traffic rules uncertain.'
 checkVertex('bowen','cole',segments[4].trace.at(-1))
 checkVertex('haskell','cole',segments[10].trace.at(-1))
 const used=segments.flatMap(s=>s.ids)
 assert.equal(new Set(used).size,used.length)
 assert.deepEqual(city.pavement.filter(p=>!used.includes(p.sb_id)).map(p=>p.sb_id).sort(),[105902,108282,9626,9627])
}
const decisions=reviewedBreaks(slug,gaps)
const modern=compareStreet({id:'draft',segments,gaps},[],feet,city,osm)
// Width proxies are pinned so an extract refresh cannot silently revise the model.
const localSignal=name=>name.split('-').some(part=>part.trim().toLowerCase()===slug)
if(slug==='lane'){
 for(const rows of [city.context,osm.contextWays]){
  for(const name of ['JACKSON','COMMERCE','BROWDER','ERVAY'])assert(rows.some(r=>r.name?.toUpperCase().includes(name)))
 }
}
const approaches={
 'dt-prather-jackson-commerce':['Jackson to Commerce',36],
 'estimate-a2a10ad3333697':['Kelly to Corinth south approach',26],
 'park-corinth':['Corinth north approach to Hickory',30],
 'estimate-c648c3b3b82fab':['Hickory to Beaumont',30],
 'park-gano':['Beaumont to Gano',30],
 'estimate-7f038957236395':['St Louis to Cadiz',26],
 'trace-park-south':['Cadiz to Canton',26],
 'trace-park':['Marilla to Young',26],
 'dt-parkavenue-young-wood':['Young to Wood',30],
 'dt-lane-jackson-commerce':['Jackson to Commerce',34],
 'estimate-255bcee2af7936':['Parker to Beaumont',30],
 'estimate-af0f32eba18d28':['McKee to Blakeney',20],
 'trace-browder-cedars':['Blakeney to Corsicana',28],
 'trace-browder-south':['Cadiz to Canton',36],
 'return-browder':['Canton to Young',36],
 'dt-olive-elm-pacific':['Elm to Pacific',30],
 'trace-olive':['Pacific to McKinney',44],
 'olive-cedar':['McKinney to Cedar Springs',44],
 'return-market':['Pacific to Munger',27],
 'trace-pearl':['Pacific to McKinney',38],
 'pearl-cedar':['McKinney to Cedar Springs',38],
 'estimate-d215b17ef1cd93':['Kelly to alley south of Corinth',28],
 'paul-corinth':['Alley south of Corinth to Corinth',28],
 'estimate-4be5c8499ddfc8':['Beaumont to bend near Gano',30],
 'paul-gano':['Bend near Gano to Gano',30],
 'paul-park':['Pocahontas to St. Louis',36],
 'estimate-c87f7bd2cbe426':['St. Louis to Corsicana',36],
 'trace-paul-south':['Corsicana to Young',36],
 'trace-paul':['Pacific to McKinney',44],
 'estimate-f314b0cd15d426':['Forest to Hickory',44],
 'ervay-gano':['Hickory to Blakeney',44],
 'trace-ervay-south':['Blakeney to Canton',42],
 'return-ervay':['Canton to Young',40],
 'trace-ervay':['Pacific to Ross',44],
 'trace-austin':['Rail approach to Young',48],
 'austin-ross':['Pacific to Ross',48],
 'return-poydras':['Rail approach to Young',32],
 'return-houston':['Pacific to McKinney',52],
 'trace-lamar-south':['Freight yard approach to Young',60],
 'return-lamar':['Pacific to Viaduct approach',54],
 'akard-47350':['McKinney to Cedar Springs',55],
 'estimate-d168d5da7a4f26':['Belleview to Blakeney',50],
 'trace-akard-south':['Blakeney to Canton',50],
 'return-akard':['Canton to Young',28],
 'trace-akard':['Pacific to McKinney',44],
 'restore-03321637737523':['Metropolitan to Park Row',30],
 'sd-harwood':['Park Row to Hickory',40],
 'estimate-3fec83fec166e4':['Hickory to City Park',40],
 'trace-harwood-south':['City Park to Young',50],
 'trace-harwood':['Pacific to McKinney',44],
 'estimate-ab983e90e2ed16':['McKinney to Cedar Springs',44],
 'record-south-young':['South study edge to Young',52],
 'return-record':['Pacific to McKinney',33],
}
for(const s of segments){
 const m=modern[s.id]
 if(slug==='parry'){
  // Resolve projection spillover at the divided First, Haskell and Fletcher crossings.
  const exclude={'parry-second':[108662],'parry-haskell':[44056,88459],'parry-fletcher':[44043]}
  m.segments=m.segments.filter(id=>!exclude[s.id]?.includes(id))
  if(s.id==='parry-haskell')m.segments.push(44687,44639,44640,104001)
  s.graphTies=s.trace.map(point=>{
   const node=g.nodes.findIndex(p=>distance(p,point)<0.01)
   return node<0?[]:Object.keys(g.links).filter(k=>g.links[k].some(([a,b])=>a===node||b===node))
  })
 }
 if(s.id==='park-gano'||s.id==='parkavenue-eakin'){
  m.segments=m.segments.filter(id=>id!==82818)
  m.ways=m.ways.filter(id=>id!==450849624)
 }
 if(s.id==='estimate-7f038957236395')m.segments=m.segments.filter(id=>id!==32923)
 // Restrict the McKee and Cadiz comparison records to their reviewed blocks.
 if(slug==='browder'&&!s.ids)m.segments=m.segments.filter(id=>![33714,87885,33070].includes(id))
 if(s.id==='pearl-cedar'){
  m.segments=m.segments.filter(id=>id!==46817)
  assert.deepEqual(m.segments,[109711,109710,62258,46501])
 }
 if(slug==='ervay')m.segments=m.segments.filter(id=>![34463,112455,32734].includes(id))
 if(s.id==='return-houston')m.segments=m.segments.filter(id=>![47968,59543].includes(id))
 if(s.id==='dt-houston-elm-pacific')assert.deepEqual([...m.segments].sort(),[47968,59543])
 if(s.id==='dt-houston-wood-jackson')m.segments=m.segments.filter(id=>id!==112506)
 if(s.id==='dt-houston-young-wood')assert.deepEqual(m.segments,[112506])
 // Projection at Wood spills across the corner. Check the Dallas endpoints.
 if(s.id==='dt-lamar-young-wood')m.segments=m.segments.filter(id=>id!==61014)
 if(s.id==='dt-lamar-wood-jackson')assert.deepEqual(m.segments,[61014])
 if(slug==='akard'){
  // 44618 continues south from Belleview to Sullivan, outside this draft.
  // 68634 continues north from Cedar Springs to Harry Hines.
  m.segments=m.segments.filter(p=>p!==44618&&p!==68634)
  // A small projection across the junction does not move the next block.
  for(const [id,owner] of [[33562,'estimate-d168d5da7a4f26'],[47350,'akard-47350']]){
   if(s.id===owner)assert(m.segments.includes(id))
   else m.segments=m.segments.filter(p=>p!==id)
  }
 }
 s.stationFt=[m.start,m.end]
 if(direction||s.ids){
   if(s.ids)m.segments=s.ids
   delete s.ids
   s.basis??='Corridor proxy from car-link-1, 44 ft. Modern split lanes and 1994 pavement excluded. Period width unknown.'
 }
 if(direction||slug==='parry'||s.block){
   s.section={block:s.block,provisionalFt:s.width,readings:m.segments.map(id=>{
    const p=city.pavement.find(x=>x.sb_id===id)
    return {id,year:p.insp_year,widthFt:p.width_ft||null}
   }),access:m.ways.map(id=>({id,type:osm.ways.find(w=>w.way===id).tags.highway}))}
   s.basis??=s.width===44?'Atlas streetcar corridor analogue car-parry-1. Later split widths excluded.':'Nearby two-way pavement proxy. Not a period measurement.'
   delete s.block
   delete s.width
  }else if(s.grid||approaches[s.id]){
  if(s.grid&&!approaches[s.id])assert.equal(s.grid.length,1)
  const pavement=m.segments.map(id=>city.pavement.find(p=>p.sb_id===id))
  const [block,width]=approaches[s.id]||[]
  const positive=pavement.map(p=>p.width_ft).filter(w=>w>0).sort((a,b)=>a-b)
  if(block){
   if(s.id==='return-browder'){
    assert.equal(width,segments.find(t=>t.id==='trace-browder-south').section.provisionalFt)
    s.basis='Adjacent Cadiz to Canton proxy. Later City Hall site. No period measurement.'
   }else if(slug==='pearl'){
    assert.equal(width,segments[5].section.provisionalFt)
    s.basis='Adjacent Elm to Pacific model. Divided lanes and modern turns do not establish historical width.'
   }else if(slug==='austin'){
    assert.equal(width,48)
    s.basis='Adjacent surveyed grid model width. No measured rail or Ross section.'
   }else{
   const fallback=['record-south-young','return-houston','return-poydras'].includes(s.id)
   assert.equal(width,fallback?(s.id==='return-poydras'?32:52):positive[Math.floor(positive.length/2)],s.id)
   s.basis=s.id==='return-houston'?'Adjoining Elm–Pacific model. Modern directional widths do not establish a full historical section.':fallback?'Adjoining Young–Wood grid width. Study edge only.':'Upper median of positive modern Dallas widths by matched ID. Local variation unresolved.'
  }
  }
  const {cl,cr}=s.grid?.[0]||{}
  s.section={
   ...(block?{block}:{}),
   provisionalFt:width??+((cl+cr)/0.3048).toFixed(2),
   readings:pavement.map(p=>({id:p.sb_id,year:p.insp_year,widthFt:p.width_ft>0?p.width_ft:null})),
   access:m.ways.map(id=>osm.ways.find(w=>w.way===id)).map(w=>({id:w.way,type:w.tags.highway}))
  }
  assert(s.section.provisionalFt>0)
 }
 s.comparison={pavement:m.segments,ways:m.ways,cbd:m.cbd}
 assert(m.end>m.start)
}
// Directional estimates may overlap the surveyed route. Keep them outside station totals.
const review=input.names.filter(o=>!segments.some(s=>s.id===o.id&&s.id!=='estimate-d168d5da7a4f26')&&o.name.toLowerCase().match(new RegExp('^[ns] '+(slug==='stpaul'?'st paul':slug)+' st$'))).map(o=>{
 const links=g.links[o.id]
 const first=o.id==='estimate-d168d5da7a4f26'?1:0
 return {id:o.id,name:o.name,ends:[g.nodes[links[first][0]],g.nodes[links.at(-1)[1]]]}
})
const unmatched=Object.fromEntries([['pavement',city.pavement,'sb_id'],['ways',osm.ways,'way'],['cbd',city.cbd,'CBD_ID']].map(([key,rows,field])=>{
 const used=new Set(segments.flatMap(s=>s.comparison[key]))
 return [key,rows.map(r=>r[field]).filter(id=>!used.has(id))]
}))
// Report proximity only. A short separation does not authorize joining controls.
for(const candidate of review){
 candidate.nearest=candidate.ends.map(point=>{
  const nearest=segments.flatMap(s=>[s.trace[0],s.trace.at(-1)].map((p,i)=>({
   end:i?s.to:s.from,ft:+distance(point,p).toFixed(2)
  }))).sort((a,b)=>a.ft-b.ft)[0]
  return nearest
 })
}
if(slug==='harwood'){
 const meeting=review.find(r=>r.id==='estimate-c6ccea1a0e31bf')
 assert.deepEqual(meeting.nearest[0],{end:segments[0].from,ft:0})
 assert(!review.some(r=>r.id==='estimate-3fec83fec166e4'))
}
for(const [index,s] of segments.entries()){
 assert.equal(s.stationFt[0],index?segments[index-1].stationFt[1]:0)
 if(index&&s.grid&&segments[index-1].grid){
  const common=s.ties.filter(id=>segments[index-1].ties.includes(id))
  assert.equal(common.length,gaps.some(g=>g.to===s.from)?0:1)
 }
}
if(slug==='harwood'){
 const path=segments.find(s=>s.id==='sd-harwood').trace
 for(const [x,y] of [[6094,3485],[6271,3729],[6644,4189]])
  assert(path.some(([u,v])=>u===x&&v===y),'Review South Dallas tie')
}
for(const s of segments.filter(s=>!direction&&slug!=='parry'&&!s.graphTies&&!s.grid&&!parkProxy[s.id]&&!paulControls[s.id]&&!['olive-cedar','pearl-cedar','akard-47350','austin-ross','ervay-gano'].includes(s.id))){
  const links=g.links[s.id]
  const edges=s.id==='estimate-3fec83fec166e4'?links.slice(1):links
  const nodes=[edges[0][0],...edges.slice(0,s.trace.length-1).map(e=>e[1])]
  if(g.nodes[nodes[0]]!==s.trace[0])nodes.reverse()
  s.graphTies=nodes.map(node=>Object.keys(g.links).filter(k=>k!==s.id&&g.links[k].some(([a,b])=>a===node||b===node)))
 }
if(slug==='harwood'){
 const end=segments.at(-1)
 assert(end.graphTies[0].includes('trace-mckinney-north'))
 assert(end.graphTies.at(-1).includes('estimate-2d58056f35a86b'))
 const park=segments.find(s=>s.id==='trace-harwood-south')
 assert(park.graphTies.slice(0,2).every(t=>t.includes('estimate-3fec83fec166e4')))
}
if(slug==='record'){
 assert.deepEqual(segments.at(-1).graphTies.slice(1).flat(),['trace-ross','trace-corbin-west','return-munger','return-mckinney'])
}
if(slug==='akard'){
 assert(segments[0].graphTies[1].includes('trace-blakeney'))
 assert.deepEqual(segments[0].comparison.pavement,[33562])
 assert.deepEqual(segments.at(-1).comparison.pavement,[47350])
 assert(segments[2].graphTies[0].includes('return-canton'))
 assert(segments.at(-2).graphTies[4].includes('trace-ross'))
 assert(segments.at(-2).graphTies.at(-1).includes('trace-mckinney-north'))
 const south=segments.find(s=>s.id==='dt-akard-jackson-commerce').section
 assert.deepEqual(south.readings.map(p=>p.widthFt),[null,null])
 assert.deepEqual(south.access,[{id:322124919,type:'pedestrian'}])
 assert.equal(segments.find(s=>s.id==='dt-akardn-commerce-main').section.readings[0].widthFt,22)
 assert(segments.find(s=>s.id==='dt-akard-jackson-commerce').ties.includes('IN-027'))
 assert(segments.find(s=>s.id==='dt-akardn-commerce-main').ties.includes('IN-028'))
}
if(slug==='poydras'){
 assert(segments.every(s=>!s.comparison.pavement.length&&!s.comparison.ways.length))
 assert.equal(segments[1].section.provisionalFt,32)
 history.find(h=>h.id==='dt-poydras-main-elm').later='One Main Place nomination, General Setting and Map 5. Later abandonment. https://dallas.gov/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Resources%20Page/One%20Main%20Place%20National%20Register%20Nomination%20Report.pdf'
 history.at(-1).conflict='Survey A4 and A5 support the Elm–Pacific trace. The 1941 directory p. 1301 stops at Elm. Retain alignment provisionally, access unconfirmed.'
}
// Pin gaps in modern coverage independently of the historical line.
if(slug==='austin'){
 assert.deepEqual(segments[5].comparison.pavement,[])
 assert.deepEqual(segments[1].section.readings.map(r=>r.widthFt),[null])
 assert(unmatched.ways.includes(626820287))
}
if(slug==='ervay'){
 const south=segments[0]
 Object.assign(history[0],{sheets:history[1].sheets,note:'Forest to Hickory via South Boulevard, Park Row and Corinth. Modern graph estimate with period destination and priority crossings. Exclude Colonial branch. Confirm the 1947 fork.'})
 assert(south.graphTies.at(-1).includes('estimate-c64c5ad7896d2c'))
 assert(south.trace.some(([x])=>x===6284.08))
 assert(south.section.readings.some(p=>p.id===63447&&p.widthFt===null))
 assert.deepEqual(segments.at(-1).graphTies.at(-1),['trace-akard','trace-ross'])
 assert.deepEqual(unmatched.pavement,[34463,112455,32734])
}
if(slug==='stpaul'){
 for(const [i,note] of [[0,'Former Sealy. Dallas via Richardson to Kelly. Santa Fe tie unresolved.'],[2,'Former Rowley runs from Beaumont toward Gano. The Hickory and Lear listings and Sanborn lots rule against a through street to Corinth.'],[5,'Corsicana and St. Louis in printed order. Graph estimate before freeway construction.']])
  Object.assign(history[i],{sheets:paulSource,note})
 assert.deepEqual(segments[1].comparison.pavement,[88624])
 assert.deepEqual(segments[3].comparison.pavement,[104039])
 assert.deepEqual(unmatched.pavement,[105052,105050,33312,105051,105049,105048,116245,46673])
 assert(segments.at(-1).graphTies.at(-1).includes('trace-mckinney-north'))
}
if(slug==='pearl'){
 assert(segments[4].ties.includes('IN-052')&&segments[5].ties.includes('IN-053'))
 assert(segments[6].graphTies[5].includes('trace-ross'))
}
if(slug==='martin'){
 assert.deepEqual(segments[0].ties.sort(),['IN-007','IN-023'])
 assert.deepEqual(unmatched.pavement,[35894])
 assert.deepEqual(segments[0].section.readings,[])
 history[0].note+=' 1941 directory p. 1253 https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1261/ lists Main to Commerce before a separate West Dallas heading. Directory 1944-45 p. 1749 lists 107 Martin. See https://texashistory.unt.edu/ark:/67531/metapth806908/m1/5290/ and https://www.davenportandwiggins.com/id5.html for later block merger. Exclude the Cheyenne Road namesake and its sidewalks. Verify vacation date and both entrances against plats.'
}
if(slug==='market'){
 const north=segments.at(-1)
 assert.deepEqual(north.graphTies.slice(1).flat(),['trace-ross','trace-corbin-west','return-munger'])
 assert.deepEqual(unmatched.cbd,['1043.01'])
 assert.deepEqual(unmatched.ways,[9986363,1416618342,1416618343])
 assert.deepEqual(unmatched.pavement,[])
 assert.equal(north.section.readings.find(r=>r.id===62120).widthFt,null)
 history[0].note+=' Omit the three modern ways south of Young and CBD 1043.01 toward Jefferson. Viaduct opened February 1973 per https://oakcliff.advocatemag.com/2018/01/past-present-skylines-streetcars-houston-street-viaduct-trinity-river-downtown-dallas/ . Earlier rail access unresolved.'
 history.at(-1).note+=' Avery at Pacific in 1944-45 directory p. 1397 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/4938/ . Modern plan 1043.08 to .10 reports 21 feet versus 27 on 1978 pavement. Use inspected proxy only. Neither proves historical width or flow.'
}
if(slug==='olive'){
 assert.deepEqual(segments[0].grid,[])
 assert.deepEqual(segments[0].ties.sort(),['IN-051','IN-211'])
 assert.deepEqual(segments.at(-1).comparison.pavement,[47056])
 assert.deepEqual(unmatched.pavement,[46718,60397,60396,46812,47150,47157,118179])
 history[0].note+=' No separate grid profile. Use modern 44695 as a width proxy. Ordinance index pp. 12 and 14 for extension to Elm.'
 history[1].note+=' Compare Cochran in the guide with San Jacinto in the name index. Widening and rename leads on pp. 57-58 and 61 https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf#page=61 . Exclude divided approaches from historical lane counts.'
}
if(slug==='browder'){
 assert.deepEqual(unmatched.pavement,[])
 assert.deepEqual(segments.slice(6,8).map(s=>s.comparison.pavement),[[],[]])
 assert.deepEqual(segments.at(-1).section.access,[{id:10008378,type:'pedestrian'}])
 assert.deepEqual(segments.at(-1).ties.sort(),['IN-029','IN-063'])
 history[0].note+=' Santa Fe listing places the end between Gould and McKee. Dallas 51791 does not reach the tie. See https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf#page=203 .'
 history[3].note='Continue to Corsicana. Sanborn 1950 sheet 72 identifies Browder on both sides of the crossing. Count pavement 33070 only on the adjoining Cadiz reach.'
 history[5].note='Sanborn 1950 sheets 59 and 72 place Browder on both sides of Cadiz. Check period access across the junction.'
 history[6].note+=' Modern secondary ways east of the study line do not replace the Marilla control. Check City Hall acquisition plans and index p. 230.'
}
if(slug==='murphy'){
 const [south,north]=segments
 assert.deepEqual(south.ties.sort(),['IN-008','IN-024'])
 assert.deepEqual(north.ties.sort(),['IN-008','IN-043'])
 assert.deepEqual(south.section.readings.map(p=>[p.id,p.widthFt]),[[87049,null],[84806,null]])
 assert.deepEqual(south.section.access,[{id:9977929,type:'service'}])
 assert.equal(osm.ways.find(w=>w.way===9977929).tags.motor_vehicle,'destination')
 assert.deepEqual(north.comparison,{pavement:[],ways:[],cbd:[]})
 const guide=' 1944-45 directory p. 1386 https://texashistory.unt.edu/ark:/67531/metapth806908/m1/1380/ lists separate North and South headings before Murray.'
 history[0].note+=guide+' WPA guide https://digital.library.unt.edu/ark:/67531/metadc28336/m1/373/ places Santa Fe at the head of Murphy. Modern Murphy Drive is a driveway. Check Murphy Plaza action https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf#page=223 .'
 history[1].note+=guide+' Whittle side entrance at 111. Check vacation plat against the redevelopment described in https://flashbackdallas.com/2016/02/08/main-murphy-ca-1907/ . No modern street match.'
}
if(slug==='kendall'){
 const [s]=segments
 assert.deepEqual(s.ties,['IN-025','IN-060'])
 assert.equal(s.section.provisionalFt,21)
 assert.deepEqual(s.comparison,{pavement:[],ways:[],cbd:[]})
 history[0].note+=' Dallas directory 1938 https://texashistory.unt.edu/ark:/67531/metapth806911/m1/1806/ separates the Thibet and Lucas Drive changes. Compare 1934-35 https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1798/ . The 1880 Jackson to Wood entry https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf#page=8 vol. 1-A pp. 494-495 cannot show an open extension in 1947. Use mapped Jackson tie over displaced game junction. Blue Bonnet Hotel on east face. Check plats for closure and entrances.'
}
if(slug==='lane'){
 const [s]=segments
 assert.deepEqual(s.ties,['IN-030','IN-064'])
 assert.deepEqual(s.comparison,{pavement:[61159],ways:[9988226],cbd:['1036.01']})
 assert.equal(city.cbd[0].EX_PAV,'34')
 assert.equal(city.cbd[0].EX_ROW,'50')
 assert.deepEqual(city.walks.map(w=>w.WIDTH),[0,0])
 assert.deepEqual(city.signals.filter(x=>localSignal(x.name)).map(x=>x.name),['Commerce-Lane'])
 history[0].note+=' D5C west face, 201 Lane. See https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Dallas%20Power%20and%20Light%20Building%20Ord%2025893.pdf#page=13 and 1915 Jackson listings https://texashistory.unt.edu/ark:/67531/metapth806923/m1/117/ . D5E opposite. Exclude Prather east of Ervay. Jackson J07 closure stops 350 ft west. Plan 1036.01 agrees with the 2025 inspection on pavement only. Walk zeros unknown. Check 1947 guide, traffic orders and terminal plan for curb access.'
}
if(slug==='parkavenue'){
 const north=segments.at(-1)
 assert.deepEqual(north.ties,['IN-180','IN-195'])
 assert.deepEqual(unmatched,{pavement:[82818],ways:[450849624],cbd:[]})
 for(const rows of [city.context,osm.contextWays]){
  for(const name of ['KELLY','CORINTH','GANO','CANTON','MARILLA','PARK AV'])assert(rows.some(r=>r.name?.toUpperCase().includes(name)))
 }
 assert(!city.signals.some(x=>localSignal(x.name.replace(/park ave/i,'parkavenue'))))
 assert.equal(segments[8].section.readings.find(r=>r.id===106813).widthFt,null)
 assert.deepEqual(north.comparison.ways,[618616666])
 history[8].note='Sanborn 1950 sheet 61 shows 800 Park facing the triangular junction and the rail line on Marilla. '+parkGuide+' supports the Park name via Canton and Cadiz. The 1937 crossing order differs. CBD 1050.04 reports 30 ft versus 26 on 32205 dated 1957. Keep separate from the other Marilla approach.'
 history[9].note='Sanborn 1950 sheet 60 shows 525 Park at Marilla. Keep the turn outside Park stationing. '+parkGuide+' lists power distribution opposite the even-numbered businesses. Check block 53 and park acquisition plans. Exclude modern dead ends and service way 450849624.'
 history[10].note+=' '+parkGuide+' gives Wood as the start. Trezevant and Cochran at 417-423. Modern 68359 and service way 618616666 stop short of Wood. Extrapolated width only.'
}
// Check each section before copying a visitor draft, including one-block streets.
for(const s of segments){
 assert(s.section?.provisionalFt>0&&s.trace.length>=2,s.id)
 assert(history.some(h=>h.id===s.id&&h.note&&(h.sheets||/^D301\b/.test(h.note))),s.id)
}
if(slug==='prather'){
 const [s]=segments
 assert.deepEqual(s.ties,['IN-032','IN-066'])
 assert.deepEqual(s.comparison,{pavement:[32424],ways:[9972994],cbd:[]})
 assert.deepEqual(city.walks.map(x=>x.WIDTH),[6.27,0])
 assert.equal(city.pavement[0].Dalroads_ID,48671)
 history[0].note+=' D6W-P07 at 215 anchors the west face, not a door. Compare D6E before locating access. 1933–34 guide https://texashistory.unt.edu/ark:/67531/metapth806915/m1/1840/ separates Prather Lane (Hunter). Ordinance index p.114 subarea at Commerce does not establish closure. Ignore zero walk and 2026 seal for period dimensions.'
}
if(slug==='stone'){
 const [s]=segments
 assert.deepEqual(s.ties,['IN-012','IN-047'])
 assert.deepEqual(city.pavement.map(p=>p.Dalroads_ID),[400688,153492])
 assert.deepEqual(s.comparison.pavement,[87081,62144])
 assert.equal(s.section.access[0].type,'pedestrian')
 assert(s.section.readings.every(x=>x.widthFt===null))
 s.section.block='Main to Elm'
 history[0].note+=' 1941 directory https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1348/ confirms both ends. B8E-P11 Praetorian at Main opposite B8W. See 1952 photo https://mavmatrix.uta.edu/specialcollections_squirehaskinsphotography/2799/ for comparison only. Commercial restriction lead in ordinance index p.65, check repeal. Stone Place has two disconnected pavement records. Neither establishes a historical break or width.'
}
if(slug==='parry'){
 assert.deepEqual(city.pavement.filter(p=>[30899,45499,31550,31647,43197,43196].includes(p.sb_id)).map(p=>p.Dalroads_ID),[45830,78213,47032,74367,74366,47330])
 const matched=segments.flatMap(s=>s.comparison.pavement)
 assert.equal(new Set(matched).size,matched.length)
 assert.deepEqual(unmatched.pavement,[108662,32545])
 assert.equal(segments.length,16)
 assert.equal(city.pavement.find(p=>p.sb_id===30899).cons_year,1940)
}
if(direction){
 const used=segments.flatMap(s=>s.comparison.pavement)
 assert.equal(new Set(used).size,used.length)
 for(const s of segments)assert(s.section.readings.every(r=>r.widthFt===null||r.widthFt>0))
}
if(slug==='exposition'){
 assert.deepEqual(unmatched.pavement,[32908,32528,32443,103055,32866,44700])
 assert.equal(segments[0].graphTies[0].includes('estimate-8047884c840383'),true)
}
if(slug==='mckinney'){
 assert.deepEqual(unmatched.pavement,[9448,12281,13758,12280,12255,13700,82617,82403,82641])
 assert.deepEqual(segments.slice(0,2).map(s=>s.comparison.cbd),[['1044.01'],['1044.02']])
 assert.deepEqual(segments.flatMap(s=>s.section.readings.filter(r=>r.widthFt===null).map(r=>r.id)),[62259,46500,41559,44160])
}
if(slug==='jeffersonblvd'){
 assert.equal(segments.length,59)
 assert.deepEqual(segments.at(-1).comparison.pavement,[])
 assert.deepEqual(segments.flatMap(s=>s.section.readings.filter(r=>r.widthFt===null).map(r=>r.id)),[59556,61388])
 assert.equal(unmatched.pavement.length,79)
 const line=[segments[0].trace[0],...segments.flatMap(s=>s.trace.slice(1))]
 for(let i=2;i<line.length;i++){
  const [a,b,c]=line.slice(i-2,i+1)
  assert((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])>0,'Review reversal at '+b)
 }
}

if(slug==='tremont'){
 const lost=segments.find(s=>s.id==='tremont-glasgow')
 assert.deepEqual(lost.comparison.pavement,[])
 assert.deepEqual(lost.section.readings,[])
 assert.deepEqual(lost.section.access,[])
}
if(slug==='seventh'){
 assert.deepEqual([...unmatched.ways].sort((a,b)=>a-b),[9971489,10002151,10002160])
 assert(osm.ways.filter(w=>unmatched.ways.includes(w.way)).every(w=>w.geometry.every(p=>p[0]<-96.93)))
 for(const [i,s] of segments.entries())for(const id of s.comparison.pavement){
  assert.equal(city.pavement.find(p=>p.sb_id===id).name,i<16?'W 7TH ST':'E 7TH ST')
 }
}
if(slug==='bowen')assert.deepEqual(unmatched.pavement,[])
if(slug==='haskell')assert.deepEqual(segments.flatMap(s=>s.section.readings.filter(r=>r.widthFt===null).map(r=>r.id)),[43675])
if(slug==='colonial'){
 assert.deepEqual(unmatched.pavement,[110852])
 assert.deepEqual(segments[6].comparison.pavement,[])
 assert.deepEqual(segments[6].comparison.ways,[])
 assert.equal(segments[20].section.readings.find(r=>r.id===43300)?.widthFt,null)
}
const result={review,unmatched,target:input.manifest.target,status:'in-progress',direction:direction||'south to north',
 units:'Atlas feet for traces. Grid offsets in metres. Grid profiles are provisional.',history,segments,gaps:decisions}
fs.writeFileSync('reports/'+slug+'-draft.json',JSON.stringify(result,null,2)+'\n')
console.table(segments.map(s=>[s.id,s.stationFt.join('-'),s.comparison.pavement.join(),s.ties.join()]))
console.log(decisions)
