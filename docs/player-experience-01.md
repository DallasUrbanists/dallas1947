# Player Experience 01 · Title screen and navigation

Private cumulative prototype based on [Expansion 11](expansion-11.md) at `743f930`. The integration branch is `feature/player-experience`. It carries the [81-card coverage record](expansion-coverage.md) and Atlas 88. The archive ledger records the full commit IDs and hashes. No production release.

## Try the prototype

- Open the local HTML. **Explore Dallas** starts a first visit at Main & Akard. A saved visit in the same browser storage becomes **Continue** with its location or service, day and time.
- Choose **Start exploring → Suggested journeys → A Downtown streetcar ride**. Open **Game menu → Map → Neighborhoods**, go Back twice and check the time. Choose **Resume** to continue riding.
- Try **Game menu → Transit → Streetcars → View timetable**. Back goes to the picker. Use **Meet** only when you want to move to a boarding point and advance to the selected service.
- Try **Settings → How to play**, then Escape. Check focus on the originating row. Return to title, confirm and use **Continue** to resume.
- Launch **Atlas** separately on the title screen to browse the collections. Existing research bookmarks remain supported.

## Navigation and components

The title uses one primary start or restore button, one full-width trip chooser, paired Atlas and Settings actions and a separate About link. The existing photograph rotation and controls remain. Explore on foot groups neighborhood starts with the four Downtown corners. Ride transit groups five families. Suggested journeys includes the earlier short demonstrations, Belmont and Myrtle, store visits and both directions of the Texas Electric boundary journeys. Day & time retains the existing load actions.

The game menu shows the current place or journey, with Resume in the header. Map contains citywide navigation, Neighborhoods, Downtown places and Transit. The separate Transit row also opens the service choices directly. Local departures or Current journey and Stations & terminals are available during play. Settings, How to play, Day & time and Return to title complete the menu.

Use one visible heading and one exit to play or title per sheet. Back appears only with a parent. Escape first dismisses transient choices and then follows the trail. Moving across sibling map tabs replaces the current tab. The trail restores the parent row and scroll when available. Navigation rows have a small line icon, sentence-case label, optional distinguishing detail and directional chevron. The paper and dark green palette, gold primary start, double rules, focus outlines and responsive panels live in `src/frame.html`. Use `uiNav` for new navigation rows. Preserve native buttons, switches, range inputs and keyboard operation.

## Integration record

`src/navigation.ts` supplies the trail, choice lists and save preview. `src/ui.ts`, `src/play.ts` and `src/controls.ts` connect the panels, launch gate, keyboard and map. The embedded map uses the same generated Atlas and data with a game-specific header, navigation and return messages. The standalone tabs and URLs remain available. The route paper uses Back when launched in play. The day, trip, boarding and transport models remain shared. The interface work preserves the surveyed world, fleet, controls and historical confidence records.

### Concurrent Atlas update

After the first interface commit, main advanced from `8010476` to `894a1b6`. Integrated the source changes from `9ccd5f1` on the feature branch and rebuilt both HTML files. The Twin Star Rocket alignment was already present. The updated joint cover, BRI11 and BRI79 evidence and current passenger sheets remain in the shared Atlas source. No new register entry or independent archival claim was made.

Sam Houston Zephyr, Twin Star Rocket and Houston motor train use the new Texas clocks at mapped points in both directions. A separate arrival clock sets the through train's Union Terminal dwell. The employee timetable is an operating record. Extra operating rows without map coordinates stay in the paper. No new boarding sites are inferred from them. The Rocket keeps its previous estimated running intervals north of Fort Worth. The coverage check uses the whole simulated trip for whole-route mileage. Its Texas-only sheet would otherwise exaggerate the average speed. The picker accepts single-pattern and per-trip schedules.

Regression checks compare all six directions on four calendar settings, including the start and end of the Dallas dwell where both clocks exist. The paper test now includes the embedded boarding selectors for all railroad cards.

The position key is unchanged. The optional location caption is stored as text. Older saves have a fallback caption. Continue checks the saved record structure. Physical position and vehicle availability are verified at restore time. An invalid or unavailable position falls back to Main & Akard. Storage is local to the browser and origin. Switching file paths or browsers may start a fresh visit.

## Verification

### Interactive browser

Served the saved HTML over loopback in the in-app browser. Tested a fresh origin and an earlier saved Wood Street visit. Opened Suggested journeys, started the Downtown Seventh ride and paused at 4:13 PM. Map → Neighborhoods → Back → Back returned to the same paused minute with focus on Map. Settings → How to play → Escape focused the originating row. Checked the title and Continue summary at 1280 × 720, 390 × 844 and 844 × 390. Continue restored the streetcar.

After the picker and Back fixes, reloaded the local file through the review server. Checked the title Atlas with Buildings, Routes and Photos, resumed the ride, and opened the Fort Worth local timetable from Transit. View on map → Neighborhoods → Back → Back restored the coach picker with focus on View timetable. Back through Transit returned to the paused game menu at 4:13 PM. The confirmed return to title showed the same service, direction, day and minute. No console errors were recorded during this check.

The concurrent BRI update exposed an embedded boarding-selector error with single-pattern sheets. After the fix, reopened Start exploring → Ride transit → Passenger railroads and confirmed the Sam Houston Zephyr paper showed a 4:45 PM Dallas arrival and 5:00 PM departure. Meet train led to the Houston boarding prompt. Boarded and paused with BRI · Houston at 4:59 PM on Sunday. The coach picker still offered the Fort Worth coach. Confirmed Continue restored the rail passenger controls. The local review server has this test save. A new browser or file origin will usually open with Explore Dallas.

### Automated checks

The reproducible command is `npm test` on Node 24.22.1. The QA log records the complete run. The standalone harness uses a simulated DOM, recording WebGL and mocked device inputs. It checks the title, launch readiness, invalid saves, input selection, new four-entry chooser, nested Back, game-only map messages, preserved seconds, timetable returns, graphics recovery, saved positions, Downtown activities and transport integration. The other suites cover the Roadmap, landmarks, title photography, Atlas network, route papers and the generated coverage table. The renderer checks do not measure GPU performance.

## Limits and follow-up

This pass covers navigation, title and game menu. Deeper settings, HUD, field guide, stop details and timetable layouts retain their existing controls and styling. Moving through a different sheet can rebuild a picker with its default selection. The map uses the shared route paperwork and Typical day retains the existing Sunday paper fallback. No new historical findings or clearance claims. Phone checks used browser viewport sizes and simulated inputs. Physical phone hardware, assistive technology and exhaustive manual rides remain unverified. Prior [Expansion 11 limitations](expansion-11.md) still apply.
