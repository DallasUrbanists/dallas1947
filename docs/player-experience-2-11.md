# Dallas 1947 · Player Experience 2.0 — 11

December 30, 2026 · [Previous prototype](player-experience-2-10.md) at `547d6e6` on `feature/player-experience-2`. Fetched main through `6af13cd` was already included. Private review only.

## Try it

- Open **Current journey** aboard a scheduled vehicle and choose **Route map** or **Timetable**. Choose an upcoming stop on this very trip. **Remind me at** adds a reminder while you stay aboard. The same control cancels or moves it. **Jump to stop** is a separate action that changes the time and moves you off the vehicle.
- Open **Places** and preview somewhere along the ride. A nearby upcoming stop can be selected directly from the place card. With a destination already pinned, look in **Current journey** for the same suggestion. The regular reminder selector still lists other stops. Pins and reminders can be changed independently.
- From a paired panel, open the journey strip and use **Back**. On compact screens the paired map and any expanded panel return with your selection. **N** opens the journey from a travel panel and returns to it when pressed again outside input fields. Try opening a departure on a place card, then using **Places** to return to the same card and its departures.

## Integration and limits

This pass connects the [onboard controls](../src/onboard.ts) with [timetables](../src/transit.ts) and [place cards](../src/places.ts). A timetable action matches the occupied service key, service day, trip and eligible stop index. A different departure on the same line cannot set a reminder for this ride. Actions recheck the run, previous reminder and stop at activation. The reminder uses the existing arrival, speed, bell and optional pause behavior. Neither the destination nor the vehicle changes when setting a reminder.

Place and pin suggestions choose the closest upcoming call on the current run within 1,320 feet. Ties favor the earlier call. The distance is a straight line from the stop to the selected point. This is a proximity estimate. It does not account for walking paths, platform access, barriers, transfers or a later through-service run. The eligible calls come from the existing simulator, including its boundary cutoff. No schedule, historical data or standalone Atlas workflow changed. The [navigation changes](../src/navigation.ts) preserve the travel tabs during a journey check. On returning from the compact journey view, the map reopens on the selected place or service. An arbitrary manual pan may be reset.

## Verification

[QA log](player-experience-2-11-qa.txt) · The first pass found a misplaced label expression. It interrupted directory rendering and printed a function in a timetable button. The corrected build passed the build and all 23 test commands on a complete rerun. The [onboard harness](../tests/onboard.cjs) checks the exact trip, a different departure, stale actions, pin and place suggestions, cancellation, time and vehicle continuity. The [cross-frame checks](../tests/game-navigation.cjs) cover the linked place board, return from Current journey to an expanded map pair, trip identity, balanced history and separate on-foot and onboard labels. These use the packaged scripts and simulated browser and graphics surfaces.

**Existing review tab** · On the corrected build, continued 22 Beckley via Lakewood at Sixth & Starr. Transit listed 81 services. The open stop offered Jump to stop. Choosing Beckley & Seventh at 6:05 PM offered a reminder. Selecting 6:20 PM hid that action and preserved the original reminder. Returning to 6:05 restored cancellation. At 320 × 568, N opened Current journey from the expanded panel and N again restored the expanded timetable with the same stop, trip and paired map. The reminder and jump controls fit without horizontal overflow. At 844 × 390 the Oak Cliff card suggested Sixth & Crawford at 1,031 ft. Moving the reminder changed the journey strip from Beckley & Seventh to Sixth & Crawford. Cancelled the test reminder, restored the normal viewport and left the same tab paused at 6:01:32 PM on the bus with Oak Cliff beside the map. No console errors observed on this pass.

The browser checks use viewport overrides and desktop input. Physical phones, cutouts, screen readers and device frame rates remain unverified.

## Archive

The same `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_2.0.html`, `index.html` and `dist/index.html` match at 76,021,262 bytes with SHA-256 `3b0f063526d9eebf21b8581ac0917e69d1135dba8f945b15fc9226939ce9b26a`. The local commit, this record, grouped test log and private catalog entry are the lightweight archive. No new ZIP or separate prototype HTML, upload, merge or publication.
