# Player Experience 04 · In-game map and transit navigation

Private review, December 30, 2026. This build continues [Player Experience 03](player-experience-03.md) at `68a7622` on `feature/player-experience`. It retains the camera transition, controls, contextual actions, Expansion 11 and Atlas 88 through main `894a1b6`. The [81-card route inventory](expansion-coverage.md), schedules, geography and research register have no revisions in this pass.

## Try it

1. On foot, press **N** or open **Map and transit → Nearby**. Select a departure and return to the list with **Back**.
2. Open **Routes → 1 Belmont**. Change direction to 6 Myrtle, pick Saturday and inspect a departure. Use **Show stop** or **Fit route**. Set a destination and resume. The HUD should show distance and bearing. Select it to reopen the map and clear the pin.
3. Search for Commerce & Ervay. Select a platform and choose a service. Check the boarding stop before selecting **Meet at stop**. This action changes the game time and your location. Browsing alone leaves the game paused.
4. Aboard a scheduled service, select the journey strip to check the current trip. Resume to keep riding. The Downtown Seventh demonstration retains its original journey controls.
5. Try **Places → Fair Park**, the walking chooser, and Back. The separate Atlas remains accessible from the title for research and route pamphlets.

## Implementation and limits

- `src/game-map.ts` supplies the embedded map with the simulation's service keys, pairing, per-day starts, stop times and eligible boarding positions. The game validates trip, day, platform and action before starting travel. Local, interurban, coach and railroad actions reuse the existing simulation. No new saved fields.
- `atlas/play-map.js` and `atlas/play-map.css` use the existing geographic index, camera and layers. Stop, service and live marker selection lead to the game timetable. The history keeps the previous search, filter, map framing, focus and scroll position. Cartographic offsets remain optional and separate from physical platforms. The standalone Atlas and internal Roadmap keep their respective interfaces.
- Nearby uses straight-line distance to the closest eligible platform for each direction. It lists up to 20 services within a mile or the closest five when none qualify. Times are scheduled. The map does not compute walking paths, predict delays or plan transfers. Eligibility and historical uncertainty follow the existing simulation and [Expansion 11 review](expansion-11.md).

## Verification

### Interactive browser checks

Across builds in the same in-app browser tab, inspected nearby Oak Lawn and Harwood departures at Commerce & Ervay, a filtered railroad list and the Texas Zephyr, Denison, the title ride chooser, Belmont and Myrtle timetables, and the separate Atlas route catalog. Changing the preview day to Saturday and pinning Matilda at Mockingbird returned to Sunday at 6:31 PM with a 4.26 mi NE destination. Reopened from the HUD and cleared the pin. Checked Fair Park and the nested walking chooser. Corrected route naming, map framing and narrow layout during review.

On the final build, checked Belmont in portrait, layers including offsets and transit focus, search, a shared platform, 13 Record and Back in landscape. Restored the original viewport and left the Sunday Belmont timetable open. No console errors observed. The 390 × 844 and 844 × 390 checks use browser resizing. Physical phone controls, assistive technology and frame rates remain unverified. For this pass, trip launches and on-board state restoration were checked in simulation to preserve the existing browser save.

### Automated checks

Run `npm test` with Node 24.22.1. The [QA log](player-experience-04-qa.txt) includes the build, Roadmap, building and landmark checks, packaged game, navigation, expansion inventory, Atlas and timetable checks. The standalone network harness now includes the map module exactly as the build does. It checks all 81 route cards at 390 and 1366 pixels in a simulated environment.

The focused `node tests/standalone.cjs --map-nav` pairs the packaged parent and frame scripts in a simulated DOM with a recording renderer. It checks 81 services, 143 directions and four selectable days, including Typical day. All 572 direction/day combinations had trips, with 13,944 selectable trip entries. This counts game selections separately from the research inventory's calendar and repeat counts. It checks finite stop times, trip requests, paired directions, invalid selections, history, 18 places, pinning and resume. Sample launches cover lines 1, 6 and 23, Denison, a coach and a passenger train. Physical clearance and end-to-end ride certification are outside these functional checks.

## Rolling review file

Keep updating `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_03.html` in place. The filename preserves the existing tab and URL. Reload that same tab for future review builds. The feature commit records the exact source, generated pages and verification results. The previous playable is available as `index.html` at `68a7622`. Send only the small catalog addendum to the private Library. No separate ZIP, Drive transfer, merge or publication.

The review file matches `index.html` and `dist/index.html` at 74,871,739 bytes. SHA-256 is `552075fef7d1d051ede91d88657093d40561f6d7d06ccebe9e08fac2792bb230`.
