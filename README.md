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
