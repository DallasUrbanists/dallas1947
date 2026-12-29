const campbellVisit=['B11','Campbell Hotel','Elm at Harwood',1046,185,2.39,.46]
const bonnetVisit=['D4K','Blue Bonnet Hotel','1302 Commerce · Kendall',516,9.6,2.28,.32]
// The visitor lands on the pavement. All destinations work independently of
// the streetcar, including when the player has set a custom hour.
const visits=[
 ['B10','Titche-Goettinger','Main at St. Paul · Seven floors of shopping',953,78.9,.892,.377],
 ['C12','City Hall','The Municipal Building on Harwood',1046,13.7,.78,.32],
 ['C10','Mercantile National Bank','C opens the rooftop clock view',860,97.7,2.27,.52],
 ['C9','Neiman Marcus','Walk west along the windows on Main',889.7,98.61,PI+1.038,.258],
 ['B8','Wilson Building','The eagles at Main and Ervay and the arched Main entrance',890,78.5,-.721,.465],
 ['B8','Kirby Building','A. Harris, the Gothic tower and the 1509 Main arch',684,77.98,.9,.594],
 ['C9','Magnolia Building','G opens a close view of Pegasus',688,-9.12,.896,.56],
 ['C8','Adolphus Hotel','Find the steep roof above Commerce',719.5,-9.11,-.964,.52],
 ['B1','Criminal Courts','The 1914 building on Main',-45,78.21,-.38,.39],
 ['B1','County Records','An earlier skyline before the annex',8.4,114,-1.078,.393],
 ['C1','Old Red Courthouse','Eight turrets, four winged wyverns and the clockless roof',10,73,-2.069,.296],
 ['A1','501 Elm','Warehouse at Houston and Elm',-11.3,166.29,-.88,.324],
 ['D5','Baker Hotel','The corner at Commerce and Akard',693,9.9,2.29,.565],
 ['D5','Dallas Power & Light','Setback tower on Jackson',803,-97.95,.305,.662],
 ['E5','Southwestern Bell','Telephone offices on South Akard',694.5,-109,2.139,.591],
 ['E5','Interurban Building','Jackson front · Sheds toward Wood',783,-78,2.219,.384],
 ['D4','Santa Fe No. 1','Offices on Commerce, storage on Jackson',557,9.92,-1.979,.496],
 ['E4','Santa Fe No. 2','Showrooms and wholesale storage',430,-78,2.323,.353],
 ['F4','Santa Fe No. 3','Refrigerated warehouse',429,-167.21,2.253,.376],
 ['F4','Santa Fe No. 4','Six freight bays facing Young',608,-273.84,.796,.342],
 ['B4','Lamar to Poydras','Kahn and Hotel Maurice',280,78.53,.828,.358],
 ['B5','Poydras to Murphy','Long shop row north of Main',383,78.13,.931,.196],
 ['B6','Murphy to Field','Look for the corner at Field',600,78.08,-.635,.197],
 ['B7W','Field to Exchange Place','Republic National Bank',596,78.24,.982,.619],
 ['C4','Lamar to Poydras','Lorch and Fox Coffey on Commerce',297,-9.85,.462,.248],
 ['C5','Poydras to Martin','Fidelity and the Whitmore Hotel',343,97.93,2.232,.426],
 ['C6','Martin to Murphy','Rio Grande National on Main',433,97.92,2.211,.335],
 ['C7','Murphy to Field','Hotel Southland facing Main',517,97.78,2.3,.421]
,
 ['B7E','Exchange Place to Akard','First National and the stepped corner',660.33,97.9,.21,.46],
 ['B8W','Akard to Stone','Kirby and the Main Street shops',717,78.7,.45,.48],
 ['B8E','Stone to Ervay','Praetorian at the foot of Stone',798,77.94,.54,.54],
 ['B9','Ervay to St. Paul','The Elm shop row and Volk Bros.',901,185.8,2.12,.32],
 ['B10','St. Paul to Harwood','The White Plaza hotel and its court',1066,104,-1.08,.49],
 ['C8','Field to Akard','The hotel arcade on Main',650,98.12,2.54,.26],
 ['C9','Akard to Ervay','Dallas National facing Stone',784,98.11,-3.01,.48],
 ['C10','Ervay to St. Paul','Earlier shops beside the bank',913,97.8,2.94,.32],
 ['C11','St. Paul to Harwood','Cokesbury before the rear extension',987,97.88,2.68,.36],
 ['C12','Harwood to Pearl','Western Union at Main and Pearl',1117,97.75,2.74,.38],
 ['A10','Theatre Row','Look west along Elm for the Tower blade',1041,166,-.99,.38],
 ['A8','Palace Theatre','The entrance is narrower than the auditorium',827,166.4,.89,.26],
 ['A9S','Live Oak','Follow the diagonal between the two blocks',890,185,.74,.15],
 ['B3E','Sanger Brothers','The department store faces Main',208,78,1.01,.39],
 campbellVisit,
 ['D3E','Greyhound','Walk south through the covered drive',225,8.4,3.02,.245],
 ['D4W','Wholesale Merchants','912 Commerce at Poydras',337,9,-2.644,.36],
 ['A11W','Olive Street','Walk north between the shop rows',1100,166,0,.19],
 ['D4C','Santa Fe No. 1','Poydras to Kendall · Two survey sheets',461,9.9,2.51,.63],
 bonnetVisit,
 ['D4E','Commerce at Field','Garage courts west of Akard',596,9.83,2.07,.19],
 ['D5W','Baker Hotel','Look up the long Akard elevation',684,9.88,2.27,.55],
 ['D5C','Dallas Power & Light','Stepped tower facing Jackson',812,-97.92,-.04,.71],
 ['D5E','Lane to Ervay','The 1942 garage and shop row',867,9.92,-2.53,.2],
 ['D6W','Allen Building','The L-shaped tower above Ervay',862,9.96,2.33,.59],
 ['D6E','Prather Street','Possible earlier buildings from 1921',944,9.9,-2.84,.18],
 ['D7','Carnegie Library','The first library at Harwood',1048,-10,-1.86,.21],
 ['D8','2036 Commerce','The former Bluitt building',1123,8.8,2.983,.255],
 ['E5W','Southwestern Bell','The lower court on Wood',716,-185.9,.645,.55],
 ['E5E','Interurban yard','Three open train sheds · Walk north',820,-166,.01,.12],
 ['E4W','Higginbotham–Bailey','Three warehouse sections on Jackson',246,-78.15,2.13,.31],
 ['E4C','Santa Fe No. 2','Open freight bays along Wood',462,-186.4,.69,.53],
 ['E4E','Jackson garages','Across the parking yard at Field',664,-78.14,-2.72,.16],
 ['E6','Ervay at Wood','Hotel and former garage',869,-186,.83,.18],
 ['E7','Dallas Gas and Lone Star','The second-floor link on Harwood',1063.8,-107,-1.971,.51],
 ['E8','Film Exchange','Theatre supply district',1046,-155,1.12,.22],
 ['F7E','First Presbyterian','Wood and Harwood · Dome height estimated',1046,-186.6,-2.20,.362],
 ['F6','Dallas Labor Temple','Young Street · Three levels, 42 feet',946,-272.6,.02749,.255],
 ['F6','Hill Printing','416 Ervay · Stone pediment and transoms',870,-226,1.443,.072],
 ['F7W','Columbia Pictures','1818 Wood · Film vaults inside',990,-166,2.902,.082],
 ['F8','Paramount exchange','Harwood front · Vaults toward Young',1046,-238,1.82,.187],
 ['F8','Film Row','Young Street · Gap at 2017',1110,-273.4,-.36,.115],
 ['F5W','Federal Reserve Bank','Akard at Wood · 1940 upper addition',696,-198,1.674,.459],
 ['F5E','Browder at Wood','Open yard and parking sheds',814,-166,2.91,.095],
 ['F1','Ferris Plaza','Waiting station estimated from photographs',-77.9,-216.8,1.64,.081],
 ['E1','Hotel Jefferson','Stepped towers north of the plaza',-61,-185.8,.64,.55],
 ['E2','Jackson at Record','Printing, film vaults and tire service',-9.9,-105,1.91,.12],
 ['E3W','Perkins Dry Goods','Ten floors and a rooftop house',185.9,-101,-1.89,.455],
 ['E3E','Jackson factories','Five and eight floors facing Jackson',210,-78.1,2.83,.407],
 ['F2','Electric Express','Shed date uncertain · Open court',98,-226,-1.6,.108],
 ['F3W','Wyatt warehouse','Glazed truss above the two floors',78,-195,1.99,.197],
 ['F3E','Young at Lamar','Open filling station · Operator uncertain',273.9,-252,-1.125,.09],
 ['F4W','Wood warehouses','Stepped roofs and loading platform',279,-166.1,2.54,.18],
 ['F4C','Santa Fe No. 4','Six bays and paired drives on Young',489,-274,.76,.47],
 ['F4N','Santa Fe No. 3','East drive and cold storage on Wood',571.5,-167.5,-2.066,.324],
 ['F4E','Mike H. Thomas','Former Cotton Exchange to the east',640,-166,2.35,.405]
]
function atTitche({x,z}){
 return x>=980&&x<=998.5&&(z>97.18&&z<=100||z>=161.8&&z<167.85)||x>976.04&&x<=980&&z>=100&&z<=164
}
function visitSite(i,entry=visits[i]){
 if(mode==='intro'){uiLaunch(()=>{start();visitSite(i,entry)});return}
 viewing=false;crossing=null;bench=null;walking=false;mode='foot'
 const [code,title,note,x,z,yaw,pitch]=entry
 player={x,z,yaw,pitch}
 resume()
 notify(title+'  ·  '+(i===0?'Cross Main for the display windows':note))
}
// Match the rendered street fit once, with negative SVG y for north.
function footprint(key){
 const rows=SECTIONS[key].filter(r=>r.n)
 const paths=rows.map(r=>[r.p,...(r.holes||[])].map(ring=>ring.map(([x,z])=>{
   const p=metres({x,z});return [+p.x.toFixed(3),-p.z.toFixed(3)]
 })))
 const pts=paths.flat(2),xs=pts.map(v=>v[0]),ys=pts.map(v=>v[1])
 if(!pts.length)return ''
 const x=Math.min(...xs)-1,y=Math.min(...ys)-1
 let s='<svg aria-hidden="true" viewBox="'+[x,y,Math.max(...xs)-x+1,Math.max(...ys)-y+1].join(' ')+'">'
 paths.forEach((rings,i)=>{
  s+='<path fill-rule="evenodd" fill="'+(rows[i].id.includes('-P')?'#216655':'#93a786')+'" stroke="#f9ebca" stroke-width="0.7" d="'+rings.map(r=>'M'+r.join('L')+'Z').join('')+'"/>'
 })
 return s+'</svg>'
}
function buildingNote(key){
 const b=BLOCK_INDEX[key]
 return [key,b.shown+' of '+b.total+' primary sections shown',b.uncertain&&b.uncertain+' with uncertain dates',b.excluded&&b.excluded+' excluded',b.held&&b.held+' held for review'].filter(Boolean).join(' · ')
}
// Keep the original visit indices, including the two hotel entries. Markers represent
// the visit point, not an assertion about a building's exact 1947 footprint.
const woodStationVisit=['F5W','All American bus station','Wood Street · 1944–45 directory location, 1947 service unverified',761.2,-166.2,3.237,.186]
const loneVisit=['E7','Lone Star Gas','1927 addition at Wood and Harwood',1065,-185,-.99,.43]
const railVisits=[
 ['C3W','Katy Building','Commerce at Market · Railroad offices',79, -10, .82,.47],
 ['A2','Purse warehouse','Elm and Record · Wholesale furniture',-10,166,.79,.47],
 ['E1','Scott Hotel','Houston at Jackson · Across from Union Terminal',-78,-79,2.68,.48],
 ['F2','Texas Electric freight depot','Record Street · Freight yard east of Ferris Plaza',-10,-193,2.38,.135]
]
const mainStreetVisits=[
 ['B8W','A. Harris Main annex','1511 Main · Art Deco façade',743,78.5,-.166,.42],
 ['B8W','A. Harris Elm annex','1504 Elm · Gothic façade',728,184.95,3.393,.436],
 ['C8','Andrews Building','Main and South Akard',712,96.05,-2.29112,.34],
 ['B11','Carson Manor Hotel','2013 Main · Lobby between stores',1090,78.5,-.104,.32],
 ['C11','Cokesbury','1908–10 Main · Bookstore',981,97.88,2.52,.4],
 ['C9','Dallas National Bank','Main at Stone · Upper banking tower',778,97.61,2.81338,.59]
]
const mainWestVisits=[
 ['B9','Dreyfuss and Son','1703 Main · Ervay corner',893,78.51,.325,.37],
 ['C5','Fidelity Building','1000 Main · South Poydras',341,97.85,2.477,.55],
 ['B7E','First National Bank','1401 Main · Exchange Place',658,78.46,.641,.59],
 ['B7E','First National annex','1400 Elm · Exchange Place',665,184.7,3.33,.306],
 ['B6','Former City National Bank','1201 Main · North Murphy',541,78.55,.579,.23],
 ['C3W','Graham-Brown Shoe','708–714 Main · Austin Street',165,97.87,-2.59,.34]
]
const mainHotelVisits=[
 ['B4','Hotel Maurice','909 Main · Poydras side',319,78.99,-.286,.385],
 ['B9','La Mode','1801–05 Main · east of Ervay',909,78.6,.265,.255],
 ['B8E','Praetorian Building','1601 Main · Stone Place',793,78.92,.563,.57],
 ['C6','Rio Grande National Building','1100 Main · Martin Street',439,97.72,2.51,.435],
 ['C7','Southland Hotel','1200 Main · South Murphy',518,97.52,2.51,.45],
 ['C7','Southland on Commerce','1201 Commerce · South Murphy',518,-9.27,.532,.385]
]
const batch7Visits=[
 ['C5','St. George Hotel','1018 Main · Martin',440,97.7,3.80,.255],
 ['C3E','Texas Bank','810–14 Main · Lamar',276,97.7,4.095,.55],
 ['C3E','Printing and vaults','801–15 Commerce · Austin',207,-9,.388,.26],
 ['E2','Wood Street freight','Record to Market · former SP',24,-185.4,.50,.19],
]
const batch8Visits=[['E1','Jefferson on Record','312 Houston · East wing',9.5,-151,-1.723,.41]]
const batch9Visits=[
 ['C2','Skillern’s exterior','601 Commerce · Looking north',28,-8.9,-.2705,.255],
 ['A8','Palace on Pacific','1624–34 Pacific · Auditorium',854,254.5,4.12,.314]]
const batch10Visits=[
 ['A7','Akard garages','1311–1407 Elm · south side of group',660,166.4,0,.25],
 ['A7','Garages on Pacific','North side',660,254.6,3.14,.25],
 ['A11E','Anderson storefront','2101 Elm · Olive',1090,166.6,.91,.255],
 ['A3W','Avery','Market and Pacific',79.5,244,1.91123,.326],
 ['D4W','Baron Building','915 Jackson',362,-97.5,-1.00813,.255]]
const landmarkVisits11=[
 ['A8','Capitol Theatre','1521 Elm · Neon front',774,166.9,0,.265],
 ['A8','Queen Theatre','1501 Elm · Akard',719,166.4,.15,.243],
 ['F4E','Construction Building','Wood at Akard',712,-167,-2.217,.356],
 ['D5C','Continental Supply','Commerce at Lane',827,9.2,3.14,.54],
 ['C1','County rest room','511 Commerce · Courthouse square',-25.5,-9.7,-.021808,.168],
 ['A8','Capitol on Pacific','Rear service wall',774,256,2.79,.227]]
const landmarkVisits12=[
 ['A8','Cullum and Boren','1509 Elm · Sporting goods',743,166.6,0,.286],
 ['D4C','Dorsey works','Commerce at Poydras',360,9.8,2.949,.41],
 ['D8','Draughon’s college','2000 Commerce · Harwood',1074,9.9,3.14,.255],
 ['B4','E. M. Kahn','Elm at Lamar',272,184.7,2.786,.207],
 ['B2','Elm garage','600 Elm · Record',26,184.8,3.14,.286],
 ['D4C','Dorsey on Jackson','Printing works · Service doors',372.5,-96.7,-.167,.39]]
const landmarkVisits13=[
 ['A5','Fidelity Life offices','1025 Elm · Griffin',503,167.1,-.198,.47],
 ['F8','Film Transfer','Young · Transfer hall',1116,-237,-.43,.18],
 ['C4','Fox Coffey','Commerce at Poydras',333.5,-8.85,-.177,.34],
 ['F3E','Graybar Electric','Wood at Austin',205,-165.9,3.14,.245],
 ['A10','Hart Furniture','1933 Elm · Harwood',1037,167.4,0,.34],
 ['A5','Fidelity on Pacific','Griffin Place · Offices',520,256,-2.226,.42]]
const landmarkVisits14=[
 ['A11E','Hart warehouse','Pacific and Pearl',1134,252.1,-2.49,.37],
 ['B8E','Hite Building','1602–04 Elm',810,185.9,3,.3],
 ['E1','Jefferson auto storage','Jackson and Record',-26,-80,-3.03,.235],
 ['B9','Liggett Building','Elm and Ervay',895.5,185.6,3.1,.22],
 ['C4','Lorch Manufacturing','Commerce and Lamar',272,-9.85,.47,.34],
 ['B9','Liggett on Ervay','North Ervay shops',872.1,140.3,1.225,.38]]
const landmarkVisits15=[
 ['A10','Melba Theatre','1913 Elm',1001,166.3,0,.39],
 ['C10','Metropolitan College','Commerce at St. Paul',951,-9.25,-.22527,.29],
 ['E3E','Morten-Davis and Donovan','Jackson at Austin',198,-79.9,3.24,.34],
 ['A7','Fox Theatre','1411 Elm',681,166.6,.09217,.255],
 ['A9S','Dallas Athletic Club','Elm and St. Paul',960,166,-.63,.53],
 ['A9S','Club entrance','St. Paul and Live Oak',976,228,-1.95046,.39]]
const landmarkVisits16=[
 ['F8','Odd Fellows','Young and Pearl',1131,-222.2,-.49,.265],
 ['F6','Oriental Laundry','1720–26 Wood',933.8,-168.2,3.13947,.303],
 ['D4C','Padgitt Brothers','1018–20 Commerce',421,8.9,3.14,.45],
 ['F8','Pathé Exchange','400 S. Harwood',1063.8,-225,.88299,.234],
 ['C1','Pioneer cabin','501 Commerce yard',-62,12.75,.076,.19],
 ['D4C','Padgitt factory','1019–21 Jackson',435.5,-95.85,-.601605,.44]]
const elmCommerceVisits=[
 ['D8','Purvin-Hexter','2038 Commerce · Pearl',1131,8.6,-3.09,.255],
 ['A8','Rialto','1525–27 Elm · Theater entrance',784.2,166.6,.007,.276],
 ['A6','Elm at Field','1215–19 Elm · Before the Rio Grande tower',608,166.5,-.5317,.27],
 ['D3E','Roos-Freedman','800–802 Commerce · Garment factory',186,8.84,2.66,.277],
 ['B7E','S. H. Kress','1404–10 Elm · Variety store',677.9,184.6,3.14,.36],
 ['D3E','Justin McCarthy','805–07 Jackson · Garment factory',213,-96.7,0,.255]]
const sangerDistrictVisits=[
 ['A3E','Sanger furniture group','801–809 Elm · Pacific warehouse',190,167.6,.5416,.38],
 ['A3W','Sanger garage','709–715 Elm · Austin',168,166.6,-.63369,.36],
 ['F3E','Sanger warehouse','808–814 Wood · Lamar',250.5,-168.2,-2.6053,.26],
 ['D7','Savoy Hotel','1908–12 Commerce · Former YMCA',1002,8.9,-3.06844,.42],
 ['E3E','Schoellkopf','806–814 Jackson · Lamar',248.5,-80.2,-2.51,.44],
 ['D7','Former YMCA school wing','1909–13 Jackson',1001,-96.5,0,.26]]
const pacificVisits=[
 ['A1','Southern Supply','508–514 Pacific · Implement loft',10,254.7,-2.18,.34],
 ['D5W','Southland Life','1416–22 Commerce · Browder',793,9.5,-2.45,.59],
 ['E5W','Bell exchange','1400 Jackson · Akard',695,-80.1,2.36333,.28],
 ['A8','Telenews','1513–15 Elm · Newsreel theater',753,167.15,.01024,.26],
 ['D1','Texan Hotel','210–218 Houston · Jackson',-80,-78.5,.4478,.26],
 ['D5W','Southland annex','1417–21 Jackson · Browder',800,-97,-.77022,.52]]
const youngElmVisits=[
 ['D4W','Texas Drug','900 Commerce · Former drug warehouse',255,9,2.34,.37],
 ['F7W','Trezevant and Cochran','Young at Park · Insurance offices',1016.5,-272.5,-.813,.26],
 ['E7','Fox film exchange','Wood at St Paul · Twentieth Century Fox',959.5,-185,.671,.24],
 ['B9','Volk Brothers','1806 Elm · Department store',947,185,-2.74,.5],
 ['A6','Strand Theatre','1209 Elm · Former Wade Theatre',588,167,.102,.274],
 ['D4W','Lamar warehouses','Jackson at Lamar · Texas Drug south end',255,-97,.78,.319]]
const commerceVisits=[
 ['D8','Waters Building','2024 Commerce · Two-story shop',1109,9.1,-3.06,.255],
 ['C5','Whitmore Hotel','1019 Commerce at Martin',437,-9.5,-.61,.46],
 ['D6W','YWCA administration','Jackson at Prather',934,-97,-.56,.32]]
const pendingVisits=[...landmarkVisits11,...landmarkVisits12,...landmarkVisits13,...landmarkVisits14,...landmarkVisits15,...landmarkVisits16,...elmCommerceVisits,...sangerDistrictVisits,...pacificVisits,...youngElmVisits,...commerceVisits]
function guideDestinations(){
 const featured=[0,10,6,43,3,1,72,65,39,41,13,18,77,64]
 const items=visits.map(([key,name,note,x,z],i)=>({
   key,name,note,x,z,terminal:({'D3E':'Greyhound','E5E':'Interurban'})[key],rank:featured.includes(i)?featured.indexOf(i)+2:null,
   visit:()=>visitSite(i)
 }))
 items.push(
  {key:'',name:'Skillern’s',note:'Commerce & Record · Visit the corner drugstore',x:18.4,z:8.52,rank:0,visit:()=>{viewing=false;shopStart();resume()}},
  {key:'',name:'Union Terminal',terminal:'Union Terminal',note:'Track 1 · Ride the illustrative passenger train',...berth,rank:1,visit:meetTrain}
 )
 // Append landmark visits after the two special stops to preserve saved indices.
 for(const entry of [
  ['C9','Southwestern Life','See the unfinished annex east of Main and Akard',693,98.3,2.14,.53],
  ['B7E','Gulf States Building','Look across Main at the former Marvin Building and its north entrance on Akard',713,76,-.63,.40],
  ['A10','Majestic Theatre','1925 Elm Street · Look up at the illuminated blade and under the canopy',1034,166,-.756,.326],
  ['B7W','Davis Building','Republic National Bank on Main',596,78.24,.982,.619],
  ['A10','Tower Petroleum','Tower Theatre on Elm',985.32,166.055,.218,.682],
  woodStationVisit,
  loneVisit,
  ...railVisits,
  ...mainStreetVisits,
  ...mainWestVisits,
  ...mainHotelVisits,
  ...batch7Visits,
  ...batch8Visits,
  ...batch9Visits,
  ...batch10Visits,
  ['C9','Edwards & Phillips','1608–10 Main · The two-story jewelry storefront',825.1,98.3,3.14,.16],
  ['C9','Great National Life','1604–06 Main · The Sumpter Building',811.6,98.3,3.14,.4],
  ['B10','White-Plaza Hotel','103 North Harwood · Look above the lobby for the bridge',1065.9,116.6,-1.57,.53],
  ...pendingVisits,
 ]){
  const [key,name,note,x,z]=entry
  items.push({key,name,note,x,z,rank:null,visit:()=>visitSite(-1,entry)})
 }
 return items
}
function guideNotes(key){
 if(!key||!SECTIONS[key]||!BLOCK_INDEX[key])return ''
 return '<details><summary>Field guide · '+key+'</summary><div class="surveyFacts">'+footprint(key)+'<div>'+buildingNote(key)+'. Sanborn corrections extend through May 1950. The 1947 reconstruction is provisional.</div></div></details>'
}
function fieldGuide(){
 const points=guideDestinations()
 const out=$('contents')
 out.innerHTML='<div class="placeSearch"><input type="search" id="findPlace" placeholder="Find a place or street" aria-label="Find a place or street" autocomplete="off" aria-controls="placeResults"><button id="browsePlaces" class="chip" aria-expanded="false" aria-controls="placeResults">Browse</button><div id="placeResults" hidden></div></div>'+
  mapMarkup()+'<div id="placeCard" aria-live="polite"></div>'+
  '<div class="mapCaption"><span><i></i>You</span><span class="terminalLegend">Terminal</span><span>Survey outlines · 1950 corrections</span></div>'
 const input=$('findPlace'),results=$('placeResults'),browse=$('browsePlaces'),card=$('placeCard')
 const specials={
  2:['View clock',()=>{ervayStart();player={x:901,z:79.162,pitch:.335,yaw:PI};resume();toggleView('bank')}],
  3:['Browse windows',()=>{visitNeiman(true);resume()}],
  6:['View Pegasus',()=>{viewing=false;akardStart();resume();toggleView()}]
 }
 function closeList(){results.hidden=true;browse.setAttribute('aria-expanded','false')}
 function choose(i,center=false){
  closeList()
  input.value=''
  const p=points[i],extra=specials[i]
  if(p.terminal){selectedTerminal=p.terminal;show('departures');return}
  focus(i,center)
  card.innerHTML='<div class="placeSummary"><div><h3>'+p.name+'</h3><p>'+p.note+'</p></div><div class="mapActions">'+
   (extra?'<button id="specialVisit" class="chip">'+extra[0]+'</button>':'')+
   '<button id="visitPlace" class="primary">Visit</button></div></div>'+
   guideNotes(p.key)
  $('visitPlace').onclick=p.visit
  if(extra)$('specialVisit').onclick=extra[1]
  if(center){card.tabIndex=-1;(mapOnly?card:$('visitPlace')).focus({preventScroll:true})}
  card.scrollIntoView?.({block:'nearest',behavior:reduced()?'instant':'smooth'})
 }
 const focus=mountCityMap(points,i=>choose(i))
 const normalize=s=>String(s).toLowerCase().replace(/[’'.-]/g,'')
 let matches=[]
 function list(){
  const query=normalize(input.value||'').trim().split(/\s+/)
  matches=points.map((p,i)=>({p,i})).filter(({p})=>query.every(w=>normalize([p.name,p.note,p.key,p.terminal?'terminal':''].join(' ')).includes(w)))
    .sort((a,b)=>a.p.name.localeCompare(b.p.name))
  results.innerHTML=matches.map(({p,i})=>'<button id="result'+i+'"><strong>'+p.name+'</strong><small>'+(p.terminal?'Terminal · ':'')+p.note+'</small></button>').join('')||'<p role="status">No matching places.</p>'
  matches.forEach(({i})=>$('result'+i).onclick=()=>choose(i,true))
  results.hidden=false;results.scrollTop=0;browse.setAttribute('aria-expanded','true')
 }
 input.oninput=list
 input.onkeydown=e=>{
  if(!['ArrowDown','Enter'].includes(e.key))return
  e.preventDefault()
  if(results.hidden)list()
  if(!matches.length)return
  const i=matches[0].i
  if(e.key==='Enter')choose(i,true);else $('result'+i).focus()
 }
 browse.onclick=()=>{if(results.hidden)list();else closeList()}
 $('cityMap').addEventListener?.('pointerdown',closeList)
 results.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling
  if(next)next.focus();else input.focus()
 }
 card.innerHTML='<p class="mapHint">Select a number to zoom in. Purple terminals open their schedules.</p>'
}
