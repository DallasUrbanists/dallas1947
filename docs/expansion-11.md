# Expansion 11 · Comprehensive QA and regression testing

Private cumulative review of [Expansion 10](expansion-10.md). See [route coverage](expansion-coverage.md), [graphics settings](graphics.md) and [integration history](playable-expansion.md). The source ZIP includes the test harnesses. The adjacent QA log contains the recorded results.

## How to try it

Open the saved HTML and choose **Map and transit** during play. Search for **Oak Cliff Junction**, choose the Waco line and use **Meet next car to Waco**. This explicitly advances to the upcoming boarding window. Press E to board and E again for a seat. Use N for the route and X at a stop to alight. Try **Choose an experience → South to Lancaster** for a short boundary ride back to Lisbon. Simply viewing and closing the map keeps the game paused in place.

## Integration review

Compared feature parent 99b5d86 with main through 8010476. Carried the Atlas 88 changes from 31f1c40 and 8010476 into the expansion files, including the comparison view and shared map surface. No branch merge. A first comparison showed that smoothing for the map also changed playable turns. The physical build now selects the unstyled alignment. Map-only offsets and rounded corners stay in the display path. The Atlas test also exposed station pins that were near a line but missing from its ordered vertices. The map now inserts projections on the shared centerline. The build rejects a projection over 10 m away.

The [generated inventory](expansion-coverage.md) covers 81 cards and 16 carriers, 483 boards by direction and service setting, 14,798 listings including repeats, 1,656 intermediate calls and remote timing points, 749 distinct labels and 934 local platform groups. The 22 streetcar, 26 motor bus, four trolley coach, four electric interurban and 43 scheduled railroad directions coexist with regional and intercity road services. A listing is not a unique vehicle.

## Texas Electric evidence and reconstruction

Rechecked December 29, 2026 against the 647-row master register. **D223**, [Railway Station Lists, Texas Interurban Railways, SL 115](https://railwaystationlists.co.uk/pdfs/pdfusaiu/texasinterurbanrlys.pdf), dated 10.12.18 as printed, pp. 1 and 3, §§300 and 302, supplies the names, order and route mileages below. The compilation draws on a 1943 stop list and other years. Its shared street stop notes do not locate every call. **D56**, [George C. Werner, Texas Electric Railway](https://www.tshaonline.org/handbook/entries/texas-electric-railway), final operating-history paragraph, supports the two passenger corridors continuing into 1948. Neither establishes the individual trips for this weekend. Retain the existing distinction between last-run and abandonment dates in D55 and D56. Related research includes D121–D123, D173, D175 and D281.

| Line | Stop | Miles from Dallas in D223 | Estimated departure minutes from Dallas |
|---|---|---:|---:|
| Denison | Lovers Lane | 5.5 | 13 |
| Denison | Vickery | 7.3 | 17 |
| Waco | Oak Cliff Junction | 2.0 | 8 |
| Waco | Monroe | 4.2 | 13 |
| Waco | Lisbon | 6.0 | 17 |

Both directions now have searchable stops, boarding positions, two-sided signs, a timed door cycle and an Atlas timetable. The model measures distance along the reconstructed track. Oak Cliff Junction platforms are staggered 50 m farther along the outbound alignment and 20 m closer to Dallas on the return to clear the junction. Placement, signs, dwell, all-trips stopping pattern and times are estimates. No modern alignment was inferred from later-use annotations. The selection is incomplete. Compare the original 1943 list and division cards with 1947 amendments, fare rules, DR&T stops and dated photographs before assigning additional stops or limited-stop patterns.

The solver reserves 20 seconds before each intermediate departure and 30 seconds at the transition to remote operation. It checks individual legs against existing limits. Richardson at minute 27, Lancaster at 35, 16 departures each way per line per day setting and the 185 and 255 minute end-to-end times remain intact. Departure, vehicle and map clocks share the route data. The outbound warning now names Vickery or Lisbon where suitable, with a terminal fallback. The departing car keeps its trip identity.

## Clearance and geography

A 56 m spatial index divides running paths into segments of at most 32 m. Each procedural footprint is checked against oriented reservations on both directions, including loops and incoming coach lanes. Half widths are 2.5 m for street and road vehicles, 2.65 m for Texas Electric and 3.1 m for railroads. Placement shifts signs or skips conflicting furniture, shelters, parapet sections, trees and unsurveyed lots. Surveyed buildings and custom landmarks remain. The lowest tested overhead endpoint was previously 5.19 m, below the tallest modeled engine at 5.205 m. The new minimum is 5.62 m across 72,055 recorded cables and braces. This is a height margin in local model coordinates. It does not establish that this engine previously passed under a specific wire.

- Run `node tests/standalone.cjs --clearance` after building. The independent recorder captures detailed scenery during mesh generation. It compared 83,095 pole, 1,296,541 block and 137,979 tree-sized primitive records with 597,762 vehicle positions. Counts are component records, not unique objects. The local, electric, highway and rail samples numbered 222,411, 22,709, 141,634 and 211,008. No recorded overlap remained.
- Every two metres inside Dallas outside the surveyed core, the test uses the articulated truck chord, 1 m extra half-length and 0.12 m separation allowance. It uses the longest assigned road coach for each arm and a 20 by 3.28 m rail body proxy. Block recording filters for heights intersecting 0.29–5.2 m and dimensions up to 32 by 33 m. This cannot rule out contact between samples, on large meshes, across changes of grade, in moving traffic or on every individual consist. The existing separate building-mask check sampled 199,283 positions at 6 m intervals.
- `node tests/standalone.cjs --census` recorded 49,679 residential, 3,761 commercial and 3,087 industrial plots, plus 12,190 corridor lots. No disabled blocks. These are reconstructed parcels.
- The projection inverse now handles the outer axes including the western extrapolation. Round trips passed at 15,771 points. Nearest-platform lookup matched the previous full scan at 1,842 stops. Near-player pedestrians matched across 16 time and day snapshots with 337 comparisons.

## Regression scope

Run `npm test` with Node 24. The final run passed. An earlier run loaded the new numeric cell test after it had already loaded the old string-key game. That mismatch failed and was excluded from the final measurements. The suite builds game, Atlas and internal Roadmap, then tests buildings, landmarks, packaged gameplay, coverage, Atlas routes and paper interfaces. The two additional geometry checks above are separate. `node tests/standalone.cjs --review` isolates the new gameplay checks.

- Across February 28, March 1, March 2 and Typical day, 640 intermediate calls passed before/open/closing/departure checks. Forty stop and direction scenarios tested meeting, boarding, seating, camera, alighting and departure after reboarding. A browser retest revealed a stale accessible button name after returning from the map. The game now explicitly updates it alongside the visible action. Both boarding and seated labels are regression checked.
- The suite covers 283 fleet meshes, 18 neighborhood starts, 1,434 outlying platforms, service returns, overnight activity, camera and save restoration, Downtown locations and interiors, mobile controls and Atlas layouts. Regional road checks included 241,912 samples, 92 rides, 84 overnight cases and 23 exits. Rail checks included 71,695 samples, 252 boardings, 68 overnight cases and 63 exits.
- The game tests use a recording renderer and a simulated DOM. Atlas checks include 390 and 1,366 pixel layouts. The interactive results below are separate.

## Performance

An intermediate build improved walking medians but slowed the Sam Houston Zephyr from 6.35 to 6.85 and 8.18 ms on two runs. The final streamer also reuses the 3 × 3 cell list after lot generation, caches water and sidewalk decisions across detail levels and skips detail changes on distant cells behind the camera. A regression check compares cached membership and order against direct lookup in all 6,499 populated corridor cells.

Parked vehicle poses are cached, nearby platform searches are indexed, distant pedestrians skip unnecessary work and unseen corridor meshes beyond 225 m can wait for a visible frame. Graphics presets, draw distance and landmark overrides remain available.

Two alternating comparisons used `node tests/standalone.cjs --profile` with the archived Expansion 10 HTML path for baselines and the new packaged game for 11. Each scene ran 80 samples after six warmups. Walking steps advance 33 ms. The train advances one simulated second per step starting 90 seconds before the boundary. The recording renderer measures CPU work including simulation, camera, HUD and draw submission. GPU execution and display refresh are excluded.

The table shows 10 → 11. Time columns are milliseconds of CPU work per sample. Calls and vertices are mean submissions per sample. Cold is the first call in each scenario, excluding initial boot and setup.

| Scene | Median | Repeat median | Repeat p95 | Repeat cold | Calls | Vertices |
|---|---:|---:|---:|---:|---:|---:|
| Downtown · Medium | 11.53 → 7.64 | 10.69 → 7.85 | 19.34 → 15.37 | 217 → 174 | 169 → 169 | 2,377,068 → 2,376,816 |
| East Dallas · Medium | 3.78 → 2.44 | 3.43 → 2.5 | 4.95 → 3.08 | 325 → 157 | 33 → 33 | 175,668 → 175,668 |
| White Rock Lake · Low | 3.48 → 2.21 | 2.58 → 1.87 | 3.49 → 2.74 | 70 → 70 | 21 → 21 | 73,866 → 73,866 |
| Fair Park · High | 2.88 → 2.16 | 2.89 → 2.24 | 3.8 → 3.55 | 510 → 232 | 67 → 67 | 202,644 → 200,772 |
| Sam Houston Zephyr · Medium | 6.54 → 6.28 | 6.89 → 7.08 | 17.03 → 15.49 | 115 → 88 | 48 → 48 | 153,836 → 152,568 |

All four walking medians improved in both comparisons. On the Zephyr the median moved in opposite directions across repeats. The 95th percentile fell in both runs (15.49 to 13.94 ms and 17.03 to 15.49 ms), with 464 uploads per pass unchanged. Peak sample time still exceeded 32 ms. The packaged harness took 5.04 and 5.09 seconds to boot. First visits remain expensive. This small sample cannot support a general train speedup or a hardware target.

## Interactive browser verification

Served the saved file on loopback with the offline WebGL renderer. Restored a seated Southern Pacific passenger at Union Terminal track 8, changed camera, opened the map, sought Oak Cliff Junction and boarded toward Waco. The pamphlet showed 5:45 PM Dallas, 5:53 Oak Cliff Junction, 5:58 Monroe, 6:02 Lisbon and 6:20 Lancaster. The Split control appeared. Live comparison tiles were outside this offline test.

At 390 × 844 the Vickery search led to a Dallas-bound Denison car. Boarding and exiting worked. Six frames over 50 ms appeared in a 23-second diagnostic interval that included cross-city changes. At desktop size, South to Lancaster warned of a return to Lisbon at about 43 seconds remaining. The blink returned the player standing and able to walk. The ride showed 60 fps, 17 ms p95 and zero frames over 50 ms during the observed 48 seconds.

At 1280 × 720 the built-in Hotel benchmark ran twice each at High, Medium and Low with the Hotel override held at High. All six runs reported 60.0 fps, 16.8 ms p95 and zero frames above 50 ms. This benchmark isolates architecture. The original High setting was restored. These observations preceded the final station vertex, sign and accessible-label refinements. In the final local build I reopened the Waco timetable and searched Oak Cliff Junction from the map. The boarding button was accessible by name and switched to Sit by the window and then Stand up. The 5 PM Sam Houston Zephyr from Union Terminal track 4 ran toward Houston in Babylon.js over loopback. I switched to first person, saw the warning naming track 4 and returned to Union Terminal on foot. The overlay reported 60 fps, 17 ms p95 and no frames over 50 ms at 48 seconds. I restored third person and paused. No error-level messages appeared in that check.

Cold loads, rapid camera reversals, primary-source review of service estimates, dense moving traffic, full surveyed-core clearance, physical handset tests, the target laptop, hosted Babylon and manual rides on every service remain open. This is a private QA prototype.
