# Expansion 08 · Passenger railroads

December 29, 2026 · feature/playable-world-expansion · follows d959586. Cumulative private review, with the Atlas 87 Liberty integration through main 95e1af9 carried forward from Expansion 06.

## Ride

Choose an experience → Passenger railroads. Select Southern Pacific’s Sunbeam for the 5 PM departure to Houston. Meet on platform takes you to Track 8 with 24 seconds to board. Choose Board or press E beside an open door. Walk the aisle with W and S, sit with E, or step down with X while stopped. The second coach has its own entrance. N opens the train selector aboard. M pauses for the live map. Atlas timetable opens the corresponding pamphlet. The embedded Meet train control leads back to the scheduled call. The independent Atlas remains available.

For a short trip choose Sam Houston Zephyr → Ride to city limit. This starts 48 seconds before the first outbound crossing. The warning names Track 4 and the blink returns the passenger to the island while the train continues. Ride into Dallas joins an existing passenger just inside the last inbound crossing. Stay on through the Dallas call to continue from Fort Worth toward Houston. No additional pickup point is implied.

On foot, approach the stairs under the enclosed midway and use Change platforms. The transfer preserves time and uses the selected platform without walking over active rails. Track 1 retains the short demonstration. Tracks 2–9 handle the scheduled calls. Track 10 remains unused. The Union Terminal board retains the weekend comparison listings.

## Research and integration

- Project baseline from AGENTS v5, CATALOG through D647, Expansion 07 addendum, Weekend Transit and Weekend Rail. Verified the prior source ZIP against its ledger. No new register allocation. Preserve the dated comparison boards including the shared 9:50 call and the separate 8 AM events. Removed the duplicate staged railroad vehicles. Comparison crowds and cabs remain.
- Atlas services.json, vehicles.mjs, paper.js and app.js supply the route order, operating times, line names, equipment families, paint and approach references. Reuse D96–97, D238, D248, D265–266 and D286–287. The [Dallas approach summary](https://www.chicagorailfan.com/stbrdal.html) already cited in the map source supports the north junction, Rock Island access via Irving, the southern Belt approach and MKT access toward Waxahachie. It provides context across years. Platform numbers, switch layout and individual locomotive assignments remain estimates.
- The 22 Atlas cards cover 18 steam services, three streamlined diesel services and one motor train. Fast Mail No. 4 has no reverse listing. Each day has 43 runs, including 21 through calls, 11 Dallas starts and 11 Dallas endings. These are daily working patterns for the three dated settings and Typical. No confirmed Independence Day override. A day suffix indicates a later Dallas date than the originating departure. Typical uses the Sunday pamphlet in the dated Atlas.
- The Twin Star Rocket had a spurious Oklahoma control between Teague and Houston. Removed that point only on the southern leg. The Santa Fe Fort Worth connection retains the long southern alignment pending better evidence. Its 50 and 45 minute allowances were infeasible. Use 105 minutes each way and retain 9:30 PM from Dallas and 8 AM into Dallas. The Fort Worth end is reconstructed. This is a working estimate of the connection, without evidence of a specific through train or interchange at an intermediate town.
- Two invented starts were shifted after tracing conflicts. The Fort Worth departure for New Orleans moves from 7:10 to 7:22 AM, and the Beaumont departure for Dallas moves from 7:30 to 7:20 PM. The shared passenger boards and operational compiler use the same revisions. No verified timetable anchors moved.
- The compiler fits curved operating paths to the Atlas rail corridors and the ten-track yard. It removes small fragment reversals and separates opposing running lines by an estimated 15 ft outside the terminal. The first roughly ten miles use distance-based acceleration, curve and braking envelopes. The limits are 0.54 m/s² and up to 29 m/s with lower yard and curve limits. Time remaining after physical minima stretches the run. The distant portion uses the same timetable and coarse path with no distant 3D train. Controls outside the city remain schematic. Visual map offsets never enter the physical alignment.
- Through trains dwell one minute. Originating and terminating trains ordinarily have 45 seconds at the platform plus 67 seconds of empty movement. The California Sunshine Special stages 50 seconds earlier to separate the simultaneous Texas Zephyr movement. It and Sunbeam have restricted departures for the first 1,150 m. These are modeled yard decisions. There is no claim of verified dispatch or equipment reuse between separate runs.
- Steam trains include a locomotive, separate tender and two passenger cars. Driver dimensions, boiler sizes, tender lengths, representative numbers and streamlined treatments follow the card families. The diesel consists have a power unit and two coaches. The motor service uses a single passenger railcar. No locomotive or tender is boardable. The occupied coach controls the boundary cut, including the delay between the two passenger cars. A single marker follows the working on the Atlas. Ballast, ties, rail heads, industrial parcels and open lots use the existing streaming cells. Skyline placeholders that blocked rail approaches are suppressed while retaining the surveyed models.

## Validation

Run npm test with Node 24. The packaged railroad checks can be isolated with node tests/standalone.cjs --railroads. Regenerate the [81-card coverage table](expansion-coverage.md) with node tests/expansion.cjs --write after building.

- Geometry and simulation checked 71,695 in-city samples at six-metre intervals, streamed coverage, yard alignment, generated lot separation, acceleration, curve radii, ring intersections and clock continuity. A two-second sweep of one daily pattern checked the oriented bodies of scheduled trains, including empty equipment, for overlaps. The first sweep identified five conflicting pairs. Extending empty approaches along the actual yard leads exposed a further staging conflict. The corrected sweep passed.
- Packaged simulation and recording WebGL tests compared 43 directions with the Atlas across four day settings. There were 172 Dallas calls, 68 after the originating midnight, 252 boarding and seating cases, 32 inbound rides, 21 through movements and 63 outbound warning and return cases. The checks include rear doors, passenger meshes, camera state, live markers, safe alighting and continued vehicle movement.
- Interactive offline WebGL testing covered a 390 × 844 Sunbeam ticket, the Sunday Atlas 5 PM call, Track 8 boarding, seating and departure. Desktop testing covered the Sam Houston Zephyr warning, its moving three-unit consist and return to the Union Terminal platform. After correcting an obstructed southern sightline, reloaded the final build and repeated Sunbeam boarding and seating on Typical day.
- Remaining work includes signal interlocking, exhaustive swept and road crossing clearance, grades and bridge spans, exact station workings, train lengths, logos and interiors, continuous walking through the elevated midway and more scenery between corridors. The foreground canopy or midway can mask the exterior camera. The sweep cannot rule out shorter conflicts or certify off-map geometry. No physical handset test, certified frame-rate target or full interactive run of every service.

## Direction inventory

Dallas time is the departure for a continuing or originating train and the arrival for a terminating train. The final columns count municipal ring crossings on the physical approaches, including re-entry.

Train | From | To | Track | Dallas | Equipment family | Inbound cuts | Outbound cuts
---|---|---|---|---|---|---|---
Texas Sunshine Special | St. Louis | Fort Worth | 3 | 10:00 +1 | mountain | 5 | 3
Texas Sunshine Special | Fort Worth | St. Louis | 2 | 16:15 | mountain | 5 | 5
California Sunshine Special | Dallas | El Paso | 5 | 14:00 | mountain | 0 | 3
California Sunshine Special | El Paso | Dallas | 4 | 07:54 +1 | mountain | 5 | 0
The Texan | St. Louis | Fort Worth | 7 | 07:15 +1 | tpPacific | 5 | 3
The Texan | Fort Worth | St. Louis | 6 | 18:00 | tpPacific | 5 | 5
The Southerner | St. Louis | El Paso | 9 | 22:52 | mountain | 5 | 3
The Southerner | El Paso | St. Louis | 8 | 04:50 +1 | mountain | 5 | 5
Fast Mail · No. 4 | Fort Worth | Texarkana | 2 | 21:45 | tpPacific | 5 | 5
New Orleans connection | New Orleans | Fort Worth | 3 | 01:05 +1 | tpPacific | 5 | 3
New Orleans connection | Fort Worth | New Orleans | 4 | 08:07 | tpPacific | 5 | 5
Texas Special | St. Louis | San Antonio | 6 | 10:05 +1 | katy | 1 | 3
Texas Special | San Antonio | St. Louis | 5 | 16:15 | katy | 3 | 1
Bluebonnet | St. Louis | San Antonio | 8 | 14:55 +1 | katy | 1 | 3
Bluebonnet | San Antonio | St. Louis | 7 | 01:10 +1 | katy | 3 | 1
Oil Field Special | Dallas | Tulsa | 9 | 22:10 | frisco | 0 | 1
Oil Field Special | Tulsa | Dallas | 2 | 06:30 +1 | frisco | 1 | 0
Katy Limited | Kansas City | San Antonio | 4 | 05:28 +1 | katy | 1 | 3
Katy Limited | San Antonio | Kansas City | 3 | 02:28 +1 | katy | 3 | 1
Katy Flyer | Kansas City | Galveston | 6 | 08:35 +1 | katy | 1 | 3
Katy Flyer | Galveston | Kansas City | 5 | 07:15 +1 | katy | 3 | 1
Sunbeam | Dallas | Houston | 8 | 17:00 | daylight | 0 | 1
Sunbeam | Houston | Dallas | 7 | 21:10 | daylight | 1 | 0
Hustler | Dallas | Houston | 2 | 08:10 | daylight | 0 | 1
Hustler | Houston | Dallas | 9 | 13:50 | daylight | 1 | 0
Owl | Dallas | Houston | 4 | 23:30 | owl | 0 | 1
Owl | Houston | Dallas | 3 | 06:55 +1 | owl | 1 | 0
Beaumont mixed train | Dallas | Beaumont | 6 | 20:00 | consolidation | 0 | 3
Beaumont mixed train | Beaumont | Dallas | 5 | 08:05 +1 | consolidation | 3 | 0
Paris line | Dallas | Paris | 8 | 08:45 | santaFe | 0 | 7
Paris line | Paris | Dallas | 7 | 19:40 | santaFe | 9 | 0
Fort Worth connection | Dallas | Fort Worth | 2 | 21:30 | santaFe | 0 | 5
Fort Worth connection | Fort Worth | Dallas | 9 | 08:00 | santaFe | 5 | 0
Sam Houston Zephyr | Fort Worth | Houston | 4 | 17:00 | streamliner | 1 | 3
Sam Houston Zephyr | Houston | Fort Worth | 3 | 13:10 | streamliner | 3 | 1
Twin Star Rocket | Minneapolis | Houston | 6 | 09:00 +1 | streamliner | 1 | 3
Twin Star Rocket | Houston | Minneapolis | 5 | 21:10 | streamliner | 3 | 1
Houston motor train | Dallas | Houston | 8 | 12:01 | motor | 0 | 3
Houston motor train | Houston | Dallas | 7 | 18:30 | motor | 3 | 0
Texas Zephyr | Dallas | Denver | 9 | 14:00 | streamliner | 0 | 1
Texas Zephyr | Denver | Dallas | 2 | 08:25 +1 | streamliner | 1 | 0
Gulf Coast Special | Dallas | Denver | 3 | 21:15 | denver | 0 | 1
Gulf Coast Special | Denver | Dallas | 4 | 21:15 | denver | 1 | 0
