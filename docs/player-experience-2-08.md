# Dallas 1947 · Player Experience 2.0 — 08

December 30, 2026 · [Previous prototype](player-experience-2-07.md) including the Current journey follow-up at `0eee129` on `feature/player-experience-2`. Fetched main at `6af13cd` is already an ancestor. Private review only.

## Try the shared transit panel

- During play, open Transit from the game menu or choose Routes on the map. Search for Belmont and open 1 Belmont. Choose the return direction, 6 Myrtle, and change the stop, day or departure.
- Use **Show map** or **M** outside a field. **Show stop** centers the selected boarding location. **Fit route** returns to the line. Close the map to keep the timetable over the street. Back restores the filtered list.
- Choose **Nearby** on the map or press **N** on foot. Both use the same eight nearest scheduled departures within a mile in the next hour. Select a departure to browse its timetable. Set a destination to walk there. Meet at stop changes your location and time.
- On a scheduled ride, open **Current journey → Route map**. The timetable follows the occupied service, day and trip at opening. Browsing a different service leaves the ride, reminders and simulation controls intact. A manual pause stays in effect.

## Implementation

[Window layout](../src/windows.ts) and [game navigation](../src/controls.ts) pair the existing game-owned [directory and timetable](../src/transit.ts) with the existing embedded map. A selection from the map sends a service key and stop to the game, which validates the request. The panel sends the selected line and stop back for [map rendering](../atlas/play-map.js). Changes to a trip or day alone keep the map camera in place. The map has no second clock or journey strip while paired. The independent Atlas, historical data, model confidence and [coverage](expansion-coverage.md) are unchanged.

[Nearby](../src/nearby.ts) uses the same scheduled calls in both entry paths and updates on minute changes or about 100 ft of movement. It shows distance to the closest eligible stop per direction. It does not promise enough walking time to catch a departure. The journey connection list still adds a walking allowance.

Large screens support two movable panels. With compact safe areas, the map occupies the top 44% in a stacked layout or the left 51% in landscape. Closing the compact transit panel restores a full map. Closing the map keeps the transit panel live. Compact pairing needs 310 × 550 or 640 × 300 usable CSS pixels. Smaller windows and title previews retain the embedded timetable. A compact pair devotes the available area to map and controls while the simulation continues. The live street remains visible on larger screens and whenever the paired map is closed.

## Verification

[QA output](player-experience-2-08-qa.txt) records the grouped build and regression work. The [navigation harness](../tests/game-navigation.cjs) pairs the generated iframe script with the game using simulated browser and drawing surfaces. It checks both directions of communication, all 143 route directions, invalid requests, query restoration, a stop and departure across layout changes, and real launch callbacks on representative streetcar, bus, interurban, coach and railroad services. The embedded fallback has separate checks. The [flow harness](../tests/player-flows.cjs) exercises 81 service cards and 211 place cards per input profile. [Live simulation](../tests/simulation.cjs) covers movement and explicit pause with the timetable and map open.

In the existing in-app tab, resumed 22 Beckley via Lakewood and opened Routes from the map. Watched the bus reach Marsalis & Colorado with filtered results on screen. Paused manually. Checked 1 Belmont, 6 Myrtle, route fit, selected stop and the compact layouts. The first small-screen pass revealed a sticky journey strip covering controls while scrolling. It now scrolls with the list in short paired views. After that correction, opened Route map from Current journey at Marsalis & Comal, checked Nearby, closed only the map and reopened it with the selected departure, and tested the direction change. Checked the desktop layout plus 320 × 568, 390 × 844 and 844 × 390 browser viewports. No physical phone, audio, performance target or live ride on every service was tested.

The initial standalone Atlas run exposed an unnecessary game-only cleanup on scene setup. The final package limits that cleanup to previously paired views. In that build, the same tab kept route 22 paused at 5:59:18 PM while browsing 1 Belmont. Selected the 6:15 PM trip, changed boarding to Myrtle & Pine and verified that 6:17 PM survived closing and reopening the map. The view was left there for review. No browser console errors observed.

## Light archive

The game index, distribution and existing rolling HTML match at 76,007,053 bytes, SHA-256 `210c407934b11d5905135b4b0898247e3c85aaa98318ea2cc06e1eec08665549`. Git retains the source and generated pages. Private catalog only. No separate ZIP, upload, merge or publication.
