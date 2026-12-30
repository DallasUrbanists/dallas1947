# Player Experience 03 · Heads-up display and contextual actions

Private cumulative review, December 30, 2026. This build follows [Player Experience 02](player-experience-02.md) and the Camera transition in `5b6747c` on `feature/player-experience`. It includes the two-section walking chooser, Expansion 11, and the Atlas 88 Burlington–Rock Island integration from main through `894a1b6`. The [81-card route coverage](expansion-coverage.md), research register, municipal geometry and service data are unchanged.

## Try it

1. Start at Main & Akard. Compare the stop sign with the badge, then choose **See local departures**. Resume and select the clock to open Day & time.
2. From **Start exploring → Suggested journeys**, take the Downtown streetcar ride. Choose **Sit by the window** and **Step off** while the doors are open. Board again and use the progress strip to inspect the current journey. Check the same ride in first person at the next stop.
3. Try **Shopping on Main Street**. Change windows, leave the display, then choose **View the clock**. Return to the sidewalk. At the Adolphus and Magnolia walking start, choose **View Pegasus**.
4. Select **North toward Denison**. The city-limit warning names the return stop. Check it in portrait and landscape with Touch selected.
5. Set a destination in the game map. Use the gold destination line to return to the game map. Close it to resume.

## Design decisions and integration

- The location card uses a named street, stop, district or landmark. The walking HUD reads the actual nearby service and its calendar. Five minutes is the presentation threshold for local arrivals. Longer waits use clock time and flag tomorrow where applicable. The Downtown Seventh shuttle keeps its dedicated schedule. No vehicle or timetable changes.
- The clock opens Day & time. Heading stays visible at phone widths. The destination opens the game map. The journey strip uses the existing current-journey handler, including existing carrier-specific detail pages. Dedicated Atlas browsing remains available from the title. This pass does not redesign route pamphlets or map widgets.
- Camera, Map and Menu share a toolbar. The selected perspective is announced in the camera button name. Mouse look appears in desktop first person. Fullscreen is available in Settings on narrow screens where supported. At widths below 390 pixels toolbar icons retain accessible names and drop captions. The gyroscope control handles permission requests in place.
- The bottom row presents the current action plus an applicable landmark or alighting action. Step off is limited to open doors. The existing first-person E action takes precedence when it already offers alighting. X remains available. A stale tap cannot invoke a new prompt after a departure. Touch hides keyboard hints. Door and blink transitions suppress action buttons. Shortcuts continue to work alongside the contextual controls.
- New display logic lives in `src/hud.ts` and uses the existing action resolver and simulation. The shared landmark module is also embedded in the generated standalone Atlas. Its changed line removes the desktop-only Pegasus hint. No new save fields, dependencies or historical claims.

## Verification

### Browser

The in-app browser used a separate loopback origin to protect the existing review save. Checked Main & Akard, line 31, Day & time, loading noon and local departures. The first pass exposed an overnight wait in hundreds of minutes and a profile switch overwriting Step off. Both were corrected. A simulated permission check then caught a mismatch between the Controls page and the HUD. The gyroscope toggle now has a stable name and a separate permission description.

On the rebuilt game, verified the saved journey summary after reload. At 390 × 844 with the touch profile, rode Seventh, sat down, stepped off, reboarded and opened the selected stop from Journey. Checked Neiman-Marcus window navigation and exit. At 844 × 390 checked the two sidewalk actions, the Mercantile clock and return, and the Denison warning naming Vickery. Also checked the warning at 320 × 568. The browser reported no console errors in this pass.

After the gyroscope description fix, continued at Vickery, checked the permission description after returning from Controls, switched the movement pad to the left, boarded Belmont at Myrtle at Lawrence at 375 × 667, sat down and opened its 60-stop journey. Verified View Pegasus and Return to the street at Commerce & Akard, plus the 6:19 AM arrival display for line 31 after midnight at Main & Akard. No hardware permission was requested during these browser checks.

### Automated checks

See the [QA log](player-experience-03-qa.txt). Run `npm test` for the cumulative suite and `node tests/standalone.cjs --hud` for focused touch and neighborhood coverage. The packaged game runs in a simulated DOM with a recording WebGL interface. The focused check covers both Belmont and Myrtle, changed prompts during a press, boarding, sitting, alighting and 18 neighborhood starts. The full suite includes the clock, destination map, stop display, first-person exit, closed doors, store, landmarks, gyroscope permission, graphics and settings regressions.

### Limits

Browser checks used viewport resizing and the touch profile. Real phone sensors, physical multitouch, screen readers, platform-specific fullscreen behavior and frame rates remain unverified. The existing historical and clearance limitations in [Expansion 11](expansion-11.md) still apply.

## Archive

The feature commit is the source and integration record. The local playable is `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_03.html`. The private Library receives the small catalog addendum only. No source ZIP or Drive transfer. No merge or publication.

The 74,846,482-byte playable matched both the repository index and the distribution copy. SHA-256 is `c1de1c188754a2aee9d63005d6315e3f333a71c13a91c274c94766ca555e7877`. A byte comparison confirmed the generated standalone Atlas changed only by the shorter skyline hint in its shared landmark code.
