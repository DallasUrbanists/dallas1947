# Atlas Phase 07 · Railroads

Reviewed December 30, 2026 for March 2, 1947. The release baseline is `1e66a46`. This review covers inventory revision `809c3ddcb661`. Recheck the results if the revision changes.

## Choose a scope

Open [Railroads](../atlas/index.html#railroads) in the local Atlas. Select a line, then a component. **View on map** transfers the exact selection. Turn on Audit mode for source ranges, limits, dependencies, research questions and the evidence drawer. Legacy `#atlas/` bookmarks in Play open the corresponding Atlas entry.

After `npm run build`, run `npm run railroads` to list the inventory or supply an ID, complete name or alias. For example, `npm run railroads -- RR-005-M001` returns the endpoints, included and excluded IDs, nearby junctions, approach dependencies, source IDs and linked services. An ambiguous request such as `Irving junction` fails with candidate IDs. Scope follows ownership of the geometry. A change to a turnout calls for retesting both adjoining lines, even if only one record is edited.

| Pilot | Included | Excluded or linked |
|---|---|---|
| [RR-001](../atlas/index.html#railroads/RR-001) Santa Fe | M001–M005 from the Cleburne side to the Garland side, plus the local P001 record | The Oak Cliff branch gets its own audit |
| [RR-002](../atlas/index.html#railroads/RR-002) Oak Cliff | Branch from the common control at −392, 11176 to the south mapped end | Santa Fe main and any continuation beyond the survey |
| [RR-001-P001](../atlas/index.html#railroads/RR-001/P001) warehouse spur | Four customers from No. 4 to No. 1, in order | The approach, ladder and individual tunnel tracks remain unlocated |
| [RR-005-M001](../atlas/index.html#railroads/RR-005/M001) Rock Island | Shared line from Northwest junction to Irving east turnout | RR-006-C001 takes the Frisco movement north. M002 continues west |
| [RR-023](../atlas/index.html#railroads/RR-023) DR&T Co. Viaduct | Dedicated right of way from Record to the Colorado approach | Eight local signs and the Waco line share the interior controls |
| [RR-003-L003](../atlas/index.html#railroads/RR-003/L003) Union Terminal | Third running lead between the two BR-001 deck edges | Seven other leads, the provisional station and unresolved throat tracks |

## Coverage and limits

The register uses all 18 rail polylines in `roadmap/county.json`, including both Texas Electric corridors. Their 1,681 edge references represent 1,680 distinct undirected edges. `ledger[source][i]` assigns the edge between controls i and i+1 exactly once. The shared `geo-union@122` and `county-rock@59` edge belongs to RR-005-M001. The game draws this stretch once. Six more edges come from the DR&T Co. Viaduct in `roadmap/streetcar-extensions.json`. The Colorado approach lies on the last edge and is indexed as an alias. The five downtown tram overlays in `roadmap/gis/geography.py` are street axes without track offsets. They remain street references. Duplicate route strokes, directions, carriers and passenger assignments add no mileage.

| Characteristic | Identified | Modeled or indexed | Software checks | Still open |
|---|---:|---:|---|---|
| Lines | 23 | 23 | Inventory and scope checks | Carrier title and period limits remain inferred |
| Track components | 49 | 8 built leads, 40 partial, 1 research trace | 49 paths and links, including the unbuilt trace | Individual track counts on generalized corridors |
| Passenger links | 32 services | 22 train services, 2 interurbans and 8 local signs | 43 train runs, 54 approach paths, reciprocal service IDs | 12 components have no linked passenger service |
| Local grade and edge clearance | 49 components | 8 bridge leads | Deck, vehicles and approach continuity at BR-001 | 41 lack individual surveys |
| Period track numbers | 49 components | 0 | IDs stay separate from track numbers | 49 unknown |

No track has been classified as historically verified or disputed in this initial inventory. Absence of a passenger link does not establish freight use. Secondary tracks that have yet to be identified or counted remain in the research notes. The denominator covers the inventory, not every track in Dallas County. Streetcar route strokes and passenger service offsets are outside this survey.

Alignment totals 286.054 mi. Individually counted track totals 286.772 mi. The main alignment on RR-003 uses the mean of eight parallel paths. Their combined length contributes 0.514 mi of track. The extra Irving connector contributes 1,418 ft. The 667 ft schematic warehouse trace contributes zero track mileage pending survey. Position along a main accumulates across its sections. Selecting one component resets the distance origin to its first point.

The inclusive control ranges in `model/rail-lines.mjs` follow each card's direction. `atlas/rail-inventory.mjs` assigns the component boundaries, computes events and checks all source edges. Preserve suffixes when editing. M means main, S siding, P spur, C connector, X crossover, Y yard, L lead and T terminal track. A crossing or shared point is a map observation. Only specifically identified endpoint pairs get a turnout event.

Union Terminal is a provisional facility. Reserve `geo-union` controls 137–141 for ST-001. Controls 132–137 provide context for RR-003. Count only the eight deck leads there. RR-004 begins at 141. Keep the untraced north fan and south ladder open for Phase 08. Do not infer platform or yard assignments from the crossing plan.

## Corrections and evidence

* **Irving.** The Frisco west tie moved from (−46101, −13585) to (−46102, −13585) in registered feet to meet Rock Island. Service simplification previously lost the shared approach and bypassed Irving. The east leg now uses common approach controls and a separate inferred connector. [Dallas passenger approaches](https://www.chicagorailfan.com/stbrdal.html) inform the routing. D300 and D301 guide the corridor. Neither establishes an exact 1947 switch position.
* **Train comparisons.** Against `1e66a46`, the two Frisco paths changed from 104,262.90 to 104,254.54 m. Six other approach paths changed from 34,392.91 to 34,345.71 m. Recheck Oil Field Special, Sam Houston Zephyr, Twin Star Rocket, Texas Zephyr and Gulf Coast Special. All 43 schedule records and the other 46 paths compare identically. Minimum radius across all approaches is 83.15 m.
* **BR-001.** The straight axis gave 3.09 m at either outer lead. Clipping the curved running paths to the deck and reserving 1.75 m on either side gives 2.46 m at L001 and 1.54 m at L008. These are model margins. The deck has zero local grade. No countywide vertical survey is implied.
* **Santa Fe.** The [Dallas landmark survey, pp. 3–4](https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Santa%20Fe%20II%20National%20Register%20Form.pdf#page=4) informs the warehouse tunnel. Its dashed path connects footprint centers. [Tower 19](https://www.txrrhistory.com/towers/019/019.htm) and the [Dallas Belt history](https://txrrhistory.com/towers/118/118.htm) provide context for the southern junctions. The near-coincident RR-018 and RR-001 traces need a track chart before assigning additional connections.
* **Viaduct.** The [May 1942 DR&T map, D35](https://theantiquarium.com/collections/city-maps-views/products/dallas-transportation-map-1942) provides route context. The 6,584 ft model trace shares five interior controls with Texas Electric and is within three feet of the controls for signs 2, 5, 10, 11, 12, 14, 15 and 16. This is a route alignment, with structure and approach limits still to survey.
* **Map dates.** D01 is the [1945 Foscue sheet 11a](https://digitalcollections.smu.edu/digital/collection/agr/id/2). D290 uses a [1934 base for 1940 enumeration](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/). [D300](https://catalog.archives.gov/id/44271263) and [D301](https://catalog.archives.gov/id/44271246) are 1950 census maps with mixed underlying dates. The evidence drawer preserves inherited reference IDs. IDs absent from the public source catalog still require a locator review.

## Reproduce the review

Run `npm test` for the cumulative suite, or `npm run test:railroads` after a build for inventory checks and train simulation. Run `node tests/rail-inventory.cjs --compare reports/phase07-baseline.html` with the Phase 06 game saved at that path. Run `node tests/railroads-browser.cjs` with Playwright and Chrome for offline directory, narrow layouts, every component, links, audit visibility, map selection and embedded history. The browser checks write screenshots to `reports/rr-*.png`. Build outputs are `atlas/index.html`, `index.html` and `roadmap/index.html`.

**Next bounded assignment.** Audit RR-001-P001 from warehouse No. 4 through No. 1 with the terminal track plan. Locate the portals and connection to the yard before assigning individual tracks, turnout IDs or additional mileage.
