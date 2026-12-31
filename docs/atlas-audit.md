# Atlas Phase 04.5 · Audit mode

Open [Main Street between Market and Austin](../atlas/index.html#streets/RD-001/S003) or [the same block in the game](../index.html#atlas/streets/RD-001/S003). The Atlas opens in its ordinary reading view at the start of a visit. The switch at the foot of the index applies to the entire Atlas. Standalone timetables use this same switch. The game’s timetable overlay has a copy of it.

## Try a block audit

1. Read the routes and buildings above **Section along block**. Move the slider or select a point in the plan. Expand **Alignment**. Length shows **280.51 ft**.
2. Turn on **Audit mode**. Keep the same block, section, map zoom and expanded groups. The comparison now reads **Model 280.51 ft**, **Historical 282.12 ft**, **Δ −1.61 ft**. The difference is model minus historical. A dash means the readings cannot be compared numerically.
3. Select the underlined length to inspect that reading. Select **How to read Δ** for the measurement conventions or **Evidence** beside the block ID for the source sheet, alignment, widths and remaining questions. Return to **Overview** for the extent of the street record.
4. Close the drawer with **Escape** or **Close**. Turn off Audit mode to return to the reading view. Switching off clears the audit-only filters.

## What the drawer describes

| Page | Evidence available |
| --- | --- |
| Streets | Catalog extent, street and block records, individual measurements, block faces, intersections and access records. The block status refers to the street's existence. Each dimension has its own assessment. |
| Buildings | Location method, footprint identification, sheet references, original description and source links. A building with several footprints lists each assessment separately. |
| Building galleries | Captions, attribution and source links remain visible. **Photo evidence** explains the link to the building. A photograph can predate or postdate the scene. The Photos catalogue directs readers to individual buildings. |
| Routes | The switch replaces the timetable checkbox. Select a time, instruction, fare, service name or annotated carrier mark. Route claims retain their fact URLs. |
| Map | Open **Layers** and choose **Map sources** or select a feature and choose **Evidence**. Registered street segments and linked buildings open their records. Other selections explain the geometry or service register and identify gaps in placement evidence. |

Green marks records and verified readings. Amber marks probable, inferred, estimated, extrapolated or uncertain readings. Red marks missing, unknown, disputed or invented details. Underline styles, a tooltip and a text label in the drawer accompany color. The status applies to the specified claim. A matching historical and model value alone does not verify a reading.

## Maintaining the view

- [audit.js](../atlas/audit.js) owns the preference, switch, claim links and native dialog. The browser stores `dallas1947.atlas.audit.visit` where session storage is available. Browsers may isolate local files or embedded pages. The control still works in memory if storage is unavailable.
- Use [building-stories.json](../atlas/building-stories.json) for each building’s March 1947 description. The build requires one per record. The evidence drawer retains the original description, chronology and sources.
- [photo-captions.json](../atlas/photo-captions.json) pairs original captions with their public wording. Preserve the credit and license. The original wording is available in Photo evidence.
- The mode controls presentation. Evidence in a distributed build is public. Keep private notes out of Atlas data.
- Run `npm test` with Node 24 or later. With Playwright and Chrome available, run `node tests/audit-browser.cjs` and `node tests/streets-browser.cjs` from the checkout. Set `CHROME_PATH` for another Chromium installation. The browser tests block network requests and save local captures in `reports/`.
