# Dallas 1947 · Player Experience 2.0 — 07

December 30, 2026 · [Previous prototype](player-experience-2-06.md) at `b8d0fc0` on `feature/player-experience-2`. Verified the fetched `origin/main` at `6af13cd` was already an ancestor. Private review only.

## Try it

Board a vehicle and press **N** or choose **Journey**. Select **Remind me at** and pick an upcoming stop. Check its connections or open a timetable. When enough time remains, **8× to my stop** accelerates the active ride. Choose **Return to 1×** to resume ordinary speed earlier. A manual pause stays in effect until you press Play.

The same reminder follows you into the map, menus and settings. Choose the strip to revisit Journey. When the selected doors open, choose **Step off** from the map or menu, or use the regular on-screen action in the street view. **Pause at my stop** and **Arrival sound** are opt-in preferences. Sound uses the existing game chime and respects mute. Choose **Off** in the stop list to cancel.

## Implementation and limits

- [Onboard controller](../src/onboard.ts) matches the occupied run and stop index, including repeated names. It uses the gameplay door and boundary times. The reminder belongs to the current ride and clears on departure from the chosen stop, alighting, a service change or a fresh load. It does not change service, hold a vehicle or move the player automatically. Selecting a destination on the map is independent.
- [Simulation](../src/simulation.ts) samples accelerated rides at intervals of at most one simulated second with a reminder or contextual speed active. The reminder brings accelerated travel back to 1× about 25 simulated seconds before arrival, or immediately when requested closer in. The departure shortcut slows with about four seconds left. The existing city-limit safeguard takes priority at 43 seconds. Contextual speed changes are available only when there is time to use them.
- [Connections](../src/passenger.ts) look up scheduled calls within 500 ft over the next hour at the chosen platform, or the current or next platform without a reminder. They allow five seconds to step off plus direct walking time at the configured walking speed. This is a lower bound. Crossings, access routes and missed connections remain possible. Off-city calls beyond the first exit are excluded from the reminder list.
- The [map](../shared/map.js) uses **N** for Journey on board and Nearby on foot. Its journey controls live in the parent game dialog. The independent Atlas has no game journey controls. No changes to historical geography, schedules, vehicles or the shared cartographic renderer.

## Regression evidence

**Automated** · [Grouped project output](player-experience-2-07-qa.txt). [Onboard](../tests/onboard.cjs) runs the packaged simulation with mock browser and graphics surfaces. It exercises a Belmont trip, the shuttle, Track 1, an inbound scheduled coach and train, and outbound Denison. Cases include automatic and manual pause, cancelling acceleration, arrival while browsing, a missed stop, a stale exit action, successful alighting from the map, departure timing and municipal slowdown. For the two long inbound services the test advances the clock to one second before arrival and then runs the live controller. [Passenger](../tests/passenger.cjs) checked the in-city boarding points and arrival windows of 1,670 reminder choices on 109 sampled rides, plus 81 connection returns. [Map navigation](../tests/game-navigation.cjs) exercises N and return across the parent and embedded scripts.

**Interactive** · The same in-app tab loaded the rolling HTML. On route 22 Beckley via Lakewood, selected Elm & Ervay, enabled Pause at my stop, ran at 8×, browsed the timetable and opened the map. The clock returned to 1× on approach and automatically paused at 5:47:24 PM with the doors open. Inspected Journey and restored the opt-in switch to off. Repeated with a future Elm & Akard reminder. Browsing 4 Highland Park at Main & Akard kept the reminder for 22. Checked sticky controls at the bottom of a timetable and corrected an inherited dark-red badge color. At the preceding stop, the selected stop now shows only its own countdown.

The final local file was checked at 1093 × 1021, 320 × 568 and 844 × 390. Also inspected a 390 × 844 portrait arrival during development. The corrected route number inherited cream text on green. Checked a paused split map, full-map return and manual playback in the street view. Left the normal viewport restored with the game paused about 32 seconds from Elm & Akard and the reminder enabled. No browser errors reported. Physical device testing, sound playback and an interactive ride on every vehicle type were outside this verification. No FPS claim.

## Archive

The game index, distribution and rolling `Dallas_1947_Player_Experience_2.0.html` match at 75,996,467 bytes, SHA-256 `b170124c464c3f085eb41d65635fcb07cb268e06d53d779a09a8134af71886c6`. Local Git history and the private catalog retain the record. No full-game ZIP, external upload, merge or publication.

## Current journey framing follow-up

Current journey shares Camera’s live panel and shifts the scene into the free space without shading or blur. The Seventh streetcar shares a screen with the line picker, so only its onboard view gets this treatment. Timetables and the on-foot directory keep their previous behavior.

The four targeted suites passed. In the same review tab, the 22 Beckley via Lakewood bus remained centered beside either desktop dock and the landscape panel, and above the portrait sheet. The original viewport was restored. These were browser viewport checks only.

The updated rolling file, game index and distribution match at 75,996,654 bytes, SHA-256 `184fd99163bd615a13f11a45b74162d965dd4e1670ca1b326a6d491eaad37d01`.
