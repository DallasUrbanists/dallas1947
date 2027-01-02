import assert from 'node:assert/strict'

// Review in travel order. A gap measures the separation of the saved controls,
// never mileage on the street. See docs/atlas-street-continuity.md for the plates.
const reviewed={
 lemmon:[
  ['lemmon-northwest-highway','lemmon-el-centro',674.22,'offset','1941 guide scan 1233, index pp.122,158, Dallas 24410 and 23780','The old road crossed Northwest Highway. Modern Lemmon and renamed Webb Chapel meet it at different places. Hold the transfer pending a pre-interchange plan.']
 ],
 bryanparkway:[
  ['bryanparkway-la-vista-west','bryanparkway-oram',78.9,'offset','1930 guide p.2135 and ordinance index p.48','La Vista separates the diagonal approach from the northbound block. Check the accepted Linden to Oram plan before drawing the turn.']
 ],
 henderson:[
  ['henderson-junius','henderson-bryan-parkway',2582.56,'separate runs','1936 scan 1623, east-henderson and estimate-58094bb1e79e23','Listings jump from 616 to 1520. Check both ends and the intervening Munger Place plats before drawing a connection.']
 ],
 hawkins:[
  ['hawkins-pacific-south','hawkins-miranda',71.57,'offset','RD-007 IN-215 and IN-224, D405, D290/14','The rail approaches disagree. Check a dated crossing plan before adding a transfer or merging the corners.']
 ],
 fairview:[
  ['fairview-beeman','fairview-owenwood',415.72,'separate runs','Dallas 45046 and 43379, ordinance index p.54 and 1957 scan 1960','The guide names Boone but the two approaches end on different blocks. Check the Beeman and St. Charles corners on a 1947 plat before joining them.']
 ],
 tremont:[
  ['tremont-henderson','tremont-augusta',101.16,'offset','Dallas 30060 and 41679, ordinance index p.78','The next stretch starts farther along Henderson. Verify the two corners on a period plat.'],
  ['tremont-augusta','tremont-beacon',36.93,'offset','Dallas 41680 and 44348, 1941 scan 1362','The two approaches shift along Augusta. Check the turn on a Sanborn sheet.']
 ],
 eighth:[
  ['eighth-ravinia','eighth-rosemont-south',6434.06,'separate runs','1937 scan 1572, 1944–45 scan 4794 and 1950 city districts 472 and 468','Both guides mark Waverly to Ravinia unopened. Later short sections at Cliffdale and Marlborough cannot prove when those pieces opened. Check both ends on 1945 and 1948 aerials.'],
  ['eighth-rosemont-south','eighth-montclair',159.03,'offset','Dallas 50279 and 91082, 1950 city districts 467–468','The two approaches shift along Rosemont. Check the plat before adding the turn.']
 ],
 burlington:[
  ['burlington-chalmers-south','burlington-superior',124.84,'offset','Dallas 50965 and 51624, ordinance index p.72 and 1941 scan 1099','The approach from Hampton meets Chalmers south of the line to Superior. Verify the shift on the pre-1957 plat before drawing a turn.']
 ],
 brooklyn:[
  ['brooklyn-rosemont-north','brooklyn-montclair',216.49,'offset','1955 scan 1317 and Dallas 50951 and 96096','The two Brooklyn corners lie apart along Rosemont. Check the 2001 rebuilding against the subdivision plat.'],
  ['brooklyn-edgefield-south','brooklyn-clinton',224.84,'offset','1955 scan 1317, Edgefield draft and Dallas 51348 and 96093','The southern end of this shift leads toward Montclair. Verify the turn along Edgefield on a track map.'],
  ['brooklyn-buckalew','brooklyn-van-buren',839.93,'unresolved','1942–43 scan 1070, ordinance index p.184 and Dallas 51392 and 51012','Tyler appears between Vernon and Polk but a crossing name alone cannot establish a road across the intervening lots. Check a prewar aerial.'],
  ['brooklyn-llewellyn','brooklyn-bishop',593.99,'unresolved','1933–34 scan 1622, 1942–43 scan 1070 and Dallas 51009 and 51160','An earlier guide warns of an unopened section. Check the lots on either side of the jump to the 600 block against Sanborn before joining the two runs.']
 ],
 bishop:[
  ['bishop-pembroke-west','bishop-brooklyn',234.27,'offset','1941 directory scan 1086 and 1956 scan 2859, Dallas 117834 and 94526','Between Brooklyn and Delaware the street shifts west at Pembroke. Verify both corners on the subdivision plat.'],
  ['bishop-davis-west','bishop-neely',125.28,'offset','1942�43 directory scan 1062, Dallas 49940 and 85699, car-seven-6 and plan 32.02','The transit chord from Seventh skips the west corner. Leave the Davis turn outside the road length pending a track plan.']
 ],
 akard:[
  ['dt-akard-jackson-commerce','dt-akardn-commerce-main',65.63,'offset','Commerce IN-027 and IN-028','Separate Akard corners at Commerce. Turning access uncertain.']
 ],
 browder:[
  ['browder-mckee','estimate-af0f32eba18d28',29.32,'offset','Sanborn 1950 vol. 1 sheet 80, Dallas 87885 and McKee centerline','The two 40 ft approaches shift within the McKee crossing. Keep the short turn on McKee outside Browder.']
 ],
 stpaul:[
  ['paul-corinth','estimate-4be5c8499ddfc8',990.46,'built blocks','1944-45 guide pp. 1179, 1230, 1307, 1335, 1436 and 1955 p. 1609. SMU 1945 aerial 11a. Sanborn vol. 1 sheets 81, 82 and 93 (1921 and 1950). D301/8 blocks 33 and 48.','The former Rowley and Sealy ends face three developed blocks. Hickory and Lear have no St. Paul crossing. The evidence indicates no through street on March 2, 1947.'],
  ['paul-gano','paul-park',1179.73,'park interruption','1941 p. 1323, 1944-45 pp. 1275 and 1436, 1955 p. 1609. SMU 1945 aerial 11a and Dallas Municipal Archives 1948 City Park aerial. Sanborn vol. 1 sheets 62 and 81 (1921 and 1950). D290/14 and D301/8.','Directories before and after March 2, 1947 report no opening from Pocahontas to Gano. The park drive from former Evergreen does not connect to former Rowley.']
 ],
 pearl:[
  ['dt-pearl-main-elm','dt-pearln-elm-pacific',98.43,'offset','Elm IN-052 and IN-053','The two Pearl corners on Elm are distinct. Turning access uncertain.']
 ],
 parkavenue:[
  ['estimate-a2a10ad3333697','park-corinth',176.79,'offset','Sanborn 1950 vol. 1 sheet 94, D301/8 blocks 49–52, Dallas Corinth centerline','The two Park approaches meet Corinth at separate points. The 1950 sheet shows both corners.'],
  ['trace-park-south','trace-park',150.95,'offset','Sanborn 1950 vol. 1 sheets 60–61, D290/14, D301/8 triangle 28, 1939 p.1224','Park approaches the triangle at 525 and 800. The intervening frontage is on Marilla and Canton. Exact turning path uncertain.']
 ],
 parry:[
  ['parry-carroll','parry-bank',99.16,'offset','Sanborn 1950 vol. 3 sheets 333–334 and 369, D290/8, D301/8 block 34, Dallas 31647','At Carroll the western approach continues as Lindsley. Parry takes the south side of the wedge.'],
  ['parry-bank','parry-caldwell',155.19,'offset','Sanborn 1950 vol. 3 sheet 369, D290/8, D301/8 blocks 33 and 34, Dallas 31647 and 43196','Parry meets Bank at staggered corners. Verify the turn on a subdivision plat.']
 ],
 edgefield:[
  ['edgefield-fort-worth-east-approach','edgefield-clinton',374.65,'offset','Sanborn 1950 vol. 5 key and sheet 581, D290/11 blocks 43 and 50, D301/7 blocks 48 and 50','Edgefield changes sides of the block along Fort Worth Avenue. Check the two corners on the highway plat.']
 ],
 bryan:[
  ['bryan-swiss','bryan-greenville',1957.02,'separate runs','D301/4 blocks 26–28 and Matilda ties','Bryan Street and Bryan Parkway run parallel. The endpoints belong to separate streets.']
 ],
 cole:[
  ['cole-lemmon','cole-lemmon-east',239.71,'offset','D301/4–5 and the Lemmon approach in the transit fit','Streetcars turned along Lemmon between the Cole approaches.']
 ],
 colonial:[
  ['colonial-emery','colonial-5100-block-north',298.21,'offset','Sanborn 1950 vol. 4 sheet 499B, D290/15 blocks 41–42, Dallas 35597 and 65830','The continuation shifts along Emery. Keep the streetcar terminal separate from the southern street.']
 ],
 myrtle:[
  ['myrtle-exline-north','myrtle-carpenter',234.76,'offset','Sanborn 1950 vol. 4 sheet 497, D301/9 blocks 15 and 23, p46-exline','The streetcar turns along Exline between the two Myrtle approaches.']
 ],
 seventh:[
  ['seventh-rosemont','seventh-denver',8539.37,'separate runs','1927 East and 1938 West directory entries, D301 Oak Cliff','West Seventh runs from Beckley to Rosemont. East Seventh starts at Patton. The distance between list entries is not a missing block.']
 ]
}

export function reviewedBreaks(slug,gaps){
 const records=reviewed[slug]||[]
 assert.deepEqual(gaps.map(g=>[g.from,g.to,g.ft]),records.map(([a,b,ft])=>[a+'-end',b+'-start',ft]),
  slug+': review every changed pair of controls and its evidence')
 return records.map(([a,b,ft,kind,source,reason])=>({from:a+'-end',to:b+'-start',ft,kind,source,reason}))
}
