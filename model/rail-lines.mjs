// Inclusive control indices in the source direction or its reverse.
// Stable inventory numbers are independent of array order and service names.
// The operator of a train need not own the right of way.
export const companies={
 sf:'Gulf, Colorado & Santa Fe Railway',ut:'Union Terminal Company',
 ri:'Chicago, Rock Island & Pacific Railway',slsf:'St. Louis–San Francisco Railway',
 mkt:'Missouri–Kansas–Texas Railroad',tp:'Texas & Pacific Railway',
 ssw:'St. Louis Southwestern Railway',tno:'Texas & New Orleans Railroad',
 te:'Texas Electric Railway',drt:'Dallas Railway & Terminal Company'
}
export const lines=[
 // number, display name, kind, physical source, first, last, limits,
 // carrier, approach keys, aliases, historical names, parent
 [1,'Santa Fe · Paris District','Main line','geo-santa-fe',0,250,'Cleburne side · map edge','Garland side · map edge','sf',['santa','paris'],['GC&SF','Trinity crossing','Dallas freight tunnel','Murphy Street'],['Paris District']],
 [2,'Santa Fe · Oak Cliff','Branch','county-cliff',0,49,'Oak Cliff turnout','South Oak Cliff · mapped end','sf',[],['GC&SF','Oak Cliff branch'],[],1],
 [3,'Union Terminal · North leads','Shared approach','geo-union',132,137,'North deck limit','South deck limit','ut',['westRail','irving','frisco','katy'],['Triple Underpass','Dealey Plaza','BR-001']],
 [4,'Union Terminal · South approach','Shared approach','geo-union',141,162,'Union Terminal · south limit','South junction · Tower 19 area',null,['katySouth','rock','sp','eastRail','trunk','paris','santa'],['Tower 107','Dallas Belt','South throat']],
 [5,'Rock Island · Irving','Shared main','county-rock',59,0,'Northwest junction','Fort Worth side · map edge','ri',['irving','frisco'],['CRI&P','Chicago Rock Island and Pacific','FW&D','Burlington','Irving junction']],
 [6,'Frisco · Carrollton','Main line','county-frisco',0,111,'Irving junction','Carrollton · map edge','slsf',['frisco'],['SLSF','Tulsa','Irving junction']],
 [7,'Katy · Hillsboro','Shared main','geo-union',162,324,'South junction · Tower 19 area','Lancaster side · map edge','mkt',['katySouth','rock','sp'],['MKT','Waxahachie','BRI','Forest Avenue'],['Hillsboro Subdivision']],
 [8,'Katy · Greenville','Main line','geo-katy-yard',0,227,'North junction · Tower 106','Greenville side · map edge','mkt',['katy'],['MKT','Dallas Yard','Turtle Creek']],
 [9,'Texas & Pacific · Fort Worth','Main line','geo-tp-west',79,0,'North junction · Tower 106','Fort Worth side · map edge','tp',['westRail'],['T&P','Arlington']],
 [10,'Texas & Pacific · Mesquite','Main line','geo-tp-good',0,82,'Deep Ellum junction','Mesquite side · map edge','tp',['eastRail'],['T&P','Fair Park','Longview']],
 [11,'Cotton Belt · Addison','Branch','geo-terminal-north',0,14,'Northwest turnout','Addison junction','ssw',[],['SSW','Addison branch'],[],12],
 [12,'Cotton Belt · Carrollton','Main line','county-cotton',0,90,'Western map edge','East of Addison · map edge','ssw',[],['SSW','Addison']],
 [13,'Central Track · Richardson','Main line','geo-central-track',0,98,'Deep Ellum junction','Richardson side · map edge','tno',[],['Southern Pacific','H&TC','Houston and Texas Central'],['Central Track']],
 [14,'Dallas Belt Line','Connector','geo-htc-east',63,0,'Southern junction','White Rock side · mapped end','tno',['sp'],['H&TC','Southern Pacific','Houston and Texas Central','Hutchins junction']],
 [15,'Southern Pacific · Ennis','Main line','county-hutchins',0,52,'Hutchins junction','Wilmer side · map edge','tno',['sp'],['SP','Houston'],['Ennis Subdivision']],
 [16,'Texas Trunk · Seagoville','Main line','county-trunk',0,122,'East Dallas · mapped limit','Seagoville side · map edge','tno',['trunk'],['Southern Pacific','Kleberg','Beaumont'],['Texas Trunk']],
 [17,'South Dallas freight corridor','Freight','geo-south-yard',0,10,'Canton side · mapped limit','South yard · mapped limit',null,[],['South freight corridor','Industrial tracks']],
 [18,'Deep Ellum · South connection','Connector','geo-beaumont',0,10,'Deep Ellum junction','Santa Fe crossing',null,['eastRail'],['Beaumont line','Central Track']],
 [19,'Northwest approach','Shared approach','geo-union',132,122,'North junction · Tower 106','Northwest junction',null,['irving','frisco'],['Dallas Yard','Irving','Rock Island']],
 [20,'Katy · Northwest line','Main line','geo-union',121,0,'Northwest throat','Northwest map edge','mkt',[],['MKT','Carrollton','Denton']],
 [21,'Texas Electric · Denison','Interurban','county-denison',0,31,'Dallas · mapped limit','Richardson side · map edge','te',[],['Bryan','Matilda']],
 [22,'Texas Electric · Waco','Interurban','county-waco',0,10,'Oak Cliff · mapped limit','Lancaster side · map edge','te',[],['Lisbon']],
 [23,'DR&T Co. Viaduct','Shared approach','car-viaduct-1',0,6,'Record approach','Oak Cliff · Colorado approach','drt',['viaduct'],['DR&T','Dallas Railway and Terminal','Colorado rail approach','Trinity River']]
]
export const gaps={
 1:'The freight spur is traced within the warehouse complex. The yard ladder, main-line turnout, parallel tunnel tracks and precise portal limits remain unlocated. The Paris and Fort Worth approaches reach the line by different modeled connections.',
 2:'The turnout shares a mapped vertex. Confirm the switch plan, branch name and southern continuation.',
 3:'The eight leads are the running tracks across BR-001. The north fan beyond the bridge, yard switches and station platforms are outside this count. Verify the interlocking and historical numbering.',
 4:'The approach is generalized. Resolve the south ladder and the individual connections near Tower 19. A diamond alone does not establish a switch.',
 5:'Frisco diverges at Irving. The shared entry also appears in the northwest trace. Verify parallel tracks and the Fort Worth & Denver operating limits.',
 6:'Irving tied to Rock Island by a one-foot registration correction. Switch detail remains unverified.',
 7:'The Burlington–Rock Island trains share the southern corridor. Resolve the junction tracks and the precise end of running rights.',
 8:'Check the two alignments near Dallas Yard and the crossing at Central Track.',
 10:'The eastern passenger connection uses the southern approach. Do not reinstate a through train on Pacific Avenue.',
 11:'The Addison connection is generalized along a later alignment. Verify its Dallas end.',
 13:'Check the limits of track removal near Hall and Munger as of March 2.',
 14:'The line west of White Rock Lake is generalized. Confirm individual tracks and the passenger connection at the south end.',
 16:'The mapped line stops short of the Belt connection. No turnout has been drawn across the gap.',
 17:'Industrial sidings appear in the earlier survey. Individual switches, customers and the connection to the south throat are unresolved.',
 18:'The Santa Fe crossing does not establish running rights or a turnout.',
 23:'The private viaduct is shared by local cars and Texas Electric. Resolve deck height, parallel tracks, approach switches and actual structure limits. The Colorado approach retraces part of the last segment.'
}
