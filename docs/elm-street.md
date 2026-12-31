# Elm Street on March 2, 1947

[Open Elm](../atlas/index.html#streets/RD-003) and select a block. Turn on **Modern Elm** for the blue dashed comparison. Use **Zoom to block** at the west end to see Old Elm in brown. The map shows alignment. Use the section view for widths.

Elm runs **16,961 ft (3.21 mi)** from the Commerce fork through downtown and Deep Ellum to Collett in this edition. The 40 sections form two runs. At Carroll, travel about 47 ft up Carroll to reach the second run. Elm stationing skips that transfer. Old Elm is a separate, roughly 252 ft spur. Neither the transfer nor the spur contributes to the mileage. Collett is the last supported working limit. The extent of public travel there in March 1947 remains open.

The Atlas adds 23 sections to the 17 downtown blocks. The 42 junctions include the existing Commerce fork shared with Main. Of 80 faces, 34 have linked frontage in the downtown grid. The other 46 have reference lines only. No new game traversal, route, frontage or entrance is certified. RD-003-DT retains the original Houston to Pearl north leg range. The 40 sections have stable IDs RD-003-S000 through RD-003-S039. North is the left side looking east, becoming northwest along the diagonal.

## Three records

1. **Modern observations.** [Dallas](../atlas/elm-dallas.json) and [OpenStreetMap](../atlas/elm-osm.json) preserve separate source IDs, dates, geometries, tags and readings. The [query manifest](../atlas/elm-queries.json) identifies endpoints and filters. Coordinates use WGS84 longitude then latitude. Distances and elevations use feet, speed fields use mph, and city collection timestamps use milliseconds since the Unix epoch.
2. **Historical record.** [Event ledger](../atlas/elm-history.json) identifies dates, geographic scope, locators, conflicts, confidence and missing measurements. Event links open relevant records. E11 and E12 supply photographic context for the Palace and Live Oak. They do not set dimensions.
3. **Reconstruction.** [Decisions](../atlas/elm-model.json) preserve each block's scope, matched pavement and OSM IDs, event IDs and section choice. Look up the profile for dimensions, direction, alternatives and uncertainty. The [compiler](../atlas/elm-street.mjs) combines those choices with the [register](../atlas/street-register.json) and [survey controls](../roadmap/gis/README.md). Run and block matches are also included in the export. Review changed source IDs before accepting any future edition.

## Working sections

Widths below are nominal feet across the whole road. Walks are full north / south widths. The values describe a working reconstruction. Even where a later report gives a precise number, it does not establish the exact March 1947 curb.

| Sections | Limits | Pavement | Walks | Reason for the choice |
|---|---|---:|---:|---|
| 000 | Commerce fork to Houston | 40 | 10 / 0 | Follow the curved westbound roadway. [Exhibit 877, p. 1](https://aarclibrary.org/publib/jfk/wc/wcvols/wh17/pdf/WH17_CE_877.pdf#page=1) describes the 1936 opening and later concrete section. CBD 1015.01 lists 35 ft and Dallas 62795 gives 36 ft. Use the later plaza description and the BR-001 local profile, dropping about 24 ft. Four lanes are a working allocation. |
| 001–017 | Houston to Pearl north leg | 52 | 12.5–15.5 each | Preserve the four-lane Atlas grid, D08 block ties and the [later D288 section, p. 26](https://mspace.lib.umanitoba.ca/server/api/core/bitstreams/925c19ed-37bc-4426-abb9-c6fbea47deb8/content#page=34). Dallas 47386 and 47988 list 60 ft, while CBD 1015.02 and .03 list 51 ft existing and 60 ft proposed. The [Dallas Transit notice](https://texashistory.unt.edu/ark:/67531/metapth1550313/m1/6/?q=%22%22~1) dates the downtown one-way change to September 9, 1956. Keep two-way travel east of Houston. |
| 018–020 | Pearl north leg to Good | 52 | 14 / 14 | Extend the adjacent grid across the [later freeway site](https://atlas.thc.texas.gov/NR/pdfs/100009082/100009082.pdf#page=10). Use Preston and Good as controls. Hawkins is approximate. Omit the modern ramps. |
| 021–026 | Good to Second | 44 | 8 / 8 | Use the earlier grid and 1945 aerial interpretation in trace-elm-east. Carry the full section west from Hall and round nearby walk readings. Oakland and Bopp are period location aids near modern Malcolm X and Hall. Later pavement records give 44 or 50 ft. Plan 99.01 lists 38 ft and a 60 ft right-of-way. The [city study](https://dallascityhall.com/departments/pnv/Pages/elmstreetconceptualstudy.aspx) distinguishes the 2012 plan amendment from construction completed in 2014. |
| 027 | Second to Exposition | 44 | 5 / 10 | Round the 5.03 and 10.45 ft readings for Dallas 31692. Travel lanes east of Good are approximate. |
| 028–031 | Exposition to Peak | 40 | 6 / 6 | Join the traces across a 42 ft omission through the split with a single bend. The two modern 20 ft leads are directional. Use the repeated whole widths near Washington and typical walks near Peak. The island's age is open. |
| 032–033 | Peak to Carroll south leg | 36 | 6 / 6 | Use the two 36 ft city sections as proxies. Continue the adjacent walks. Keep the offset between Dallas 31201 and 30590. |
| 034–039 | Carroll north leg to Collett | 16 | 0 / 0 | The later widths are 16, 20, 14, 14, 13 and 17 ft. A 16 ft shared lane approximates the 15 ft median. Service tags support a narrow passage. Both sides have missing-walk records. Zero means no walk drawn. The precise width, sidewalks and public status in 1947 remain open. |

The [Dealey Plaza nomination, p. 11](https://npgallery.nps.gov/NRHP/GetAsset/88315def-c6a9-408b-ac2a-b44b473f0de8#page=11) places the warehouse on pre-1936 Elm. RD-003-SP1 follows the existing straight bus trace with 30 ft from Dallas 59544 as a proxy. The westbound through alignment follows the shared approach west of the underpass and the outer plaza curve. OSM way 9991197 supplies the western lead beyond the city's named pavement. Exclude the separate access roads, other municipalities and unrelated streets containing the letters Elm.

## Modern checks and limitations

- Retrieved December 31, 2026. Dallas Area Roads layers 1 and 2 together give 67 road features, matching all 67 pavement rows by Dalroads_ID. Layer 2 alone returned 11. Inspection years range from 2009 to 2025. Ignore 2027 rehabilitation entries as proof of completed work. Zero widths on 31738 and 47556 provide no measurement.
- The comparison covers 16 CBD records, one thoroughfare plan, 101 sidewalk observations (57 positive widths), 26 missing-walk entries, 83 ramp records, 131 lights, 29 signs and 95 contour intersections. Of 25 signal hits, 19 concern Elm. Exclude 4, 142, 148, 143, 484 and 1145 for Belmont, Elmore and Elmbrook. Repeated contour IDs represent distinct crossings. Elevations refer to modern terrain.
- Project each feature to the nearest of the two runs in Atlas feet. For lines require a vertex within 100 ft and overlap exceeding the smaller of 15 ft and half the projected span. Each of the 36 OSM ways and all through pavement rows have a match. Walks and ramps follow SB_ID. Match point features within 100 ft and signals within 130 ft with a 70 ft end allowance. A section may overlap more than one block. Never sum the city lengths or count repeated features twice.
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The OSM extract and modern ways layer remain distinct from City of Dallas records. Modern operations, surface and plans are comparisons only. The overlays are centerlines. They cannot resolve lane stripes or property boundaries.
- Local zero outside the cut is a drawing datum. Consult 1946–48 engineering profiles, curb and paving plans, street directories and dated photographs before revising grades, precise lane use, lighting, drainage, setbacks, stops, wires or access. Full walks differ from unobstructed paths.

## Reproduce and inspect

Run these commands at the project root. The first uses the live services. To replay a complete cache, append the directory reports/elm-raw to that command. For the saved edition, skip the fetch and use atlas as the preflight folder. Review candidate differences before copying extracts into atlas.

~~~sh
python tools/main-reference.py --street elm
node tools/street-preflight.mjs elm reports/elm-review RD-003
node atlas/street-audit.mjs RD-003
npm run streets
npm run coverage:review
node tools/main-export.mjs --street elm
~~~

The offline package includes a block CSV, local station and height pairs in profiles.json, block-matches.json, WGS84 GeoJSON, the source extracts and an Atlas page. The 107 polygons cover 40 pavement strips and 67 walks. Section edges use shared miters at junctions, with step changes where the width or the offset from the centerline changes. The envelopes continue to the crossing center and can overlap other streets. They do not define legal lots. GIS station distances follow the traced path. The downtown section length can differ because the game grid distributes shared pieces proportionally. A separate spur layer preserves the branch.
