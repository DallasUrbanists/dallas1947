const districts = [
 ['downtown','Downtown',-96.8003,32.7801,'The first playable district spans the streetcar corridor, commercial blocks and Union Station.'],
 ['uptown','Uptown',-96.8031,32.7972,'Trace the streets north of Downtown and study routes serving State–Thomas.'],
 ['east','Old East Dallas',-96.7768,32.7974,'Compare East Dallas street grids, homes and commercial corridors with period maps.'],
 ['deep','Deep Ellum',-96.7831,32.7831,'Connect the business district east of Downtown to its rail and transit history.'],
 ['south','South Dallas',-96.7728,32.7656,'Survey residential blocks, local businesses and connections toward Fair Park.'],
 ['cedars','The Cedars',-96.7939,32.768,'Trace the street grid south of Downtown and its connections across the tracks.'],
 ['cliff','Oak Cliff',-96.8245,32.7568,'Study the river crossings and the transit connections to neighborhoods west of the Trinity.']
]
// A check represents a single testable statement. The unit of historical evidence may
// be much narrower than the modeled object (e.g. presence versus height).
const metrics=['Research','Built','Complete']
const phases=['Released','Now','Next','Later']
const milestones=[
 ['Downtown foundations',0,'Identify each surveyed section and trace its plan.','Walk the first commercial blocks and inspect the survey.','Building Sync 005'],
 ['Transportation',0,'Compare routes, equipment and operating rules.','Ride the local network and change service days.','Transportation 01'],
 ['Architectural accuracy',1,'Check heights, façades and street dimensions against dated evidence.','Review the current model and correct estimates.'],
 ['A living downtown',2,'Verify entrances, hours, traffic and pedestrian activity.','Connect shops and public spaces to daily routines.'],
 ['The historical weekend',2,'Separate printed listings from confirmed journeys and events.','Match the local clock to each of the three days.'],
 ['Beyond downtown',3,'Inventory the adjoining streets, buildings and crossings.','Extend the playable area into neighboring districts.'],
 ['A connected city',3,'Verify links between neighborhoods and rules for transfers.','Enable journeys across the district boundaries.'],
 ['Dallas in 1947',3,'Review the municipal boundary and remaining gaps.','Connect the planned districts into one explorable city.']
]
const group=(name,children,pool=false)=>({name,children,pool})
const pct=v=>v===0?'0%':v===1?'100%':v<.005?'<1%':v>=.995?'>99%':Math.round(v*100)+'%'
const trusted=e=>e==='Probable'||e==='Confirmed'
const implemented=e=>e==='Built'||e==='Needs revision'
const mean=items=>metrics.map((_,i)=>items.reduce((n,x)=>n+x.score[i],0)/items.length)
const bySection=new Map(),records=new Map(),byKey=new Map()
function sectionRow(b){
 const source='D08 · sheet '+b.sheet+' · '+b.id+(b.status==='predecessor'?' · D09 comparison':'')
 const visible=b.pieces>0, built=visible?'Built':'Not started'
 const e={confirmed:'Confirmed',probable:'Probable',inferred:'Inferred',unresolved:'Unknown'}[b.confidence]
 const site=visible?b.id:null
 const field=(field,name,evidence,review,phase,note,goal)=>({
  key:'section/'+b.id+'/'+field,site,name,evidence,review,phase,goal,record:[source,note],build:review==='mismatch'?'Needs revision':built
 })
 const height=b.heightFt
 const difference=height!=null&&visible&&Math.abs(height*.3048-b.heightM)>.001
 const present=b.status==='predecessor'?'The game uses the earlier structure.':visible?'The game includes this section.':'This section is on hold and absent from the game.'
 const details=b.name&&b.address?b.address+' · ':''
 const row=group((b.name||b.address||'Unidentified section')+' · '+b.id,[
  field('presence','Presence in March 1947',e,visible&&trusted(e)?'match':'pending',0,
   details+present+' The presence assessment comes from the survey. The later Sanborn revisions alone cannot establish a specific day.',
   'Check the building’s presence against dated photographs, directory entries and alteration records.'),
  field('plan','Footprint alignment','Inferred','pending',0,
   (b.status==='predecessor'?'The outline comes from the revised sheet. The earlier building’s exact extent is unknown. ':'The map preserves the registered plan. ')+(visible?'The game uses '+b.pieces+' modeled '+(b.pieces===1?'piece':'pieces')+' fitted to the gameplay grid.':'The footprint has been traced but is withheld from the model.')+' Its exact March 1947 edges remain open.',
   'Compare each exterior edge with a dated survey and verify alterations before March 1947.'),
  field('height','Maximum height',visible||height!=null?'Inferred':'Unknown',difference?'mismatch':'pending',2,
   (visible?'The modeled high point is '+b.heightM.toFixed(3)+' m. ':'There is no modeled height. ')+
   (height!=null?'The sheet gives '+height+' ft ('+(height*.3048).toFixed(3)+' m). '+(visible?(difference?'The model differs from the printed measurement. ':'The two values agree to 1 mm after conversion. '):''):'No single unqualified height was transcribed. ')+
   'Revisions continue through May 1950. Check the date independently.',
   'Verify the roof and parapet height for March 1947, including any intervening additions.')
 ])
 row.section=b.id;row.caption=b.name?b.address:'';bySection.set(b.id,row)
 return row
}
function buildings(){
 const blocks=new Map()
 for(const b of atlas.buildings){
  if(b.status==='excluded')continue
  if(!blocks.has(b.block))blocks.set(b.block,new Map())
  const sites=blocks.get(b.block),k=b.name||b.id
  if(!sites.has(k))sites.set(k,[])
  sites.get(k).push(sectionRow(b))
 }
 return group('Buildings',Array.from(blocks,([block,sites])=>group('Block '+block,
  Array.from(sites,([name,rows])=>rows.length===1?rows[0]:group(name,rows,true)),true)),true)
}
function pendingArea(d){
 const item=(id,name,phase,goal)=>({
  key:'plan/'+d[0]+'/'+id,name,phase,goal,build:'Not started',evidence:'Not started',review:'pending',
  record:['Project plan · '+d[1],d[4]+' The first inventory for this district is still pending.']
 })
 return group(d[1],[
  group('Physical Structures',[
   item('blocks','Buildings & landmarks',5,'Identify period plans and inventory primary building sections.'),
   item('streets','Streets & sidewalks',5,'Trace former street connections and document widths.'),
   item('edge','District coverage',7,'Compare the study area with dated municipal records.')]),
  group('Systems',[
   item('service','Transit routes & schedules',6,'Document the routes and verify each service day independently.'),
   item('movement','Movement & destinations',6,'Check entrances, travel patterns and connections to Downtown.'),
   item('hours','Shops & daily life',7,'Collect dated tenant listings, opening hours and events.')])])
}
function measure(node,id,parent){
 node.id=id;node.parent=parent;node.path=parent?[...parent.path,node.name]:[node.name]
 records.set(id,node)
 if(node.children){
  if(!node.children.length)throw Error('Empty group '+node.name)
  node.children.forEach((c,i)=>measure(c,id+'-'+i,node))
  node.leaves=node.children.flatMap(c=>c.leaves)
  node.score=mean(node.pool?node.leaves:node.children)
 }else{
  if(!node.key||byKey.has(node.key))throw Error('Duplicate check '+node.key)
  byKey.set(node.key,node)
  const r=trusted(node.evidence),b=implemented(node.build)
  node.leaves=[node];node.score=[+r,+b,+(r&&b&&node.review==='match')]
 }
 return node
}
const trees=districts.map((d,i)=>measure(i?pendingArea(d):group('Downtown',[
 group('Physical Structures',[buildings(),snapshot.streets,...snapshot.physical]),
 group('Systems',snapshot.systems)
]),String(i),null))
const city=trees[0]
const scores=d=>trees[districts.indexOf(d)].score
const citywide=mean(trees)
const tasks=trees.flatMap(n=>n.leaves)
const counts=items=>metrics.map((_,i)=>items.reduce((v,n)=>v+n.score[i],0))
const format=n=>n.toLocaleString('en-US')
const siteIndex=new Map(atlas.buildings.filter(b=>b.pieces>0).map((b,i)=>[b.id,i]))
const cite=check=>[...new Set(check.record.join(' ').match(/\bD\d{2,3}\b/g)||[])]
const searchText=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9½]+/g,' ').trim()
for(const n of tasks){
 n.search=searchText([...n.path,n.parent?.caption||'',n.key,n.evidence,n.build,n.record[0],n.site||''].join(' '))
}
