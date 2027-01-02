# Reconstruct a Dallas 1947 Atlas street

For scheduled batches follow the [street queue and review procedure](../../governance/automations.md) on verified main. Prepare visitor files for review. Only check live routes after an independently authorized release. Record [run provenance](../../governance/run-history.md) and use checked observations provisionally. Keep working on independent streets when the review branch freezes.

Deliver a continuous, inspectable street wherever the period alignment is defensible. Distinguish geometric completeness, historical confidence and playable coverage. A missing measurement can have a provisional model value. A documented interruption stays visible.

Work from the repository root containing both `atlas/street-register.json` and `package.json`. If the workspace contains several checkouts, locate the active worktree by its branch, existing edits and previous Atlas work. Use the named street and any requested bounds, sides or date. Default to the full historical corridor and the target in `atlas/street-register.json`. For a narrower request, inspect adjacent dependencies and change only the requested scope. For a different date, keep the March 1947 edition intact unless the user asks to change it.

## Dallas 1947 unattended runs

Use the trusted Dallas project with the `dallas-atlas` permission profile. See [the execution guide](../atlas-autonomy.md). Keep fetches inside the profile and use built-in web research for archival reading. Record unavailable sources and continue from other evidence. Keep artifacts inside the active workspace. For an edition with a reviewed decision file and complete raw cache, run `python tools/street-check.py wood --replay` with the actual slug after the final build. This combines the preflight, register and coverage checks, packaging and offline browser checks below. Use `--out ..` only from a workspace that includes the parent. Omit `--replay` to check the saved extracts without refreshing them. A non-interactive run cannot approve an out-of-scope operation.

## 1. Establish identity and scope

- Check the current worktree, branch, status and local instructions. Preserve existing edits. Read [street IDs and scope](../street-register.md), [Atlas street views](../atlas-streets.md), [block inspection](../atlas-placement.md). Pick the closest example. Use [Wood](../wood-street.md) for a fully registered street with a lost roadway, [Jackson](../jackson-street.md) for access changes, offset crossings or a traversal pilot, [Commerce](../commerce-street.md) for extended endpoints, a bridge, a spur or changing offsets, [Elm](../elm-street.md) for breaks and shared ties, or [Main](../main-street.md) for divided approaches.
- For an existing entry run `node atlas/street-audit.mjs "Elm Street"` with the actual name or permanent ID. Optional arguments are start, end and side, for example `node atlas/street-audit.mjs "Elm Street" Market Austin both`. Inspect the register, `docs/street-crosswalk.md`, `roadmap/downtown.json`, network, recovery traces, repairs, joins, retired features and shared grid pieces. For a new street, search these sources before assigning IDs.
- Trace past the current catalog limits in both directions. Bracket both ends with street directories from before and after the target. Read the preceding and following directory entries, including continuation pages and rename notices. Query directional variants before merging them. West Jackson became Pollard while West Commerce belongs to Commerce. Test aliases with a bounded audit. A plant or district name can establish the destination while leaving the gate or curb tie approximate. Establish historical names, aliases, branches, through connections, cross streets, grade separations and termini. Distinguish namesakes, disconnected sections, frontage roads, spurs and continuations under another name. Record included and excluded reaches with reasons. If ambiguity materially changes which street the user means, resolve it before editing.
- Fix a reference direction along the corridor and identify both faces. Use distance along the polyline for stationing. Main's west-to-east order, X cuts, north/south sides and Houston–Pearl grid are specific to Main. Adapt the compiler, inspector, labels, search and exports for other orientations and bends.

## 2. Maintain three linked records from the start

Keep three independent records in versioned sources. For a new street, adapt [Commerce decisions](../../atlas/commerce-model.json), its [event ledger](../../atlas/commerce-history.json) and [adapter](../../atlas/commerce-street.mjs). Store modern extracts and queries in `atlas/<slug>-{dallas,osm,queries}.json`, evidence in `<slug>-history.json` and choices in `<slug>-model.json`. Freeze each block's profile, event IDs, geometry controls, matched IDs and inherited grid pieces. Reject unexpected changes during compilation. Review new observations in a separate folder before promotion.

Join records by permanent street, segment, junction or face ID, characteristic, applicable station interval, side, direction and level. Give each observation, historical claim and model decision a stable ID. Keep source feature IDs and many-to-many matches separately. Preserve earlier editions and record supersessions when correcting a decision.

| Record | What to retain |
|---|---|
| Modern observation | Original value or geometry, units, CRS, source and feature ID, URL or query, collection or inspection date, retrieval date, scope, attribution, quality flags and any normalized value. Separate observed, administrative, planned and proposed values. |
| Historical evidence | Dated observation or change, location, affected fields, before and after values if known, effective date or bounds, source URL, page, sheet or image locator, interpretation, confidence and contradictions. Distinguish direct measurements, later analogies and unconfirmed proposals. Record gaps explicitly. |
| Reconstruction | Target date, chosen geometry or value and units, supporting record IDs, derivation, rejected alternatives, confidence, fallback or uncertainty, implementation location, unresolved questions and what evidence would change the choice. |

For example, on Main at Akard–Stone, Dallas pavement ID 47557 reports 44 ft in its 2025 inventory and lists 1993 construction. CBD plan 1041.08 lists 52 ft existing over a longer reach. Keep both observations. The later D288 study informs a 52 ft working section. Preserve the inference and leave the exact 1947 curb measurement open.

Never populate a historical field from a fallback or assume an unchanged street because no change record surfaced. Refreshing modern data should produce a reviewable difference before it changes the 1947 model.

On each revision, diff the new observations by source ID and extent. Revisit only affected claims and their dependent decisions, including adjacent ties and shared sections. Preserve the old decision and explain any change. For an evidence gap, store the search scope, a null historical value and the next useful source to check. Validate that each published value resolves to its decision and that each decision links to its inputs or an explicit gap. Missing historical data should never silently become zero.

## 3. Build the modern street first

The [fetcher](../../tools/main-reference.py) currently knows Main, Elm, Commerce, Jackson, Wood, Young and Pacific. With no arguments it refreshes Main in place. For a new street, add its slug, names, query fields, padded extent and contour path using Commerce for aliases or Jackson for a terrain axis built from connected pavement records. Follow bends and select one through leg at forks. When a query changes, refresh that response before replaying a cache. Use a separate candidate folder and cache. Keep old extracts intact during review. Inspect service metadata, layer IDs, fields, limits and units.

Run the following sequence with the actual slug, paths and permanent ID. The live and cached fetch commands are alternatives. A cached replay requires the complete set of raw responses. Skip the fetch when reviewing an unchanged saved edition.

~~~sh
python tools/main-reference.py --street elm
python tools/main-reference.py --street elm reports/elm-raw
node tools/street-preflight.mjs elm reports/elm-review
node tools/street-preflight.mjs elm reports/elm-review RD-003
~~~

Run [preflight](../../tools/street-preflight.mjs) without a build. Inspect `reports/<slug>-modern.svg` before tracing. In `reports/<slug>-review.json`, review `emptyLayers`, missing road IDs, zero widths and `accessReview` for private, pedestrian, service or restricted ways. Keep valid empty layers. Confirm query and field coverage first.

Supply the permanent road ID once the trace exists. Use folder `atlas` for the accepted edition or a candidate folder to diff it. Check `empty`, `unmatched`, access flags by block and `transfers` with their distances and stations. With a baseline, `reviewBlocks` flags changed comparisons and changed attributes on linked IDs. Inspect these blocks and neighbors first. Separately check unmatched, spur, query and access changes. Compare the final block matches with the built page.

- List [Dallas Area Roads](https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer) and query both Major Streets (1) and Streets (2) for geometry, address ranges, direction and levels. Search both names and a spatial corridor. Join SEGMENT_ID to pavement Dalroads_ID and investigate missing IDs, prefixes, suffixes, ramps and namesakes. On Elm the minor layer alone returned 11 of 67 roads. Follow transitions across municipal and naming boundaries.
- In the [Dallas ArcGIS directory](https://services2.arcgis.com/rwnOSbfKSwyTBcwN/ArcGIS/rest/services/) query PavementCondition layer 1, the CBD and thoroughfare plans, existing and missing sidewalks, curb ramps, lights, street signs, signals and two-foot contours. Join pavement by Dalroads_ID and walks and ramps by SB_ID where available. Check maintenance history, bridges, parcels, drainage, transit and other public sources relevant to the street.
- Query OpenStreetMap through Overpass for complete way geometry and tags within a padded corridor. Check lane counts, direction, turns, width, speed, surface, parking, sidewalks, crossings, cycle facilities, bridge, tunnel and layer. Retain way IDs, snapshot time and [OpenStreetMap attribution and ODbL terms](https://www.openstreetmap.org/copyright). If named ways stop short, query all highway ways spatially at the gap. Cross-check any unnamed link against Dallas geometry, orientation and level. Save the additional query, snapshot and role. Keep the link out of named-way counts.
- Follow pagination, reconcile counts and inspect errors, truncation and empty responses. Cache raw responses locally under `reports/`. Save reproducible queries and permitted, dated extracts for offline builds. Record unavailable sources and continue with alternatives. Respect redistribution terms.
- Convert WGS84 longitude/latitude through `roadmap/registration.js` once. Keep survey feet, game metres, absolute elevations and local profiles distinct. Check known ties visually and numerically. Match lines by station overlap, distance, orientation and level. Match points to plausible nearby features. Record tolerances and exceptions. Check parallel roads, split carriageways and endpoint leads manually. Reconcile every source ID as matched, excluded or unresolved.
- Populate the modern geometry and measurements for each section. Keep per-direction widths separate. Never add overlapping record lengths to get through length. Distinguish pavement from legal right-of-way, full walk from clear walk, and absence from unknown. Validate zeros, missing codes, fractional lane equivalents and dates in the future. Contours alone cannot establish a bridge deck or road cut.
- Check ends, forks and short overlaps at block scale. A broad signal search can include unrelated intersections. Disambiguate repeat names with IDs and repeated contour IDs with crossing coordinates. Keep later extensions in the modern layer even when the target street ends earlier. A pavement inspection can predate a pedestrian conversion. Cross-check permitted access against dated traffic orders, field reports and OSM tags. Separate a one-way rule from a divided carriageway. Show partial closures at their actual extent where possible.

### Young Street review · bends and shifted junctions

Use [Young](../young-street.md) and the [registered extension adapter](../../atlas/registered-street.mjs) for a grid with a lost end. Orient a survey by reversing its entire point sequence when the first registered vertex is the last source vertex. Never sort individual vertices by longitude. Check the backward chord on RD-006-S013, both seam coordinates and the cumulative length in preflight, display and export. A modern turn can project past a displaced junction. Check its actual endpoints and address block before accepting a match. Pin the turn to its documented approach, check that the adjacent lost block has empty roadway IDs, and preserve nearby terrain and signals separately.

Read past the final printed cross street to the next bold heading. Young continues past Preston to factory addresses in the 2200 block. Reconcile a heading destination separately from a modeled junction and retain its existing owner when using a shared tie. On a parcel-grid edge, count faces outside the parcel grid separately from faces with cells but no footprints.

## 4. Research backward and reconcile changes

Start with the modern edition and work back through dated events to the target. Cross-check against independent period evidence, including streets or connections erased from modern maps.

1. Consult [project GIS methods](../../roadmap/gis/README.md), existing source keys and original public records. Seek as-built plans, ordinances, plats, engineering reports, street directories, Sanborn sheets, aerials, photographs, streetcar maps, timetables, historic district nominations and contemporary reporting. Use pre- and post-1947 sources to bound uncertain dates.
2. Search the [municipal ordinance index](https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf) by bare name, abbreviations, endpoint pairs, parking, franchise, abandonment and one-way headings. Read neighboring dates and numbers because the index often omits leading digits. A dated traffic regulation can establish a connection omitted by an older guide. Confirm travel direction from operative language before assigning it. Record changes by reach and field. Look for renamed or vacated streets, rerouting, freeway cuts, widened or narrowed pavement, moved curbs, one-way conversions, sidewalks, bridges, rail or streetcar removal, grade changes and redevelopment. Distinguish approval, construction and opening. Resolve flow separately on each approach and downtown. A construction year matching the target year leaves the month open. A resurfacing date alone cannot establish a width change.
3. Reverse supported changes in descending date order. Show the earlier geometry, restore lost crossings and omit later facilities where supported. Cite each decision at the affected block. Keep conflicts visible. Prefer direct, dated evidence at the correct location and scale. Do not average incompatible sources.
4. Fill missing dimensions with a documented local analogue, interpolation between compatible sections, a supported existing Atlas section, or a qualified modern proxy. Explain the choice and precision. Carry uncertainty by field. If a link is plausible but uncertain, label the reconstruction. At each discrepancy compare the registered graph with both modern traces and a period control. Distinguish a missing link at a split from an offset carried by another road. Keep a spur on its own path. For an offset, inspect intermediate graph vertices on the cross street. Measure the two ties and document possible registration error. Keep `gaps` with a reason even when both legs have the same cross-street name. Give them distinct labels and IDs. Restart geometry and polygon offsets for each run, continuing station totals without the transfer distance. Leave unsupported routes unresolved.

## 5. Implement the 1947 street and update Atlas

- Edit `atlas/street-register.json` and the underlying source geometry. Retain permanent IDs, original catalog ranges and bookmarks. Reuse physical junctions through `sharedJunctions` when coordinates agree. Retain the original owner and validate approaches from both streets. Preserve the two faces and record split or merge successors. Order IDs geographically without renumbering. Inspect shared grid ownership before changing `transport/streets/street.json`. Rebuild the source network when its inputs change.
- Adapt [Jackson’s adapter](../../atlas/jackson-street.mjs) for a grid plus a short extension or use Commerce for a longer corridor. Lock coordinates and graph membership at both ends. Check the roadway against transit paths where cars turn, tracks diverge or a bus uses a frontage. Register it in `compileStreets` and `extendStreets`. Reuse `compareStreet` and `attachStreet` where suitable. Check street-specific choices, side order, portal positions, profile datum and exceptions before reusing helpers. Follow `atlas/street-inventory.mjs`, `atlas/street-scope.mjs`, `atlas/block-inspector.mjs` and `atlas/main-street.mjs`. Keep changes to playable surfaces and routing within the user's scope. Attach Atlas-only geometry after the existing adapters, preserving original network edges and object IDs.
- Model alignment, ties, bearings, curves, station distances, cross-sections, pavement, walks, lanes, curb use, surface, grade and junction approaches. Include face offsets, frontage intervals, entrances, access, setbacks, crossings, corner returns, controls, drainage, lighting, signs, tracks, wires and stops where supported. Record missing attributes. Use `atlas/street-details.json` for supported inspector readings with field, scope, reference and confidence. Geometry corrections belong in the underlying model. Label flat local-zero profiles as assumptions.
- Update the actual street overview and every block page through `atlas/build.mjs`, `atlas/streets.js`, `atlas/block-inspector.js`, `atlas/audit.js` and related styles. Adapt `atlas/main-comparison.js` for the target. Show extent, length, count, chronology, citations, exclusions and a toggle for modern alignment. Show per-block modern records, inspection dates, conflicts and the chosen 1947 values with reasons. Keep plan, section and profile synchronized. Compute model minus historical differences only for comparable readings.
- Verify directory cards, search, filters, world map, zoom, previous/next, junctions, routes, buildings, alleys, deep links and audit mode. Fit the full modern overlay on the overview. Assert both historical label anchors remain fixed in map coordinates when toggling it. Preserve uncertainty in ordinary reading mode. Keep unreviewed source details out of the game. Update coverage logic, tests, crosswalk and `docs/<slug>-street.md`. Count alignment, linked frontage, traversal, testing and verification independently. When extending an existing traversal pilot, restrict checks in `atlas/coverage.mjs` to previously tested playable blocks. Check both the new directory count and unchanged tested count in `tests/coverage-browser.cjs`. Update the generated crosswalk through `atlas/street-audit.mjs`.

### Pacific Avenue review · names, access and cuts

Check the [Pacific example](../pacific-street.md) when the official suffix or directional name changes. Resolve title and type from the register in compilation, search, source queues, test fixtures, page names and archive verification. Query the full administrative family, then separate namesakes by their original directory headings, address resets and geographic bounds. Check bare names too. Pacific has two unprefixed outliers beyond Main. If pavement has an unmatched road ID at a query edge, expand the envelope before deciding it was retired. Refresh all affected raw files, including Overpass and contours, before replay.

On rail corridors read the CBD operation and access tags beside the pavement inventory. Keep path and station surfaces visible without counting them as a through car route. A list of street crossings alone cannot verify an open rail crossing. Explicitly qualify any proxy beside a track. Run the reading-mode vocabulary check in `tests/atlas.cjs` on the complete city payload as well as the browser check. Even text inside closed details or unused profile properties can enter that payload. Express uncertainty in plain language and keep technical classifications in the evidence drawer. Test both sides of each break, a junction-only record, a zero width, the overlay count after exclusions and the full raw count in the ZIP. Use the Young and Pacific checks in `tools/street-check.py` to compare the delivered extension vertices, paired junctions, grid sections and excluded IDs with the decision record. Verify old object IDs in the native and expanded maps separately when adding grid blocks outside transit corridors.

## 6. Build, test and deliver

Use Node 24 or later. Run `npm run streets` and the fast preflight first. Reconcile segments, faces, unique junctions, missing frontage and traversal counts from the register. Search tests by street ID, UI selector and old counts. Add coverage for retained ranges, transfers, outliers and source joins. Finish edits to `tests/street-register.mjs` before review because it contributes to the receipt. For a changed inventory, run `npm run coverage:review` once these checks are ready. It includes a combined build, register and coverage tests, a receipt update and the final rebuild. Avoid redundant builds. Use the following narrower loop for page-only edits or to isolate a failure.

```sh
npm run build:atlas
npm run test:streets
node tests/coverage.mjs
node tests/atlas-network.cjs
```

- Review `reports/street-register.json` and the generated crosswalk. Test stable IDs, shared ties, endpoint order, continuous station ranges, deliberate gaps, both faces, valid widths, profiles, source joins, historical nulls and retained earlier links. Exercise at least one conflicting reading and one fallback. Reject empty modern comparisons caused by projection errors. For a documented removal, check the named and spatial queries plus the dated action and replacement use. Pin the exact empty IDs in tests. Keep point and terrain observations separate and show the missing road in every export. Record both lengths if a period guide and a later map disagree. Test an exact list of faces lacking footprints without treating them as vacant lots. Check the built payload against the source records.
- Keep build and review jobs sequential. Let the entire `npm test` suite finish before writing to `dist/` again. An Atlas-only rebuild changes the page without updating the combined `dist/web-release.json`. After a late page fix run `npm run build`, then `node tests/delivery.mjs` and the affected browser checks before packaging. Check `reports/atlas-coverage.json` against `atlas/coverage-review.json`. Run `node tests/expansion.cjs` before the longer suite. Its report counts Atlas map objects, including new display-only sections. If the count changed, reconcile the difference against the new objects, run `node tests/expansion.cjs --write`, inspect the diff in `docs/expansion-coverage.md` and retest. Run `npm test` for shared changes or release work. Review unrelated generated diffs. Keep game traversal and Atlas coverage separate.
- Use `npm run build` for a combined build if the review has not already produced one. Check `node tests/roadmap.cjs` for shared map regressions. With Playwright and Chrome available, run `node tests/streets-browser.cjs`, `node tests/audit-browser.cjs` and `node tests/coverage-browser.cjs`. Add target-specific cases. Open the offline page at `dist/atlas/index.html#streets/<road-id>` on desktop and phone with requests blocked. Inspect charts, source links, navigation, wrapping and clipped labels. Check overlay contrast where paths coincide, narrow shared lanes, absent walks, and audit-only text leaking from raw city values. In reading mode render missing material as “No reading” and retain the original code in the extract.
- After the final build run `python tools/street-package.py commerce --out ..` with the actual slug and delivery folder. Omit `--out` for a trial in `reports/`. The [packager](../../tools/street-package.py) calls the [exporter](../../tools/main-export.mjs), checks register order, station continuity, breaks, seams, records and ZIP contents, and delivers a direct-opening HTML, CSV and GIS archive. Both tools support Main, Elm, Commerce, Jackson, Wood, Young and Pacific. Extend slug handling, section fields, orientation, layers and checks for a new street. Include only files listed in the edition manifest.
- Run the [offline check](../../tools/street-smoke.cjs) on the actual delivery, for example `node tools/street-smoke.cjs jackson "../Jackson Street 1947 - Atlas.html" --all`. It blocks network requests and checks desktop and phone entry, overlay anchors, block links, pavement IDs and overflow. For a quick iteration replace `--all` with codes such as `S006 S009`. Endpoints and both sides of every break are included. Inspect `reports/<slug>-screens/`. If an old copy fails, compare against a fresh export before changing source geometry.
- Keep one CSV row and WGS84 centerline per block. Split pavement and walk polygons wherever signed curb or walk offsets change, even at constant total width. Map local section stations to the path by arclength fraction. Check common offsets, ring closure, winding and self-intersections. If adjacent miters fold over a tiny chord, simplify only the polygon guide within a stated tolerance. Preserve original centerline vertices, junctions and stationing. Document junction envelopes and profile datums.
- Report the exact scope, changes, assumptions, remaining gaps, tests and artifact links. Distinguish the local build, public deployment and game integration. Follow [Atlas release instructions](../atlas-release.md) for authorized publication. Updating the page locally does not authorize a push or deployment.

### Northbound draft review

Run `node tools/street-draft.mjs record atlas/drafts` after preflight. Compare reports/record-draft.json with the saved draft. Use graph vertices in travel order and retain both shared junction IDs per surveyed block. Record has no modern pavement match from Main to Elm. Keep its period survey, flag the zero widths separately and review pedestrian way 9958509 and path 1307056990. Check the municipal ordinance index pages 192 and 223 for later Main–Commerce and Elm changes. A study cutoff south of Young does not establish a terminus. Obtain directory headings on both sides of 1947 before promotion.

### Disconnected controls

Check `review` and `unmatched` in the draft before extending a street. Search directional names as well as the bare name. Harwood has seven directional estimates and a separate D301/8 trace. Use the trimmed South Harwood graph estimate between Hickory and City Park. Crossing access and the bridge alignment remain uncertain. Inspect the bridge and extension leads on ordinance index pages 11 and 13. Exclude modern construction way 1156105480 as evidence of historical access.

### Offset junction checks

Use `node tools/street-draft.mjs akard` to check IN-027 and IN-028 independently. The two Commerce ties must remain distinct and the next station must equal the previous end. Inspect the 1943 Baker Hotel sidewalk franchise on ordinance index page 77 before inferring clear walk widths. Resolve the five directional estimates separately. Repeat draft generation with record and harwood after changing shared logic.

### Provisional sections

Regenerate the draft before linking its slug in the priority row. Inspect the six downtown sections and each outer approach. Convert grid offsets from metres and retain positive Dallas widths by inspection. Zero means unknown here. The [city survey, p. 93](https://www.dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Thematic%20Historic%20Context%20Statements%2C%20Volume%20II.pdf#page=93) identifies Jefferson as Record at the courthouse. Use 1944 as the reported year and keep the effective day open. Check Commerce–Main pedestrian way 9958509 separately from Main–Elm path 1307056990. Remove the draft link on registration.

### Directional estimates

Check both nearest ends in review. Harwood estimates ab983e90e2ed16 and c6ccea1a0e31bf touch the outer controls exactly. Compare adjacent vertices before declaring a miss. The 3fec83fec166e4 approach overlaps the park trace for 4.24 ft. After matching printed order to graph ties and Dallas 46896, McKinney to Cedar Springs enters the model as a proxy. Exclude selected estimates from review and verify the remaining five. Trim only the overlapping chord at City Park. Follow modern Gano, Beaumont, Hickory, Corinth, Coombs and Sanger towards Park Row. The [Harwood nomination, p. 7](https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Harwood%20Landmark%20Nomination%20Form.pdf#page=7) supports the historical corridor but its 1873 directory bounds are too early for the target.

### Undated inspections

Check 86945 and 47384 south of Commerce as undated, width unknown. Way 322124919 is pedestrian. Do not carry the 22 ft inspection of 108715 across the offset. Compare the southern estimate d168d5da7a4f26 with the grade survey before extending. Check the [1944–45 directory, p. 1163](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/2940/) against postwar Payne and Highland entries. Run coverage-browser at both widths to catch raw nulls.

## Reconcile the World Map and the thumbnail before committing

See the [continuity review](../atlas-street-continuity.md) for worked examples and the reasons behind retained breaks.

1. Run the entire corridor through the World Map search. Compare bare names, abbreviations, directional forms, ordinal numbers and names used by adjacent routes. Inspect both the named network and transit fits in roadmap/fleet.js. The name index alone misses transit links. Compare the shapes and endpoints of adjoining objects, including interior vertices and clipped estimates. Check for forks, doubled approaches and joins that skip a junction.
2. Trace each thumbnail break in both directions. Consult the period evidence, adjacent drafts, plan paths and rejected records. On Cedar Springs, estimate-51182823db73f5 carries the bend. Route 25 supplies evidence for a crossing but its link-18 diagonal bypasses Bowen. Follow plan 291.02 provisionally to the route 8 tie. Record the proxy, rejected alternative, station limits and next source. On Cole the transit turn belongs to Lemmon. A route alone cannot establish continuous pavement. Preserve documented breaks and distinguish separate streets such as Bryan Parkway.
3. Review aliases explicitly in atlas/map-streets.mjs. Keep the raw name in the register and search index. Use streetTitle for the full World Map name across confirmed pieces. Preserve game and service geometry. Run node tests/cards-browser.cjs to check compact locator labels at Magnolia and the Adolphus. Derive separate stretches from endpoint coordinates. Label offsets in visitor limits even when both tips name the same cross street. Regenerate all affected drafts with tools/street-draft.mjs and compare station totals, approach IDs, history, access, gaps and neighboring ties.
4. After building, run `node tests/street-continuity.mjs --replay` across all drafts and node tests/street-continuity-browser.cjs at both widths. Add tests for any new exception. Inspect the actual selected title and path on both sides of each repair, search the former spelling and compare the directory thumbnail and direct page. Repeat both visitor browser tests against the live Atlas URL after publication.

### Decide each break before accepting a draft

1. List adjacent endpoints in drawing order with both block names, stable IDs, coordinates and straight separation. Check which direction each run was traced. Reversing West Seventh changes the distance to the next list entry without changing the street. Never use a distance cutoff for joining.
2. Read the directory on both sides of the suspected break, including the cross street and addresses beyond a terminal. Compare the block faces, street order and approaches on an earlier and a later map. Check the date of the underlying plan. Inspect the neighboring sheet at a fold. Compare the original sheet with the registered overlay before using a pixel position. A seam, an address jump, or through numbering alone cannot prove a closure or a crossing.
3. Check the Sanborn key for the correct volume and adjoining sheets. Follow the building numbers around both corners and distinguish a utility line from a curb. A single gap may combine a missing reach and a real offset. At McKee, sheet 80 supports restoring the Beaumont block but leaves a 29-foot jog along the cross street. At Hastings, sheet 499D shows one straight frontage despite a 45-foot split in the later records.
4. Identify what occupies the ground between the tips. Test a shared cross street, fork, divided approach, rail or freeway cut, intervening block, and independent namesake. Compare both tangent directions and nearby graph vertices. Date the pavement and split geometry separately. Distinguish a reported closure from a probable interruption. For an uncertain turn name the missing evidence and keep it outside stationing.
5. For a supported repair, insert the missing block or fit the earlier junction **before** comparison and stationing. Use explicit controls and record sources, rejected geometry and remaining uncertainty in history. Keep later pavement as a comparison only. Check for double counting, clipped stubs, reversals, changes to neighbor ties and projected records leaking from adjoining blocks. Add a regression for the recovered sequence and intermediate controls in [the continuity test](../../tests/street-continuity.mjs).
6. For every remaining break add its two section IDs, distance, classification, locator and explanation to [the review table](../../tools/street-breaks.mjs). The generator checks these in order. A new, removed or moved pair requires fresh review before updating the table. Explain the decision in visitor limits or the story, and update the [individual audit](../atlas-street-continuity.md) when revising a previous decision. A change in draft coverage does not verify historical access or change job eligibility.


## Visitor drafts and completion

Prepare useful findings after every pass, including unfinished or blocked work. In atlas/street-priorities.json keep a visitor object with a stable lowercase slug, full name, type, story and limits. Explain the street to a visitor in plain language. Separate period facts, modern observations and model assumptions. Write the note for the research queue separately. A row with no defensible geometry can omit draft. It still gets a Streets card and a page explaining the findings and limits.

For mapped work, set draft to the saved file slug. Each defensible section needs its own trace, section.provisionalFt in feet, readings and access. Supply section.block as “Start to End” for multiword labels or IDs outside the downtown convention. Keep separate traces at offsets and gaps. Check the order and visible labels. Do not describe a model edge as a historical terminus. Preserve visitor.slug on promotion so #streets/progress-<slug> resolves to the permanent page. Remove draft when promoting. Never use a temporary road ID.

After building, run node tests/street-progress-browser.cjs and the normal street and audit checks. Repeat the progress check with https://dallas1947.com/atlas/ as its argument after release. Verify every changed card, exact-name search, progress page, map if present, uncertainty, Back and direct reload with audit off at desktop and phone widths. A priorities entry alone does not deliver a visitor page.

Complete means the full defensible March 2, 1947 corridor is registered, documented and verified. Reconcile both ends, aliases, approaches and breaks. Account for each section, junction and face. Link modern records, dated evidence, decisions and explicit gaps. Verify stable IDs, visitor pages, block comparisons, generated exports, packaging and applicable skill checks. Set complete and roadId together only on a verified pass. Missing exact dimensions can remain documented estimates. A material unresolved endpoint or connection keeps the row in-progress, or blocked with the specific obstacle when work cannot advance. Track gameplay, traversal testing and live deployment separately.

### Outer sections and name changes

Run the draft check before copying a new approach. Inspect positive widths and record the proxy separately from the historical value. Record has four 33 ft readings and one unknown north of Pacific. Compare [Oak Cliff Advocate](https://oakcliff.advocatemag.com/2011/08/street-smarts/) and [D Magazine](https://www.dmagazine.com/publications/d-magazine/1984/november/bou-le-vard-at-a-cross-roads/) for the 1944 name change. Check the ordinance for the effective day and reach before extending the alias.

### Check graph IDs beyond the name index

Search graph links and street-edits.json for retained IDs before accepting a gap. The sd-harwood run in [South Dallas](../../roadmap/gis/south_dallas.py) supersedes the earlier 4,498 ft separation. Lock all three surveyed ties. Check estimate-3fec83fec166e4 at Hickory and City Park and include only the non-overlapping path in station totals.

### Direction changes and junction order

Compare graphTies with each trace in south to north order. Reverse the nodes with the geometry. On Akard check Blakeney, Canton, Ross and McKinney and review the [1941 Payne heading](https://texashistory.unt.edu/ark:/67531/metapth806925/m1/1063/) against 1944–45. Graph adjacency alone does not establish crossing access. Test both story and limits on the visitor page.

### Read through the next heading

Attach the directory page to visitor.directory with label and url. Compare the last listing with the heading destination on each leg. Record p. 1421 ends the south listings at Young before Record Crossing Road, despite naming the Trinity. Check graphTies for each outer run against the printed crossings before extending.

### Directory pagination and endpoint spillover

Search by printed page and names when consecutive scan numbers fail. Akard p. 1163 is scan 2940 but p. 1164 is scan 1162. Compare both named ends of every pavement match against the selected stretch. Exclude 44618 and 68634 beyond the endpoints. Keep only the unused part of d168d5da7a4f26 in review. A 1955 construction date cannot establish the earlier grade.

### Job queue and historical review

Use jobStatus for scheduling alone. Set it to complete for a finished, checked and committed research pass. Keep status and roadId for historical verification. Record outstanding checks in note. Interrupted work stays available with retry set to true and a specific resume step. Remove retry when done. Claimed rows are excluded while active. Retry delivery separately. Preserve the visitor draft until registration.

### Review pavement spillover at Wood

Compare each repeated Dallas ID to both endpoint names. On Lamar keep 61014 on Wood–Jackson only. Check the zone south of Young against D01 before interpreting modern paired roads as a 1947 crossing. Keep Lamar Street Court separate.

### Separate full widths from divided roads

Do not transfer one modern carriageway width to the full 1947 Houston section. Keep 47968 and 59543 south of Pacific. Compare the surface street to the viaduct independently and retain the inherited width as a model estimate only.

### Verify missing modern names

Poydras requires both Dallas and OSM spatial searches with Lamar and Griffin as controls. Keep context out of named matches. Compare the [One Main Place nomination](https://dallas.gov/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Resources%20Page/One%20Main%20Place%20National%20Register%20Nomination%20Report.pdf), General Setting and map 5, with the 1941 heading. Do not extrapolate abandonment beyond the documented block. Review preflight if any named way returns.

### Check missing modern blocks independently

For Austin compare Dallas 119622 (unknown width), the absent Main–Elm pavement and private way 626820287 separately. Check each outer control against adjoining graph vertices and a second directory. A construction year of 1947 does not establish a March width. Keep projected ties outside the shared graph.

### Test branches against the printed destination

On Ervay keep the Forest leg even where Dallas 63447 has no width. Check projected matches against both ends before aggregating. Reject 34463 to Colonial and the paired Belleview leg. Lock Hickory, Park Row and the joint Ross and Akard control. For a neighboring street, test any shared crossing from both directions.

### Distinguish closures from untraced reaches

Read through the heading after the last address. St. Paul reaches Kelly in the listings before St. Ruth, while the heading names Santa Fe. Search St Paul and Saint Paul separately from Paulus. Pin both distances between controls and leave them out of station totals. Record a dated closure separately from an unverified line. Check the Ervay crossings against the break before importing modern pavement.

For each possible historical interruption, follow the [South St. Paul review](../atlas-street-continuity.md#was-south-st-paul-open-on-march-2-1947).

1. Trace each approach under its earlier names. Follow a line across sheet boundaries to see where it exits. A shared name, a dedicated right of way or a park drive alone cannot establish through travel.
2. Read the page images on both sides of March 2, 1947. Check the reverse listings for each endpoint and every intervening cross street. Record the addresses either side of the expected crossing. An address jump or missing OCR hit alone proves little.
3. Compare those listings with independent physical evidence. Locate the same landmarks on a dated aerial and a lot map. Record any buildings across the line. Distinguish observation dates from publication or revision dates. Repeated directory wording can be inherited. State confidence and leave the date of opening or closure unknown unless a dated record supplies it.
4. Verify each retained endpoint against its cross street again when the later draft arrives. Use a supported shared control for a T junction, bound the displacement from the modern proxy, and assert exact equality on both adjacent sections. The map search tolerance can hide a small miss. Test the retained breaks separately in the built data and the phone and desktop thumbnails.

### Check offsets and divided approaches independently

Keep IN-052 and IN-053 separate at Elm. Compare both ends of each directional strip. Dallas 46817 ends at McKinney and must stay out of the Cedar Springs section. Split large spatial requests into named tiles when the service limit is reached. Run the section and history assertions on short streets too.

### Separate distant namesakes from downtown evidence

Keep the Cheyenne Road record 35894 in unmatched. Use only the local envelope for the preflight plot. Verify Main and Commerce plus Griffin and Murphy in both spatial sources. On the next street, check the extent of every unmatched record before choosing an outer width.

### Check modern approach dates against the whole route

At Young keep CBD 1043.01 and all three Jefferson approach ways outside the historical line. Lock Ross, Corbin and Munger in sequence and keep 62120 unknown. Check overlapping plan and pavement widths by reach. Use ATLAS_PROGRESS_SLUG for a focused offline browser run and clear it before the full release checks.

### Check surveyed blocks without a grid profile

Check both ties even when grid is empty. Olive has IN-051 and IN-211 but no independent grid width. Require a named block and explicit proxy before accepting it. Compare the first excluded pavement against the last selected one at Cedar Springs and check the ordinance index for renamed reaches.

### Read the destination street in reverse

Search the cross street entry for the side and neighboring intersections. Santa Fe places Browder between Gould and McKee. Keep that finding even when modern geometry stops short. Check spillover from both sides of each break and test the pedestrian approach independently.

### Check suffix changes before accepting an empty name search

Compare the spatial names with the named query. Murphy Drive is way 9977929, a destination driveway between Commerce and Main. Refresh the cache key when adding a suffix. Test both unknown Dallas widths and the empty northern block separately. Keep crosswalks out of the roadway match.

### Check an earlier extension against later endpoints

Kendall has an 1880 extension entry but the directory and survey stop at Jackson. Check the opposite face for a separate level. For a missing road require both bounding streets in each spatial source and test the named query separately.

### Filter generic signal names by intersection

For Lane only Commerce-Lane survives the intersection check. Keep Forest Lane and Park Lane out. Check both sources for the flanking streets and compare the pavement figure with the separate right-of-way figure before using a proxy.

### Check both approaches at repeated crossings

On Park Avenue test the two Corinth approaches separately. Use 32923 only as a short guide at St. Louis. Follow the directory and the park edge through Pocahontas and Eakin to Gano. Exclude return 82818 and service way 450849624. Check both legs of the Canton and Marilla triangle. Compare the short surviving service way with the whole Wood block. Check abbreviated AVE estimates as well as Avenue traces.

### Check the address against the lot

Link each corner address to the lot ID before assigning its face. On Prather the Jackson address and 215 refer to one site. Test the named pavement against its road ID and the two surveyed ties. A side address alone does not place a door.

### Reconcile suffixes in both query and extract

On Stone check that both PL halves survive the local filter after adding PL to the request. Match both road IDs and compare access with the pedestrian way. For other split roads inspect each approach, dates and zero widths before choosing a model section.

### Review curve vertices before using a graph shortcut

Compare the interior vertices of car-parry-1 with its graph chord. Retain the source bend and check Commerce against the registered end. Check named crossings on both sides of each offset. At Bank and Carroll keep the measured separation outside the station total until a plat resolves the crossing.

### Check a draft against its neighbor

Test the Parry end of Exposition against the actual vertex in the Parry draft. At a divided crossing compare both pavement IDs and keep the short median link separate. Check every unmatched group against the spatial plot before joining a distant namesake.

### Compare named coverage with the query bounds

Check every missing road ID against the query envelope. McKinney had eleven missing north of 32.82. Expand both named searches and refresh spatial and terrain keys. Test Record, Akard, St Paul, Harwood, Olive and Pearl against the neighboring drafts. Leave displaced one-way approaches in unmatched.

### Review both sides of a city limit

Check CITY_R as well as CITY_L before dropping an unmatched road. At McLean two segments put Dallas on the right and Cockrell Hill on the left. Preserve the cities and stop the pavement comparison at the boundary. Check consecutive chords for a reversal where the Denver streetcar vertex meets the modern tie. Reject malformed terrain points with the source contour ID.

### Search a former name alongside its successor

Include both names in Dallas and OSM. At Lamar compare the ten Forest records with the boulevard bend and the route stop. Check the cross street draft and the source vertices separately. Test every pinned pavement against the trace and check the endpoint labels before assigning it.

### Bound a fitted crossing by the adjacent draft

Compare the stop, fitted vertex and adjoining trace. At McKinney the Bowen fit is within three feet of the saved crossing while car-park-9 misses by over 500 feet. Use checkDraftTie to pin the exact saved point and bound the independent fit. Check beyond plan endpoints with the directory.

### Inspect multipart plans before joining paths

Haskell plan 135.01 includes a detached fragment at Lemmon. Keep it in otherPaths with the parent ID, measure it independently and prevent a diagonal connector. Check the displacement to each adjacent draft even when both models name the same crossing.

### Check the road beyond a transit terminal

Compare the last stop in both directions with the next directory heading and rural delivery addresses. At Second, Hatcher ends the car run but Dixon still has frontage. Keep a separate source for the extension and test the final approach independently of the track geometry.

### Test opposite address directions and offsets separately

Reverse the north-side pavement paths as whole records when working south through a numbering reset. Check every seam before combining vertices. At Edgefield retain the Fort Worth transfer. D290 sheet 11 shows one Kessler junction, so fit the bend beyond the bridge before using the later Belleau curve. Do not count a transfer as roadway or carry the turnpike date back to 1947.

### Distinguish close terrain crossings from duplicates

On Beacon two intersections of contour 572152 round to the same seven-place coordinate. Keep both at higher precision and verify distinct positions in preflight. On plan 22.01 both paths start together and run in opposite directions. Compare both ends before choosing an orientation or drawing any connector.

### Verify parallel streets at each crossing

Check the street suffix on both sides of a turn. Bryan Street and Bryan Parkway have separate Matilda ties about 381 ft apart. Use checkVertex to test both against the neighboring draft. Keep the distance between separate runs out of station totals.

### Audit the spatial query against named roads

Run checkRoadCoverage before accepting the street. Matilda lost 65 road matches at the original boundary. Expand both named envelopes and search MATILDA BRG, then refresh both road cache keys. Compare the terminal with the bridge records before extending streetcar service.

### Test the OSM suffix and both fork branches

Compare names in the spatial tiles to the named response. Way 9992431 belongs to Cole Street. Refresh under a new cache key for Cole Avenue and assert the suffix before tracing. At Harvard check both 16 ft arms against the terminal plat, keeping each out of the main line. Retry interrupted reads before saving the cache.

### Check contour vertices and pavement seams

At Cedar Springs compare both chords at vertex 372590. Count the identical crossing once and retain Beacon’s two close crossings. Use pavementRun to check every shared endpoint before dropping a repeated vertex. Reverse complete paths for descending blocks. Check the World Map and both adjacent drafts before declaring a gap. The missing pavement at Turtle Creek has a separate parkway tie.

### Check the numbering reset at a shared crossing

At Beckley reverse the West Colorado paths and follow the East records forward. Test that 49259 and 84624 meet, including the zero width at Beckley. Compare the route at each printed suffix change. Use checkNamedWays after a new query and distinguish a stale suffix from a genuinely empty layer. Compare dates even on rejected records. The freeway approaches carry the same year as older blocks.

### Check a lost crossing against a surviving stub

At Colonial compare the Lenway tie in both restored lines with the route 2 fit. Keep 110852 unmatched and test that the park approach has neither pavement nor OSM matches. Check zero readings separately at Hatcher. Compare listings on both sides of a terminal before extrapolating the streetcar line. Beyond Emery verify the road independently of the rail terminal and compare both service-road tangents with D290 sheet 15.

### Check the last listed house beyond the terminal

At Lindsley compare 7007 on both sides of 1947. Bound the last block separately from the Monte Vista car stop. Run checkTail with the sorted unused pavement IDs, including 29668, 107146 and 109624. Test the first and last listing across each offset before extending the trace.

### Keep the transfer out of the street length

At Myrtle compare both ends of p46-exline against the fitted runs. Contrast that transfer with Hastings, where a later flare split an earlier side street junction. Use fittedRun to retain intermediate vertices and reject a missed last point. Check each address range against the street names on the pavement. The first 2700 record begins at Grand, halfway to Park Row lies an alley. Check the heading against the final crossing before joining a later private road.

### Check directional names separately from the spelling

Query both 7th and Seventh. Test the East and West pavement labels on every matched block. Review unmatched ways by position even when their names fit. Three ways west of longitude −96.93 lie outside Oak Cliff. At the old Miller end, check the rename and the last two address ranges before extending to Denley.

### Verify the name set on each side of a bridge

Use checkCorridor to pin the distinct pavement and OSM names independently. The first Corinth query found 35 ways and missed both Street Road directions and the viaduct. Inspect spatial context for omitted names before accepting a nonempty result. Preserve separate approach names on the World Map. Check the span against the bridge record and the terrain axis separately.

### Test construction years against the mapped sections

Run checkConstruction for a year that could change the interpretation. Live Oak has 26 readings dated 1947. Pin the count and confirm every ID is assigned before discussing the date. A year alone cannot place paving before March 2. At Texas use the optional pavementRun tie to carry a graph corner into the next block within five feet. Do not count a short connector twice.

### Pin both ends of a lost streetcar approach

Use fleetTie on a two-point transit fit. Verify its line numbers and width, match the start to the final graph vertex and compare the other end to the adjacent street draft with checkDraftTie. On State distinguish the short service stub at Hall from the separate curved drive near Haskell. A fitted track endpoint does not confirm public roadway access.

### Separate turns from transit shortcuts

On Bishop compare car-seven-6 with the Davis corners and the shared Seventh control. Check the two Pembroke tips independently. After choosing one arm at each fork run checkSingleUse before checkTail. Together they catch a repeated pavement record even when the full set of matched IDs looks right. Test the thumbnail at both turns.

### Tie a draft to a registered end

Use checkRegisteredEnd to compare the actual last vertex of the owning section with the draft. Columbia meets Main at IN-089 before the Carroll leads. Keep the matched draft and registered IDs separate. Compare the last printed house past Fulton with both sides of the spatial gap and recheck the suffix against context even when a later segment survives.

### Measure the lost approach separately

Throckmorton reaches Maple after 2435 in the 1944–45 directory. Keep the surviving part of 46362 and test the missing 379.99 ft with checkStreetSeam before drawing it. Compare both printed faces to an aerial before confirming access. Use the same endpoint assertion for a registered street and a neighboring draft. Check Prescott and Hawthorne separately so the transit turn does not shorten the road.

### Distinguish median links from street widths

Use checkUnknownWidths on the complete pavement extract before accepting a run. Brooklyn has three unknown connectors at Hampton, Oak Cliff and Zang. Keep each bend in the path while leaving its width unknown. Check any gap between numbered houses separately against the directory, earlier plats and later paving dates.

### Check the construction year on both arms

Pass a sorted exclusion list to checkConstruction for a divided road. Burlington has 22 records dated 1949. Only 18 follow the selected approach. Match the four southern records separately with checkTail and test the selected corner against Edgefield. Check both sides of the street before treating a later lane width as a full section.

### Verify the saved corner on both streets

Use checkSharedCorner before stationing to require one matching local section end and the named neighboring draft end. Eighth meets Edgefield, Bishop, Jefferson and Corinth. Check each side of a divided crossing against the chosen point. A nearby Dallas reading alone does not show that the selected trace reaches it.
### Compare municipalities before matching pavement

Count road names by suffix across both road layers with checkRoadNames. Compare those counts with checkCorridor before matching widths. On Hillcrest the 43 Avenue records in the Park Cities have no Dallas pavement counterparts. Keep the 434 Road records separate, even where the last block meets the highway.

### Fit the junction inside the crossing

Use checkCrossingFit for a straight connector before adopting a neighboring corner. Check that the projection lies inside the segment and bound lateral error independently. At Jefferson the saved Marlborough corner falls between the two ends of 50251 within four feet of its line. Use checkSharedCorner afterward. For a corner on the endpoint itself use exact equality.

### Verify both ends against the route file

For a missing block carried by a streetcar itinerary, read the actual route in travel order. On Tremont compare each surviving tip with the corresponding end of car-junius-16 to within four feet. Check the saved comparison for stray pavement, widths or access from the nearby forks. The 890 ft line is an estimate between controls. Verify the course on an earlier aerial.

### Check the outer labels as well as the ties

Run checkDraftSpan with the first and last mapped locations and the reviewed section count. Tyler starts at the end of the Colorado block. Use a plain array for the shared point when comparing the projected coordinates with a saved JSON trace. Check the outer labels even if all interior junctions pass.

### Locate a house beyond the last stop

Compare each even address with the Dallas left and right ranges before selecting a side. Where the left range increases, checkAddressBlock tests for a unique nonzero match and compares both road ends with the pavement within five feet. On Brandon, test 2514 on the streetcar line and 2850 beyond Pierce. When no range survives, use a registered crossing or a reverse directory entry and explain why.

### Verify an endpoint inside a neighboring block

For a tie inside a neighboring draft, test the point on the saved polyline with checkInteriorPoint. Bound the adjustment from the original control separately. Cantegral ends within the Bryan block from Boll to Texas, less than nine feet from the route estimate. A fitted tie says nothing about access at a railroad crossing.

### Check the change of name at a bend

Use checkFacingEnds for the last point of one draft and the first of another. At Hollywood compare the 1941 reverse listing with ordinance 10034 before assigning the modern Brandon records. Check both approaches to the bend even when the later inventory uses one name. For an intersecting street also check which end of the neighboring block owns the tie.

### Follow the dating evidence through a turn

Call checkFacingEnds at the turn before adding the onward blocks. With checkYearSequence test the selected IDs in travel order. Waverly has five 1948 records around Tate and a 1943 reading beyond the 1995 work at Wright. Inspect both the suffix and the disconnected tips before adding any more of the street.

### Test the median crossings on the selected arm

On Lancaster use checkMedianLinks to verify which unnumbered connectors belong to the trace. Check the change from Ohio to Corinth on 52652. Retain the links at Kiest and Ledbetter without treating their zero readings as street widths. Check the selected 1966 records at Hobson separately from the opposite arm. Split long contour requests by leg when the service truncates a single response.

### Compare both tips with the chosen line

Use checkApproach to compare a pavement end with a route control and check the selected section against the same control. At Paulus compare 109709 and 109708 with car-junius-19 independently. Keep the divided return out of the trace. Look for a directional prefix in the spatial search when the primary query is empty.

### Compare the spatial way IDs before accepting a suffix

For a distinctive name, apply the Prescott check in main-reference.py to each context tile. A successful query for Prescott Street omitted six Prescott Avenue ways. Check the extra way beyond Oak Lawn separately from the private approach at Rawlins. Preserve the current access tag even when a historical connection looks plausible.

### Compare a streetcar jog with both neighboring ends

Use checkTransfer for a two-point link traveled in reverse relative to the other street. At Exline the first point meets the start of the second Myrtle run and the last point meets the end of the first. Check both against the pavement separately. Count the movement once on Exline and keep the break in Myrtle.

### Check the selected width range

Use checkProxyWidths after choosing a through leg. Forney includes a 14 ft fork and 51 ft approach even after removing a zero-width crossing. Inspect both extremes before choosing a period section.

### Bound the distance between named ends

Use checkBreakEnds to check adjacency and straight-line separation together. Fairview has a short freeway cut with a route control and a longer unresolved gap from Beeman to St. Charles. Keep only the latter out of station totals.

### Test the pairing before averaging divided lanes

Use pairedEnd on opposite carriageways only after checking orientation, cross street and level. Reject large longitudinal offsets as well as large separations. At Marsalis the later lanes have uneven splits and different names at Missouri. Treat median records with zero width as locators and check the bus stops independently.

### Compare both approach ties independently

Use checkRouteEnds with independent reference points and a tolerance in survey feet. Route 22 lies within 36 ft of both Dallas viaduct tips. This checks connections only. Compare the full route length with the structure and fill separately before identifying abutments.

### Bracket dates on the chosen path

Run checkConstructionRange on selected pavement after checking excluded forks. On Gaston the dated records span 1951–60. Retain undated median joins for alignment only. Compare older width orders with the actual curb survey before using any later reading.

### Review all spatial misses together

Use the full list of omitted way IDs and names across the tiles before changing a suffix query. Beckley View Avenue and Beckley Hills Drive are separate streets. Keep them out of the avenue and road search. Check the address direction at Tenth before joining North and South Beckley.

### Test the old line through a bypass

Call checkContinuousSpan after matching the old road. It checks the outside labels, section count, repeated pavement and every seam together. At Lakewood compare the western Gaston vertex inside the neighboring trace with the later eastern bypass. Keep the Prospect shift under 45 feet. Check the city road query against all pavement IDs even beyond the historical limit.

### Match each side of a divided crossing to its owner

Use checkRegisteredSequence with the road ID, intersection ID and zero-based draft section. The optional fourth value selects a starting vertex. At Pacific, Hawkins ends at IN-215 and resumes from IN-224. Check the continuous run before the break with checkContinuousSpan. Compare the full list of ties afterward. Do not count the space between the controls as roadway.

### Verify a projected terminus on another draft

Use checkProjectedEnd where the directory supplies a destination but the final crossing is missing. It requires the endpoint to lie inside a host segment and beyond the last two controls in travel order. On Preston project Elm–Pacific to Live Oak and verify both names separately on the World Map. Preston Road has its own directory heading.

### Measure the distance between source pieces
Before joining stubs inside a section, use checkPavementTransfer with the oriented Dallas IDs and a reviewed distance range. A continuous output trace can hide an unsupported connection. Sixth crosses about 306 feet between 60809 and 49569 on the strength of the pre-freeway listings. Use zero for a shared vertex and check the source direction first.

### Test overlapping names against the same source
Read the legal limits before making a second trace. Article 281 identifies the Parkway as the Junius to Prospect portion of old Abrams Road. Replay the abrams reference cache and preflight for abramsparkway. Compare every shared block and vertex with checkSharedTrace. For a crossing instead of an overlap, test only the common point with checkSharedCorner and check the pavement seams separately.

### Check the construction year beyond a junction
Use checkPavingBoundary at the first section after a change in construction year. Verify the last incoming ID and every selected ID beyond the junction, including short connectors. Ross changes from 1943 to 1947 at Greenville. A year alone cannot establish a March opening. Seek a dated acceptance record and separate the older road from the pavement work.

### Check names and unmatched pavement together
Use checkSurveyNames with sorted missing IDs. Verify each exception by location and keep excluded IDs in checkTail. Maple has three distant records near longitude −96.57. A clean street name alone would include those blocks. Compare addresses on both sides of a terminal before accepting a modern number.

### Check every directional pavement ID
Use checkSplitNumbering at the first section after the numbering change. Peak changes from South to North at Main. Check the crossing piece itself and each intermediate ID, then compare the street order with the reverse listing and bus turns. Leave a later branch outside the through trace.

### Check an interior corner on the numbering boundary
Use checkCrossingControl when the saved cross street meets the interior of a short crossing record. Verify both distances and the chord before moving either tip. At Columbia, keep 43681 on North Henderson and preserve the shared Columbia point on both approaches.

### Distinguish a paving year from an opening date

Run checkTargetYear after assembling all sections, including the short pieces inside junctions. On Skillman, the record inside La Vista carries the same 1947 date as both approaches. Record all three IDs and seek the dated acceptance or traffic order before assigning March access. Pass an empty list when no selected record has that date.
Compare both neighboring ties before moving a corner. Skillman agrees exactly with Gaston and Live Oak. The Bryan Parkway estimate differs by 40.7 ft. Keep the independent lines until the Bryan Parkway plat resolves that discrepancy.

### Measure displacement before adopting a divided road

Use checkDisplacedPair with two distinct survey IDs starting at the same crossing and a reviewed distance interval in feet. Check direction first. At Elm both current Griffin arms start more than 160 ft from IN-042. Compare the old faces independently and keep the displaced readings outside the block. For a close pair, test the chosen arm and its neighbor against the same control.

### Verify the seam before fitting a bus turn

Check the raw end of the arriving block against the start of the median record before changing either point. Bound the adjustment to the bus turn, then use the same corner for both sections. On Saner only 62526 carries zero width in the selected run. Check the construction years of the other pieces separately so a divider cannot obscure the date of the surrounding work.

### Review narrow positive widths

Run checkNarrowReadings on the selected pavement IDs. Bryan Parkway 65823 reads four feet, yet the directory continues past La Vista. Check the width separately from the 78.90 ft offset to 93375. Use a nearby block provisionally until a paving plan establishes the section.

### Verify the two ends of a short transfer

Use checkSurveyCorner at both ends before fitting a transit chord. Lemmon 46299 meets 46077 and 45877 at different Cole turns. Preserve those two vertices within three and four feet respectively. A different street name beyond a highway needs its own name search and gap check.

### Check the municipal boundary inside a block

Retain road records from each municipality on the named route. Use checkRoadSeam at the end of Dallas pavement 21321 and again within the Potomac to San Carlos section. Road 428017 starts inside that block. Test the interior vertex and the next crossing independently before inferring a gap from the missing Dallas widths.

### Check the edges of both city sheets

Run the street maps browser test before releasing a new outer route. Saner lies entirely south of the aligned 1950 rasters (Y greater than 23000 feet). Check the diagram and map coverage notice on the page, the card after selecting City sheets and the hidden audit layer. A missing scan inside the mapped area still fails the image checks.

### Check the complete sequence of crossings

Use checkRouteOrder with an independent list of labels in directory order. Field jumps from the 600s to the 1700s across Ross without a gap. Check each intermediate street, including Camp between Patterson and Ross, before relying on the two endpoints and total count. Compare the grid offsets separately from the seven Dallas records dated only to 1947.

Check the named Overpass envelope against both terminal coordinates even when the surrounding spatial queries cover the corridor. Field had 51 ways but no readings on the first three blocks until the southern bound moved below Young. Inspect access by block and keep genuine missing readings visible.

### Compare each recovered crossing with later pavement

Use checkPavementEnd separately for every recovered junction from Forest through Cooper on Latimer. A five-foot tolerance fits the six controls here. Compare Eugene independently and keep the next block to Pine outside the model until the annexation line is known. Never use this tolerance to join two disconnected runs.

### Test a shared date at the last crossing

Use checkBeyondEnd when a construction year spans the directory limit. McMillan 92449 and 9339 meet at McCommas and both say 1925. Preserve the common vertex and assert that 9339 stays outside the historical trace. Check the opening in paving acceptance records before moving the endpoint.

Check source capitalization as well as suffixes before building the map. McMillan arrives as Mcmillan Ave from the graph and Mc Millan Avenue from one modern source. Preserve both raw spellings and test the shared visitor heading in the compiled payload.

### Compare both ends of a displaced crossing

Use checkOffsetPair on the original tips before adopting a shared corner. Swiss has an 83 ft separation across the later expressway at Good. The older diagonal crosses it. At La Vista the selected arm ends 263 ft from the Oram approach. Inspect the continuation page before adding a turn.

### Check the name change inside a later through road

Use checkSurveyLimit with the last selected ID and first excluded ID. At Good the Cochran reverse listing places the name change beyond the church. Test the shared end of 62333 and 62334 without assuming the freeway service road exactly follows Cochran. Compare both sides of a jurisdiction boundary in the same way.

### Check a rural route by distance

Use checkMileage on the full polyline between the named crossing and a candidate turnaround. On Preston Road the south edge of Belt Line to the end of 106397 measures about 2,112 ft. Five feet tests the saved geometry. The directory rounds to tenths of a mile, so the historical turn is much less precise. Keep the next segment separate and verify the crossing side.

Split long contour queries by axis leg as on Preston Road when a response stops inside a coordinate. Replay every leg and retain the common vertex only once in the terrain layer.

Check raw spelling separately from the visitor heading when a namesake gets a page. The graph retains Preston Rd while the World Map shows Preston Road. Require both the Road and Street search results and test each direct link.

### Check the suffix before accepting an empty result

Compare the road layer with the full OSM suffix and directional names. University needs Boulevard. Use a fresh cache key for a changed query, split truncated city envelopes and run checkNamedWays before using a proxy.

### Preserve a displaced registered corner

Use pinDraftCorner on a shared seam and bound the move in feet. Check both approaches against the register. Oakland at Elm is about 76 feet from the modern crossing. At Canton the graph crosses near the later Clover label, so check the next block too.

### Check the registered feature type before using a graph name

AL-001 assigns trace-canton-east to Clover Alley. Compare both corners against the transverse road and use the southern crossing for Canton. Carry this check to bus links named for a route instead of its street.

### Compare bus stops with the intended junction

Use checkStopDistances with the printed label and section end. Route 24 has point IDs and measurable offsets at all five stops. Route 25 gives distances along the run instead. Compare differences between successive visits with the draft length before fitting a turn.

### Check bus mileage across the corner

When route visits are cumulative, subtract consecutive stations. Check the shared coordinate first, then sum both polylines through the turn. Kaywood to Cowan via University and Kenwell differs by about 17 feet. Cowan to Hopkins fits within two feet. Keep these tolerances separate.
