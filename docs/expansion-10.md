# Expansion 10 · Integration and optimization

Private review build, December 29, 2026. Continues [Expansion 09](expansion-09.md) on feature/playable-world-expansion. The [coverage table](expansion-coverage.md) now associates all 81 Atlas passenger cards across 16 carriers with play. The 483 direction and calendar boards list 14,798 trips, including repeated return listings. These are catalog counts. Read the test and evidence columns before treating an individual movement as verified.

## Play

- Choose an experience → Texas Electric · Waco starts at the terminal before departure. Board, sit by the window, switch view with Q, then use Lines or N to open the timetable at that car's trip. Closing the map resumes the ride. Meet car and Meet arrival are explicit time and location jumps to the selected dated board. As with the coach selector, Typical day opens the Sunday reference sheet.
- South to Lancaster starts aboard about 48 seconds before the first municipal exit. Watch for the countdown, return to Interurban Terminal and find the continuing service on the map. From Waco starts inside the final Dallas entry.
- Compare Downtown, East Dallas, White Rock Lake and Fair Park from Dallas neighborhoods. Try searching for Cole Park on the map and selecting Walk here. P toggles performance diagnostics.

## Transport evidence and reconstruction

The earlier Waco card had a schematic approach and illustrative station events. It lacked a physical passenger run. Reused the existing Atlas Texas Electric route and source trail in atlas/services.json (D55, D56, D173, D175 and D281) and the Atlas passenger paper (including D121). No new archival discoveries are claimed. See [Denison](expansion-04.md) for the interurban model and [the citywide study](expansion-09.md) for land-use evidence.

- The shared Waco centerline uses the terminal yard, a modeled street connection, the DR&T Co. Viaduct and Texas Electric · Waco GIS traces. The last two trace controls lie beyond the Lancaster tie. The build checks the tie against the first regional timetable point. Separate running tracks use the existing curve builder and a 2.1 m offset on each side. Atlas display offsets never drive these vehicles. Terminal turns, bridge treatment, grade, track spacing, car assignment and overhead details remain estimates.
- Both directions use nine timetable points and 16 starts per day. The modeled service begins at 5:45 AM in Dallas and 6 AM in Waco with a 4 hr 15 min through allowance. The Dallas leg allows 35 min including 30 seconds for the stop. The motion solver checks the allowance with 0.8 m/s² acceleration and braking, an 8.2 m/s cap over the first 1,550 m from Dallas and 20 m/s beyond. These parameters are game estimates. No primary March dispatch sheet or individual car diagram was recovered.
- The dated events display now totals 381 calls across the three dates. The Waco card replaces 32, 26 and 20 illustrative calls with 32 each day. The original weekend data remains intact. Other timetable sources are unchanged. The weekend uses its existing day limits and Typical day repeats independently. A Sunday trip beyond midnight has no dated Monday in this prototype. A direct next-day jump at the end of the weekend is clamped to the last available date.
- The two Waco operating IDs follow all previous routes to preserve saved rides. The car continues after the first exit, reenters and leaves again. Beyond Lancaster it uses timetable interpolation. Opposing trips with 5–60 minutes of recovery can share a vehicle key at the remote end. This does not reconstruct an all-day depot roster. No terminal reversal is claimed for unmatched runs.
- Extra space around local turning paths keeps procedural buildings and trees away from terminal loops. The updated census found 49,687 residential, 3,761 shop and 3,096 industrial plot centers inside the rings plus 12,192 corridor lots. None of the 56,544 new plot centers failed the building, water, road or railway checks. These are model counts, not surveyed building totals.

## Runtime changes

The two renderers share camera-space visibility checks for placed meshes. A conservative bounding box, pitch, field of view and horizontal range determine whether a batch can contribute. Unseen static batches defer upload. The skydome and animated meshes retain their own paths. The neighborhood streamer keeps a 225 m all-around margin and exempts large Atlas roofs from cell deferral. Vehicle lettering is reserved before texture upload. Vehicle bodies are built on demand and checked every 60 frames for more than 180 frames of inactivity. Babylon uses typed index arrays. Quality presets, draw-distance choices and units are unchanged.

All scheduled services still advance. The active frame limits collision work to relevant vehicles, skips distant Downtown extras and uses indexed stop and departure lookups. Explicit seeks and the black phase of a return restore full placement checks. The Atlas roster matched the reference pass in 16 day/time comparisons, and Downtown traffic was restored after each return.

## Tests and scope

Run `npm test` under Node 24.22.1. Use `node tests/standalone.cjs --integration` to isolate integration and `node tests/standalone.cjs --census` for the parcel count. Regenerate inventory with `node tests/expansion.cjs --write` after building.

- Geometry sampled 199,283 in-city positions outside the core every 6 m on local, Denison, Waco, coach and passenger rail paths, including local loops. The center and points 1.6 m on either side passed the procedural building mask. Additional Waco checks sampled the Downtown lead, 8,280 motion positions, nearby track and three boundary transitions in each direction.
- The packaged simulation checked 64 Waco boardings with seats, camera and alighting, 64 arrivals, directional trip links, four boundary returns and 44 remote vehicle pairings across the three dates and Typical day. Existing tests cover Downtown, transit families, 18 neighborhood starts, 1,434 outlying platform records, mobile controls, both Atlas views and the separate Roadmap.
- The recording renderer checked 283 vehicle mesh variants and disposal. In 3,600 camera and box configurations the visibility check retained every one of 1,819 projected corner hits and rejected 2,775 boxes. These checks do not verify final shading.

## Interactive browser review

The local server served the saved HTML in offline WebGL mode. On the first pass, boarded the Waco car, sat by the window, switched to first person, followed Meet car and boarded again. South to Lancaster showed a readable 41-second warning at 390 × 844. After restoring the desktop viewport, the occupied vehicle crossed the boundary and the player returned on foot to Interurban Terminal. The diagnostic overlay read 60 fps, p95 17 ms and one frame over 50 ms at 61 seconds, including menu and viewport changes. This was a spot reading. East Dallas rendered, and Walk here from Atlas search loaded Cole Park. No console errors were observed.

The review caught two shortcut issues. Arrivals now use the arrival side and say “from Waco” or “from Denison.” Lines now includes the current direction, service day and trip. The final saved build opened the 10:15 AM arrival from Waco, placed the passenger in the yard, then opened the 10:45 AM departure while seated aboard that car. Closing the Atlas retained the seat and the 10:44 AM clock. Direct file navigation was unavailable to the test browser. The loopback file and the repository build were verified by SHA-256.

## Recording renderer comparison

Run `node tests/standalone.cjs --profile` on the final build. Append the path to the archived 09 HTML for the baseline. The harness advances time, refreshes services and runs the camera, draw and HUD paths. Each case records 80 samples after six warm-ups. Walking scenes advance 33 ms per sample. The outbound Sam Houston Zephyr starts 90 seconds before the crossing and advances one simulated second per sample to exercise streaming.

The table shows 09 → 10. Time columns are milliseconds of CPU work per sample. Calls and vertices are mean submissions per sample. Cold is the first call in each scenario, excluding initial boot and setup.

| Scene | Median | Repeat median | Repeat p95 | Repeat cold | Calls | Vertices |
|---|---:|---:|---:|---:|---:|---:|
| Downtown · Medium | 11.49 → 14.93 | 13.77 → 12.61 | 24.35 → 19.17 | 230 → 277 | 395 → 169 | 3,866,347 → 2,377,068 |
| East Dallas · Medium | 10.92 → 4.76 | 10.69 → 3.84 | 15.55 → 5.82 | 381 → 350 | 134 → 33 | 1,601,256 → 175,668 |
| White Rock Lake · Low | 9.63 → 4.57 | 11.07 → 3.54 | 16.21 → 5.77 | 99 → 83 | 61 → 21 | 1,138,992 → 73,866 |
| Fair Park · High | 10.35 → 4.48 | 12.12 → 4.37 | 19.62 → 5.78 | 767 → 552 | 216 → 67 | 1,766,280 → 202,644 |
| Sam Houston Zephyr · Medium | 14.05 → 8.69 | 17 → 8.44 | 33.94 → 20.22 | 182 → 135 | 124 → 48 | 1,314,323 → 153,836 |

Peak tracked live buffer payload fell from 146.8 to 91.5 MiB in both comparisons. All five scenarios submitted fewer vertices. Time measurements include scheduling and garbage collection noise. Downtown was slower in the first comparison and faster on repeat. Cold loads remain uneven. The first final Zephyr run included a 53.15 ms spike despite lower median and p95. A preliminary 10 run before the timetable shortcut corrections also showed variable first-frame cost on the Zephyr (156 ms vs 145 ms). The QA file includes all three 10 runs. These results exclude actual GPU execution, browser layout and display timing. Buffer payload is not total process or graphics memory.

## Release review

This is a private integration build. Retain the 09 archive for comparison. Repeated tests on a physical phone, integrated laptop and gaming PC with both Babylon and offline WebGL remain open. Include long rides, rapid camera turns, cold district jumps, memory pressure, lamp and shadow checks and background/resume. A phone-sized browser is only a layout check. The large single-file package can take several seconds to initialize.

No automated sample establishes swept clearance between positions, overhead clearance, correct elevation at every crossing, passenger access from every street, or a full historical reconstruction. The [09 limitations](expansion-09.md) on terrain, props and estimated parcels still apply. The automated inventory includes estimated services. Each route still needs an end-to-end human ride and a review against primary evidence before a public release decision. No merge or deployment is part of this build.
