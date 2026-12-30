# Expansion 07 · Regional and intercity coaches

December 29, 2026 · feature/playable-world-expansion · continues dbca1c0 and includes Atlas 87 Liberty through 95e1af9. Private review build. No publication.

## Ride

Choose an experience → Regional & intercity coaches. Select a service and Dallas call, or reverse direction. Meet at the curb starts 24 seconds before departure. Use E or the boarding button, then sit by the window. X steps down while the doors are open. N opens the coach picker aboard and M pauses for the live Atlas. The timetable button selects the corresponding pamphlet, direction and trip. The embedded pamphlet can take you to the same departure or arrival. The standalone Atlas keeps its own navigation.

For a short trial choose Continental Trailways Houston express and Ride to city limit. The trial joins the scheduled coach 48 seconds before its first exit. A warning names the return curb at 43 seconds. After the blink you are standing at Jackson at Browder. The coach continues. For the opposite experience choose To Dallas and Ride into Dallas. You join a passenger already on board just inside the last inbound crossing. There are no invented roadside pickups. For a continuous trip via Dallas select Santa Fe Trailways Sherman–Houston and Ride into Dallas. Remain aboard through the one-minute station call.

## Evidence and service model

- Read AGENTS v5, the Library catalog through D647, the Expansion 06 addendum, Weekend Transit and Weekend Rail. Checked the parent source archive hash against its ledger. Reused the project records in atlas/services.json and atlas/paper.js, including D30, D55, D82–92, D226, D303, D306 and the Hedley comparison. No new source, register allocation or search index change. Retain the original dated comparison board separately from the playable departures.
- Seven companies, 21 coach cards and the Metro plant bus. The daily Atlas patterns yield 255 runs with Dallas calls per originating day, including 130 Dallas departures and 129 arrivals. Four Santa Fe runs call in both columns. There are 765 starts across the three dates. Typical is a separate repeating setting. The same daily estimates apply to all four settings. Do not infer verified dispatch, weekend applicability, Metro access rights, plant shifts or March 5 timetable improvements. Later comparisons do not prove March operation.
- The build uses each trip's Atlas times, including the varying Houston, Memphis, Greenville and Fort Worth rows. Preserve Central time over midnight and look back two days for California runs. Where the calendar ends use the existing endpoint day pattern. The picker uses the originating schedule day with a day offset for later Dallas calls. Typical uses the Sunday pamphlet when opening the dated Atlas.
- The 812 Commerce Greyhound reference and records of Wood and Jackson at Browder guide curb placement. Exact sides, bays and assignments are estimates. Use Commerce for southwestern Greyhound, Wood for Texas Motor Coaches, Metro and Celina, and Jackson for the remaining operators. Parallel curb positions separate simultaneous calls. A 45-second terminal window has a 32-second empty approach or release outside it. Other intermediate stops use a one-minute dwell. No asserted depot route or verified interlining of separate long-distance runs.
- The Atlas and game share the corrected Downtown approaches. Grid streets lead to eight highway corridors. Road lanes follow rounded curves without cartographic offsets. Forty distinct directional approaches use speed envelopes with 0.93 m/s² acceleration and braking limits. Speed ceilings step from 8.5 to 19 m/s. Spare time lengthens the profile. The distant allowance uses 22 m/s before stretching. Off-map movement uses the Atlas path and trip clock, without distant rendering. The roadside streaming index uses representative shared corridors. The fleet uses the Atlas livery, company lettering, length and window counts with adapted passenger interiors. Regional paint, signs and vehicle assignments remain reconstructions.

## QA

Run npm test on Node 24. After a build, node tests/standalone.cjs --coaches isolates the new simulation checks. Use node tests/expansion.cjs --write to refresh the 81-card coverage table.

The full suite passed. The automated coach tests compare 44 directions with Atlas names, starts and per-trip rows. They check 1,020 Dallas calls including 84 after the originating midnight across four settings, empty terminal movements, simultaneous berth clearance, visible passenger meshes, 92 boarding and seating cases, 23 inbound rides, two continuous Dallas turns and 23 warnings and returns. The geometry suite samples 241,912 positions at three-metre intervals. It checks projection, surveyed core clearance, streamed road and parcel coverage in Dallas, curve speed changes and exact ring cuts. The renderer harness uses a recording WebGL interface. It does not measure browser performance.

In the in-app WebGL browser, tested the 390 × 844 menu, Sunday 7 PM Greyhound Greenville timetable, boarding at Commerce, sitting, paused map with 11 seconds left, resuming and departure toward Garland. On desktop switched to the 7:45 PM Continental Houston express, observed the 43-second warning and return to Jackson at Browder with working controls. Corrected fractional passenger model selection found in the first browser pass and exercised passenger rendering across the schedule. The initial clearance pass also led to improved Celina and Denton turns and separated curb assignments.

Shared-lane dispatch and junction conflicts, full swept clearance, grades, bridge details, depot circulation, exact logos and citywide terrain remain open. Some exterior camera transitions briefly reveal the coach through foreground architecture. Outer streets and lots remain schematic. No physical phone, frame-rate, full-length interactive ride on every service or individual historical dispatch certification.

## Direction inventory

The counts below apply to each originating day. The two crossing columns include every entry and exit on the physical approach. A dash means that leg does not serve Dallas in that direction.

| Carrier | Card | From | To | Runs | Inbound cuts | Outbound cuts | Dallas curb |
|---|---|---|---|---:|---:|---:|---|
| TMC | Fort Worth local | Dallas | Fort Worth | 34 | — | 3 | Wood Street |
| TMC | Fort Worth local | Fort Worth | Dallas | 34 | 3 | — | Wood Street |
| TMC | Fort Worth express | Dallas | Fort Worth | 26 | — | 3 | Wood Street |
| TMC | Fort Worth express | Fort Worth | Dallas | 26 | 3 | — | Wood Street |
| METRO | Jefferson Highway · plant service | Dallas | Grand Prairie | 5 | — | 3 | Wood Street |
| METRO | Jefferson Highway · plant service | Grand Prairie | Dallas | 5 | 3 | — | Wood Street |
| CELINA | Sherman via Celina | Dallas | Sherman | 4 | — | 5 | Wood Street |
| CELINA | Sherman via Celina | Sherman | Dallas | 4 | 5 | — | Wood Street |
| SWG | Fort Worth | Dallas | Fort Worth | 9 | — | 3 | Greyhound · Commerce Street |
| SWG | Fort Worth | Fort Worth | Dallas | 8 | 3 | — | Greyhound · Commerce Street |
| SWG | Greenville via Garland | Dallas | Greenville | 5 | — | 1 | Greyhound · Commerce Street |
| SWG | Greenville via Garland | Greenville | Dallas | 5 | 1 | — | Greyhound · Commerce Street |
| SWG | Memphis via Texarkana | Dallas | Memphis | 5 | — | 1 | Greyhound · Commerce Street |
| SWG | Memphis via Texarkana | Memphis | Dallas | 5 | 1 | — | Greyhound · Commerce Street |
| SWG | Oklahoma City via Denton | Dallas | Oklahoma City | 4 | — | 3 | Greyhound · Commerce Street |
| SWG | Oklahoma City via Denton | Oklahoma City | Dallas | 4 | 3 | — | Greyhound · Commerce Street |
| SWG | Tulsa via Sherman | Dallas | Tulsa | 3 | — | 3 | Greyhound · Commerce Street |
| SWG | Tulsa via Sherman | Tulsa | Dallas | 3 | 3 | — | Greyhound · Commerce Street |
| SWG | McAlester | Dallas | McAlester | 3 | — | 3 | Greyhound · Commerce Street |
| SWG | McAlester | McAlester | Dallas | 3 | 3 | — | Greyhound · Commerce Street |
| SWG | El Paso via Ranger | Dallas | El Paso | 2 | — | 3 | Greyhound · Commerce Street |
| SWG | El Paso via Ranger | El Paso | Dallas | 2 | 3 | — | Greyhound · Commerce Street |
| SWG | Abilene via Breckenridge | Dallas | Abilene | 2 | — | 3 | Greyhound · Commerce Street |
| SWG | Abilene via Breckenridge | Abilene | Dallas | 2 | 3 | — | Greyhound · Commerce Street |
| SWG | San Antonio via Austin | Dallas | San Antonio | 4 | — | 1 | Greyhound · Commerce Street |
| SWG | San Antonio via Austin | San Antonio | Dallas | 4 | 1 | — | Greyhound · Commerce Street |
| SWG | Houston via Waco | Dallas | Houston | 3 | — | 1 | Greyhound · Commerce Street |
| SWG | Houston via Waco | Houston | Dallas | 3 | 1 | — | Greyhound · Commerce Street |
| SWG | Corpus Christi through service | Dallas | Corpus Christi | 2 | — | 1 | Greyhound · Commerce Street |
| SWG | Corpus Christi through service | Corpus Christi | Dallas | 2 | 1 | — | Greyhound · Commerce Street |
| CT | Houston express | Dallas | Houston | 9 | — | 3 | Jackson at Browder |
| CT | Houston express | Houston | Dallas | 9 | 3 | — | Jackson at Browder |
| CT | Golden Gate Limited | Dallas | Los Angeles | 1 | — | 3 | Jackson at Browder |
| CT | Golden Gate Limited | Los Angeles | Dallas | 1 | 3 | — | Jackson at Browder |
| CT | Pacific Coast Limited | Dallas | Los Angeles | 1 | — | 3 | Jackson at Browder |
| CT | Pacific Coast Limited | Los Angeles | Dallas | 1 | 3 | — | Jackson at Browder |
| SFT | Sherman–Houston connection | Sherman | Houston | 2 | 3 | 3 | Jackson at Browder |
| SFT | Sherman–Houston connection | Houston | Sherman | 2 | 3 | 3 | Jackson at Browder |
| SFT | Oklahoma City connection | Dallas | Oklahoma City | 2 | — | 3 | Jackson at Browder |
| SFT | Oklahoma City connection | Oklahoma City | Dallas | 2 | 3 | — | Jackson at Browder |
| AA | El Paso via Fort Worth | Dallas | El Paso | 1 | — | 3 | Jackson at Browder |
| AA | El Paso via Fort Worth | El Paso | Dallas | 1 | 3 | — | Jackson at Browder |
| AA | St. Louis connection | St. Louis | Dallas | 1 | 3 | — | Jackson at Browder |
| AA | St. Louis connection | Dallas | St. Louis | 1 | — | 3 | Jackson at Browder |
