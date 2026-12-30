# Player Experience 10 · Comprehensive regression testing, performance and final editorial review

Private cumulative review, December 30, 2026. Continues `9763ae4` on `feature/player-experience`. [Sequence](player-experience.md) · [Route coverage](expansion-coverage.md) · [Automated checks](player-experience-10-qa.txt)

## Cumulative review

This pass uses the [owner’s sequence](player-experience.md). The gameplay map keeps the shared geography, services and clock. The study Atlas stays separate on the title screen. Explore on foot and Places share search across 211 entries. Transit and the map use the same service index. The older local schematic, research comparison boards and special Downtown and Track 1 rides still have dedicated behavior.

The previous About text described the whole game as a 14-stop trip and displayed a stale build number. The revised page distinguishes the short ride and citywide reconstruction, keeps historical limitations visible and groups longer notes. Updated terminal, help and transfer wording. No research or operating calendars changed.

## Testing

- Cumulative `npm test` including Roadmap, surveyed buildings, landmark assets, packaged game, route geometry, schedules, transit selection, journey actions, settings, keyboard checks, places, Atlas network and passenger papers. The QA log also records the separately run `--flows`, `--hud`, `--profile` and `--ui-profile` checks. The flow regression is included in future suite runs.
- The simulated desktop and touch traversal opens all 81 service cards and 211 place cards, visits the map from each, returns and checks the player, clock, camera, preferences, labels and duplicate identifiers. It covers 584 round trips. The recording renderer measures CPU submission and allocation only. See the [log](player-experience-10-qa.txt) for five scene samples. Physical GPU rendering, screen readers, cellular loading, physical multitouch and complete interactive rides on every service remain unverified.
- In the original in-app browser tab, expanded Streetcars and trains in About, checked Settings → Camera → Back, continued the Belmont ride, opened Help, searched for Magnolia, followed its map link, and returned to the game menu at 7:05 PM. No browser console errors were observed.

## Search timing

`tests/ui-profile.cjs` runs eight paired service and place queries per batch, with ten warm-up batches and 100 measured batches under Node 24.22.1. Both builds returned 669 matches per batch. The previous build measured 4.00 ms median and 5.88 ms p95. Caching the normalized place index yielded 0.33 ms median and 1.09 ms p95 on this machine. Workloads ran at different times and system load varied. These figures exclude DOM painting, map drawing and frame rate.

## Archive

The rolling review HTML keeps the filename `Dallas_1947_Player_Experience_03.html` and matches both generated game files. 74894535 bytes. SHA-256 `417fb39c9ede0a767851687ae75702b5990737c44f2f557869631a082b30efcb`. The feature commit preserves this build. No changes to historical confidence or the prior physical clearance limitations.
