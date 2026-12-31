// Invert only samples consistent with roadmap/streetcar-run.js roundStreetcarPath.
// Coordinates are in survey feet rounded to .001 ft in the Atlas payload.
function recoverTurns(paths){
 const pts=paths.map(p=>p[0]).concat([paths.at(-1)[1]])
 const turns=[]
 const heading=i=>Math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0])
 const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 for(let i=1;i<pts.length-2;i++){
  if(len(pts[i],pts[i+1])>2.53)continue
  const h=heading(i-1),a=pts[i]
  for(let n=Math.min(40,pts.length-i-2);n>=1;n--){
   const b=pts[i+n],turn=angle(heading(i+n)-h),theta=Math.abs(turn)
   if(theta<.0048||theta>2.401||Math.abs(Math.ceil(theta/.06)-n)>1)continue
   const radius=len(a,b)/(2*Math.sin(theta/2))
   if(radius>42.3||radius<.1)continue
   const cut=radius*Math.tan(theta/2)
   const vertex=[a[0]+cut*Math.cos(h),a[1]+cut*Math.sin(h)]
   if(len(vertex,[b[0]-cut*Math.cos(h+turn),b[1]-cut*Math.sin(h+turn)])>.015)continue
   if(n===1&&Math.min(...[28,34,42].map(r=>Math.abs(r-radius)))>.35)continue
   let fit=true
   for(let k=1;k<n;k++){
    const t=h+turn*k/n,r=radius*Math.sign(turn)
    if(len(pts[i+k],[a[0]+r*(Math.sin(t)-Math.sin(h)),a[1]-r*(Math.cos(t)-Math.cos(h))])>.015){fit=false;break}
   }
   if(!fit)continue
   turns.push({i,n,vertex,h,turn,cut})
   i+=n
   break
  }
 }
 return turns
}
function cornerCandidates(route){
 const turns=recoverTurns(route.paths)
 const byIndex=new Map(turns.map(t=>[t.i,t]))
 const pts=[]
 for(let i=0;i<route.paths.length;i++){
  const arc=byIndex.get(i)
  pts.push({vertex:arc?.vertex||route.paths[i][0],arc})
  if(arc)i+=arc.n
 }
 pts.push({vertex:route.paths.at(-1)[1]})
 const heading=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
 return pts.slice(1,-1).map(({vertex,arc},i)=>({vertex,arc,enter:heading(pts[i].vertex,vertex),exit:heading(vertex,pts[i+2].vertex)}))
}
function sameCorner(a,b){
 const opposite=(x,y)=>Math.cos(x-y)<-.998
 return Math.hypot(a.vertex[0]-b.vertex[0],a.vertex[1]-b.vertex[1])<1&&opposite(a.enter,b.exit)&&opposite(a.exit,b.enter)
}
// Work on display copies after through services have been assembled. Opposite
// headings on BOTH sides protect one-way couplets and turns onto other streets.
// Slight bends can be sampled at different stations along the same street.
// Require the vertex and both approaches to lie on the reverse alignment.
// Keep each original tangent intersection when there is no exact mate.
function sharedApproaches(c,paths){
 const onStreet=([x,y],angle)=>paths.some(([[a,b],[u,v]])=>{
  const dx=u-a,dy=v-b,len=Math.hypot(dx,dy)
  if(!len||dx*Math.cos(angle)+dy*Math.sin(angle)>-.998*len)return false
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(len*len)))
  return Math.hypot(x-a-t*dx,y-b-t*dy)<2
 })
 const at=(angle,d)=>[c.vertex[0]+d*Math.cos(angle),c.vertex[1]+d*Math.sin(angle)]
 return Math.abs(c.arc.turn)<.3&&onStreet(at(c.enter,-20),c.enter)&&
  onStreet(at(c.exit,20),c.exit)&&(onStreet(c.vertex,c.enter)||onStreet(c.vertex,c.exit))
}
function alignAtlasPair(a,b){
 const left=cornerCandidates(a),right=cornerCandidates(b)
 const originalA=a.paths,originalB=b.paths
 function align(route,candidates,opposite,otherPaths){
  const matches=new Map()
  for(const c of candidates){
   if(!c.arc)continue
   const mate=opposite.find(k=>sameCorner(c,k))
   if(mate)matches.set(c.arc.i,{...c.arc,vertex:mate.arc?tramMix(c.vertex,mate.vertex,.5):mate.vertex})
   else if(sharedApproaches(c,otherPaths))matches.set(c.arc.i,c.arc)
  }
  if(!matches.size)return
  const points=[],parts=[]
  for(let i=0;i<route.paths.length;i++){
   const arc=matches.get(i)
   points.push(arc?.vertex||route.paths[i][0])
   if(arc)i+=arc.n
   parts.push(route.parts[i])
  }
  points.push(route.paths.at(-1)[1])
  route.paths=parts.map((_,i)=>[points[i],points[i+1]])
  route.parts=parts.map((part,i)=>{
   const [[x,y],[u,v]]=route.paths[i],len=Math.hypot(u-x,v-y)
   if(!len||!part.normal)return part
   const sign=part.normal[0]*(y-v)+part.normal[1]*(u-x)<0?-1:1
   return {...part,normal:[sign*(y-v)/len,sign*(u-x)/len]}
  })
 }
 align(a,left,right,originalB)
 align(b,right,left,originalA)
}
// Display copies only. Passenger estimates must not alter dispatch or simulation.
function atlasNetwork(city,services,collect,display=true){
 const length=([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])
 const local=city.routes.map(r=>{
  const mate=city.routes.find(x=>x.line==throughEnds[r.line])
  if(!mate)return {...r,calls:r.calls.map(c=>({...c}))}
  // Cut on each side of the common interchange, not at the displaced platform.
  const joint=+r.line<10?'Commerce & Akard':'Elm & Akard'
  const index=x=>x.calls.findIndex(c=>c.name===joint)
  const center=tramMix(r.calls[index(r)].center,mate.calls[index(mate)].center,.5)
  function tail(x){
   const k=index(x)
   let at=0,min=Infinity
   x.paths.forEach((pair,i)=>{
    const [a,b]=pair,dx=b[0]-a[0],dy=b[1]-a[1]
    const u=Math.max(0,Math.min(1,((center[0]-a[0])*dx+(center[1]-a[1])*dy)/(dx*dx+dy*dy||1)))
    const d=length([center,tramMix(a,b,u)])
    if(d<min){at=i;min=d}
   })
   return {paths:[[center,x.paths[at][1]],...x.paths.slice(at+1)],parts:x.parts.slice(at),calls:x.calls.slice(k+1)}
  }
  const a=tail(mate),b=tail(r)
  const paths=[...a.paths.reverse().map(([x,y])=>[y,x]),...b.paths]
  const calls=[...a.calls.reverse(),r.calls[index(r)],...b.calls].map(c=>({...c}))
  const days=r.days.map((_,i)=>{
   const {starts,offsets}=localBoard(r,i)
   return {starts,calls:offsets.slice(1,-1),duration:offsets.at(-1)}
  })
  return {...r,from:mate.to,paths,parts:a.parts.reverse().concat(b.parts).map(p=>({...p,lane:p.lane+(+r.line<+mate.line?-.4:.4)})),calls,days,feet:paths.reduce((n,p)=>n+length(p),0)}
 })
 // Belmont and Myrtle share the same streets. Myrtle's vehicle trace
 // already contains turning arcs. Use Belmont's unrounded centerline for
 // both display directions so rounding happens exactly once, in pixels.
 const belmont=local.find(r=>+r.line===1),myrtle=local.find(r=>+r.line===6)
 if(display&&belmont&&myrtle){
  const paths=belmont.paths.slice().reverse().map(([a,b])=>[b,a])
  const total=list=>list.reduce((sum,p)=>sum+length(p),0)
  const ratio=total(myrtle.paths)/total(paths)
  let station=0,j=0,end=length(myrtle.paths[0])
  // Retain Myrtle's own lane at the corresponding distance along the trip.
  myrtle.parts=paths.map(segment=>{
   const span=length(segment)*ratio
   while(station+span/2>end&&j+1<myrtle.paths.length)end+=length(myrtle.paths[++j])
   station+=span
   const [[x,y],[u,v]]=segment,len=length(segment)||1
   return {...myrtle.parts[j],normal:[(y-v)/len,(u-x)/len]}
  })
  myrtle.paths=paths
 }
 if(display)for(const [x,y] of [...partnerPairs,...Object.entries(throughEnds).filter(([x,y])=>+x<y)]){
  if(x===1&&y===6)continue // already uses one common centerline above
  const a=local.find(r=>+r.line===+x),b=local.find(r=>+r.line===y)
  if(a&&b)alignAtlasPair(a,b)
 }
 // City-scale anchors in survey feet. Beyond the county, join principal
 // towns schematically. Intermediate bends never add passenger stops.
 const towns={
  "Dallas":[32.776,96.8],
  "Richardson":[32.948,96.73],
  "Plano":[33.02,96.7],
  "Allen":[33.1,96.67],
  "McKinney":[33.2,96.615],
  "Anna":[33.35,96.55],
  "Van Alstyne":[33.42,96.58],
  "Howe":[33.51,96.61],
  "Sherman":[33.635,96.61],
  "Denison":[33.755,96.54],
  "Lancaster":[32.59,96.756],
  "Waxahachie":[32.386,96.848],
  "Forreston":[32.26,96.87],
  "Italy":[32.18,96.88],
  "Milford":[32.12,96.95],
  "Hillsboro":[32.01,97.13],
  "West":[31.8,97.09],
  "Waco":[31.555,97.13],
  "Grand Prairie":[32.745,97.004],
  "Arlington":[32.736,97.107],
  "Fort Worth":[32.755,97.33],
  "Celina":[33.324,96.785],
  "Garland":[32.913,96.639],
  "Wylie":[33.015,96.54],
  "Greenville":[33.14,96.11],
  "Texarkana":[33.425,94.04],
  "Little Rock":[34.745,92.27],
  "Memphis":[35.15,90.05],
  "Denton":[33.215,97.13],
  "Gainesville":[33.625,97.145],
  "Ardmore":[34.17,97.14],
  "Pauls Valley":[34.74,97.22],
  "Norman":[35.22,97.44],
  "Oklahoma City":[35.47,97.52],
  "Tulsa":[36.15,95.99],
  "Durant":[33.995,96.37],
  "Atoka":[34.39,96.13],
  "McAlester":[34.93,95.77],
  "Weatherford":[32.76,97.797],
  "Mineral Wells":[32.81,98.11],
  "Ranger":[32.47,98.68],
  "Eastland":[32.4,98.82],
  "Cisco":[32.39,98.98],
  "Abilene":[32.45,99.73],
  "Sweetwater":[32.47,100.41],
  "Big Spring":[32.25,101.48],
  "Midland":[32,102.08],
  "Odessa":[31.85,102.37],
  "Pecos":[31.42,103.49],
  "Van Horn":[31.04,104.83],
  "El Paso":[31.76,106.49],
  "Breckenridge":[32.755,98.9],
  "Albany":[32.72,99.3],
  "Temple":[31.1,97.34],
  "Belton":[31.06,97.46],
  "Georgetown":[30.64,97.68],
  "Round Rock":[30.51,97.68],
  "Austin":[30.27,97.74],
  "San Marcos":[29.88,97.94],
  "New Braunfels":[29.7,98.12],
  "San Antonio":[29.425,98.49],
  "Marlin":[31.3,96.9],
  "Calvert":[30.98,96.67],
  "Hearne":[30.88,96.59],
  "Bryan":[30.674,96.37],
  "College Station":[30.62,96.34],
  "Navasota":[30.39,96.09],
  "Hempstead":[30.1,96.08],
  "Waller":[30.06,95.93],
  "Houston":[29.76,95.37],
  "Floresville":[29.13,98.16],
  "Kenedy":[28.82,97.85],
  "Beeville":[28.4,97.75],
  "Sinton":[28.04,97.51],
  "Portland":[27.88,97.32],
  "Corpus Christi":[27.8,97.4],
  "Albuquerque":[35.08,106.65],
  "Los Angeles":[34.05,118.24],
  "St. Louis":[38.63,90.2],
  "Marshall":[32.54,94.37],
  "Longview":[32.5,94.74],
  "Mineola":[32.66,95.49],
  "New Orleans":[29.95,90.07],
  "Alexandria":[31.31,92.45],
  "Shreveport":[32.51,93.75],
  "Springfield":[37.21,93.29],
  "Kansas City":[39.1,94.58],
  "Parsons":[37.34,95.26],
  "Muskogee":[35.75,95.37],
  "Smithville":[30.01,97.16],
  "Galveston":[29.3,94.79],
  "Ennis":[32.33,96.625],
  "Corsicana":[32.095,96.47],
  "Mexia":[31.68,96.48],
  "Kaufman":[32.59,96.31],
  "Athens":[32.205,95.855],
  "Jacksonville":[31.96,95.27],
  "Nacogdoches":[31.6,94.65],
  "Woodville":[30.775,94.41],
  "Kountze":[30.37,94.31],
  "Beaumont":[30.08,94.1],
  "Farmersville":[33.16,96.36],
  "Celeste":[33.29,96.19],
  "Ladonia":[33.425,95.95],
  "Paris":[33.66,95.555],
  "Minneapolis":[44.98,93.27],
  "St. Paul":[44.95,93.09],
  "Des Moines":[41.59,93.62],
  "Wichita":[37.69,97.34],
  "El Reno":[35.53,97.96],
  "Teague":[31.63,96.28],
  "Wichita Falls":[33.91,98.49],
  "Childress":[34.425,100.2],
  "Amarillo":[35.21,101.83],
  "Pueblo":[38.27,104.61],
  "Colorado Springs":[38.83,104.82],
  "Denver":[39.74,104.99]
 }
 const plans={
  "Denison line":[["northElectric","Plano","Allen","McKinney","Anna","Van Alstyne","Howe","Sherman","Denison"]],
  "Waco line":[["southElectric","Waxahachie","Forreston","Italy","Milford","Hillsboro","West","Waco"]],
  "Fort Worth local":[["west","Arlington","Fort Worth"]],
  "Fort Worth express":[["west","Arlington","Fort Worth"]],
  "Jefferson Highway · plant service":[["west"]],
  "Sherman via Celina":[["celina","Celina","Sherman"]],
  "Fort Worth":[["west","Arlington","Fort Worth"]],
  "Greenville via Garland":[["garland","Wylie","Farmersville","Greenville"]],
  "Memphis via Texarkana":[["greenville","Greenville",[33.14,-95.6],"Texarkana","Little Rock","Memphis"]],
  "Oklahoma City via Denton":[["denton","Denton","Gainesville","Ardmore","Pauls Valley","Norman","Oklahoma City"]],
  "Tulsa via Sherman":[["north","Richardson","Plano","McKinney","Sherman","Denison","Durant","Atoka","McAlester","Tulsa"]],
  "McAlester":[["north","Richardson","Plano","McKinney","Sherman","Denison","Durant","Atoka","McAlester"]],
  "El Paso via Ranger":[["west","Arlington","Fort Worth","Weatherford","Mineral Wells","Ranger","Eastland","Cisco","Abilene","Sweetwater","Big Spring","Midland","Odessa","Pecos","Van Horn","El Paso"]],
  "Abilene via Breckenridge":[["west","Arlington","Fort Worth","Weatherford","Mineral Wells","Breckenridge","Albany","Abilene"]],
  "San Antonio via Austin":[["south","Waxahachie","Forreston","Italy","Milford","Hillsboro","West","Waco","Temple","Belton","Georgetown","Round Rock","Austin","San Marcos","New Braunfels","San Antonio"]],
  "Houston via Waco":[["south","Waxahachie","Forreston","Italy","Milford","Hillsboro","West","Waco","Marlin","Calvert","Hearne","Bryan","College Station","Navasota","Hempstead","Waller","Houston"]],
  "Corpus Christi through service":[["south","Waxahachie","Forreston","Italy","Milford","Hillsboro","West","Waco","Temple","Belton","Georgetown","Round Rock","Austin","San Marcos","New Braunfels","San Antonio","Floresville","Kenedy","Beeville","Sinton","Portland","Corpus Christi"]],
  "Houston express":[["houston","Ennis","Corsicana",[31.72,-96.16],[30.72,-95.55],"Houston"]],
  "Golden Gate Limited":[["west","Arlington","Fort Worth","Wichita Falls","Childress","Amarillo",[35.17,-103.72],[34.94,-104.68],"Albuquerque",[35.53,-108.74],[35.2,-111.65],[34.9,-117],"Los Angeles"]],
  "Pacific Coast Limited":[["west","Arlington","Fort Worth","Wichita Falls","Childress","Amarillo",[35.17,-103.72],[34.94,-104.68],"Albuquerque",[35.53,-108.74],[35.2,-111.65],[34.9,-117],"Los Angeles"]],
  "Sherman–Houston connection":[["north","Richardson","Plano","McKinney","Sherman"],["houston","Ennis","Corsicana",[31.72,-96.16],[30.72,-95.55],"Houston"]],
  "Oklahoma City connection":[["west","Arlington","Fort Worth","Denton","Gainesville","Ardmore","Pauls Valley","Norman","Oklahoma City"]],
  "El Paso via Fort Worth":[["west","Arlington","Fort Worth","Weatherford","Ranger","Cisco","Abilene","Sweetwater","Big Spring","Midland","Odessa","Pecos","Van Horn","El Paso"]],
  "St. Louis connection":[["north","Richardson","Plano","McKinney","Sherman","Denison","Durant","Atoka","McAlester","Muskogee",[37.08,-94.51],"Springfield",[37.95,-91.77],"St. Louis"],[]],
  "Texas Sunshine Special":[["eastRail","Mineola","Longview","Marshall","Texarkana","Little Rock",[36.26,-90.97],"St. Louis"],["westRail","Arlington","Fort Worth"]],
  "California Sunshine Special":[["westRail","Arlington","Fort Worth","Weatherford","Ranger","Cisco","Abilene","Sweetwater","Big Spring","Midland","Odessa","Pecos","Van Horn","El Paso"]],
  "The Texan":[["eastRail","Mineola","Longview","Marshall","Texarkana","Little Rock",[36.26,-90.97],"St. Louis"],["westRail","Arlington","Fort Worth"]],
  "The Southerner":[["eastRail","Mineola","Longview","Marshall","Texarkana","Little Rock",[36.26,-90.97],"St. Louis"],["westRail","Arlington","Fort Worth","Weatherford","Ranger","Cisco","Abilene","Sweetwater","Big Spring","Midland","Odessa","Pecos","Van Horn","El Paso"]],
  "Fast Mail · No. 4":[["westRail","Arlington","Fort Worth"],["eastRail","Mineola","Longview","Marshall","Texarkana"]],
  "New Orleans connection":[["eastRail","Mineola","Longview","Marshall","Shreveport","Alexandria",[30.45,-91.19],"New Orleans"],["westRail","Arlington","Fort Worth"]],
  "Texas Special":[["katy","Greenville","Denison","Durant","Atoka","McAlester","Muskogee",[37.08,-94.51],"Springfield",[37.95,-91.77],"St. Louis"],["katySouth","Waxahachie","Hillsboro","Waco","Temple","Belton","Georgetown","Austin","San Marcos","New Braunfels","San Antonio"]],
  "Bluebonnet":[["katy","Greenville","Denison","Durant","Atoka","McAlester","Muskogee",[37.08,-94.51],"Springfield",[37.95,-91.77],"St. Louis"],["katySouth","Waxahachie","Hillsboro","Waco","Temple","Belton","Georgetown","Austin","San Marcos","New Braunfels","San Antonio"]],
  "Oil Field Special":[["frisco",[33.15,-96.82],"Celina","Sherman","Denison","Durant","Atoka","McAlester","Tulsa"]],
  "Katy Limited":[["katy","Greenville","Denison","Durant","Atoka","McAlester","Muskogee","Parsons","Kansas City"],["katySouth","Waxahachie","Hillsboro","Waco","Temple","Belton","Georgetown","Austin","San Marcos","New Braunfels","San Antonio"]],
  "Katy Flyer":[["katy","Greenville","Denison","Durant","Atoka","McAlester","Muskogee","Parsons","Kansas City"],["katySouth","Waxahachie","Hillsboro","Waco","Temple",[31.1,-97.06],"Smithville","Houston","Galveston"]],
  "Sunbeam":[["sp","Ennis","Corsicana","Mexia","Hearne","Bryan","College Station","Navasota","Hempstead","Houston"]],
  "Hustler":[["sp","Ennis","Corsicana","Mexia","Hearne","Bryan","College Station","Navasota","Hempstead","Houston"]],
  "Owl":[["sp","Ennis","Corsicana","Mexia","Hearne","Bryan","College Station","Navasota","Hempstead","Houston"]],
  "Beaumont mixed train":[["trunk","Kaufman","Athens","Jacksonville","Nacogdoches","Woodville","Kountze","Beaumont"]],
  "Paris line":[["paris","Wylie","Farmersville","Celeste","Ladonia","Paris"]],
  "Fort Worth connection":[["santa",[32.35,-97.38],"Fort Worth"]],
  "Sam Houston Zephyr":[["irving","Fort Worth"],["rock","Waxahachie","Corsicana","Teague",[30.71,-96.11],"Houston"]],
  "Twin Star Rocket":[["irving","Fort Worth",[33.77,-97.73],"El Reno",[36.4,-97.88],"Wichita",[38.05,-97.35],"Kansas City","Des Moines",[43.15,-93.2],"St. Paul","Minneapolis"],["rock","Waxahachie","Corsicana","Teague",[30.71,-96.11],"Houston"]],
  "Houston motor train":[["rock","Waxahachie","Corsicana","Teague",[30.71,-96.11],"Houston"]],
  "Texas Zephyr":[["irving","Fort Worth",[33.23,-97.59],"Wichita Falls","Childress","Amarillo",[36.06,-102.52],[37.17,-104.5],"Pueblo","Colorado Springs","Denver"]],
  "Gulf Coast Special":[["irving","Fort Worth",[33.23,-97.59],"Wichita Falls","Childress","Amarillo",[36.06,-102.52],[37.17,-104.5],"Pueblo","Colorado Springs","Denver"]]
 }
 const geo=([lat,west])=>[Math.round((96.8-west)*307400),Math.round((32.776-lat)*364000)]
 const rail=name=>city.objects.find(o=>o.type==='rail'&&o.name.startsWith(name)).paths[0]
 const nearest=(path,p)=>path.reduce((best,q,i)=>length([q,p])<length([path[best],p])?i:best,0)
 const from=(path,p)=>path.slice(nearest(path,p))
 const to=(path,p)=>path.slice(0,nearest(path,p)+1)
 const kt=rail('Katy · Union'),union=[-2776,100],north=from([...kt].reverse(),union),south=from(kt,union)
 const junction=[-3029,-1010],tower=to(north,junction)
 const sf=rail('Santa Fe · Trinity'),belt=to(south,[3345,6770])
 const paris=[...belt,...from(sf,[3335,7040])]
 const irving=[...to(north,[-4055,-4980]),...rail('Rock Island · Irving').slice().reverse()]
 const electric=city.waco[0],viaduct=rail('DR&T Co. Viaduct')
 const coach=[-1360,-445],elm=[-1410,-994],highway=[[-1480,-413],[-2250,-219],[-3340,125],[-5460,430],[-9800,1320]]
 // US 80, 75, 77 and SH 78 approaches. The road bends, station throats
 // and interurban downtown ties are estimates. T&P east uses the Belt
 // Line, not the abandoned Pacific Ave track. FW&D uses Rock Island.
 // TxDOT SH 78 (Order 020241), US 77 designation log, 1947 highway map;
 // Union Station track approaches: chicagorailfan.com/stbrdal.html.
 const roads={
  northElectric:city.denison,
  southElectric:city.waco,
  west:[...highway,[-12130,2650],[-13900,5780],[-21180,7740],[-32600,8450],[-44700,9430],[-51500,10930],geo(towns['Grand Prairie'])],
  north:[elm,[2160,-1880],[3170,-3620],[4040,-9430],[7300,-17600],[9480,-29500],[15300,-43600]],
  celina:[elm,[600,-1500],[520,-6500],[-1200,-15100],[-800,-32400],[-1350,-72500],[2400,-104000]],
  garland:[elm,[2280,-1920],[3330,-3000],[9420,-7300],[17200,-11800],[29000,-17200],[36100,-30200],[44900,-43700],geo(towns.Garland)],
  greenville:[elm,[2280,-1920],[8700,-8200],[12600,-14000],[13900,-23400],[15400,-31200],[38000,-43800],[67200,-52300],[103000,-54700]],
  denton:[elm,[-2220,-820],[-4390,-5400],[-14100,-12600],[-27400,-27000],[-38200,-47500],[-46000,-69500],[-59800,-101000]],
  south:[[-2460,-180],[-2070,1360],[-5600,7550],[-7100,11800],[-5350,17100],[-4500,36500],[-6600,57700],[-6800,81500]],
  houston:[[1450,-1140],[2130,1550],[5800,6700],[10100,12600],[19200,27700],[27700,45800],[37800,75100]],
  westRail:[...tower,...rail('Texas & Pacific · Fort Worth').slice().reverse()],
  // The registered west leg doubles back for a train from Dallas.
  // Keep the running connection on the east leg of the Irving junction.
  irving,frisco:[...to(irving,[-40210,-13451]),[-44970,-13569],...from(rail('Frisco · Irving'),[-44916,-14575])],
  katy:[...tower,...rail('Katy · Dallas')],
  katySouth:south,rock:south,
  sp:[...to(south,[5368,7466]),...rail('Southern Pacific · Hutchins')],
  eastRail:[...to(paris,[6200,2500]),...rail('Railroad south').slice(0,-2).reverse(),...rail('Texas & Pacific · Deep')],
  trunk:[...to(paris,[7500,0]),...rail('Texas Trunk')],
  paris,santa:[...belt,...from(sf.slice().reverse(),[3335,7040])]
 }
 if(collect)collect(roads)
 Object.assign(roads,city.railAccess)
 const bundles=new Map()
 const remote=services.map(s=>{
  const train=s.group==='Railroad',electricCar=s.plate==='interurban'
  const op=s.companies[0],gate=city.coachAccess?.stands[op]
  // Assign parallel curb positions for simultaneous timetable calls.
  const bay={'Fort Worth local':1,'Greenville via Garland':1,'Memphis via Texarkana':2,
   'San Antonio via Austin':1,'Houston via Waco':2,'Corpus Christi through service':2,'Tulsa via Sherman':0,
   'El Paso via Ranger':1,'Oklahoma City via Denton':2,'Golden Gate Limited':1,'Pacific Coast Limited':1}[s.name]||0
  const origin=gate?.[bay]??(s.name==='Denison line'?city.denison[0]:train?(city.railAccess?.union||union):electricCar?electric:coach)
  const positions=new Map([['Dallas',origin]])
  function leg([key,...stops]){
   if(!key)return [origin]
   const tie=gate&&city.coachAccess.paths[op][key]
   const points=tie?[origin,...tie,...roads[key].slice(city.coachAccess.skip[key])]:[origin,...roads[key]]
   for(const stop of stops){
    const p=geo(Array.isArray(stop)?[stop[0],-stop[1]]:towns[stop])
    points.push(p)
   }
   return points
  }
  const parts=[],paths=[],plan=plans[s.name]
  const pts=plan.length===1?leg(plan[0]):leg(plan[0]).reverse().concat(leg(plan[1]))
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],span=length([a,b])
   if(span<1)continue
   const sign=a[0]<b[0]||a[0]===b[0]&&a[1]<b[1]?1:-1
   const part={lane:0,normal:[sign*(a[1]-b[1])/span,sign*(b[0]-a[0])/span]}
   const id=sign===1?[a,b].join(':'):[b,a].join(':')
   if(!bundles.has(id))bundles.set(id,[])
   bundles.get(id).push(part);paths.push([a,b]);parts.push(part)
  }
  for(const name of s.points)if(name!=='Dallas'){
   if(electricCar&&city.electricStops?.[name]){
    positions.set(name,city.electricStops[name])
    continue
   }
   const point=geo(towns[name])
   positions.set(name,pts[nearest(pts,point)])
  }
  return {type:'route',service:s,railKeys:train?plan.map(p=>p[0]):[],name:s.name,mode:electricCar?'Electric interurban':train?'Passenger train':s.companies[0]==='metro'?'Bus':'Motor coach',
   color:electricCar?'#98451e':train?'#524b89':'#096c68',address:s.companies.map(k=>linesCatalog.carriers[k]).join(' / '),
   from:s.points[0],to:s.points.at(-1),paths,parts,calls:[],towns:s.points.map(name=>({name,p:positions.get(name)}))}
 })
 for(const bundle of bundles.values())bundle.forEach((p,i)=>p.lane=i-(bundle.length-1)/2)
 return [...local,...remote]
}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const tramMix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
const cityDisplay={outline:city.outline,unnamed:[]}
const groups={limits:'Dallas city limits',shade:'Shade outside Dallas',street:'Streets',building:'Buildings',
 water:'Waterways',park:'Parks & grounds',rail:'Rail infrastructure',labels:'Place names',route:'Transit routes',offset:'Offset transit routes',markers:'Transit markers',focus:'Transit-focus'}

// Each run has a screen-space right-hand offset. Opposite directions
// separate without depending on the lane order of unrelated services.
function paperRuns(routes,active,other){
 const pair=other?.line&&active.line!=other.line
 return (pair?[active,other]:[active]).map((service,i)=>{
  const via=service.viaLakewood
  const route=routes.find(f=>service.line?f.line==(via?23:service.line):f.service?.name===service.name)
  const paths=via?route.paths.slice().reverse().map(([a,b])=>[b,a]):route.paths
  const normals=paths.map(([[x,y],[u,v]])=>{
   const k=4/(Math.hypot(u-x,v-y)||1)
   return [(y-v)*k,(u-x)*k]
  })
  const nodes=paths.map(([a])=>a).concat([paths.at(-1)[1]])
  const shifts=nodes.map((_,j)=>tramMix(normals[j-1]||normals[0],normals[j]||normals.at(-1),.5))
  const stops=route.towns||[{name:service.points[0],p:nodes[0]},
   ...route.calls.map(c=>({name:c.name,p:c.center,group:c.group})),{name:service.points.at(-1),p:nodes.at(-1)}]
  const street=name=>normalize(name.split(/ & | at /i)[0])
  const pins=stops.map(({name,group,p:[x,y]},i)=>{
   const terminal=!i||i===stops.length-1
   const key=terminal||street(name)!==street(stops[i-1].name)
   let best=Infinity,at=0,t=0
   paths.forEach(([[a,b],[c,d]],j)=>{
    const dx=c-a,dy=d-b,q=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
    const dist=Math.hypot(x-a-q*dx,y-b-q*dy)
    if(dist<best){best=dist;at=j;t=q}
   })
   return {name,at,t,group,loc:[x,y],terminal,key}
  })
  return {route,nodes,shifts,pins,color:i?'#175cb5':'#bd241e',name:service.line?service.line+' · '+service.name:service.name}
 })
}
// Use the same fractional zoom as the modern camera in all three views.
const atlasZoom=scale=>Math.min(20,Math.log2(360*307400*scale/512))
const lineStops=[
 {zoom:0,smooth:1,thickness:4,offset:2,radius:0},
 {zoom:12,smooth:1,thickness:4,offset:2,radius:0},
 {zoom:16,smooth:.1,thickness:4,offset:2,radius:5},
 {zoom:20,smooth:.1,thickness:4,offset:4,radius:40}
]
function lineSettings(z){
 const i=lineStops.findIndex(stop=>stop.zoom>=z)
 if(i<=0)return {...lineStops[i===0?0:3]}
 const a=lineStops[i-1],b=lineStops[i],t=(z-a.zoom)/(b.zoom-a.zoom)
 const result={zoom:z}
 for(const key of ['smooth','thickness','offset','radius'])result[key]=a[key]*(1-t)+b[key]*t
 return result
}
const transitStyle={}
const atlasLineStyle=scale=>({...lineSettings(atlasZoom(scale)),...transitStyle})
// Average along screen distance, not vertex count. Dense return-path samples
// and sparse outbound corners must respond to the same pixel settings.
function transitPoints(raw,{smooth,radius},indices=[]){
 if((!smooth&&!radius)||raw.length<3)return raw
 const distance=[0],area=[[0,0]]
 for(let i=1;i<raw.length;i++){
  const a=raw[i-1],b=raw[i],len=Math.hypot(b[0]-a[0],b[1]-a[1])
  distance.push(distance[i-1]+len)
  area.push(a.map((x,k)=>area[i-1][k]+len*(x+b[k])/2))
 }
 const total=distance.at(-1)
 function integral(d){
  let lo=0,hi=distance.length-1
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   if(distance[mid]<=d)lo=mid
   else hi=mid
  }
  const delta=d-distance[lo],t=delta/(distance[hi]-distance[lo]||1)
  return raw[lo].map((x,k)=>area[lo][k]+delta*(x+(raw[hi][k]-x)*t/2))
 }
 const out=[]
 function sample(d,point){
  const average=span=>{
   const half=Math.min(span,d,total-d)
   if(half<.001)return point
   const start=integral(d-half),end=integral(d+half)
   return start.map((x,k)=>(end[k]-x)/(2*half))
  }
  const rounded=radius?average(radius):point
  out.push(smooth?tramMix(rounded,average(radius+24),smooth):rounded)
 }
 for(let i=0;i<raw.length;i++){
  indices[i]=out.length
  sample(distance[i],raw[i])
  if(i+1===raw.length)break
  // Add samples only within reach of a bend, even on long intercity legs.
  const len=distance[i+1]-distance[i],span=radius+(smooth?24:0)
  const extent=Math.min(span,len/2),steps=Math.ceil(extent/Math.max(2,span/4))
  for(let j=1;j<=steps;j++){
   const d=extent*j/steps
   sample(distance[i]+d,tramMix(raw[i],raw[i+1],d/len))
  }
  for(let j=steps;j>0;j--){
   const d=extent*j/steps
   if(d>=len/2)continue
   sample(distance[i+1]-d,tramMix(raw[i+1],raw[i],d/len))
  }
 }
 return out
}
function paperOverlay(runs,screen,path,scale,{radius=0,smooth=0,thickness=3.5,offset=runs.length>1?4:0}={}){
 const lines=[],pins=[],stations=[]
 for(const run of runs){
  const raw=run.nodes.map((p,j)=>screen(p).map((n,k)=>n+run.shifts[j][k]*offset/4))
  const indices=[],points=transitPoints(raw,{radius,smooth},indices)
  lines.push('<path d="'+path(points)+'" fill="none" stroke="'+run.color+'" stroke-width="'+thickness+'" />')
  for(const pin of run.pins){
   const {at,t}=pin
   let xy=tramMix(raw[at],raw[at+1],t)
   if(radius||smooth){
    const [x,y]=xy
    let best=Infinity
    const start=indices[at]??at,end=indices[at+1]??at+1
    for(let j=Math.max(1,start-6);j<Math.min(points.length,end+7);j++){
     const [a,b]=points[j-1],dx=points[j][0]-a,dy=points[j][1]-b
     const f=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
     const d=Math.hypot(x-a-f*dx,y-b-f*dy)
     if(d<best){best=d;xy=[a+f*dx,b+f*dy]}
    }
   }
   const mate=stations.find(s=>!s.other&&s.run!==run&&
    (s.pin.group!=null&&s.pin.group===pin.group||normalize(s.pin.name)===normalize(pin.name)&&
     Math.hypot(pin.loc[0]-s.pin.loc[0],pin.loc[1]-s.pin.loc[1])<225))
   const item={pin,run,xy,points}
   if(mate)mate.other=item
   else stations.push(item)
  }
 }
 // Keep only street changes until the typical block has room for full markers.
 const level=scale>=.065?2:scale>=.022?1:0
 for(const {pin,run,xy:[x,y],other} of stations){
  const terminal=pin.terminal||other?.pin.terminal
  if(!terminal&&(run.route.towns?scale<.00012:!level||level===1&&!pin.key&&!other?.pin.key))continue
  const title=esc(run.name+' · '+pin.name+(other?' / '+other.run.name+' · '+other.pin.name:''))
  const attr=' data-stop="'+title+'"><title>'+title+'</title>'
  if(!other){
   pins.push('<circle cx="'+x+'" cy="'+y+'" r="'+(terminal?6:4.4)+'" fill="'+run.color+'" stroke="white" stroke-width="2.5"'+attr+'</circle>')
   continue
  }
  // Cross the opposite stroke at the same station even for staggered platforms.
  let [u,v]=other.xy,best=Math.hypot(u-x,v-y)
  for(let i=1;i<other.points.length;i++){
   const [a,b]=other.points[i-1],[c,d]=other.points[i],dx=c-a,dy=d-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
   const dist=Math.hypot(x-a-t*dx,y-b-t*dy)
   if(dist<best){best=dist;u=a+t*dx;v=b+t*dy}
  }
  const line='M'+x+','+y+'L'+u+','+v
  const width=terminal?12:9
  pins.push('<g'+attr+'<path d="'+line+'" stroke="black" stroke-width="'+width+'"/><path d="'+line+'" stroke="white" stroke-width="'+(width-3)+'"/></g>')
 }
 return '<g stroke-linejoin="round" stroke-linecap="round">'+lines.join('')+pins.join('')+'</g>'
}
let libertyReady
function loadMapLibre(){
 if(!libertyReady)libertyReady=Promise.all(['css','js'].map((ext,i)=>new Promise((resolve,reject)=>{
  const tag=document.createElement(i?'script':'link')
  const url='https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.2/dist/maplibre-gl.'+ext
  tag.crossOrigin='anonymous'
  tag.onload=resolve
  tag.onerror=()=>{tag.remove();reject(Error('MapLibre unavailable'))}
  if(i)tag.src=url
  else{tag.rel='stylesheet';tag.href=url}
  document.head.append(tag)
 }))).catch(e=>{libertyReady=null;throw e})
 return libertyReady
}
// Only geographic context crosses the year boundary. Never opt new
// Liberty layers into the historical map implicitly.
function landscapeGroup(id){
 if(['water','waterway_river','waterway_other','waterway_tunnel'].includes(id))return 'water'
 if(['park','park_outline','landcover_wood','landcover_grass','landcover_wetland'].includes(id))return 'park'
 return null
}
let libertyStyle
async function landscapeStyle(){
 if(!libertyStyle)libertyStyle=fetch('https://tiles.openfreemap.org/styles/liberty')
  .then(response=>{if(!response.ok)throw Error('Map style unavailable');return response.json()})
  .catch(error=>{libertyStyle=null;throw error})
 return structuredClone(await libertyStyle)
}
function mountPaperMap(p){
 const root=p.face.querySelector('.paperMap')
 const other=p.back?p.r:p.reverse
 const select=q=>root.querySelector('[data-slot="'+q.slice(1)+'"]')
 return openMap({root,active:p.active,other},select)
}
// Keep the shared callout layout, but show just the inspected line's
// terminal badges in the game. Other lines remain selectable.
const layoutTerminals=(...args)=>gameCallouts(...args)
function openMap(inset=null,$=s=>document.querySelector(s)){
 function gameCallouts(ends,...rest){
  if(world){
   // Prefer isolated termini. A cluster should not turn into a row of displaced badges.
   const gap=Math.min(70,34+1.5/scale)
   const isolated=ends.filter(a=>!ends.some(b=>a!==b&&Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])<gap))
   const badges=layoutTerminals(isolated,...rest)
   return badges.filter(a=>!badges.some(b=>a!==b&&Math.hypot(a.a-b.a,a.b-b.b)<gap))
  }
  const route=selected?.type==='route'?selected:selected?.parent
  return layoutTerminals(!inset&&route&&guide.active?ends.filter(end=>end.f===route):ends,...rest)
 }

 const root=inset?.root||$('#game-map'),canvas=$('#gmCanvas'),key=$('#gmKey'),info=$('#gmInfo')
 let world=null
 const input=$('#gmSearch'),tip=$('#gmTip'),menu=$('#gmLayers')
 const visible=Object.fromEntries(Object.keys(groups).map(k=>[k,k!=='focus'&&k!=='offset']))
 const items=[],index=new Map(),platforms=new Map()
 const {objects:features,places,locators,tapers}=city
 const allRoutes=atlasNetwork(city,linesCatalog.services)
 let scene=null,pin=null,returnBoard=null,meetDay=null,following=false
 function add(f){
  const pts=f.paths.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
  f.box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
  f.center=[(f.box[0]+f.box[2])/2,(f.box[1]+f.box[3])/2]
  f.n=items.length
  if(f.id!=null)index.set(f.id,f)
  if(f.type==='rail'&&typeof railPages!=='undefined')f.railTerms=railPages.terms(f)
  f.terms=normalize([f.name,f.address,f.railTerms,f.line?'Route '+f.line:'',f.from,f.to,...(f.service?.points||[])].join(' '))
  items.push(f)
 }
 features.forEach(add)
 // Multiple registered blocks share a street name. Distinguish their
 // endpoints in search without changing map labels or survey geometry.
 for(const road of city.streetRegister?.streets||[])for(const block of road.segments){
  const f=index.get(block.object)
  if(!f||f.type!=='street')continue
  f.blockRange=road.intersections[block.from]+' – '+road.intersections[block.to]
  f.blockRoute=road.id+'/'+block.id.split('-').at(-1)
  f.terms+=' '+normalize([road.name,block.id,f.blockRange].join(' '))
 }
 if(!inset&&typeof facilityPages!=='undefined')for(const f of unionRegister.facilities){
  add(facilityPages.feature(f))
  items.at(-1).terms+=' '+normalize([f.id,...f.aliases].join(' '))
 }
 if(!inset&&typeof bridgeRegister!=='undefined')for(const b of bridgeRegister){
  add({name:b.name,type:'place',address:b.area,bridge:b,paths:[[b.center]]})
  items.at(-1).terms+=' '+normalize([b.id,...b.aliases].join(' '))
 }
 for(const r of allRoutes){
  r.trip={from:[r.from],to:[r.to]}
  add(r)
  for(const town of r.towns||[]){
   const station={type:'station',name:town.name,address:r.name,parent:r,paths:[[town.p]]}
   add(station);town.n=station.n
  }
  for(const [i,s] of r.calls.entries()){
   if(!platforms.has(s.group))platforms.set(s.group,{members:[],h:s.h,angle:s.angle})
   s.platform=platforms.get(s.group)
   s.platform.members.push(s)
   Object.assign(s,{parent:r,ordinal:i,type:'stop',paths:[[s.center]]})
   add(s)
  }
 }
 for(const f of [...places,...locators]){
  f.type='place'
  f.paths=[[f.center]]
  add(f)
 }
 let debugBar
 const tuning=lineSettings(0),controls=[]
 let lastZoom
 const runs=inset?paperRuns(allRoutes,inset.active,inset.other):null
 if(inset)Object.assign(visible,{markers:false,route:false,network:true,recovered:true,parts:true})
 const reference=inset?{placeNames(){}}:mapTerritory(s=>$(s))
 const phaseStreetPaths=f=>f.paths,references=()=>false,status=()=>'',routeDashed=()=>false,stopSuffix=()=>''
 const tipName=f=>f.name
 function initializeView(){[cx,cy,scale]=scene?[...scene.center,W<620?.72:.95]:inset?fit(runs.map(r=>r.route)):home()}
 function drawBase(){
  if(inset)return ''
  $('#gmTowns').removeAttribute?.('transform')
  paintedView=null
  reference.territoryView(cx,cy,scale,W,H,'translate('+(W/2-cx*scale)+' '+(H/2-cy*scale)+') scale('+scale+')',visible.limits,visible.shade,false)
  if(world){world.route=null;world.boundary(visible.explorable)}
  return ''
 }
 function drawOverlays(out){
  if((selected?.railScope||selected?.facility)&&visible.rail){
   const d=selected.paths.map(p=>path(p.map(screen))).join('')
   out.push(`<path d="${d}" fill="none" stroke="#fff9df" stroke-width="8"/><path data-rail-highlight d="${d}" fill="none" stroke="#ab3e25" stroke-width="4" stroke-linejoin="round"/>`)
  }
 }
 function drawNeighborhoodWays(grounds){
  if(!scene?.ways||!visible.street||focus||scale<.032)return
  const d=[]
  for(const [x,z,X,Z,points] of scene.ways){
   if(x>cx+(W/2+overscan)/scale||X<cx-(W/2+overscan)/scale||z>cy+(H/2+overscan)/scale||Z<cy-(H/2+overscan)/scale)continue
   d.push(path(points.map(screen)))
  }
  if(!d.length)return
  const width=Math.max(1,scale*25),outline=d.join(' ')
  grounds.push('<g pointer-events="none"><path d="'+outline+'" stroke="#c6bca6" stroke-width="'+(width+1.3)+'"/><path d="'+outline+'" stroke="#fffcf2" stroke-width="'+width+'"/></g>')
 }
 function collectLabels(){}
 function drawTrip(){}
 let paintedView=null,displayCenter=null,glide=null,glideFrame=0
 // During a short move retain the padded street drawing and its hit targets.
 // Live symbols stay in screen pixels. A settled gesture always refreshes labels.
 function previewGameView(){
  const view=paintedView
  if(!view||view.w!==W||view.h!==H||viewDirty||root.hidden)return false
  const k=scale/view.scale
  const x=(view.x-cx)*scale,y=(view.y-cy)*scale
  const crop=Math.max(0,1-k)
  if(k>1.45||k<.7||Math.abs(x)+W*crop/2>overscan*k||Math.abs(y)+H*crop/2>overscan*k)return false
  const matrix='translate('+(x+(1-k)*W/2)+' '+(y+(1-k)*H/2)+') scale('+k+')'
  view.geo.setAttribute('transform',matrix)
  $('#gmTowns').setAttribute('transform',matrix)
  reference.territoryView(cx,cy,scale,W,H,'translate('+(W/2-cx*scale)+' '+(H/2-cy*scale)+') scale('+scale+')',visible.limits,visible.shade,false)
  if(k!==1)paintScale()
  paintGameVehicles(view.live)
  return true
 }
 function paintGameVehicles(liveLayer=null){
  if(!scene)return
  const symbols=[]
  if(!liveLayer&&scale>=.12)for(const level of scene.levels||[]){
   const ring=level.ring.map(screen)
   if(ring.every(p=>p[0]<-overscan)||ring.every(p=>p[0]>W+overscan)||ring.every(p=>p[1]<-overscan)||ring.every(p=>p[1]>H+overscan))continue
   const points=ring.map(point).join(' ')
   symbols.push('<polygon points="'+points+'" fill="#a48149" fill-opacity=".32" stroke="#76542b" stroke-width="1.3" style="cursor:pointer"><title>'+esc(level.label)+'</title></polygon>')
  }
  if(!liveLayer){
   if(symbols.length)(canvas.firstElementChild||canvas).insertAdjacentHTML('beforeend',symbols.join(''))
   symbols.length=0
  }
  for(const [i,v] of scene.vehicles.entries()){
   const [x,y]=screen(v.current&&displayCenter?displayCenter:v.center)
   if(!near([x,y],25)||(!v.current&&(!visible.markers||scale<.06)))continue
   const label=esc(v.name),angle=v.angle,small=scale<.38
   if(v.current){
    // Keep the passenger arrow and vehicle bearing legible even at one pixel separation.
    symbols.push('<g data-unit="'+i+'" transform="translate('+x+' '+y+') rotate('+angle+')" style="cursor:pointer"><title>'+label+'</title>'+
     '<circle r="23" stroke="white" stroke-width="6" fill="none"/><circle r="23" stroke="#973a21" stroke-width="3" fill="none"/>'+
     '<path d="M-10 -23 0 -36 10 -23Z" stroke="white" stroke-width="2" fill="#973a21"/></g>')
    continue
   }
   const ink='#12533f'
   symbols.push('<g data-unit="'+i+'" transform="translate('+x+' '+y+')" style="cursor:pointer"><title>'+label+'</title>'+
    '<g transform="rotate('+angle+') scale('+(small?.6:1)+')" fill="'+ink+'" stroke="#fffaf0" stroke-width="2">'+
    '<path d="M-5 -8 0 -16 5 -8"/><circle r="10"/></g>'+
    (!small&&v.line?'<text y="3.6" text-anchor="middle" fill="white" font-family="system-ui" font-weight="700" font-size="10">'+esc(v.badge||v.line)+'</text>':'')+'</g>')
  }
  const marker=guide.point||(guide.active&&selected&&selected!==pin&&selected.type!=='route'?selected.center:null)
  if(marker){
   const [x,y]=screen(marker)
   symbols.push('<g pointer-events="none" transform="translate('+x+' '+y+')"><circle r="10" fill="#ffcc70" stroke="white" stroke-width="4"/><circle r="8" fill="none" stroke="#15392e" stroke-width="3"/></g>')
  }
  if(pin){
   symbols.push('<g pointer-events="none" transform="translate('+screen(pin.center)+')"><path fill="#ac3f24" stroke="white" stroke-width="2" d="M0 0 Q-12-14-12-21 A12 12 0 1 1 12-21 Q12-14 0 0Z"/><circle cy="-21" r="4" fill="white"/></g>')
  }
  const [x,y]=screen(displayCenter||scene.center)
  if(guide.active&&Number.isFinite(scene.look)){
   symbols.push('<g pointer-events="none" transform="translate('+x+' '+y+') rotate('+scene.look+')">'+
    '<path d="M0 0L-26 -42Q0 -56 26 -42Z" fill="#167cb6" opacity=".24"/><path d="M-26 -42Q0 -56 26 -42" stroke="#07557e" stroke-width="2.5" fill="none"/></g>')
  }
  symbols.push('<g data-player="" pointer-events="none" transform="translate('+x+' '+y+') rotate('+scene.angle+')">'+
   '<circle r="21" fill="#096292" opacity=".16"/><path d="M0 -17 11 12 0 7 -11 12Z" fill="#055685" stroke="#fff" stroke-width="2.5"/></g>')
  if(liveLayer)liveLayer.innerHTML=symbols.join('')
  else{
   canvas.insertAdjacentHTML('beforeend','<g data-live-symbols="">'+symbols.join('')+'</g>')
   if(previewView&&canvas.firstElementChild)paintedView={x:cx,y:cy,w:W,h:H,scale,geo:canvas.firstElementChild,live:canvas.lastElementChild}
  }
 }
 function stopGlide(){
  if(glideFrame)cancelAnimationFrame(glideFrame)
  glideFrame=0;glide=displayCenter=null
 }
 function interpolateFix(now){
  glideFrame=0
  if(!glide||root.hidden||!following||flight||pointers.size){stopGlide();return}
  const t=clampMap((now-glide.start)/glide.duration,0,1)
  displayCenter=t===1?null:tramMix(glide.from,scene.center,t)
  trackPlayer()
  if(!frame&&!previewGameView())queue()
  if(t===1)glide=null
  else glideFrame=requestAnimationFrame(interpolateFix)
 }
 function follow(enabled){
  stopGlide()
  following=!!enabled
  const button=$('#gmLocate')
  button.setAttribute('aria-pressed',String(following))
  button.setAttribute('aria-label',guide.active?'Follow player':'Center on player')
  button.title=guide.active?(following?'Stop following':'Center and follow player'):'Center on player'
  button.lastChild.textContent=guide.active?(following?'Following':'Follow me'):'Locate me'
 }
 function followView(s=scale||.8){
  return target(displayCenter||scene.center,s,info.hidden?viewport(false):guide.available())
 }
 function trackPlayer(){
  if(!following||!scene||flight||!scale||!W||!H||pointers.size)return false
  const [x,y]=followView()
  if(Math.hypot(cx-x,cy-y)*scale<.05)return false
  cx=x;cy=y
  return true
 }
 function livePin(){
  const b=$('#gmPin')
  b.hidden=!pin
  if(!pin)return
  const dx=pin.center[0]-scene.center[0],dy=scene.center[1]-pin.center[1]
  const feet=Math.hypot(dx,dy)
  const direction=['N','NE','E','SE','S','SW','W','NW'][(8+Math.round(Math.atan2(dx,dy)*4/Math.PI))%8]
  const distance=feet<30?'Here':(feet<2640?Math.round(feet)+' ft':(feet/5280).toFixed(1)+' mi')+' '+direction
  const label=guide.active?'◆ '+distance:'Destination'
  if(b.textContent!==label)b.textContent=label
  b.title=pin.name+' · '+distance
  b.setAttribute('aria-label','Destination · '+b.title)
 }
 function locate(duration=420){
  clear()
  follow(guide.active)
  move([...scene.center,W<620?.72:.95],duration,'follow')
 }
 function pulse(msg){
  if(!scene||!guide.active||!msg.scene)return
  const from=displayCenter||scene.center
  const changing=scene.center[0]!==msg.scene.center[0]||scene.center[1]!==msg.scene.center[1]
  stopGlide()
  Object.assign(scene,msg.scene)
  selectedDay=day=msg.day===3?2:msg.day
  gameClock=msg.seconds
  guide.refreshClock(msg.day)
  if(Object.hasOwn(msg.scene,'destination')){
   const dest=msg.scene.destination
   if(!dest)pin=null
   else if(pin?.name!==dest.name||String(pin.center)!==String(dest.center))
    pin={...dest,type:'place',box:[...dest.center,...dest.center],paths:[[dest.center]]}
  }
  livePin()
  if(changing&&paintedView&&following&&!flight&&!pointers.size&&!msg.paused&&!root.hidden&&
     !document.body.classList.contains('mapReduced')&&motionOK()){
   const delta=Math.hypot(from[0]-scene.center[0],from[1]-scene.center[1])*scale
   if(delta>.1&&delta<Math.min(W,H)*.5){
    displayCenter=from
    glide={from,start:performance.now(),duration:240}
    glideFrame=requestAnimationFrame(interpolateFix)
   }
  }
  const shifted=trackPlayer()
  const label=msg.paused?'Play':'Pause',time=$('#playClock')
  time.textContent=(msg.paused?'▶ ':'Ⅱ ')+(msg.warning||scene.clock+' · '+msg.rate+'×')
  time.setAttribute('aria-label',label+' simulation · '+scene.date+' · '+scene.clock+' · '+msg.rate+'×')
  time.title=label+' simulation (Z)'
  $('#mapSlower').disabled=msg.rate===.25
  $('#mapFaster').disabled=msg.rate===16
  const car=scene.vehicles.find(v=>v.current)
  $('#gmNow').classList.toggle('hasVehicle',!!car)
  if(car)$('#gmNow').innerHTML='<small>'+esc(car.name+' · '+['N','NE','E','SE','S','SW','W','NW'][Math.round(car.angle/45)%8])+'</small>'
  // Most pulses change only the symbols. Reuse the geographic layers and
  // the current camera unless we actually need to move the map.
  if(root.hidden||frame)return
  const liveLayer=canvas.querySelector('[data-live-symbols]')
  if(shifted||!liveLayer){if(!previewGameView())queue()}
  else if(!pointers.size)paintGameVehicles(liveLayer)
 }
 function setScene(data,calendar,travel){
  stopGlide()
  paintedView=null
  previewView=travel&&data?previewGameView:null
  overscan=previewView?96:0
  if(playNavigation&&modern){
   const previous=modern
   modern=null;attempted=styleReady=ready=false
   root.classList.remove('landscape')
   delete host.dataset.ready
   previous.remove()
  }
  guide.configure(travel)
  if(travel?.request?.view==='restore')return
  scene=data;day=calendar;meetDay=null;returnBoard=null
  const dest=scene?.destination
  pin=dest?{...dest,type:'place',box:[...dest.center,...dest.center],paths:[[dest.center]]}:null
  $('#gmLocate').hidden=$('#gmLegend').hidden=!scene
  follow(guide.active&&scene)
  livePin()
  const now=$('#gmNow')
  now.classList.toggle('live',!!scene)
  if(!scene){
   now.textContent='Dallas · March 2, 1947'
   if(selected||!info.hidden||!menu.hidden)clear()
   queue();return
  }
  const car=scene.vehicles.find(v=>v.current)
  const heading=car?['N','NE','E','SE','S','SW','W','NW'][Math.round(car.angle/45)%8]:''
  if(guide.active){
   $('#playClock').textContent=scene.date+' · '+scene.clock
   now.classList.toggle('hasVehicle',!!car)
  }
  now.innerHTML=(guide.active?'':esc(scene.date+' · '+scene.clock))+'<small>'+esc(car?car.name+' · '+heading:'On foot')+'</small>'
  if(!root.hidden){resize();locate(0)}
  else {clear();scale=0}
 }
 function inDallas([x,y]){
  let inside=false
  for(const r of city.outline)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
   if((r[i+1]>y)!==(r[j+1]>y)&&x<r[i]+(y-r[i+1])*(r[j]-r[i])/(r[j+1]-r[i+1]))inside=!inside
  }
  return inside
 }
 function decksAt([x,y]){
  return (scene.levels||[]).filter(({ring})=>{
   const [a,b,,d]=ring
   return [b,d].every(p=>{
    const u=p[0]-a[0],v=p[1]-a[1],t=((x-a[0])*u+(y-a[1])*v)/(u*u+v*v)
    return t>=0&&t<=1
   })
  })
 }
 function walkChoices(center){
  const levels=decksAt(center)
  if(!levels.length)return button('data-gm="visit"','Walk here')
  return [{id:'ground',label:'Ground'},...levels].map(o=>button('data-gm="visit" data-surface="'+esc(o.id)+'"','Walk here · '+esc(o.label))).join('')
 }
 function waypoint(f){
  if(!scene||f.type==='route')return ''
  const feet=Math.hypot(...f.center.map((v,i)=>v-scene.center[i]))
  const distance=feet>=5280?(feet/5280).toFixed(1)+' mi':Math.round(feet).toLocaleString('en-US')+' ft'
  return (f===pin?'<p>◆ Destination · '+distance+'</p>':button('data-gm="set"','◆ Set destination · '+distance))+
   (pin?button('data-gm="unset"','Clear destination'):'')+
   (scene.canVisit&&inDallas(f.center)?walkChoices(f.center):'')
 }
 function meet(s){
  if(!scene)return ''
  const calls=scene.stops.filter(q=>(q.viaLakewood?23:q.line)==s.parent.line&&normalize(q.name)===normalize(s.name)&&Math.hypot(...q.center.map((x,i)=>x-s.center[i]))<175)
  return calls.map(q=>button('data-meet="'+q.i+'" data-line="'+esc(q.line)+'" data-inbound="'+Number(!!q.inbound)+'"','Meet next '+esc(q.line)+' · '+esc(calls.length>1?q.destination||(q.inbound?s.parent.from:s.parent.to):q.name))).join('')
 }
 let modern=null,todayOn=false,ready=false,styleReady=false,attempted=false,loading=false,disposed=false,mode=''
 const host=root.querySelector?.('.todayMap')
 const message=inset?root.querySelector('.mapNotice'):null
 const years=inset?root.querySelectorAll('[data-era]'):[]
 let layers=[],split=false,comparison=null,fullStyle=null
 const right=inset?root.querySelector('.compareMap'):null
 function prepareComparison(){
  if(!split||comparison||!fullStyle||disposed)return
  try{
   comparison=new window.maplibregl.Map({
    container:right,style:fullStyle,center:modern.getCenter(),zoom:modern.getZoom(),
    interactive:false,attributionControl:false,trackResize:false,fadeDuration:0
   })
   comparison.on('idle',()=>{if(split)message.textContent=''})
   comparison.on('error',()=>{if(split)message.textContent='Some '+new Date().getFullYear()+' map details are unavailable.'})
  }catch{
   displayYear(false)
   message.textContent='Split view unavailable. Try switching years.'
  }
 }

 function syncLandscape(){
  const next=[todayOn,visible.water,visible.park].join('/')
  if(!modern||mode===next)return
  mode=next
  for(const {id,group,original} of layers){
   const show=todayOn||(group&&visible[group])
   const value=show?original:'none'
   if(modern.getLayoutProperty(id,'visibility')!==value)modern.setLayoutProperty(id,'visibility',value)
  }
 }
 function displayYear(today,compare=false){
  split=compare
  root.classList.toggle('split',split)
  todayOn=today
  root.classList.toggle('today',today)
  years.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(split?1:today?2:0))))
  if(message)message.textContent=(split&&!comparison)||(today&&!ready)?'Loading '+new Date().getFullYear()+' map...':''
  if(styleReady)syncLandscape()
  if((today||split)&&!modern&&!loading)attempted=false
  prepareComparison()
  queue()
 }
 async function startLandscape(){
  if(!host||attempted||loading||modern||disposed)return
  attempted=true
  loading=true
  try{
   const [,source]=await Promise.all([loadMapLibre(),landscapeStyle()])
   const reader=inset&&document.documentElement?.classList.contains('atlasSite')
   const style=reader?worldStyle(source):source
   if(disposed||(!inset&&playNavigation)){attempted=false;return}
   if(inset){
    for(const layer of style.layers){
     const place=layer.id==='label_other'
     if(!place&&!layer.id.startsWith('highway-name-'))continue
     Object.assign(layer.layout,{'text-size':13,'text-font':[place?'Noto Sans Bold':'Noto Sans Regular'],
      'text-transform':'none','text-letter-spacing':0})
     Object.assign(layer.paint??={}, {'text-color':place?'#284841':'#514735','text-halo-color':place?'#f9f6e9':'#fffdf6',
      'text-halo-width':place?2:1.75,'text-halo-blur':0})
    }
    fullStyle=structuredClone(style)
   }
   layers=style.layers.map(layer=>{
    const group=reader&&layer.id==='streams'?'water':landscapeGroup(layer.id)
    const original=layer.layout?.visibility||'visible'
    if(!todayOn&&(!group||!visible[group]))layer.layout={...layer.layout,visibility:'none'}
    return {id:layer.id,group,original}
   })
   mode=[todayOn,visible.water,visible.park].join('/')
   modern=new window.maplibregl.Map({
    container:host,style,center:[-96.7998,32.7776],zoom:11,
    interactive:false,attributionControl:false,trackResize:false,fadeDuration:0
   })
   prepareComparison()
   const instance=modern
   modern.on('style.load',()=>{if(modern===instance){styleReady=true;syncLandscape();queue()}})
   modern.on('error',()=>{
    if(disposed||modern!==instance)return
    root.classList.remove('landscape')
    if(message&&todayOn)message.textContent='Some '+new Date().getFullYear()+' map details are unavailable.'
   })
   modern.on('idle',()=>{
    if(disposed||modern!==instance||!modern.isStyleLoaded())return
    ready=true
    host.dataset.ready='true'
    root.classList.add('landscape')
    if(message)message.textContent=''
   })
   queue()
  }catch{
   if(disposed)return
   if(todayOn||split){
    displayYear(false)
    message.textContent=new Date().getFullYear()+' map unavailable. Check your connection and retry.'
   }
  }finally{loading=false}
 }
 function paintVehicles(){
  // The initial srcdoc can paint before the parent identifies the experience.
  // Leave modern context and comparison maps to Atlas browsing.
  if(!inset&&embedded&&(!navigationKnown||playNavigation))return paintGameVehicles()
  const z=atlasZoom(scale)
  if(inset&&z!==lastZoom){
   lastZoom=z
   Object.assign(tuning,atlasLineStyle(scale))
   // An unpaired route stays centered on its street.
   if(runs.length===1)tuning.offset=0
  }
  if(debugBar&&!debugBar.hidden){
   const zoom=debugBar.querySelector('input')
   const value=z.toFixed(5)
   for(const {input,output,key,unit} of controls){
    const number=Number(tuning[key].toFixed(4))
    input.value=number
    output.textContent=number+unit
   }
   if(zoom.value!==value)zoom.value=value
  }
  if(world){
   world.paint({cx,cy,scale,z,selected,visible,screen,path,route:world.route})
   return
  }
  if(!modern)startLandscape()
  if(modern){
   if(modern.getCanvas().clientWidth!==host.clientWidth||modern.getCanvas().clientHeight!==host.clientHeight)modern.resize()
   if(styleReady)syncLandscape()
   const geo=([x,y])=>tramMix([32.7776-y*.3048/110906,x*.3048/93684-96.7998],
    [32.776-y/364000,x/307400-96.8],runs?.[0].route.towns?clampMap((Math.hypot(x,y)-32000)/35000,0,1):0)
   const camera={center:geo([cx,cy]).reverse(),zoom:z}
   modern.jumpTo(camera)
   if(split&&comparison)comparison.jumpTo(camera)
   if(todayOn||split){
    const project=p=>{
     const pt=modern.project(geo(p).reverse())
     return [pt.x,pt.y]
    }
    const left=split?'<g class="historicDrawing">'+canvas.innerHTML.replaceAll('gmPath','paperPath')+'</g>':''
    canvas.innerHTML=left+paperOverlay(runs,project,path,scale,tuning)
    return
   }
  }
  if(!inset)return paintGameVehicles()
  const base=canvas.innerHTML.replaceAll('gmPath','paperPath')
  canvas.innerHTML='<g class="historicDrawing">'+base+'</g>'+paperOverlay(runs,screen,path,scale,tuning)
 }
 function feature(e){
  if(inset){
   const name=e.target.closest('[data-stop]')?.dataset.stop
   return name?{name}:null
  }
  return items[e.target.closest('[data-feature]')?.dataset.feature]}
 function tap({f,unit,p,vehicle}){
  if(inset){tip.hidden=!f;if(f)tip.textContent=f.name;return}
  if(scene&&unit!=null){
   const v=vehicle||scene.vehicles[+unit]
   if(!v)return
   const route=allRoutes.find(r=>r.service?pamphletId(r.service)===v.line:r.line&&r.line==(v.viaLakewood?23:v.line))
   if(guide.active&&route){
    const p=guide.match(route.service?pamphletId(route.service):'drt-'+route.line,!!v.inbound)
    if(p)return guide.pickPlan(p)
   }
   clear()
   return panel('<strong>'+(v.current?'Aboard':'In service')+'</strong><h2>'+esc(v.name)+'</h2>'+
    (route?go(route,'Show route')+button('data-schedule="'+(route.service?pamphletId(route.service):'drt-'+route.line)+'" data-reverse="'+Number(!!v.inbound)+'"','View timetable'):''))
  }
  if(!f&&scene?.levels?.length&&scale>=.12){
   const center=[cx+(p[0]-W/2)/scale,cy+(p[1]-H/2)/scale]
   const [deck]=decksAt(center)
   if(deck){
    clear()
    selected={center,name:deck.label,type:'deck'}
    return panel('<h2>'+esc(deck.label)+'</h2>'+waypoint(selected))
   }
  }
  if(f)pick(f,false);else clear()
 }
 // The shared camera reads this media query at the start of each flight.
 const matchMedia=typeof window!=='undefined'&&typeof window.matchMedia==='function'?query=>
  query==='(prefers-reduced-motion: reduce)'&&document.documentElement?.classList.contains('lessMotion')
   ?{matches:true}:window.matchMedia(query):undefined
 /*:surface*/
 if(inset){

  debugBar=document.createElement('div')
  debugBar.className='mapTuning'
  debugBar.hidden=true
  debugBar.innerHTML='<label>Zoom <input readonly size="9"></label>'
  debugBar.querySelector('input').onclick=e=>e.target.select()
  for(const [key,name,min,max,step,unit] of [
   ['radius','Corner radius',0,40,.5,' px'],['offset','Line offset',0,20,.5,' px'],
   ['thickness','Line thickness',.5,12,.5,' px'],['smooth','Smooth factor',0,1,.05,'']
  ]){
   const label=document.createElement('label')
   label.innerHTML=name+' <input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+tuning[key]+'"><output>'+tuning[key]+unit+'</output>'
   const input=label.querySelector('input')
   controls.push({input,output:label.querySelector('output'),key,unit})
   input.oninput=e=>{
    tuning[key]=e.target.valueAsNumber
    label.querySelector('output').textContent=tuning[key]+unit
    queue()
   }
   debugBar.append(label)
  }
  root.after(debugBar)
  canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}))
  const toggleDebug=e=>{
   if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.key.toLowerCase()!=='z')return
   e.preventDefault()
   e.stopPropagation()
   if(debugBar.contains(e.target))canvas.focus({preventScroll:true})
   debugBar.hidden=!debugBar.hidden
   queue()
  }
  root.addEventListener('keydown',toggleDebug)
  debugBar.addEventListener('keydown',toggleDebug)
  years[2].textContent=new Date().getFullYear()
  years.forEach((b,i)=>b.onclick=()=>displayYear(i===2,i===1))
  const divider=root.querySelector('.mapDivider')
  let percent=50
  function setSplit(value){
   percent=Math.max(0,Math.min(100,value))
   root.style.setProperty('--split',percent+'%')
   divider.setAttribute('aria-valuenow',String(Math.round(percent)))
  }
  divider.onpointerdown=e=>{
   if(e.button!==0)return
   divider.setPointerCapture(e.pointerId)
   divider.focus({preventScroll:true})
   e.preventDefault()
  }
  divider.onpointermove=e=>{
   if(!divider.hasPointerCapture(e.pointerId))return
   const box=canvas.getBoundingClientRect()
   if(box.width)setSplit(100*(e.clientX-box.left)/box.width)
  }
  divider.onkeydown=e=>{
   const step=e.shiftKey?10:2
   const value={ArrowLeft:percent-step,ArrowDown:percent-step,ArrowRight:percent+step,ArrowUp:percent+step,Home:0,End:100}[e.key]
   if(value==null)return
   e.preventDefault()
   e.stopPropagation()
   setSplit(value)
  }
  const legend=root.querySelector('.paperLegend')
  if(runs.length>1)legend.innerHTML=runs.map(r=>'<span style="--route:'+r.color+'">'+esc(r.name)+'</span>').join('')
  const reset=()=>move(fit(runs.map(r=>r.route)))
  root.querySelector('[data-fit]').onclick=reset
  root.querySelector('[data-plus]').onclick=()=>zoom(1.7)
  root.querySelector('[data-minus]').onclick=()=>zoom(1/1.7)
  const observer=new ResizeObserver(()=>{
   if(canvas.clientWidth&&canvas.clientHeight){modern?.resize();comparison?.resize();scale=0;resize()}
  })
  observer.observe(canvas)
  return ()=>{disposed=true;debugBar.remove();comparison?.remove();modern?.remove();observer.disconnect();cancelMotion();if(frame)cancelAnimationFrame(frame)}
 }

 let day=2
 const days=['Fri · Feb 28','Sat · Mar 1','Sun · Mar 2']
 const kind=f=>f.mode||({street:'Street',building:'Building',water:'Waterway',park:'Park & grounds',rail:'Railway',stop:'Transit stop',station:'Station',place:'Place'})[f.type]
 const go=(f,title=f.name,detail='')=>button('data-go="'+f.n+'"',esc(title)+(detail?'<small>'+esc(detail)+'</small>':''))
 const time=t=>{const h=Math.floor(t/3600)%24
  return (h%12||12)+':'+String(Math.floor(t/60)%60).padStart(2,'0')+(h<12?' am':' pm')+(t>=86400?' +1 day':'')}
 function schedule(r,s){
  const board=r.days[day],offset=s?board.calls[s.ordinal]:0
  return '<details class="times"><summary>Departures · '+days[day]+'</summary><div class="gmDates">'+
    days.map((label,i)=>button('data-day="'+i+'" aria-pressed="'+(i===day)+'"',label)).join('')+'</div>'+
    '<div class="departures">'+board.starts.map(t=>'<span>'+time(t+offset)+'</span>').join('')+'</div></details>'
 }
 function describe(f){
  if(world){
   const card=world.describe(f)
   if(card)return card
  }
  if(f.facility)return '<strong>'+esc(f.facility.id)+'</strong><h2>'+esc(f.name)+'</h2>'+button('data-facility="'+f.target+'"','Open '+(f.facility.tab==='yards'?'yard':'station'))
  if(f.railScope)return '<strong>Railroad</strong><h2>'+esc(f.name)+'</h2>'+button('data-rail="'+f.railScope+'"','Inspect track')+waypoint(f)
  if(f.bridge)return '<strong>'+(f.bridge.valley?'Road bridge':'Railroad bridge')+'</strong><h2>'+esc(f.name)+'</h2>'+button('data-bridge="'+f.bridge.id+'"','Inspect crossing')+waypoint(f)
  const head='<strong>'+esc(kind(f))+'</strong><h2>'+esc(f.name)+'</h2>'+evidenceLink(mapEvidence(f))+waypoint(f)
  if(f.blockRoute&&!guide.active)return head+'<p>'+esc(f.blockRange)+'</p>'+button('data-street="'+f.blockRoute+'"','Inspect block')
  if(f.type==='rail'&&typeof railPages!=='undefined')return head+railPages.forFeature(f,button)
  if(f.type==='station'){
   const id=pamphletId(f.parent.service)
   const electric=scene&&f.parent.service.plate==='interurban'&&city.electricStops?.[f.name]
   const meet=electric?[0,1].map(back=>button('data-electric="'+id+'" data-back="'+back+'"','Meet next car to '+esc(back?'Dallas':f.parent.to))).join(''):''
   return head+go(f.parent)+button('data-schedule="'+id+'"','View timetable')+meet
  }
  if(f.service)return head+'<p>'+esc(f.address)+'</p><p>'+f.service.points.map(esc).join(' → ')+'</p>'+
   button('data-schedule="'+pamphletId(f.service)+'"','View timetable')+f.towns.map(t=>go(items[t.n])).join('')
  if(f.type==='route'){
   const first=scene?.stops.find(s=>s.line===f.line)
   const boarding=first?button('data-meet="'+first.i+'" data-line="'+esc(first.line)+'"','Meet next '+esc(first.line)+' · '+esc(first.name)):''
   return head+button('data-schedule="drt-'+f.line+'"','View timetable')+boarding+'<p>'+esc(f.from)+' → '+esc(f.to)+'</p>'+
   '<p>'+(f.feet/5280).toFixed(2)+' mi · '+Math.round(f.days[day].duration/60)+' min</p>'+schedule(f)+
   '<strong>Stops</strong><p class="terminal">'+esc(f.from)+'</p>'+f.calls.map(s=>go(s)).join('')+
   '<p class="terminal">'+esc(f.to)+'</p>'
  }
  if(f.type==='stop')return head+f.platform.members.map(s=>go(s.parent,'View route '+s.parent.name,'To '+s.parent.to)+meet(s)+schedule(s.parent,s)).join('')
  return head+(f.address?'<p>'+esc(f.address)+'</p>':'')
 }
 function closeMenu(){
  menu.hidden=true
  control('layers').setAttribute('aria-expanded',false)
 }
 function resetMapSearch(){
  mapQuery=''
  if(world)world.resetSearch()
  if(!root.hidden&&(!world||world.full)){
   input.value=''
   $('#atlasSearch span').textContent=''
  }
 }
 /*:play-guide*/
 pressedVehicle=i=>scene?.vehicles[i]
 onMapNavigate=kind=>{
  if(following&&kind!=='zoom'&&kind!=='follow')follow(false)
 }
 function clear(){
  guide.reset()
  if(selected)fade()
  closeMenu();info.hidden=tip.hidden=true;resetMapSearch();selected=null;queue()
 }
 function panel(html){
  closeMenu();info.innerHTML=close+html;info.hidden=false;info.scrollTop=0
 }
 function pick(f,fly=true){
  if(!f)return
  const layer=f.type==='place'?'labels':f.parent?'route':f.type
  if(!visible[layer]){visible[layer]=true;sync()}
  if(focus&&f.regional){visible.focus=false;sync()}
  if(guide.active){
   guide.remember();closeMenu();resetMapSearch();tip.hidden=true
   if(guide.inspect(f))return
  }
  fade();selected=f;resetMapSearch();tip.hidden=true
  panel((guide.active&&guide.nested?button('data-action="back" class="tripBack"','‹ Back'):'')+describe(f))
  if(world&&f.atlasKey){
   const view=fit([f],true)
   move(target(f.center,Math.min(view[2],f.type==='place' ? .25:1.5),viewport(true)),420)
  }
  else if(f.type==='route')move(fit([f],true),530)
  else if(f.parent)move(target(f.center,Math.max(1.35,scale),viewport(true)),490)
  else if(fly||guide.active){
   const view=fit([f],true)
   move(target(f.center,f.bridge ? .65:Math.min(view[2],f.area ? .09:f.type==='place'&&!guide.active ? .04:1.1),guide.active?guide.available():viewport(true)))
  }else queue()
 }
 function search(value){
  guide.reset()
  mapQuery=typeof value==='string'?value:input.value
  const q=normalize(mapQuery)
  if(!q)return clear()
  if(selected)fade()
  selected=null;queue()
  const seen=new Set(),results=[]
  for(const f of items){
   if(!f.terms.includes(q))continue
   if(f.platform&&seen.has(f.platform))continue
   if(f.platform)seen.add(f.platform)
   const score=String(f.line)===q||'route '+f.line===q?5:normalize(f.name)===q?4:normalize(f.name).startsWith(q)?3:1
   results.push({f,score})
  }
  results.sort((a,b)=>b.score-a.score)
  panel('<strong>'+results.length+' results</strong>'+results.slice(0,50).map(({f})=>go(f,f.name,f.platform?
   'Routes '+f.platform.members.map(s=>s.parent.line).join(', '):f.blockRange||f.address||kind(f))).join('')+
   (results.length>50?'<p>Enter a longer name to narrow the results.</p>':results.length?'':'<p>Try Main, Adolphus or Route 13.</p>'))
 }
 function submit(){info.querySelector('[data-go]')?.click()}
 function sync(){
  visible.network=visible.recovered=visible.street
  visible.parts=visible.building
  focus=visible.focus
  key.hidden=!focus
  for(const el of world?menu.querySelectorAll('[data-show]'):$$('[data-show]'))el.checked=visible[el.dataset.show]
  queue()
 }
 $('#gmChoices').innerHTML=Object.entries(groups).map(([k,label])=>
  '<label><input type="checkbox" data-show="'+k+'">'+esc(label)+'</label>').join('')
 const chooser=document.createElement('select')
 chooser.setAttribute('aria-label','Find a transit route')
 chooser.style.cssText='width:100%;font:inherit;padding:6px;color:inherit;background:transparent;margin:6px 0'
 chooser.innerHTML='<option value="">Find a transit route…</option>'+allRoutes.map(r=>'<option value="'+r.n+'">'+esc(r.name)+'</option>').join('')
 menu.insertBefore(chooser,$('#gmChoices'))
 chooser.onchange=()=>{if(chooser.value){pick(items[+chooser.value]);chooser.value=''}}
 key.innerHTML=allRoutes.filter(r=>r.line).map(r=>button('data-go="'+r.n+'" style="background:'+r.color+'" aria-label="'+esc(r.name)+'" title="'+esc(r.name)+'"',r.line)).join('')
 menu.onchange=e=>{
  const k=e.target.dataset.show
  if(!Object.hasOwn(groups,k)&&!(world&&k==='explorable'))return
  fade()
  visible[k]=e.target.checked
  if(k==='focus'&&visible.focus)visible.route=true
  if(k==='route'&&!visible.route)visible.focus=false
  sync()
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.street)return navigateAtlas('streets/'+b.dataset.street)
  if(b.dataset.facility)return navigateAtlas(b.dataset.facility)
  if(b.dataset.rail)return navigateAtlas('railroads/'+b.dataset.rail)
  if(b.dataset.bridge)return navigateAtlas('bridges/'+b.dataset.bridge)
  if(guide.active&&guide.handle(b))return
  const {go,gm,day:d}=b.dataset
  if(gm==='limits'){
   const xs=[],ys=[]
   for(const ring of city.outline)for(let j=0;j<ring.length;j+=2){xs.push(ring[j]);ys.push(ring[j+1])}
   clear();visible.limits=true;sync()
   return move(fit([{box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}]),500)
  }
  if(gm==='locate'&&scene){
   if(!guide.active)return locate()
   follow(!following)
   if(following){
    const to=followView(scale<.12?(W<620?.72:.95):scale)
    move(to,document.body.classList.contains?.('mapReduced')?0:260,'follow')
   }else cancelMotion()
   return
  }
  if(gm==='pin'&&pin)return pick(pin)
  if(scene?.canVisit&&gm==='visit'&&selected&&inDallas(selected.center)){
   window.parent.postMessage({type:'walk-here',point:{surface:b.dataset.surface,center:selected.center,name:selected.name}},'*')
   return
  }
  if(scene&&(gm==='set'||gm==='unset')){
   pin=gm==='set'?selected:null
   livePin()
   window.parent.postMessage({type:'destination',point:pin&&{name:pin.name,center:pin.center}},'*')
   clear()
   return
  }
  if(scene&&b.dataset.electric&&selected?.type==='station')return window.parent.postMessage({type:'electric-stop',id:b.dataset.electric,name:selected.name,back:b.dataset.back==='1'},'*')
  if(scene&&b.dataset.meet!=null)return window.parent.postMessage({type:'meet-stop',line:b.dataset.line,inbound:b.dataset.inbound==='1',i:+b.dataset.meet,day:meetDay},'*')
  if(b.dataset.schedule){
   const id=b.dataset.schedule,prior=returnBoard?.id===id?returnBoard:null
   return navigateAtlas('routes/'+id+'/'+(prior?.schedule||serviceDays[day])+'/'+((b.dataset.reverse==null?prior?.back:b.dataset.reverse==='1')?'return':'out'))
  }
  if(go!=null)return pick(items[go])
  if(d!=null){
   day=+d;meetDay=day;returnBoard=null
   const schedules=[...info.querySelectorAll('.times')]
   const open=schedules.map(s=>s.open),top=info.scrollTop
   panel(describe(selected))
   info.querySelectorAll('.times').forEach((s,i)=>s.open=open[i])
   info.scrollTop=top
   return
  }
  if(gm==='layers'){
   const open=menu.hidden
   if(world)info.hidden=open||!selected
   else clear()
   menu.hidden=!open;control('layers').setAttribute('aria-expanded',open);return
  }
  if(gm==='close'){const layer=!menu.hidden;if(world&&layer){closeMenu();info.hidden=!selected}else clear();(layer?control('layers'):canvas).focus()}
  if(gm==='in'||gm==='out')zoom(gm==='in'?1.5:1/1.5)
  if(gm==='home'||gm==='outlook'){clear();move(gm==='home'?home():fit(features),540)}
 })
 sync()
 new ResizeObserver(()=>{resize();if(!root.hidden){if(following)trackPlayer();else guide.refit()}}).observe(canvas)
 function journeyView(v){
  day=v.day;meetDay=day
  if(!v.line)return pick(features.find(o=>o.name.startsWith(v.station)))
  const route=allRoutes.find(r=>r.service?pamphletId(r.service)===v.line:r.line===v.line)
  if(!route)return
  returnBoard={id:route.service?pamphletId(route.service):'drt-'+route.line,back:v.back,schedule:v.schedule}
  if(route.service&&v.stop)return pick(items[route.towns.find(t=>t.name==='Dallas')?.n]||route)
  pick(route)
  if(v.stop){
   const pt=route.paths[0][0]
   move(target(pt,1.45,viewport(true)),490)
   const start=scene?.stops.find(s=>s.line===route.line&&s.name===route.from)
   panel('<h2>'+esc(route.from)+'</h2><p>'+esc(route.name)+'</p>'+schedule(route)+
    (start?button('data-meet="0" data-line="'+esc(route.line)+'"','Meet next '+esc(route.line)+' · '+esc(start.name)):''))
  }
 }
 const basicKey=root.onkeydown
 root.onkeydown=e=>{
  if(guide.active&&guide.serviceKey(e))return
  if(guide.active&&e.key==='Escape'&&guide.nested){e.preventDefault();guide.back();return}
  basicKey(e)
 }
 // All four reader hosts move the same interactive surface, including its
 // event handlers. Only a temporary inline inspection borrows a pinned camera.
 function connect(reader){
  world=reader
  $=s=>root.querySelector(s)||document.querySelector(s)
  visible.explorable=false
  visible.shade=false
  sync()
  return {
   pick,
   capture:()=>({camera:flight?.to||[cx,cy,scale],selected,visible:{...visible},day,returnBoard}),
   restore(state){
    clear()
    Object.assign(visible,state.visible)
    day=state.day;returnBoard=state.returnBoard
    selected=state.selected
    if(selected)panel(describe(selected))
    sync();move(state.camera,0)
   }
  }
 }
 return {journeyView,resize,connect,routes:allRoutes,guide,search,submit,setScene,pulse,showRail:f=>pick(f),showBridge:id=>pick(items.find(t=>t.bridge?.id===id)),get onboard(){return scene?.vehicles?.some(v=>v.current)},get canVisit(){return scene?.canVisit},selectLine:line=>pick(allRoutes.find(r=>(r.service?pamphletId(r.service):String(r.line))===line))}
}

let mapQuery=''
const map=openMap()
const searchBox=$('#atlasSearch'),searchButton=$('#atlasSearch button'),searchInput=$('#gmSearch')
function searchMode(label,placeholder,value,update,submit){
 searchBox.hidden=false
 searchInput.setAttribute('aria-label',label)
 searchButton.setAttribute('aria-label',label)
 searchInput.placeholder=placeholder
 searchInput.value=value
 const summary=$('#atlasSearch span')
 summary.textContent=value
 searchButton.onclick=()=>searchInput.focus()
 searchInput.onblur=()=>{summary.textContent=searchInput.value}
 searchInput.oninput=()=>{
  update()
  summary.textContent=searchInput.value
 }
 searchInput.onkeydown=e=>{
  if(e.isComposing||!['Enter','Escape'].includes(e.key))return
  e.preventDefault()
  if(e.key==='Enter')submit?.()
  searchInput.blur()
 }
}
const atlasTabs=$$('[data-tab]')
function page(route,restore=false){
 if(!website)return renderPage(route,route)
 website.move(route,restore,()=>{
  const target=website.begin(route)
  renderPage(target,route)
  website.finish(route,restore)
 })
}
function renderPage(route,requested){
 atlasAudit.dismiss()
 closeAtlasMenu()
 $('#atProgress').hidden=true
 streetPages.before(route)
 bridgePages.dispose()
 facilityPages.before(route)
 terrainPages.dispose()
 const [tab,key]=(playNavigation?'game-map':route).split('/')
 for(const b of atlasTabs){
  const active=b.dataset.tab===tab
  b.setAttribute('aria-pressed',active)
  if(active){
   $('#atStreets').setAttribute('aria-pressed',tab==='streets')
   $('#atBrowse').textContent=['game-map','streets'].includes(tab)?'Browse':(b.textContent||tab).trim()
  }
  if(website&&b.dataset.tab==='game-map')continue
  $(b.dataset.tab==='buildings'?'#buildingDirectory':'#'+b.dataset.tab).hidden=!active
 }
 searchBox.hidden=true
 showBuildings(tab,key)
 for(const key of ['stations','yards'])if(key!==tab)$('#'+key).dataset.active='no'
 if(tab==='stations'||tab==='yards'){if(paper)dismissPaper();return facilityPages.show(route)}
 if(tab==='railroads'){if(paper)dismissPaper();return railPages.show(route)}
 if(tab==='terrain'){if(paper)dismissPaper();return terrainPages.show(key)}
 if(tab==='bridges'){if(paper)dismissPaper();return bridgePages.show(key)}
 if(tab==='streets'){
  if(paper)dismissPaper()
  return streetPages.show(route,website&&{intersections:'junctions',streets:'streets'}[requested])
 }
 if(paper&&key===paper.id&&tab==='routes')return paperRoute(route)
 if(paper){
  dismissPaper()
  if(route==='routes'&&!website){
   searchBox.hidden=false
   return
  }
 }
 if(tab==='coverage'&&atlasAudit.on)showAtlasProgress()
 if(tab==='routes'){
  if(!key||!book.length)showRoutes()
  const record=book.find(r=>pamphletId(r)===key)
  if(record){if(website)searchBox.hidden=true;openPaper(record,$('[data-paper="'+key+'"]'),route);return}
 }
 if(tab==='game-map'){
  searchMode('Search the World Map','Street, building, stop or route',mapQuery,map.search,map.submit)
  map.resize()
  if(playNavigation){paperMap=null;pendingLine=null;map.guide.enter(route);return}
  applyMapRequest()
 }
 window.scrollTo(0,0)
}
// A file preview can also be an inline frame. Only the game owns its history.
const embedded=window.frameElement?.id==='atlasFrame'
let navigationKnown=false
let playNavigation=false
function mapWindowControl(available,floating,parentPanel,compact,split){
 const action=$('#playWindow')
 action.textContent=split?'Full':compact?'Split':'Window'
 action.title=split?'Full map':compact?'Split map and game':'Open map in a window'
 document.body.classList.toggle('splitGame',!!split)
 document.body.classList.toggle('compactGame',!!compact)
 document.body.classList.toggle('windowedMap',!!floating)
 if(!floating)document.body.classList.toggle('pairedMap',false)
 action.hidden=(!available&&!compact)||floating
 $('#playBack').hidden=!parentPanel||floating||split
}
function setNavigation({game,playing,parentPanel,travel,canWindow,floating,compact,split}){
 navigationKnown=true
 playNavigation=!!game
 document.body.classList.toggle('playMap',playNavigation)
 $('#playTitle').hidden=!game
 $('#playTime').hidden=$('#playClock').hidden=!game||!playing
 document.body.classList.toggle('mapReduced',!!travel?.reduced)
 mapWindowControl(game&&canWindow,floating,game&&parentPanel,game&&compact,game&&split)
 $('#playBack').onclick=leave
 $('#back').lastChild.textContent=game?(playing?'Close':'Title screen'):'Back to game'
 $('main>nav').setAttribute('aria-label',game?'Game navigation':'Atlas')
 for(const b of $$('[data-play]')){
  b.hidden=!game||!playing
  b.onclick=()=>map.guide.openTab(b.dataset.play)
 }
}
const filePreview=!embedded&&window.parent&&window.parent!==window
let previewTab='routes'
const validRoute=s=>/^(?:coverage|game-map|routes(?:\/[a-z0-9-]+){0,6}|stations(?:\/ST-\d+(?:\/T\d+)?)?|yards(?:\/YD-\d+(?:\/T\d+)?)?|railroads(?:\/RR-[0-9]+(?:\/[MSPCXYLT][0-9]+)?)?|terrain(?:\/TR-[0-9]+)?|bridges(?:\/BR-[0-9]+)?|streets(?:\/(?:(?:RD|AL|SR)-[0-9]+(?:\/S[0-9]+)?|IN-[0-9]+))?|photos|buildings(?:\/[a-zA-Z0-9-]+)?)$/.test(s)
const readTab=()=>filePreview?previewTab:website?website.resolve(location.hash.slice(1)):validRoute(location.hash.slice(1))?location.hash.slice(1):'game-map'
if(embedded){
 const control=command=>window.parent.postMessage({type:'game-time',command},'*')
 // Navigation keys always belong to the map. Walking keys are shared only
 // outside native editors. Release on focus transitions even without keyup.
 const walkingKeys=new Set()
 const sendWalk=(key,down)=>window.parent.postMessage({type:'map-walk',key,down},'*')
 const releaseWalk=()=>{
  if(walkingKeys.size)sendWalk('release',false)
  walkingKeys.clear()
 }
 const editing=e=>e.target?.closest?.('input,select,textarea,[contenteditable]')
 document.addEventListener('keydown',e=>{
  if(!playNavigation||$('#game-map').hidden||$('#playClock').hidden||e.defaultPrevented||
    e.isComposing||e.ctrlKey||e.altKey||e.metaKey||editing(e))return
  const key=e.key.toLowerCase()
  if(!['w','a','s','d','shift'].includes(key))return
  if(key!=='shift')e.preventDefault()
  if(!e.repeat&&!walkingKeys.has(key)){walkingKeys.add(key);sendWalk(key,true)}
 })
 document.addEventListener('keyup',e=>{
  const key=e.key.toLowerCase()
  if(walkingKeys.delete(key))sendWalk(key,false)
 })
 document.addEventListener('focusin',e=>{if(editing(e))releaseWalk()})
 document.addEventListener('visibilitychange',releaseWalk)
 window.addEventListener('blur',releaseWalk)
 $('#closePair').onclick=()=>window.parent.postMessage('dallas1947:close-atlas','*')
 $('#playWindow').onclick=()=>window.parent.postMessage('game-map:window','*')
 $('#playClock').onclick=()=>control('pause')
 $('#mapSlower').onclick=()=>control('slower')
 $('#mapFaster').onclick=()=>control('faster')
 document.addEventListener('keydown',e=>{
  if(!playNavigation||$('#playClock').hidden||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea,[contenteditable]'))return
  const key=({z:'pause','[':'slower',']':'faster'})[e.key.toLowerCase()]
  if(key){e.preventDefault();if(!e.repeat)control(key)}
 })
 window.addEventListener('message',e=>{
  if(e.source===window.parent&&playNavigation&&e.data?.type==='service-view'){map.guide.companion(e.data);return}
  if(e.source===window.parent&&playNavigation&&e.data?.type==='map-window'){
   map.guide.allowPair(e.data.companion)
   mapWindowControl(e.data.available,e.data.floating,e.data.parentPanel,e.data.compact,e.data.split);return
  }
  if(e.source===window.parent&&e.data?.type==='game-live'&&playNavigation){map.pulse(e.data);return}
  if(e.source===window.parent&&e.data?.type==='clock'){
   releaseWalk();setNavigation(e.data)
   selectedDay=e.data.day;gameClock=e.data.seconds;playableLines=e.data.lines
   map.setScene(e.data.scene,e.data.day,e.data.travel)
  }
  if(e.source===window.parent&&typeof e.data==='string'&&e.data.startsWith('atlas:view:')&&validRoute(e.data.slice(11))){
   const requested=e.data.slice(11)
   page(requested==='coverage'&&!atlasAudit.on?'game-map':requested)
   if(playNavigation)requestAnimationFrame(()=>window.parent.postMessage('game-map:shown','*'))
  }
 })
 window.parent.postMessage('atlas:ready','*')
}else window.addEventListener('hashchange',()=>page(readTab(),true))
function closeAtlasMenu(){
 $('#atBrowse').setAttribute('aria-expanded','false')
}
$('#atStreets').onclick=()=>navigateAtlas('streets')
$('#atBrowse').onclick=e=>e.currentTarget.setAttribute('aria-expanded',e.currentTarget.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('#atBrowse,#atGroups'))closeAtlasMenu()})
document.addEventListener('focusin',e=>{if(!e.target.closest('#atBrowse,#atGroups'))closeAtlasMenu()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#atBrowse').getAttribute('aria-expanded')==='true'){
  e.preventDefault()
  closeAtlasMenu()
  $('#atBrowse').focus()
 }
})
for(const b of $$('[data-tab]'))b.onclick=()=>{closeAtlasMenu();navigateAtlas(b.dataset.tab)}
function applyMapRequest(){
 if(facilityPages.pending){map.showRail(facilityPages.pending);facilityPages.pending=null}
 if(railPages.pending){map.showRail(railPages.pending);railPages.pending=null}
 if(bridgePages.pending){map.showBridge(bridgePages.pending);bridgePages.pending=null}
 if(paperMap){map.journeyView(paperMap);paperMap=null}
 if(pendingLine){map.selectLine(pendingLine);pendingLine=null}
}
function navigateAtlas(tab){
 if(website&&tab==='game-map'&&(facilityPages.pending||railPages.pending||bridgePages.pending||paperMap||pendingLine)){
  website.world.pin()
  return applyMapRequest()
 }
 if(tab==='routes'&&paper&&streetPages.returnLink)tab=streetPages.returnLink
 if(embedded)return window.parent.postMessage('atlas:'+tab,'*')
 if(tab===readTab()||website&&website.resolve(tab)===readTab())return
 if(filePreview)previewTab=tab
 else {
  website?.remember()
  history.pushState(null,'','#'+tab)
 }
 page(website?website.resolve(tab):tab)
}
function leave(){
 if(filePreview)return navigateAtlas('routes')
 if(embedded)window.parent.postMessage('dallas1947:close-atlas','*')
 else location.href='../'
}
$('#back').onclick=e=>{e.preventDefault();if(playNavigation)window.parent.postMessage('play:resume','*');else leave()}
document.addEventListener('keydown',e=>{
 if(atlasAudit.open)return
 if(playNavigation&&e.key.toLowerCase()==='n'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!$('#playClock').hidden){
  e.preventDefault()
  if(map.onboard)window.parent.postMessage('play:journey','*')
  else map.guide.openTab('nearby')
  return
 }
 if(embedded&&e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!paper&&!$('#game-map').hidden&&!e.target.closest('input,textarea,select,[contenteditable]')){
  e.preventDefault();leave();return
 }
 if(e.key!=='Escape'||e.defaultPrevented)return
 if(e.defaultPrevented||e.target.closest('#worldPanel')||paper||$('#photoZoom')?.open||website?.cards.box.open)return
 for(const tab of ['stations','yards'])if(readTab().startsWith(tab+'/')){e.preventDefault();return navigateAtlas(readTab().split('/').slice(0,-1).join('/'))}
 if(!$('#railroads').hidden&&readTab().startsWith('railroads/')){e.preventDefault();return navigateAtlas('railroads')}
 if(!$('#terrain').hidden&&readTab().startsWith('terrain/')){e.preventDefault();return navigateAtlas('terrain')}
 if(!$('#bridges').hidden&&readTab().startsWith('bridges/')){e.preventDefault();return navigateAtlas('bridges')}
 if(!$('#streets').hidden&&streetPages.detail){e.preventDefault();return navigateAtlas('streets')}
 if(!website){e.preventDefault();leave()}
})
const atlasAudit=createAtlasAudit()
if(embedded||filePreview)$('#atReport').onclick=()=>navigateAtlas('coverage')
const website=!embedded&&!filePreview&&document.documentElement?createAtlasWebsite():null
if(website)$('#gmLayers').insertAdjacentHTML('beforeend',evidenceLink(mapSources(),'Map sources'))
page(readTab())
if(filePreview)$('#back').hidden=true
