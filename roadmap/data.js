// Values marked "sample" are UI fixtures. Only source-linked records describe the snapshot.
const districts = [
 ['downtown','Downtown',-96.8003,32.7801,'The first playable district spans the streetcar corridor, commercial blocks and Union Station.'],
 ['uptown','Uptown',-96.8031,32.7972,'Trace the streets north of Downtown and study routes serving State–Thomas.'],
 ['east','Old East Dallas',-96.7768,32.7974,'Compare East Dallas street grids, homes and commercial corridors with period maps.'],
 ['deep','Deep Ellum',-96.7831,32.7831,'Connect the business district east of Downtown to its rail and transit history.'],
 ['south','South Dallas',-96.7728,32.7656,'Survey residential blocks, local businesses and connections toward Fair Park.'],
 ['cedars','The Cedars',-96.7939,32.768,'Trace the street grid south of Downtown and its connections across the tracks.'],
 ['cliff','Oak Cliff',-96.8245,32.7568,'Study the river crossings and the transit connections to neighborhoods west of the Trinity.']
]
const metrics = ['Research','Built','Complete']
const phases = ['Released','Now','Next','Later']
const milestones = [
 ['Downtown foundations',0,'Trace building footprints and align the street grid.','Walk through the surveyed blocks and visit the first landmarks.','26 Dec 2026 · Building Sync 005'],
 ['Transportation',0,'Compare route maps and weekend service records.','Ride city lines and switch between the three historical dates.','26 Dec 2026 · Transportation 01'],
 ['Architectural accuracy',1,'Check heights, rooflines, façades and street widths against photographs and surveys.','Replace estimated dimensions and add architectural details.'],
 ['A living downtown',2,'Identify tenants, opening hours and pedestrian destinations.','Give shops, streets and theaters daily routines.'],
 ['The historical weekend',2,'Check service calendars and programs for each day from February 28 to March 2.','Make transit and events respond to the chosen day.'],
 ['Beyond downtown',3,'Identify contiguous blocks and historic approaches.','Extend the playable area into a neighboring district.'],
 ['A connected city',3,'Establish routes, transfers and service beyond Downtown.','Let riders travel between neighborhoods.'],
 ['Dallas in 1947',3,'Verify the historical city limits and remaining neighborhood coverage.','Connect the remaining districts into one explorable city.']
]
const group = (name,...children) => ({name,children})
// Evidence, implementation and agreement are independent. Never infer agreement from two statuses.
function unit(name,evidence,build,phase,review,goal,record=null){
 return {name,evidence,build,phase,review,goal,record}
}
const example = (name,phase,goal)=>unit(name,'Probable','Built',phase,'match',goal)
const planned = (name,phase,goal)=>unit(name,'Not started','Not started',phase,'pending',goal)
const estimate = (name,phase,goal)=>unit(name,'Inferred','Built',phase,'pending',goal)
const part = (name,phase,goal)=>unit(name,'In progress','Partly built',phase,'pending',goal)
const widthRecord = ['Street register · D08 / S-ROW','The working cross section uses later street data. The curb positions in March 1947 remain unconfirmed.']
const sunset = ['Route 10 · D35, D54, D78, D80','The route alignment is probable. The simulation uses illustrative intervals. A route map cannot establish the timetable or actual departures.']
const city = group('Downtown',
 group('Physical Structures',
  group('Buildings',
   group('Wilson Building',
    example('Footprint',0,'Check the Main and Ervay corner against the surveyed outline.'),
    example('Street frontage',2,'Match the rhythm of bays, windows and arches to period views.'),
    unit('Roof configuration','Probable','Needs revision',2,'mismatch','Compare roof details with dated aerial views before remodelling.')),
   group('Magnolia Building',
    example('Tower massing',0,'Align the tower and setbacks with period skyline views.'),
    example('Pegasus sign',2,'Check the rooftop supports and the sign silhouette.'),
    part('Ground-floor entrances',2,'Identify entrances at street level using photographs.')),
   group('Ferris Plaza',
    estimate('Waiting station footprint',2,'Locate a dimensioned plan of the waiting station.'),
    unit('Garden paths','Probable','Not started',2,'pending','Trace the paths and check the edges of the plaza.'))),
  group('Streets & sidewalks',
   group('Main Street',
    group('Pavement widths',...snapshot.main.map(({key,label,feet})=>
      unit(label,snapshot.reviewWidths?'Unknown':'Inferred','Built',2,'pending',
       'Check curb ordinances, contemporary surveys and dated photographs for this segment.',
       [widthRecord[0]+' · '+key,'The game uses '+feet+' ft of paving here. '+(snapshot.reviewWidths?'The geometry changed after the last survey review.':widthRecord[1])]))),
    estimate('Sidewalk widths',2,'Check each side independently for curb position and frontage.'),
    part('Curb returns',2,'Compare corner radii with dated intersection views.')),
   group('Commerce Street',
    example('Street alignment',0,'Trace the carriageway between surveyed building fronts.'),
    estimate('Sidewalk widths',2,'Measure the sidewalk outside the corner stores.'))),
  group('Vehicles & infrastructure',
   group('PCC streetcar 620',
    example('Body profile',1,'Compare the streamlined car body with equipment photographs.'),
    example('Passenger seating',1,'Check the interior layout and rideable seats.'),
    part('Exterior lettering',2,'Read the fleet markings from period photographs.')),
   group('Stations & track',
    example('Main Street track alignment',1,'Compare track centers with street photographs.'),
    estimate('Overhead wire',2,'Verify pole positions and support spans.'),
    planned('Station platform furniture',2,'Inventory benches, signs and lamps.'))),
  group('Storefronts & interiors',
    example('Skillern’s corner storefront',0,'Match the storefront to the Commerce and Record view.'),
    part('Neiman Marcus window displays',2,'Date individual displays and identify March merchandise.'),
    planned('Theater interiors',3,'Identify room layouts, entrances and seating.'))),
 group('Systems',
  group('Local transportation',
   group('Route 10 · Sunset',
    unit('Downtown alignment','Probable','Built',1,'match','Confirm downtown turns against an effective route sheet.',sunset),
    ...['Friday · Feb 28','Saturday · Mar 1','Sunday · Mar 2'].map(day=>
     unit(day+' schedule','Unknown','Built',4,'pending','Find a public or employee timetable effective for this service day.',sunset))),
   group('Streetcar operations',
    example('Boarding & alighting',1,'Check platform and street boarding behavior.'),
    estimate('Streetcar headways',4,'Establish frequency by direction and time of day.'),
    unit('Transfer rules','Probable','Not started',4,'pending','Check operator-specific transfer rules and restrictions.'))),
  group('Rail & interurban',
   example('Union Station arrival board',1,'Review printed arrivals while retaining uncertainty about actual operation.'),
   part('Interurban connections',4,'Compare printed calls with onward connections.'),
   planned('Freight crossing delays',4,'Look for actual switching logs before assigning delays.')),
  group('People & traffic',
   estimate('Pedestrian destinations',3,'Check destinations against business listings and transit stops.'),
   estimate('Automobile volumes',3,'Compare hour-by-hour movements with contemporary counts.'),
   example('Vehicle circulation',1,'Test directional movement through the street network.'),
   unit('Signal timing','In progress','Placeholder',3,'pending','Locate signal plans for downtown intersections.')),
  group('Daily life',
   unit('Store opening hours','Probable','Not started',3,'pending','Check business hours for individual days, especially Sunday.'),
   planned('Theater programs',4,'Match newspaper listings with theater names and showtimes.'),
   planned('Sunday events',4,'Identify dated gatherings and public notices.'),
   example('Local calendar',1,'Keep Friday, Saturday and Sunday distinct from Typical Dallas.'))))
const records = new Map()
function measure(node,id='0',ancestors=[]){
 node.id=id
 node.path=[...ancestors,node.name]
 records.set(id,node)
 if(node.children){
  node.children.forEach((c,i)=>measure(c,id+'-'+i,node.path))
  node.leaves=node.children.flatMap(c=>c.leaves)
  // Equal weight across sibling groups, equal counts across comparable units.
  node.score=metrics.map((_,i)=>node.children.reduce((v,c)=>v+c.score[i],0)/node.children.length)
 }else{
  const researched=['Confirmed','Probable'].includes(node.evidence)
  const built=['Built','Needs revision'].includes(node.build)
  node.leaves=[node]
  node.score=[+researched,+built,+(researched && built && node.review==='match')]
 }
 return node
}
measure(city)
const pct=n=> n===0?'0%':n===1?'100%':n<.005?'<1%':n>.995?'>99%':Math.round(n*100)+'%'
const empty=[0,0,0]
const scores=d=>d[0]==='downtown'?city.score:empty
