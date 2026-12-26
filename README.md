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

## Player Camera 02 — feature branch prototype

Open the standalone build locally (no server or network needed), choose a place to explore, then open **Camera** in the HUD or press **K**. Use **Q** to switch perspective while walking.

- **First person:** 45–110° vertical FOV, default 64° (approximately the original outdoor lens).
- **Third person:** right-shoulder orbit with a fixed 64° vertical lens; camera distance 1.5–8 m (3.5 m default). Scroll the mouse wheel or pinch with two fingers on the scene to zoom.
- Camera-relative movement remains WASD / the existing touch arrows. The period-suited avatar uses the existing animated cast and faces walking direction.
- The camera boom samples architectural collision in physical metres, not walking obstacles. Foreground lamps, stop signs, benches, signals, hydrants, traffic and street pedestrians fade using stable screen-door transparency inside a narrow camera-to-avatar corridor. Solid buildings, ground, the avatar and objects beyond the player remain opaque. Architecture and ground can still retract the camera; narrow spaces may hide the avatar. Walking collision is unchanged. This is a conservative planar collision and fragment-coverage approximation, not a full 3D object-level raycast.
- Transit boarding and vehicle interiors, seated modes, Skillern's interior, Union Terminal and authored landmark exhibits temporarily retain first-person or exhibit views. The selected walking camera resumes outside. No transit, geometry or research data has been changed.
- Preferences persist in local storage where allowed; reset from the camera panel. The camera settings sheet pauses time and supports a live preview.

This prototype is independent of the development-roadmap and player-interface branches. Review before merge; do not deploy this feature from main until approved.
