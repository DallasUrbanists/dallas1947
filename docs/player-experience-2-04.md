# Dallas 1947 · Player Experience 2.0 — 04

December 30, 2026. Local continuation of [03](player-experience-2-03.md) at `edb09c7` on `feature/player-experience-2`. Fetched main at `6af13cd`. Historical data, schedules, model confidence and [route coverage](expansion-coverage.md) are unchanged.

## Review

- Open the game map with M. A normal opening follows the player. The blue arrow shows facing or travel direction. On foot the translucent sector shows where you are looking. Try backing up or moving sideways in third person.
- Hold WASD to move, adding Shift to run. A search or form field keeps its normal keyboard input. Arrow keys pan the focused map. Drag or pan to browse independently. Select **Follow me** to recenter. Zooming keeps follow enabled. The existing **Unpause when walking** setting applies here too.
- Choose a place and set a destination. The diamond shows straight-line distance and compass direction. Select it to revisit or clear the pin.
- Choose **Window** on a larger screen or **Split** on a phone. In Split, walk and drag the exposed scene to look. **Full** returns to the same map and service selection. The map clock still controls pause and speed.

## Integration

`src/windows.ts` keeps the map frame mounted across layout changes. Split uses the lower 54% of the usable height in portrait and the side opposite the movement control in landscape. It needs 310 × 550 usable CSS pixels for the stacked view or 540 × 300 for side by side. The full map remains available below those limits. The existing window takes priority where there is room. `src/ui.ts`, `src/frame.html` and `src/play.ts` frame the exposed street, keep it drawing and hide unrelated controls.

`src/controls.ts` accepts only walking keys from the open game map frame through the existing gameplay input path. Focus changes, blur, pause and closing the map can release movement. `src/expansion.ts` and `src/simulation.ts` send the look direction and destination with the player and vehicles. Changes while paused can refresh the display without advancing time.

`atlas/app.js` redraws just the live symbols when the map camera is stationary. Following can move the view once drift reaches a pixel. The shared map surface signals navigation and captures the vehicle selected at pointer down so an intervening update cannot silently pick a different service. Nearby listings refresh after movement or a minute change. Standalone Atlas and Roadmap retain separate entry points. No additional copy of the geography or transit inventory was introduced.

## Verification

The [automated log](player-experience-2-04-qa.txt) covers the build and the test commands in package order, run in groups. Node simulations exercise the embedded map, focus guards, wrong message sources, held walking and running distances, release and close, split orientation, both control sides and retained selection. The standalone Atlas test fixture now supplies the label text node that exists in the browser. Renderer and geometry checks use the existing project harness.

In-app browser checks used the same local review tab across the iterations. At 390 × 844 the map sat below the game and the directional pad resumed play. At 844 × 390 it sat to the left of the right-hand control. Belmont stayed selected through compact and full layouts, including 320 × 568, and into a desktop window. The Fair Park pin read 1.5 mi SE from the saved Deep Ellum position and could be cleared. The first 568 × 320 full map had a 14 px overlap between Layers and Center Downtown. On the corrected build, Layers ended at y = 154 and Center Downtown started at y = 222. Both responded independently.

On the final build, typing W in search left the clock at 5:20:06 PM. W on Zoom in resumed it with the saved preference enabled. Arrow panning disabled follow and recentering restored it. The tab was left at 1093 × 1021 with Auto input, directional buttons off, follow enabled, the companion map open and explicit pause at 1×. No console errors appeared in the final check.

Responsive testing used browser viewport changes and simulated touch controls. Physical cutouts and multi-finger gestures remain unverified. The early build showed input lag at close zoom. The revised overlay reduces redraw work, but a moving map still redraws geography and no device performance benchmark was taken.

## Light archive

The rolling file at `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html` matches the generated index and distribution at 75,958,327 bytes, SHA-256 `02bbd59221cb11a2d04fc7e979e1338aae51e12af3bf3a82ecdd54a37d48cc04`. Local Git snapshot and private catalog addendum only. No ZIP, external upload, merge or publication.
