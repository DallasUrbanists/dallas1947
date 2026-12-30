# Atlas Phase 03 · Elevation and supporting surfaces

The normal build uses local zero outside the [Triple Underpass](atlas-bridges.md) and its approaches. Main, Commerce and Elm retain their downtown block surveys from Houston east. The [model](../model/elevations.json) has no surveyed elevations yet. The separate [test crossing](../tests/crossing.cjs) exercises the system without adding a hypothetical road to the historical map.

## Inspect the crossing

Run `npm run build`, then `npm run preview:elevation`. Open [the generated offline preview](../reports/Phase03-crossing.html) directly from disk. It uses separate save keys. Choose **Underpass** and walk straight ahead with W. Choose **Deck** to follow the upper road through the same location. **Approach** starts immediately before the ramp and **Bank** looks across both roads. Switch between first and third person with the normal camera controls. The two cars are test traffic.

Press **M** and select the middle of the shaded deck. Choose **Walk here · Upper roadway** or **Walk here · Ground** to visit the same point on different levels. The ends have too little room for a pedestrian underneath. Run `node tests/elevation-browser.cjs` with Playwright and Chrome installed to test the map choices and saved levels in the preview.

At survey X 3492 and Z −4700 the lower pavement is at −2 m. The deck is at +4.5 m and its underside at +3.5 m. The opening is 5.5 m high. These are synthetic dimensions. No historical elevation is implied.

## Authoring

- Use the existing survey X and Z axes in metres, with Y increasing upward. Convert game positions with `metres` and `fromMetres`, rigid vehicle positions with `poseM`, and Atlas coordinates with `atlasFeet` and `atlasSurvey`. Atlas street measurements remain in feet.
- The project datum is `Dallas-local-zero`. A modeled elevation of 0 is a design default. `historicalZero: null` means there is no established tie to a historical datum.
- Preserve original observations alongside each surface in `observations`. Keep `source`, original `value`, `unit`, `datum` and numeric `uncertainty` in the source unit. Record conversion history in `transformation` and the vertical offset in `offsetM` for a different datum. Unresolved observations stay in research notes until a conversion is known. Profile heights are reviewed local metres. The engine does not derive them from source measurements.
- Give each strip a stable `id`, an `origin` at the centre of the start edge, a positive `width`, an `axis` of `x` or `z`, and a `profile` of increasing [distance, elevation] pairs starting at distance zero. Distance increases along the positive axis. Heights ease between controls with zero tangent at each control. Use `linear` to interpolate measured or designed grade breaks directly. Optional `crossfall` is rise per metre along the other axis and fades out at the ends.
- For cut or fill, supply a positive `shoulder` width on each side. End heights must be zero. The shoulders return to the surrounding grade. The bridge cut uses `flare` to widen beyond the portals. Patches cannot overlap. Their walking surface remains `ground`.
- For a deck, supply positive vertical `thickness`, a readable `label` and any `links` at `start` and `end`. Links name the connected surface. Each connection checks centre and edge elevations and grades. Traversal is bidirectional. Crossing in plan creates no link. A vehicle's `line` must appear in the deck's `lines` to use it automatically. Identify the correct surface for stops and platforms.
- Each entrance anchor needs an `id`, X and Z as `x` and `z`, a `surface`, and absolute local `foundation` and `threshold` heights. The model derives `walk` and `rise`. A difference over 2 cm requires `access` of `steps` or `ramp`. The anchor records the interface for later building placement.

## Runtime and checks

[Surface queries](../src/elevation.ts) use the landscape grid. `at` returns height on a named surface, `support` checks available headroom, `step` follows a reachable path and `choices` enumerates possible levels. The embedded map passes an explicit level when choosing between a deck and the ground. Saves retain the surface and riding context. Older saves default to ground. A missing surface invalidates the saved position.

[Geometry and clearance](../src/elevation-mesh.ts) share the same sampled triangles with the height query. Ground tiles are cut away before drawing the replacement patch. A vehicle's oriented bounding box comes from its rendered vertices. The clearance check clips underside triangles to the footprint, including the ends of the vehicle. Negative margins produce a warning. Scenery detail settings leave these surfaces and collision queries unchanged.

Run `npm run test:elevation` after building, or `npm test` to rebuild and run the whole suite. The [regression test](../tests/elevation.cjs) compares Main at Akard with the flat baseline, traverses both roads both ways, checks camera height, collision, boarding, map arrival and saves, and moves a passenger through the upper crossing. The 3.595 m tram has 1.905 m to spare. The deliberately low test variant fails clearance by 1.295 m.

## Current limits

The elevation strips are axis-aligned. Curved road and rail paths can cross a strip at an angle. Vehicle bodies follow the supporting height at their pivot and remain upright. Clearance is a conservative box test. Existing detailed downtown meshes, viaducts and buildings keep their authored geometry. Check for conflicts with those meshes before adding a real alignment. The synthetic test deck is a simple slab. The production bridge has separate structural geometry and pedestrian passages.
