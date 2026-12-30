# Atlas Phase 08 · Dallas Union Terminal

Reviewed December 30, 2026 against Phase 07 commit `135d636`. Facility revision `e32a0452f18b`. The reference day is March 2, 1947. The three dated boards cover Friday, February 28 through Sunday, March 2.

## Four separate audits

| Selection | Responsible for | Connected records |
|---|---|---|
| [ST-001](../atlas/index.html#stations/ST-001) | Houston Street access, midway, five passenger islands, terminal tracks T001–T010 and 43 scheduled calls | YD-001, Union building, RR-003, RR-004 and 22 timetables |
| [YD-001](../atlas/index.html#yards/YD-001) | Positioning and clearing passenger equipment. The yard references eight station tracks and adds no track mileage | 11 originating and 11 terminating runs. Through trains stay on the station board |
| [Buildings / Union](../atlas/index.html#buildings/Union) | Building shell, architectural features, address, model and gallery | ST-001. The directory uses a separate pin |
| [RR-003-L007](../atlas/index.html#railroads/RR-003/L007) | Lead 7 across the Triple Underpass | BR-001, ST-001-T008 and the yard movement into Track 8 |

For example, open [Track 8](../atlas/index.html#stations/ST-001/T008) and select Sunbeam to inspect the Houston timetable. In the embedded game, Meet train starts beside the scheduled train. [The corresponding yard selection](../atlas/index.html#yards/YD-001/T008) shows the preceding empty movement. Trace move follows the reference car on the game map. Use the midway stairs and Change platforms to transfer without crossing a live rail.

After `npm run build`, use `npm run facilities -- ST-001-T008` for the station scope or `npm run facilities -- YD-001/T008` for the movement scope. `npm run railroads -- RR-003-L007` resolves the bridge approach separately. An unqualified “Union Terminal” is ambiguous. Yard track selections always reference the station ID.

## Following a movement

Station calls, yard moves, railroad passenger services and routes at street stops use the vehicle illustration from the corresponding timetable. Select the picture or name to open the timetable. A station or yard row also preserves the service day and direction.

On [Union Terminal yard](../atlas/index.html#yards/YD-001), choose a track or select **Preview** beside a move. The selector follows the filtered board. The marker in the plan and the camera in the 3D view follow the same coach during the 67-second move. **Position** brings equipment to the platform. **Clear** takes it away. The plan compresses the approaches and shows a single symbol for each train. The 3D view uses the game's train paths and equipment meshes. The gold stripe marks the selected path.

Playback runs at 8× and starts paused with reduced motion. Drag the time slider to pause at a particular second. Rotate and zoom the model, or switch off **Cutaway** to see the shelters and midway above the train. Without WebGL 2 the plan and replay controls still work. **Trace move** opens the same path on the map.

## Limits and evidence

The historical distinction between passenger access, switching and through freight is documented. No exact March property lines or dedicated storage track positions were established. The IDs specify responsibility for the game model. They carry no claim of legal ownership.

- [ICC investigation 2903, pp. 4–5](https://rosap.ntl.bts.gov/view/dot/46819/dot_46819_DS1.pdf#page=4) locates two freight tracks on a 0.57-mile route between North and South towers in June 1945. Keep both outside the passenger numbering scheme. Neither is assigned a new alignment or counted as additional track mileage.
- The [February 1918 railway section, Union Terminal Co.](https://fraser.stlouisfed.org/files/docs/publications/cfc/cfc_19180223_supplement.pdf#page=127) describes ten parallel tracks and distinguishes main, depot and siding mileage. The later platform roster remains open.
- [Adjustment Board award 3899, p. 1](https://members.bmwe.org/awards/3d/pdf/3-03899.pdf#page=1) describes the passenger and baggage crossing at the north end in the context of the February 1947 staffing dispute. This crossing has no playable route. Transfers use the elevated midway.
- [Adjustment Board award 1554, p. 1](https://members.bmwe.org/awards/2d/oldpdf/2-01554.pdf#page=1) documents switching and hose coupling in a 1951 dispute. It gives operating context without locating the yard ladder.
- The [Sixth Floor Museum record 2003.023.0001](https://emuseum.jfk.org/objects/22629/the-union-terminal-company-operating-rules-booklet) identifies a foldout in the August 1947 operating rules. Only the catalog description was available. The diagram still needs comparison against a March plan and amendments.

## Model reconciliation

The inherited `geo-union` reservation at controls 137–141 remains provisional. Its four coarse edges index the terminal once. The detailed mesh has ten paths with 155 two-metre intervals each, bounded by local z −344 and −34 m. Do not add the coarse reference to these lengths. North and south are in the game's Record Street frame. The map uses the registered rotation and conversion to Atlas feet. The card diagram is schematic, with north at the left.

| Characteristic | Identified | Modeled and checked | Limits |
|---|---:|---:|---|
| Station tracks | 10 | 10, with 1,550 unique segments | 0 verified historical assignments, 0 disputed, 10 inferred |
| Platform islands | 5 | 5, serving 9 track faces | Track 1 demonstration, 2–9 scheduled, 10 inactive |
| Equipment | 22 movements | 11 position, 11 clear, over 13 distinct paths | Dedicated switches, storage and shop leads unlocated, total unknown |
| Train paths | 54 | 22 north, 32 south | North joins checked to 0.02 ft at the bridge. South is generalized |
| Additional freight tracks | 2 in the 1945 source | 0 newly traced | Both unresolved for the target day |
| North pedestrian crossing | 1 historical reference | 0 playable | Exact position and access rules pending |

The station endpoint residual for every operating path is under 0.05 m. The 32 south paths pass 37.85–142.76 ft from the first RR-004-M001 control and 0.51–12.86 ft from its fifth control. These are perpendicular or endpoint distances to continuous train paths. No switch or yard boundary was inferred by snapping to the shared line.

The former platform signs paired 1 and 2 at the east shelter, continuing through 9 and 10. Door positions and track centers put Track 1 alone beside the east island and the pairs 2–3 through 8–9 beside the next four. The signs now share the inventory's face function. The short ride landing moved from x −144.84 to −145.40 m at z −234.8 m to stay inside the island guard. Schedules and rail paths are unchanged.

## Verification and follow-up

Run `npm run test:union` after building. The simulation checks all 45 transfers between five islands and nine gates, 84 door positions, 21 through runs and the 22 empty moves. The passenger suite also covers 172 calls across the game calendars and 252 boardings. `npm test` includes the terminal checks. Run `node tests/union-browser.cjs` separately with Playwright and Chrome for the standalone and embedded views. It saves desktop and phone captures under `reports/`. Build outputs are `atlas/index.html` and `index.html`.

**Next assignment** — Obtain the terminal operating diagram and a dated yard plan. Register the towers and north crossing, then separate the storage ladder, dedicated leads and service points from running tracks before allocating yard track IDs. Recheck the south approach offsets and rerun the transfers and dispatch tests after any correction.
