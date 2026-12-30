# Dallas 1947 · Player Experience

The current sequence follows the owner's December 30 brief. The first four commits retain their original filenames and scope. Some features crossed prototype boundaries. In particular, 03 introduced HUD work and 04 implemented the gameplay map. The final review covers the cumulative game. The links below point to the original implementation records, including those overlaps.

| Prototype | Requested scope |
|---|---|
| [01](player-experience-01.md) | Unified navigation, component standards, title screen and game menu |
| [02](player-experience-02.md) | Settings reorganization, controls, accessibility and Help |
| [03](player-experience-03.md) | Dedicated gameplay map and removal of Atlas navigation from gameplay |
| [04](player-experience-04.md) | Unified place search, neighborhoods, destinations and location cards |
| [05](player-experience-05.md) | Unified transit directory, service selection and game-native timetables |
| [06](player-experience-06.md) | Boarding, onboard journey information, connections and alighting |
| [07](player-experience-07.md) | HUD simplification, notifications and contextual controls |
| [08](player-experience-08.md) | Location-based actions, historical information and conversations |
| [09](player-experience-09.md) | Mobile refinement, keyboard navigation and accessibility |
| [10](player-experience-10.md) | Comprehensive regression testing, performance and final editorial review |
| [11](player-experience-11.md) | Independent review and final refinement |

## Morning review

Use N on foot to check departures or aboard a scheduled service to see the current journey. Select a connection, inspect its scheduled stop and use Back to return with the simulation paused. Set destination resumes play at the same location and time. Meet at stop moves to the selected service. M opens the game map. The separate Atlas remains at the title.

For evidence, see the [final review](player-experience-11.md), [automated results](player-experience-11-qa.txt) and [performance comparison](player-experience-10.md). The simulated UI traversal covers 81 services and 211 places on desktop and touch profiles.

## Private review workflow

Build on `feature/player-experience`. Copy the generated index over the existing local review file `Expansion-Review/04_Outputs/Technology/Dallas_1947_Player_Experience_03.html` after successful builds. Reload the same in-app browser tab at its existing loopback URL. Git holds earlier source and playable versions. Each private catalog addendum links the commit and review. No separate ZIPs, full Library uploads, Drive copies, production releases or permission changes.

[Integration history](playable-expansion.md) · [Route coverage](expansion-coverage.md) · [Expansion 11 limitations](expansion-11.md)
