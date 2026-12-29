// Only publish small evidence statements. Source titles and public links are in sources.json.
// A function's presence establishes implementation only. Historical agreement needs its own test.
const group=(name,...children)=>({name,children})
function check(id,name,phase,evidence,build,source,note,goal,comparison,site){
 const review=build==='Built' && typeof comparison==='boolean' ? (comparison?'match':'mismatch'):'pending'
 return {name,key:'city/'+id,phase,evidence,build:review==='mismatch'?'Needs revision':build,review,goal,record:[source,note],site}
}
export function cityLife(read){
 const source=stem=>read('src/'+stem+'.ts')
 const has=(stem,...markers)=>markers.every(marker=>source(stem).includes(marker))
 const status=ok=>ok?'Built':'Not started'
 const live=JSON.parse(read('transport/local/services.json'))
 const weekend=JSON.parse(read('transport/weekend/weekend.json'))
 const stations=has('fleet','function drawFixed','railCenters','function localWires')
 const horse=has('magnolia','function pegasus','for(let side of [-1,1])')&&has('render','placement(mount(t))')
 const distance=Number(source('magnolia').match(/side\*\(([0-9.]+)\+d/)?.[1])*2
 const display=has('neiman','function* buildNeiman','windowSet(q')&&has('ervay','function windowSet')
 const physical=[
  group('Landmarks & storefronts',
   group('Magnolia Building',
    check('pegasus','Pegasus panel spacing',0,'Probable',status(horse&&Number.isFinite(distance)),'D52 · Magnolia nomination, section II',
     'The landmark history describes two panels set 14 ft apart. The model separates the two silhouettes by '+(Number.isFinite(distance)?(distance/.3048).toFixed(2)+' ft':'an undetermined distance')+'. The check allows about 0.033 ft for rounding.',
     'Check the support structure and neon layout separately.',Math.abs(distance-14*.3048)<.01,'C9-P17'),
    check('magnolia','Pre-1948 entrance',2,'Probable',status(has('magnolia','ionic(x,grade','MAGNOLIA BUILDING','base([L,F],[R,11.98],7,true)')&&has('render','drawMagnolia(eye')),'D52 · Magnolia Building',
     'The entrance predates the 1948 storefront changes. The model has a dedicated frontage. Its exact arch and materials await comparison.',
     'Compare the entrance with pre-remodeling photographs.',null,'C9-P17')),
   check('wilson','Wilson Building façade',2,'Probable',status(has('wilson','function* buildWilson','function portal','function corner')&&has('render','drawWilson(eye,benchmark)')),'D08 · D09 · D132 · D133 · Main at Ervay',
    'The model follows the surveyed wings and courts. Later photographs guide the W capitals, carved entrance, paired eagles and upper window heads.',
    'Check the shop doors, awnings, court bays and cornice against dated 1947 photographs.',null,'B8E-P10'),
   check('arcade','Adolphus on Commerce',2,'Probable',status(has('adolphus','rings.P22','function mansard','function archBay')&&has('render','drawHotel(eye)')),'D19 · D48 · Adolphus Hotel',
    'Evidence separates the original building and annexes from the 1951 tower. The model has five arches on Commerce, a terrace on the west annex and the earlier Main arcade.',
    'Verify the rooftop garden, sculpture and weekend shop signs against period photographs.',null,'C8-P22'),
   check('neiman','Neiman Marcus storefront',2,'Probable',status(display),'D129 · D130 · D131 · 1618 Main',
    'The store expanded before 1947. The model includes custom windows and signage. The exact displays remain open.',
    'Check the March display windows against photographs.',null,'C9-P14'),
   check('skillern','Skillern’s interior',3,'Inferred',status(has('store','function storeWalk','function buildStore')),'D22 · D23 · Commerce at Record',
    'A 1946 photograph places the shop on the corner. Its two records describe the same image. The walkable interior and counter are interpretive.',
    'Find an interior photograph or tenant plan for the corner branch.',null,'C2-P11'),
   check('plaza','Ferris Plaza paths',2,'Inferred',status(has('ferris','function plazaGarden')),'D01 · D08 · Ferris Plaza',
    'The game models paths and planting. The aerial and the revised map provide reference points for comparison.',
    'Register garden edges against the dated aerial.')),
  group('Vehicles & infrastructure',
   group('City fleet',
    ...[['tram','Streetcar',251],['trolley','Trolley coach',30],['bus','Motor bus',248]].map(([kind,label,number])=>
     check('fleet/'+kind,label+' fleet allowance',1,'Probable',status(Number.isFinite(live.fleet[kind]?.budget)),'D77 · 1946–47 industry directory',
      'The directory lists '+number+' for the city. The simulation sets its fleet budget to '+(live.fleet[kind]?.budget??'unknown')+'. This compares fleet totals only. It does not count vehicles on duty.',
      'Check roster changes and daily assignments separately.',live.fleet[kind]?.budget===number)),
    check('pcc','PCC 620 body',2,'Probable',status(has('world','function buildTram','of PCC')&&read('model/PCC620.glb').length>0),'D22 · D53 · double-ended streetcar',
     'The model includes a dedicated streetcar mesh. The documented body measures 47 ft by 8 ft 4 in. A 1946 photograph shows car 620 at Record.',
     'Measure the imported body and check door positions. The car number is not verified for the weekend.'),
    check('coach','Trolley coach capacity',1,'Probable',status(Number.isFinite(live.fleet.trolley?.capacity)),'D36 · D73 · trackless coach',
     'The record describes a 44-passenger design. The trolley coach in the simulation has capacity '+live.fleet.trolley.capacity+'. This compares a design specification, independent of actual passenger counts.',
     'Confirm which equipment served each line.',live.fleet.trolley.capacity===44),
    check('sedan','Street automobiles',2,'Inferred',status(has('world','function sedan')),'D19 · D20 · street photography',
     'Sedan models represent the general period. The year, make and mix of vehicles still need a photographic audit.',
     'Compare parked and moving vehicles by body type.')),
   group('Track & street furniture',
    check('gauge','Track gauge setting',1,'Probable',status(stations&&Number.isFinite(live.gauge)),'D289 · railway gauge comparison',
     'Standard gauge is 4 ft 8½ in. The local service file specifies '+(live.gauge/.3048).toFixed(3)+' ft. This checks the setting only, separate from the rendered rail profile.',
     'Measure the rendered spacing between the running faces.',Math.abs(live.gauge-1.4351)<.0001),
    check('wire','Overhead wire height',2,'Inferred',status(stations),'D22 · D54 · street photographs',
     'Photographs support overhead wires. The current working height is '+(live.wire/.3048).toFixed(2)+' ft. No span-by-span measurements establish it.',
     'Look for line drawings or a dimensioned clearance record.'),
    check('lamps','Lamps and poles',2,'Inferred',status(has('district','lampSites')&&has('fleet','lampSites')),'D22 · D61 · downtown intersections',
     'The simulation places poles and lamps along the streets. Coverage of individual intersections in the archive remains open.',
     'Match each corner to the photographic survey.')))]
 const dayLabels=['Fri · Feb 28','Sat · Mar 1','Sun · Mar 2']
 const clock=sec=>[Math.floor(sec/3600),Math.floor(sec/60)%60].map(n=>String(n).padStart(2,'0')).join(':')
 // Reviewed announcements. Date, site, time and source have to agree before the schedule earns credit.
 const published=[
  ['1947-03-01','State Theatre','late show',82800,'D32','Shadows over Chinatown'],
  ['1947-03-01','Century Theatre','late show',82800,'D32','Shadowed'],
  ['1947-03-02','Dallas NAACP campaign launch','meeting',55800,'D217','Membership campaign launch']]
 const listings=dayLabels.map((day,i)=>{
  const date=weekend.dates[i]
  const checks=weekend.listings[i].map(e=>{
   const review=published.find(([d,name,kind])=>d===date&&name===e.name&&kind===e.kind)
   const yes=review&&e.start===review[3]&&e.source===review[4]&&(!e.kind.includes('show')||e.note.includes(review[5]))
   const time=clock(e.start)+(e.end!=null?'–'+clock(e.end):'')
   const title=e.name+' · '+(review?review[5]:e.kind)
   return check('notice/'+date+'/'+e.name+'/'+e.kind,title,4,review?'Confirmed':'Inferred',status(has('weekend','function weekendNotice','WEEKEND.listings')),
    (review?review[4]:e.source)+' · '+date+' · Dallas time',
    (e.site?e.site+' · ':'')+time+'. '+(review?'The announcement specifies '+clock(review[3])+'. ':'')+e.note,
    'Compare applicable hours and amendments separately from any evidence of actual attendance or operation.',yes)
  })
  for(const [d,name,kind,sec,src,what] of published)if(d===date&&!weekend.listings[i].some(e=>e.name===name&&e.kind===kind)){
   checks.push(check('notice/'+date+'/'+name+'/'+kind,name+' · '+what,4,'Confirmed','Not started',src+' · '+date,
    'Published start at '+clock(sec)+' Dallas time. The board no longer has this listing.','Reconcile the missing listing.'))
  }
  return group(day,...checks)
 })
 const systems=[
  group('People & traffic',
   check('commute','Commuter peaks',3,'Inferred',status(has('weekend','function weekendProfile','const commute=')),'D250 · workday demand',
    'A campaign encouraged shopping outside the rush. The game uses modeled peaks and separate daily activity weights.',
    'Find hour-by-hour counts for the commute.'),
   check('walk','Pedestrian destinations',3,'Inferred',status(has('journeys','function makeJourneyMap','Palace Theatre')&&has('cast','function population')),'D30 · D32 · activity and directory listings',
    'Journey paths connect stops and destinations. Business listings provide context for destinations but cannot establish individual trips.',
    'Check entrance locations and pedestrian counts.'),
   check('traffic','Street traffic volumes',3,'Inferred',status(has('motors','function streetMotors')),'D12 · circulation study',
    'Vehicles follow a deterministic profile. The wartime study is an earlier comparison for traffic patterns.',
    'Locate 1947 vehicle counts by hour and direction.'),
   check('signals','Signal timing',3,'Unknown',status(has('motors','function motorAspect','function drawSignalPhase')),'D61 · traffic control survey',
    'The game cycles signals at selected junctions. The later archive inventory does not verify the 1947 sequence or duration.',
    'Check dated intersection plans and timing tables.')),
  group('Shops, theaters & daily life',
   group('Published notices',...listings),
   group('Activity patterns',
    ...[['shop','Shopping hours'],['theater','Cinema crowds'],['church','Sunday services']].map(([key,label])=>
     check('rhythm/'+key,label,3,'Inferred',status(weekend.dayActivity[key]?.length===4&&has('weekend','A.'+key)),'D32 · D217 · calendar references',
      'The game scales activity separately for Friday, Saturday and Sunday. Neighborhood crowds are modeled. Typical Dallas has its own illustrative profile.',
      'Verify activity at individual sites and times.'))),
   check('skillern-hours','Skillern’s opening hours',3,'Unknown','Not started','D22 · D23 · Commerce at Record',
    'The game lets visitors enter the shop. A dated opening and closing rule for this branch has yet to be established.',
    'Check the branch listing and Sunday notices.',null,'C2-P11'))]
 return {physical,systems}
}
