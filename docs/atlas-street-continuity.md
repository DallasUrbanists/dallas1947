# Atlas street continuity review

This review covers the 39 completed reconstruction jobs through Seventh and the seven registered reference streets. The draft generator and the World Map draw from different sources. A draft records the reviewed blocks. A World Map street object can be a clipped network estimate, a survey line, a restored road or a transit fit. A route can use another road for part of its journey.

## Corrections

- **Cedar Springs Road**. The 1,522.66 ft figure measured the straight separation from Woodrow to Bowen. The mapped route follows the bend in estimate-51182823db73f5 to Gillespie and the shared approach on plan 291.02 to the Bowen tie in p48-cedar. Signal 1313 and 1311 positions constrain that fit. Route 25 link-18 bypasses Bowen on a straight line to Hood. Keep the route model independent. The bridge position, grade and precise 1947 approach remain provisional.
- **Harwood Street**. South Harwood estimate-3fec83fec166e4 reaches both Hickory and the City Park vertex. Its last 4.24 ft overlap the adjoining block. Clip the overlap and station the remaining line once. Verify the bridge with plans and aerials before promotion.
- **Cole Avenue**. The streetcar fit included the turn along Lemmon. Assign that chord to the Lemmon approach on the World Map. Keep it out of Cole station totals.
- **Directory extents**. Akard and Pearl have offset junctions with identical names. St. Paul has shared points with different capitalization. Compare the points to decide whether the drawing is continuous.

The reviewed aliases in [map-streets.mjs](../atlas/map-streets.mjs) cover 21 ranked streets and three registered streets with competing names. The original forms remain searchable. Beacon Avenue follows the directory even where the modern record says Street. Bryan Parkway keeps its own name. These are display choices for the Atlas. They do not change the game graph or establish driving access.

## Individual audit of the 21 original draft separations

The starting point was commit 0928f8c with 674 sections. Seven reconstructions now join the neighboring blocks. Nine transfers, two separate runs, two interruptions on St. Paul and one uncertain turn remain outside the lengths. There are 680 sections across the same 39 jobs. No historical status changed.

Distances below are straight distances between the original model points in feet. They do not measure the length of a lost roadway, the size of a closure or survey precision. In particular, the two Seventh entries run in opposite directions.

### Sources and limits

[D290](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/) uses a 1934 base for the 1940 census. [D301](https://catalog.archives.gov/id/44271246) is the 1950 census series with mixed base dates, including September 1949 on sheet 8. A slash identifies the sheet. Compare the order of streets and the faces of the blocks on each side. Paper folds and local registration errors can displace a line by much of a block. An empty strip on a scan is weak evidence. Later Dallas pavement IDs locate surviving pieces. Their construction dates cannot date a 1947 street.

The seven repairs are working centerlines. Widths, traffic rules, bridge grades and the exact March 2, 1947 positions remain unverified. The [generator](../tools/street-draft.mjs) records the controls and the comparison records in each draft. These changes feed the Atlas directory and progress views. They do not create game or transit links or add streets to the register.

### Missing reconstruction repaired

| Street and original break | Feet | Evidence, decision and remaining check |
|---|---:|---|
| Browder, Beaumont to McKee | 334.43 | D290/14 shows an opening by blocks 33 and 38 where a fold obscures D301/8. Use the common vertex of 33714 and 87885, both dated 1955. Fit the end to McKee. The later south approach differs by 29 feet, so a small jog remains possible. |
| Browder, Corsicana to Cadiz | 301.23 | D301/8 shows a passage between 46 and 49 continuing the line beside 32 and 35. D290/14 also shows the grid before the freeway. Carry estimate-e31ecbce4e34f7 from Cadiz through its last vertex to Corsicana. The 1962 record 33070 covers only the stub. Confirm the name and permitted use on Sanborn sheets. |
| Park Avenue, Gano to St. Louis | 1,505.56 | The [1939 guide](https://texashistory.unt.edu/ark:/67531/metapth806920/m1/1228/) puts 1324 between Pocahontas and Eakin, then the 1400 and 1500 blocks before Gano. D290/14 and D301/8 show the park edge. Follow the bend beside 74 and 72 and the line by 56. Use 32097, 106377 and 32923 as partial guides. Check the bend and creek grade on park plans. |
| Edgefield, Kessler Parkway | 325.00 | [D290/11](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/dallas-texas-census-enumeration_districts-1940-11.jpg) shows one junction above Belleau. D301/7 shows the bend south of block 50. The [1944–45 guide](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3023/) places the Coombs Creek bridge between Kessler and Fort Worth. Fit the curve from the north tie to 61313. The 1966 approach cannot settle the bridge position. |
| Beacon, Columbia | 86.00 | D290/8 and D301/4 show Beacon continuing across Columbia. The latter has a fold near blocks 57 and 72. Keep the northern track junction as one corner toward East Side. The southern proxy follows a 1968 split. Verify the corner on track plans. |
| Colonial, later Hawn corridor | 217.59 | [D290/15](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/dallas-texas-census-enumeration_districts-1940-15.jpg) shows the road beyond Emery. The [1944–45 heading](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2998/) extends beyond city limits, and [5118](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2855/) is listed. The D301/8–9 seam is inconclusive. Interpolate only between the matching tangents of 65831 and 35804. Check on a pre-expressway aerial. No track extension. |
| Myrtle, Hastings | 45.23 | The [1944–45 guide](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3159/) lists Hastings between 4815 and 4901, with Hunter after 4905. D290/15 and D301/9 show Hastings entering from one side. Fit one corner between the later ends and omit the 1972 flare of 34461. Check the corner and Hunter on a plat. |

### Separations retained

| Street and original break | Feet | Finding and decision |
|---|---:|---|
| Akard, Commerce | 65.63 | Offset. The Commerce survey has distinct corners IN-027 and IN-028. Leave the movement along Commerce uncounted. |
| St. Paul, Corinth to Beaumont | 990.46 | Probable interruption. D301/8 has blocks 33 and 48 across the projected line. The [1941 guide](https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1331/) jumps from 1718 to Corinth and the 2100 block. That supports a break but gives no closure date. |
| St. Paul, Gano to Pocahontas | 1,179.73 | Reported closure. The [1941 entry](https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1331/) explicitly reports no opening to Gano. D290/14 and D301/8 show City Park in the way. Look for a reopening order before extending. |
| Pearl, Elm | 98.43 | Offset. The Elm survey fixes two corners at IN-052 and IN-053. A turn along Elm is outside Pearl. |
| Park Avenue, Corinth | 176.79 | Likely offset. D301/8 shows displaced approaches near blocks 49–52. A Dallas Corinth segment links the two modern ties. The directory continues on the other side. Verify the earlier corners before relying on the 1955 alignment. |
| Park Avenue, Canton to Marilla | 150.95 | **Unresolved turn.** D290/14 and D301/8 show the small triangle. Both Canton and Marilla lead to the common point between the Park tips. The [1939 crossing order](https://texashistory.unt.edu/ark:/67531/metapth806920/m1/1228/) does not identify a Park chord through the triangle. Seek a dated dedication or paving plan. |
| Parry, Carroll | 99.16 | Offset. D290/8 and D301/8 separate Lindsley from Parry around the wedge at block 34. Follow the south face on the next block. Do not take the straight Lindsley branch. |
| Parry, Bank | 155.19 | Offset. Blocks 34 and 33 stagger the two approaches on D301/8. The [1934–35 listing](https://texashistory.unt.edu/ark:/67531/metapth806916/m1/1877/) carries addresses across Bank. The transfer between 31647 and 43196 belongs to Bank. |
| Edgefield, Fort Worth Avenue | 374.65 | Offset. Both D290/11 and D301/7 show separate mouths on Fort Worth between Castle and Kessler. The address sequence crosses the highway. Keep its shared stretch outside Edgefield. |
| Bryan, Swiss to the parkway run | 1,957.02 | Separate alignments. D301/4 shows Bryan Street and Bryan Parkway running parallel on opposite sides of blocks 26–28, with distinct Matilda ties. |
| Cole, Lemmon | 239.71 | Offset. The car fit turns along Lemmon. D301/4–5 places the arms at different corners. Assign the transfer once to Lemmon. |
| Colonial, Emery | 298.21 | Likely offset. D290/15 shows the shift by 41–42. The later 35597 and 65830 ties are linked by Emery, and Hohen continues straight. Preserve the jog at the terminal. |
| Myrtle, Exline | 234.76 | Offset. D301/9 shows the shift by blocks 15 and 23. Both endpoints match the p46-exline turn. The intervening pavement belongs to Exline. |
| Seventh, Rosemont to Patton | 8,539.37 | Separate runs. [West Seventh](https://texashistory.unt.edu/ark:/67531/metapth806911/m1/1965/) was traced west from Beckley. [East Seventh](https://texashistory.unt.edu/ark:/67531/metapth806913/m1/2196/) starts at Patton. The Oak Cliff map shows them at different latitudes. Check Crawford separately. A line back from Rosemont would retrace much of the west run. |

The [review table](../tools/street-breaks.mjs) binds each retained pair to its distance, interpretation and sources. Run `node tests/street-continuity.mjs --replay` after building to regenerate every saved draft in reports and compare the actual Atlas paths. A changed decision requires a new source review.

The seven registered reference streets have three additional recorded offsets. Elm crosses Carroll at two points, Jackson changes position along Pearl, and Pacific has two Hawkins controls. Preserve all three outside station totals.

Run the [street workflow](skills/reconstruct-atlas-street.md) after changes. The automated checks compare the actual Atlas payload, count thumbnail breaks and test selected names on both screen sizes. They can flag a candidate connection. Historical interpretation still requires a source review.
