# Photograph reconstruction lessons

Keep the most useful procedures here. Revise existing checks when possible. Link the photograph that exposed the problem and the test that confirmed the fix.

- F010 and F011. Compare crop boundaries before voting on a façade. These files share one exposure. One parent run covers the detail, but each needs its own marker coordinates. The Paul’s blade moves from 17.4% across to 42% in the crop. Check the surveyed adjoining roof height before assigning lettering above a blade to its tenant. The F010 Elm test constrains Grant’s paint to the exposed wall above 1600 and checks both lamp tags and the shader’s warm-color threshold. A Low night render exposed false glow on plain light lettering. Use the non-luminous pale material (-6) and verify the result after dark.
- F007. For a projecting sign, check the opposite approach for the housing and use the night view for the luminous outline. Hold the crown out of the camera fit. Inspect it against the neighboring blade at full resolution. In tests/elm-frontages.cjs the Melba check samples lit geometry above the housing on both faces at every tier. When reusing the capture harness, verify its game path and SHA before rendering. A successful graphics call alone cannot detect a stale checkout.
- F008. Compare full-frame border and image aspect against the camera record before reusing markers. The Library of Congress download includes a border absent from the pilot crop. Keep the archive frame and the earlier crop separately attributed.
- F018. Verify the date using the visible Mangel’s refit before interpreting the adjacent weather sign. The September 1947 opening excludes the refit from March 2. A triangular sign silhouette cannot establish a gabled roof.
- [F030](../photogrammetry-f030.md). Check a month count against both the original engagement and every return. A six-week revival cannot account for a sixth month. Preserve the catalog conflict. Compare a permanent name to a crest on the same face across different programs, then test the actual letter span on all tiers. Do not transfer the bill or date a photograph to a specific day from advertising.
- F074 and F075. Test overlapping shop names and sign positions across neighboring views before grouping. Different Rogers photographs share an edge.
- F087. A 1956 address match supports location, not 1947 tenancy. Check the earlier directory separately.
- Photographs 05. The 105-image manifest and reconstructed model coverage are separate measures. Check the source-only release and private image build independently. A full rebuild resolved the stale combined release manifest after an Atlas-only build. Verify with node tests/delivery.mjs. Record the game SHA-256 separately from the camera baseline. The collection count follows available previews automatically. The navigation tests derive counts from the manifest and camera registry.
- [F016](../photogrammetry-f016.md). Separate a marquee end disk from the vertical blade before fitting the camera. They can stand at opposite ends of a long canopy. Check the disk against the wire line, use only the visible edge of a cropped crossbar and hold back a second theatre for validation. Here the disk fit within 6 pixels per axis while the Majestic roundel remained about 44 pixels low on a 640-pixel image. Record that disagreement before considering any change to surveyed heights.
- [F026](../photogrammetry-f026.md). Identify the street edge separately on every parcel. The third edge of Hall’s faces Elm, but the third edge at Wales runs along the adjoining shop. Check the projected endpoints before rendering. The Elm regression now counts illuminated vertices on both faces at the surveyed street edge and checks the Tower hook across all three tiers. Compare parked and moving objects before treating two differently exposed prints as separate evidence.
- [F028](../photogrammetry-f028.md). A foreground street sign can cross a distant display after a small camera shift. Test a sideways move with surveyed walls fixed and use a second depth to check separation. Here a clear dial still left the two distant theatres 12–16 pixels low. For striped lights, sample only the outer edges. A wider test caught the neighboring dial ticks and falsely filled the dark gaps.
- [F084](../photogrammetry-f084.md). A blank advertising field can end one floor below a continuous row. Count the exposed openings above the paint separately from those beside it in another exposure. The Elm test checks both groups and the clear painted field. Before editing a reviewed landmark, check for indexed R3 lighting. Inserting Praetorian faces broke startup. Matching the generator’s wall frame in the separate Elm detail mesh preserved the indices. Check startup, divider material and spacing on the shipped build.
- [F085](../photogrammetry-f085.md). Count divisions below an arch separately from the smaller windows above it. Verify which face is square to the camera before extending a pattern around a corner. Young’s picture resolves the Katy Market pairs but gives very little width to Commerce. The Elm test projects vertices along the sloping Market edge, verifies centers and attic openings in all six bays, and rejects dividers at thirds across all three tiers.
- [F003](../photogrammetry-f003.md). For a nearly frontal photograph fit the fixed window centers and entrance first. Hold a relief panel and the projecting blade out of the fit. Here the relief center agrees within 12 pixels per axis while the blade misses by 68 horizontally. Check that the sign is the same generation before using its edge to estimate depth. The standalone test checks both sides of each divider in all three rows and the lower rail under each arch on every tier.
- [F004](../photogrammetry-f004.md). Separate edge bulbs from the underside grid and the attraction board. A bright opening under a curved canopy can be a view of the lit ceiling. Check a daylight view along the edge (F063 here). Space lamps by physical span and interpolate the actual chords of each detail tier. One lamp per mesh segment changes the interval on downgrade. The standalone Majestic check isolates the lip by projection depth and tests all 50 positions and the rise on Low, Medium and High.
- [F005](../photogrammetry-f005.md). For interior crops, separate the wall rail, balustrade and portable fixtures by occlusion. A floor lamp in front of a railing can look like a second post. Curved treads do not give parallel sight lines. Check for fixed points shared with the game before fitting a camera. Where the building alone is known, use a source record and clearly labeled diagram. The photograph tests check the private post marker and public diagram, including return from the building, without adding a model pair.

### F006 · Comparing an enclosure with the canopy underneath

Use the curb and the far return to set the direction before fitting a later illuminated sign. Check intermediate columns on the full frame and name the two edges being compared. At the Majestic the east end of the earlier hanging board falls about 20 pixels below the bright break in the 1965 print even when the curb agrees within about six. The 1948 enclosure changed which surface casts that outline. Keep those residuals separate from errors on surviving masonry. [Measurements and sources](../photogrammetry-f006.md)

### F009 · A plain return beside an ornate frontage

Check the side wall against a second viewpoint before repeating the street bays. The elevated print resolves the paired stack at Tower Petroleum but cuts off its crown. Rothstein’s street view supplies the five top openings. In tests/elm-frontages.cjs check the empty field as well as the window positions, measuring along the surveyed edge. Limit the pane-depth tolerance to exclude the extra frame vertices at High. [Evidence and camera residuals](../photogrammetry-f009.md)

### F012 · Check both faces and render the paint after dark

On a sign with an L-shaped outline, reversing the reading plane also reverses the offset of the stem. Check each letter against the cabinet in wall coordinates. The first render showed PAUL’S beside its housing. The Elm test now checks five levels and the lower panel on both sides. A Low night capture also showed bright stripes on the pale Grant’s panel even though every vertex had the right material. Interpolated tags can drift slightly. Compare with a small tolerance, then check the same view again with nearby lamps still lit. [F012 measurements](../photogrammetry-f012.md)

### F015 · Read each line from its own date

A corner sign can keep the same outline while its wording changes. The opposite view in F079 reads GOOD CLOTHES where F015 reads FINE CLOTHES. Use the earlier view for position and check the later text separately. The first Fox render also showed an old end cap obscuring the repeated name. Inspect the view along the street. Test both sign faces and count glass edges on their own depth plane so trim does not double the opening count. [F015 checks and residuals](../photogrammetry-f015.md)

### F017 · Test the unequal bays in their own frame

At the Palace the west and east ornament differ. Compare the two sides independently across dates. Keep the lighting review’s triangle order when widening a sash. Adding bars broke startup. Moving the existing jambs and drawing the new grille in a separate Elm batch preserves the indices. Group glass edges by the actual bay boundaries. Dividing this group into equal thirds put both edges of the wide middle light into its neighbors. The Elm test measures all three widths and counts four distinct pinnacle tips at each detail level. Hold the far gable out of a near-window fit and report the discrepancy. [F017 evidence](../photogrammetry-f017.md)

### F019 · Check moving objects before counting another exposure

Compare two separated moving objects as well as stationary signs. In F019 and F038 the same two headlamps, open automobile and pedestrians line up after allowing for different borders. Count one exposure, preserve both credits and measure both sets of markers. The Garrick falls at 79.1% across one print and 83.4% across the other. The photo test checks both positions. Match a business to its address at exposure as well as at reconstruction. The early Dunton’s sign belongs to A8-P04, a block from the later A8-P11. [F019 evidence](../photogrammetry-f019.md)

### F020 · Inspect thin supports at the actual skyline distance

A close view can hide missing pixels. On the first full-size render the Mercantile platform floated above two disconnected crossbars. Inspect the distant mesh in the recorded camera as well as a near view. The standalone test now checks both ends of the housing profile, upright positions, distant thickness, stage count and platform at each tier. Keep the physical estimate in the nearer meshes. Use a separate skyline label when the intervening land cover disagrees. [F020 evidence](../photogrammetry-f020.md)

### F027 · Check a moving blur against the nearby curb

Different contrast made traffic appear to change between F026 and F027. Fit the storefronts first. Compare the residual shift of the blurred vehicle and central headlights with the shift of stationary cars at the same depth. The three vertical corrections agreed within 0.3 pixels at preview size. Keep separate archival dates, marker positions and camera crops. The photo tests check the reciprocal links, distinct frames and shared subjects. [F027 measurements](../photogrammetry-f027.md)

### F029 · Check a walkway against the windows behind it

Trace each jamb above the railing and compare opening widths within the same row before matching sash counts across decades. In [F029](../photogrammetry-f029.md) the cross braces pass in front of three similarly wide openings. The broad divided center opening in F017 also appears in F001. Align the entrance separately and withhold the upper windows as a check. A good fit at the threshold can hide a different façade above.

### F033 · Count tiles on each side of a recess

Two openings can span nearly the same pixels while the nearer jamb tiles look twice as wide. Measure the pitch beside each opening before comparing widths. Check the foot of the outer jamb separately from the lintel. In [F033](../photogrammetry-f033.md) the foot remains 37 pixels high. The Elm test projects both recessed backs onto the surveyed edge and checks their unequal spans on all tiers. A dark opening alone cannot establish a walkable connection.

### F034 · Measure repeated lights in the projected image

Compare two different programs from the same entrance. Check the outer lamp spacing on each side separately, then project a trial row back to the print width. In [F034](../photogrammetry-f034.md) the wings repeat about every ten pixels in both photographs. A trial with 120 columns produced only five or six pixels between lamps. Use the effective focal length at the comparison resolution and the depth of each row. Count luminous positions in wall coordinates on every tier. Keep the total inferred when glare or cropping hides the ends.

### F035 · Check a curved base behind a poster

A circular placard in [F034](../photogrammetry-f034.md) concealed the width and bands of the booth. Use [F035](../photogrammetry-f035.md) for the exposed edges, then check the earlier view at its original camera. The old model exceeded the earlier print width by about 23 pixels. The revised one differs by about two. Keep temporary poster corners out of the booth fit. Test the bright strips at their own radius. A 2 mm tolerance also counted the heavier bottom rim, so the Elm test now separates them at 0.5 mm in model space.

### F036 · Distinguish a gallery label from a dated room

Check whether the venue kept its walls but changed its seating or decoration. In [F036](../photogrammetry-f036.md) the credit and upload date do not settle which auditorium phase is visible. Three box fronts run at different heights. Joining their corners into one horizon would invent a camera. Pin a fixed opening on the private frame, label the site attribution and test that the public card shows a diagram without a model or photo pin. Keep the room blocked until a dated view or plan ties it to the entrance.

### F037 · Test visibility behind the front wall

A frame can cover a recessed detail while a jamb hides every changed pixel. Project the old and new meshes in the same survey frame, compare the nearest surface, then run a frontal positive control. [F037](../photogrammetry-f037.md) changed depth at over 49,000 samples per tier head-on and zero in ten overlapping oblique views. Check color and texture changes separately when depth alone cannot distinguish the edits. Preserve the original render hash for each unchanged group.

### F042 · Separate a business date from an installation date

A caption about sales dates the activity only. In [F042](../photogrammetry-f042.md), six points belong to one machine, including a movable drawer. None ties it to the floor pattern in F044, which predates the lobby expansion. Before fitting a camera, classify each point as fixed to the room, fixed to the fixture or movable. Check the photo tests for a private marker on the tray, a public diagram and no model pair while the room tie remains missing.

### F043 · Test an arch against its neighbors

Before matching a doorway detail to a wide auditorium view, follow the rail past the next pair of columns. Check both adjacent bays for a different opening or a corner in both images. In F043 the left shafts span roughly 66, 70 and 111 pixels between pairs. F051 omits the neighbors and F043 crops the arch. Compare the ornament but leave the bay unnumbered. Use straight balcony edges for perspective checks and exclude curved seat rows.

### F044 · Check a floor direction against trim before counting doors

Fit a pencil of lines to the floor bands and reserve the skirting and cornice as independent checks. In [F044](../photogrammetry-f044.md) four bands meet near (172,222) within 3 pixels but the trim misses by 4 and 9 pixels. A useful depth direction still leaves the end of the room unidentified. Require a shared jamb across the threshold before changing street door counts from interior transoms.

### F045 · Check both faces of a proposed connecting door

In [F045](../photogrammetry-f045.md) the door head agrees with the ceiling vanishing point within about 2 pixels. That establishes a direction in one room. Before connecting rooms, check the jamb pair, sill and a fixed neighbor from the other side. F048 crops the near panel and supplies no common threshold. Keep the views linked as a comparison and leave the route unresolved.

### F046 · Test a marquee alignment at two depths

Fit a horizontal projection using two posts and one edge of a fixed nameplate. Check the far edge, then try the windows behind it. In [F046](../photogrammetry-f046.md) the far edge agrees within a pixel across two campaigns, while all three rear jambs miss by over 90 pixels. Limit the result to the canopy face. When adding a comparison to a photo that already has one, test both destinations on the return page. F029 keeps its link to F017.

### F048 · Check pendant direction and spacing separately

In [F048](../photogrammetry-f048.md) the lamp line passes within two pixels of the ceiling convergence. Withhold the third lamp and test equal spacing using reciprocal distances to that point. The predicted center is about eight pixels too low. Vary the ceiling picks before deciding whether to repeat a fixture. A common direction alone cannot fix the interval or the hanging height.

### F049 · Locate the words before placing a building

In [F049](../photogrammetry-f049.md) the old Palace pin landed on a roof below a contest banner. Check which surface actually carries the name. Compare a fixed plaque such as F046 and look for a physical connection to its posts. If only an advertisement identifies the venue, pin the lettering, label the link as advertising and keep the map tied to the venue. The photo tests check the distinction on the card and detail page, preserve both comparisons and exclude a camera match.

### F051 · Withhold the middle feature of a stacked ornament

When a detailed opening lacks neighboring bays, compare the spring and doorway head against a wider view, then predict the height of a separate roundel. [F051](../photogrammetry-f051.md) predicts 207.6 pixels against an indistinct spot at about 208 in F043. Vary the final pick by three pixels and compare another doorway. A small one-axis residual establishes compatible proportions, not unique ownership, absolute scale or a camera. Test the reciprocal link, private roundel pin and source-only arch diagram; retain the other aisle comparison.

### F052 · Check the rear wall against the street edge before fitting the sign

For an apparent front-on view, compute the surveyed street-edge aspect with the active metric registration, not the logical grid. Anchor the visible corner and height, then hold out the other side and a fixed opening. In [F052](../photogrammetry-f052.md) the 16.87 × 10.973 m envelope predicts about 529 px at the right edge's 344 px height; the visible span is at least 611 px. The projected left edge intersects a grille. A stepped parapet and cropped return could be multiple planes; do not stretch the survey or assign a second entrance. Check the film bill against release dates separately from the opening date. The plan finding aid identifies a two-sheet 1936 conversion, not a verified elevation. Tests distinguish the rear display from the Elm entrance and preserve the next claim.

### F053 · Check the old model's evidence before changing a repeated light

A photograph can already be the primary reference for an existing 3D feature. Compare its record and older source ID before treating it as corroboration. In [F053](../photogrammetry-f053.md), rectify the ends of two ceiling-strip seams while reserving the intermediate seams. Then estimate the nearest lamp attachment pitch on that plane and compare to actual game vertices. The early view suggests about 0.50 panel intervals versus High's 0.709. Farther picks drift and a different attachment plane can invalidate the ratio. Distinguish a useful opening-era discrepancy from a proven March 1947 correction. Keep the current inferred model, avoid new camera registration, and test the current strip and lamp geometry at all tiers. Keep both the rear view and the inner passage linked without counting either as a matching camera.

### F054 · Separate reflected planes and a swung leaf from the doorway

In [F054](../photogrammetry-f054.md), rectifying only the closed right pair gives a light height of 0.212 of the slab versus the existing model's 0.172, with centers 0.338 versus 0.327 below the top. The angled leaf's projected ratio is much narrower; reversed lettering above belongs to a reflection. Do not count either as extra bays or fit all of them to one plane. Treat the rectification as relative proportions only, not a four-point proof of a camera. Compare the actual tier mesh, distinguish reused D500 evidence from independent views, and preserve the separate unsurveyed inner threshold. Test the schematic, private marker and reciprocal companion without inventing stairs or access.

### F055 · Check seat-facing direction and hold out the far aisle
In [F055](../photogrammetry-f055.md), visible seat faces and the broad upper rear front suggest a stage-to-rear view, contrary to the earlier caption paraphrase. Fit near seat-bank edges separately and reserve a distant cross-row: the middle agrees to about 1.4 px, but the far edges miss by 9 and 20 px. Do not equate aisle convergence with a surveyed horizontal plane, or capacity with width. Check the known later refit independently of the upload date. Test the source-only schematic, private marker and related links while keeping the shell and access unchanged.

### F056 · Separate a campaign-date proof from a room-location proof

In [F056](../photogrammetry-f056.md), the venue-name strip, advertised June 26 and cast names identify a 1963 campaign when checked against AFI. The uploader's 2013 date is not the exposure; the gallery's lobby attribution is not a room tie. The image is dominated by temporary advertising, and no fixed structural control is visible. Do not use four poster corners as building controls or confuse rectification with a calibrated camera. A defensible later-campaign exclusion can be reviewed without inventing permanent fabric. Test the venue-name pin, clearly source-only chronology thumbnail, reciprocal companion and unchanged camera inventory.

### F057 · Check moving traffic after fitting static crop differences

In [F057](../photogrammetry-f057.md), the two differently exposed reproductions align on 18 static high-pass patches to within 1.6 px, with held-out vehicles and pedestrians requiring at most 2.3 px local correction. Scale, shear, crop and tonal edits are not independent cameras; use the brighter print to read the film title, retain each credit and map each marker into its own full frame. A 1957 film and the documented 1948 marquee exclude those features from the 1947 city. Do not infer neon color from adjusted prints. A shared-exposure diagram and two-way links make the dependency explicit; check advertising companion link labels against their actual subject.

### F058 · Detect a montage before choosing a camera

In [F058](../photogrammetry-f058.md), a horizontal mean-luma step of 89.75/255 at row 318 (97.6% of columns over 20 levels) separates an upward title view from a lower entrance shot. Inspect both sides of the strongest whole-row step: another strong transition may be a real marquee edge. Treat the verified join as a cut, not a vanishing line; record markers in the full file but never fit a single camera across the cut. Copy EXIF dates do not date exposures. Check the title against the film catalog and the local engagement against a contemporary ad. Similar lamp rows across decades do not prove the same ceiling; require a fixed shared feature and a date bridge before changing 1947 geometry. Test the composite diagram, private marker, reciprocal campaign link and unchanged camera registry.

### F059 · Use held-out letter centers when the board ends are cropped

In [F059](../photogrammetry-f059.md), fit only the outer name letter centers against a later frontal image; three held-out middle centers agree within 2.8 px at the chosen scale. Compare the actual letter span rather than equating cropped frame width with a surveyed marquee. The earlier photograph was already cited by F030, so the diagnostic refines the same evidence. Do not fit multiple depths from one sign face or transfer the temporary booth decoration. Keep the earlier camera comparison and add the reciprocal lettering link separately.

### F061 · Separate a turning mezzanine from a straight balcony

In [F061](../photogrammetry-f061.md), fit the left and right edges separately for both railing and fascia, withholding the corner. Intersections project to x170.3 and x168.5 against observed x169, comparable to the manual pick uncertainty. A projected turn alone does not yield a floor plan. Inspect the lower hall for seats or stage before importing an auditorium label. Check a reopening period report for redecoration even when venue identity is stable, and keep a finding aid distinct from actual inspected negatives. Test the source-only schematic, marker and reciprocal links without inventing stairs, access or a 1947 room.
