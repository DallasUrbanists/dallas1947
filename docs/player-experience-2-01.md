# Dallas 1947 · Player Experience 2.0 — 01

Local prototype, December 30, 2026. The branch `feature/player-experience-2` starts at `6af13cd7b7fee2b28d700961f5a419deb92406cb`, including [the preceding volume](player-experience-11.md), the keyboard contrast fixes and Atlas phases 07–09. Historical evidence, geometry and [route coverage](expansion-coverage.md) are unchanged.

## Review

1. Continue a ride or use Transit → 1 Belmont → Meet at stop. Board the car and open the game menu. Watch the seconds advance.
2. Use − and + to change the rate. Select the multiplier to return to 1×. Open Settings and Camera, then choose Close. The car keeps traveling.
3. Press Z or use Pause. Open the map, choose a service, and go Back. Closing an interface preserves the pause and speed. Choose Play to continue. The map clock itself is a pause button.
4. Press N on a scheduled ride. Watch the next stop and the door action change. The [ and ] keys change speed outside text entry. The original P shortcut still toggles frame statistics.

## Implementation

The simulation has seven rates from 0.25× to 16×. A new session starts running at 1×. Manual pause holds the clock and player locomotion. Camera input, menu handling and transition timing use real time. Explicit choices such as loading a different day or meeting a departure can still move the player and set a new time. The calendar picker retains its draft while the clock advances. The title slideshow has its own pause button.

The visible game continues updating vehicles, riders, traffic, lighting, audio and autosaves while browsing. The full map suppresses covered 3D draws. A small message containing current positions and clock state updates the embedded map at most four times per second during ordinary playback, with immediate updates on time commands. Route geometry, timetables and search data travel on initial synchronization. Live messages leave the map camera and active selection alone. The standalone Atlas receives no new game controls.

The clock bar appears inside in-game panels. The HUD retains a compact time control during pause and nonstandard rates even when Location and clock is disabled. Normal speed when walking is enabled by default under Settings → Controls. Walking ends fast-forward, while slow motion stays selected. This prototype leaves the player's original walking and running rates intact.

Scheduled rides advance in steps of at most one simulated second. Fast-forward returns to normal near a municipal exit. The warning is present in the HUD, panel or map. The boundary transition dismisses open interfaces before placing the rider back inside Dallas. A closed door invalidates Step off here. Seat actions use the stable vehicle key because each simulation tick generates fresh vehicle objects.

## Validation

The [test log](player-experience-2-01-qa.txt) records the packaged game checks. The new tests in `tests/simulation.cjs` use the recording renderer and a controlled clock. They exercise all seven rates, nested menus, midnight, a calendar draft, walking, a scheduled car, stale door actions, terminal and shuttle pages, and the Denison crossing on all four service days. The embedded map harness also checks time commands and preservation of an open directory.

In the in-app browser, the initial production tab encountered a loopback timeout. Browser navigation from its generated error page was blocked. One replacement in-app tab served the rolling game on loopback port 19473 for the rest of the review.

- On the first build, a Seventh streetcar kept moving through Settings. Pause held 4:14:25 PM across Camera, Close and Map. The map resumed at 4× and accelerated to 8×. A saved preference that hid the clock also hid the pause indicator. After correction, the compact control appeared during pause and at 16× at 320 × 568.
- On Belmont at 4×, Journey changed from open doors at Myrtle at Lawrence to the next stop at Myrtle & Southland. Step off here disappeared in transit. Pausing on the selected route map and going Back retained 4:24:38 PM and the new stop's open doors. Sitting worked after returning.
- With the final HTML, Continue restored the seated Belmont ride. Z paused it. Two presses of ] selected 4×. Settings and the Touch profile worked while traveling. At 390 × 844, the map showed 0.25×, then accelerated through 16×. Nearby results changed from Myrtle & Southland to Myrtle & Carpenter. The Union Terminal board clock advanced from 4:26 to 4:28 PM. No browser error entries appeared during these checks. Restored Auto input and normal viewport dimensions. The local tab is paused aboard Belmont at 1×.

## Limits and follow-up

- Menus still take input focus. Walking and simultaneous camera input through open panels belong to 02. Movable panels, cutout calibration, route workflow consolidation and the mini-map remain later work.
- Speed is a requested simulation rate. Low frame rates can make brief boarding windows hard to use at 16×. Pause or slow down to board. The clock does not fast-forward through hidden-tab time. The graphics benchmark, loading and boundary blink retain dedicated timing.
- Nearby lists refresh on the game-minute boundary. Selected timetables retain the chosen trip and identify past departures. Legacy schematic maps remain separate from the live gameplay map. The panel clock can scroll out of view on short displays.
- The recording renderer and resized browser checks establish behavior. Physical multitouch, fullscreen camera cutouts, audio quality, frame-rate targets and every trip at each rate remain unverified.

## Light archive

The rolling file for this volume is `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html`. Keep this name and replace its contents on later prototypes. Volume one's rolling HTML remains intact. The review file, generated index and distribution HTML each contain 75,924,597 bytes with SHA-256 `9161fde7a4e72b38d3b30fe8a6e4e6186c114dac1ec3d9838e05e41d5b1bf990`. Git holds the source, tests and playable snapshot. Keep the private catalog addendum alongside the preceding volume. No additional ZIP, Drive upload or production release.
