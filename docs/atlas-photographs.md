# Atlas Photographs 01–03

The Elm inventory contains 105 files from 90 source records plus two existing Kirby photos. F040 was an exact duplicate and stays retired. F011 is a searchable detail of F010. The shop row in F074 continues in F075. These are adjacent photographs, not independent support for a date. F057 and F070 reproduce one exposure; the shared-exposure diagnostic and distinct crop markers are documented in [F057](photogrammetry-f057.md).

The views in atlas/comparisons/cameras.json list the Elm records with matched models. The model date remains March 2, 1947. A link can indicate an earlier or later use of a site. The evidence cue explains what is visible. F030 has disputed dating and F080 distinguishes a historic event from the date assigned to the copy. F087 is a provisional address supported by a later directory. Open the source and evidence links before using any of these to modify a facade.

## Building and photo navigation

Each appearance in atlas/photographs.json is a building key, horizontal and vertical percentage of the full photograph, and a short visible cue. Keys prefixed with @ use a surveyed site until a full entry is available. The build validates the key and frame position and rejects duplicate relationships. The browser derives both directions from this one list. Never use the article URL to identify a photo. The 1946 Palace, 1948 premiere and 1965 Majestic share a source.

The Palace → Theatre Row at night → Titche-Goettinger walk uses #buildings/Palace, #photos/elm-f007 and #buildings/Titche in the standalone Atlas. Number 3 identifies the Palace and 2 identifies Titche. From a building page, the corresponding pin is selected. A map button locates a subject, never an inferred camera location. Sign identifications and distant outlines remain reviewable interpretations. No building on a reversed view should be inferred from proximity alone.

## Reproduction and checks

Run node build.mjs and node tests/photographs.cjs. The release build uses source records, never the 105 research images or their thumbnails. Each registered camera provides a model preview. Two previously licensed Kirby images remain available. Keep reproduction approval separate from identification.

For a private review, extract the references folder from Elm_Evidence_01.zip. Extract the replacement files from Atlas_Copies_05.zip into that folder. Add the verified F030.jpeg replacement to the same folder and keep its original PNG. The additional LOC frame has a different crop and does not replace the F008 comparison. Optional small JPEGs go in thumbs/Fnnn.jpg under the same folder. Run node tools/photographs-review.mjs INPUT_DIRECTORY OUTPUT_DIRECTORY with private directories outside the checkout. The helper validates all 105 hashes, preferring replacements, and writes a new self-contained HTML file. Run node tests/photographs.cjs PATH_TO_REVIEW_HTML. Never copy that file into the website tree.

## Render record

The pilot camera settings in atlas/comparisons/cameras.json originated on bf7c98d. [F007](photogrammetry-f007.md) revises the Theatre Row estimate and documents the limits of the registration. The comparisons use March 2 at High. The renderGameSha256 field identifies the latest game. The retained list, when present, identifies earlier captures and their own game checksum. The offline recorder captured draws and uniforms from the game harness, rendered for [F004](photogrammetry-f004.md) and [F003](photogrammetry-f003.md) with Mesa GLES (llvmpipe) and the generated sign atlas. The capture uses the recorded aspect, lens and shift instead of the gameplay HUD projection. These are approximations. The original framing is preserved in each comparison and both panes share the pan and zoom settings. The slider is for qualitative comparison only.

The refreshed images include the Elm and rooftop integration. The weather dial, lighting and sign dimensions remain estimates. Later programs, lighting and crowd events do not document the model date. The streetcar view shows a different vehicle. Check each exposure against the full archive copy before refining its camera.

[F005](photogrammetry-f005.md) shows a lobby with no surveyed camera tie. Its public card uses an original stair diagram. It stays in the source-only group and contributes no model preview. The private marker uses the full print.

[F006](photogrammetry-f006.md) looks east along the Majestic canopy at night. The comparison retains the earlier curve and frames the far return. The 1965 premiere sign belongs to the later enclosure. See F004 for the exposed canopy from the other direction.

[F009](photogrammetry-f009.md) adds the elevated westward view. Compare the east wall of Tower Petroleum with F008. The hotel and Palace identifications are probable. All fourteen views were captured again after the wall revision.

[F012](photogrammetry-f012.md) looks across Elm toward Stone. Compare the foot of the Paul’s sign in F010 with the hat that hides it in the postcard. The comparison keeps the entire card aspect. All fifteen captures use the revised materials.

[F015](photogrammetry-f015.md) looks east toward Akard. Compare the lower line on the Gus Roos board with F079 looking west. The photo markers use the 1000 × 667 copy. All sixteen comparisons were captured on the revised game.

[F017](photogrammetry-f017.md) pairs the Palace west windows with the April 1942 captioned view. Compare F001 for the adjoining shops and grille. The far gable and eastern frontage disagree with the model.

[F019](photogrammetry-f019.md) looks east at the Queen. F038 is a second print. Compare the three lines and circular ornaments with F015. The Garrick marker identifies the site before the A. Harris annex.

[F020](photogrammetry-f020.md) compares the skyline only. Langley’s open mast and the flying horse distinguish two towers. The frame in the register is a magazine crop of the Library of Congress print.

[F027](photogrammetry-f027.md) is the lighter Haskins night view west from Harwood. Its own camera and markers account for the different framing. Count it with F026 as one probable exposure. The UTA records retain separate identifiers and dates.

[F029](photogrammetry-f029.md) compares the Palace entrance in 1926 with the later sign and upper windows. The shop window at 1627 Elm helps date the view. It does not locate the party walls.

[F030](photogrammetry-f030.md) uses the sixth month of the original Dallas engagement to distinguish it from a shorter return. The 1948 view provides an independent scale check for the front name. The print stays private.

[F033](photogrammetry-f033.md) compares the tiled shopfront with F022 between Telenews and the Capitol. The 1944–45 directory and the family account give different tenants. Follow the shared Mirror site for the earlier theater.

[F034](photogrammetry-f034.md) uses the glass booth at the Rialto to compare two displays. F035 changes the bill but preserves the pattern under the canopy. The comparison renders the estimated lights without the temporary wrap.

[F035](photogrammetry-f035.md) shows the exposed skirt of the Rialto booth. Compare the window posts and width with F034, where a film advertisement conceals the bright bands. Both captures now use the smaller booth.

[F036](photogrammetry-f036.md) links an undated auditorium to the Rialto by gallery attribution. The diagram distinguishes stepped boxes from the rear balcony. Compare F035 for the street entrance. The interior remains blocked pending an identified view or plan that bridges the 1935 conversion.

[F037](photogrammetry-f037.md) shows the whole row of five arches inside the Capitol entrance. Compare the left edge of F031 for the same detail behind later lighting. The 1947 model estimates the spacing of the bays.

[F042](photogrammetry-f042.md) shows a Palace popcorn counter. The diagram distinguishes the raised tray, bin and sliding drawer. Compare F044 for the earlier lobby. The counter’s installation date and location remain unresolved.

F043 pairs the Palace main floor with the arch detail in F051. The public seating diagram and its small version illustrate the sweep of the rows. The private pin marks the narrow doorway head. See [the opening view study](photogrammetry-f043.md) for the limits of the 1947 comparison.

F044 retains its two-way comparison with F042. The Palace opening lobby uses a schematic and thumbnail in public and marks the chandelier in the full private frame. The [floor direction test](photogrammetry-f044.md) explains why three transoms cannot set the count of exterior doors.

F045 and F048 compare the Palace lounge and colonnade at opening. The lounge marker identifies the vase above the mantel. Its diagram and small card are illustrative. The [doorway check](photogrammetry-f045.md) explains why these two views do not establish a walkable connection.

[F046](photogrammetry-f046.md) compares two 1926 Palace displays. The nameplate survives the change of program. F029 uses a companion link back to F046 so the existing comparison with F017 stays available. The public sketch and thumbnail illustrate the campaign. Only the private photograph carries the plaque marker.

[F048](photogrammetry-f048.md) links the Palace aisle to F043 while keeping the F045 lounge and F051 arch comparisons. A reciprocal companion link lets two records retain their existing related views. The public diagram and thumbnail illustrate the lamps. The private pin marks the nearest shade. No measured aisle or game camera is available.

[F049](photogrammetry-f049.md) links the advertised Palace to the street banner and compares it with F046. Set advertised to true for a single named venue whose building cannot be confirmed in the frame. The marker locates the name in the private print. The public diagram and venue map do not locate the camera. Keep the location unresolved until a fixed corner is identified.

[F051](photogrammetry-f051.md) shows a roundel between a decorated half-round field and the doorway. Compare the tentative far-right match in F043. The public arch diagram and small card are schematic; only the private preview carries the photographic marker. Keep the exact bay blocked pending a plan and post-remodel view.

[F052](photogrammetry-f052.md) shows the Tower's Pacific advertising wall, not its Elm entrance. The 1937 film title casts doubt on the February caption. Compare F053 for the Elm kiosk; neither view registers a 1947 rear-wall camera. The schematic card shows the ventilation and display arrangement; the private marker locates the right grille. The plan finding aid and wall-span diagnostic explain the remaining blocker.

[F053](photogrammetry-f053.md) reviews the existing inferred Tower kiosk and lamp ceiling, using the same opening image as D499 rather than a new independent photograph. The private pin marks the ticket window. The public schematic illustrates the opening-era arrangement, not a matching model image. The relative ceiling-pitch diagnostic does not prove 1947 fixtures. F052 remains the rear-wall related view; F054 is a reciprocal inner-passage companion.

[F054](photogrammetry-f054.md) reviews the inner Tower Theatre door pair and stair in the opening-era D500 view, already used by the modeled recessed approach. The private pin marks the closed pair's circular light. The schematic separates the angled leaf from the closed pair; it supplies no new measured room or March 1947 route. The reciprocal F053 box-office companion remains available.

[F055](photogrammetry-f055.md) is an undated gallery-attributed Tower auditorium view, probably toward the rear balcony. Its public schematic and thumbnail show a central seat bank and two aisles, not actual seat counts or a measured model. The private marker identifies the probable balcony front. F054 is a reciprocal related view, preserving its F053 companion; no shared threshold or 1947 interior is established.

[F058](photogrammetry-f058.md) is a two-frame Ben-Hur campaign composite, with a hard join around 49.7% of the selected image height. The lower lamp marker is full-frame; the original abstract public diagram distinguishes the frames and date. December 18, 1959 was advertised for the Dallas Tower roadshow; exact exposure dates and 1947 continuity are unverified. Reciprocal F056 links preserve F052. No new model or camera.

[F059](photogrammetry-f059.md) compares the earlier Melba Laugh Week campaign name with F030. Aligning only the outer letter centers leaves the three held-out centers within 2.8 pixels at the comparison scale. Cropped board ends prevent a full-width or depth estimate; existing name proportions remain. The public diagram is abstract, not a model pair. F030 links back while retaining F016.

[F061](photogrammetry-f061.md) corrects the probable Hope lobby rather than auditorium label. Independent railing and fascia intersections agree near x169 in the small frame, showing a turning edge, not a measured mezzanine. The June 1922 trade plate remains unmatched; September redecoration and later lobby negatives are documented leads. Source-only diagram, private marker and reciprocal F059 companion; no new camera or interior.

[F062](photogrammetry-f062.md) documents the undated Tower audience and decorated side wall; a retrospective account reports new murals in 1951, not an exposure date. The projected wall-band picks agree within manual uncertainty. No identifiable shared mural with F055 or surveyed room tie. Source-only schematic, private marker and reciprocal F055 companion; no 1947 interior or matched camera.

[F063](photogrammetry-f063.md) verifies the October 16, 1933 Majestic queue and exposed lamp canopy, plus Melba, Titche-Goettinger and Volk signs. F004 already cited this same exposure; different apparent gaps along the fascia illustrate perspective rather than measured canopy spacing. Source-only schematic and reciprocal F004 companion; no 1947 geometry change or camera.

[F064](photogrammetry-f064.md) adds a separate attributed 1931 daylight view of Tower Petroleum’s east return and Theatre Row. Five crown openings, one below and paired stacks match the earlier modeled pattern and the later city redevelopment elevation; upper setback depths remain unresolved. Source-only sequence diagram and reciprocal F009 companion, preserving F008. No geometry or matched-camera change.

[F065](photogrammetry-f065.md) documents the 1955 Melba and Majestic film bills and a probable storefront at A10-P06 between the theaters. The fascia and curb converge approximately east; a withheld ceiling seam differs by about 7 pixels. The later marquee, display and shop tenancy are not 1947 evidence. Source-only directional schematic, F006 reciprocal link retaining F004, and a surveyed site proxy; no model/camera change.

[F066](photogrammetry-f066.md) documents the 1969 Palace blade and Dairy Queen at the earlier Cabell’s site, Lee Optical at the Elm–Live Oak wedge, and probable distant Haverty’s and Tower. AIA and Flashback Dallas copies depict one exposure. Four withheld letter centers agree within about 4.2 projected pixels with F001, but the later rounded cabinet differs from the earlier pointed one. Source-only chronology diagram and reciprocal F001 companion preserving F017; no model or camera change.

[F067](photogrammetry-f067.md) shows the 1967 Majestic queue, later marquee, Hart frontage and probable 1915–19 Elm site. June 29 local opening is documented; exact exposure date is not. A horizontal comparison with F003 distinguishes surviving upper-window order from later advertising fabric. Source-only projection diagram and reciprocal F003 companion preserving F004; no model or camera change.

[F068](photogrammetry-f068.md) verifies the Melba exterior and Christmas 1952 Dallas opening of Bwana Devil. Original catalog year is compatible with the local engagement; exact exposure is unresolved. Separate the temporary advertising frame and entrance coverings from the earlier blade/crown. Source-only chronology, reciprocal F016 companion, F030 comparison link and no 1947 geometry change.

[F069](photogrammetry-f069.md) corrects the former evening-queue description to R. C. Hickman’s 1955 anti-segregation picket at the Melba. The matching institutional crop and Briscoe-credited full image corroborate the exposure. Three theatre markers and the reciprocal F065 comparison establish street order; no later event, sign or geometric detail is transferred to the 1947 model.

[F071](photogrammetry-f071.md) identifies the attributed 1969 Majestic exterior close-up and its later enclosure, film bill and anti-pay-TV campaign. Held-out straight-edge residuals and the curved return remain image-space observations. The source-only Atlas chart and reciprocal F006 comparison preserve the 1947 model and earlier open canopy.
