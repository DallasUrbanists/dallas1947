# Playable world expansion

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
