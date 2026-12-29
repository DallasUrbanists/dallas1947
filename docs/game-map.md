# Game map · Prototype 52

## Forest and the Phase 0 streets

Open **Game map → Layers → 13**. The trial now runs 3.75 miles from Commerce at Record to Forest at Myrtle. D35 (May 1942) names Jefferson and Commerce. D560 reconstructs the earlier Exposition and Second path. The test shares 12 through Parry, turns at Second and follows Forest toward Myrtle. The 289 ft connection uses D444 object 165338 as a proxy, with an assumed 44 ft width. The Downtown turnback and the precise position at Myrtle are estimates.

Each run has 23 intermediate visits and takes 21 min 49 sec including dwell. The existing branch headways give 53 starts on Friday, 59 on Saturday and 43 in the optional Sunday trial. Selecting Sunday still excludes five unconfirmed signs by default. Times, positions and return movements are modeled.

The visible street inventory is now limited to streets used by at least one of the 35 modeled signs. A crossing alone does not count. Keep adjoining segments of a served street within the previous study area. 54 Downtown IDs move to the reference view. The 569 active street and track IDs include 62 adjoining IDs. The service index records why each ID is retained. It does not imply every listed sign runs the entire street. **Phase 1 street references** and the independent GIS comparator preserve the research network.

## Dallas County

Open **Layers → Dallas County** to fit the county and hide the exterior tint. Use **Shade outside Dallas** to restore it. The map uses local feet and the existing world origin. The county extent has no effect on the 1947 city limits.

- 18 rail corridors combine local period traces with surviving rights of way and inferred connections. D622 provides a modern alignment guide. D626–D631 guide omissions and reconstruction. The 1955 Garland cutoff and the closed Corsicana interurban are omitted. D43 supports retaining Central Track on March 2. The county model generalizes yards, sidings, grades and junctions. It implies no passenger operations or connection at crossings.
- D623 and D624 provide modern streams and water bodies. D625 supplies a continuous Trinity main stem. Two estimated links close Elm Fork gaps. Channel widths vary for legibility. Water geometry receives no historical completion credit.
- The private county package preserves the geographic build, join audit and timetable exports. Refresh raw sources separately from the reviewed output. County context is independent of gameplay and the scored survey.

## Prototype 51 · Friday and Saturday operation

Open **Game map → Layers** and choose Feb 28, Mar 1 or Mar 2. Switch dates on the fleet, a route or a stop. Select a route and choose a departure for its terminal arrival and intermediate times. The clock simulates all services in the selected scenario. Single-route playback remains accelerated.

## Illustrative Dallas timetable, 1947

All 35 destination signs share the same track, stops, running speeds, boarding dwell and five-minute recovery as Prototype 50. Friday and Saturday default to all signs for comparison, including the five trials. Sunday still starts with 30. Each date supports a 30-sign baseline, any one extra trial or all 35. The Sunday evidence view always opens on Sunday. Neither date selection nor playback changes the March 2 map, research scores, game calendar or Typical Dallas.

| Departure date | Operating assumptions | Service windows for tests 18 and 32 |
| --- | --- | --- |
| Fri Feb 28 | First band at 5:30 am. Commute headways of 9, 10 and 15 minutes for trunks, locals and branches. | 6:30–9:30 am and 3:30–6:30 pm, every 15 minutes |
| Sat Mar 1 | First band at 6 am. From 10 am to 6 pm use 10, 12 and 15 minutes. Higher evening frequencies than Sunday. | 7–10 am and noon–2 pm, every 20 minutes |
| Sun Mar 2 | Unchanged four-band estimates from 6 am. No special holiday extras. | Optional all-day trials from Prototype 50 |

Times are local to Dallas. Small route offsets stagger starts. The last origin departure is before midnight. The next weekday is printed for late calls, arrivals and returns. A vehicle finishing after midnight stays under its departure date. No Thursday carry-in or continuous overnight service is asserted. Empty returns do not create passenger departures.

The May 31, 1946 Dallas Craftsman notice D250 describes morning and afternoon rush periods and suggests shopping between 10 and 4. The separate gameplay demand model emphasizes Saturday shopping and theaters. Neither supplies timetables. The D35 Parkview transfer instructions motivate a limited test. Applying limited hours to 32 is an assumption. D77 supplies a citywide scale check only. D260 describes relief duties, not public first departures. No dated operating sheets, school extras, special orders or actual movements are inferred.

See serviceDates and serviceFor in roadmap/route-stops.js for the exact intervals. Set DALLAS_WEEKEND_EXPORT to an output path during npm test for machine-readable boards, offsets, fleet duties and totals. Event fields are vehicle, sign, start, end and empty return flag. Times are seconds from local service-day midnight and can exceed 86,400.

## Prototype 50

**Game map → Layers → Five trial routes** opens the historical review for Sunday, March 2, 1947. **Sunday fleet** starts with 30 estimated destination signs. Add any one trial or select all 35 for a stress test. Selecting a held sign for inspection shows its dashed trace without dispatching vehicles. The study map, search, stops and single-line player retain all alternatives.

| Sign | Route evidence | Sunday assessment |
| --- | --- | --- |
| 13 Forest | D560 describes a 1940 route via Exposition and Second to Myrtle. D35 lists Forest and appears to show 13 near Fair Park. | Unknown. Prototype 52 adopts the earlier path. Verify exact turns and Sunday operation. |
| 18 Parkview | D36 reports conversion in May 1947, supporting earlier rail service. | Unlikely. D35 feeders 46 and 48 direct Sunday riders to Mount Auburn. Five years separate those instructions from the target date. |
| 19 Abrams | D35 shows other services along Abrams. D80 names Abrams in 1949 and D78 supports 19 in 1953. | Unknown. No separate 19 established in March. |
| 30 Marsalis | D35 shows the Beckley 22 loop reaching Marsalis and Saner. D80 and D78 are later. | Unknown. Keep 22 without assuming a second bus. |
| 32 University Park Express | D35 shows 32N and 32S. D80 refers to multiple expresses. | Unknown. No day codes found. One trial cannot represent both variants. |

The evidence distinguishes a line’s existence from its Sunday schedule and actual dispatch. None of these five has a confirmed March 2 run or a confirmed suspension. The baseline is a modeling choice. No claim of confirmation for the other 30 is implied. D34 describes a 1942 reverse timetable, unavailable here. D80 mentions a Sunday **newspaper**. Its changes were effective September 12, 1949.

The route-level review, source links and inclusion policy live in `roadmap/fleet.js`. A baseline day has 1,716 starts. Testing Parkview adds 58, each other trial adds 43. Keep the previous alignments, stops, travel times, simulation assumptions and the separate Typical Dallas model unchanged pending dated operating evidence.

## Prototype 49

Choose **Game map → Layers → Sunday stops**. The first 17 buttons cover the additions. **Other Sunday routes** holds the original 18. Pick a departure to update every stop and the terminal arrival. Click a stop for the other departures and any shared signs. For movement in clock time choose **Sunday fleet**. The single-line controls animate the geometry at an accelerated pace.

## Sunday, March 2, 1947 · Dallas local time

All 35 destination signs now use the same stop model in the route inspector and fleet. The 17 additions contribute 444 intermediate visits, 867 starts and 23,556 timed calls. Across all 35 signs the model has 1,272 intermediate visits, 936 display platforms, 1,946 origin departures and 75,472 timed calls. Origins and terminal arrivals are separate from intermediate calls. Twenty-four starts finish on Monday. Sunday owns the simulated starts, and Monday arrivals retain their calendar date.

| Pattern | Signs added | 6–9 am | 9 am–6 pm | 6–10 pm | 10 pm–midnight |
| --- | --- | ---: | ---: | ---: | ---: |
| Trunk | 6 | 20 min | 12 min | 15 min | 30 min |
| Local | 2, 5, 7, 8, 9, 15, 28 | 30 min | 15 min | 20 min | 30 min |
| Branch | 13, 19, 21, 25, 26, 29, 30, 32, 33 | 30 min | 20 min | 30 min | 60 min |

These are the earlier fleet scenario's starting intervals and staggered offsets. Frequent service on 6 matches its modeled partner 1. The local tier covers established corridors and matches 2 with 16 and 5 with 15. The branch tier limits assumed service on shorter, peripheral and uncertain workings. These are simulation choices. There is no dated run card establishing these hours, speeds, stops or a Sunday or holiday exception. D77 records vehicles only. D250 concerns shopping and worker demand. No weekday peak rule was applied.

## Placement and evidence

- Read D35, May 1942 operator key, for corridors and transfer references. Feeder 42 names Seventh and Bishop. Feeder 43 lists Belmont and the reverse-direction Bryan crossing is inferred. See also 40 for Lemmon and Greenway, 44 for Harwood, 53 for Ervay and 56 for Kessler. These references confer no boarding rights or timed transfers.
- D153 and D154 concern a single 1946 trip. Lamar at Young and Main are useful anchors for 6 in the opposite direction. D22 and D53 inform the 2/16 pairing. D78 and D80 describe later networks. Keep the earlier route qualifications below.
- The new calls follow mapped approaches at about 65 feet before selected junctions. Prioritize intersecting services and major streets. Use a minimum separation of 320 feet in the core, 570 feet elsewhere and 1,850 feet on the express trial before fitting to established platforms. Match 68 Downtown visits to earlier same-direction stations. D444 supplies approximate crossing coordinates only. The junctions can be reference streets outside the active scope. No new street or track geometry was added.
- The Trinity viaducts have no intermediate boarding. Sparse coverage near Corinth south of Morrell and along the Gilford airport approach remains open. Seek period stop orders, a timed Sunday sheet, holiday amendments and dated terminal plans.
- Each new register visit contains distance in feet, display name, approach ID, cross street ID or numerical D444 control, evidence key, Downtown flag and optional platform fit flag. Empty evidence keys indicate junction estimates. All trip IDs derive from the sign and start second. Platform sharing does not merge visits.
- Use 14 mph by streetcar, 15 by trolley coach and 16 by bus, including junction delay. Allow 15 seconds per call and five minutes for recovery. The vehicle reaches each call 15 seconds before its departure. Empty returns make no passenger stops. The all-sign case uses 83 streetcars, 55 buses and 8 trolley coaches. Omitting trials 13, 18, 19, 30 and 32 gives 1,716 starts with 75 streetcars, 43 buses and 8 trolley coaches. No overnight carry-in or actual historical dispatch is asserted.

Run `npm test` with DALLAS_STOP_EXPORT, DALLAS_SUNDAY_EXPORT and DALLAS_FLEET_EXPORT set to three distinct JSON output paths for the stop, timetable and fleet records. The estimates belong to the roadmap. The playable simulation, dated research checks and Typical Dallas are independent.

## Archive · Prototype 48

## Junius Heights and Highland Park

The matching paths are deliberate. The May 1942 operator key D35 gives south on Lamar and east on Main for 3, west on Main and north on Lamar for 4. The earlier pairing in D560 and the September 1949 grouping in D80 bracket the target. D155 documents westbound boarding at Main and Murphy before 1941. The later Cole Avenue name in D78 is retained as evidence of change. None proves every March 2 turn or stop.

**3 eastbound** runs from Hillcrest at University by SMU via Hillcrest, Cole, Bowen, McKinney, Lamar, Main, Columbia, Beacon, Tremont and Paulus to Gaston. **4 westbound** uses the reverse physical cuts and separate visits, timing and destination sign. This removes drift between the vehicle paths. Both had run 9.46 miles. Each now covers 9.35 miles, counting one direction.

- D35 shows the black rail trace meeting red service at University. Cut the previous extension to Daniel. The SMU destination in D560 supports the area. A dispatch order or dated track chart would settle the exact limit.
- The prior Bowen jog was near Sneed. Use the D444 McKinney–Bowen and Bowen–Cole junctions. The 1942 diagram controls the choice of streets. The surviving axes control the fit.
- Read the north turn on Columbia as Beacon. Henderson was the earlier model choice. Preserve Columbia at Henderson as a crossing, with no turn there. The east arm continues on Tremont and turns north on Paulus. The D35 feeder directions support the Gaston vicinity. D561 dates the disruptive Abrams extension much later, so remove the two Abrams crossing visits. Earlier descriptions of the columns and Ridgeway concern earlier development.
- No direct Sunday trip sheet surfaced. Precise terminal tracks, boarding sides, layover locations and headways remain estimated. March 2 is a simulation. No Friday or Saturday operation is asserted here.

## Remaining review

The 20 signs below finish a review pass across all 35, including a second look at 16 for the Ervay connection. Signs 6, 13 and 30 retain their previous physical paths. Inferred working limits are suitable for vehicle testing. A downtown cut or shared terminal does not establish historical through service. Distances compare one modeled direction in miles.

| Sign | Before → after | Modeled limits | Comparison and open question |
| --- | --- | --- | --- |
| 2 Ervay | 6.66 → 8.09 | Edgefield at Kings Highway → Colonial at Emery | D22 and D53 favor Ervay–Seventh. D35 turns via Record, Commerce, Austin and Main. D560 supports Colonial to Emery beyond the Forest junction. Exact terminal inferred. |
| 3 Junius Heights | 9.46 → 9.35 | Hillcrest at University → Paulus at Gaston | D35 south on Lamar, east on Main. Continue by Columbia, Beacon, Tremont and Paulus to Gaston. D561 supports Tremont. D560 and the later D80 support pairing with Highland Park. Beacon replaces the Henderson detour. Exact stopping point inferred. |
| 4 Highland Park | 9.46 → 9.35 | Paulus at Gaston → Hillcrest at University | D35 west on Main, north on Lamar. Follow McKinney, Bowen and Cole to Hillcrest at University by SMU. The black rail trace ends where red express service continues north. D155 supports westbound boarding. D78 uses the later Cole sign. University is an estimate. |
| 5 State | 7.68 → 8.08 | Lancaster near Hobson → State at Haskell | D35 north on Austin via an estimated Wood turn, east Commerce, north Lamar, east Elm and north St. Paul. Restore State beyond Hall toward Haskell per D560. D80 describes the later end of State–Trinity Heights. |
| 6 Myrtle | 9.63 → 9.63 | Matilda at Mockingbird → Myrtle at Lawrence | D35 uses Commerce and Austin. D153/154 favor a later Myrtle–Belmont working. Test the reverse of 1 through St. Paul, Elm and Lamar, then Forest and Myrtle. The westbound downtown turns remain provisional. |
| 7 Harwood | 3.50 → 2.11 | Commerce at Market → Harwood at Grand | D35 east on Commerce and south on Harwood. Grand feeder 44 and D560 favor Grand over the Marburg extension. No confirmed Sunday transfer or March layover. |
| 8 Oak Lawn | 5.04 → 4.89 | Commerce at Harwood → Prescott vicinity | D35 loop via Commerce, Lamar, Elm and St. Paul. Follow McKinney, Bowen, Cedar Springs and Throckmorton toward Prescott. The precise western bend and terminal are uncertain. D80 is later. |
| 9 Crosstown | 4.30 → 2.73 | Cole at Haskell → Parry at Exposition | D35 avoids Downtown. Follow Haskell across the Cole and State lines toward Parry. Withdraw the unsupported Hall extension. The Cole handoff and eastern turn are model limits. |
| 13 Forest ? | 3.52 → 3.52 | Commerce at Record → Forest near Second | D35 shows Forest north on Jefferson (Record) then east on Commerce. Harwood and Forest are a test connection. The sign is unclear and D78 uses a later number. Neither this number nor the endpoint is verified. |
| 15 Trinity Heights | 7.68 → 8.09 | State at Haskell → Lancaster near Hobson | D35 west on Commerce and south on Record to the rail viaduct. Follow Eighth and Corinth toward Lancaster. D80 supports the earlier State pairing. Southern limit estimated, with no confirmed layover. |
| 16 Seventh | 6.66 → 8.09 | Colonial at Emery → Edgefield at Kings Highway | D22 and D53 support Ervay–Seventh. D35 and D560 favor Colonial to Emery beyond Forest. Follow Main, Market, Commerce, Record and Seventh. Edgefield is inferred. D608 describes a possible earlier turn at Tyler. |
| 19 Abrams ? | 5.79 → 5.69 | Elm at Houston → Abrams at Mockingbird | Later evidence only. D78 names Hawkins and Pacific after Elm. Test this turn in place of Good, then Gaston and Abrams. D80 does not confirm the number or extent in 1947. |
| 21 Akard | 2.42 → 1.55 | Commerce at Market → Akard at Corinth | D35 east on Commerce and south on Akard. End at the Corinth crossing near Parnell. The earlier Lamar extension to Forest is unsupported. Exact loop unresolved. |
| 25 Greenway | 6.95 → 6.93 | Elm at Akard → Lovers at Elsby | D35 east on Elm, north on Ervay. Test Douglas and University with the Kenwell, Newmore and Roper jog to Lovers. Approximate loop limit. D80 is later. |
| 26 Lake | 3.47 → 3.71 | Field north of Elm → Maple Springs bend | D35 south on Field, west Elm and north Griffin. Test Maple toward the Lake and Maple Springs junction. The service split toward Denton Drive and exact endpoint remain uncertain. |
| 28 Lemmon | 6.42 → 6.43 | Olive at Elm → Gilford approach | D35 shows southbound Olive and eastbound Elm. This outbound model retraces Olive, then uses McKinney, Bowen, Cole and Lemmon. The Hawkins loop and outer working at Gilford remain open. |
| 29 Love Field | 5.49 → 5.26 | Elm at Akard → Thurston approach | D35 via Elm and Ervay. Model the 29W Maple approach toward Thurston. The other airport movements, including the Gilford branch, remain separate research questions. No confirmed airport boarding point. |
| 30 Marsalis ? | 5.75 → 5.75 | Elm at Pearl → Marsalis at Saner | Test D78 west on Elm and south on Houston to Marsalis via the road viaduct. D80 mentions Marsalis later. Saner is a provisional limit and service under this sign in March is unverified. |
| 32 University Park Express | 7.42 → 7.36 | Elm at Lamar → Southwestern at Hillcrest | D35 separates 32N and 32S. One test working uses Elm, Olive, McKinney, Bowen and Turtle Creek toward Preston and Southwestern. The Hillcrest cut, express stops and Sunday operation remain uncertain. |
| 33 Kessler | 4.31 → 4.49 | Main near Pearl → Stewart at Windomere | D35 approaches west on Main. Use Market, Commerce, Houston viaduct and Colorado with the Edgefield and Stewart approach. Model a handoff at Windomere. The full loop and Kessler Parkway connection remain open. |

## Geometry and verification

D35 is a schematic. D560 is a retrospective 1940 reconstruction. D78 and D80 are later, and D444 supplies modern control points only. Keep the D22 photograph and D53 equipment history for the 2/16 pairing. The D104 estimates make modern Throckmorton pass through an Oak Lawn building. Retain both footprints and fit a provisional 32-foot section between them. The southern State extension through former blocks, the Oak Lawn bend toward Prescott, 9 at Cole, 21 near Parnell, the Lake and Love Field branches and the Kessler loop require dated detail. The model chooses one working for each. No additional branch or terminal loop should be inferred.

Twenty-one sections were added or consolidated and 16 obsolete connection estimates moved to the Phase 1 reference layer. The active set has 517 whole and 105 partly used street or track IDs including 194 downtown features. This changes map service geometry only. The separate citywide route-finding benchmark and playable game streets keep their prior scope.

Checks use the actual exported fleet paths, rounded controller tracks and the Phase 0 street subset. All 35 scheduled paths total 232.575 miles when counting each sign. Six additional return paths cover 29.423 miles. At 1,401,037 sampled positions, oriented vehicle rectangles cleared 1,712 available footprint pieces and stayed on the modeled road or track surface. Tests cover missing links, reciprocal alignment, 828 visits on 18 detailed services and both fleet scenarios. This does not measure encounters between moving vehicles, unknown buildings, overhead wire or rail engineering. The 17 fleet-only signs have timing allowances rather than a surveyed stop inventory.

## Prototype 47 baseline

Open **Game map → Layers**. Choose a numbered destination, then **Inspect full corridor** for the street sequence or **Run** to follow the vehicle. The same street sections drive individual runs and the Sunday fleet. Trip lengths below compare the previous individual model with this reconstruction in miles. A destination number describes one direction. Matching ends do not necessarily imply matching paths.

| Sign | Miles before → after | Modeled movement | Evidence and decision |
| --- | --- | --- | --- |
| 18 Parkview | 7.84 → 4.45 | Record south of Young → Commerce, Austin, Main, Exposition, Parry, Lindsley, Fairview → Culver | Remove the assumed Seventh approach. Cut back about 340 feet from the previous point near Winslow to the park junction. D35 and D560 support the Fairview branch. The park location alone cannot establish the car stop. Sunday service uncertain. |
| 17 Mount Auburn | 8.29 → 4.96 | Same Record approach, then stay on Lindsley to Monte Vista | D35 and D560 favor continuing past Fairview. Refit the long straight section to the surviving bends. Keep the outer endpoint. |
| 16 Seventh | 8.29 → 6.66 | Ervay at Forest → Main, Market, Commerce, Record, railway viaduct, Colorado, Bishop, Seventh, Edgefield → Kings Highway | Replace the older Mount Auburn origin with the Ervay connection. D22 and D53 outweigh the older pairing. Carry 2 back from the same point. D35 suggests a longer western arm than the former Tyler limit. An earlier turn at Seventh and Tyler remains possible. |
| 12 Second | 10.27 → 10.27 | Brooklyn at Pierce → Marlborough, Jefferson, railway viaduct, Record, Commerce, Exposition, Parry, Second → Hatcher | Retain the ends supported by D35 and D560. Replace two straight approximations with the street bends. Hatcher is the historical cross street. |
| 10 Sunset | 10.27 → 10.27 | Second at Hatcher → reverse of 12 → Brooklyn at Pierce | D54 shows Sunset service in 1947. D80 supports the pairing later. Use one path in reverse to prevent drift between directions. |
| 14 Forney | 10.96 → 10.48 | Brandon at Pierce → Tate, Waverly, Burlington, Tyler, Jefferson, railway viaduct, Record, Commerce, Exposition, Parry, Haskell → Dolphin | Rebuild the turn toward the Forney corridor and keep the approximate eastern limit from D35 and D560. The modern Haskell alignment helps position the approach. |
| 11 Hampton | 10.96 → 10.48 | Forney corridor at Dolphin → reverse of 14 → Brandon at Pierce | Leave Jefferson earlier than Sunset. Replace the detour through Marlborough and Clarendon. Preserve the Tate and Brandon naming break near Hollywood and move the endpoint about 130 feet. The Tyler connection is inferred. D80 is later evidence for the pairing. |
| 22 Beckley | 10.42 → 10.25 | Skillman at Llano → Bryan Parkway, Beacon, Gaston, Pacific, Preston, Elm, Houston, viaduct, Marsalis, Sixth, Beckley, Woodin, Marsalis → Saner | D35 gives southbound Preston and westbound Elm. Use Woodin to approach the south end. The exact relief point is unknown. |
| 23 Lakewood | 11.01 → 10.85 | Marsalis at Saner → same stem as 20 → Gaston, Abrams, Llano → Skillman | Stay on Gaston beyond Beacon. D35 names Llano and Abrams for feeder 51 and shows arrows on Llano. Test a shared handoff one block south of the previous Vickery area and a separate empty return via Woodin. |
| 20 Skillman | 10.41 → 10.26 | Marsalis at Saner → west on Saner, Beckley, Sixth, Marsalis, Houston viaduct, Elm, Preston, Pacific, Gaston, Beacon, Bryan Parkway, Skillman → Llano | D35 favors Sixth over Fifth, Preston over Good and Beacon over Glendale. The south loop follows the Saner arrow. Llano is a working endpoint. |

### What the evidence can establish

The May 1942 Dallas Railway & Terminal map (D35) supplies the downtown directions, branches and transfer context. Jefferson in its downtown key corresponds to Record in the model. The 1946 Ervay–Seventh photograph (D22) documents the turn from Commerce to Record. The older operating pairs in D560, later notice D80 and retrospective equipment history D53 describe different dates. D36 places conversion of 17 and 18 after March 2. Record is the limit of the reconstructed approach for both signs. Their onward service and recovery remain open. D35 directs some Sunday transfers via Mount Auburn. The reduced simulation omits 18.

The Kings Court Apartments nomination, p. 4, describes a Seventh and Tyler turn in an earlier development context. The I-30 East Corridor historic resources survey, p. 60, locates Parkview Park. Neither fixes a March 1947 terminal. D444 supplies modern street shape where consistent with the historical diagram. No new timetable, boarding location or street width is verified by this review.

### Checks and scope

Fourteen new street sections connect the selected portions of the inventory. Preserve the original fragments for comparison. Phase 0 draws 528 complete features and parts of 100 others, including the playable grid, Triple Underpass and transit approaches. The stop model has 823 visits on 18 detailed runs. In the 35-sign simulation the scheduled paths total 233.098 miles counting both directions. Six distinct returns add 29.423 miles.

At 1,403,678 sampled positions the vehicle rectangles stayed within the modeled surface union and missed all 1,712 available footprint pieces. These checks cover estimated geometry only. They do not establish vehicle-to-vehicle clearance, rail engineering, unknown buildings or historical service. Removing a necessary link must disable the affected runs. Unit tests exercise both the shared and branching links.

## Prototype 46 baseline

In **Game map → Layers**, choose **1**, **27** or **31**. Use **Run** to follow the scheduled direction and **Inspect full corridor** for individual source segments. Dashed branches represent modeled empty returns. In Sunday fleet, 6 is the estimated reverse of 1. The operating points below keep the simulation continuous. They do not establish March 1947 layovers or exact stop locations.

| Destination | Previous individual run | Revised run on March 2 scenario | Evidence and unresolved choices |
| --- | --- | --- | --- |
| 1 Belmont | 9.60 mi. Crossed from Live Oak to Bryan at Peak. Cut diagonally across the Myrtle jog. | 9.63 mi, 58 calls. Myrtle at Lawrence → Exline jog → Forest → Lamar → Elm → St. Paul → Live Oak → Cantegral → Bryan → Matilda at Mockingbird. | D153 and D154 describe the same Dec 13, 1946 passenger trip. Favor that Myrtle–Belmont working over the older Ervay approach. D35 shows the jog toward Bryan much earlier than Peak. Cantegral is a fit between surviving anchors. D560 corroborates the endpoint streets, not precise track or boarding locations. |
| 27 Swiss | 3.36 mi. Started west of Houston on local Elm. Continued beyond Peak to Collett and Sycamore. | 2.49 mi, 18 calls. Griffin at Pacific → Elm → Good → Swiss → Peak at Worth. Return via Worth and Washington to Swiss. | D35 key names Griffin, Elm and Good. Follow the red line around the Peak and Worth blocks. The nearby Fitzhugh service is separate. Test one direction around the loop. Exact layover, loop direction and reverse running Downtown remain open. |
| 31 Hickory | 3.12 mi. Local Commerce stub west of Houston to Commerce and Latimer. The Hickory end stopped about 24 ft short of the junction. | 2.85 mi, 23 calls. Main at Houston → Hawkins → Canton → Latimer → Logan → Oakland at Hickory. Return on Hickory through the Latimer junction, back via Canton and Hawkins, then Commerce and Houston. | D35's lower-right key says east on Main and south on Hawkins. This supersedes the earlier project table's Commerce transcription for D35. The inset and outer diagram support the general approach and loop. Hawkins south of Commerce, Canton tie, loop handoff and return are estimates. No evidence here requires a Triple Underpass trip. |

### Evidence and checks

The May 1942 operator map (D35) predates the simulation. The 1940 retrospective (D560) helps identify streets. D444 modern centerlines locate surviving pieces, including the Exline offset, Bryan and Lamar. Do not backdate the September 1949 change notice (D80) or the June 1953 key (D78). Neither establishes the March 1947 timetable. Consult the private research register for source locators.

The fleet already tried Griffin and Main in Prototype 45. This revision reconciles those experiments with the individual lines and stop lists. The previous Downtown inputs remain available in the archived survey. Displaced calls no longer appear in the running list or search. Street IDs survive grouping and superseded road sections stay in the Phase 1 inventory. The operating overlay is separate from the citywide reference graph and gameplay.

All 35 signed paths and five distinct empty returns were checked against the scoped geometry at vertices and intervals of at most one foot. Across 1,342,984 vehicle positions the estimated rectangular envelopes stayed within the modeled corridors and missed all 1,712 mapped footprint pieces. This check excludes other vehicles, overhead, unknown buildings, dynamic articulation and real turning constraints. The all-sign scenario uses 83 streetcars, 59 buses and 8 trolley coaches. The 18 stop-level services have 864 modeled visits. No newly verified boarding poles or completed historical checks are claimed.

## Prototype 45 baseline

## Phase 0 street selection

Open **Game map → Layers**. Use **24**, **34** or **35** to run one line. The solid line shows the scheduled direction. A dashed trace shows where the estimated empty return differs. **Phase 1 street references** restores the wider inventory for comparison and search. The earlier citywide connectivity and mileage studies use that inventory and their earlier denominators. They do not measure completion of the smaller playable network.

Keep all 194 Downtown survey records, the Triple Underpass approaches and portions serving the modeled transit network, including trial signs and their operating clearance. Keep the local stubs separate. The superseded straight viaduct is retained in the source history only. Keep private tracks distinct from public roads. Every other street remains available for later review. The archive toggle does not change vehicle paths.

| Sign | Estimated run | Return assumption |
| --- | --- | --- |
| 24 Capitol | Lamar → Elm → Harwood → Ross → Peak → Capitol → Henderson → Vickery | Return via Homer and Goodwin to the pre-expressway approach. |
| 34 Vickery | Monticello near Homer → diagonal approach → McCommas → McMillan → Henderson → Ross → Harwood → Elm → Lamar | Turn west at Monticello on the return. |
| 35 Western Heights | Lamar → Commerce → Houston → Main portal → West Commerce → Edgefield → Walmsley → northern connection → West Commerce → Cement vicinity | Close the short western loop and return on two-way Main to Lamar. |

D35 supplies the 1942 routing key and the street sequences near the terminals. D36 supports the trolley coach mode for 24 and 34. D62 establishes the plaza directions. D444 locates surviving streets. The March turns, street widths outside the plaza, western connector, precise end points, northern diagonal and choice of loop handoff remain provisional. Do not use the later D78 and D80 routings as proof of March service.

The three running paths now come from the same ordered street links in the individual and Sunday views. Stops retain their original approach locations. Merge adjacent sections for review while retaining their source identifiers. The 44 ft estimate on interrupted Ross, Peak and Capitol sections joins neighboring provisional widths. Return time uses distance and assumed speed without passenger dwell. The resulting all-sign Sunday simulation uses 83 streetcars, 61 buses and 8 trolley coaches. This is a scheduling estimate.

### Maintenance

The corridor overlay in `roadmap/corridors.js` supplements the coach graph without editing the citywide input files. It allowlists complete records and separately clips partly served roads. Retain all route links, including those on the existing standalone trials, plus centerline overlaps with signed fleet paths. Avoid adding crossing streets just because they intersect. When an alignment changes, regenerate the selection and swept-body samples using the Prototype 45 research handoff, then run `npm test`. The archive holds the pinned input projection, checks, selection compiler and scope. The check includes all 35 outward paths plus three different empty returns at bends and intervals no longer than one foot. It excludes headroom, trolley wire, opposing traffic and unknown buildings.

## Prototype 44 baseline

## Street alignment and vehicle clearance

Choose **Game map → Layers → Sunday fleet → Inspect Triple Underpass**. The camera moves to Dealey Plaza. Select a sign to compare its prior conflicts and current clearance checks. Gold highlights show provisional links while the fleet is open. The citywide street inventory retains its own scope.

### Western gateway

The [National Park Service nomination, section 7, page 5](https://npgallery.nps.gov/NRHP/GetAsset/NHLS/93001607_text#page=5) (D62) describes three 40 ft roadways and earlier streets used for local access. Use westbound Elm, eastbound Commerce and two-way Main beneath the railroad. D444 supplies geometric references. The centerlines, fork, elevation and precise extent of local access remain estimates. The road graph has no connection to the railway. Rock Island and Industrial retain their junctions. The older mileage comparison still uses its original inventory.

The [1942 DR&T operator map](https://theantiquarium.com/collections/city-maps-views/products/dallas-transportation-map-1942) (D35, lower-right key) gives Downtown directions. Distinguish these from estimated turnbacks on March 2, 1947.

| Sign | Fleet path | Unresolved |
| --- | --- | --- |
| 27 Swiss | Griffin south from Pacific, Elm east, Good north | Actual start and western loop |
| 31 Hickory | Main east from Houston, Hawkins south | Commerce connection to Latimer and exact turnback |
| 35 Western Heights | West on Commerce to Houston, north to Main, west through the middle portal | D35 names Commerce. The move via Main is a directional fit, not a documented turn. |

The original 18 stop studies retain their own geometry for comparison, including the superseded local approaches. The Sunday fleet uses the revised paths. It does not transfer those stop positions automatically.

### Checks and assumptions

* Refit 22 sign paths. Reuse unrounded street spans, project onto named approaches and rebuild turns with the existing 42 ft streetcar and 34 ft road vehicle targets. Short tangents and acute turns can reduce the radius. Compare prior and current tracks independently of screen offsets. The 40 ft proximity score uses the earlier map, excluding all new links.
* The fleet overlay has 36 GIS fits and 37 estimated joins. Treat each 44 ft roadway as provisional. Reserve a 36 ft rail-only envelope for the final 110 ft of the Colorado approach, allowing a flared transition. The remainder of the exclusive railway stays 18 ft. This assumption needs a track plan. Stop streetcar centers 4 ft inside the terminal extent.
* Test a 47 × 8.34 ft streetcar or a 35 × 8.5 ft coach at intervals of at most 1 ft plus vertices. Use the same 13 ft fore and aft heading samples as playback. Test entire rectangles against the road or rail areas and mapped footprints. Reversal of a centered rectangular body uses the same envelope. The screen does not cover passing, actual track speeds or steering, overhead wires, vertical clearance, terrain, missing buildings or collisions between vehicles.
* Across all 35 signs, 14 earlier paths crossed 66 distinct footprint records. Earlier centerlines ran 26.48 directional miles outside mapped roadway or rail areas. The new 232.75 directional miles passed 1,243,657 sampled checks, including tests restricted to each sign’s own supplemental links. Shared mileage counts separately in each direction. Functional clearance depends on provisional links and widths.
* Run `npm test` with `DALLAS_TRACK_EXPORT` and `DALLAS_FLEET_EXPORT` set to writable output files. Recheck the GIS sweep when geometry changes. The private GIS 44 archive holds the pinned input snapshot, street controls, before and after reports and scripts. Public source contains only the derived geometry, evidence notes and test results.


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

Shared mileage uses a 40 ft buffer around the comparison path and divides by the selected direction's length. A rounded 100% overlap can include small divergences. Dashed lines use alternate or revised paths.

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
