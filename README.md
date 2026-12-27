# Dallas 1947

An interactive historical reconstruction of downtown Dallas in 1947, produced by Dallas Urbanists.

Play at [Dallas1947.com](https://dallas1947.com/). This repository contains the browser game and the source files required to rebuild the standalone static page. Research notes, archival comparison images, raw source scans, private validation artifacts, and internal source archives are maintained separately.

## Reconstructing Dallas · Roadmap 06

Run `node build.mjs` to generate the standalone game and `roadmap/index.html` together. The roadmap also opens directly from the title screen, with R during play, or by loading `index.html#roadmap`. Escape closes a detail panel first, then returns to the game. Both documents work offline. Run `node roadmap/build.mjs` for a quick roadmap-only preview while editing. Rebuild both documents before committing.

The north-up atlas uses local metres and ships as self-contained WGS84 vectors. Select **Surveyed buildings** for the Magnolia Building at Commerce and Akard. Select a section, drag, pinch, wheel, use +/−, arrow keys or Home, or search by name, address or ID. The downloadable game opens at the roadmap when loaded with #roadmap.

### Map evidence

Blank space means missing evidence. The progress map accepts only the following reviewed geometry.

- `roadmap/survey.json` preserves the 862 primary survey IDs across 82 blocks from survey v26 / Building Sync 005. The map shows 848 registered Sanborn outlines from D08. It withholds two held and twelve excluded sections. Only confirmed or probable presence receives a fill. Inferred presence is hollow and unresolved presence is dashed. The earlier structure at B8W-P13 has unknown extent. Its outline refers to the revised plan alone.
- `roadmap/geography.json` contains the viewport extent and six separate Trinity River observations. D290 is the September 1934 Dallas Public Works map in the [1940 enumeration collection](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/), sheets 5, 11 and 14, with title on 16. Each water stroke follows one sheet and stops at its own endpoints. It is labeled by year and hidden at building scale. Its screen width has no geographic meaning.
- The neighborhood names are navigation labels. Keep boundaries blank pending verification. The map does not render a street, track or footpath from gameplay, a schedule, a property edge, a generalized route, an automatic line detection or a continuation across a gap. These checks remain in the progress inventory. No continuous transport geometry has yet been accepted for March 1947.
- To add a future layer, review each individual segment against its source, record the sheet, date, alignment and endpoints, and keep disconnected observations separate. Extend the input validation and tests only after review. Do not bridge seams, interpolate missing segments or infer widths.
- When refreshing the survey, reconcile primary IDs, per-block guide totals, evidence, source sheets and names, regenerate both documents, then run `npm test`. No raw scans are distributed.

Select a surveyed section to see its presence, plan and height checks. In **Progress**, expand Buildings or Streets & sidewalks to compare attributes across the whole inventory. Search by name, street, source ID or survey ID. Select **Timeline** to narrow the work by phase and neighborhood. Each check links back to its milestone. The six areas outside Downtown have planning entries until their surveys begin.

Scores measure tracked scope. A check earns research credit with confirmed or probable evidence. A provisional but implemented feature earns build credit. Only a reviewed match earns completion credit. For example, a listed departure and actual operation are distinct claims. The presence rating on a map footprint leaves its geometry and height open. The groups average their direct children with equal weights, so Physical Structures and Systems each count for half. Building and street inventories pool their checks within each category, keeping small blocks from outweighing large ones. A milestone counts each assigned check once. Filters never change the neighborhood score.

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
