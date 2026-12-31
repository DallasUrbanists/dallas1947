# Dallas 1947 · Loading Performance & Delivery

See [Pages delivery](loading-pages.md) for the subsequent Atlas integration, current build paths and release checks.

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

## 07 · Validate release integrity and responsive startup

### How to review

- Use Node 24. Run `npm run build:web` to produce the regular standalone edition and the hosted package together. Run `npm run test:web` and `npm run stage:web` to check the assets and assemble a clean local site. The staging step writes files locally only.
- Run `npm run preview:web`. Open [the game](http://127.0.0.1:19477/) or [the standalone Atlas](http://127.0.0.1:19477/atlas/). Use the server for the split edition. Opening dist/web/index.html as a file will not resolve modules. For offline use, open dist/index.html, which matches the previous single-file game exactly.
- Serve the site from the root of one origin. The local web manifest includes the game, Atlas, brochure, Roadmap and tiles. A later release would need to deploy those staged files, with gzip or equivalent compression. The existing branch-root publication and three-host preview remain separate. Neither was changed.
- For timings append `?measure` to the root or /baseline.html. Ports 19477 and 19478 are normal speed. Ports 19479 and 19481 share a local 10 Mbps budget based on elapsed time. Port 19480 simulates map failure. Timing controls and console records are local-only. The independent CDN is outside this limiter.

### Browser measurements

Measurements are individual samples in the same in-app browser tab with local HTTP gzip precomputed. The initial tab was blocked on a browser-generated timeout page, so all comparisons used a single replacement tab. Different origins provided fresh game asset caches. Babylon was already cached. The 390 × 844 test changes viewport and throughput, not processor speed or input hardware.

| Scenario | First photo inserted | Play enabled | Browser bytes at enable |
|---|---:|---:|---:|
| Original, constrained | 50.43 s | 50.32 s | 55.52 MB |
| Split, constrained, fresh game assets | 0.47 s | 10.01 s | 6.46 MB |
| Split, constrained, repeat | 0.31 s | 4.60 s | 0.48 MB |
| Split, local desktop, fresh game assets | 0.10 s | 4.79 s | 6.33 MB |

The desktop first contentful paint was 192 ms. The first photo metric records DOM insertion, which can precede actual paint. The desktop map signaled ready 769 ms after opening following background loading. The two-frame HUD proxy was 234 ms after clicking play. Browser transfer counters include completed requests and headers. Cache state and the shuffled first pictures affect them. The earlier fixed-interval limiter ran slowly under Windows, so only elapsed-time measurements appear here. The first image now gets up to 450 ms before module startup and is selected from images up to 450,000 bytes. All 114 remain in rotation. This made the first image appear earlier on repeat visits. The constrained cold startup remained around ten seconds.

The tab's heap readings varied widely with garbage collection and navigation. One constrained first-photo sample reported 14 MB, rising to 756 MB when rendering was ready. These are JS heap samples, not retained or device memory. GPU memory and physical phone performance are unverified. The remaining four to five seconds on warm startup warrant profiling scene and renderer preparation separately.

### Coverage and limits

The 25 original checks ran in grouped order after a clean rebuild of the standalone output. The additional tests validate the actual web manifest, images and credit metadata, cast, all decoded network and terrain tables, map request sharing, cancellation and recovery. In-browser checks included Settings requested before initialization, saved-game continuation, navigating to the Belmont timetable, running simulation during a split map on a ride, and standalone building and transit portraits with the enlarged gallery. Simulated a failed map request and verified Retry and Cancel. The built-in WebGL path was exercised using #offline. This tests fallback rendering, not a disconnected hosted session.

The size budget covers HTML, modules, the two largest title images and the previously measured 1.11 MB CDN response. It excludes further slideshow advances and the separate 2.49 MB gzip map, which loads on demand or shortly after entering gameplay. Asset addresses are content based. The map and offline source must agree during packaging. Hooks in delivery/website.mjs are guarded and must be reviewed if build markers or game initialization change. Browser numbers preceded the final map loading announcement fix. No production rollout, DNS changes, Drive copies or game ZIP.

### Final verification

The map failure check now exposes one status and a focused Retry button. Verified the clean site could open and close a working map, then return to the title with a saved location. Final release `c0eae8f2c6b8629e2a403ef28156160aeaadc2a47a7bd38a88b938eace6b48c0` has 666 verified files. Gzip totals are 33,445 bytes for the shell and 5,672,306 for the shell plus all game modules. The conservative two-photo and engine estimate is 7,755,401 bytes. The separately loaded map is 2,493,603 gzip bytes. The single-file SHA-256 remains `758ce73fffcdf2d28623b9b5d8108529174fed856ef855f18e7b28771d6068b6`. The [regression log](loading-performance-qa.txt) omits local-path lines from Node's module format warning.
