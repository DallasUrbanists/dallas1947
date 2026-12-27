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

## Player Interface 02 (feature prototype)

Choose **Explore Dallas** for a quick start, or **Choose an experience** for a specific place or ride. Use **Menu** (Tab while exploring) for the city map, day and time, settings, project notes and return to title. Escape releases the mouse or closes a panel. Menu resizing respects reduced motion.

- **M** opens the city map. Select a pin to see the place, open its field notes when available or visit. Drag to pan and use the wheel, pinch or zoom buttons to adjust scale. On the focused map, use arrow keys, plus, minus and Home.
- **B** searches all destinations, including pins hidden at the current zoom. **N** opens transit lines and stops. Terminal boards share the same map menu.
- **T** opens the calendar and clock. Current time uses Dallas local time and keeps the selected in-game day. The other shortcuts load 8 AM, noon, 5 PM or 7 PM.

Settings can override the suggested keyboard or touch profile. Touch uses directional buttons and drag to look. Dual sticks and motion look are future phases. This prototype keeps the simulation geometry and schedules intact.
