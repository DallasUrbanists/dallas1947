# Auditing a street

[Young Street](young-street.md) follows RD-006 from Houston to Commerce through Preston. [Pacific Avenue](pacific-street.md) follows RD-007 from Houston to Main with separate ties at Hawkins. Use the -DT suffix to end either selection at Pearl.

[Open the street crosswalk](street-crosswalk.md) for the complete block list and discrepancy queue. The [Main](main-street.md), [Commerce](commerce-street.md), [Elm](elm-street.md) and [Jackson](jackson-street.md) reconstructions extend their downtown ranges. Use RD-001-DT, RD-002-DT, RD-003-DT and RD-004-DT for the original limits. [Wood](wood-street.md) uses RD-005 for all 14 registered grid blocks. Run `node atlas/street-audit.mjs Wood Harwood Pearl both` to inspect the disputed eastern end. Five more cards cover alleys. Use the street ID for an unnamed alley. Its linked blocks establish the vicinity and remain outside its audit scope. A traced run has a segment ID even if it lacks surveyed junctions or block faces. Public service roads follow the same convention. Private drives belong to the serving frontage. The register powers the Streets tab and local queries. See [Phase 09](atlas-coverage.md) for the coverage report and review workflow.

Use `node atlas/street-audit.mjs "West Commerce" Hampton Sylvan both` to select the western blocks. Commerce runs in register order from S100–S131 through S000–S038. Sorting the IDs would move the western approach to the wrong end.

Use `node atlas/street-audit.mjs RD-003` to inspect both runs at Carroll. A gap separates them. At the Commerce fork, Main owns IN-070 and Elm references that same physical junction through `sharedJunctions`. A bare junction query retains its original owner. The Atlas junction page links both streets.

Use `node atlas/street-audit.mjs "Jackson Street" "Pearl (east leg)" Preston both` for the 2100 block. A 40 ft transfer on Pearl separates the two runs. RD-004-DT ends at IN-069 and excludes this transfer and S016.

## Find the scope of a correction

Run these commands from the expansion checkout with Node 24 or later. Use the direct Node commands for clean JSON output.

```sh
node atlas/street-audit.mjs "Main Street" Market Austin both
node atlas/street-audit.mjs RD-001-S003
node atlas/street-audit.mjs RD-001-S003-F1
node atlas/street-audit.mjs Commerce Murphy Field south
node atlas/street-audit.mjs RD-003-DT
node atlas/street-audit.mjs IN-003
node atlas/street-audit.mjs AL-004
node atlas/street-audit.mjs AL-001-S001
```

The first two commands select the same block. **RD-001-S003** runs west to east from Market (IN-003) to Austin (IN-004). It references the complete survey `dt-main-market-austin` on D08 sheet 2 and grid piece `H/1/1`. North is F1 and south is F2, regardless of the order of the endpoints supplied. Both faces are in scope by default. A junction query shows incident pilot segments and adjoining cross-street survey IDs. The adjoining approaches are dependencies to check, not an instruction to move the entire cross street.

The result groups segments into continuous runs. Within each segment, `vertices` indexes the survey path in reference order. A range of [0, 1] covers the whole segment. A partial section uses normalized distance along that path. Do not join separate runs, draw unresolved geometry or apply an edit blindly to every referenced grid piece. For shared pieces, inspect `sharedWith` and locate the desired portion in the survey. No exact fraction of a straightened game-grid piece is assumed.

`gridReview` preserves separate findings for existence, alignment, legal width, paving and sidewalks. A modeled width is not a verified measurement. The sidewalk values use north then south on these east-west streets. The individual survey evidence field describes the observation only.

## Update and validate

1. Change assignments in [street-register.json](../atlas/street-register.json). IDs are explicit and permanent. Segment order is the geographic traversal contract. Never derive IDs from graph indices, display names, array positions or coordinates. Keep historic street and modern search aliases distinct from unreviewed GIS names.
2. Use the survey, street graph, [historical register](../roadmap/streets.mjs) and [game grid](../transport/streets/street.json) for corrections. Do not edit the generated HTML. Rebuild the street graph following the existing project workflow if its source inputs change.
3. Run `npm run streets` to regenerate the crosswalk and local `reports/street-register.json`. Review unresolved rows, shared grid references, disputed alignments and proposed continuations. Retired road features and their retained replacements stay in the report. A same-name candidate is never automatically assigned.
4. Run `npm run build`, then `npm run test:streets` and `npm test`. The full suite rebuilds and checks the standalone game and Atlas. The register test includes reordered sources, reversed survey direction, missing links, duplicate IDs, junction names, directional sections, a gap, duplicate names and a retired ID.

## Boundaries and extensions

- Named sections are optional. The pilots have none. The original `-DT` IDs remain fixed catalog ranges for earlier queries, even when a street expands. A section records named limits independently of the permanent segment IDs. Optional `start` and `end` fractions constrain the first and last segment. Use explicit aliases for directional variants. Never strip an initial compass word automatically. Where names collide, use a permanent ID or pass `district` to [resolveStreet](../atlas/street-scope.mjs).
- Mark documented physical interruptions in the street's `gaps` list with `from`, `to` and `reason`. Keep an absent or mismatched survey/grid assignment as an unresolved segment. Distinguish these cases from a street's modeled limit.
- On a split or merge, retain the old ID in `history` with a `successors` array, reason and revision. Keep links to current successors. A retired-ID query names the successors and requests reassessment. Never transfer a historical measurement to a new extent automatically.
- The compiler checks both surveyed endpoints against the graph within one survey foot and requires matching named cross streets. These pilots progress west to east. Add explicit reference axes for other orientations and a common junction catalog when registering intersecting corridors. A second street must reference the existing physical intersection.
- The public `city.streetRegister` links to current Atlas object IDs solely for rendering. Persist the RD and IN IDs between builds. The research report stays local. No source descriptions, temporary graph indices, unverified continuation names or review records are added to the player payload.

## Baseline

The clean Expansion 11 checkout at `743f930` passed `npm test` on Node 24.22.1 before implementation. The baseline build reported 74,686,771 game characters and 30 Blender primitives. The existing public map contained 567 street objects. Graph, survey, grid and display counts describe different populations. See [Coverage](street-crosswalk.md#coverage) for their reconciliation. Phase 01 does not certify the historical accuracy of the pilot streets or change their dimensions.
