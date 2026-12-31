# Dallas 1947 · Loading Performance & Delivery

Local development on `feature/loading-performance-delivery`, based on `c44b0ba`.

## 01 · Benchmark the shipping page

The local preview serves the unmodified root at /baseline.html. Add ?measure to this or the web entry for a local console probe. Ports 19477 and 19478 use local gzip. Port 19479 shares 10 Mbps across local responses. No probe is included in a release. Run node tools/loading-preview.mjs from the repository root.

Baseline at 1280 CSS pixels in the in-app browser with the server gzip cache primed and Babylon cached. The root was 91,111,068 bytes and 55,516,621 gzip bytes without instrumentation. First contentful paint was 116 ms, first photograph insertion 6,055 ms and engine ready 5,814 ms on reload. A separate launch reached two animation frames after exposing the HUD in 315 ms and the map reported shown in 1,049 ms. These last two measurements are UI proxies. Heap snapshots cover the browser context and vary with garbage collection. No hardware or network target inferred.

## 02 · Stream the existing slideshow before game startup

Run node delivery/website.mjs after the normal build. The new dist/web shell uses the same title controller, starts a single shuffled WebP plus one-frame lookahead and preloads the existing engine URL online. A title menu choice made before the module arrives is replayed on connection. The original standalone HTML and fallback renderer stay intact. The 114-image, five-cycle test passed. Initial separate shell gzip 32,990 bytes and game module 23,726,448 bytes before the Atlas and character work.

## 03 · Load shared map and Atlas artwork on demand

Verified the embedded Atlas matches the standalone source before splitting out building portraits, licensed photographs and vehicle illustrations. The shared HTML is 8,321,629 bytes before gzip. It is fetched on demand or shortly after play begins, subject to visibility and network preferences. Map initialization remains deferred to opening. A missing map can be retried or cancelled without reloading the game. The existing game module is now 12,469,739 gzip bytes before animation compression.

## 04 · Encode character motion with reversible coordinate deltas

All 3,607,959 signed pose coordinates round-tripped byte for byte for the six actors, including tests of signed overflow. Levels, colors and poses are preserved. The browser decodes on first use per actor. Gzip cast data fell from 6,695,559 to 1,782,698 bytes. One Node run decoded all six in 55 ms, which is not a phone benchmark. Run node tests/delivery-poses.mjs.

## 05 · Separate cached modules and produce a versioned local release

npm run build:web creates both outputs. The root and dist/index.html are still offline editions. The website lives in dist/web. The build separates animations, transit, terrain, survey, service tables and game logic. Every lazy asset and module is named by content. The entry references exact versions, so a new deployment cannot supply a different map to an old game. dist/web-release.json lists full SHA-256 values and sizes. npm run stage:web validates the manifest and copies only its named members into an isolated local release. No upload is performed.

The preview simulates long caching on /assets/. The _headers file is for hosts that support it. Actual GitHub Pages cache lifetimes still apply on that host. Keep previous assets available for open sessions when deploying. A browser session on the hosted site still needs connectivity for uncached content. The single-file build remains the offline option.

## 06 · Compress transport and geography with exact round-trip checks

Tabulate repeated point keys and store reversible integer differences for eligible columns. Only already-exact values qualify. Other coordinates remain ordinary JSON. Repeated columns share encoded bytes and each decoded array is independent. Builds compare every restored table to its original and retain the smaller gzip representation. The five terrain, railroad, coach, interurban and local route modules fell from 4,561,311 to 2,643,554 gzip bytes combined. The whole core with HTML was 5,671,980 gzip bytes before title photographs or Babylon.
