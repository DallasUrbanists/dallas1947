# Game map · Phase 0 · Prototype 13

The map date is March 2, 1947. The original Prototype 13 brick outline is a provisional municipal reconstruction. It defines a research clip, independent of the 16 roadmap districts. The game still starts its map Downtown with contemporary linework off. In Explore, use **Compare GIS** and **Layers → Fit Dallas limits**. The review copy starts at the city extent with comparison on and transit off. Both use the same data. Tap a modern line at close zoom or search by name or GIS ID. Progress and Transit-focus suppress the comparison. No new road or limit contributes to completion, navigation or collision geometry.

## Evidence and decisions · December 27, 2026

* D291 · City of Dallas, [annexations](https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/Annexations/FeatureServer/0) and [deannexations](https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/Annexations/FeatureServer/1). Retrospective event polygons, 776 and 89 records. Interpret DATE_EFFECTIVE as the service's UTC calendar date. No events from Jan 1 through Mar 2. Include 428 additions through object 487 (3973, Dec 23, 1946) and 11 removals. First subsequent addition is 488 (4025, Mar 31, 1947). Removal 1 lacks a date and intersects zero square feet. An undated event with area at risk fails the build.
* D292 · [William O. Winter, Table 5](https://deepblue.lib.umich.edu/bitstream/handle/2027.42/156545/0001717.pdf#page=31) reports 93.110 square miles on January 1, citing a 1949 City Plan Commission letter. The event result is 92.074283 square miles, about 1.1% smaller. The approximate 1900 baseline (262), 1919 limits (326), legal descriptions, seams and missing tracts need checking against original plates and ordinances. No artificial expansion, smoothing or inferred links.
* D444 · [City of Dallas, Dallas Area Roads, layer 2](https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/2). Entire service query reconciled against 161,212 object IDs. Current names and centerlines give no assurance of 1947 presence, widths or material. In 13, dashed strokes flagged modern freeway candidates by RAMP class, A1 prefix or name. See Prototype 14 below for the current comparison. No automatic promotion to historical streets. No service claims.
* Dallas contains portions of 29,294 source features (29,655 paths). Hide 131 PAPER or CAD ONLY records and 10 records reduced to a point by display rounding. In the Park Cities gap 1,710 features yield 1,702 display records. Use this separate mask for subdued context without attributing any of it to Dallas or manufacturing a historical line between the two municipalities. A crossing feature may have separate fragments on each side. Do not add counts to obtain distinct regional totals.

## Reproduce

Use Python with Shapely 2.2 and pyproj 3.8. The frozen normalized extracts, analysis polygons and audit are archived in Dallas_1947_GIS_13.zip in project data. For a fresh import run fetch.py with a new private directory. From a private working directory call normalize.py with that directory and events, then streets. Alternatively use the branch-only source workflow. Check changes in City data before adopting a refresh.

Run `python roadmap/gis/build.py EXTRACT_DIRECTORY` then `python roadmap/gis/test.py EXTRACT_DIRECTORY` against the frozen version. Run `npm test` to rebuild both HTML files and test compiled controls. Commit only reviewed derivatives. Keep raw downloads, research notes and originals out of the repository. The source services remain authoritative for their own records. Confirm redistribution terms before release.

Inputs use Texas North Central State Plane feet (EPSG:2276). Event coordinates are rounded to hundredths of a foot and street vertices to feet. Combine valid rings by even-odd parity, then apply dated changes in order on a 0.01 ft grid. Clip by line intersection with the complete multipolygon including interior holes. Retain the full result as limits.wkb in that projection. Display only rings with a nonempty half-foot inset, using the original vertices. Convert display points via WGS84 into the same local feet as game-map.js.

phase0.json contains stats, closed outline rings and road rows. Each row holds OBJECTID, SEGMENT_ID, modern name, CLASS, FCC, context flag (1 for Park Cities), and separate paths of alternating east and south foot coordinates. Object IDs refer to this extract only. The source archive retains city fields, highway fields and grade levels. The modern layer uses fixed screen widths. The game map keeps surveyed street widths and names independent.

## Prototype 13.1 · Display cleanup

Use `python roadmap/gis/display.py EXTRACT_DIRECTORY` then `python roadmap/gis/test_display.py EXTRACT_DIRECTORY` against the same frozen extracts. Keep phase0.json unchanged. The separate display.json contains town anchors and the generalized outline. The inverse SVG path uses even-odd fill across all rings, including isolated exclusions and islands. Both stroke and exterior tint use #963d27, with the tint at 50%. The 13.1 seam switch was retired in 13.2. The original geometry alone determines all measurements and clipping.

Some D291 joins leave thin gaps. Additions 219 and 224 carry alignment warnings. The former specifically concerns ordinance 2005. The 1950 addition 771 (ordinance 4981) covers a real exclusion in this vicinity. Preserve that area, Fruitdale (527), and the Park Cities. Larger unresolved tracts advanced to review in 13.2. The source available for any individual seam may still be incomplete.

For display only, flag narrow enclosed gaps abutting multiple tracts under 45 ft effective width with no 25 ft interior radius. A second pass checks thin attached joins and whiskers up to 24 ft across, then removes residual hairlines under 6 ft wide. Test against withdrawals through March 2 and subsequent additions, protecting material overlaps. These are cartographic tolerances, not a new legal interpretation. See the script for exact thresholds.

Labels use D300 north and south vicinity sheets for approximate placement. D452 (1940 US Census, Texas Table 7-D) and D453 (1950 US Census, Texas, Dallas County and note 41) supply municipal context. Do not draw a division between the Park Cities from these labels. The exterior tint includes unincorporated land. The 16 nearby place labels are a regional selection, independent of the 16 development districts.

## Prototype 13.2 · Review of exclusions

Run the same display and test commands. The SHA-256 guard in display.py pins the 49 enclosed gaps and one detached strip to the 13.1 input. Reassess any change against the ordinance records and Census sheets before changing the guard. IDs below are zero-based, in descending order of enclosed area, with the detached strip last.

| Cases | Drawing | Evidence |
| --- | --- | --- |
| 0, 1, 3 | Red | Park Cities (one opening), Fruitdale, Cockrell Hill. D291, D300, D452–453. |
| 6 | Red | Fresh Water Supply District No. 7. D291 addition 771, ordinance 4981, December 26, 1950. [1937 opinion](https://openjurist.org/110/sw2d/187/dallas-cty-f-w-s-v-mercantile-s) describes the Maple Avenue tract. The game shows the residual Dallas exclusion only. |
| 4, 13 | Optional orange | D291 additions 508 and 488, ordinances 4389 tract 2 and 4025 effective December 31, 1948 and March 31, 1947 respectively. Road and project references do not identify a named jurisdiction. |
| 11, 15, 23 | Optional orange | D291 withdrawal 29, ordinance 2446. Substantial residual pieces around White Rock. The larger withdrawal description cannot establish a name for each. |
| 32 | Optional orange | D291 addition 742, ordinance 5857. D301 city sheet 8 marks land out near Main and Industrial. Alignment uncertain. |
| 12 | Omit | D291 addition 260 dates ordinance 3004 to 2016. The [City index](https://dallascityhall.com/government/citysecretary/archives/DCH%20Documents/96002_Ordinance%20Index%201871-1973.pdf) places the Skyline Heights entry in December 1938. Check the original plat before changing the source. |
| 37, 38, 43–48, 49 | Omit | Hairlines around withdrawal 29 and the disconnected overlap of additions 458 and 750 have no separate boundary evidence. |
| Remaining 30 | Omit | No corroborating event or independent boundary found on the reviewed Census sheets. Absence is inconclusive. |

Orange is off by default. The red inverse mask omits the orange tracts even when enabled. Census sheets provide later context only. Neither the display nor this review changes street selection, the source area, or the effective-date filter.

## Prototype 14 · Fort Worth Cut-Off and freeway removal

Retain the triangular exclusion near Avon and the larger exclusion east of Sylvan. The former 1.34 ft measurement applies to the already joined western tip of the triangle. The two surviving openings occur at the opposite end (about 8–9 ft) and near Sylvan (about 14–21 ft). The edges of the 1946 roadway strip in D291 (ordinance 3831) approach neighboring tracts without a documented interruption. D166 and later additions support separate annexations. D301 sheet 7 supports the larger exclusion, but the 1950 sheets cannot establish foot-scale joins in 1947. D58 is a map transfer slip. Original plats still needed. The two explicit display edits leave limits.wkb, phase0.json, the clip and all source measurements intact.

Use Dallas_1947_GIS_14.zip for offline reproduction under EXTRACT_DIRECTORY. For fresh sources, also normalize highways and major. D456 [Highways](https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/0) and D457 [Major Streets](https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/1) supplement D444. The archived supplemental extracts retain the study window and the attributes needed to replay this comparison. Run the preceding build and display steps, then `python roadmap/gis/freeways.py EXTRACT_DIRECTORY` and `python roadmap/gis/test_freeways.py EXTRACT_DIRECTORY`. Run `npm test` after regeneration.

road-review.json pins the original snapshot by SHA-256. Extra rows carry a final source layer number. Count IDs once across masks. 41,796 rows represent 41,599 source records. The comparison sets aside 3,805 (1,554 main lanes, 1,299 ramps/access, 707 frontage and 245 connections). Among the remaining 37,794, check 880 possible connectors individually. Use source node and grade evidence for connectivity. A shared road name or crossing alone cannot establish a connection. D43 and D317 distinguish early Central construction from opening in 1949. D458 (DFW Freeways, chapter 6, pp. 296–297) and D459 (TxDOT historic roads, turnpikes) supply later construction context. A predecessor surface road may still require restoration.

In Explore, open Layers → Phase 0 street study. The standalone review starts with Street comparison and Freeway corridors on. Show removed roads to inspect dashed segments. Six purple areas guide research. Allow 85 ft for main lanes, 38 ft for ramps and 24 ft for frontage, close with a 65 ft radius, fill interior voids up to one acre, simplify to 4 ft and verify coverage of every excluded line. These buffers convey neither surveyed right-of-way nor evidence of demolition. street-review.csv records each decision and freeway-review.geojson contains the search area. Date and review surviving roads next, then compare against Census and Sanborn coverage before reconnecting streets.

## Prototypes 15–19 · Surface streets and Sanborn fit

Study the map in Explore → Layers. **Street comparison** is a modern working layer. **Show removed roads** reveals the dashed lines withheld in 14 and 15. **1950 Census map** reuses the district atlas and its level-of-detail tiles. Offline HTML falls back to embedded vicinity overviews and the Downtown inset. **Hide weak and unresolved matches** is a research filter, independent of the historical layer. The earlier and later maps support inferences, never a direct observation of the March 2 weekend.

* 15. D460–464, D205, D301 and City GIS layers D444/456/457. Withhold 132 configurations across the Jefferson crossing, Cityplace West, Victory Park, the Fair Park Link, modern station access, Marilla campus and Reunion. Evidence links in changes.json. For the station sites and Reunion this is a precaution about their modern layout. No claim about the age of every roadbed. Surface review covers 37,794 IDs in 37,960 fragments including 880 possible connectors. Historical street names are separate. Keep the original phase0.json and road-review.json unchanged.
* 16. Reproject all 17 D301 plates (16 numbered sheets) with the existing triangular mesh, cutlines, offsets and six-foot raster samples. Sample cross sections at up to 25 ft intervals, test paired dark edge bands either side of a light middle, and penalize distant offsets. Under 85% coverage or 170 ft length gets no positive classification. The 52% and 18% thresholds are triage heuristics. A nearby D290 or D08 line is a separate geometric clue. The compact screen stores class and plate by mask-specific ID. A blank, fold, rail, text, edge or shift can confound the filter. Do not promote or delete history from this screen.
* 17. recovery.json contains hand-read paths from D301 sheet 8 checked with D290 sheets 8 and 14, using street nodes, D08 and modern continuations where consistent. Coordinates are local feet east and south from the atlas origin. Each entry identifies its city blocks or bounding streets. Earlier cartography is generalized. Twelve of 23 traces overlap the six-component study mask. Do not join the other termini automatically. The remaining city is open for additional tracing.
* 18. Reconstruct survey v26 from source polygon coordinates, retaining cuts, local rotations and the original registration. Match every primary outline to survey.json. Snap a restoration vertex to an existing surveyed point only for sub-foot rounding. Check every surveyed footprint within 65 ft. Keep the centerline test distinct from the provisional half-width check. Display buildings above roadway fills and preserve all original alignments. Forty potential overlaps on 18 street records need local review. Records beyond survey coverage have no clearance finding.
* 19. accessories.json contains 347 secondary masses and 24 open shelters, independently selectable but excluded from primary and progress totals. Do not add projections, internal details, later replacements or unresolved predecessor shapes. The D6E record remains accessible without a displayed primary mass. These outlines are secondary parts, not a count of new buildings. Coverage beyond the 82 survey blocks needs additional Sanborn registrations or period aerials.

### Replay

Use a private work directory with the GIS 14 snapshot, the 15–19 study tables and the matching Transportation survey export. Use the committed tile set and Python with NumPy, OpenCV, pyproj and Shapely. Recalculate widths from the current roadmap model before a changed survey. The archive includes the width inputs and the extraction command. In order run print_study.py WORK, surface.py WORK, fit_survey.py TRANSPORT_EXPORT WORK and test_surface.py WORK under roadmap/gis. Then run npm test. Check current source version and reconcile changes before refreshing. The CSV records all screened fragments, including the retained uncertainties. The private source pixels and working mosaics stay out of the repository. A complete citywide inventory, manual dating of every street, all demolished crossings and block-by-block Sanborn coverage remain outstanding.

## Prototypes 20–26 · March 2 reconstruction

Open Game map → Layers → Browse research cells. The optional coverage display is independent of construction status. Choose a cell or type its ID, e.g. E02-N01. In the cell, expand Street decisions to compare a modern feature, or Print gaps to center a suspect passage on the scanned map. Each district has a locator. Preston Hollow's current locator falls outside the working mask. No boundary is inferred from an anchor.

| Stage | Implementation | What remains open |
| --- | --- | --- |
| 20 | 495 permanent half-mile research cells, 16 district locators and local East Dallas / Deep Ellum checks | The historical limits are provisional. No cell has final sign-off. |
| 21 | A row per clipped road fragment, unique ID totals, 872 connectors in 717 proximity groups | 36,921 source objects remain held. A 12 ft full-path match to existing named observations identifies a representation only. |
| 22 | 75 new Downtown and approach runs from D301 with D290, D104, D01 and survey context. The combined 98 include the shortened McKinney and separate Cochran. | Other displacement corridors need tracing. Neither an approach nor a crossing proves access. |
| 23 | 54 historical features with independent labels and grades, 18 East Dallas and 14 South Dallas runs | Open ends and dates remain uncertain. The 5 streetcar and 17 rail corridors are static observations. |
| 24 | All 862 primary Sanborn sections and 371 secondary records checked. 18 street diagnostics cover 40 possible width conflicts. | Original survey coverage is only 82 blocks on 17 sheets. Widths remain provisional. |
| 25 | 26 Oak Cliff and Fair Park runs, 22 aerial outlines. 4 ambiguous shapes held. | D01 and D104 are overlapping derivatives from one flight. Local fit gives no citywide footprint accuracy. |
| 26 | Independent open-end, near-contact, duplicate, footprint, rail and municipal checks, plus regression tests | Network and building milestones remain open. |

Use March 2 as the target. Source keys resolve to the project register. Modern D444, D456 and D457 are reference geometry. The 1934 Public Works base reused in 1940 (D290), 1945 flight, D08 corrections through May 1950 and D301 Census printing are distinct temporal observations. This work does not establish Sunday operations. D291 provides the effective-date polygon. Overrides to the boundary drawing do not modify the mask. Measurements on the grid use local feet and the area calculation returns to the state plane projection. Keep the area denominator independent of the display shape.

Grid IDs are 1-based distances west/east and north/south from the existing atlas origin in 2,640 ft steps. Intersecting features may occur in multiple cells. Compute regional counts from distinct IDs, never by adding cell counts. About 95.6% of the study area has D301 image support sampled every 6 ft. That measures available print, including folds and labels. Limited coverage means less than 85% of a cell, unless observations have already started there. The reverse print pass finds paired edges at least 228 ft long without a nearby surviving GIS match over most of the sample. Its windows are inspection targets only. Several are levees or railway lines.

For the East Dallas test, the local translation reduces three separate check errors from 130 to 61 ft RMS as a group. The atlas remains unchanged. South Dallas controls disagree by up to hundreds of feet. Follow the printed block sequence using surviving intersections, avoiding a blanket shift. For Deep Ellum, six D104 fit controls give 12.4 ft RMS and four omitted points give 20.8 ft. Inspect D301 Bopp and Canton against current names before asserting rename dates. The 1945 seating outline preserves the open Cotton Bowl field. The omitted roof near Exposition overlaps the generalized Santa Fe rail corridor. Ten uncertain D290 paths stay available in the district reference and are held on the Game map. Eleven more have specific replacement observations.

### Repeat the audit

Use the same private working directories as the preceding studies. INPUT holds the prior limits.wkb and plate arrays. Recreate ink.npy and sheet.npy with print_study.py if necessary. TRANSPORT must have the matching model/survey and reports/manifest.json. AIR is the private E6-E8 GIS ZIP. OUT is a private audit directory. Keep private images and CSV files outside the repository.

```sh
python -B roadmap/gis/trace_recovery.py --check --audit OUT
python -B roadmap/gis/geography.py
python -B roadmap/gis/structures.py TRANSPORT AIR
python -B roadmap/gis/printed_gaps.py INPUT OUT
python -B roadmap/gis/coverage.py INPUT OUT
python -B roadmap/gis/test_coverage.py OUT
npm test
```

The print pass uses the committed grid for windows. When changing the study mask, generate coverage once in a clean OUT directory before running the print pass, then regenerate after detection. Source order determines the compact roadRows lookup. Rebuild for any change to the survey, roads, trace inputs or review manifest. In coverage-review.json, key cells by permanent ID and each signed layer by sources, streets, passages, freeways, rail, nature, buildings or validation. Each sign-off requires reviewer, date, sources and scope. Keep an unresolved cell open. Do not sign off entire areas from sampled observations. Contact within one foot is a topology diagnostic, never a graph edge. No gameplay path, current transit schedule or building progress award changes.

## Prototype 27 · Census comparison

Game map → Layers → Census comparison opens an independent SVG study. Each of
the three samples starts with hand-picked D301 street and rail centers on
the registered six-foot print. Raw paths, adjusted paths and the proposed
March 2 paths are separate. These observations do not update gameplay,
street widths, approved footprints, route schedules or research credit.

Run `python -B roadmap/gis/census_pilot.py INPUT` against the private
print_study arrays. Build with `npm test` and run `node tests/census-pilot.cjs`.
The private input arrays and original scans stay out of the repository.
The generator samples opposing ink at 24-foot intervals. Labels, folds,
enumeration lines and other features affect this diagnostic. Never turn
a positive ink response into a street. Modern D444 and D457 support
location only. Use shared junctions and up to four nearby inverse-square
weighted offsets. Additional same-name matches are limited to 45 feet
and an absolute tangent cosine of at least 0.95. Retain ambiguous gaps.

The 12 eastern Downtown runs use nine paired crossings and earlier
D104 / D290 studies. Junius Heights uses 15 junctions across nine runs.
Central uses 18 controls, primarily north of Hall. Its 19 paths include
the railroad. Use D43 for the January 31 Hall underpass start and
March 3 first rail removal. The Hall symbol is approximate. Avoid
asserting access or a street connection across the Ross and San Jacinto
paper break. The southern approach remains unadjusted.

Compare RMS distance in feet before local fitting with leave-one-out
errors at the same controls. Values describe registration in this sample.
They measure neither city coverage nor the accuracy of every feature.
Do not extrapolate corrections to adjoining panels. Review block order
and major changes against earlier sources before expanding.


## Prototype 28 · All-sheet Census extraction

Open Game map → Layers → Census street atlas. The optional Estimated streets
layer shows the provisional output on the game map in Explore. The atlas
shows all 16 sheets and offers separate switches for the print, GIS
adjustment, matched fragments, print estimates, review and outside context.
The atlas starts on sheet 8. Choose All 16 sheets for regional scale.
The three manually traced comparison windows remain separate benchmarks.

From the repository root, use a fresh private OUT directory and the original
private survey directory STUDY containing limits.wkb. Use Python, OpenCV,
Shapely 2, NumPy and pyproj. Keep private rasters and the CSV outside Git.

    python -B roadmap/gis/census_city.py mosaic OUT
    python -B roadmap/gis/census_city.py detect OUT
    python -B roadmap/gis/census_city.py pack OUT STUDY
    npm test
    node tests/census-pilot.cjs
    node tests/census-atlas.cjs

The wider 6 ft raster covers both parts of sheet 13. Each candidate is
a centerline between opposite ink edges. Overlapping detection windows
are deduplicated. Endpoints stay on the observed span. GIS adjustment uses
only a nearby, nearly parallel named alignment, with rejected modern
configurations excluded. Labels in blue refer to modern GIS. Green requires
two additional parallel bands, at least 205 ft and strong contrast.
Enclosed shapes, partial municipal intersections and ambiguous alternatives
remain review items. Only estimates contained by the effective-date mask
are offered on the map. Sheet 13 is outside that mask. Scores are print
diagnostics, never historical probabilities. No routing graph, street
widths, 1947 names, block polygons or research credit are inferred.
False positives and omissions remain possible, especially near rails,
lettering, tight curves, alleys, short blocks and paper joins.

Compact rows in census-city.json are plate, state, paired sample percent,
x1, y1, x2, y2, followed only for GIS matches by modern label, ID(s) and
four fitted coordinates. Coordinates are atlas feet. States 0 through 3
mean outside, review, matched, and print estimate respectively.

## Prototype 29 · 2026-12-27 · composite map for March 2, 1947

Use Layers → Estimated streets for the broader network, Restored streets
for individually interpreted reaches and Browse research cells for the
coverage audit. The 16-sheet comparison and raw Census fragments remain
separate. The private review opens at city scale with transit off.
The game entry stays Downtown. All additions are provisional map records.
They leave survey 26, gameplay, ridership, collisions and completion checks intact.

### Rebuild

Start with the D301 mosaic OUT of the previous step (here called CITY),
the previously registered D300 tiles and the effective-date D291 study
directory containing limits.wkb and sheet.npy (STUDY). Use an empty WORK
directory and the same Python dependencies as the previous GIS passes.
For the 1945 aerial photographs see [the local fit notes](period_buildings.md).

    python -B roadmap/gis/restore.py --check
    python -B roadmap/gis/landscape.py --check
    python -B roadmap/gis/period_buildings.py AERIAL_FOLDER STUDY
    python -B roadmap/gis/network.py profiles CITY WORK
    python -B roadmap/gis/network.py fit CITY WORK
    python -B roadmap/gis/network.py align CITY WORK
    python -B roadmap/gis/network.py wide CITY WORK
    python -B roadmap/gis/network.py align CITY WORK/vicinity
    python -B roadmap/gis/network.py pack CITY WORK STUDY
    python -B roadmap/gis/phase_index.py STUDY WORK
    npm test
    node tests/census-pilot.cjs
    node tests/census-atlas.cjs

Always refit from profiles if the modern rows, their order, tile images
or registration change. Repack after any change to footprints, water or
individually restored lines. The package in WORK is private. Its CSV
includes unsuccessful matches, the two local offset files record the
print transformations, and next-cells.csv retains all 495 cells.
Only the derived network.json in roadmap is used by the game map.

### Interpretation

D301 Dallas city prints and D300 vicinity prints are two 1950 renderings.
They do not establish the date of construction. D444 and D457 supply
search paths and current locator names. The paired-stroke test samples
13 sections per short run, checks persistence either side of the possible
centerline and compares neighboring translations on one plate at a time.
It measures the print after local translation and preserves the map
coordinates of the modern template. Adjacent evidence helps with weak
sections. Junctions and other interpolations require a continuous template
and local evidence. No projected free-end extensions, grade decisions or
in-game routing follow. The fit can still confuse lettering, rail and a
parallel street. Individual historical names and dates need review.

Each row contains GIS locator, outside-context flag, nominal width in ft,
plate IDs (17 is the second part of sheet 13, 18 means D300), source IDs,
map points in feet and an interpolation flag. The ID uses locator, context
and line coordinates. Restore and terrain keys use name and geometry.
Keep survey IDs separate. The two classes of arterials use a provisional
44 ft ribbon, secondary roads 28 ft, recognized alleys 16 ft and walkways
10 ft. None establishes sidewalk dimensions, materials or right of way.
Parallel carriageways are filtered by same-name overlap, favoring the
same geographical side. Some lateral displacement and duplicates remain.
Known freeway, special-facility and later alignments are held. A modern name
on a printed alignment is only a way to find the record.

D301 print readings in restored.json add 104 runs, including 79 in freeway
study buffers. Eleven conflicting D290 readings stay in the district archive.
The 17 additional traces in outlying.json cite source junctions or block
numbers. The Mountain Springs group uses the Ledbetter and Red Bird rows,
surviving Old Hickory and Mountain Springs junctions and printed block
proportions for the lost interior reaches. The names and construction date
are inferred. edge-review.json records inspection of 38 low-coverage cells.
No missing block is filled by extrapolating a grid. landscape.json adds 54
records including 41 stream reaches and locators where a park shape cannot
be defended. About 11.49 of the 32.92 traced channel miles are in Dallas.

The March 2 mask remains provisional at 92.074 square miles. Measured
inside it, 956.59 miles of linework include 754.27 miles of fitted estimates.
Park Cities estimates add 85.92 miles outside the Dallas tally. Lengths are
summed traces with possible overlap. Of 495 cells, 462 have geometry, 449
have street traces, 28 have any building outlines and 33 have only review
notes or source availability. These are coverage counts. Neither Phase 0
milestone is signed off. There are 4,354 endpoints without another line
within one foot in Dallas, including intentional termini, split geometry,
boundary cuts and partial observations. An endpoint on a grid edge counts
in one cell. Another line lies within 80 ft for 1,327 ends. Never auto-join
by proximity. Sixteen nominal-width conflicts remain on fitted runs.
The original GIS decisions in the inspector retain their earlier review
scope. An estimate changes neither those decisions nor research progress.

## Prototype 30 · Deep Ellum

Use the Prototype 29 pre-index network.json (the private list of runs) in WORK.
Run python -B roadmap/gis/plan.py STUDY WORK and then
python -B roadmap/gis/phase_index.py STUDY WORK before npm test. STUDY is
the same limits.wkb and sheet.npy directory as before. The plan generator
writes plan-network.json separately to keep the original input repeatable.
The map build consumes the committed JSON without private files.

Source D08, Dallas Sanborn volume 1, 1921 corrected through May 1950,
https://www.loc.gov/item/sanborn08492_013/ . Sheets 19, 23 and 24 are read
in separate 850 by 1000 reference frames. The selected vertices of each
simplified mass and its printed block are in plan.py. Several bays can form
one outline, one complex can have several sections and small rear features
can be omitted. These are provisional shapes. Printed uses are search
locators pending date checks. They confer no research or gameplay credit.
No citywide change to the Census transform or original survey.

The local fits use D444/D457 intersections for position only. Four, four
and six controls with two, two and six withheld checks give 6.5, 4.3 and
5.3 ft RMS respectively. Checks are local crossing residuals, not building
accuracy. Exclude the altered St. Louis and Crowdus junction as a control.
Modern routing there misses the plan grid by about 134 ft. Sheet 24 shows
Crowdus continuing straight across Taylor Alley. Do not bend it to match.
The Henry approach, western Eureka turn, diagonal at Eakins and names of
the two approaches beyond Clover still need period comparisons.

Keep original trace IDs as overrides. Clover and Virgil are distinct from
Canton and Taylor. Reuse the two latter fitted corridors. Drop the two
subsumed Crowdus and Walton stubs and hold R14-015. Screen 197 plan
outlines for city containment and conflicts. Retain 161 (23, 57, 81).
Hold 32 on earlier aerial estimates and four on street traces. Screen
nominal edges separately. Eighteen outlines are within 16 ft of a trace,
and four fitted-road edge pairs increase the city risk list to 20.
Do not add these two overlapping warning counts. The 4,352 open ends
include 1,322 with another line within 80 ft. The 495-cell index still
has 33 cells without displayed features and 467 without footprints.

## Prototype 31 · Additional outlines and park views

Regenerate with plan.py, infill.py, then phase_index.py, each with
STUDY WORK as above. The final index merges infill.json at build time.
Keep the P29 list of runs as the input for plan.py. The existing canonical
survey and all primary progress checks are unchanged.

* D08 sheets 17 and 18, from packet 12. Normalized to 850 by 1000 each,
  join at Hawkins with local sheet 18 offset (620,370). Four controls at
  Preston and Good on Elm and Commerce. Two held-out checks on Main use
  Preston and the midpoint of the paired Good approaches (8.5 ft RMS).
  The three Hawkins crossings are estimates between these ties. Do not
  extend the fit beyond this corridor. The north tie to Pacific is weak.
  The corrected edition includes changes through May 1950. D09 1921 shows
  this block sequence earlier. They share a lineage. The open used-car
  lots on Main are excluded. Published plan names are search aids only.
* D01 / D104, 1945 verticals from the E6–E8 evidence package. Pick arrays
  use pixels after cropping at originPx and scaling by scale. Each area
  has four controls and two or four withheld checks. RMS measures the
  registration of street crossings in feet. Shadows and roof edges may
  shift a footprint. The coarser South Dallas trial is limited to prominent
  masses. No infill by repetition. No Carroll output (76.8 ft check RMS).
* Squire Haskins, July 1947, Cole-1947-07, Dallas Municipal Archives,
  https://texashistory.unt.edu/ark:/67531/metapth1030287/ . Planimetric
  approximation using four street corners in the 700 by 885 reference
  view. The park building is about 33 ft from the independently fitted
  1945 roof center. Use the July outline. Neither view measures walls.
  Earlier mapping displaced the block southeast of the actual frontages.
  The revised inner block preserves setbacks as estimates.
* Barnes Aerial Surveys, City-1948, Dallas Municipal Archives,
  https://texashistory.unt.edu/ark:/67531/metapth1030200/ . Trees and
  obliquity obscure ground contacts. Hold as comparison evidence only.

The filter screens the original survey, earlier estimates, active street
centerlines, water, municipal limits and other accepted rings. It adds
105 plan sections and 72 roof estimates. Ten earlier overlaps, 17 street
conflicts and one outside candidate remain held. The nominal street edge
queue has 25 pairs citywide. A footprint in any part of a half-mile cell
counts once for presence. The change from 28 to 36 cells measures reach,
not inventory completeness. No version of this dataset is a parcel survey.

## Prototype 32 · Shared street network

The Phase 0 acceptance target is plausible connected streets for walking and vehicle travel. Building placement and archival completion proceed separately. Keep existing surveys, clearances, evidence and check scores intact. Do not infer a sidewalk, grade, turning permission or operating service from a graph link.

Run `python -B roadmap/gis/phase_index.py STUDY WORK` with the D291 limits, registered sheet cache and original `plan-network.json` in the work directory. Run `npm test` to rebuild both standalone pages and check the resulting graph. The map build rejects stale source digests. Rerunning the GIS step uses the original candidate set. Filtering the previous generated output would lose the earlier-line comparison.

- `street-edits.json` uses immutable feature IDs and exact cut anchors. Retired estimates are retained for comparison only. The D290 and D301 Houston line is the primary path north of Pacific. Its inferred 32 ft width blends over 110 ft into the 52 ft surveyed-area estimate. This transition is provisional. The yard continuation beyond McKinney needs a grade check at Lamar Viaduct. Two Harwood approaches, Akard and Fitzhugh have redundant portions trimmed to existing shared junctions. Raw GIS evidence remains untouched.
- `gis/street_graph.py` clips paths to the effective-date D291 mask before linking them. Index positions are internal. Save references by feature ID. Each link stores two node references and the path length in feet. Bends remain on the source geometry. Split interior crossings and T contacts, allow up to one foot of endpoint rounding, and withhold interior turns across flagged grade-sensitive spans. Other junctions are provisional. Diagnostic geometric groups include withheld crossings to permit comparison with Prototype 31. The actual provisional graph keeps them separate. Raw open ends include legitimate ends.
- `street-network.js` resolves adjacency for the map and tests the Houston, McKinney, Record and Pacific circuit. Under Layers, select Street network to see the loop and toggle the two earlier strokes. Ordinary street records offer their adjacent sections. Geometry is independent of the gameplay traffic simulation. Public links do not grant access or overwrite live game roads.
- Remaining work includes reconstruction of the Houston Street Viaduct and regional crossings, local gap review, independent walking and driving tests, and district acceptance. Retain unresolved leads rather than creating automatic rail or water crossings.

## Prototypes 33–36 · Corridors, local joins and acceptance

The cumulative review build covers the next four steps. Phase 0 remains open. Its completion criteria concern usable streets, including pedestrian travel. The game map remains independent of the live game router.

### 33 · Connecting corridors

The three road viaduct spans share endpoints from Young into Oak Cliff. D66, D01 and D301 sheet 8 support the Houston crossing. A provisional curved approach follows the historic viaduct. The grade hold prevents an interior turn onto Hotel Street. No links to the separate traction structure or tracks. Blackburn now continues through its 19 ft gap at the creek on the two aligned approaches. This is a provisional crossing, not a surveyed bridge. Northwest Highway meets Coit at one junction between the offset eastern and western segments on D301 sheets 1 and 2. The duplicate stubs are set aside. D01 roof clearances constrain Corinth at Ervay to an estimated 28 ft on the affected section. D68 supports a Corinth viaduct. The projected connection between approaches crosses the effective-date mask for most of its length. Show it only as a dashed review overlay, excluded from city mileage and routing.

### 34 · Local repairs

The frozen list in street-joins.json is a subset of the Street Audit 31 joins table. Start with candidates flagged for the short simulation, excluding fully unnamed pairs and held structures. Keep the original IDs, endpoints and evidence with the candidate. The compiler rechecks endpoints against current source lines, bearing within 20 degrees, 40 ft T connections or 80 ft facing gaps, spatial clearance, the effective mask, other roads and competing links. Unresolved cases remain in the private queue. Retain the source geometry. The short joining link inherits a provisional width no greater than 32 ft. The 27 ft Travis gap is a useful example. A connector records a spatial inference, never a new award for construction or verified research.

### 35 · Mode tests

Layers > Street connections opens the crossing review. A two-way weighted graph measures reach from Pacific at Houston. Vehicle tests exclude lines under 16 ft and labeled pedestrian routes. The walking screen includes them. Unknown direction is assumed two-way. Both models test links, independently of any game simulation. An independent priority-queue traversal checks the UI result. Distances follow the source lines. Treat grades, turning movements, sidewalk placement, pedestrian crossings and accessibility as unresolved until tested more closely.

### 36 · Acceptance review

Keep this milestone open. The map provides a district screen and offers access to the local joins. Each in-scope locator is tested within 1,320 ft of a connected node. The point is an index, never a district polygon. A check is a screening result. The release review must still explain each remaining end, resolve coverage and grade gaps, verify all intended cross-city routes, and test real pedestrian and vehicle movement and collision clearance before declaring Phase 0 complete. The transit screen counts route records separately from unique locations. A nearby street alone cannot establish boarding or sidewalk access.

## Prototype 37 · Rank repairs by reachable mileage

The map uses Pacific at Houston as its common starting junction. Open **Layers → Street repairs · Miles gained** for the ranked review. Green shows reconnected streets. Rust highlights the stretches adjusted in this pass. Zoom in to inspect each repair, or cycle through the ranked list. Distances follow the streets. The two tests share a two-way assumption. The vehicle test excludes paths under 16 ft and pedestrian links. An open connection is an estimate. No change to gameplay traffic, sidewalks, research ratings, transit, building placement or the municipal mask is implied.

The private audit ranks each disconnected component of the Prototype 36 graph by its mileage and looks for feasible approaches. It screens unbroken corridors and possible junctions against D290, D300, D301 and the existing GIS estimates. A high value alone never establishes the route. Intervening territory, mapped water, rail, buildings and unsupported extensions remain reasons to hold a proposal. This is a reviewed selection, not an exhaustive optimization. Some disconnected streets end legitimately.

1. Record the estimated feature ID, original vertices, replacement vertices, evidence and reason in `street-repairs.json`. Head and tail edits include the unchanged attachment vertex. Keep dependent stretches together. Preserve surveys and previous local joins. The restricted ID list captures the vehicle exclusions for this inventory. Reconcile it with the UI after inventory changes.
2. Run the Phase 0 compiler as in Prototype 32, starting with the frozen plan. It applies the earlier decisions and joins before replaying these changes. Each replay rebuilds junctions and counts only in-city edges in reach, once per mode. The score is reachable length after the repair less reachable length before it. Do not sum the two modes. Compare `mileage.csv` columns for geometry length change and the drop in unreachable distance. Review changed source anchors or stale ordering before accepting a rebuild.
3. Run `npm test`. The UI and tests check the delivered graph against the replay. Test both screen widths, the repair list, route switches, every prior join, the viaduct grade holds, and the North Houston circuit. Keep the queue and private source rasters outside the public repository.

## Prototype 38 · Streetcar corridor tests

Open Game map → Layers → Streetcar tests. Select a line and step through its modeled Downtown stops. Select a street for the lines that depend on it. The marker shows the direction of a test, with no speed or timing meaning.

* Rebuild with the same frozen plan as Prototype 37. After the mileage replay, the compiler adds reviewed approaches from `streetcar-streets.json`. D301 (1950 Census sheet 8, south of Young beside 14 E) supports Record continuing past the survey edge. Use the existing junction and the model limit, with a provisional 52 ft width carried from Record and the V/0/-4 game section. The cutoff carries no claim about a dead end, tracks, a bridge or a connection through the yard. Reject new intersections and check the entire road width against the mapped obstacles. The independent rail observation ends at the common junction.
* `streetcar.js` uses feature IDs in travel order. Each street must be reachable from the Downtown driving graph. Turns require the same graph node. Check endpoints and path length, followed by source fit in both directions at intervals of at most 10 ft. Use the existing 40 ft screen for stops on their named street and require increasing distance. Keep the original points for curb review. A successful path is a centerline test under two-way access assumptions. It cannot confirm rolling stock clearance, turning radius, sidewalk access, tracks, exact stops or service dates.
* Follow north Lamar around the surveyed bend for lines 3 and 4 (up to 60 ft schematic divergence). On 1, carry the remaining modeled distance onto Live Oak after Pacific (up to 220 ft divergence in the last 280 ft). D35 and D78 support that turn. Keep the competing approaches open. For 16, include the last stop projection on the same Record block. The schematic limit is about 25 ft shorter. D22 supports the turn from Commerce in May 1946. D80 and D36 provide context about changes. Preserve pre-conversion uncertainty on 17 and 18. Keep stops and track evidence separate.
* Run `npm test` with the optional `DALLAS_STREETCAR_EXPORT` environment variable set to a private JSON output path to regenerate the transit handoff. The stable line, feature and stop IDs are the join keys. Link points already follow travel order. All coordinates and cumulative distances are in local survey feet. Numbered model limits do not imply historical termini. For future routes, add reviewed chains and evidence to `streetcar.js`, then test missing links, denied access, invalid turns and displaced or out-of-order stops. Keep schedules and the three scene dates independent.

## Prototype 39 · Through streetcars

Game map → Layers → Streetcar tests shows ten destination numbers. Choose a line, run the streetcar, or scrub to a position. Find car pauses at street scale. Fit line restores the overview. The test uses the Phase 0 running path, independent of the playable Downtown simulation, passenger boarding and schedules.

D35, Dallas Railway & Terminal Co., May 1942, is the main reference for the black rail branches. The inset informs Downtown turns. D300 and D301 anchor street estimates. D78 shows a later network. Treat route names as destinations. For the demo, pair both sides of Downtown as follows.

| Numbers | Trial connection | Basis and open questions |
| --- | --- | --- |
| 1 | Myrtle to Belmont | Later pairing in D80. Confirm southern approach, Bryan jog and Matilda terminus. |
| 3, 4 | Highland Park to Junius Heights and back | D35 and D80. Use Hillcrest to SMU beyond city limits and Tremont toward Gaston. The turn off Columbia needs confirmation. |
| 10, 12 | Second to Sunset and back | D35 branches with a later D80 pairing. Check the Jefferson approach and Brooklyn limit. |
| 11, 14 | Forney to Hampton and back | D35 branches with a later D80 pairing. Check the final turns into Brandon and the Forney end near Dolphin. |
| 16, 17, 18 | Seventh to Mount Auburn or Parkview | Earlier arrangement used as a test fixture only. Review the 1946 Ervay and Seventh changes and the 1947 conversions before assigning service. |

Each trip follows its retained Downtown checks between two ordered arms in `streetcar-extensions.json`. Every span refers to a stable feature and two stations on it. Interior geometry comes from the feature. The only tolerance between pieces is one foot, consistent with the road compiler. The city graph excludes the operator viaduct. Three street additions cross municipal limits and one context street is wholly outside. The rail graph explicitly carries those continuations. The short adapters on 16 reach the common Main and Record corridors without changing its survey stops.

Run the Phase 38 build steps after changing the extensions. `phase_index.py` imports road repairs after replaying the previous increments. Run `npm test` with `DALLAS_TRAM_EXPORT` set to a private JSON path for all ten through-runs. `DALLAS_STREETCAR_EXPORT` still writes the Downtown subset. The new export includes ordered street sections and an independent rounded motion path in survey feet. Use `streetcarPose` with distance on that path. The stop measures refer to the unsmoothed chain. The drawing offsets are for legibility only.

Playback is an accelerated geometry check. Curve radii are illustrative. Railroad grades, electrical equipment, switches, passing clearance, operating pairs, outer stop spacing and service on each of February 28, March 1 and March 2 remain unresolved. Keep the survey, the route model and each day's service evidence separate.
