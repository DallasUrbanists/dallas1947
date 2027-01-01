# Comparing the Atlas path with scanned maps

Open a street, a block or a mapped progress page. The main picture controls and the Streets directory's picture selector offer the same sources as **Compare maps**. Open a tile to enlarge it. Use the Atlas path checkbox to uncover the print. Zoom and scroll to inspect a crossing. The modern layer is available only in audit mode. Blue dots locate Atlas junctions and draft section ends. A street may have additional crossings that are missing from the Atlas.

## Reading a discrepancy

Red follows the displayed Atlas geometry for March 2, 1947. Each section is drawn independently. The overlay never interpolates across a gap. A partial preview clips the path to the working bounds of the source. The date is the map edition, and individual sheets can have older base dates. A line over a blank area can indicate a map omission, a later change, a misaligned scan or an error in the Atlas. Check the original sheet and dated records before moving a junction. Coverage means a scan intersects the path and does not imply that the publisher named the road.

## Sources and registration

The six-value matrices in `atlas/street-maps.mjs` convert east and south Atlas feet to pixels. Each source also has a rectangular working window in those pixels. The renderer inverts the matrix for north-up comparison. Rectangular bounds can include marginal paper. All overlays are approximate.

* D301 and D300 use the project's registered [city sheets](https://catalog.archives.gov/id/44271246) and [vicinity mosaic](https://catalog.archives.gov/id/44271263). Rebuild the shared raster previews with `node tools/street-map-sources.cjs`. The closer inset uses the existing Downtown sheet 8 image and its affine transform. The general sheets and the vicinity view are reduced for display.
* Library of Congress, Geography and Map Division, Sanborn Maps Collection. The [1921 district plan](https://www.loc.gov/item/sanborn08492_007/?sp=4) and [corrected volume](https://www.loc.gov/item/sanborn08492_013/?sp=5) use the district scans at 25 percent. Check Main at Record, Lamar, Stone and Ervay, Pacific at Harwood and Commerce at Prather. The plates differ in rotation and crop. The [volume 1 key](https://www.loc.gov/item/sanborn08492_013/?sp=6) at 25 percent extends the street grid into Deep Ellum. It identifies sheet locations and is too general to confirm alley widths or access. [Sheet 335](https://www.loc.gov/item/sanborn08492_015/?sp=39) is a separate 12.5 percent reproduction. Its short Parry fit uses Haskell, Fletcher and Peak. The district plans do not cover that section. The Sanborn collection metadata identifies the scans as public domain.
* D290, Dallas Public Works, [1940 enumeration maps](https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/), Perry-Castañeda Library, University of Texas at Austin. Sheets 8 and 14 overlap downtown. Crops start at (240,3000) and (240,365) respectively, both 5650 by 2750 pixels at source scale, reduced by half. Use the Houston and Lamar crossings at Main and the alignment around Pacific for review. The fit is less reliable away from central Dallas. No parcel-scale precision is claimed.
* Modern context uses Dallas Area Roads from the existing D444 extract plus named major and local street records from the individual Dallas extracts. The red line deliberately retains the Atlas alignment even where today's roadway diverges.

## Verification

Run `npm run build`, then `node tests/street-maps-browser.cjs` for the self-contained Atlas. Pass the served Atlas URL as the final argument to exercise packaged images. The Pages build externalizes the scans into content-addressed assets. Keep those assets with the entry point. The offline Atlas embeds them. No map service is required at viewing time.
