# Streets · Dallas Atlas

[Young Street](young-street.md) follows RD-006 from Houston to Commerce through Preston. [Pacific Avenue](pacific-street.md) follows RD-007 from Houston to Main with separate ties at Hawkins. Use the -DT suffix to end either selection at Pearl.

[Main Street](../atlas/index.html#streets/RD-001) now follows 35 sections from the Commerce fork to Columbia. See the [reconstruction and modern comparison](main-street.md). Only the original 15 downtown blocks use the game grid.

[Elm Street](../atlas/index.html#streets/RD-003) follows 40 sections from the same fork to Collett. The [Elm notes](elm-street.md) explain the old spur, the offset at Carroll, and which dimensions are approximate. Select Modern Elm to compare the two alignments.

[Commerce Street](../atlas/index.html#streets/RD-002) includes West Commerce, the Trinity viaduct, the southern plaza portal and the eastern approach to Parry. See the [Commerce notes](commerce-street.md) for the 71 sections, the modern extension to Westmoreland and the change within the Akard block.

[Jackson Street](../atlas/index.html#streets/RD-004) follows 16 blocks from Houston to Preston with a short transfer at Pearl. Turn on Modern Jackson to compare the pedestrian stretch at Akard. See the [Jackson notes](jackson-street.md) for the east leg and the difference between street access and pavement inventory.

Open [Streets](../atlas/index.html#streets). Try [Main Street, Market to Austin](../atlas/index.html#streets/RD-001/S003). The game uses the grid subset of the street register. The directory covers mapped portions of Main, Commerce, Elm, Jackson, Wood, Young and Pacific plus five alleys. Use Road type to narrow the catalog. Clover and Taylor each have a traced segment. Three unnamed alleys identify their surrounding blocks. Their bounds describe catalog coverage. None has a named section assigned. A street can extend across districts without splitting its card. Reserve sections for documented subdivisions such as East and West.

[Wood Street](../atlas/index.html#streets/RD-005) runs from Houston to Pearl. An August 1946 one-way ordinance supports the last block, whose exact bend remains disputed. Modern Wood shows the Griffin offset and stops at Harwood Park. The [Wood notes](wood-street.md) explain the competing limits.

## Using the directory

See [Phase 04 block inspection](atlas-placement.md) for synchronized plan, section and profile views, frontage links, shared intersections and alley records.

- Search by name, address, cross street, district, road ID, section ID, segment ID, junction or block face. Try `Main St`, `708 Main`, `RD-002-S011` and `IN-003`. A specific result opens the first matching block. Both block faces appear together.
- Filters apply to individual segments. Cards give totals for the cataloged range. Enable [Audit mode](atlas-audit.md) to see Existence, Build and missing evidence filters. Existence describes evidence for a street's presence. It does not certify historical widths. Choose **More filters** for dimensions, curb use, missing information, streetcar stops and surface.
- Choose a block on the survey map or in the full list. On narrow screens, use Blocks to jump below the detail panel. Previous and Next preserve page position. Use **Zoom to block** for the local alignment and **Fit street** to see it in context. **Overview** returns to the street summary. Map paths use local Atlas data and work without network tiles.
- Open a building and choose **Back to street**, or close a timetable to return. The directory retains its query and filters. Block views retain their map scale and list position during the session.

## Interpreting data

The [street crosswalk](street-crosswalk.md) assigns survey ranges and permanent identifiers. The directory reads the public fields projected by [street-inventory.mjs](../atlas/street-inventory.mjs). It points to existing map objects. The reconstruction and modern comparison stay in the Atlas. Downtown reference paths run west to east.

The survey map indicates alignment. Line thickness is symbolic. Sanborn D08 sheet numbers locate the survey observations. Inside the downtown grid, widths, curb use and lane counts describe game-grid pieces. A shared piece can cover several surveyed blocks. For Commerce between the two Akard legs and Elm from Poydras to Griffin, inspect both associated model pieces. Legal widths and historical paving materials remain unknown.

The building directory supplies addresses. Each matching pin is associated with its nearest survey segment within 240 survey feet, a local browsing heuristic. Use the street overview to see all matching addresses. This does not determine the exact frontage, entrance or parcel boundary. A route link means its stop list names one of the two intersections. It does not imply that the service traversed the entire block. Offset legs with the same name share candidate stops.

## Validation

Use Node 24 or later. Run `npm test` from the checkout for the generated pages, registry and existing game tests. With Playwright on the module path and Chrome installed, run `node tests/streets-browser.cjs`. Set `CHROME_PATH` for an alternate Chromium executable. Browser tests block external requests, exercise desktop and phone layouts and write captures under `reports/`.
