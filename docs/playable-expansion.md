# Playable world expansion

[Player Experience 11 · Independent review and final refinement](player-experience-11.md)

[Player Experience 10 · Comprehensive regression testing, performance and final editorial review](player-experience-10.md)

[Player Experience 09 · Mobile refinement, keyboard navigation and accessibility](player-experience-09.md)

[Player Experience 08 · Location-based actions, historical information and conversations](player-experience-08.md)

[Player Experience 07 · HUD simplification, notifications and contextual controls](player-experience-07.md)

[Player Experience 06 · Boarding, onboard journey information, connections and alighting](player-experience-06.md)

[Player Experience 05 · Unified transit directory, service selection and game-native timetables](player-experience-05.md)

[Player Experience 04 · In-game map and transit navigation](player-experience-04.md) connects nearby services, places, route selection, scheduled trips and boarding stops in the game map. Future reviews reuse the same local HTML and browser tab.

[Player Experience 03 · Heads-up display and contextual actions](player-experience-03.md) groups ride and landmark actions, shows relevant stops on foot and adds shortcuts from the clock, destination and current journey.

[Player Experience 02 · Settings and controls](player-experience-02.md) separates controls, camera, graphics and HUD preferences. It preserves the two-section walking chooser and adds input-specific help, independent resets and saved sound preferences.

[Player Experience 01 · Title screen and navigation](player-experience-01.md) carries Expansion 11 into a new interface series. It adds saved-trip summaries, grouped starts, a game menu and separate navigation for the shared map during play.

[Expansion 11 · Comprehensive QA and regression testing](expansion-11.md) adds five Texas Electric calls, integrates Atlas 88, checks vehicle clearance against scenery and records interactive and automated measurements. See the [81-card coverage table](expansion-coverage.md).

[Expansion 10 · Integration and optimization](expansion-10.md) brings the Texas Electric Waco line into the playable network, keeps terminal loops clear and reduces rendering and simulation work. See the [81-card coverage table](expansion-coverage.md) and the measured comparison with 09.

[Expansion 09 · Citywide environment](expansion-09.md) opens the municipal area to walking, streams neighborhood scenery and adds Atlas walking destinations. See the [cumulative service inventory](expansion-coverage.md).

[Expansion 08 · Passenger railroads](expansion-08.md) adds Union Terminal operations and updates the Santa Fe allowance flagged in the initial audit. It includes the [regional coaches](expansion-07.md) and all earlier prototypes.

[Expansion 03 · Belmont and Myrtle](belmont-myrtle.md) supersedes the original fragment inventory and schedule limitations for signs 1 and 6. The following sections record the earlier baselines.

## 01 · Atlas 85 baseline

Parent 6d037c8d09c13ffaad36f4146db7395b7320b8bc includes the all-service map, opt-in route offsets, provisional through service and the subsequent carrier marks. M, the HUD and City map in the menu enter the same embedded document. Downtown guide retains quick visits and the dispatch diagrams. B and N remain shortcuts. The internal Roadmap stays separate.

The [coverage table](expansion-coverage.md) is generated from the built player payload, the passenger board functions and the actual game branches. Run `npm test` then `node tests/expansion.cjs`. Regenerate with `--write` when the inventory changes. Keep a change of evidence or route geometry in the shared data first.

### Geographic and operating gaps

* The renderer builds Downtown blocks and the station approach. The Atlas also covers city and county features, including generalized road traces, parks, rail, water and plan outlines. These counts are records, not complete buildings or miles of road. No assumption of a navigable sidewalk, bridge deck, public entrance or track clearance follows from a stroke on the map.
* The 1947 outline in roadmap/display.json feeds both consumers. Seven rings use the same even-odd rule as the shade. A 64 ft warning band and a walk-step guard supplement the existing smaller collision envelope. The player cannot walk from Downtown to that outer limit yet.
* The survey fit around Record and Commerce now lives in roadmap/registration.js. Grid coordinates must pass through the street projection before conversion to north-up feet. Vehicle bodies use the truck chord. Display offsets never change physics.
* The renderer indexes projected block bounds in 256 m cells and queries the current draw distance plus the eviction margin. Blocks spanning cells draw once. Previous residents still get eviction checks. Existing quality tiers, mesh budgets, progressive facade generation and landmark exceptions remain active. CPU base meshes still build up front. Citywide asset paging, predictive corridor loading and fast-ride frame measurements remain open.
* Full schedules and return signs in the pamphlets have no equivalent fleet rotation in the game. The 17 local fragments have their own short trips. The PCC shuttle and Union demonstration are separate. Regional terminal movements are scenes. Route-card vehicle families do not prove an accessible interior or an operating consist. Typical day is illustrative.
* Start physical reconciliation with 1/6. Belmont has 12 fragment calls, Myrtle has none. Check the reverse paths, track radii, grade separation, and stop access before extending dispatch. Do the same for the Denison approach before fitting an interurban. Preserve the modeled partners and provisional 7/8, 19/30, 23/22 and Downtown returns. Treat repeated municipal crossings separately. No new historical claims or timetable changes in this revision.

## 02 · Integrated map

* The game sends the Atlas a snapshot of the paused simulation each time it opens. Locate me centers on the pedestrian or passenger. The blue arrow shows their heading. The occupied vehicle has its own ring, direction and service label. Vehicle markers represent existing simulation actors only. Changes to map zoom, routing offsets or the timetable view leave actor poses and the clock alone.
* Use Layers to compare the current Downtown walking area and the March 1947 limits. The district line traces the access envelope and platform spur. It includes obstacles. Set destination adds a pin for the current session and a straight-line distance and compass direction in play. A pin can lie beyond the district. It does not imply a walkable path.
* Select a mapped stop on a local line to find Meet next. This deliberate jump advances to an existing Downtown departure. Matching requires the line and normalized stop name to agree and the two positions to be within 175 ft. This provisional join excludes the fragment terminus and needs surveyed stop IDs before expansion. The illustrative Typical day keeps its own game clock. The reference pamphlet initially shows Sunday in that mode.
* Route and station selections link to passenger pamphlets. View on map and View timetable retain the chosen date and direction. The independent Atlas has no player overlay. The Roadmap remains separate.
* Review the Santa Fe Fort Worth connection first when reconciling rail schedules. Its mapped distance divided by the fastest listed running time implies 92.8 mph including stops. Check endpoints, mileage and the schedule source before changing any data. The Denison display path has ten timetable points with only one inside and one sampled crossing. The display path cannot establish the actual boundary intercept or safe return platform.
* Automated checks compare passenger boards and geometry, exercise the game with simulated rendering and test the Atlas with simulated desktop and mobile layouts. In-app browser checks covered the standalone Atlas, M on foot and aboard, a Route 10 ride, pinning, the municipal overview and a Friday return timetable round trip for Denison. A narrow viewport is a layout check only. Physical mobile hardware, citywide throughput and full-route operation remain unverified.
