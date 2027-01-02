import assert from 'node:assert/strict'

// Reviewed World Map spellings only. Never strip arbitrary suffixes (Bryan
// Parkway and Bryan Street, for example, are different alignments).
const spellings={
 kenwell:["Kenwell","Kenwell St"],
 capitol:["Capitol","Capitol Ave"],
 canton:["Canton","Canton St"],
 oakland:["Oakland","Oakland Ave","N Oakland Ave","S Oakland Ave"],
 university:["University","University Blvd","W University Blvd","E University Blvd"],
 record:['Record'],houston:['Houston'],austin:['Austin'],market:['Market'],
 olive:['Olive'],stpaul:['St. Paul'],mckinney:['McKinney'],bowen:['Bowen'],
 prestonrd:['Preston Road','Preston Rd'],
 good:['Good','Good St','N Good St','S Good St'],
 swiss:['Swiss','Swiss Ave'],
 mcmillan:['McMillan','McMillan Ave','Mcmillan Ave','Mc Millan Avenue'],
 latimer:['Latimer','Latimer St','N Latimer St','S Latimer St'],
 field:['Field','Field St','N Field St','S Field St'],
 douglas:['Douglas','Douglas Ave','N Douglas Ave','S Douglas Ave'],
 lemmon:['Lemmon','Lemmon Ave','E Lemmon Ave','W Lemmon Ave'],
 bryanparkway:['Bryan Pkwy'],
 saner:['Saner','Saner Ave','E Saner Ave','W Saner Ave'],
 griffin:['Griffin','Griffin St','N Griffin St','S Griffin St'],
 skillman:['Skillman','Skillman St'],
 henderson:['Henderson','N Henderson Ave','S Henderson Ave'],
 peak:['Peak','N Peak St','S Peak St'],
 maple:['Maple','Maple Ave'],
 abramsparkway:['Abrams Pkwy'],
 abrams:['Abrams','Abrams Rd'],
 hawkins:['Hawkins','Hawkins St'],
 preston:['Preston','Preston St'],
 ross:['Ross','Ross Ave'],
 sixth:['Sixth','Sixth St','E 6th St','W 6th St'],
 beckley:['Beckley','N Beckley Ave','S Beckley Ave'],
 gaston:['Gaston','Gaston Ave'],
 viaduct:['Houston St Viaduct','Houston Street Viaduct'],
 marsalis:['Marsalis','N Marsalis Ave','S Marsalis Ave'],
 fairview:['Fairview','Fairview Ave'],
 forney:['Forney','Forney Rd'],
 exline:['Exline'],
 prescott:['Prescott','Prescott Ave'],
 paulus:['Paulus','N Paulus Ave'],
 lancaster:['Lancaster','Lancaster Rd','S Lancaster Rd'],
 waverly:['Waverly','Waverly Dr','N Waverly Dr','S Waverly Dr'],
 tate:['Tate','Tate St'],
 cantegral:['Cantegral','Cantegral St'],
 brandon:['Brandon','Brandon St'],
 tyler:['Tyler','Tyler St','Tyler Ave','N Tyler St','S Tyler St','N Tyler Ave','S Tyler Ave'],
 tremont:['Tremont','Tremont St'],
 marlborough:['Marlborough','Marlborough Ave','N Marlborough Ave','S Marlborough Ave'],
 hillcrest:['Hillcrest','Hillcrest Ave'],
 eighth:['Eighth','East Eighth','West Eighth','W 8th St','E 8th St'],
 burlington:['Burlington','Burlington Blvd'],
 brooklyn:['Brooklyn','E Brooklyn Ave','W Brooklyn Ave'],
 throckmorton:['Throckmorton','Throckmorton St'],
 columbia:['Columbia','Columbia Ave'],
 bishop:['Bishop','N Bishop Ave','S Bishop Ave'],
 state:['State','State St'],
 liveoak:['Live Oak','Live Oak St'],
 corinth:['Corinth','Corinth St'],
 harwood:['Harwood','N Harwood St','S Harwood St'],
 akard:['Akard','S Akard St'],lamar:['Lamar','S Lamar St'],ervay:['Ervay','S Ervay St'],
 parry:['Parry','Parry Ave'],exposition:['Exposition','Exposition Ave'],
 jeffersonblvd:['West Jefferson','East Jefferson','W Jefferson Blvd','E Jefferson Blvd'],
 forest:['Forest','Forest Ave'],haskell:['Haskell','N Haskell Ave','S Haskell Ave'],
 second:['Second','2nd Ave'],edgefield:['Edgefield','N Edgefield Ave'],
 beacon:['Beacon','N Beacon St'],bryan:['Bryan','Bryan St'],
 matilda:['Matilda','Matilda St'],cole:['Cole','Cole Ave'],
 cedarsprings:['Cedar Springs','Cedar Springs Rd'],
 colorado:['Colorado','E Colorado Blvd','W Colorado Blvd'],
 colonial:['Colonial','Colonial Ave'],lindsley:['Lindsley','Lindsley Ave'],
 myrtle:['Myrtle','Myrtle St'],seventh:['West Seventh','W 7th St']
}

export function atlasStreetObjects(objects,inventory){
 const names=new Map([
  ['Main','Main Street'],['Main St','Main Street'],
  ['Pacific','Pacific Avenue'],['Pacific Ave','Pacific Avenue'],
  ['Commerce','Commerce Street'],['Commerce St','Commerce Street'],
  ['West Commerce','Commerce Street'],['W Commerce St','Commerce Street']
 ])
 for(const r of inventory.streets){
  if(!r.visitor)continue
  for(const alias of spellings[r.visitor.slug]||[]){
   assert(!names.has(alias),'Ambiguous street spelling '+alias)
   names.set(alias,r.visitor.name)
  }
 }
 // Keep the game graph, service paths, object IDs and source spellings intact.
 const result=objects.map(f=>{
  if(f.type!=='street')return f
  const name=names.get(f.name)
  return name?{...f,streetTitle:name,label:f.label?name:''}:f
 })
 function feature(alias,start,end){
  const hits=result.filter(f=>f.name===alias&&f.paths.length===1&&
   String(f.paths[0][0])===String(start)&&String(f.paths[0].at(-1))===String(end))
  assert.equal(hits.length,1,'Review World Map control '+alias+' '+start)
  return hits[0]
 }
 const sections=slug=>inventory.streets.find(r=>r.draft===slug)?.sections
 // The Forney car label falls on the last Haskell approach to Dolphin.
 // Show the road east of the terminal without moving the service path.
 const forney=sections('forney')
 if(forney){
  const car=feature('Forney',[18730,-1964],[19113,-1950])
  assert.deepEqual(forney[0].points[0],car.paths[0].at(-1))
  car.paths=forney.map(s=>s.points)
  car.width=24
 }
 const cedar=sections('cedarsprings')
 if(cedar){
  const trace=block=>cedar.find(s=>s.block===block).points
  const bend=trace('Woodrow to Gillespie'),shared=trace('Gillespie to Turtle Creek at Bowen')
  const south=feature('Cedar Springs Rd',[-1733,-8082],[-1782,-9387])
  const cut=south.paths[0].findIndex(([x,y])=>x===-1863&&y===-8686)
  assert(cut>0)
  south.paths=[[...south.paths[0].slice(0,cut),...bend]]
  // link-18 is a bus shortcut. End the road at the p48-cedar junction
  // instead of drawing a diagonal that bypasses Bowen and duplicates Hood.
  const tie=feature('Cedar Springs',[-1782,-9387],[-2150,-10894])
  const north=feature('Cedar Springs',[-1335,-10142],[-3452,-12104])
  assert.deepEqual(bend.at(-1),shared[0])
  assert.deepEqual(shared.at(-1),north.paths[0][0])
  tie.paths=[shared]
 }
 if(sections('harwood')){
  const park=feature('S Harwood St',[3927,1182],[4863,1777])
  const path=sections('harwood').find(s=>s.block==='Hickory to City Park').points
  park.paths=[[...path].reverse()]
 }
 if(sections('cole')){
  // The last chord of the streetcar fit runs on Lemmon, outside Cole.
  const cole=feature('Cole',[-473,-9428],[-13,-10747])
  const turn=cole.paths[0].at(-2)
  assert.deepEqual(turn,[156,-10577])
  const i=result.findIndex(f=>f.type==='street'&&f.name==='Lemmon approach'&&String(f.paths[0][0])==='-13,-10747')
  assert(i>=0)
  result[i]={...result[i],paths:[[turn,...result[i].paths[0]]]}
  cole.paths=[cole.paths[0].slice(0,-1)]
 }
 return result
}
