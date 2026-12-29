# Dallas 1947

An interactive historical reconstruction of downtown Dallas in 1947, produced by Dallas Urbanists.

Play at [Dallas1947.com](https://dallas1947.com/). This repository contains the browser game and the source files required to rebuild the standalone static page. Research notes, archival comparison images, raw source scans, private validation artifacts, and internal source archives are maintained separately.

## Playable world expansion · 03

In **Choose an experience**, select **1 · Belmont** or **6 · Myrtle**. Board with **E** and use **E** again for a seat. Stay aboard at the end for the paired service when scheduled. **X** steps off while the doors are open. The map and the passenger timetable can also take you to an intermediate stop or a particular terminal departure. See [corridor notes](docs/belmont-myrtle.md) for the operating model and limitations.

### Integrated game map

Open `index.html`, enter Downtown and press **M** for the game map. **R** also opens the Atlas. **Locate me** restores the player view. Search for Commerce at Harwood, choose a Route 10 stop, then use **Meet next** to visit a departure. **E** boards during a stop. **M** shows the vehicle and heading. **X** exits at a stop. The [integration notes](docs/playable-expansion.md) and [coverage table](docs/expansion-coverage.md) distinguish current rides from Atlas geography.

Build with Node 24 or later using `npm run build`. Run `npm test` for a fresh build and regression suite. The standalone Atlas at `atlas/index.html` shares the game map. Simulation controls appear only during play.

## Reconstructing Dallas · Roadmap 11

Open the separate development Roadmap at `roadmap/index.html`. The legacy `index.html#roadmap` address redirects there when hosted. Run `node roadmap/build.mjs` for a quick Roadmap preview while editing. Rebuild all three documents before committing.

The north-up atlas displays distances in feet and miles and combines self-contained WGS84 survey vectors with a separate historical reference. Select **Surveyed buildings** for the Magnolia Building at Commerce and Akard. Select a section, drag, pinch, wheel, use +/−, arrow keys or Home, or search by name, address or ID. Use the standalone Roadmap file for offline development.

### Districts, names and progress

Use **Find a district, neighborhood or block** from the district map, Progress or Timeline. The ordered roster in `roadmap/districts.json` has 16 districts with Downtown active. Each entry separates name evidence from boundary confidence and lists related search terms. Uptown finds North Dallas and Little Mexico. Old East Dallas finds East Dallas. Numbers and leader lines locate study areas only. Select **Dallas** in the breadcrumb for the district list, or **Downtown** to browse nine neighborhoods and all surveyed blocks. Search includes older uses and modern aliases. The progress grid and timeline keep the selected place. Geography and deliverable category can be filtered independently.

- `roadmap/blocks.json` records study areas, Sanborn numbers and bounding streets. Sheet IDs and sections come from the canonical survey. The snapshot contains 82 physical blocks in 58 study areas. D6E has one excluded record and no denominator. Run the survey sync and rebuild after inventory updates. New survey IDs enter the block list automatically without a neighborhood or guessed boundary.
- `roadmap/memberships.json` stores dated relationships, including secondary and past uses. Primary indicates an organizational choice. `roadmap/places.json` holds period names, sources, topics, annexation notes and shared work references. Only named survey sites serve as label anchors.
- `roadmap/geography.js` joins canonical check keys to each place. Local percentages average unique checks within the selected scope. Historical and unresolved links are outside neighborhood scores. The existing district and city weights remain unchanged. Full reconstruction scope is unknown. Research and build can advance independently. Complete requires both on the same check.
- `roadmap/census.json` indexes 16 archival images from D301 for inspection. Choose **Census sheets**, select a page, then **Locate on map**. Sheet 13 has a separate Mountain Creek Lake inset. Page numbers and survey districts are independent.
- `roadmap/registration.json` stores source checksums, printed control coordinates, registration errors in feet, cutlines and tile hashes for all 16 city sheets. The 17 overview images use one sample in five. The 163 cropped WebP detail tiles retain native pixel spacing. The rightmost padding is excluded from the destination rectangle. Keep archival masters in Library.
- Reproduce the fit with the Roadmap 11 alignment packet in project data. For a page of width W, multiply a 640-wide reading by W/640 to recover source pixels. The six affine coefficients map these pixels to local feet in canvas order. Add the interpolated offsets in feet on the 5 by 5 grid across the crop rectangle. Each cell splits on its upper-left to lower-right diagonal. The renderer clips at the printed coverage and keeps D300 underneath. Treat image edges as display masks only.
- 151 vicinity matches, 23 shared sheet matches and four points on the inherited Downtown fit constrain placement. Median offsets with each match left out in turn were 168 ft against D300 and 480 ft between sheets. The largest omissions measured 789 ft and 2,346 ft respectively. These figures measure sensitivity to individual observations. They cannot establish accuracy on the ground. Check the West Fork fold, the eastern joins and the southern lake inset against additional historical street and bridge records before using these sheets for measurement.

### Map layers

- **1950 basemap** pairs [D300, National Archives 44271263](https://catalog.archives.gov/id/44271263) page 2 (north) with page 1 (south). The original scans measure 20,203 × 10,769 and 20,231 × 11,185 pixels. A shared cut through their overlapping print uses 79 image matches. At folds, damaged or missing ink can still interrupt the join. The world frame is approximate, with a local correction at Downtown tapering into the regional registration. Offsets elsewhere may be hundreds of feet.
- **Auto detail** shows city sheets above the vicinity print and gives priority to a cropped [D301 sheet 8](https://catalog.archives.gov/id/44271246) dated September 28, 1949 near the checked Houston–Harwood corridor. Select **Vicinity only** to compare. The opacity slider applies only to the paper. Street labels and survey outlines use the existing vector records. The print adds no 1947 evidence or progress.
- Twelve Downtown crossings withheld from the D300 local fit had a root mean square offset of 21 ft against the survey corridors. Fourteen checks on D301 gave 19 ft. These are local comparisons, not a claim about parcel accuracy or other districts.
- `roadmap/vicinity.json` pins SHA-256 hashes for 138 derived WebP tiles and one inset. The atlas origin is 32.7776° N, 96.7998° W. The top left corner of the 20,480-pixel mosaic is 73,728 ft west and 77,600 ft north of it. Tile names encode reduction, column and row. Tiles span up to 2,048 pixels at 8, 16, 32 and 64 ft per pixel. See D300 and D301 in the project research register for the original files and registration procedure. No source masters are distributed.
- The standalone game and roadmap carry the city overview, the central tile and sheet 8. Keep `roadmap/tiles/` beside the game for on-demand detail everywhere. The build copies the same layout to `dist/`. With only the HTML, missing tiles fall back to the overview. The public game uses the same local assets as the separate roadmap page.
- **Research progress** shows survey evidence, earlier observations and unresolved claims. **Build progress** outlines the surveyed sections present in the model and marks the mapped street sections with implemented surfaces. All eight layer combinations work independently, including at building scale. Printed lines on the scans stay separate from progress geometry and never provide automatic 1947 credit.
- The desktop and narrow layout tests exercise all district selections, aliases, blocks, layer states and street lookup. The model regression compares 5,593 retained keys and scores against 07. Six zero-credit Uptown planning rows were superseded by the expanded district inventory.

### Map evidence

Blank space means missing evidence. The progress map accepts only the following reviewed geometry.

- `roadmap/survey.json` preserves the 862 primary survey IDs across 82 blocks from survey v26 / Building Sync 005. The map shows 848 registered Sanborn outlines from D08. It withholds two held and twelve excluded sections. Only confirmed or probable presence receives a fill. Inferred presence is hollow and unresolved presence is dashed. The earlier structure at B8W-P13 has unknown extent. Its outline refers to the revised plan alone.
- `roadmap/downtown.json` holds 194 street observations across 32 names. These symbols indicate the corridor between registered Sanborn blocks. They do not establish a measured centerline. They link to 178 of the 194 street-grid records. Eight more corridors have separate checks, including seven with provisional surfaces inside blocks. Model-only stretches stay off the map.
- `roadmap/regional.json` records 363 separate street observations. `roadmap/nature.json` holds 31 water observations, including former bends. Both use D290, the September 1934 Dallas Public Works base on sheets 5, 8, 11 and 14 of the [1940 enumeration collection](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/), with title on 16. Location is approximate. Coverage is partial and the map alone cannot establish conditions in March 1947. Each line stops at its documented endpoints.
- Use **Find a street** or select a street directly. Check existence, alignment, right-of-way width, pavement width and sidewalk width independently. The strokes have symbolic widths. Numeric widths in the game column describe modeled estimates. The Beyond Downtown inventory keeps earlier observations separate from the 16-district average until neighborhood assignments are documented.
- Neighborhood names aid navigation. The map omits unsupported streets, tracks, footpaths and district boundaries. Preserve the world projection for geometry and physics. Convert distances at the point of display.
- To add a future layer, review each individual segment against its source, record the sheet, date, alignment and endpoints, and keep disconnected observations separate. Extend the input validation and tests only after review. Do not bridge seams, interpolate missing segments or infer widths.
- When refreshing the survey, reconcile primary IDs, per-block guide totals, evidence, source sheets and names, regenerate both documents, then run `npm test`. No raw scans are distributed.

Select a surveyed section to see its presence, plan and height checks. In **Progress**, expand Buildings or Streets & sidewalks to compare attributes across the whole inventory. Search by name, street, source ID or survey ID. Select **Timeline** to narrow the work by phase and district. Each check links back to its milestone. The 15 districts outside Downtown have planning entries until their surveys begin.

Scores measure tracked scope. A check earns research credit with confirmed or probable evidence. A provisional but implemented feature earns build credit. Only a reviewed match earns completion credit. For example, a listed departure and actual operation are distinct claims. The presence rating on a map footprint leaves its geometry and height open. The groups average their direct children with equal weights, so Physical Structures and Systems each count for half. Building and street inventories pool their checks within each category, keeping small blocks from outweighing large ones. A milestone counts each assigned check once. Filters never change the district score.

### Updating progress

- `npm run roadmap:sync` rebuilds the standalone game and roadmap, then checks both. The same synchronization runs in a normal game build. No server, network connection or private file is required.
- `npm run roadmap:check` verifies the committed pages without rebuilding them. It also exercises missing citations, invalid survey joins and changes to a height, a street, a show time and a presence assessment. Run `npm test` for the full build and runtime tests.
- `roadmap/build.mjs` fingerprints the inputs and gathers the public survey, actual model sections, streets, transport data, calendar and implementation checks. The browser and validator use one scoring function. The build record lists counts and the input fingerprint. A new build picks up implementation changes. Historical judgments still need review.
- For a new survey, reconcile `roadmap/survey.json`, the game model and guide by primary ID and block. During the private integration only, `npm run roadmap:sync -- --manifest path/to/manifest.json` validates all primary IDs before importing just their unqualified D08 height readings in feet. A numerical agreement with a revised sheet cannot establish the March 1947 height. Keep the manifest outside the repository.
- Review new research before updating the registered confidence fields, the comparisons in `roadmap/streets.mjs`, `roadmap/transport.mjs` or `roadmap/city-life.mjs`, and the public titles, dates and links in `roadmap/sources.json`. Preserve stable check keys. Update milestone and release labels in `roadmap/data.js` and `roadmap/app.js` with each release. Publish only reviewed public derivatives and both rebuilt HTML files.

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
