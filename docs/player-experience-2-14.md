# Dallas 1947 · Player Experience 2.0 — 14 · 2026-12-31

Improve compact transfers and keyboard navigation

Previous work at `f17e766` on `feature/player-experience-2`.

## Mobile and keyboard review

In the rolling game, transfer cards now show a timed row for each leg, a walking interval between them and an accessible label in travel order. Expanding map search keeps its input at 16 px and its button at least 44 × 44 CSS pixels. The standalone Atlas retains its own layout. Arrow Down enters an open departure list, Arrow Up returns from the first item, and Escape folds it. Refreshes and navigation restore the scheduled call where available or focus its heading or Close.

## Validation

In-app browser with 320 × 568 and 640 × 320 viewports. Rechecked the 38 × 40 search button after adjustment, rotation, portrait search expansion, transfer preview and Back from the 20 Skillman to 12 Second option. No sub-44 px visible map buttons on the settled views in the button scan. The 320 px portrait transfer and timetable checks showed no undersized controls or horizontal overflow in the sampled controls. No console errors observed. Also reviewed the HUD, menu, settings, Help and camera during the initial pass. The Node keyboard fixture now creates the dynamic transfer elements before testing reordered and expired calls. Real hardware, cutouts, screen reader output and native keyboards require separate verification.

[QA log](player-experience-2-14-qa.txt)

The rolling review file, game root and distribution matched at 85634483 bytes, SHA-256 `acd8175fef1b97ff96e44eb631f253611c4b572b3501fbdde3266c237646544b`. The Git revision preserves this build. No separate HTML copy, game ZIP or cloud archive.
