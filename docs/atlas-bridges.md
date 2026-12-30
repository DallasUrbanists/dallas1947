# Atlas Phase 05 · Bridges

[Open the Triple Underpass](../atlas/index.html#bridges/BR-001) or search **Bridges** for Triple Overpass, Dealey Plaza, a street name, `UT-N` or `BR-001`. Select a road or a track to see its position in plan, the view looking east and the grade of the road under the tracks. Use **View on map** to locate the crossing. **Inspect crossing** returns to the sheet. In the game, open the Atlas while on foot to visit a selected passage with **Walk here**. Switch on **Audit mode** for evidence and remaining margins.

## Interactive model

Click a street or rail line in **Crossing plan**, choose a street in **Looking east**, or use the selector or numbered track buttons. The model turns toward the selected passage. Green marks the road and orange marks a track. **Cutaway** hides the deck over the streets. Choosing a track restores the deck automatically.

Drag to orbit, scroll or pinch to zoom, and use **Reset view** to return to the selected passage. With focus on the canvas, the arrow keys rotate, + and − zoom and Home resets the camera. Reduced motion skips the camera transition.

[The viewer](../atlas/bridge-view.js) renders a clipped section through the abutments with the game's bridge geometry, grade controls and operating rail axes. The cut edges and highlight colors are for inspection. A browser without WebGL 2 retains the diagrams and measurements.

## Audit boundary

One `BR` identifies a continuous structure or a group of openings with shared supports. A bridge, viaduct, footbridge, trestle or significant culvert can each be a record. Index the names used from both levels. Keep pedestrian and water passages with their parent crossing. The initial register implements a rail bridge over streets with walks. It has no water passage. Other structural types will need their own geometry and clearance rules.

For `BR-001`, inspect the deck, three roadway openings, both pedestrian portals, two internal pier walls, exterior abutments, wing walls, balustrades, lighting and drainage transitions. Include the approaches up to their grade ties. Changes to a through route beyond these ties belong to its street or railroad audit.

| Feature | Limits and control |
| --- | --- |
| Lower roads | `RD-003` Elm westbound, `RD-001` Main two-way and `RD-002` Commerce eastbound. Elm has the north walk and Commerce the south walk. The street links identify the parent streets. Their existing block surveys begin at Houston. |
| Ground | `plaza-road` runs from survey X −405 to −96 m, from the western approach to the Houston side. The three streets share the cut, with the middle road joining the west approach within it. The low point at X −235 m is 7.3152 m below local zero. |
| Upper path | `terminal-leads` extends from survey Z 35 to 134 m, joining ground at both ends. The track axes cross the deck obliquely at local zero. The deck edges are at X −270.5 and −199.5 m. |
| Rail references | `UT-N` is provisional until the railroad register. Leads 1–8 correspond to terminal tracks 2–9 in the game. Odd leads serve arrivals and even leads serve departures. The 23 approach paths share eight physical axes across the openings. |

[Surface and structure controls](../model/elevations.json) supply the deck, cut, portal geometry and clearance allowances. [The crossing compiler](../model/crossing.mjs) fits the existing street paths at the portals and resolves the [terminal approaches](../transport/railroad.mjs). The game and Atlas read the same compiled record. [Terrain](../src/elevation.ts) supplies ground heights, landings and level transitions. [Structure geometry](../src/bridge.ts) uses those heights. Only the ends of the deck link to ground. A crossing on the plan creates no turn between road and rail.

The northbound Twin Star Rocket uses the existing 4.6 m/s departure restriction for the first 1,150 m to keep clear of the Gulf Coast Special on the revised approach. Timetable entries are unchanged.

## Evidence and model decisions

The [Dealey Plaza Historic District nomination, section 7, page 5](https://npgallery.nps.gov/NRHP/GetAsset/NHLS/93001607_text#page=5) describes a descent of approximately 24 ft from Houston, 40 ft roadways and 10 ft outer walks. It reports approximately 425 ft along Main and 495 ft on the curved approaches. The [1945 map, sheet 11a](https://digitalcollections.smu.edu/digital/collection/agr/id/2) provides corridor context.

Raising the railway alone would lose the descent from Houston. Splitting the difference between rail rise and road cut would need an independent rail elevation tie. The pilot holds the terminal grade and lowers the roads by 24 ft. Interpolated grades use the mapped approach joins. The datum is local and the exact grade breaks remain unresolved.

Compare the [Bureau of Public Roads view toward Oak Cliff and the earlier construction view toward downtown](https://flashbackdallas.com/2022/12/23/triple-underpass-ca-1936/) with the **west** and **east** game views below. From the plaza the three roads converge beneath a long horizontal rail deck. From the west the skyline rises above the balustrade. Both references distinguish narrow outer portals from the three road openings. The game simplifies pier caps, wall slopes and landscaping. The [later Oppenheim photograph](https://texashistory.unt.edu/ark:/67531/metadc2580619/) provides additional context for lettering. It cannot date the signs to 1947.

The track inventory comes from service assignments. Deck thickness, rail spacing, wall sections, pedestrian ceiling, lamps, signs and grates are modeling estimates. Stairs are unresolved and omitted. Grates mark the sag along both gutters. The game does not simulate flow or underground drainage.

## Checks

The build rejects missing approaches and negative margins. The lower envelope uses the highest pavement under the deck including the portal edges, allowing for lights and markings. The minimum modeled road headroom is 5.579 m against a 3.9 m vehicle and a separate 5.5 m overhead allowance. That allowance makes no claim about installed wire. Each raised outer walk has at least 3.309 m of headroom against a 1.905 m pedestrian envelope. Lateral checks include the walk dividers. The rail check reserves 1.75 m on either side of each axis and measures spacing perpendicular to the tracks. All figures apply only to the game.

1. Run `npm run build` and `npm run test:bridges`. [The traversal checks](../tests/bridges.cjs) follow the three roadways, two walks and eight leads in both directions, independent of scheduled traffic direction. They check support, camera continuity, saved levels, arrival, gutter grades, vehicle bodies and operating train paths. Both directions of Route 35 are checked on their scheduled paths through Main. The tightest modeled lateral margin on those two paths is about 0.75 m.
2. Run `node tests/bridge-browser.cjs` with Playwright and Chrome available. Set `CHROME_PATH` if needed. This checks the offline Atlas, mobile layouts, evidence, search, links and visits from inside the game. It writes `reports/BR-001.png` and `reports/BR-001-phone.png` plus the five inspection views.
3. Inspect [west](../reports/BR-001-west.png), [east](../reports/BR-001-east.png), [walk](../reports/BR-001-walk.png), [deck](../reports/BR-001-deck.png) and [drainage](../reports/BR-001-drainage.png). Check for blocked portals, flat terrain across the cut, a break in the walk, floating fixtures and seams at the sag.
4. Run `npm test` for the full project regression including the scheduled passenger services, the synthetic elevation fixture and the real crossing.
