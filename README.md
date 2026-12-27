# Dallas 1947

An interactive historical reconstruction of downtown Dallas in 1947, produced by Dallas Urbanists.

Play at [Dallas1947.com](https://dallas1947.com/). This repository contains the browser game and the source files required to rebuild the standalone static page. Research notes, archival comparison images, raw source scans, private validation artifacts, and internal source archives are maintained separately.

## Build

Requires Node.js 24 or later. No dependencies need to be installed for the build.

```sh
node build.mjs
```

The build produces the standalone `index.html` at the repository root (and `dist/index.html` as an offline copy). GitHub Pages serves the root on `main`.

The initial migration uses Building Sync 005, based on Transportation 01 with the complete survey v26, from December 26, 2026. Historical evidence and illustrative assumptions are distinguished in the game. Exact 1947 road/curb geometry, local service frequency and timing are not implied where the available evidence is incomplete.

Run `npm test` for a standalone runtime smoke test using a minimal DOM and recording WebGL interface; this checks event wiring and draw submission, not real browser support.

The public build uses `model/guide-index.json`, the generated aggregate guide counts. When a new verified building survey is integrated privately, regenerate that summary from the survey reconciliation before updating the game; private inputs are not published.

## Player Camera 09 — passenger views on the camera feature branch

Open the matching standalone game offline. Press **K** (Camera HUD) to select third person, adjust camera distance, assistance, and the vehicle view. **Q** switches first/third person; scroll or pinch zooms without changing the first-person FOV. **J** cycles vehicle camera preferences while aboard.

- Each load starts in third person. Distance, FOV, assistance and vehicle preferences persist. Third person uses mouse drag only for looking around. L and pointer lock are available only in first person. Walking, Skillern's, Union Terminal, benches and passenger vehicles retain third person. Deliberately selected landmark exhibit shots are unchanged.
- At Skillern’s, the third-person camera holds the last rendered entry angle, distance and lens. The avatar stays centered. Drag or use the arrows to rotate, scroll or pinch to zoom, and use WASD relative to the screen. The street view lines up with the indoor pivot on approach. E walks through the opening in third person, with WASD available to take control.
- Outside Skillern’s, the shoulder camera swings along the street side of the facade to retain its distance. The awning can fade independently when it crosses the view. A walk from the side window using E clears the post before approaching the opening.
- Indoor cutaways fade over 360 ms and reverse smoothly. They hide the near wall or corner, upper story and any intervening surveyed buildings. Only rendering changes. Collision and parcel coordinates are preserved.
- Outdoors the orbit solver tests the preferred 1.5–8 m boom, then alternate yaw positions, alternate shoulder, vertical offsets and ultimately a safe shorter boom. The clear pose is smoothed, and the saved distance restores after the obstruction. Architectural collision remains opaque; soft foreground street furniture and moving actors retain the narrow screen-door reveal. On foot, WASD and diagonals follow the last displayed camera direction during automatic turns. The camera steers progressively between Commerce and Record, carrying its rotation into the next frame when the corner clears.
- Balanced, Minimal and Cinematic control outdoor assistance. The default **Automatic · Aisle / seated** vehicle camera applies to Car 620, local streetcars, trolley coaches, buses and the Union Terminal passenger coach. For a quick test choose **Ride all 14 stops**. That shortcut starts on board with an elevated view of the aisle.
- On boarding from the street, the standing camera keeps the entry angle, lens and distance relative to the vehicle as it moves. W/S walk the aisle. A/D also move along it when looking from the side. Drag or use arrows to turn. Only the intervening wall, end or roof of the occupied vehicle fades away. The floor stays solid.
- In 3P, **E** sits or stands even at a stop. Sitting restores the shell and eases the focus to the vehicle center over 720 ms. Orbit and zoom independently of the standing view. Scroll, pinch or use K to zoom out to 40 m. The seated Union Terminal view starts at 56 m with a separate 70 m limit to include the locomotive and both coaches. Standing returns to the previous aisle view. Q retains both views during first-person visits. **X** or the Exit button steps off through open doors and restores pedestrian zoom.
- **J** cycles through Automatic, Keep cutaway, Keep exterior and Cinematic travel. Vehicle preferences and a manually adjusted exterior zoom persist. The standing view is specific to each boarding. For a local ride, open N, choose a line and stop, and select Meet this vehicle. The stop markers follow the selected line. For the train, visit Union Terminal under N → Terminals and choose T → Meet the train. First-person boarding and first-person stop actions are preserved.
- Cutaways use the local boundaries of the vehicle mesh. Standing views use a three-dimensional sightline around the passenger. Seated views keep rolling stock, contact poles, overhead wires and street traffic visible while cutting back intervening architecture. Unusual angles can still expose trim or poles. Surveyed geometry, timetables, world coordinates and vehicle movement are unchanged.

Reference: Eric Undersander, *Kingdoms of Amalur: Reckoning* collision yaw, Game Developer, September 2011 (https://media.gdcvault.com/GD_Mag_Archives/GDM_September_2011.pdf), and Rockstar's perspective preferences (https://www.rockstargames.com/newswire/article/25o2411812oa29/rockstar-game-tips-playing-with-perspective-in-gtav). Implementation is original and tailored to Dallas 1947.

Run npm test for real surveyed corner, shop, terminal, bench, transit, occlusion, persistence and existing runtime checks. Review this feature on its branch only. Do not deploy from main until approved.

03.1 hotfix: removed the stale undeclared orbitLength reset assignment; standalone regression tests now execute in strict mode, including real title loading state assertions.
