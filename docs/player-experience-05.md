# Player Experience 05 · Unified transit directory, service selection and game-native timetables

Private cumulative review, December 30, 2026. Continues `a672a60` on `feature/player-experience`. [Sequence](player-experience.md) · [Route coverage](expansion-coverage.md) · [Automated checks](player-experience-05-qa.txt)

## Review

Start exploring → Ride transit or Game menu → Transit. Search for a line, place, stop or operator. Filter by family. Open a result to choose direction, service day, stop and time. Select a stop time to keep the trip while changing the boarding point. View on map opens the paused game map with the selection. Only a travel action changes the active trip.

## Integration

The shared search and time helpers in `src/service-list.ts` run in the game and the embedded map. `src/transit.ts` replaces the separate family pickers and immediate interurban launches with one list and a timetable. The map keeps its compact version, layer controls and broader regional filters. The directory carries its filter and query into Route map. Back restores the list and selection. All 81 services remain available. The historical station comparison listings and Downtown Seventh demonstration retain their special controls.

## Verification

- Automated with `npm test`. The simulated menu checks all five families, all 143 directions on four days and the last trip's stop times on each board. Of 572 boards, 380 last trips have overnight calls. The map checks all 13,944 trip entries for finite times. These counts include Typical day.
- Same in-app tab across builds. Checked Belmont ↔ Myrtle, search for Zephyr, a Texas Zephyr departure at 2 PM, an inbound Saturday Denison call at Vickery at 7:18 PM, and map return to the selected stop. Reviewed portrait and landscape sizes. Verified the final search and passenger railroad filter carrying into the map, Sam Houston Zephyr, Routes and Back. No browser console errors observed.
- The timetable uses scheduled times. Search considers stops on both directions, and results open the listed direction. The time preview does not predict delays. No physical phone or screen reader test.

## Archive

The rolling review HTML keeps the filename `Dallas_1947_Player_Experience_03.html` and matches both generated game files. 74880717 bytes. SHA-256 `f3d7049d01c06abfb03fd3db411de069654d7110daba770d002f40a47ba32016`. The feature commit preserves this build. No changes to historical confidence or the prior physical clearance limitations.
