# Game map · Prototype 43

## Sunday fleet and route audit

Open Game map → Layers → Sunday fleet. Choose the full 35-number experiment or the narrower 30-sign experiment. Start playback, scrub Sunday into Monday, inspect a sign or tap a vehicle to see its duty. Use the individual streetcar and coach tests to compare the earlier 18 paths. The fleet overlay is independent of gameplay, scored research, historical schedules, and the street inventory.

### Audit method

The working set is an index of possible **destination numbers**. A number is not necessarily a whole line. D35 (May 1942) maps branches and Downtown turns. D78 (June 1953) is later comparison evidence. Neither establishes the March 2, 1947 assignments. The route-by-route notes, trial identifiers, alignment coordinates and coverage measurements live in roadmap/fleet.js. The GIS 43 review archive contains the full audit, geometry controls and duty exports.

* D153 and D154 concern one 1946 incident. They link Myrtle to Belmont. Sign 6 tests returning along 1 with reversed calls. The exact Downtown return via Austin is open.
* D80 (September 10, 1949, Dallas Express p. 8) names Junius Heights–Highland Park, Sunset–Second and Hampton–Forney. Their opposite signs use the same modeled corridors. The later Main assignments cannot settle the earlier Commerce approaches. D80 also announces the end of State–Trinity Heights, tested here as 5/15. Common tracks do not establish identical stopping patterns.
* D22 and D53 favor testing Ervay–Seventh in 1946 over backdating the later Seventh–Oak Lawn pairing. Test 2/16 on that basis. Compare 16–18 in the earlier single-line tests. In the fleet, 17 and 18 have a provisional Downtown turnback. D36 places their conversion after March. D35 feeder directions 46 and 48 route Sunday transfers via Mount Auburn, a reason for caution about Parkview.
* D35 shows the Elm and Gaston trunk, Skillman and the Abrams side of the Lakewood loop. The 20/22 cycle and an extra 23 branch are provisional. D80 groups services without specifying dispatches. The projected loop handoff is not a proven layover.
* Slots 13 (Forest number unresolved), 19 and 30 (later numbers), 18 and 32 (Sunday questions) run only in the full stress test. The reduced case is also speculative. No timetable changes are asserted. Route 32 represents one express path, not every variant.
* D35 operative map references use the lower-right key, lower-left Downtown inset, and outer linework. D560 provides retrospective context only. D77 is a systemwide fleet screen.

The coverage percentage measures each line within 40 feet of game streets or the dedicated railway viaduct. Shared mileage uses the same buffer around a second line and divides by the selected direction's length. Rounding to 100% does not establish centerline identity or historical verification. Dashed corridors use working control points, including missing street sections. They are not street repairs. Check the low street matches first, especially the northern expresses, Maple, Love Field and Oak Lawn. No building clearance, rail curvature, grade separation, trolley wire or turnback certification for new paths.

### Operations

Prior Sunday start times retained. Added signs use the existing 12/15/20-minute daytime patterns. Paired signs use the same frequency. New unpaired city service generally uses the branch budget except the longer Oak Lawn, Harwood, Crosstown and Lemmon services. No frequency comes from a map. Where stop records do not transfer, allow 15 seconds per 930 ft (2,800 ft on the express) within overall running time, without creating new stop claims. Detailed runs hold at their modeled calls. Empty return timing is a conservative travel allowance.

Assign in time order, using the earliest ready vehicle at the matching terminal and sign. Allow five minutes after each arrival. Vehicles with no opposing sign return empty along their modeled path, recover and re-enter the pool. Paired signs consume existing starts. Idle vehicles remain at the terminal until their next duty. After final recovery they go off duty in place. The test starts with staged vehicles and omits depot movements, actual turn geometry, driver scheduling, traffic interactions and Saturday carry-in. It does not imply overnight service. All times are Dallas local.

Run npm test with DALLAS_FLEET_EXPORT set to an absolute JSON path to export both scenarios. Each event encodes vehicle, sign, start and end in local seconds from midnight, then the empty-return flag. Tests check coverage, unique dispatches, terminal continuity, same-mode reuse, sampled positions and recovery windows.

# Game map · Prototype 42

## Sunday service scenario

Choose Game map, Layers, then either transit test group and a directional run. Expand Full schedule for the frequency bands and departures. Select a start time to update the stop list. Shared stops show a separate departure board for each serving direction. Playback speed and historical progress measures are independent.

This is an illustrative March 2, 1947 Dallas scenario. D34 catalogs a 1942 schedule on the reverse of a map but supplies no scan. D35 supplies geography only. D36 informs mode. D77 lists 251 streetcars, 30 trolley coaches and 248 buses systemwide. D250 discusses worker and shopping traffic without Sunday timings. No operating card, Texas Independence Day override, Saturday carry-in or actual movements are established. Do not substitute intercity timetables. Replace assumptions with dated run sheets where available.

### Design choices

Minutes between starts, Dallas local time. Periods are half-open. Each row represents a service budget for play testing. A typical daytime wait of half an interval under random arrivals gives 6, 7.5 or 10 minutes. Morning and evening waits are longer. No commuter peaks.

| Lines | 6–9 am | 9 am–6 pm | 6–10 pm | 10 pm–midnight |
|---|---:|---:|---:|---:|
| 1, 3, 4, 11, 14 | 20 | 12 | 15 | 30 |
| 10, 12, 16, 17, 18, 20, 22, 23, 24, 34 | 30 | 15 | 20 | 30 |
| 27, 31, 35 | 30 | 20 | 30 | 60 |

Start with 15 minutes. Test a tighter interval on five long rail runs with at least 57 stops and no competing line at their modeled origin. Keep 17 and 18 staggered on Seventh and 20 and 23 staggered on Marsalis. Use lower frequency on the three short bus runs with fewer than 25 calls. This is a service design hypothesis, not measured demand. Preserve paired intervals in both directions where modeled. Offsets in sundayPlan repeat across bands.

Use 14 mph for rail including turns and junctions, 15 for wire-constrained coaches and 16 for buses. Add 15 seconds per call including the current departure. These rounded tuning assumptions produce roughly an hour on longer lines. Display times truncate to the minute. Starts belong to Sunday even when their stops fall on Monday. No reverse runs invented for missing directions. Peak simultaneous directional trips with five minutes of recovery are a lower-bound screen against D77, excluding deadheading, missing return legs and other services. No fleet assignment, guaranteed connection, fare, boarding or wire claim.

Set DALLAS_SUNDAY_EXPORT to an absolute JSON path before npm test to export directional starts, arrival durations and all stop offsets in seconds. The schedule, including calendar rollover, is independent of device time zone.

# Game map · Prototype 41

## Neighborhood stops

Open **Game map → Layers**, choose either transit test group and select a line. Playback pauses briefly at each modeled stop. The next stop and mileage follow the position slider. Expand the ordered list to inspect a point, navigate to its neighbors or trace a leg. Zoom in to see shared markers. Search accepts street pairs such as “Gaston Fitzhugh”.

The 200 original Downtown stop visits retain their IDs, locations and progress. There are 670 additional visits at 530 modeled positions. A visit is one line calling at one point in travel order. Calls at a shared approach can have a single marker. The first and last numbered symbols are still trial limits. No boarding is implied at those limits.

### Historical interpretation

- D35, the May 1942 operator map, gives feeder directions in its lower-right key. Entries 42, 45, 50 and 51 name Seventh and Bishop, Jefferson and Marlborough, Gaston and Abrams, and Llano and Abrams. Entries 46 and 55 distinguish Parkview at East Grand from Mount Auburn at Fairview and Lindsley. Entry 43 supplies a list of connections. Matching these to Fitzhugh crossings is an inference.
- The transfer reference describes a location, even when another modeled line uses it. It cannot prove a particular trip or exact boarding position. D300 and D301 supply street context. Some labels are normalized names from the current street inventory. D36 informs mode selection. The 1949 and 1953 sources D80 and D78 remain comparisons only.
- All extension positions are estimates. None certifies March 2 service, frequencies, curb access, fares or wire. No stop on a private viaduct or protected span is added. Long gaps remain across crossings and where named intersections are scarce, especially on Western Heights and Beckley.

### Generating and verifying

The generator intersects each directed extension with named street geometry. It prioritizes transfer references and major junctions. A 520 ft minimum between candidate junctions is a modeling choice, roughly a long block in the existing Downtown sample. Stops sit approximately 65 ft before a junction, projected onto the rounded vehicle path. Neither distance is a verified operating rule. The preview pause of 420 milliseconds is for reading the map.

Use the matching paths in the Prototype 41 GIS archive or set DALLAS_TRAM_EXPORT, DALLAS_BUS_EXPORT and DALLAS_STOP_EXPORT to absolute files named runs.json, buses.json and calls.json before running npm test. Run the archive's extract.cjs with Node from the project root to export rendered.json beside it. Run `python roadmap/gis/route_stops.py WORK` with NumPy and Shapely 2. An optional second path writes a comparison file. Rebuild and test after changes. Reconcile position IDs by line before replacing any reviewed records. Each row stores position key, display name, distance from origin in feet, approach ID, junction street IDs and optional D35 feeder reference. Playback uses the rounded path, including the original Downtown stops projected in travel order.

## Earlier corridor work

March 2, 1947 is the reference date. Open the R&D roadmap and choose **Game map** or **Photo catalog**. The standalone roadmap supports #game-map and #photos. Run `npm test` on Node 24 or later to rebuild both pages and exercise the map, research inventory and gameplay.

## Road vehicle trials

Open **Game map → Layers → Bus & trolley coach tests**, choose a line and run, scrub or locate the vehicle. Streetcar tests remain separate. These are accelerated, single-vehicle tests in the roadmap. The playable 3D routes, schedules, boarding and evaluation scores retain their Downtown scope.

| Line | Estimated movement | Map evidence and limits |
|---|---|---|
| 20 | Beckley → Skillman | Woodin, Fifth, Houston Street Viaduct and Gaston. East branch via Glendale and Bryan Parkway is an estimate. |
| 22 | Skillman → Beckley | Returns via the viaduct and Marsalis, then follows Fifth and Beckley to Saner. |
| 23 | Beckley → Lakewood | Gaston to Abrams, then west on Vickery. The loop handoff and Beckley pairing are provisional. |
| 24 | Downtown → Capitol | Ross, Peak, Capitol and Henderson. Both turnbacks need confirmation. |
| 27 | Downtown → Swiss | Good, Swiss, Collett and Sycamore. The western cut and outer turn are tentative. |
| 31 | Downtown → Hickory | Commerce approach to Latimer, Logan, Oakland and Hickory. The return ends just short of Latimer. |
| 34 | Vickery → Downtown | McCommas, McMillan, Henderson and Ross. Separate from 24 before the later through operation. |
| 35 | Downtown → Western Heights | West Commerce viaduct via Edgefield and Walmsley toward Cement. The western alignment is approximate. |

The primary reference is D35, the operator’s May 1942 map, red motor coach lines and Downtown inset. D36 supports electric trolley coach operation on 24 and 34 by March 1947. The 1949 notice D80 and later key D78 provide comparisons. They do not establish exact March 2 pairings, turns, stopping places, Sunday service or wire continuity. D300 and D301 supply street context. Trial names and staging positions can change independently of service IDs.

### Reproduction and limits

- Edit `roadmap/bus-extensions.json` in local survey feet. Each wing lists ordered spans from the Downtown cut outward. The first wing is traversed in reverse. The route test follows named Downtown links and checks the stop sequence before adding the wings.
- Regenerate with `python -B roadmap/gis/phase_index.py STUDY WORK` and the archived survey inputs. The municipal network counts only clipped streets. A second graph covers the road corridors across the city limits. Each change of street must share a turn node within one foot. Private railway spans cannot carry a coach. The Beckley drainage crossing is inferred.
- Set `DALLAS_BUS_EXPORT` and optionally `DALLAS_TRAM_EXPORT` to output paths before `npm test`. Exports include the unfitted street links, original stop associations and distance along the rounded trial path. Lengths exclude visual transit offsets. The trial turn radius is capped at 34 ft on roads and shortened where necessary. This tests connectivity, not engineering clearance, overhead power or real operating speed.

## Map controls introduced in 12.1

In Explore, open Layers and enable Transit-focus. It turns on transit when needed and is cleared when transit is hidden or Progress is selected. Changes to layers and colors crossfade. Numbered markers fan out in lane order across a common row or column. Their locations are display offsets only.

One oblong symbol spans all serving lanes at a shared boarding point. The drawing groups matching stop names on the same street axis within 12 ft along that axis. This display tolerance accommodates small differences in vehicle reference points. Distinct positions across an intersection keep separate symbols. No underlying stop records or checks are merged.

Select a modeled stop on the SVG or in a route list. View route returns to the full modeled extent with the inspector still open. Wheel, keyboard and button zoom animate, while direct manipulation follows the fingers. Reduced motion disables the transitions.

## Scope of this milestone

The SVG is a separate illustration. It never changes the simulation or its saved state. The District map remains the place for comparing Census plates. Its evidence checks, percentages and geographic memberships are unchanged.

- Sanborn D08 and survey 26 supply 847 shown footprint sections. The game also has one earlier building whose replacement outline would misrepresent it. Its record stays in the district survey alongside held and excluded sections.
- Downtown has 194 observed street reaches. Widths use the existing paving check in feet when one width is available. The display defaults are 16 ft for Lane, Prather and Exchange Place and 32 ft otherwise. No display width implies an ordinance, sidewalk or field measurement. The inspector keeps existence, alignment, right of way, pavement and sidewalk checks distinct.
- D290 supplies 363 regional street observations and 31 water features from 1934. Continued presence in 1947 is provisional. Each reach is independent. No gap is bridged.
- Transportation 01 supplies 18 modeled fragments, including the route 16 demonstration. The build runs the game's own route, stop and corridor calculations. The illustration rotates these about Record and Commerce. Offsets and stop positions on the display lanes are schematic. Numbered circles mark model limits. They cannot establish service terminals, exact boarding locations, or Sunday operation. Inspect a service for dated checks.
- The next geographic work is the municipal outline and adjacent-city context, then the GIS inventory, freeway removal and evidence-based street restoration. Preserve service lanes, alleys, pedestrian passages and lost streets. Register parks, streetcar track and rail geometry independently. Use Sanborn and dated aerials for additional outlines. No simulated grid extension or contemporary administrative polygon is drawn here.

## Review records

`roadmap/game-review.json` is keyed by section ID, street observation ID, water observation ID or service key. Example keys include C8-P16, dt-main-houston-record and transit/local/16. Store only public evidence identifiers. Keep private material in the research archive.

The seven colors summarize work under the new criteria. They do not replace the roadmap's individual checks. A shown section with a recorded height or probable or confirmed presence, a street with additional reviewed dimensions and a researched transit fragment begin as research underway. Model geometry alone is Phase 0. Review data may override the starting flags. No current record claims final approval.

Each assertion has a value and written basis. Distinguish direct evidence from estimates in the basis and retain conflicting observations in the survey. The gates in `roadmap/game-status.js` require searchLog and archive entries, then the applicable fields. Record both sidewalk sides separately in the underlying survey. For remodeled buildings prefer evidence of the earlier facade. When that fails, use the recognizable surviving appearance and flag modern features individually.

Images use unique source IDs. Record exact, photo, representative, modern and streetView flags as applicable, with sides for street views. Document visibleSides independently. A comparison links a source to a sheet with sideBySide or a count of angles for representative views. Only an explicit review with approvedBy on the approvers list, reviewed and refined can reach green. These are maintainer assertions in version control. There is no public approval form.

## Photo credits

The catalog includes unchanged previews from the research archive with their original license terms. Select a card for attribution and a map link.

- D421, [Dallas Kirby Building 1](https://commons.wikimedia.org/wiki/File:Dallas_Kirby_Building_1.jpg), Andreas Praefcke, October 2009, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- D422, [Dallas, Kirby Building detail 01](https://commons.wikimedia.org/wiki/File:Dallas_-_Kirby_Building_detail_01.jpg), Joe Mabel, May 9, 2011, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

D400, D412 and D420 are external references only. Preserve their dates and limitations in `roadmap/photos.json`. Include no raw archival scans in the distribution.
