import assert from 'node:assert/strict'

// Review in travel order. A gap measures the separation of the saved controls,
// never mileage on the street. See docs/atlas-street-continuity.md for the plates.
const reviewed={
 akard:[
  ['dt-akard-jackson-commerce','dt-akardn-commerce-main',65.63,'offset','Commerce IN-027 and IN-028','Separate Akard corners at Commerce. Turning access uncertain.']
 ],
 browder:[
  ['browder-mckee','estimate-af0f32eba18d28',29.32,'offset','Sanborn 1950 vol. 1 sheet 80, Dallas 87885 and McKee centerline','The two 40 ft approaches shift within the McKee crossing. Keep the short turn on McKee outside Browder.']
 ],
 stpaul:[
  ['paul-corinth','estimate-4be5c8499ddfc8',990.46,'probable interruption','Sanborn 1950 vol. 1 sheets 81–82 and 93, D301/8 blocks 33 and 48, 1941 p.1323','No through line from Corinth to Beaumont across the intervening blocks. No closure date established.'],
  ['paul-gano','paul-park',1179.73,'reported closure','1941 p.1323, Sanborn 1950 vol. 1 sheets 62 and 81, D290/14 and D301/8','The directory says St. Paul was not open from Pocahontas to Gano. City Park intervenes. Check for reopening by March 1947.']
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
