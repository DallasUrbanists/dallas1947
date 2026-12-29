# Phase 0 roof estimates

These records describe visible 1945 roof envelopes used as provisional March 2, 1947 footprints. Individual walls, tenants, addresses, property boundaries and survival to the target day are open questions. A roof can cover several businesses or structures. The records carry no survey, research or build credit. They do not add game geometry.

## Replay

From the repository root with Python, NumPy, Shapely 2.1+ and pyproj installed, run

    python -B roadmap/gis/period_buildings.py AERIAL_FOLDER LIMITS_FOLDER

Use the unmodified private JPEG derivatives d01.jpg and n29.jpg in AERIAL_FOLDER. They come from the E6-E8 GIS evidence package. The two SHA-256 values in structures.py guard against substituting other crops or resolutions. Use the same D291 limits.wkb in LIMITS_FOLDER as the Phase 0 GIS build, in Texas North Central survey feet (EPSG 2276). Run after the existing structure-study and restored-street products are available and before packing the new street network. The output is roadmap/period-buildings.json. Do not commit source scans.

D01 (11a) and D104 (07a) are overlapping views from the same 1945 flight, compiled in 1946. Agreement does not establish survival. Modern D444/D457 street intersections serve as position controls only. Each area in the generator has a source, district, vicinity, original top-left pixel, fit controls, check controls and manually picked candidate outlines. The area key is a registration identifier. It does not assert a neighborhood boundary.

For review, add the original top-left offset to each vertex divided by three. This recovers the point on the private JPEG. In the control arrays each row gives the enlarged image x and y followed by local map feet east and south. The fitted matrix takes the row [x, y, 1] to map feet. The Deep Ellum fit reuses the existing D104 east controls. Preserve candidate order when correcting picks so the public IDs stay stable.

## Audit

| Vicinity | Shown | Withheld crossing RMS in feet |
| --- | ---: | ---: |
| Cadiz and Akard | 18 | 11.4 |
| Ervay and Hickory | 15 | 24.7 |
| Hall and Munger | 11 | 19.9 |
| Deep Ellum | 27 | 17.9 |
| Harwood and Wolf | 13 | 18.5 |
| Hall and Throckmorton | 15 | 17.9 |
| Jefferson and Beckley | 10 | 11.1 |
| Greenville and Ross | 23 | 9.2 |
| Cockrell and Park Row | 0 | 20.8 |

The 275 picks yield 132 displayed estimates, 43 from D01 and 89 from D104. The remaining 143 are retained by ID with the first reason that prevented display. Of these, 63 conflict with mapped corridors, 55 have uncertain edges or scale, 6 overlap envelopes and 19 belong to the withheld Cockrell fit. Directly observed estimates take precedence over automatic street candidates when the network is packed. Existing surveyed sections, the previous aerial pilot and restored streets take precedence over these estimates.

Local crossing error measures fit consistency, not absolute wall accuracy. The Cedars fit follows the neighboring Ervay frame after a competing one-block shift was found. At Cockrell, apparently good local residuals still leave a mismatch of several hundred feet with the adjacent Ervay projection. Check the rail crossing, industrial frontage and South Boulevard junctions against an independently registered plan before releasing those observations. Repeating street grids elsewhere can also obscure a one-block shift.

Prefer D08 Sanborn plan evidence when a registered sheet becomes available. Verify correction dates and check roof-to-wall displacement against a second dated view. Start with held roadway overlaps and ambiguous commercial frontages. No spacing template, assumed lot subdivision or modern building footprint fills unsurveyed streets. Neither the sample count nor its geographic spread measures citywide completion.
