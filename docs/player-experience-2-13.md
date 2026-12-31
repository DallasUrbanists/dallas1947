# Dallas 1947 · Player Experience 2.0 — 13 · 2026-12-30

Plan rides with one transfer and guide both boarding stops

Previous work at `7e57774` on `feature/player-experience-2`.

## Player workflow

On foot, open a place and choose **Rides with one transfer**. Compare up to four options. Choose one to preview it in the existing timetable. Start walking guidance to pin the first stop. Boarding the exact run sets a reminder at the change. Stepping off there switches guidance to the second boarding point. Boarding that trip sets the final reminder. Replacing the pin or cancelling the reminder breaks the connection. Direct rides remain separately available.

## Integration and assumptions

Merged main at `01b1993` locally in `7e57774`. Kept the website and in-game map entry points separate, combined People 07 rendering and the live camera projection, and retained crowd input without stealing text entry. Adjusted the map harness to expose window.matchMedia and included the crowd check in npm test. Normalized mixed line endings in cast.ts.

[Search](../src/direct.ts) indexes eligible stop positions and partitions first-leg arrivals into 660 ft cells. The first departure must fall within the next hour. The transfer walk is limited to 660 ft, with at least a minute plus walking time before departure and less than an hour between rides. Each outside walk is limited to a quarter mile. The search ranks by scheduled arrival plus estimated final walk, excluding rides crossing a municipal exit before alighting. These straight-line estimates use the current walking speed. They cannot guarantee walkable paths or a connection. No historical service edits.

## Verification

In the existing tab at 320 × 568, selected 20 Skillman to 12 Second from Oak Cliff to Fair Park and checked the 652 ft connection and 6:18 PM boarding. The 640 × 320 split opened in the game map. Target checks found a small map search button for phase 14. The [simulated transfer check](../tests/transfers.cjs) found 16 choices on the four calendars and exercised both scheduled rides, reminders and platform handoff. The test places the pedestrian on each platform. It does not verify the intervening paths. Map, live clock, places and crowd checks passed.

[QA log](player-experience-2-13-qa.txt)

The rolling review file, game root and distribution matched at 85630819 bytes, SHA-256 `5e3f237ba8218e881afe0c14fdcc3455b61ff5be6a5137118c259f6d11f42b8d`. The Git revision preserves this build. No separate HTML copy, game ZIP or cloud archive.
