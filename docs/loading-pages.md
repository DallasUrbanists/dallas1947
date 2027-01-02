# Dallas 1947 · GitHub Pages delivery

Release steps require separate authorization for an accepted revision. [Scheduled writers](../governance/automations.md) may build, test and submit for review only. Live verification is read-only.

The optimized game uses the existing Pages site at the root of main. The game and Atlas have independent entry points and share world data and rendering code. The separate three-host package has its own [instructions](atlas-release.md).

## Release workflow

1. Run `npm test` with Node 24. The build creates the offline game and Atlas in `dist/index.html` and `dist/atlas/index.html` with a native game map. The website packager then writes `dist/web/`, `dist/web-release.json`, the two public entry points and their versioned dependencies in `assets/`. Use the offline pair when opening files directly from disk. Run `npm run test:isolation` after the build to exercise each application with the other blocked.
2. Use `npm run preview:web` and open http://127.0.0.1:19477/ to resume play, open Map and transit and choose Routes → 1 Belmont. Check the timetable and return service. Run `node tests/cards-browser.cjs --pages` and `node tests/website-browser.cjs --pages` with Playwright and Chrome. Repeat without `--pages` for the single-file Atlas. Run `npm run test:sites` for the separate three-host preview.
3. Include the new assets in the same revision as the entry points. The builder retains prior assets for open tabs. Verify `npm run test:web` and the tracked files before publishing. Pages controls its own compression and caching. The staging package's `_headers` applies only on hosts supporting that file.
4. After an authorized push, check the Pages build commit. Compare the live HTML, game modules, deferred map and sample artwork with the manifest. Open the game and Atlas over HTTPS. To roll back, restore the previously tested entry points with all their dependencies and keep the displaced assets available for cached clients.

## Stage 6 release

The combined manifest `0925ea29a8585ac5639766d18d8ab696da68eecb833491f070a5f61807af3a8c` covers 666 files, including staging headers. The game loads a separate map module (1,026,866 bytes gzipped). The game and Atlas manifests have no files in common.

Run `node tests/pages-links.cjs` to check the title and Project links. In play, M opens the map and View in Atlas pauses the clock and opens a new tab. R leaves the player in the game.

## Earlier integration record

The merged release manifest is `4048683440ceae354d724ef52972e222da10f9c175d7f2a06aed7a3eff0deed3` with 666 entries including staging headers. The offline game SHA-256 is `555da6af249777a1cb071ac10295fd231f37f8f29f0c05671dba3e15955eeecd`.

Local gzip sizes are 33,446 bytes for HTML, 5,672,306 bytes for HTML plus ten game modules and 2,495,295 bytes for the deferred map. The comparable offline file is 55,518,163 bytes compressed. The two largest title photos and the previously measured engine response bring the startup estimate to 7,755,401 bytes. Actual transfer varies by server, cache and photo selection. [Earlier measurements](loading-performance.md) used the pre-integration build.

All 28 automated groups passed, including the corrected portrait test. The Atlas coverage review was rerun because the portrait test changed. Hosted and offline coverage summaries are now compared during delivery checks. The portrait test reads each hosted PNG and verifies its signature and dimensions. The delivery tests compare the complete image data with the originals. Four Atlas browser runs covered hosted and standalone layouts, and the three-host preview passed. In the review browser, resuming from Main and Akard, opening the map and choosing 1 Belmont led to the timetable and 6 Myrtle return without console errors.
