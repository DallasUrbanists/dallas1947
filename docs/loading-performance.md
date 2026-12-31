# Dallas 1947 · Loading Performance & Delivery

Local development on `feature/loading-performance-delivery`, based on `c44b0ba`.

## 01 · Benchmark the shipping page

The local preview serves the unmodified root at /baseline.html. Add ?measure to this or the web entry for a local console probe. Ports 19477 and 19478 use local gzip. Port 19479 shares 10 Mbps across local responses. No probe is included in a release. Run node tools/loading-preview.mjs from the repository root.

Baseline at 1280 CSS pixels in the in-app browser with the server gzip cache primed and Babylon cached. The root was 91,111,068 bytes and 55,516,621 gzip bytes without instrumentation. First contentful paint was 116 ms, first photograph insertion 6,055 ms and engine ready 5,814 ms on reload. A separate launch reached two animation frames after exposing the HUD in 315 ms and the map reported shown in 1,049 ms. These last two measurements are UI proxies. Heap snapshots cover the browser context and vary with garbage collection. No hardware or network target inferred.
