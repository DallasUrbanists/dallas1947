# Game map · Phase 0 · Prototype 13

The map date is March 2, 1947. The unfilled brick outline is a provisional municipal reconstruction. It defines a research clip, independent of the 16 roadmap districts. The game still starts its map Downtown with contemporary linework off. In Explore, use **Compare GIS** and **Layers → Fit Dallas limits**. The review copy starts at the city extent with comparison on and transit off. Both use the same data. Tap a modern line at close zoom or search by name or GIS ID. Progress and Transit-focus suppress the comparison. No new road or limit contributes to completion, navigation or collision geometry.

## Evidence and decisions · December 27, 2026

* D291 · City of Dallas, [annexations](https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/Annexations/FeatureServer/0) and [deannexations](https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/Annexations/FeatureServer/1). Retrospective event polygons, 776 and 89 records. Interpret DATE_EFFECTIVE as the service's UTC calendar date. No events from Jan 1 through Mar 2. Include 428 additions through object 487 (3973, Dec 23, 1946) and 11 removals. First subsequent addition is 488 (4025, Mar 31, 1947). Removal 1 lacks a date and intersects zero square feet. An undated event with area at risk fails the build.
* D292 · [William O. Winter, Table 5](https://deepblue.lib.umich.edu/bitstream/handle/2027.42/156545/0001717.pdf#page=31) reports 93.110 square miles on January 1, citing a 1949 City Plan Commission letter. The event result is 92.074283 square miles, about 1.1% smaller. The approximate 1900 baseline (262), 1919 limits (326), legal descriptions, seams and missing tracts need checking against original plates and ordinances. No artificial expansion, smoothing or inferred links.
* D444 · [City of Dallas, Dallas Area Roads, layer 2](https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/2). Entire service query reconciled against 161,212 object IDs. Current names and centerlines give no assurance of 1947 presence, widths or material. Dashed strokes flag modern freeway candidates by RAMP class, A1 prefix or name. They remain in the comparison pending freeway removal, hull tracing, historical comparison and restoration. No automatic promotion to historical streets. No service claims.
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
