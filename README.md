# Dallas 1947

An interactive historical reconstruction of downtown Dallas in 1947, produced by Dallas Urbanists.

Play at [Dallas1947.com](https://dallas1947.com/). This repository contains the browser game and the source files required to rebuild the standalone static page. Research notes, archival comparison images, raw source scans, private validation artifacts, and internal source archives are maintained separately.

## Roadmap prototype 01

Run `node build.mjs` to generate the standalone game and `roadmap/index.html` together. The roadmap also opens directly from the title screen, with R during play, or by loading `index.html#roadmap`. Escape closes a detail panel first, then returns to the game. Both documents work offline. Run `node roadmap/build.mjs` for a quick roadmap-only preview while editing. Rebuild both documents before committing.

The map is schematic. Neighborhood scores use a sample of checks in `roadmap/data.js`. Each parent averages its immediate children. Physical Structures and Systems carry equal weight. Research credit requires probable or confirmed evidence. A full build can be provisional. Completion requires both credits and a reviewed match. The displayed building inventory and pavement widths come from the game's public data. The Route 10 service example uses the Transportation 01 assumptions. A published milestone can still have open research questions.

## Build

Requires Node.js 24 or later. No dependencies need to be installed for the build.

```sh
node build.mjs
```

The build produces the standalone `index.html` at the repository root (and `dist/index.html` as an offline copy). GitHub Pages serves the root on `main`.

The initial migration uses Building Sync 005, based on Transportation 01 with the complete survey v26, from December 26, 2026. Historical evidence and illustrative assumptions are distinguished in the game. Exact 1947 road/curb geometry, local service frequency and timing are not implied where the available evidence is incomplete.

Run `npm test` for a standalone runtime smoke test using a minimal DOM and recording WebGL interface; this checks event wiring and draw submission, not real browser support.

The public build uses `model/guide-index.json`, the generated aggregate guide counts. When a new verified building survey is integrated privately, regenerate that summary from the survey reconciliation before updating the game; private inputs are not published.
