# Atlas Phase 09 · Inventory coverage

Open [Jackson Street](../atlas/index.html#streets/RD-004). Turn on **Audit mode** at the foot of the index and choose **Coverage** below World Map. Filter the inventory, then open a measurement row for its evidence distribution, outstanding checks and disputed or missing records. Use Back to return to the previous page. The report retains filters and open rows until you disable Audit or reload. Map results show each block’s cross streets. Search for `RD-004-S006` and choose **Inspect block** to open the Poydras–Kendall record.

## Young Street and Pacific Avenue review

[Young](young-street.md) adds 16 sections and [Pacific](pacific-street.md) adds 24. Of the 40 sections, 27 match downtown surveys and 13 are Atlas-only. Commerce owns the shared Hawkins junction at the end of Young. Pacific retains two distinct Hawkins positions. The inventory now has 216 block alignments, 224 junctions, 98 grid pieces and 106 of 194 assigned survey ranges. Of 432 faces, 178 link to footprints. The new links comprise 12 on Young and 13 on Pacific. No additional walking or driving checks are credited. Review `374b0ca9fda36fd8` retains the 15 Jackson traversal blocks.

## Wood Street review

[Wood](../atlas/index.html#streets/RD-005) adds 14 mapped blocks and 15 junctions. That review assigned 79 of 194 ranges. Of 352 faces, 153 have linked footprints, including 23 on Wood. The other five Wood faces have parcel references only. The disputed Harwood turn remains open. The 15-block traversal pilot still belongs to Jackson alone. See the [Wood notes](wood-street.md).

## Jackson Street review

The [full Jackson reconstruction](jackson-street.md) adds S016 beyond Pearl to the Atlas alignment. Its two faces have no linked footprints. Walk and drive tests still cover only the original 15 blocks. The table below records the earlier review.

Reviewed December 30, 2026 against commit `023e258` for the March 2, 1947 game. Review `2e12081d012cc044` adds the adjoining street immediately south of Commerce. Houston and Pearl bound the surveyed portion. Neither is asserted to be a historical terminus.

| Unit | Before | After |
| --- | ---: | ---: |
| Downtown survey ranges assigned to blocks | 50 of 194 | 65 of 194 |
| Street cards | 3 | 4 |
| Mapped grid pieces represented by those cards | 42 | 56 |
| Registered block faces | 100 | 130 |
| Intersections | 53 | 69 |
| Map street objects | 567 | 582 |

`RD-004-S001` through `RD-004-S015` cover both sides of Jackson, west to east. F1 is north and F2 is south. The cross streets at `IN-054` through `IN-069` are dependencies. The [crosswalk](street-crosswalk.md) lists each survey, game piece and source sheet. The 15 survey paths had been omitted by the transit corridor filter. The Atlas now appends registered paths that filter omitted. All 4,836 previous map objects retained their IDs and values. The local routes, regional timetables, rail and bridge registers, Union Terminal records and game geometry are unchanged.

### Evidence and placement

- D08, [Sanborn volume 1](https://www.loc.gov/item/sanborn08492_013/), sheets 1, 2, 3, 7, 8, 11, 15, 47, 48, 49 and 52. The project dates the volume to 1921–May 1950. The survey supports probable existence for all 15 ranges. Sheet revision dates still matter for individual 1947 claims.
- D288, [Virtanen’s Dallas study](https://mspace.lib.umanitoba.ca/server/api/core/bitstreams/925c19ed-37bc-4426-abb9-c6fbea47deb8/content#page=34), p. 26. The existing width estimates use an early 1960s street pattern. The model has 52 ft of pavement west of Lamar and 36 ft east. Verify period curb lines and legal widths before adjusting parcels.
- The survey totals 4,881.32 ft and the model totals 4,867.14 ft, summing rounded block values. The 14.18 ft net difference hides a significant local discrepancy. At [Poydras–Kendall](../atlas/index.html#streets/RD-004/S006), the model spans 536.42 ft against 692.17 ft surveyed. At [Kendall–Field](../atlas/index.html#streets/RD-004/S007), it spans 259.19 ft against 111.54 ft. Check the common Kendall endpoint against sheets 3, 7 and 49 before placing adjacent buildings. Keep both assignments pending that check.
- Lane splits a shared model piece between S010 and S011. Prather splits another between S012 and S013. Display lengths are proportional estimates. Each underlying piece has a single width record.
- The placement test walked both sidewalks end to end, then sampled the two through motor paths every 0.5 game units, checking 4,928 positions against the active pavement and a one-metre vehicle half-width. Cross traffic was disabled. This test covers the through paths. It leaves turning envelopes, entrances and historical accuracy open.

### Next bounded work

After resolving Kendall, examine Wood from Harwood to Pearl and Harwood from Young to Wood together. Existing D08 sheet 15 reviews flag overlapping building fronts at `H/12/-2` and `V/12/-3`. Check the shared corner, frontage controls and adjacent pavement before changing the responsible alignment. Preserve neighboring road names and geometry outside those two ranges.

## How the counts work

Counts describe the current registers. Each row has its own unit. A street survey observation, a physical grid piece and a block face can overlap and must never be added together. The reviewed grid excludes 43 synthetic perimeter pieces. The 3,722 additional map feature IDs outside the downtown survey do not define a citywide street denominator. The Photos catalog has no published inventory yet.

The [coverage compiler](../atlas/coverage.mjs) compares each row with its [saved review](../atlas/coverage-review.json). The denominator includes saved IDs even if their geometry disappears. Newly discovered IDs are counted separately. Construction, passing tests and evidence are independent. **Missing** means missing implementation for that characteristic, including absent block assignments. A passing geometry or schedule check makes no historical claim. Changes to the data or tracked dependencies invalidate tests for the affected rows. A change can invalidate a whole inventory at once. Previously saved revisions remain in Git.

| Command | Result |
| --- | --- |
| `npm run streets -- Jackson Poydras Field north` | Resolve the two blocks, north faces, shared records, adjacent IDs, exclusions, readings, sources and scope revision |
| `npm run streets` | Regenerate the crosswalk and `reports/street-register.json` |
| `npm run build` | Refresh the Atlas and `reports/atlas-coverage.json` without approving new results |
| `npm run coverage:review` | Build, run the registered checks, save their tested IDs and revisions, then rebuild the report |
| `npm test` | Run cumulative game and inventory checks, including the missing-item and stale-review fixtures |
| `node tests/coverage-browser.cjs` | Check the reviewed build offline at 1,366, 390 and 320 px, including grouped navigation and report links |

The offline review tests block and frontage projections, Jackson traversal, junction references, railroad topology, building meshes, scheduled services, terminal tracks and moves, bridge openings and terrain. Rows without a recorded check remain untested. The browser checks use Playwright with Chrome and write screenshots under `reports/`.
