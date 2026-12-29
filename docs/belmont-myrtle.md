# Expansion 03 · Belmont and Myrtle

Branch baseline 5c58647 on Atlas 85. The separate Atlas 86 navigation change was recorded on the Atlas feature branch during this work. No changes from that branch have been folded in here.

## Playing

Choose either streetcar on the experience menu. For a shorter trip, use M, search for Myrtle & Southland, select the stop for Route 6, and meet the next car. Board with E. At Lawrence the car can return as 1 Belmont. Look for the destination change and the layover clock. X steps off during a stop. To choose an exact departure, open the embedded Atlas timetable, choose the date and time and use Meet car. The separate Atlas is a reference.

Service | From | To | Calls including terminals | Time | Fri / Sat / Sun starts
---|---|---|---:|---:|---
1 Belmont | Myrtle at Lawrence | Matilda at Mockingbird | 60 | 58 min | 92 / 92 / 74
6 Myrtle | Matilda at Mockingbird | Myrtle at Lawrence | 56 min 28 sec | 92 / 92 / 74

## Registration and evidence

Use the original project cuts in roadmap/corridors.js, the street graph in roadmap/streetcar-run.js, route-stops.js, the street survey, and the 1 Belmont record in transport/local/services.json. That record cites D35, D78, D153 and D154. Two court accounts concern the same 1946 movement. The Lamar approach, terminal loops, boarding sides, structures, service frequency and weekend assignments remain reconstructions. No additional primary sources or independent corroboration were added.

The compiler in transport/local/belmont.mjs takes the through alignment of 1, including the Exline and Cantegral jogs. It refits it through the surveyed Lamar, Elm and St. Paul streets, removes small digitizing wiggles and fits tangent curves before offsetting the two physical tracks. The reverse uses the same centerline. Each sign retains its own Atlas call sequence and every intermediate position is checked against its alignment at build time. The track separation is about 13.8 ft. The proposed terminal curves use a 62 ft radius. The loops are outside the passenger mileage. No visual route offsets enter these calculations.

Both directions keep their Atlas dispatch slots. The previous 55 min 46 sec and 54 min 46 sec estimates did not leave enough time on individual legs. A forward and backward speed pass uses the existing tram limits, curvature and 15-second intermediate dwells. Only insufficient intervals are lengthened. The player Atlas and 3D game get the same results at build time. An intermediate timetable entry is the door-closing departure. Be there before the listed time. Terminal arrival precedes the return movement. The internal Roadmap retains its pre-expansion screening estimates.

## Operations and scope

Of 516 dated departures, 476 have scheduled continuations. Service changes and the end of the day require some runs to start or finish at the terminal. Unpaired cars enter or leave the simulation there. Yard moves are unmodeled. The 30-second initial boarding window, 20-second arrival dwell, turn of at least 65 seconds, and recovery allowance are estimates. Typical day reuses Sunday slots with a separate simulation day. The run key changes at the return platform. Through passengers remain seated or standing. The final weekend overnight follows the existing switch to Typical day.

The walking area includes the Downtown survey and a narrow street and sidewalk strip. The map shows the corridor edges. Use M for the full line. The older N diagram is a Downtown schematic with a stop selector. The outer scene uses replaceable lots with residential, retail and warehouse treatments, setbacks and gaps. The street width, side streets, shelter locations, lot uses and architecture are illustrative. Development away from the route, junctions, crossing grades, exact pole and shelter positions, terminal land availability, signal priority and conflicts with other services require further work. Outer scenery has a lower detail range than surveyed Downtown. Citywide performance and physical mobile devices have not been verified.

## Validation

Run `npm test`, or after rebuilding use `node tests/standalone.cjs --corridor`. The recorded WebGL harness checks the two signs across all three dates and Typical day, service carryover, speed limits, truck geometry, city containment, stop access, seats, map fixes, camera positions, through movement and streamed geometry disposal. Downtown clearance samples test static walk blockers. Lot checks cover the primary generated frontage. These tests do not certify every intersection, moving-vehicle conflict or architectural overhang. See the [service matrix](expansion-coverage.md) for citywide status.
