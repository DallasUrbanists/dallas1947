# F053 · Ticket kiosk and the pitch of the opening-era ceiling lights

## Evidence and attribution

[Cinema Treasures 197347](https://cinematreasures.org/theaters/19850/photos/197347), ELM093, contributor dallasmovietheaters, uploaded January 10, 2017. The caption attributes the box office to the February 1937 opening, not an exact exposure date. The photographer and original publication are unidentified; the license field is empty. The private 469 × 640 original has SHA-256 `972d583b830799a2105b411f70dbf5842b0ff941153d0e69cf482e87b557df39`. D499 in the master register is this same image, not independent corroboration. The existing Tower Petroleum model was built from the opening group D499–D500; this is an audit, not a discovery of an unmodeled entrance.

The [AIA Dallas account](https://www.aiadallas.org/columns/the-bright-lights-of-elm-street/) places the public lobby at 1907 Elm through the office tower, with the auditorium behind it. The kiosk belongs to A10-P03, not the Pacific A10-P02 advertising wall in F052. The photograph shows the right ticket window (405,381), normalized 86.4%,59.5%, a faceted glazing enclosure and patterned cap. The ceiling has a wide segmented luminous band, repeated small lamps and at least two dark circular inlays on the floor. No other building can be identified. The [F054 opening-group view](https://cinematreasures.org/theaters/19850/photos/197344) gives circular door lights, mirrors and steps in a different zone of the approach; the two prints do not share enough fixed geometry to tie an interior camera or connection. The F054 caption attributes the opening to February 19; it was uploaded on the same day as F053. The plan listing D694 (two sheets, Tube 20, August 10, 1936) is still just an index.

## Relative pitch diagnostic

Work on the full frame, 469 × 640. Assign panel coordinates (0,0),(1,0),(0,4),(1,4) to the endpoints of two seams. Fit a plane homography only for the luminous strip, using the coarse picks below. Rectify the approximate attachment points of the nearest lamp row, not the luminous globe centers. These are hand picks, not independent surveyed dimensions.

| Strip seam | Across left (px) | Across right (px) | Held-out endpoint residuals (px) |
|---|---|---|---|
| 0 | 371,12 | 402,49 | fit |
| 1 | 293.5,64.5 | 323,94.5 | 2.7 / 1.4 |
| 2 | 241.5,98 | 268.5,124.5 | 1.6 / 2.9 |
| 3 | 200,127.5 | 223,149.5 | 0.3 / 0.9 |
| 4 | 168,149 | 188,168.5 | fit |
| 5 | 143,166 | 160,185 | 1.0 / 1.2 |
| 6 | 123,179.5 | 139.5,196.5 | 2.4 / 1.7 |

Approximate near-row ceiling attachment points: (334.5,19.5), (297.5,45.5), (266,66), (238.5,82), (215,97), (195.5,110.5), (178.5,121.5), (164.5,131.5), (152.5,139.5). The first five rectified intervals are 0.512, 0.502, 0.489, 0.497, 0.485 panel intervals (median 0.497). With independent +/-2 px perturbations to the four fit picks and six attachment picks (3000 uniform trials, seed 53), the 5th–95th percentile is about 0.471–0.524. Farther picks drift down to 0.406, and the row wanders transversely. This is a useful opening-photo relationship, not a calibrated ceiling plane or confidence interval on a physical dimension. Lamp hang height, nonparallel strips, lens and half-tone reproduction may cause systematic error. Do not infer two lamps per panel across the entire ceiling or count unseen bulbs.

## Existing model audit and 1947 decision

The developed A10-P03 surveyed front span in active metric registration is 31.175 m. The shipped generator represents an inferred recessed approach 5.323 m deep. In the game High tier, mesh vertices give 15 strip separators on 0.357 m intervals and 20 luminous positions along each of 16 rows on 0.253 m spacing, a ratio of 0.709 (about 1.41 repeats per panel). Medium simplifies to seven positions per row at 0.761 m, with a continuous central strip. Low omits the close-detail lamp field. These are model values, not recovered historic dimensions. The observed opening-era near-row ratio is smaller. It does not establish the lamps' dimensions, installation depth, total count, or persistence on March 2, 1947. The existing model already interprets this very photograph. A dated 1946–47 view and the actual D694 conversion drawings could establish whether to refine lamp pitch and kiosk finishes. No new color, fixture, door, path, new camera, or P02 change is justified on this evidence alone.

Reviewed, not reconstructed: retained the existing inferred 3D model and all 26 prior registered comparisons. Added the source-only diagram, thumbnail and private full-frame marker; public card does not reproduce the photograph or claim a new render. F052 remains a reciprocal related view and F054 becomes a reciprocal companion, not a geometric camera pair. Mesh checks audit actual tiers/spacing and the photo checks preserve both links, private-only source, and source-only diagram.
