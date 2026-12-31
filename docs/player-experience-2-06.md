# Dallas 1947 · Player Experience 2.0 — 06

December 30, 2026 · Private local continuation of [05](player-experience-2-05.md) at `bbcf47a` on `feature/player-experience-2`. Verified `origin/main` at `6af13cd` in the branch history. No merge, push or deployment.

## Review

Press **I**, choose **Mini-map** under Map in the game menu, or use the compass beside Map on wider screens. The default is off. In **Settings → Heads-up display**, enable the mini-map to choose north or heading up, three sizes, three zoom levels, a preferred corner, transit detail and opacity. Reset display includes these settings. The mini-map respects automatic HUD hiding, HUD opacity and manual pause.

Open a timetable to highlight that service. The occupied vehicle takes precedence on a ride. The blue arrow indicates the pedestrian, the shaded fan shows the direction of view and the gold arrow shows travel aboard a vehicle. Green lines and dots show service and stop geometry. The gold stop marker points to the upcoming platform when available. Set a destination for a red diamond or an edge pointer. With Location and clock off, a compact strip shows destination and distance. Tap the mini-map to expand around the player with Follow active. The full map remains north up. Close to return. Clear the destination in the full map or clear the selected service from the mini-map settings.

## Integration and limits

- [Game renderer](../src/mini-map.ts) uses the existing street index, terrain, seven municipal rings, service geometry and stop data. A north-up canvas with a surrounding margin is reused across nearby movement and turns. The overlay checks for changes at most once per 32 ms. No additional 3D view, Atlas initialization, tile requests or external dependencies are needed to display it.
- The [map guide](../src/map-guide.js) sends the timetable selection to the [parent](../src/controls.ts) for the game only. The parent checks the frame and plan key. The [directory](../src/transit.ts) shares that selection. Expansion passes the scale and service key, using the live position and pin. The map still uses 05's shared surface. A first full-map opening still initializes the embedded map.
- Routes use physical alignments, including both arms of scheduled through services. The independent Seventh shuttle and Union Terminal demonstration use their own game tracks. Only directory services have a corresponding route selection in the full map. Selected service and pin are session state. Display preferences persist. No research, schedule or city geometry changes.
- The strip uses straight-line imperial distance. There is no street-by-street routing. Street labels, full timetables and the wider fleet stay in the full map. On crowded screens a preferred corner can shift, the map can shrink, or it can hide if no safe area remains. It yields to menus, map windows, special views and boundary transitions.

## Regression record

**Automated** · All 24 project steps passed in grouped runs on Node 24.22.1. [Full output](player-experience-2-06-qa.txt). The [game navigation checks](../tests/game-navigation.cjs) run the packaged game and embedded map with a mock DOM and drawing context. They cover the off default, no frame initialization on toggle, reuse on rotation, projected bearings, narrow-screen clearance, all 143 service direction bounds, selected service messages, destination distance, map follow and return. They exercise riding 1, 6, 23, the Seventh shuttle and Denison, and check the Union Terminal track. The initial heading assertion used strict floating point equality and was corrected to a small numeric tolerance.

**Interactive** · The same in-app tab ran the rolling build at 1093 × 1021 and with touch controls at 390 × 844, 320 × 568 and 844 × 390 during development. Checked heading up, large, wide, all services, bottom right and 85% opacity, then restored defaults. In landscape, automatic avoidance moved the map away from the joystick. A compact portrait check led to a center clearance cap. At 320 pixels on the final build the square was 124 pixels wide. Long stop names truncate visually with the distance retained and full name in the accessible label.

From Deep Ellum, opened the map, chose Nearby → 23 Lakewood → Set destination, returned to the mini-map and expanded it again. Observed Follow active, the highlighted service and Gaston & Oak at 169 ft. Verified the I shortcut and that walking resumed the paused simulation in this profile. The strip changed from 169 ft to 173 ft and back. Restored Auto input and normal viewport. Left the game paused with the mini-map on in the review profile. No browser errors reported during these checks. No physical mobile device, full ride in the browser or FPS benchmark was used for 06.

## Artifact

The local rolling file `Dallas_1947_Player_Experience_2.0.html`, game index and distribution index match at 75,980,197 bytes, SHA-256 `bc91c86650bcf3765703269f2c5b096ca6142934acc076fdb85981da3b6f4823`. The final packaging pass removed nine trailing spaces from the generated script. The output diff was otherwise empty. Git retains the cumulative source, standalone game and Atlas. Private catalog only, with no per-build ZIP or upload.
