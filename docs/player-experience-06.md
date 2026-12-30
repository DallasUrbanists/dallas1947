# Player Experience 06 · Boarding, onboard journey information, connections and alighting

Private cumulative review, December 30, 2026. Continues `b199cfd` on `feature/player-experience`. [Sequence](player-experience.md) · [Route coverage](expansion-coverage.md) · [Automated checks](player-experience-06-qa.txt)

## Review

Board a scheduled service. Use the Journey strip or N to see the upcoming stop and the next calls. Inspect a nearby connection and return with Back. Sit or stand directly from the sheet. Step off here appears only with open doors. The route map and full game timetable remain one action away. The short Downtown demonstration keeps its dedicated diagram and the Track 1 demonstration keeps its original controls.

## Integration

The new passenger sheet reads the active vehicle and the shared timetable. It looks within 500 feet of the next or current platform, displaying up to six scheduled departures in the following hour. Distances are straight-line estimates. A listed connection does not guarantee a safe walking route or a transfer. An approaching city exit takes priority over connections. The existing boarding and disembarking logic remains authoritative.

## Verification

Simulated packaged game checks covered 109 open-door departures and 81 connection returns, seat changes, exit, map restoration, touch actions and suppression of the exit in motion. The same in-app tab continued the saved Belmont journey. Inspected Myrtle & Lenway at 7:06 PM, opened the 7:20 PM Myrtle connection 117 feet away, returned to Belmont and sat down. Stand up replaced the seating action. No exit was offered while moving. No live ride on every service or device testing is implied.

## Archive

The rolling review HTML keeps the filename `Dallas_1947_Player_Experience_03.html` and matches both generated game files. 74885000 bytes. SHA-256 `3d89620b33f2160fbe0e6ca3bc8b289d60777406673699eee6b04a7667300b25`. The feature commit preserves this build. No changes to historical confidence or the prior physical clearance limitations.
