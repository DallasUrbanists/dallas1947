# F027 · The lighter view west on Elm

[UTA Special Collections, Squire Haskins Photography Inc., Elm Street at Night](https://mavmatrix.uta.edu/specialcollections_squirehaskinsphotography/3615/) catalogs 20003146, AR447-B2731, as undated. [F026, 10007333](https://mavmatrix.uta.edu/specialcollections_squirehaskinsphotography/3946/) is dated January 7, 1953 and filed as AR447-12-27 [B2731-8]. Neither record establishes a publication date. Both pair a CC BY-NC 4.0 notice with a personal or educational use restriction. Keep both originals and derivatives private. The public preview is a game render.

## Do the vehicles move?

The two UTA previews are 400 × 315 (F026) and 400 × 313 (F027). Compare full frames from the upper left. The wire junctions, lettering and row of parked cars have nearly the same geometry. To check the previous impression of different traffic, fit only the upper field x 12–389, y 25–185 in F026. Use grayscale, Gaussian smoothing σ 0.68 px, bilinear resampling and normalized correlation. The affine approximation from F026 to F027 is x′ = 0.96808x + 0.01068y + 4.18 and y′ = −0.01468x + 0.94575y + 5.01. Correlation over that field is 0.948.

Hold the street out of this fit. Shift each patch separately to maximize correlation, starting at the prediction. Coordinates are F026 half-open pixel bounds. These are diagnostics of small previews, not measurements of the original negative.

| Feature | x, y bounds | Additional shift in px | Correlation before / after |
|---|---|---|---|
| Moving vehicle and streaks | 278–337, 193–243 | +0.16, +1.36 | .861 / .961 |
| Central lights | 154–216, 212–255 | +0.17, +1.32 | .941 / .989 |
| Parked cars | 22–142, 202–258 | +0.12, +1.62 | .776 / .932 |
| Right sidewalk and pole | 353–380, 198–239 | 0, +1.72 | .928 / .989 |

The blur and central glare shift with the stationary row. The lighter foreground, border and skew can explain the apparent difference. Treat these as a probable single exposure, retaining two identifiers and independent marker measurements. A contact sheet or comparison of full negative edges would test this conclusion. Do not assign the F026 date to F027 or count a second observation of the signs.

## What belongs in March 1947?

Hall’s at left and the high cropped Majestic at right establish the view west from near Harwood. Read the crossbar and stem of Titche-Goettinger as one sign despite the separate names in the archive description. Volk is the smaller blade beyond it. Across the street Palace and Haverty’s recede beyond the Tower Theatre sign on Tower Petroleum. Compare [F026 and its directory evidence](photogrammetry-f026.md) and [the 1948 premiere](https://www.aiadallas.org/columns/the-bright-lights-of-elm-street/). The [1944–45 clothing directory](https://texashistory.unt.edu/ark:/67531/metapth806908/m1/3525/) places Wales at 1914 and Hall’s at 1918. The horizontal letters behind Hall’s support a Wales site marker on B10-P06. The glare near the Majestic cannot establish Melba. Remove that pin from this view only. Leave Sanger, Fakes, Rialto and the rooftop copy unresolved.

The earlier reconstruction already accounts for the 1918 panel, Wales board and Tower hook. No independent evidence for resizing these elements, dating their illumination, changing the shopfronts or adding a second store. Retain the existing meshes at all tiers, entrances, surveyed geometry, transit and collision behavior.

## March 2 comparison

Use the calibrated F026 station at projected (1238, 169.45) m with eye height 1.53 m. The near-vertical signs and converging wire and curb lines support yaw −1.592 rad, pitch and roll approximately zero. The changed print scale and margins suggest a vertical field near 23.1°, shift (0, −0.408) and horizon at 70.4%. Capture at High, 1200 × 939, Sunday 20:00 for night lighting. The game projection does not duplicate print shear. Lens, crop and shutter time remain estimates.

| Anchor | Source fraction | Model at 400 × 313 | Model minus source, px |
|---|---|---|---|
| Hall’s number | .200, .307 | 81, 93 | +1, −3 |
| Titche crossbar | .330, .262 | 141, 92 | +9, +10 |
| Majestic I | .883, .144 | 361, 58 | +8, +13 |
| Wales center, held out | .245, .518 | 115, 170 | +17, +8 |
| Palace crown, held out | .598, .457 | 241, 182 | +2, +39 |
| Tower hook, held out | .753, .243 | 300, 126 | −1, +50 |

Compare street sequence and the partial occlusions. The model pole crosses Hall’s, the Melba blade is prominent and the Tower and Palace signs project too low. Neither this exposure nor the second print independently resolves the sign mounting heights.
