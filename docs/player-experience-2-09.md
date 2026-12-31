# Dallas 1947 · Player Experience 2.0 — 09

December 30, 2026 · [Previous prototype](player-experience-2-08.md) at `2e2f2b5` on `feature/player-experience-2`. Fetched main at `6af13cd` is already an ancestor. Private review only.

## Try it

- Open **Places** from the game menu or the in-game map. Choose a shortcut, or search for Skillern’s. During play, the card previews a place without leaving the street or the current ride. **Visit now** moves there. **Set destination** keeps your current position. Title-screen shortcuts still take you straight to their starting points.
- Choose **Show map**, pan, and use **Center on place** to come back. **M** switches the map outside a form field. Open **Departures near this place** to preview a scheduled departure at a nearby stop. **Back** returns to the card and then the results. The current ride and explicit pause remain independent of browsing.
- On compact screens use the double chevron in the header, or swipe the header up, to enlarge a live panel. Press it again or swipe down to restore the split view. Keyboard users can Tab to the button and press Enter or Space. With the map paired, the same map remains mounted behind the enlarged panel. The browser's safe areas and manual cutout clearances still apply. Desktop panels keep the usual drag and dock controls.

## Integration and limits

[Places](../src/places.ts) uses the existing 211-entry place index. The [walking shortcuts](../src/navigation.ts) reuse the original starting views, including the Ervay and Akard camera poses. All five Downtown and 17 More places shortcuts can be previewed while playing. The [companion map](../atlas/play-map.js) receives the chosen name and point. It measures its drawing surface before centering the preview. The map's own street and feature search remains available. Title previews and windows below the paired-layout threshold keep the existing embedded map controls. The companion layout needs 310 × 550 or 640 × 300 usable CSS pixels on compact screens.

The card's direction and imperial distance are straight-line measurements from the current player or vehicle, refreshed each simulated second. The departures disclosure uses the existing game service plans, with up to four calls at the closest eligible stop per direction within 1,320 ft of the chosen place during the next hour. It refreshes on opening and on game-minute changes. The list shows departures from that area. It does not plan a journey to the place. Walking paths, service data, surveyed architecture, the standalone Atlas and the [historical coverage record](expansion-coverage.md) are unchanged.

[Panel sizing](../src/windows.ts) keeps the same controls and selection in memory. Expansion is local to the open panel session. It ends on dismissal or when desktop controls become available. The expanded view keeps Tab within the panel and removes the background map from focus. No change to simulation speed, pause state, or saved camera preferences.

## Verification

[Automated QA](player-experience-2-09-qa.txt) uses generated scripts with simulated graphics and browser surfaces. The [cross-frame test](../tests/game-navigation.cjs) checks Places from the map, the selected point, nearby departures, the place-to-timetable return path, 22 shortcut previews without moving, panel expansion, restoration and rotation. The [gameplay harness](../tests/standalone.cjs) now checks that the St. Paul, Ervay and Akard cards wait for Visit now before testing the same locations. The title launch test still expects direct entry. [Desktop and touch flows](../tests/player-flows.cjs) cover all 211 place and 81 service cards in both profiles.

**Same-tab review** · Continued 22 Beckley via Lakewood. The bus progressed from Marsalis & Comal toward Sixth & Marsalis while the menu was open. Paused manually. The first place preview exposed an interrupted map transition when the embedded map header changed height. After correcting it, opened Skillern’s and confirmed the marker at Commerce & Record on first open without recentering. At 320 × 568 used Enter to enlarge the panel, opened the nearby list and selected the 6:11 PM Seventh departure. At 844 × 390 used Space to restore the paired view. Back restored the departure list and focus, then the Skillerns search and selected result. Also inspected 390 × 844. At 1200 × 860 the place panel occupied x 12–416 and the map x 706–1188, with no horizontal overflow. Restored the normal review viewport. Left the game paused at 5:59:49 PM on the bus, with Skillern’s and departures open. No browser console errors observed.

These were browser viewport and keyboard checks. Physical touch gestures, the on-screen keyboard, assistive technology, device cutouts and frame rates have not been verified on hardware.

## Light archive

The game index, distribution and existing rolling file match at 76,014,388 bytes, SHA-256 `0d9cc65093911d61316c970c4653609f542c5d82c9699a455a8e668a6e7352c6`. The generated Roadmap snapshot changed only its revision identifier. Git retains the cumulative source, tests and generated pages. Private catalog only. No separate ZIP, upload, merge or publication.
