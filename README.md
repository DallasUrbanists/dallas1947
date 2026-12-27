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

## Player Interface 09 (feature prototype)

Choose **Explore Dallas** for a quick start, or **Choose an experience** for a specific place or ride. Use **Menu** (Tab while exploring) for the city map, day and time, settings, project notes and return to title. Each panel shows its name in the header. **Game menu** returns to the same menu from the HUD, shortcuts or nested screens. Escape dismisses a map choice, releases the mouse or closes a panel. Menu resizing respects reduced motion.

- **M** opens the city map. Select a numbered cluster to zoom to its places. Select a pin to see the place, open its field notes when available or visit. Drag to pan and use the wheel, pinch or zoom buttons to adjust scale. On the focused map, use arrow keys, plus, minus and Home.
- **B** searches all destinations, including pins hidden at the current zoom. **N** opens transit lines and stops. Select a line on the map or from the list. Where lines share a segment, choose from the services on that segment. The red line has selectable stops. Other lines appear in blue at 75% opacity. Hover over a segment to see the service or number of lines. Hover or focus a shared-line choice to preview it in amber.
- **Terminals** shows Union Terminal, Greyhound and Interurban. Select a purple T on the Places map, a terminal marker, or the matching button. Scroll through all three dates, expand a connection for its source, or select Next connection to return to the game clock. Observe moves to the listed date just before departure or just after arrival. The repeating Typical day schedule appears separately when active.
- **T** opens the calendar and clock. Ordinary exploration restores the last in-game minute saved by this browser, falling back to the current Dallas time. Time-specific rides can still start at a scheduled departure. The four day choices and all five time shortcuts edit a draft. The day description stays visible above the selected time’s activity. The button shows **Choose a date/time** until a valid change is pending. Opening the calendar from the title leaves the game idle until you load a change.

Friday, Saturday and Sunday have separate schedules, events and patterns of street activity. **Typical day** uses its own repeating illustrative schedule and activity mix.

The map follows [Idea Map’s shared corridor design](https://github.com/DallasUrbanists/idea-map/issues/96) and the [original display corridor implementation](https://github.com/DallasUrbanists/improvement-map/blob/main/src/services/railDisplayCorridors.js). Route membership and lane order are calculated before clipping. Lanes and stop positions are display offsets only. The map uses the game’s existing local route fragments and the reconstructed Line 16 segment.

**Ride Line 16 · Seventh** follows Main at St. Paul to Record at Young, with landmark notes and the Commerce turn along the way. D53 identifies 16 Seventh and [D22](https://ceramembersblog.wordpress.com/2013/12/02/december-cera-texas-electric-and-the-journey-to-dart/) shows car 620 on the Ervay–Seventh turn in 1946. D35 and D78 differ on the approach. The game uses the earlier alignment. Stops, timings, return movement and the vehicle assignment on these dates are modeled. The guided ride ends at Young. Players may stay aboard for the return.

Settings can override the suggested keyboard or touch profile. In **Settings & controls → Touch controls → Move joystick**, choose **Left** or **Right**. Move defaults to the right, with Look opposite. This preference is saved locally for the current browser and site. Push to the rim to run. The Look stick turns and tilts the camera. Dragging the scene remains available. Both sticks reset on menu open, lost focus, screen rotation or interrupted touches.

Gyroscope look starts automatically in touch gameplay on supported secure pages. Where explicit permission is needed, tap **Enable gyroscope look** in the tutorial or use **Settings & controls → Gyroscope look**. The Look control stays available until valid readings arrive and returns on signal loss. Turning motion off is remembered on this site. Motion readings stay on the device.

**Game menu → Fullscreen** follows browser fullscreen state. Exit with the same switch or the browser’s exit gesture. **Settings & controls → Camera & accessibility** adjusts look speed, vertical inversion, the center dot and reduced motion. Touch players can also choose directional buttons, size, joystick dead zone and automatic running. Reset restores control defaults without clearing the saved time.

The title now has two main choices. Explore Dallas starts in one action, with one extra choice for ambiguous input. The eight permanent HUD tools are now Map and Menu. If WebGL fails, the title offers the searchable map, guide, timetables, project notes and a retry. No automatic quality changes or analytics.

For release review, time an uncoached first walk, look, landmark search, boarding, exit and return to Menu. Record wrong turns and accessibility feedback. Check portrait and landscape, 200% zoom, simultaneous touches, permission denial, fullscreen exit and frame statistics (P) on actual devices.

### USB preview on Android

With an authorized Android phone connected over USB, run `node phone-preview.cjs` from the repository root after building. The helper verifies the local page, uses ADB reverse for the one USB device and opens the offline build on the phone’s localhost. It serves only the built page on a loopback address. Press Ctrl+C to remove the temporary forwarding rule and stop serving. No application installation or permanent phone settings changes are required.

Check movement with both thumbs, then open Settings and enable Gyroscope look. Turn the phone horizontally and vertically. Check both screen orientations, a menu pause and the return to manual aiming when the switch is off. Motion permission is optional.

## Player Camera 11 — passenger views on the camera feature branch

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
- The exterior camera checks the building roofs along the sightline to the vehicle and looks ahead as it moves. It steers around obstructions at the chosen pitch and distance, then eases back to the requested angle. If the view is still blocked during a turn or under the Union Terminal concourse, a local fade clears the sightline. The roof map is approximate and small details may remain visible.
- Cutaways use the local boundaries of the vehicle mesh. Standing views use a three-dimensional sightline around the passenger. Seated views keep rolling stock, contact poles, overhead wires and street traffic visible while cutting back intervening architecture. Unusual angles can still expose trim or poles. Surveyed geometry, timetables, world coordinates and vehicle movement are unchanged.

Reference: Eric Undersander, *Kingdoms of Amalur: Reckoning* collision yaw, Game Developer, September 2011 (https://media.gdcvault.com/GD_Mag_Archives/GDM_September_2011.pdf), and Rockstar's perspective preferences (https://www.rockstargames.com/newswire/article/25o2411812oa29/rockstar-game-tips-playing-with-perspective-in-gtav). Implementation is original and tailored to Dallas 1947.

Run npm test for real surveyed corner, shop, terminal, bench, transit, occlusion, persistence and existing runtime checks. Review this feature on its branch only. Do not deploy from main until approved.

03.1 hotfix: removed the stale undeclared orbitLength reset assignment; standalone regression tests now execute in strict mode, including real title loading state assertions.
