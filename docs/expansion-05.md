# Expansion 05 · Dallas Railway & Terminal streetcars

December 29, 2026 · cumulative with Expansions 01–04. Feature branch only. Base a4ecbd0. Reconciled source and tests from main through 45e11d2 (Atlas 87), retaining the live game overlay, destination and timetable boarding actions. Generated pages rebuilt together. No release change.

## Ride

Choose an experience → All streetcars. Choose a sign, use the direction button if desired, then choose the boarding stop and departure. Meet the car and press E to board. Press E again to sit while at the initial stop. Use X at an open stop to leave, M for the Atlas and N for connections. The picker gives the continuation or the next city exit. The 1947 pamphlet map works offline. Modern comparison depends on Leaflet and online tiles.

Try 2 Ervay from Edgefield at Kings Highway, the provisional 7 Harwood from Prescott, 9 toward Cole from Parry at Exposition, or 4 toward Highland Park to test leaving Dallas. The earlier PCC 620 experience remains separate. The Downtown schematic retains its original set of traces. Use the Atlas for citywide navigation.

## Operating inventory

Calls count directional entries including termini. Repeated platforms are counted on each service. Miles and minutes cover the full modeled revenue run, including portions outside Dallas. The last three numbers count Friday, Saturday and Sunday departures. Typical day repeats the Sunday streetcar schedule. The next sign applies when a return trip is assigned. An occupied car crossing the municipal edge returns the rider to a Dallas platform while the car continues.

| Sign | Next sign | Origin | Terminal | mi | min | Dallas / all calls | Exits | F / Sa / Su |
|---|---|---|---|---:|---:|---:|---:|---:|
| 1 Belmont | 6 Myrtle | Myrtle at Lawrence | Matilda at Mockingbird | 9.60 | 58.0 | 60/60 | 0 | 92 / 92 / 74 |
| 6 Myrtle | 1 Belmont | Matilda at Mockingbird | Myrtle at Lawrence | 9.60 | 56.5 | 56/56 | 0 | 92 / 92 / 74 |
| 2 Ervay | 16 Seventh | Edgefield at Kings Highway | Colonial at Emery | 8.04 | 46.0 | 42/42 | 0 | 80 / 76 / 58 |
| 16 Seventh | 2 Ervay | Colonial at Emery | Edgefield at Kings Highway | 8.03 | 51.1 | 56/56 | 0 | 80 / 76 / 58 |
| 3 Junius Heights | 4 Highland Park | Hillcrest at University | Paulus at Gaston | 9.33 | 55.2 | 53/57 | 1 | 92 / 92 / 74 |
| 4 Highland Park | 3 Junius Heights | Paulus at Gaston | Hillcrest at University | 9.32 | 54.9 | 53/56 | 2 | 92 / 92 / 74 |
| 5 State | 15 Trinity Heights | Lancaster near Hobson | State at Haskell | 8.05 | 43.9 | 33/34 | 1 | 80 / 76 / 58 |
| 15 Trinity Heights | 5 State | State at Haskell | Lancaster near Hobson | 8.06 | 43.4 | 33/33 | 1 | 80 / 76 / 58 |
| 7 Harwood | 8 Oak Lawn | Prescott vicinity | Harwood at Grand | 6.28 | 37.7 | 39/39 | 0 | 80 / 76 / 58 |
| 8 Oak Lawn | 7 Harwood | Harwood at Grand | Prescott vicinity | 6.28 | 37.7 | 39/39 | 0 | 80 / 76 / 58 |
| 9 Crosstown | 9 Cole | Cole at Haskell | Parry at Exposition | 2.71 | 15.2 | 15/15 | 0 | 80 / 76 / 58 |
| 9 Cole | 9 Crosstown | Parry at Exposition | Cole at Haskell | 2.72 | 15.4 | 15/15 | 0 | 80 / 76 / 58 |
| 10 Sunset | 12 Second | Second at Hatcher | Brooklyn at Pierce | 10.27 | 59.4 | 58/58 | 0 | 80 / 76 / 58 |
| 12 Second | 10 Sunset | Brooklyn at Pierce | Second at Hatcher | 10.26 | 60.4 | 61/61 | 0 | 80 / 76 / 58 |
| 11 Hampton | 14 Forney | Forney corridor at Dolphin | Brandon at Pierce | 10.46 | 62.2 | 63/63 | 0 | 92 / 92 / 74 |
| 14 Forney | 11 Hampton | Brandon at Pierce | Forney corridor at Dolphin | 10.46 | 63.2 | 66/66 | 0 | 92 / 92 / 74 |
| 13 Forest | 13 Record | Commerce at Record | Forest at Myrtle | 3.72 | 22.3 | 25/25 | 0 | 53 / 59 / 43 |
| 13 Record | 13 Forest | Forest at Myrtle | Commerce at Record | 3.73 | 22.5 | 25/25 | 0 | 53 / 59 / 43 |
| 17 Mount Auburn | 17 Record | Record south of Young | Lindsley at Monte Vista | 4.94 | 33.1 | 42/42 | 0 | 80 / 76 / 58 |
| 17 Record | 17 Mount Auburn | Lindsley at Monte Vista | Record south of Young | 4.95 | 33.5 | 42/42 | 0 | 80 / 76 / 58 |
| 18 Parkview | 18 Record | Record south of Young | Fairview at Culver | 4.43 | 30.3 | 39/39 | 0 | 24 / 15 / 58 |
| 18 Record | 18 Parkview | Fairview at Culver | Record south of Young | 4.44 | 30.6 | 39/39 | 0 | 24 / 15 / 58 |

## Source and integration record

- Reused Atlas passenger routes, corridor controls, stop order, service days and dispatch slots, including the existing D35 and D250 transit records. The 7 and 8 pairing remains provisional. No new evidence, independent corroboration or register allocation. Earlier Belmont and Denison source records still apply.
- The build passes the unshifted Atlas geometry through transport/local/streetcars.mjs and the existing Belmont arc and motion routines. Refit the old Harwood diagonal to follow Harwood through Young in the shared route. Tie Downtown movements to survey streets, retain the Market return and model a Record–Main–Houston–Commerce return for Forest. Cartographic offsets never steer a car.
- Physical rails use estimated lateral separation and curved transitions. Move near-corner stops to a tangent. Use a 15-second intermediate dwell on newly compiled runs. Extend the passenger offsets where braking, curvature and acceleration require more time. The game and both pamphlet directions read these offsets. End movements use a 20-second final dwell and a separate turn on the new runs.
- Of 4,620 dated departures, 4,231 have a unique linked departure following the turn and 30 seconds to 20 minutes of recovery. Unlinked runs start or finish at terminals. The game preserves passengers through linked sign changes inside Dallas. Depot moves remain unmodeled. Same-number reverse headsigns describe the destination.
- The March polygon controls all five outward crossings, including brief exits followed by reentry. Closed stops remain listed. Return placement checks municipal inclusion and walking clearance. The service remains scheduled outside Dallas.
- Stream the outer network in 112-metre cells. Render track, road, walks, overhead, signs, waiting shelters and deterministic low-density lots around the routes. Keep central architecture, block meshes, draw settings, camera modes, map and character assets. The west-side terminal interaction now uses a bounded station district.

## Checks and open work

The packaged simulation compares every direction and dated board, checks all 5,962 terminal visits including Typical, 3,732 in-city boarding calls over four day settings and 126,860 two-metre samples. It exercises 88 boarding, camera, marker and exit cases, 18 continuous seated turns on routes wholly inside and five warnings, crossings and blink returns on the other four directions. In-city calls total 954 of 962. Automated samples check the street grid, lot separation and truck spacing. They cannot establish full swept clearance or historical accuracy.

Interactive in-app WebGL checks included 7 Harwood and the live map, a reverse 9 departure and a 390 × 844 picker layout. After incorporating Atlas 87, opened the Ervay route map and boarded from its Sunday pamphlet, sat, checked the map and clock and left Edgefield toward Davis. No complete real-time browser traversal of all lines, hardware phone test, online tile validation or frame-rate claim.

Outer tracks, terminal loops, intermediate locations, scenery and timings remain reconstructions. Grades, viaduct structures, switches, utility placement and street intersections need civil review. Shared track and junction conflicts can still produce overlapping vehicles. The peripheral street grid, building survey and yards are incomplete. The operating fleet reuses the existing passenger car model. Compare assignments, turns, equipment and schedules against stronger March evidence before release.

Rebuild with Node 24 and `node build.mjs`. Run `npm test` for cumulative checks or `node tests/standalone.cjs --cars` after a build for streetcars. Regenerate the 81-card table with `node tests/expansion.cjs --write`.
