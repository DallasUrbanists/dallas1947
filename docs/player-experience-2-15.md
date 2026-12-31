# Dallas 1947 · Player Experience 2.0 — 15 · 2026-12-31

Verify the integrated release and indexed journey search

Previous work at `0d6be59` on `feature/player-experience-2`.

## Release scope

The local feature branch contains 01–15. Integrated main through `466aad0`, including the People 07 crowd, the updated map geometry, interactive Atlas building cards and neighborhood portraits. Regenerated game, Atlas and Roadmap from source to resolve the generated conflicts. Site delivery remains on the current Dallas1947.com Pages host. No domain, permissions or alternate host changes.

## Planner and controls

In **Places**, open a destination on foot. **Direct rides here** and **Rides with one transfer** use the running simulation and the selected walking speed. The search now uses a lazy quarter-mile grid shared between queries, preserves line and stop order, and still recomputes the active day's departures. Transfer focus distinguishes changes of platform and final stop as well as the scheduled trip. Changing a pin updates the displayed connection on the next journey refresh. Composing text takes priority over disclosure shortcuts.

Walks use straight-line distance, up to a quarter mile at either end and 660 ft for a transfer, with 60 seconds added for the change. Results are suggestions for the next hour with at most one change. They cannot guarantee a walkable path, a held connection or the shortest trip. The grid is a reduction in search work. No device speed target is claimed.

## Regression record

Ran the build and all 25 package test commands in two groups against the same output. Added the Pages navigation test to the regular suite. The stop lookup matched exhaustive results at 153 points (9,090 returned entries across 1,856 indexed calls). The harness checked 264 direct choices including 19 overnight, 16 transfer options over four calendars, the two actual scheduled vehicle runs with simulated moves onto their platforms, and cancellation and restoration of the transfer display. Other checks include both map interfaces, all 81 route cards, simulated movement and cameras, passenger events, People, 133 building models, streets, bridges, rail and terrain. These are automated data, DOM and simulated renderer checks.

In the existing in-app tab, continued the Oak Cliff save and selected 20 Skillman → 12 Second to Fair Park. Verified the pin at Sixth & Starr, mini-map expansion, full map route and destination, Close and reopening the same transfer from the game menu. Time stayed at 6:01:40 PM while manually paused and no console errors appeared. Left the trip open for review. See [14](player-experience-2-14.md) for the small-screen checks. Physical devices, screen readers and real on-foot transfer paths were not tested.

[QA log](player-experience-2-15-qa.txt)

The rolling review file, game root and distribution matched at 91111068 bytes, SHA-256 `758ce73fffcdf2d28623b9b5d8108529174fed856ef855f18e7b28771d6068b6`. The Git revision preserves this build. No separate HTML copy, game ZIP or cloud archive.
