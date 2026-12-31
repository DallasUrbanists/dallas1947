# Commerce Street on March 2, 1947

[Open Commerce](../atlas/index.html#streets/RD-002) and choose a destination, or select a block to see its plan, cross-section and profile. **Modern Commerce** shows the Dallas pavement centerlines in blue dashes. The earlier through route appears in rust with the overlay on. Zoom in at Houston for the separate brown frontage. The station slider runs from west to east.

The working centerline runs **29,349 feet (5.56 miles)** from the Lone Star cement plant vicinity through West Dallas, across the Trinity and downtown, then through Deep Ellum to Parry Avenue. The 71 sections share 72 junctions. The 18 original downtown blocks retain 36 linked faces. Atlas now traces 53 additional sections. Their 106 faces have no assigned property footprints. They add no playable routes, entrances or tested walks.

## Where the street ends

The [1942–43 Dallas City Directory, p. 1095](https://texashistory.unt.edu/ark:/67531/metapth806914/m1/1103/) and [1955 Dallas City Directory, scan 1355](https://texashistory.unt.edu/ark:/67531/metapth806917/m1/1355/) bracket the target. Both list West Commerce from the river to the plant and Commerce at Parry. The 1942 transit map D35 places the Western Heights turn near Cement. Use the existing P45 turn for an approximate western tie. It does not establish the gate or precise end of public pavement.

The winding approach west to Westmoreland is in the modern files. Construction dates of 1978 and 1980 also caution against backdating it. On the east, the earlier recovered road meets the Parry approach about 230 ft short of today's junction. The registered end is approximate. The two endpoints bound a single connected reconstruction.

## Three separate records

- **Observations** include the [Dallas inventories](../atlas/commerce-dallas.json), [OSM geometry and tags](../atlas/commerce-osm.json) and [queries](../atlas/commerce-queries.json). Preserve original measurements and IDs, including conflicting dates and widths.
- **History** is the [dated ledger](../atlas/commerce-history.json). Entries give a source, locator, applicable reach, interpretation and confidence. Missing 1947 measurements remain null. A later construction year does not establish an earlier width or the date a street opened.
- **Reconstruction** is the [decision register](../atlas/commerce-model.json). Each permanent section ID points to its physical profile, local geometry controls, event IDs, pavement IDs and OSM ways. The [adapter](../atlas/commerce-street.mjs) reads these choices, checks the original grid pieces and refuses unreviewed match changes. The [street register](../atlas/street-register.json) gives order and junctions. Model decisions stay fixed when reviewing new observations.

## How to read the sections

Distances and widths below use feet. The walk pair is north / south when looking east. Widths are full walks and exclude any claim about unobstructed clearance. Side names indicate reference faces on the curves. Crossing labels can be modern location aids. Grade-separated crossings and bridge ends are reference points, not assertions of street-level access.

| Section | Reach | Road | Walks | Basis and remaining question |
|---|---|---:|---:|---|
| S100–112 | Plant to Sylvan | 20 | 0 / 0 | Use D35 and the Western Heights trace with street directory crossings and surviving ties. Carry the recurring later 20 ft local section toward the plant. Most blocks have missing-walk records. Zero denotes no walk drawn. Exact paths and gate location are open. |
| S113–118 | Sylvan to Fort Worth | 24 | 4 / 4 | Carry the width near Topeka over the smaller branches. Narrow walks are an allowance where readings are sparse. Preserve the separate 12 ft leads as comparisons. |
| S119–128 | Fort Worth to west bridge end | 60 | 5 / 5 | Continue the bridge width. Paired 30 ft inventory records carry a 1947 construction year with no month. The March median and curb positions remain open. No modern cycle facilities are projected back. |
| S129 | Trinity viaduct | 60 | 5 / 5 | The [bridge inventory](https://historicbridges.org/bridges/browser/?bridgebrowser=texas%2Fcommerce%2F) dates the structure to 1930 and lists 1,969 ft long with a 60 ft roadway. The registered deck interval measures 1,965 ft. The difference reflects the choice of endpoints. Use rounded walk allowances near city readings of 3.45–7.51 ft. |
| S130–131 | East bridge end to plaza split | 40 | 5 / 5 | Keep the plaza-west approach via Industrial, now Riverfront. The divided approaches near Stemmons have later pavement records. Keep the Rock Island crossing in the trace without assigning an intersection control. |
| S000 | Plaza split to Houston | 40 | 0 / 10 | Use the eastbound southern passage from plaza-in and plaza-commerce with the BR-001 depression of about 24 ft. [Commission Exhibit 877, p. 1](https://aarclibrary.org/publib/jfk/wc/wcvols/wh17/pdf/WH17_CE_877.pdf#page=1) records the 1936 opening and describes the later concrete sections and outer walks. The 26 ft straight frontage, RD-002-SP1, uses Dallas 59547 and the end of bus-west-1. Exclude it from mileage. |
| S001–018 | Houston to Pearl | 52 | 13–15 on each side | Preserve the D08 controls and the later D288 working section. CBD 1011.02–16 give 50 ft of pavement and 80 ft of right-of-way. Resolve the [1956 one-way change](https://texashistory.unt.edu/ark:/67531/metapth1550313/m1/6/?q=%22%22~1) separately from plaza traffic. Keep two-way travel downtown. |
| S019–022 | Pearl to Good | 52 | 14 / 14 | Carry the Pearl section across the later expressway. The recovered map line retains Preston and approximate crossings at Hawkins and near Good. |
| S023–031 | Good to Second | 40 | 10 / 10 | Use the nearby Main section and split the residual width of a working 60 ft envelope. The district mapping, D104 aerial and D290 and D301 sheets inform alignment. Retain the pre-freeway corridor. Modern Hall and Malcolm X correspond roughly to Bopp and Oakland. |
| S032–033 | Second to Canton | 40 | 6 / 6 | Round the local walk readings. Interpolate a shallow bend through the roughly 240 ft between controls, keeping the turning streetcar distinct. The named OSM ways leave a gap. Dallas 67522 corresponds to [unnamed link 9941600](https://www.openstreetmap.org/way/9941600), a modern junction reference only. |
| S034–038 | Canton to Parry | 40 | 4 / 8 | Use the repeated 40 ft section and round the walk pair near Benson. Dallas 31960 lists 1940 construction near Ash. Keep the alignment through the [later I-30 crossing](https://dfwfreeways.blob.core.windows.net/pdf/Dallas-Fort-Worth-Freeways-book-06-20140803.pdf#page=44) without freeway infrastructure. |

The [Deep Ellum nomination](https://atlas.thc.texas.gov/NR/pdfs/100009082/100009082.pdf#page=10) documents earlier streetcars and subsequent highway changes. The [Dallas TIF report](https://citysecretary2.dallascityhall.com/resolutions/2025/02-26-25/25-0365.pdf#page=12) distinguishes the September 2023 contract from implementation. Plan 68.02 gives 38 ft of paving. The pavement inventory still includes 50 ft and eastbound entries. Treat plan, inspection and OSM snapshot as different observations. Current construction status and exact March track offsets, overhead wires, stop locations, lighting, drainage, property lines and signal hardware require separate confirmation.

## Modern inventory and quality checks

- Retrieved December 31, 2026. Dallas Area Roads layers 1 and 2 give 95 Commerce and 96 West Commerce records. All 191 pavement rows link to a road by Dalroads_ID. Preserve 162 through matches, one Houston frontage, 27 farther west and the separate modern Parry junction 31966. Zero widths at 31966, 48025 and 47625 are missing readings. Twenty-nine rehabilitation years postdate retrieval and cannot confirm completed work.
- The extracts include 16 CBD records, four thoroughfare plans, 181 walk observations, 92 missing walks, 109 ramps, 94 lights, 57 signs, 27 signals and 315 intersections with two-foot contours. Repeated contour IDs use coordinates to distinguish crossings. Heights are modern terrain. A flat local-zero profile is a placeholder datum, including on the viaduct. It does not set water or deck elevation.
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Keep OSM and City of Dallas files separate. Of 101 named ways, 94 match the working reach, six lie farther west and one continues across Parry. A second spatial query supplies the unnamed junction link. Record this as context, not another named Commerce way.
- Use WGS84 longitude / latitude and the Atlas registration in survey feet. Speed fields are mph. Walk collection dates use Unix milliseconds. Require a line vertex within 100 ft and overlap greater than the lesser of 15 ft and half the projected span. Match signs, lights and terrain within 100 ft and signals within 130 ft with a 70 ft allowance at the ends of a block. Link walks and ramps by SB_ID. Retain unmatched IDs in comparisonNotes, including 63 contour crossings farther west. These are spatial comparisons. Split directions and adjacent records can overlap the same station. Their lengths and widths are not additive.

## Reproduction and export

Use the accepted files offline with these commands at the repository root. Run the review when the inventory changes.

~~~sh
node atlas/street-audit.mjs "Commerce Street"
node tools/street-preflight.mjs commerce atlas RD-002
npm run streets
npm run coverage:review
python tools/street-package.py commerce
~~~

To refresh candidates, run **python tools/main-reference.py --street commerce**. Append reports/commerce-raw to replay the saved responses. Substitute reports/commerce-review for atlas in the preflight command. Inspect the SVG, differences and unmatched IDs before promoting the candidate files.

Order runs by station, beginning with S100–131 and continuing through S000–038. RD-002-DT still selects the original grid. At S011 the curb and walk offsets change 33.34 ft into the 75.14 ft local section. The 65.63 ft mapped length differs from this game-grid span. Interpolate the split by its fraction of the local section along the mapped path. The CSV gives initial and final offsets and the change station. GIS strips retain both pieces. Centerlines and CSV keep one record per block. Pavement and walk polygons extend to crossing centers with shared miters and can overlap other roads. They are design envelopes. At Dealey Plaza the strip guide omits one intermediate vertex less than 0.1 ft from the neighboring chord to prevent a folded sidewalk edge. The centerline retains the original points. The frontage line, modern layers, profiles and source matches are separate files.
