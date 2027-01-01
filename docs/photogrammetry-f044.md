# F044 · Inside the Palace lobby at opening

[Cinema Treasures 154231](https://cinematreasures.org/theaters/14700/photos/154231) identifies the Palace lobby in 1921. The page credits dallasmovietheaters and displays January 12, 2016 for upload. An earlier index recorded January 11. Neither date identifies the exposure. The photographer and original publication remain unknown. The license field is blank and the [site terms](https://cinematreasures.org/terms) do not establish clearance for redistribution. Keep the print, crops and photographic thumbnails private.

## Which entrance?

[AIA Dallas](https://www.aiadallas.org/columns/the-bright-lights-of-elm-street/) describes the narrow entrance at 1623–25 Elm and the turn to the auditorium behind other businesses. The Palace key spans the lobby building A8-P15 and the wider A8-P16 on corrected [Sanborn sheet 9](https://www.loc.gov/item/sanborn08492_013/). This interior belongs to the Palace by attribution. No neighboring building or street number is visible. The wider room in [F043](photogrammetry-f043.md) has seating and a balcony absent here.

The [UTA Barry Burke collection description, GA64, 10011590](https://mavmatrix.uta.edu/specialcollections_barryburkephotos/2/) identifies a Palace lobby display for Stage Struck, terrazzo flooring and medallions near the ceiling. Its approximate 1920s range does not date this exposure. Here the bands and round plaques are visible, but material and relief subjects cannot be read from these pixels. The record describes another display and gives no dimensions. Use the catalog description only. UTA lists rights and noncommercial conditions. No image from that collection is reproduced here.

The [venue history](https://cinematreasures.org/theaters/14700) places an expansion between July 1928 and the January 11, 1929 reopening. It does not specify which walls moved. The undated [F042 counter](photogrammetry-f042.md) lacks a common fixed opening. The old view cannot establish a counter location or prove its absence in 1947.

## Full-frame measurement

Use the upright 640 × 504 copy. The left arch is foreshortened and the nearest right opening is cropped. Plants hide the ends of the glazed partition. The chandelier appears bright but exposure, lamp output and color are unknown. The upright posts and jambs suggest little roll. The doorway is dark and no legible sign confirms reversal or distinguishes looking toward Elm from looking away.

| Feature | Pixel x,y | Percent x,y |
|---|---|---|
| Bottom of chandelier, marker | 380,140 | 59.4,27.8 |
| Left transom, upper left | 123,160 | 19.2,31.7 |
| Middle transom, lower right | 287,193 | 44.8,38.3 |
| Circular plaque on right | 525,132 | 82.0,26.2 |
| Middle queue post head | 341,293 | 53.3,58.1 |
| Near post head | 485,355 | 75.8,70.4 |

Fit a common vanishing point by least squares to four approximate floor band centerlines. For each pair below normalize the line equation by the length of its normal. Minimize the sum of squared perpendicular distances in pixels.

| Near to far endpoints | Absolute error at convergence |
|---|---|
| (25,500) to (125,312) | 0.7 px |
| (280,500) to (205,306) | 0.4 px |
| (370,500) to (229,305) | 2.6 px |
| (600,500) to (298,302) | 2.1 px |

The lines converge near (172,222), about 27% across and 44% down. Holding out the right skirting (639,415) to (357,296) and upper trim (640,30) to (401,133) gives misses of about 4 and 9 pixels. Treat this as a rough depth direction. A level floor would place the local horizon near that height. Wide bands, soft edges and possible scan distortion limit precision. This is a line test, not an independent 3D registration. One direction, uncertain cropping and no mapped interior dimension leave lens shift, field of view, scale and camera origin unresolved.

## Decision for March 2, 1947

The three transoms partition the image. They cannot identify the four modeled exterior door bays behind the recessed Elm porch in src/exchange-row.ts. Neither [F017](photogrammetry-f017.md) nor [F029](photogrammetry-f029.md) connects an interior jamb to a surveyed street corner. Keep the porch, floor pattern outside, doors, collision and access limits unchanged. Do not transfer the early bands, chandelier, posts or arch depths to the expanded lobby. Seek a dimensioned post-expansion plan and a view looking through a known Elm opening by March 1947. No matched model render. The original public diagram illustrates the early room only.
