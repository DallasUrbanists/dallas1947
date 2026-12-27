# Landmark detail • The Adolphus 01

Choose **Game menu → Settings & controls → Landmark detail**. Use the city map to visit **Adolphus Hotel**. Look toward the original southeast corner, walk west along Commerce, then inspect the Main Street arcade. Press P during play for the current renderer, frame timing and active hotel mesh. A personal preference persists across visits. Touch defaults to Low and desktop defaults to Medium until a preference is selected.

| Setting | Triangles near | Initial approach distances in metres |
| --- | ---: | --- |
| Low | 7,920 | Flat trim and simplified windows through 178 m |
| Medium | 33,981 | Medium inside 87 m, Low to 228 m |
| High | 111,799 | High inside 120 m, Medium to 211 m, Low to 306 m |

Distance is measured to the hotel envelope in the shared projected street system. Exit thresholds add 13 m for Medium and 18 m for High. The renderer streams details over several frames, keeping a complete mesh visible. One hotel draw is submitted per visible frame. Roof clearance uses the low mesh. Ten terrace supports have independent collision guards.

The targets are 60 fps on a typical laptop in Medium and at least 30 fps on a typical gaming PC in High. They require measurements on representative hardware. Compare identical full-game routes after warm-up, including a busy intersection and a transit ride, and record display resolution, hardware, browser, renderer, median and 95th-percentile frame time. The offline test exercises state, geometry and draw calls. It cannot certify GPU performance.

## Evidence and limits

The 1912 granite and tapestry-brick tower, 1917 annex, 1926 connecting wing, setback shaft and low Main entrance follow the block 70 survey and the [Dallas landmark nomination, item 12](https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Adolphus%20Hotel%20Landmark%20Nomination%20Form%20-%20Revision%202%202015.pdf). The entrance follows [James H. Bell’s view from around 1946](https://flashbackdallas.com/2022/12/07/1400-block-of-main-street-ca-1946/). The 1951 addition and later hotel remodeling are excluded. C8 survey vertices, street constraints and occupancy polygons stay intact. The roof profile, service returns, tonal values, smaller ornaments and individual signs are interpretations. Story labels vary between accounts. This reconstruction does not establish precise conditions on March 2.

For future buildings, keep the survey routing and collision model independent of the visual budget, supply all three meshes and account for every replaced parcel once. Match photographs from fixed cameras before changing trim. Test the three modes at the same location, inspect the far silhouette, verify navigation and check the landmark entry in the roadmap.
