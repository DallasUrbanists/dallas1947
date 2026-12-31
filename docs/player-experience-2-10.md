# Dallas 1947 · Player Experience 2.0 — 10

December 30, 2026 · [Previous prototype](player-experience-2-09.md) at `3481db6` on `feature/player-experience-2`. Main through `6af13cd` is already included. Private review only.

## Try it

- During play, open **Transit**. Search for Belmont and select **1 Belmont**. Choose **6 Myrtle** and a departure. Switch to **Places**, search for Skillern’s and open the card. Try **Nearby** and return to **Routes**. The timetable keeps your direction, stop, service day and trip. **Back** takes you to the Belmont results.
- Choose **Map**. Use Nearby, Routes and Places on the map to switch between the same panels. Choose the selected section again to return to its list. On a compact screen, expand the panel with the double chevron. Choose **Map** to reveal the map and the panel together again.
- On board, use the journey strip to check the current ride while browsing another route. Travel browsing leaves the clock and current ride running unless you pause. Closing the browsing session clears the remembered tabs.

## Integration

This pass focuses on connecting the travel controls from 08 and 09 and reducing work behind compact panels. The [navigation code](../src/navigation.ts) saves a short history per section. It retains a common starting menu or journey, restores the selected trip and mini-map route, reopens a place’s departure list and rebuilds Nearby from the current position. [Map handling](../src/windows.ts) uses the same switching logic. The panel’s navigation row disappears when the paired map shows its own controls. Title-screen starting points, standalone Atlas workflows and the [historical coverage record](expansion-coverage.md) remain separate. No transport or historical source data changed.

The [game loop](../src/play.ts) skips ordinary 3D draws behind an expanded panel or a compact map and panel that fill the usable area. It still advances the camera, movement, boundary warnings, simulation, live panels, saves, audio and onboard information. Floating windows and split views with a visible street continue to draw. [Map updates](../src/simulation.ts) skip periodic vehicle projections behind the enlarged panel and send fresh positions when the panel shrinks. Explicit refreshes remain available.

## Verification

[Automated checks](player-experience-2-10-qa.txt) · The build and 23 grouped test commands passed across the completed runs. The first clock test needed its browser dialog stub moved before the new compact checks. After that adjustment the clock advanced by 0.9 seconds over three covered ticks with no ordinary 3D draws, followed by a draw on reveal. The [cross-frame test](../tests/game-navigation.cjs) uses the packaged game and map with simulated browser surfaces. It checks 143 direction selections, restores the Myrtle ticket and the open Skillern’s departures, and checks that repeated switching never extends the Back trail. The [clock test](../tests/simulation.cjs) counts calls at the renderer boundary, checks map updates on reveal and includes the Denison departure warning and safe return on all four calendars.

**In the existing review tab** · Continued the saved 22 Beckley via Lakewood bus. Opened Transit, searched for Belmont, reversed to Myrtle, then switched to Places, Skillern’s, Nearby and Routes. At 320 × 568 the four travel buttons fit in one row. The timetable restored Matilda at Mockingbird, Typical day, 6:15 PM. The expanded timetable showed the doors open at Sixth & Marsalis at 6:00:47 PM. The paired map showed the bus continuing toward Sixth & Starr. At 844 × 390, Places restored the Skillern’s marker and the card beside the map. Paused at 6:01:27 PM and returned to the same Myrtle trip. Restored the normal viewport. At 1200 × 860 the timetable and map windows had no horizontal overflow. Closing the map restored a single 44 px tall row. Enter on Routes returned to the Belmont search with its selected result focused. Space restored the place card and Back focused the original search result. At 390 × 844, Enter expanded the paired sheet. Switching to Routes and pressing Map restored the split with the same Belmont filter. Left the game paused at Sixth & Starr with Skillern’s selected and the 6 Myrtle timetable available under Routes. No console errors observed.

Browser viewport checks do not establish hardware performance, physical touch behavior, on-screen keyboard layout or cutout clearance on a particular phone. No frame-rate claim. The smallest screens below the paired layout threshold retain the prior full-map fallback.

## Local archive

Updated the existing `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html` in place. The rolling file, `index.html` and `dist/index.html` match at 76,016,599 bytes with SHA-256 `3bb46821a12920c1409b5e049871a06bafdcdd419766511966914b56ffbcb57a`. The feature commit, these notes, test log and private catalog entry serve as the lightweight archive. No additional game ZIP, upload, merge or publication.
