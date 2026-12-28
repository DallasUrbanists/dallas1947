// D35 (May 1942) gives the streets and turnbacks, not precise turning
// points in March 1947. Keep estimated ties separate from the city graph.
// Coordinates are survey feet. D444 anchors surviving street ends only.
const corridorRoads=[
 ['henderson','Henderson',[[4447,-15884],[4353,-16069],[4250,-16284]]],
 ['vickery','Vickery',[[4250,-16284],[4697,-16287]]],
 ['homer','Homer',[[5364,-16289],[5364,-16496],[5365,-16683]]],
 ['goodwin','Goodwin',[[5365,-16683],[4440,-16679]]],
 ['capitol-turn','Capitol loop approach',[[4440,-16679],[4250,-16284]]],
 ['diagonal','McCommas approach',[[5366,-17771],[5368,-18055],[5825,-18871],[6050,-18872]]],
 // The former west leg followed a trace south of Seale. The D35 drawing
 // places Commerce north of Seale and shows a short turn near Cement.
 ['walmsley-turn','Western Heights approach',[[-15074.18709,2368.85346],[-15076,1770]]],
 ['west','West Commerce',[[-15076,1770],[-17000,1745],[-18080,1735],[-18370,1732]]],
 ['cement','Cement vicinity',[[-18370,1732],[-18369,2175],[-18080,2177]]],
 ['lone-star','Lone Star vicinity',[[-18080,2177],[-18080,1735]]]
].map(([key,name,points])=>({id:'p45-'+key,name,points,width:44}))

const corridorNotes={
 1:"D153/154 place the 1946 Myrtle–Belmont car on Lamar, Elm and St. Paul. D35 shows an earlier turn from Live Oak to Bryan than Peak. Test Cantegral. The Exline jog follows surviving Myrtle segments. D560 supports Lawrence and Mockingbird as terminal streets. The exact turn and sign 6 reversal remain estimates.",
 27:"D35 specifies south on Griffin, east on Elm, north on Good. Swiss reaches Peak. Test the red loop via Peak, Worth and Washington. Pacific and Worth are operating points, not confirmed layovers. The former Collett extension lacks support. D80 and D78 are later arrangements.",
 31:"D35 specifies east on Main and south on Hawkins. Test Canton to Latimer and the Logan, Oakland and Hickory loop. The lost Hawkins block, Commerce return to Houston and recovery at Oakland are estimates. D78 is later. No through trip under the railway is assumed.",

 24:'D35 · South on Lamar, east on Elm, north on Harwood. Ross, Peak and Capitol lead to Henderson. Test Vickery outbound and Goodwin on return via Homer. The pre-expressway bend is estimated. D36 supports trolley coaches.',
 34:'D35 · From Monticello via the estimated diagonal to McCommas, east to McMillan, then Henderson and Ross. South on Harwood, west on Elm, north on Lamar. D36 supports trolley coaches.',
 35:'D35 · Lamar to Commerce, then Edgefield and Walmsley beyond the river. D62 · Commerce enters the plaza eastbound. Test Houston to two-way Main portal westbound, then West Commerce. The exact turn and Cement loop are estimates.'
}

// Overlay named spans without rewriting reference-only city street IDs.
// Only explicitly reviewed endpoints may make new turns. Crossings in
// between, especially the railway above the three portals, stay separate.
function corridorPlan(phase,index){
 const graph=phase.graph.coaches
 const nodes=graph.nodes.slice(),links={...graph.links}
 const node=p=>{
  const i=nodes.findIndex(v=>tramFeet(v,p)<.01)
  return i<0?nodes.push(p)-1:i
 }
 const edge=(a,b)=>[node(a),node(b),tramFeet(a,b)]
 const middle='estimate-787f535c532fd1',merge='estimate-be0b0086b40be0'
 const fresh=[...corridorRoads.map(r=>r.id),'plaza-main',middle,merge,'plaza-west']
 for(const id of fresh){
  const p=index.get(id)?.paths[0]
  if(p)links[id]=p.slice(1).map((b,i)=>edge(p[i],b))
 }
 delete links['R11-051']
 const span=(id,reverse=false)=>{
  const p=index.get(id)?.paths[0]||[]
  return [id,p[reverse?p.length-1:0],p[reverse?0:p.length-1]]
 }
 const road=id=>span('p45-'+id)
 const x=phase.bus,s=x.spans
 const spans={...s,
  capitol:[...s.capitol.slice(0,-2),road('henderson'),road('vickery'),[s.capitol.at(-1)[0],[4697,-16287],[5364,-16289]]],
  vickery:[...s.vickery,span('p45-diagonal',true)],
  west:[span('dt-houston-commerce-main'),span('plaza-main'),span(middle,true),
   [merge,[-3393,-143],[-3959,193]],span('plaza-west',true),
   ...s.west.slice(2,-2),road('walmsley-turn'),road('west'),road('cement')]
 }
 return {graph:{nodes,links},bus:{...x,spans,notes:{...x.notes,...corridorNotes},terminals:{...x.terminals,
  capitol:['Capitol','Vickery at Homer'],vickery:['Vickery','Monticello at Homer'],west:['Western Heights','Cement loop']}}}
}

// Empty returns use the other side of each terminal loop. A modeled
// handoff is not evidence for a timed stop or a March through-pair.
function corridorReturn(n,links,index){
 const paths=links.map(l=>l.points.slice().reverse()).reverse()
 const get=id=>{
  const f=index.get('p45-'+id)
  if(f?.type!=='street')throw Error('Missing return street '+id)
  return f.paths[0]
 }
 if(+n===24)paths.splice(0,2,get('homer'),get('goodwin'),get('capitol-turn'))
 if(+n===34){
  const i=paths.findIndex(p=>p.some(a=>tramFeet(a,[7708,-17779])<.01))
  if(i<0)throw Error('Check McMillan at Monticello')
  paths.splice(i,paths.length,paths[i].slice(0,paths[i].findIndex(a=>tramFeet(a,[7708,-17779])<.01)+1),index.get('estimate-5561d831ab6306').paths[0].slice(0,11).reverse())
 }
 if(+n===35){
  const west=get('west')
  paths.splice(0,2,get('lone-star'),west.slice(0,-1).reverse())
  // D35 says east on Main, south on Lamar and west on Commerce.
  // Return via the two-way portal and stay on Main to Lamar.
  const end=paths.findIndex((_,i)=>links.at(-1-i).id==='dt-houston-commerce-main')
  const start=paths.findIndex((_,i)=>links.at(-1-i).id==='dt-lamar-commerce-main')
  const ids=['houston-record','record-market','market-austin','austin-lamar']
  paths.splice(end,start-end+1,...ids.map(k=>index.get('dt-main-'+k).paths[0]))
 }
 const raw=[]
 for(const pts of paths){
  if(raw.length&&tramFeet(raw.at(-1),pts[0])>1)throw Error('Return gap '+n+' at '+pts[0])
  raw.push(...pts.slice(raw.length?1:0))
 }
 return {...roundStreetcarPath(raw,34),raw}
}

// Street inventory stays intact for calibration and later review. A
// partially served road keeps only its served intervals on the base map.
function phaseStreetPaths(f,reference){
 if(f.id==='R11-051')return []
 if(f.id==='bus-west-1')return [f.paths[0].slice(0,2)]
 if(f.type!=='street'||reference||phaseWhole.has(f.id))return f.paths
 return phaseScope.parts[f.id]||[]
}

// Preserve individual source keys and checks under one continuous street.
function corridorSections(links){
 const sections=[]
 for(const link of links){
  const name=link.id==='bus-capitol-9'?'Henderson':
   /^bus-west-(3|5|7|9|11)$/.test(link.id)||link.street==='W Commerce St'||link.id==='estimate-be0b0086b40be0'?'West Commerce':
   link.street.replace(/^[NSE] /,'').replace(/ (St|Ave|Blvd)$/,'').replace('Mcmillan','McMillan')
  let s=sections.at(-1)
  if(!s||s.name.toLowerCase()!==name.toLowerCase()){
   s={name,feet:0,links:[]}
   sections.push(s)
  }
  s.feet+=link.end-link.start
  s.links.push(link)
 }
 return sections
}
// D35 corridor review. Each span is [street ID, entry, exit] in survey feet.
const reviewedStreets=[{"id":"p46-myrtle","name":"Myrtle","points":[[12949.0,7299.0],[13209.0,7564.0],[13448.0,7804.0],[13682.0,8043.0],[13878.0,8236.0],[13935.0,8310.0],[14143.0,8519.0]],"width":44},{"id":"p46-exline","name":"Exline","points":[[12949.0,7299.0],[13114.0,7132.0]],"width":44},{"id":"p46-lobdell","name":"Myrtle","points":[[12675.0,6705.0],[12845.0,6870.0],[12867.0,6886.0],[13114.0,7132.0]],"width":44},{"id":"p46-lamar","name":"Lamar","points":[[2747.0,4410.0],[2820.0,4433.0],[2849.0,4439.0],[2953.0,4466.0],[2997.0,4482.0],[3103.0,4516.0],[3153.0,4536.0],[3215.0,4563.0],[3312.0,4610.0],[3566.0,4752.0]],"width":44},{"id":"p46-bryan","name":"Bryan","points":[[3714.0,-5259.0],[3748.0,-5300.0],[3754.0,-5302.0],[3762.0,-5304.0],[3771.0,-5310.0],[3824.0,-5361.0]],"width":44},{"id":"p46-munger","name":"Bryan","points":[[8954.92,-10416.08],[9127,-10587],[9217,-10669]],"width":44},{"id":"p46-hawkins","name":"Hawkins","points":[[3383,-1619],[3462.65027544863,-1227.7402312586592]],"width":44}]
const streetItineraries={
 1:{terminals:[["Myrtle", "Myrtle at Lawrence"], ["Belmont", "Matilda at Mockingbird"]],
  out:[
   ["p46-myrtle",[14143.0,8519.0],[12949.0,7299.0]],
   ["p46-exline",[12949.0,7299.0],[13114.0,7132.0]],
   ["p46-lobdell",[13114.0,7132.0],[12675.0,6705.0]],
   ["estimate-d0239d8079c389",[12675,6705],[10488,4610]],
   ["restore-365068a7fa9cb3",[10488,4610],[9576,3754]],
   ["estimate-4c1d9110bdd367",[9576,3754],[9280,3461]],
   ["estimate-dfe69c8f83eefc",[9280,3461],[8925,3821]],
   ["restore-6187ab5359797e",[8925,3821],[6644,6141]],
   ["estimate-0f17967ef8d5f9",[6644,6141],[6380,6373]],
   ["car-myrtle-7",[6380,6373],[6275,6483]],
   ["estimate-f0e634c913d5d2",[6275,6483],[6059,7408]],
   ["estimate-7995084c7b5048",[6059,7408],[3566,4752]],
   ["p46-lamar",[3566.0,4752.0],[2747.0,4410.0]],
   ["estimate-ab524e473032b5",[2747,4410],[-134,2383]],
   ["car-myrtle-2",[-134,2383],[-806,1660]],
   ["trace-lamar-south",[-806,1660],[-1019.699,719.702]],
   ["trace-lamar-south",[-1019.699,719.702],[-1114.3724094464662,362.2274376647425]],
   ["dt-lamar-young-wood",[-1114.3724094464662,362.2274376647425],[-1182.360929131072,91.80309645656556]],
   ["dt-lamar-wood-jackson",[-1182.360929131072,91.80309645656556],[-1247.1528818884995,-179.45813385866128]],
   ["dt-lamar-jackson-commerce",[-1247.1528818884995,-179.45813385866128],[-1311.1456929130402,-447.48096719061243]],
   ["dt-lamar-commerce-main",[-1311.1456929130402,-447.48096719061243],[-1379.1034763746304,-717.9416948821543]],
   ["dt-lamar-main-elm",[-1379.1034763746304,-717.9416948821543],[-1447.8911377921227,-991.5680465876566]],
   ["dt-elm-lamar-poydras",[-1447.8911377921227,-991.5680465876566],[-1193.2415511787997,-1054.9896863505735]],
   ["dt-elm-poydras-griffin",[-1193.2415511787997,-1054.9896863505735],[-833.5355629903481,-1144.573207350323]],
   ["dt-elm-griffin-murphy",[-833.5355629903481,-1144.573207350323],[-674.3834133848982,-1184.1980872692682]],
   ["dt-elm-murphy-field",[-674.3834133848982,-1184.1980872692682],[-432.4586220473609,-1244.4541030182245]],
   ["dt-elm-field-exchangeplace",[-432.4586220473609,-1244.4541030182245],[-206.4551929127878,-1300.7439921269497]],
   ["dt-elm-exchangeplace-akardn",[-206.4551929127878,-1300.7439921269497],[16.382405513254646,-1356.2333786094046]],
   ["dt-elm-akardn-stone",[16.382405513254646,-1356.2333786094046],[373.1069803181652,-1444.2886673233427]],
   ["dt-elm-stone-ervay",[373.1069803181652,-1444.2886673233427],[755.3118818932951,-1538.5660446202783]],
   ["dt-elm-ervay-stpaul",[755.3118818932951,-1538.5660446202783],[1197.5446220471808,-1649.7267499994268]],
   ["dt-stpaul-elm-pacific",[1197.5446220471808,-1649.7267499994268],[1129.5868385855906,-1920.151091207604]],
   ["trace-live-oak",[1129.5868385855906,-1920.151091207604],[1267.3272983783709,-2070.3352165485426]],
   ["trace-live-oak",[1267.3272983783709,-2070.3352165485426],[3201.0,-3998.0]],
   ["trace-cantegral",[3201.0,-3998.0],[2949.0,-4257.0]],
   ["estimate-48f2132c7c9fa0",[2949.0,-4257.0],[2825.0,-4382.0]],
   ["estimate-8978af786b9da4",[2825.0,-4382.0],[3714.0,-5259.0]],
   ["p46-bryan",[3714.0,-5259.0],[3824.0,-5361.0]],
   ["estimate-cb6ec491917648",[3824.0,-5361.0],[8954.92,-10416.08]],
   ["p46-munger",[8954.92,-10416.08],[9217,-10669]],
   ["estimate-0df64d9dfac590",[9217,-10669],[9485.0,-10668.0]],
   ["car-belmont-7",[9485,-10668],[9612,-10666]],
   ["estimate-01b89a0858aed7",[9612,-10666],[9789,-18850.93]],
   ["car-belmont-9",[9789,-18850.93],[9851,-21482]],
  ],
 },
 27:{terminals:[["Downtown", "Griffin at Pacific"], ["Swiss", "Peak at Worth"]],
  out:[
   ["dt-griffin-elm-pacific",[-900.7249409420673,-1411.8319245419539],[-833.5355629903481,-1144.573207350323]],
   ["dt-elm-griffin-murphy",[-833.5355629903481,-1144.573207350323],[-674.3834133848982,-1184.1980872692682]],
   ["dt-elm-murphy-field",[-674.3834133848982,-1184.1980872692682],[-432.4586220473609,-1244.4541030182245]],
   ["dt-elm-field-exchangeplace",[-432.4586220473609,-1244.4541030182245],[-206.4551929127878,-1300.7439921269497]],
   ["dt-elm-exchangeplace-akardn",[-206.4551929127878,-1300.7439921269497],[16.382405513254646,-1356.2333786094046]],
   ["dt-elm-akardn-stone",[16.382405513254646,-1356.2333786094046],[373.1069803181652,-1444.2886673233427]],
   ["dt-elm-stone-ervay",[373.1069803181652,-1444.2886673233427],[755.3118818932951,-1538.5660446202783]],
   ["dt-elm-ervay-stpaul",[755.3118818932951,-1538.5660446202783],[1197.5446220471808,-1649.7267499994268]],
   ["dt-elm-stpaul-harwood",[1197.5446220471808,-1649.7267499994268],[1668.4235196885522,-1768.0555925187173]],
   ["dt-elm-harwood-olive",[1668.4235196885522,-1768.0555925187173],[1967.4869448816153,-1843.1936797906735]],
   ["dt-elm-olive-pearl",[1967.4869448816153,-1843.1936797906735],[2187.0050314971527,-1898.3555879254302]],
   ["dt-elm-pearl-pearln",[2187.0050314971527,-1898.3555879254302],[2282.4717322863785,-1922.3342801836404]],
   ["return-elm",[2282.4717322863785,-1922.3342801836404],[4039.0,-2349.0]],
   ["trace-good",[4039.0,-2349.0],[3316.0,-3137.0]],
   ["trace-swiss",[3316.0,-3137.0],[4252.991729411038,-3938.0101580677706]],
   ["estimate-d2cacd19c16860",[4253.0,-3938.0],[5916.0,-5638.0]],
   ["estimate-d2cacd19c16860",[5916.0,-5638.0],[7156.0,-6854.0]],
   ["estimate-0732d6689aa5b7",[7156.0,-6854.0],[8198.0,-5796.0]],
  ],
  back:[
   ["estimate-4067f343a65d56",[8198.0,-5796.0],[6959.0,-4571.0]],
   ["estimate-a4c9f44af4833c",[6959.0,-4571.0],[5916.0,-5638.0]],
   ["estimate-d2cacd19c16860",[5916.0,-5638.0],[4253.0,-3938.0]],
   ["trace-swiss",[4252.991729411038,-3938.0101580677706],[3316.0,-3137.0]],
   ["trace-good",[3316.0,-3137.0],[4039.0,-2349.0]],
   ["return-elm",[4039.0,-2349.0],[2282.4717322863785,-1922.3342801836404]],
   ["dt-elm-pearl-pearln",[2282.4717322863785,-1922.3342801836404],[2187.0050314971527,-1898.3555879254302]],
   ["dt-elm-olive-pearl",[2187.0050314971527,-1898.3555879254302],[1967.4869448816153,-1843.1936797906735]],
   ["dt-elm-harwood-olive",[1967.4869448816153,-1843.1936797906735],[1668.4235196885522,-1768.0555925187173]],
   ["dt-elm-stpaul-harwood",[1668.4235196885522,-1768.0555925187173],[1197.5446220471808,-1649.7267499994268]],
   ["dt-elm-ervay-stpaul",[1197.5446220471808,-1649.7267499994268],[755.3118818932951,-1538.5660446202783]],
   ["dt-elm-stone-ervay",[755.3118818932951,-1538.5660446202783],[373.1069803181652,-1444.2886673233427]],
   ["dt-elm-akardn-stone",[373.1069803181652,-1444.2886673233427],[16.382405513254646,-1356.2333786094046]],
   ["dt-elm-exchangeplace-akardn",[16.382405513254646,-1356.2333786094046],[-206.4551929127878,-1300.7439921269497]],
   ["dt-elm-field-exchangeplace",[-206.4551929127878,-1300.7439921269497],[-432.4586220473609,-1244.4541030182245]],
   ["dt-elm-murphy-field",[-432.4586220473609,-1244.4541030182245],[-674.3834133848982,-1184.1980872692682]],
   ["dt-elm-griffin-murphy",[-674.3834133848982,-1184.1980872692682],[-833.5355629903481,-1144.573207350323]],
   ["dt-griffin-elm-pacific",[-833.5355629903481,-1144.573207350323],[-900.7249409420673,-1411.8319245419539]],
  ],
 },
 31:{terminals:[["Downtown", "Main at Houston"], ["Hickory", "Oakland at Hickory"]],
  out:[
   ["dt-main-houston-record",[-2475.126362205193,-449.1547454072975],[-2201.512527559334,-517.9251981627971]],
   ["dt-main-record-market",[-2201.512527559334,-517.9251981627971],[-1931.095259840653,-585.8951482946118]],
   ["dt-main-market-austin",[-1931.095259840653,-585.8951482946118],[-1656.7130196849225,-651.5363635169301]],
   ["dt-main-austin-lamar",[-1656.7130196849225,-651.5363635169301],[-1379.1034763746304,-717.9416948821543]],
   ["dt-main-lamar-poydras",[-1379.1034763746304,-717.9416948821543],[-1124.4231535426595,-781.1086292641025]],
   ["dt-main-poydras-martin",[-1124.4231535426595,-781.1086292641025],[-847.3975984216166,-849.8426955388228]],
   ["dt-main-martin-murphy",[-847.3975984216166,-849.8426955388228],[-605.4113346424161,-909.8440059068104]],
   ["dt-main-murphy-field",[-605.4113346424161,-909.8440059068104],[-360.25924015468496,-970.6822053818481]],
   ["dt-main-field-exchangeplace",[-360.25924015468496,-970.6822053818481],[-137.544586611969,-1026.644616142875]],
   ["dt-main-exchangeplace-akardn",[-137.544586611969,-1026.644616142875],[85.13933071209924,-1082.6434133846815]],
   ["dt-main-akardn-stone",[85.13933071209924,-1082.6434133846815],[441.4950708670302,-1172.1905479010659]],
   ["dt-main-stone-ervay",[441.4950708670302,-1172.1905479010659],[823.2696653548852,-1268.1417034121014]],
   ["dt-main-ervay-stpaul",[823.2696653548852,-1268.1417034121014],[1261.506696853074,-1381.667530184111]],
   ["dt-main-stpaul-harwood",[1261.506696853074,-1381.667530184111],[1735.9509960628673,-1499.2686430438605]],
   ["dt-main-harwood-pearl",[1735.9509960628673,-1499.2686430438605],[2251.7969842545804,-1627.1307440935684]],
   ["return-main",[2251.7969842545804,-1627.1307440935684],[3296.0,-1887.0]],
   ["trace-hawkins-south",[3296.0,-1887.0],[3383.0,-1619.0]],
   ["p46-hawkins",[3383,-1619],[3462.65027544863,-1227.7402312586592]],
   ["estimate-e2c5bb2d4b6a98",[3462.65027544863,-1227.7402312586592],[4189.956127236171,-1531.746661854926]],
   ["bus-hickory-2",[4189.956127236171,-1531.746661854926],[4290.0,-1150.0]],
   ["restore-b54ce21c013357",[4290.0,-1150.0],[5854.0,1086.0]],
   ["sd-latimer",[5854,1086],[6792,2375]],
   ["sd-logan",[6792,2375],[7704,1581]],
   ["estimate-2b2d42c4c43e8b",[7704,1581],[7915,1372]],
   ["estimate-161ecf24b9fe51",[7915,1372],[7625,1067]],
   ["bus-hickory-8",[7625,1067],[7243,493]],
   ["estimate-e7a14fa20dc5b9",[7243,493],[7044,193]],
  ],
  back:[
   ["restore-71f6d179a52a5c",[7044.0,193.0],[5854.0,1086.0]],
   ["restore-b54ce21c013357",[5854.0,1086.0],[4290.0,-1150.0]],
   ["bus-hickory-2",[4290.0,-1150.0],[4189.956127236171,-1531.746661854926]],
   ["estimate-e2c5bb2d4b6a98",[4189.956127236171,-1531.746661854926],[3462.65027544863,-1227.7402312586592]],
   ["p46-hawkins",[3462.65027544863,-1227.7402312586592],[3383,-1619]],
   ["return-commerce",[3383.0,-1619.0],[2318.924889764636,-1359.8720269019375]],
   ["dt-commerce-harwood-pearl",[2318.924889764636,-1359.8720269019375],[1794.2576063012593,-1226.7702723097414]],
   ["dt-commerce-stpaul-harwood",[1794.2576063012593,-1226.7702723097414],[1326.851901576735,-1108.2231108928472]],
   ["dt-commerce-prather-stpaul",[1326.851901576735,-1108.2231108928472],[1132.8756141730798,-1058.9921994741694]],
   ["dt-commerce-ervay-prather",[1132.8756141730798,-1058.9921994741694],[894.3932795293739,-998.5178648301949]],
   ["dt-commerce-lane-ervay",[894.3932795293739,-998.5178648301949],[649.4256023622646,-936.9155492122518]],
   ["dt-commerce-browder-lane",[649.4256023622646,-936.9155492122518],[388.5365629921912,-871.3471069566629]],
   ["dt-commerce-akardn-browder",[388.5365629921912,-871.3471069566629],[153.12785039670499,-812.1826856957251]],
   ["dt-commerce-akard-akardn",[153.12785039670499,-812.1826856957251],[89.41166535746484,-796.4637250656749]],
   ["dt-commerce-field-akard",[89.41166535746484,-796.4637250656749],[-276.9026102333486,-706.1888608923351]],
   ["dt-commerce-kendall-field",[-276.9026102333486,-706.1888608923351],[-388.3521456672014,-678.7170662724659]],
   ["dt-commerce-murphy-kendall",[-388.3521456672014,-678.7170662724659],[-538.0682755887227,-641.8211725722739]],
   ["dt-commerce-martin-murphy",[-538.0682755887227,-641.8211725722739],[-779.8393858242858,-581.0557460639661]],
   ["dt-commerce-poydras-martin",[-779.8393858242858,-581.0557460639661],[-1059.815618110222,-510.684288058511]],
   ["dt-commerce-lamar-poydras",[-1059.815618110222,-510.684288058511],[-1311.1456929130402,-447.48096719061243]],
   ["dt-commerce-austin-lamar",[-1311.1456929130402,-447.48096719061243],[-1588.7245000003168,-381.11202230875324]],
   ["dt-commerce-market-austin",[-1588.7245000003168,-381.11202230875324],[-1859.9101732288686,-316.2349232293403]],
   ["dt-commerce-record-market",[-1859.9101732288686,-316.2349232293403],[-2129.95860629757,-246.73674081430002]],
   ["dt-commerce-houston-record",[-2129.95860629757,-246.73674081430002],[-2399.9763031476236,-177.1293989491651]],
   ["dt-houston-commerce-main",[-2399.9763031476236,-177.1293989491651],[-2475.126362205193,-449.1547454072975]],
  ],
 },
}
// Generated from the 194 Downtown records, the plaza and transit centerlines.
const phaseScope={"whole":["east-gaston","east-tremont-east","sd-harwood","sd-logan","oak-beckley","oak-jefferson","oak-beckley-south","fair-second","dt-houston-young-wood","dt-houston-wood-jackson","dt-houston-jackson-commerce","dt-houston-commerce-main","dt-houston-main-elm","dt-houston-elm-pacific","dt-record-young-wood","dt-record-wood-jackson","dt-record-jackson-commerce","dt-record-commerce-main","dt-record-main-elm","dt-record-elm-pacific","dt-market-young-wood","dt-market-wood-jackson","dt-market-jackson-commerce","dt-market-commerce-main","dt-market-main-elm","dt-market-elm-pacific","dt-austin-young-wood","dt-austin-wood-jackson","dt-austin-jackson-commerce","dt-austin-commerce-main","dt-austin-main-elm","dt-austin-elm-pacific","dt-lamar-young-wood","dt-lamar-wood-jackson","dt-lamar-jackson-commerce","dt-lamar-commerce-main","dt-lamar-main-elm","dt-lamar-elm-pacific","dt-poydras-young-wood","dt-poydras-wood-jackson","dt-poydras-jackson-commerce","dt-poydras-commerce-main","dt-poydras-main-elm","dt-poydras-elm-pacific","dt-martin-commerce-main","dt-murphy-commerce-main","dt-murphy-main-elm","dt-griffin-elm-pacific","dt-kendall-jackson-commerce","dt-field-young-wood","dt-field-wood-jackson","dt-field-jackson-commerce","dt-field-commerce-main","dt-field-main-elm","dt-field-elm-pacific","dt-akard-young-wood","dt-akard-wood-jackson","dt-akard-jackson-commerce","dt-akardn-commerce-main","dt-akardn-main-elm","dt-akardn-elm-pacific","dt-browder-young-wood","dt-browder-wood-jackson","dt-browder-jackson-commerce","dt-stone-main-elm","dt-ervay-young-wood","dt-ervay-wood-jackson","dt-ervay-jackson-commerce","dt-ervay-commerce-main","dt-ervay-main-elm","dt-ervay-elm-pacific","dt-stpaul-young-wood","dt-stpaul-wood-jackson","dt-stpaul-jackson-commerce","dt-stpaul-commerce-main","dt-stpaul-main-elm","dt-stpaul-elm-pacific","dt-harwood-young-wood","dt-harwood-wood-jackson","dt-harwood-jackson-commerce","dt-harwood-commerce-main","dt-harwood-main-elm","dt-harwood-elm-pacific","dt-pearl-young-wood","dt-pearl-wood-jackson","dt-pearl-jackson-commerce","dt-pearl-commerce-main","dt-pearl-main-elm","dt-pearln-elm-pacific","dt-lane-jackson-commerce","dt-prather-jackson-commerce","dt-olive-elm-pacific","dt-parkavenue-young-wood","dt-liveoak-elm-pacific","dt-exchangeplace-main-elm","dt-marilla-young-wood","dt-young-houston-record","dt-young-record-market","dt-young-market-austin","dt-young-austin-lamar","dt-young-lamar-poydras","dt-young-poydras-marilla","dt-young-marilla-field","dt-young-field-akard","dt-young-akard-browder","dt-young-browder-ervay","dt-young-ervay-stpaul","dt-young-stpaul-parkavenue","dt-young-parkavenue-harwood","dt-young-harwood-pearl","dt-wood-houston-record","dt-wood-record-market","dt-wood-market-austin","dt-wood-austin-lamar","dt-wood-lamar-poydras","dt-wood-poydras-marilla","dt-wood-marilla-field","dt-wood-field-akard","dt-wood-akard-browder","dt-wood-browder-ervay","dt-wood-ervay-stpaul","dt-wood-stpaul-parkavenue","dt-wood-parkavenue-harwood","dt-wood-harwood-pearl","dt-jackson-houston-record","dt-jackson-record-market","dt-jackson-market-austin","dt-jackson-austin-lamar","dt-jackson-lamar-poydras","dt-jackson-poydras-kendall","dt-jackson-kendall-field","dt-jackson-field-akard","dt-jackson-akard-browder","dt-jackson-browder-lane","dt-jackson-lane-ervay","dt-jackson-ervay-prather","dt-jackson-prather-stpaul","dt-jackson-stpaul-harwood","dt-jackson-harwood-pearl","dt-commerce-houston-record","dt-commerce-record-market","dt-commerce-market-austin","dt-commerce-austin-lamar","dt-commerce-lamar-poydras","dt-commerce-poydras-martin","dt-commerce-martin-murphy","dt-commerce-murphy-kendall","dt-commerce-kendall-field","dt-commerce-field-akard","dt-commerce-akard-akardn","dt-commerce-akardn-browder","dt-commerce-browder-lane","dt-commerce-lane-ervay","dt-commerce-ervay-prather","dt-commerce-prather-stpaul","dt-commerce-stpaul-harwood","dt-commerce-harwood-pearl","dt-main-houston-record","dt-main-record-market","dt-main-market-austin","dt-main-austin-lamar","dt-main-lamar-poydras","dt-main-poydras-martin","dt-main-martin-murphy","dt-main-murphy-field","dt-main-field-exchangeplace","dt-main-exchangeplace-akardn","dt-main-akardn-stone","dt-main-stone-ervay","dt-main-ervay-stpaul","dt-main-stpaul-harwood","dt-main-harwood-pearl","dt-elm-houston-record","dt-elm-record-market","dt-elm-market-austin","dt-elm-austin-lamar","dt-elm-lamar-poydras","dt-elm-poydras-griffin","dt-elm-griffin-murphy","dt-elm-murphy-field","dt-elm-field-exchangeplace","dt-elm-exchangeplace-akardn","dt-elm-akardn-stone","dt-elm-stone-ervay","dt-elm-ervay-stpaul","dt-elm-stpaul-harwood","dt-elm-harwood-olive","dt-elm-olive-pearl","dt-elm-pearl-pearln","dt-pacific-houston-record","dt-pacific-record-market","dt-pacific-market-austin","dt-pacific-austin-lamar","dt-pacific-lamar-poydras","dt-pacific-poydras-griffin","dt-pacific-griffin-field","dt-pacific-field-akardn","dt-pacific-akardn-ervay","dt-pacific-ervay-stpaul","dt-pacific-stpaul-harwood","dt-pacific-harwood-olive","dt-pacific-olive-pearln","return-elm","return-main","return-commerce","return-akard","return-ervay","trace-main-east","trace-commerce-east","trace-mckinney-north","trace-ervay","trace-paul","trace-olive","trace-akard-south","trace-ervay-south","trace-harwood-south","trace-lamar-south","estimate-5547519e67bd8d","estimate-d05b3ed0d5ef16","estimate-feab8f303fd06a","estimate-ab524e473032b5","estimate-447a8089581a53","estimate-423174248a76a9","estimate-e21c9dcc99e0f9","estimate-cb6ec491917648","estimate-48f2132c7c9fa0","estimate-41a912c062db35","estimate-c8e7b87e58d552","estimate-245f377d882a71","estimate-a4f5806e3ffd06","estimate-9a3d7c4938b6d2","estimate-52057dc795b485","estimate-51182823db73f5","estimate-798d8cf3040757","estimate-48d49bccab7d2b","estimate-be0b0086b40be0","estimate-5c72ef783534a3","estimate-9e67657101541f","estimate-28cd41d8cf070a","estimate-61c342305c4a0e","estimate-ca761c5df42a2d","estimate-7dd423e880aec1","estimate-c5b1c85aa6882c","estimate-0056dd1197eb38","estimate-e4df1755e088d7","estimate-d4384eaa42735f","estimate-1ef92152178ce8","estimate-08cdd576588364","estimate-bde65ef83813ca","estimate-7695a66e0d312c","estimate-645fe673c4e34b","estimate-a02d411ad153bf","estimate-37cfe18284f9cc","estimate-e59d5a30899e53","estimate-a448a29f9a9400","estimate-d699ba9d591b98","estimate-99997170d7cd1a","estimate-d8e8c78bbd0392","estimate-fdb52453721d7e","estimate-5a9b584f7c4db9","estimate-a2cd81a930ede8","estimate-a799f2fb4209ba","estimate-4f1c67eeae2491","estimate-787f535c532fd1","estimate-604df11e2ed544","estimate-2436f8afacc1e6","estimate-9230cb33ececf4","estimate-1e190b96879d1c","estimate-0f17967ef8d5f9","estimate-dfe69c8f83eefc","estimate-f5e5baac1e21af","estimate-01b89a0858aed7","estimate-562c513d407e76","estimate-8e7eeadf964a58","estimate-e2902952cde750","estimate-4c1d9110bdd367","estimate-d0239d8079c389","estimate-eb124c84724b47","estimate-e924edc5f9c140","estimate-215b048dcd8475","estimate-dab18a7ac89bf7","estimate-ab983e90e2ed16","estimate-0feeb0a4535315","estimate-9bc4cbbe76b160","estimate-8305fd9aa6bb7e","estimate-3c5ec584a27171","estimate-7d2ac1c2028145","estimate-2ee3d7217f4355","estimate-d168d5da7a4f26","estimate-5484439de99b45","estimate-b05d30e34c3ed7","estimate-666c04eb7bbf11","estimate-e89ffa2f02c00a","estimate-1835670d0fddaf","estimate-540b735c5b2628","estimate-0f3c02a8e67b3c","estimate-78d9829853012a","estimate-f314b0cd15d426","estimate-3fec83fec166e4","estimate-c6ccea1a0e31bf","estimate-c078fee94d012f","estimate-d796d8f32525ed","estimate-6bb8a90eef6c65","estimate-c4ef68f5460ce7","estimate-9eb687a1f150b3","estimate-fa27d843f9acfa","estimate-3f3df3088440a2","estimate-16d758125b3a73","estimate-23e318cb94dd8b","estimate-94c6bd80814702","estimate-19cc0d5c94739b","estimate-eac49f00508d65","estimate-5f38e2da98e6bf","estimate-9add9ec0a540f8","estimate-aa731e0b3f3f4f","estimate-7ccb8bc7096ee5","estimate-d65ba1e61bb59e","estimate-bdcd7a778854b6","estimate-e1328b17bba3c4","estimate-8aa1e3947136a6","estimate-1e1eea6f7957eb","estimate-935f574133f590","estimate-ba202483cb6b50","estimate-96fa0d78affdcf","estimate-6f5c4045acb3d1","estimate-d70db77fcec541","estimate-b2d355ad276443","restore-e514ca8b2db57d","restore-53ef30470f89bc","restore-6d9663dba1a56f","restore-6187ab5359797e","restore-03321637737523","restore-365068a7fa9cb3","restore-18b7d06b500a37","restore-b54ce21c013357","restore-71f6d179a52a5c","join-a1fc5b2ba2263b","join-d3be1de9ad3313","record-south-young","car-park-4","car-park-6","car-park-8","car-park-9","car-park-10","car-park-12","car-park-14","car-park-16","car-junius-1","car-junius-3","car-junius-5","car-junius-7","car-junius-11","car-junius-13","car-junius-16","car-junius-19","car-link-1","car-commerce-4","car-second-3","car-second-5","car-second-7","car-parry-1","car-forney-1","car-forney-3","car-forney-5","car-forney-7","car-mount-1","car-view-1","car-view-3","car-belmont-7","car-belmont-9","car-myrtle-2","car-myrtle-7","car-viaduct-1","car-seven-1","car-seven-4","car-seven-6","car-seven-9","car-jeff-2","car-jeff-4","car-jeff-6","car-jeff-8","car-jeff-10","car-jeff-12","car-sunset-2","car-sunset-4","car-hampton-2","car-hampton-4","car-hampton-6","bus-south-5","bus-south-11","bus-south-13","bus-inbound-1","bus-swiss-3","bus-gaston-2","bus-gaston-4","bus-gaston-7","bus-skill-3","bus-skill-5","bus-lake-2","bus-lake-4","bus-lake-6","bus-lake-8","bus-lake-10","bus-ross-4","bus-ross-6","bus-capitol-2","bus-capitol-5","bus-capitol-7","bus-capitol-9","bus-vickery-4","bus-vickery-6","bus-west-1","bus-west-3","bus-west-5","bus-west-7","bus-west-9","bus-west-11","bus-west-12","bus-west-15","bus-west-16","bus-elmWest-1","bus-hickory-8","plaza-elm","plaza-main","plaza-commerce","plaza-west","plaza-in","link-1","link-2","link-3","link-4","link-5","link-6","link-7","link-8","link-9","link-10","link-11","link-12","link-13","link-14","link-15","link-16","link-17","link-18","link-19","link-20","link-21","link-22","link-23","link-24","link-25","link-26","link-27","link-28","link-29","link-30","link-31","link-32","link-33","link-34","link-35","link-36","link-37","link-38","link-39","link-40","link-41","link-42","link-43","link-44","link-45","link-46","link-47","link-48","link-49","link-50","link-51","link-52","link-53","link-54","link-55","link-56","link-57","link-58","link-59","link-60","link-61","link-62","link-63","link-64","link-65","link-66","link-67","link-68","link-69","link-70","link-71","link-72","link-73","fan","p45-henderson","p45-vickery","p45-homer","p45-goodwin","p45-capitol-turn","p45-diagonal","p45-walmsley-turn","p45-west","p45-cement","p45-lone-star","p46-myrtle","p46-exline","p46-lobdell","p46-lamar","p46-bryan","p46-munger","p46-hawkins"],"parts":{"east-henderson":[[[11464.82258,-8509.79417],[11650.0,-8321.0]]],"sd-latimer":[[[5854.0,1086.0],[6056.0,1367.0],[6272.0,1662.0],[6669.0,2205.0],[6792.0,2375.0],[6792.64998,2375.88747]]],"oak-seventh":[[[-10488.0,10419.0],[-9351.0,10425.0],[-8769.0,10420.0],[-8767.6692,10420.03558]]],"fair-exposition":[[[8290.0,-2300.0],[8482.0,-2228.0],[9151.0,-2015.0],[9527.0,-1897.0],[9744.0,-1831.0],[10299.3998,-1657.43756]]],"R8-067a":[[[-325.09725,-8088.10283],[-876.18719,-5679.037]]],"R14-028":[[[-664.68374,1810.42541],[-650.00512,1829.44952]]],"return-mckinney":[[[-2359.81863,-2328.26525],[-2359.0,-2329.0],[-2033.0,-2648.0],[-1704.0,-2970.0],[-1535.0,-3135.0]]],"return-lamar":[[[-1515.08052,-1258.79038],[-1676.0,-1565.0],[-1834.0,-1738.0],[-1986.0,-1912.0],[-2145.0,-2089.0],[-2359.0,-2329.0],[-2359.72693,-2329.8277]]],"return-field":[[[-502.81383,-1510.9487],[-585.0,-1960.0],[-710.0,-2260.0],[-716.10354,-2266.6376]],[[-1274.06057,-2876.2297],[-1282.0,-2885.0],[-1535.0,-3135.0],[-1541.91291,-3141.1017]]],"trace-good":[[[3315.23772,-3137.75143],[3316.0,-3137.0],[3442.0,-3020.0],[3658.0,-2825.0],[3880.0,-2638.0],[4039.0,-2349.0],[4039.19255,-2347.91437]]],"trace-hawkins-south":[[[3295.70146,-1888.05922],[3296.0,-1887.0],[3383.0,-1619.0]]],"trace-swiss":[[[3315.23157,-3136.24037],[3316.0,-3137.0],[3710.0,-3486.0],[3984.0,-3719.0],[4280.0,-3960.0]]],"trace-cantegral":[[[2949.0,-4257.0],[3201.0,-3998.0],[3201.77041,-3997.21484]]],"trace-ross":[[[172.2204,-3388.22833],[173.0,-3389.0],[446.0,-3665.0],[619.0,-3839.0],[813.0,-4028.0],[1090.0,-4300.0],[1384.0,-4590.0]]],"trace-akard":[[[-361.4695,-2863.95066],[-362.0,-2866.0],[-795.0,-3354.0],[-1110.0,-3555.0],[-1357.0,-4026.0]]],"trace-harwood":[[[1600.46574,-2038.47993],[1389.0,-2203.0],[984.0,-2578.0],[833.0,-2720.0],[464.0,-3099.0],[173.0,-3389.0],[172.2129,-3389.76121]]],"trace-live-oak":[[[1129.58684,-1920.15109],[1389.0,-2203.0],[1628.0,-2438.0],[1805.0,-2613.0],[2240.0,-3015.0],[2591.0,-3356.0],[2834.0,-3637.0],[3201.0,-3998.0],[3201.78351,-3998.77211]]],"estimate-eb106d4da68523":[[[14412.00398,-13160.44834],[14412.0,-13162.0],[14397.0,-13193.0],[14391.0,-13209.0],[14387.0,-13517.0],[14384.0,-13618.0]]],"estimate-a050c3c4881d9e":[[[14229.77693,-11040.22117],[14240.80534,-11054.00668]]],"estimate-7936ba1f802516":[[[14407.0,-20645.0],[14407.0,-20753.0],[14406.0,-20785.0],[14405.0,-20908.0],[14405.0,-20945.0],[14405.0,-21063.0],[14385.0,-21097.0],[14383.0,-21139.0],[14385.0,-21400.0],[14384.9182,-21401.0634]]],"estimate-d48f48a1c9f6fc":[[[-190.89451,-12794.10255],[-198.83713,-12802.3255]]],"estimate-7995084c7b5048":[[[3566.0,4752.0],[3602.0,4783.0],[3636.0,4812.0],[3677.0,4851.0],[3807.0,4990.0],[3844.84,5031.22],[3986.0,5185.0],[4011.0,5213.0],[4148.0,5371.0],[4152.0,5390.0],[4160.0,5406.0],[4275.0,5540.0],[4319.0,5589.0],[4403.0,5662.0],[4521.0,5795.0],[4754.0,6066.0],[4901.5,6234.0],[5049.0,6402.0],[5099.0,6460.0],[5246.0,6606.0],[5247.76,6607.74],[5397.0,6755.0],[5607.0,6956.0],[5733.0,7078.0],[5873.0,7219.0],[6012.0,7361.0],[6059.0,7408.0],[6064.0,7412.0],[6080.0,7430.0],[6080.75677,7430.76859]]],"estimate-101a106bc8a349":[[[-15210.78286,16748.93881],[-15394.0,16747.0],[-15580.0,16747.0],[-15768.0,16747.0],[-15953.0,16747.0],[-16145.0,16748.0],[-16358.0,16749.0],[-16573.0,16748.0],[-16760.0,16747.0],[-16946.0,16744.0],[-17096.0,16744.0],[-17129.0,16734.0]]],"estimate-bbcea10b8ed4ca":[[[11358.21631,-11657.22809],[11359.0,-11658.0],[11519.67,-11816.67],[11680.33,-11975.33],[11841.0,-12134.0]]],"estimate-8978af786b9da4":[[[2824.20026,-4381.26177],[2825.0,-4382.0],[2940.0,-4498.0],[2953.0,-4504.0],[2960.0,-4509.0],[2966.0,-4517.0],[2979.0,-4532.0],[3099.0,-4649.0],[3156.0,-4705.0],[3186.0,-4736.0],[3374.0,-4920.0],[3477.0,-5022.0],[3531.0,-5076.0],[3578.0,-5124.0],[3714.0,-5259.0]]],"estimate-0df64d9dfac590":[[[9215.36672,-10669.0],[9217.0,-10669.0],[9412.0,-10668.0],[9485.0,-10668.0]]],"estimate-e2c5bb2d4b6a98":[[[3461.80477,-1227.12751],[3601.0,-1328.0],[3702.0,-1402.0],[3720.0,-1422.0],[3733.0,-1439.0],[3757.0,-1460.0],[3778.0,-1473.0],[3802.0,-1486.0],[3828.0,-1498.0],[3854.0,-1506.0],[3884.0,-1513.0],[3899.0,-1514.0],[3913.0,-1515.0],[3948.0,-1520.0],[3995.0,-1521.0],[4091.0,-1527.0],[4111.0,-1528.0],[4167.0,-1530.0],[4191.04246,-1531.82932]]],"estimate-6f17899aa5a1b0":[[[1289.19481,-12014.76214],[1296.0,-12023.0]]],"estimate-d54b39f5806009":[[[2537.0,-14808.0],[2625.67,-15005.67],[2714.33,-15203.33],[2803.0,-15401.0],[2892.33,-15598.67],[2981.67,-15796.33],[3071.0,-15994.0],[3159.28,-16193.08],[3247.57,-16392.16],[3322.0,-16560.0],[3334.0,-16592.0],[3392.0,-16704.0],[3453.14,-16816.61],[3569.0,-17030.0],[3574.36,-17040.11],[3665.0,-17211.0],[3693.0,-17265.0],[3757.0,-17408.0],[3784.0,-17467.0],[3804.07,-17512.24],[3914.0,-17760.0],[3930.91567,-17797.7264]]],"estimate-94eb08441ea3c2":[[[9870.0,-5134.0],[9881.0,-5163.0],[9890.0,-5189.0],[9903.0,-5216.0],[9913.0,-5239.0],[9936.0,-5272.0],[9957.0,-5295.0],[9999.0,-5335.0],[10151.0,-5485.0],[10309.0,-5638.5],[10467.0,-5792.0],[10625.0,-5945.0],[10783.0,-6098.0],[10940.0,-6251.5],[11025.45401,-6335.04898]]],"estimate-de1390fc853900":[[[11167.2604,-6407.23957],[11349.0,-6584.0],[11505.0,-6735.0],[11566.52962,-6794.42244]]],"estimate-ce08fafc6ce8dc":[[[11760.94031,-7048.11359],[11766.0,-7053.0],[11852.0,-7137.0],[11894.0,-7181.0],[11984.0,-7266.0],[12058.0,-7338.0],[12198.0,-7474.5],[12338.0,-7611.0],[12338.79418,-7611.75512]]],"estimate-a3e8f05db81e97":[[[3190.87412,4596.42309],[3197.0,4588.0],[3215.0,4563.0],[3243.0,4535.0],[3295.0,4443.0]]],"estimate-d37f7ab5edd6bf":[[[3295.0,4443.0],[3380.0,4330.0],[3436.0,4276.0],[3458.0,4255.0],[3538.0,4193.0],[3538.85929,4192.37839]]],"estimate-280f0ea137d025":[[[-7098.0,8299.0],[-6740.0,8297.0],[-6498.0,8295.5],[-6256.0,8294.0],[-5925.0,8292.0],[-5693.5,8291.5],[-5462.0,8291.0],[-5216.0,8290.0],[-5118.0,8290.0],[-4872.0,8289.0],[-4870.9,8289.0]]],"estimate-9f8031b9f9ea2d":[[[-3667.86426,9597.0],[-3665.0,9597.0],[-3636.0,9596.0],[-3372.5,9595.5],[-3109.0,9595.0]]],"estimate-d392a08bca2e0d":[[[-6946.91551,12310.72502],[-6916.21,12292.24],[-6753.0,12194.0],[-6558.0,12073.5],[-6363.0,11953.0],[-6166.5,11832.0],[-5970.0,11711.0],[-5773.0,11590.5],[-5576.0,11470.0],[-5380.5,11350.5]]],"estimate-7c64bce5f28b32":[[[-7118.0,23447.0],[-7092.0,23445.0],[-6937.0,23445.0],[-6757.0,23444.0],[-6569.0,23443.0],[-6389.0,23444.0],[-6205.0,23445.0],[-6026.0,23444.0],[-5843.0,23444.0],[-5659.0,23444.0],[-5478.0,23444.0],[-5298.0,23443.0],[-5113.0,23443.0],[-4932.0,23441.0],[-4751.0,23443.0],[-4565.0,23442.0],[-4563.90243,23442.0]]],"estimate-5983cc08e662b2":[[[-7052.0,19923.0],[-6716.0,19928.0],[-6535.0,19930.0],[-6354.0,19932.0],[-6170.0,19934.5],[-5986.0,19937.0],[-5903.0,19938.0],[-5622.0,19939.0],[-5597.0,19939.0],[-5447.0,19940.0],[-5261.0,19945.0],[-5078.5,19947.0],[-4896.0,19949.0],[-4714.0,19951.0],[-4532.0,19953.0],[-4530.89986,19952.97555]]],"estimate-e12e3fa05c2a83":[[[15795.0,-4823.0],[15959.0,-4657.0],[16089.0,-4526.0],[16232.85,-4380.84],[16309.0,-4304.0],[16331.66262,-4280.66089]]],"estimate-a6fcd652a17d2a":[[[12107.77037,-10894.21481],[12107.0,-10895.0],[11933.0,-11074.0],[11900.0,-11107.0],[11692.0,-11318.0],[11645.0,-11365.0],[11479.0,-11536.0],[11359.0,-11658.0],[11358.23167,-11658.78722]]],"estimate-0a11a8690c9e9e":[[[3894.0,-21432.0],[3893.0,-21456.0],[3896.0,-21660.0],[3896.0,-21851.0],[3899.5,-22040.5],[3903.0,-22230.0],[3904.0,-22418.0],[3905.0,-22606.0],[3905.0,-22948.0],[3910.5,-23143.0],[3916.0,-23338.0],[3919.0,-23542.0],[3922.0,-23746.0],[3923.0,-23871.0],[3921.0,-24102.0],[3922.0,-24129.0],[3924.5,-24375.0],[3927.0,-24621.0],[3926.0,-24928.0],[3929.0,-25001.0],[3937.0,-25058.0],[3946.0,-25099.0],[3956.0,-25142.0],[3956.27985,-25143.04945]]],"estimate-8c62201d7bc6c7":[[[5363.99466,-16287.9],[5364.0,-16289.0],[5364.0,-16496.0]]],"estimate-51c01210d8e9f3":[[[-9809.00211,-21503.84891],[-9829.0,-21530.0],[-9848.0,-21553.0],[-9929.0,-21644.0],[-9982.0,-21706.0],[-10033.0,-21771.0],[-10129.23,-21893.62],[-10219.0,-22008.0],[-10278.0,-22080.0],[-10444.0,-22296.0]]],"estimate-786beb2839e7e2":[[[-1979.99709,-12648.46871],[-1981.0,-12649.5],[-2140.0,-12813.0],[-2300.0,-12975.5],[-2460.0,-13138.0],[-2653.5,-13336.0],[-2847.0,-13534.0],[-3006.5,-13697.0],[-3166.0,-13860.0],[-3360.0,-14058.5],[-3554.0,-14257.0],[-3747.5,-14454.5],[-3941.0,-14652.0],[-4133.0,-14849.5],[-4325.0,-15047.0],[-4462.5,-15188.5],[-4600.0,-15330.0]]],"estimate-2b2d42c4c43e8b":[[[7704.0,1581.0],[7915.0,1372.0],[7915.76225,1371.20599]]],"estimate-623204c697bc5d":[[[-928.97325,-6009.9465],[-933.0,-6018.0],[-935.0,-6026.0],[-1039.0,-6129.0],[-1207.5,-6297.0],[-1376.0,-6465.0]]],"estimate-f0e634c913d5d2":[[[6058.77113,7409.22559],[6059.0,7408.0],[6087.0,7240.0],[6113.0,7075.0],[6118.0,7031.0],[6119.0,6981.0],[6122.0,6954.0],[6124.0,6932.0],[6135.0,6839.0],[6157.0,6739.0],[6169.0,6696.0],[6177.0,6677.0],[6187.0,6652.0],[6199.0,6622.0],[6208.0,6596.0],[6223.0,6563.0],[6238.0,6536.0],[6259.0,6503.0],[6275.0,6483.0]]],"estimate-5561d831ab6306":[[[5366.0,-17771.0],[5585.0,-17772.0],[5614.67,-17772.17],[5863.33,-17773.58],[6112.0,-17775.0],[6368.33,-17775.67],[6624.67,-17776.33],[6881.0,-17777.0],[7156.67,-17777.67],[7432.33,-17778.33],[7708.0,-17779.0],[7709.10004,-17779.0044]]],"estimate-f50989a5d0ed1f":[[[-7090.0,10434.0],[-7096.0,10253.0],[-7099.0,10021.5],[-7102.0,9790.0],[-7101.0,9507.5],[-7100.0,9225.0],[-7098.5,8946.0],[-7097.0,8667.0],[-7097.0,8479.0],[-7097.0,8355.0],[-7098.0,8299.0],[-7097.98811,8297.89992]]],"estimate-fabbabe4c201fa":[[[-12940.99406,2978.09671],[-12941.0,2977.0],[-12941.0,2791.5]]],"estimate-2de6268bdd5429":[[[-3968.40978,6573.99664],[-3968.0,6549.0]]],"estimate-58094bb1e79e23":[[[8454.76759,-11598.21206],[8454.0,-11599.0],[8320.0,-11736.0],[8207.0,-11851.0],[7963.0,-12100.0],[7887.0,-12176.0],[7787.0,-12281.0],[7779.0,-12290.0],[7703.0,-12368.0],[7701.9,-12369.13548]],[[6568.82811,-13531.27117],[6545.0,-13556.0],[6509.0,-13591.0],[6381.0,-13722.0],[6212.0,-13893.0],[6054.0,-14058.0],[5968.0,-14148.0]]],"estimate-14dd0dae24da86":[[[12338.75472,-7610.19954],[12338.0,-7611.0],[12184.0,-7770.0],[12003.0,-7957.0],[11809.0,-8157.0],[11696.0,-8273.0],[11650.0,-8321.0]]],"estimate-7c73d7fad695cb":[[[-15888.0,11793.0],[-15885.0,11733.0],[-15883.0,11521.0],[-15880.0,11320.0],[-15879.55126,11298.9093]]],"estimate-229c3e8fed29dc":[[[14815.76885,-11584.22069],[14815.0,-11585.0],[14803.0,-11598.0],[14683.79,-11715.78],[14552.0,-11846.0],[14544.0,-11859.0],[14452.0,-11957.0]]],"estimate-0732d6689aa5b7":[[[8198.77706,-5795.22849],[8198.0,-5796.0],[8041.0,-5956.5],[7884.0,-6117.0],[7738.0,-6261.0],[7566.0,-6439.0],[7356.0,-6648.0],[7340.0,-6666.0],[7156.0,-6854.0],[7155.23278,-6854.78828]],[[5428.77268,-8611.21708],[5428.0,-8612.0],[5278.0,-8762.0],[5138.0,-8903.0],[5018.0,-9027.0],[4898.0,-9151.0],[4771.0,-9279.0],[4724.0,-9327.0],[4652.0,-9399.0],[4522.0,-9532.0],[4478.79152,-9576.6023]]],"estimate-a4c9f44af4833c":[[[6959.76756,-4570.21348],[6959.0,-4571.0],[6810.0,-4713.0],[6789.0,-4734.0],[6637.0,-4889.0],[6487.0,-5055.0],[6326.0,-5216.0],[6077.0,-5467.0],[5916.0,-5638.0],[5915.24794,-5638.80298]]],"estimate-e61d11148d05eb":[[[-2443.0,-11825.0],[-2426.55004,-11841.24874]]],"estimate-578ce4515fc075":[[[3662.23789,-2826.14273],[3702.0,-2850.0]]],"estimate-f449b58df8ae85":[[[10070.4557,-1129.93407],[10071.0,-1131.0],[10093.0,-1178.0],[10157.0,-1309.0],[10164.0,-1336.0],[10168.0,-1349.0],[10173.0,-1365.0],[10178.0,-1378.0],[10182.0,-1392.0],[10187.0,-1407.0],[10192.0,-1421.0],[10201.0,-1444.0],[10210.0,-1467.0],[10216.0,-1483.0],[10221.0,-1493.0],[10298.0,-1657.0],[10298.95667,-1659.04211]]],"estimate-d65f7b32b9b7cf":[[[10589.73364,-2341.45373],[10594.0,-2347.0],[10624.0,-2379.0],[10649.0,-2403.0],[10709.0,-2463.0],[10827.0,-2582.0],[10946.0,-2699.0],[11062.0,-2815.0],[11099.0,-2849.0],[11140.0,-2883.0],[11173.0,-2910.0],[11217.0,-2941.0],[11245.0,-2959.0],[11274.0,-2971.0],[11397.0,-3088.0],[11515.0,-3207.0],[11613.0,-3305.0],[11632.0,-3329.0]]],"estimate-cb77653c321abe":[[[-1318.0,-18349.67],[-1361.0,-18553.0],[-1421.0,-18831.0],[-1422.68,-18842.4],[-1426.0,-18865.0],[-1427.0,-18890.0],[-1425.0,-18923.0],[-1423.0,-19138.0],[-1422.5,-19334.0],[-1422.0,-19530.0],[-1420.0,-19725.5],[-1418.0,-19921.0],[-1416.5,-20124.5],[-1415.0,-20328.0],[-1414.0,-20516.0],[-1411.0,-20859.0],[-1412.0,-21049.0],[-1414.0,-21311.0],[-1414.0,-21460.0],[-1414.0,-21464.0],[-1410.0,-21546.0],[-1406.0,-21635.0],[-1405.0,-21819.0],[-1402.0,-22053.0],[-1400.0,-22188.0],[-1400.0,-22487.0],[-1400.0,-22552.0],[-1395.0,-22877.0],[-1396.0,-22930.0],[-1394.0,-23166.0],[-1394.0,-23233.0],[-1392.45,-23349.5],[-1390.0,-23533.0],[-1390.0,-23638.0],[-1390.0,-23794.0],[-1387.5,-23997.5],[-1385.0,-24201.0],[-1385.0,-24227.0],[-1385.94,-24419.5],[-1387.0,-24638.0],[-1383.0,-24823.0],[-1379.0,-25008.0],[-1377.0,-25183.0],[-1375.0,-25368.0],[-1373.0,-25719.0],[-1370.0,-26058.0],[-1368.0,-26245.0],[-1366.0,-26417.0],[-1365.0,-26756.0],[-1366.0,-26811.0],[-1369.0,-27103.0],[-1367.0,-27442.0],[-1363.0,-27784.0],[-1362.0,-28131.0],[-1360.0,-28483.0],[-1356.0,-28627.0],[-1353.44,-28667.99],[-1353.0,-28675.0],[-1349.0,-28790.0],[-1347.0,-28853.0],[-1346.99041,-28854.16013]]],"estimate-b38b5426df46cf":[[[-9334.0073,-24478.91954],[-9334.0,-24480.0],[-9333.0,-24693.0],[-9333.0,-24717.0],[-9331.0,-24875.0],[-9330.0,-25032.0],[-9329.0,-25190.0],[-9326.0,-25349.0],[-9325.03686,-25499.25013]],[[-9324.56683,-25527.95806],[-9322.0,-25664.0],[-9320.93261,-25749.92524]],[[-9319.15065,-25858.76176],[-9316.0,-25984.0],[-9315.0,-26136.0],[-9314.226,-26247.456]],[[-9313.42771,-26320.63261],[-9312.0,-26422.0],[-9309.0,-26605.0],[-9307.0,-26776.0],[-9307.0,-26793.0],[-9307.0,-26809.0]]],"estimate-b8e22c7ef42b24":[[[4190.0,-7377.0],[4372.0,-7559.0],[4554.0,-7741.0],[4687.0,-7875.0],[4730.0,-7920.0],[4920.0,-8111.0],[5064.0,-8253.0],[5246.0,-8432.5],[5428.0,-8612.0],[5569.0,-8752.5],[5710.0,-8893.0],[5964.0,-9141.0],[6107.84,-9283.49],[6251.69,-9425.98],[6283.0,-9457.0],[6396.0,-9568.0],[6590.5,-9760.0],[6785.0,-9952.0],[6979.0,-10145.0],[7011.0,-10174.0],[7099.0,-10261.0],[7236.0,-10395.0],[7378.0,-10535.0],[7558.0,-10712.0],[7712.0,-10865.0],[7866.0,-11018.0],[7944.0,-11094.0],[8160.0,-11309.0],[8307.0,-11454.0],[8454.0,-11599.0],[8454.78717,-11599.7672]]],"estimate-39457d6457749f":[[[-7080.01,19736.47],[-7081.0,19773.0],[-7082.0,19923.0],[-7083.0,20113.0],[-7083.0,20127.0],[-7086.0,20411.0],[-7086.0,20456.0],[-7092.0,20799.0],[-7094.0,20843.0],[-7094.0,20975.0],[-7095.0,21147.0],[-7097.0,21259.0],[-7097.0,21318.0],[-7098.0,21489.0],[-7100.0,21667.0],[-7100.0,21704.0],[-7101.0,21834.0],[-7105.0,22118.0],[-7107.0,22291.0],[-7108.0,22448.0],[-7110.0,22602.0],[-7112.0,22762.0],[-7114.0,22990.33],[-7116.0,23218.67],[-7118.0,23447.0],[-7118.01215,23448.06291]]],"estimate-f41e5ae5fc2ad3":[[[8942.0,-3994.0],[9078.0,-3859.0],[9131.0,-3807.0],[9143.0,-3797.0],[9155.0,-3788.0],[9172.0,-3776.0],[9198.0,-3753.0],[9217.0,-3737.0],[9245.0,-3710.0],[9313.0,-3642.0],[9405.0,-3550.0],[9464.0,-3489.0],[9612.0,-3338.0],[9634.0,-3315.0],[9662.0,-3287.0],[9786.0,-3164.0],[9866.0,-3084.0],[9898.0,-3052.0],[9927.0,-3023.0],[9961.0,-2988.0],[9988.0,-2960.0],[10055.0,-2893.0],[10148.0,-2797.0],[10212.0,-2732.0],[10242.0,-2702.0],[10337.0,-2605.0],[10465.5,-2476.0],[10594.0,-2347.0],[10594.80382,-2346.24083]]],"estimate-3e8822bcf964e7":[[[11055.33,-2251.27],[11353.0,-2270.0],[11595.0,-2286.0],[11609.0,-2287.0],[11874.0,-2304.0],[12137.0,-2321.0],[12338.0,-2335.0],[12436.0,-2340.0],[12568.0,-2347.0],[12591.0,-2347.0],[12622.0,-2345.0],[12747.0,-2320.0],[12794.0,-2315.0],[12864.0,-2306.0],[12957.0,-2297.0],[12993.0,-2291.0],[13024.0,-2287.0],[13052.0,-2281.0],[13079.0,-2277.0],[13102.73617,-2273.40361]]],"estimate-afa128c1f78a36":[[[-1525.86542,21109.30919],[-1503.0,21176.0],[-1488.0,21223.0],[-1482.0,21253.0],[-1468.0,21314.0],[-1460.0,21371.0],[-1455.0,21429.0],[-1455.0,21465.0],[-1453.0,21529.0],[-1454.0,21597.0],[-1455.0,21680.0],[-1458.0,21861.5],[-1461.0,22043.0],[-1465.0,22130.0],[-1464.0,22194.0],[-1458.32,22301.93],[-1458.0,22308.0],[-1455.0,22361.0],[-1454.0,22403.0],[-1456.0,22561.0],[-1458.0,22826.0],[-1459.0,22944.0],[-1461.0,22996.0],[-1463.0,23030.0],[-1463.14,23031.7]]],"estimate-e7a14fa20dc5b9":[[[7043.34329,192.11754],[7044.0,193.0],[7073.0,234.0],[7144.22,342.51],[7243.0,493.0]]],"estimate-161ecf24b9fe51":[[[7625.0,1067.0],[7648.0,1095.0],[7679.0,1128.0],[7768.39,1220.97],[7779.0,1232.0],[7915.0,1372.0],[7915.76984,1372.78574]]],"estimate-5beb1edceb6662":[[[-4489.0,16238.0],[-4501.0,16281.0],[-4509.0,16320.0],[-4513.0,16362.0],[-4514.0,16391.0],[-4514.0,16436.9],[-4514.0,16440.0],[-4511.52,16638.45],[-4509.0,16840.0],[-4508.41,17059.34],[-4508.0,17214.0],[-4507.09,17278.68],[-4504.0,17498.0],[-4506.0,17751.0],[-4508.5,17959.5],[-4511.0,18168.0],[-4513.0,18347.0],[-4519.0,18668.0],[-4521.5,18893.5],[-4524.0,19119.0],[-4526.5,19343.5],[-4529.0,19568.0],[-4531.0,19753.0],[-4532.0,19953.0],[-4536.0,20172.0],[-4539.0,20434.0],[-4541.0,20597.0],[-4541.33,20637.5],[-4543.0,20841.0],[-4543.0,20885.0],[-4545.0,20983.0],[-4546.25,21086.99],[-4547.0,21149.0],[-4548.0,21289.0],[-4551.55,21513.49],[-4552.0,21542.0],[-4553.0,21738.0],[-4554.0,21844.0],[-4555.0,21910.0],[-4554.14,21938.51],[-4554.0,21943.0],[-4552.0,22000.0],[-4551.0,22068.0],[-4551.0,22139.0],[-4552.98,22355.33],[-4554.0,22466.0],[-4554.98,22571.67],[-4557.0,22788.0],[-4558.96,23006.07],[-4560.0,23122.0],[-4563.0,23161.0],[-4566.0,23208.0],[-4566.18,23223.94],[-4567.0,23296.0],[-4565.0,23442.0],[-4564.95917,23443.08881]]],"estimate-85a718ba97291d":[[[-15187.99749,15500.83754],[-15188.0,15501.0],[-15188.34163,15523.36478]]],"estimate-8854ab5465a1b8":[[[-1111.59,-28867.15],[-1301.0,-28868.0],[-1347.0,-28853.0],[-1348.10374,-28852.89966]]],"estimate-d2cacd19c16860":[[[4253.0,-3938.0],[4309.0,-3983.0],[4553.0,-4184.0],[4752.0,-4348.0],[4795.0,-4385.0],[4968.0,-4531.0],[5017.0,-4603.0],[5030.0,-4625.0],[5044.0,-4650.0],[5055.0,-4678.0],[5076.0,-4729.0],[5102.0,-4784.0],[5119.0,-4820.0],[5137.0,-4853.0],[5157.0,-4881.0],[5204.0,-4935.0],[5225.0,-4956.0],[5298.0,-5023.0],[5463.0,-5187.0],[5611.0,-5336.0],[5773.0,-5495.0],[5916.0,-5638.0],[6080.0,-5797.0],[6236.0,-5952.5],[6392.0,-6108.0],[6645.0,-6357.0],[6648.0,-6359.0],[6712.0,-6422.0],[6795.0,-6503.0],[6948.0,-6652.0],[7156.0,-6854.0],[7156.78045,-6854.77184]]],"estimate-ff3f041f54bbeb":[[[11466.60959,-8511.48758],[11636.5,-8668.5],[11808.0,-8827.0],[11945.5,-8953.5],[11970.98956,-8976.9504]]],"estimate-3b4c14a807892a":[[[14371.0,-11179.0],[14398.0,-11186.0],[14414.0,-11194.0],[14464.0,-11241.0],[14552.0,-11328.0],[14570.0,-11349.0],[14815.0,-11585.0],[14815.79358,-11585.76204]]],"estimate-a8a091ba584cb3":[[[4697.0,-16287.0],[4797.0,-16287.0],[4993.0,-16288.0],[5189.0,-16289.0],[5364.0,-16289.0],[5365.1,-16289.00886]]],"estimate-73e0f017ccec57":[[[-15913.89969,13928.0],[-15915.0,13928.0],[-16106.0,13927.0],[-16287.0,13929.0],[-16343.0,13929.0],[-16530.0,13930.0],[-16717.0,13930.0],[-16903.0,13930.0],[-17092.0,13931.0],[-17280.0,13931.0],[-17335.37798,13931.0]]],"estimate-5ec89fec23dedb":[[[-15187.93369,15500.99964],[-15188.0,15501.0],[-15374.0,15498.0],[-15558.0,15497.0],[-15748.0,15498.0],[-15895.0,15499.0],[-15937.0,15501.0],[-15938.08547,15501.03392]]],"estimate-baf9d64bfe8b7c":[[[-15505.0,11388.0],[-15588.0,11361.0],[-15663.0,11336.0],[-15690.0,11327.0],[-15701.0,11323.0],[-15774.62195,11301.04258]]],"estimate-8317df1e3b0371":[[[-9498.80831,12524.0],[-9556.0,12524.0],[-9643.5,12523.32],[-9940.0,12521.0],[-10149.0,12522.0],[-10220.0,12521.39],[-10500.0,12519.0],[-10780.0,12516.5],[-11060.0,12514.0],[-11268.5,12514.0],[-11305.0,12514.0],[-11477.0,12514.0],[-11621.0,12512.0],[-11791.0,12512.0],[-11984.0,12511.0],[-12177.0,12510.0],[-12290.0,12503.0],[-12362.0,12502.0],[-12411.0,12499.0],[-12449.0,12495.0],[-12492.0,12491.0],[-12543.0,12484.0],[-12586.0,12476.0],[-12632.0,12467.0],[-12679.0,12457.0],[-12738.0,12443.0],[-12789.0,12425.0],[-12849.0,12405.0],[-12872.0,12395.0],[-13062.0,12322.0],[-13249.0,12250.0],[-13443.0,12176.0],[-13627.0,12106.0],[-13813.0,12035.0],[-14005.0,11962.0],[-14193.0,11889.5],[-14381.0,11817.0],[-14577.0,11741.0],[-14763.0,11669.0],[-15000.0,11578.0],[-15136.0,11526.0],[-15320.0,11457.0]]],"estimate-f4af6c428a4152":[[[-10469.0997,-26812.00356],[-10468.0,-26812.0],[-10151.6003,-26810.08243]],[[-10128.74555,-26810.02337],[-9940.0,-26810.5],[-9742.0,-26811.0],[-9724.1,-26811.0]]],"estimate-6b7182baa23469":[[[-9723.8,-26811.0],[-9515.5,-26810.0],[-9307.0,-26809.0],[-9305.90878,-26809.00957]]],"estimate-5b3509942fd78d":[[[-13741.0,-18364.0],[-13487.0,-18605.0],[-13324.0,-18763.0],[-13161.0,-18921.0],[-13151.0,-18931.0],[-12941.04929,-19127.13816]],[[-12920.78342,-19146.21658],[-12895.0,-19172.0],[-12893.90916,-19173.01004]]],"estimate-cf35fd6f16aaaa":[[[-9334.0,-24480.0],[-9191.95069,-24484.27859]],[[-9148.9933,-24485.90538],[-9107.96,-24487.86],[-9084.0,-24489.0],[-8882.0,-24498.0],[-8828.0,-24500.0],[-8685.52,-24505.58],[-8623.03618,-24508.02486]],[[-8542.36265,-24511.07995],[-8489.0,-24512.0],[-8294.5,-24509.0],[-8100.0,-24506.0],[-7901.0,-24504.0],[-7718.0,-24503.0],[-7594.0,-24502.0],[-7539.0,-24502.0],[-7354.0,-24501.0],[-7172.0,-24499.0],[-7002.0,-24496.0],[-6818.0,-24496.0],[-6649.0,-24495.0],[-6605.0,-24496.0],[-6526.0,-24496.0],[-6434.0,-24498.0],[-6406.0,-24498.0],[-6374.11,-24501.19],[-6356.0,-24503.0],[-6319.0,-24507.0],[-6289.0,-24511.0],[-6247.0,-24518.0],[-6216.0,-24523.0],[-6185.0,-24530.0],[-6159.0,-24536.0],[-6146.46,-24539.21],[-6116.0,-24547.0],[-6044.0,-24566.0],[-5947.0,-24591.0],[-5923.0,-24598.0],[-5830.0,-24619.0],[-5782.0,-24629.0],[-5731.0,-24640.0],[-5688.49251,-24647.23532]],[[-5679.78402,-24648.48993],[-5667.65,-24649.9],[-5641.0,-24653.0],[-5613.0,-24657.0],[-5586.0,-24659.0],[-5559.0,-24661.0],[-5534.0,-24663.0],[-5459.0,-24662.0],[-5407.68,-24662.16],[-5147.0,-24663.0],[-4903.67,-24660.33],[-4660.33,-24657.67],[-4417.0,-24655.0],[-4366.0,-24654.0],[-4326.0,-24654.0]]],"estimate-08b65df6aa2086":[[[-12939.90167,2977.00402],[-12941.0,2977.0],[-13212.0,2976.5],[-13483.0,2976.0],[-13706.0,2974.0],[-13729.0,2968.0],[-13948.0,2955.0],[-14167.0,2942.0],[-14354.0,2930.0],[-14514.0,2919.0],[-14782.64,2901.02]]],"estimate-4067f343a65d56":[[[6958.21548,-4570.22813],[6959.0,-4571.0],[7112.0,-4721.0],[7346.0,-4953.0],[7512.5,-5118.5],[7679.0,-5284.0],[7827.0,-5431.0],[7937.0,-5539.0],[8065.0,-5665.0],[8198.0,-5796.0],[8198.72477,-5796.83214]]],"restore-ec159d1f568344":[[[3472.27039,-10476.82707],[3473.0,-10476.0],[3852.0,-10110.0],[4358.0,-9602.0]]],"restore-39162ceab29026":[[[3472.30131,-10475.14553],[3473.0,-10476.0],[3951.82659,-10964.45564]]],"restore-c6c84442e5361a":[[[2370.0,-5634.0],[2622.0,-5880.0],[3060.0,-6294.0],[3612.0,-6804.0],[4057.36874,-7237.11089]]],"join-aee2ed898484fa":[[[-3259.0,-11926.0],[-3248.62778,-11914.78738]]],"car-myrtle-4":[[[2747.0,4410.0],[2758.25024,4414.6979]],[[3190.53484,4595.21235],[3566.0,4752.0]]],"car-myrtle-14":[[[12675.0,6705.0],[12849.10392,6874.34482]],[[13047.33028,7067.15269],[13114.0,7132.0],[13114.66317,7132.89389]]],"bus-hickory-2":[[[4189.89914,-1532.83464],[4200.0,-1340.0],[4290.0,-1150.0]]]}}
const phaseWhole=new Set(phaseScope.whole)
