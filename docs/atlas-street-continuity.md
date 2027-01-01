# Atlas street continuity review

This review covers the 39 completed reconstruction jobs through Seventh and the seven registered reference streets. The draft generator and the World Map draw from different sources. A draft records the reviewed blocks. A World Map street object can be a clipped network estimate, a survey line, a restored road or a transit fit. A route can use another road for part of its journey.

## Corrections

- **Cedar Springs Road**. The 1,522.66 ft figure measured the straight separation from Woodrow to Bowen. The mapped route follows the bend in estimate-51182823db73f5 to Gillespie and the shared approach on plan 291.02 to the Bowen tie in p48-cedar. Signal 1313 and 1311 positions constrain that fit. Route 25 link-18 bypasses Bowen on a straight line to Hood. Keep the route model independent. The bridge position, grade and precise 1947 approach remain provisional.
- **Harwood Street**. South Harwood estimate-3fec83fec166e4 reaches both Hickory and the City Park vertex. Its last 4.24 ft overlap the adjoining block. Clip the overlap and station the remaining line once. Verify the bridge with plans and aerials before promotion.
- **Cole Avenue**. The streetcar fit included the turn along Lemmon. Assign that chord to the Lemmon approach on the World Map. Keep it out of Cole station totals.
- **Directory extents**. Akard and Pearl have offset junctions with identical names. St. Paul has shared points with different capitalization. Compare the points to decide whether the drawing is continuous.

The reviewed aliases in [map-streets.mjs](../atlas/map-streets.mjs) cover 21 ranked streets and three registered streets with competing names. The original forms remain searchable. Beacon Avenue follows the directory even where the modern record says Street. Bryan Parkway keeps its own name. These are display choices for the Atlas. They do not change the game graph or establish driving access.

## Remaining 21 draft separations

The count comes from the saved draft endpoints. These are not necessarily closures. Each row's visitor limits and research note describe the next checks.

| Street | Breaks | Reason to keep the paths separate |
|---|---:|---|
| Akard | 1 | Distinct approaches at Commerce |
| St. Paul | 2 | Unresolved Corinth to Beaumont run and reported closure near the park |
| Pearl | 1 | Offset at Elm |
| Browder | 2 | Beaumont to McKee and Corsicana to Cadiz. The short estimate-e31ecbce4e34f7 stops short of the opening on D290 sheet 14 |
| Park Avenue | 3 | Two Corinth approaches, the park and the Canton to Marilla reach |
| Parry | 2 | Separate Carroll and Bank approaches |
| Edgefield | 2 | Fort Worth and Kessler offsets |
| Beacon | 1 | Columbia carries the transfer |
| Bryan | 1 | Bryan Street and Bryan Parkway have distinct limits |
| Cole | 1 | Transfer on Lemmon |
| Colonial | 2 | Emery offset and an unresolved crossing at the later Hawn corridor |
| Myrtle | 2 | Exline offset and uncertain alignment between the 4800 and 4900 blocks |
| Seventh | 1 | Separate West and East directory runs |

The seven registered reference streets have three additional recorded offsets. Elm crosses Carroll at two points, Jackson changes position along Pearl, and Pacific has two Hawkins controls. Preserve all three outside station totals.

Run the [street workflow](skills/reconstruct-atlas-street.md) after changes. The automated checks compare the actual Atlas payload, count thumbnail breaks and test selected names on both screen sizes. They can flag a candidate connection. Historical interpretation still requires a source review.
