# Dallas 1947 · Player Experience 2.0 — 12

December 30, 2026 · [Previous prototype](player-experience-2-11.md) at `060bec1` on `feature/player-experience-2`. Private review only.

## Try it

- On foot, choose **Places** and open a destination. **Direct rides here** shows up to four choices, with boarding and alighting stops, departure and arrival times, and the two walking distances. **Departures near this place** still shows services leaving the destination area.
- Select a ride to preview its existing timetable. **Map** shows the service and **Show stop** centers the boarding point. **Back** returns to the open list. Changing the service, day, departure or stop switches to ordinary timetable browsing.
- Choose **Walk to stop & remind me** to return to the street without jumping in time or space. The boarding stop becomes your destination. The mini-map can show the line, departure and distance. The game menu has a **To …** entry that reopens the trip, where **Stop guidance** clears the boarding pin.
- Board the selected trip at the indicated stop to switch the pin to your final destination and set the existing arrival reminder. Step off normally and follow the pin for the last walk. If you miss the departure, the pin returns to the destination. A different trip does not get the planned reminder. Replacing or clearing the pin ends guidance. The plan lasts for the current game session.

## Integration and assumptions

The [direct ride search](../src/direct.ts) uses playable stop positions and each operating direction's service calendar. It checks departures within the next hour, including adjacent service days, and looks for a later eligible stop before any city exit. Local terminal stops may be used to alight. Services with a single eligible platform cannot provide a two-stop trip inside Dallas. There is no transfer search or continuation onto another operating run. The original schedules, vehicles and boundaries are unchanged.

Each walk is limited to 1,320 feet straight line. The two walks together must be shorter than going directly on foot. The boarding estimate uses the player's walking speed plus a 15-second allowance. Crossings, buildings, grades and entrances can make the real walk longer. Recommendations compare scheduled arrival plus the estimated final walk, keeping the earliest finish per direction. The list updates while open on a change of game minute or after moving 100 feet. Timing and distances are estimates, with no guarantee the player will catch the vehicle.

Fetched main advanced from `6af13cd` to `1b875df` with 13 commits across the Atlas website, street register, shared map rendering, Project site and hosting. Reviewed the overlap. This feature branch keeps its existing embedded Atlas and packaging. No merge or deployment changes. The new game code uses the existing player-facing service plans. A future integration should reconcile generated HTML, the shared build entry point and the embedded map with the newer website work.

## Verification

[QA log](player-experience-2-12-qa.txt) · All 24 grouped steps passed on the final build. The [direct ride checks](../tests/direct.cjs) use the packaged game with simulated browser and renderer surfaces. They sampled 264 options spanning 47 directions over the four calendar settings, including 19 departures after midnight. They checked ordering, walking allowances, city exits, navigation, cancellation and missed departures. An initial test advanced an occupied ride in one step beyond the game's 120-second catch-up cap. The corrected test uses short intervals. The final Places rerun also reproduced the 6:03 PM Skillman example from the boarding platform with the scheduled vehicle, automatic reminder, doors at Elm & Akard and Downtown pin after stepping off. This sample does not validate every origin and destination combination.

**Existing review tab** · Continued the saved 22 Beckley via Lakewood trip, paused, and stepped off at Sixth & Starr. From Oak Cliff, searched Places for Downtown. The list included 20 Skillman, 23 Lakewood and 19 Abrams. Inspected a 320 × 568 expanded view. The first pass exposed a focus reset on returning to the results. The final build kept keyboard focus on the selected 20 Skillman row after Back at 390 × 844. The 6:03 PM departure showed a 64 ft walk to Sixth & Starr, a 6:16 PM arrival at Elm & Akard and 252 ft to Downtown. Guidance returned to the street with line, time and distance on the mini-map. Reopening the plan from the game menu and cancelling it cleared the pin and menu entry. The clock stayed paused at 6:01:34 PM. Checked the map and timetable at 844 × 390 and at normal size without horizontal overflow. Left the plan open for review on the same tab with the map centered on the boarding stop and no active guidance. No console errors observed. Boarding the suggested vehicle and the onward journey were checked in simulation.

Browser viewport checks use desktop input. Physical phones, route accessibility on foot, touch keyboards and hardware frame rates remain unverified.

## Archive

Updated `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html` in place. The rolling HTML, `index.html` and `dist/index.html` match at 76,029,966 bytes with SHA-256 `c25e1d2a63f2b4ad6e84b588202fb38df1990644c1e6b43d1e6d3146c2fb3c86`. The local feature commit, integration notes, test record and private catalog entry form the lighter archive. No ZIP, upload, merge or publication.
