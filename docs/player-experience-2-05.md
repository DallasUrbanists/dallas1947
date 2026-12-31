# Dallas 1947 · Player Experience 2.0 — 05

December 30, 2026. Local continuation of [04](player-experience-2-04.md) at `8d1a139` on `feature/player-experience-2`. Direct checks of DallasUrbanists/dallas1947 before and after implementation found main at `6af13cd7b7fee2b28d700961f5a419deb92406cb`, already an ancestor. The changes at `31f1c40` and Atlas 88 integration at `743f930` are included. No changes to historical source geometry, passenger schedules, [route coverage](expansion-coverage.md) or 3D world simulation.

## Review

Open the map with M. Pan, zoom, return to Follow me, then walk with WASD or use the compact Split layout. Try Layers → Offset transit routes and Routes → 1 Belmont → 6 Myrtle. Use Window on desktop to follow a ride alongside the street. The game uses its historical water, parks and other geographic layers. The standalone Atlas retains modern comparison and attribution.

## Rendering

The shared [map surface](../roadmap/map-surface.js) discards distant transit segments before curve sampling. Its padded window retains neighboring segments and accounts for the distance used by the smoothing kernel. The same path and translation draw each visible stroke and its selection target. Each service keeps one window keyed by scale, viewport, offsets, smoothing, rounding and source identity. Zoom, layer changes, travel and viewport shifts beyond the margin refresh the geometry. The shared renderer still supports Roadmap's separate test paths.

The [game map controller](../atlas/app.js) defers modern-map initialization until the frame knows its purpose, skips it in gameplay and removes an earlier Atlas instance when changing experiences. During a short pan or zoom, existing street geometry and labels transform together, with 96 CSS pixels of extra coverage. The final frame updates scale-dependent geometry and labels. Live symbols use screen coordinates independently. Follow interpolates the displayed position over 240 ms between game pulses. Pause, reduced motion, large jumps and player navigation avoid that interpolation.

The original zoom interpolation, turn normalization and screen-distance sampler remain in place. At zoom 12, 16 and 20, corner radii are 0, 5 and 40 pixels respectively. Smoothing weights are 1, 0.1 and 0.1. An initial clipping test exposed a two-point bypass on long crossings. Keeping one more neighbor on either side restored the original curves.

## Same-tab timing

The optional [loopback timing script](../tests/map-timing.cjs) serves in-memory copies of the same game containing either the 04 or 05 map. Run `node tests/map-timing.cjs` from the project, open the printed addresses in sequence, enter at Main & Akard and open M. The overlay exists only on the temporary server. Follow is disengaged during scripted movement to avoid a competing recenter. The live simulation continues.

Both runs used the same in-app tab, 1093 × 907 map, 81 enabled route records, fixed-scale horizontal pans and zoom from 0.64 to 1.088 pixels per foot. Values are medians over the last 14 of 18 frames in each pass. Times are milliseconds. Work measures synchronous map JavaScript and DOM updates. Interval includes time between animation callbacks.

| Operation | 04 work | 05 work | 04 interval | 05 interval | 05 reused frames |
|---|---:|---:|---:|---:|---:|
| Pan, forced redraw | 598.3 | 24.8 | 633.7 | 52.3 | 0 |
| Zoom, forced redraw | 610.0 | 30.5 | 636.9 | 48.8 | 0 |
| Pan, motion | 595.0 | 0.6 | 646.7 | 16.3 | 13 |
| Zoom, motion | 632.2 | 0.5 | 679.4 | 19.3 | 12 |
| Pan, repeat redraw | 573.7 | 27.0 | 603.3 | 52.0 | 0 |
| Zoom, repeat redraw | 478.4 | 28.4 | 497.8 | 41.7 | 0 |

The first pan ended at 3,173,065 SVG path characters on 04 and 356,721 on 05. Zoom ended at 3,835,637 and 113,022. The engine existed in 04 and was absent in 05. The control run was slower than in the earlier investigation. Hardware load and browser scheduling varied. These are local measurements, without a sustained frame rate guarantee. Large jumps, very wide views and final redraws can still exceed a frame budget.

## Verification and integration

All 24 project steps passed in groups on Node 24.22.1. The [QA log](player-experience-2-05-qa.txt) includes the subsequent follow test rerun. [Curve checks](../tests/atlas-network.cjs) compare against the untrimmed Atlas sampler at zoom 12, 14.5, 16, 18.25 and 20, with offsets off and on. They matched 91,659 visible nonzero segments within 0.00001 CSS pixels, including 810 cache hits. All 81 services had matching visual and selectable geometry at phone and desktop widths. The simulated map also checked the midpoint of a follow movement, pause cancellation and reduced motion.

In the same in-app review tab, regular Atlas browsing created one map canvas. Returning to the game removed it. Desktop, 390 × 844 portrait and 844 × 390 landscape checks covered panning, zooming, Window, Split, walking resume, follow, layer controls, retained Belmont selection and the Myrtle timetable. A few browser reads timed out under parallel regression load. Repeating after those processes finished succeeded. The browser snapshot sometimes retained a previous accessible name after switching modes even when the DOM label and visible text were current. Screen readers and physical phones remain unverified. No browser console errors were observed. The tab remains on the rolling HTML with the Deep Ellum save, normal viewport, companion map and explicit pause.

The Atlas thread reserved the shared renderer for this work. A source-only patch in the private archive, `PE205-shared-map.patch`, passed `git apply --check` in the Atlas checkout at `05037b9`. It carries the shared surface and network tests. The website branch retains ownership of its controller and was left untouched. The patch was handed off for future integration. Regenerate embedded pages from source in any subsequent integration.

## Light archive

The rolling HTML at `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html`, generated index and distribution match at 75,964,335 bytes, SHA-256 `dce4df408179c054873eb749c4a3dcd31cd2f830a20c7a34c0737d6c80f7c275`. Local Git snapshot and private catalog only. No additional build HTML, ZIP, external upload, merge or publication.
