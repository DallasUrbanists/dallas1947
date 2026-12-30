# Graphics 01–09 · Adolphus review

[Expansion 11 measurements](expansion-11.md#performance) include two Hotel benchmark runs per preset, passenger travel and a separate CPU comparison with Expansion 10. The far corridor and neighborhood streamers retain a 225 m all-around margin and defer unseen detail changes. Atlas roof cells remain exempt. No preset or player override changed.

Open **Settings & controls → Graphics** from the title or game menu. Auto chooses Low for a coarse primary pointer, at most four reported CPU threads or GB of memory, or a reported maximum texture dimension below 8192. Otherwise it starts at Medium. Missing texture information defaults to 4096. Manual selections override this heuristic. Settings share the existing local preferences. No GPU identifier, timing result or telemetry is sent.

| Quality | Frame goal | Maximum width | Pixel budget | Detailed façades | District | Roof samples |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Low | 30 fps | 1280 | 1.05 MP | 47 | 155 | 4 |
| Medium | 60 fps | 1950 | 2.20 MP | 73 | 206 | 10 |
| High | 30 fps | 2880 | 4.50 MP | 96 | 320 | 18 |

Distances use the existing block-distance calculation in the reference grid. Landmark anchors remain visible to 364. All profiles share the surveyed physical and collision layers. Adolphus 01 uses its own three surveyed meshes. Landmark detail follows graphics by default. A manual choice in Settings overrides that linkage until Follow graphics is selected. The benchmark records both choices and completes the hotel mesh before sampling. Its roof field uses the already projected Low shell at all three levels. Performance targets require real hardware tests.

## Rendering

- **01** · Device hints, presets, independent switches, canvas budgets and frame-time benchmark. Use the offline URL fragment `#offline` to select embedded WebGL. Hosted builds try Babylon.js first. Its WebGL 2 path adds filtered near-field roof shadows on High. Both paths use the same GLSL functions and texture bytes. Embedded WebGL uses OES_standard_derivatives if available. Without it the surface normal is approximated.
- **02** · Sun position uses [NOAA's fractional-year equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF), Dallas 32.78° N, 96.8° W, UTC−6 and day numbers 59–61 of 1947. Typical Dallas uses March 2 for lighting. The positive X axis runs about 14° north of east, based on Commerce along Field–Akard and Akard–Browder and on Akard north toward Main in `roadmap/downtown.json`. This approximation rotates only the light. The timetable, vehicle behavior and clock are unchanged.
- **03** · At startup, rasterize coarse roof triangles into a one-metre height field. Trace toward the sun from receivers, with shorter budgets at distance. The map cannot resolve openings below a roof, tiny trim, narrow shadow edges or individual people. Up to three nearby vehicles receive approximate contact and displaced road shadows on Medium and High. This is distinct from cascaded mesh shadow maps.
- **04** · Deterministic running-bond and mineral texture data pack tangent-space normal, roughness and tonal variation. A simplified microfacet response separates stone, masonry, metal and wet surfaces. No downloaded textures. Low and distant buildings use cheaper diffuse lighting.
- **05** · The other channels of the 2048 × 1024 RGBA field carry street-level sky obstruction and lamp data. Nearby shaded bases get an approximate warm bounce. These effects approximate indirect light and are not a radiosity solution.
- **06** · Glass reflects sky and a short height-field skyline estimate. View-dependent rear walls and curtains suggest depth without adding navigable rooms. Lit rooms are illustrative.
- **07** · Lamp pools use the actual fixture list. Medium and High add headlight cones from nearby vehicles. Pegasus glows onto rooftop equipment. Light spill can cross walls and is not evidence of historical illumination.
- **08** · Procedural moving clouds, sun disc and distance haze. Wet pavement is an illustrative toggle confined to Typical Dallas. The benchmark stays dry. No actual weather record is asserted.
- **09** · Resolution and district culling, early ray termination, lower distant shading cost and a regression harness. Device qualification is pending.

## Citywide rendering

[Expansion 10](expansion-10.md) keeps preset and distance settings unchanged. The shader uses placed geometry, so both renderers test the transformed mesh bounds before submission. Keep deforming geometry and the sky on their independent paths. Reserve destination and body lettering before uploading the sign sheet. Recheck the model cache and culling math with `node tests/standalone.cjs --integration` after building. For a CPU and draw workload comparison use `node tests/standalone.cjs --profile [path-to-game.html]`. Omit the path to use dist/index.html. The recording renderer cannot measure frame presentation or hardware memory.

## Repeatable comparison

Use an unchanged viewport and display refresh rate. Run each preset at least twice on the same device and renderer. Keep the window visible. Resizing, hiding the page or canceling discards an incomplete run. Results are session-only. Compare the reported render dimensions and effects as well as FPS.

The benchmark uses the Adolphus guide as a reference and shifts two views clear of the street signs. The four fixed shots use 09:00, 13:00, 17:00 and 20:00 on March 2. Each has one second of warm-up and four seconds of measured requestAnimationFrame intervals. FPS is the total count divided by measured seconds. The 95th percentile uses nearest rank. The test omits traffic, passengers and the player. Game time and trip state are held. Run a separate walk and ride before assessing playability.

Run `npm test` with Node 24 or newer. The standalone harness checks the packaged game with a recording WebGL interface and simulated timestamps. Those timestamps test bookkeeping only. For release, check the actual hosted Babylon and embedded WebGL builds on a phone, integrated laptop and gaming PC. Compare the four views, lamp spill, window motion and shadow edges. Check boarding, riding, camera cutaways, map-only recovery and the roadmap. Record frame timings, dimensions and repeatability before changing defaults.
