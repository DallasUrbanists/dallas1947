# Dallas 1947

An interactive historical reconstruction of downtown Dallas in 1947, produced by Dallas Urbanists.

Play at [Dallas1947.com](https://dallas1947.com/). This repository contains the browser game and the source files required to rebuild the standalone static page. Research notes, archival comparison images, raw source scans, private validation artifacts, and internal source archives are maintained separately.

## Roadmap prototype 02

Run `node build.mjs` to generate the standalone game and `roadmap/index.html` together. The roadmap also opens directly from the title screen, with R during play, or by loading `index.html#roadmap`. Escape closes a detail panel first, then returns to the game. Both documents work offline. Run `node roadmap/build.mjs` for a quick roadmap-only preview while editing. Rebuild both documents before committing.

The north-up atlas uses local metres and ships as self-contained WGS84 vectors. Select **Surveyed buildings** for the Magnolia Building at Commerce and Akard. Select a section, drag, pinch, wheel, use +/−, arrow keys or Home, or search by name, address or ID. The downloadable game opens at the roadmap when loaded with #roadmap.

- `roadmap/survey.json` is a public derivative of survey v26 / Building Sync 005. It preserves 862 primary IDs across 82 blocks. Show 847 current sections and one earlier structure. Keep 12 excluded and two on hold out of display and search. The 157 road pieces follow the survey frontages, independently of the simulation’s straightened streets. Use presence confidence separately from other research and build checks.
- `roadmap/geography.json` contains generalized, registered vector readings from the September 1934 Dallas Public Works map in the [1940 enumeration collection](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/), Dallas sheets 5, 8, 11 and 14 with title on 16. Street texture includes detected alignments, with possible gaps and non-street print marks. The river and railways are context, with six additional local freight studies at Wall and Santa Fe Junction. No corridor demonstrates service in March 1947. Place names locate project areas. Area boundaries are unverified.
- The **City limits** comparison is optional and requires a connection to the [City of Dallas GIS](https://services2.arcgis.com/rwnOSbfKSwyTBcwN/ArcGIS/rest/services/Annexations/FeatureServer). It uses dated annexations and deannexations on a 15 m grid, omits ambiguous dates and rejects partial or implausible results. Even a successful estimate needs validation against the municipal plate. All core layers are offline. Private registration details stay with the matching research ledger.
- When refreshing the survey, reconcile primary IDs, per-block guide totals, evidence, source sheets and names, regenerate both documents, then run `npm test`. No raw scans are distributed.

Neighborhood scores use a sample of checks in `roadmap/data.js`. Each parent averages its immediate children. Physical Structures and Systems carry equal weight. Research credit requires probable or confirmed evidence. A full build can be provisional. Completion requires both credits and a reviewed match. The displayed building inventory and pavement widths come from the game's public data. The Route 10 service example uses the Transportation 01 assumptions. A published milestone can still have open research questions.

## Build

Requires Node.js 24 or later. No dependencies need to be installed for the build.

```sh
node build.mjs
```

The build produces the standalone `index.html` at the repository root (and `dist/index.html` as an offline copy). GitHub Pages serves the root on `main`.

The initial migration uses Building Sync 005, based on Transportation 01 with the complete survey v26, from December 26, 2026. Historical evidence and illustrative assumptions are distinguished in the game. Exact 1947 road/curb geometry, local service frequency and timing are not implied where the available evidence is incomplete.

Run `npm test` for a standalone runtime smoke test using a minimal DOM and recording WebGL interface; this checks event wiring and draw submission, not real browser support.

The public build uses `model/guide-index.json`, the generated aggregate guide counts. When a new verified building survey is integrated privately, regenerate that summary from the survey reconciliation before updating the game; private inputs are not published.
